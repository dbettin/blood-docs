---
title: http
description: HTTP/1.1 and HTTP/2 clients and servers, routing, SSE and WebSockets. 1901 public items.
---

```sh
blood pkg add http
```

This page has the README from [pkg/http](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/http) at v0.0.21, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `http` | HTTP/1.1 and HTTP/2 clients and servers, routing, SSE and WebSockets. |
| `http.h3` | Early. HTTP/3 over `quic`. |
| `http.tls` | HTTPS for `http` clients. |

> [!WARNING]
> **The Blood TLS and cryptography used by `pkg/http` are early pre-alpha and unaudited. Do not use them in production. Their APIs will change.**

WebSocket handshakes use `std.crypto` even without TLS.

`pkg/http` provides HTTP/1.1 and HTTP/2 clients and servers, HPACK, TLS 1.3 over `pkg/tls`, routing, forms, cookies, HTML and SSE, all in Blood over `std`, `pkg/tls`, `pkg/tls/io` and `pkg/schedule`; `Conn`, `Reader`, `H2Conn` and `Hpack` operate on bytes without sockets, clocks or randomness.

## HTTP/1.1 client

Run `blood pkg add http`, paste the lines it prints into the `deps` and `grants` lists in `package.blood` (in a workspace, `grants` go in `workspace.blood`), then run `blood pkg lock`. [Packages](https://github.com/anomalyco/blood/blob/v0.0.21/docs/guide/packages.md) explains them.

This program prints a GitHub repository's star count, and its test runs the same code without the network:

```blood show
namespace app

@derive(std.Json)
struct Repo { full_name: str, stargazers_count: u64 }

fn fetch_repo(name: str) -> Repo needs { http.Client } fails { http.ClientError } {
    let req = http.ClientRequest.get("https://api.github.com/repos/$name")
    http.Client.execute(req)?.filter_status_ok()?.json<Repo>()?
}

pub fn main() fails { http.ClientError, std.sys.IoError } {
    provide { http.Client.Host } {
        let repo = fetch_repo("anomalyco/blood")?
        std.sys.Stdio.write_out("${repo.full_name} has ${repo.stargazers_count} stars\n")?
    }
}

test "a repository is read from the response" {
    provide { http.Client.Stub(.empty()) } {
        http.ClientStubCtrl.on_get("/repos/ada/engine", 200, r#"{"full_name": "ada/engine", "stargazers_count": 5}"#)
        assert fetch_repo("ada/engine")?.stargazers_count == 5
    }
}
```

`http.Client.Host` is for `main`: it brings the network, DNS, certificates, a task pool and the rest of `std.sys.Host`. Other functions only declare `needs { http.Client }`. In a test, `http.Client.Stub(.empty())` needs no host services. It answers with the replies you add through `http.ClientStubCtrl`, or list in its `ClientStubConfig`. A request that matches none of them gets the stub's default reply, or fails if you didn't set one. `filter_status_ok` turns any status outside 200 to 299 into an error.

Timeouts and size limits belong to the request. To send single requests without a task pool, provide `ClientFetch` instead of `http.Client.Host`:

```blood show
namespace app

pub fn main() fails { http.ClientError, std.sys.IoError } {
    provide { std.sys.Host, http.DnsLookup, http.ClientFetch(http.ClientFetchConfig.default()) } {
        let req = http.ClientRequest.get("https://example.com/")
            .with_timeout(http.ClientTimeout { total_ms: 5_000 })
            .with_max_response_bytes(64 * 1024)
        let resp = http.Client.execute(req)?
        std.sys.Stdio.write_out("${resp.status}\n")?
    }
}
```

`http.Client` is `shareable`. `ClientRequest` has `get`/`post`/`put`/`patch`/`delete`/`head`/`new` and `with_*` builders. `Client.execute(req)?` buffers a `ClientResponse` up to `req.max_response_bytes` (default `CLIENT_DEFAULT_MAX_RESPONSE_BYTES`, 8 MiB). `Client.execute_all(reqs, max_in_flight)` returns one result per request in input order: `0` uses the reactor's default upper bound of 256 in flight (`ClientFetch` and `Client.Stub` ignore `max_in_flight` and execute one request at a time), `Client.Reactor` caps per-host connections at 64 (or `cfg.max_conns_per_host`), and 256 MiB bounds bodies kept or in flight. `Client.open(req)?` returns a linear `OpenedResponse`. `status` is the code the server sent, from 100 to 999; treat one above 599 as a server error. For a header value that is not UTF-8, `headers.get` returns `None` and `headers.get_bytes` returns the bytes.

- **ClientFetch:** each `open` runs one single-hop HTTP/1.1 exchange on a fresh connection (no pooling or keep-alive reuse) and buffers the body. `ClientTimeout` (10 s connect, 30 s headers, 60 s total, 30 s idle; `0` disables a phase) enforces `connect_ms` (DNS, dial, and TLS), `headers_ms` (request send and response head), and `idle_ms` (each body read) independently, each capped by `total_ms` (falling back to `CLIENT_FETCH_NO_TIMEOUT_MS` when both the active phase and `total_ms` are `0`), reporting the expiring `TimeoutPhase`. Task-scope cancellation fails `RequestError.Cancelled`.
- **Reactor and policy:** `http.Client.Reactor(config)` (`ClientReactorConfig.default()`) adds streaming, keep-alive pooling and per-phase timeouts over one `std.sys.Poller`; `max_idle_per_host: 0` or `idle_pool_timeout_ms: 0` disables pooling and emits `Connection: close`. Defaults refuse cleartext `http://` with `RequestError.Insecure` unless `allow_http: true`, and private addresses unless `allow_private_ips: true`; resolved addresses must pass strict `http.parse_ip` and be global RFC 6890 (`http.is_private`). The dialer connects to IPv4 only.
- **Redirects and retries:** `ClientFetch` is single-hop. `execute_with_redirects` (`RedirectConfig`: `301`/`302`/`303`/`307`/`308`, default `max_redirects` 10, `strip_sensitive_cross_origin: true`, `allow_https_downgrade: false` failing `RequestError.Downgrade`, rewriting `303` and `301`/`302` `POST` to `GET` without body or representation headers), `execute_with_retry` (`RetryConfig` over `pkg/schedule`: idempotent methods on `408`/`425`/`429`/`500`/`502`/`503`/`504`, `retry_non_idempotent: true` to widen, `Retry-After`) and `execute_with_retry_and_redirects`.
- **Streaming:** `http.HttpStream` streams HTTP/1.1 bodies and WHATWG §9.2.6 SSE over `http.Tls` or plain TCP `std.os.Fd`, with per-phase deadlines, task-scope cancellation and optional `std.tasks.CancelToken` abort. `StreamConfig.max_body_bytes` defaults to `None`; close linear streams with `defer http.HttpStream.close(move s)`.

## HTTP/1.1 server

Write the API as a `service`. `@derive(http.Api)` generates its router and a typed client, and a layer answers the calls. This program keeps notes in memory:

```blood show
namespace app

@derive(std.Json, Eq, Show)
struct Note { id: u64, text: str }

@derive(std.Json)
struct NewNote { text: str }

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

pub fn main() fails { std.sys.IoError, http.RouteConflict } {
    provide { std.sys.Host, NotesInMemory, Notes.App } {
        std.sys.Stdio.eprintln("http://localhost:8080/notes")
        http.serve(8080)?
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

- **Errors:** For derived handlers, typed `fails` errors stay scoped to the request: `std.NotFound` answers 404, `std.Malformed` and `std.Overflow` answer 400, `std.sys.IoError` answers 500, and a body that isn't the expected JSON answers 422. For your own error type, write an `impl http.Status`. Runtime traps are not caught; see [Traps and recoverable failures](#traps-and-recoverable-failures).
- **Tests:** `http.Call.Loopback` hands the client's requests straight to the app, without a socket. `http.call(.Get, "/notes")` does the same for a raw request.
- **Address:** `http.serve` listens on `127.0.0.1` only. To listen on every IPv4 address of the machine, call `http.serve_with(8080, http.ServeOptions { addr: http.ANY_ADDR }, { _ => .Continue })?`. The server calls the last argument while it runs, and stops once it returns `.Stop`. `blood show http.ServeOptions` says how often.

To stop cleanly on Ctrl-C or when a container is stopped, let `main` watch for the signals. Open requests then get up to 5 seconds to finish (`drain_ms` in `ServeOptions`). When the task scope around a server is cancelled, for example by `with_timeout`, the server ends at once. `http.listen` takes connections from this machine only, so in a container write `http.listen_on(http.ANY_ADDR, 8080)?`:

```blood show
pub fn main() fails { std.sys.IoError, http.RouteConflict } {
    provide { std.sys.Host, NotesInMemory, Notes.App } {
        let listener = http.listen(8080)?
        defer { std.sys.Net.close(move listener) ?? () }
        let signals = std.sys.Signals.open([.Int, .Term])?
        defer signals.close() ?? ()
        http.serve_on_signals(listener, signals, http.ServeOptions {}, { _ => .Continue })?
    }
}
```

To read requests and build responses yourself, write an `http.App` layer. `routes` gives each path a number, and `handle` answers it:

```blood show
layer Hello: http.App {
    fn routes(mut b: http.RouterBuilder) fails { http.RouteConflict } {
        b.add(.Get, "/", 0)?
        b.add(.Get, "/hello/{name}", 1)?
    }

    fn handle(mut req: http.Request) -> http.Response {
        if http.unmatched_response(req) is .Some(answer) { return answer }
        match req.route_id {
            1 => http.Response.text(200, "hello ${req.param(0) ?? "you"}\n")
            _ => http.Response.text(200, "try /hello/ada\n")
        }
    }
}
```

`main` provides it the same way: `provide { std.sys.Host, Hello } { http.serve(8080)? }`.

### Traps and recoverable failures

A [runtime trap](https://github.com/anomalyco/blood/blob/v0.0.21/docs/guide/traps.md) in a handler or server callback exits the entire server process with status `101`, even on a `WorkerPool`. The runtime prints the trap to stderr and skips `defer` and graceful drain. All open connections close. A process supervisor can restart the server, but in-flight requests are lost.

For request data that might be invalid, use operations that return recoverable errors. For example, `checked_add` reports `std.Overflow` where `+` would trap on overflow in both dev and release builds. For a `Vec`, `v.get(i)?` reports `std.NotFound` and clones the element on success. Use `v.get_view(i)` to borrow it as an `Option` instead.

Handlers derived with `@derive(http.Api)` or `@derive(http.Route)` map declared failures to responses through `http.Status`. In a manual handler, catch the failure with `try`/`catch` or `??` and send an error response.

### Handlers and limits

`serve_handler` drives a `Handler` through the poll reactor. `check_head` runs once per request; a refusal closes the connection before the body is buffered. An accepted incomplete request with `Expect: 100-continue` gets one interim response after framing and size checks; its original read deadline holds across partial writes. `handle` receives a contiguous body, including for chunked input; use `header_in(rx, req.trailers, name)` for trailers and `req.wire_len()` for the pipeline boundary.

Head limit is 8 KiB and 32 fields; `Config` controls decoded bytes (1 MiB default), chunked wire bytes, timeouts and request count. The parser validates origin-form, HTTP(S) absolute-form and `OPTIONS *`; only one chunked transfer coding is decoded. `write_bytes_response` writes binary replies; `PreparedReply.new(status, content_type, move bytes)` implements `Handler`, reuses its serialized head only while Date and persistence agree, and omits HEAD bodies. `begin_chunks`/`write_chunk`/`finish_chunks` stream chunks; only the final call emits the zero chunk.

- **Routing, forms, cookies, SSE:** `Endpoint` tables match via `resolve` and generate OpenAPI via `openapi`; `serve`/`serve_with`/`serve_on`/`serve_on_signals` serve an `App` layer; `@derive(http.Route)`/`@derive(http.Api)` generate typed handlers and clients. Forms decode `application/x-www-form-urlencoded` and read `Cookie`; RFC 6265 `Set-Cookie` defaults to `HttpOnly; Secure; SameSite=Lax; Path=/` and rejects CR/LF/`;`; signed cookies use keyed BLAKE3 with constant-time `std.crypto.ct_eq`. `CookieJar` keeps cookies in memory with caller-supplied epoch seconds and RFC 6265 scope, path and `Secure`/`__Secure-`/`__Host-` checks. `sse_writer` writes `text/event-stream` and Datastar frames, sanitizing line breaks.
- **Exchange and lifecycle:** `http.Exchange` is non-`shareable` (middleware hooks delegate via trailing `..`); for optional offload, `Outcome.Pipe` returns `501 Not Implemented` under `PipeLane.None`; `BodyPlan.Worker` runs inline on `Exchange.handle` under `WorkerLane.None` and returns `501` under `WorkerHandler.None` (or when a worker returns `Outcome.Upgrade`); `SseHub.None` returns `false` from `subscribe`; overload sheds `503 Service Unavailable` with optional `Retry-After`; `WorkerPool.new` requires `std.tasks.Tasks` (`WorkerLimitExceeded` above `max_workers()`). Each in-memory `SseHub` and `WorkerPool` attaches to one reactor at a time, and `ServerHandle` / `WorkerPool` handles are non-`Discard` and require explicit `share`/`release`. `BoundServer.bind`/`bind_unix`/`from_listener` return `(BoundServer, ServerHandle)`, where linear `BoundServer` runs via `run`/`run_tls` variants or `close`; `run_tls*` serve HTTP/1.1 over TLS 1.3 (absent or `http/1.1` ALPN only, `IoKind.Invalid` for Unix sockets); `ServerHandle` is `shareable`/`Portable` with immediate `addr`/`port` including the resolved ephemeral port when bound to `0`.

## HTTP/2

For HTTPS the client verifies the certificate and requires ALPN `h2`; cleartext prior knowledge requires `H2Policy { allow_http: true }`; private addresses opt in separately. The dialer connects to IPv4 only; synchronous `HostLookup` is outside the deadline.

Call `socket.next(deadline)` until streams complete; match replies by stream ID. `Informational` is not final, `Reset` ends one exchange, `GoAway` reports the last stream the peer might have processed, and a nonzero `H2Error.stream` is local. Close after a connection/transport error or EOF; drain with `drain`, finish active streams, `flush`, then `close`.

`H2Socket.accept(move fd, config)` serves clear listeners. For TLS configure `tls.TlsServer` with `alpn: ["h2", "http/1.1"]` and call `http.accept_tls(move fd, server, config, deadline)`: `Negotiated.Http1` owns an `H1Server` whose `serve(mut handler, config)` runs HTTP/1.1 and closes the peer; `Negotiated.Http2` owns an `H2Socket` whose `respond(stream, move reply)` plus flush answers requests.

### Incremental full-duplex streaming is opt-in

`H2Config { mode: .Streaming }` (or `H2Config.streaming()`: 4 MiB + 64 KiB stream window, 16 MiB connection window) switches from default `H2Mode.Buffered`. `H2Conn.receive_stream`/`H2Socket.next_stream` emit `H2StreamEvent` values. Both expose `open_stream`, `send_headers`, `send_data`, `send_trailers`, `release_stream_capacity` and `reset`. Connection credit returns on frame acceptance; stream credit waits for `release_stream_capacity` to emit WINDOW_UPDATE. `poll_stream(deadline)` returns `H2Poll.Event`, `.Progress`, `.Timeout` or `.Eof`; a read `.Timeout` is non-terminal, write failures are terminal.

### Bounds and protocol choices

- Buffered defaults: 256 active streams, 1 MiB per body, 8 MiB queued body bytes per direction; streaming uses explicit credit and caller-owned events/output.
- Frames are at most 16 KiB; field blocks permit 64 KiB compressed and decoded including HPACK overhead, 128 fields and 64 continuations; `Hpack` decoder: 4 KiB dynamic table and RFC 7541 Huffman; `Hpack` encoder: static indices and uncompressed never-indexed literals with a zero-sized dynamic table.
- Push is disabled; no HTTP/1.1 Upgrade to h2c, CONNECT tunnel, priority tree or automatic fallback; gRPC framing/metadata/compression live outside `pkg/http`; no transparent content decompression.

## TLS 1.3, package shape and tests

TLS 1.3 comes from `pkg/tls` and `pkg/tls/io`, used by `ClientFetch`, `HttpStream` (via `http.Tls`/`http.tls.Live`), `H2Socket`, `http.accept_tls` and `BoundServer.run_tls`/`run_tls_on_signals`; `http.TlsNone` omits native TLS. `pkg/http` declares `caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler]` and depends on `schedule`, `tls` and `tls.io`. Explore with `blood map pkg/http` / `blood show <sym>`.

```sh
blood test pkg/http/
```

Caveats: TLS and cryptography are pre-alpha and unaudited; WebSocket handshakes use `std.crypto` even without TLS. `ClientFetch` is single-hop; the dialer is IPv4-only. gRPC framing and compression live outside `pkg/http`.

## http.h3

Pure-Blood HTTP/3 (RFC 9114), QPACK header compression (RFC 9204), and HTTP/3 Datagrams (RFC 9297) client and server (`namespace http.h3`) layered cleanly over `pkg/quic`.

All HTTP/3 framing, QPACK encoding/decoding (99-entry static table, dynamic table with FIFO eviction and blocked-stream tracking, RFC 7541 Appendix B Huffman codec), header/message validation, and protocol state transitions are implemented in pure Blood with zero `std.Unsafe`; QUIC v1 transport and TLS 1.3 delegate to `pkg/quic`.

### Layered architecture

1. **Wire framing & header validation (`types.blood`, `frame.blood`, `validate.blood`, no capabilities):**
   - RFC 9114 §7 frame headers and `DATA`, `HEADERS`, `SETTINGS`, `GOAWAY`, `CANCEL_PUSH`, `MAX_PUSH_ID`, and GREASE/unknown frame handling, reusing `quic.encode_varint` / `quic.decode_varint` / `quic.varint_len`.
   - Strict RFC 9114 §7.2.4 `SETTINGS` validation (rejects duplicate IDs, forbidden HTTP/2 setting IDs `0x02..=0x05`, and invalid boolean values; skips unknown/GREASE IDs).
   - RFC 9297 §2.1 HTTP/3 Datagram quarter-stream-ID framing (`encode_h3_datagram` / `decode_h3_datagram`).
   - RFC 9114 §4.1–§4.3 & RFC 9110 §5.5 request/response/trailer header validation (pseudo-header order and completeness, standard and extended `CONNECT`, lowercase `tchar` names, forbidden connection-specific headers, `101` rejection, `content-length` consistency).
2. **QPACK & Huffman (`qpack.blood`, `huffman.blood`, no capabilities with explicit key):**
   - Complete 99-entry RFC 9204 Appendix A static table with O(1)-dispatched lookup for common pseudo-headers and status codes.
   - Full RFC 9204 dynamic table (ring buffer, FIFO eviction, Required Insert Count wrap encoding/decoding, pre-base and post-base indexing, encoder stream instructions, decoder stream `SectionAck` / `StreamCancel` / `InsertCountIncrement`, and blocked-stream signaling). `QpackEncoder.with_key` is capability-free, while `QpackEncoder.new` draws a 128-bit `SipKey` from `std.sys.Random` for its `std.SecureMap` stream-reference index.
   - Fast 12-bit lookup table RFC 7541 Appendix B Huffman decoder (4-step 64-bit word path + canonical long-code fallback, strict EOS and padding validation) delegating to `http.hpack_huffman_decode`, paired with a table-driven Huffman encoder.
3. **Pure protocol state machine & sans-I/O `Connection` (`state.blood`, `conn.blood`):**
   - `State` transitions are capability-free and directly unit-testable against raw byte streams, 1-byte fragmentation, and malformed wire inputs (`State.with_key` is capability-free; `State.new` requires `std.sys.Random`).
   - `Connection` wraps `quic.Connection` for deterministic in-memory tests and custom event loops. `Connection.client_with_tls_and_key` / `server_with_tls_and_key` take an explicit `SipKey` with `needs { quic.Native }` only, while `client_with_tls` / `server_with_tls` also require `std.sys.Random`.
4. **Live UDP `Client` and multi-connection `Server` (`endpoint.blood`, `needs { quic.Native, std.sys.Net, std.sys.Clock, std.sys.Poll, std.sys.Random }`):**
   - `Client`: ALPN `"h3"` verification, opening critical uni streams + `SETTINGS`, pipelined/multiplexed `send_request` / `send_request_bytes` + `recv_response` (out-of-order safe, automatic buffer recycling), synchronous `request`, streaming `send_headers` / `send_data` / `send_trailers`, `recycle_buf`, `send_goaway`, `cancel_stream`, and RFC 9297 `send_datagram`. Combined tracked client streams (including streams with queued flow-controlled uploads) are capped at 4,096.
   - `Server`: multi-connection UDP HTTP/3 server over `quic.Server`, sharing the identical `State` engine per connection, with coalesced `send_response`, zero-copy slice `send_response_bytes`, and bounded per-connection `recycle_buf`. `Server.bind` and `Server.drive_once` require `std.sys.Random` to seed `Server.conns` and each connection's `State` with a fresh `SipKey`.

### Verification commands

```sh
# Stage once (isolated DB), then check, lint, and run debug + release tests:
BLOOD_JOBS=2 blood --db /tmp/blood-h3-db load --stage-only .
BLOOD_JOBS=2 blood --db /tmp/blood-h3-db check pkg/http/h3/
BLOOD_JOBS=2 blood --db /tmp/blood-h3-db lint pkg/http/h3/
BLOOD_JOBS=2 blood --db /tmp/blood-h3-db test pkg/http/h3/
BLOOD_JOBS=2 blood --db /tmp/blood-h3-db test --release pkg/http/h3/
```

### Trust boundaries & limitations

- **Dependency trust boundary:** `pkg/http/h3` declares `Dep { name: "http", caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }` (reusing pure helpers `http.hpack_huffman_decode`, `http.is_tchar`, `http.token_end`, `http.is_valid_host`, `http.is_valid_userinfo`, `http.is_forbidden_trailer`, `http.read_deadline`, and `http.h2.parse_status_bytes`; no `needs {}` calls against `http`) and `Dep { name: "quic", allow_ffi: true, caps: [.Net, .Clock] }`. All HTTP/3 and QPACK code in `pkg/http/h3` is pure Blood with zero `std.Unsafe` and zero bespoke cryptography; QUIC v1 and TLS 1.3 execute inside `pkg/quic` (`libngtcp2` + OpenSSL).
- **Header representation:** `Header.name` and `Header.value` are stored as UTF-8 `str` (leveraging Blood's 23-byte inline SSO and zero-copy `.rodata` static table entries). Non-UTF-8 `obs-text` (`0x80..=0xFF`) octets in header values are rejected with `Error.MessageError`.
- **Server push:** Client never advertises `MAX_PUSH_ID` and rejects unsolicited server push streams with `H3_ID_ERROR`; server rejects client-opened push streams with `H3_STREAM_CREATION_ERROR`. Server push initiation is not implemented.
- **Priorities & 0-RTT:** RFC 9218 Extensible Priorities scheduling and 0-RTT early-data requests are not yet implemented (unknown/priority frames are safely ignored per RFC 9114 §7.2.8).
- **Dynamic QPACK encoder defaults:** The encoder defaults to static-only mode (`encoder_max_table_capacity: 0`, zero stream blocking, maximum universal compatibility). Callers can opt into dynamic-table insertion by setting `Config.encoder_max_table_capacity` and `Config.encoder_max_blocked_streams`; the decoder always supports whatever `Config.settings.qpack_max_table_capacity` and `qpack_blocked_streams` are advertised.
- **Single-threaded server reactor:** `Server` inherits `quic.Server`'s single-socket, single-threaded `drive_once` event loop. Workloads needing multi-core CPU scaling across many simultaneous connections should shard connections across multiple `Server` instances or worker threads above `Connection`.
- **Platform scope:** Inherits `pkg/quic`'s macOS and Linux target support (Windows and Wasm are not supported).

### Interoperability

- **Bidirectional interoperability:** Verified over isolated loopback UDP with real ECDSA P-256 X.509 CA + hostname verification (`localhost`, ALPN `h3`, 8 concurrent multiplexed GETs, POST with custom headers + body + client/server trailers, 1 MiB download, GREASE frame skipping, graceful close) against **Rust `h3 0.0.8` + `h3-quinn 0.0.10` + `quinn 0.11.12` + `rustls 0.23`** in both directions (`Blood Client -> Rust Server` and `Rust Client -> Blood Server`).

## http.tls

> [!WARNING]
> **Blood TLS in `http.tls` is early pre-alpha and unaudited. Do not use it in production.** APIs will change.

Pure-Blood client TLS provider (`http.tls.Live`) implementing `pkg/http`'s
`service http.Tls` over `pkg/tls/io` and `pkg/tls`.

Callers using `service http.Tls` (such as `http.HttpStream`) that provide `http.TlsNone`
omit the native TLS transport (note: host validation still reuses `tls.ServerName.parse`,
and `http.ClientFetch`, `http.H2Socket`, and `http.accept_tls` still depend on `pkg/tls` and
`pkg/tls/io` directly);
callers that
want TLS 1.3 provide `http.tls.Live` alongside the host (or simulated)
`std.sys` services it needs:

- `std.sys.Net`
- `std.sys.Poll`
- `std.sys.Clock`
- `std.sys.Random`
- `std.sys.TlsRoots`

The package declares the `caps` ceiling of its `http` dependency (see
`package.blood`, with no `provide` sites of its own) and zero FFI: every OS interaction passes through
those explicit service requirements.

### Surface

- `http.tls.Live`: zero-argument layer implementing `http.Tls`. Each
  `provide { http.tls.Live }` scope mints a fresh `http.TlsMintCap` via
  `http.TlsIssuer.next()` and maintains an isolated, mutex-guarded,
  generation-stamped slot table. Live linear `tls.io.Stream` instances sit in
  shared typed `std.hot` boxes so the slot-table mutex is never held across
  network or poll I/O.

`http.tls.Live` is the sole public export; `map_alpn` and `map_tls_error` are
package-private helpers.

### Ownership and lifecycle

- `connect(fd_raw_or_token, config)` validates the token and server name (via
  `tls.ServerName.parse`), loads trust anchors via `tls.TrustStore.system()`,
  draws and zeroizes a 32-byte handshake seed from `std.sys.Random`, configures
  the socket non-blocking, and drives the TLS 1.3 handshake over `tls.io.Wire`
  under `config.timeout_ms` (defaulting to 30 seconds when `0`, retrying `EINTR`,
  and offering `["h2", "http/1.1"]` when `config.alpn_h2` is `true`, otherwise
  `["http/1.1"]`), flushing the client `Finished` flight before returning
  `http.TlsOpened`.
- On any `connect` failure, `http.tls.Live` aborts the handshake, closes its
  `std.sys.Poller`, and releases the descriptor back via `std.os.into_raw`
  without calling `std.sys.Net.close`, so the caller retains ownership of the
  underlying descriptor or token as promised by `http.Tls.connect`.
- `connect_start(fd_raw_or_token, config)` performs the same validation, setup,
  and `tls.TlsHandshake.client` construction without blocking on handshake I/O,
  leaving descriptor ownership with the caller on error and transferring it to
  the returned linear `http.TlsStream` on success. `handshake_within(s,
  timeout_ns)` advances that single in-progress handshake (and flushes the
  final client `Finished` flight) in bounded 50 ms `CLOSE_POLL_SLICE_NS`
  slices, returning `None` when `timeout_ns` elapses without closing the
  stream, `Some(alpn)` once established, or failing on TLS/I/O/state error.
  `read_within` and `write_some_within` fail `TlsErrorKind.Protocol` until
  `handshake_within` returns `Some(alpn)`.
- On `connect` success (or `connect_start` success), `http.tls.Live` owns the
  descriptor inside the returned linear `http.TlsStream`. `read_within` (and
  the unbounded `http.Tls.read`
  helper) buffers any unread tail of a decrypted TLS record so returning at most
  `max_bytes` never drops plaintext, retries `EINTR`, and returns `None` when
  its `timeout_ns` elapses without closing the stream. `write_some_within`
  (and `http.Tls.write_some`) seals up to 16 KiB per call, drains queued
  ciphertext, returns `Some(n)` once sealed (so callers never double-seal on a
  flush timeout), and flushes queued ciphertext when passed an empty slice.
- `close(move s)` always consumes `s` via `http.TlsStream.unpack(cap, move s)`.
  Handles with a zero, foreign, out-of-range, or stale generation are ignored
  without touching any live slot. For a valid handle, `close` frees the slot,
  bumps its generation, closes the poller, zeroizes any buffered unread
  plaintext, and calls `tls.io.Stream.shutdown_write().close()`, which sends a
  best-effort `close_notify`, wipes the TLS session, and closes the underlying
  descriptor on every outcome.

### Verification

```sh
blood check pkg/http/tls
blood lint pkg/http/tls
blood test pkg/http/tls/native_tls_tests.blood
```

## API

Generated with `blood map` and `blood show` from blood 0.0.21. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/http/algebra.blood](#pkg-http-algebra-blood) | 30 |
| [pkg/http/app/api.blood](#pkg-http-app-api-blood) | 34 |
| [pkg/http/app/app.blood](#pkg-http-app-app-blood) | 49 |
| [pkg/http/app/derive_api.blood](#pkg-http-app-derive-api-blood) | 1 |
| [pkg/http/app/derive_query.blood](#pkg-http-app-derive-query-blood) | 29 |
| [pkg/http/app/error_response.blood](#pkg-http-app-error-response-blood) | 9 |
| [pkg/http/app/host_router.blood](#pkg-http-app-host-router-blood) | 19 |
| [pkg/http/app/middleware.blood](#pkg-http-app-middleware-blood) | 13 |
| [pkg/http/app/problem.blood](#pkg-http-app-problem-blood) | 19 |
| [pkg/http/app/route.blood](#pkg-http-app-route-blood) | 10 |
| [pkg/http/app/router.blood](#pkg-http-app-router-blood) | 37 |
| [pkg/http/app/routes.blood](#pkg-http-app-routes-blood) | 91 |
| [pkg/http/app/testkit.blood](#pkg-http-app-testkit-blood) | 38 |
| [pkg/http/app/with.blood](#pkg-http-app-with-blood) | 20 |
| [pkg/http/client/call.blood](#pkg-http-client-call-blood) | 8 |
| [pkg/http/client/client.blood](#pkg-http-client-client-blood) | 25 |
| [pkg/http/client/cookie_jar.blood](#pkg-http-client-cookie-jar-blood) | 17 |
| [pkg/http/client/decompress.blood](#pkg-http-client-decompress-blood) | 7 |
| [pkg/http/client/error.blood](#pkg-http-client-error-blood) | 9 |
| [pkg/http/client/headers.blood](#pkg-http-client-headers-blood) | 20 |
| [pkg/http/client/layers.blood](#pkg-http-client-layers-blood) | 6 |
| [pkg/http/client/live.blood](#pkg-http-client-live-blood) | 11 |
| [pkg/http/client/redirect.blood](#pkg-http-client-redirect-blood) | 3 |
| [pkg/http/client/request.blood](#pkg-http-client-request-blood) | 37 |
| [pkg/http/client/retry_math.blood](#pkg-http-client-retry-math-blood) | 4 |
| [pkg/http/client/retry.blood](#pkg-http-client-retry-blood) | 8 |
| [pkg/http/client/service.blood](#pkg-http-client-service-blood) | 39 |
| [pkg/http/client/stub.blood](#pkg-http-client-stub-blood) | 33 |
| [pkg/http/client/ws_client.blood](#pkg-http-client-ws-client-blood) | 55 |
| [pkg/http/date.blood](#pkg-http-date-blood) | 2 |
| [pkg/http/encode.blood](#pkg-http-encode-blood) | 4 |
| [pkg/http/form.blood](#pkg-http-form-blood) | 12 |
| [pkg/http/h1/chunked.blood](#pkg-http-h1-chunked-blood) | 10 |
| [pkg/http/h1/conn.blood](#pkg-http-h1-conn-blood) | 36 |
| [pkg/http/h1/egress_reactor.blood](#pkg-http-h1-egress-reactor-blood) | 11 |
| [pkg/http/h1/fetch.blood](#pkg-http-h1-fetch-blood) | 26 |
| [pkg/http/h1/outbound_reactor_pool.blood](#pkg-http-h1-outbound-reactor-pool-blood) | 2 |
| [pkg/http/h1/outbound_reactor.blood](#pkg-http-h1-outbound-reactor-blood) | 50 |
| [pkg/http/h1/pool.blood](#pkg-http-h1-pool-blood) | 14 |
| [pkg/http/h1/response.blood](#pkg-http-h1-response-blood) | 43 |
| [pkg/http/h1/socket.blood](#pkg-http-h1-socket-blood) | 25 |
| [pkg/http/h1/stream_client.blood](#pkg-http-h1-stream-client-blood) | 42 |
| [pkg/http/h2/fields.blood](#pkg-http-h2-fields-blood) | 15 |
| [pkg/http/h2/h2.blood](#pkg-http-h2-h2-blood) | 39 |
| [pkg/http/h2/hpack.blood](#pkg-http-h2-hpack-blood) | 46 |
| [pkg/http/h2/recv.blood](#pkg-http-h2-recv-blood) | 5 |
| [pkg/http/h2/send.blood](#pkg-http-h2-send-blood) | 21 |
| [pkg/http/h2/socket.blood](#pkg-http-h2-socket-blood) | 27 |
| [pkg/http/h3/conn.blood](#pkg-http-h3-conn-blood) | 29 |
| [pkg/http/h3/endpoint.blood](#pkg-http-h3-endpoint-blood) | 42 |
| [pkg/http/h3/frame.blood](#pkg-http-h3-frame-blood) | 17 |
| [pkg/http/h3/huffman.blood](#pkg-http-h3-huffman-blood) | 3 |
| [pkg/http/h3/qpack.blood](#pkg-http-h3-qpack-blood) | 20 |
| [pkg/http/h3/state.blood](#pkg-http-h3-state-blood) | 25 |
| [pkg/http/h3/types.blood](#pkg-http-h3-types-blood) | 62 |
| [pkg/http/h3/validate.blood](#pkg-http-h3-validate-blood) | 7 |
| [pkg/http/host_lookup_cached.blood](#pkg-http-host-lookup-cached-blood) | 15 |
| [pkg/http/html.blood](#pkg-http-html-blood) | 20 |
| [pkg/http/http.blood](#pkg-http-http-blood) | 44 |
| [pkg/http/internal/api.blood](#pkg-http-internal-api-blood) | 78 |
| [pkg/http/server/app_service.blood](#pkg-http-server-app-service-blood) | 34 |
| [pkg/http/server/duplex.blood](#pkg-http-server-duplex-blood) | 23 |
| [pkg/http/server/exchange.blood](#pkg-http-server-exchange-blood) | 35 |
| [pkg/http/server/offload.blood](#pkg-http-server-offload-blood) | 48 |
| [pkg/http/server/pipe.blood](#pkg-http-server-pipe-blood) | 15 |
| [pkg/http/server/reactor_stream.blood](#pkg-http-server-reactor-stream-blood) | 33 |
| [pkg/http/server/reactor.blood](#pkg-http-server-reactor-blood) | 33 |
| [pkg/http/server/server.blood](#pkg-http-server-server-blood) | 34 |
| [pkg/http/server/sse_hub.blood](#pkg-http-server-sse-hub-blood) | 22 |
| [pkg/http/server/static.blood](#pkg-http-server-static-blood) | 18 |
| [pkg/http/server/ticker.blood](#pkg-http-server-ticker-blood) | 3 |
| [pkg/http/server/timer_wheel.blood](#pkg-http-server-timer-wheel-blood) | 9 |
| [pkg/http/server/uring_reactor.blood](#pkg-http-server-uring-reactor-blood) | 38 |
| [pkg/http/server/worker.blood](#pkg-http-server-worker-blood) | 25 |
| [pkg/http/sse_writer.blood](#pkg-http-sse-writer-blood) | 12 |
| [pkg/http/sse.blood](#pkg-http-sse-blood) | 10 |
| [pkg/http/tls_service.blood](#pkg-http-tls-service-blood) | 23 |
| [pkg/http/tls/native_tls/provider.blood](#pkg-http-tls-native-tls-provider-blood) | 1 |
| [pkg/http/websocket.blood](#pkg-http-websocket-blood) | 12 |

## pkg/http/algebra.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-MethodSet"><a class="ref-name" href="#http-MethodSet">http.MethodSet</a></div>

```blood sig
pub struct MethodSet
```

Compact 32-bit `Copy` set of HTTP methods backed by `method_index` bit positions.

<div class="ref-item" id="http-ResponseHead"><a class="ref-name" href="#http-ResponseHead">http.ResponseHead</a></div>

```blood sig
pub struct ResponseHead { status: u16, headers: ClientHeaders }
```

Transport-neutral HTTP response head pairing a status code with validated, ordered,
multi-value `ClientHeaders`. Callers should keep hop-by-hop framing headers (such as
`Connection`) out of `ResponseHead`; transport writers filter them before wire emission.

<div class="ref-item" id="http-TraceContext"><a class="ref-name" href="#http-TraceContext">http.TraceContext</a></div>

```blood sig
pub struct TraceContext { version: u8, trace_id: [u8; 16], parent_id: [u8; 8], flags: u8 }
```

Parsed W3C Trace Context Level 1 `traceparent` value (`vv-trace_id-parent_id-flags`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-MethodSet-all_standard"><a class="ref-name" href="#http-MethodSet-all_standard">http.MethodSet.all_standard</a></div>

```blood sig
pub fn MethodSet.all_standard() -> MethodSet
```

Returns the `MethodSet` containing all 10 standard `Method` variants.

<div class="ref-item" id="http-MethodSet-bits"><a class="ref-name" href="#http-MethodSet-bits">http.MethodSet.bits</a></div>

```blood sig
pub fn MethodSet.bits(set: MethodSet) -> u32
```

Returns the underlying raw 32-bit method mask.

<div class="ref-item" id="http-MethodSet-contains"><a class="ref-name" href="#http-MethodSet-contains">http.MethodSet.contains</a></div>

```blood sig
pub fn MethodSet.contains(set: MethodSet, method: Method) -> bool
```

Whether `set` contains `method`.

<div class="ref-item" id="http-MethodSet-empty"><a class="ref-name" href="#http-MethodSet-empty">http.MethodSet.empty</a></div>

```blood sig
pub fn MethodSet.empty() -> MethodSet
```

Returns an empty `MethodSet`.

<div class="ref-item" id="http-MethodSet-insert"><a class="ref-name" href="#http-MethodSet-insert">http.MethodSet.insert</a></div>

```blood sig
pub fn MethodSet.insert(mut set: MethodSet, method: Method)
```

Inserts `method` into `set` in place.

<div class="ref-item" id="http-MethodSet-intersect"><a class="ref-name" href="#http-MethodSet-intersect">http.MethodSet.intersect</a></div>

```blood sig
pub fn MethodSet.intersect(a: MethodSet, b: MethodSet) -> MethodSet
```

Returns the intersection of `a` and `b`.

<div class="ref-item" id="http-MethodSet-is_empty"><a class="ref-name" href="#http-MethodSet-is_empty">http.MethodSet.is_empty</a></div>

```blood sig
pub fn MethodSet.is_empty(set: MethodSet) -> bool
```

Whether `set` contains no methods.

<div class="ref-item" id="http-MethodSet-len"><a class="ref-name" href="#http-MethodSet-len">http.MethodSet.len</a></div>

```blood sig
pub fn MethodSet.len(set: MethodSet) -> u32
```

Number of methods currently present in `set`.

<div class="ref-item" id="http-MethodSet-of"><a class="ref-name" href="#http-MethodSet-of">http.MethodSet.of</a></div>

```blood sig
pub fn MethodSet.of(method: Method) -> MethodSet
```

Returns a singleton `MethodSet` containing only `method`.

<div class="ref-item" id="http-MethodSet-remove"><a class="ref-name" href="#http-MethodSet-remove">http.MethodSet.remove</a></div>

```blood sig
pub fn MethodSet.remove(mut set: MethodSet, method: Method)
```

Removes `method` from `set` in place.

<div class="ref-item" id="http-MethodSet-union"><a class="ref-name" href="#http-MethodSet-union">http.MethodSet.union</a></div>

```blood sig
pub fn MethodSet.union(a: MethodSet, b: MethodSet) -> MethodSet
```

Returns the union of `a` and `b`.

<div class="ref-item" id="http-MethodSet-with"><a class="ref-name" href="#http-MethodSet-with">http.MethodSet.with</a></div>

```blood sig
pub fn MethodSet.with(set: MethodSet, method: Method) -> MethodSet
```

Returns a copy of `set` with `method` added.

<div class="ref-item" id="http-ResponseHead-content_type"><a class="ref-name" href="#http-ResponseHead-content_type">http.ResponseHead.content_type</a></div>

```blood sig
pub fn ResponseHead.content_type(h: ResponseHead) -> Option<str>
```

Returns the first `Content-Type` header value when present and UTF-8.

<div class="ref-item" id="http-ResponseHead-header"><a class="ref-name" href="#http-ResponseHead-header">http.ResponseHead.header</a></div>

```blood sig
pub fn ResponseHead.header(h: ResponseHead, name: str) -> Option<str>
```

Returns the first header value matching `name` (ASCII case-insensitive) when present and UTF-8.

<div class="ref-item" id="http-ResponseHead-new"><a class="ref-name" href="#http-ResponseHead-new">http.ResponseHead.new</a></div>

```blood sig
pub fn ResponseHead.new(status: u16) -> ResponseHead
```

Creates a `ResponseHead` with `status` and empty headers.

<div class="ref-item" id="http-ResponseHead-ok"><a class="ref-name" href="#http-ResponseHead-ok">http.ResponseHead.ok</a></div>

```blood sig
pub fn ResponseHead.ok() -> ResponseHead
```

Creates a `200 OK` `ResponseHead` with empty headers.

<div class="ref-item" id="http-ResponseHead-sse"><a class="ref-name" href="#http-ResponseHead-sse">http.ResponseHead.sse</a></div>

```blood sig
pub fn ResponseHead.sse() -> ResponseHead
```

Creates a transport-neutral `200 OK` SSE `ResponseHead` (`Content-Type: text/event-stream;
charset=utf-8` and `Cache-Control: no-cache`).

<div class="ref-item" id="http-ResponseHead-with_added_header"><a class="ref-name" href="#http-ResponseHead-with_added_header">http.ResponseHead.with_added_header</a></div>

```blood sig
pub fn ResponseHead.with_added_header(move h: ResponseHead, name: str, value: str) -> ResponseHead fails { InvalidHeader }
```

Appends `(name, value)` without replacing earlier matches (e.g. multiple `Set-Cookie` lines),
wiping previously stored headers if validation fails.

<div class="ref-item" id="http-ResponseHead-with_content_type"><a class="ref-name" href="#http-ResponseHead-with_content_type">http.ResponseHead.with_content_type</a></div>

```blood sig
pub fn ResponseHead.with_content_type(move h: ResponseHead, media_type: str) -> ResponseHead fails { InvalidHeader }
```

Sets `Content-Type` to `media_type`, wiping previously stored headers if validation fails.

<div class="ref-item" id="http-ResponseHead-with_header"><a class="ref-name" href="#http-ResponseHead-with_header">http.ResponseHead.with_header</a></div>

```blood sig
pub fn ResponseHead.with_header(move h: ResponseHead, name: str, value: str) -> ResponseHead fails { InvalidHeader }
```

Replaces any existing header matching `name` (ASCII case-insensitive) with `value`, wiping
previously stored headers if validation fails.

<div class="ref-item" id="http-TraceContext-child"><a class="ref-name" href="#http-TraceContext-child">http.TraceContext.child</a></div>

```blood sig
pub fn TraceContext.child(tc: TraceContext, parent_id: [u8; 8], sampled: bool) -> TraceContext
```

Derives a child version-`00` context preserving `tc.trace_id` with a new `parent_id` and
updated `sampled` bit (clearing reserved flag bits per W3C Trace Context §3.3).

<div class="ref-item" id="http-TraceContext-format"><a class="ref-name" href="#http-TraceContext-format">http.TraceContext.format</a></div>

```blood sig
pub fn TraceContext.format(tc: TraceContext) -> str
```

Formats `tc` as a canonical lowercase 55-byte version-`00` W3C `traceparent` header value.

Per W3C Trace Context Level 1 ("Versioning of traceparent"), because `TraceContext.parse`
drops unknown trailing fields, any `tc.version > 0` is emitted as version `00` with unrecognized
flag bits cleared (preserving only the sampled bit `0x01`). Callers that wish to forward a
future-version header untouched must retain and forward the raw input header string.

<div class="ref-item" id="http-TraceContext-from_span_context"><a class="ref-name" href="#http-TraceContext-from_span_context">http.TraceContext.from_span_context</a></div>

```blood sig
pub fn TraceContext.from_span_context(sc: std.log.SpanContext) -> Option<TraceContext>
```

Converts a valid `std.log.SpanContext` to a version-`00` `TraceContext`, preserving
`flags`. Returns `Option.None` when the span context has a zero `trace_id` or `span_id`.

<div class="ref-item" id="http-TraceContext-is_sampled"><a class="ref-name" href="#http-TraceContext-is_sampled">http.TraceContext.is_sampled</a></div>

```blood sig
pub fn TraceContext.is_sampled(tc: TraceContext) -> bool
```

Whether the W3C `sampled` bit (`0x01`) is set on `tc.flags`.

<div class="ref-item" id="http-TraceContext-is_valid"><a class="ref-name" href="#http-TraceContext-is_valid">http.TraceContext.is_valid</a></div>

```blood sig
pub fn TraceContext.is_valid(tc: TraceContext) -> bool
```

Whether `tc` has a non-`0xff` version and non-zero `trace_id` and `parent_id`.

<div class="ref-item" id="http-TraceContext-parse"><a class="ref-name" href="#http-TraceContext-parse">http.TraceContext.parse</a></div>

```blood sig
pub fn TraceContext.parse(raw: str) -> Option<TraceContext>
```

Parses a W3C `traceparent` header value (trims optional leading/trailing HTTP OWS).

Rejects uppercase hex, invalid lengths, `version == 0xff`, all-zero `trace_id`, all-zero
`parent_id`, and trailing bytes on version `00`. For future versions `01..=fe`, accepts the
55-byte prefix either at end-of-string or followed by `'-'` (W3C Trace Context Level 1,
"Versioning of traceparent").

<div class="ref-item" id="http-TraceContext-to_span_context"><a class="ref-name" href="#http-TraceContext-to_span_context">http.TraceContext.to_span_context</a></div>

```blood sig
pub fn TraceContext.to_span_context(tc: TraceContext) -> Option<std.log.SpanContext>
```

Converts a version-`00` `TraceContext` to a valid `std.log.SpanContext`, preserving
`flags`. Returns `Option.None` when `tc.version != 0` or either ID is all zero.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_MethodSet">std.Eq for http.MethodSet</code> <code id="http-Eq_for_ResponseHead">std.Eq for http.ResponseHead</code> <code id="http-Eq_for_TraceContext">std.Eq for http.TraceContext</code> <code id="http-Show_for_MethodSet">std.Show for http.MethodSet</code></p>


## pkg/http/app/api.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="http-api"><a class="ref-name" href="#http-api">http.api</a></div>

```blood sig
pub trait api
```

Service-level attribute marker for `@derive(http.Api)`: `@http.api(prefix: "/api/v1", summary: "...")`.

<div class="ref-item" id="http-Api"><a class="ref-name" href="#http-Api">http.Api</a></div>

```blood sig
pub trait Api
```

Transparent single-derive HTTP API over a pure Blood `service`.

<div class="ref-item" id="http-ApiTable"><a class="ref-name" href="#http-ApiTable">http.ApiTable</a></div>

```blood sig
pub trait ApiTable
```

Contract implemented by every `@derive(http.Api)` route-table struct `{T}.Routes` (and by
hand-written Rung 2 sub-routers mounted inside a Rung 3 `@derive(http.Api)` root via `@http.mount`).

**Parity invariant:** for every `b` whose `b.current_param_count()` equals `param_offset`,
`layout(base_id, param_offset)` must return the exact same `(table, next_id)` that
`register(mut b, base_id)` returns when registration succeeds.

<div class="ref-item" id="http-body"><a class="ref-name" href="#http-body">http.body</a></div>

```blood sig
pub trait body
```

Marks the JSON request body parameter decoded via `body_value` (`422` on invalid JSON):
`@http.body(payload)`.

<div class="ref-item" id="http-connect"><a class="ref-name" href="#http-connect">http.connect</a></div>

```blood sig
pub trait connect
```

Operation-level `CONNECT` route marker for `@derive(http.Api)`: `@http.connect(path: "/tunnel")`.

<div class="ref-item" id="http-cookies"><a class="ref-name" href="#http-cookies">http.cookies</a></div>

```blood sig
pub trait cookies
```

Binds operation parameter(s) to request cookies: `@http.cookies(sid: "session_id", pref)`.
Bare flags (or `""`) use the parameter's own name. Accepts `T` or `Option<T>`.

<div class="ref-item" id="http-delete"><a class="ref-name" href="#http-delete">http.delete</a></div>

```blood sig
pub trait delete
```

Operation-level `DELETE` route marker for `@derive(http.Api)`: `@http.delete(path: "/{id}")`.

<div class="ref-item" id="http-form"><a class="ref-name" href="#http-form">http.form</a></div>

```blood sig
pub trait form
```

Marks the `application/x-www-form-urlencoded` body parameter decoded via `Query`:
`@http.form(creds)`.

<div class="ref-item" id="http-get"><a class="ref-name" href="#http-get">http.get</a></div>

```blood sig
pub trait get
```

Operation-level `GET` route marker for `@derive(http.Api)`: `@http.get(path: "/{id}")`.

<div class="ref-item" id="http-head"><a class="ref-name" href="#http-head">http.head</a></div>

```blood sig
pub trait head
```

Operation-level `HEAD` route marker for `@derive(http.Api)`: `@http.head(path: "/{id}")`.

<div class="ref-item" id="http-headers"><a class="ref-name" href="#http-headers">http.headers</a></div>

```blood sig
pub trait headers
```

Binds operation parameter(s) to request headers: `@http.headers(tenant: "X-Tenant", accept)`.
Bare flags (or `""`) use the parameter's own name. Accepts `T` or `Option<T>`.

<div class="ref-item" id="http-last_wins"><a class="ref-name" href="#http-last_wins">http.last_wins</a></div>

```blood sig
pub trait last_wins
```

Keeps the last repeated query value on scalar or `Option<T>` parameter(s): `@http.last_wins(q)`.

<div class="ref-item" id="http-mount"><a class="ref-name" href="#http-mount">http.mount</a></div>

```blood sig
pub trait mount
```

Operation-level subtree mount marker for `@derive(http.Api)`:
`@http.mount(path: "/api/v1/orgs/{org}/todos")`.

<div class="ref-item" id="http-options"><a class="ref-name" href="#http-options">http.options</a></div>

```blood sig
pub trait options
```

Operation-level `OPTIONS` route marker for `@derive(http.Api)`: `@http.options(path: "/")`.

<div class="ref-item" id="http-patch"><a class="ref-name" href="#http-patch">http.patch</a></div>

```blood sig
pub trait patch
```

Operation-level `PATCH` route marker for `@derive(http.Api)`: `@http.patch(path: "/{id}")`.

<div class="ref-item" id="http-post"><a class="ref-name" href="#http-post">http.post</a></div>

```blood sig
pub trait post
```

Operation-level `POST` route marker for `@derive(http.Api)`: `@http.post(path: "/", status: 201)`.

<div class="ref-item" id="http-put"><a class="ref-name" href="#http-put">http.put</a></div>

```blood sig
pub trait put
```

Operation-level `PUT` route marker for `@derive(http.Api)`: `@http.put(path: "/{id}")`.

<div class="ref-item" id="http-query"><a class="ref-name" href="#http-query">http.query</a></div>

```blood sig
pub trait query
```

Operation-level `QUERY` route marker for `@derive(http.Api)`: `@http.query(path: "/search")`.

<div class="ref-item" id="http-query_params"><a class="ref-name" href="#http-query_params">http.query_params</a></div>

```blood sig
pub trait query_params
```

Binds operation parameter(s) to query-string keys: `@http.query_params(tags: "tag", q)`.
Bare flags (or `""`) use the parameter's own name. Accepts `T`, `Option<T>`, or `Vec<T>`.

<div class="ref-item" id="http-query_struct"><a class="ref-name" href="#http-query_struct">http.query_struct</a></div>

```blood sig
pub trait query_struct
```

Marks `@derive(http.Query)` struct parameter(s): `@http.query_struct(page)`.

<div class="ref-item" id="http-raw_body"><a class="ref-name" href="#http-raw_body">http.raw_body</a></div>

```blood sig
pub trait raw_body
```

Marks the raw unparsed request body bytes parameter (`[u8]` borrow or owned `Vec<u8>`). May be
paired with `body` or `form` (for example HMAC webhook verification): `@http.raw_body(raw)`.

<div class="ref-item" id="http-request"><a class="ref-name" href="#http-request">http.request</a></div>

```blood sig
pub trait request
```

Marks a Rung 2 escape-hatch parameter (`view`/`mut` `Request` or `RequestHead`):
`@http.request(req)`.

<div class="ref-item" id="http-trace"><a class="ref-name" href="#http-trace">http.trace</a></div>

```blood sig
pub trait trace
```

Operation-level `TRACE` route marker for `@derive(http.Api)`: `@http.trace(path: "/echo")`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-ApiContract"><a class="ref-name" href="#http-ApiContract">http.ApiContract</a></div>

```blood sig
pub struct ApiContract { name: str, prefix: str, summary: str, endpoints: std.Vec<EndpointContract> }
```

Canonical contract descriptor for a `@derive(http.Api)` service (including merged mounted APIs).

<div class="ref-item" id="http-EndpointContract"><a class="ref-name" href="#http-EndpointContract">http.EndpointContract</a></div>

```blood sig
pub struct EndpointContract { operation: str, method: Method, path: str, status: u16, summary: str, is_public: bool, max_body: std.Option<u64>, route_kind: RouteKind, body_plan: BodyPlan, encoding: ParamEncoding, params: std.Vec<ParamContract>, response_type: str, errors: std.Vec<str> }
```

Canonical metadata for one leaf HTTP endpoint emitted by `@derive(http.Api)`.

<div class="ref-item" id="http-ParamContract"><a class="ref-name" href="#http-ParamContract">http.ParamContract</a></div>

```blood sig
pub struct ParamContract { name: str, wire_name: str, location: ParamIn, type_name: str, required: bool, wildcard: bool }
```

Canonical metadata for one extracted wire parameter on an `EndpointContract`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-ParamIn"><a class="ref-name" href="#http-ParamIn">http.ParamIn</a></div>

```blood sig
pub enum ParamIn { Path, Query, Header, Cookie, Body, Form, RawBody }
```

Wire location of a documented parameter on an `EndpointContract`.

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="http-ApiTable-layout"><a class="ref-name" href="#http-ApiTable-layout">http.ApiTable.layout</a></div>

```blood sig
fn http.ApiTable.layout(base_id: u32, param_offset: u8) -> (Self, u32)
```

Computes this table's route-ID and parameter-offset layout starting at `(base_id, param_offset)`
with zero heap allocation, returning `(table, next_id)`.

<div class="ref-item" id="http-ApiTable-push_endpoints"><a class="ref-name" href="#http-ApiTable-push_endpoints">http.ApiTable.push_endpoints</a></div>

```blood sig
fn http.ApiTable.push_endpoints(prefix: str, mut out: std.Vec<EndpointContract>)
```

Appends every flattened `EndpointContract` under `prefix` into `out`.

<div class="ref-item" id="http-ApiTable-register"><a class="ref-name" href="#http-ApiTable-register">http.ApiTable.register</a></div>

```blood sig
fn http.ApiTable.register(mut b: RouterBuilder, base_id: u32) -> (Self, u32) fails { RouteConflict }
```

Registers every leaf route (and mounted subtree) into `b` starting at `base_id`, returning
`(table, next_id)`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-ApiContract-find"><a class="ref-name" href="#http-ApiContract-find">http.ApiContract.find</a></div>

```blood sig
pub fn ApiContract.find(c: ApiContract, name: str) -> Option<EndpointContract>
```

Looks up the first endpoint in `c` whose `operation` matches `name`.

<div class="ref-item" id="http-ApiContract-openapi"><a class="ref-name" href="#http-ApiContract-openapi">http.ApiContract.openapi</a></div>

```blood sig
pub fn ApiContract.openapi(c: ApiContract) -> str
```

Renders a summary-level OpenAPI JSON document for `c` using `openapi` (via `ApiContract.to_endpoints`).

<div class="ref-item" id="http-ApiContract-to_endpoints"><a class="ref-name" href="#http-ApiContract-to_endpoints">http.ApiContract.to_endpoints</a></div>

```blood sig
pub fn ApiContract.to_endpoints(c: ApiContract) -> Vec<Endpoint>
```

Returns each endpoint in `c` projected to `Endpoint` for `openapi`.

<div class="ref-item" id="http-EndpointContract-to_endpoint"><a class="ref-name" href="#http-EndpointContract-to_endpoint">http.EndpointContract.to_endpoint</a></div>

```blood sig
pub fn EndpointContract.to_endpoint(ep: EndpointContract) -> Endpoint
```

Projects `ep` onto the existing `Endpoint` summary row used by `openapi`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_ApiContract">Eq for http.ApiContract</code> <code id="http-Eq_for_EndpointContract">Eq for http.EndpointContract</code> <code id="http-Eq_for_ParamContract">Eq for http.ParamContract</code> <code id="http-Eq_for_ParamIn">Eq for http.ParamIn</code> <code id="http-Show_for_ApiContract">Show for http.ApiContract</code> <code id="http-Show_for_EndpointContract">Show for http.EndpointContract</code> <code id="http-Show_for_ParamContract">Show for http.ParamContract</code> <code id="http-Show_for_ParamIn">Show for http.ParamIn</code></p>


## pkg/http/app/app.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="http-App"><a class="ref-name" href="#http-App">http.App</a></div>

```blood sig
pub service App
```

Composable low-level HTTP application service.

Wrapping middleware layers implement `layer Wrap: http.App needs { http.App }` and forward
`routes` to the inner `App`. `dispatch` always invokes `App.handle` after matching the
request head so outer wrappers observe `OPTIONS` preflight, `404`, and `405` outcomes without
running the router twice.

<div class="ref-item" id="http-BodyIO"><a class="ref-name" href="#http-BodyIO">http.BodyIO</a></div>

```blood sig
pub service BodyIO
```

Minimal contract for lazy, head-first request body reading.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="http-BodyIO-Buffered"><a class="ref-name" href="#http-BodyIO-Buffered">http.BodyIO.Buffered</a></div>

```blood sig
pub layer http.BodyIO.Buffered(move data: std.bytes.Bytes): BodyIO
```

`BodyIO` layer serving slices from an in-memory `data` buffer. Tracks each reader's cursor
inside its `BodyReader` token (starting from `0` for `BodyReader.new`).

<div class="ref-item" id="http-BodyIO-Empty"><a class="ref-name" href="#http-BodyIO-Empty">http.BodyIO.Empty</a></div>

```blood sig
pub layer http.BodyIO.Empty: BodyIO
```

`BodyIO` layer representing an empty request body (every `read` returns `0`).

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-At"><a class="ref-name" href="#http-At">http.At</a></div>

```blood sig
pub struct At<R> { req: Request, table: R }
```

Typed mount cursor pairing a routed `Request` with a route-table marker `R` (for example a
zero-sized `TodosRoutes {}` marker).

<div class="ref-item" id="http-BodyReader"><a class="ref-name" href="#http-BodyReader">http.BodyReader</a></div>

```blood sig
pub linear struct BodyReader
```

Must-consume handle for lazy, head-first request body reads via `BodyIO`.

Every live `BodyReader` must be consumed by `BodyIO.finish` or `BodyIO.abort` (for
example with `errdefer http.BodyIO.abort(move r)` on early-exit paths).

<div class="ref-item" id="http-Request"><a class="ref-name" href="#http-Request">http.Request</a></div>

```blood sig
pub struct Request { head: RequestHead, body_span: std.bytes.Span, trailers: std.bytes.Span, params: [std.bytes.Span; 16], param_count: u8, route_id: u32, match_status: u16, allow: str, pattern: str, rx: std.bytes.Bytes }
```

An owned, routed HTTP request carrying its parsed head, framing spans, captured route
parameters (byte spans into `rx`), matched `route_id` (`http.NO_ROUTE` when unmatched),
match status (`200`, `404`, or `405`, or `0` before dispatch), canonical `Allow` header value
on `405` (empty otherwise), and reusable receive buffer `rx`.

Passing `mut req` through `App.handle` lets callers and servers retain and reuse `req.rx`'s
backing buffer across requests with zero heap allocations.

<p class="ref-kind">Service operations</p>

<div class="ref-item" id="http-App-handle"><a class="ref-name" href="#http-App-handle">http.App.handle</a></div>

```blood sig
fn http.App.handle(mut req: Request) -> Response
```

Handles one dispatched request, borrowing `req` mutably so the caller retains and reuses
`req.rx` across requests.

<div class="ref-item" id="http-App-routes"><a class="ref-name" href="#http-App-routes">http.App.routes</a></div>

```blood sig
fn http.App.routes(mut b: RouterBuilder) fails { RouteConflict }
```

Registers this application's routes into `b`.

<div class="ref-item" id="http-BodyIO-abort"><a class="ref-name" href="#http-BodyIO-abort">http.BodyIO.abort</a></div>

```blood sig
fn http.BodyIO.abort(move r: BodyReader)
```

Aborts `r` before completion (for example resetting or closing the underlying stream).

<div class="ref-item" id="http-BodyIO-finish"><a class="ref-name" href="#http-BodyIO-finish">http.BodyIO.finish</a></div>

```blood sig
fn http.BodyIO.finish(move r: BodyReader)
```

Finishes reading `r` cleanly and releases its underlying transport slot.

<div class="ref-item" id="http-BodyIO-read"><a class="ref-name" href="#http-BodyIO-read">http.BodyIO.read</a></div>

```blood sig
fn http.BodyIO.read(mut r: BodyReader, mut dst: std.bytes.Bytes, max_bytes: u64) -> u64 fails { std.sys.IoError }
```

Appends up to `max_bytes` body bytes into `dst`, returning the number of bytes appended
(`0` indicates EOF).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-At-bearer"><a class="ref-name" href="#http-At-bearer">http.At.bearer</a></div>

```blood sig
pub fn At.bearer<R>(r: At<R>) -> Option<str>
```

`Authorization: Bearer <token>` value, or `None` when absent or malformed.

<div class="ref-item" id="http-At-head"><a class="ref-name" href="#http-At-head">http.At.head</a></div>

```blood sig
pub fn At.head<R>(r: At<R>) -> RequestHead
```

Returns the `Copy` `RequestHead` of `r`'s underlying request.

<div class="ref-item" id="http-At-header"><a class="ref-name" href="#http-At-header">http.At.header</a></div>

```blood sig
pub fn At.header<R>(r: At<R>, name: str) -> Option<str>
```

OWS-trimmed UTF-8 value of the first header named `name` (ASCII case-insensitive).

<div class="ref-item" id="http-At-into_request"><a class="ref-name" href="#http-At-into_request">http.At.into_request</a></div>

```blood sig
pub fn At.into_request<R>(move r: At<R>) -> Request
```

Unwraps `r`, discarding its route-table marker and returning the owned `Request`.

<div class="ref-item" id="http-At-method"><a class="ref-name" href="#http-At-method">http.At.method</a></div>

```blood sig
pub fn At.method<R>(r: At<R>) -> Method
```

Request HTTP method.

<div class="ref-item" id="http-At-new"><a class="ref-name" href="#http-At-new">http.At.new</a></div>

```blood sig
pub fn At.new<R>(move req: Request, move table: R) -> At<R>
```

Pairs `req` with route-table marker `table`.

<div class="ref-item" id="http-At-param"><a class="ref-name" href="#http-At-param">http.At.param</a></div>

```blood sig
pub fn At.param<R>(r: At<R>, idx: u64) -> Option<str>
```

Captured route parameter at slot `idx`, or `None` when absent or invalid UTF-8.

<div class="ref-item" id="http-At-path"><a class="ref-name" href="#http-At-path">http.At.path</a></div>

```blood sig
pub fn At.path<R>(r: At<R>) -> [u8] from { r }
```

Request path bytes, borrowed from `r.req.rx` with zero allocation.

<div class="ref-item" id="http-At-query"><a class="ref-name" href="#http-At-query">http.At.query</a></div>

```blood sig
pub fn At.query<R>(r: At<R>) -> [u8] from { r }
```

Raw `?query` bytes (excluding the leading `?`), borrowed from `r.req.rx`.

<div class="ref-item" id="http-At-query_span"><a class="ref-name" href="#http-At-query_span">http.At.query_span</a></div>

```blood sig
pub fn At.query_span<R>(r: At<R>) -> std.bytes.Span
```

Byte span of the raw `?query` (excluding the leading `?`) inside `r.req.rx`.

<div class="ref-item" id="http-At-route_id"><a class="ref-name" href="#http-At-route_id">http.At.route_id</a></div>

```blood sig
pub fn At.route_id<R>(r: At<R>) -> u32
```

Matched route identifier, or `http.NO_ROUTE` when unmatched.

<div class="ref-item" id="http-At-route_pattern"><a class="ref-name" href="#http-At-route_pattern">http.At.route_pattern</a></div>

```blood sig
pub fn At.route_pattern<R>(r: At<R>) -> Option<view str> from { r }
```

Canonical registered route template for the matched route, or `None` when unmatched.

<div class="ref-item" id="http-At-wire"><a class="ref-name" href="#http-At-wire">http.At.wire</a></div>

```blood sig
pub fn At.wire<R>(r: At<R>) -> WireRequest
```

Returns the `Copy` `WireRequest` header/framing projection of `r`'s underlying request.

<div class="ref-item" id="http-BodyReader-from_token"><a class="ref-name" href="#http-BodyReader-from_token">http.BodyReader.from_token</a></div>

```blood sig
pub fn BodyReader.from_token(token: u64) -> BodyReader
```

Creates a `BodyReader` carrying a provider-defined token (for `BodyIO` implementations).

<div class="ref-item" id="http-BodyReader-into_token"><a class="ref-name" href="#http-BodyReader-into_token">http.BodyReader.into_token</a></div>

```blood sig
pub fn BodyReader.into_token(move r: BodyReader) -> u64
```

Consumes `r` and returns its provider-defined token (for `BodyIO` implementations).

<div class="ref-item" id="http-BodyReader-new"><a class="ref-name" href="#http-BodyReader-new">http.BodyReader.new</a></div>

```blood sig
pub fn BodyReader.new() -> BodyReader
```

Creates a `BodyReader` starting at token `0`.

<div class="ref-item" id="http-BodyReader-set_token"><a class="ref-name" href="#http-BodyReader-set_token">http.BodyReader.set_token</a></div>

```blood sig
pub fn BodyReader.set_token(mut r: BodyReader, token: u64)
```

Updates the provider-defined token carried by `r` (for `BodyIO` implementations).

<div class="ref-item" id="http-BodyReader-token"><a class="ref-name" href="#http-BodyReader-token">http.BodyReader.token</a></div>

```blood sig
pub fn BodyReader.token(r: BodyReader) -> u64
```

Returns the provider-defined token carried by `r` without consuming it.

<div class="ref-item" id="http-call"><a class="ref-name" href="#http-call">http.call</a></div>

```blood sig
pub fn call(method: Method, target: str, headers: str = "", body: str = "") -> Response needs { App }
```

Dispatches a synthetic in-memory HTTP/1.1 request against the provided `App` with no socket
I/O, compiling its routes once per call. Use `compile_app` + `dispatch` to reuse one
compiled `Router` and receive buffer across calls. `headers` and `body` default to empty;
non-empty `headers` lines are attached (appending a trailing `\r\n` when missing one),
`Host: localhost` is added whenever absent, and `body` bytes are attached (adding
`Content-Length` when `body` is non-empty and no framing header is already set). Returns
`500` carrying the formatted `RouteConflict` if route compilation fails, or the parser's
refusal status (`400`/`414`/`431`/`501`) if `target` or `headers` are malformed.

<div class="ref-item" id="http-compile_app"><a class="ref-name" href="#http-compile_app">http.compile_app</a></div>

```blood sig
pub fn compile_app() -> Router needs { App } fails { RouteConflict }
```

Collects routes from the provided `App` and compiles them into an immutable `Router`.

<div class="ref-item" id="http-dispatch"><a class="ref-name" href="#http-dispatch">http.dispatch</a></div>

```blood sig
pub fn dispatch(router: Router, mut req: Request) -> Response needs { App }
```

Matches `req`'s head against `router` (head-first), writes `req.route_id`, `req.pattern`,
`req.params[0..req.param_count]`, `req.match_status` (`200`, `404`, or `405`), and
`req.allow` (empty unless `405`), and invokes `App.handle`.

Performs zero heap allocations on `404` and on matched routes whose pattern fits inline (or
fits the reused `req.pattern` capacity), and on `405` whenever `Allow` fits inline.
Authority-form `CONNECT host:port` requests route as path `/` with the tunnel target stored
in `req.head.authority`. Unused `req.params` slots are cleared on every call. Note that on
`HEAD` requests the returned `Response` keeps its body intact so callers serializing with
`write_response` under `BodyMode.HeadOnly` emit the accurate `Content-Length` without
sending body bytes.

<div class="ref-item" id="http-Request-bearer"><a class="ref-name" href="#http-Request-bearer">http.Request.bearer</a></div>

```blood sig
pub fn Request.bearer(req: Request) -> Option<str>
```

Extracts the token from an `Authorization: Bearer <token>` header, or `None` when absent or
malformed. Delegates to `bearer_token`.

<div class="ref-item" id="http-Request-body_bytes"><a class="ref-name" href="#http-Request-body_bytes">http.Request.body_bytes</a></div>

```blood sig
pub fn Request.body_bytes(req: Request) -> [u8] from { req }
```

Raw request body bytes referenced by `req.body_span`, borrowed from `req.rx` with zero
allocation, or empty if the span ends past `req.rx.len()`.

<div class="ref-item" id="http-Request-from_wire"><a class="ref-name" href="#http-Request-from_wire">http.Request.from_wire</a></div>

```blood sig
pub fn Request.from_wire(wire: WireRequest, move rx: std.bytes.Bytes) -> Request
```

Wraps a parsed `WireRequest` and its owning receive buffer `rx` into an undispatched
`Request` (`route_id == http.NO_ROUTE`).

<div class="ref-item" id="http-Request-head"><a class="ref-name" href="#http-Request-head">http.Request.head</a></div>

```blood sig
pub fn Request.head(req: Request) -> RequestHead
```

Returns the `Copy` `RequestHead` of `req`.

<div class="ref-item" id="http-Request-header"><a class="ref-name" href="#http-Request-header">http.Request.header</a></div>

```blood sig
pub fn Request.header(req: Request, name: str) -> Option<str>
```

OWS-trimmed UTF-8 value of the first header named `name` (ASCII case-insensitive), or `None`
when absent, invalidly named, or non-UTF-8. Delegates to `request_header`.

<div class="ref-item" id="http-Request-into_rx"><a class="ref-name" href="#http-Request-into_rx">http.Request.into_rx</a></div>

```blood sig
pub fn Request.into_rx(move req: Request) -> std.bytes.Bytes
```

Consumes `req` and returns its underlying receive buffer `rx` for reuse.

<div class="ref-item" id="http-Request-json"><a class="ref-name" href="#http-Request-json">http.Request.json</a></div>

```blood sig
pub fn Request.json<T: std.Json>(req: Request) -> T fails { Answered }
```

Decodes `req`'s body bytes as JSON `T` via `body_value`, failing with `Answered` (`400` on
an out-of-bounds span or `422` `application/problem+json` on invalid JSON).

<div class="ref-item" id="http-Request-method"><a class="ref-name" href="#http-Request-method">http.Request.method</a></div>

```blood sig
pub fn Request.method(req: Request) -> Method
```

Request HTTP method.

<div class="ref-item" id="http-Request-param"><a class="ref-name" href="#http-Request-param">http.Request.param</a></div>

```blood sig
pub fn Request.param(req: Request, idx: u64) -> Option<str>
```

Captured route parameter at positional slot `idx` (`0..req.param_count`), or `None` when out
of range, out of bounds, or not valid UTF-8.

<div class="ref-item" id="http-Request-path"><a class="ref-name" href="#http-Request-path">http.Request.path</a></div>

```blood sig
pub fn Request.path(req: Request) -> [u8] from { req }
```

Request target without its `?query`, borrowed from `req.rx` with zero allocation.

<div class="ref-item" id="http-Request-query"><a class="ref-name" href="#http-Request-query">http.Request.query</a></div>

```blood sig
pub fn Request.query(req: Request) -> [u8] from { req }
```

Raw `?query` bytes (excluding the leading `?`), borrowed from `req.rx` with zero allocation,
or empty when the target carries no query.

<div class="ref-item" id="http-Request-query_span"><a class="ref-name" href="#http-Request-query_span">http.Request.query_span</a></div>

```blood sig
pub fn Request.query_span(req: Request) -> std.bytes.Span
```

Byte span of the raw `?query` (excluding the leading `?`) inside `req.rx`, or an empty span
when the target has no query or its offset exceeds `req.rx` / `u32.MAX`.

<div class="ref-item" id="http-Request-route_id"><a class="ref-name" href="#http-Request-route_id">http.Request.route_id</a></div>

```blood sig
pub fn Request.route_id(req: Request) -> u32
```

Matched route identifier, or `http.NO_ROUTE` when no route matched.

<div class="ref-item" id="http-Request-route_pattern"><a class="ref-name" href="#http-Request-route_pattern">http.Request.route_pattern</a></div>

```blood sig
pub fn Request.route_pattern(req: Request) -> Option<view str> from { req }
```

Canonical registered route template for the matched route (for example `"/todos/{id}"`), or
`None` before dispatch or on unmatched (`404`/`405`) requests.

<div class="ref-item" id="http-Request-wire"><a class="ref-name" href="#http-Request-wire">http.Request.wire</a></div>

```blood sig
pub fn Request.wire(req: Request) -> WireRequest
```

Returns the `Copy` `WireRequest` header/framing projection of `req` for helpers that
borrow `(WireRequest, [u8])` (such as `cors_preflight`, `apply_cors`, and `body_value`).

<div class="ref-item" id="http-unmatched_response"><a class="ref-name" href="#http-unmatched_response">http.unmatched_response</a></div>

```blood sig
pub fn unmatched_response(req: Request) -> Option<Response>
```

Returns the canonical `404` or `405` (with `Allow`) `Response` when `req` did not match a
route during `dispatch`, or `None` when `req` matched a route.


## pkg/http/app/derive_api.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-derive_api"><a class="ref-name" href="#http-derive_api">http.derive_api</a></div>

```blood sig
pub fn derive_api(s: std.meta.Schema) -> std.meta.DerivePlan
```

Deriver entry point referenced by `@deriver(derive_api, ...)` on `Api`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_ApiBindKind">Eq for http.ApiBindKind</code></p>


## pkg/http/app/derive_query.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="http-ParamValue"><a class="ref-name" href="#http-ParamValue">http.ParamValue</a></div>

```blood sig
pub trait ParamValue
```

Typed parser and unescaped formatter for a single HTTP parameter value.

`from_param` parses an already percent-decoded parameter value (callers at the path-segment
boundary decode `%XX` escapes via `std.url.decode_segment` first). `write_param`
appends the canonical unescaped representation; callers building URLs or queries apply RFC
3986 percent-encoding once at the boundary via `std.url.encode_component`.

<div class="ref-item" id="http-Query"><a class="ref-name" href="#http-Query">http.Query</a></div>

```blood sig
pub trait Query
```

Typed query-string decoder and encoder derived via `@derive(http.Query)`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-ParamValueAttrs"><a class="ref-name" href="#http-ParamValueAttrs">http.ParamValueAttrs</a></div>

```blood sig
pub struct ParamValueAttrs { rename: str }
```

Attribute keys accepted inside `@http.ParamValue(...)` on unit enum variants.

- `rename: str`: Explicit wire spelling for a unit enum variant (replaces default exact/lowercase matching).

<div class="ref-item" id="http-QueryAttrs"><a class="ref-name" href="#http-QueryAttrs">http.QueryAttrs</a></div>

```blood sig
pub struct QueryAttrs { rename: str, last_wins: bool }
```

Attribute keys accepted inside `@http.Query(...)` on struct fields.

- `rename: str`: Explicit query-string key name (defaults to the field's own name).
- `last_wins: bool`: Accept repeated occurrences of a scalar or `Option<T>` field, keeping the last value.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-ParamError"><a class="ref-name" href="#http-ParamError">http.ParamError</a></div>

```blood sig
pub enum ParamError { MalformedEscape { at: u64 }, Overflow { text: str, expected: str }, InvalidValue { text: str, expected: str } }
```

Failure returned when decoding a single HTTP path, query, header, or cookie parameter.

- `MalformedEscape { at: u64 }`: A `%` escape was truncated, held non-hex digits, or decoded to invalid UTF-8.
- `Overflow { text: str, expected: str }`: A numeric parameter was syntactically decimal but outside the target type's range.
- `InvalidValue { text: str, expected: str }`: The decoded text did not match the target type's grammar or allowed variants.

<div class="ref-item" id="http-QueryError"><a class="ref-name" href="#http-QueryError">http.QueryError</a></div>

```blood sig
pub enum QueryError { MalformedQuery { at: u64, detail: str }, MissingField { name: str }, DuplicateField { name: str }, InvalidField { name: str, detail: str } }
```

Failure returned when decoding an HTTP query string into a `@derive(http.Query)` struct.

- `MalformedQuery { at: u64, detail: str }`: A query key held a malformed `%` escape or invalid UTF-8 at byte offset `at`.
- `MissingField { name: str }`: A required field without a default was absent from the query string.
- `DuplicateField { name: str }`: A scalar or `Option<T>` field appeared more than once without `last_wins: true`.
- `InvalidField { name: str, detail: str }`: A field's value failed percent-decoding, UTF-8 validation, or typed parsing.

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="http-ParamValue-from_param"><a class="ref-name" href="#http-ParamValue-from_param">http.ParamValue.from_param</a></div>

```blood sig
fn http.ParamValue.from_param(value: str) -> Self from {} fails { ParamError }
```

Parses a single already percent-decoded parameter value.

<div class="ref-item" id="http-ParamValue-write_param"><a class="ref-name" href="#http-ParamValue-write_param">http.ParamValue.write_param</a></div>

```blood sig
fn http.ParamValue.write_param(value: Self, mut out: str)
```

Appends the canonical unescaped textual form of `value` to `out`.

<div class="ref-item" id="http-Query-from_query"><a class="ref-name" href="#http-Query-from_query">http.Query.from_query</a></div>

```blood sig
fn http.Query.from_query(raw: str) -> Self from {} fails { QueryError }
```

Parses a raw query string (without a leading `?`) into `Self`.

<div class="ref-item" id="http-Query-from_query_pairs"><a class="ref-name" href="#http-Query-from_query_pairs">http.Query.from_query_pairs</a></div>

```blood sig
fn http.Query.from_query_pairs(pairs: [(str, str)]) -> Self from {} fails { QueryError }
```

Decodes `Self` from already-parsed `(key, value)` pairs.

<div class="ref-item" id="http-Query-write_query"><a class="ref-name" href="#http-Query-write_query">http.Query.write_query</a></div>

```blood sig
fn http.Query.write_query(value: Self, mut out: str, mut has_any: bool)
```

Appends bare encoded query parameters for `value` to `out` (without a leading `?`),
separating pairs with `&` and updating `has_any`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-derive_param_value"><a class="ref-name" href="#http-derive_param_value">http.derive_param_value</a></div>

```blood sig
pub fn derive_param_value(s: std.meta.Schema) -> std.meta.DerivePlan
```

Compile-time deriver for `@derive(http.ParamValue)`.

<div class="ref-item" id="http-derive_query"><a class="ref-name" href="#http-derive_query">http.derive_query</a></div>

```blood sig
pub fn derive_query(s: std.meta.Schema) -> std.meta.DerivePlan
```

Compile-time deriver for `@derive(http.Query)`.

<div class="ref-item" id="http-format_param"><a class="ref-name" href="#http-format_param">http.format_param</a></div>

```blood sig
pub fn format_param<T: ParamValue>(value: T) -> str
```

Formats `value` as its unescaped `ParamValue` string.

<div class="ref-item" id="http-format_query"><a class="ref-name" href="#http-format_query">http.format_query</a></div>

```blood sig
pub fn format_query<Q: Query>(value: Q) -> str
```

Formats `value` as a bare query string (`key=value&...`, without a leading `?`; empty when no
fields emit a parameter).

<div class="ref-item" id="http-internal-decode_param_raw"><a class="ref-name" href="#http-internal-decode_param_raw">http.internal.decode_param_raw</a></div>

```blood sig
pub fn http.internal.decode_param_raw(raw: str) -> str fails { ParamError }
```

Strictly decodes `%XX` escapes and UTF-8 in `raw` (leaving `+` literal).

<div class="ref-item" id="http-internal-param_write_lit"><a class="ref-name" href="#http-internal-param_write_lit">http.internal.param_write_lit</a></div>

```blood sig
pub fn http.internal.param_write_lit(mut out: str, lit: str)
```

Appends a literal string `lit` to `out` (helper for derived unit-enum impls).

<div class="ref-item" id="http-internal-param_write_val"><a class="ref-name" href="#http-internal-param_write_val">http.internal.param_write_val</a></div>

```blood sig
pub fn http.internal.param_write_val<T: ParamValue>(value: T, mut out: str)
```

Appends `value`'s unescaped `ParamValue` text to `out` (helper for derived impls).

<div class="ref-item" id="http-internal-query_decode_opt"><a class="ref-name" href="#http-internal-query_decode_opt">http.internal.query_decode_opt</a></div>

```blood sig
pub fn http.internal.query_decode_opt<T: ParamValue>(pairs: [(str, str)], key: str, last_wins: bool) -> Option<T> fails { QueryError }
```

Decodes an optional query field named `key` from `pairs`.

<div class="ref-item" id="http-internal-query_decode_req"><a class="ref-name" href="#http-internal-query_decode_req">http.internal.query_decode_req</a></div>

```blood sig
pub fn http.internal.query_decode_req<T: ParamValue>(pairs: [(str, str)], key: str, last_wins: bool) -> T fails { QueryError }
```

Decodes a required scalar query field named `key` from `pairs`.

<div class="ref-item" id="http-internal-query_decode_vec"><a class="ref-name" href="#http-internal-query_decode_vec">http.internal.query_decode_vec</a></div>

```blood sig
pub fn http.internal.query_decode_vec<T: ParamValue>(pairs: [(str, str)], key: str) -> Vec<T> fails { QueryError }
```

Collects and decodes every occurrence of `key` in `pairs` in order.

<div class="ref-item" id="http-internal-query_has_key"><a class="ref-name" href="#http-internal-query_has_key">http.internal.query_has_key</a></div>

```blood sig
pub fn http.internal.query_has_key(pairs: [(str, str)], key: str) -> bool
```

Returns `true` when `pairs` contains at least one entry matching `key`.

<div class="ref-item" id="http-internal-query_write_opt"><a class="ref-name" href="#http-internal-query_write_opt">http.internal.query_write_opt</a></div>

```blood sig
pub fn http.internal.query_write_opt<T: ParamValue>(key: str, value: Option<T>, mut out: str, mut has_any: bool)
```

Appends one query pair when `value` is `Some`.

<div class="ref-item" id="http-internal-query_write_req"><a class="ref-name" href="#http-internal-query_write_req">http.internal.query_write_req</a></div>

```blood sig
pub fn http.internal.query_write_req<T: ParamValue>(key: str, value: T, mut out: str, mut has_any: bool)
```

Appends one RFC 3986 percent-encoded `key=value` pair to `out` (no leading `?`), inserting `&`
when `has_any` is `true`.

<div class="ref-item" id="http-internal-query_write_vec"><a class="ref-name" href="#http-internal-query_write_vec">http.internal.query_write_vec</a></div>

```blood sig
pub fn http.internal.query_write_vec<T: ParamValue>(key: str, values: Vec<T>, mut out: str, mut has_any: bool)
```

Appends one repeated query pair per element of `values`.

<div class="ref-item" id="http-ParamError-describe"><a class="ref-name" href="#http-ParamError-describe">http.ParamError.describe</a></div>

```blood sig
pub fn ParamError.describe(err: ParamError) -> str
```

Human-readable diagnostic for a `ParamError`.

<div class="ref-item" id="http-parse_query"><a class="ref-name" href="#http-parse_query">http.parse_query</a></div>

```blood sig
pub fn parse_query<Q: Query>(raw: str) -> Q fails { QueryError }
```

Parses `raw` (excluding a leading `?`) into `Q` via its `Query` implementation.

<div class="ref-item" id="http-parse_query_pairs"><a class="ref-name" href="#http-parse_query_pairs">http.parse_query_pairs</a></div>

```blood sig
pub fn parse_query_pairs(raw: str) -> Vec<(str, str)> fails { QueryError }
```

Strictly splits and decodes `raw` (`application/x-www-form-urlencoded`, excluding a leading `?`)
into `(key, value)` pairs, surfacing `QueryError` via `fails`.

<div class="ref-item" id="http-QueryError-describe"><a class="ref-name" href="#http-QueryError-describe">http.QueryError.describe</a></div>

```blood sig
pub fn QueryError.describe(err: QueryError) -> str
```

Human-readable diagnostic for a `QueryError`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_ParamError">Eq for http.ParamError</code> <code id="http-Eq_for_QueryError">Eq for http.QueryError</code> <code id="http-ParamValue_for_bool">ParamValue for bool</code> <code id="http-ParamValue_for_i16">ParamValue for i16</code> <code id="http-ParamValue_for_i32">ParamValue for i32</code> <code id="http-ParamValue_for_i64">ParamValue for i64</code> <code id="http-ParamValue_for_i8">ParamValue for i8</code> <code id="http-ParamValue_for_str">ParamValue for str</code> <code id="http-ParamValue_for_u16">ParamValue for u16</code> <code id="http-ParamValue_for_u32">ParamValue for u32</code> <code id="http-ParamValue_for_u64">ParamValue for u64</code> <code id="http-ParamValue_for_u8">ParamValue for u8</code> <code id="http-Show_for_ParamError">Show for http.ParamError</code> <code id="http-Show_for_QueryError">Show for http.QueryError</code> <code id="http-Status_for_ParamError">Status for http.ParamError</code> <code id="http-Status_for_QueryError">Status for http.QueryError</code></p>


## pkg/http/app/error_response.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="http-IntoResponse"><a class="ref-name" href="#http-IntoResponse">http.IntoResponse</a></div>

```blood sig
pub trait IntoResponse
```

Pure conversion from a value or domain error into an HTTP `Response`.

Implement this on an application error when it needs a custom code, message, or headers
(for example `Retry-After` via `Response.with_header`) beyond a static `Status`. Traits and
`impl`s stay strictly pure with no `needs`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-ErrorEnvelope"><a class="ref-name" href="#http-ErrorEnvelope">http.ErrorEnvelope</a></div>

```blood sig
pub struct ErrorEnvelope { code: str, message: str }
```

Wire shape of a JSON error response (`{"code":"...","message":"..."}`).

Shared by `Response.error_json` and `Response.status_json` via `Response.json` so encoding
and `std.json.decode<http.ErrorEnvelope>` stay identical and escape per RFC 8259.

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="http-IntoResponse-into_response"><a class="ref-name" href="#http-IntoResponse-into_response">http.IntoResponse.into_response</a></div>

```blood sig
fn http.IntoResponse.into_response(move value: Self) -> Response
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-Response-error_json"><a class="ref-name" href="#http-Response-error_json">http.Response.error_json</a></div>

```blood sig
pub fn Response.error_json(status: u16, code: str, message: str) -> Response
```

`application/json` error envelope `{"code":"...","message":"..."}` with `status`.

Reuses `Response.json` and `ErrorEnvelope` so `code` and `message` are escaped per
RFC 8259 by `std.json`. Like `Response.status`, `status` is stored verbatim and clamped
to `500` outside `100..=599` when `write_response` serializes the status line.

<div class="ref-item" id="http-Response-into_json_error"><a class="ref-name" href="#http-Response-into_json_error">http.Response.into_json_error</a></div>

```blood sig
pub fn Response.into_json_error(move a: Response) -> Response
```

Rewrites a plain-text error `Response` (`status >= 400` with an empty or `text/plain`
`content_type`, such as those emitted by `Response.status`, `Response.wrong_method`,
`path_u64`, `query_str`, and `@derive(http.Route)`) into a JSON `ErrorEnvelope`
while keeping `status` and all `headers` intact.

Trailing `\r`/`\n` bytes are stripped from text bodies so `Response.status(404)`
(`"Not Found\n"`) matches `Response.status_json(404)` byte for byte; empty bodies (including
after stripping) and binary `Body.Bytes` payloads fall back to `Response.status_json`.
Responses with `status < 400` or any non-plain-text media type (such as `application/json`,
`application/problem+json`, or `text/html`) are returned as-is.

<div class="ref-item" id="http-Response-status_json"><a class="ref-name" href="#http-Response-status_json">http.Response.status_json</a></div>

```blood sig
pub fn Response.status_json(status: u16) -> Response
```

JSON counterpart of `Response.status`: `application/json` with `status_error_code` as
`code` and `reason` as `message` (falling back to `"http_error"` and `"HTTP error"` when
`status` has no standard reason phrase).

<div class="ref-item" id="http-Response-status_json_of"><a class="ref-name" href="#http-Response-status_json_of">http.Response.status_json_of</a></div>

```blood sig
pub fn Response.status_json_of<E: Status>(err: E) -> Response
```

JSON error answer for any value whose type implements `Status`. Reads only the error's
status via `status_of`, so fields such as `std.sys.IoError` paths never leak.

<div class="ref-item" id="http-Response-wrong_method_json"><a class="ref-name" href="#http-Response-wrong_method_json">http.Response.wrong_method_json</a></div>

```blood sig
pub fn Response.wrong_method_json(allow: str) -> Response
```

JSON counterpart of `Response.wrong_method`: `405` with `Allow: <allow>` set through
`Response.with_header` (so invalid or CRLF-bearing values are rejected) and a JSON error body.

<div class="ref-item" id="http-status_error_code"><a class="ref-name" href="#http-status_error_code">http.status_error_code</a></div>

```blood sig
pub fn status_error_code(status: u16) -> str
```

Machine-readable lowercase snake_case error code for `status`, matching the phrases of
`reason` (backed by `status_line`) without allocating per call. Returns
`"http_error"` when `status` has no standard reason phrase.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_ErrorEnvelope">Eq for http.ErrorEnvelope</code> <code id="http-IntoResponse_for_Answered">IntoResponse for http.Answered</code> <code id="http-IntoResponse_for_Response">IntoResponse for http.Response</code> <code id="http-Json_for_ErrorEnvelope">std.Json for http.ErrorEnvelope</code> <code id="http-Show_for_ErrorEnvelope">Show for http.ErrorEnvelope</code></p>


## pkg/http/app/host_router.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-HostRouter"><a class="ref-name" href="#http-HostRouter">http.HostRouter</a></div>

```blood sig
pub struct HostRouter
```

Compiled immutable virtual-host router mapping validated TLS SNI + HTTP `Host` values to
`Router` instances with zero heap allocations on lookup.

<div class="ref-item" id="http-HostRouterBuilder"><a class="ref-name" href="#http-HostRouterBuilder">http.HostRouterBuilder</a></div>

```blood sig
pub struct HostRouterBuilder
```

Mutable builder that collects per-host `Router` tables and compiles them into an immutable
`HostRouter`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-HostConflict"><a class="ref-name" href="#http-HostConflict">http.HostConflict</a></div>

```blood sig
pub enum HostConflict { InvalidHost { host: str, reason: str }, DuplicateHost { host: str }, DuplicateDefault }
```

Registration failure returned by `HostRouterBuilder.add_host` and
`HostRouterBuilder.set_default`.

- `InvalidHost { host: str, reason: str }`: Host pattern is empty, includes a port, uses an invalid wildcard, or violates hostname / IP literal syntax.
- `DuplicateHost { host: str }`: Two registrations canonicalize to the same exact host (or IPv6 address) or wildcard domain.
- `DuplicateDefault`: `HostRouterBuilder.set_default` was called more than once.

<div class="ref-item" id="http-HostMatch"><a class="ref-name" href="#http-HostMatch">http.HostMatch</a></div>

```blood sig
pub enum HostMatch { Found { host_index: u32, index: u64, param_count: u8 }, WrongMethod { host_index: u32, allow: view str }, NotFound, HostMismatch, InvalidHost }
```

Zero-allocation combined host and path match outcome returned by `HostRouter.match_bytes`.

- `Found { host_index: u32, index: u64, param_count: u8 }`: Matched virtual host `host_index` and route `index` with `param_count` captured spans.
- `WrongMethod { host_index: u32, allow: view str }`: Matched virtual host `host_index` and path leaf, excluding the requested method (`405`).
- `NotFound`: No virtual host matched, or the matched virtual host had no route for the path (`404`).
- `HostMismatch`: TLS SNI and HTTP `Host` disagreed (`421 Misdirected Request`).
- `InvalidHost`: `Host` header or TLS SNI was empty or malformed (`400`).

<div class="ref-item" id="http-HostSelect"><a class="ref-name" href="#http-HostSelect">http.HostSelect</a></div>

```blood sig
pub enum HostSelect { Exact { index: u32 }, Wildcard { index: u32 }, Default { index: u32 }, NotFound, Mismatch, InvalidHost }
```

Zero-allocation host-selection outcome returned by `HostRouter.select_host` and
`HostRouter.select_sni`.

- `Exact { index: u32 }`: Matched exact virtual host at `index`.
- `Wildcard { index: u32 }`: Matched single-label wildcard virtual host at `index`.
- `Default { index: u32 }`: Matched the fallback default virtual host at `index`.
- `NotFound`: No virtual host (and no default router) matched the validated host.
- `Mismatch`: TLS SNI and HTTP `Host` resolved to different hosts (reply `421 Misdirected Request`).
- `InvalidHost`: `Host` header or TLS SNI value was empty or syntactically invalid (reply `400`).

<div class="ref-item" id="http-HostTargetMatch"><a class="ref-name" href="#http-HostTargetMatch">http.HostTargetMatch</a></div>

```blood sig
pub enum HostTargetMatch { Found { host_index: u32, index: u64, param_count: u8, query: ParamSpan, has_query: bool, policy: PolicySummary }, OptionsStar { host_index: u32, allow: view str }, WrongMethod { host_index: u32, allow: view str }, NotFound, BadTarget, HostMismatch, InvalidHost }
```

Zero-allocation combined host and raw request-target match outcome returned by
`HostRouter.match_target_bytes`.

- `Found { host_index: u32, index: u64, param_count: u8, query: ParamSpan, has_query: bool, policy: PolicySummary }`: Matched virtual host `host_index` and route `index` with `param_count` captured spans, raw query span inside `target`, and flattened route `PolicySummary`.
- `OptionsStar { host_index: u32, allow: view str }`: Matched virtual host `host_index` for asterisk-form `OPTIONS *` (`204` with `Allow`).
- `WrongMethod { host_index: u32, allow: view str }`: Matched virtual host `host_index` and path leaf, excluding the requested method (`405`).
- `NotFound`: No virtual host matched, or the matched virtual host had no route for the path (`404`).
- `BadTarget`: Matched a virtual host, but the request target was malformed or disallowed (`400`).
- `HostMismatch`: TLS SNI and HTTP `Host` disagreed (`421 Misdirected Request`).
- `InvalidHost`: `Host` header or TLS SNI was empty or malformed (`400`).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-NO_HOST"><a class="ref-name" href="#http-NO_HOST">http.NO_HOST</a></div>

```blood sig
pub const NO_HOST: u32
```

Sentinel virtual-host identifier indicating that no default or matching host is present.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-HostRouter-has_default"><a class="ref-name" href="#http-HostRouter-has_default">http.HostRouter.has_default</a></div>

```blood sig
pub fn HostRouter.has_default(h: HostRouter) -> bool
```

Whether `h` has a registered default fallback router.

<div class="ref-item" id="http-HostRouter-len"><a class="ref-name" href="#http-HostRouter-len">http.HostRouter.len</a></div>

```blood sig
pub fn HostRouter.len(h: HostRouter) -> u64
```

Number of compiled virtual-host routers stored in `h` (including the default router).

<div class="ref-item" id="http-HostRouter-match_bytes"><a class="ref-name" href="#http-HostRouter-match_bytes">http.HostRouter.match_bytes</a></div>

```blood sig
pub fn HostRouter.match_bytes(h: HostRouter, sni: Option<[u8]>, host: [u8], method: Method, path: [u8], mut spans: [ParamSpan; 16]) -> HostMatch from { h }
```

Selects the virtual host for `(sni, host)` and runs `Router.match_bytes` against its compiled
router with zero heap allocations.

<div class="ref-item" id="http-HostRouter-match_target_bytes"><a class="ref-name" href="#http-HostRouter-match_target_bytes">http.HostRouter.match_target_bytes</a></div>

```blood sig
pub fn HostRouter.match_target_bytes(h: HostRouter, sni: Option<[u8]>, host: [u8], method: Method, target: [u8], mut spans: [ParamSpan; 16]) -> HostTargetMatch from { h }
```

Selects the virtual host for `(sni, host)` and runs `Router.match_target_bytes` against its
compiled router with zero heap allocations (including per-host `OPTIONS *`).

<div class="ref-item" id="http-HostRouter-router"><a class="ref-name" href="#http-HostRouter-router">http.HostRouter.router</a></div>

```blood sig
pub fn HostRouter.router(h: HostRouter, index: u32) -> Option<view Router> from { h }
```

Borrows the compiled `Router` at `index`, or `.None` when out of bounds.

<div class="ref-item" id="http-HostRouter-select_host"><a class="ref-name" href="#http-HostRouter-select_host">http.HostRouter.select_host</a></div>

```blood sig
pub fn HostRouter.select_host(h: HostRouter, sni: Option<[u8]>, host: [u8]) -> HostSelect
```

Selects a virtual host from optional TLS SNI `sni` and HTTP `Host` header `host` with zero heap
allocations.

Validates `host` (RFC 9110 §7.2, stripping any `:port` in `1..=65535` and at most one trailing
dot on DNS hostnames). When `sni` is `.Some`, validates it per RFC 6066 §3 and rejects any
disagreement with `Host` via `HostSelect.Mismatch` (`421 Misdirected Request`), even when both
hosts would match the same wildcard or a default router is installed.

<div class="ref-item" id="http-HostRouter-select_sni"><a class="ref-name" href="#http-HostRouter-select_sni">http.HostRouter.select_sni</a></div>

```blood sig
pub fn HostRouter.select_sni(h: HostRouter, sni: [u8]) -> HostSelect
```

Selects a virtual host from a raw TLS SNI `HostName` (RFC 6066 §3: DNS hostname without port,
brackets, trailing dot, or IP literal) with zero heap allocations.

<div class="ref-item" id="http-HostRouterBuilder-add_host"><a class="ref-name" href="#http-HostRouterBuilder-add_host">http.HostRouterBuilder.add_host</a></div>

```blood sig
pub fn HostRouterBuilder.add_host(mut b: HostRouterBuilder, pattern: str, move router: Router) -> u32 fails { HostConflict }
```

Registers `router` under `pattern` and returns its assigned `host_index`.

Accepts exact RFC 1123 DNS hostnames (ASCII case-insensitive, optional single trailing dot),
dotted-quad IPv4 literals (`"127.0.0.1"`), bracketed RFC 4291 IPv6 literals (`"[::1]"`), and
single-label wildcard DNS patterns (`"*.example.com"`). Ports, unbracketed IPv6 literals,
multi-label/partial wildcards (`"*"`, `"*.*"`, `"a.*.com"`, `"foo*.com"`), wildcard IP literals,
and duplicate canonical patterns are rejected.

<div class="ref-item" id="http-HostRouterBuilder-compile"><a class="ref-name" href="#http-HostRouterBuilder-compile">http.HostRouterBuilder.compile</a></div>

```blood sig
pub fn HostRouterBuilder.compile(move b: HostRouterBuilder) -> HostRouter
```

Compiles all virtual hosts registered in `b` into an immutable `HostRouter`.

<div class="ref-item" id="http-HostRouterBuilder-len"><a class="ref-name" href="#http-HostRouterBuilder-len">http.HostRouterBuilder.len</a></div>

```blood sig
pub fn HostRouterBuilder.len(b: HostRouterBuilder) -> u64
```

Number of virtual-host routers currently registered in `b` (including the default router).

<div class="ref-item" id="http-HostRouterBuilder-new"><a class="ref-name" href="#http-HostRouterBuilder-new">http.HostRouterBuilder.new</a></div>

```blood sig
pub fn HostRouterBuilder.new() -> HostRouterBuilder
```

Creates an empty `HostRouterBuilder`.

<div class="ref-item" id="http-HostRouterBuilder-set_default"><a class="ref-name" href="#http-HostRouterBuilder-set_default">http.HostRouterBuilder.set_default</a></div>

```blood sig
pub fn HostRouterBuilder.set_default(mut b: HostRouterBuilder, move router: Router) -> u32 fails { HostConflict }
```

Registers the fallback `router` selected when a validated host (with matching TLS SNI, if
present) matches no exact or wildcard virtual host. Returns its assigned `host_index`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_HostConflict">Eq for http.HostConflict</code> <code id="http-Eq_for_HostMatch">std.Eq for http.HostMatch</code> <code id="http-Eq_for_HostSelect">Eq for http.HostSelect</code> <code id="http-Eq_for_HostTargetMatch">std.Eq for http.HostTargetMatch</code> <code id="http-Eq_for_Ipv6HostKey">Eq for http.Ipv6HostKey</code> <code id="http-Hash_for_Ipv6HostKey">Hash for http.Ipv6HostKey</code> <code id="http-Show_for_HostConflict">Show for http.HostConflict</code> <code id="http-Show_for_HostMatch">std.Show for http.HostMatch</code> <code id="http-Show_for_HostSelect">Show for http.HostSelect</code> <code id="http-Show_for_HostTargetMatch">std.Show for http.HostTargetMatch</code></p>


## pkg/http/app/middleware.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-CorsConfig"><a class="ref-name" href="#http-CorsConfig">http.CorsConfig</a></div>

```blood sig
pub struct CorsConfig { allow_origins: std.Vec<str>, allow_methods: str, allow_headers: str, allow_credentials: bool, max_age_secs: std.Option<u64> }
```

Cross-Origin Resource Sharing policy (Fetch §4.9) for `cors_preflight` and `apply_cors`.

`allow_origins` defaults to empty (fail closed: no cross-origin access is granted). Pass
`["*"]` for a public uncredentialed API or an explicit list of serialized origins such as
`["https://app.example.com"]`. When `allow_credentials` is `true`, any `"*"` entry in
`allow_origins` is ignored rather than emitted or blindly reflected; list explicit origins
instead.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-api_key_header"><a class="ref-name" href="#http-api_key_header">http.api_key_header</a></div>

```blood sig
pub fn api_key_header(req: WireRequest, rx: [u8], header_name: str) -> Option<str>
```

Returns the OWS-trimmed non-empty UTF-8 value of `header_name` (ASCII case-insensitive), or
`None` when the header is absent, invalid UTF-8, or empty after trimming.

<div class="ref-item" id="http-apply_cors"><a class="ref-name" href="#http-apply_cors">http.apply_cors</a></div>

```blood sig
pub fn apply_cors(req: WireRequest, rx: [u8], mut ans: Response, config: CorsConfig)
```

Appends the CORS headers permitted by `config` for `req` onto `ans` (for any status code,
including `4xx`/`5xx` error answers).

- Adds `Vary: Origin` whenever the response varies by `Origin` (an explicit allowlist is
  active without an uncredentialed `"*"` wildcard), preserving other `Vary` tokens.
- Adds `Access-Control-Allow-Origin` (`*` or the matched origin) and, when
  `config.allow_credentials` is `true` for an explicit match, `Access-Control-Allow-Credentials:
  true`.
- On `OPTIONS` requests with a permitted origin, also adds `Access-Control-Allow-Methods`
  (when non-empty), `Access-Control-Allow-Headers` (when non-empty), and
  `Access-Control-Max-Age` (when `Some`).
- Skips headers already present on `ans` (case-insensitive) so calling `apply_cors` after
  `cors_preflight` is idempotent, and passes every header through `Response.with_added_header` to
  reject CR/LF or control-byte injection.

<div class="ref-item" id="http-At-apply_cors"><a class="ref-name" href="#http-At-apply_cors">http.At.apply_cors</a></div>

```blood sig
pub fn At.apply_cors<R>(r: At<R>, mut response: Response, config: CorsConfig)
```

Appends the CORS headers permitted by `config` for `r` onto `response`. Delegates to
`Request.apply_cors`.

<div class="ref-item" id="http-At-cors_preflight"><a class="ref-name" href="#http-At-cors_preflight">http.At.cors_preflight</a></div>

```blood sig
pub fn At.cors_preflight<R>(r: At<R>, config: CorsConfig) -> Option<Response>
```

Handles a CORS preflight request (`OPTIONS` carrying an `Origin` header) for `r`. Delegates to
`Request.cors_preflight`.

<div class="ref-item" id="http-bearer_token"><a class="ref-name" href="#http-bearer_token">http.bearer_token</a></div>

```blood sig
pub fn bearer_token(req: WireRequest, rx: [u8]) -> Option<str>
```

<div class="ref-item" id="http-ClientResponse-retry_after_secs"><a class="ref-name" href="#http-ClientResponse-retry_after_secs">http.ClientResponse.retry_after_secs</a></div>

```blood sig
pub fn ClientResponse.retry_after_secs(r: ClientResponse) -> Option<u64>
```

Parses `r`'s `Retry-After` header as non-negative delta seconds via
`parse_retry_after_secs`, returning `None` when absent or not a valid `u64` delay.

<div class="ref-item" id="http-cors_preflight"><a class="ref-name" href="#http-cors_preflight">http.cors_preflight</a></div>

```blood sig
pub fn cors_preflight(req: WireRequest, rx: [u8], config: CorsConfig) -> Option<Response>
```

Handles a CORS preflight request (`OPTIONS` carrying an `Origin` header) by returning a
`204 No Content` `Response` populated via `apply_cors`.

Returns `None` for non-`OPTIONS` requests and for `OPTIONS` requests without an `Origin`
header so normal routing continues untouched. Disallowed origins still receive `204` with no
`Access-Control-Allow-*` headers so browsers reject the request without running the route.

<div class="ref-item" id="http-OpenedResponse-retry_after_secs"><a class="ref-name" href="#http-OpenedResponse-retry_after_secs">http.OpenedResponse.retry_after_secs</a></div>

```blood sig
pub fn OpenedResponse.retry_after_secs(r: OpenedResponse) -> Option<u64>
```

Parses `r`'s `Retry-After` header as non-negative delta seconds via
`parse_retry_after_secs`, returning `None` when absent or not a valid `u64` delay.

<div class="ref-item" id="http-Reply-retry_after_secs"><a class="ref-name" href="#http-Reply-retry_after_secs">http.Reply.retry_after_secs</a></div>

```blood sig
pub fn Reply.retry_after_secs(r: Reply) -> Option<u64>
```

Parses `r`'s `Retry-After` header as non-negative delta seconds via
`parse_retry_after_secs`, returning `None` when absent or not a valid `u64` delay.

<div class="ref-item" id="http-request_header"><a class="ref-name" href="#http-request_header">http.request_header</a></div>

```blood sig
pub fn request_header(req: WireRequest, rx: [u8], name: str) -> Option<str>
```

Returns the OWS-trimmed UTF-8 value of the first header named `name` (ASCII
case-insensitive) in `req`'s head, or `None` when `name` is empty, contains `:`, is absent,
or holds non-UTF-8 bytes.

Delegates to [`http.header`](pkg-http.html#http-header) (so absolute-form requests resolve `Host` from `authority`) and
[`http.text`](pkg-http.html#http-text). Returns `Some("")` when the header is present with an empty value.

<div class="ref-item" id="http-Request-apply_cors"><a class="ref-name" href="#http-Request-apply_cors">http.Request.apply_cors</a></div>

```blood sig
pub fn Request.apply_cors(req: Request, mut response: Response, config: CorsConfig)
```

Appends the CORS headers permitted by `config` for `req` onto `response`. Delegates to
`apply_cors`.

<div class="ref-item" id="http-Request-cors_preflight"><a class="ref-name" href="#http-Request-cors_preflight">http.Request.cors_preflight</a></div>

```blood sig
pub fn Request.cors_preflight(req: Request, config: CorsConfig) -> Option<Response>
```

Handles a CORS preflight request (`OPTIONS` carrying an `Origin` header) for `req`. Delegates to
`cors_preflight`.


## pkg/http/app/problem.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="http-Problem"><a class="ref-name" href="#http-Problem">http.Problem</a></div>

```blood sig
pub trait Problem
```

Pure conversion from a domain error into RFC 9457 `ProblemDetails`.

Traits and `impl`s stay strictly pure (`from {}`, no `needs`), matching `IntoResponse`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-ProblemDetails"><a class="ref-name" href="#http-ProblemDetails">http.ProblemDetails</a></div>

```blood sig
pub struct ProblemDetails { kind: str, title: str, status: std.Option<u16>, detail: str, instance: str }
```

Standard members of an RFC 9457 Problem Details object.

Empty string fields and an absent `status` are omitted on encode and default back on decode,
so `std.json.decode<http.ProblemDetails>` accepts partial objects per RFC 9457 §3.1.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-ProblemPolicy"><a class="ref-name" href="#http-ProblemPolicy">http.ProblemPolicy</a></div>

```blood sig
pub enum ProblemPolicy { Redact, IncludeDetails }
```

Controls whether diagnostic `detail` strings are exposed on `5xx` RFC 9457 Problem Details
responses. Defaults to `ProblemPolicy.Redact` (fail-closed) so internal database errors,
filesystem paths, or driver messages never leak in production unless a caller opts in.

- `Redact`: Omits `detail` on `5xx` (and out-of-range clamped) responses.
- `IncludeDetails`: Preserves caller-supplied `detail` on `5xx` responses (for development and tests).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-PROBLEM_BLANK_TYPE"><a class="ref-name" href="#http-PROBLEM_BLANK_TYPE">http.PROBLEM_BLANK_TYPE</a></div>

```blood sig
pub const PROBLEM_BLANK_TYPE: str
```

Default RFC 9457 §4.2.1 problem type URI when no specific `type` is provided.

<div class="ref-item" id="http-PROBLEM_MEDIA_TYPE"><a class="ref-name" href="#http-PROBLEM_MEDIA_TYPE">http.PROBLEM_MEDIA_TYPE</a></div>

```blood sig
pub const PROBLEM_MEDIA_TYPE: str
```

Canonical media type for RFC 9457 Problem Details responses.

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="http-Problem-into_problem"><a class="ref-name" href="#http-Problem-into_problem">http.Problem.into_problem</a></div>

```blood sig
fn http.Problem.into_problem(move value: Self) -> ProblemDetails from {}
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-problem"><a class="ref-name" href="#http-problem">http.problem</a></div>

```blood sig
pub fn problem(status: u16, detail: str) -> Response
```

`application/problem+json` response for `status` (clamped to `500` outside `100..=599`) with
canonical reason title and `detail`. For untrusted internal errors, prefer `ProblemPolicy`.

<div class="ref-item" id="http-ProblemDetails-effective_type"><a class="ref-name" href="#http-ProblemDetails-effective_type">http.ProblemDetails.effective_type</a></div>

```blood sig
pub fn ProblemDetails.effective_type(p: ProblemDetails) -> str
```

The effective RFC 9457 §4.2.1 problem type URI: `p.kind` when non-empty, else
`PROBLEM_BLANK_TYPE`.

<div class="ref-item" id="http-ProblemDetails-from_status"><a class="ref-name" href="#http-ProblemDetails-from_status">http.ProblemDetails.from_status</a></div>

```blood sig
pub fn ProblemDetails.from_status(status: u16) -> ProblemDetails
```

Builds an `about:blank`-semantics problem for `status` (clamped to `500` outside
`100..=599` via `valid_status` so the JSON `status` member matches the wire HTTP status
line per RFC 9457 §3.1.2), populating `title` from `reason` (falling back to `"HTTP error"`
when a valid status code has no standard reason phrase).

<div class="ref-item" id="http-ProblemPolicy-apply"><a class="ref-name" href="#http-ProblemPolicy-apply">http.ProblemPolicy.apply</a></div>

```blood sig
pub fn ProblemPolicy.apply(policy: ProblemPolicy, move details: ProblemDetails) -> Response
```

Applies `policy` to `details`: when `policy` is `ProblemPolicy.Redact` and the effective
clamped status (`details.status ?? 500`) is `>= 500`, clears `details.detail` before encoding.

<div class="ref-item" id="http-ProblemPolicy-development"><a class="ref-name" href="#http-ProblemPolicy-development">http.ProblemPolicy.development</a></div>

```blood sig
pub fn ProblemPolicy.development() -> ProblemPolicy
```

Development policy: includes `detail` on `5xx` responses.

<div class="ref-item" id="http-ProblemPolicy-exposes_details"><a class="ref-name" href="#http-ProblemPolicy-exposes_details">http.ProblemPolicy.exposes_details</a></div>

```blood sig
pub fn ProblemPolicy.exposes_details(policy: ProblemPolicy) -> bool
```

Whether `policy` exposes `detail` on `5xx` responses.

<div class="ref-item" id="http-ProblemPolicy-internal"><a class="ref-name" href="#http-ProblemPolicy-internal">http.ProblemPolicy.internal</a></div>

```blood sig
pub fn ProblemPolicy.internal(policy: ProblemPolicy, detail: str) -> Response
```

`500 Internal Server Error` `application/problem+json` response, including `detail` only when
`policy` is `ProblemPolicy.IncludeDetails`.

<div class="ref-item" id="http-ProblemPolicy-production"><a class="ref-name" href="#http-ProblemPolicy-production">http.ProblemPolicy.production</a></div>

```blood sig
pub fn ProblemPolicy.production() -> ProblemPolicy
```

Production policy: redacts `detail` on `5xx` responses.

<div class="ref-item" id="http-ProblemPolicy-status"><a class="ref-name" href="#http-ProblemPolicy-status">http.ProblemPolicy.status</a></div>

```blood sig
pub fn ProblemPolicy.status(policy: ProblemPolicy, status: u16, detail: str) -> Response
```

`application/problem+json` response for `status` (clamped to `500` outside `100..=599`),
omitting `detail` whenever the clamped status is `>= 500` and `policy` is
`ProblemPolicy.Redact`.

<div class="ref-item" id="http-Response-problem"><a class="ref-name" href="#http-Response-problem">http.Response.problem</a></div>

```blood sig
pub fn Response.problem<E: Problem>(move err: E) -> Response
```

`application/problem+json` answer for any value implementing `Problem`, using the returned
`ProblemDetails` `status` as the HTTP status (or `500` when absent). If `status` falls
outside `100..=599`, both the HTTP status and the encoded JSON `status` member are clamped to
`500` before serializing (RFC 9457 §3.1.2). `ProblemDetails` itself implements `Problem`.

<div class="ref-item" id="http-Response-problem_json"><a class="ref-name" href="#http-Response-problem_json">http.Response.problem_json</a></div>

```blood sig
pub fn Response.problem_json<T: std.Json>(status: u16, value: T) -> Response
```

`application/problem+json` response with `value` encoded by its `std.Json` impl.

Use this when including typed RFC 9457 extension members via `@std.Json(flatten: true)`.
`status` is clamped to `500` outside `100..=599` via `valid_status` to match
`write_response` and RFC 9457 §3.1.2.

<div class="ref-item" id="http-Response-status_problem"><a class="ref-name" href="#http-Response-status_problem">http.Response.status_problem</a></div>

```blood sig
pub fn Response.status_problem(status: u16) -> Response
```

`application/problem+json` counterpart of `Response.status` and `Response.status_json`.

<div class="ref-item" id="http-Response-status_problem_of"><a class="ref-name" href="#http-Response-status_problem_of">http.Response.status_problem_of</a></div>

```blood sig
pub fn Response.status_problem_of<E: Status>(err: E) -> Response
```

`application/problem+json` answer for any value whose type implements `Status`. Reads only
the error's status via `status_of`, so fields such as `std.sys.IoError` paths never leak.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Default_for_ProblemDetails">std.Default for http.ProblemDetails</code> <code id="http-Default_for_ProblemPolicy">std.Default for http.ProblemPolicy</code> <code id="http-Eq_for_ProblemDetails">Eq for http.ProblemDetails</code> <code id="http-Eq_for_ProblemPolicy">Eq for http.ProblemPolicy</code> <code id="http-IntoResponse_for_ProblemDetails">IntoResponse for http.ProblemDetails</code> <code id="http-Json_for_ProblemDetails">std.Json for http.ProblemDetails</code> <code id="http-Problem_for_ProblemDetails">Problem for http.ProblemDetails</code> <code id="http-Show_for_ProblemDetails">Show for http.ProblemDetails</code> <code id="http-Show_for_ProblemPolicy">Show for http.ProblemPolicy</code></p>


## pkg/http/app/route.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="http-Route"><a class="ref-name" href="#http-Route">http.Route</a></div>

```blood sig
pub trait Route
```

`@derive(http.Route)` on a function writes `Route_for_<name>`, the handler that reads the
request into the function's parameters, calls it, answers its result, and turns its errors
into statuses.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-derive-Spec"><a class="ref-name" href="#http-derive-Spec">http.derive.Spec</a></div>

```blood sig
pub struct http.derive.Spec { method: http.Method, path: str, status: u16 }
```

The route a function answers: its method, its path pattern and its reply's status.

<div class="ref-item" id="http-RouteAttrs"><a class="ref-name" href="#http-RouteAttrs">http.RouteAttrs</a></div>

```blood sig
pub struct RouteAttrs { method: str, path: str, status: u16, query: str, header: str, cookie: str, body: bool }
```

What `@http.Route(..)` may set on a route function's parameter. Every key is optional: a
parameter sets only the keys it means, and an unset key leaves the name or default in charge.
At most one of `query`, `header`, `cookie`, and `body` may be set on a given parameter.

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="http-Route-path"><a class="ref-name" href="#http-Route-path">http.Route.path</a></div>

```blood sig
fn http.Route.path() -> str
```

The path pattern the route answers on (`/todos/{id}`), as `Route_for_<name>` sends to the
table.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-derive_route"><a class="ref-name" href="#http-derive_route">http.derive_route</a></div>

```blood sig
pub fn derive_route(s: std.meta.Schema) -> std.meta.DerivePlan
```

Writes the handler for a function with `@derive(http.Route)` (`http.derive.build`).

<div class="ref-item" id="http-derive-from_name"><a class="ref-name" href="#http-derive-from_name">http.derive.from_name</a></div>

```blood sig
pub fn http.derive.from_name(name: str) -> http.derive.Spec fails { std.meta.Refused }
```

The route a function name spells, and the one place the naming rule is written:
`<method>_<segment>_..`, where `by_<name>` is a `{name}` segment and `<method>_root` is `/`.
A name is refused unless it is exactly the name its route has (`name_of`), so a name and its
route go both ways: `get` is refused (the root is `get_root`), as are an empty part
(`get__x`), a method not in lower case, and a byte that is not a letter, digit or `_`.

<div class="ref-item" id="http-derive-method_named"><a class="ref-name" href="#http-derive-method_named">http.derive.method_named</a></div>

```blood sig
pub fn http.derive.method_named(text: str) -> Option<Method>
```

The method `text` names, ignoring ASCII case.

<div class="ref-item" id="http-derive-name_of"><a class="ref-name" href="#http-derive-name_of">http.derive.name_of</a></div>

```blood sig
pub fn http.derive.name_of(method: Method, path: str) -> Option<str>
```

The name that spells `method` on `path`, when one does: `get_api_todos_by_id` for
`GET /api/todos/{id}`, `get_root` for `GET /`. `None` for a path no name spells: one with a
literal `by` before another segment or a lone `root`, a `_` or a byte outside letters and
digits in a segment, or an empty segment. It is `from_name` read backwards: the spelling
counts only when `from_name` reads it back as this route.

<div class="ref-item" id="http-derive-names_segment"><a class="ref-name" href="#http-derive-names_segment">http.derive.names_segment</a></div>

```blood sig
pub fn http.derive.names_segment(path: str, name: str) -> bool
```

Whether `path` has a `{name}` segment (`is_placeholder`, the rule the table matches by).

<div class="ref-item" id="http-derive-spec_of"><a class="ref-name" href="#http-derive-spec_of">http.derive.spec_of</a></div>

```blood sig
pub fn http.derive.spec_of(s: std.meta.Schema, name: str, sig: std.meta.FnSig) -> http.derive.Spec fails { std.meta.Refused }
```

The route `name` answers: `@http.Route(method:, path:, status:)` when a parameter sets them,
else the name's own convention (`get_api_todos_by_id` is `GET /api/todos/{id}`).


## pkg/http/app/router.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-ParamSpan"><a class="ref-name" href="#http-ParamSpan">http.ParamSpan</a></div>

```blood sig
pub struct ParamSpan { off: u32, len: u32 }
```

Byte offset and length of one captured `{param}`, inline affix middle, or `*catch-all` span
inside the `path` passed to `Router.match_bytes`.

<div class="ref-item" id="http-PolicySummary"><a class="ref-name" href="#http-PolicySummary">http.PolicySummary</a></div>

```blood sig
pub struct PolicySummary { route_kind: RouteKind, max_body: std.Option<u64>, encoding: ParamEncoding, body_plan: BodyPlan, pattern_span: std.bytes.Span }
```

Flattened per-route policy metadata packed alongside each compiled `Router` leaf for
zero-allocation O(1) pre-body inspection (via `Router.policy` or `TargetMatch.Found`).

`pattern_span` indexes the router's canonical pattern buffer (read via `Router.pattern_slice`
or `Router.route_pattern`).

<div class="ref-item" id="http-RoutePolicy"><a class="ref-name" href="#http-RoutePolicy">http.RoutePolicy</a></div>

```blood sig
pub struct RoutePolicy { route_kind: RouteKind, max_body: std.Option<u64>, encoding: ParamEncoding, body_plan: BodyPlan }
```

Per-route policy metadata supplied when registering a route on `RouterBuilder`.

`max_body` is `.None` to inherit the server's default `Config.max_body`, or `.Some(n)` to record
an explicit byte cap (including `.Some(0)` to refuse any non-empty request body).

<div class="ref-item" id="http-Router"><a class="ref-name" href="#http-Router">http.Router</a></div>

```blood sig
pub struct Router
```

Compiled flat radix/prefix trie router with static fast paths and zero-allocation matching via
`Router.match_bytes`.

<div class="ref-item" id="http-RouterBuilder"><a class="ref-name" href="#http-RouterBuilder">http.RouterBuilder</a></div>

```blood sig
pub struct RouterBuilder
```

Mutable builder for flattening prefixed and streaming/upgrade routes into one `Router`.

Prefix joining normalizes `"/" + "/health"` to `"/health"`, `"/api/v1" + "/"` to `"/api/v1"`,
and `"/api/v1/" + "/users"` to `"/api/v1/users"`, while keeping trailing slashes on non-root
route patterns intact and rejecting empty strings, missing leading `/`, or `..` segments.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-BodyPlan"><a class="ref-name" href="#http-BodyPlan">http.BodyPlan</a></div>

```blood sig
pub enum BodyPlan { Discard, Buffer { max_bytes: std.Option<u64> }, Spool { max_bytes: u64 }, Pipe, Worker { max_bytes: std.Option<u64> } }
```

Declarative per-route request-body handling plan (Rung 1–3).

Because Blood's single-threaded HTTP reactor is non-suspending, each route declares up front
whether the server should refuse/discard its body, buffer it in memory, spool it to bounded
temporary storage, pipe it incrementally, or dispatch it to the `OffloadQueue` worker lane.

Note: `Discard` (cap `0`) and `Buffer { max_bytes }` caps are enforced pre-body by
`match_head_target`; `Spool`, `Pipe`, and `Worker` honor tighter `max_bytes` caps without
widening above `PolicySummary.max_body` / `Config.max_body` until their dedicated runtime
lanes land.

- `Discard`: Route accepts no request body (effective byte cap is `0`).
- `Buffer { max_bytes: std.Option<u64> }`: Buffer the full (dechunked) body in memory up to `max_bytes` (or server default when `None`).
- `Spool { max_bytes: u64 }`: Stream the request body into bounded temporary storage up to `max_bytes`.
- `Pipe`: Stream the request body incrementally without full buffering.
- `Worker { max_bytes: std.Option<u64> }`: Dispatch the route onto the `OffloadQueue` worker lane (blocking I/O or transactions).

<div class="ref-item" id="http-MatchResult"><a class="ref-name" href="#http-MatchResult">http.MatchResult</a></div>

```blood sig
pub enum MatchResult { Found { index: u64, param_count: u8 }, WrongMethod { allow: view str }, NotFound }
```

Outcome of `Router.match_bytes`. `WrongMethod.allow` borrows the router's precomputed
canonical `Allow` header value with zero allocation.

- `Found { index: u64, param_count: u8 }`: Matched route `index` with `param_count` captured spans written to the start of `spans`.
- `WrongMethod { allow: view str }`: Matched a path leaf whose registered methods exclude the requested method (and implicit `GET` for `HEAD` when `allow_head` is enabled). `allow` lists the leaf's permitted methods in canonical order (`GET, HEAD, POST, PUT, DELETE, PATCH, OPTIONS, CONNECT, TRACE, QUERY`), separated by `", "`.
- `NotFound`: No registered route matches the requested path.

<div class="ref-item" id="http-ParamEncoding"><a class="ref-name" href="#http-ParamEncoding">http.ParamEncoding</a></div>

```blood sig
pub enum ParamEncoding { Strict, Encoded }
```

How a route's captured `{param}` segments treat raw percent-encoded slashes (`%2F` / `%2f`).

- `Strict`: Reject `%2F` and `%2f` across all segments (the default).
- `Encoded`: Permit `%2F` and `%2f` inside `{param}` captures (while still rejecting malformed `%` escapes, C0 controls, DEL, `%00`, `%5C`/`%5c`, plain `/` or `\\`, empty or dot/space-terminated `%2F`-delimited sub-segments, and `%2F` inside static, literal, inline-affix, or `*catch-all` segments).

<div class="ref-item" id="http-RouteConflict"><a class="ref-name" href="#http-RouteConflict">http.RouteConflict</a></div>

```blood sig
pub enum RouteConflict { Duplicate { method: Method, first: u64, second: u64, path: str }, AmbiguousParam { first: u64, second: u64, first_path: str, second_path: str }, AmbiguousAffix { first: u64, second: u64, first_path: str, second_path: str }, DuplicateRouteId { id: u32 }, InvalidPattern { index: u64, path: str, reason: str }, BacktrackLimitExceeded { worst_visits: u64, limit: u64 } }
```

Compile-time failure returned by `Router.compile` and `RouterBuilder` when a route table
cannot be built.

- `Duplicate { method: Method, first: u64, second: u64, path: str }`: Two routes share the same method and normalized path (e.g. `/users/{a}` and `/users/{b}`).
- `AmbiguousParam { first: u64, second: u64, first_path: str, second_path: str }`: Two routes place differently named parameters at the same trie slot (including two inline affixes with the same prefix and suffix or two catch-alls on the same parent).
- `AmbiguousAffix { first: u64, second: u64, first_path: str, second_path: str }`: Two distinct inline affix segments on the same parent node overlap syntactically (one prefix is a prefix of the other and one suffix is a suffix of the other). Detection is intentionally syntactic string-level overlap, so pairs such as `/{a}.json` / `/foo{b}` and `/{x}b` / `/{y}.b` are both rejected without relying on trailing-dot/space exclusion rules.
- `DuplicateRouteId { id: u32 }`: Two route registrations in `RouterBuilder` share the same `id`.
- `InvalidPattern { index: u64, path: str, reason: str }`: A route or prefix is empty, lacks a leading `/`, contains a `..` segment, has malformed or multiple `{...}` braces in one segment, places `*` outside byte 0 of a terminal catch-all segment or uses a non-identifier catch-all name, repeats a parameter name, exceeds the 16-capture inline limit, or overflows index bounds.
- `BacktrackLimitExceeded { worst_visits: u64, limit: u64 }`: The compiled trie's static worst-case match visit count exceeds `limit`.

<div class="ref-item" id="http-RouteKind"><a class="ref-name" href="#http-RouteKind">http.RouteKind</a></div>

```blood sig
pub enum RouteKind { Reply, Sse, Upgrade }
```

Route kind stored in `RoutePolicy` and `PolicySummary`, controlling whether `GET`
implicitly answers and advertises `HEAD`.

- `Reply`: Standard request/response reply (`GET` implicitly answers and advertises `HEAD`).
- `Sse`: Server-Sent Events stream (`GET` does not implicitly answer or advertise `HEAD`).
- `Upgrade`: Protocol upgrade such as WebSocket (`GET` does not implicitly answer or advertise `HEAD`).

<div class="ref-item" id="http-TargetMatch"><a class="ref-name" href="#http-TargetMatch">http.TargetMatch</a></div>

```blood sig
pub enum TargetMatch { Found { index: u64, param_count: u8, query: ParamSpan, has_query: bool, policy: PolicySummary }, OptionsStar { allow: view str }, WrongMethod { allow: view str }, NotFound, BadTarget }
```

Outcome of `Router.match_target_bytes` over a raw request target (before `?query` splitting).
Borrowed `allow` strings slice the compiled `Router` with zero heap allocation.

- `Found { index: u64, param_count: u8, query: ParamSpan, has_query: bool, policy: PolicySummary }`: Matched route `index` with `param_count` captured spans in `spans`, the raw `query` byte span inside `target` after `?` (`has_query` distinguishes `/x?` from `/x`), and the matched route's flattened `PolicySummary`.
- `OptionsStar { allow: view str }`: Asterisk-form `OPTIONS *` (RFC 9110 §9.3.7): reply `204 No Content` with `Allow: allow`.
- `WrongMethod { allow: view str }`: Matched a path leaf whose registered methods exclude the requested method (`405`).
- `NotFound`: No registered route matches the requested path (`404`).
- `BadTarget`: Malformed or disallowed request target (`400`): empty or oversized, contains bare `#`, non-`OPTIONS` `*` or `*?...`, missing leading `/`, malformed `%` escape, or disallowed raw `%2F`/`%2f` not accepted by an opt-in `ParamEncoding.Encoded` `{param}`.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-NO_ROUTE"><a class="ref-name" href="#http-NO_ROUTE">http.NO_ROUTE</a></div>

```blood sig
pub const NO_ROUTE: u32
```

Sentinel route identifier indicating that no route matched.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-BodyPlan-effective_max_body"><a class="ref-name" href="#http-BodyPlan-effective_max_body">http.BodyPlan.effective_max_body</a></div>

```blood sig
pub fn BodyPlan.effective_max_body(plan: BodyPlan, fallback: Option<u64>) -> Option<u64>
```

Returns the effective explicit body byte cap for `plan` combined with `fallback`
(`RoutePolicy.max_body`), always keeping the tighter limit when both are set and returning
`.Some(0)` for `BodyPlan.Discard`.

<div class="ref-item" id="http-PolicySummary-effective_max_body"><a class="ref-name" href="#http-PolicySummary-effective_max_body">http.PolicySummary.effective_max_body</a></div>

```blood sig
pub fn PolicySummary.effective_max_body(summary: PolicySummary) -> Option<u64>
```

Returns the effective explicit body byte cap for `summary` (combining `body_plan` and `max_body`).

<div class="ref-item" id="http-RoutePolicy-effective_max_body"><a class="ref-name" href="#http-RoutePolicy-effective_max_body">http.RoutePolicy.effective_max_body</a></div>

```blood sig
pub fn RoutePolicy.effective_max_body(policy: RoutePolicy) -> Option<u64>
```

Returns the effective explicit body byte cap for `policy` (combining `body_plan` and `max_body`).

<div class="ref-item" id="http-Router-compile"><a class="ref-name" href="#http-Router-compile">http.Router.compile</a></div>

```blood sig
pub fn Router.compile(routes: [Endpoint]) -> Router fails { RouteConflict }
```

Compiles `routes` into a flat radix/prefix trie and static fast-path table, assigning each
endpoint its slice index (`0..routes.len()`) as its route ID, `auto_head: true`, and each
endpoint's `max_body` in its `RoutePolicy`.

Rejects malformed or multi-parameter-per-segment patterns (`RouteConflict.InvalidPattern`),
duplicate `(method, normalized_path)` registrations (`RouteConflict.Duplicate`), conflicting
parameter names at the same slot (`RouteConflict.AmbiguousParam`), overlapping inline affixes
(`RouteConflict.AmbiguousAffix`), and tries whose static worst-case visit bound exceeds 1,024
(`RouteConflict.BacktrackLimitExceeded`).

<div class="ref-item" id="http-Router-len"><a class="ref-name" href="#http-Router-len">http.Router.len</a></div>

```blood sig
pub fn Router.len(r: Router) -> u64
```

Number of endpoints compiled into `r`.

<div class="ref-item" id="http-Router-match_bytes"><a class="ref-name" href="#http-Router-match_bytes">http.Router.match_bytes</a></div>

```blood sig
pub fn Router.match_bytes(r: Router, method: Method, path: [u8], mut spans: [ParamSpan; 16]) -> MatchResult from { r }
```

Matches `method` and raw, query-stripped `path` bytes against `r` with zero heap allocations.

Callers must strip any `?query` suffix beforehand; `?` is treated as ordinary path data. For
the full raw request-target pipeline (splitting `?query`, rejecting bare `#`, handling
`OPTIONS *`, rejecting non-`OPTIONS` `*`, and returning the matched `PolicySummary`), call
`Router.match_target_bytes`. Rejects empty paths, oversized paths, malformed `%` escapes, and
raw `%2F`/`%2f` encoded slashes (unless captured by an opt-in `ParamEncoding.Encoded`
`{param}`). Exact static paths resolve via the length-bounded static fast path (linear scan
for `<= 12` distinct static paths, bounded deterministic FNV-1a table otherwise). Dynamic paths
walk the compressed radix trie with strict per-segment precedence
(`static > inline-affix > {param} > *catch-all`) using a 4-stage parent-pointer cursor and no
fixed depth stack. A terminal `*name` catch-all captures zero or more trailing bytes after its
preceding `/` (so `/assets/` captures `""`, `/assets` stays distinct, and `/assets//foo`
captures `"/foo"` — file-serving callers must normalize or reject a leading `/` before joining
filesystem paths). Captured spans are written into `spans[0..param_count]`; slots at or beyond
`param_count` are unspecified scratch. `HEAD` falls back to `GET` on the matched leaf only when
no explicit `HEAD` route is registered and `allow_head` is enabled.

<div class="ref-item" id="http-Router-match_target_bytes"><a class="ref-name" href="#http-Router-match_target_bytes">http.Router.match_target_bytes</a></div>

```blood sig
pub fn Router.match_target_bytes(r: Router, method: Method, target: [u8], mut spans: [ParamSpan; 16]) -> TargetMatch from { r }
```

Runs the explicit raw request-target pipeline against `r` with zero heap allocations:
split query on raw `?`, reject bare `#` anywhere in `target`, handle asterisk-form `OPTIONS *`
(`204` + `Router.options_allow`; any other method with `*` or `*?...`, missing leading `/`,
empty/oversized target, malformed `%` escape, or disallowed raw `%2F`/`%2f` returns
`TargetMatch.BadTarget`), and match raw path bytes without decoding before splitting on `/`.

On a hit, returns the matched route's flattened `PolicySummary` directly from its leaf in O(1).

<div class="ref-item" id="http-Router-options_allow"><a class="ref-name" href="#http-Router-options_allow">http.Router.options_allow</a></div>

```blood sig
pub fn Router.options_allow(r: Router) -> view str from { r }
```

Canonical `Allow` header value advertised for server-wide `OPTIONS *` (RFC 9110 §9.3.7): the
union of every registered leaf's permitted methods (including implicit `HEAD` only for
`RouteKind.Reply` `GET` leaves) plus `OPTIONS`.

<div class="ref-item" id="http-Router-param_name"><a class="ref-name" href="#http-Router-param_name">http.Router.param_name</a></div>

```blood sig
pub fn Router.param_name(r: Router, route_idx: u64, slot: u64) -> str
```

Name of parameter `slot` (0-based) for route `route_idx` (or `id`), or `""` when out of bounds.

<div class="ref-item" id="http-Router-pattern_slice"><a class="ref-name" href="#http-Router-pattern_slice">http.Router.pattern_slice</a></div>

```blood sig
pub fn Router.pattern_slice(r: Router, span: std.bytes.Span) -> Option<view str> from { r }
```

Borrows the canonical route template identified by `span` (from `PolicySummary.pattern_span`),
or `.None` if `span` is out of bounds or splits a UTF-8 scalar value.

<div class="ref-item" id="http-Router-policy"><a class="ref-name" href="#http-Router-policy">http.Router.policy</a></div>

```blood sig
pub fn Router.policy(r: Router, route_id: u32) -> Option<PolicySummary>
```

Flattened `PolicySummary` for `route_id`, or `.None` when `route_id` is absent. Executes in
O(1) for dense route IDs (binary search for sparse IDs) with zero heap allocation.

<div class="ref-item" id="http-Router-resolve"><a class="ref-name" href="#http-Router-resolve">http.Router.resolve</a></div>

```blood sig
pub fn Router.resolve(r: Router, method: Method, path: str, query: str, mut hit: Hit) -> Found
```

Drop-in wrapper over `Router.match_bytes` matching [`http.resolve`](pkg-http.html#http-resolve)'s contract for filling
`hit` on a hit (and leaving `hit` unchanged on `WrongMethod` or `None`). Callers must pass a
query-stripped `path` (`?` is treated as ordinary path data) and the separate `query` string.

<div class="ref-item" id="http-Router-route_pattern"><a class="ref-name" href="#http-Router-route_pattern">http.Router.route_pattern</a></div>

```blood sig
pub fn Router.route_pattern(r: Router, route_id: u32) -> Option<view str> from { r }
```

Canonical registered route template for `route_id` (e.g. `"/todos/{id}"`), or `.None` when
`route_id` is absent. Borrows directly from `r` with zero heap allocation.

<div class="ref-item" id="http-RouterBuilder-add"><a class="ref-name" href="#http-RouterBuilder-add">http.RouterBuilder.add</a></div>

```blood sig
pub fn RouterBuilder.add(mut b: RouterBuilder, method: Method, pattern: str, id: u32, policy: RoutePolicy = DEFAULT_POLICY) fails { RouteConflict }
```

Registers a route with optional `RoutePolicy` metadata; the default is a normal reply route
(`RouteKind.Reply`, so `GET` implicitly answers and advertises `HEAD` unless an explicit `HEAD`
route is also registered). `id` must be unique across the router, even for a different method or
path; uniqueness is checked only by `RouterBuilder.compile`, failing with
`RouteConflict.DuplicateRouteId`.

<div class="ref-item" id="http-RouterBuilder-add_prefixed"><a class="ref-name" href="#http-RouterBuilder-add_prefixed">http.RouterBuilder.add_prefixed</a></div>

```blood sig
pub fn RouterBuilder.add_prefixed(mut b: RouterBuilder, prefix: str, method: Method, pattern: str, id: u32, policy: RoutePolicy = DEFAULT_POLICY) fails { RouteConflict }
```

Registers a route under `prefix` (joined onto any active pushed prefix) with optional
`RoutePolicy` metadata; the default is a normal reply route (`RouteKind.Reply`, so `GET`
implicitly answers and advertises `HEAD` unless an explicit `HEAD` route is also registered).
`id` must be unique across the router, even for a different method or path; uniqueness is
checked only by `RouterBuilder.compile`, failing with `RouteConflict.DuplicateRouteId`.

<div class="ref-item" id="http-RouterBuilder-add_prefixed_stream"><a class="ref-name" href="#http-RouterBuilder-add_prefixed_stream">http.RouterBuilder.add_prefixed_stream</a></div>

```blood sig
pub fn RouterBuilder.add_prefixed_stream(mut b: RouterBuilder, prefix: str, method: Method, pattern: str, id: u32) fails { RouteConflict }
```

Registers a streaming SSE route (`RouteKind.Sse`) under `prefix` (joined onto any active
pushed prefix). `id` must be unique across the router, even for a different method or path;
uniqueness is checked only by `RouterBuilder.compile`, failing with
`RouteConflict.DuplicateRouteId`.

<div class="ref-item" id="http-RouterBuilder-add_stream"><a class="ref-name" href="#http-RouterBuilder-add_stream">http.RouterBuilder.add_stream</a></div>

```blood sig
pub fn RouterBuilder.add_stream(mut b: RouterBuilder, method: Method, pattern: str, id: u32) fails { RouteConflict }
```

Registers a streaming SSE route (`RouteKind.Sse`, so `GET` does not implicitly answer or
advertise `HEAD`). `id` must be unique across the router, even for a different method or path;
uniqueness is checked only by `RouterBuilder.compile`, failing with
`RouteConflict.DuplicateRouteId`.

<div class="ref-item" id="http-RouterBuilder-add_with_plan"><a class="ref-name" href="#http-RouterBuilder-add_with_plan">http.RouterBuilder.add_with_plan</a></div>

```blood sig
pub fn RouterBuilder.add_with_plan(mut b: RouterBuilder, method: Method, pattern: str, id: u32, body_plan: BodyPlan) fails { RouteConflict }
```

Registers a route with an explicit declarative `BodyPlan` (stored as `PolicySummary.body_plan`;
`Discard` and `Buffer` caps are enforced pre-body, and `Spool`/`Worker` honor tighter explicit
`max_bytes` caps without widening above `Config.max_body` until their dedicated lanes land).
`id` must be unique across the router, even for a different method or path; uniqueness is
checked only by `RouterBuilder.compile`, failing with `RouteConflict.DuplicateRouteId`.

<div class="ref-item" id="http-RouterBuilder-compile"><a class="ref-name" href="#http-RouterBuilder-compile">http.RouterBuilder.compile</a></div>

```blood sig
pub fn RouterBuilder.compile(move b: RouterBuilder) -> Router fails { RouteConflict }
```

Compiles all routes queued in `b` into an immutable `Router`, rejecting duplicate `id`
registrations via `RouteConflict.DuplicateRouteId`.

<div class="ref-item" id="http-RouterBuilder-current_param_count"><a class="ref-name" href="#http-RouterBuilder-current_param_count">http.RouterBuilder.current_param_count</a></div>

```blood sig
pub fn RouterBuilder.current_param_count(b: RouterBuilder) -> u8 fails { RouteConflict }
```

Returns the number of captured parameter segments (`{param}`, inline affixes, or `*catch-all`) in
`b`'s currently active mount prefix (`0` when empty). Mounted sub-routers record this as their
parameter offset so inner captures align cleanly with `Router.match_bytes`.

<div class="ref-item" id="http-RouterBuilder-current_prefix"><a class="ref-name" href="#http-RouterBuilder-current_prefix">http.RouterBuilder.current_prefix</a></div>

```blood sig
pub fn RouterBuilder.current_prefix(b: RouterBuilder) -> view str from { b }
```

Returns the currently active joined mount prefix (empty string when none is pushed).

<div class="ref-item" id="http-RouterBuilder-len"><a class="ref-name" href="#http-RouterBuilder-len">http.RouterBuilder.len</a></div>

```blood sig
pub fn RouterBuilder.len(b: RouterBuilder) -> u64
```

Number of route registrations currently queued in `b`.

<div class="ref-item" id="http-RouterBuilder-new"><a class="ref-name" href="#http-RouterBuilder-new">http.RouterBuilder.new</a></div>

```blood sig
pub fn RouterBuilder.new() -> RouterBuilder
```

Creates an empty `RouterBuilder` with no active prefix.

<div class="ref-item" id="http-RouterBuilder-pop_prefix"><a class="ref-name" href="#http-RouterBuilder-pop_prefix">http.RouterBuilder.pop_prefix</a></div>

```blood sig
pub fn RouterBuilder.pop_prefix(mut b: RouterBuilder) -> bool
```

Pops the most recently pushed prefix, returning `false` when the stack is empty.

<div class="ref-item" id="http-RouterBuilder-push_prefix"><a class="ref-name" href="#http-RouterBuilder-push_prefix">http.RouterBuilder.push_prefix</a></div>

```blood sig
pub fn RouterBuilder.push_prefix(mut b: RouterBuilder, prefix: str) fails { RouteConflict }
```

Pushes a mount prefix onto `b`'s prefix stack for subsequent `RouterBuilder.add` calls.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_BodyPlan">Eq for http.BodyPlan</code> <code id="http-Eq_for_MatchResult">std.Eq for http.MatchResult</code> <code id="http-Eq_for_ParamEncoding">Eq for http.ParamEncoding</code> <code id="http-Eq_for_ParamSpan">Eq for http.ParamSpan</code> <code id="http-Eq_for_PolicySummary">Eq for http.PolicySummary</code> <code id="http-Eq_for_RouteConflict">Eq for http.RouteConflict</code> <code id="http-Eq_for_RouteKind">Eq for http.RouteKind</code> <code id="http-Eq_for_RoutePolicy">Eq for http.RoutePolicy</code> <code id="http-Eq_for_TargetMatch">std.Eq for http.TargetMatch</code> <code id="http-Show_for_BodyPlan">Show for http.BodyPlan</code> <code id="http-Show_for_MatchResult">std.Show for http.MatchResult</code> <code id="http-Show_for_ParamEncoding">Show for http.ParamEncoding</code> <code id="http-Show_for_ParamSpan">Show for http.ParamSpan</code> <code id="http-Show_for_PolicySummary">Show for http.PolicySummary</code> <code id="http-Show_for_RouteConflict">Show for http.RouteConflict</code> <code id="http-Show_for_RouteKind">Show for http.RouteKind</code> <code id="http-Show_for_RoutePolicy">Show for http.RoutePolicy</code> <code id="http-Show_for_TargetMatch">std.Show for http.TargetMatch</code></p>


## pkg/http/app/routes.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="http-Status"><a class="ref-name" href="#http-Status">http.Status</a></div>

```blood sig
pub trait Status
```

How a caught error value is answered. Receiving `e: Self` lets enum errors return distinct
HTTP status codes per variant while single-status structs ignore the value:

    impl http.Status for BadTitle {
        fn status(_e: Self) -> u16 { 422 }
    }

Read it with `http.status_of(err)`. A route derived with `@derive(http.Route)` answers each
error its function lists with that status and its reason phrase as the body
(`Response.status`); a route function that lists an error with no impl does not check.

<div class="ref-item" id="http-TickHook"><a class="ref-name" href="#http-TickHook">http.TickHook</a></div>

```blood sig
pub trait TickHook
```

What a server answers on its periodic turn: `TickAction.Continue` keeps serving,
`TickAction.Stop` starts a drain. A hook is a type rather than the `on_tick` closure of
`serve_on_signals`, so it carries its own state, holds linear handles inside itself
(`?Discard`) and declares the capabilities its body needs. `serve_on_signals_handler` runs
one beside a `Handler`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-Answered"><a class="ref-name" href="#http-Answered">http.Answered</a></div>

```blood sig
pub struct Answered { answer: Response }
```

Answering stopped early: a handler fails with `Answered` to short-circuit to `answer` (a `Response`), and
`@derive(http.Route)` catches it. A body that doesn't decode is a `422` problem this way.

<div class="ref-item" id="http-Endpoint"><a class="ref-name" href="#http-Endpoint">http.Endpoint</a></div>

```blood sig
pub struct Endpoint { method: Method, path: str, summary: str, status: u16, max_body: std.Option<u64> }
```

One endpoint: its method, its path pattern (`/api/todos/{id}`), its summary line for
`http.openapi` (empty for none), the `status` its handler answers on success, and an optional
per-route `max_body` byte limit (`None` inherits `Config.max_body`; `Some(0)` rejects any
non-empty body). The handler is the app's `match` on `http.Hit.index`.

<div class="ref-item" id="http-HeaderBuf"><a class="ref-name" href="#http-HeaderBuf">http.HeaderBuf</a></div>

```blood sig
pub struct HeaderBuf
```

Construction-time-validated response header buffer.

Every insertion enforces RFC 9110 `tchar` header names ([`http.token_end`](pkg-http.html#http-token_end)), single-line
field-value bytes rejecting CR, LF, NUL, DEL, and other control bytes other than HTAB ([`http.field_value_end`](pkg-http.html#http-field_value_end)),
and rejects framing/hop-by-hop headers (`Connection`, `Content-Length`, `Transfer-Encoding`,
`Trailer`, `Upgrade`). `Content-Type` is stored deduplicated (rejecting empty values), while
other repeated headers such as `Set-Cookie` are preserved in insertion order.

<div class="ref-item" id="http-Hit"><a class="ref-name" href="#http-Hit">http.Hit</a></div>

```blood sig
pub struct Hit { index: u64, params: std.Vec<Param>, query: str }
```

A request matched to a route: the route's index in its table, the `{name}` params the path
filled, in the pattern's order, and the request's query (everything after its `?`, still
percent-encoded).

<div class="ref-item" id="http-JsonBodyProblem"><a class="ref-name" href="#http-JsonBodyProblem">http.JsonBodyProblem</a></div>

```blood sig
pub struct JsonBodyProblem { problem: ProblemDetails, at: u64, field: std.Option<str>, expected: str, found: str }
```

RFC 9457 Problem Details payload returned by `body_value` (`422`) when decoding a JSON
request body fails, preserving the underlying [`std.json.Bad`](std-json.html#std-json-Bad) location and expectation.

<div class="ref-item" id="http-ListenerShards"><a class="ref-name" href="#http-ListenerShards">http.ListenerShards</a></div>

```blood sig
pub linear struct ListenerShards { port: u16, .. }
```

A group of `>= 1` non-blocking TCP listeners bound to one `addr:port` (an ordinary
`std.sys.Net.listen` listener without `SO_REUSEPORT` for a single shard, or `SO_REUSEPORT`
listeners when `> 1` shards share the port; full Windows listener exclusivity relies on the
Winsock2 PAL's `SO_EXCLUSIVEADDRUSE`).
`linear`, so every underlying socket descriptor is closed explicitly via `ListenerShards.close`.

<div class="ref-item" id="http-NoTick"><a class="ref-name" href="#http-NoTick">http.NoTick</a></div>

```blood sig
pub struct NoTick
```

A tick that never asks to stop: the hook of a server that runs until a signal arrives.

<div class="ref-item" id="http-Param"><a class="ref-name" href="#http-Param">http.Param</a></div>

```blood sig
pub struct Param { name: str, value: str }
```

One `{name}` segment of a matched path. `value` is still percent-encoded; `path_str` decodes it.

<div class="ref-item" id="http-Response"><a class="ref-name" href="#http-Response">http.Response</a></div>

```blood sig
pub struct Response { status: u16, content_type: str, headers: str, body: Body }
```

One answer: its status, its `Content-Type` (`text/plain; charset=utf-8` when empty, except
`304`, where empty or invalid values are omitted), extra header lines (`"Location: /\r\n"`,
empty for none), and its body.

<div class="ref-item" id="http-ServeOptions"><a class="ref-name" href="#http-ServeOptions">http.ServeOptions</a></div>

```blood sig
pub struct ServeOptions { addr: u32, config: Config, max_conns: u64, tick_ms: std.Option<u64>, drain_ms: u64 }
```

Settings for `serve_with`, `serve_on`, `serve_on_signals`, and `serve_on_signals_handler*`:
the bind address (`addr`, IPv4 host byte order, default `LOOPBACK`; use `ANY_ADDR` for every
interface; ignored by `serve_on*`), the connection limits (`config`), how many connections are
held open (`max_conns`, `0` for `MAX_CONNS`), how often `on_tick` runs (`tick_ms`: `None` or
`Some(0)` disables periodic idle wakeups and runs `on_tick` once per reactor wakeup), and how
long a drain may take. When the task scope around a server is cancelled, it ends without a drain.

<div class="ref-item" id="http-SignalCycle"><a class="ref-name" href="#http-SignalCycle">http.SignalCycle</a></div>

```blood sig
pub struct SignalCycle { sig_fd: std.Option<std.os.BorrowedFd>, eff_tick: std.Option<u64>, next_tick_ms: u64, drain_ms: u64, date: DateCache }
```

A signals-driven server's turn cycle, stated once: the watcher's descriptor that ends a wait,
when the next tick is due, and the drain a stop begins. `serve_on_signals` (an `App`)
and `serve_on_signals_handler` (a `Handler`) both step it, so a
signal, a tick and a drain behave identically whichever server they run.

- `sig_fd: std.Option<std.os.BorrowedFd>`: The watcher's pollable descriptor, when it has one (`Signals.Test` has none).
- `eff_tick: std.Option<u64>`: The tick interval, when the server ticks at all.
- `next_tick_ms: u64`: When the next tick is due.
- `drain_ms: u64`: How long a stop keeps serving the connections it holds.
- `date: DateCache`: The `Date` line's cache, read once per turn.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-Body"><a class="ref-name" href="#http-Body">http.Body</a></div>

```blood sig
pub enum Body { Empty, Text (str), Bytes (std.Vec<u8>), SizedEmpty (u64) }
```

A buffered HTTP response body. `Text` holds a zero-alloc immortal literal or owned UTF-8
string; `Bytes` holds arbitrary binary bytes without UTF-8 encoding; `SizedEmpty(n)` carries
only a declared byte length for `BodyMode.HeadOnly` responses (such as `HEAD`), holds zero
buffered bytes, and must not be serialized as a full response body when `n > 0` (serializers
fail closed with `500 Internal Server Error` and `Content-Length: 0`). Because the payload is
absent, representation-rewriting helpers such as `Response.into_json_error` fall back to the
canonical status message when given `SizedEmpty`.

<div class="ref-item" id="http-BodyMode"><a class="ref-name" href="#http-BodyMode">http.BodyMode</a></div>

```blood sig
pub enum BodyMode { Full, HeadOnly }
```

Whether `write_response` sends the body bytes (`Full`) or only `Content-Length` (`HeadOnly`, RFC 9110 §9.3.2).

<div class="ref-item" id="http-Found"><a class="ref-name" href="#http-Found">http.Found</a></div>

```blood sig
pub enum Found { Some { index: u64 }, WrongMethod { allow: str }, None }
```

The table's answer to a request: the index of the route that takes it, the methods the path
takes when the method is wrong, or no route at all.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-ANY_ADDR"><a class="ref-name" href="#http-ANY_ADDR">http.ANY_ADDR</a></div>

```blood sig
pub const http.ANY_ADDR: u32
```

The address that takes every interface: what `listen_on` or `ServeOptions.addr` gets behind a proxy
or in a container.

<div class="ref-item" id="http-LOOPBACK"><a class="ref-name" href="#http-LOOPBACK">http.LOOPBACK</a></div>

```blood sig
pub const http.LOOPBACK: u32
```

The loopback address `listen`, `serve`, and `ServeOptions.addr` bind by default.

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="http-Status-status"><a class="ref-name" href="#http-Status-status">http.Status.status</a></div>

```blood sig
fn http.Status.status(e: Self) -> u16
```

<div class="ref-item" id="http-TickHook-on_tick"><a class="ref-name" href="#http-TickHook-on_tick">http.TickHook.on_tick</a></div>

```blood sig
fn http.TickHook.on_tick(mut h: Self, now_ms: u64) -> TickAction
```

Runs once per `ServeOptions.tick_ms` (once per reactor turn when it is `None`), with the
monotonic clock in milliseconds.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-body_value"><a class="ref-name" href="#http-body_value">http.body_value</a></div>

```blood sig
pub fn body_value<T: std.Json>(req: WireRequest, rx: [u8]) -> T fails { Answered }
```

The request body of `req` in `rx` as a `T`. Fails `Answered` (`400`) if the framing span is
out of bounds, or `Answered` (`422` `application/problem+json`, `JsonBodyProblem`) when
JSON decoding fails. Only the body's own bytes are read: a byte past `req.body` belongs to
the next pipelined request.

<div class="ref-item" id="http-Body-as_bytes"><a class="ref-name" href="#http-Body-as_bytes">http.Body.as_bytes</a></div>

```blood sig
pub fn Body.as_bytes(b: Body) -> [u8]
```

Borrows `b`'s buffered bytes without allocating or encoding (`b""` for `SizedEmpty`).

<div class="ref-item" id="http-Body-is_empty"><a class="ref-name" href="#http-Body-is_empty">http.Body.is_empty</a></div>

```blood sig
pub fn Body.is_empty(b: Body) -> bool
```

Whether `b`'s declared byte length (`Body.len`) is zero.

<div class="ref-item" id="http-Body-len"><a class="ref-name" href="#http-Body-len">http.Body.len</a></div>

```blood sig
pub fn Body.len(b: Body) -> u64
```

Byte length of `b` (for `SizedEmpty(n)`, the declared byte length `n`, even though
`Body.as_bytes` returns an empty slice).

<div class="ref-item" id="http-cookie_str"><a class="ref-name" href="#http-cookie_str">http.cookie_str</a></div>

```blood sig
pub fn cookie_str(req: WireRequest, rx: [u8], name: str) -> str fails { Answered }
```

The trimmed, unquoted value of cookie `name` from the request's `Cookie` header, or
`Answered` (`400`) when absent.

<div class="ref-item" id="http-cookie_str_opt"><a class="ref-name" href="#http-cookie_str_opt">http.cookie_str_opt</a></div>

```blood sig
pub fn cookie_str_opt(req: WireRequest, rx: [u8], name: str) -> Option<str>
```

The trimmed, unquoted value of cookie `name` from the request's `Cookie` header
(RFC 6265 §5.4), or `None` when absent.

<div class="ref-item" id="http-delete_route"><a class="ref-name" href="#http-delete_route">http.delete_route</a></div>

```blood sig
pub fn delete_route(path: str) -> Endpoint
```

A `DELETE` route on `path`.

<div class="ref-item" id="http-Endpoint-accepts"><a class="ref-name" href="#http-Endpoint-accepts">http.Endpoint.accepts</a></div>

```blood sig
pub fn Endpoint.accepts(route: Endpoint, path: str, mut params: Vec<Param>) -> bool
```

Whether `route`'s pattern matches `path`, filling `params` with its `{name}` segments in
order and clearing `params` first. A `{name}` takes any segment `takes_segment` admits;
every other segment must be equal, and both split on `/`, so `/todos` and `/todos/` differ.

<div class="ref-item" id="http-Endpoint-with_max_body"><a class="ref-name" href="#http-Endpoint-with_max_body">http.Endpoint.with_max_body</a></div>

```blood sig
pub fn Endpoint.with_max_body(route: Endpoint, max_body: u64) -> Endpoint
```

Returns a copy of `route` carrying a per-route request body byte limit of `max_body` (`0`
rejects any non-empty body).

<div class="ref-item" id="http-Endpoint-with_status"><a class="ref-name" href="#http-Endpoint-with_status">http.Endpoint.with_status</a></div>

```blood sig
pub fn Endpoint.with_status(route: Endpoint, status: u16) -> Endpoint
```

`route` answering `status` on success (`201` for a create), the same status its
`@derive(http.Route)` function sets with `@http.Route(status: ..)`: `http.openapi` writes it.

<div class="ref-item" id="http-get_route"><a class="ref-name" href="#http-get_route">http.get_route</a></div>

```blood sig
pub fn get_route(path: str) -> Endpoint
```

A `GET` route on `path`.

<div class="ref-item" id="http-header_str"><a class="ref-name" href="#http-header_str">http.header_str</a></div>

```blood sig
pub fn header_str(req: WireRequest, rx: [u8], name: str) -> str fails { Answered }
```

The OWS-trimmed UTF-8 value of the first request header named `name`, or `Answered` (`400`)
when absent or non-UTF-8.

<div class="ref-item" id="http-header_str_opt"><a class="ref-name" href="#http-header_str_opt">http.header_str_opt</a></div>

```blood sig
pub fn header_str_opt(req: WireRequest, rx: [u8], name: str) -> Option<str>
```

The OWS-trimmed UTF-8 value of the first request header named `name` (ASCII
case-insensitive), or `None` when absent, invalidly named, or non-UTF-8.

<div class="ref-item" id="http-HeaderBuf-as_str"><a class="ref-name" href="#http-HeaderBuf-as_str">http.HeaderBuf.as_str</a></div>

```blood sig
pub fn HeaderBuf.as_str(b: HeaderBuf) -> view str from { b }
```

Validated CRLF-terminated header lines stored in `b` (excluding `Content-Type`).

<div class="ref-item" id="http-HeaderBuf-clear"><a class="ref-name" href="#http-HeaderBuf-clear">http.HeaderBuf.clear</a></div>

```blood sig
pub fn HeaderBuf.clear(mut b: HeaderBuf)
```

Clears all stored headers while keeping any existing line buffer capacity.

<div class="ref-item" id="http-HeaderBuf-content_type"><a class="ref-name" href="#http-HeaderBuf-content_type">http.HeaderBuf.content_type</a></div>

```blood sig
pub fn HeaderBuf.content_type(b: HeaderBuf) -> Option<view str> from { b }
```

The deduplicated `Content-Type` value stored in `b`, or `None` when unset.

<div class="ref-item" id="http-HeaderBuf-count"><a class="ref-name" href="#http-HeaderBuf-count">http.HeaderBuf.count</a></div>

```blood sig
pub fn HeaderBuf.count(b: HeaderBuf) -> u64
```

Total number of headers stored in `b` (including `Content-Type` when set).

<div class="ref-item" id="http-HeaderBuf-get"><a class="ref-name" href="#http-HeaderBuf-get">http.HeaderBuf.get</a></div>

```blood sig
pub fn HeaderBuf.get(b: HeaderBuf, name: str) -> Option<view str> from { b }
```

OWS-trimmed value of the first header matching `name` (ASCII case-insensitive), or `None`.

<div class="ref-item" id="http-HeaderBuf-is_empty"><a class="ref-name" href="#http-HeaderBuf-is_empty">http.HeaderBuf.is_empty</a></div>

```blood sig
pub fn HeaderBuf.is_empty(b: HeaderBuf) -> bool
```

Whether `b` contains zero headers.

<div class="ref-item" id="http-HeaderBuf-new"><a class="ref-name" href="#http-HeaderBuf-new">http.HeaderBuf.new</a></div>

```blood sig
pub fn HeaderBuf.new() -> HeaderBuf
```

Creates an empty `HeaderBuf` with no heap allocation.

<div class="ref-item" id="http-HeaderBuf-push"><a class="ref-name" href="#http-HeaderBuf-push">http.HeaderBuf.push</a></div>

```blood sig
pub fn HeaderBuf.push(mut b: HeaderBuf, name: str, value: str) -> bool
```

Validates and appends `name: value` to `b`, returning `false` without mutating `b` if `name`
or `value` violates RFC 9110 syntax, `name` is a forbidden framing/hop-by-hop header, or
`name` is `Content-Type` with an empty `value`. Repeated `Content-Type` replaces the previous
value; all other valid headers (such as `Set-Cookie`) append in order.

<div class="ref-item" id="http-HeaderBuf-remove"><a class="ref-name" href="#http-HeaderBuf-remove">http.HeaderBuf.remove</a></div>

```blood sig
pub fn HeaderBuf.remove(mut b: HeaderBuf, name: str) -> bool
```

Removes every header matching `name` (ASCII case-insensitive), returning `true` if at least
one header was removed.

<div class="ref-item" id="http-HeaderBuf-set"><a class="ref-name" href="#http-HeaderBuf-set">http.HeaderBuf.set</a></div>

```blood sig
pub fn HeaderBuf.set(mut b: HeaderBuf, name: str, value: str) -> bool
```

Validates `name: value` and replaces every existing header matching `name` (ASCII
case-insensitive). Returns `false` and leaves `b` unchanged on invalid or forbidden input.

<div class="ref-item" id="http-HeaderBuf-with_capacity"><a class="ref-name" href="#http-HeaderBuf-with_capacity">http.HeaderBuf.with_capacity</a></div>

```blood sig
pub fn HeaderBuf.with_capacity(cap: u64) -> HeaderBuf
```

Creates an empty `HeaderBuf` with `cap` bytes pre-reserved for header lines.

<div class="ref-item" id="http-listen"><a class="ref-name" href="#http-listen">http.listen</a></div>

```blood sig
pub fn listen(port: u16) -> std.os.Fd needs { std.sys.Net } fails { std.sys.IoError }
```

Listens on `127.0.0.1:port` (`0` takes a free port; `std.sys.Net.local_port` reads back
which). `listen_on` takes another address, `ANY_ADDR` for every interface.

<div class="ref-item" id="http-listen_on"><a class="ref-name" href="#http-listen_on">http.listen_on</a></div>

```blood sig
pub fn listen_on(addr: u32, port: u16) -> std.os.Fd needs { std.sys.Net } fails { std.sys.IoError }
```

Listens on `addr:port`, `addr` an IPv4 address in host byte order: `ANY_ADDR` takes every
interface, so a server behind a proxy or in a container is reachable from outside this machine.

<div class="ref-item" id="http-listen_reuseport"><a class="ref-name" href="#http-listen_reuseport">http.listen_reuseport</a></div>

```blood sig
pub fn listen_reuseport(port: u16) -> std.os.Fd needs { std.sys.Net } fails { std.sys.IoError }
```

Opens a `SO_REUSEPORT` TCP listener on `127.0.0.1:port`.

<div class="ref-item" id="http-listen_reuseport_on"><a class="ref-name" href="#http-listen_reuseport_on">http.listen_reuseport_on</a></div>

```blood sig
pub fn listen_reuseport_on(addr: u32, port: u16) -> std.os.Fd needs { std.sys.Net } fails { std.sys.IoError }
```

Opens a `SO_REUSEPORT` TCP listener on `addr:port` (`ANY_ADDR` for every interface).

<div class="ref-item" id="http-listen_shards"><a class="ref-name" href="#http-listen_shards">http.listen_shards</a></div>

```blood sig
pub fn listen_shards(addr: u32, port: u16, shards: u64) -> ListenerShards needs { std.sys.Net } fails { std.sys.IoError }
```

Opens `shards` (`>= 1`) non-blocking listeners bound to the same `addr:port` (resolving an
ephemeral `port == 0` on shard 0 first so every shard binds that exact port). Uses ordinary
`std.sys.Net.listen` (without requesting `SO_REUSEPORT`; full Windows listener exclusivity
relies on the Winsock2 PAL's `SO_EXCLUSIVEADDRUSE`) when `shards <= 1`, and `SO_REUSEPORT`
only when `shards > 1`. Closes any already-opened descriptors if a later shard fails to bind.

<div class="ref-item" id="http-ListenerShards-borrowed"><a class="ref-name" href="#http-ListenerShards-borrowed">http.ListenerShards.borrowed</a></div>

```blood sig
pub fn ListenerShards.borrowed(s: ListenerShards) -> Vec<std.os.BorrowedFd>
```

Non-owning `Copy + Shareable` borrowed descriptors for passing into `serve_sharded_until`
while `s` remains open.

<div class="ref-item" id="http-ListenerShards-close"><a class="ref-name" href="#http-ListenerShards-close">http.ListenerShards.close</a></div>

```blood sig
pub fn ListenerShards.close(move s: ListenerShards) needs { std.sys.Net }
```

Closes every listener descriptor owned by `s`.

<div class="ref-item" id="http-ListenerShards-len"><a class="ref-name" href="#http-ListenerShards-len">http.ListenerShards.len</a></div>

```blood sig
pub fn ListenerShards.len(s: ListenerShards) -> u64
```

Number of shard listeners in `s`.

<div class="ref-item" id="http-ListenerShards-port"><a class="ref-name" href="#http-ListenerShards-port">http.ListenerShards.port</a></div>

```blood sig
pub fn ListenerShards.port(s: ListenerShards) -> u16
```

The local TCP port every listener in `s` is bound to.

<div class="ref-item" id="http-openapi"><a class="ref-name" href="#http-openapi">http.openapi</a></div>

```blood sig
pub fn openapi(routes: Vec<Endpoint>) -> str
```

`routes` as an OpenAPI 3.1 document: one path per pattern, one operation per method, with its
summary (when the route has one), its route name as the operation id (when a name spells it,
`http.derive.name_of`) and its success `status` as the one response
(`201`/`Created` for a route built with `Endpoint.with_status`). A `{name}` segment stays as it
is, which is OpenAPI's own path-parameter spelling.

<div class="ref-item" id="http-param_bool"><a class="ref-name" href="#http-param_bool">http.param_bool</a></div>

```blood sig
pub fn param_bool(text: str, miss: u16) -> bool fails { Answered }
```

`text` as a `bool` (`true`/`1` or `false`/`0`, ASCII case-insensitive), or `Answered` with
`miss` when it isn't one.

<div class="ref-item" id="http-param_u64"><a class="ref-name" href="#http-param_u64">http.param_u64</a></div>

```blood sig
pub fn param_u64(text: str, miss: u16) -> u64 fails { Answered }
```

`text` as a `u64`, or `Answered` with `miss` when it isn't one.

<div class="ref-item" id="http-patch_route"><a class="ref-name" href="#http-patch_route">http.patch_route</a></div>

```blood sig
pub fn patch_route(path: str) -> Endpoint
```

A `PATCH` route on `path`.

<div class="ref-item" id="http-path_str"><a class="ref-name" href="#http-path_str">http.path_str</a></div>

```blood sig
pub fn path_str(hit: Hit, name: str) -> str fails { Answered }
```

The path param `name` of `hit`, decoded as a path segment (`std.url.decode_segment`: `%XX`
only, so a `+` is a plus), or `Answered`: `404` when the route has no such param or the value
is not one segment (`path_value`: empty, ending in `.` or space, or containing a C0 control,
DEL, `/` or `\`), `400` when an escape in it is malformed.

<div class="ref-item" id="http-path_u64"><a class="ref-name" href="#http-path_u64">http.path_u64</a></div>

```blood sig
pub fn path_u64(hit: Hit, name: str) -> u64 fails { Answered }
```

The path param `name` of `hit` as a number, or `Answered` (`404`) when it isn't one or the
route has no such param: a path segment that isn't an id names no resource.

<div class="ref-item" id="http-post_route"><a class="ref-name" href="#http-post_route">http.post_route</a></div>

```blood sig
pub fn post_route(path: str) -> Endpoint
```

A `POST` route on `path`.

<div class="ref-item" id="http-put_route"><a class="ref-name" href="#http-put_route">http.put_route</a></div>

```blood sig
pub fn put_route(path: str) -> Endpoint
```

A `PUT` route on `path`.

<div class="ref-item" id="http-query_str"><a class="ref-name" href="#http-query_str">http.query_str</a></div>

```blood sig
pub fn query_str(hit: Hit, name: str) -> str fails { Answered }
```

The decoded value of the first query field whose key is `name`, or `Answered` (`400`) when
absent or carrying a malformed escape. Use `query_str_opt` for optional parameters.

<div class="ref-item" id="http-query_str_opt"><a class="ref-name" href="#http-query_str_opt">http.query_str_opt</a></div>

```blood sig
pub fn query_str_opt(hit: Hit, name: str) -> Option<str> fails { Answered }
```

The decoded value of the first query field whose key is `name`, `None` when absent, or
`Answered` (`400`) at a malformed escape. Delegates to `std.url.query_param` (keys and values
decoded as form fields: `+` is a space, then `%XX`), so `?a%20b=1` matches `a b`.

<div class="ref-item" id="http-query_u64"><a class="ref-name" href="#http-query_u64">http.query_u64</a></div>

```blood sig
pub fn query_u64(hit: Hit, name: str) -> u64 fails { Answered }
```

The query value named `name` as a number, or `Answered` (`400`) when missing or invalid.

<div class="ref-item" id="http-resolve"><a class="ref-name" href="#http-resolve">http.resolve</a></div>

```blood sig
pub fn resolve(routes: Vec<Endpoint>, method: Method, path: str, query: str, mut hit: Hit) -> Found
```

The route `method` on `path` takes, filling `hit` when one matches. A `HEAD` with no route of
its own takes the path's `GET` route: it is that `GET` without its content (RFC 9110 §9.3.2).
`WrongMethod` names the methods the path takes (`"GET, DELETE"`, in table order) when only the
method is wrong.

<div class="ref-item" id="http-Response-bytes"><a class="ref-name" href="#http-Response-bytes">http.Response.bytes</a></div>

```blood sig
pub fn Response.bytes(status: u16, move bytes: Vec<u8>) -> Response
```

`application/octet-stream` binary `bytes` with `status`.

<div class="ref-item" id="http-Response-empty"><a class="ref-name" href="#http-Response-empty">http.Response.empty</a></div>

```blood sig
pub fn Response.empty(status: u16) -> Response
```

`status` with empty `content_type`, headers, and `Body.Empty`.

<div class="ref-item" id="http-Response-header"><a class="ref-name" href="#http-Response-header">http.Response.header</a></div>

```blood sig
pub fn Response.header(r: Response, name: str) -> Option<str>
```

OWS-trimmed value of the first header on `r` matching `name` (ASCII case-insensitive), or
`None`. Checks `r.content_type` for `Content-Type` (matching `Response.with_added_header`,
`Response.with_header`, and `HeaderBuf.get`) and scans `r.headers` otherwise.

<div class="ref-item" id="http-Response-json"><a class="ref-name" href="#http-Response-json">http.Response.json</a></div>

```blood sig
pub fn Response.json<T: std.Json>(status: u16, value: T) -> Response
```

`application/json`, with `value` written by its `std.Json` impl.

<div class="ref-item" id="http-Response-no_content"><a class="ref-name" href="#http-Response-no_content">http.Response.no_content</a></div>

```blood sig
pub fn Response.no_content() -> Response
```

`204 No Content` with empty `content_type`, headers, and body.

<div class="ref-item" id="http-Response-ok"><a class="ref-name" href="#http-Response-ok">http.Response.ok</a></div>

```blood sig
pub fn Response.ok(move text: str) -> Response
```

`200 OK` `text/plain` `text`.

<div class="ref-item" id="http-Response-status"><a class="ref-name" href="#http-Response-status">http.Response.status</a></div>

```blood sig
pub fn Response.status(status: u16) -> Response
```

`status` with its reason phrase and a newline as the body (`Bad Request\n` for `400`): the
one answer for a status with nothing more to say. Every refusal, timeout, miss and failed
decode in this library is this, so one status never has two bodies.

<div class="ref-item" id="http-Response-text"><a class="ref-name" href="#http-Response-text">http.Response.text</a></div>

```blood sig
pub fn Response.text(status: u16, move text: str) -> Response
```

`text/plain` `text` with `status`.

<div class="ref-item" id="http-Response-with_added_header"><a class="ref-name" href="#http-Response-with_added_header">http.Response.with_added_header</a></div>

```blood sig
pub fn Response.with_added_header(move r: Response, name: str, value: str) -> Response
```

For `Content-Type` (ASCII case-insensitive), replaces `r.content_type` and strips any prior
`Content-Type` line from `r.headers` when `value` is non-empty and valid, and leaves `r`
unchanged when `value` is empty or invalid. For all other header names, appends `name: value`;
leaves `r` unchanged when `name` is not a header token or `value` contains CR, LF, or another
control byte other than HTAB.

<div class="ref-item" id="http-Response-with_content_type"><a class="ref-name" href="#http-Response-with_content_type">http.Response.with_content_type</a></div>

```blood sig
pub fn Response.with_content_type(move r: Response, ct: str) -> Response
```

Replaces `r.content_type` with `ct` and returns `r` when `ct` is non-empty and valid, leaving
`r` unchanged when `ct` is empty or contains CR, LF, or another control byte other than HTAB
(`http.field_value_end`), without stripping raw `Content-Type` lines already in `r.headers`.

<div class="ref-item" id="http-Response-with_header"><a class="ref-name" href="#http-Response-with_header">http.Response.with_header</a></div>

```blood sig
pub fn Response.with_header(move r: Response, name: str, value: str) -> Response
```

Replaces any existing header matching `name` (ASCII case-insensitive) with `name: value` and
returns `r`, leaving `r` unchanged when `name` or `value` is invalid (or when `name` is
`Content-Type` and `value` is empty, matching `Response.with_content_type`).

<div class="ref-item" id="http-Response-with_headers"><a class="ref-name" href="#http-Response-with_headers">http.Response.with_headers</a></div>

```blood sig
pub fn Response.with_headers(move r: Response, move headers: HeaderBuf) -> Response
```

Applies every validated header in `headers` onto `r`, updating `r.content_type` (and stripping
any prior raw `Content-Type` line) when set and appending remaining lines (moving the buffer
when `r.headers` is empty).

<div class="ref-item" id="http-Response-wrong_method"><a class="ref-name" href="#http-Response-wrong_method">http.Response.wrong_method</a></div>

```blood sig
pub fn Response.wrong_method(allow: str) -> Response
```

`405 Method Not Allowed` carrying `Allow: allow` (what `resolve` gives with
`Found.WrongMethod`), per RFC 9110 §15.5.6.

<div class="ref-item" id="http-route"><a class="ref-name" href="#http-route">http.route</a></div>

```blood sig
pub fn route(method: Method, path: str) -> Endpoint
```

One route answering `method` on `path` (`/api/todos/{id}`), with `summary` (`""` for none).

<div class="ref-item" id="http-route_summary"><a class="ref-name" href="#http-route_summary">http.route_summary</a></div>

```blood sig
pub fn route_summary(method: Method, path: str, summary: str) -> Endpoint
```

One route answering `method` on `path`, with its `http.openapi` summary.

<div class="ref-item" id="http-serve_handler"><a class="ref-name" href="#http-serve_handler">http.serve_handler</a></div>

```blood sig
pub fn serve_handler<H: Handler + ?Discard>(listener: std.os.Fd, mut handler: H, config: Config, max_conns: u64) needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { std.sys.IoError }
```

Serve a raw handler over a borrowed listener, including a listener from
`listen_reuseport`. Runs until the task scope around it is cancelled. Every exit releases all accepted
sockets and the poller.

<div class="ref-item" id="http-serve_on_signals_handler"><a class="ref-name" href="#http-serve_on_signals_handler">http.serve_on_signals_handler</a></div>

```blood sig
pub fn serve_on_signals_handler<H: Handler + ?Discard, T: TickHook + ?Discard>(listener: std.os.Fd, mut handler: H, signals: std.sys.SignalWatcher, options: ServeOptions, mut tick: T) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Signals } fails { std.sys.IoError }
```

Serves `handler` on `listener` until `tick` asks to stop or `signals` reports one, draining
for `options.drain_ms` so in-flight requests finish. The `Handler` twin of
`serve_on_signals`: a handler writes every response, refusals included, straight into `tx`, so
a custom catch-all, a `405` or a streamed body is its own rather than a route table's, and it
sees each request head before the body is buffered. `handler` and `tick` are writable borrows
for the whole loop and stay the caller's afterwards, so either may hold linear state.

<div class="ref-item" id="http-serve_on_signals_handler_plain"><a class="ref-name" href="#http-serve_on_signals_handler_plain">http.serve_on_signals_handler_plain</a></div>

```blood sig
pub fn serve_on_signals_handler_plain<H: Handler + ?Discard>(listener: std.os.Fd, mut handler: H, signals: std.sys.SignalWatcher, options: ServeOptions) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Signals } fails { std.sys.IoError }
```

Serves `handler` until `signals` reports one, with no periodic tick: the `NoTick` shorthand
for `serve_on_signals_handler`.

<div class="ref-item" id="http-serve_sharded_until"><a class="ref-name" href="#http-serve_sharded_until">http.serve_sharded_until</a></div>

```blood sig
pub fn serve_sharded_until<H: Handler + ?Discard>(listeners: [std.os.BorrowedFd], stop: std.sync.Atomic<bool>, idle_poll_ms: u64, make_handler: |u64| -> H from {}, close_handler: |move H| -> () from {}) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.tasks.Tasks } fails { std.sys.IoError }
```

Runs one independent `Reactor` shard per pre-bound non-blocking listener in `listeners` across
`scope { fork }` supervised by a single `ShardSupervisor` and shared outer cancellation scope.
Every listener's `Reactor` and `Reactor.waker` are opened and registered up front before any
shard enters its serving loop, so startup completes or fails deterministically even when `Tasks`
has fewer concurrent workers than `listeners.len() - 1`. Stopping happens when `stop` becomes
`true` (checked at least every `idle_poll_ms` when `idle_poll_ms > 0`), when the enclosing task
scope is cancelled, or when any shard fails during startup or serving — on failure the
supervisor records the first error, sets `stop`, cancels the scope, and wakes every registered
sibling immediately via `Reactor.waker` (even when `idle_poll_ms == 0`). Supports `?Discard`
linear per-shard `Handler` state constructed on its own shard thread via
`make_handler(shard_id)` and consumed via `close_handler` exactly once per constructed instance.

<div class="ref-item" id="http-SignalCycle-begin"><a class="ref-name" href="#http-SignalCycle-begin">http.SignalCycle.begin</a></div>

```blood sig
pub fn SignalCycle.begin(mut c: SignalCycle, mut r: Reactor, mut t: SocketTransport, signals: std.sys.SignalWatcher) -> Now needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Signals } fails { std.sys.IoError }
```

Waits out one turn and answers its clock: bounded by the next tick and, with no pollable
descriptor, by `NO_FD_SIGNAL_POLL_MS` so a signal is checked even while a long tick is pending.
A signal that arrived drains before the caller answers anything.

<div class="ref-item" id="http-SignalCycle-close"><a class="ref-name" href="#http-SignalCycle-close">http.SignalCycle.close</a></div>

```blood sig
pub fn SignalCycle.close(c: SignalCycle, mut r: Reactor) needs { std.sys.Poll }
```

Stops watching the signal descriptor (a descriptor already dropped from the queue is not a
failure), so nothing outlives the server that opened it.

<div class="ref-item" id="http-SignalCycle-due"><a class="ref-name" href="#http-SignalCycle-due">http.SignalCycle.due</a></div>

```blood sig
pub fn SignalCycle.due(c: SignalCycle, r: Reactor, now_ms: u64) -> Option<u64>
```

When this turn's clock asks the hook to run, and the millisecond to hand it. A turn that is
draining asks nothing: a connection already in flight finishes without a tick reaching it.

<div class="ref-item" id="http-SignalCycle-end"><a class="ref-name" href="#http-SignalCycle-end">http.SignalCycle.end</a></div>

```blood sig
pub fn SignalCycle.end(mut c: SignalCycle, mut r: Reactor, mut t: SocketTransport, now: Now, action: TickAction) needs { std.sys.Net, std.sys.Poll }
```

Applies the tick's answer: a `Stop` starts the drain (and stops the signal descriptor from
ending a wait the drain deadline now ends), a `Continue` waits for the next tick. A turn that
is already draining applies nothing: the drain the first `Stop` began is the only one, so no
later turn unwatches the descriptor again or restarts the deadline it set.

<div class="ref-item" id="http-SignalCycle-open"><a class="ref-name" href="#http-SignalCycle-open">http.SignalCycle.open</a></div>

```blood sig
pub fn SignalCycle.open(listener: std.os.Fd, signals: std.sys.SignalWatcher, options: ServeOptions) -> (SignalCycle, Reactor, SocketTransport) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Signals } fails { std.sys.IoError }
```

Opens the server `options` describes on `listener` (switched to non-blocking; it stays the
caller's and is never closed here), watches `signals` under the reactor's signal token when the
watcher has a descriptor, starts the tick clock, and drains at once for a signal that arrived
before serving began.

<div class="ref-item" id="http-status_of"><a class="ref-name" href="#http-status_of">http.status_of</a></div>

```blood sig
pub fn status_of<E: Status>(e: E) -> u16
```

The status `e` maps to via its `Status` impl. Every reader of a status calls this so the
bound call is spelled here and nowhere else: `E.status(e)`.

<div class="ref-item" id="http-write_response"><a class="ref-name" href="#http-write_response">http.write_response</a></div>

```blood sig
pub fn write_response(mut tx: std.bytes.Bytes, move a: Response, date: [u8], close: bool, body: BodyMode)
```

Appends `a`'s status line, `date`, its own header lines (`"Server: blood\r\n"`), its
`Content-Type` (plain text when empty or invalid on a header line; on `304 Not Modified`,
empty, OWS-only, or invalid `Content-Type` is omitted so cached media-type metadata is
preserved),
`Connection: close` when `close`, `Content-Length`, then its body. Frames a
response exactly as `http.begin_response`/`http.begin_body_sized`/`http.end_response` do
(exact-width `Content-Length: <n>` matching `PreparedReply` and `write_bytes_response`), so a
table's answers and a hand-written reply are byte for byte the same. A line of a header block
that is not whole (`write_header_lines`) is dropped alone, never sent. `BodyMode.HeadOnly`
(the answer to a `HEAD`) keeps the `Content-Length` of the body it would have sent (including
the declared length of `Body.SizedEmpty`) and sends none (RFC 9110 §9.3.2). Passing a
non-zero `Body.SizedEmpty(n)` under `BodyMode.Full` for a status with a representation fails
closed with `500 Internal Server Error` and `Content-Length: 0` before writing any bytes of `a`
(preserving any earlier bytes in `tx`). A `1xx`, `204` or `304` answer has neither: no
`Content-Length` and no body (RFC 9110 §6.4.1, §15.3.5, §15.4.5).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_Body">std.Eq for http.Body</code> <code id="http-Eq_for_BodyMode">Eq for http.BodyMode</code> <code id="http-Eq_for_Found">Eq for http.Found</code> <code id="http-Eq_for_HeaderBuf">std.Eq for http.HeaderBuf</code> <code id="http-Eq_for_JsonBodyProblem">Eq for http.JsonBodyProblem</code> <code id="http-Json_for_JsonBodyProblem">std.Json for http.JsonBodyProblem</code> <code id="http-Show_for_Body">std.Show for http.Body</code> <code id="http-Show_for_BodyMode">Show for http.BodyMode</code> <code id="http-Show_for_Found">Show for http.Found</code> <code id="http-Show_for_HeaderBuf">std.Show for http.HeaderBuf</code> <code id="http-Show_for_JsonBodyProblem">Show for http.JsonBodyProblem</code> <code id="http-Status_for_Malformed">Status for std.Malformed</code> <code id="http-Status_for_NotFound">Status for std.NotFound</code> <code id="http-Status_for_Overflow">Status for std.Overflow</code> <code id="http-Status_for_sys_IoError">Status for std.sys.IoError</code> <code id="http-TickHook_for_NoTick">TickHook for http.NoTick</code></p>


## pkg/http/app/testkit.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-TestReq"><a class="ref-name" href="#http-TestReq">http.TestReq</a></div>

```blood sig
pub struct TestReq
```

Fluent builder for an in-memory HTTP/1.1 test request.

Fields are private so invalid headers, targets, hosts, and SNI values cannot bypass validation.
The first validation error is stored and surfaced when `TestReq.to_http1_bytes` fails (and as
a `400` `TestRes` carrying `TestCallError.InvalidRequest` when dispatched directly).

<div class="ref-item" id="http-TestRes"><a class="ref-name" href="#http-TestRes">http.TestRes</a></div>

```blood sig
pub struct TestRes { status: u16, headers: std.Vec<(str, str)>, body: std.Vec<u8>, saw_continue: bool, closed: bool, error: std.Option<TestCallError> }
```

Captured HTTP/1.1 response returned by `call_req`, `call_gated`,
`call_stream`, and `call_raw`.

- `saw_continue: bool`: Whether an interim `100 Continue` response was received before the final response.
- `closed: bool`: Whether the server marked the connection closed (`Connection: close` or closing/closed phase).
- `error: std.Option<TestCallError>`: Non-`None` when request serialization, route compilation, or response parsing/framing failed.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-TestCallError"><a class="ref-name" href="#http-TestCallError">http.TestCallError</a></div>

```blood sig
pub enum TestCallError { InvalidRequest (TestReqError), RouteConflict (str), BadResponse { at: u64 }, ResponseTooLarge { len: u64, max: u64 }, IncompleteResponse, StepLimitExceeded }
```

Failure reported on `TestRes.error` when an in-memory call could not produce a complete
HTTP/1.1 response.

<div class="ref-item" id="http-TestReqError"><a class="ref-name" href="#http-TestReqError">http.TestReqError</a></div>

```blood sig
pub enum TestReqError { EmptyTarget, BadTargetByte { at: u64, byte: u8 }, BadHeader (InvalidHeader), EmptyHost, BadHost, EmptySni, BadSni }
```

Why a `TestReq` could not be validated or serialized to HTTP/1.1 wire bytes.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-call_gated"><a class="ref-name" href="#http-call_gated">http.call_gated</a></div>

```blood sig
pub fn call_gated(req: TestReq, config: Config) -> TestRes needs { App, HeadGate }
```

Like `call_req`, gating the parsed, matched request head through `HeadGate` before the
body is delivered (supporting `Expect: 100-continue` and early rejection replies).

<div class="ref-item" id="http-call_raw"><a class="ref-name" href="#http-call_raw">http.call_raw</a></div>

```blood sig
pub fn call_raw(raw_bytes: [u8], config: Config) -> TestRes needs { App }
```

Feeds `raw_bytes` verbatim into an in-memory HTTP/1.1 `Conn` backed by the provided `App`
and returns the first parsed response (for testing malformed requests, `OPTIONS *`, raw `%2F`,
and framing edge cases).

<div class="ref-item" id="http-call_req"><a class="ref-name" href="#http-call_req">http.call_req</a></div>

```blood sig
pub fn call_req(req: TestReq, config: Config = Config {}) -> TestRes needs { App }
```

Dispatches `req` through the full in-memory HTTP/1.1 `Conn` pipeline against the provided
`App`, using `config` for connection limits and framing (`config` defaults to `Config {}`).

<div class="ref-item" id="http-call_stream"><a class="ref-name" href="#http-call_stream">http.call_stream</a></div>

```blood sig
pub fn call_stream(req: TestReq, config: Config) -> TestRes needs { StreamApp }
```

Dispatches `req` through the full in-memory HTTP/1.1 `Conn` pipeline against the provided
`StreamApp` (`check_head` and `handle`, including `100 Continue`, chunked replies, SSE
headers, and `101` upgrade responses).

<div class="ref-item" id="http-TestReq-bearer"><a class="ref-name" href="#http-TestReq-bearer">http.TestReq.bearer</a></div>

```blood sig
pub fn TestReq.bearer(move r: TestReq, token: str) -> TestReq
```

Replaces any existing `Authorization` header with `Authorization: Bearer <token>`, rejecting
empty tokens and any whitespace, control byte, DEL, or non-ASCII byte (matching
`ClientRequest.with_bearer`). Invalid tokens record `TestReqError.BadHeader` without
altering existing headers.

<div class="ref-item" id="http-TestReq-body_bytes"><a class="ref-name" href="#http-TestReq-body_bytes">http.TestReq.body_bytes</a></div>

```blood sig
pub fn TestReq.body_bytes(move r: TestReq, bytes: [u8]) -> TestReq
```

Sets the request body to a copy of `bytes`.

<div class="ref-item" id="http-TestReq-body_json"><a class="ref-name" href="#http-TestReq-body_json">http.TestReq.body_json</a></div>

```blood sig
pub fn TestReq.body_json(move r: TestReq, json: str) -> TestReq
```

Sets the request body to `json` and sets (replacing any prior) `Content-Type: application/json`.

<div class="ref-item" id="http-TestReq-body_text"><a class="ref-name" href="#http-TestReq-body_text">http.TestReq.body_text</a></div>

```blood sig
pub fn TestReq.body_text(move r: TestReq, text: str) -> TestReq
```

Sets the request body to the UTF-8 bytes of `text`.

<div class="ref-item" id="http-TestReq-body_view"><a class="ref-name" href="#http-TestReq-body_view">http.TestReq.body_view</a></div>

```blood sig
pub fn TestReq.body_view(r: TestReq) -> [u8] from { r }
```

Borrowed request body bytes.

<div class="ref-item" id="http-TestReq-delete"><a class="ref-name" href="#http-TestReq-delete">http.TestReq.delete</a></div>

```blood sig
pub fn TestReq.delete(target: str) -> TestReq
```

Starts a `DELETE` `TestReq` for `target`.

<div class="ref-item" id="http-TestReq-expect_continue"><a class="ref-name" href="#http-TestReq-expect_continue">http.TestReq.expect_continue</a></div>

```blood sig
pub fn TestReq.expect_continue(move r: TestReq) -> TestReq
```

Sets (replacing any prior) `Expect: 100-continue` on the request.

<div class="ref-item" id="http-TestReq-get"><a class="ref-name" href="#http-TestReq-get">http.TestReq.get</a></div>

```blood sig
pub fn TestReq.get(target: str) -> TestReq
```

Starts a `GET` `TestReq` for `target`.

<div class="ref-item" id="http-TestReq-head"><a class="ref-name" href="#http-TestReq-head">http.TestReq.head</a></div>

```blood sig
pub fn TestReq.head(target: str) -> TestReq
```

Starts a `HEAD` `TestReq` for `target`.

<div class="ref-item" id="http-TestReq-header"><a class="ref-name" href="#http-TestReq-header">http.TestReq.header</a></div>

```blood sig
pub fn TestReq.header(move r: TestReq, name: str, value: str) -> TestReq
```

Appends `name: value` after enforcing RFC 9110 header-name and field-value validation (rejecting
CR, LF, NUL, DEL, and other control bytes). Invalid headers are never stored and record the
first error for `TestReq.to_http1_bytes`.

<div class="ref-item" id="http-TestReq-host"><a class="ref-name" href="#http-TestReq-host">http.TestReq.host</a></div>

```blood sig
pub fn TestReq.host(move r: TestReq, host: str) -> TestReq
```

Replaces any existing `Host` header with `host` (allowing an optional `:port` or bracketed IPv6
literal via `parse_host_header`), recording an error without storing an invalid value.

<div class="ref-item" id="http-TestReq-host_header"><a class="ref-name" href="#http-TestReq-host_header">http.TestReq.host_header</a></div>

```blood sig
pub fn TestReq.host_header(r: TestReq) -> Option<view str> from { r }
```

First `Host` header value configured on `r`, if any (before the default `localhost` is applied).

<div class="ref-item" id="http-TestReq-json"><a class="ref-name" href="#http-TestReq-json">http.TestReq.json</a></div>

```blood sig
pub fn TestReq.json<T: std.Json>(move r: TestReq, value: T) -> TestReq
```

Encodes `value` as JSON, sets it as the request body, and replaces any prior `Content-Type` with
`application/json` (delegating to `TestReq.body_json`).

<div class="ref-item" id="http-TestReq-new"><a class="ref-name" href="#http-TestReq-new">http.TestReq.new</a></div>

```blood sig
pub fn TestReq.new(method: Method, target: str) -> TestReq
```

Starts a `TestReq` with `method` and `target` (rejecting empty targets or control/space bytes).

<div class="ref-item" id="http-TestReq-options"><a class="ref-name" href="#http-TestReq-options">http.TestReq.options</a></div>

```blood sig
pub fn TestReq.options(target: str) -> TestReq
```

Starts an `OPTIONS` `TestReq` for `target`.

<div class="ref-item" id="http-TestReq-patch"><a class="ref-name" href="#http-TestReq-patch">http.TestReq.patch</a></div>

```blood sig
pub fn TestReq.patch(target: str) -> TestReq
```

Starts a `PATCH` `TestReq` for `target`.

<div class="ref-item" id="http-TestReq-post"><a class="ref-name" href="#http-TestReq-post">http.TestReq.post</a></div>

```blood sig
pub fn TestReq.post(target: str) -> TestReq
```

Starts a `POST` `TestReq` for `target`.

<div class="ref-item" id="http-TestReq-put"><a class="ref-name" href="#http-TestReq-put">http.TestReq.put</a></div>

```blood sig
pub fn TestReq.put(target: str) -> TestReq
```

Starts a `PUT` `TestReq` for `target`.

<div class="ref-item" id="http-TestReq-req_method"><a class="ref-name" href="#http-TestReq-req_method">http.TestReq.req_method</a></div>

```blood sig
pub fn TestReq.req_method(r: TestReq) -> Method
```

Request HTTP method.

<div class="ref-item" id="http-TestReq-req_target"><a class="ref-name" href="#http-TestReq-req_target">http.TestReq.req_target</a></div>

```blood sig
pub fn TestReq.req_target(r: TestReq) -> view str from { r }
```

Request target string.

<div class="ref-item" id="http-TestReq-sni"><a class="ref-name" href="#http-TestReq-sni">http.TestReq.sni</a></div>

```blood sig
pub fn TestReq.sni(move r: TestReq, sni: str) -> TestReq
```

Records the TLS SNI hostname associated with this request (not emitted as an HTTP header).

<div class="ref-item" id="http-TestReq-tls_sni"><a class="ref-name" href="#http-TestReq-tls_sni">http.TestReq.tls_sni</a></div>

```blood sig
pub fn TestReq.tls_sni(r: TestReq) -> Option<view str> from { r }
```

Recorded TLS SNI hostname, if set via `TestReq.sni`.

<div class="ref-item" id="http-TestReq-to_http1_bytes"><a class="ref-name" href="#http-TestReq-to_http1_bytes">http.TestReq.to_http1_bytes</a></div>

```blood sig
pub fn TestReq.to_http1_bytes(r: TestReq) -> Vec<u8> fails { TestReqError }
```

Validates and serializes `r` into HTTP/1.1 wire bytes, supplying `Host: localhost` when absent
and `Content-Length` whenever the body is non-empty or the method is `POST`/`PUT`/`PATCH` (and
neither `Content-Length` nor `Transfer-Encoding` is already set).

<div class="ref-item" id="http-TestRes-body_text"><a class="ref-name" href="#http-TestRes-body_text">http.TestRes.body_text</a></div>

```blood sig
pub fn TestRes.body_text(r: TestRes) -> str fails { std.Malformed }
```

Decodes `r.body` as UTF-8, failing with `std.Malformed` when it contains invalid UTF-8.

<div class="ref-item" id="http-TestRes-content_type"><a class="ref-name" href="#http-TestRes-content_type">http.TestRes.content_type</a></div>

```blood sig
pub fn TestRes.content_type(r: TestRes) -> Option<view str> from { r }
```

Returns the first `Content-Type` header value, or `None`.

<div class="ref-item" id="http-TestRes-has_header"><a class="ref-name" href="#http-TestRes-has_header">http.TestRes.has_header</a></div>

```blood sig
pub fn TestRes.has_header(r: TestRes, name: str) -> bool
```

Whether `r` carries at least one header matching `name` (ASCII case-insensitive).

<div class="ref-item" id="http-TestRes-header"><a class="ref-name" href="#http-TestRes-header">http.TestRes.header</a></div>

```blood sig
pub fn TestRes.header(r: TestRes, name: str) -> Option<view str> from { r }
```

Returns the first header value matching `name` (ASCII case-insensitive), or `None`.

<div class="ref-item" id="http-TestRes-headers_all"><a class="ref-name" href="#http-TestRes-headers_all">http.TestRes.headers_all</a></div>

```blood sig
pub fn TestRes.headers_all(r: TestRes, name: str) -> Vec<str>
```

Returns all header values matching `name` (ASCII case-insensitive) in wire order.

<div class="ref-item" id="http-TestRes-is_ok"><a class="ref-name" href="#http-TestRes-is_ok">http.TestRes.is_ok</a></div>

```blood sig
pub fn TestRes.is_ok(r: TestRes) -> bool
```

Whether `r` completed without error and carries a `2xx` status code.

<div class="ref-item" id="http-TestRes-json"><a class="ref-name" href="#http-TestRes-json">http.TestRes.json</a></div>

```blood sig
pub fn TestRes.json<T: std.Json>(r: TestRes) -> T fails { std.Malformed, std.json.Bad }
```

Decodes `r.body` as UTF-8 JSON into `T`, failing with `std.Malformed` when it contains invalid
UTF-8 or `std.json.Bad` when it does not decode cleanly as `T`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_TestCallError">Eq for http.TestCallError</code> <code id="http-Eq_for_TestReq">Eq for http.TestReq</code> <code id="http-Eq_for_TestReqError">Eq for http.TestReqError</code> <code id="http-Eq_for_TestRes">Eq for http.TestRes</code> <code id="http-Show_for_TestCallError">Show for http.TestCallError</code> <code id="http-Show_for_TestReq">Show for http.TestReq</code> <code id="http-Show_for_TestReqError">Show for http.TestReqError</code> <code id="http-Show_for_TestRes">Show for http.TestRes</code></p>


## pkg/http/app/with.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-With"><a class="ref-name" href="#http-With">http.With</a></div>

```blood sig
pub struct With<T> { status: u16, headers: ClientHeaders, body: T, .. }
```

Typed response body `body` accompanied by HTTP `status` (default `200`) and ordered,
multi-value, validated `headers` (reusing `ClientHeaders`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-With-apply_headers"><a class="ref-name" href="#http-With-apply_headers">http.With.apply_headers</a></div>

```blood sig
pub fn With.apply_headers(headers: ClientHeaders, move res: Response) -> Response fails { InvalidHeader }
```

Applies every entry in `headers` onto `res`, preserving repeated headers (such as `Set-Cookie`)
and updating `Content-Type` cleanly. Fails with `InvalidHeader.BadValueByte` if an entry
contains non-UTF-8 `obs-text` that cannot be represented in `Response.headers`. Forbidden
framing headers (`Content-Length`, `Transfer-Encoding`, `Connection`, `Upgrade`, `Trailer`)
are skipped immediately (matching `HeaderBuf.push` / `forbidden_response_header`). An empty
`Content-Type` value leaves `res.content_type` unchanged, matching `Response.with_added_header`.

<div class="ref-item" id="http-With-created"><a class="ref-name" href="#http-With-created">http.With.created</a></div>

```blood sig
pub fn With.created<T>(move body: T) -> With<T>
```

Wraps `body` with `201 Created` and empty headers.

<div class="ref-item" id="http-With-from_client_bytes"><a class="ref-name" href="#http-With-from_client_bytes">http.With.from_client_bytes</a></div>

```blood sig
pub fn With.from_client_bytes(move resp: ClientResponse) -> With<Vec<u8>>
```

Moves `resp`'s raw body bytes alongside `resp.status` and `resp.headers`, wiping the discarded URL.

<div class="ref-item" id="http-With-from_client_json"><a class="ref-name" href="#http-With-from_client_json">http.With.from_client_json</a></div>

```blood sig
pub fn With.from_client_json<T: std.Json>(move resp: ClientResponse) -> With<T> fails { ClientError }
```

Decodes `resp`'s body as JSON `T` while preserving `resp.status` and `resp.headers`
(wiping the consumed raw body bytes and discarded URL after decoding).

<div class="ref-item" id="http-With-from_client_text"><a class="ref-name" href="#http-With-from_client_text">http.With.from_client_text</a></div>

```blood sig
pub fn With.from_client_text(move resp: ClientResponse) -> With<str> fails { ClientError }
```

Decodes `resp`'s body as UTF-8 text while preserving `resp.status` and `resp.headers`
(wiping the consumed raw body bytes and discarded URL after decoding).

<div class="ref-item" id="http-With-header"><a class="ref-name" href="#http-With-header">http.With.header</a></div>

```blood sig
pub fn With.header<T>(w: With<T>, name: str) -> Option<str>
```

Returns the first header value matching `name` (ASCII case-insensitive) when present and UTF-8.

<div class="ref-item" id="http-With-into_body"><a class="ref-name" href="#http-With-into_body">http.With.into_body</a></div>

```blood sig
pub fn With.into_body<T>(move w: With<T>) -> T
```

Discards `w`'s `status`, `headers`, and any deferred `InvalidHeader` and returns its owned `body`.

<div class="ref-item" id="http-With-into_parts"><a class="ref-name" href="#http-With-into_parts">http.With.into_parts</a></div>

```blood sig
pub fn With.into_parts<T>(move w: With<T>) -> (u16, ClientHeaders, T) fails { InvalidHeader }
```

Unpacks `w` into `(status, headers, body)`, failing with the first recorded
`InvalidHeader` (after clearing stored headers).

<div class="ref-item" id="http-With-into_response_bytes"><a class="ref-name" href="#http-With-into_response_bytes">http.With.into_response_bytes</a></div>

```blood sig
pub fn With.into_response_bytes(move w: With<Vec<u8>>) -> Response fails { InvalidHeader }
```

Converts `w` into a binary `Response` (defaulting `Content-Type` to `application/octet-stream`
unless overridden in `w.headers`).

<div class="ref-item" id="http-With-into_response_empty"><a class="ref-name" href="#http-With-into_response_empty">http.With.into_response_empty</a></div>

```blood sig
pub fn With.into_response_empty<T>(move w: With<T>) -> Response fails { InvalidHeader }
```

Converts `w` into a bodyless `Response` keeping `w.status` and `w.headers` (e.g. `204`/`304`).

<div class="ref-item" id="http-With-into_response_json"><a class="ref-name" href="#http-With-into_response_json">http.With.into_response_json</a></div>

```blood sig
pub fn With.into_response_json<T: std.Json>(move w: With<T>) -> Response fails { InvalidHeader }
```

Converts `w` into a JSON `Response` (`application/json` unless overridden in `w.headers`).

<div class="ref-item" id="http-With-into_response_text"><a class="ref-name" href="#http-With-into_response_text">http.With.into_response_text</a></div>

```blood sig
pub fn With.into_response_text(move w: With<str>) -> Response fails { InvalidHeader }
```

Converts `w` into a `text/plain` `Response` (unless `Content-Type` is overridden in `w.headers`).

<div class="ref-item" id="http-With-new"><a class="ref-name" href="#http-With-new">http.With.new</a></div>

```blood sig
pub fn With.new<T>(status: u16, move body: T) -> With<T>
```

Wraps `body` with HTTP `status` and empty headers.

<div class="ref-item" id="http-With-ok"><a class="ref-name" href="#http-With-ok">http.With.ok</a></div>

```blood sig
pub fn With.ok<T>(move body: T) -> With<T>
```

Wraps `body` with `200 OK` and empty headers.

<div class="ref-item" id="http-With-with_added_header"><a class="ref-name" href="#http-With-with_added_header">http.With.with_added_header</a></div>

```blood sig
pub fn With.with_added_header<T>(move w: With<T>, name: str, value: str) -> With<T>
```

Appends `(name, value)` without replacing earlier entries (for example multiple `Set-Cookie`
or `Link` headers), validating both via `ClientHeaders.append`. Records the first
`InvalidHeader` and clears stored headers on invalid input instead of failing inline.

<div class="ref-item" id="http-With-with_added_header_bytes"><a class="ref-name" href="#http-With-with_added_header_bytes">http.With.with_added_header_bytes</a></div>

```blood sig
pub fn With.with_added_header_bytes<T>(move w: With<T>, name: str, value: [u8]) -> With<T>
```

Appends `(name, value)` as raw RFC 9110 field octets without replacing earlier entries via
`ClientHeaders.append_bytes`. Records the first `InvalidHeader` and clears stored headers
on invalid input instead of failing inline.

<div class="ref-item" id="http-With-with_header"><a class="ref-name" href="#http-With-with_header">http.With.with_header</a></div>

```blood sig
pub fn With.with_header<T>(move w: With<T>, name: str, value: str) -> With<T>
```

Replaces any existing header matching `name` (ASCII case-insensitive) with `value`,
validating both against RFC 9110 via `ClientHeaders.set`. Records the first
`InvalidHeader` and clears stored headers on invalid input instead of failing inline.

<div class="ref-item" id="http-With-with_header_bytes"><a class="ref-name" href="#http-With-with_header_bytes">http.With.with_header_bytes</a></div>

```blood sig
pub fn With.with_header_bytes<T>(move w: With<T>, name: str, value: [u8]) -> With<T>
```

Replaces any existing header matching `name` with raw RFC 9110 field octets via
`ClientHeaders.set_bytes`. Records the first `InvalidHeader` and clears stored headers on
invalid input instead of failing inline.

<div class="ref-item" id="http-With-with_status"><a class="ref-name" href="#http-With-with_status">http.With.with_status</a></div>

```blood sig
pub fn With.with_status<T>(move w: With<T>, status: u16) -> With<T>
```

Returns `w` with its HTTP status replaced by `status`.


## pkg/http/client/call.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="http-Call"><a class="ref-name" href="#http-Call">http.Call</a></div>

```blood sig
pub service Call
```

Non-shareable HTTP transport seam mirroring `Client`'s three streaming operations (omitting `Client.execute_all`).

Providers stamp every returned `BodyHandle` with their own `BodyMintCap` obtained from
`next_client_issuer` and verify issuer/slot/generation on `read_body` and `close_body`.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="http-Call-FromClient"><a class="ref-name" href="#http-Call-FromClient">http.Call.FromClient</a></div>

```blood sig
pub layer http.Call.FromClient: Call needs { Client }
```

Bridges the enclosing `shareable` `Client` onto the non-shareable `Call` seam.

<div class="ref-item" id="http-Call-Loopback"><a class="ref-name" href="#http-Call-Loopback">http.Call.Loopback</a></div>

```blood sig
pub layer http.Call.Loopback: Call needs { App }
```

Zero-socket in-memory `Call` provider dispatching directly into the enclosing `App` through
the real HTTP/1.1 `Conn` framing and `Router` pipeline.

Compiles `App.routes` on first success and caches the compiled `Router` across calls in the
same `provide` scope (cloning out before calling `App.handle` so nested loopback calls cannot
deadlock; failed compiles are not cached). Both `http://` and `https://` URLs are accepted
locally without opening sockets or performing DNS lookups; invalid URLs, non-canonical IP
literals (via `fetch_valid_host`), malformed headers, and forbidden `TRACE` payloads fail with
the same `ClientError` variants as `ClientFetch`. Uses default server `Config` limits
(1 MiB body, 8 KiB head), ignores `req.timeout`, and stamps the deterministic fixed `Date`
from the in-memory testkit clock (so callers need no `Clock` service).

<p class="ref-kind">Service operations</p>

<div class="ref-item" id="http-Call-close_body"><a class="ref-name" href="#http-Call-close_body">http.Call.close_body</a></div>

```blood sig
fn http.Call.close_body(move handle: BodyHandle) fails { ClientError }
```

Consumes `handle` and releases its underlying provider slot or connection.

<div class="ref-item" id="http-Call-open"><a class="ref-name" href="#http-Call-open">http.Call.open</a></div>

```blood sig
fn http.Call.open(req: ClientRequest) -> OpenedResponse fails { ClientError }
```

Sends `req` and returns the response head plus its must-consume `BodyHandle`.

<div class="ref-item" id="http-Call-read_body"><a class="ref-name" href="#http-Call-read_body">http.Call.read_body</a></div>

```blood sig
fn http.Call.read_body(mut handle: BodyHandle, max_bytes: u64) -> ClientBodyChunk fails { ClientError }
```

Reads up to `max_bytes` from `handle`'s response body without consuming `handle`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-Call-close_body_quiet"><a class="ref-name" href="#http-Call-close_body_quiet">http.Call.close_body_quiet</a></div>

```blood sig
pub fn Call.close_body_quiet(move handle: BodyHandle) needs { Call }
```

Consumes `handle` in cleanup (`defer` / `errdefer`), discarding any secondary close error
so cleanup never masks an earlier failure.

<div class="ref-item" id="http-Call-execute"><a class="ref-name" href="#http-Call-execute">http.Call.execute</a></div>

```blood sig
pub fn Call.execute(req: ClientRequest) -> ClientResponse needs { Call } fails { ClientError }
```

Sends `req`, buffers the entire response body up to `req.max_response_bytes`, and always
closes the underlying `BodyHandle` on normal return or failure.

Fails with `ClientError.Response` (`ResponseError.BodyTooLarge`) if the response body
exceeds `req.max_response_bytes`.


## pkg/http/client/client.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-BadReply"><a class="ref-name" href="#http-BadReply">http.BadReply</a></div>

```blood sig
pub struct http.BadReply { at: u64 }
```

A response that isn't HTTP/1.x, or whose framing doesn't hold together: `at` is the byte
offset where it stopped making sense.

<div class="ref-item" id="http-BadUrl"><a class="ref-name" href="#http-BadUrl">http.BadUrl</a></div>

```blood sig
pub struct http.BadUrl { url: str }
```

A URL `request_text` can't use: not `http://` or `https://`, no host, or a bad port.

<div class="ref-item" id="http-BodyTooLarge"><a class="ref-name" href="#http-BodyTooLarge">http.BodyTooLarge</a></div>

```blood sig
pub struct http.BodyTooLarge { len: u64, max: u64 }
```

A body larger than the cap its reader was given: `len` is the size the framing asks for (decoded for chunked).

<div class="ref-item" id="http-NoTls"><a class="ref-name" href="#http-NoTls">http.NoTls</a></div>

```blood sig
pub struct http.NoTls { host: str, port: u16 }
```

A URL this client cannot fetch: it has no TLS, so an `https` URL is refused here instead of
being sent as cleartext HTTP to the scheme's `:443`. `host` and `port` are the endpoint a TLS
client would need, so the refusal names what was asked for.

<div class="ref-item" id="http-Reply"><a class="ref-name" href="#http-Reply">http.Reply</a></div>

```blood sig
pub struct http.Reply { status: u16, headers: str, body: std.Vec<u8>, trailers: str }
```

A response: its status, its header lines as sent (`Name: value\r\n` each), and its body. Bytes
that are not UTF-8 read as `U+FFFD` in `headers` and `trailers`.

<div class="ref-item" id="http-ReplyHead"><a class="ref-name" href="#http-ReplyHead">http.ReplyHead</a></div>

```blood sig
pub struct http.ReplyHead { status: u16, minor: u8, headers: str, framing: BodyFraming, body_start: u64 }
```

A parsed HTTP/1.x response head: status, HTTP/1 minor version (`0` or `1`), header lines, framing, and body start offset.
Bytes that are not UTF-8 read as `U+FFFD` in `headers`.

<div class="ref-item" id="http-ReplyHeadSpan"><a class="ref-name" href="#http-ReplyHeadSpan">http.ReplyHeadSpan</a></div>

```blood sig
pub struct http.ReplyHeadSpan { status: u16, minor: u8, head_start: u64, head_end: u64, framing: BodyFraming, body_start: u64 }
```

Borrow-friendly parsed HTTP/1.x response head referencing `rx[head_start..head_end]` directly
without allocating an owned header `str`. Field values may hold RFC 9110 `obs-text`
(`0x80..=0xff`) that is not UTF-8.

<div class="ref-item" id="http-Url"><a class="ref-name" href="#http-Url">http.Url</a></div>

```blood sig
pub struct http.Url { scheme: Scheme, host: str, port: u16, target: str }
```

A URL `request_text` can send to: its scheme, a host, the port (the scheme's own unless the URL
gives one), and the request target (`/` when the URL has no path).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-BodyFraming"><a class="ref-name" href="#http-BodyFraming">http.BodyFraming</a></div>

```blood sig
pub enum http.BodyFraming { Empty, Chunked, Sized { len: u64 }, UntilClose }
```

How a response body ends: `Empty` has none, `Chunked` ends with its last chunk, any trailers
and a blank line, `Sized` after `len` bytes, and `UntilClose` when the connection closes.

<div class="ref-item" id="http-Scheme"><a class="ref-name" href="#http-Scheme">http.Scheme</a></div>

```blood sig
pub enum http.Scheme { Http, Https }
```

The scheme a request goes over. This client speaks cleartext HTTP only, so `request_text`
refuses an `https` `Url` (`http.NoTls`) rather than write bytes a caller would dial at `:443`
with; `parse_url` still reads the scheme, so `Host`'s port rule and that refusal are the
enum's. Everything after the parse — the port `Host` leaves out, the `Accept` the SSE client
sets — reads the enum, never the text.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-MAX_REPLY_BODY"><a class="ref-name" href="#http-MAX_REPLY_BODY">http.MAX_REPLY_BODY</a></div>

```blood sig
pub const http.MAX_REPLY_BODY: u64
```

The most body bytes one reply may carry (64 MiB), whatever its framing: a peer that never stops sending is refused.

<div class="ref-item" id="http-MAX_REPLY_HEAD"><a class="ref-name" href="#http-MAX_REPLY_HEAD">http.MAX_REPLY_HEAD</a></div>

```blood sig
pub const http.MAX_REPLY_HEAD: u64
```

The most response-head bytes `parse_reply` accepts before `BadReply`. A head is a few lines;
reading a megabyte of header, or waiting for one, is a peer's choice this client does not take.

<div class="ref-item" id="http-MAX_REPLY_HEADERS"><a class="ref-name" href="#http-MAX_REPLY_HEADERS">http.MAX_REPLY_HEADERS</a></div>

```blood sig
pub const http.MAX_REPLY_HEADERS: u64
```

The most header lines accepted in one response; more is `BadReply`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-body_text"><a class="ref-name" href="#http-body_text">http.body_text</a></div>

```blood sig
pub fn http.body_text(r: http.Reply) -> str fails { std.Malformed }
```

The body as text; `Malformed` when it isn't UTF-8.

<div class="ref-item" id="http-default_port"><a class="ref-name" href="#http-default_port">http.default_port</a></div>

```blood sig
pub fn http.default_port(s: Scheme) -> u16
```

The port a URL with none means: `443` for `https`, `80` for `http`. `parse_url` fills it in
and `request_text` leaves it out of `Host`, by this one rule.

<div class="ref-item" id="http-format_request_head"><a class="ref-name" href="#http-format_request_head">http.format_request_head</a></div>

```blood sig
pub fn http.format_request_head(method: http.Method, u: http.Url, accept: str, headers: str, body_len: u64, keep_alive: bool) -> str fails { http.BadUrl }
```

Validates host, target, `accept` and `headers`, then formats the HTTP/1.1 request head through
the blank line (normalizing `u.port == 0` to the scheme default).

<div class="ref-item" id="http-parse_reply"><a class="ref-name" href="#http-parse_reply">http.parse_reply</a></div>

```blood sig
pub fn http.parse_reply(rx: [u8], head_only: bool) -> http.Reply fails { http.BadReply, http.BodyTooLarge }
```

Parses a whole HTTP/1.x response: status line, headers, and framed body, up to `MAX_REPLY_BODY`.

<div class="ref-item" id="http-parse_reply_bounded"><a class="ref-name" href="#http-parse_reply_bounded">http.parse_reply_bounded</a></div>

```blood sig
pub fn http.parse_reply_bounded(rx: [u8], head_only: bool, max_body: u64) -> http.Reply fails { http.BadReply, http.BodyTooLarge }
```

`parse_reply` under a caller's own cap: a body past `max_body` is `BodyTooLarge`, refused before it is copied out.

<div class="ref-item" id="http-parse_reply_head"><a class="ref-name" href="#http-parse_reply_head">http.parse_reply_head</a></div>

```blood sig
pub fn http.parse_reply_head(rx: [u8], head_only: bool) -> http.ReplyHead fails { http.BadReply }
```

[`http.parse_reply_head_span`](pkg-http.html#http-parse_reply_head_span) with the header block copied into an owned `str`, where bytes that
are not UTF-8 become `U+FFFD`.

<div class="ref-item" id="http-parse_reply_head_span"><a class="ref-name" href="#http-parse_reply_head_span">http.parse_reply_head_span</a></div>

```blood sig
pub fn http.parse_reply_head_span(rx: [u8], head_only: bool) -> http.ReplyHeadSpan fails { http.BadReply }
```

Reads a response head and its framing headers (`Transfer-Encoding`, `Content-Length`) in one
pass without copying. `rx` must hold all of it, including the blank line that ends it; anything
less fails `BadReply`. The status is any three digits from `100` to `999`, reported unchanged;
RFC 9110 §15 has a client treat one above `599` as a server error.

<div class="ref-item" id="http-parse_url"><a class="ref-name" href="#http-parse_url">http.parse_url</a></div>

```blood sig
pub fn http.parse_url(url: str) -> http.Url fails { http.BadUrl }
```

Splits `url` into scheme, host, port and target: `std.url.parse_view` reads the parts, the scheme
text becomes the `Scheme` it names, and the default port is that scheme's. The fragment
stays behind (a request never carries one) and a query joins the target (keeping a bare `?`).
A host or target carrying a control byte or space, userinfo, or an explicit `:0` port is
`BadUrl`. An `https` URL parses like any other and comes back as `Scheme.Https`; `request_text`
refuses it (`NoTls`) rather than let a caller speak cleartext to `:443`.

<div class="ref-item" id="http-reply_header"><a class="ref-name" href="#http-reply_header">http.reply_header</a></div>

```blood sig
pub fn http.reply_header(r: http.Reply, name: str) -> str fails { std.NotFound }
```

The value of the first header named `name` (any case), trimmed.

<div class="ref-item" id="http-request_text"><a class="ref-name" href="#http-request_text">http.request_text</a></div>

```blood sig
pub fn http.request_text(method: http.Method, u: http.Url, headers: str, body: str) -> str fails { http.BadUrl, http.NoTls }
```

The request bytes: request line, `Host`, the caller's `headers` (whole lines, each ending
`\r\n`), `Content-Length` when there is a body or the method carries one, then the body.
`User-Agent: blood` and `Accept: */*` are each written only when the caller's `headers`
do not already name them (any case), so a caller that sets its own never sends two.

<div class="ref-item" id="http-request_text_accept"><a class="ref-name" href="#http-request_text_accept">http.request_text_accept</a></div>

```blood sig
pub fn http.request_text_accept(method: http.Method, u: http.Url, accept: str, headers: str, body: str) -> str fails { http.BadUrl, http.NoTls }
```

`request_text` with `accept` as the `Accept` value. A host or target that could end the request
line, or an `accept` or `headers` that is not whole header lines, is `BadUrl`, even in a hand-built
`Url`; an `https` `Url` is `NoTls`, since this client writes cleartext HTTP only.

<div class="ref-item" id="http-request_text_tls"><a class="ref-name" href="#http-request_text_tls">http.request_text_tls</a></div>

```blood sig
pub fn http.request_text_tls(method: http.Method, u: http.Url, headers: str, body: str) -> str fails { http.BadUrl }
```

The HTTP/1.1 request bytes for an `https` `Url`, to be sent over TLS: every check the
cleartext writer makes (no CRLF/control bytes, no caller framing headers), without `NoTls`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_BodyFraming">std.Eq for http.BodyFraming</code> <code id="http-Eq_for_NoTls">std.Eq for http.NoTls</code> <code id="http-Eq_for_Scheme">std.Eq for http.Scheme</code> <code id="http-Show_for_BodyFraming">std.Show for http.BodyFraming</code> <code id="http-Show_for_NoTls">std.Show for http.NoTls</code> <code id="http-Show_for_Scheme">std.Show for http.Scheme</code></p>


## pkg/http/client/cookie_jar.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-CookieJar"><a class="ref-name" href="#http-CookieJar">http.CookieJar</a></div>

```blood sig
pub struct CookieJar
```

In-memory HTTP client cookie store. Internal fields are private so uniqueness, lowercased
domains, `creation_seq` ordering, and `CookieJarLimits` invariants always hold.

Internal string indexes use `std.SecureMap` keyed by a single per-jar `std.crypto.SipKey`
(drawn from [`std.sys.Random`](std-rand.html#std-sys-Random) by `CookieJar.new`, or supplied explicitly via
`CookieJar.with_key`) to resist
hash-flooding; the key is preserved across `CookieJar.clear`.

When capacity is reached, eviction removes expired cookies first, then non-`Secure` cookies
before `Secure` cookies (refusing to let non-HTTPS writes evict `Secure` cookies), breaking
ties by earliest `creation_seq` rather than last-access time so `CookieJar.cookie_header`
and `CookieJar.matching_cookies` stay read-only.

<div class="ref-item" id="http-CookieJarLimits"><a class="ref-name" href="#http-CookieJarLimits">http.CookieJarLimits</a></div>

```blood sig
pub struct CookieJarLimits { max_cookie_bytes: u64, max_per_domain: u64, max_cookies: u64 }
```

Capacity bounds enforced by `CookieJar` (RFC 6265 §6.1).

A cookie whose `name.len() + value.len()` exceeds `max_cookie_bytes` is rejected. Setting
`max_per_domain` or `max_cookies` to `0` rejects all new cookies.

<div class="ref-item" id="http-StoredCookie"><a class="ref-name" href="#http-StoredCookie">http.StoredCookie</a></div>

```blood sig
pub struct StoredCookie { name: str, value: str, domain: str, path: str, host_only: bool, secure: bool, http_only: bool, same_site: std.Option<SameSite>, expires_at: std.Option<i64>, creation_seq: u64 }
```

One cookie held inside a `CookieJar`.

`domain` is ASCII-lowercased (with IPv6 brackets stripped). `expires_at` is `None` for
session cookies and `Some(unix_secs)` for persistent cookies. `creation_seq` is a monotonic
jar-assigned sequence number preserved across in-place replacement of `(name, domain, path)`.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-COOKIE_DEFAULT_MAX_BYTES"><a class="ref-name" href="#http-COOKIE_DEFAULT_MAX_BYTES">http.COOKIE_DEFAULT_MAX_BYTES</a></div>

```blood sig
pub const COOKIE_DEFAULT_MAX_BYTES: u64
```

Default maximum `name.len() + value.len()` in bytes for a single stored cookie (RFC 6265 §6.1).

<div class="ref-item" id="http-COOKIE_DEFAULT_MAX_COOKIES"><a class="ref-name" href="#http-COOKIE_DEFAULT_MAX_COOKIES">http.COOKIE_DEFAULT_MAX_COOKIES</a></div>

```blood sig
pub const COOKIE_DEFAULT_MAX_COOKIES: u64
```

Default maximum stored cookies across a `CookieJar` (RFC 6265 §6.1).

<div class="ref-item" id="http-COOKIE_DEFAULT_MAX_PER_DOMAIN"><a class="ref-name" href="#http-COOKIE_DEFAULT_MAX_PER_DOMAIN">http.COOKIE_DEFAULT_MAX_PER_DOMAIN</a></div>

```blood sig
pub const COOKIE_DEFAULT_MAX_PER_DOMAIN: u64
```

Default maximum stored cookies per domain (RFC 6265 §6.1).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-CookieJar-clear"><a class="ref-name" href="#http-CookieJar-clear">http.CookieJar.clear</a></div>

```blood sig
pub fn CookieJar.clear(mut jar: CookieJar)
```

Removes all cookies from `jar`, including session cookies, preserving the jar's `SipKey`.

<div class="ref-item" id="http-CookieJar-cookie_header"><a class="ref-name" href="#http-CookieJar-cookie_header">http.CookieJar.cookie_header</a></div>

```blood sig
pub fn CookieJar.cookie_header(jar: CookieJar, host: str, path: str, is_https: bool, now_secs: i64) -> Option<str>
```

Returns the formatted `Cookie` header value (`name1=val1; name2=val2`) for a request to
`(host, path, is_https)` at Unix epoch second `now_secs`, ordered per RFC 6265 §5.4 (longer
path first, ties broken by earlier creation), or `None` when no cookie matches.

<div class="ref-item" id="http-CookieJar-is_empty"><a class="ref-name" href="#http-CookieJar-is_empty">http.CookieJar.is_empty</a></div>

```blood sig
pub fn CookieJar.is_empty(jar: CookieJar) -> bool
```

Returns `true` when `jar` holds no stored cookies.

<div class="ref-item" id="http-CookieJar-len"><a class="ref-name" href="#http-CookieJar-len">http.CookieJar.len</a></div>

```blood sig
pub fn CookieJar.len(jar: CookieJar) -> u64
```

Returns the number of cookies currently stored in `jar` (including not-yet-pruned expired ones).

<div class="ref-item" id="http-CookieJar-limits"><a class="ref-name" href="#http-CookieJar-limits">http.CookieJar.limits</a></div>

```blood sig
pub fn CookieJar.limits(jar: CookieJar) -> CookieJarLimits
```

Returns the capacity limits configured on `jar`.

<div class="ref-item" id="http-CookieJar-matching_cookies"><a class="ref-name" href="#http-CookieJar-matching_cookies">http.CookieJar.matching_cookies</a></div>

```blood sig
pub fn CookieJar.matching_cookies(jar: CookieJar, host: str, path: str, is_https: bool, now_secs: i64) -> Vec<StoredCookie>
```

Returns cloned snapshots of all non-expired cookies matching `(host, path, is_https)` at
`now_secs`, ordered per RFC 6265 §5.4 (longer path first, then earlier creation).

<div class="ref-item" id="http-CookieJar-new"><a class="ref-name" href="#http-CookieJar-new">http.CookieJar.new</a></div>

```blood sig
pub fn CookieJar.new(limits: CookieJarLimits = CookieJarLimits {}) -> CookieJar needs { std.sys.Random } fails { std.sys.IoError }
```

Creates an empty cookie jar enforcing `limits` (defaulting to `CookieJarLimits.default`),
drawing a single 128-bit `std.crypto.SipKey` from [`std.sys.Random`](std-rand.html#std-sys-Random) to seed its internal
`std.SecureMap` indexes. For deterministic tests or callers without [`std.sys.Random`](std-rand.html#std-sys-Random), use
`CookieJar.with_key`.

<div class="ref-item" id="http-CookieJar-prune_expired"><a class="ref-name" href="#http-CookieJar-prune_expired">http.CookieJar.prune_expired</a></div>

```blood sig
pub fn CookieJar.prune_expired(mut jar: CookieJar, now_secs: i64)
```

Removes all persistent cookies whose `expires_at <= now_secs`. Session cookies are kept.

<div class="ref-item" id="http-CookieJar-store_set_cookie"><a class="ref-name" href="#http-CookieJar-store_set_cookie">http.CookieJar.store_set_cookie</a></div>

```blood sig
pub fn CookieJar.store_set_cookie(mut jar: CookieJar, host: str, path: str, is_https: bool, header: str, now_secs: i64) -> bool
```

Parses a single `Set-Cookie` header value (without the `Set-Cookie:` prefix) for a response
from `(host, path, is_https)` at Unix epoch second `now_secs`, updating `jar`.

`host` must not include a port (bracketed IPv6 like `[::1]` and bare IPv6 like `::1` are both
accepted). `path` may include `?query` or `#fragment`, which are stripped for default-path
computation. Attributes whose trimmed value exceeds 1024 bytes are ignored. `Max-Age`
overrides `Expires`; `Max-Age <= 0` or an `Expires` at or before `now_secs` removes any
matching `(name, domain, path)` cookie without storing a new one.

Returns `true` when the header is valid and applied (stored, replaced, or immediately expired),
and `false` when rejected (malformed syntax, control bytes, non-token name, disallowed or
invalid host/domain, `Secure` shadowing/violation, `SameSite=None` without `Secure`,
`__Secure-`/`__Host-` violation, oversize, or insufficient capacity without evicting a
`Secure` cookie from a non-HTTPS write).

<div class="ref-item" id="http-CookieJar-with_key"><a class="ref-name" href="#http-CookieJar-with_key">http.CookieJar.with_key</a></div>

```blood sig
pub fn CookieJar.with_key(key: std.crypto.SipKey, limits: CookieJarLimits = CookieJarLimits {}) -> CookieJar
```

Creates an empty cookie jar enforcing `limits` (defaulting to `CookieJarLimits.default`)
and seeding its internal `std.SecureMap` indexes with the explicit `key` (pure and
infallible; for deterministic tests or caller-managed keys).

<div class="ref-item" id="http-CookieJarLimits-default"><a class="ref-name" href="#http-CookieJarLimits-default">http.CookieJarLimits.default</a></div>

```blood sig
pub fn CookieJarLimits.default() -> CookieJarLimits
```

Returns RFC 6265 §6.1 default limits (4096 bytes per cookie, 50 per domain, 3000 total).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_CookieJar">std.Eq for http.CookieJar</code> <code id="http-Eq_for_CookieJarLimits">Eq for http.CookieJarLimits</code> <code id="http-Eq_for_DomainBucket">Eq for http.DomainBucket</code> <code id="http-Eq_for_StoredCookie">Eq for http.StoredCookie</code> <code id="http-Show_for_CookieJarLimits">Show for http.CookieJarLimits</code> <code id="http-Show_for_StoredCookie">Show for http.StoredCookie</code></p>


## pkg/http/client/decompress.blood

<p class="ref-kind">Layers</p>

<div class="ref-item" id="http-Client-Decompress"><a class="ref-name" href="#http-Client-Decompress">http.Client.Decompress</a></div>

```blood sig
pub layer http.Client.Decompress(max_bytes: u64): Client needs { Client }
```

Automatic `Accept-Encoding` negotiation and bounded response decompression using
`max_bytes` as the per-response decoded ceiling and default `DecompressConfig` values
(all supported codings enabled, 8 MiB zstd window cap).

`max_bytes` is a hard bound, never a sentinel: `0` admits only an empty decoded body.

<div class="ref-item" id="http-Client-DecompressWith"><a class="ref-name" href="#http-Client-DecompressWith">http.Client.DecompressWith</a></div>

```blood sig
pub layer http.Client.DecompressWith(config: DecompressConfig): Client needs { Client }
```

Automatic `Accept-Encoding` negotiation and bounded response decompression configured by
`config`.

Active streams are stored behind an internal mutex and checked out without holding the
mutex across upstream `Client.read_body` or `Client.close_body` calls. Pass-through
responses retain their original `BodyHandle` untouched. Any active handles still tracked
when the `provide` scope exits are closed quietly via `defer`.

For activated `gzip`, `zstd`, and `deflate` streams, compressed wire bytes are bounded by
`config.max_wire_bytes`, or by default `config.max_bytes` plus framing overhead
(`stored_block_count(n) * 5` plus 6 bytes for RFC 1950/1951 `deflate` framing; or plus an
18-byte gzip header/trailer and 64 KiB framing slack for `gzip` and `zstd`), clamped to
`req.max_response_bytes` when smaller. Both streaming reads and `execute_all` enforce the
same wire cap before decoding or inflating.
In `execute_all`, the wrapped `Client.execute_all` buffers compressed wire bytes up to
`req.max_response_bytes` and `CLIENT_DEFAULT_BATCH_MAX_TOTAL_BYTES` before headers are
inspected; activated entries still enforce the wire cap before decoding.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-ContentEncodings"><a class="ref-name" href="#http-ContentEncodings">http.ContentEncodings</a></div>

```blood sig
pub struct ContentEncodings { gzip: bool, zstd: bool, deflate: bool }
```

Which content codings `Client.DecompressWith` advertises and automatically decodes.

- `gzip: bool`: Advertise and decode `gzip` (RFC 1952, streaming).
- `zstd: bool`: Advertise and decode `zstd` (RFC 8878, streaming with strict window check).
- `deflate: bool`: Advertise and decode `deflate` (RFC 1950 zlib, per RFC 9110 §8.4.2).

<div class="ref-item" id="http-DecompressConfig"><a class="ref-name" href="#http-DecompressConfig">http.DecompressConfig</a></div>

```blood sig
pub struct DecompressConfig { max_bytes: u64, max_zstd_window: u64, encodings: ContentEncodings, max_wire_bytes: std.Option<u64> }
```

Configuration for `Client.DecompressWith`.

`max_bytes` is a hard bound on decoded response bytes, never a sentinel: `0` admits only
an empty decoded body and fails with `ResponseError.BodyTooLarge` on the first decoded
byte. To disable auto-decompression entirely, set all flags in `encodings` to `false`.

- `max_bytes: u64`: Maximum decoded bytes allowed per response (defaults to `CLIENT_DEFAULT_MAX_RESPONSE_BYTES`). Because `Client.Live` (`Client.Reactor`) leaves `max_stream_body_bytes` as `None` by default and does not enforce `ClientRequest.max_response_bytes` during streaming `open`, compressed wire bytes for activated `gzip`, `zstd`, and `deflate` streams are enforced directly by `max_wire_bytes` (clamped to `ClientRequest.max_response_bytes`).
- `max_zstd_window: u64`: Maximum declared zstd frame window size in bytes (defaults to 8 MiB). Frames declaring a larger window fail with `ResponseError.Decode`.
- `encodings: ContentEncodings`: Enabled content codings (defaults to `ContentEncodings.all`).
- `max_wire_bytes: std.Option<u64>`: Optional hard limit on compressed wire bytes accepted per decoded response (`0` admits only an empty wire body). When `None`, defaults to `max_bytes` plus framing overhead (RFC 1950/1951 stored-block overhead for `deflate`; stored-block + 18-byte header/trailer + 64 KiB framing slack for `gzip` and `zstd`). Always clamped to `ClientRequest.max_response_bytes` when smaller.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-ContentEncodings-all"><a class="ref-name" href="#http-ContentEncodings-all">http.ContentEncodings.all</a></div>

```blood sig
pub fn ContentEncodings.all() -> ContentEncodings
```

Enables all supported content codings (`gzip`, `zstd`, and `deflate`).

<div class="ref-item" id="http-ContentEncodings-gzip_only"><a class="ref-name" href="#http-ContentEncodings-gzip_only">http.ContentEncodings.gzip_only</a></div>

```blood sig
pub fn ContentEncodings.gzip_only() -> ContentEncodings
```

Enables only `gzip`.

<div class="ref-item" id="http-decode_content"><a class="ref-name" href="#http-decode_content">http.decode_content</a></div>

```blood sig
pub fn decode_content(encoding: str, data: [u8], max_bytes: u64, max_zstd_window: u64 = DECOMPRESS_DEFAULT_MAX_ZSTD_WINDOW) -> Vec<u8> fails { ResponseError }
```

Decodes a complete HTTP payload encoded with `encoding` (`gzip`, `zstd`, `deflate`, or
`identity` / empty) into a new `Vec<u8>`, bounded strictly by `max_bytes` (`0` admits
only an empty decoded payload) and `max_zstd_window` (for `zstd`).

An empty `data` slice for a valid encoding returns an empty `Vec<u8>` without error.
Fails with `ResponseError.BodyTooLarge` if decoded output exceeds `max_bytes`, or
`ResponseError.Decode` on unsupported, stacked, malformed, truncated, or oversized-window
input.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_ContentCoding">std.Eq for http.ContentCoding</code> <code id="http-Eq_for_ContentEncodings">std.Eq for http.ContentEncodings</code> <code id="http-Eq_for_DecompressConfig">std.Eq for http.DecompressConfig</code> <code id="http-Eq_for_ParsedCoding">std.Eq for http.ParsedCoding</code> <code id="http-Show_for_ContentEncodings">std.Show for http.ContentEncodings</code> <code id="http-Show_for_DecompressConfig">std.Show for http.DecompressConfig</code></p>


## pkg/http/client/error.blood

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-ClientError"><a class="ref-name" href="#http-ClientError">http.ClientError</a></div>

```blood sig
pub enum ClientError { Request { method: Method, url: str, kind: RequestError }, Response { method: Method, url: str, status: u16, headers: ClientHeaders, body: std.Vec<u8>, kind: ResponseError } }
```

Split HTTP client failure carrying the request `method` and `url`.

<div class="ref-item" id="http-RequestError"><a class="ref-name" href="#http-RequestError">http.RequestError</a></div>

```blood sig
pub enum RequestError { InvalidUrl { detail: str }, InvalidHeader { err: InvalidHeader }, Insecure, Downgrade { target: str }, BadRedirect { detail: str }, TooManyRedirects { max: u8 }, Connect { detail: str }, Dns { host: str, detail: str }, Tls { kind: TlsErrorKind, detail: str }, Timeout { phase: TimeoutPhase }, Cancelled, Transport { detail: str }, BodyRead { detail: str } }
```

Request-side and transport-side client failures.

<div class="ref-item" id="http-ResponseError"><a class="ref-name" href="#http-ResponseError">http.ResponseError</a></div>

```blood sig
pub enum ResponseError { Status, BodyTooLarge { seen: u64, max: u64 }, Decode { detail: str }, Malformed { detail: str } }
```

Response-side client failures after a response status and head were received.

<div class="ref-item" id="http-TimeoutPhase"><a class="ref-name" href="#http-TimeoutPhase">http.TimeoutPhase</a></div>

```blood sig
pub enum TimeoutPhase { Connect, Header, Idle, Total }
```

Which phase of a request expired when a timeout fired.

<div class="ref-item" id="http-TlsErrorKind"><a class="ref-name" href="#http-TlsErrorKind">http.TlsErrorKind</a></div>

```blood sig
pub enum TlsErrorKind { Disabled, Handshake, BadCert, UnknownCa, HostnameMismatch, Expired, Protocol, Closed }
```

Transport-independent TLS failure category (keeps `ClientError` decoupled from `pkg/tls`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-ClientError-describe"><a class="ref-name" href="#http-ClientError-describe">http.ClientError.describe</a></div>

```blood sig
pub fn ClientError.describe(err: ClientError) -> str
```

One-line human-readable description of `err`. Omits response headers and body bytes so
credentials and large payloads are never printed implicitly.

<div class="ref-item" id="http-ClientError-is_retryable"><a class="ref-name" href="#http-ClientError-is_retryable">http.ClientError.is_retryable</a></div>

```blood sig
pub fn ClientError.is_retryable(err: ClientError) -> bool
```

Whether `err` is safe to retry for its recorded `method` (canonical classifier;
`is_retryable_error` delegates directly here).

- Pre-wire failures (`Connect`, `Dns`, and `Timeout` in `TimeoutPhase.Connect`) are
  retryable for every method because no request bytes were sent.
- In-flight failures (`Transport`, `BodyRead`, and `Header`/`Idle`/`Total` timeouts) are
  retryable only when `method.is_idempotent()` holds (`GET`, `HEAD`, `PUT`, `DELETE`,
  `OPTIONS`, `TRACE`).
- `ResponseError.Status` delegates directly to `is_retryable_status(status)` (`408`,
  `425`, `429`, `500`, `502`, `503`, `504`) without filtering by `method`; callers
  sending non-idempotent requests without idempotency keys should gate retries on
  `method.is_idempotent()` (as `execute_with_retry` does by default).
- All other `RequestError` and `ResponseError` variants are never retryable.

<div class="ref-item" id="http-ClientError-status"><a class="ref-name" href="#http-ClientError-status">http.ClientError.status</a></div>

```blood sig
pub fn ClientError.status(err: ClientError) -> Option<u16>
```

The HTTP status code for a `Response` error, or `None` for a `Request` error.

<div class="ref-item" id="http-Method-is_idempotent"><a class="ref-name" href="#http-Method-is_idempotent">http.Method.is_idempotent</a></div>

```blood sig
pub fn Method.is_idempotent(m: Method) -> bool
```

Whether repeating a request with `m` has the same intended effect as sending it once
(RFC 9110 §9.2.2; `QUERY` per draft-ietf-httpbis-safe-method-w-body). `POST`, `PATCH`, and
`CONNECT` are not idempotent.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_ClientError">std.Eq for http.ClientError</code> <code id="http-Eq_for_RequestError">std.Eq for http.RequestError</code> <code id="http-Eq_for_ResponseError">std.Eq for http.ResponseError</code> <code id="http-Eq_for_TimeoutPhase">std.Eq for http.TimeoutPhase</code> <code id="http-Eq_for_TlsErrorKind">std.Eq for http.TlsErrorKind</code> <code id="http-Show_for_ClientError">std.Show for http.ClientError</code> <code id="http-Show_for_RequestError">std.Show for http.RequestError</code> <code id="http-Show_for_ResponseError">std.Show for http.ResponseError</code> <code id="http-Show_for_TimeoutPhase">std.Show for http.TimeoutPhase</code> <code id="http-Show_for_TlsErrorKind">std.Show for http.TlsErrorKind</code></p>


## pkg/http/client/headers.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-ClientHeader"><a class="ref-name" href="#http-ClientHeader">http.ClientHeader</a></div>

```blood sig
pub struct ClientHeader { name: str, value: std.Vec<u8> }
```

One validated HTTP header entry. Names preserve the caller's ASCII casing; values hold
raw RFC 9110 field octets with no CR, LF, NUL, DEL, or other control bytes except `HTAB`.

<div class="ref-item" id="http-ClientHeaders"><a class="ref-name" href="#http-ClientHeaders">http.ClientHeaders</a></div>

```blood sig
pub struct ClientHeaders
```

Ordered, multi-value, ASCII case-insensitive HTTP header collection.
`entries` is private so every stored header passes `validate_header_name` and
`validate_header_value`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-InvalidHeader"><a class="ref-name" href="#http-InvalidHeader">http.InvalidHeader</a></div>

```blood sig
pub enum InvalidHeader { EmptyName, BadNameByte { name: str, at: u64, byte: u8 }, BadValueByte { name: str, at: u64, byte: u8 }, EmptyBearerToken }
```

Why a header name, value, or bearer token was rejected before entering `ClientHeaders`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-ClientHeaders-append"><a class="ref-name" href="#http-ClientHeaders-append">http.ClientHeaders.append</a></div>

```blood sig
pub fn ClientHeaders.append(mut h: ClientHeaders, name: str, value: str) fails { InvalidHeader }
```

Appends one validated `(name, value)` entry without replacing earlier matches.
Leaves `h` unchanged on failure.

<div class="ref-item" id="http-ClientHeaders-append_bytes"><a class="ref-name" href="#http-ClientHeaders-append_bytes">http.ClientHeaders.append_bytes</a></div>

```blood sig
pub fn ClientHeaders.append_bytes(mut h: ClientHeaders, name: str, value: [u8]) fails { InvalidHeader }
```

Appends one validated `(name, value)` entry as raw octets without replacing earlier matches.
Leaves `h` unchanged on failure.

<div class="ref-item" id="http-ClientHeaders-contains"><a class="ref-name" href="#http-ClientHeaders-contains">http.ClientHeaders.contains</a></div>

```blood sig
pub fn ClientHeaders.contains(h: ClientHeaders, name: str) -> bool
```

Whether `h` contains at least one entry matching `name` ASCII case-insensitively.

<div class="ref-item" id="http-ClientHeaders-entries"><a class="ref-name" href="#http-ClientHeaders-entries">http.ClientHeaders.entries</a></div>

```blood sig
pub fn ClientHeaders.entries(h: ClientHeaders) -> [ClientHeader]
```

Read-only slice of all validated header entries in insertion order.

<div class="ref-item" id="http-ClientHeaders-get"><a class="ref-name" href="#http-ClientHeaders-get">http.ClientHeaders.get</a></div>

```blood sig
pub fn ClientHeaders.get(h: ClientHeaders, name: str) -> Option<str>
```

The first entry matching `name` (ASCII case-insensitive) decoded as UTF-8, or `None` when
absent or when that entry contains non-UTF-8 `obs-text` (use `get_bytes` for raw octets).

<div class="ref-item" id="http-ClientHeaders-get_all"><a class="ref-name" href="#http-ClientHeaders-get_all">http.ClientHeaders.get_all</a></div>

```blood sig
pub fn ClientHeaders.get_all(h: ClientHeaders, name: str) -> Vec<str>
```

All UTF-8 entries matching `name` (ASCII case-insensitive), in insertion order.

<div class="ref-item" id="http-ClientHeaders-get_bytes"><a class="ref-name" href="#http-ClientHeaders-get_bytes">http.ClientHeaders.get_bytes</a></div>

```blood sig
pub fn ClientHeaders.get_bytes(h: ClientHeaders, name: str) -> Option<[u8]> from { h }
```

Raw octets of the first entry matching `name` (ASCII case-insensitive), borrowing `h` without
allocating, or `None` when absent.

<div class="ref-item" id="http-ClientHeaders-is_empty"><a class="ref-name" href="#http-ClientHeaders-is_empty">http.ClientHeaders.is_empty</a></div>

```blood sig
pub fn ClientHeaders.is_empty(h: ClientHeaders) -> bool
```

Whether `h` contains zero entries.

<div class="ref-item" id="http-ClientHeaders-len"><a class="ref-name" href="#http-ClientHeaders-len">http.ClientHeaders.len</a></div>

```blood sig
pub fn ClientHeaders.len(h: ClientHeaders) -> u64
```

Number of header entries (counting duplicate names separately, e.g. multiple `Set-Cookie`).

<div class="ref-item" id="http-ClientHeaders-new"><a class="ref-name" href="#http-ClientHeaders-new">http.ClientHeaders.new</a></div>

```blood sig
pub fn ClientHeaders.new() -> ClientHeaders
```

An empty header collection.

<div class="ref-item" id="http-ClientHeaders-remove"><a class="ref-name" href="#http-ClientHeaders-remove">http.ClientHeaders.remove</a></div>

```blood sig
pub fn ClientHeaders.remove(mut h: ClientHeaders, name: str)
```

Removes every entry matching `name` (ASCII case-insensitive), preserving the order of all
remaining entries.

<div class="ref-item" id="http-ClientHeaders-set"><a class="ref-name" href="#http-ClientHeaders-set">http.ClientHeaders.set</a></div>

```blood sig
pub fn ClientHeaders.set(mut h: ClientHeaders, name: str, value: str) fails { InvalidHeader }
```

Replaces every existing entry matching `name` (ASCII case-insensitive) with one validated
`(name, value)` entry. Leaves `h` unchanged on failure.

<div class="ref-item" id="http-ClientHeaders-set_bytes"><a class="ref-name" href="#http-ClientHeaders-set_bytes">http.ClientHeaders.set_bytes</a></div>

```blood sig
pub fn ClientHeaders.set_bytes(mut h: ClientHeaders, name: str, value: [u8]) fails { InvalidHeader }
```

Replaces every existing entry matching `name` (ASCII case-insensitive) with one validated
`(name, value)` entry as raw octets. Updates the first match in place (adopting `name`'s
casing) and drops later duplicates, or appends when absent. Leaves `h` unchanged on failure.

<div class="ref-item" id="http-is_valid_header"><a class="ref-name" href="#http-is_valid_header">http.is_valid_header</a></div>

```blood sig
pub fn is_valid_header(name: str, value: str) -> bool
```

Whether `(name, value)` is safe against header/CRLF injection.

<div class="ref-item" id="http-is_valid_header_bytes"><a class="ref-name" href="#http-is_valid_header_bytes">http.is_valid_header_bytes</a></div>

```blood sig
pub fn is_valid_header_bytes(name: str, value: [u8]) -> bool
```

Whether `(name, value)` is safe against header/CRLF injection as raw field octets.

<div class="ref-item" id="http-validate_header_name"><a class="ref-name" href="#http-validate_header_name">http.validate_header_name</a></div>

```blood sig
pub fn validate_header_name(name: str) fails { InvalidHeader }
```

<div class="ref-item" id="http-validate_header_value"><a class="ref-name" href="#http-validate_header_value">http.validate_header_value</a></div>

```blood sig
pub fn validate_header_value(name: str, value: [u8]) fails { InvalidHeader }
```

Rejects CR, LF, NUL, DEL, and other control bytes outside RFC 9110 field-value octets
(reusing `http.field_value_end`; `HTAB` and `obs-text` are allowed).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_ClientHeader">std.Eq for http.ClientHeader</code> <code id="http-Eq_for_ClientHeaders">std.Eq for http.ClientHeaders</code> <code id="http-Eq_for_InvalidHeader">std.Eq for http.InvalidHeader</code> <code id="http-Show_for_InvalidHeader">std.Show for http.InvalidHeader</code> <code id="http-Status_for_InvalidHeader">Status for http.InvalidHeader</code></p>


## pkg/http/client/layers.blood

<p class="ref-kind">Layers</p>

<div class="ref-item" id="http-Client-BaseUrl"><a class="ref-name" href="#http-Client-BaseUrl">http.Client.BaseUrl</a></div>

```blood sig
pub layer http.Client.BaseUrl(move base: str): Client needs { Client }
```

Prepends `base` to origin-form request URLs starting with a single `'/'` (leaving absolute
URLs and protocol-relative `"//..."` URLs unchanged). Trims one trailing `'/'` from `base`.
Provide to the right of (closer to the caller than) `Client.Cookies` and `Client.Redirects`
so those layers receive absolute URLs.

<div class="ref-item" id="http-Client-Bearer"><a class="ref-name" href="#http-Client-Bearer">http.Client.Bearer</a></div>

```blood sig
pub layer http.Client.Bearer(move token: str): Client needs { Client }
```

Sets `Authorization: Bearer <token>` on every outgoing request that omits `Authorization`.
Fails with `RequestError.InvalidHeader` if `token` is not a valid bearer token. Zeroizes the
owned `token` string when the `provide` scope exits.

Provide to the right of (closer to the caller than) `Client.Redirects` and `Client.Retry`.
Providing it to the left of (closer to the transport than) `Client.Redirects` re-attaches
`Authorization` after cross-origin stripping and leaks `token` to third-party redirect targets.

<div class="ref-item" id="http-Client-Cookies"><a class="ref-name" href="#http-Client-Cookies">http.Client.Cookies</a></div>

```blood sig
pub layer http.Client.Cookies(jar: std.sync.Shared<std.sync.Mutex<CookieJar>>): Client needs { Client, std.sys.Clock }
```

Attaches matching `Cookie` headers from `jar` (when `req` does not already set `Cookie`) and
stores every valid `Set-Cookie` response header into `jar` using `std.sys.Clock.wall`.

Provide to the left of (closer to the transport than) `Client.Redirects` so
each redirect hop's `Set-Cookie` is stored under that hop's own origin and re-matched on the
next hop. Providing `Client.Cookies` to the right of `Client.Redirects` would attribute a
cross-origin redirect target's `Set-Cookie` to the original request host and skip intermediate
hops. Provide to the left of `Client.BaseUrl` so relative URLs are resolved first.

<div class="ref-item" id="http-Client-DefaultHeader"><a class="ref-name" href="#http-Client-DefaultHeader">http.Client.DefaultHeader</a></div>

```blood sig
pub layer http.Client.DefaultHeader(move name: str, move value: str): Client needs { Client }
```

Sets `name: value` on every outgoing request that does not already carry `name` (ASCII
case-insensitive). Fails with `RequestError.InvalidHeader` if `name` or `value` is invalid.
Zeroizes the owned `value` string when the `provide` scope exits. When carrying
`Authorization`, `Proxy-Authorization`, or `Cookie`, provide to the right of (closer to the
caller than) `Client.Redirects` (so cross-origin stripping removes it and does not re-attach
it) and `Client.Retry` (so `TRACE` safety checks see it). Custom credential headers such as
`X-Api-Key` are **not** stripped across origins by `Client.Redirects` in either order; disable
redirects or avoid attaching them here when following untrusted redirects.

<div class="ref-item" id="http-Client-Redirects"><a class="ref-name" href="#http-Client-Redirects">http.Client.Redirects</a></div>

```blood sig
pub layer http.Client.Redirects(config: RedirectConfig): Client needs { Client }
```

Streaming-preserving redirect-following layer parameterized by `RedirectConfig`.

Shares redirect planning, downgrade refusal, cross-origin sensitive-header stripping, and
method/body rewriting with `execute_with_redirects`, while closing intermediate redirect
bodies quietly and returning the final `OpenedResponse` without buffering. Failures
escaping after at least one redirect preserve the original request method and demote pre-wire
`Connect`, `Dns`, and `Timeout { phase: TimeoutPhase.Connect }` to `Transport` /
`Timeout { phase: TimeoutPhase.Total }`.

Handles returned after at least one redirect are tracked by `(issuer, slot, gen)` (without
buffering or re-minting handles) until `close_body` consumes them, so mid-body `read_body`
and `close_body` failures normalize with the original request method and the same pre-wire
demotion. Because `BodyHandle`s are passed through without re-minting, handles opened through
one `Client.Redirects` layer instance must be read and closed through that same instance;
reading a handle outside that layer bypasses redirect-error normalization (without
preventing a later same-layer close from evicting it); closing it directly on an enclosing or
underlying `Client` while the `Client.Redirects` scope remains active also retains its
tracking entry until that scope exits (keeping the atomic empty fast path inactive and risking
mis-normalization if a provider reuses `(issuer, slot, gen)` within that scope). `ResponseError.Status`
errors still follow `ClientError.is_retryable`'s existing status-only contract, and `TRACE`
requests carrying a body or credentials should still be gated on `ClientRequest`.

<div class="ref-item" id="http-Client-Retry"><a class="ref-name" href="#http-Client-Retry">http.Client.Retry</a></div>

```blood sig
pub layer http.Client.Retry(move config: RetryConfig): Client needs { Client, std.sys.Clock }
```

Streaming-preserving retry layer parameterized by `RetryConfig`.

Retries eligible retryable response statuses and transient `Client.open` errors using the
same schedule, `Retry-After`, idempotency, `TRACE`, and deadline-budget rules as
`execute_with_retry` (anchoring each `open` call at `Clock.now()` and seeding jitter with
`config.seed`), closing discarded attempt bodies quietly before sleeping and re-checking
`config.deadline_ns` after close so a slow close cannot sleep past the deadline (if the deadline
expires during close after the retryable response has been discarded, fails with
`RequestError.Timeout { phase: TimeoutPhase.Total }`). Returns the winning `OpenedResponse`
without buffering; mid-body `read_body` errors are not retried. Each `open` call receives its
own deadline budget (when provided to the left of `Client.Redirects`, as shown in the
module example, each redirect hop gets a fresh budget).

`execute_all` gives the whole batch one budget: it sends every request once, then resends the
ones that failed in groups as their own backoff comes due. A retry that could not start before the
deadline is not made, so its request keeps its last response or error. A request already waiting to
be resent fails with `Timeout { phase: TimeoutPhase.Total }` once the deadline passes. Once the
scope is cancelled, results already in are kept, and requests not yet sent or waiting to be resent
fail with `Cancelled`.

`RequestError.BodyRead` and `TimeoutPhase.Idle` are final. `RequestError.Transport` and
`TimeoutPhase.Total` can come from before or after the response headers in a buffered call, so they
follow the same rule as `execute_with_retry`: resent only for idempotent methods, unless
`retry_non_idempotent` is set. Use `Client.open` when a failure after the response headers must
never cause a resend.

The bodies returned across all rounds, `ClientError.Response` bodies included, stay within
`CLIENT_DEFAULT_BATCH_MAX_TOTAL_BYTES`. Each follow-up call may buffer up to its own 256 MiB
beside them before the excess is discarded.

Attempt timeouts are capped to what is left when a group is sent and count from the start of
that group's `Client.execute_all` call: `Client.Reactor` and `Client.Live` apply them across
the whole call, time queued behind `max_in_flight` included. With a deadline and
`max_in_flight == 1`, requests go out one by one with the budget left at that moment, so no
wrapped client can start one after the deadline. With any other `max_in_flight`, a sequential
provider such as `ClientFetch` applies each request's relative timeout when that request begins.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_RedirectBodyKey">std.Eq for http.RedirectBodyKey</code> <code id="http-Hash_for_RedirectBodyKey">std.Hash for http.RedirectBodyKey</code></p>


## pkg/http/client/live.blood

<p class="ref-kind">Service bundles</p>

<div class="ref-item" id="http-Client-Host"><a class="ref-name" href="#http-Client-Host">http.Client.Host</a></div>

```blood sig
pub bundle http.Client.Host
```

Standalone program-root bundle supplying [`http.Client.Live`](pkg-http.html#http-Client-Live) together with `std.sys.Host`,
`std.tasks.PoolTasks`, and [`http.DnsLookup`](pkg-http.html#http-DnsLookup) (fail-closed defaults).

Because this bundle includes `std.sys.Host`, it may only be provided at a program root
(`main`) or a `test`. Helpers should declare `needs { http.Client }`, and callers that
already provide host/task/DNS layers (or mock them with `SimNet`) should use
[`http.Client.Live`](pkg-http.html#http-Client-Live) directly.

<p class="ref-kind">Services</p>

<div class="ref-item" id="http-ClientFetchCtrl"><a class="ref-name" href="#http-ClientFetchCtrl">http.ClientFetchCtrl</a></div>

```blood sig
pub service ClientFetchCtrl
```

Inspection service paired with `ClientFetch` inside `provide { ClientFetch(config) }`.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="http-Client-Live"><a class="ref-name" href="#http-Client-Live">http.Client.Live</a></div>

```blood sig
pub layer http.Client.Live: Client needs { std.sys.Net, std.sys.Clock, std.sys.Poll, std.sys.Random, std.sys.TlsRoots, http.HostLookup, std.tasks.Tasks }
```

Zero-argument live `http.Client` layer backed by `Client.Reactor` (leader-follower polling,
streaming response bodies, keep-alive pooling, and per-phase timeouts) using fail-closed
`ClientReactorConfig.default` (`allow_http: false`, `allow_private_ips: false`).
Use `Client.Reactor` directly when customizing transport policy or inspecting
`ClientReactorCtrl`, or `ClientFetch` for a single-hop buffered request without `Tasks`.

<div class="ref-item" id="http-ClientFetch"><a class="ref-name" href="#http-ClientFetch">http.ClientFetch</a></div>

```blood sig
pub layer ClientFetch(config: ClientFetchConfig): Client, ClientFetchCtrl needs { std.sys.Net, std.sys.Clock, std.sys.Poll, std.sys.Random, std.sys.TlsRoots, http.HostLookup }
```

Live `http.Client` and `ClientFetchCtrl` adapter over a single-hop HTTP/1.1 exchange.

Each `provide { ClientFetch(config) }` creates isolated state with a unique non-zero issuer ID
and the fixed transport policy from `config` (use `ClientFetchConfig.default()` for fail-closed
`allow_http: false`, `allow_private_ips: false`), released when the `provide` scope exits.
Automatic redirects are disabled (`max_redirects: 0`). `ClientTimeout` is enforced per phase:
`connect_ms` covers DNS, dial, and TLS handshake; `headers_ms` covers request send and the
response head; `idle_ms` covers each body read; each is capped by `total_ms`. When both the
active phase and `total_ms` are `0`, `CLIENT_FETCH_NO_TIMEOUT_MS` applies. Timeouts report the
expiring `TimeoutPhase`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-ClientFetchConfig"><a class="ref-name" href="#http-ClientFetchConfig">http.ClientFetchConfig</a></div>

```blood sig
pub struct ClientFetchConfig { allow_http: bool, allow_private_ips: bool }
```

Transport policy bundle for `ClientFetch` with fail-closed defaults.

- `allow_http: bool`: Permits cleartext `http://` requests when `true` (`false` fails with `RequestError.Insecure`).
- `allow_private_ips: bool`: Permits dialing non-global RFC 6890 addresses when `true` (`false` refuses private IPs).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-CLIENT_FETCH_NO_TIMEOUT_MS"><a class="ref-name" href="#http-CLIENT_FETCH_NO_TIMEOUT_MS">http.CLIENT_FETCH_NO_TIMEOUT_MS</a></div>

```blood sig
pub const CLIENT_FETCH_NO_TIMEOUT_MS: u64
```

Fallback deadline in milliseconds used when both the active phase and `total_ms` are `0`
(disabled). Matches `std.os.timeout_ms`'s 2,000,000-second clamp so `fetch_once_timed_with_client` does
not interpret `0` as an immediate timeout or pass an oversized `timespec` to OS pollers.

<p class="ref-kind">Service operations</p>

<div class="ref-item" id="http-ClientFetchCtrl-issuer_id"><a class="ref-name" href="#http-ClientFetchCtrl-issuer_id">http.ClientFetchCtrl.issuer_id</a></div>

```blood sig
fn http.ClientFetchCtrl.issuer_id() -> u64
```

The unique non-zero issuer ID minted for this adapter instance.

<div class="ref-item" id="http-ClientFetchCtrl-open_body_count"><a class="ref-name" href="#http-ClientFetchCtrl-open_body_count">http.ClientFetchCtrl.open_body_count</a></div>

```blood sig
fn http.ClientFetchCtrl.open_body_count() -> u64
```

Number of response body handles currently open under this adapter instance.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-ClientFetchConfig-default"><a class="ref-name" href="#http-ClientFetchConfig-default">http.ClientFetchConfig.default</a></div>

```blood sig
pub fn ClientFetchConfig.default() -> ClientFetchConfig
```

Fail-closed default configuration (`allow_http: false`, `allow_private_ips: false`).

<div class="ref-item" id="http-ClientFetchConfig-with_allow_http"><a class="ref-name" href="#http-ClientFetchConfig-with_allow_http">http.ClientFetchConfig.with_allow_http</a></div>

```blood sig
pub fn ClientFetchConfig.with_allow_http(config: ClientFetchConfig, allow_http: bool) -> ClientFetchConfig
```

Returns a copy of `config` with `allow_http` updated.

<div class="ref-item" id="http-from_fetch_headers"><a class="ref-name" href="#http-from_fetch_headers">http.from_fetch_headers</a></div>

```blood sig
pub fn from_fetch_headers(raw: str) -> ClientHeaders fails { ClientError }
```

Parses CRLF-terminated `Name: value\r\n` response header lines (as returned in
`http.Reply.headers`) into a validated `ClientHeaders`, preserving insertion order,
original ASCII casing, and duplicate header names while trimming optional surrounding HTTP
whitespace (`SP` / `HTAB`) from values.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_ClientFetchConfig">std.Eq for http.ClientFetchConfig</code> <code id="http-Show_for_ClientFetchConfig">std.Show for http.ClientFetchConfig</code></p>


## pkg/http/client/redirect.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-RedirectConfig"><a class="ref-name" href="#http-RedirectConfig">http.RedirectConfig</a></div>

```blood sig
pub struct RedirectConfig { max_redirects: u32, strip_sensitive_cross_origin: bool, allow_https_downgrade: bool }
```

Redirect-following policy for `execute_with_redirects` and `execute_with_retry_and_redirects`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-execute_with_redirects"><a class="ref-name" href="#http-execute_with_redirects">http.execute_with_redirects</a></div>

```blood sig
pub fn execute_with_redirects(req: ClientRequest, config: RedirectConfig) -> ClientResponse needs { http.Client } fails { ClientError }
```

Executes `req` via `http.Client`, following `301`, `302`, `303`, `307`, and `308` redirects
according to `config`.

- `303` rewrites any non-`GET`/`HEAD` method to `GET` and drops the body and representation
  headers; `301`/`302` rewrite `POST` to `GET` and drop the body and representation headers;
  `307`/`308` preserve method and body.
- Missing or empty `Location` returns the redirect response as-is.
- Rejects non-`http`/`https` schemes, malformed targets, userinfo, and control bytes with
  `RequestError.InvalidUrl`, strips `#...` fragments, and rejects `https` -> `http`
  downgrades with `RequestError.Downgrade` unless `config.allow_https_downgrade` is `true`.
- Strips `Authorization`, `Proxy-Authorization`, and `Cookie` (ASCII case-insensitive) on
  cross-origin hops when `config.strip_sensitive_cross_origin` is `true`.
- Fails with `RequestError.TooManyRedirects` once more than `config.max_redirects` redirects are
  encountered (reported `max` clamped to `255`).
- Failures on follow-up hops (`hops > 0`) report the original request method and demote
  pre-wire `Connect`, `Dns`, and `Timeout { phase: TimeoutPhase.Connect }` to `Transport` /
  `Timeout { phase: TimeoutPhase.Total }`.

On success `ClientResponse.method` and `ClientResponse.url` reflect the final hop (unlike
`Client.execute` under `Client.Redirects`, which preserves the original request's method and
URL), so callers gating `filter_status_ok()?` on `method.is_idempotent()` should inspect the
original `req.method`. `req.timeout` applies to each hop. For one deadline over all of them, use
`execute_with_retry_and_redirects` with `RetryConfig.deadline_ns`.

<div class="ref-item" id="http-execute_with_retry_and_redirects"><a class="ref-name" href="#http-execute_with_retry_and_redirects">http.execute_with_retry_and_redirects</a></div>

```blood sig
pub fn execute_with_retry_and_redirects(req: ClientRequest, move retry_config: RetryConfig, redirect_config: RedirectConfig) -> ClientResponse needs { http.Client, std.sys.Clock } fails { ClientError }
```

Executes `req` with per-hop retries (`retry_config`) and redirect following (`redirect_config`),
sharing one single monotonic deadline budget (`retry_config.deadline_ns`) across every redirect
hop and every retry sleep.

If a redirect is received after the shared deadline has already elapsed (`now >= deadline`),
fails with `RequestError.Timeout { phase: TimeoutPhase.Total }` instead of issuing another hop.
Per-hop retries still use the rewritten hop method, while any error escaping after a redirect
reports the original request method with pre-wire `Connect`, `Dns`, and
`Timeout { phase: TimeoutPhase.Connect }` demoted to `Transport` /
`Timeout { phase: TimeoutPhase.Total }`.

On success `ClientResponse.method` and `ClientResponse.url` reflect the final hop (unlike
`Client.execute` under `Client.Redirects`, which preserves the original request's method and
URL), so callers gating `filter_status_ok()?` on `method.is_idempotent()` should inspect the
original `req.method`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_RedirectConfig">std.Eq for http.RedirectConfig</code> <code id="http-Show_for_RedirectConfig">std.Show for http.RedirectConfig</code></p>


## pkg/http/client/request.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-ClientRequest"><a class="ref-name" href="#http-ClientRequest">http.ClientRequest</a></div>

```blood sig
pub struct ClientRequest { method: Method, url: str, headers: ClientHeaders, body: ClientBody, timeout: ClientTimeout, max_response_bytes: u64 }
```

Owned, affine HTTP client request built through `ClientRequest.{get,post,...}` and
consuming `with_*` methods.

<div class="ref-item" id="http-ClientResponse"><a class="ref-name" href="#http-ClientResponse">http.ClientResponse</a></div>

```blood sig
pub struct ClientResponse { status: u16, headers: ClientHeaders, body: std.Vec<u8>, method: Method, url: str }
```

Buffered HTTP client response. Plain affine value that owns its headers and body bytes.

<div class="ref-item" id="http-ClientTimeout"><a class="ref-name" href="#http-ClientTimeout">http.ClientTimeout</a></div>

```blood sig
pub struct ClientTimeout { connect_ms: u64, headers_ms: u64, total_ms: u64, idle_ms: u64 }
```

Per-phase request timeouts in milliseconds. Defaults are non-zero: 10 s connect,
30 s response headers, 60 s total, and 30 s idle gap between body reads. A `0` value
disables that phase's ceiling at the transport layer.

<div class="ref-item" id="http-RequestOptions"><a class="ref-name" href="#http-RequestOptions">http.RequestOptions</a></div>

```blood sig
pub struct RequestOptions { bearer: std.Option<str>, headers: std.Vec<(str, str)>, timeout: std.Option<ClientTimeout>, max_response_bytes: std.Option<u64> }
```

Optional per-request overrides applied by `ClientRequest.with_options` and the
`Client.{get,post,put,patch,delete,head}` convenience methods.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-ClientBody"><a class="ref-name" href="#http-ClientBody">http.ClientBody</a></div>

```blood sig
pub enum ClientBody { Empty, Bytes { data: std.Vec<u8> }, Text { data: str }, Json { data: str } }
```

Buffered HTTP client request body. `Json` holds pre-encoded JSON text and implies
`application/json` when the caller has not set an explicit `Content-Type` header.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-CLIENT_DEFAULT_MAX_RESPONSE_BYTES"><a class="ref-name" href="#http-CLIENT_DEFAULT_MAX_RESPONSE_BYTES">http.CLIENT_DEFAULT_MAX_RESPONSE_BYTES</a></div>

```blood sig
pub const CLIENT_DEFAULT_MAX_RESPONSE_BYTES: u64
```

Default response-body ceiling (8 MiB, matching `http.FETCH_MAX_BYTES`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-ClientBody-default_content_type"><a class="ref-name" href="#http-ClientBody-default_content_type">http.ClientBody.default_content_type</a></div>

```blood sig
pub fn ClientBody.default_content_type(b: ClientBody) -> Option<str>
```

Default `Content-Type` implied by `b` when the request sets none explicitly.

<div class="ref-item" id="http-ClientBody-is_empty"><a class="ref-name" href="#http-ClientBody-is_empty">http.ClientBody.is_empty</a></div>

```blood sig
pub fn ClientBody.is_empty(b: ClientBody) -> bool
```

Whether `b` carries zero payload bytes.

<div class="ref-item" id="http-ClientBody-len"><a class="ref-name" href="#http-ClientBody-len">http.ClientBody.len</a></div>

```blood sig
pub fn ClientBody.len(b: ClientBody) -> u64
```

Byte length of `b`'s serialized payload.

<div class="ref-item" id="http-ClientRequest-delete"><a class="ref-name" href="#http-ClientRequest-delete">http.ClientRequest.delete</a></div>

```blood sig
pub fn ClientRequest.delete(url: str) -> ClientRequest
```

Creates a `DELETE` request for `url`.

<div class="ref-item" id="http-ClientRequest-get"><a class="ref-name" href="#http-ClientRequest-get">http.ClientRequest.get</a></div>

```blood sig
pub fn ClientRequest.get(url: str) -> ClientRequest
```

Creates a `GET` request for `url`.

<div class="ref-item" id="http-ClientRequest-head"><a class="ref-name" href="#http-ClientRequest-head">http.ClientRequest.head</a></div>

```blood sig
pub fn ClientRequest.head(url: str) -> ClientRequest
```

Creates a `HEAD` request for `url`.

<div class="ref-item" id="http-ClientRequest-new"><a class="ref-name" href="#http-ClientRequest-new">http.ClientRequest.new</a></div>

```blood sig
pub fn ClientRequest.new(method: Method, url: str) -> ClientRequest
```

Creates a request with `method`, `url`, empty headers/body, and default limits.

<div class="ref-item" id="http-ClientRequest-patch"><a class="ref-name" href="#http-ClientRequest-patch">http.ClientRequest.patch</a></div>

```blood sig
pub fn ClientRequest.patch(url: str) -> ClientRequest
```

Creates a `PATCH` request for `url`.

<div class="ref-item" id="http-ClientRequest-post"><a class="ref-name" href="#http-ClientRequest-post">http.ClientRequest.post</a></div>

```blood sig
pub fn ClientRequest.post(url: str) -> ClientRequest
```

Creates a `POST` request for `url`.

<div class="ref-item" id="http-ClientRequest-put"><a class="ref-name" href="#http-ClientRequest-put">http.ClientRequest.put</a></div>

```blood sig
pub fn ClientRequest.put(url: str) -> ClientRequest
```

Creates a `PUT` request for `url`.

<div class="ref-item" id="http-ClientRequest-with_added_header"><a class="ref-name" href="#http-ClientRequest-with_added_header">http.ClientRequest.with_added_header</a></div>

```blood sig
pub fn ClientRequest.with_added_header(move r: ClientRequest, name: str, value: str) -> ClientRequest fails { InvalidHeader }
```

Appends header `(name, value)` without replacing earlier entries of the same name.

<div class="ref-item" id="http-ClientRequest-with_bearer"><a class="ref-name" href="#http-ClientRequest-with_bearer">http.ClientRequest.with_bearer</a></div>

```blood sig
pub fn ClientRequest.with_bearer(move r: ClientRequest, token: str) -> ClientRequest fails { InvalidHeader }
```

Sets `Authorization: Bearer <token>`, replacing any existing `Authorization` header.
Rejects empty tokens and any whitespace, control byte, or non-ASCII byte in `token`.

<div class="ref-item" id="http-ClientRequest-with_bytes_body"><a class="ref-name" href="#http-ClientRequest-with_bytes_body">http.ClientRequest.with_bytes_body</a></div>

```blood sig
pub fn ClientRequest.with_bytes_body(move r: ClientRequest, move data: Vec<u8>) -> ClientRequest
```

Replaces the request body with owned raw bytes.

<div class="ref-item" id="http-ClientRequest-with_header"><a class="ref-name" href="#http-ClientRequest-with_header">http.ClientRequest.with_header</a></div>

```blood sig
pub fn ClientRequest.with_header(move r: ClientRequest, name: str, value: str) -> ClientRequest fails { InvalidHeader }
```

Sets header `name` to `value`, replacing any prior entries matching `name` ASCII
case-insensitively (use `with_added_header` to keep multiple values).

<div class="ref-item" id="http-ClientRequest-with_json"><a class="ref-name" href="#http-ClientRequest-with_json">http.ClientRequest.with_json</a></div>

```blood sig
pub fn ClientRequest.with_json<T: std.Json>(move r: ClientRequest, value: T) -> ClientRequest
```

Encodes `value` as JSON and replaces the request body with it (implying `application/json`
when no explicit `Content-Type` header is set), delegating to `ClientRequest.with_json_body`.

<div class="ref-item" id="http-ClientRequest-with_json_body"><a class="ref-name" href="#http-ClientRequest-with_json_body">http.ClientRequest.with_json_body</a></div>

```blood sig
pub fn ClientRequest.with_json_body(move r: ClientRequest, data: str) -> ClientRequest
```

Replaces the request body with pre-encoded JSON text.

<div class="ref-item" id="http-ClientRequest-with_max_response_bytes"><a class="ref-name" href="#http-ClientRequest-with_max_response_bytes">http.ClientRequest.with_max_response_bytes</a></div>

```blood sig
pub fn ClientRequest.with_max_response_bytes(move r: ClientRequest, max_response_bytes: u64) -> ClientRequest
```

Replaces the maximum buffered response body size in bytes on `r`.

<div class="ref-item" id="http-ClientRequest-with_options"><a class="ref-name" href="#http-ClientRequest-with_options">http.ClientRequest.with_options</a></div>

```blood sig
pub fn ClientRequest.with_options(move r: ClientRequest, options: RequestOptions) -> ClientRequest fails { InvalidHeader }
```

Applies the set fields of `options` to `r` in order: each `(name, value)` in `options.headers`
via `ClientRequest.with_header`, then `options.bearer` (if `Some`) via
`ClientRequest.with_bearer` (replacing any prior `Authorization` header), then
`options.timeout` and `options.max_response_bytes` (if `Some`). Fails with `InvalidHeader`
(zeroizing `r`) if any header or bearer token is invalid.

<div class="ref-item" id="http-ClientRequest-with_text_body"><a class="ref-name" href="#http-ClientRequest-with_text_body">http.ClientRequest.with_text_body</a></div>

```blood sig
pub fn ClientRequest.with_text_body(move r: ClientRequest, data: str) -> ClientRequest
```

Replaces the request body with UTF-8 plain text.

<div class="ref-item" id="http-ClientRequest-with_timeout"><a class="ref-name" href="#http-ClientRequest-with_timeout">http.ClientRequest.with_timeout</a></div>

```blood sig
pub fn ClientRequest.with_timeout(move r: ClientRequest, timeout: ClientTimeout) -> ClientRequest
```

Replaces the per-phase timeout configuration on `r`.

<div class="ref-item" id="http-ClientResponse-bytes"><a class="ref-name" href="#http-ClientResponse-bytes">http.ClientResponse.bytes</a></div>

```blood sig
pub fn ClientResponse.bytes(r: ClientResponse) -> [u8]
```

Zero-copy slice view of `r`'s raw body bytes.

<div class="ref-item" id="http-ClientResponse-filter_status_ok"><a class="ref-name" href="#http-ClientResponse-filter_status_ok">http.ClientResponse.filter_status_ok</a></div>

```blood sig
pub fn ClientResponse.filter_status_ok(move r: ClientResponse) -> ClientResponse fails { ClientError }
```

Returns `r` unchanged when `200 <= r.status < 300`, otherwise fails with
`ClientError.Response` (`ResponseError.Status`), preserving headers and body.

<div class="ref-item" id="http-ClientResponse-header"><a class="ref-name" href="#http-ClientResponse-header">http.ClientResponse.header</a></div>

```blood sig
pub fn ClientResponse.header(r: ClientResponse, name: str) -> Option<str>
```

First response header value matching `name` (ASCII case-insensitive), or `None`.

<div class="ref-item" id="http-ClientResponse-is_ok"><a class="ref-name" href="#http-ClientResponse-is_ok">http.ClientResponse.is_ok</a></div>

```blood sig
pub fn ClientResponse.is_ok(r: ClientResponse) -> bool
```

Whether `r.status` is a 2xx success code (`200..=299`).

<div class="ref-item" id="http-ClientResponse-json"><a class="ref-name" href="#http-ClientResponse-json">http.ClientResponse.json</a></div>

```blood sig
pub fn ClientResponse.json<T: std.Json>(r: ClientResponse) -> T fails { ClientError }
```

Decodes `r`'s body as UTF-8 JSON into `T`, or fails with `ClientError.Response`
(`ResponseError.Decode`) when the body is invalid UTF-8 or does not decode as `T`.

<div class="ref-item" id="http-ClientResponse-text"><a class="ref-name" href="#http-ClientResponse-text">http.ClientResponse.text</a></div>

```blood sig
pub fn ClientResponse.text(r: ClientResponse) -> str fails { ClientError }
```

Decodes `r`'s body as UTF-8, or fails with `ClientError.Response` (`ResponseError.Decode`).

<div class="ref-item" id="http-ClientTimeout-default"><a class="ref-name" href="#http-ClientTimeout-default">http.ClientTimeout.default</a></div>

```blood sig
pub fn ClientTimeout.default() -> ClientTimeout
```

Default phase timeouts (`10_000` / `30_000` / `60_000` / `30_000` ms).

<div class="ref-item" id="http-ClientTimeout-streaming"><a class="ref-name" href="#http-ClientTimeout-streaming">http.ClientTimeout.streaming</a></div>

```blood sig
pub fn ClientTimeout.streaming() -> ClientTimeout
```

Phase timeouts tuned for long-running streaming responses (such as SSE or LLM completions):
10 s connect, 120 s response headers, no total ceiling (`0`), and 60 s idle gap between reads.

Use with a per-phase streaming transport (`Client.Live`, `Client.Reactor`, or `HttpStream`)
and `RetryConfig.deadline_ns: None`: `ClientFetch` enforces each phase independently
(instead of collapsing to `connect_ms`), though it still buffers the full response body during
`open`, so use `Client.Live`, `Client.Reactor`, or `HttpStream` for incremental streaming.
`RetryConfig.deadline_ns` caps `total_ms: 0` to the remaining retry budget.

<div class="ref-item" id="http-internal-zeroize_client_headers"><a class="ref-name" href="#http-internal-zeroize_client_headers">http.internal.zeroize_client_headers</a></div>

```blood sig
pub fn http.internal.zeroize_client_headers(mut h: ClientHeaders)
```

Internal `@derive(http.Api)` runtime helper: wipes an owned `ClientHeaders` map in place.

<div class="ref-item" id="http-internal-zeroize_client_request"><a class="ref-name" href="#http-internal-zeroize_client_request">http.internal.zeroize_client_request</a></div>

```blood sig
pub fn http.internal.zeroize_client_request(mut r: ClientRequest)
```

Internal `@derive(http.Api)` runtime helper: wipes an owned `ClientRequest`'s URL, headers, and body in place.

<div class="ref-item" id="http-internal-zeroize_client_response"><a class="ref-name" href="#http-internal-zeroize_client_response">http.internal.zeroize_client_response</a></div>

```blood sig
pub fn http.internal.zeroize_client_response(mut r: ClientResponse)
```

Internal `@derive(http.Api)` runtime helper: wipes an owned `ClientResponse`'s URL, headers, and body in place.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_ClientBody">std.Eq for http.ClientBody</code> <code id="http-Eq_for_ClientRequest">std.Eq for http.ClientRequest</code> <code id="http-Eq_for_ClientResponse">std.Eq for http.ClientResponse</code> <code id="http-Eq_for_ClientTimeout">std.Eq for http.ClientTimeout</code> <code id="http-Eq_for_RequestOptions">std.Eq for http.RequestOptions</code> <code id="http-Show_for_ClientTimeout">std.Show for http.ClientTimeout</code></p>


## pkg/http/client/retry_math.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-RetryPolicy"><a class="ref-name" href="#http-RetryPolicy">http.RetryPolicy</a></div>

```blood sig
pub struct RetryPolicy { max_attempts: u32, base_delay_ms: u64, max_delay_ms: u64 }
```

Retry budget and exponential backoff bounds in milliseconds.
`max_attempts` counts the initial attempt plus retries (`0` or `1` disables retries).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-redirect_next_request"><a class="ref-name" href="#http-redirect_next_request">http.redirect_next_request</a></div>

```blood sig
pub fn redirect_next_request(status: u16, origin_scheme: Scheme, origin_host: str, origin_port: u16, location: str, move req: ClientRequest) -> Option<ClientRequest> fails { ClientError }
```

Plans the follow-up request for a redirect response, or returns `None` when `status` is
not a redirect (`301`, `302`, `303`, `307`, `308`).

- `origin_port == 0` normalizes to `http.default_port(origin_scheme)`.
- Rejects malformed `req.url` values (neither origin-form `"/..."` nor a valid `http`/`https`
  URL) with `RequestError.InvalidUrl`.
- Resolves `location` via `http.resolve_location`, rejecting empty values, whitespace or
  control bytes, userinfo, and any scheme other than `http` or `https`.
- Rejects `https` -> `http` downgrades with `RequestError.Downgrade`.
- Rewrites `301`/`302` `POST` and any non-`GET`/`HEAD` `303` to `GET` via
  `http.redirects_to_get`, dropping the body and representation/framing headers while
  preserving method and body on `307`/`308`.
- Strips `Authorization`, `Cookie`, and `Proxy-Authorization` on cross-origin redirects
  (different scheme, ASCII case-insensitive host, or effective port).

<div class="ref-item" id="http-retry_delay_ms"><a class="ref-name" href="#http-retry_delay_ms">http.retry_delay_ms</a></div>

```blood sig
pub fn retry_delay_ms(policy: RetryPolicy, attempt: u32, jitter_unit_u64: u64, retry_after_ms_opt: Option<u64>) -> Option<u64>
```

Computes the sleep duration in milliseconds before retrying after 0-based `attempt`, or
`None` once `policy.max_attempts` is exhausted.

Applies capped exponential backoff with deterministic full jitter: `jitter_unit_u64` maps
linearly across `[0, exp_ms]` (`0` -> `0`, `std.u64.MAX` -> `exp_ms`). When
`retry_after_ms_opt` is `Some(ra)`, the delay is raised to at least
`min(ra, policy.max_delay_ms)`. Never overflows or traps for any `u32`/`u64` inputs.

<div class="ref-item" id="http-RetryPolicy-default"><a class="ref-name" href="#http-RetryPolicy-default">http.RetryPolicy.default</a></div>

```blood sig
pub fn RetryPolicy.default() -> RetryPolicy
```

Default retry policy (`3` attempts, `200` ms base delay, `5_000` ms max delay).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_RetryPolicy">std.Eq for http.RetryPolicy</code> <code id="http-Show_for_RetryPolicy">std.Show for http.RetryPolicy</code></p>


## pkg/http/client/retry.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-BackoffOptions"><a class="ref-name" href="#http-BackoffOptions">http.BackoffOptions</a></div>

```blood sig
pub struct BackoffOptions { attempts: u64, base_ms: u64, max_delay_ms: u64, deadline_ms: std.Option<u64>, seed: u64, max_retry_after_ms: u64, jitter: bool, retry_non_idempotent: bool, respect_retry_after: bool }
```

Options for `RetryConfig.backoff`, composing exponential backoff directly over `pkg/schedule`.

`attempts` counts the total number of request attempts including the initial request, so `0`
and `1` perform no retries (`schedule.never()`). `max_delay_ms` caps each computed backoff
delay before `Retry-After` (`0` caps backoff delays at `0` ms). When `jitter` is `true`, each
capped delay is randomized with `schedule.Jitter.Full` (`[0, min(base * 2^step, max_delay)]`)
using the deterministic RNG seeded by `seed`; when `false`, exact capped exponential delays are
emitted. `deadline_ms`, `base_ms`, `max_delay_ms`, and `max_retry_after_ms` convert via
saturating `schedule.ms`. `Retry-After` hints apply outside backoff capping/jitter and clamp to
`max_retry_after_ms` when `respect_retry_after` is `true`.

<div class="ref-item" id="http-RetryConfig"><a class="ref-name" href="#http-RetryConfig">http.RetryConfig</a></div>

```blood sig
pub struct RetryConfig { schedule: schedule.Schedule, seed: u64, retry_non_idempotent: bool, respect_retry_after: bool, max_retry_after_ns: u64, deadline_ns: std.Option<u64> }
```

Retry configuration consumed by `execute_with_retry` and `execute_with_retry_and_redirects`.

Intentionally omits `Copy` because `schedule.Schedule` holds its inline AST (> 64 bytes).
`deadline_ns`, when `Some`, is the single total monotonic nanosecond budget measured from the
start of the first attempt across all retries (and all redirect hops in the combined helper).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-execute_with_retry"><a class="ref-name" href="#http-execute_with_retry">http.execute_with_retry</a></div>

```blood sig
pub fn execute_with_retry(req: ClientRequest, move config: RetryConfig) -> ClientResponse needs { http.Client, std.sys.Clock } fails { ClientError }
```

Executes `req` via `http.Client`, retrying eligible responses
(`408`/`425`/`429`/`500`/`502`/`503`/`504`, per `is_retryable_status`) and transient
errors (per `ClientError.is_retryable` / `is_retryable_error`) according to `config.schedule`.

Non-idempotent methods (`POST`, `PATCH`, `CONNECT`) are never retried (neither responses
nor pre-wire/in-flight errors) unless `config.retry_non_idempotent` is `true`, in which case
retryable statuses and transient pre-wire/in-flight request errors (`Transport`,
`BodyRead`, and `Header`/`Idle`/`Total` timeouts) are retried while permanent errors
remain non-retryable. `TRACE` requests carrying a non-empty body or
`Authorization`/`Proxy-Authorization`/`Cookie` headers are never retried automatically
(RFC 9110 §9.3.8). On `429`/`503` responses with a valid integer
`Retry-After` header (when `config.respect_retry_after` is `true`), passes
`min(secs * 1_000_000_000, config.max_retry_after_ns)` (saturating) as `delay_hint_ns`.

When `config.deadline_ns` is `Some(dur)`, captures one absolute deadline
`started + dur` (saturating) before the first attempt. Before every attempt dispatch
(including attempt 0 and right after waking from a retry sleep), re-reads `std.sys.Clock.now()`;
if `now >= deadline` (`remaining == 0`), fails with `RequestError.Timeout { phase: TimeoutPhase.Total }`
without dispatching. Otherwise caps each phase of the attempt's `ClientTimeout` to the
remaining budget (rounded up to at least `1` ms so a sub-millisecond remainder never disables
a phase with `0`, capping disabled `0` phases and preserving tighter non-zero phases) on a
per-attempt copy without mutating `req`. Before every retry sleep, if `remaining == 0` or
`delay_ns >= remaining`, stops retrying immediately without sleeping and returns the last
response (or fails with the last error). Skips `Clock.sleep` when `delay_ns == 0`.

<div class="ref-item" id="http-is_idempotent_method"><a class="ref-name" href="#http-is_idempotent_method">http.is_idempotent_method</a></div>

```blood sig
pub fn is_idempotent_method(m: Method) -> bool
```

Whether `m` is an idempotent HTTP method (`GET`, `HEAD`, `OPTIONS`, `PUT`, `DELETE`, `TRACE`).
Returns `false` for `POST`, `PATCH`, and `CONNECT`.

<div class="ref-item" id="http-is_retryable_error"><a class="ref-name" href="#http-is_retryable_error">http.is_retryable_error</a></div>

```blood sig
pub fn is_retryable_error(err: ClientError) -> bool
```

Whether `err` is safe to retry for its recorded `method`.

Delegates directly to `ClientError.is_retryable` (pre-wire failures retry for all
methods; in-flight failures `Transport`, `BodyRead`, and `Header`/`Idle`/`Total` timeouts
require `method.is_idempotent()`; `ResponseError.Status` delegates to
`is_retryable_status`; permanent variants `InvalidUrl`, `InvalidHeader`, `Insecure`,
`Downgrade`, `BadRedirect`, `TooManyRedirects`, `Tls`, `Cancelled`, `BodyTooLarge`,
`Decode`, and `Malformed` return `false`).

<div class="ref-item" id="http-is_retryable_status"><a class="ref-name" href="#http-is_retryable_status">http.is_retryable_status</a></div>

```blood sig
pub fn is_retryable_status(status: u16) -> bool
```

Canonical table of HTTP response status codes eligible for automatic retry:
`408` (Request Timeout), `425` (Too Early), `429` (Too Many Requests),
`500` (Internal Server Error), `502` (Bad Gateway), `503` (Service Unavailable),
and `504` (Gateway Timeout).

Unified with `ClientError.is_retryable` (which delegates `ResponseError.Status` here) so
`pkg/http` has a single status table. `408`/`425`/`429` are spec-defined retryable
rejections (RFC 9110 §15.5.9, RFC 8470 §5.2, RFC 6585 §4) and `500`/`502`/`503`/`504`
cover transient server and gateway failures. This predicate checks status alone; pair it
with `Method.is_idempotent` for non-idempotent requests (as `execute_with_retry` does
unless `RetryConfig.retry_non_idempotent` is `true`).

<div class="ref-item" id="http-parse_retry_after_secs"><a class="ref-name" href="#http-parse_retry_after_secs">http.parse_retry_after_secs</a></div>

```blood sig
pub fn parse_retry_after_secs(raw: str) -> Option<u64>
```

Parses a `Retry-After` header value as a strict trimmed ASCII non-negative integer number of
seconds. Returns `None` for empty strings, signs, non-digit characters, HTTP-dates, or values
that overflow `u64`.

<div class="ref-item" id="http-RetryConfig-backoff"><a class="ref-name" href="#http-RetryConfig-backoff">http.RetryConfig.backoff</a></div>

```blood sig
pub fn RetryConfig.backoff(options: BackoffOptions) -> RetryConfig
```

Builds a `RetryConfig` backed by `pkg/schedule` (`exponential`, `capped`, optional
`schedule.Jitter.Full`, and `with_recurs`).

`options.attempts` is the total attempt budget including the initial request (`<= 1` yields `0`
retries). Millisecond fields convert via saturating `schedule.ms` so large values never wrap.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_BackoffOptions">std.Eq for http.BackoffOptions</code> <code id="http-Show_for_BackoffOptions">std.Show for http.BackoffOptions</code></p>


## pkg/http/client/service.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="http-Client"><a class="ref-name" href="#http-Client">http.Client</a></div>

```blood sig
pub shareable service Client
```

Minimal HTTP client seam: three streaming operations plus the buffered batch `execute_all`.

Every provider stamps its `BodyMintCap` onto each `BodyHandle` returned by `open`.
`read_body` MUST verify ownership with `BodyHandle.parts(cap, handle)` and `close_body`
with `BodyHandle.unpack(cap, move handle)` using the provider's `BodyMintCap` (and check
that `(slot, gen)` refers to a live slot) before touching state, failing cleanly on mismatch
so a handle opened under one provider can never read from or close another provider's slot.

`Client` is `shareable` so `fork` and `PoolTasks` workers can forward it from enclosing
scopes; providers MUST synchronize concurrent `open`, `read_body`, `close_body`, and
`execute_all` calls across worker tasks.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-BatchBodyBudget"><a class="ref-name" href="#http-BatchBodyBudget">http.BatchBodyBudget</a></div>

```blood sig
pub struct BatchBodyBudget
```

Body bytes one `Client.execute_all` item may still buffer: `have` so far out of its own
`limit`, while the batch's other items hold `others` out of `batch_max`.

<div class="ref-item" id="http-BodyHandle"><a class="ref-name" href="#http-BodyHandle">http.BodyHandle</a></div>

```blood sig
pub linear struct BodyHandle
```

Must-consume handle for an open HTTP response body owned by one `http.Client` provider.

Providers obtain a private `BodyMintCap` from `next_client_issuer` and construct, inspect,
and consume handles through `BodyHandle.mint`, `BodyHandle.parts`, and `BodyHandle.unpack`.

<div class="ref-item" id="http-BodyMintCap"><a class="ref-name" href="#http-BodyMintCap">http.BodyMintCap</a></div>

```blood sig
pub struct BodyMintCap
```

Unforgeable capability bound to one `http.Client` provider instance's non-zero issuer id.
Only `next_client_issuer` can mint one.

<div class="ref-item" id="http-ClientBodyChunk"><a class="ref-name" href="#http-ClientBodyChunk">http.ClientBodyChunk</a></div>

```blood sig
pub struct ClientBodyChunk { data: std.Vec<u8>, done: bool }
```

One chunk yielded by `Client.read_body`.

Named `ClientBodyChunk` (matching the staged `Client*` family in `client/request.blood`)
to avoid colliding with the server streaming enum `http.BodyChunk` in `h1/conn.blood`.
`done` is `true` once end-of-body has been reached (with the final bytes or on an empty chunk).

<div class="ref-item" id="http-OpenedResponse"><a class="ref-name" href="#http-OpenedResponse">http.OpenedResponse</a></div>

```blood sig
pub linear struct OpenedResponse { status: u16, headers: ClientHeaders, body: BodyHandle }
```

Response head returned by `Client.open` paired with the must-consume `BodyHandle` for its
response body stream.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-CLIENT_DEFAULT_BATCH_CONNS_PER_HOST"><a class="ref-name" href="#http-CLIENT_DEFAULT_BATCH_CONNS_PER_HOST">http.CLIENT_DEFAULT_BATCH_CONNS_PER_HOST</a></div>

```blood sig
pub const CLIENT_DEFAULT_BATCH_CONNS_PER_HOST: u64
```

Default per-host concurrent active connection cap for `Client.execute_all` when the reactor's `max_conns_per_host` is `0` (unlimited).

<div class="ref-item" id="http-CLIENT_DEFAULT_BATCH_MAX_IN_FLIGHT"><a class="ref-name" href="#http-CLIENT_DEFAULT_BATCH_MAX_IN_FLIGHT">http.CLIENT_DEFAULT_BATCH_MAX_IN_FLIGHT</a></div>

```blood sig
pub const CLIENT_DEFAULT_BATCH_MAX_IN_FLIGHT: u64
```

Default maximum concurrent requests in flight for `Client.execute_all` when `max_in_flight == 0`.

<div class="ref-item" id="http-CLIENT_DEFAULT_BATCH_MAX_TOTAL_BYTES"><a class="ref-name" href="#http-CLIENT_DEFAULT_BATCH_MAX_TOTAL_BYTES">http.CLIENT_DEFAULT_BATCH_MAX_TOTAL_BYTES</a></div>

```blood sig
pub const CLIENT_DEFAULT_BATCH_MAX_TOTAL_BYTES: u64
```

Total response-body ceiling (256 MiB) for one `Client.execute_all` batch. Within one transport
call (`Client.Reactor`, `Client.Live`, `ClientFetch`) it bounds the bodies kept and in
flight. Across all rounds of `Client.Redirects` or `Client.Retry` it bounds the bodies
returned, `ClientError.Response` bodies included.

<div class="ref-item" id="http-CLIENT_READ_CHUNK_BYTES"><a class="ref-name" href="#http-CLIENT_READ_CHUNK_BYTES">http.CLIENT_READ_CHUNK_BYTES</a></div>

```blood sig
pub const CLIENT_READ_CHUNK_BYTES: u64
```

Default maximum bytes requested per `Client.read_body` call inside `Client.execute` (16 KiB).

<p class="ref-kind">Service operations</p>

<div class="ref-item" id="http-Client-close_body"><a class="ref-name" href="#http-Client-close_body">http.Client.close_body</a></div>

```blood sig
fn http.Client.close_body(move handle: BodyHandle) fails { ClientError }
```

Consumes `handle` and releases its underlying provider slot or connection.

<div class="ref-item" id="http-Client-execute_all"><a class="ref-name" href="#http-Client-execute_all">http.Client.execute_all</a></div>

```blood sig
fn http.Client.execute_all(reqs: [ClientRequest], max_in_flight: u64) -> std.Vec<std.Result<ClientResponse, ClientError>>
```

Executes every request in `reqs` with at most `max_in_flight` running at once (`0` uses
`CLIENT_DEFAULT_BATCH_MAX_IN_FLIGHT`) and returns one buffered result per request, in
input order.

Required on every layer, so a wrapper forwards batches instead of silently serializing
them or letting them bypass its middleware. `Client.Reactor` and `Client.Live` resolve
unique non-IP hostnames in parallel before submitting, count each request's `connect_ms`
and `total_ms` from the start of the batch, cap per-host concurrency and total buffered
body bytes, and multiplex on the reactor without one task per request.

Bodies are buffered before any middleware sees a response, so `Client.Redirects`,
`Client.Retry`, and `Client.Cookies` act only on the headers of responses that fit
`max_response_bytes` and the batch's byte cap; use `Client.open` to act on an oversized
response by its headers alone.

`CLIENT_DEFAULT_BATCH_MAX_TOTAL_BYTES` bounds the bodies one transport call keeps or has in
flight, and the bodies `Client.Redirects` or `Client.Retry` returns across all its rounds.
Each follow-up round caps every request's `max_response_bytes` to the room left, but the call
sending it may still buffer up to its own 256 MiB before the excess is discarded. Each such
layer in a stack can therefore hold at most one extra 256 MiB for a while.

`Client.Retry` treats `RequestError.BodyRead` and `TimeoutPhase.Idle` as final.
`RequestError.Transport` and `TimeoutPhase.Total` can come from before or after the response
headers in a buffered call, so they follow the same rule as `execute_with_retry`: resent only
for idempotent methods, unless `retry_non_idempotent` is set. Use `Client.open` when a failure
after the response headers must never cause a resend.

<div class="ref-item" id="http-Client-open"><a class="ref-name" href="#http-Client-open">http.Client.open</a></div>

```blood sig
fn http.Client.open(req: ClientRequest) -> OpenedResponse fails { ClientError }
```

Sends `req` and returns the response head plus its linear body handle.

<div class="ref-item" id="http-Client-read_body"><a class="ref-name" href="#http-Client-read_body">http.Client.read_body</a></div>

```blood sig
fn http.Client.read_body(mut handle: BodyHandle, max_bytes: u64) -> ClientBodyChunk fails { ClientError }
```

Reads up to `max_bytes` from `handle`'s response body without consuming `handle`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-BodyHandle-close"><a class="ref-name" href="#http-BodyHandle-close">http.BodyHandle.close</a></div>

```blood sig
pub fn BodyHandle.close(move h: BodyHandle) needs { Client } fails { ClientError }
```

Consumes `h` by calling `Client.close_body`.

<div class="ref-item" id="http-BodyHandle-close_quiet"><a class="ref-name" href="#http-BodyHandle-close_quiet">http.BodyHandle.close_quiet</a></div>

```blood sig
pub fn BodyHandle.close_quiet(move h: BodyHandle) needs { Client }
```

Consumes `h` quietly by calling `Client.close_body_quiet`.

<div class="ref-item" id="http-BodyHandle-mint"><a class="ref-name" href="#http-BodyHandle-mint">http.BodyHandle.mint</a></div>

```blood sig
pub fn BodyHandle.mint(cap: BodyMintCap, slot: u32, gen: u32) -> BodyHandle
```

Constructs a `BodyHandle` stamped with `cap`'s issuer and `(slot, gen)`.

<div class="ref-item" id="http-BodyHandle-parts"><a class="ref-name" href="#http-BodyHandle-parts">http.BodyHandle.parts</a></div>

```blood sig
pub fn BodyHandle.parts(cap: BodyMintCap, h: BodyHandle) -> Option<(u32, u32)>
```

Borrows `h` and returns `Some((slot, gen))` only when `h` was minted by `cap`.

<div class="ref-item" id="http-BodyHandle-unpack"><a class="ref-name" href="#http-BodyHandle-unpack">http.BodyHandle.unpack</a></div>

```blood sig
pub fn BodyHandle.unpack(cap: BodyMintCap, move h: BodyHandle) -> Option<(u32, u32)>
```

Consumes `h` and returns `Some((slot, gen))` only when `h` was minted by `cap`.

<div class="ref-item" id="http-BodyMintCap-id"><a class="ref-name" href="#http-BodyMintCap-id">http.BodyMintCap.id</a></div>

```blood sig
pub fn BodyMintCap.id(cap: BodyMintCap) -> u64
```

Numeric issuer identifier for diagnostics; cannot be turned back into a `BodyMintCap`.

<div class="ref-item" id="http-client_batch_append"><a class="ref-name" href="#http-client_batch_append">http.client_batch_append</a></div>

```blood sig
pub fn client_batch_append(req: ClientRequest, status: u16, headers: ClientHeaders, others: u64, mut out: Vec<u8>, data: [u8]) fails { ClientError }
```

Appends `data` to one sequential batch item's `out`, or fails with `BodyTooLarge` when it
would cross `req.max_response_bytes` or, with `others` bytes already kept,
`CLIENT_DEFAULT_BATCH_MAX_TOTAL_BYTES`.

<div class="ref-item" id="http-client_batch_budget"><a class="ref-name" href="#http-client_batch_budget">http.client_batch_budget</a></div>

```blood sig
pub fn client_batch_budget(req: ClientRequest, have: u64, others: u64) -> BatchBodyBudget
```

Builds a `BatchBodyBudget` for `req` with `have` bytes buffered and `others` kept by earlier batch items.

<div class="ref-item" id="http-client_batch_next_read"><a class="ref-name" href="#http-client_batch_next_read">http.client_batch_next_read</a></div>

```blood sig
pub fn client_batch_next_read(budget: BatchBodyBudget) -> u64
```

Bytes to ask of the next body read: one past the tighter remaining budget, so overflow is
detected without buffering further, clamped to `CLIENT_READ_CHUNK_BYTES`.

<div class="ref-item" id="http-Client-close_body_quiet"><a class="ref-name" href="#http-Client-close_body_quiet">http.Client.close_body_quiet</a></div>

```blood sig
pub fn Client.close_body_quiet(move handle: BodyHandle) needs { Client }
```

Consumes `handle` in cleanup (`defer` / `errdefer`), discarding any secondary close error
so cleanup never masks an earlier failure.

<div class="ref-item" id="http-Client-delete"><a class="ref-name" href="#http-Client-delete">http.Client.delete</a></div>

```blood sig
pub fn Client.delete(url: str, options: RequestOptions = RequestOptions {}) -> ClientResponse needs { Client } fails { ClientError }
```

Sends a buffered `DELETE` request to `url` with optional `options` applied, mapping
`InvalidHeader` into `ClientError.Request` (`RequestError.InvalidHeader`).

<div class="ref-item" id="http-Client-execute"><a class="ref-name" href="#http-Client-execute">http.Client.execute</a></div>

```blood sig
pub fn Client.execute(req: ClientRequest) -> ClientResponse needs { Client } fails { ClientError }
```

Sends `req`, buffers the entire response body up to `req.max_response_bytes`, and always
closes the underlying `BodyHandle` on normal return or failure.

Fails with `ClientError.Response` (`ResponseError.BodyTooLarge`) if the response body
exceeds `req.max_response_bytes`.

<div class="ref-item" id="http-Client-get"><a class="ref-name" href="#http-Client-get">http.Client.get</a></div>

```blood sig
pub fn Client.get(url: str, options: RequestOptions = RequestOptions {}) -> ClientResponse needs { Client } fails { ClientError }
```

Sends a buffered `GET` request to `url` with optional `options` applied, mapping
`InvalidHeader` into `ClientError.Request` (`RequestError.InvalidHeader`).

<div class="ref-item" id="http-Client-head"><a class="ref-name" href="#http-Client-head">http.Client.head</a></div>

```blood sig
pub fn Client.head(url: str, options: RequestOptions = RequestOptions {}) -> ClientResponse needs { Client } fails { ClientError }
```

Sends a buffered `HEAD` request to `url` with optional `options` applied, mapping
`InvalidHeader` into `ClientError.Request` (`RequestError.InvalidHeader`).

<div class="ref-item" id="http-Client-patch"><a class="ref-name" href="#http-Client-patch">http.Client.patch</a></div>

```blood sig
pub fn Client.patch(url: str, move body: ClientBody, options: RequestOptions = RequestOptions {}) -> ClientResponse needs { Client } fails { ClientError }
```

Sends a buffered `PATCH` request with `body` to `url` with optional `options` applied, mapping
`InvalidHeader` into `ClientError.Request` (`RequestError.InvalidHeader`).

<div class="ref-item" id="http-Client-post"><a class="ref-name" href="#http-Client-post">http.Client.post</a></div>

```blood sig
pub fn Client.post(url: str, move body: ClientBody, options: RequestOptions = RequestOptions {}) -> ClientResponse needs { Client } fails { ClientError }
```

Sends a buffered `POST` request with `body` to `url` with optional `options` applied, mapping
`InvalidHeader` into `ClientError.Request` (`RequestError.InvalidHeader`).

<div class="ref-item" id="http-Client-put"><a class="ref-name" href="#http-Client-put">http.Client.put</a></div>

```blood sig
pub fn Client.put(url: str, move body: ClientBody, options: RequestOptions = RequestOptions {}) -> ClientResponse needs { Client } fails { ClientError }
```

Sends a buffered `PUT` request with `body` to `url` with optional `options` applied, mapping
`InvalidHeader` into `ClientError.Request` (`RequestError.InvalidHeader`).

<div class="ref-item" id="http-invalid_body_handle_error"><a class="ref-name" href="#http-invalid_body_handle_error">http.invalid_body_handle_error</a></div>

```blood sig
pub fn invalid_body_handle_error(method: Method, url: str, detail: str) -> ClientError
```

Builds a `ClientError.Request` (`RequestError.BodyRead`) describing a rejected `BodyHandle`
such as a cross-provider issuer mismatch or a stale/closed slot generation.

<div class="ref-item" id="http-next_client_issuer"><a class="ref-name" href="#http-next_client_issuer">http.next_client_issuer</a></div>

```blood sig
pub fn next_client_issuer() -> BodyMintCap
```

Mints a non-zero, process-unique issuer capability for an `http.Client` provider instance
so a `BodyHandle` opened under one provider cannot be forged, read, or closed under another.

<div class="ref-item" id="http-OpenedResponse-close"><a class="ref-name" href="#http-OpenedResponse-close">http.OpenedResponse.close</a></div>

```blood sig
pub fn OpenedResponse.close(move r: OpenedResponse) needs { Client } fails { ClientError }
```

Discards `r`'s response head and closes its body handle via `Client.close_body`.

<div class="ref-item" id="http-OpenedResponse-close_quiet"><a class="ref-name" href="#http-OpenedResponse-close_quiet">http.OpenedResponse.close_quiet</a></div>

```blood sig
pub fn OpenedResponse.close_quiet(move r: OpenedResponse) needs { Client }
```

Discards `r`'s response head and closes its body handle quietly via `Client.close_body_quiet`.

<div class="ref-item" id="http-OpenedResponse-header"><a class="ref-name" href="#http-OpenedResponse-header">http.OpenedResponse.header</a></div>

```blood sig
pub fn OpenedResponse.header(r: OpenedResponse, name: str) -> Option<str>
```

First response header value matching `name` (ASCII case-insensitive), or `None`.

<div class="ref-item" id="http-OpenedResponse-into_parts"><a class="ref-name" href="#http-OpenedResponse-into_parts">http.OpenedResponse.into_parts</a></div>

```blood sig
pub fn OpenedResponse.into_parts(move r: OpenedResponse) -> (u16, ClientHeaders, BodyHandle)
```

Consumes `r` and returns its `(status, headers, body)` components.
Provided because `linear` struct patterns are sealed to the type's home namespace.

<div class="ref-item" id="http-OpenedResponse-is_ok"><a class="ref-name" href="#http-OpenedResponse-is_ok">http.OpenedResponse.is_ok</a></div>

```blood sig
pub fn OpenedResponse.is_ok(r: OpenedResponse) -> bool
```

Whether `r.status` is a 2xx success code (`200..=299`).

<div class="ref-item" id="http-OpenedResponse-new"><a class="ref-name" href="#http-OpenedResponse-new">http.OpenedResponse.new</a></div>

```blood sig
pub fn OpenedResponse.new(status: u16, move headers: ClientHeaders, move body: BodyHandle) -> OpenedResponse
```

Constructs an `OpenedResponse` from its response head and linear body handle.
Provided because `linear` struct literals are sealed to the type's home namespace.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_BodyMintCap">std.Eq for http.BodyMintCap</code> <code id="http-Eq_for_ClientBodyChunk">std.Eq for http.ClientBodyChunk</code></p>


## pkg/http/client/stub.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="http-ClientStubCtrl"><a class="ref-name" href="#http-ClientStubCtrl">http.ClientStubCtrl</a></div>

```blood sig
pub shareable service ClientStubCtrl
```

Control and inspection service paired with `Client.Stub` inside `provide { Client.Stub(move config) }`.
Synchronized by `Client.Stub`'s internal mutex so concurrent worker tasks and wrapper layers can share it.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="http-Client-Stub"><a class="ref-name" href="#http-Client-Stub">http.Client.Stub</a></div>

```blood sig
pub layer http.Client.Stub(move config: ClientStubConfig): Client, ClientStubCtrl
```

Deterministic in-memory `http.Client` and `ClientStubCtrl` layer.
Each `provide { Client.Stub(move config) }` creates isolated state synchronized behind a single
mutex and initialized from `config` with a unique non-zero issuer ID, safe to share across
concurrent worker tasks and released automatically when the `provide` scope exits.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-ClientStubConfig"><a class="ref-name" href="#http-ClientStubConfig">http.ClientStubConfig</a></div>

```blood sig
pub struct ClientStubConfig { routes: std.Vec<StubRoute>, chunk_size: u64, default_reply: std.Option<StubReply> }
```

Declarative configuration bundle passed to `provide { Client.Stub(move config) }`.

- `chunk_size: u64`: Maximum bytes yielded per `read_body` call (`0` yields up to the caller's `max_bytes`).
- `default_reply: std.Option<StubReply>`: Optional fallback when no route matches (`None` fails with `RequestError.Transport`).

<div class="ref-item" id="http-StubRoute"><a class="ref-name" href="#http-StubRoute">http.StubRoute</a></div>

```blood sig
pub struct StubRoute { method: std.Option<Method>, matcher: StubMatch, reply: StubReply }
```

One deterministic route evaluated in registration order by `Client.Stub`.
`method: Option.None` matches any HTTP method.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-StubMatch"><a class="ref-name" href="#http-StubMatch">http.StubMatch</a></div>

```blood sig
pub enum StubMatch { Exact { path: str }, Prefix { prefix: str }, Target { target: str }, Url { url: str }, Any }
```

How a `StubRoute` matches an incoming request's URL.

- `Exact { path: str }`: Matches the parsed request path (before `?`) exactly.
- `Prefix { prefix: str }`: Matches when the parsed request path (before `?`) starts with `prefix`.
- `Target { target: str }`: Matches the parsed request target (`path` plus `?query` when present) exactly.
- `Url { url: str }`: Matches the full raw `req.url` string exactly.
- `Any`: Matches any valid URL.

<div class="ref-item" id="http-StubReply"><a class="ref-name" href="#http-StubReply">http.StubReply</a></div>

```blood sig
pub enum StubReply { Ok { status: u16, headers: ClientHeaders, body: std.Vec<u8> }, Err { kind: RequestError }, BodyErr { status: u16, headers: ClientHeaders, prefix: std.Vec<u8>, kind: RequestError } }
```

Planned outcome returned by a matched `StubRoute` or `ClientStubConfig.default_reply`.

- `Ok { status: u16, headers: ClientHeaders, body: std.Vec<u8> }`: Succeeds at `open` with `status`, `headers`, and `body` streamed via `read_body`.
- `Err { kind: RequestError }`: Fails at `open` with `ClientError.Request` carrying the request's method and URL.
- `BodyErr { status: u16, headers: ClientHeaders, prefix: std.Vec<u8>, kind: RequestError }`: Succeeds at `open` with `status` and `headers`, streams `prefix`, and then fails the subsequent `read_body` call with `kind` (for testing mid-stream body failures).

<p class="ref-kind">Service operations</p>

<div class="ref-item" id="http-ClientStubCtrl-add_route"><a class="ref-name" href="#http-ClientStubCtrl-add_route">http.ClientStubCtrl.add_route</a></div>

```blood sig
fn http.ClientStubCtrl.add_route(route: StubRoute)
```

Appends one route to the active stub's routing table.

<div class="ref-item" id="http-ClientStubCtrl-clear_requests"><a class="ref-name" href="#http-ClientStubCtrl-clear_requests">http.ClientStubCtrl.clear_requests</a></div>

```blood sig
fn http.ClientStubCtrl.clear_requests()
```

Clears the recorded request log.

<div class="ref-item" id="http-ClientStubCtrl-clear_routes"><a class="ref-name" href="#http-ClientStubCtrl-clear_routes">http.ClientStubCtrl.clear_routes</a></div>

```blood sig
fn http.ClientStubCtrl.clear_routes()
```

Removes all registered routes and resets `default_reply` to `None`.

<div class="ref-item" id="http-ClientStubCtrl-issuer_id"><a class="ref-name" href="#http-ClientStubCtrl-issuer_id">http.ClientStubCtrl.issuer_id</a></div>

```blood sig
fn http.ClientStubCtrl.issuer_id() -> u64
```

The unique non-zero issuer ID minted for this stub instance.

<div class="ref-item" id="http-ClientStubCtrl-open_body_count"><a class="ref-name" href="#http-ClientStubCtrl-open_body_count">http.ClientStubCtrl.open_body_count</a></div>

```blood sig
fn http.ClientStubCtrl.open_body_count() -> u64
```

Number of response body handles currently open under this stub instance.

<div class="ref-item" id="http-ClientStubCtrl-request_count"><a class="ref-name" href="#http-ClientStubCtrl-request_count">http.ClientStubCtrl.request_count</a></div>

```blood sig
fn http.ClientStubCtrl.request_count() -> u64
```

Number of requests passed to `Client.open` since creation or `clear_requests`.

<div class="ref-item" id="http-ClientStubCtrl-requests"><a class="ref-name" href="#http-ClientStubCtrl-requests">http.ClientStubCtrl.requests</a></div>

```blood sig
fn http.ClientStubCtrl.requests() -> std.Vec<ClientRequest>
```

Returns cloned copies of all requests passed to `Client.open`, in call order.

<div class="ref-item" id="http-ClientStubCtrl-set_chunk_size"><a class="ref-name" href="#http-ClientStubCtrl-set_chunk_size">http.ClientStubCtrl.set_chunk_size</a></div>

```blood sig
fn http.ClientStubCtrl.set_chunk_size(bytes: u64)
```

Caps bytes returned per `read_body` call (`0` disables the cap).

<div class="ref-item" id="http-ClientStubCtrl-set_default_reply"><a class="ref-name" href="#http-ClientStubCtrl-set_default_reply">http.ClientStubCtrl.set_default_reply</a></div>

```blood sig
fn http.ClientStubCtrl.set_default_reply(reply: std.Option<StubReply>)
```

Sets or clears the fallback reply for unmatched valid URLs.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-ClientStubConfig-empty"><a class="ref-name" href="#http-ClientStubConfig-empty">http.ClientStubConfig.empty</a></div>

```blood sig
pub fn ClientStubConfig.empty() -> ClientStubConfig
```

An empty `ClientStubConfig` with no routes, unbounded chunk reads, and no default reply.

<div class="ref-item" id="http-ClientStubConfig-with_chunk_size"><a class="ref-name" href="#http-ClientStubConfig-with_chunk_size">http.ClientStubConfig.with_chunk_size</a></div>

```blood sig
pub fn ClientStubConfig.with_chunk_size(move config: ClientStubConfig, chunk_size: u64) -> ClientStubConfig
```

Sets the per-`read_body` chunk ceiling on `config` (`0` disables artificial chunking).

<div class="ref-item" id="http-ClientStubConfig-with_default_reply"><a class="ref-name" href="#http-ClientStubConfig-with_default_reply">http.ClientStubConfig.with_default_reply</a></div>

```blood sig
pub fn ClientStubConfig.with_default_reply(move config: ClientStubConfig, move reply: StubReply) -> ClientStubConfig
```

Sets the fallback reply used when no route matches in `config`.

<div class="ref-item" id="http-ClientStubConfig-with_route"><a class="ref-name" href="#http-ClientStubConfig-with_route">http.ClientStubConfig.with_route</a></div>

```blood sig
pub fn ClientStubConfig.with_route(move config: ClientStubConfig, move route: StubRoute) -> ClientStubConfig
```

Appends `route` to `config`.

<div class="ref-item" id="http-ClientStubCtrl-on"><a class="ref-name" href="#http-ClientStubCtrl-on">http.ClientStubCtrl.on</a></div>

```blood sig
pub fn ClientStubCtrl.on(method: Method, move matcher: StubMatch, status: u16, body: str) needs { ClientStubCtrl }
```

Registers a UTF-8 text route for `method` and `matcher`.

<div class="ref-item" id="http-ClientStubCtrl-on_bytes"><a class="ref-name" href="#http-ClientStubCtrl-on_bytes">http.ClientStubCtrl.on_bytes</a></div>

```blood sig
pub fn ClientStubCtrl.on_bytes(method: Method, move matcher: StubMatch, status: u16, move body: Vec<u8>) needs { ClientStubCtrl }
```

Registers a raw-byte route with empty headers for `method` and `matcher`.

<div class="ref-item" id="http-ClientStubCtrl-on_delete"><a class="ref-name" href="#http-ClientStubCtrl-on_delete">http.ClientStubCtrl.on_delete</a></div>

```blood sig
pub fn ClientStubCtrl.on_delete(path: str, status: u16, body: str) needs { ClientStubCtrl }
```

Registers an exact-path `DELETE` text route.

<div class="ref-item" id="http-ClientStubCtrl-on_error"><a class="ref-name" href="#http-ClientStubCtrl-on_error">http.ClientStubCtrl.on_error</a></div>

```blood sig
pub fn ClientStubCtrl.on_error(method: Method, move matcher: StubMatch, move kind: RequestError) needs { ClientStubCtrl }
```

Registers a route that fails `Client.open` with `kind`.

<div class="ref-item" id="http-ClientStubCtrl-on_get"><a class="ref-name" href="#http-ClientStubCtrl-on_get">http.ClientStubCtrl.on_get</a></div>

```blood sig
pub fn ClientStubCtrl.on_get(path: str, status: u16, body: str) needs { ClientStubCtrl }
```

Registers an exact-path `GET` text route.

<div class="ref-item" id="http-ClientStubCtrl-on_head"><a class="ref-name" href="#http-ClientStubCtrl-on_head">http.ClientStubCtrl.on_head</a></div>

```blood sig
pub fn ClientStubCtrl.on_head(path: str, status: u16) needs { ClientStubCtrl }
```

Registers an exact-path `HEAD` route with an empty body.

<div class="ref-item" id="http-ClientStubCtrl-on_json"><a class="ref-name" href="#http-ClientStubCtrl-on_json">http.ClientStubCtrl.on_json</a></div>

```blood sig
pub fn ClientStubCtrl.on_json<T: std.Json>(method: Method, path: str, status: u16, value: T) needs { ClientStubCtrl }
```

Registers an exact-path route for `method` with `value` JSON-encoded as the response body and
`Content-Type: application/json`.

<div class="ref-item" id="http-ClientStubCtrl-on_patch"><a class="ref-name" href="#http-ClientStubCtrl-on_patch">http.ClientStubCtrl.on_patch</a></div>

```blood sig
pub fn ClientStubCtrl.on_patch(path: str, status: u16, body: str) needs { ClientStubCtrl }
```

Registers an exact-path `PATCH` text route.

<div class="ref-item" id="http-ClientStubCtrl-on_post"><a class="ref-name" href="#http-ClientStubCtrl-on_post">http.ClientStubCtrl.on_post</a></div>

```blood sig
pub fn ClientStubCtrl.on_post(path: str, status: u16, body: str) needs { ClientStubCtrl }
```

Registers an exact-path `POST` text route.

<div class="ref-item" id="http-ClientStubCtrl-on_put"><a class="ref-name" href="#http-ClientStubCtrl-on_put">http.ClientStubCtrl.on_put</a></div>

```blood sig
pub fn ClientStubCtrl.on_put(path: str, status: u16, body: str) needs { ClientStubCtrl }
```

Registers an exact-path `PUT` text route.

<div class="ref-item" id="http-StubRoute-any"><a class="ref-name" href="#http-StubRoute-any">http.StubRoute.any</a></div>

```blood sig
pub fn StubRoute.any(move matcher: StubMatch, move reply: StubReply) -> StubRoute
```

Builds a `StubRoute` matching any HTTP method on `matcher`.

<div class="ref-item" id="http-StubRoute-err"><a class="ref-name" href="#http-StubRoute-err">http.StubRoute.err</a></div>

```blood sig
pub fn StubRoute.err(method: Method, move matcher: StubMatch, move kind: RequestError) -> StubRoute
```

Builds a `StubRoute` that fails `open` with `ClientError.Request` carrying `kind`.

<div class="ref-item" id="http-StubRoute-ok"><a class="ref-name" href="#http-StubRoute-ok">http.StubRoute.ok</a></div>

```blood sig
pub fn StubRoute.ok(method: Method, move matcher: StubMatch, status: u16, move headers: ClientHeaders, move body: Vec<u8>) -> StubRoute
```

Builds a `StubRoute` returning a raw-byte `StubReply.Ok` for `method` and `matcher`.

<div class="ref-item" id="http-StubRoute-text"><a class="ref-name" href="#http-StubRoute-text">http.StubRoute.text</a></div>

```blood sig
pub fn StubRoute.text(method: Method, move matcher: StubMatch, status: u16, body: str) -> StubRoute
```

Builds a `StubRoute` returning a UTF-8 text `StubReply.Ok` with empty headers.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_ClientStubConfig">std.Eq for http.ClientStubConfig</code> <code id="http-Eq_for_StubMatch">std.Eq for http.StubMatch</code> <code id="http-Eq_for_StubReply">std.Eq for http.StubReply</code> <code id="http-Eq_for_StubRoute">std.Eq for http.StubRoute</code></p>


## pkg/http/client/ws_client.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-WsClient"><a class="ref-name" href="#http-WsClient">http.WsClient</a></div>

```blood sig
pub struct http.WsClient
```

Pure sans-I/O RFC 6455 WebSocket client.

The caller feeds incoming bytes via `receive` (and `on_eof` on transport EOF), masks any
queued protocol control replies with a fresh 4-byte key per frame via `has_pending_reply`
and `encode_next_reply`, and drains outgoing bytes via `has_tx` / `tx_view` / `consume_tx`.

<div class="ref-item" id="http-WsClientConfig"><a class="ref-name" href="#http-WsClientConfig">http.WsClientConfig</a></div>

```blood sig
pub struct http.WsClientConfig { max_frame_bytes: u64, max_message_bytes: u64, max_header_bytes: u64, auto_pong: bool }
```

Bounds and behavior knobs for the pure sans-I/O `WsClient`.

- `max_frame_bytes: u64`: Maximum incoming payload length for a single data frame (default 1 MiB). Control frames are always bounded by RFC 6455's 125-byte limit regardless of this setting.
- `max_message_bytes: u64`: Maximum total incoming payload length for a reassembled message (default 4 MiB).
- `max_header_bytes: u64`: Maximum byte length of the HTTP/1.1 101 response head including `\r\n\r\n` (default 16 KiB).
- `auto_pong: bool`: Automatically queue an unmasked Pong reply when a Ping arrives while `Open` or `Closing` (default `true`), coalescing queued replies to the latest Ping payload (RFC 6455 §5.5.3).

<div class="ref-item" id="http-WsConn"><a class="ref-name" href="#http-WsConn">http.WsConn</a></div>

```blood sig
pub struct http.WsConn
```

Structurally linear live WebSocket client connection over `http.Socket` (plain TCP or
TLS 1.3). Must be consumed on every path via `WsConn.close` or `WsConn.abort`.

<div class="ref-item" id="http-WsDialConfig"><a class="ref-name" href="#http-WsDialConfig">http.WsDialConfig</a></div>

```blood sig
pub struct http.WsDialConfig { allow_insecure: bool, allow_private_ips: bool, connect_timeout_ms: u64, client: WsClientConfig }
```

Transport policy and timeouts for `WsConn.connect` with fail-closed defaults matching
`ClientFetchConfig`.

- `allow_insecure: bool`: Permits cleartext `ws://` connections when `true` (`false` fails `FetchError.Insecure`).
- `allow_private_ips: bool`: Permits dialing non-global RFC 6890 addresses when `true`.
- `connect_timeout_ms: u64`: TCP dial, TLS handshake, and HTTP 101 upgrade timeout in milliseconds. Does not bound synchronous DNS lookup performed by `HostLookup`.
- `client: WsClientConfig`: Protocol bounds passed to the underlying sans-I/O `WsClient`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-WsClose"><a class="ref-name" href="#http-WsClose">http.WsClose</a></div>

```blood sig
pub enum http.WsClose { NoStatus, Status { code: u16, reason: str } }
```

RFC 6455 §5.5.1 / §7.4 Close payload: either empty (`NoStatus`, local pseudo-code 1005 on
receipt) or a wire-valid status code and UTF-8 reason string (encoded length
`2 + reason.len() <= 125`).

Reserved and local-only pseudo-codes (`1004`, `1005`, `1006`, `1015`) cannot be sent on the
wire and are rejected by `WsClose.is_valid_send_code`, `WsClose.try_new`, and `WsClient.close`.

<div class="ref-item" id="http-WsClosed"><a class="ref-name" href="#http-WsClosed">http.WsClosed</a></div>

```blood sig
pub enum http.WsClosed { Clean (WsClose), Abnormal }
```

How a WebSocket connection closed: either via a peer Close control frame (`Clean`, where
`WsClose.NoStatus` represents RFC 6455 pseudo-code 1005) or an unexpected transport EOF
without a peer Close frame (`Abnormal`, RFC 6455 pseudo-code 1006).

<div class="ref-item" id="http-WsConnError"><a class="ref-name" href="#http-WsConnError">http.WsConnError</a></div>

```blood sig
pub enum http.WsConnError { Protocol (WsError), Transport (FetchError) }
```

Errors produced by the live `WsConn` shell.

<div class="ref-item" id="http-WsError"><a class="ref-name" href="#http-WsError">http.WsError</a></div>

```blood sig
pub enum http.WsError { BadUrl { url: str }, BadHeader { why: str }, BadUpgrade { status: u16, why: str }, BadAcceptKey, HeaderTooLarge { len: u64, max: u64 }, MaskedServerFrame, FragmentedControl, ControlTooLarge { len: u64 }, UnexpectedContinuation, InterleavedDataFrame, InvalidUtf8, TooLarge { len: u64, max: u64 }, MalformedFrame, InvalidState }
```

Protocol and validation failures surfaced by `WsClient` and `ws_parse_url`.

<div class="ref-item" id="http-WsEvent"><a class="ref-name" href="#http-WsEvent">http.WsEvent</a></div>

```blood sig
pub enum http.WsEvent { Opened { protocol: std.Option<str> }, Message (WsMessage), Ping (std.Vec<u8>), Pong (std.Vec<u8>), Closed (WsClosed) }
```

One event emitted by `WsClient.receive` or `WsClient.on_eof`.

<div class="ref-item" id="http-WsMessage"><a class="ref-name" href="#http-WsMessage">http.WsMessage</a></div>

```blood sig
pub enum http.WsMessage { Text (str), Binary (std.Vec<u8>) }
```

One complete decoded WebSocket data message (after fragment reassembly and, for `Text`,
strict UTF-8 validation).

<div class="ref-item" id="http-WsPhase"><a class="ref-name" href="#http-WsPhase">http.WsPhase</a></div>

```blood sig
pub enum http.WsPhase { Handshaking, Open, Closing, Closed }
```

Externally observable lifecycle phase of a WebSocket client connection.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-WS_CLOSE_GOING_AWAY"><a class="ref-name" href="#http-WS_CLOSE_GOING_AWAY">http.WS_CLOSE_GOING_AWAY</a></div>

```blood sig
pub const WS_CLOSE_GOING_AWAY: u16
```

Endpoint is going away (RFC 6455 §7.4.1).

<div class="ref-item" id="http-WS_CLOSE_INTERNAL_ERROR"><a class="ref-name" href="#http-WS_CLOSE_INTERNAL_ERROR">http.WS_CLOSE_INTERNAL_ERROR</a></div>

```blood sig
pub const WS_CLOSE_INTERNAL_ERROR: u16
```

Unexpected server condition (RFC 6455 §7.4.1).

<div class="ref-item" id="http-WS_CLOSE_INVALID_PAYLOAD"><a class="ref-name" href="#http-WS_CLOSE_INVALID_PAYLOAD">http.WS_CLOSE_INVALID_PAYLOAD</a></div>

```blood sig
pub const WS_CLOSE_INVALID_PAYLOAD: u16
```

Inconsistent message payload, such as invalid UTF-8 (RFC 6455 §7.4.1).

<div class="ref-item" id="http-WS_CLOSE_MESSAGE_TOO_BIG"><a class="ref-name" href="#http-WS_CLOSE_MESSAGE_TOO_BIG">http.WS_CLOSE_MESSAGE_TOO_BIG</a></div>

```blood sig
pub const WS_CLOSE_MESSAGE_TOO_BIG: u16
```

Message too big to process (RFC 6455 §7.4.1).

<div class="ref-item" id="http-WS_CLOSE_NORMAL"><a class="ref-name" href="#http-WS_CLOSE_NORMAL">http.WS_CLOSE_NORMAL</a></div>

```blood sig
pub const WS_CLOSE_NORMAL: u16
```

Normal closure (RFC 6455 §7.4.1).

<div class="ref-item" id="http-WS_CLOSE_POLICY_VIOLATION"><a class="ref-name" href="#http-WS_CLOSE_POLICY_VIOLATION">http.WS_CLOSE_POLICY_VIOLATION</a></div>

```blood sig
pub const WS_CLOSE_POLICY_VIOLATION: u16
```

Policy violation (RFC 6455 §7.4.1).

<div class="ref-item" id="http-WS_CLOSE_PROTOCOL_ERROR"><a class="ref-name" href="#http-WS_CLOSE_PROTOCOL_ERROR">http.WS_CLOSE_PROTOCOL_ERROR</a></div>

```blood sig
pub const WS_CLOSE_PROTOCOL_ERROR: u16
```

Protocol error (RFC 6455 §7.4.1).

<div class="ref-item" id="http-WS_CLOSE_UNSUPPORTED_DATA"><a class="ref-name" href="#http-WS_CLOSE_UNSUPPORTED_DATA">http.WS_CLOSE_UNSUPPORTED_DATA</a></div>

```blood sig
pub const WS_CLOSE_UNSUPPORTED_DATA: u16
```

Unsupported data type received (RFC 6455 §7.4.1).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-ws_parse_url"><a class="ref-name" href="#http-ws_parse_url">http.ws_parse_url</a></div>

```blood sig
pub fn http.ws_parse_url(url: str) -> http.Url fails { WsError }
```

Parses a `ws://` or `wss://` URI (RFC 6455 §3) into an `http.Url` (`Scheme.Http` /
`Scheme.Https`, default ports `80` / `443`), rejecting userinfo, `#` fragments, port `0`,
and invalid hosts or targets.

<div class="ref-item" id="http-WsClient-close"><a class="ref-name" href="#http-WsClient-close">http.WsClient.close</a></div>

```blood sig
pub fn WsClient.close(mut c: WsClient, close: WsClose, mask: [u8; 4]) fails { WsError }
```

Initiates the RFC 6455 closing handshake by queuing a masked Close frame and moving from
`Open` to `Closing`. Fails `InvalidState` unless `Open`, `MalformedFrame` for invalid close
codes, or `ControlTooLarge` when `2 + reason.len() > 125`.

<div class="ref-item" id="http-WsClient-close_into"><a class="ref-name" href="#http-WsClient-close_into">http.WsClient.close_into</a></div>

```blood sig
pub fn WsClient.close_into(mut c: WsClient, close: WsClose, mask: [u8; 4], mut scratch: std.bytes.Bytes) fails { WsError }
```

Initiates the RFC 6455 closing handshake by appending a masked Close frame into `scratch`
and moving from `Open` to `Closing`. Callers must drain `c`'s queued bytes (until
`!c.has_tx()`) before transmitting `scratch` directly (or append all of `scratch` via
`push_unsent_tx` if queued bytes remain) so the Close frame does not overtake earlier
queued frames, and pass any unwritten tail back to `push_unsent_tx`. Fails `InvalidState`
unless `Open`, `MalformedFrame` for invalid close codes, or `ControlTooLarge` when
`2 + reason.len() > 125`.

<div class="ref-item" id="http-WsClient-closed"><a class="ref-name" href="#http-WsClient-closed">http.WsClient.closed</a></div>

```blood sig
pub fn WsClient.closed() -> WsClient
```

Returns a closed `WsClient` placeholder with no heap allocations.

<div class="ref-item" id="http-WsClient-connect"><a class="ref-name" href="#http-WsClient-connect">http.WsClient.connect</a></div>

```blood sig
pub fn WsClient.connect(host: str, target: str, nonce: [u8; 16], extra_headers: [(str, str)], protocol: Option<str>, config: WsClientConfig) -> WsClient fails { WsError }
```

Starts a new RFC 6455 client handshake and writes the HTTP/1.1 `GET` upgrade request into
the outgoing buffer.

Validates `host`, `target`, `protocol`, and every entry in `extra_headers` against CR/LF,
NUL, control-byte injection, and reserved WebSocket handshake header collisions. `nonce`
must come from a cryptographic RNG on live connections (RFC 6455 §4.1).

<div class="ref-item" id="http-WsClient-connect_into"><a class="ref-name" href="#http-WsClient-connect_into">http.WsClient.connect_into</a></div>

```blood sig
pub fn WsClient.connect_into(host: str, target: str, nonce: [u8; 16], extra_headers: [(str, str)], protocol: Option<str>, config: WsClientConfig, mut scratch: std.bytes.Bytes) -> WsClient fails { WsError }
```

Starts a new RFC 6455 client handshake and appends the HTTP/1.1 `GET` upgrade request
into `scratch` without allocating a per-client `tx` buffer.

Validates `host`, `target`, `protocol`, and every entry in `extra_headers` before writing
any bytes to `scratch`. Callers that write directly from `scratch` should save any unsent
tail with `push_unsent_tx`. `nonce` must come from a cryptographic RNG on live connections
(RFC 6455 §4.1).

<div class="ref-item" id="http-WsClient-consume_tx"><a class="ref-name" href="#http-WsClient-consume_tx">http.WsClient.consume_tx</a></div>

```blood sig
pub fn WsClient.consume_tx(mut c: WsClient, n: u64)
```

Marks `n` leading bytes of `tx_view` as written, releasing the internal buffer when drained
or compacting it once at least half consumed. Values larger than the pending length are clamped.

<div class="ref-item" id="http-WsClient-encode_next_reply"><a class="ref-name" href="#http-WsClient-encode_next_reply">http.WsClient.encode_next_reply</a></div>

```blood sig
pub fn WsClient.encode_next_reply(mut c: WsClient, mask: [u8; 4]) -> bool
```

Encodes the next queued protocol control reply (Pong before Close) masked with `mask`
into the outgoing buffer. Returns `true` if a frame was encoded, or `false` when none is
pending. Callers must supply a fresh cryptographic 4-byte mask per call (RFC 6455 §5.3).

<div class="ref-item" id="http-WsClient-has_pending_reply"><a class="ref-name" href="#http-WsClient-has_pending_reply">http.WsClient.has_pending_reply</a></div>

```blood sig
pub fn WsClient.has_pending_reply(c: WsClient) -> bool
```

Whether `c` has a queued protocol control reply (at most one coalesced auto-Pong and at
most one Close) waiting for a fresh masking key via `encode_next_reply`.

<div class="ref-item" id="http-WsClient-has_tx"><a class="ref-name" href="#http-WsClient-has_tx">http.WsClient.has_tx</a></div>

```blood sig
pub fn WsClient.has_tx(c: WsClient) -> bool
```

Whether `c` has unconsumed outgoing bytes waiting to be written to the transport.

<div class="ref-item" id="http-WsClient-on_eof"><a class="ref-name" href="#http-WsClient-on_eof">http.WsClient.on_eof</a></div>

```blood sig
pub fn WsClient.on_eof(mut c: WsClient, mut events: Vec<WsEvent>)
```

Notifies `c` that the underlying transport reached EOF without a peer Close frame,
transitioning to `Closed` and emitting `WsEvent.Closed(WsClosed.Abnormal)` if not already
closed (RFC 6455 §7.2.1, pseudo-code 1006).

<div class="ref-item" id="http-WsClient-phase"><a class="ref-name" href="#http-WsClient-phase">http.WsClient.phase</a></div>

```blood sig
pub fn WsClient.phase(c: WsClient) -> WsPhase
```

Current lifecycle phase of `c`.

<div class="ref-item" id="http-WsClient-push_unsent_tx"><a class="ref-name" href="#http-WsClient-push_unsent_tx">http.WsClient.push_unsent_tx</a></div>

```blood sig
pub fn WsClient.push_unsent_tx(mut c: WsClient, tail: [u8])
```

Appends unsent outgoing wire bytes (such as the unwritten tail after flushing a caller
scratch buffer populated by `connect_into`, `send_text_into`, or `close_into`) to `c`'s
outgoing queue. Appends unconditionally regardless of `c.phase` (including `Closing` and
`Closed`) so callers can spill an already-encoded tail such as a `close_into` frame; do not
push new post-close bytes once closed.

<div class="ref-item" id="http-WsClient-receive"><a class="ref-name" href="#http-WsClient-receive">http.WsClient.receive</a></div>

```blood sig
pub fn WsClient.receive(mut c: WsClient, data: [u8], mut events: Vec<WsEvent>) fails { WsError }
```

Feeds incoming transport bytes into `c`, appending decoded events to `events`.

While `Handshaking`, buffers until `\r\n\r\n`, validates the `101 Switching Protocols`
response, emits `WsEvent.Opened`, and immediately decodes any coalesced trailing frames.
When `c`'s receive buffer is empty, bytes are parsed directly from `data` and only an
unconsumed incomplete tail is copied into `c`. While `Open` or `Closing`, queues unmasked
protocol control replies (at most one coalesced auto-Pong when `auto_pong` is enabled, plus
while `Open` at most one Close echo or RFC 6455 §7.1.7 error Close) for the caller to mask
with fresh keys via `encode_next_reply`. Transitions to `Closed` on any fatal protocol error
or completed Close, preserving events already appended to `events` prior to the failing frame.

<div class="ref-item" id="http-WsClient-send_binary"><a class="ref-name" href="#http-WsClient-send_binary">http.WsClient.send_binary</a></div>

```blood sig
pub fn WsClient.send_binary(mut c: WsClient, data: [u8], mask: [u8; 4]) fails { WsError }
```

Queues a masked Binary frame containing `data`. Fails `InvalidState` unless `Open`.

<div class="ref-item" id="http-WsClient-send_ping"><a class="ref-name" href="#http-WsClient-send_ping">http.WsClient.send_ping</a></div>

```blood sig
pub fn WsClient.send_ping(mut c: WsClient, data: [u8], mask: [u8; 4]) fails { WsError }
```

Queues a masked Ping control frame (`data.len() <= 125`). Fails `InvalidState` unless `Open`.

<div class="ref-item" id="http-WsClient-send_pong"><a class="ref-name" href="#http-WsClient-send_pong">http.WsClient.send_pong</a></div>

```blood sig
pub fn WsClient.send_pong(mut c: WsClient, data: [u8], mask: [u8; 4]) fails { WsError }
```

Queues a masked Pong control frame (`data.len() <= 125`). Allowed while `Open` or
`Closing` (RFC 6455 §5.5.2); fails `InvalidState` otherwise.

<div class="ref-item" id="http-WsClient-send_text"><a class="ref-name" href="#http-WsClient-send_text">http.WsClient.send_text</a></div>

```blood sig
pub fn WsClient.send_text(mut c: WsClient, text: str, mask: [u8; 4]) fails { WsError }
```

Queues a masked Text frame containing `text`. Fails `InvalidState` unless `Open`.

<div class="ref-item" id="http-WsClient-send_text_into"><a class="ref-name" href="#http-WsClient-send_text_into">http.WsClient.send_text_into</a></div>

```blood sig
pub fn WsClient.send_text_into(c: WsClient, text: str, mask: [u8; 4], mut scratch: std.bytes.Bytes) fails { WsError }
```

Appends a masked Text frame containing `text` into `scratch` without touching `c`'s
outgoing queue. Callers must drain `c`'s queued bytes (until `!c.has_tx()`) before
transmitting `scratch` directly (or append all of `scratch` via `push_unsent_tx` if queued
bytes remain) so frames stay in wire order, and pass any unwritten tail back to
`push_unsent_tx`. Fails `InvalidState` unless `Open`.

<div class="ref-item" id="http-WsClient-tx_view"><a class="ref-name" href="#http-WsClient-tx_view">http.WsClient.tx_view</a></div>

```blood sig
pub fn WsClient.tx_view(c: WsClient) -> [u8] from { c }
```

Unconsumed outgoing bytes queued by `c`.

<div class="ref-item" id="http-WsClose-is_valid_send_code"><a class="ref-name" href="#http-WsClose-is_valid_send_code">http.WsClose.is_valid_send_code</a></div>

```blood sig
pub fn WsClose.is_valid_send_code(code: u16) -> bool
```

Whether `code` may be transmitted on the wire in a Close frame (RFC 6455 §7.4.1–§7.4.2
plus IANA-registered 1012–1014, matching `ws_decode_frame`).

Rejects reserved/pseudo-codes such as `1004`, `1005`, `1006`, `1015`, `< 1000`, `>= 5000`,
and unassigned `1016..=2999`.

<div class="ref-item" id="http-WsClose-normal"><a class="ref-name" href="#http-WsClose-normal">http.WsClose.normal</a></div>

```blood sig
pub fn WsClose.normal() -> WsClose
```

Normal closure (`1000`, empty reason).

<div class="ref-item" id="http-WsClose-try_new"><a class="ref-name" href="#http-WsClose-try_new">http.WsClose.try_new</a></div>

```blood sig
pub fn WsClose.try_new(code: u16, reason: str) -> WsClose fails { WsError }
```

Constructs a validated `WsClose.Status`, failing `MalformedFrame` for unsendable status
codes (such as `1004`, `1005`, `1006`, `1015`) or `ControlTooLarge` when
`2 + reason.len() > 125`.

<div class="ref-item" id="http-WsConn-abort"><a class="ref-name" href="#http-WsConn-abort">http.WsConn.abort</a></div>

```blood sig
pub fn WsConn.abort(move c: WsConn) needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

Consumes `c` and closes the underlying socket immediately without sending a Close frame,
flushing pending writes, or waiting for TLS `close_notify`.

<div class="ref-item" id="http-WsConn-close"><a class="ref-name" href="#http-WsConn-close">http.WsConn.close</a></div>

```blood sig
pub fn WsConn.close(move c: WsConn, close: WsClose, timeout_ms: u64) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random }
```

Consumes `c` and performs a graceful RFC 6455 closing handshake bounded by `timeout_ms`.

If `c` is poisoned, skips all flushing and aborts the socket immediately. Otherwise flushes
any pending control replies, sends a masked `close` frame if still `Open` (falling back to
`WsClose.normal()` when `close` carries an unsendable code or a reason exceeding 123 bytes so
the linear socket can always be consumed cleanly; validate upfront with `WsClose.try_new`),
and drains incoming frames until the peer's Close frame arrives, EOF, error, or `timeout_ms`
expires. Closes the socket cleanly (including TLS `close_notify`) only when the handshake
finishes without flush failure, error, or timeout; aborts immediately otherwise.

<div class="ref-item" id="http-WsConn-connect"><a class="ref-name" href="#http-WsConn-connect">http.WsConn.connect</a></div>

```blood sig
pub fn WsConn.connect(url: str, extra_headers: [(str, str)], protocol: Option<str>, config: WsDialConfig) -> WsConn needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random, std.sys.TlsRoots, HostLookup } fails { WsConnError }
```

Dials a `ws://` or `wss://` endpoint, loading system TLS roots via `std.sys.TlsRoots`
only when the URL scheme is `wss://`.

<div class="ref-item" id="http-WsConn-connect_with_roots"><a class="ref-name" href="#http-WsConn-connect_with_roots">http.WsConn.connect_with_roots</a></div>

```blood sig
pub fn WsConn.connect_with_roots(url: str, extra_headers: [(str, str)], protocol: Option<str>, config: WsDialConfig, roots: tls.TrustStore) -> WsConn needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random, HostLookup } fails { WsConnError }
```

Dials a `ws://` or `wss://` endpoint using an explicit TLS trust store (for `wss://`;
ignored for `ws://`) and completes the RFC 6455 upgrade handshake.

<div class="ref-item" id="http-WsConn-from_socket"><a class="ref-name" href="#http-WsConn-from_socket">http.WsConn.from_socket</a></div>

```blood sig
pub fn WsConn.from_socket(move sock: Socket, move client: WsClient, deadline: u64) -> WsConn needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random } fails { WsConnError }
```

Completes a WebSocket client handshake over an already-connected `Socket`, taking ownership
of `sock` on all paths (closing it immediately on failure).

<div class="ref-item" id="http-WsConn-is_tls"><a class="ref-name" href="#http-WsConn-is_tls">http.WsConn.is_tls</a></div>

```blood sig
pub fn WsConn.is_tls(c: WsConn) -> bool
```

Whether `c` runs over TLS 1.3 (`wss://`).

<div class="ref-item" id="http-WsConn-next_event"><a class="ref-name" href="#http-WsConn-next_event">http.WsConn.next_event</a></div>

```blood sig
pub fn WsConn.next_event(mut c: WsConn, deadline: u64) -> Option<WsEvent> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random } fails { WsConnError }
```

Returns the next WebSocket event before `deadline`, encoding each queued automatic Pong or
Close reply with a fresh masking key and flushing it.

Once bytes are read, automatic Pong/Close reply flushes receive at least 5 seconds from
when the read completed (or `deadline` if longer) so short polling deadlines never poison
the connection on an incoming Ping or Close.

Events already decoded from a socket read are always yielded before any protocol, RNG, or
flush error from that same read is surfaced. Returns `None` once the connection is closed
(and not poisoned) and all queued events and errors have been drained; fails
`WsError.InvalidState` on further calls after a poisoned connection is drained.

<div class="ref-item" id="http-WsConn-phase"><a class="ref-name" href="#http-WsConn-phase">http.WsConn.phase</a></div>

```blood sig
pub fn WsConn.phase(c: WsConn) -> WsPhase
```

Current lifecycle phase of `c` (always `WsPhase.Closed` once poisoned).

<div class="ref-item" id="http-WsConn-protocol_cloned"><a class="ref-name" href="#http-WsConn-protocol_cloned">http.WsConn.protocol_cloned</a></div>

```blood sig
pub fn WsConn.protocol_cloned(c: WsConn) -> Option<str>
```

Returns an owned clone of the `Sec-WebSocket-Protocol` selected by the server during the
handshake, or `None` when none was negotiated.

<div class="ref-item" id="http-WsConn-send_binary"><a class="ref-name" href="#http-WsConn-send_binary">http.WsConn.send_binary</a></div>

```blood sig
pub fn WsConn.send_binary(mut c: WsConn, data: [u8], deadline: u64) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random } fails { WsConnError }
```

Sends a masked Binary message and flushes it before `deadline`. Poisons `c` on flush failure.

<div class="ref-item" id="http-WsConn-send_ping"><a class="ref-name" href="#http-WsConn-send_ping">http.WsConn.send_ping</a></div>

```blood sig
pub fn WsConn.send_ping(mut c: WsConn, data: [u8], deadline: u64) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random } fails { WsConnError }
```

Sends a masked Ping frame (`data.len() <= 125`) and flushes it before `deadline`. Poisons `c`
on flush failure.

<div class="ref-item" id="http-WsConn-send_pong"><a class="ref-name" href="#http-WsConn-send_pong">http.WsConn.send_pong</a></div>

```blood sig
pub fn WsConn.send_pong(mut c: WsConn, data: [u8], deadline: u64) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random } fails { WsConnError }
```

Sends a masked Pong frame (`data.len() <= 125`) and flushes it before `deadline`. Allowed
while `Open` or `Closing` (RFC 6455 §5.5.2). Poisons `c` on flush failure.

<div class="ref-item" id="http-WsConn-send_text"><a class="ref-name" href="#http-WsConn-send_text">http.WsConn.send_text</a></div>

```blood sig
pub fn WsConn.send_text(mut c: WsConn, text: str, deadline: u64) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random } fails { WsConnError }
```

Sends a masked Text message and flushes it before `deadline`. Poisons `c` on flush failure.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_WsClientConfig">std.Eq for http.WsClientConfig</code> <code id="http-Eq_for_WsClose">std.Eq for http.WsClose</code> <code id="http-Eq_for_WsClosed">std.Eq for http.WsClosed</code> <code id="http-Eq_for_WsConnState">std.Eq for http.WsConnState</code> <code id="http-Eq_for_WsDataKind">std.Eq for http.WsDataKind</code> <code id="http-Eq_for_WsDialConfig">std.Eq for http.WsDialConfig</code> <code id="http-Eq_for_WsError">std.Eq for http.WsError</code> <code id="http-Eq_for_WsEvent">std.Eq for http.WsEvent</code> <code id="http-Eq_for_WsMessage">std.Eq for http.WsMessage</code> <code id="http-Eq_for_WsPhase">std.Eq for http.WsPhase</code> <code id="http-Show_for_http_WsConnError">std.Show for http.WsConnError</code> <code id="http-Show_for_WsClientConfig">std.Show for http.WsClientConfig</code> <code id="http-Show_for_WsClose">std.Show for http.WsClose</code> <code id="http-Show_for_WsClosed">std.Show for http.WsClosed</code> <code id="http-Show_for_WsConnState">std.Show for http.WsConnState</code> <code id="http-Show_for_WsDataKind">std.Show for http.WsDataKind</code> <code id="http-Show_for_WsDialConfig">std.Show for http.WsDialConfig</code> <code id="http-Show_for_WsError">std.Show for http.WsError</code> <code id="http-Show_for_WsEvent">std.Show for http.WsEvent</code> <code id="http-Show_for_WsMessage">std.Show for http.WsMessage</code> <code id="http-Show_for_WsPhase">std.Show for http.WsPhase</code></p>


## pkg/http/date.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-parse_date"><a class="ref-name" href="#http-parse_date">http.parse_date</a></div>

```blood sig
pub fn http.parse_date(s: str) -> Option<std.time.Timestamp>
```

Parses an RFC 9110 §5.6.7 HTTP-date value without reading an ambient clock.

Equivalent to [`http.parse_date_at`](pkg-http.html#http-parse_date_at) anchored at `2019-12-31T23:59:59Z`, so two-digit
RFC 850 years map `70..=99` to `1970..=1999` and `00..=69` to `2000..=2069` (matching
RFC 6265 §5.1.1; a `31-Dec-69 23:59:60` leap second exceeds the cutoff and resolves to `1969`).
Call [`http.parse_date_at`](pkg-http.html#http-parse_date_at) to apply RFC 9110's sliding 50-year window to a
caller-supplied reference timestamp.

<div class="ref-item" id="http-parse_date_at"><a class="ref-name" href="#http-parse_date_at">http.parse_date_at</a></div>

```blood sig
pub fn http.parse_date_at(s: str, now: std.time.Timestamp) -> Option<std.time.Timestamp>
```

Parses an RFC 9110 §5.6.7 HTTP-date value (IMF-fixdate, RFC 850 `obs-date`, or ANSI C
`asctime()`), resolving two-digit RFC 850 years relative to `now` per RFC 9110's 50-year
cutoff: a candidate timestamp strictly more than 50 calendar years after `now` (Feb 29
clamped to Feb 28) maps to the prior century.

Enforces exact ASCII digits, single ASCII spaces (double space before a single-digit day in
`asctime()`), case-sensitive English day/month names and `GMT`, no leading or trailing
whitespace or junk, valid proleptic Gregorian dates (including leap years), and matching
weekday. Consistent with [`std.time.parse_rfc3339`](std-time.html#std-time-parse_rfc3339), a UTC month-end `23:59:60` leap second
maps to the following second, and timestamps outside `std.time.Timestamp`'s range
(`1677-09-21 00:12:44`..`2262-04-11 23:47:16` GMT) return `.None`.


## pkg/http/encode.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-encode_chunk"><a class="ref-name" href="#http-encode_chunk">http.encode_chunk</a></div>

```blood sig
pub fn encode_chunk(mut out: std.bytes.Bytes, data: [u8])
```

<div class="ref-item" id="http-encode_final_chunk"><a class="ref-name" href="#http-encode_final_chunk">http.encode_final_chunk</a></div>

```blood sig
pub fn encode_final_chunk(mut out: std.bytes.Bytes)
```

Appends the terminating HTTP/1.1 zero-length chunk (`0\r\n\r\n`, RFC 9112 §7.1) with no
trailers into `out`. Performs zero heap allocations when `out` has at least 5 bytes of
spare capacity. Use `finish_chunks` when writing through a `ChunkWriter` or emitting
validated trailers.

<div class="ref-item" id="http-format_sse_event"><a class="ref-name" href="#http-format_sse_event">http.format_sse_event</a></div>

```blood sig
pub fn format_sse_event(event: Option<str>, id: Option<str>, data: str, retry_ms: Option<u64>) -> str
```

Formats one WHATWG §9.2.6 Server-Sent Event frame into a new `str` via `write_sse_event`.

<div class="ref-item" id="http-write_sse_event"><a class="ref-name" href="#http-write_sse_event">http.write_sse_event</a></div>

```blood sig
pub fn write_sse_event(mut out: std.bytes.Bytes, event: Option<str>, id: Option<str>, data: str, retry_ms: Option<u64>)
```

Appends one WHATWG §9.2.6 Server-Sent Event frame to `out`, ending with the dispatching
blank line (`\n`).

- `event`: emitted as `event: <value>\n` when `Some` and non-empty.
- `id`: emitted as `id: <value>\n` when `Some` (including `Some("")` to reset the client's
  last event ID buffer; pass `None` to omit `id`). Values containing NUL are written verbatim
  and ignored by compliant clients such as `SseParser`.
- `retry_ms`: emitted as `retry: <ms>\n` when `Some`.
- `data`: split on `\r\n`, `\r`, and `\n` so every line is prefixed with `data: `.

Any CR or LF in `event` or `id` is replaced with an ASCII space (matching `sse_event`)
so a field value can never inject a new SSE field. Performs zero heap allocations when
`out` has enough spare capacity.


## pkg/http/form.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-Cookie"><a class="ref-name" href="#http-Cookie">http.Cookie</a></div>

```blood sig
pub struct Cookie
```

Cookie helpers grouped under `http.Cookie`.

<div class="ref-item" id="http-CookieOptions"><a class="ref-name" href="#http-CookieOptions">http.CookieOptions</a></div>

```blood sig
pub struct http.CookieOptions { http_only: bool, secure: bool, same_site: SameSite, path: str, max_age: std.Option<u64> }
```

How `Cookie.format` writes a cookie: `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, no `Max-Age`.

<div class="ref-item" id="http-Form"><a class="ref-name" href="#http-Form">http.Form</a></div>

```blood sig
pub struct Form
```

Form-body decoding helpers grouped under `http.Form`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-SameSite"><a class="ref-name" href="#http-SameSite">http.SameSite</a></div>

```blood sig
pub enum http.SameSite { Strict, Lax, None }
```

The `SameSite` cookie attribute (RFC 6265bis §4.1.2.7).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-Cookie-format"><a class="ref-name" href="#http-Cookie-format">http.Cookie.format</a></div>

```blood sig
pub fn http.Cookie.format(name: view str, value: view str, attrs: http.CookieOptions) -> Option<str>
```

`name=value` as a `Set-Cookie` value with `attrs`' attributes, or `None` when the name, value
or path is not one RFC 6265 allows (a `;`, CR or LF in any of them refuses the cookie, never
an injected attribute or header line), or when `attrs.same_site` is `SameSite.None` without
`attrs.secure` (RFC 6265bis §4.1.2.7).

<div class="ref-item" id="http-Cookie-get"><a class="ref-name" href="#http-Cookie-get">http.Cookie.get</a></div>

```blood sig
pub fn http.Cookie.get(header: view str, name: view str) -> Option<str>
```

The value of cookie `name` in a `Cookie` header (`a=1; sid=abc`), trimmed and unquoted
(RFC 6265 §5.4), or `None`.

<div class="ref-item" id="http-Cookie-sign"><a class="ref-name" href="#http-Cookie-sign">http.Cookie.sign</a></div>

```blood sig
pub fn http.Cookie.sign(secret: [u8], payload: view str) -> str
```

`payload` signed for a session cookie: its hex, a `.`, then a keyed BLAKE3 tag over its
bytes as 64 hex digits, the key derived from `secret`. That is `cookie-octet` text, so it is
a `Set-Cookie` value as it stands. An empty `secret` gives `""`: no one can guess such a key.

<div class="ref-item" id="http-Cookie-verify"><a class="ref-name" href="#http-Cookie-verify">http.Cookie.verify</a></div>

```blood sig
pub fn http.Cookie.verify(secret: [u8], signed: view str) -> Option<str>
```

The payload `Cookie.sign` signed into `signed`, or `None` when the tag does not match under
`secret` or the text is not valid hex of the expected shape: a changed decoded byte, length, or secret answers `None` (hex decoding accepts either case).

<div class="ref-item" id="http-Form-get_cloned"><a class="ref-name" href="#http-Form-get_cloned">http.Form.get_cloned</a></div>

```blood sig
pub fn http.Form.get_cloned(pairs: [(str, str)], key: str) -> Option<str>
```

The value of the first field named `key` in `Form.parse`'s `pairs`, or `None`, cloned from
`Form.get_view`'s view. `pairs` is borrowed, not consumed, so one parse answers any number of
`Form.get_cloned` and `Form.get_view` calls.

<div class="ref-item" id="http-Form-get_view"><a class="ref-name" href="#http-Form-get_view">http.Form.get_view</a></div>

```blood sig
pub fn http.Form.get_view(pairs: [(str, str)], key: str) -> Option<view str>
```

The value of the first field named `key` in `pairs` (`Form.parse`'s output), as a view
into `pairs`, or `None`: zero-copy, borrowing `pairs` and cloning nothing.

<div class="ref-item" id="http-Form-parse"><a class="ref-name" href="#http-Form-parse">http.Form.parse</a></div>

```blood sig
pub fn http.Form.parse(body: view str) -> Vec<(str, str)>
```

The decoded `(key, value)` fields of an `application/x-www-form-urlencoded` body: `+` is a
space and `%XX` its byte, an empty field is skipped, no `=` is an empty value, and a field
whose escapes are malformed or not UTF-8 is kept exactly as sent.

<div class="ref-item" id="http-internal-cookie_value_first_invalid"><a class="ref-name" href="#http-internal-cookie_value_first_invalid">http.internal.cookie_value_first_invalid</a></div>

```blood sig
pub fn http.internal.cookie_value_first_invalid(s: view str) -> Option<u64>
```

Internal `@derive(http.Api)` runtime helper: returns the byte index of the first non-RFC-6265
`cookie-octet` in `s`, or `None` when every byte is valid.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_Cookie">std.Eq for http.Cookie</code> <code id="http-Eq_for_Form">std.Eq for http.Form</code> <code id="http-Eq_for_SameSite">std.Eq for http.SameSite</code> <code id="http-Show_for_Cookie">std.Show for http.Cookie</code> <code id="http-Show_for_Form">std.Show for http.Form</code> <code id="http-Show_for_SameSite">std.Show for http.SameSite</code></p>


## pkg/http/h1/chunked.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-ChunkedDecoder"><a class="ref-name" href="#http-ChunkedDecoder">http.ChunkedDecoder</a></div>

```blood sig
pub struct ChunkedDecoder
```

Incremental RFC 9112 §7.1 chunked transfer decoder (pure state machine).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-ChunkedDecoder-feed"><a class="ref-name" href="#http-ChunkedDecoder-feed">http.ChunkedDecoder.feed</a></div>

```blood sig
pub fn ChunkedDecoder.feed(mut d: ChunkedDecoder, src: [u8], mut out: std.bytes.Bytes) -> u64 fails { BadReply }
```

Decodes `src` into `out`, returning input bytes consumed (stops at the final `\r\n`).

<div class="ref-item" id="http-ChunkedDecoder-feed_bounded"><a class="ref-name" href="#http-ChunkedDecoder-feed_bounded">http.ChunkedDecoder.feed_bounded</a></div>

```blood sig
pub fn ChunkedDecoder.feed_bounded(mut d: ChunkedDecoder, src: [u8], mut out: std.bytes.Bytes, max_body: u64) -> u64 fails { BadReply, BodyTooLarge }
```

Decodes `src` into `out` under a decoded-body cap `max_body`, returning input bytes consumed
(stops at the final `\r\n`). Fails `BodyTooLarge` as soon as a chunk's declared size would push
`out.len()` past `max_body`, before copying that chunk's bytes into `out`.

<div class="ref-item" id="http-ChunkedDecoder-feed_bounded_line"><a class="ref-name" href="#http-ChunkedDecoder-feed_bounded_line">http.ChunkedDecoder.feed_bounded_line</a></div>

```blood sig
pub fn ChunkedDecoder.feed_bounded_line(mut d: ChunkedDecoder, src: [u8], mut out: std.bytes.Bytes, max_body: u64, mut line_off: u64) -> u64 fails { BadReply, BodyTooLarge }
```

Like `feed_bounded`, also reporting the absolute wire offset where the active
incomplete chunk-size line starts so a caller can retain and re-parse it.

<div class="ref-item" id="http-ChunkedDecoder-feed_in_place"><a class="ref-name" href="#http-ChunkedDecoder-feed_in_place">http.ChunkedDecoder.feed_in_place</a></div>

```blood sig
pub fn ChunkedDecoder.feed_in_place(mut d: ChunkedDecoder, mut rx: std.bytes.Bytes, body_at: u64, mut out_len: u64, max_body: u64, max_wire: u64) -> u64 fails { BadReply, BodyTooLarge }
```

Incrementally decodes chunked wire bytes in `rx[body_at + d.offset .. rx.len()]` in place into
`rx[body_at + out_len ..]`, advancing `d.offset` (consumed wire bytes) and `out_len` (decoded
payload bytes), and returning the start wire offset of the active chunk-size header line.
Fails `BodyTooLarge` when decoded payload bytes exceed `max_body` OR when the chunked stream's
own wire bytes exceed `max_wire`.

<div class="ref-item" id="http-ChunkedDecoder-finish"><a class="ref-name" href="#http-ChunkedDecoder-finish">http.ChunkedDecoder.finish</a></div>

```blood sig
pub fn ChunkedDecoder.finish(d: ChunkedDecoder) fails { BadReply }
```

Call it once the input ends: fails `BadReply` if the body was cut off.

<div class="ref-item" id="http-ChunkedDecoder-in_size_line"><a class="ref-name" href="#http-ChunkedDecoder-in_size_line">http.ChunkedDecoder.in_size_line</a></div>

```blood sig
pub fn ChunkedDecoder.in_size_line(d: ChunkedDecoder) -> bool
```

Whether the decoder is partway through a chunk-size/extension line that must be re-parsed whole.

<div class="ref-item" id="http-ChunkedDecoder-is_done"><a class="ref-name" href="#http-ChunkedDecoder-is_done">http.ChunkedDecoder.is_done</a></div>

```blood sig
pub fn ChunkedDecoder.is_done(d: ChunkedDecoder) -> bool
```

<div class="ref-item" id="http-ChunkedDecoder-new"><a class="ref-name" href="#http-ChunkedDecoder-new">http.ChunkedDecoder.new</a></div>

```blood sig
pub fn ChunkedDecoder.new() -> ChunkedDecoder
```

<div class="ref-item" id="http-is_forbidden_trailer"><a class="ref-name" href="#http-is_forbidden_trailer">http.is_forbidden_trailer</a></div>

```blood sig
pub fn http.is_forbidden_trailer(name: [u8]) -> bool
```

Returns `true` if `name` is an RFC 9110 forbidden trailer field name
(ASCII case-insensitive), matching `TRAILER_FORBIDDEN`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_ChunkExt">Eq for http.ChunkExt</code> <code id="http-Eq_for_ChunkPhase">Eq for http.ChunkPhase</code> <code id="http-Show_for_ChunkExt">Show for http.ChunkExt</code> <code id="http-Show_for_ChunkPhase">Show for http.ChunkPhase</code></p>


## pkg/http/h1/conn.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="http-Handler"><a class="ref-name" href="#http-Handler">http.Handler</a></div>

```blood sig
pub trait Handler
```

Low-level HTTP/1.1 connection handler: inspects each request head before waiting for its body
(`check_head`) and writes binary or text responses directly into `tx` (`handle`).

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-Config"><a class="ref-name" href="#http-Config">http.Config</a></div>

```blood sig
pub struct Config { max_body: u64, max_chunked_wire: u64, idle_ms: u64, read_progress_ms: u64, write_ms: u64, linger_ms: u64, linger_max_bytes: u64, max_requests: u64, queue_at_cap: bool }
```

The limits one connection is served under. Every phase that waits has a hard end, so a peer
that stalls costs a connection for a bounded time.

- `max_body: u64`: The largest request body accepted; a longer one is refused with `413`.
- `max_chunked_wire: u64`: Max wire bytes permitted for a chunked request body (`0` = `max_body * 2 + 65536`), bounding chunk-extension framing amplification (`413` past the cap).
- `idle_ms: u64`: How long a whole request may take to arrive, from the connection opening or its last answer going out. Bytes of a request do not extend it.
- `read_progress_ms: u64`: Max gap between arriving chunks while reading a request (`0` = disabled; clamped to `idle_ms`). Armed by a request's first byte, never before one: an idle connection waits the whole `idle_ms`.
- `write_ms: u64`: How long the peer may take to read the answers written in one turn.
- `linger_ms: u64`: How long a closing connection waits for the peer to close its side.
- `linger_max_bytes: u64`: Max unread peer bytes drained during `Phase.Closing` (`0` = unlimited).
- `max_requests: u64`: Max requests answered on one keep-alive connection (`0` = unlimited).
- `queue_at_cap: bool`: When `true`, `Reactor` pauses the listener at `max_conns` instead of closing excess accepts.

<div class="ref-item" id="http-Conn"><a class="ref-name" href="#http-Conn">http.Conn</a></div>

```blood sig
pub struct Conn { rx: std.bytes.Bytes, at: u64, scan: u64, tx: std.bytes.Bytes, sent: u64, moved: u32, .. }
```

One connection's bytes and its private phase.

- `rx: std.bytes.Bytes`: Received bytes. `rx[..at]` is answered and waits to be dropped (`compact`); `rx[at..]` is not yet answered. It holds at most one unfinished request, but a pipelined burst can leave several whole ones here while `Writing` (answering stopped at `PIPE_CAP`): the shell answers them on later turns from the buffer, never by reading more.
- `scan: u64`: Where `next_request` resumes scanning an unfinished head, from `at`.
- `tx: std.bytes.Bytes`: Answers, buffered up to `PIPE_CAP`; the shell has written `sent` bytes of it.
- `moved: u32`: Bytes of `rx` moved to make room, in total: the copying a connection did that was not answering. The read cursor keeps it under the bytes received.

<div class="ref-item" id="http-Now"><a class="ref-name" href="#http-Now">http.Now</a></div>

```blood sig
pub struct Now { ms: u64, date: [u8; 37] }
```

One reading of the clocks, taken by the shell once per turn and passed down: `ms` is
monotonic and times the deadlines; `date` is the `Date` line (`http.date_header`) every
answer written this turn carries.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-BodyBegin"><a class="ref-name" href="#http-BodyBegin">http.BodyBegin</a></div>

```blood sig
pub enum BodyBegin { Streaming { chunked: bool, total: std.Option<u64> }, Complete, Refused { status: u16 } }
```

How an explicit streaming request body begins (`Conn.begin_body_stream`).

- `Streaming { chunked: bool, total: std.Option<u64> }`: The head is consumed and `c` is in `Phase.Body`; pull chunks with `take_body_chunk`. `total` is the `Content-Length` when not chunked.
- `Complete`: A zero-length body is already complete; the connection is still `Reading`.
- `Refused { status: u16 }`: The head was refused without consuming it (`413` body over limit).

<div class="ref-item" id="http-BodyChunk"><a class="ref-name" href="#http-BodyChunk">http.BodyChunk</a></div>

```blood sig
pub enum BodyChunk { NeedMore, Data { added: u64, complete: bool }, Complete, Refused { status: u16 } }
```

One pull from an explicit streaming request body (`Conn.take_body_chunk`).

- `NeedMore`: No complete payload bytes are buffered yet; read more into `c.rx`.
- `Data { added: u64, complete: bool }`: `added` decoded body bytes were appended to the caller's buffer. `complete` is true when that was the last chunk (the connection returned to `Reading`).
- `Complete`: The body ended and added nothing further.
- `Refused { status: u16 }`: Malformed framing (`400`) or body/wire limit exceeded (`413`).

<div class="ref-item" id="http-Interest"><a class="ref-name" href="#http-Interest">http.Interest</a></div>

```blood sig
pub enum Interest { Read, Write, Nothing }
```

What the shell waits for on a connection's descriptor.

<div class="ref-item" id="http-Phase"><a class="ref-name" href="#http-Phase">http.Phase</a></div>

```blood sig
pub enum Phase { Reading { until_ms: u64 }, Writing { keep: bool, until_ms: u64 }, Closing { until_ms: u64 }, Body { until_ms: u64 }, Upgraded, Closed }
```

Where one connection is. What the shell waits for (`interest`) and until when
(`Phase.deadline`) are read off this, never stored beside it. Each phase that waits carries
its own deadline, so a deadline left over from an earlier phase cannot exist.

- `Reading { until_ms: u64 }`: Waiting for a request: `rx` holds part of one, or nothing.
- `Writing { keep: bool, until_ms: u64 }`: `tx[sent..]` is still to go. Reading pauses, so a peer cannot pile up answers it does not read, and answering stops once `tx` reaches `PIPE_CAP`: the requests left in `rx` wait for a later turn. `keep` is what follows the last byte: `Reading`, or `Closing`.
- `Closing { until_ms: u64 }`: The last response is out and our side is shut. What the peer still sends is dropped until it closes its side, so it reads the response before any reset (RFC 9112 §9.6).
- `Body { until_ms: u64 }`: An explicitly started request body is still arriving: `take_body_chunk` pulls its bytes into a caller-owned buffer without buffering the whole payload first.
- `Upgraded`: The connection switched protocols (`101 Switching Protocols`): `rx` and `tx` are raw bidirectional tunnel bytes, with no HTTP framing or deadline.
- `Closed`: Nothing more happens: the shell closes the descriptor and drops the connection.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-PIPE_CAP"><a class="ref-name" href="#http-PIPE_CAP">http.PIPE_CAP</a></div>

```blood sig
pub const PIPE_CAP: u64
```

The most a connection buffers of answers waiting for its peer. A peer that pipelines requests
faster than it reads answers leaves the rest of them in `rx` until the shell has written, so a
slot buffers this much plus at most the one answer that crossed it, never the whole burst.

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="http-Handler-check_head"><a class="ref-name" href="#http-Handler-check_head">http.Handler.check_head</a></div>

```blood sig
fn http.Handler.check_head(mut h: Self, head: RequestHead, rx: [u8], date: [u8], mut tx: std.bytes.Bytes) -> bool
```

Validates a complete request head in `rx` before its body is buffered. Return `true` to
accept, or write a refusal response with `Connection: close` into `tx` and return `false`.

<div class="ref-item" id="http-Handler-handle"><a class="ref-name" href="#http-Handler-handle">http.Handler.handle</a></div>

```blood sig
fn http.Handler.handle(mut h: Self, req: WireRequest, rx: [u8], date: [u8], close: bool, mut tx: std.bytes.Bytes)
```

Writes the full HTTP response for `req` into `tx`; emit `Connection: close` when `close`.
Ordinary handlers cannot accept socket ownership, so `101 Switching Protocols` responses
are dropped and close the connection; use `StreamHandler` with `StreamAction.UpgradeDetach`
for protocol upgrades.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-Conn-begin_body_stream"><a class="ref-name" href="#http-Conn-begin_body_stream">http.Conn.begin_body_stream</a></div>

```blood sig
pub fn Conn.begin_body_stream(mut c: Conn, config: Config, head: RequestHead, head_end: u64, now_ms: u64) -> BodyBegin
```

Starts an explicit streaming body for `head`, whose bytes end at `head_end` relative to
`c.rx[c.at..]` (as returned by `next_head`). Consumes the head and enters `Phase.Body`
(or answers `Complete` for an empty body) without waiting for any body bytes.

<div class="ref-item" id="http-Conn-close_after_write"><a class="ref-name" href="#http-Conn-close_after_write">http.Conn.close_after_write</a></div>

```blood sig
pub fn Conn.close_after_write(mut c: Conn)
```

Makes a writing connection close once its answers are out, unless unanswered pipelined
bytes still wait in `c.rx` (`c.owed()`), in which case keep-alive stays armed so `flush_owed`
hands the buffered request to `received_service_closing` (or `received_with_closing`, emitting `Connection: close`), while
preserving its read-cap remainder.

<div class="ref-item" id="http-Conn-enter_upgraded"><a class="ref-name" href="#http-Conn-enter_upgraded">http.Conn.enter_upgraded</a></div>

```blood sig
pub fn Conn.enter_upgraded(mut c: Conn)
```

Switches `c` to `Phase.Upgraded`. Any bytes left in `rx[at..]` stay as the first raw
tunnel input (moved to the front), and unsent `tx` bytes (the `101` response) remain.

<div class="ref-item" id="http-Conn-feed_raw"><a class="ref-name" href="#http-Conn-feed_raw">http.Conn.feed_raw</a></div>

```blood sig
pub fn Conn.feed_raw(mut c: Conn, bytes: [u8])
```

Appends raw peer bytes to an upgraded connection's receive buffer (no HTTP parsing).

<div class="ref-item" id="http-Conn-head_checked"><a class="ref-name" href="#http-Conn-head_checked">http.Conn.head_checked</a></div>

```blood sig
pub fn Conn.head_checked(c: Conn) -> bool
```

Whether the buffered request head has already passed `Handler.check_head`.

<div class="ref-item" id="http-Conn-hung_up"><a class="ref-name" href="#http-Conn-hung_up">http.Conn.hung_up</a></div>

```blood sig
pub fn Conn.hung_up(mut c: Conn)
```

The peer closed its side, or a read or write failed: nothing more can be said to it.

<div class="ref-item" id="http-Conn-is_upgraded"><a class="ref-name" href="#http-Conn-is_upgraded">http.Conn.is_upgraded</a></div>

```blood sig
pub fn Conn.is_upgraded(c: Conn) -> bool
```

Whether `c` is in the raw upgraded tunnel phase.

<div class="ref-item" id="http-Conn-limits"><a class="ref-name" href="#http-Conn-limits">http.Conn.limits</a></div>

```blood sig
pub fn Conn.limits(c: Conn) -> http.ConnLimits
```

The connection's current limits: its stored `max_head`/`max_headers` and its
`max_body` override (`0` when the connection still follows `Config.max_body`).

<div class="ref-item" id="http-Conn-open"><a class="ref-name" href="#http-Conn-open">http.Conn.open</a></div>

```blood sig
pub fn Conn.open(config: Config, now_ms: u64) -> Conn
```

A connection accepted at `now_ms`, waiting for its first request. It holds no block until
its first read.

<div class="ref-item" id="http-Conn-owed"><a class="ref-name" href="#http-Conn-owed">http.Conn.owed</a></div>

```blood sig
pub fn Conn.owed(c: Conn) -> bool
```

Whether `rx[at..]` holds bytes no answer has consumed. A shell that has just written its last
byte asks this and, when it is true, calls `received_service` (or `received_with`) once more instead of waiting for a
read: those bytes may be whole requests a `PIPE_CAP` pause left behind, and no read will
ever arrive to release them. `Conn` cannot answer them itself, because the shell owns the
handler or routes; a shell that skips the call parks on `Read` and `tick`
later turns the waiting requests into a wrong `408`. `Reactor` (`server/reactor.blood`) is the shell
that makes the call.

<div class="ref-item" id="http-Conn-phase"><a class="ref-name" href="#http-Conn-phase">http.Conn.phase</a></div>

```blood sig
pub fn Conn.phase(c: Conn) -> Phase
```

The public phase of `c`, with internal timeout and linger bookkeeping projected away.

<div class="ref-item" id="http-Conn-read_raw"><a class="ref-name" href="#http-Conn-read_raw">http.Conn.read_raw</a></div>

```blood sig
pub fn Conn.read_raw(mut c: Conn, mut out: std.bytes.Bytes, max: u64) -> u64
```

Reads up to `max` raw bytes already buffered on an upgraded connection into `out`
(`max == 0` reads everything available), returning how many were appended.

<div class="ref-item" id="http-Conn-set_phase"><a class="ref-name" href="#http-Conn-set_phase">http.Conn.set_phase</a></div>

```blood sig
pub fn Conn.set_phase(mut c: Conn, phase: Phase)
```

Moves `c` into `phase`, resetting per-phase auxiliary fields (dropping any in-flight
`100 Continue` read-cap remainder or linger drain counter).

<div class="ref-item" id="http-Conn-take_body_chunk"><a class="ref-name" href="#http-Conn-take_body_chunk">http.Conn.take_body_chunk</a></div>

```blood sig
pub fn Conn.take_body_chunk(mut c: Conn, config: Config, mut out: std.bytes.Bytes, now_ms: u64) -> BodyChunk
```

Pulls the next chunk of an explicit streaming body into `out`: up to all bytes currently
buffered (dechunked for a chunked request), bounded only by the connection's body limit.

<div class="ref-item" id="http-Conn-take_upgraded_buffered"><a class="ref-name" href="#http-Conn-take_upgraded_buffered">http.Conn.take_upgraded_buffered</a></div>

```blood sig
pub fn Conn.take_upgraded_buffered(mut c: Conn) -> std.bytes.Bytes
```

Takes every already-buffered post-header tunnel byte out of `c`, leaving `rx` empty.

<div class="ref-item" id="http-Conn-with_limits"><a class="ref-name" href="#http-Conn-with_limits">http.Conn.with_limits</a></div>

```blood sig
pub fn Conn.with_limits(move c: Conn, limits: http.ConnLimits) -> Conn
```

Raises (or narrows) this connection's head/body ceilings. `max_body == 0` keeps using
`Config.max_body`; a nonzero `max_body` overrides it. Values above a 32-bit span clamp to
the parser's 32-bit offset ceiling.

<div class="ref-item" id="http-Conn-write_raw"><a class="ref-name" href="#http-Conn-write_raw">http.Conn.write_raw</a></div>

```blood sig
pub fn Conn.write_raw(mut c: Conn, bytes: [u8])
```

Appends raw outbound bytes to an upgraded connection's send buffer (no HTTP framing).

<div class="ref-item" id="http-interest"><a class="ref-name" href="#http-interest">http.interest</a></div>

```blood sig
pub fn interest(c: Conn) -> Interest
```

What the shell waits for. In raw/body phases a pending `tx` write is reported first so a
shell drains the response or raw bytes before waiting for more input.

<div class="ref-item" id="http-Phase-deadline"><a class="ref-name" href="#http-Phase-deadline">http.Phase.deadline</a></div>

```blood sig
pub fn Phase.deadline(p: Phase) -> Option<u64>
```

When the phase ends if nothing else happens, for the shell's timer.

<div class="ref-item" id="http-Phase-interest"><a class="ref-name" href="#http-Phase-interest">http.Phase.interest</a></div>

```blood sig
pub fn Phase.interest(p: Phase) -> Interest
```

What a connection in phase `p` waits for.

<div class="ref-item" id="http-received_with"><a class="ref-name" href="#http-received_with">http.received_with</a></div>

```blood sig
pub fn received_with<H: Handler + ?Discard>(mut c: Conn, mut h: H, config: Config, now: Now)
```

Drives a low-level `Handler` over complete requests in `c.rx[c.at..]` with pre-body head checks and direct `tx` writes.

<div class="ref-item" id="http-received_with_closing"><a class="ref-name" href="#http-received_with_closing">http.received_with_closing</a></div>

```blood sig
pub fn received_with_closing<H: Handler + ?Discard>(mut c: Conn, mut h: H, config: Config, now: Now)
```

Like `received_with`, forcing `Connection: close` on the wire during graceful drain.

<div class="ref-item" id="http-tick"><a class="ref-name" href="#http-tick">http.tick</a></div>

```blood sig
pub fn tick(mut c: Conn, config: Config, now: Now)
```

The clock reads `now`. A phase past its deadline ends: a request left unfinished is told
`408` once and the connection closes after it; a connection with nothing to say (idle, a
peer that stopped reading, a close the peer never answered) is `Closed` without a word.

<div class="ref-item" id="http-write_bytes_response"><a class="ref-name" href="#http-write_bytes_response">http.write_bytes_response</a></div>

```blood sig
pub fn write_bytes_response(mut tx: std.bytes.Bytes, status: u16, content_type: str, body: [u8], date: [u8], close: bool)
```

Appends an HTTP/1.1 response with an arbitrary binary `body` directly into `tx` (zero UTF-8
copy and no post-body `Content-Length` shift for large payloads).

<div class="ref-item" id="http-wrote"><a class="ref-name" href="#http-wrote">http.wrote</a></div>

```blood sig
pub fn wrote(mut c: Conn, n: u64, config: Config, now_ms: u64) requires c.sent + n <= c.tx.len()
```

The shell wrote `n` more bytes of `c.tx`. When the last byte is out the buffer is emptied and
released (see `release_drained`). In `Writing`, the phase moves on: back to `Reading` with a
new deadline when the connection is kept, else to `Closing`, where the shell shuts its side.
Draining in `Reading`, `Body`, or `Upgraded` preserves the current phase and deadline.
Back in `Reading`, whole requests that a `PIPE_CAP` pause left in `rx[at..]` are answered by
the shell's next `received_service` (or `received_with`), which it makes when `Conn.owed` says to; only once nothing is
left does `release_drained` give `rx` back too, so an idle keep-alive waits on no bytes
rather than the block its first read grew.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_BodyBegin">std.Eq for http.BodyBegin</code> <code id="http-Eq_for_BodyChunk">std.Eq for http.BodyChunk</code> <code id="http-Eq_for_Interest">Eq for http.Interest</code> <code id="http-Eq_for_Phase">Eq for http.Phase</code> <code id="http-Show_for_BodyBegin">std.Show for http.BodyBegin</code> <code id="http-Show_for_BodyChunk">std.Show for http.BodyChunk</code> <code id="http-Show_for_Interest">Show for http.Interest</code> <code id="http-Show_for_Phase">Show for http.Phase</code></p>


## pkg/http/h1/egress_reactor.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="http-ClientReactorCtrl"><a class="ref-name" href="#http-ClientReactorCtrl">http.ClientReactorCtrl</a></div>

```blood sig
pub service ClientReactorCtrl
```

Control and inspection service paired with `Client.Reactor` inside
`provide { Client.Reactor(config) }`.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="http-Client-Reactor"><a class="ref-name" href="#http-Client-Reactor">http.Client.Reactor</a></div>

```blood sig
pub layer http.Client.Reactor(config: ClientReactorConfig): Client, ClientReactorCtrl needs { std.sys.Net, std.sys.Clock, std.sys.Poll, std.sys.Random, std.sys.TlsRoots, http.HostLookup, std.tasks.Tasks }
```

Non-blocking, streaming, pooled `http.Client` and `ClientReactorCtrl` layer backed by
`ClientReactorCore` with leader-follower polling (zero background threads).

Each `provide { Client.Reactor(config) }` creates an isolated reactor with a unique non-zero
issuer ID and fixed transport policy (`ClientReactorConfig.default()` fails closed with
`allow_http: false` and `allow_private_ips: false`). Exiting the `provide` scope shuts down
all active, idle, and closing sockets and closes the underlying `Poller`.

<p class="ref-kind">Service operations</p>

<div class="ref-item" id="http-ClientReactorCtrl-active_count"><a class="ref-name" href="#http-ClientReactorCtrl-active_count">http.ClientReactorCtrl.active_count</a></div>

```blood sig
fn http.ClientReactorCtrl.active_count() -> u64
```

Number of active requests (queued, connecting, exchanging, or holding an open body).

<div class="ref-item" id="http-ClientReactorCtrl-cancel_all"><a class="ref-name" href="#http-ClientReactorCtrl-cancel_all">http.ClientReactorCtrl.cancel_all</a></div>

```blood sig
fn http.ClientReactorCtrl.cancel_all()
```

Cancels every in-flight, queued, open-body, and draining TLS-close slot before returning.

<div class="ref-item" id="http-ClientReactorCtrl-close"><a class="ref-name" href="#http-ClientReactorCtrl-close">http.ClientReactorCtrl.close</a></div>

```blood sig
fn http.ClientReactorCtrl.close()
```

Idempotently closes the reactor, failing in-flight callers with `RequestError.Cancelled`
and waiting until every socket and the underlying `Poller` have been closed.

<div class="ref-item" id="http-ClientReactorCtrl-close_idle"><a class="ref-name" href="#http-ClientReactorCtrl-close_idle">http.ClientReactorCtrl.close_idle</a></div>

```blood sig
fn http.ClientReactorCtrl.close_idle()
```

Closes every currently idle pooled socket before returning, waiting for any TLS
`close_notify` flush or its 50 ms budget to finish.

<div class="ref-item" id="http-ClientReactorCtrl-dials"><a class="ref-name" href="#http-ClientReactorCtrl-dials">http.ClientReactorCtrl.dials</a></div>

```blood sig
fn http.ClientReactorCtrl.dials() -> u64
```

Cumulative number of fresh TCP dials started by this reactor instance.

<div class="ref-item" id="http-ClientReactorCtrl-idle_count"><a class="ref-name" href="#http-ClientReactorCtrl-idle_count">http.ClientReactorCtrl.idle_count</a></div>

```blood sig
fn http.ClientReactorCtrl.idle_count() -> u64
```

Number of idle keep-alive sockets currently parked in the pool.

<div class="ref-item" id="http-ClientReactorCtrl-issuer_id"><a class="ref-name" href="#http-ClientReactorCtrl-issuer_id">http.ClientReactorCtrl.issuer_id</a></div>

```blood sig
fn http.ClientReactorCtrl.issuer_id() -> u64
```

Unique non-zero issuer ID minted for this reactor instance.

<div class="ref-item" id="http-ClientReactorCtrl-open_body_count"><a class="ref-name" href="#http-ClientReactorCtrl-open_body_count">http.ClientReactorCtrl.open_body_count</a></div>

```blood sig
fn http.ClientReactorCtrl.open_body_count() -> u64
```

Number of response body handles currently open under this reactor instance.

<div class="ref-item" id="http-ClientReactorCtrl-reuses"><a class="ref-name" href="#http-ClientReactorCtrl-reuses">http.ClientReactorCtrl.reuses</a></div>

```blood sig
fn http.ClientReactorCtrl.reuses() -> u64
```

Cumulative number of pooled keep-alive sockets checked out for reuse.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_WaitId">std.Eq for http.WaitId</code> <code id="http-Eq_for_WaitKind">std.Eq for http.WaitKind</code> <code id="http-Eq_for_WaitTrack">std.Eq for http.WaitTrack</code></p>


## pkg/http/h1/fetch.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="http-HostLookup"><a class="ref-name" href="#http-HostLookup">http.HostLookup</a></div>

```blood sig
pub shareable service http.HostLookup
```

The addresses `host` names, as canonical address literals (`"127.0.0.1"`, `"::1"`), tried in
order until one connects. The one thing a resolver must answer, so `fetch` holds no resolver.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="http-DnsLookup"><a class="ref-name" href="#http-DnsLookup">http.DnsLookup</a></div>

```blood sig
pub layer http.DnsLookup: http.HostLookup needs { std.sys.Dns }
```

`HostLookup` over `std.sys.Dns`: canonical IPv4 and bracketed IPv6 literals resolve directly
without calling the resolver; host names delegate to `std.sys.Dns.resolve`.

<div class="ref-item" id="http-LiteralLookup"><a class="ref-name" href="#http-LiteralLookup">http.LiteralLookup</a></div>

```blood sig
pub layer http.LiteralLookup: http.HostLookup
```

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-Reader"><a class="ref-name" href="#http-Reader">http.Reader</a></div>

```blood sig
pub struct http.Reader
```

Reads one reply as its bytes arrive. `plain` is the HTTP stream for a cleartext peer, and the
decrypted stream for a TLS one; `head` is parsed once its blank line is in, and a chunked body
is decoded into `body` as it arrives (`fed` is how much of `plain` the decoder has seen) so a
reply costs one copy and its framing decides when reading stops.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-FetchError"><a class="ref-name" href="#http-FetchError">http.FetchError</a></div>

```blood sig
pub enum http.FetchError { BadUrl { url: str }, Insecure { url: str }, Downgrade { url: str }, BadRedirect { why: str }, TooManyRedirects { max: u8 }, NoAddress { host: str }, BadAddress { addr: str }, UnsupportedAddress { addr: str }, PrivateAddress { host: str, addr: str }, Timeout, Cancelled, Network { err: std.sys.IoError }, Tls { err: tls.Error }, Reply { err: BadReply }, TooLarge { err: BodyTooLarge }, Short }
```

Everything one fetch can fail with: the URL and its policy (`BadUrl`, `Insecure`,
`Downgrade`, `BadRedirect`, `TooManyRedirects`), the address (`NoAddress`, `BadAddress`,
`UnsupportedAddress`, `PrivateAddress`), the transport (`Timeout`, `Cancelled`, `Network`, `Tls`, `Short`)
and the reply (`Reply`, `TooLarge`). A status of 400 or above is not a failure: what a server
answered is the caller's to judge.

<div class="ref-item" id="http-Ip"><a class="ref-name" href="#http-Ip">http.Ip</a></div>

```blood sig
pub enum http.Ip { V4 { addr: u32 }, V6 { hi: u64, lo: u64 } }
```

A parsed canonical address: IPv4 as its 32 bits, IPv6 as its two big-endian halves.

<div class="ref-item" id="http-UpstreamTarget"><a class="ref-name" href="#http-UpstreamTarget">http.UpstreamTarget</a></div>

```blood sig
pub enum http.UpstreamTarget { Tcp { host: str, port: u16 }, Unix { path: str } }
```

One upstream endpoint to dial: a TCP `host` (DNS name, IPv4 literal, or bare IPv6 literal
without brackets) and `port`, or an `AF_UNIX` stream `path`.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-FETCH_MAX_BYTES"><a class="ref-name" href="#http-FETCH_MAX_BYTES">http.FETCH_MAX_BYTES</a></div>

```blood sig
pub const http.FETCH_MAX_BYTES: u64
```

The body cap a request starts with: a reply over 8 MiB is refused, whatever its framing.

<p class="ref-kind">Service operations</p>

<div class="ref-item" id="http-HostLookup-resolve"><a class="ref-name" href="#http-HostLookup-resolve">http.HostLookup.resolve</a></div>

```blood sig
fn http.HostLookup.resolve(host: str) -> std.Vec<str> fails { FetchError }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-internal-io_kind_is_peer_closed"><a class="ref-name" href="#http-internal-io_kind_is_peer_closed">http.internal.io_kind_is_peer_closed</a></div>

```blood sig
pub fn http.internal.io_kind_is_peer_closed(kind: std.sys.IoKind) -> bool
```

Whether `kind` reports a peer-closed, reset, or aborted connection (`BrokenPipe`, `EPIPE`,
`ECONNRESET`, or `ECONNABORTED`, which Winsock reports as `WSAECONNABORTED` when writing to
or reading from a kept-alive socket the peer has closed). Shared with `pkg/http/tls`.

<div class="ref-item" id="http-is_private"><a class="ref-name" href="#http-is_private">http.is_private</a></div>

```blood sig
pub fn http.is_private(s: str) -> bool
```

Whether the address `s` spells is non-global and must not be reached unless `allow_private_ips`
is set. Any IPv6 literal carrying a zone id (`%eth0`) is link-scoped and treated as private
(and also rejected by `parse_ip` / `fetch_addresses`). Non-address strings answer `false`.

<div class="ref-item" id="http-is_redirect"><a class="ref-name" href="#http-is_redirect">http.is_redirect</a></div>

```blood sig
pub fn http.is_redirect(status: u16) -> bool
```

Whether `status` is one a request follows: the five 3xx codes where `Location` names a new
request. `300` and `304` are answers, not redirects.

<div class="ref-item" id="http-origin"><a class="ref-name" href="#http-origin">http.origin</a></div>

```blood sig
pub fn http.origin(u: http.Url) -> str
```

A URL's origin: scheme, host and the port only when it is not the scheme's own.

<div class="ref-item" id="http-parse_ip"><a class="ref-name" href="#http-parse_ip">http.parse_ip</a></div>

```blood sig
pub fn http.parse_ip(s: str) -> Option<http.Ip>
```

The canonical bare address `s` spells, delegating to `tls.ServerName.parse` (RFC 4291 / strict
dotted quad): supports IPv4-embedded IPv6 (`::ffff:127.0.0.1`, `64:ff9b::10.0.0.1`), and rejects
brackets, leading zeros, trailing dots, short/hex/integer quads, ports, CIDR and zone IDs.

<div class="ref-item" id="http-parse_upstream_target"><a class="ref-name" href="#http-parse_upstream_target">http.parse_upstream_target</a></div>

```blood sig
pub fn http.parse_upstream_target(spec: str) -> http.UpstreamTarget fails { http.FetchError }
```

Parses an upstream endpoint: `"unix:/path"", `"[::1]:8080"`, or `"host:port"`. IPv6 hosts
must be bracketed; the returned `Tcp.host` is bare (brackets stripped) and `Unix.path` has
the `unix:` prefix removed. Invalid syntax, port 0, a missing/empty path, or a path past
`std.os.UNIX_PATH_MAX` fails `FetchError.BadUrl`.

<div class="ref-item" id="http-Reader-can_keep_alive"><a class="ref-name" href="#http-Reader-can_keep_alive">http.Reader.can_keep_alive</a></div>

```blood sig
pub fn http.Reader.can_keep_alive(r: http.Reader) -> bool
```

Whether the completed reply in `r` leaves the connection cleanly reusable: whole framing (not
unread or `UntilClose`), final status (`>= 200`, excluding `101 Switching Protocols` and any
`1xx`), no `close` or `upgrade` `Connection` token, and explicit `Connection: keep-alive`
(without chunked coding) on `HTTP/1.0`.

<div class="ref-item" id="http-Reader-consumed"><a class="ref-name" href="#http-Reader-consumed">http.Reader.consumed</a></div>

```blood sig
pub fn http.Reader.consumed(r: http.Reader) -> u64
```

Number of plaintext bytes in the completed frame. A sequential session
retires the socket if this does not account for the entire buffer.

<div class="ref-item" id="http-Reader-new"><a class="ref-name" href="#http-Reader-new">http.Reader.new</a></div>

```blood sig
pub fn http.Reader.new(max_body: u64, head_only: bool) -> http.Reader
```

<div class="ref-item" id="http-Reader-open_ended"><a class="ref-name" href="#http-Reader-open_ended">http.Reader.open_ended</a></div>

```blood sig
pub fn http.Reader.open_ended(r: http.Reader) -> bool
```

Whether the head says the body ends with the connection, which is the one framing an
authenticated end of stream completes rather than truncates.

<div class="ref-item" id="http-Reader-process"><a class="ref-name" href="#http-Reader-process">http.Reader.process</a></div>

```blood sig
pub fn http.Reader.process(mut r: http.Reader) -> () fails { http.FetchError }
```

Takes what arrived since the last call: discards up to `FETCH_MAX_INTERIM` interim `1xx` heads
(excluding `101`), parses the final head once its blank line is in, decodes a chunked body's
new bytes, and refuses a head past `MAX_REPLY_HEAD`, a stated or chunked body past `max_body`,
or chunked wire overhead past `max_body + MAX_REPLY_HEAD`.

<div class="ref-item" id="http-Reader-reply"><a class="ref-name" href="#http-Reader-reply">http.Reader.reply</a></div>

```blood sig
pub fn http.Reader.reply(r: http.Reader) -> http.Reply fails { http.FetchError }
```

The reply the bytes hold: the head's status and lines, and the body its framing measured,
decoded or ended. A short stated or chunked body is `BadReply`, never a silent prefix.

<div class="ref-item" id="http-Reader-whole"><a class="ref-name" href="#http-Reader-whole">http.Reader.whole</a></div>

```blood sig
pub fn http.Reader.whole(r: http.Reader) -> bool
```

Whether the reply's own framing is complete: HEAD, `204`, `304`, `101` and a stated length all
end before the peer does, and a chunked body ends at its terminator. A body that ends only with
the connection (`UntilClose`) is never whole while reading.

<div class="ref-item" id="http-redirects_to_get"><a class="ref-name" href="#http-redirects_to_get">http.redirects_to_get</a></div>

```blood sig
pub fn http.redirects_to_get(status: u16, m: http.Method) -> bool
```

Whether a redirect of `status` turns `m` into a `GET` with no body: `303` for any non-GET/HEAD
method, and `301`/`302` for `POST`. `307` and `308` preserve both method and body.

<div class="ref-item" id="http-resolve_location"><a class="ref-name" href="#http-resolve_location">http.resolve_location</a></div>

```blood sig
pub fn http.resolve_location(base: http.Url, loc: str) -> http.Url fails { http.FetchError }
```

The URL a redirect names, read against the URL that sent it (RFC 9110 §10.2.2): absolute URL,
`//host`, rooted path, bare query, relative path, or fragment. Rejects empty values, any
whitespace or control byte (including CR/LF anywhere, even inside a fragment), backslashes in
the authority, userinfo, and any scheme other than `http` or `https`.

<div class="ref-item" id="http-same_origin"><a class="ref-name" href="#http-same_origin">http.same_origin</a></div>

```blood sig
pub fn http.same_origin(a: http.Url, b: http.Url) -> bool
```

Whether two URLs share an origin: same scheme, ASCII case-insensitive host, and effective port.

<div class="ref-item" id="http-url_text"><a class="ref-name" href="#http-url_text">http.url_text</a></div>

```blood sig
pub fn http.url_text(u: http.Url) -> str
```

A URL formatted as canonical `scheme://host[:port]/target` text.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_UpstreamTarget">std.Eq for http.UpstreamTarget</code> <code id="http-Show_for_http_FetchError">std.Show for http.FetchError</code> <code id="http-Show_for_UpstreamTarget">std.Show for http.UpstreamTarget</code></p>


## pkg/http/h1/outbound_reactor_pool.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-ClientReactorCore-close_idle"><a class="ref-name" href="#http-ClientReactorCore-close_idle">http.ClientReactorCore.close_idle</a></div>

```blood sig
pub fn ClientReactorCore.close_idle(mut c: ClientReactorCore, now_ns: u64) needs { std.sys.Net, std.sys.Poll }
```

Cleanly closes every currently idle pooled connection (TLS connections use the 50 ms budget).

<div class="ref-item" id="http-ClientReactorCore-prune_idle"><a class="ref-name" href="#http-ClientReactorCore-prune_idle">http.ClientReactorCore.prune_idle</a></div>

```blood sig
pub fn ClientReactorCore.prune_idle(mut c: ClientReactorCore, now_ns: u64) needs { std.sys.Net, std.sys.Poll }
```

Evicts and cleanly closes all expired idle pooled connections at `now_ns`.


## pkg/http/h1/outbound_reactor.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-ClientReactorConfig"><a class="ref-name" href="#http-ClientReactorConfig">http.ClientReactorConfig</a></div>

```blood sig
pub struct ClientReactorConfig { allow_http: bool, allow_private_ips: bool, max_idle_per_host: u64, max_idle_total: u64, idle_pool_timeout_ms: u64, max_conns_per_host: u64, read_chunk_bytes: u64, max_head_bytes: u64, max_stream_body_bytes: std.Option<u64> }
```

Configuration for `ClientReactorCore` and the `Client.Reactor` layer.

- `allow_http: bool`: Fail-closed default matching `ClientFetchConfig`.
- `max_idle_per_host: u64`: `0` disables keep-alive pooling and defaults requests to `Connection: close`.
- `max_conns_per_host: u64`: `0` means unlimited concurrent active connections per origin.
- `read_chunk_bytes: u64`: Default transport read size (`0` uses `CLIENT_REACTOR_READ_CHUNK`, clamped to 1 MiB).
- `max_head_bytes: u64`: Clamped to `http.MAX_REPLY_HEAD` (1 MiB); `0` uses `http.MAX_REPLY_HEAD`.
- `max_stream_body_bytes: std.Option<u64>`: `None` allows unbounded streaming via `submit_open` + `submit_read`.

<div class="ref-item" id="http-ClientReactorCore"><a class="ref-name" href="#http-ClientReactorCore">http.ClientReactorCore</a></div>

```blood sig
pub struct ClientReactorCore
```

Single-threaded outbound HTTP/1.1 reactor owning a [`std.sys.Poller`](std-sys.html#std-sys-Poller).
Must be disposed via `ClientReactorCore.shutdown(move core)`.

<div class="ref-item" id="http-PreparedOpen"><a class="ref-name" href="#http-PreparedOpen">http.PreparedOpen</a></div>

```blood sig
pub struct PreparedOpen
```

Validated, serialized, and SSRF-checked request ready to submit into `ClientReactorCore`.
DNS resolution and trust-store loading happen before constructing `PreparedOpen`.

<div class="ref-item" id="http-ReactorTicket"><a class="ref-name" href="#http-ReactorTicket">http.ReactorTicket</a></div>

```blood sig
pub struct ReactorTicket { slot: u32, gen: u32 }
```

Generation-stamped slot identifier returned by `submit_open` and `submit_close`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-ReactorEvent"><a class="ref-name" href="#http-ReactorEvent">http.ReactorEvent</a></div>

```blood sig
pub enum ReactorEvent { Opened { slot: u32, gen: u32, response: OpenedResponse }, OpenFailed { slot: u32, gen: u32, err: ClientError, retryable_stale: bool }, ReadDone { slot: u32, gen: u32, chunk: ClientBodyChunk }, ReadFailed { slot: u32, gen: u32, err: ClientError }, Closed { slot: u32, gen: u32 } }
```

Completion event emitted by `ClientReactorCore` into its FIFO event queue.
Must-consume because `Opened` holds the linear `OpenedResponse`.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-CLIENT_REACTOR_DEFAULT_IDLE_MS"><a class="ref-name" href="#http-CLIENT_REACTOR_DEFAULT_IDLE_MS">http.CLIENT_REACTOR_DEFAULT_IDLE_MS</a></div>

```blood sig
pub const CLIENT_REACTOR_DEFAULT_IDLE_MS: u64
```

Default idle keep-alive expiry in milliseconds (30 s).

<div class="ref-item" id="http-CLIENT_REACTOR_DEFAULT_IDLE_PER_HOST"><a class="ref-name" href="#http-CLIENT_REACTOR_DEFAULT_IDLE_PER_HOST">http.CLIENT_REACTOR_DEFAULT_IDLE_PER_HOST</a></div>

```blood sig
pub const CLIENT_REACTOR_DEFAULT_IDLE_PER_HOST: u64
```

Default idle pooled connections retained per origin.

<div class="ref-item" id="http-CLIENT_REACTOR_DEFAULT_IDLE_TOTAL"><a class="ref-name" href="#http-CLIENT_REACTOR_DEFAULT_IDLE_TOTAL">http.CLIENT_REACTOR_DEFAULT_IDLE_TOTAL</a></div>

```blood sig
pub const CLIENT_REACTOR_DEFAULT_IDLE_TOTAL: u64
```

Default idle pooled connections retained across all origins.

<div class="ref-item" id="http-CLIENT_REACTOR_MAX_READ_CHUNK"><a class="ref-name" href="#http-CLIENT_REACTOR_MAX_READ_CHUNK">http.CLIENT_REACTOR_MAX_READ_CHUNK</a></div>

```blood sig
pub const CLIENT_REACTOR_MAX_READ_CHUNK: u64
```

Hard ceiling on a single streaming `read_body` request (1 MiB).

<div class="ref-item" id="http-CLIENT_REACTOR_READ_CHUNK"><a class="ref-name" href="#http-CLIENT_REACTOR_READ_CHUNK">http.CLIENT_REACTOR_READ_CHUNK</a></div>

```blood sig
pub const CLIENT_REACTOR_READ_CHUNK: u64
```

Default per-read transport chunk size (16 KiB, matching `CLIENT_READ_CHUNK_BYTES`).

<div class="ref-item" id="http-CLIENT_REACTOR_RX_POOL_CAP"><a class="ref-name" href="#http-CLIENT_REACTOR_RX_POOL_CAP">http.CLIENT_REACTOR_RX_POOL_CAP</a></div>

```blood sig
pub const CLIENT_REACTOR_RX_POOL_CAP: u64
```

Maximum recycled receive/decode scratch buffers kept per reactor (`<= 1 MiB` at 16 KiB).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-ClientReactorConfig-default"><a class="ref-name" href="#http-ClientReactorConfig-default">http.ClientReactorConfig.default</a></div>

```blood sig
pub fn ClientReactorConfig.default() -> ClientReactorConfig
```

Default fail-closed `ClientReactorConfig`.

<div class="ref-item" id="http-ClientReactorConfig-prepare_request"><a class="ref-name" href="#http-ClientReactorConfig-prepare_request">http.ClientReactorConfig.prepare_request</a></div>

```blood sig
pub fn ClientReactorConfig.prepare_request(config: ClientReactorConfig, move req: ClientRequest, move roots: Option<tls.TrustStore>, raw_addrs: Vec<str>) -> PreparedOpen fails { ClientError }
```

Validates URL, scheme policy, host literal, headers, SSRF address list, and TLS trust store,
serializing the HTTP/1.1 request head into `PreparedOpen`.

<div class="ref-item" id="http-ClientReactorConfig-prepare_request_shared"><a class="ref-name" href="#http-ClientReactorConfig-prepare_request_shared">http.ClientReactorConfig.prepare_request_shared</a></div>

```blood sig
pub fn ClientReactorConfig.prepare_request_shared(config: ClientReactorConfig, move req: ClientRequest, move roots: Option<std.sync.Shared<tls.TrustStore>>, raw_addrs: Vec<str>) -> PreparedOpen fails { ClientError }
```

Shared-root variant used by the reactor's cache; public preparation wraps owned roots above.

<div class="ref-item" id="http-ClientReactorConfig-resolve_request"><a class="ref-name" href="#http-ClientReactorConfig-resolve_request">http.ClientReactorConfig.resolve_request</a></div>

```blood sig
pub fn ClientReactorConfig.resolve_request(config: ClientReactorConfig, move req: ClientRequest, move roots: Option<tls.TrustStore>) -> PreparedOpen needs { http.HostLookup } fails { ClientError }
```

Resolves `req`'s host via `http.HostLookup` (with full `ClientFetch` SSRF parity) and returns
a `PreparedOpen` ready for `ClientReactorCore.submit_open`.

<div class="ref-item" id="http-ClientReactorConfig-with_allow_http"><a class="ref-name" href="#http-ClientReactorConfig-with_allow_http">http.ClientReactorConfig.with_allow_http</a></div>

```blood sig
pub fn ClientReactorConfig.with_allow_http(config: ClientReactorConfig, allow_http: bool) -> ClientReactorConfig
```

<div class="ref-item" id="http-ClientReactorConfig-with_allow_private_ips"><a class="ref-name" href="#http-ClientReactorConfig-with_allow_private_ips">http.ClientReactorConfig.with_allow_private_ips</a></div>

```blood sig
pub fn ClientReactorConfig.with_allow_private_ips(config: ClientReactorConfig, allow_private_ips: bool) -> ClientReactorConfig
```

<div class="ref-item" id="http-ClientReactorConfig-with_idle_pool_timeout_ms"><a class="ref-name" href="#http-ClientReactorConfig-with_idle_pool_timeout_ms">http.ClientReactorConfig.with_idle_pool_timeout_ms</a></div>

```blood sig
pub fn ClientReactorConfig.with_idle_pool_timeout_ms(config: ClientReactorConfig, ms: u64) -> ClientReactorConfig
```

<div class="ref-item" id="http-ClientReactorConfig-with_max_conns_per_host"><a class="ref-name" href="#http-ClientReactorConfig-with_max_conns_per_host">http.ClientReactorConfig.with_max_conns_per_host</a></div>

```blood sig
pub fn ClientReactorConfig.with_max_conns_per_host(config: ClientReactorConfig, n: u64) -> ClientReactorConfig
```

<div class="ref-item" id="http-ClientReactorConfig-with_max_head_bytes"><a class="ref-name" href="#http-ClientReactorConfig-with_max_head_bytes">http.ClientReactorConfig.with_max_head_bytes</a></div>

```blood sig
pub fn ClientReactorConfig.with_max_head_bytes(config: ClientReactorConfig, n: u64) -> ClientReactorConfig
```

<div class="ref-item" id="http-ClientReactorConfig-with_max_idle_per_host"><a class="ref-name" href="#http-ClientReactorConfig-with_max_idle_per_host">http.ClientReactorConfig.with_max_idle_per_host</a></div>

```blood sig
pub fn ClientReactorConfig.with_max_idle_per_host(config: ClientReactorConfig, n: u64) -> ClientReactorConfig
```

<div class="ref-item" id="http-ClientReactorConfig-with_max_idle_total"><a class="ref-name" href="#http-ClientReactorConfig-with_max_idle_total">http.ClientReactorConfig.with_max_idle_total</a></div>

```blood sig
pub fn ClientReactorConfig.with_max_idle_total(config: ClientReactorConfig, n: u64) -> ClientReactorConfig
```

<div class="ref-item" id="http-ClientReactorConfig-with_max_stream_body_bytes"><a class="ref-name" href="#http-ClientReactorConfig-with_max_stream_body_bytes">http.ClientReactorConfig.with_max_stream_body_bytes</a></div>

```blood sig
pub fn ClientReactorConfig.with_max_stream_body_bytes(config: ClientReactorConfig, cap: Option<u64>) -> ClientReactorConfig
```

<div class="ref-item" id="http-ClientReactorConfig-with_read_chunk_bytes"><a class="ref-name" href="#http-ClientReactorConfig-with_read_chunk_bytes">http.ClientReactorConfig.with_read_chunk_bytes</a></div>

```blood sig
pub fn ClientReactorConfig.with_read_chunk_bytes(config: ClientReactorConfig, n: u64) -> ClientReactorConfig
```

<div class="ref-item" id="http-ClientReactorCore-active_count"><a class="ref-name" href="#http-ClientReactorCore-active_count">http.ClientReactorCore.active_count</a></div>

```blood sig
pub fn ClientReactorCore.active_count(c: ClientReactorCore) -> u64
```

<div class="ref-item" id="http-ClientReactorCore-cancel_all"><a class="ref-name" href="#http-ClientReactorCore-cancel_all">http.ClientReactorCore.cancel_all</a></div>

```blood sig
pub fn ClientReactorCore.cancel_all(mut c: ClientReactorCore, now_ns: u64) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random }
```

Cancels every active in-flight request, queued waiter, open-body transport, and draining TLS close.

<div class="ref-item" id="http-ClientReactorCore-closing_count"><a class="ref-name" href="#http-ClientReactorCore-closing_count">http.ClientReactorCore.closing_count</a></div>

```blood sig
pub fn ClientReactorCore.closing_count(c: ClientReactorCore) -> u64
```

<div class="ref-item" id="http-ClientReactorCore-config"><a class="ref-name" href="#http-ClientReactorCore-config">http.ClientReactorCore.config</a></div>

```blood sig
pub fn ClientReactorCore.config(c: ClientReactorCore) -> ClientReactorConfig
```

<div class="ref-item" id="http-ClientReactorCore-dials"><a class="ref-name" href="#http-ClientReactorCore-dials">http.ClientReactorCore.dials</a></div>

```blood sig
pub fn ClientReactorCore.dials(c: ClientReactorCore) -> u64
```

<div class="ref-item" id="http-ClientReactorCore-dispatch_ready"><a class="ref-name" href="#http-ClientReactorCore-dispatch_ready">http.ClientReactorCore.dispatch_ready</a></div>

```blood sig
pub fn ClientReactorCore.dispatch_ready(mut c: ClientReactorCore, now_ns: u64) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random }
```

Dispatches the batch collected by `wait_poll`, gating timers on `TimerHeap.take_fired` and
deferring slot recycling until the end of the batch.

<div class="ref-item" id="http-ClientReactorCore-has_events"><a class="ref-name" href="#http-ClientReactorCore-has_events">http.ClientReactorCore.has_events</a></div>

```blood sig
pub fn ClientReactorCore.has_events(c: ClientReactorCore) -> bool
```

<div class="ref-item" id="http-ClientReactorCore-idle_count"><a class="ref-name" href="#http-ClientReactorCore-idle_count">http.ClientReactorCore.idle_count</a></div>

```blood sig
pub fn ClientReactorCore.idle_count(c: ClientReactorCore) -> u64
```

<div class="ref-item" id="http-ClientReactorCore-issuer_id"><a class="ref-name" href="#http-ClientReactorCore-issuer_id">http.ClientReactorCore.issuer_id</a></div>

```blood sig
pub fn ClientReactorCore.issuer_id(c: ClientReactorCore) -> u64
```

<div class="ref-item" id="http-ClientReactorCore-next_deadline_ns"><a class="ref-name" href="#http-ClientReactorCore-next_deadline_ns">http.ClientReactorCore.next_deadline_ns</a></div>

```blood sig
pub fn ClientReactorCore.next_deadline_ns(c: ClientReactorCore) -> Option<u64>
```

<div class="ref-item" id="http-ClientReactorCore-open"><a class="ref-name" href="#http-ClientReactorCore-open">http.ClientReactorCore.open</a></div>

```blood sig
pub fn ClientReactorCore.open(config: ClientReactorConfig) -> ClientReactorCore needs { std.sys.Poll } fails { std.sys.IoError }
```

Opens a new `ClientReactorCore` backed by a fresh `Poller` and unique issuer capability.

<div class="ref-item" id="http-ClientReactorCore-open_body_count"><a class="ref-name" href="#http-ClientReactorCore-open_body_count">http.ClientReactorCore.open_body_count</a></div>

```blood sig
pub fn ClientReactorCore.open_body_count(c: ClientReactorCore) -> u64
```

<div class="ref-item" id="http-ClientReactorCore-poll_once"><a class="ref-name" href="#http-ClientReactorCore-poll_once">http.ClientReactorCore.poll_once</a></div>

```blood sig
pub fn ClientReactorCore.poll_once(mut c: ClientReactorCore, timeout_ns: Option<u64>) -> u64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random } fails { std.sys.IoError }
```

Runs one `wait_poll` followed by `dispatch_ready` at the post-wait clock reading.

<div class="ref-item" id="http-ClientReactorCore-queued_count"><a class="ref-name" href="#http-ClientReactorCore-queued_count">http.ClientReactorCore.queued_count</a></div>

```blood sig
pub fn ClientReactorCore.queued_count(c: ClientReactorCore) -> u64
```

<div class="ref-item" id="http-ClientReactorCore-reuses"><a class="ref-name" href="#http-ClientReactorCore-reuses">http.ClientReactorCore.reuses</a></div>

```blood sig
pub fn ClientReactorCore.reuses(c: ClientReactorCore) -> u64
```

<div class="ref-item" id="http-ClientReactorCore-shutdown"><a class="ref-name" href="#http-ClientReactorCore-shutdown">http.ClientReactorCore.shutdown</a></div>

```blood sig
pub fn ClientReactorCore.shutdown(move c: ClientReactorCore) needs { std.sys.Net, std.sys.Poll }
```

Immediately aborts and closes every active, idle, and closing socket, discards undrained
events (consuming any linear `BodyHandle`s), and closes the `Poller`.

<div class="ref-item" id="http-ClientReactorCore-slot_rx_cap"><a class="ref-name" href="#http-ClientReactorCore-slot_rx_cap">http.ClientReactorCore.slot_rx_cap</a></div>

```blood sig
pub fn ClientReactorCore.slot_rx_cap(c: ClientReactorCore, slot: u32) -> u64
```

Peak receive-buffer capacity currently held by `slot` (`0` when empty or out of range).

<div class="ref-item" id="http-ClientReactorCore-slot_watched"><a class="ref-name" href="#http-ClientReactorCore-slot_watched">http.ClientReactorCore.slot_watched</a></div>

```blood sig
pub fn ClientReactorCore.slot_watched(c: ClientReactorCore, slot: u32) -> std.sys.Interest
```

Current registered poll interest for `slot` (empty when deregistered or out of range).

<div class="ref-item" id="http-ClientReactorCore-submit_cancel"><a class="ref-name" href="#http-ClientReactorCore-submit_cancel">http.ClientReactorCore.submit_cancel</a></div>

```blood sig
pub fn ClientReactorCore.submit_cancel(mut c: ClientReactorCore, ticket: ReactorTicket, now_ns: u64) -> bool needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random }
```

Immediately cancels an in-flight open, read, queued waiter, or draining `ClosingTls` slot.
Never sends `close_notify`. Returns `true` if the ticket matched a live cancellable slot.

<div class="ref-item" id="http-ClientReactorCore-submit_close"><a class="ref-name" href="#http-ClientReactorCore-submit_close">http.ClientReactorCore.submit_close</a></div>

```blood sig
pub fn ClientReactorCore.submit_close(mut c: ClientReactorCore, move handle: BodyHandle, abort: bool, now_ns: u64) -> Result<(ReactorTicket, bool), ClientError> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random }
```

Consumes `handle` and releases its slot and underlying transport. Returns `(ticket, done_now)`;
when `done_now` is `false`, a non-aborted TLS `close_notify` is still draining (up to 50 ms)
and `ReactorEvent.Closed` will fire when it finishes or is cancelled. Closing while a
`ReadingBody` read is in flight aborts the pending read without emitting `ReadFailed`,
closes the transport immediately, and emits only `ReactorEvent.Closed`.

<div class="ref-item" id="http-ClientReactorCore-submit_open"><a class="ref-name" href="#http-ClientReactorCore-submit_open">http.ClientReactorCore.submit_open</a></div>

```blood sig
pub fn ClientReactorCore.submit_open(mut c: ClientReactorCore, move prep: PreparedOpen, now_ns: u64) -> ReactorTicket needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random }
```

Submits a prepared request into the reactor. May complete or fail immediately (emitting a
`ReactorEvent` before returning) when the socket connects/fails synchronously or hits cache.

<div class="ref-item" id="http-ClientReactorCore-submit_read"><a class="ref-name" href="#http-ClientReactorCore-submit_read">http.ClientReactorCore.submit_read</a></div>

```blood sig
pub fn ClientReactorCore.submit_read(mut c: ClientReactorCore, handle: BodyHandle, max_bytes: u64, now_ns: u64) -> Result<(), ClientError> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random }
```

Starts a streaming body read of up to `max_bytes` bytes on `handle`.
Returns immediately via `ReactorEvent.ReadDone` when `max_bytes == 0`, the body is already
finished, or decoded bytes are already buffered.

<div class="ref-item" id="http-ClientReactorCore-take_events"><a class="ref-name" href="#http-ClientReactorCore-take_events">http.ClientReactorCore.take_events</a></div>

```blood sig
pub fn ClientReactorCore.take_events(mut c: ClientReactorCore) -> Vec<ReactorEvent>
```

Moves all queued completion events out in FIFO order.

<div class="ref-item" id="http-ClientReactorCore-wait_poll"><a class="ref-name" href="#http-ClientReactorCore-wait_poll">http.ClientReactorCore.wait_poll</a></div>

```blood sig
pub fn ClientReactorCore.wait_poll(mut c: ClientReactorCore, timeout_ns: Option<u64>) -> u64 needs { std.sys.Poll, std.sys.Clock } fails { std.sys.IoError }
```

Blocks on `Poll.wait_timers` without dispatching events (used by the `Client.Reactor` leader-follower
loop to drain commands between waking and dispatching). `EINTR` returns `0`.

<div class="ref-item" id="http-ClientReactorCore-waker"><a class="ref-name" href="#http-ClientReactorCore-waker">http.ClientReactorCore.waker</a></div>

```blood sig
pub fn ClientReactorCore.waker(mut c: ClientReactorCore, token: std.sys.Token) -> std.sys.Waker fails { std.sys.IoError }
```

Attaches a cross-thread `Waker` to the reactor's `Poller` (used by `Client.Reactor`).

<div class="ref-item" id="http-PreparedOpen-zeroize"><a class="ref-name" href="#http-PreparedOpen-zeroize">http.PreparedOpen.zeroize</a></div>

```blood sig
pub fn PreparedOpen.zeroize(move prep: PreparedOpen)
```

Zeroizes the URL, serialized request head, and body buffers owned by `prep`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_ClientReactorConfig">std.Eq for http.ClientReactorConfig</code> <code id="http-Eq_for_ReactorTicket">std.Eq for http.ReactorTicket</code> <code id="http-Eq_for_SlotDeadline">std.Eq for http.SlotDeadline</code> <code id="http-Show_for_ClientReactorConfig">std.Show for http.ClientReactorConfig</code> <code id="http-Show_for_ReactorTicket">std.Show for http.ReactorTicket</code></p>


## pkg/http/h1/pool.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-FetchReply"><a class="ref-name" href="#http-FetchReply">http.FetchReply</a></div>

```blood sig
pub struct FetchReply { status: u16, headers: str, body: std.Vec<u8>, trailers: str, final_url: str }
```

The final reply returned by `Pool.send`, together with `final_url` after any redirects.

<div class="ref-item" id="http-FetchRequest"><a class="ref-name" href="#http-FetchRequest">http.FetchRequest</a></div>

```blood sig
pub struct FetchRequest { url: str, method: Method, headers: str, body: FetchBody, max_bytes: u64, timeout_ms: u64, max_redirects: u8, allow_http: bool, allow_private_ips: bool, redirect_host_suffixes: std.Option<std.Vec<str>> }
```

One HTTP/1.1 request executed by `Pool.send`. `allow_http` permits cleartext `http://`
(an `https://` redirect never downgrades to `http://`), `allow_private_ips` permits
non-global RFC 6890 addresses, and `max_redirects: 0` returns the first 3xx reply verbatim.

<div class="ref-item" id="http-Pool"><a class="ref-name" href="#http-Pool">http.Pool</a></div>

```blood sig
pub struct Pool { dials: u64, reuses: u64, .. }
```

Bounded, origin-keyed keep-alive HTTP/1.1 connection pool.
Holds linear socket handles and must be consumed via `Pool.close`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-FetchBody"><a class="ref-name" href="#http-FetchBody">http.FetchBody</a></div>

```blood sig
pub enum FetchBody { Empty, Text { value: str }, Bytes { value: std.Vec<u8> } }
```

A request body in one of three shapes: empty, UTF-8 text, or raw bytes.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-FETCH_REDIRECTS"><a class="ref-name" href="#http-FETCH_REDIRECTS">http.FETCH_REDIRECTS</a></div>

```blood sig
pub const FETCH_REDIRECTS: u8
```

Default maximum 3xx redirect hops followed by `Pool.send`.

<div class="ref-item" id="http-FETCH_TIMEOUT_MS"><a class="ref-name" href="#http-FETCH_TIMEOUT_MS">http.FETCH_TIMEOUT_MS</a></div>

```blood sig
pub const FETCH_TIMEOUT_MS: u64
```

Default whole-exchange deadline (connect through last redirect's body byte) in milliseconds.

<div class="ref-item" id="http-POOL_DEFAULT_MAX_TOTAL"><a class="ref-name" href="#http-POOL_DEFAULT_MAX_TOTAL">http.POOL_DEFAULT_MAX_TOTAL</a></div>

```blood sig
pub const POOL_DEFAULT_MAX_TOTAL: u64
```

Default upper bound on total idle connections retained across all origins when using `Pool.new`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-Pool-clear"><a class="ref-name" href="#http-Pool-clear">http.Pool.clear</a></div>

```blood sig
pub fn Pool.clear(mut p: Pool) needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

Closes every idle connection currently retained in `p` without consuming the pool.

<div class="ref-item" id="http-Pool-close"><a class="ref-name" href="#http-Pool-close">http.Pool.close</a></div>

```blood sig
pub fn Pool.close(move p: Pool) needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

Consumes `p` and closes every retained idle connection.

<div class="ref-item" id="http-Pool-idle"><a class="ref-name" href="#http-Pool-idle">http.Pool.idle</a></div>

```blood sig
pub fn Pool.idle(p: Pool) -> u64
```

Number of idle connections currently retained in `p`.

<div class="ref-item" id="http-Pool-new"><a class="ref-name" href="#http-Pool-new">http.Pool.new</a></div>

```blood sig
pub fn Pool.new(max_per_origin: u64, idle_ttl_ms: u64) -> Pool
```

Creates a pool retaining up to `max_per_origin` idle connections per origin (counted
across all `allow_private_ips` and `TrustStore` policies for that origin; links with
distinct policies or `TrustStore.fingerprint()` are never shared) for `idle_ttl_ms`
milliseconds, capped globally at `min(max_per_origin * 8, 64)`.
Passing `0` for `max_per_origin` or `idle_ttl_ms` disables retention.

<div class="ref-item" id="http-Pool-prune"><a class="ref-name" href="#http-Pool-prune">http.Pool.prune</a></div>

```blood sig
pub fn Pool.prune(mut p: Pool) needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

Closes idle connections whose age has reached `idle_ttl_ms`. Also called before every checkout.
Expired links are closed immediately without waiting on TLS shutdown so pruning cannot stall a request.

<div class="ref-item" id="http-Pool-send"><a class="ref-name" href="#http-Pool-send">http.Pool.send</a></div>

```blood sig
pub fn Pool.send(mut p: Pool, req: FetchRequest, roots: tls.TrustStore) -> FetchReply needs { std.sys.Net, std.sys.Clock, std.sys.Poll, std.sys.Random, HostLookup } fails { FetchError }
```

Executes `req` over a matching idle connection when available (otherwise dialing fresh),
enforcing `max_bytes`, `timeout_ms`, `allow_http`, `allow_private_ips`, TLS `roots`,
and `max_redirects`. Retries once on a stale pooled connection pre-byte drop for
`GET` and `HEAD` requests only.

<div class="ref-item" id="http-Pool-with_max_total"><a class="ref-name" href="#http-Pool-with_max_total">http.Pool.with_max_total</a></div>

```blood sig
pub fn Pool.with_max_total(max_per_origin: u64, max_total: u64, idle_ttl_ms: u64) -> Pool
```

Creates a pool with explicit per-origin (`max_per_origin`) and global (`max_total`)
idle-connection caps and `idle_ttl_ms` retention window. `max_per_origin` counts all
retained links for an origin across policies; distinct `allow_private_ips` or
`TrustStore.fingerprint()` values are never shared.
Passing `0` for any of the three arguments disables retention.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_FetchBody">std.Eq for http.FetchBody</code></p>


## pkg/http/h1/response.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-ChunkWriter"><a class="ref-name" href="#http-ChunkWriter">http.ChunkWriter</a></div>

```blood sig
pub linear struct ChunkWriter
```

One streaming body. On HTTP/1.1 it is chunked (`enabled`); on an HTTP/1.0 peer it is
close-delimited (`raw`), writing payload bytes without any chunk framing. A zero-length
write is a no-op; only `finish_chunks` writes the terminating chunk.

<div class="ref-item" id="http-DateCache"><a class="ref-name" href="#http-DateCache">http.DateCache</a></div>

```blood sig
pub struct http.DateCache
```

Per-reactor 1 Hz RFC 9110 `Date` header cache: formats `date_header` at most once per whole
wall-clock second and reuses the 37-byte line across every turn in that second.

<div class="ref-item" id="http-PreparedReply"><a class="ref-name" href="#http-PreparedReply">http.PreparedReply</a></div>

```blood sig
pub struct PreparedReply
```

An immutable representation for cacheable handlers. Preformat status, fields
and length once. The per-worker serialized head is reused only for the exact
same Date and persistence. HEAD never copies the body.

<div class="ref-item" id="http-ResponseBody"><a class="ref-name" href="#http-ResponseBody">http.ResponseBody</a></div>

```blood sig
pub linear struct http.ResponseBody
```

A response whose body is being written straight into the send buffer after a reserved
`Content-Length` slot. `linear`, so it must reach `end_response`, which fills the slot.

<div class="ref-item" id="http-ResponseWriter"><a class="ref-name" href="#http-ResponseWriter">http.ResponseWriter</a></div>

```blood sig
pub linear struct http.ResponseWriter
```

A response whose status line is written into the send buffer and whose header lines are
still being added. Finish it with `finish_headers`, `begin_body` or `begin_chunks`.
`http10` records that the peer spoke HTTP/1.0 so `begin_chunks` uses close-delimited
framing instead of `Transfer-Encoding: chunked`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-begin_body"><a class="ref-name" href="#http-begin_body">http.begin_body</a></div>

```blood sig
pub fn http.begin_body(mut tx: std.bytes.Bytes, move r: http.ResponseWriter) -> http.ResponseBody
```

Ends the header lines with a reserved 6-digit `Content-Length` slot and the blank line;
what is appended to `tx` from here on is the body.

<div class="ref-item" id="http-begin_body_sized"><a class="ref-name" href="#http-begin_body_sized">http.begin_body_sized</a></div>

```blood sig
pub fn http.begin_body_sized(mut tx: std.bytes.Bytes, move r: http.ResponseWriter, body_len: u64) -> http.ResponseBody
```

`begin_body` when the body length is already known: reserve an exact-width
`Content-Length` slot (`digits(body_len)`) and room for the head plus body upfront, so
`end_response` fills the slot in place with no extra padding when `body_len` bytes are
written (shifting the body right if more digits are needed, or right-aligning with OWS if fewer).

<div class="ref-item" id="http-begin_chunked_request"><a class="ref-name" href="#http-begin_chunked_request">http.begin_chunked_request</a></div>

```blood sig
pub fn begin_chunked_request(mut tx: std.bytes.Bytes, method: Method, url: Url, headers: str, keep_alive: bool) -> ChunkWriter fails { BadUrl }
```

<div class="ref-item" id="http-begin_chunks"><a class="ref-name" href="#http-begin_chunks">http.begin_chunks</a></div>

```blood sig
pub fn begin_chunks(mut tx: std.bytes.Bytes, move response: ResponseWriter) -> ChunkWriter
```

<div class="ref-item" id="http-begin_response"><a class="ref-name" href="#http-begin_response">http.begin_response</a></div>

```blood sig
pub fn http.begin_response(mut tx: std.bytes.Bytes, status: u16, date: [u8]) -> http.ResponseWriter
```

Appends the status line for `status` (clamped to `500` if outside `100..=599`), then `date`
(a single valid `Date: value\r\n` header line, or empty for none).

<div class="ref-item" id="http-begin_response_minor"><a class="ref-name" href="#http-begin_response_minor">http.begin_response_minor</a></div>

```blood sig
pub fn http.begin_response_minor(mut tx: std.bytes.Bytes, status: u16, date: [u8], minor: u8) -> http.ResponseWriter
```

`begin_response` for a peer speaking `minor` (`0` = HTTP/1.0, `1` = HTTP/1.1). The
response remembers the peer version so `begin_chunks` never emits chunked framing to HTTP/1.0.

<div class="ref-item" id="http-ChunkWriter-abort"><a class="ref-name" href="#http-ChunkWriter-abort">http.ChunkWriter.abort</a></div>

```blood sig
pub fn ChunkWriter.abort(move w: ChunkWriter)
```

Consumes `w` without emitting the `0\r\n\r\n` terminating chunk so a peer detects truncation
cleanly when a producer fails mid-stream.

<div class="ref-item" id="http-ChunkWriter-finish"><a class="ref-name" href="#http-ChunkWriter-finish">http.ChunkWriter.finish</a></div>

```blood sig
pub fn ChunkWriter.finish(move w: ChunkWriter, mut tx: std.bytes.Bytes, trailers: str) -> bool
```

Finishes `w`, emitting the terminating chunk and optional validated CRLF `trailers`. Delegates
to `finish_chunks`.

<div class="ref-item" id="http-ChunkWriter-write"><a class="ref-name" href="#http-ChunkWriter-write">http.ChunkWriter.write</a></div>

```blood sig
pub fn ChunkWriter.write(w: ChunkWriter, mut tx: std.bytes.Bytes, bytes: [u8])
```

Writes `bytes` as one chunk (or raw bytes on HTTP/1.0). Delegates to `write_chunk`.

<div class="ref-item" id="http-ChunkWriter-write_str"><a class="ref-name" href="#http-ChunkWriter-write_str">http.ChunkWriter.write_str</a></div>

```blood sig
pub fn ChunkWriter.write_str(w: ChunkWriter, mut tx: std.bytes.Bytes, text: str)
```

Writes UTF-8 `text` as one chunk (or raw bytes on HTTP/1.0). Delegates to `write_chunk`.

<div class="ref-item" id="http-date_header"><a class="ref-name" href="#http-date_header">http.date_header</a></div>

```blood sig
pub fn http.date_header(t: std.time.Timestamp) -> [u8; 37]
```

The `Date` header line for `t`, `Date: Mon, 02 Nov 2026 23:15:04 GMT\r\n` (RFC 9110
IMF-fixdate, always 37 bytes). A server formats it once a second and appends the copy.

<div class="ref-item" id="http-DateCache-header"><a class="ref-name" href="#http-DateCache-header">http.DateCache.header</a></div>

```blood sig
pub fn http.DateCache.header(mut cache: http.DateCache, t: std.time.Timestamp) -> [u8; 37]
```

Returns the 37-byte RFC 9110 `Date` header line for `t`, recomputing only when the whole UTC
second changes.

<div class="ref-item" id="http-DateCache-new"><a class="ref-name" href="#http-DateCache-new">http.DateCache.new</a></div>

```blood sig
pub fn http.DateCache.new() -> http.DateCache
```

<div class="ref-item" id="http-DateCache-now"><a class="ref-name" href="#http-DateCache-now">http.DateCache.now</a></div>

```blood sig
pub fn http.DateCache.now(mut cache: http.DateCache) -> http.Now needs { std.sys.Clock }
```

Reads monotonic milliseconds (`Clock.now`) and the 1 Hz cached wall-clock `Date` line (`Clock.wall`).

<div class="ref-item" id="http-end_response"><a class="ref-name" href="#http-end_response">http.end_response</a></div>

```blood sig
pub fn http.end_response(mut tx: std.bytes.Bytes, move r: http.ResponseBody)
```

Right-aligns the decimal length in the slot; the remaining leading spaces are HTTP OWS, and
the body and CRLF stay put. A body longer than the slot moves right to make room for the
extra digits, so a response of any length goes out whole.

<div class="ref-item" id="http-finish_chunks"><a class="ref-name" href="#http-finish_chunks">http.finish_chunks</a></div>

```blood sig
pub fn finish_chunks(mut tx: std.bytes.Bytes, move w: ChunkWriter, trailers: str) -> bool
```

`trailers` is empty or whole, CRLF-terminated lines. Invalid trailers are
rejected as a unit; the stream still receives its required terminator.

<div class="ref-item" id="http-finish_headers"><a class="ref-name" href="#http-finish_headers">http.finish_headers</a></div>

```blood sig
pub fn http.finish_headers(mut tx: std.bytes.Bytes, move r: http.ResponseWriter)
```

Ends the header lines with the blank line and no `Content-Length`: what follows is a stream
whose length is not known when the head goes out (`text/event-stream`), and the connection
writes it until it closes.

<div class="ref-item" id="http-PreparedReply-new"><a class="ref-name" href="#http-PreparedReply-new">http.PreparedReply.new</a></div>

```blood sig
pub fn PreparedReply.new(status: u16, content_type: str, move body: std.bytes.Bytes) -> PreparedReply
```

<div class="ref-item" id="http-PreparedReply-write"><a class="ref-name" href="#http-PreparedReply-write">http.PreparedReply.write</a></div>

```blood sig
pub fn PreparedReply.write(mut r: PreparedReply, mut tx: std.bytes.Bytes, date: [u8], close: bool, mode: BodyMode)
```

<div class="ref-item" id="http-push_header"><a class="ref-name" href="#http-push_header">http.push_header</a></div>

```blood sig
pub fn http.push_header(mut tx: std.bytes.Bytes, r: http.ResponseWriter, name: str, value: str) -> bool
```

Appends the header line `name: value` to the response `r` is writing, and says whether it did: a
name that is not a token, or a value with CR, LF or another control byte (a line of its own), is refused.

<div class="ref-item" id="http-push_header_lines"><a class="ref-name" href="#http-push_header_lines">http.push_header_lines</a></div>

```blood sig
pub fn http.push_header_lines(mut tx: std.bytes.Bytes, r: http.ResponseWriter, lines: str)
```

Appends `lines`, whole header lines each ending in CRLF (`"Server: blood\r\n"`), to the
response `r` is writing. Refuses (drops whole) any input containing blank lines, bare CR/LF,
NUL/control bytes, or invalid header token names.

<div class="ref-item" id="http-reason"><a class="ref-name" href="#http-reason">http.reason</a></div>

```blood sig
pub fn http.reason(status: u16) -> str
```

The standard reason phrase for `status` (`OK`, `Not Found`), or an empty one for a code
without one: `status_line` between the code and the CRLF.

<div class="ref-item" id="http-ResponseBody-finish"><a class="ref-name" href="#http-ResponseBody-finish">http.ResponseBody.finish</a></div>

```blood sig
pub fn ResponseBody.finish(move r: ResponseBody, mut tx: std.bytes.Bytes)
```

Finalizes `r`, filling in its reserved `Content-Length` slot. Delegates to `end_response`.

<div class="ref-item" id="http-ResponseWriter-begin_body"><a class="ref-name" href="#http-ResponseWriter-begin_body">http.ResponseWriter.begin_body</a></div>

```blood sig
pub fn ResponseWriter.begin_body(move r: ResponseWriter, mut tx: std.bytes.Bytes) -> ResponseBody
```

Ends `r`'s header block with a reserved `Content-Length` slot. Delegates to `begin_body`.

<div class="ref-item" id="http-ResponseWriter-begin_body_sized"><a class="ref-name" href="#http-ResponseWriter-begin_body_sized">http.ResponseWriter.begin_body_sized</a></div>

```blood sig
pub fn ResponseWriter.begin_body_sized(move r: ResponseWriter, mut tx: std.bytes.Bytes, body_len: u64) -> ResponseBody
```

Ends `r`'s header block with an exact-width `Content-Length` slot for `body_len`. Delegates to
`begin_body_sized`.

<div class="ref-item" id="http-ResponseWriter-begin_chunks"><a class="ref-name" href="#http-ResponseWriter-begin_chunks">http.ResponseWriter.begin_chunks</a></div>

```blood sig
pub fn ResponseWriter.begin_chunks(move r: ResponseWriter, mut tx: std.bytes.Bytes) -> ChunkWriter
```

Transitions `r` into a chunked (or HTTP/1.0 close-delimited) body. Delegates to `begin_chunks`.

<div class="ref-item" id="http-ResponseWriter-chunked"><a class="ref-name" href="#http-ResponseWriter-chunked">http.ResponseWriter.chunked</a></div>

```blood sig
pub fn ResponseWriter.chunked(move r: ResponseWriter, mut tx: std.bytes.Bytes, body: |ChunkWriter, mut std.bytes.Bytes| -> () fails E) fails E
```

Streams a chunked (or HTTP/1.0 close-delimited) body for `r` into `tx`. Companion to
`with_chunks`: writes the terminating chunk on normal return and aborts without a terminator
on failure.

<div class="ref-item" id="http-ResponseWriter-finish_headers"><a class="ref-name" href="#http-ResponseWriter-finish_headers">http.ResponseWriter.finish_headers</a></div>

```blood sig
pub fn ResponseWriter.finish_headers(move r: ResponseWriter, mut tx: std.bytes.Bytes)
```

Ends `r`'s header block with the blank line and no `Content-Length`. Delegates to
`finish_headers`.

<div class="ref-item" id="http-ResponseWriter-header"><a class="ref-name" href="#http-ResponseWriter-header">http.ResponseWriter.header</a></div>

```blood sig
pub fn ResponseWriter.header(r: ResponseWriter, mut tx: std.bytes.Bytes, name: str, value: str) -> bool
```

Appends the header line `name: value` to `r`. Delegates to `push_header`.

<div class="ref-item" id="http-ResponseWriter-header_lines"><a class="ref-name" href="#http-ResponseWriter-header_lines">http.ResponseWriter.header_lines</a></div>

```blood sig
pub fn ResponseWriter.header_lines(r: ResponseWriter, mut tx: std.bytes.Bytes, lines: str)
```

Appends validated CRLF-terminated header `lines` to `r`. Delegates to `push_header_lines`.

<div class="ref-item" id="http-ResponseWriter-sse"><a class="ref-name" href="#http-ResponseWriter-sse">http.ResponseWriter.sse</a></div>

```blood sig
pub fn ResponseWriter.sse(move r: ResponseWriter, mut tx: std.bytes.Bytes) -> SseWriter
```

Transitions `r` into a Server-Sent Events stream, replacing any conflicting framing or SSE
control headers. Delegates to `SseWriter.from_response`.

<div class="ref-item" id="http-ResponseWriter-write_json"><a class="ref-name" href="#http-ResponseWriter-write_json">http.ResponseWriter.write_json</a></div>

```blood sig
pub fn ResponseWriter.write_json<T: std.Json>(move r: ResponseWriter, mut tx: std.bytes.Bytes, value: T)
```

Writes `value` as `application/json` directly into `tx` via [`std.json.Writer.from_bytes`](std-json.html#std-json-Writer-from_bytes) (no
intermediate `str` allocation), paired with `begin_body` / `end_response`'s reserved
6-digit `Content-Length` slot (right-aligned with RFC 9110 OWS; expands automatically when the
encoded body exceeds 6 digits).

For statuses with a representation, replaces any prior `Content-Type` header on `r` and clears
prior framing headers while leaving earlier bytes in `tx` untouched. Bodyless statuses (`1xx`,
`204`, `205`, `304`) skip JSON encoding and emit no body (`205` emits `Content-Length: 0`).

<div class="ref-item" id="http-status_line"><a class="ref-name" href="#http-status_line">http.status_line</a></div>

```blood sig
pub fn http.status_line(status: u16) -> str
```

The whole status line for `status` (`HTTP/1.1 200 OK\r\n`), so a response starts with one
copy of a precomputed line, or an empty one for a code without a reason phrase.

<div class="ref-item" id="http-with_chunks"><a class="ref-name" href="#http-with_chunks">http.with_chunks</a></div>

```blood sig
pub fn with_chunks(mut tx: std.bytes.Bytes, move response: ResponseWriter, body: |ChunkWriter, mut std.bytes.Bytes| -> () fails E) fails E
```

Streams a chunked (or HTTP/1.0 close-delimited) body for `response` into `tx`.

Writes the terminating `0\r\n\r\n` chunk with no trailers when `body` completes normally. When
`body` fails with `E`, consumes the `ChunkWriter` via `ChunkWriter.abort` without writing a
terminator so peers detect truncation instead of treating a partial body as complete.

<div class="ref-item" id="http-write_chunk"><a class="ref-name" href="#http-write_chunk">http.write_chunk</a></div>

```blood sig
pub fn write_chunk(mut tx: std.bytes.Bytes, w: ChunkWriter, bytes: [u8])
```

<div class="ref-item" id="http-write_json_response"><a class="ref-name" href="#http-write_json_response">http.write_json_response</a></div>

```blood sig
pub fn write_json_response<T: std.Json>(mut tx: std.bytes.Bytes, status: u16, headers: str, value: T, date: [u8], close: bool, mode: BodyMode)
```

Appends a complete HTTP/1.1 `application/json` response directly into `tx` via
[`std.json.Writer.from_bytes`](std-json.html#std-json-Writer-from_bytes) (no intermediate `str` allocation), framed with `begin_body` /
`end_response`'s reserved 6-digit `Content-Length` slot (right-aligned with RFC 9110 OWS;
expands automatically when the encoded body exceeds 6 digits).

Clamps `status` outside `100..=599` to `500`, emits `date` only when valid, filters `headers`
line-by-line (dropping malformed, bare-CR/LF, `Content-Type`, `Connection`, `Trailer`,
`Upgrade`, and framing lines individually via `write_header_lines`), emits `Connection: close`
only when `close && status >= 200` (never on interim `1xx`), skips encoding on `1xx`, `204`,
`205` (`Content-Length: 0`), and `304`, and under `BodyMode.HeadOnly` keeps the exact encoded
`Content-Length` while dropping the body (preserving any earlier bytes in `tx`).

<div class="ref-item" id="http-write_upgrade_response"><a class="ref-name" href="#http-write_upgrade_response">http.write_upgrade_response</a></div>

```blood sig
pub fn http.write_upgrade_response(mut tx: std.bytes.Bytes, protocol: str, extra_headers: str, date: [u8]) -> bool
```

Appends a complete `101 Switching Protocols` response for `protocol` plus `extra_headers`
(whole CRLF lines) and the blank line. No `Content-Length` or `Transfer-Encoding` is written;
invalid extra header lines are dropped as a unit. Returns `false` for an invalid protocol.

<div class="ref-item" id="http-write_websocket_upgrade"><a class="ref-name" href="#http-write_websocket_upgrade">http.write_websocket_upgrade</a></div>

```blood sig
pub fn http.write_websocket_upgrade(mut tx: std.bytes.Bytes, client_key: str, extra_headers: str, date: [u8]) -> bool
```

Appends a complete RFC 6455 WebSocket upgrade response (`101`, `Upgrade: websocket`,
`Connection: Upgrade`, `Sec-WebSocket-Accept: websocket_accept_key(client_key)`) with
optional extra CRLF header lines. No body framing headers are written. Returns `false`
without modifying `tx` for an invalid client key.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Handler_for_PreparedReply">Handler for http.PreparedReply</code></p>


## pkg/http/h1/socket.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-H1Server"><a class="ref-name" href="#http-H1Server">http.H1Server</a></div>

```blood sig
pub struct H1Server
```

<div class="ref-item" id="http-Socket"><a class="ref-name" href="#http-Socket">http.Socket</a></div>

```blood sig
pub struct Socket
```

Reusable, buffered, deadline-bounded plain TCP or TLS 1.3 byte stream owning its descriptor
and readiness queue. Consume on every path via `Socket.close` or `Socket.close_before`.

Unread bytes decoded or received ahead of a caller's request remain buffered and are preserved
across interleaved `Socket.read`, `Socket.read_line`, and `Socket.read_line_str` calls.
Deadlines are absolute monotonic nanoseconds from `std.sys.Clock.now()` (construct one with
[`http.read_deadline`](pkg-http.html#http-read_deadline)); `std.u64.MAX` disables the deadline and waits without a timeout.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-Negotiated"><a class="ref-name" href="#http-Negotiated">http.Negotiated</a></div>

```blood sig
pub enum Negotiated { Http1 { peer: H1Server }, Http2 { peer: H2Socket } }
```

HTTP on one accepted TLS 1.3 connection. The server's ALPN preference
determines the protocol. No negotiated protocol means HTTP/1.1 only.

<div class="ref-item" id="http-poll-Wait"><a class="ref-name" href="#http-poll-Wait">http.poll.Wait</a></div>

```blood sig
pub enum http.poll.Wait { Ready, TimedOut, Cancelled }
```

Outcome of [`http.poll.wait_until`](pkg-http.html#http-poll-wait_until).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-poll-MAX_SLICE_NS"><a class="ref-name" href="#http-poll-MAX_SLICE_NS">http.poll.MAX_SLICE_NS</a></div>

```blood sig
pub const http.poll.MAX_SLICE_NS: u64
```

Longest single `std.sys.Poll.wait` slice (fits Darwin `kevent`'s `INT_MAX` seconds cap).
Matches `FETCH_WAIT_SLICE_NS` in `pkg/http/h1/fetch.blood`; shared with `pkg/http/tls`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-accept_tls"><a class="ref-name" href="#http-accept_tls">http.accept_tls</a></div>

```blood sig
pub fn accept_tls(move fd: std.os.Fd, server: tls.TlsServer, config: H2Config, deadline: u64) -> Negotiated needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random } fails { FetchError }
```

Takes ownership of `fd` on all paths. Configure `server` for ["h2",
"http/1.1"]. Only a positive ALPN "h2" selection admits HTTP/2.

<div class="ref-item" id="http-H1Server-close"><a class="ref-name" href="#http-H1Server-close">http.H1Server.close</a></div>

```blood sig
pub fn H1Server.close(move peer: H1Server) needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

<div class="ref-item" id="http-H1Server-serve"><a class="ref-name" href="#http-H1Server-serve">http.H1Server.serve</a></div>

```blood sig
pub fn H1Server.serve<H: Handler + ?Discard>(move peer: H1Server, mut h: H, config: Config) needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { FetchError }
```

Drive one TLS client through the same Conn and Handler as the reactor.
Phase deadlines are absolute monotonic milliseconds; readiness waits use
nanoseconds. A pending pipeline is serviced before reading another record.

<div class="ref-item" id="http-poll-timeout_until"><a class="ref-name" href="#http-poll-timeout_until">http.poll.timeout_until</a></div>

```blood sig
pub fn http.poll.timeout_until(deadline_ns: Option<u64>, max_slice_ns: Option<u64>) -> Option<Option<u64>> needs { std.sys.Clock }
```

Computes the next `std.sys.Poll.wait` timeout until `deadline_ns` (clamped to
[`http.poll.MAX_SLICE_NS`](pkg-http.html#http-poll-MAX_SLICE_NS) when finite, and further capped by `max_slice_ns` when set).
Returns `None` once a finite `deadline_ns` has passed, `Some(None)` for an unbounded wait,
or `Some(Some(slice_ns))` for the next slice.

<div class="ref-item" id="http-poll-wait_once"><a class="ref-name" href="#http-poll-wait_once">http.poll.wait_once</a></div>

```blood sig
pub fn http.poll.wait_once(mut poll: std.sys.Poller, mut events: Vec<std.sys.PollEvent>, timeout_ns: Option<u64>) -> u64 needs { std.sys.Poll } fails { std.sys.IoError }
```

Runs one `std.sys.Poll.wait` slice for `timeout_ns`, treating `EINTR` as `0` ready events.

<div class="ref-item" id="http-poll-wait_until"><a class="ref-name" href="#http-poll-wait_until">http.poll.wait_until</a></div>

```blood sig
pub fn http.poll.wait_until(mut poll: std.sys.Poller, mut events: Vec<std.sys.PollEvent>, deadline_ns: Option<u64>, max_slice_ns: Option<u64> = .None) -> http.poll.Wait needs { std.sys.Poll, std.sys.Clock } fails { std.sys.IoError }
```

Waits on `poll` (already registered/modified by the caller) until `ready > 0`, the calling
task scope is cancelled, or `deadline_ns` expires, retrying `EINTR` and clamping each finite
slice to [`http.poll.MAX_SLICE_NS`](pkg-http.html#http-poll-MAX_SLICE_NS) (and `max_slice_ns` when set). Resamples `Clock.now()`
before each `Poll.wait` so time spent in `Poll.modify_fd` counts against the budget.
Cancellation wins over deadline expiry, readiness, and wait errors. Any `max_slice_ns` below
`1 ms` (`1_000_000` ns, including `Some(0)`) is clamped up to `1 ms` to avoid busy-spinning
on `epoll_pwait2`/`kevent64`; a finite `deadline_ns` with less than `1 ms` remaining is still
honored unchanged.

<div class="ref-item" id="http-sockaddr_in6_for"><a class="ref-name" href="#http-sockaddr_in6_for">http.sockaddr_in6_for</a></div>

```blood sig
pub fn http.sockaddr_in6_for(os: u8, port: u16, hi: u64, lo: u64) -> std.os.SockAddrIn
```

`sockaddr_in6` bytes in the 128-byte [`std.os.SockAddrIn`](std-os.html#std-os-SockAddrIn) storage if `os` is Linux (`0`),
macOS (`1`) or Windows (`2`). `port` is host byte order; `hi`/`lo` are the two big-endian
halves of the IPv6 address. Delegates layout encoding to [`std.os.sockaddr_in6_for`](std-os.html#std-os-sockaddr_in6_for) with
`scope_id = 0` (Darwin: `len = 28, family = 30`; Linux: `len = 10, family = 0`; Windows:
`len = 23, family = 0`; other codes follow `std.os.sockaddr_in6_for`'s Wasm mapping).

<div class="ref-item" id="http-Socket-alpn"><a class="ref-name" href="#http-Socket-alpn">http.Socket.alpn</a></div>

```blood sig
pub fn Socket.alpn(s: Socket) -> Option<str>
```

Negotiated ALPN protocol for a TLS socket, or `None` for cleartext or when ALPN was omitted.

<div class="ref-item" id="http-Socket-buffered"><a class="ref-name" href="#http-Socket-buffered">http.Socket.buffered</a></div>

```blood sig
pub fn Socket.buffered(s: Socket) -> u64
```

Number of unread plaintext bytes already buffered in memory.

<div class="ref-item" id="http-Socket-close"><a class="ref-name" href="#http-Socket-close">http.Socket.close</a></div>

```blood sig
pub fn Socket.close(move s: Socket) needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

Closes `s`, sending a best-effort TLS `close_notify` up to `FETCH_CLOSE_BUDGET_NS`.

<div class="ref-item" id="http-Socket-close_before"><a class="ref-name" href="#http-Socket-close_before">http.Socket.close_before</a></div>

```blood sig
pub fn Socket.close_before(move s: Socket, until: u64) needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

Closes `s`, sending a best-effort TLS `close_notify` until `until` (`0` aborts immediately
without sending `close_notify`).

<div class="ref-item" id="http-Socket-flush"><a class="ref-name" href="#http-Socket-flush">http.Socket.flush</a></div>

```blood sig
pub fn Socket.flush(mut s: Socket, deadline: u64) needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { std.sys.IoError, tls.Error }
```

Drains any queued TLS ciphertext before `deadline` (no-op on cleartext sockets).

<div class="ref-item" id="http-Socket-from_fd"><a class="ref-name" href="#http-Socket-from_fd">http.Socket.from_fd</a></div>

```blood sig
pub fn Socket.from_fd(move fd: std.os.Fd) -> Socket needs { std.sys.Net, std.sys.Poll } fails { std.sys.IoError }
```

Takes ownership of a connected plain TCP descriptor on all paths, switches it to non-blocking
mode, and registers it on a fresh `std.sys.Poller`.

<div class="ref-item" id="http-Socket-from_tls"><a class="ref-name" href="#http-Socket-from_tls">http.Socket.from_tls</a></div>

```blood sig
pub fn Socket.from_tls(move stream: tls.io.Stream) -> Socket needs { std.sys.Net, std.sys.Poll } fails { std.sys.IoError }
```

Takes ownership of an established non-blocking `tls.io.Stream` on all paths and registers it
on a fresh `std.sys.Poller`.

<div class="ref-item" id="http-Socket-handshake"><a class="ref-name" href="#http-Socket-handshake">http.Socket.handshake</a></div>

```blood sig
pub fn Socket.handshake(move hs: tls.io.Handshake, deadline: u64) -> Socket needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { std.sys.IoError, tls.Error }
```

Drives a non-blocking `tls.io.Handshake` to completion under `deadline`, taking ownership on
all paths and returning the open TLS `Socket`.

<div class="ref-item" id="http-Socket-is_tls"><a class="ref-name" href="#http-Socket-is_tls">http.Socket.is_tls</a></div>

```blood sig
pub fn Socket.is_tls(s: Socket) -> bool
```

True when `s` is backed by TLS 1.3 rather than cleartext TCP.

<div class="ref-item" id="http-Socket-read"><a class="ref-name" href="#http-Socket-read">http.Socket.read</a></div>

```blood sig
pub fn Socket.read(mut s: Socket, mut dst: std.bytes.Bytes, max_bytes: u64, deadline: u64) -> u64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { std.sys.IoError, tls.Error }
```

Appends at least one and at most `max_bytes` bytes onto `dst`, returning how many bytes were
appended or `0` on EOF. Passing `max_bytes == 0` returns `0` immediately without I/O.

Already-buffered bytes satisfy the call without touching the socket or clock; excess bytes
received (or decrypted from a TLS record) stay buffered for later calls. Fails with
`std.sys.IoKind.TimedOut` if `deadline` elapses before a needed read completes.

<div class="ref-item" id="http-Socket-read_line"><a class="ref-name" href="#http-Socket-read_line">http.Socket.read_line</a></div>

```blood sig
pub fn Socket.read_line(mut s: Socket, max_bytes: u64, deadline: u64) -> Option<Vec<u8>> needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { std.sys.IoError, tls.Error, std.io.TooLong }
```

Reads the next line as raw bytes (binary-safe, no UTF-8 check), or `None` at EOF.

Follows `std.io.FdLineReader`: `\n` ends a line, one `\r` immediately before `\n` (or at EOF)
is stripped, mid-line `\r` is preserved, and a trailing unterminated line at EOF is returned.
`max_bytes` bounds the line body excluding the stripped terminator. Failing with
`std.io.TooLong` or `std.sys.IoKind.TimedOut` preserves all buffered bytes intact.

<div class="ref-item" id="http-Socket-read_line_str"><a class="ref-name" href="#http-Socket-read_line_str">http.Socket.read_line_str</a></div>

```blood sig
pub fn Socket.read_line_str(mut s: Socket, max_bytes: u64, deadline: u64) -> Option<str> needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { std.sys.IoError, tls.Error, std.io.TooLong, std.Malformed }
```

Like `Socket.read_line`, validating the returned line body as UTF-8 and failing
`std.Malformed` (having consumed that line, like `std.io.FdLineReader.next_line`) if invalid.

<div class="ref-item" id="http-Socket-write_all"><a class="ref-name" href="#http-Socket-write_all">http.Socket.write_all</a></div>

```blood sig
pub fn Socket.write_all(mut s: Socket, data: [u8], deadline: u64) needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { std.sys.IoError, tls.Error }
```

Writes every byte of `data` before `deadline` and drains any queued TLS ciphertext.
An empty slice on a clear socket (or a TLS socket with no pending ciphertext) returns without
I/O. Fails with `std.sys.IoKind.TimedOut` on deadline expiry, `std.sys.IoKind.BrokenPipe` on
zero-progress writes, or the underlying socket/TLS error.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-poll-Eq_for_Wait">Eq for http.poll.Wait</code> <code id="http-poll-Show_for_Wait">Show for http.poll.Wait</code></p>


## pkg/http/h1/stream_client.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-HttpStream"><a class="ref-name" href="#http-HttpStream">http.HttpStream</a></div>

```blood sig
pub linear struct HttpStream
```

Linear, pull-based streaming HTTP/1.1 response over an owned `http.TlsStream` or TCP `std.os.Fd`.

Inspect status and headers immediately after opening (non-2xx and 3xx responses are returned
rather than turned into errors). Consume the stream via `HttpStream.close(move s)` on every
path; underlying transports are also closed eagerly on clean EOF, cancellation, timeout, or
protocol error.

<div class="ref-item" id="http-StreamConfig"><a class="ref-name" href="#http-StreamConfig">http.StreamConfig</a></div>

```blood sig
pub struct StreamConfig { allow_http: bool, allow_private_ips: bool, read_chunk_bytes: u64, max_head_bytes: u64, max_body_bytes: std.Option<u64> }
```

Transport policy and safety bounds for `HttpStream`.

Defaults match `ClientFetchConfig`: fail-closed on cleartext `http://`
(`allow_http: false`) and non-global RFC 6890 addresses (`allow_private_ips: false`).
`max_body_bytes` defaults to `None` so long-lived streams (such as SSE) are not capped unless
the caller opts into a ceiling.

- `allow_http: bool`: Permits dialing cleartext `http://` URLs when `true` (`false` fails `RequestError.Insecure`).
- `allow_private_ips: bool`: Permits dialing non-global RFC 6890 addresses when `true`.
- `read_chunk_bytes: u64`: Maximum bytes pulled per transport read (`0` uses `STREAM_READ_CHUNK_BYTES`).
- `max_head_bytes: u64`: Maximum response-head bytes before failing `ResponseError.Malformed` (`0` or values above `http.MAX_REPLY_HEAD` clamp to `http.MAX_REPLY_HEAD`).
- `max_body_bytes: std.Option<u64>`: Optional cap on total decoded response-body bytes across the lifetime of the stream.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-STREAM_MAX_READ_CHUNK_BYTES"><a class="ref-name" href="#http-STREAM_MAX_READ_CHUNK_BYTES">http.STREAM_MAX_READ_CHUNK_BYTES</a></div>

```blood sig
pub const STREAM_MAX_READ_CHUNK_BYTES: u64
```

Hard upper bound on `StreamConfig.read_chunk_bytes` (1 MiB) so an oversized caller setting
cannot trigger an unbounded per-read scratch allocation.

<div class="ref-item" id="http-STREAM_READ_CHUNK_BYTES"><a class="ref-name" href="#http-STREAM_READ_CHUNK_BYTES">http.STREAM_READ_CHUNK_BYTES</a></div>

```blood sig
pub const STREAM_READ_CHUNK_BYTES: u64
```

Default maximum bytes pulled per underlying transport read (16 KiB).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-get_text"><a class="ref-name" href="#http-get_text">http.get_text</a></div>

```blood sig
pub fn http.get_text(req: ClientRequest, config: StreamConfig) -> str from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup } fails { ClientError }
```

Sends `req` via `HttpStream`, buffers the response body, verifies a 2xx status
(`ResponseError.Status` otherwise, preserving headers and body), decodes it as UTF-8
(`ResponseError.Decode` on invalid UTF-8), and always closes the stream.

The body cap is `req.max_response_bytes` (default `CLIENT_DEFAULT_MAX_RESPONSE_BYTES`, 8 MiB),
or `min(cfg_max, req.max_response_bytes)` when `config.max_body_bytes` is `Some(cfg_max)`.
Aborts with `RequestError.Cancelled` when the enclosing native task scope is cancelled (pass an
explicit `CancelToken` to `http.get_text_with_cancel` for a sibling scope or VM fibers).

<div class="ref-item" id="http-get_text_with_cancel"><a class="ref-name" href="#http-get_text_with_cancel">http.get_text_with_cancel</a></div>

```blood sig
pub fn http.get_text_with_cancel(req: ClientRequest, config: StreamConfig, cancel: std.tasks.CancelToken) -> str from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.tasks.Tasks } fails { ClientError }
```

Like `http.get_text`, honoring `cancel` (with the same setup cancellation boundaries documented
on `HttpStream.open_with_cancel`).

<div class="ref-item" id="http-HttpStream-abort"><a class="ref-name" href="#http-HttpStream-abort">http.HttpStream.abort</a></div>

```blood sig
pub fn HttpStream.abort(mut s: HttpStream) needs { http.Tls, std.sys.Net, std.sys.Poll }
```

Closes `s`'s underlying transport immediately and discards any buffered undecoded or decoded
bytes (so subsequent pulls return `None`), while keeping its inspected head readable until the
linear `HttpStream` is consumed by `HttpStream.close`.

<div class="ref-item" id="http-HttpStream-bytes_read"><a class="ref-name" href="#http-HttpStream-bytes_read">http.HttpStream.bytes_read</a></div>

```blood sig
pub fn HttpStream.bytes_read(s: HttpStream) -> u64
```

<div class="ref-item" id="http-HttpStream-close"><a class="ref-name" href="#http-HttpStream-close">http.HttpStream.close</a></div>

```blood sig
pub fn HttpStream.close(move s: HttpStream) needs { http.Tls, std.sys.Net, std.sys.Poll }
```

Consumes `s`, zeroizing TLS `rx`/`body` buffers, and releases its underlying socket or
`http.TlsStream` if still open. Implicitly dropping `HttpStream` without calling `close`
(or draining/aborting) does not zeroize its buffers.

<div class="ref-item" id="http-HttpStream-for_each_sse"><a class="ref-name" href="#http-HttpStream-for_each_sse">http.HttpStream.for_each_sse</a></div>

```blood sig
pub fn HttpStream.for_each_sse(mut s: HttpStream, on_event: |SseEvent| -> bool) needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock } fails { ClientError }
```

Streams parsed SSE events from `s` to `on_event` until EOF or `on_event` returns `false`.

<div class="ref-item" id="http-HttpStream-for_each_sse_with_cancel"><a class="ref-name" href="#http-HttpStream-for_each_sse_with_cancel">http.HttpStream.for_each_sse_with_cancel</a></div>

```blood sig
pub fn HttpStream.for_each_sse_with_cancel(mut s: HttpStream, cancel: std.tasks.CancelToken, on_event: |SseEvent| -> bool) needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, std.tasks.Tasks } fails { ClientError }
```

Like `HttpStream.for_each_sse`, honoring `cancel` between every event (including buffered ones).

<div class="ref-item" id="http-HttpStream-framing"><a class="ref-name" href="#http-HttpStream-framing">http.HttpStream.framing</a></div>

```blood sig
pub fn HttpStream.framing(s: HttpStream) -> BodyFraming
```

<div class="ref-item" id="http-HttpStream-header"><a class="ref-name" href="#http-HttpStream-header">http.HttpStream.header</a></div>

```blood sig
pub fn HttpStream.header(s: HttpStream, name: str) -> Option<str>
```

<div class="ref-item" id="http-HttpStream-headers"><a class="ref-name" href="#http-HttpStream-headers">http.HttpStream.headers</a></div>

```blood sig
pub fn HttpStream.headers(s: HttpStream) -> ClientHeaders
```

<div class="ref-item" id="http-HttpStream-is_closed"><a class="ref-name" href="#http-HttpStream-is_closed">http.HttpStream.is_closed</a></div>

```blood sig
pub fn HttpStream.is_closed(s: HttpStream) -> bool
```

<div class="ref-item" id="http-HttpStream-is_done"><a class="ref-name" href="#http-HttpStream-is_done">http.HttpStream.is_done</a></div>

```blood sig
pub fn HttpStream.is_done(s: HttpStream) -> bool
```

<div class="ref-item" id="http-HttpStream-is_ok"><a class="ref-name" href="#http-HttpStream-is_ok">http.HttpStream.is_ok</a></div>

```blood sig
pub fn HttpStream.is_ok(s: HttpStream) -> bool
```

<div class="ref-item" id="http-HttpStream-is_redirect"><a class="ref-name" href="#http-HttpStream-is_redirect">http.HttpStream.is_redirect</a></div>

```blood sig
pub fn HttpStream.is_redirect(s: HttpStream) -> bool
```

<div class="ref-item" id="http-HttpStream-is_tls"><a class="ref-name" href="#http-HttpStream-is_tls">http.HttpStream.is_tls</a></div>

```blood sig
pub fn HttpStream.is_tls(s: HttpStream) -> bool
```

<div class="ref-item" id="http-HttpStream-method"><a class="ref-name" href="#http-HttpStream-method">http.HttpStream.method</a></div>

```blood sig
pub fn HttpStream.method(s: HttpStream) -> Method
```

<div class="ref-item" id="http-HttpStream-minor"><a class="ref-name" href="#http-HttpStream-minor">http.HttpStream.minor</a></div>

```blood sig
pub fn HttpStream.minor(s: HttpStream) -> u8
```

<div class="ref-item" id="http-HttpStream-next_chunk"><a class="ref-name" href="#http-HttpStream-next_chunk">http.HttpStream.next_chunk</a></div>

```blood sig
pub fn HttpStream.next_chunk(mut s: HttpStream) -> Option<Vec<u8>> from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock } fails { ClientError }
```

Pulls the next decoded response body chunk (at most `read_chunk_bytes`), or `None` at clean EOF
or after `abort`/cancel/error. Enforces `total_ms` and the enclosing native task cancellation
scope (`std.tasks.scope_cancelled`) before delivering buffered bytes, and immediately closes the
underlying transport and discards pending buffers upon EOF, timeout, cancel, or error.

<div class="ref-item" id="http-HttpStream-next_chunk_with_cancel"><a class="ref-name" href="#http-HttpStream-next_chunk_with_cancel">http.HttpStream.next_chunk_with_cancel</a></div>

```blood sig
pub fn HttpStream.next_chunk_with_cancel(mut s: HttpStream, cancel: std.tasks.CancelToken) -> Option<Vec<u8>> from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, std.tasks.Tasks } fails { ClientError }
```

Like `HttpStream.next_chunk`, aborting with `RequestError.Cancelled` if `cancel` fires.

<div class="ref-item" id="http-HttpStream-next_sse"><a class="ref-name" href="#http-HttpStream-next_sse">http.HttpStream.next_sse</a></div>

```blood sig
pub fn HttpStream.next_sse(mut s: HttpStream, mut parser: SseParser) -> Option<SseEvent> from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock } fails { ClientError }
```

Pulls the next parsed WHATWG §9.2.6 SSE event using `parser`, or `None` at clean EOF.
Enforces `total_ms` and the enclosing native task cancellation scope before delivering buffered events. If `parser.cancelled` is already `true`
(for example after `SseParser.feed` returned `false`), closes and finishes `s` and returns
`None` immediately without reading the transport.

<div class="ref-item" id="http-HttpStream-next_sse_with_cancel"><a class="ref-name" href="#http-HttpStream-next_sse_with_cancel">http.HttpStream.next_sse_with_cancel</a></div>

```blood sig
pub fn HttpStream.next_sse_with_cancel(mut s: HttpStream, mut parser: SseParser, cancel: std.tasks.CancelToken) -> Option<SseEvent> from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, std.tasks.Tasks } fails { ClientError }
```

Like `HttpStream.next_sse`, checking `cancel` (and `total_ms`) before dispatching even
already-buffered events.

<div class="ref-item" id="http-HttpStream-open"><a class="ref-name" href="#http-HttpStream-open">http.HttpStream.open</a></div>

```blood sig
pub fn HttpStream.open(req: ClientRequest, config: StreamConfig) -> HttpStream from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup } fails { ClientError }
```

Resolves, dials, performs TLS via `http.Tls` for `https://` (or cleartext when `config.allow_http`
is `true`), sends `req`, and returns the opened `HttpStream` once the response head is parsed.
Aborts with `RequestError.Cancelled` if the enclosing native task scope is cancelled
(plain-TCP waits wake via `Poll.Live.wait`; TLS waits without an explicit token rely on
`http.Tls` returning `RequestError.Cancelled` on `std.tasks.scope_cancelled()`, implemented by
`http.tls.Live`, checked before and after each `http.Tls.*_within` call).

<div class="ref-item" id="http-HttpStream-open_fd"><a class="ref-name" href="#http-HttpStream-open_fd">http.HttpStream.open_fd</a></div>

```blood sig
pub fn HttpStream.open_fd(move fd: std.os.Fd, req: ClientRequest, config: StreamConfig) -> HttpStream from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock } fails { ClientError }
```

Opens a streaming HTTP/1.1 exchange over an already-connected TCP `std.os.Fd`, switching it
non-blocking and taking ownership (closing it on error or `HttpStream.close`).
Aborts with `RequestError.Cancelled` if the enclosing native task scope is cancelled.

<div class="ref-item" id="http-HttpStream-open_fd_with_cancel"><a class="ref-name" href="#http-HttpStream-open_fd_with_cancel">http.HttpStream.open_fd_with_cancel</a></div>

```blood sig
pub fn HttpStream.open_fd_with_cancel(move fd: std.os.Fd, req: ClientRequest, config: StreamConfig, cancel: std.tasks.CancelToken) -> HttpStream from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, std.tasks.Tasks } fails { ClientError }
```

Like `HttpStream.open_fd`, honoring `cancel` across request write and header read.

<div class="ref-item" id="http-HttpStream-open_tls"><a class="ref-name" href="#http-HttpStream-open_tls">http.HttpStream.open_tls</a></div>

```blood sig
pub fn HttpStream.open_tls(move stream: TlsStream, req: ClientRequest, config: StreamConfig) -> HttpStream from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock } fails { ClientError }
```

Opens a streaming HTTP/1.1 exchange over an already-connected `http.TlsStream`, taking
ownership of `stream` and closing it via `http.Tls.close` on error or `HttpStream.close`.
Aborts with `RequestError.Cancelled` if the enclosing native task scope is cancelled
(relying on `http.Tls` returning `RequestError.Cancelled` on `std.tasks.scope_cancelled()`,
implemented by `http.tls.Live`, checked before and after each `http.Tls.*_within` call).

<div class="ref-item" id="http-HttpStream-open_tls_with_cancel"><a class="ref-name" href="#http-HttpStream-open_tls_with_cancel">http.HttpStream.open_tls_with_cancel</a></div>

```blood sig
pub fn HttpStream.open_tls_with_cancel(move stream: TlsStream, req: ClientRequest, config: StreamConfig, cancel: std.tasks.CancelToken) -> HttpStream from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, std.tasks.Tasks } fails { ClientError }
```

Like `HttpStream.open_tls`, honoring `cancel` across request write and header read.

<div class="ref-item" id="http-HttpStream-open_with_cancel"><a class="ref-name" href="#http-HttpStream-open_with_cancel">http.HttpStream.open_with_cancel</a></div>

```blood sig
pub fn HttpStream.open_with_cancel(req: ClientRequest, config: StreamConfig, cancel: std.tasks.CancelToken) -> HttpStream from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.tasks.Tasks } fails { ClientError }
```

Like `HttpStream.open`, honoring `cancel` and closing any open socket or TLS stream once
`cancel` fires (returning `RequestError.Cancelled`).

Plain-TCP request write and header read pass the full remaining deadline (or `None`) when
`std.tasks.scope_watches(cancel)` is `true`, waking via `std.sys.Poll.Live.wait`'s
`CancelHub`; unwatched tokens (such as a sibling scope or VM fibers) and the TLS handshake,
write, and read (`http.Tls.connect_start` / `*_within` over one preserved in-progress
connection) poll in bounded `50 ms` slices (`STREAM_CANCEL_SLICE_NS`). Because `http.HostLookup.resolve` is synchronous (libc
`getaddrinfo` under `std.sys.Dns.Live`) and `std.sys.Net` currently exposes only single-call
`connect(addr, port, timeout)` without a separate non-blocking start/poll pair, an individual
DNS lookup or in-flight TCP `connect` is not interrupted mid-syscall; instead, `cancel` and the
`connect_ms`/`total_ms` deadline are checked before and immediately after each lookup and
address dial attempt (closing any just-connected descriptor and preferring
`RequestError.Cancelled` over `Dns`/`Connect`/`Timeout`). Callers requiring a bounded wait on an
unresponsive TCP `connect` must set a non-zero `connect_ms` or `total_ms` (when both are `0`,
`std.sys.Net.connect` uses `CLIENT_FETCH_NO_TIMEOUT_MS`, matching `ClientFetch`).

<div class="ref-item" id="http-HttpStream-raw_headers"><a class="ref-name" href="#http-HttpStream-raw_headers">http.HttpStream.raw_headers</a></div>

```blood sig
pub fn HttpStream.raw_headers(s: HttpStream) -> str
```

<div class="ref-item" id="http-HttpStream-read_all_bytes"><a class="ref-name" href="#http-HttpStream-read_all_bytes">http.HttpStream.read_all_bytes</a></div>

```blood sig
pub fn HttpStream.read_all_bytes(mut s: HttpStream) -> Vec<u8> from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock } fails { ClientError }
```

Reads all remaining decoded response body bytes from `s` into a `Vec<u8>`, closing the
underlying transport on EOF, timeout, or error while keeping `s`'s head readable until
`HttpStream.close`. Returns `[]` if `s` is already finished, and does not reject non-2xx.

Enforces `s`'s configured `StreamConfig.max_body_bytes`, or defaults to
`CLIENT_DEFAULT_MAX_RESPONSE_BYTES` (8 MiB) additional bytes (including buffered decoded bytes,
tracked independently of `bytes_read()`) when `max_body_bytes` is `None`. On overflow,
`ResponseError.BodyTooLarge.seen` reports total decoded bytes anchored at `bytes_read()`
(saturating at `std.u64.MAX`), and `max` reports the enforced cap.

<div class="ref-item" id="http-HttpStream-read_all_bytes_with_cancel"><a class="ref-name" href="#http-HttpStream-read_all_bytes_with_cancel">http.HttpStream.read_all_bytes_with_cancel</a></div>

```blood sig
pub fn HttpStream.read_all_bytes_with_cancel(mut s: HttpStream, cancel: std.tasks.CancelToken) -> Vec<u8> from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, std.tasks.Tasks } fails { ClientError }
```

Like `HttpStream.read_all_bytes`, aborting with `RequestError.Cancelled` if `cancel` fires.

<div class="ref-item" id="http-HttpStream-read_all_text"><a class="ref-name" href="#http-HttpStream-read_all_text">http.HttpStream.read_all_text</a></div>

```blood sig
pub fn HttpStream.read_all_text(mut s: HttpStream) -> str from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock } fails { ClientError }
```

Reads all remaining decoded response body bytes from `s` and decodes them as UTF-8, failing
with `ClientError.Response` (`ResponseError.Decode`) on invalid UTF-8. Does not reject non-2xx;
enforces the same body-size cap as `HttpStream.read_all_bytes`.

<div class="ref-item" id="http-HttpStream-read_all_text_with_cancel"><a class="ref-name" href="#http-HttpStream-read_all_text_with_cancel">http.HttpStream.read_all_text_with_cancel</a></div>

```blood sig
pub fn HttpStream.read_all_text_with_cancel(mut s: HttpStream, cancel: std.tasks.CancelToken) -> str from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, std.tasks.Tasks } fails { ClientError }
```

Like `HttpStream.read_all_text`, aborting with `RequestError.Cancelled` if `cancel` fires.

<div class="ref-item" id="http-HttpStream-reply_head"><a class="ref-name" href="#http-HttpStream-reply_head">http.HttpStream.reply_head</a></div>

```blood sig
pub fn HttpStream.reply_head(s: HttpStream) -> ReplyHead
```

<div class="ref-item" id="http-HttpStream-status"><a class="ref-name" href="#http-HttpStream-status">http.HttpStream.status</a></div>

```blood sig
pub fn HttpStream.status(s: HttpStream) -> u16
```

<div class="ref-item" id="http-HttpStream-url"><a class="ref-name" href="#http-HttpStream-url">http.HttpStream.url</a></div>

```blood sig
pub fn HttpStream.url(s: HttpStream) -> str
```

<div class="ref-item" id="http-stream_request_body"><a class="ref-name" href="#http-stream_request_body">http.stream_request_body</a></div>

```blood sig
pub fn http.stream_request_body(req: ClientRequest, config: StreamConfig, on_chunk: |[u8]| -> bool) -> ReplyHead from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup } fails { ClientError }
```

Opens `req` via `HttpStream.open`, streams decoded body chunks to `on_chunk` (zeroizing each
temporary chunk buffer after `on_chunk` returns when the stream uses TLS), always closes the
stream, and returns the parsed `ReplyHead`.

<div class="ref-item" id="http-stream_request_sse"><a class="ref-name" href="#http-stream_request_sse">http.stream_request_sse</a></div>

```blood sig
pub fn http.stream_request_sse(req: ClientRequest, config: StreamConfig, on_event: |SseEvent| -> bool) -> ReplyHead from {} needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup } fails { ClientError }
```

Opens `req` (defaulting `Accept: text/event-stream` when absent), streams parsed SSE events
to `on_event`, always closes the stream, and returns the parsed `ReplyHead`.

<div class="ref-item" id="http-StreamConfig-default"><a class="ref-name" href="#http-StreamConfig-default">http.StreamConfig.default</a></div>

```blood sig
pub fn StreamConfig.default() -> StreamConfig
```

Fail-closed default streaming configuration.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_StreamConfig">std.Eq for http.StreamConfig</code> <code id="http-Show_for_StreamConfig">std.Show for http.StreamConfig</code></p>


## pkg/http/h2/fields.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-H2Error"><a class="ref-name" href="#http-H2Error">http.H2Error</a></div>

```blood sig
pub struct H2Error { stream: u32, code: H2Code }
```

Stream zero means a connection error. Peer-provided error codes, including
extension codes, are reported unmodified in Reset and GoAway events.

<div class="ref-item" id="http-H2Message"><a class="ref-name" href="#http-H2Message">http.H2Message</a></div>

```blood sig
pub struct H2Message { headers: std.Vec<H2Field>, body: std.Vec<u8>, trailers: std.Vec<H2Field> }
```

Fields retain their order, multiplicity and exact bytes, including
non-UTF-8 values. Pseudo-fields precede ordinary fields.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-h2-GrpcContentType"><a class="ref-name" href="#http-h2-GrpcContentType">http.h2.GrpcContentType</a></div>

```blood sig
pub enum http.h2.GrpcContentType { Unsupported, Grpc, GrpcProto }
```

Parsed gRPC `content-type` classification returned by [`http.h2.grpc_content_type`](pkg-http.html#http-h2-grpc_content_type).

<div class="ref-item" id="http-h2-GrpcContentTypeMode"><a class="ref-name" href="#http-h2-GrpcContentTypeMode">http.h2.GrpcContentTypeMode</a></div>

```blood sig
pub enum http.h2.GrpcContentTypeMode { AllowBaseSemiOws, StrictBaseSemi }
```

Whitespace policy immediately after bare `application/grpc` before `;`.

- `AllowBaseSemiOws`: Allow optional space/tab (OWS) between `application/grpc` and `;` (HTTP/2 fast path).
- `StrictBaseSemi`: Require `;` immediately after `application/grpc` (strict gRPC metadata check).

<div class="ref-item" id="http-h2-GrpcEncoding"><a class="ref-name" href="#http-h2-GrpcEncoding">http.h2.GrpcEncoding</a></div>

```blood sig
pub enum http.h2.GrpcEncoding { Identity, Gzip, Unsupported }
```

Parsed gRPC `grpc-encoding` value returned by [`http.h2.grpc_encoding`](pkg-http.html#http-h2-grpc_encoding).

<div class="ref-item" id="http-H2Code"><a class="ref-name" href="#http-H2Code">http.H2Code</a></div>

```blood sig
pub enum H2Code { NoError, Protocol, Internal, FlowControl, SettingsTimeout, StreamClosed, FrameSize, RefusedStream, Cancel, Compression, Connect, EnhanceYourCalm, InadequateSecurity, Http11Required }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-h2-grpc_accepts_gzip"><a class="ref-name" href="#http-h2-grpc_accepts_gzip">http.h2.grpc_accepts_gzip</a></div>

```blood sig
pub fn http.h2.grpc_accepts_gzip(value: [u8]) -> bool
```

Shared with pkg/grpc: whether a comma-separated grpc-accept-encoding value lists gzip.

<div class="ref-item" id="http-h2-grpc_content_type"><a class="ref-name" href="#http-h2-grpc_content_type">http.h2.grpc_content_type</a></div>

```blood sig
pub fn http.h2.grpc_content_type(value: [u8], mode: http.h2.GrpcContentTypeMode) -> http.h2.GrpcContentType
```

Shared with pkg/grpc: classifies `application/grpc` (parameters allowed) and `application/grpc+proto`.
After `+`, only trailing OWS before `;` is accepted (RFC 9110 §8.3.1):
`application/grpc+ proto` and `application/grpc+\tproto` are rejected. Before `;`,
non-OWS `\r\n\v\f` is rejected in both modes.

<div class="ref-item" id="http-h2-grpc_encoding"><a class="ref-name" href="#http-h2-grpc_encoding">http.h2.grpc_encoding</a></div>

```blood sig
pub fn http.h2.grpc_encoding(raw: [u8]) -> http.h2.GrpcEncoding
```

Shared with pkg/grpc: classifies `grpc-encoding` as identity, gzip or unsupported.

<div class="ref-item" id="http-h2-grpc_path_bytes_ok"><a class="ref-name" href="#http-h2-grpc_path_bytes_ok">http.h2.grpc_path_bytes_ok</a></div>

```blood sig
pub fn http.h2.grpc_path_bytes_ok(path: [u8]) -> bool
```

Shared with pkg/grpc: gRPC :path rule (/service/method, visible ASCII, no query/fragment, exactly two slashes).

<div class="ref-item" id="http-h2-grpc_timeout_ns"><a class="ref-name" href="#http-h2-grpc_timeout_ns">http.h2.grpc_timeout_ns</a></div>

```blood sig
pub fn http.h2.grpc_timeout_ns(raw: [u8]) -> Option<u64>
```

Shared with pkg/grpc: strict 1..=8 digit grpc-timeout with H/M/S/m/u/n, saturating at u64.MAX.

<div class="ref-item" id="http-h2-parse_status_bytes"><a class="ref-name" href="#http-h2-parse_status_bytes">http.h2.parse_status_bytes</a></div>

```blood sig
pub fn http.h2.parse_status_bytes(value: [u8]) -> Option<u16>
```

Shared with pkg/grpc: exact 3 ASCII digits in 100..=599.

<div class="ref-item" id="http-H2Code-to_u32"><a class="ref-name" href="#http-H2Code-to_u32">http.H2Code.to_u32</a></div>

```blood sig
pub fn H2Code.to_u32(code: H2Code) -> u32
```

Wire error code carried by RST_STREAM, GOAWAY or H2Error.

<div class="ref-item" id="http-H2Message-request"><a class="ref-name" href="#http-H2Message-request">http.H2Message.request</a></div>

```blood sig
pub fn H2Message.request(method: Method, url: Url) -> H2Message fails { BadUrl }
```

<div class="ref-item" id="http-H2Message-response"><a class="ref-name" href="#http-H2Message-response">http.H2Message.response</a></div>

```blood sig
pub fn H2Message.response(status: u16, body: [u8]) -> H2Message
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_H2Code">Eq for http.H2Code</code> <code id="http-Eq_for_H2Error">Eq for http.H2Error</code> <code id="http-h2-Eq_for_GrpcContentType">Eq for http.h2.GrpcContentType</code> <code id="http-h2-Eq_for_GrpcContentTypeMode">Eq for http.h2.GrpcContentTypeMode</code> <code id="http-h2-Eq_for_GrpcEncoding">Eq for http.h2.GrpcEncoding</code> <code id="http-h2-Show_for_GrpcContentType">Show for http.h2.GrpcContentType</code> <code id="http-h2-Show_for_GrpcContentTypeMode">Show for http.h2.GrpcContentTypeMode</code> <code id="http-h2-Show_for_GrpcEncoding">Show for http.h2.GrpcEncoding</code> <code id="http-Show_for_H2Code">Show for http.H2Code</code> <code id="http-Show_for_H2Error">Show for http.H2Error</code></p>


## pkg/http/h2/h2.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-H2Config"><a class="ref-name" href="#http-H2Config">http.H2Config</a></div>

```blood sig
pub struct H2Config { max_streams: u32, max_body: u64, max_send_body: u64, max_buffered: u64, max_send_buffered: u64, max_header_list: u64, max_send_header_list: u64, max_header_fields: u64, max_send_header_fields: u64, max_continuations: u32, max_idle_frames: u64, max_resets: u64, mode: H2Mode, initial_stream_window: u32, connection_window: u32 }
```

- `max_send_body: u64`: Outgoing response body cap (0 falls back to max_body), separate from the incoming request cap so a server can answer with a larger local file.
- `max_buffered: u64`: Aggregate pending body budget in either direction, independent of the per-message limit. Released on delivery, cancellation or reset.
- `max_send_buffered: u64`: Aggregate pending outgoing body budget (0 falls back to max_buffered).
- `max_header_list: u64`: Max decoded header-list bytes accepted inbound (and advertised in SETTINGS).
- `max_send_header_list: u64`: Max outgoing header-list bytes allowed (0 falls back to max_header_list); the peer's advertised `SETTINGS_MAX_HEADER_LIST_SIZE` still clamps this downward.
- `max_header_fields: u64`: Max header fields accepted in one inbound field block.
- `max_send_header_fields: u64`: Max header fields allowed in one outgoing field block (0 falls back to max_header_fields), matching `max_send_body` / `max_send_buffered` so tight inbound caps do not block responses.
- `max_continuations: u32`: Max CONTINUATION frames in one header block.
- `max_idle_frames: u64`: Max consecutive frames making no live-stream progress.
- `max_resets: u64`: Max stream resets/refusals caused by one connection.
- `mode: H2Mode`: Buffered keeps whole-message delivery; Streaming uses open_stream/send_* and receive_stream with incremental events and explicit receive-window release.
- `initial_stream_window: u32`: Advertised stream receive window (SETTINGS_INITIAL_WINDOW_SIZE). A non-default value is sent in the opening SETTINGS frame; each new stream starts with this credit.
- `connection_window: u32`: Connection receive window. Above 65,535 an opening stream-0 WINDOW_UPDATE carries the difference. Ordinary default 65,535 keeps the old wire bytes.

<div class="ref-item" id="http-H2Conn"><a class="ref-name" href="#http-H2Conn">http.H2Conn</a></div>

```blood sig
pub struct H2Conn
```

<div class="ref-item" id="http-H2Flags"><a class="ref-name" href="#http-H2Flags">http.H2Flags</a></div>

```blood sig
pub struct H2Flags
```

Each frame reads only its defined flags. Bit zero means ACK on SETTINGS
and PING, END_STREAM on DATA and HEADERS.

<div class="ref-item" id="http-H2GrpcUnary"><a class="ref-name" href="#http-H2GrpcUnary">http.H2GrpcUnary</a></div>

```blood sig
pub struct H2GrpcUnary { ok: bool, stream: u32, path_gen: u64, path_slot: u32, has_timeout: bool, timeout_ns: u64, start: u64, stop: u64, frame_pos: u64 }
```

Zero-allocation fast-path unary gRPC request descriptor returned by `H2Conn.try_grpc_unary`
when a cached HEADERS frame is immediately followed by its complete uncompressed DATA payload
and END_STREAM in the caller's input buffer.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-H2Event"><a class="ref-name" href="#http-H2Event">http.H2Event</a></div>

```blood sig
pub enum H2Event { Message { stream: u32, message: H2Message }, Informational { stream: u32, headers: std.Vec<H2Field> }, Reset { stream: u32, code: u32 }, GoAway { last: u32, code: u32 } }
```

<div class="ref-item" id="http-H2FrameKind"><a class="ref-name" href="#http-H2FrameKind">http.H2FrameKind</a></div>

```blood sig
pub enum H2FrameKind { Data, Headers, Priority, RstStream, Settings, PushPromise, Ping, GoAway, WindowUpdate, Continuation }
```

RFC 9113 §6. Other type codes belong to extensions and have no built-in semantics.

<div class="ref-item" id="http-H2GrpcEvent"><a class="ref-name" href="#http-H2GrpcEvent">http.H2GrpcEvent</a></div>

```blood sig
pub enum H2GrpcEvent { None, GrpcHeaders { head: H2GrpcHead }, DataSlice { stream: u32, start: u64, stop: u64, end_stream: bool }, DataBytes { stream: u32, bytes: std.Vec<u8>, end_stream: bool }, Trailers { stream: u32, fields: std.Vec<H2Field> }, Reset { stream: u32, code: u32 } }
```

Zero-copy fast events for streaming gRPC servers. DATA payloads stay in the caller's
receive buffer as offsets; header blocks decode directly into H2GrpcHead.

<div class="ref-item" id="http-H2Mode"><a class="ref-name" href="#http-H2Mode">http.H2Mode</a></div>

```blood sig
pub enum H2Mode { Buffered, Streaming }
```

Opt-in wire mode. Buffered keeps the whole-message request/respond API and
H2Event.Message; Streaming delivers H2StreamEvent sections as they arrive.

<div class="ref-item" id="http-H2Role"><a class="ref-name" href="#http-H2Role">http.H2Role</a></div>

```blood sig
pub enum H2Role { Client, Server }
```

<div class="ref-item" id="http-H2StreamEvent"><a class="ref-name" href="#http-H2StreamEvent">http.H2StreamEvent</a></div>

```blood sig
pub enum H2StreamEvent { Headers { stream: u32, headers: std.Vec<H2Field>, end_stream: bool }, Data { stream: u32, bytes: std.Vec<u8>, end_stream: bool }, Trailers { stream: u32, trailers: std.Vec<H2Field> }, Informational { stream: u32, headers: std.Vec<H2Field> }, Reset { stream: u32, code: u32 }, GoAway { last: u32, code: u32 } }
```

Incremental streaming event returned by H2Conn.receive_stream / H2Socket.next_stream.
Headers(end_stream) is a bodyless request or Trailers-Only response; Data carries a
payload chunk or a zero-byte END_STREAM; Trailers is a trailing HEADERS block.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-H2_CONNECTION_WINDOW"><a class="ref-name" href="#http-H2_CONNECTION_WINDOW">http.H2_CONNECTION_WINDOW</a></div>

```blood sig
pub const H2_CONNECTION_WINDOW: u32
```

<div class="ref-item" id="http-H2_MAX_STREAMS_CAP"><a class="ref-name" href="#http-H2_MAX_STREAMS_CAP">http.H2_MAX_STREAMS_CAP</a></div>

```blood sig
pub const H2_MAX_STREAMS_CAP: u32
```

Upper bound enforced on `H2Config.max_streams` when opening a connection.

<div class="ref-item" id="http-H2_PREFACE"><a class="ref-name" href="#http-H2_PREFACE">http.H2_PREFACE</a></div>

```blood sig
pub const H2_PREFACE: str
```

<div class="ref-item" id="http-H2_STREAM_WINDOW"><a class="ref-name" href="#http-H2_STREAM_WINDOW">http.H2_STREAM_WINDOW</a></div>

```blood sig
pub const H2_STREAM_WINDOW: u32
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-H2Config-streaming"><a class="ref-name" href="#http-H2Config-streaming">http.H2Config.streaming</a></div>

```blood sig
pub fn H2Config.streaming() -> H2Config
```

Streaming preset: 4 MiB + 64 KiB stream window, 16 MiB connection window. The outbound
queue defaults match one full stream window per message and the connection window in
aggregate so a legal 4 MiB gRPC message plus its 5-byte envelope fits in both directions.

<div class="ref-item" id="http-H2Conn-active"><a class="ref-name" href="#http-H2Conn-active">http.H2Conn.active</a></div>

```blood sig
pub fn H2Conn.active(c: H2Conn) -> u64
```

<div class="ref-item" id="http-H2Conn-can_respond_body"><a class="ref-name" href="#http-H2Conn-can_respond_body">http.H2Conn.can_respond_body</a></div>

```blood sig
pub fn H2Conn.can_respond_body(c: H2Conn, len: u64) -> bool
```

Whether a response body of `len` bytes fits `max_send_body` and `max_send_buffered` alongside
currently queued outbound bodies (matching `H2Conn.respond`'s cap checks), so callers using
`H2Conn.respond_head` plus `H2Conn.respond_data` can reject before emitting `HEADERS`.

<div class="ref-item" id="http-H2Conn-cancel"><a class="ref-name" href="#http-H2Conn-cancel">http.H2Conn.cancel</a></div>

```blood sig
pub fn H2Conn.cancel(mut c: H2Conn, id: u32, mut out: std.bytes.Bytes)
```

<div class="ref-item" id="http-H2Conn-drain"><a class="ref-name" href="#http-H2Conn-drain">http.H2Conn.drain</a></div>

```blood sig
pub fn H2Conn.drain(mut c: H2Conn, mut out: std.bytes.Bytes)
```

Stop opening streams. The transport may be closed once `active()` is zero
and all queued output has been sent.

<div class="ref-item" id="http-H2Conn-draining"><a class="ref-name" href="#http-H2Conn-draining">http.H2Conn.draining</a></div>

```blood sig
pub fn H2Conn.draining(c: H2Conn) -> bool
```

<div class="ref-item" id="http-H2Conn-finish"><a class="ref-name" href="#http-H2Conn-finish">http.H2Conn.finish</a></div>

```blood sig
pub fn H2Conn.finish(mut c: H2Conn) fails { H2Error }
```

EOF while a frame, field block or exchange is incomplete is truncation.

<div class="ref-item" id="http-H2Conn-frames_received"><a class="ref-name" href="#http-H2Conn-frames_received">http.H2Conn.frames_received</a></div>

```blood sig
pub fn H2Conn.frames_received(c: H2Conn) -> u64
```

Total complete inbound HTTP/2 frames accepted across all receive paths (excludes partial
frames and connection-preface bytes).

<div class="ref-item" id="http-H2Conn-has_complete_frame"><a class="ref-name" href="#http-H2Conn-has_complete_frame">http.H2Conn.has_complete_frame</a></div>

```blood sig
pub fn H2Conn.has_complete_frame(c: H2Conn, src: [u8], at: u64) -> bool
```

True when the caller should invoke `H2Conn.receive_grpc` on `src[at..]`: either
the connection is still in preface/SETTINGS or holding a buffered partial frame, an
oversized frame header needs an immediate FRAME_SIZE_ERROR, or at least one complete
HTTP/2 frame sits contiguously in `src[at..]`. Returns false for a valid partial frame
so callers that retain their receive tail can avoid copying into the internal frame buffer.

<div class="ref-item" id="http-H2Conn-open"><a class="ref-name" href="#http-H2Conn-open">http.H2Conn.open</a></div>

```blood sig
pub fn H2Conn.open(role: H2Role, config: H2Config, mut out: std.bytes.Bytes) -> H2Conn
```

Keyed constructor is `H2Conn.open_with_key`; `open` passes an all-zero `SipKey` until
callers migrate to `needs { std.sys.Random } fails { std.sys.IoError }`.

<div class="ref-item" id="http-H2Conn-open_with_key"><a class="ref-name" href="#http-H2Conn-open_with_key">http.H2Conn.open_with_key</a></div>

```blood sig
pub fn H2Conn.open_with_key(role: H2Role, config: H2Config, key: std.crypto.SipKey, mut out: std.bytes.Bytes) -> H2Conn
```

Begin on an ALPN "h2" transport or a cleartext prior-knowledge socket with an explicit
`SipKey` (deterministic, infallible) keying the stream-ID index. Clamps `config.max_streams`
to `H2_MAX_STREAMS_CAP`. Send `out` before any other bytes. The client disables server push.

<div class="ref-item" id="http-H2Conn-queued_out"><a class="ref-name" href="#http-H2Conn-queued_out">http.H2Conn.queued_out</a></div>

```blood sig
pub fn H2Conn.queued_out(c: H2Conn, id: u32) -> u64
```

Unsent outbound bytes still held for stream `id` (0 if absent).

<div class="ref-item" id="http-H2Conn-reset"><a class="ref-name" href="#http-H2Conn-reset">http.H2Conn.reset</a></div>

```blood sig
pub fn H2Conn.reset(mut c: H2Conn, id: u32, code: H2Code, mut out: std.bytes.Bytes)
```

Reset one stream with an explicit code and drop its queued state. In-flight peer
frames for it stay legal per RFC 9113 §5.1.

<div class="ref-item" id="http-H2Conn-send_credit"><a class="ref-name" href="#http-H2Conn-send_credit">http.H2Conn.send_credit</a></div>

```blood sig
pub fn H2Conn.send_credit(c: H2Conn, id: u32) -> i64
```

Immediate DATA credit for stream `id`: min(connection send window, stream send window),
or 0 when the stream is absent or no longer sending. May be negative after SETTINGS shrink.

<div class="ref-item" id="http-H2Flags-ack"><a class="ref-name" href="#http-H2Flags-ack">http.H2Flags.ack</a></div>

```blood sig
pub fn H2Flags.ack(f: H2Flags) -> bool
```

<div class="ref-item" id="http-H2Flags-end_headers"><a class="ref-name" href="#http-H2Flags-end_headers">http.H2Flags.end_headers</a></div>

```blood sig
pub fn H2Flags.end_headers(f: H2Flags) -> bool
```

<div class="ref-item" id="http-H2Flags-end_stream"><a class="ref-name" href="#http-H2Flags-end_stream">http.H2Flags.end_stream</a></div>

```blood sig
pub fn H2Flags.end_stream(f: H2Flags) -> bool
```

<div class="ref-item" id="http-H2Flags-from_u8"><a class="ref-name" href="#http-H2Flags-from_u8">http.H2Flags.from_u8</a></div>

```blood sig
pub fn H2Flags.from_u8(bits: u8) -> H2Flags
```

<div class="ref-item" id="http-H2Flags-none"><a class="ref-name" href="#http-H2Flags-none">http.H2Flags.none</a></div>

```blood sig
pub fn H2Flags.none() -> H2Flags
```

<div class="ref-item" id="http-H2Flags-padded"><a class="ref-name" href="#http-H2Flags-padded">http.H2Flags.padded</a></div>

```blood sig
pub fn H2Flags.padded(f: H2Flags) -> bool
```

<div class="ref-item" id="http-H2Flags-priority"><a class="ref-name" href="#http-H2Flags-priority">http.H2Flags.priority</a></div>

```blood sig
pub fn H2Flags.priority(f: H2Flags) -> bool
```

<div class="ref-item" id="http-H2Flags-with_end_headers"><a class="ref-name" href="#http-H2Flags-with_end_headers">http.H2Flags.with_end_headers</a></div>

```blood sig
pub fn H2Flags.with_end_headers(f: H2Flags) -> H2Flags
```

<div class="ref-item" id="http-H2Flags-with_end_stream"><a class="ref-name" href="#http-H2Flags-with_end_stream">http.H2Flags.with_end_stream</a></div>

```blood sig
pub fn H2Flags.with_end_stream(f: H2Flags) -> H2Flags
```

<div class="ref-item" id="http-H2FrameKind-from_u8"><a class="ref-name" href="#http-H2FrameKind-from_u8">http.H2FrameKind.from_u8</a></div>

```blood sig
pub fn H2FrameKind.from_u8(b: u8) -> Option<H2FrameKind>
```

<div class="ref-item" id="http-H2FrameKind-to_u8"><a class="ref-name" href="#http-H2FrameKind-to_u8">http.H2FrameKind.to_u8</a></div>

```blood sig
pub fn H2FrameKind.to_u8(kind: H2FrameKind) -> u8
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_H2Flags">Eq for http.H2Flags</code> <code id="http-Eq_for_H2FrameKind">Eq for http.H2FrameKind</code> <code id="http-Eq_for_H2Mode">Eq for http.H2Mode</code> <code id="http-Eq_for_H2Role">Eq for http.H2Role</code> <code id="http-Eq_for_H2StreamEnd">Eq for http.H2StreamEnd</code> <code id="http-Show_for_H2FrameKind">Show for http.H2FrameKind</code> <code id="http-Show_for_H2Mode">Show for http.H2Mode</code> <code id="http-Show_for_H2Role">Show for http.H2Role</code></p>


## pkg/http/h2/hpack.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-H2Field"><a class="ref-name" href="#http-H2Field">http.H2Field</a></div>

```blood sig
pub struct H2Field { name: std.Vec<u8>, value: std.Vec<u8>, never_index: bool }
```

<div class="ref-item" id="http-H2GrpcHead"><a class="ref-name" href="#http-H2GrpcHead">http.H2GrpcHead</a></div>

```blood sig
pub struct H2GrpcHead { path: str, custom_fields: std.Vec<H2Field>, path_gen: u64, timeout_ns: u64, stream: u32, path_slot: u32, content_type_kind: u8, grpc_encoding_kind: u8, status_err_kind: u8, end_stream: bool, path_valid: bool, method_ok: bool, scheme_ok: bool, authority_ok: bool, accepts_gzip: bool, has_timeout: bool, has_custom_meta: bool, user_agent_only: bool }
```

Decoded gRPC request head. Standard indexed fields are classified in one pass with
no Vec<H2Field> allocation; custom metadata (if any) is materialized in custom_fields.

- `path_gen: u64`: Dynamic-table entry generation and ring slot when :path came from an indexed entry.
- `content_type_kind: u8`: 0=missing, 1=application/grpc, 2=application/grpc+proto, 3=bad/duplicate.
- `grpc_encoding_kind: u8`: 0=none/identity, 1=gzip, 2=unsupported/malformed (kept if seen first), 3=duplicate.
- `status_err_kind: u8`: 0=ok, 1=h2_protocol, 2=h2_enhance_calm, 3=grpc_unimpl_method, 4=grpc_invalid_path, 5=grpc_unimpl_ct, 6=grpc_internal_dup_ct, 7=grpc_unimpl_enc, 8=grpc_invalid_timeout, 9=grpc_bad_pseudo, 10=grpc_internal_dup_enc (`H2_GRPC_ERR_INTERNAL_DUP_ENC`).
- `method_ok: bool`: True iff exactly one :method == POST.
- `scheme_ok: bool`: True iff 0 or 1 valid :scheme (RFC 9113 requires :scheme on HTTP/2 requests).
- `authority_ok: bool`: True iff 0 or 1 valid :authority.
- `has_custom_meta: bool`: True if any non-standard/non-user-agent metadata header is present.

<div class="ref-item" id="http-Hpack"><a class="ref-name" href="#http-Hpack">http.Hpack</a></div>

```blood sig
pub struct Hpack
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-HpackError"><a class="ref-name" href="#http-HpackError">http.HpackError</a></div>

```blood sig
pub enum HpackError { Compression, ListTooLarge }
```

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-H2_GK_AUTHORITY_BAD"><a class="ref-name" href="#http-H2_GK_AUTHORITY_BAD">http.H2_GK_AUTHORITY_BAD</a></div>

```blood sig
pub const H2_GK_AUTHORITY_BAD: u8
```

<div class="ref-item" id="http-H2_GK_AUTHORITY_VALID"><a class="ref-name" href="#http-H2_GK_AUTHORITY_VALID">http.H2_GK_AUTHORITY_VALID</a></div>

```blood sig
pub const H2_GK_AUTHORITY_VALID: u8
```

<div class="ref-item" id="http-H2_GK_CONTENT_LENGTH"><a class="ref-name" href="#http-H2_GK_CONTENT_LENGTH">http.H2_GK_CONTENT_LENGTH</a></div>

```blood sig
pub const H2_GK_CONTENT_LENGTH: u8
```

<div class="ref-item" id="http-H2_GK_CONTENT_TYPE_BAD"><a class="ref-name" href="#http-H2_GK_CONTENT_TYPE_BAD">http.H2_GK_CONTENT_TYPE_BAD</a></div>

```blood sig
pub const H2_GK_CONTENT_TYPE_BAD: u8
```

<div class="ref-item" id="http-H2_GK_CONTENT_TYPE_GRPC"><a class="ref-name" href="#http-H2_GK_CONTENT_TYPE_GRPC">http.H2_GK_CONTENT_TYPE_GRPC</a></div>

```blood sig
pub const H2_GK_CONTENT_TYPE_GRPC: u8
```

<div class="ref-item" id="http-H2_GK_CONTENT_TYPE_PROTO"><a class="ref-name" href="#http-H2_GK_CONTENT_TYPE_PROTO">http.H2_GK_CONTENT_TYPE_PROTO</a></div>

```blood sig
pub const H2_GK_CONTENT_TYPE_PROTO: u8
```

<div class="ref-item" id="http-H2_GK_GRPC_ACCEPT_ENCODING"><a class="ref-name" href="#http-H2_GK_GRPC_ACCEPT_ENCODING">http.H2_GK_GRPC_ACCEPT_ENCODING</a></div>

```blood sig
pub const H2_GK_GRPC_ACCEPT_ENCODING: u8
```

<div class="ref-item" id="http-H2_GK_GRPC_ENCODING"><a class="ref-name" href="#http-H2_GK_GRPC_ENCODING">http.H2_GK_GRPC_ENCODING</a></div>

```blood sig
pub const H2_GK_GRPC_ENCODING: u8
```

<div class="ref-item" id="http-H2_GK_GRPC_TIMEOUT"><a class="ref-name" href="#http-H2_GK_GRPC_TIMEOUT">http.H2_GK_GRPC_TIMEOUT</a></div>

```blood sig
pub const H2_GK_GRPC_TIMEOUT: u8
```

<div class="ref-item" id="http-H2_GK_METHOD_OTHER"><a class="ref-name" href="#http-H2_GK_METHOD_OTHER">http.H2_GK_METHOD_OTHER</a></div>

```blood sig
pub const H2_GK_METHOD_OTHER: u8
```

<div class="ref-item" id="http-H2_GK_METHOD_POST"><a class="ref-name" href="#http-H2_GK_METHOD_POST">http.H2_GK_METHOD_POST</a></div>

```blood sig
pub const H2_GK_METHOD_POST: u8
```

<div class="ref-item" id="http-H2_GK_OTHER"><a class="ref-name" href="#http-H2_GK_OTHER">http.H2_GK_OTHER</a></div>

```blood sig
pub const H2_GK_OTHER: u8
```

Classification codes cached on each HPACK dynamic-table entry.

<div class="ref-item" id="http-H2_GK_PATH"><a class="ref-name" href="#http-H2_GK_PATH">http.H2_GK_PATH</a></div>

```blood sig
pub const H2_GK_PATH: u8
```

<div class="ref-item" id="http-H2_GK_SCHEME_BAD"><a class="ref-name" href="#http-H2_GK_SCHEME_BAD">http.H2_GK_SCHEME_BAD</a></div>

```blood sig
pub const H2_GK_SCHEME_BAD: u8
```

<div class="ref-item" id="http-H2_GK_SCHEME_VALID"><a class="ref-name" href="#http-H2_GK_SCHEME_VALID">http.H2_GK_SCHEME_VALID</a></div>

```blood sig
pub const H2_GK_SCHEME_VALID: u8
```

<div class="ref-item" id="http-H2_GK_SKIPPED_TRANSPORT"><a class="ref-name" href="#http-H2_GK_SKIPPED_TRANSPORT">http.H2_GK_SKIPPED_TRANSPORT</a></div>

```blood sig
pub const H2_GK_SKIPPED_TRANSPORT: u8
```

<div class="ref-item" id="http-H2_GK_TE_BAD"><a class="ref-name" href="#http-H2_GK_TE_BAD">http.H2_GK_TE_BAD</a></div>

```blood sig
pub const H2_GK_TE_BAD: u8
```

<div class="ref-item" id="http-H2_GK_TE_TRAILERS"><a class="ref-name" href="#http-H2_GK_TE_TRAILERS">http.H2_GK_TE_TRAILERS</a></div>

```blood sig
pub const H2_GK_TE_TRAILERS: u8
```

<div class="ref-item" id="http-H2_GK_USER_AGENT"><a class="ref-name" href="#http-H2_GK_USER_AGENT">http.H2_GK_USER_AGENT</a></div>

```blood sig
pub const H2_GK_USER_AGENT: u8
```

<div class="ref-item" id="http-H2_GRPC_ERR_BAD_PSEUDO"><a class="ref-name" href="#http-H2_GRPC_ERR_BAD_PSEUDO">http.H2_GRPC_ERR_BAD_PSEUDO</a></div>

```blood sig
pub const H2_GRPC_ERR_BAD_PSEUDO: u8
```

<div class="ref-item" id="http-H2_GRPC_ERR_H2_ENHANCE_CALM"><a class="ref-name" href="#http-H2_GRPC_ERR_H2_ENHANCE_CALM">http.H2_GRPC_ERR_H2_ENHANCE_CALM</a></div>

```blood sig
pub const H2_GRPC_ERR_H2_ENHANCE_CALM: u8
```

<div class="ref-item" id="http-H2_GRPC_ERR_H2_PROTOCOL"><a class="ref-name" href="#http-H2_GRPC_ERR_H2_PROTOCOL">http.H2_GRPC_ERR_H2_PROTOCOL</a></div>

```blood sig
pub const H2_GRPC_ERR_H2_PROTOCOL: u8
```

<div class="ref-item" id="http-H2_GRPC_ERR_INTERNAL_DUP_CT"><a class="ref-name" href="#http-H2_GRPC_ERR_INTERNAL_DUP_CT">http.H2_GRPC_ERR_INTERNAL_DUP_CT</a></div>

```blood sig
pub const H2_GRPC_ERR_INTERNAL_DUP_CT: u8
```

<div class="ref-item" id="http-H2_GRPC_ERR_INTERNAL_DUP_ENC"><a class="ref-name" href="#http-H2_GRPC_ERR_INTERNAL_DUP_ENC">http.H2_GRPC_ERR_INTERNAL_DUP_ENC</a></div>

```blood sig
pub const H2_GRPC_ERR_INTERNAL_DUP_ENC: u8
```

<div class="ref-item" id="http-H2_GRPC_ERR_INVALID_PATH"><a class="ref-name" href="#http-H2_GRPC_ERR_INVALID_PATH">http.H2_GRPC_ERR_INVALID_PATH</a></div>

```blood sig
pub const H2_GRPC_ERR_INVALID_PATH: u8
```

<div class="ref-item" id="http-H2_GRPC_ERR_INVALID_TIMEOUT"><a class="ref-name" href="#http-H2_GRPC_ERR_INVALID_TIMEOUT">http.H2_GRPC_ERR_INVALID_TIMEOUT</a></div>

```blood sig
pub const H2_GRPC_ERR_INVALID_TIMEOUT: u8
```

<div class="ref-item" id="http-H2_GRPC_ERR_OK"><a class="ref-name" href="#http-H2_GRPC_ERR_OK">http.H2_GRPC_ERR_OK</a></div>

```blood sig
pub const H2_GRPC_ERR_OK: u8
```

<div class="ref-item" id="http-H2_GRPC_ERR_UNIMPL_CT"><a class="ref-name" href="#http-H2_GRPC_ERR_UNIMPL_CT">http.H2_GRPC_ERR_UNIMPL_CT</a></div>

```blood sig
pub const H2_GRPC_ERR_UNIMPL_CT: u8
```

<div class="ref-item" id="http-H2_GRPC_ERR_UNIMPL_ENC"><a class="ref-name" href="#http-H2_GRPC_ERR_UNIMPL_ENC">http.H2_GRPC_ERR_UNIMPL_ENC</a></div>

```blood sig
pub const H2_GRPC_ERR_UNIMPL_ENC: u8
```

<div class="ref-item" id="http-H2_GRPC_ERR_UNIMPL_METHOD"><a class="ref-name" href="#http-H2_GRPC_ERR_UNIMPL_METHOD">http.H2_GRPC_ERR_UNIMPL_METHOD</a></div>

```blood sig
pub const H2_GRPC_ERR_UNIMPL_METHOD: u8
```

<div class="ref-item" id="http-H2_MAX_FIELDS"><a class="ref-name" href="#http-H2_MAX_FIELDS">http.H2_MAX_FIELDS</a></div>

```blood sig
pub const H2_MAX_FIELDS: u64
```

<div class="ref-item" id="http-H2_MAX_LIST"><a class="ref-name" href="#http-H2_MAX_LIST">http.H2_MAX_LIST</a></div>

```blood sig
pub const H2_MAX_LIST: u64
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-h2_text"><a class="ref-name" href="#http-h2_text">http.h2_text</a></div>

```blood sig
pub fn h2_text(fields: Vec<H2Field>, name: str) -> str fails { NotFound, std.Malformed }
```

The first matching value as UTF-8. Iterate the fields for duplicate or opaque values.

<div class="ref-item" id="http-H2Conn-grpc_path_cached"><a class="ref-name" href="#http-H2Conn-grpc_path_cached">http.H2Conn.grpc_path_cached</a></div>

```blood sig
pub fn H2Conn.grpc_path_cached(c: H2Conn, slot: u32, gen: u64) -> Option<str>
```

Cached :path string for a dynamic HPACK entry, cloned only on a connection's path-cache miss.

<div class="ref-item" id="http-H2Field-named"><a class="ref-name" href="#http-H2Field-named">http.H2Field.named</a></div>

```blood sig
pub fn H2Field.named(f: H2Field, name: str) -> bool
```

<div class="ref-item" id="http-H2Field-new"><a class="ref-name" href="#http-H2Field-new">http.H2Field.new</a></div>

```blood sig
pub fn H2Field.new(name: [u8], value: [u8]) -> H2Field
```

<div class="ref-item" id="http-hpack_encode_date"><a class="ref-name" href="#http-hpack_encode_date">http.hpack_encode_date</a></div>

```blood sig
pub fn hpack_encode_date(value: [u8], mut out: std.bytes.Bytes)
```

Appends a single never-indexed `date` header field (RFC 7541 Appendix A static index 33).

<div class="ref-item" id="http-hpack_encode_stateless"><a class="ref-name" href="#http-hpack_encode_stateless">http.hpack_encode_stateless</a></div>

```blood sig
pub fn hpack_encode_stateless(fields: Vec<H2Field>, mut out: std.bytes.Bytes)
```

Encodes `fields` as a stateless HPACK block (no dynamic-table size update, never indexing
literal values), suitable for precomputing invariant HTTP/2 static response headers.

<div class="ref-item" id="http-hpack_huffman_decode"><a class="ref-name" href="#http-hpack_huffman_decode">http.hpack_huffman_decode</a></div>

```blood sig
pub fn hpack_huffman_decode(src: [u8], mut out: std.bytes.Bytes) -> u64 fails { HpackError }
```

Appends RFC 7541 Appendix B Huffman-decoded bytes of `src` to `out`, returning the
number of bytes written. Leaves `out` unchanged on error.

<div class="ref-item" id="http-Hpack-decode"><a class="ref-name" href="#http-Hpack-decode">http.Hpack.decode</a></div>

```blood sig
pub fn Hpack.decode(mut hp: Hpack, src: [u8]) -> Vec<H2Field> fails { HpackError }
```

Decode one complete field block. Even when the list exceeds local limits
finish decoding to keep the dynamic table synchronized for other streams.

<div class="ref-item" id="http-Hpack-decode_limits"><a class="ref-name" href="#http-Hpack-decode_limits">http.Hpack.decode_limits</a></div>

```blood sig
pub fn Hpack.decode_limits(mut hp: Hpack, src: [u8], max_fields: u64, max_list: u64) -> Vec<H2Field> fails { HpackError }
```

`Hpack.decode` under caller limits: at most `max_fields` fields and `max_list` bytes
(RFC 7541 §4.1 field size accounting), still updating the dynamic table when over.

<div class="ref-item" id="http-Hpack-new"><a class="ref-name" href="#http-Hpack-new">http.Hpack.new</a></div>

```blood sig
pub fn Hpack.new() -> Hpack
```

Create an empty HPACK decoder with the default 4,096-byte dynamic table limit.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_HpackError">Eq for http.HpackError</code> <code id="http-Show_for_HpackError">Show for http.HpackError</code></p>


## pkg/http/h2/recv.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-H2Conn-receive"><a class="ref-name" href="#http-H2Conn-receive">http.H2Conn.receive</a></div>

```blood sig
pub fn H2Conn.receive(mut c: H2Conn, src: [u8], mut at: u64, mut out: std.bytes.Bytes) -> Option<H2Event> fails { H2Error }
```

Consume through one buffered event or the end of `src`. Retain `at` while draining
coalesced frames. Send `out` even on failure: a stream error has queued
RST_STREAM and decoding may continue; stream zero is terminal.

<div class="ref-item" id="http-H2Conn-receive_grpc"><a class="ref-name" href="#http-H2Conn-receive_grpc">http.H2Conn.receive_grpc</a></div>

```blood sig
pub fn H2Conn.receive_grpc(mut c: H2Conn, src: [u8], mut at: u64, mut out: std.bytes.Bytes) -> H2GrpcEvent fails { H2Error }
```

Consume through one zero-allocation gRPC server event or the end of `src`. DATA frames
contiguous in `src` return offsets into `src`; complete unpadded HEADERS decode straight
into H2GrpcHead without materializing Vec<H2Field>. Fragmented or padded frames fall back
to the general HTTP/2 path with full validation.

<div class="ref-item" id="http-H2Conn-receive_stream"><a class="ref-name" href="#http-H2Conn-receive_stream">http.H2Conn.receive_stream</a></div>

```blood sig
pub fn H2Conn.receive_stream(mut c: H2Conn, src: [u8], mut at: u64, mut out: std.bytes.Bytes) -> Option<H2StreamEvent> fails { H2Error }
```

Consume through one incremental streaming event or the end of `src`. Same cursor and
error rules as `receive`; `H2Config.mode` must be `.Streaming`.

<div class="ref-item" id="http-H2Conn-try_grpc_unary"><a class="ref-name" href="#http-H2Conn-try_grpc_unary">http.H2Conn.try_grpc_unary</a></div>

```blood sig
pub fn H2Conn.try_grpc_unary(mut c: H2Conn, src: [u8], mut at: u64, max_recv: u64, mut out: std.bytes.Bytes) -> H2GrpcUnary
```

Fused unary fast path: when `src[at..]` starts with an idle server HEADERS frame matching
the cached read-only gRPC request header block immediately followed by a complete, unpadded,
uncompressed single-message DATA frame (either with END_STREAM or followed directly by an
empty DATA(END_STREAM) on the same stream), advances `at`, accounts connection flow control,
appends the primed 12-byte OK HEADERS plus 14 placeholder DATA/envelope bytes to `out`, and
returns `H2GrpcUnary { ok: true, .. }` without inserting into `c.streams`.
Returns `H2GrpcUnary { ok: false, .. }` without mutating `c`, `at`, or `out` on any miss.

<div class="ref-item" id="http-H2Conn-try_receive_data_slice"><a class="ref-name" href="#http-H2Conn-try_receive_data_slice">http.H2Conn.try_receive_data_slice</a></div>

```blood sig
pub fn H2Conn.try_receive_data_slice(mut c: H2Conn, src: [u8], mut at: u64, mut out: std.bytes.Bytes) -> H2GrpcEvent fails { H2Error }
```

Zero-copy fast path for a complete contiguous HTTP/2 `DATA` frame on a `.Streaming`
connection in `.Open` phase with no buffered partial frame or `CONTINUATION` block. Returns
`H2GrpcEvent.DataSlice` referencing `src[start..stop]` without allocating a `Vec<u8>`, or
`H2GrpcEvent.None` (leaving `at` unchanged if the next frame is not a complete `DATA` frame
so the caller falls through to `H2Conn.receive_stream` with full lossless header metadata).


## pkg/http/h2/send.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-H2GrpcOkSave"><a class="ref-name" href="#http-H2GrpcOkSave">http.H2GrpcOkSave</a></div>

```blood sig
pub struct H2GrpcOkSave
```

Snapshot of the HPACK response priming state, taken before `H2Conn.begin_grpc_ok_into`
so a failed handler can discard the unflushed HEADERS and restore the encoder state.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-H2Conn-abort_grpc_unary"><a class="ref-name" href="#http-H2Conn-abort_grpc_unary">http.H2Conn.abort_grpc_unary</a></div>

```blood sig
pub fn H2Conn.abort_grpc_unary(mut c: H2Conn, id: u32, frame_pos: u64, mut out: std.bytes.Bytes)
```

Roll back the speculative 12-byte OK HEADERS + 14-byte DATA placeholder emitted by
`H2Conn.try_grpc_unary` when the handler returns an error status, and materialize the
half-closed stream so the caller can send a normal Trailers-Only error response.

<div class="ref-item" id="http-H2Conn-begin_grpc_ok_into"><a class="ref-name" href="#http-H2Conn-begin_grpc_ok_into">http.H2Conn.begin_grpc_ok_into</a></div>

```blood sig
pub fn H2Conn.begin_grpc_ok_into(mut c: H2Conn, id: u32, mut out: std.bytes.Bytes) -> Option<u64> fails { H2Error }
```

Begin a direct-into-output gRPC OK response: writes the response HEADERS frame and
reserves 14 placeholder bytes (DATA frame header + gRPC envelope header) in `out`,
returning the placeholder offset for the caller to write the protobuf payload directly
into `out` and then call `H2Conn.finish_grpc_ok_into`. Returns .None without touching
the stream or `out` when the stream is ineligible (header limits, busy body or windows too small),
letting the caller fall back to its scratch buffer.

<div class="ref-item" id="http-H2Conn-finish_grpc_ok_into"><a class="ref-name" href="#http-H2Conn-finish_grpc_ok_into">http.H2Conn.finish_grpc_ok_into</a></div>

```blood sig
pub fn H2Conn.finish_grpc_ok_into(mut c: H2Conn, id: u32, data_frame_pos: u64, mut out: std.bytes.Bytes) -> bool fails { H2Error }
```

Finish a direct-into-output gRPC OK response started by `H2Conn.begin_grpc_ok_into`.
When the envelope fits the peer frame cap, flow-control windows and send buffers the DATA
header, gRPC envelope length and grpc-status:0 trailers are patched/appended in place and
this returns true. Otherwise the payload is extracted and sent through the standard
multi-frame send_data + send_trailers path and this returns false.

<div class="ref-item" id="http-H2Conn-finish_grpc_unary"><a class="ref-name" href="#http-H2Conn-finish_grpc_unary">http.H2Conn.finish_grpc_unary</a></div>

```blood sig
pub fn H2Conn.finish_grpc_unary(mut c: H2Conn, id: u32, frame_pos: u64, mut out: std.bytes.Bytes) -> bool fails { H2Error }
```

Finalize a fused unary OK response started by `H2Conn.try_grpc_unary`. When the payload fits
in one DATA frame and current flow-control windows, patches the 14-byte DATA/envelope header
and appends the 10-byte primed `grpc-status: 0` trailer in place without touching `c.streams`.
Otherwise materializes the stream and delegates to the general multi-frame path.

<div class="ref-item" id="http-H2Conn-grpc_ok_restore"><a class="ref-name" href="#http-H2Conn-grpc_ok_restore">http.H2Conn.grpc_ok_restore</a></div>

```blood sig
pub fn H2Conn.grpc_ok_restore(mut c: H2Conn, save: H2GrpcOkSave)
```

Restore response HPACK priming flags captured by `H2Conn.grpc_ok_save`. The caller
truncates the unflushed HEADERS bytes from its output before restoring. Snapshots from
another connection or invalidated by later header/trailer output or table-size updates are ignored.

<div class="ref-item" id="http-H2Conn-grpc_ok_save"><a class="ref-name" href="#http-H2Conn-grpc_ok_save">http.H2Conn.grpc_ok_save</a></div>

```blood sig
pub fn H2Conn.grpc_ok_save(c: H2Conn) -> H2GrpcOkSave
```

Capture the response HPACK priming flags before a speculative direct response.

<div class="ref-item" id="http-H2Conn-open_stream"><a class="ref-name" href="#http-H2Conn-open_stream">http.H2Conn.open_stream</a></div>

```blood sig
pub fn H2Conn.open_stream(mut c: H2Conn, move headers: Vec<H2Field>, end_stream: bool, mut out: std.bytes.Bytes) -> u32 fails { H2Error }
```

Open a client stream in `H2Mode.Streaming` and emit its HEADERS immediately. `end_stream`
sends a bodyless request (HEADERS END_STREAM); otherwise send_data/send_trailers follow.

<div class="ref-item" id="http-H2Conn-release_stream_capacity"><a class="ref-name" href="#http-H2Conn-release_stream_capacity">http.H2Conn.release_stream_capacity</a></div>

```blood sig
pub fn H2Conn.release_stream_capacity(mut c: H2Conn, id: u32, consumed: u64, mut out: std.bytes.Bytes) fails { H2Error }
```

Return stream receive credit for `consumed` delivered payload bytes by emitting
WINDOW_UPDATE(id, consumed). Connection credit is already returned on acceptance.
Releasing more than delivered, unreleased bytes fails FlowControl; a completed or
absent stream is a no-op.

<div class="ref-item" id="http-H2Conn-release_stream_capacity_lazy"><a class="ref-name" href="#http-H2Conn-release_stream_capacity_lazy">http.H2Conn.release_stream_capacity_lazy</a></div>

```blood sig
pub fn H2Conn.release_stream_capacity_lazy(mut c: H2Conn, id: u32, consumed: u64, mut out: std.bytes.Bytes) fails { H2Error }
```

<div class="ref-item" id="http-H2Conn-request"><a class="ref-name" href="#http-H2Conn-request">http.H2Conn.request</a></div>

```blood sig
pub fn H2Conn.request(mut c: H2Conn, move message: H2Message, mut out: std.bytes.Bytes) -> u32 fails { H2Error }
```

Open a client-initiated stream. The request may be queued behind either
flow-control window; `receive` resumes it as the peer returns credit.

<div class="ref-item" id="http-H2Conn-respond"><a class="ref-name" href="#http-H2Conn-respond">http.H2Conn.respond</a></div>

```blood sig
pub fn H2Conn.respond(mut c: H2Conn, id: u32, move message: H2Message, mut out: std.bytes.Bytes) fails { H2Error }
```

Send a final response or a 1xx interim block to a completed request.
A HEAD response retains representation length but never sends DATA.

<div class="ref-item" id="http-H2Conn-respond_data"><a class="ref-name" href="#http-H2Conn-respond_data">http.H2Conn.respond_data</a></div>

```blood sig
pub fn H2Conn.respond_data(mut c: H2Conn, id: u32, data: [u8], end: bool, mut out: std.bytes.Bytes) fails { H2Error }
```

Emit one chunk of a streaming server response opened with `H2Conn.respond_head`.
Writes DATA frames directly while connection and stream flow-control windows allow, queues
any blocked remainder for `WINDOW_UPDATE` flushing, and sets `END_STREAM` once `end` is true.

<div class="ref-item" id="http-H2Conn-respond_head"><a class="ref-name" href="#http-H2Conn-respond_head">http.H2Conn.respond_head</a></div>

```blood sig
pub fn H2Conn.respond_head(mut c: H2Conn, id: u32, headers: Vec<H2Field>, end: bool, mut out: std.bytes.Bytes) fails { H2Error }
```

Begin an incremental server response (or emit a 1xx interim block) on a completed request.
When `end` is false and the response carries a body, the stream enters `.Streaming` and
accepts subsequent `H2Conn.respond_data` chunks without buffering the full body.

<div class="ref-item" id="http-H2Conn-respond_preencoded_200"><a class="ref-name" href="#http-H2Conn-respond_preencoded_200">http.H2Conn.respond_preencoded_200</a></div>

```blood sig
pub fn H2Conn.respond_preencoded_200(mut c: H2Conn, id: u32, preencoded: [u8], base_list_bytes: u64, base_fields: u64, date_value: [u8], data: [u8], end_after_head: bool, mut out: std.bytes.Bytes) fails { H2Error }
```

Emits a 200 OK response directly from a pre-validated, stateless HPACK header block
(produced by `hpack_encode_stateless` starting with `:status: 200`) plus an optional raw
`date` field value (RFC 9110 IMF-fixdate, length < 127) and borrowed `data`.

<div class="ref-item" id="http-H2Conn-send_data"><a class="ref-name" href="#http-H2Conn-send_data">http.H2Conn.send_data</a></div>

```blood sig
pub fn H2Conn.send_data(mut c: H2Conn, id: u32, bytes: [u8], end_stream: bool, mut out: std.bytes.Bytes) fails { H2Error }
```

Queue DATA for an open streaming stream and flush up to both flow-control windows.
`end_stream` half-closes after the queued bytes (or emits zero-byte DATA END_STREAM when
nothing is queued). The outbound queue is bounded by max_send_body/max_send_buffered.

<div class="ref-item" id="http-H2Conn-send_grpc_data"><a class="ref-name" href="#http-H2Conn-send_grpc_data">http.H2Conn.send_grpc_data</a></div>

```blood sig
pub fn H2Conn.send_grpc_data(mut c: H2Conn, id: u32, payload: [u8], mut out: std.bytes.Bytes) -> bool fails { H2Error }
```

Emits one uncompressed gRPC streaming DATA frame (9-byte HTTP/2 header + 5-byte gRPC
envelope + `payload`) directly into `out` on an open `.Streaming` stream when no other data is
queued and both connection and stream windows fit the frame within `peer_frame`. Returns
`false` when the caller should fall back to framing and calling `H2Conn.send_data`.

<div class="ref-item" id="http-H2Conn-send_grpc_ok"><a class="ref-name" href="#http-H2Conn-send_grpc_ok">http.H2Conn.send_grpc_ok</a></div>

```blood sig
pub fn H2Conn.send_grpc_ok(mut c: H2Conn, id: u32, payload: [u8], mut out: std.bytes.Bytes) -> bool fails { H2Error }
```

Fast path for a streaming gRPC unary OK response: emits response HEADERS, DATA (5-byte
gRPC envelope + payload) and grpc-status:0 trailers directly into `out` without temporary
buffers when header limits, windows and the peer frame cap allow. Returns false without touching the
stream or `out` when a precondition fails so the caller can fall back to the general
send_headers/send_data/send_trailers path.

<div class="ref-item" id="http-H2Conn-send_headers"><a class="ref-name" href="#http-H2Conn-send_headers">http.H2Conn.send_headers</a></div>

```blood sig
pub fn H2Conn.send_headers(mut c: H2Conn, id: u32, move headers: Vec<H2Field>, end_stream: bool, mut out: std.bytes.Bytes) fails { H2Error }
```

Send a server's initial response HEADERS in `H2Mode.Streaming`, before or after the request
ends. `end_stream` emits a single Trailers-Only/empty HEADERS block. A 1xx block keeps the
response open and does not consume the final response slot.

<div class="ref-item" id="http-H2Conn-send_trailers"><a class="ref-name" href="#http-H2Conn-send_trailers">http.H2Conn.send_trailers</a></div>

```blood sig
pub fn H2Conn.send_trailers(mut c: H2Conn, id: u32, move trailers: Vec<H2Field>, mut out: std.bytes.Bytes) fails { H2Error }
```

Queue a trailing HEADERS block (always END_STREAM) after any queued DATA. If nothing is
queued it is emitted immediately.

<div class="ref-item" id="http-H2Conn-stream_pending"><a class="ref-name" href="#http-H2Conn-stream_pending">http.H2Conn.stream_pending</a></div>

```blood sig
pub fn H2Conn.stream_pending(c: H2Conn, id: u32) -> u64
```

Unsent payload bytes currently queued behind flow control for stream `id`, or 0.


## pkg/http/h2/socket.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-H2Policy"><a class="ref-name" href="#http-H2Policy">http.H2Policy</a></div>

```blood sig
pub struct H2Policy { allow_http: bool, allow_private_ips: bool }
```

<div class="ref-item" id="http-H2Socket"><a class="ref-name" href="#http-H2Socket">http.H2Socket</a></div>

```blood sig
pub struct H2Socket
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-H2Poll"><a class="ref-name" href="#http-H2Poll">http.H2Poll</a></div>

```blood sig
pub enum H2Poll { Event (H2StreamEvent), Progress, Timeout, Eof }
```

Result of one bounded `H2Socket.poll_stream` step.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-H2Socket-accept"><a class="ref-name" href="#http-H2Socket-accept">http.H2Socket.accept</a></div>

```blood sig
pub fn H2Socket.accept(move fd: std.os.Fd, config: H2Config) -> H2Socket needs { std.sys.Net, std.sys.Poll } fails { FetchError }
```

Take ownership of an accepted prior-knowledge socket.

<div class="ref-item" id="http-H2Socket-active"><a class="ref-name" href="#http-H2Socket-active">http.H2Socket.active</a></div>

```blood sig
pub fn H2Socket.active(socket: H2Socket) -> u64
```

<div class="ref-item" id="http-H2Socket-cancel"><a class="ref-name" href="#http-H2Socket-cancel">http.H2Socket.cancel</a></div>

```blood sig
pub fn H2Socket.cancel(mut socket: H2Socket, id: u32)
```

<div class="ref-item" id="http-H2Socket-close"><a class="ref-name" href="#http-H2Socket-close">http.H2Socket.close</a></div>

```blood sig
pub fn H2Socket.close(move socket: H2Socket) needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

<div class="ref-item" id="http-H2Socket-connect"><a class="ref-name" href="#http-H2Socket-connect">http.H2Socket.connect</a></div>

```blood sig
pub fn H2Socket.connect(url: Url, policy: H2Policy, roots: tls.TrustStore, config: H2Config, deadline: u64) -> H2Socket needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random, HostLookup } fails { FetchError }
```

Dial exactly this origin. The same address policy, trust store and deadline
as HTTP/1.1 apply. HTTPS requires positive ALPN selection of "h2".

<div class="ref-item" id="http-H2Socket-drain"><a class="ref-name" href="#http-H2Socket-drain">http.H2Socket.drain</a></div>

```blood sig
pub fn H2Socket.drain(mut socket: H2Socket)
```

<div class="ref-item" id="http-H2Socket-draining"><a class="ref-name" href="#http-H2Socket-draining">http.H2Socket.draining</a></div>

```blood sig
pub fn H2Socket.draining(socket: H2Socket) -> bool
```

<div class="ref-item" id="http-H2Socket-drop_queued_data"><a class="ref-name" href="#http-H2Socket-drop_queued_data">http.H2Socket.drop_queued_data</a></div>

```blood sig
pub fn H2Socket.drop_queued_data(mut socket: H2Socket, id: u32)
```

Remove already-framed DATA frames for stream `id` from the unflushed output buffer,
returning their payload bytes to the connection (and live stream) flow-control windows
that framing debited. A local reset or deadline cleanup must not transmit a pending
request body ahead of its RST_STREAM; other streams' frames and connection control
frames stay intact.

<div class="ref-item" id="http-H2Socket-flush"><a class="ref-name" href="#http-H2Socket-flush">http.H2Socket.flush</a></div>

```blood sig
pub fn H2Socket.flush(mut socket: H2Socket, deadline: u64) needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { FetchError }
```

Flush pending frames, handling partial writes. A failed send is terminal.

<div class="ref-item" id="http-H2Socket-has_stream"><a class="ref-name" href="#http-H2Socket-has_stream">http.H2Socket.has_stream</a></div>

```blood sig
pub fn H2Socket.has_stream(socket: H2Socket, id: u32) -> bool
```

Whether stream `id` is still live in the HTTP/2 connection state (for example a
flow-controlled request body still pending after an early response).

<div class="ref-item" id="http-H2Socket-next"><a class="ref-name" href="#http-H2Socket-next">http.H2Socket.next</a></div>

```blood sig
pub fn H2Socket.next(mut s: H2Socket, deadline: u64) -> Option<H2Event> needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { FetchError, H2Error }
```

Flush writes and read until the next buffered event or clean EOF. A stream error
leaves the connection usable. Close after any connection or transport error.

<div class="ref-item" id="http-H2Socket-next_stream"><a class="ref-name" href="#http-H2Socket-next_stream">http.H2Socket.next_stream</a></div>

```blood sig
pub fn H2Socket.next_stream(mut s: H2Socket, deadline: u64) -> Option<H2StreamEvent> needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { FetchError, H2Error }
```

Flush writes and read until the next incremental event or clean EOF. Requires
`H2Config.mode == .Streaming`; the socket keeps no whole-message buffer.

<div class="ref-item" id="http-H2Socket-open_stream"><a class="ref-name" href="#http-H2Socket-open_stream">http.H2Socket.open_stream</a></div>

```blood sig
pub fn H2Socket.open_stream(mut socket: H2Socket, move headers: Vec<H2Field>, end_stream: bool) -> u32 fails { H2Error }
```

Open a streaming client request on this socket, checking same-origin authority and scheme
exactly like `request`. Flush with `flush` or the next `next_stream` call.

<div class="ref-item" id="http-H2Socket-poll_stream"><a class="ref-name" href="#http-H2Socket-poll_stream">http.H2Socket.poll_stream</a></div>

```blood sig
pub fn H2Socket.poll_stream(mut s: H2Socket, deadline: u64) -> H2Poll needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { FetchError, H2Error }
```

One bounded streaming advance. Requires `H2Config.mode == .Streaming`.
Flush queued output, then consume buffered input or perform at most one read wait.
`.Progress` means a control frame or partial frame consumed input without an event;
`.Timeout` is a non-terminal read wait timeout that preserves the connection, buffered
bytes and TLS state; a failed write remains terminal.

<div class="ref-item" id="http-H2Socket-queued_out"><a class="ref-name" href="#http-H2Socket-queued_out">http.H2Socket.queued_out</a></div>

```blood sig
pub fn H2Socket.queued_out(socket: H2Socket, id: u32) -> u64
```

<div class="ref-item" id="http-H2Socket-release_stream_capacity"><a class="ref-name" href="#http-H2Socket-release_stream_capacity">http.H2Socket.release_stream_capacity</a></div>

```blood sig
pub fn H2Socket.release_stream_capacity(mut socket: H2Socket, id: u32, consumed: u64) fails { H2Error }
```

<div class="ref-item" id="http-H2Socket-request"><a class="ref-name" href="#http-H2Socket-request">http.H2Socket.request</a></div>

```blood sig
pub fn H2Socket.request(mut socket: H2Socket, move message: H2Message) -> u32 fails { H2Error }
```

Queue a same-origin request. Queue several before the next flush to
multiplex them; responses are identified by the stream ID, not by order.

<div class="ref-item" id="http-H2Socket-reset"><a class="ref-name" href="#http-H2Socket-reset">http.H2Socket.reset</a></div>

```blood sig
pub fn H2Socket.reset(mut socket: H2Socket, id: u32, code: H2Code)
```

<div class="ref-item" id="http-H2Socket-respond"><a class="ref-name" href="#http-H2Socket-respond">http.H2Socket.respond</a></div>

```blood sig
pub fn H2Socket.respond(mut socket: H2Socket, id: u32, move message: H2Message) fails { H2Error }
```

<div class="ref-item" id="http-H2Socket-send_credit"><a class="ref-name" href="#http-H2Socket-send_credit">http.H2Socket.send_credit</a></div>

```blood sig
pub fn H2Socket.send_credit(socket: H2Socket, id: u32) -> i64
```

<div class="ref-item" id="http-H2Socket-send_data"><a class="ref-name" href="#http-H2Socket-send_data">http.H2Socket.send_data</a></div>

```blood sig
pub fn H2Socket.send_data(mut socket: H2Socket, id: u32, bytes: [u8], end_stream: bool) fails { H2Error }
```

<div class="ref-item" id="http-H2Socket-send_grpc_ok"><a class="ref-name" href="#http-H2Socket-send_grpc_ok">http.H2Socket.send_grpc_ok</a></div>

```blood sig
pub fn H2Socket.send_grpc_ok(mut socket: H2Socket, id: u32, payload: [u8]) -> bool fails { H2Error }
```

Fast unary gRPC OK response over the connection's pending output buffer, delegating to
`H2Conn.send_grpc_ok`. Emits response HEADERS, DATA (5-byte gRPC envelope +
`payload`), and `grpc-status:0` trailers directly when header limits, caps, windows, and the
peer frame cap allow. Returns `false` without touching the stream or output buffer when a
precondition fails so the caller can fall back to `send_headers`/`send_data`/`send_trailers`.
Fails with `H2Error` (`Protocol`) if the connection is not a live streaming server or stream
`id` is missing, not awaiting a reply, or not open for outbound data.

<div class="ref-item" id="http-H2Socket-send_headers"><a class="ref-name" href="#http-H2Socket-send_headers">http.H2Socket.send_headers</a></div>

```blood sig
pub fn H2Socket.send_headers(mut socket: H2Socket, id: u32, move headers: Vec<H2Field>, end_stream: bool) fails { H2Error }
```

<div class="ref-item" id="http-H2Socket-send_trailers"><a class="ref-name" href="#http-H2Socket-send_trailers">http.H2Socket.send_trailers</a></div>

```blood sig
pub fn H2Socket.send_trailers(mut socket: H2Socket, id: u32, move trailers: Vec<H2Field>) fails { H2Error }
```


## pkg/http/h3/conn.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-h3-Connection"><a class="ref-name" href="#http-h3-Connection">http.h3.Connection</a></div>

```blood sig
pub linear struct Connection
```

Sans-I/O HTTP/3 connection (RFC 9114 + RFC 9204 + RFC 9297).

Linear resource: release once via `Connection.destroy` (send `close` first for a graceful
QUIC `CONNECTION_CLOSE`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-h3-Connection-cancel_stream"><a class="ref-name" href="#http-h3-Connection-cancel_stream">http.h3.Connection.cancel_stream</a></div>

```blood sig
pub fn Connection.cancel_stream(mut c: Connection, stream_id: quic.StreamId, error_code: u64) needs { quic.Native }
```

Cancels `stream_id` with `error_code` (sends QUIC `RESET_STREAM` + `STOP_SENDING`).

<div class="ref-item" id="http-h3-Connection-client_with_tls"><a class="ref-name" href="#http-h3-Connection-client_with_tls">http.h3.Connection.client_with_tls</a></div>

```blood sig
pub fn Connection.client_with_tls(tls: quic.ClientTlsCtx, server_name: str, transport: quic.TransportConfig, h3_config: Config, local_addr: std.sys.SocketAddr, remote_addr: std.sys.SocketAddr, now_ns: u64) -> Connection needs { quic.Native, std.sys.Random } fails { Error }
```

Opens a sans-I/O HTTP/3 client connection over `quic.ClientTlsCtx`, drawing a fresh
`std.crypto.SipKey` from `std.sys.Random`.

<div class="ref-item" id="http-h3-Connection-client_with_tls_and_key"><a class="ref-name" href="#http-h3-Connection-client_with_tls_and_key">http.h3.Connection.client_with_tls_and_key</a></div>

```blood sig
pub fn Connection.client_with_tls_and_key(tls: quic.ClientTlsCtx, server_name: str, transport: quic.TransportConfig, h3_config: Config, local_addr: std.sys.SocketAddr, remote_addr: std.sys.SocketAddr, now_ns: u64, key: std.crypto.SipKey) -> Connection needs { quic.Native } fails { Error }
```

Opens a sans-I/O HTTP/3 client connection over `quic.ClientTlsCtx` with an explicit
`std.crypto.SipKey`; avoids `std.sys.Random` for deterministic tests or caller-managed keys.

<div class="ref-item" id="http-h3-Connection-close"><a class="ref-name" href="#http-h3-Connection-close">http.h3.Connection.close</a></div>

```blood sig
pub fn Connection.close(mut c: Connection, app_error_code: u64, reason: str, mut out: std.bytes.Bytes, now_ns: u64) -> u64 needs { quic.Native } fails { Error }
```

Writes a graceful HTTP/3 `CONNECTION_CLOSE` packet into `out`.

A pending protocol-level `closed_err` takes precedence over `app_error_code` and `reason`.
Once the underlying QUIC connection is already closed, calling `close` is idempotent and
returns `0` without writing to `out` (matching `quic.Client.send_close`).

<div class="ref-item" id="http-h3-Connection-close_info"><a class="ref-name" href="#http-h3-Connection-close_info">http.h3.Connection.close_info</a></div>

```blood sig
pub fn Connection.close_info(c: Connection) -> Option<quic.CloseInfo> needs { quic.Native }
```

<div class="ref-item" id="http-h3-Connection-destroy"><a class="ref-name" href="#http-h3-Connection-destroy">http.h3.Connection.destroy</a></div>

```blood sig
pub fn Connection.destroy(move c: Connection) needs { quic.Native }
```

Releases the underlying QUIC connection handle.

<div class="ref-item" id="http-h3-Connection-handle_expiry"><a class="ref-name" href="#http-h3-Connection-handle_expiry">http.h3.Connection.handle_expiry</a></div>

```blood sig
pub fn Connection.handle_expiry(mut c: Connection, now_ns: u64) needs { quic.Native } fails { Error }
```

Handles a QUIC retransmission / idle timer expiration and advances HTTP/3 state.

<div class="ref-item" id="http-h3-Connection-is_closed"><a class="ref-name" href="#http-h3-Connection-is_closed">http.h3.Connection.is_closed</a></div>

```blood sig
pub fn Connection.is_closed(c: Connection) -> bool needs { quic.Native }
```

<div class="ref-item" id="http-h3-Connection-is_handshake_completed"><a class="ref-name" href="#http-h3-Connection-is_handshake_completed">http.h3.Connection.is_handshake_completed</a></div>

```blood sig
pub fn Connection.is_handshake_completed(c: Connection) -> bool needs { quic.Native }
```

<div class="ref-item" id="http-h3-Connection-negotiated_alpn"><a class="ref-name" href="#http-h3-Connection-negotiated_alpn">http.h3.Connection.negotiated_alpn</a></div>

```blood sig
pub fn Connection.negotiated_alpn(c: Connection) -> Option<str> needs { quic.Native }
```

<div class="ref-item" id="http-h3-Connection-next_event"><a class="ref-name" href="#http-h3-Connection-next_event">http.h3.Connection.next_event</a></div>

```blood sig
pub fn Connection.next_event(mut c: Connection) -> Option<Event>
```

Pops the next queued HTTP/3 `Event`.

<div class="ref-item" id="http-h3-Connection-next_expiry_ns"><a class="ref-name" href="#http-h3-Connection-next_expiry_ns">http.h3.Connection.next_expiry_ns</a></div>

```blood sig
pub fn Connection.next_expiry_ns(c: Connection) -> Option<u64> needs { quic.Native }
```

<div class="ref-item" id="http-h3-Connection-peer_settings"><a class="ref-name" href="#http-h3-Connection-peer_settings">http.h3.Connection.peer_settings</a></div>

```blood sig
pub fn Connection.peer_settings(c: Connection) -> Option<Settings>
```

<div class="ref-item" id="http-h3-Connection-poll_transport"><a class="ref-name" href="#http-h3-Connection-poll_transport">http.h3.Connection.poll_transport</a></div>

```blood sig
pub fn Connection.poll_transport(mut c: Connection, now_ns: u64) needs { quic.Native } fails { Error }
```

Pumps QUIC events into the HTTP/3 state machine and flushes outbound control/QPACK/stream queues.

<div class="ref-item" id="http-h3-Connection-read_packet"><a class="ref-name" href="#http-h3-Connection-read_packet">http.h3.Connection.read_packet</a></div>

```blood sig
pub fn Connection.read_packet(mut c: Connection, pkt: [u8], local: std.sys.SocketAddr, remote: std.sys.SocketAddr, now_ns: u64) needs { quic.Native } fails { Error }
```

Feeds an incoming UDP datagram into the underlying QUIC engine and advances HTTP/3 state.

<div class="ref-item" id="http-h3-Connection-recycle_buf"><a class="ref-name" href="#http-h3-Connection-recycle_buf">http.h3.Connection.recycle_buf</a></div>

```blood sig
pub fn Connection.recycle_buf(mut c: Connection, move buf: std.bytes.Bytes)
```

Returns a consumed `Event.Data` buffer to this connection's bounded recycle pool.

<div class="ref-item" id="http-h3-Connection-send_data"><a class="ref-name" href="#http-h3-Connection-send_data">http.h3.Connection.send_data</a></div>

```blood sig
pub fn Connection.send_data(mut c: Connection, stream_id: quic.StreamId, data: [u8], end_stream: bool) needs { quic.Native } fails { Error }
```

Sends a streaming `DATA` frame chunk on `stream_id` with optional `end_stream`.

<div class="ref-item" id="http-h3-Connection-send_datagram"><a class="ref-name" href="#http-h3-Connection-send_datagram">http.h3.Connection.send_datagram</a></div>

```blood sig
pub fn Connection.send_datagram(mut c: Connection, stream_id: quic.StreamId, payload: [u8]) needs { quic.Native } fails { Error }
```

Sends an RFC 9297 HTTP/3 datagram associated with `stream_id`.

<div class="ref-item" id="http-h3-Connection-send_goaway"><a class="ref-name" href="#http-h3-Connection-send_goaway">http.h3.Connection.send_goaway</a></div>

```blood sig
pub fn Connection.send_goaway(mut c: Connection, explicit_id: Option<u64>) -> u64 needs { quic.Native } fails { Error }
```

Sends an HTTP/3 `GOAWAY` frame on the control stream.

<div class="ref-item" id="http-h3-Connection-send_request"><a class="ref-name" href="#http-h3-Connection-send_request">http.h3.Connection.send_request</a></div>

```blood sig
pub fn Connection.send_request(mut c: Connection, req: Request) -> quic.StreamId needs { quic.Native } fails { Error }
```

Sends a complete `Request` (coalescing HEADERS + DATA for small/medium bodies).

<div class="ref-item" id="http-h3-Connection-send_request_headers"><a class="ref-name" href="#http-h3-Connection-send_request_headers">http.h3.Connection.send_request_headers</a></div>

```blood sig
pub fn Connection.send_request_headers(mut c: Connection, headers: Vec<Header>, end_stream: bool) -> quic.StreamId needs { quic.Native } fails { Error }
```

Opens a client request stream and writes `HEADERS` (with optional `end_stream`).

<div class="ref-item" id="http-h3-Connection-send_response"><a class="ref-name" href="#http-h3-Connection-send_response">http.h3.Connection.send_response</a></div>

```blood sig
pub fn Connection.send_response(mut c: Connection, stream_id: quic.StreamId, resp: Response) needs { quic.Native } fails { Error }
```

Sends a complete `Response` on `stream_id`, coalescing small/medium bodies into one QUIC write.

<div class="ref-item" id="http-h3-Connection-send_response_headers"><a class="ref-name" href="#http-h3-Connection-send_response_headers">http.h3.Connection.send_response_headers</a></div>

```blood sig
pub fn Connection.send_response_headers(mut c: Connection, stream_id: quic.StreamId, headers: Vec<Header>, end_stream: bool) needs { quic.Native } fails { Error }
```

Sends response `HEADERS` on `stream_id` (supports 1xx informational and final responses).

<div class="ref-item" id="http-h3-Connection-send_trailers"><a class="ref-name" href="#http-h3-Connection-send_trailers">http.h3.Connection.send_trailers</a></div>

```blood sig
pub fn Connection.send_trailers(mut c: Connection, stream_id: quic.StreamId, trailers: Vec<Header>) needs { quic.Native } fails { Error }
```

Sends trailing `HEADERS` on `stream_id` and finishes the stream.

<div class="ref-item" id="http-h3-Connection-server_with_tls"><a class="ref-name" href="#http-h3-Connection-server_with_tls">http.h3.Connection.server_with_tls</a></div>

```blood sig
pub fn Connection.server_with_tls(tls: quic.ServerTlsCtx, initial_packet: [u8], transport: quic.TransportConfig, h3_config: Config, local_addr: std.sys.SocketAddr, remote_addr: std.sys.SocketAddr, now_ns: u64) -> Connection needs { quic.Native, std.sys.Random } fails { Error }
```

Accepts a sans-I/O HTTP/3 server connection from an incoming QUIC Initial packet, drawing a
fresh `std.crypto.SipKey` from `std.sys.Random`.

<div class="ref-item" id="http-h3-Connection-server_with_tls_and_key"><a class="ref-name" href="#http-h3-Connection-server_with_tls_and_key">http.h3.Connection.server_with_tls_and_key</a></div>

```blood sig
pub fn Connection.server_with_tls_and_key(tls: quic.ServerTlsCtx, initial_packet: [u8], transport: quic.TransportConfig, h3_config: Config, local_addr: std.sys.SocketAddr, remote_addr: std.sys.SocketAddr, now_ns: u64, key: std.crypto.SipKey) -> Connection needs { quic.Native } fails { Error }
```

Accepts a sans-I/O HTTP/3 server connection from an incoming QUIC Initial packet with an
explicit `std.crypto.SipKey`; avoids `std.sys.Random` for deterministic tests or caller-managed keys.

<div class="ref-item" id="http-h3-Connection-stats"><a class="ref-name" href="#http-h3-Connection-stats">http.h3.Connection.stats</a></div>

```blood sig
pub fn Connection.stats(c: Connection) -> quic.ConnStats needs { quic.Native }
```

<div class="ref-item" id="http-h3-Connection-write_packet"><a class="ref-name" href="#http-h3-Connection-write_packet">http.h3.Connection.write_packet</a></div>

```blood sig
pub fn Connection.write_packet(mut c: Connection, mut out: std.bytes.Bytes, now_ns: u64) -> u64 needs { quic.Native } fails { Error }
```

Writes one encrypted QUIC packet carrying pending HTTP/3 frames into `out`.


## pkg/http/h3/endpoint.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-h3-Client"><a class="ref-name" href="#http-h3-Client">http.h3.Client</a></div>

```blood sig
pub linear struct Client
```

Live UDP HTTP/3 client connection.

Linear resource: consume once via `Client.close` or `Client.destroy`.

<div class="ref-item" id="http-h3-Server"><a class="ref-name" href="#http-h3-Server">http.h3.Server</a></div>

```blood sig
pub linear struct Server
```

Multi-connection live UDP HTTP/3 server over `quic.Server`.

Linear resource: consume once via `Server.close`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-h3-Client-cancel_stream"><a class="ref-name" href="#http-h3-Client-cancel_stream">http.h3.Client.cancel_stream</a></div>

```blood sig
pub fn Client.cancel_stream(mut c: Client, stream_id: quic.StreamId, error_code: u64) needs { quic.Native, std.sys.Net, std.sys.Clock }
```

Cancels `stream_id` with `error_code`.

<div class="ref-item" id="http-h3-Client-close"><a class="ref-name" href="#http-h3-Client-close">http.h3.Client.close</a></div>

```blood sig
pub fn Client.close(move c: Client, error_code: u64, reason: str) needs { quic.Native, std.sys.Net, std.sys.Clock, std.sys.Poll }
```

Sends a graceful `CONNECTION_CLOSE` with the caller-supplied `error_code` and releases all resources.

<div class="ref-item" id="http-h3-Client-close_info"><a class="ref-name" href="#http-h3-Client-close_info">http.h3.Client.close_info</a></div>

```blood sig
pub fn Client.close_info(c: Client) -> Option<quic.CloseInfo> needs { quic.Native }
```

<div class="ref-item" id="http-h3-Client-connect"><a class="ref-name" href="#http-h3-Client-connect">http.h3.Client.connect</a></div>

```blood sig
pub fn Client.connect(remote: std.sys.SocketAddr, quic_config: quic.ClientConfig, h3_config: Config) -> Client needs { quic.Native, std.sys.Net, std.sys.Clock, std.sys.Poll, std.sys.Random } fails { Error }
```

Connects to an HTTP/3 server at `remote`, enforces ALPN `"h3"`, and sends opening `SETTINGS`.

<div class="ref-item" id="http-h3-Client-destroy"><a class="ref-name" href="#http-h3-Client-destroy">http.h3.Client.destroy</a></div>

```blood sig
pub fn Client.destroy(move c: Client) needs { quic.Native, std.sys.Net, std.sys.Poll }
```

Releases all resources without sending a close packet.

<div class="ref-item" id="http-h3-Client-drive_once"><a class="ref-name" href="#http-h3-Client-drive_once">http.h3.Client.drive_once</a></div>

```blood sig
pub fn Client.drive_once(mut c: Client, timeout_ms: u64) needs { quic.Native, std.sys.Net, std.sys.Clock, std.sys.Poll } fails { Error }
```

Drives one UDP poll/recv/timer/flush iteration and pumps HTTP/3 events.

<div class="ref-item" id="http-h3-Client-flush"><a class="ref-name" href="#http-h3-Client-flush">http.h3.Client.flush</a></div>

```blood sig
pub fn Client.flush(mut c: Client) needs { quic.Native, std.sys.Net, std.sys.Clock } fails { Error }
```

Flushes queued HTTP/3 frames and outgoing UDP packets.

<div class="ref-item" id="http-h3-Client-is_closed"><a class="ref-name" href="#http-h3-Client-is_closed">http.h3.Client.is_closed</a></div>

```blood sig
pub fn Client.is_closed(c: Client) -> bool needs { quic.Native }
```

<div class="ref-item" id="http-h3-Client-local_addr"><a class="ref-name" href="#http-h3-Client-local_addr">http.h3.Client.local_addr</a></div>

```blood sig
pub fn Client.local_addr(c: Client) -> std.sys.SocketAddr
```

<div class="ref-item" id="http-h3-Client-negotiated_alpn"><a class="ref-name" href="#http-h3-Client-negotiated_alpn">http.h3.Client.negotiated_alpn</a></div>

```blood sig
pub fn Client.negotiated_alpn(c: Client) -> Option<str> needs { quic.Native }
```

<div class="ref-item" id="http-h3-Client-next_event"><a class="ref-name" href="#http-h3-Client-next_event">http.h3.Client.next_event</a></div>

```blood sig
pub fn Client.next_event(mut c: Client) -> Option<Event>
```

Pops the next raw HTTP/3 `Event` (for streaming or custom event-loop callers).

Do not mix `next_event` with `recv_response` on the same stream; mixing still keeps stream
tracking bounded and clears buffered partial responses on terminal events.

<div class="ref-item" id="http-h3-Client-peer_settings"><a class="ref-name" href="#http-h3-Client-peer_settings">http.h3.Client.peer_settings</a></div>

```blood sig
pub fn Client.peer_settings(c: Client) -> Option<Settings>
```

<div class="ref-item" id="http-h3-Client-recv_response"><a class="ref-name" href="#http-h3-Client-recv_response">http.h3.Client.recv_response</a></div>

```blood sig
pub fn Client.recv_response(mut c: Client, stream_id: quic.StreamId, timeout_ms: u64) -> Response needs { quic.Native, std.sys.Net, std.sys.Clock, std.sys.Poll } fails { Error }
```

Drives the client until the complete `Response` for `stream_id` arrives (or `timeout_ms` elapses).

Safe to call with multiplexed / pipelined requests in any order.

<div class="ref-item" id="http-h3-Client-recycle_buf"><a class="ref-name" href="#http-h3-Client-recycle_buf">http.h3.Client.recycle_buf</a></div>

```blood sig
pub fn Client.recycle_buf(mut c: Client, move buf: std.bytes.Bytes)
```

Returns a consumed `Event.Data` buffer to this client's bounded recycle pool.

<div class="ref-item" id="http-h3-Client-remote_addr"><a class="ref-name" href="#http-h3-Client-remote_addr">http.h3.Client.remote_addr</a></div>

```blood sig
pub fn Client.remote_addr(c: Client) -> std.sys.SocketAddr
```

<div class="ref-item" id="http-h3-Client-request"><a class="ref-name" href="#http-h3-Client-request">http.h3.Client.request</a></div>

```blood sig
pub fn Client.request(mut c: Client, req: Request, timeout_ms: u64) -> Response needs { quic.Native, std.sys.Net, std.sys.Clock, std.sys.Poll } fails { Error }
```

Sends `req` and waits up to `timeout_ms` for the full `Response`, cancelling the stream on
timeout or recoverable error so it does not stay tracked.

<div class="ref-item" id="http-h3-Client-send_data"><a class="ref-name" href="#http-h3-Client-send_data">http.h3.Client.send_data</a></div>

```blood sig
pub fn Client.send_data(mut c: Client, stream_id: quic.StreamId, data: [u8], end_stream: bool) needs { quic.Native } fails { Error }
```

Queues a streaming `DATA` chunk on `stream_id` with optional `end_stream`.

<div class="ref-item" id="http-h3-Client-send_datagram"><a class="ref-name" href="#http-h3-Client-send_datagram">http.h3.Client.send_datagram</a></div>

```blood sig
pub fn Client.send_datagram(mut c: Client, stream_id: quic.StreamId, payload: [u8]) needs { quic.Native, std.sys.Net, std.sys.Clock } fails { Error }
```

Sends an RFC 9297 HTTP/3 datagram associated with `stream_id`.

<div class="ref-item" id="http-h3-Client-send_goaway"><a class="ref-name" href="#http-h3-Client-send_goaway">http.h3.Client.send_goaway</a></div>

```blood sig
pub fn Client.send_goaway(mut c: Client) -> u64 needs { quic.Native, std.sys.Net, std.sys.Clock } fails { Error }
```

Sends an HTTP/3 `GOAWAY` frame on the client control stream.

<div class="ref-item" id="http-h3-Client-send_headers"><a class="ref-name" href="#http-h3-Client-send_headers">http.h3.Client.send_headers</a></div>

```blood sig
pub fn Client.send_headers(mut c: Client, headers: Vec<Header>, end_stream: bool) -> quic.StreamId needs { quic.Native, std.sys.Net, std.sys.Clock } fails { Error }
```

Opens a request stream and queues `HEADERS` (with optional `end_stream`).

If the newly opened stream exceeds the peer's `GOAWAY` ID, cancellation (`RESET_STREAM`/`STOP_SENDING`)
is transmitted immediately before returning `Error.GoAway`.
Call `flush()`, `drive_once()`, or `recv_response()` to transmit batched UDP packets.

<div class="ref-item" id="http-h3-Client-send_request"><a class="ref-name" href="#http-h3-Client-send_request">http.h3.Client.send_request</a></div>

```blood sig
pub fn Client.send_request(mut c: Client, req: Request) -> quic.StreamId needs { quic.Native, std.sys.Net, std.sys.Clock } fails { Error }
```

Submits a complete `Request` (coalesced single write for small/medium payloads) and returns its `StreamId`.

If the newly opened stream exceeds the peer's `GOAWAY` ID, cancellation (`RESET_STREAM`/`STOP_SENDING`)
is transmitted immediately before returning `Error.GoAway`.
Queues frames onto the QUIC stream without forcing an immediate UDP flush so pipelined requests
coalesce into a single batched `sendmsg_x` / `sendmmsg` call during `drive_once()`,
`recv_response()`, or explicit `flush()`.

<div class="ref-item" id="http-h3-Client-send_request_bytes"><a class="ref-name" href="#http-h3-Client-send_request_bytes">http.h3.Client.send_request_bytes</a></div>

```blood sig
pub fn Client.send_request_bytes(mut c: Client, target: RequestTarget, headers: Vec<Header>, body: [u8]) -> quic.StreamId needs { quic.Native, std.sys.Net, std.sys.Clock } fails { Error }
```

Zero-copy fast path: queues a request directly from `target` and a body slice `[u8]` without
allocating intermediate header vectors or cloning the body.

If the newly opened stream exceeds the peer's `GOAWAY` ID, cancellation (`RESET_STREAM`/`STOP_SENDING`)
is transmitted immediately before returning `Error.GoAway`.
Call `flush()`, `drive_once()`, or `recv_response()` to transmit batched UDP packets.

<div class="ref-item" id="http-h3-Client-send_trailers"><a class="ref-name" href="#http-h3-Client-send_trailers">http.h3.Client.send_trailers</a></div>

```blood sig
pub fn Client.send_trailers(mut c: Client, stream_id: quic.StreamId, trailers: Vec<Header>) needs { quic.Native } fails { Error }
```

Queues trailing `HEADERS` on `stream_id` and closes the request send side.
If encoding overflows `max_control_tx_buf`, the pending `CONNECTION_CLOSE` is transmitted on the
next `flush()`, `drive_once()`, `recv_response()`, `close()`, or `send_*` call that carries `Net`
and `Clock`.

<div class="ref-item" id="http-h3-Client-stats"><a class="ref-name" href="#http-h3-Client-stats">http.h3.Client.stats</a></div>

```blood sig
pub fn Client.stats(c: Client) -> quic.ConnStats needs { quic.Native }
```

<div class="ref-item" id="http-h3-Server-bind"><a class="ref-name" href="#http-h3-Server-bind">http.h3.Server.bind</a></div>

```blood sig
pub fn Server.bind(local: std.sys.SocketAddr, quic_config: quic.ServerConfig, h3_config: Config) -> Server needs { quic.Native, std.sys.Net, std.sys.Poll, std.sys.Random } fails { Error }
```

Binds a live UDP HTTP/3 server on `local` (port `0` selects an ephemeral port).

<div class="ref-item" id="http-h3-Server-cancel_stream"><a class="ref-name" href="#http-h3-Server-cancel_stream">http.h3.Server.cancel_stream</a></div>

```blood sig
pub fn Server.cancel_stream(mut s: Server, conn_id: u64, stream_id: quic.StreamId, error_code: u64) needs { quic.Native }
```

Cancels `stream_id` on `conn_id` with `error_code`.

<div class="ref-item" id="http-h3-Server-close"><a class="ref-name" href="#http-h3-Server-close">http.h3.Server.close</a></div>

```blood sig
pub fn Server.close(move s: Server) needs { quic.Native, std.sys.Net, std.sys.Clock, std.sys.Poll }
```

Gracefully closes all active HTTP/3 connections and releases the server socket.

<div class="ref-item" id="http-h3-Server-close_conn"><a class="ref-name" href="#http-h3-Server-close_conn">http.h3.Server.close_conn</a></div>

```blood sig
pub fn Server.close_conn(mut s: Server, conn_id: u64, error_code: u64, reason: str) needs { quic.Native, std.sys.Net, std.sys.Clock } fails { Error }
```

Sends `CONNECTION_CLOSE` to `conn_id` and removes its state.

<div class="ref-item" id="http-h3-Server-drive_once"><a class="ref-name" href="#http-h3-Server-drive_once">http.h3.Server.drive_once</a></div>

```blood sig
pub fn Server.drive_once(mut s: Server, timeout_ms: u64) needs { quic.Native, std.sys.Net, std.sys.Clock, std.sys.Poll, std.sys.Random } fails { Error }
```

Drives one poll/recv/timer/flush cycle on the server and translates QUIC events to `ServerEvent`s.

<div class="ref-item" id="http-h3-Server-flush_all"><a class="ref-name" href="#http-h3-Server-flush_all">http.h3.Server.flush_all</a></div>

```blood sig
pub fn Server.flush_all(mut s: Server) needs { quic.Native, std.sys.Net, std.sys.Clock } fails { Error }
```

Flushes pending outgoing UDP packets across all active connections.

<div class="ref-item" id="http-h3-Server-local_addr"><a class="ref-name" href="#http-h3-Server-local_addr">http.h3.Server.local_addr</a></div>

```blood sig
pub fn Server.local_addr(s: Server) -> std.sys.SocketAddr
```

<div class="ref-item" id="http-h3-Server-next_event"><a class="ref-name" href="#http-h3-Server-next_event">http.h3.Server.next_event</a></div>

```blood sig
pub fn Server.next_event(mut s: Server) -> Option<ServerEvent>
```

Pops the next queued `ServerEvent` in FIFO order.

<div class="ref-item" id="http-h3-Server-recycle_buf"><a class="ref-name" href="#http-h3-Server-recycle_buf">http.h3.Server.recycle_buf</a></div>

```blood sig
pub fn Server.recycle_buf(mut s: Server, conn_id: u64, move buf: std.bytes.Bytes)
```

Returns a consumed `ServerEvent.Data` buffer to `conn_id`'s bounded recycle pool.

<div class="ref-item" id="http-h3-Server-send_data"><a class="ref-name" href="#http-h3-Server-send_data">http.h3.Server.send_data</a></div>

```blood sig
pub fn Server.send_data(mut s: Server, conn_id: u64, stream_id: quic.StreamId, data: [u8], end_stream: bool) needs { quic.Native } fails { Error }
```

Sends a streaming `DATA` chunk on `stream_id` of `conn_id`.

<div class="ref-item" id="http-h3-Server-send_datagram"><a class="ref-name" href="#http-h3-Server-send_datagram">http.h3.Server.send_datagram</a></div>

```blood sig
pub fn Server.send_datagram(mut s: Server, conn_id: u64, stream_id: quic.StreamId, payload: [u8]) needs { quic.Native } fails { Error }
```

Sends an RFC 9297 HTTP/3 datagram on `conn_id` for `stream_id`.

<div class="ref-item" id="http-h3-Server-send_goaway"><a class="ref-name" href="#http-h3-Server-send_goaway">http.h3.Server.send_goaway</a></div>

```blood sig
pub fn Server.send_goaway(mut s: Server, conn_id: u64, explicit_id: Option<u64>) -> u64 needs { quic.Native } fails { Error }
```

Sends an HTTP/3 `GOAWAY` frame on `conn_id`.

<div class="ref-item" id="http-h3-Server-send_headers"><a class="ref-name" href="#http-h3-Server-send_headers">http.h3.Server.send_headers</a></div>

```blood sig
pub fn Server.send_headers(mut s: Server, conn_id: u64, stream_id: quic.StreamId, headers: Vec<Header>, end_stream: bool) needs { quic.Native } fails { Error }
```

Sends response `HEADERS` on `stream_id` of `conn_id`.

<div class="ref-item" id="http-h3-Server-send_response"><a class="ref-name" href="#http-h3-Server-send_response">http.h3.Server.send_response</a></div>

```blood sig
pub fn Server.send_response(mut s: Server, conn_id: u64, stream_id: quic.StreamId, resp: Response) needs { quic.Native } fails { Error }
```

Sends a complete `Response` on `stream_id` of `conn_id`, coalescing small/medium bodies.

<div class="ref-item" id="http-h3-Server-send_response_bytes"><a class="ref-name" href="#http-h3-Server-send_response_bytes">http.h3.Server.send_response_bytes</a></div>

```blood sig
pub fn Server.send_response_bytes(mut s: Server, conn_id: u64, stream_id: quic.StreamId, status: u16, headers: Vec<Header>, body: [u8]) needs { quic.Native } fails { Error }
```

Zero-copy fast path: sends an HTTP/3 response directly from `status`, `headers`, and a
borrowed `body: [u8]` slice without cloning the body or allocating temporary header vectors.

<div class="ref-item" id="http-h3-Server-send_trailers"><a class="ref-name" href="#http-h3-Server-send_trailers">http.h3.Server.send_trailers</a></div>

```blood sig
pub fn Server.send_trailers(mut s: Server, conn_id: u64, stream_id: quic.StreamId, trailers: Vec<Header>) needs { quic.Native } fails { Error }
```

Sends trailing `HEADERS` on `stream_id` of `conn_id` and finishes the stream.


## pkg/http/h3/frame.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-h3-DecodedDatagram"><a class="ref-name" href="#http-h3-DecodedDatagram">http.h3.DecodedDatagram</a></div>

```blood sig
pub struct DecodedDatagram { stream_id: quic.StreamId, payload_offset: u64 }
```

Decoded RFC 9297 §2.1 HTTP/3 Datagram view (stream ID + payload offset).

<div class="ref-item" id="http-h3-FrameHeader"><a class="ref-name" href="#http-h3-FrameHeader">http.h3.FrameHeader</a></div>

```blood sig
pub struct FrameHeader { frame_type: u64, payload_len: u64, header_len: u64 }
```

Decoded HTTP/3 frame header (`Type` varint + `Length` varint).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-h3-decode_frame_header"><a class="ref-name" href="#http-h3-decode_frame_header">http.h3.decode_frame_header</a></div>

```blood sig
pub fn decode_frame_header(src: [u8], offset: u64) -> FrameHeader fails { Error }
```

Decodes one HTTP/3 frame header from `src[offset..]`.

Fails `Error.BufferTooSmall` when truncated so streaming callers know to wait for more bytes.

<div class="ref-item" id="http-h3-decode_h3_datagram"><a class="ref-name" href="#http-h3-decode_h3_datagram">http.h3.decode_h3_datagram</a></div>

```blood sig
pub fn decode_h3_datagram(raw: [u8]) -> DecodedDatagram fails { Error }
```

Decodes an RFC 9297 §2.1 HTTP/3 Datagram header from `raw`.

<div class="ref-item" id="http-h3-decode_settings_payload"><a class="ref-name" href="#http-h3-decode_settings_payload">http.h3.decode_settings_payload</a></div>

```blood sig
pub fn decode_settings_payload(payload: [u8]) -> Settings fails { Error }
```

Decodes a `SETTINGS` frame payload per RFC 9114 §7.2.4.

Rejects duplicate identifiers (`H3_SETTINGS_ERROR`), forbidden HTTP/2 setting IDs
(`0x02..=0x05`, `H3_SETTINGS_ERROR`), invalid boolean values, and truncated pairs
(`H3_FRAME_ERROR`). Ignores unknown/GREASE setting IDs.

<div class="ref-item" id="http-h3-decode_single_varint_payload"><a class="ref-name" href="#http-h3-decode_single_varint_payload">http.h3.decode_single_varint_payload</a></div>

```blood sig
pub fn decode_single_varint_payload(payload: [u8]) -> u64 fails { Error }
```

Decodes a single-varint frame payload (`GOAWAY`, `CANCEL_PUSH`, `MAX_PUSH_ID`).

Fails `H3_FRAME_ERROR` if truncated or if trailing bytes remain after the varint.

<div class="ref-item" id="http-h3-encode_cancel_push_frame"><a class="ref-name" href="#http-h3-encode_cancel_push_frame">http.h3.encode_cancel_push_frame</a></div>

```blood sig
pub fn encode_cancel_push_frame(push_id: u64, mut out: std.bytes.Bytes) -> u64 fails { Error }
```

Appends an HTTP/3 `CANCEL_PUSH` frame (`0x03`) to `out`.

<div class="ref-item" id="http-h3-encode_data_frame"><a class="ref-name" href="#http-h3-encode_data_frame">http.h3.encode_data_frame</a></div>

```blood sig
pub fn encode_data_frame(payload: [u8], mut out: std.bytes.Bytes) -> u64 fails { Error }
```

Appends an HTTP/3 `DATA` frame (`0x00`) carrying `payload` to `out`.

<div class="ref-item" id="http-h3-encode_frame_header"><a class="ref-name" href="#http-h3-encode_frame_header">http.h3.encode_frame_header</a></div>

```blood sig
pub fn encode_frame_header(frame_type: u64, payload_len: u64, mut out: std.bytes.Bytes) -> u64 fails { Error }
```

Appends an HTTP/3 frame header (`frame_type`, `payload_len`) to `out`, returning bytes written.

<div class="ref-item" id="http-h3-encode_goaway_frame"><a class="ref-name" href="#http-h3-encode_goaway_frame">http.h3.encode_goaway_frame</a></div>

```blood sig
pub fn encode_goaway_frame(id: u64, mut out: std.bytes.Bytes) -> u64 fails { Error }
```

Appends an HTTP/3 `GOAWAY` frame (`0x07`) carrying stream/push `id` to `out`.

<div class="ref-item" id="http-h3-encode_h3_datagram"><a class="ref-name" href="#http-h3-encode_h3_datagram">http.h3.encode_h3_datagram</a></div>

```blood sig
pub fn encode_h3_datagram(stream_id: quic.StreamId, payload: [u8], mut out: std.bytes.Bytes) -> u64 fails { Error }
```

Encodes an RFC 9297 §2.1 HTTP/3 Datagram (Quarter Stream ID varint + payload).

`stream_id` must be a client-initiated bidirectional stream (`stream_id % 4 == 0`).

<div class="ref-item" id="http-h3-encode_headers_frame"><a class="ref-name" href="#http-h3-encode_headers_frame">http.h3.encode_headers_frame</a></div>

```blood sig
pub fn encode_headers_frame(encoded_block: [u8], mut out: std.bytes.Bytes) -> u64 fails { Error }
```

Appends an HTTP/3 `HEADERS` frame (`0x01`) carrying QPACK-encoded `encoded_block` to `out`.

<div class="ref-item" id="http-h3-encode_max_push_id_frame"><a class="ref-name" href="#http-h3-encode_max_push_id_frame">http.h3.encode_max_push_id_frame</a></div>

```blood sig
pub fn encode_max_push_id_frame(push_id: u64, mut out: std.bytes.Bytes) -> u64 fails { Error }
```

Appends an HTTP/3 `MAX_PUSH_ID` frame (`0x0d`) to `out`.

<div class="ref-item" id="http-h3-encode_settings_frame"><a class="ref-name" href="#http-h3-encode_settings_frame">http.h3.encode_settings_frame</a></div>

```blood sig
pub fn encode_settings_frame(s: Settings, send_grease: bool, mut out: std.bytes.Bytes) -> u64 fails { Error }
```

Appends an HTTP/3 `SETTINGS` frame (`0x04`) to `out`.

Only non-default settings are emitted on the wire, matching RFC 9114 §7.2.4.1 recommendations.

<div class="ref-item" id="http-h3-is_grease_id"><a class="ref-name" href="#http-h3-is_grease_id">http.h3.is_grease_id</a></div>

```blood sig
pub fn is_grease_id(v: u64) -> bool
```

Returns `true` if `v` is an RFC 9114 GREASE identifier (`0x1f * N + 0x21`).

<div class="ref-item" id="http-h3-is_reserved_h2_frame"><a class="ref-name" href="#http-h3-is_reserved_h2_frame">http.h3.is_reserved_h2_frame</a></div>

```blood sig
pub fn is_reserved_h2_frame(frame_type: u64) -> bool
```

Returns `true` for HTTP/2 frame types reserved as errors in HTTP/3 (RFC 9114 §7.2.8).

<div class="ref-item" id="http-h3-is_reserved_h2_setting"><a class="ref-name" href="#http-h3-is_reserved_h2_setting">http.h3.is_reserved_h2_setting</a></div>

```blood sig
pub fn is_reserved_h2_setting(id: u64) -> bool
```

Returns `true` for HTTP/2 setting IDs forbidden in HTTP/3 `SETTINGS` (RFC 9114 §7.2.4.1).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-h3-Eq_for_DecodedDatagram">Eq for http.h3.DecodedDatagram</code> <code id="http-h3-Eq_for_FrameHeader">Eq for http.h3.FrameHeader</code> <code id="http-h3-Show_for_DecodedDatagram">Show for http.h3.DecodedDatagram</code> <code id="http-h3-Show_for_FrameHeader">Show for http.h3.FrameHeader</code></p>


## pkg/http/h3/huffman.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-h3-huffman_decode"><a class="ref-name" href="#http-h3-huffman_decode">http.h3.huffman_decode</a></div>

```blood sig
pub fn huffman_decode(src: [u8], mut out: std.bytes.Bytes) -> u64 fails { Error }
```

Decodes RFC 7541 Appendix B Huffman-coded `src` into `out`, returning bytes written.
Leaves `out` unchanged on error.

<div class="ref-item" id="http-h3-huffman_encode"><a class="ref-name" href="#http-h3-huffman_encode">http.h3.huffman_encode</a></div>

```blood sig
pub fn huffman_encode(src: [u8], mut out: std.bytes.Bytes) -> u64
```

Appends the RFC 7541 Appendix B Huffman encoding of `src` to `out`, returning bytes written.

<div class="ref-item" id="http-h3-huffman_encoded_len"><a class="ref-name" href="#http-h3-huffman_encoded_len">http.h3.huffman_encoded_len</a></div>

```blood sig
pub fn huffman_encoded_len(src: [u8]) -> u64
```

Returns the exact Huffman-encoded byte length of `src`.


## pkg/http/h3/qpack.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-h3-QpackDecoder"><a class="ref-name" href="#http-h3-QpackDecoder">http.h3.QpackDecoder</a></div>

```blood sig
pub struct QpackDecoder
```

Stateful QPACK decoder supporting static + dynamic tables, incremental encoder-stream
decoding, blocked-stream signaling, and decoder-stream acknowledgement generation.

<div class="ref-item" id="http-h3-QpackEncoder"><a class="ref-name" href="#http-h3-QpackEncoder">http.h3.QpackEncoder</a></div>

```blood sig
pub struct QpackEncoder
```

Stateful QPACK encoder supporting static-only mode and dynamic-table insertion with
decoder-stream acknowledgement tracking (RFC 9204).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-h3-DecodeSectionResult"><a class="ref-name" href="#http-h3-DecodeSectionResult">http.h3.DecodeSectionResult</a></div>

```blood sig
pub enum DecodeSectionResult { Decoded { headers: std.Vec<Header>, required_insert_count: u64 }, Blocked { required_insert_count: u64 } }
```

Outcome of decoding a QPACK-encoded field section (`HEADERS` frame payload).

- `Decoded { headers: std.Vec<Header>, required_insert_count: u64 }`: Successfully decoded header list plus its Required Insert Count (`0` if static-only).
- `Blocked { required_insert_count: u64 }`: Decoder dynamic table has not yet reached `required_insert_count`; queue until encoder stream advances.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-h3-QPACK_ENTRY_OVERHEAD"><a class="ref-name" href="#http-h3-QPACK_ENTRY_OVERHEAD">http.h3.QPACK_ENTRY_OVERHEAD</a></div>

```blood sig
pub const QPACK_ENTRY_OVERHEAD: u64
```

Per-entry overhead in bytes for QPACK dynamic table & field section size accounting (RFC 9204 §3.2.1).

<div class="ref-item" id="http-h3-QPACK_STATIC_LEN"><a class="ref-name" href="#http-h3-QPACK_STATIC_LEN">http.h3.QPACK_STATIC_LEN</a></div>

```blood sig
pub const QPACK_STATIC_LEN: u64
```

Number of entries in the RFC 9204 Appendix A static table.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-h3-qpack_static_entry"><a class="ref-name" href="#http-h3-qpack_static_entry">http.h3.qpack_static_entry</a></div>

```blood sig
pub fn qpack_static_entry(idx: u64) -> Option<(str, str)>
```

Returns the static table `(name, value)` pair at `idx` (`0..99`).

<div class="ref-item" id="http-h3-QpackDecoder-decode_section"><a class="ref-name" href="#http-h3-QpackDecoder-decode_section">http.h3.QpackDecoder.decode_section</a></div>

```blood sig
pub fn QpackDecoder.decode_section(mut d: QpackDecoder, src: [u8]) -> DecodeSectionResult fails { Error }
```

Decodes a QPACK Encoded Field Section (RFC 9204 §4.5).

Returns `DecodeSectionResult.Blocked` when `required_insert_count > insert_count`.

<div class="ref-item" id="http-h3-QpackDecoder-emit_insert_count_increment"><a class="ref-name" href="#http-h3-QpackDecoder-emit_insert_count_increment">http.h3.QpackDecoder.emit_insert_count_increment</a></div>

```blood sig
pub fn QpackDecoder.emit_insert_count_increment(mut d: QpackDecoder, mut dec_stream_out: std.bytes.Bytes)
```

Emits an `Insert Count Increment` if unacknowledged encoder inserts exist (RFC 9204 §4.4.3).

<div class="ref-item" id="http-h3-QpackDecoder-emit_section_ack"><a class="ref-name" href="#http-h3-QpackDecoder-emit_section_ack">http.h3.QpackDecoder.emit_section_ack</a></div>

```blood sig
pub fn QpackDecoder.emit_section_ack(mut d: QpackDecoder, stream_id: u64, ric: u64, mut dec_stream_out: std.bytes.Bytes)
```

Emits a QPACK `Section Acknowledgement` instruction onto `dec_stream_out` (RFC 9204 §4.4.1).

<div class="ref-item" id="http-h3-QpackDecoder-emit_stream_cancel"><a class="ref-name" href="#http-h3-QpackDecoder-emit_stream_cancel">http.h3.QpackDecoder.emit_stream_cancel</a></div>

```blood sig
pub fn QpackDecoder.emit_stream_cancel(d: QpackDecoder, stream_id: u64, mut dec_stream_out: std.bytes.Bytes)
```

Emits a QPACK `Stream Cancellation` instruction onto `dec_stream_out` (RFC 9204 §4.4.2).

<div class="ref-item" id="http-h3-QpackDecoder-feed_encoder_stream"><a class="ref-name" href="#http-h3-QpackDecoder-feed_encoder_stream">http.h3.QpackDecoder.feed_encoder_stream</a></div>

```blood sig
pub fn QpackDecoder.feed_encoder_stream(mut d: QpackDecoder, chunk: [u8]) -> bool fails { Error }
```

Processes incoming bytes from the peer's QPACK encoder stream (RFC 9204 §4.3).

Returns `true` if the dynamic table insert count advanced (caller should retry blocked streams).

<div class="ref-item" id="http-h3-QpackDecoder-insert_count"><a class="ref-name" href="#http-h3-QpackDecoder-insert_count">http.h3.QpackDecoder.insert_count</a></div>

```blood sig
pub fn QpackDecoder.insert_count(d: QpackDecoder) -> u64
```

Returns the decoder's current dynamic table insert count.

<div class="ref-item" id="http-h3-QpackDecoder-new"><a class="ref-name" href="#http-h3-QpackDecoder-new">http.h3.QpackDecoder.new</a></div>

```blood sig
pub fn QpackDecoder.new(max_table_capacity: u64, max_blocked_streams: u64, max_field_section_size: u64, max_header_fields: u64) -> QpackDecoder
```

Creates a new `QpackDecoder` matching local advertised `Settings`.

<div class="ref-item" id="http-h3-QpackEncoder-configure"><a class="ref-name" href="#http-h3-QpackEncoder-configure">http.h3.QpackEncoder.configure</a></div>

```blood sig
pub fn QpackEncoder.configure(mut e: QpackEncoder, peer_max_capacity: u64, peer_blocked_streams: u64, desired_capacity: u64, desired_blocked: u64, mut enc_stream_out: std.bytes.Bytes) fails { Error }
```

Applies the peer's advertised QPACK limits and emits a `SetDynamicTableCapacity` instruction
onto `enc_stream_out` when activating a non-zero dynamic table.

<div class="ref-item" id="http-h3-QpackEncoder-encode_section"><a class="ref-name" href="#http-h3-QpackEncoder-encode_section">http.h3.QpackEncoder.encode_section</a></div>

```blood sig
pub fn QpackEncoder.encode_section(mut e: QpackEncoder, stream_id: u64, headers: Vec<Header>, mut out: std.bytes.Bytes, mut enc_stream_out: std.bytes.Bytes) fails { Error }
```

Encodes `headers` for `stream_id` into `out` (QPACK Encoded Field Section, RFC 9204 §4.5).

Any dynamic-table encoder instructions generated are appended to `enc_stream_out`.

<div class="ref-item" id="http-h3-QpackEncoder-feed_decoder_stream"><a class="ref-name" href="#http-h3-QpackEncoder-feed_decoder_stream">http.h3.QpackEncoder.feed_decoder_stream</a></div>

```blood sig
pub fn QpackEncoder.feed_decoder_stream(mut e: QpackEncoder, chunk: [u8]) fails { Error }
```

Processes incoming bytes from the peer's QPACK decoder stream (RFC 9204 §4.4).

<div class="ref-item" id="http-h3-QpackEncoder-insert_count"><a class="ref-name" href="#http-h3-QpackEncoder-insert_count">http.h3.QpackEncoder.insert_count</a></div>

```blood sig
pub fn QpackEncoder.insert_count(e: QpackEncoder) -> u64
```

Returns the current dynamic table insert count.

<div class="ref-item" id="http-h3-QpackEncoder-known_received_count"><a class="ref-name" href="#http-h3-QpackEncoder-known_received_count">http.h3.QpackEncoder.known_received_count</a></div>

```blood sig
pub fn QpackEncoder.known_received_count(e: QpackEncoder) -> u64
```

Returns the encoder's Known Received Count (RFC 9204 §2.1.4).

<div class="ref-item" id="http-h3-QpackEncoder-new"><a class="ref-name" href="#http-h3-QpackEncoder-new">http.h3.QpackEncoder.new</a></div>

```blood sig
pub fn QpackEncoder.new(max_table_capacity: u64, max_blocked_streams: u64, huffman: bool) -> QpackEncoder needs { std.sys.Random } fails { Error }
```

Creates a new `QpackEncoder` with initial peer limits (defaults to static-only until peer
SETTINGS arrive), seeding its internal `std.SecureMap` from `std.sys.Random`.

For deterministic tests or caller-managed keys without `std.sys.Random`, use
`QpackEncoder.with_key`.

<div class="ref-item" id="http-h3-QpackEncoder-with_key"><a class="ref-name" href="#http-h3-QpackEncoder-with_key">http.h3.QpackEncoder.with_key</a></div>

```blood sig
pub fn QpackEncoder.with_key(key: std.crypto.SipKey, max_table_capacity: u64, max_blocked_streams: u64, huffman: bool) -> QpackEncoder
```

Creates a new `QpackEncoder` with initial peer limits and an explicit `std.crypto.SipKey`
(pure and infallible; for deterministic tests or caller-managed keys).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-h3-Eq_for_ActiveStreamRef">Eq for http.h3.ActiveStreamRef</code> <code id="http-h3-Eq_for_StaticMatch">Eq for http.h3.StaticMatch</code> <code id="http-h3-Eq_for_StreamRef">Eq for http.h3.StreamRef</code> <code id="http-h3-Show_for_ActiveStreamRef">Show for http.h3.ActiveStreamRef</code> <code id="http-h3-Show_for_StaticMatch">Show for http.h3.StaticMatch</code> <code id="http-h3-Show_for_StreamRef">Show for http.h3.StreamRef</code></p>


## pkg/http/h3/state.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-h3-State"><a class="ref-name" href="#http-h3-State">http.h3.State</a></div>

```blood sig
pub struct State
```

Pure HTTP/3 connection protocol state machine (RFC 9114 + RFC 9204 + RFC 9297).

`State.new` draws a 128-bit `std.crypto.SipKey` from `std.sys.Random` for its
`std.SecureMap` tables and `QpackEncoder`; `State.with_key` is pure and infallible
with an explicit key.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-h3-TransportAction"><a class="ref-name" href="#http-h3-TransportAction">http.h3.TransportAction</a></div>

```blood sig
pub enum TransportAction { ResetStream { stream_id: quic.StreamId, error_code: u64 }, StopSending { stream_id: quic.StreamId, error_code: u64 }, CloseConn { error_code: u64, reason: str } }
```

Transport-level control actions emitted by `State` for the owning QUIC wrapper to execute.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-h3-State-cancel_stream"><a class="ref-name" href="#http-h3-State-cancel_stream">http.h3.State.cancel_stream</a></div>

```blood sig
pub fn State.cancel_stream(mut s: State, stream_id: quic.StreamId, error_code: u64)
```

Records a local stream cancellation (`RESET_STREAM` + `STOP_SENDING` + QPACK `StreamCancel`).

<div class="ref-item" id="http-h3-State-config"><a class="ref-name" href="#http-h3-State-config">http.h3.State.config</a></div>

```blood sig
pub fn State.config(s: State) -> Config
```

<div class="ref-item" id="http-h3-State-datagrams_enabled"><a class="ref-name" href="#http-h3-State-datagrams_enabled">http.h3.State.datagrams_enabled</a></div>

```blood sig
pub fn State.datagrams_enabled(s: State) -> bool
```

Returns true if both endpoints negotiated RFC 9297 HTTP/3 datagrams.

<div class="ref-item" id="http-h3-State-encode_headers_into"><a class="ref-name" href="#http-h3-State-encode_headers_into">http.h3.State.encode_headers_into</a></div>

```blood sig
pub fn State.encode_headers_into(mut s: State, stream_id: quic.StreamId, headers: Vec<Header>, mut out: std.bytes.Bytes) fails { Error }
```

Encodes a `HEADERS` frame for `stream_id` into `out` (appending any QPACK encoder
instructions to `qpack_enc_tx`).

<div class="ref-item" id="http-h3-State-init_local_streams"><a class="ref-name" href="#http-h3-State-init_local_streams">http.h3.State.init_local_streams</a></div>

```blood sig
pub fn State.init_local_streams(mut s: State, ctrl: quic.StreamId, qpack_enc: quic.StreamId, qpack_dec: quic.StreamId) fails { Error }
```

Registers the three locally opened unidirectional streams and queues opening stream types
plus the mandatory initial `SETTINGS` frame on the local control stream.

<div class="ref-item" id="http-h3-State-is_protocol_closed"><a class="ref-name" href="#http-h3-State-is_protocol_closed">http.h3.State.is_protocol_closed</a></div>

```blood sig
pub fn State.is_protocol_closed(s: State) -> bool
```

<div class="ref-item" id="http-h3-State-local_goaway_id"><a class="ref-name" href="#http-h3-State-local_goaway_id">http.h3.State.local_goaway_id</a></div>

```blood sig
pub fn State.local_goaway_id(s: State) -> Option<u64>
```

<div class="ref-item" id="http-h3-State-local_streams_ready"><a class="ref-name" href="#http-h3-State-local_streams_ready">http.h3.State.local_streams_ready</a></div>

```blood sig
pub fn State.local_streams_ready(s: State) -> bool
```

<div class="ref-item" id="http-h3-State-new"><a class="ref-name" href="#http-h3-State-new">http.h3.State.new</a></div>

```blood sig
pub fn State.new(role: Role, config: Config) -> State needs { std.sys.Random } fails { Error }
```

Creates a new HTTP/3 protocol `State` for `role` and `config`, drawing a single 128-bit
`std.crypto.SipKey` from `std.sys.Random` to seed its internal `std.SecureMap` tables and
`QpackEncoder`.

For capability-free deterministic tests or caller-managed keys, use `State.with_key`.

<div class="ref-item" id="http-h3-State-next_action"><a class="ref-name" href="#http-h3-State-next_action">http.h3.State.next_action</a></div>

```blood sig
pub fn State.next_action(mut s: State) -> Option<TransportAction>
```

Pops the next queued `TransportAction` in FIFO order.

<div class="ref-item" id="http-h3-State-next_event"><a class="ref-name" href="#http-h3-State-next_event">http.h3.State.next_event</a></div>

```blood sig
pub fn State.next_event(mut s: State) -> Option<Event>
```

Pops the next queued HTTP/3 `Event` in FIFO order.

<div class="ref-item" id="http-h3-State-on_datagram"><a class="ref-name" href="#http-h3-State-on_datagram">http.h3.State.on_datagram</a></div>

```blood sig
pub fn State.on_datagram(mut s: State, raw: [u8])
```

Processes an incoming RFC 9221/9297 QUIC datagram payload.

<div class="ref-item" id="http-h3-State-on_stop_sending"><a class="ref-name" href="#http-h3-State-on_stop_sending">http.h3.State.on_stop_sending</a></div>

```blood sig
pub fn State.on_stop_sending(mut s: State, stream_id: quic.StreamId, error_code: u64)
```

Processes a peer `STOP_SENDING` signal on `stream_id`.

<div class="ref-item" id="http-h3-State-on_stream_closed"><a class="ref-name" href="#http-h3-State-on_stream_closed">http.h3.State.on_stream_closed</a></div>

```blood sig
pub fn State.on_stream_closed(mut s: State, stream_id: quic.StreamId)
```

Releases any remaining per-stream state once the underlying QUIC stream has fully closed.

<div class="ref-item" id="http-h3-State-on_stream_data"><a class="ref-name" href="#http-h3-State-on_stream_data">http.h3.State.on_stream_data</a></div>

```blood sig
pub fn State.on_stream_data(mut s: State, stream_id: quic.StreamId, chunk: [u8], fin: bool)
```

Feeds bytes received from QUIC stream `stream_id` (with optional `fin`) into the HTTP/3 state machine.

<div class="ref-item" id="http-h3-State-on_stream_reset"><a class="ref-name" href="#http-h3-State-on_stream_reset">http.h3.State.on_stream_reset</a></div>

```blood sig
pub fn State.on_stream_reset(mut s: State, stream_id: quic.StreamId, error_code: u64)
```

Processes a peer `RESET_STREAM` signal on `stream_id`.

<div class="ref-item" id="http-h3-State-peer_goaway_id"><a class="ref-name" href="#http-h3-State-peer_goaway_id">http.h3.State.peer_goaway_id</a></div>

```blood sig
pub fn State.peer_goaway_id(s: State) -> Option<u64>
```

<div class="ref-item" id="http-h3-State-peer_settings"><a class="ref-name" href="#http-h3-State-peer_settings">http.h3.State.peer_settings</a></div>

```blood sig
pub fn State.peer_settings(s: State) -> Option<Settings>
```

<div class="ref-item" id="http-h3-State-queue_goaway"><a class="ref-name" href="#http-h3-State-queue_goaway">http.h3.State.queue_goaway</a></div>

```blood sig
pub fn State.queue_goaway(mut s: State, explicit_id: Option<u64>) -> u64 fails { Error }
```

Queues a `GOAWAY` frame on the local control stream (RFC 9114 §5.2 & §7.2.6).

On a server, passing `.None` chooses `max_accepted_bidi_id + 4` (or `0` if none).
On a client, passing `.None` sends push ID `0`.

<div class="ref-item" id="http-h3-State-recycle_buf"><a class="ref-name" href="#http-h3-State-recycle_buf">http.h3.State.recycle_buf</a></div>

```blood sig
pub fn State.recycle_buf(mut s: State, move buf: std.bytes.Bytes)
```

Returns a consumed `Event.Data` buffer to this state machine's bounded two-tier recycle pool
(small `<= 8 KiB` up to 64 buffers, large `<= 128 KiB` up to 8 buffers, total `<= 512 KiB`)
to avoid steady-state per-chunk heap allocations.

<div class="ref-item" id="http-h3-State-register_client_request"><a class="ref-name" href="#http-h3-State-register_client_request">http.h3.State.register_client_request</a></div>

```blood sig
pub fn State.register_client_request(mut s: State, stream_id: quic.StreamId, headers: Vec<Header>)
```

Tracks a locally initiated request stream on a client (e.g. recording whether it is `HEAD`).

<div class="ref-item" id="http-h3-State-role"><a class="ref-name" href="#http-h3-State-role">http.h3.State.role</a></div>

```blood sig
pub fn State.role(s: State) -> Role
```

<div class="ref-item" id="http-h3-State-with_key"><a class="ref-name" href="#http-h3-State-with_key">http.h3.State.with_key</a></div>

```blood sig
pub fn State.with_key(key: std.crypto.SipKey, role: Role, config: Config) -> State
```

Creates a new HTTP/3 protocol `State` for `role` and `config` seeded with an explicit
`std.crypto.SipKey` (pure and infallible).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-h3-Eq_for_DatagramAssoc">Eq for http.h3.DatagramAssoc</code> <code id="http-h3-Eq_for_FrameMode">Eq for http.h3.FrameMode</code> <code id="http-h3-Eq_for_ReqPhase">Eq for http.h3.ReqPhase</code> <code id="http-h3-Eq_for_TransportAction">Eq for http.h3.TransportAction</code> <code id="http-h3-Eq_for_UniKind">Eq for http.h3.UniKind</code> <code id="http-h3-Show_for_DatagramAssoc">Show for http.h3.DatagramAssoc</code> <code id="http-h3-Show_for_FrameMode">Show for http.h3.FrameMode</code> <code id="http-h3-Show_for_ReqPhase">Show for http.h3.ReqPhase</code> <code id="http-h3-Show_for_TransportAction">Show for http.h3.TransportAction</code> <code id="http-h3-Show_for_UniKind">Show for http.h3.UniKind</code></p>


## pkg/http/h3/types.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-h3-Config"><a class="ref-name" href="#http-h3-Config">http.h3.Config</a></div>

```blood sig
pub struct Config { settings: Settings, max_header_fields: u64, max_encoded_header_block: u64, max_body_size: u64, huffman_encode: bool, encoder_max_table_capacity: u64, encoder_max_blocked_streams: u64, send_grease: bool, max_control_tx_buf: u64 }
```

HTTP/3 connection configuration and defensive resource limits.

- `settings: Settings`: Local `SETTINGS` advertised on the control stream.
- `max_header_fields: u64`: Maximum number of fields accepted in a single inbound HEADERS / trailers block.
- `max_encoded_header_block: u64`: Maximum encoded HEADERS frame payload buffered before rejection.
- `max_body_size: u64`: Maximum body bytes buffered by convenience whole-message helpers (`request`, `recv_response`).
- `huffman_encode: bool`: Whether the QPACK encoder emits Huffman-coded string literals when shorter.
- `encoder_max_table_capacity: u64`: Maximum local dynamic table capacity the encoder will activate (clamped to peer's setting).
- `encoder_max_blocked_streams: u64`: Maximum peer streams this encoder is allowed to block (clamped to peer's setting).
- `send_grease: bool`: Send an RFC 9114 §7.2.8 GREASE setting on the opening SETTINGS frame.
- `max_control_tx_buf: u64`: Maximum buffered outbound bytes per critical unidirectional stream (control, QPACK encoder/decoder) before closing with ERR_EXCESSIVE_LOAD.

<div class="ref-item" id="http-h3-Header"><a class="ref-name" href="#http-h3-Header">http.h3.Header</a></div>

```blood sig
pub struct Header { name: str, value: str, sensitive: bool }
```

Single HTTP/3 header or pseudo-header field (`name` and `value` as UTF-8 `str`).

Uses Blood's 24-byte inline-SSO `str` so QPACK static table entries and short headers
(`<= 23` bytes) require zero heap allocations.

<div class="ref-item" id="http-h3-Request"><a class="ref-name" href="#http-h3-Request">http.h3.Request</a></div>

```blood sig
pub struct Request { method: str, scheme: str, authority: str, path: str, headers: std.Vec<Header>, body: std.bytes.Bytes, trailers: std.Vec<Header> }
```

Convenience whole-message HTTP/3 request.

<div class="ref-item" id="http-h3-RequestTarget"><a class="ref-name" href="#http-h3-RequestTarget">http.h3.RequestTarget</a></div>

```blood sig
pub struct RequestTarget { method: str, scheme: str, authority: str, path: str }
```

Structured HTTP/3 request pseudo-header target for zero-copy `send_request_bytes`.

<div class="ref-item" id="http-h3-Response"><a class="ref-name" href="#http-h3-Response">http.h3.Response</a></div>

```blood sig
pub struct Response { status: u16, headers: std.Vec<Header>, body: std.bytes.Bytes, trailers: std.Vec<Header> }
```

Convenience whole-message HTTP/3 response.

<div class="ref-item" id="http-h3-Settings"><a class="ref-name" href="#http-h3-Settings">http.h3.Settings</a></div>

```blood sig
pub struct Settings { qpack_max_table_capacity: u64, max_field_section_size: u64, qpack_blocked_streams: u64, enable_connect_protocol: bool, enable_datagram: bool }
```

Negotiated or local HTTP/3 `SETTINGS` parameters (RFC 9114 §7.2.4, RFC 9204 §5, RFC 9297 §2.1).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-h3-Error"><a class="ref-name" href="#http-h3-Error">http.h3.Error</a></div>

```blood sig
pub enum Error { InvalidConfig { detail: str }, InvalidArgument { detail: str }, InvalidState { detail: str }, BufferTooSmall { needed: u64 }, FrameError { code: u64, detail: str }, SettingsError { detail: str }, ProtocolError { code: u64, detail: str }, MessageError { detail: str }, QpackDecompression { detail: str }, QpackEncoderStream { detail: str }, QpackDecoderStream { detail: str }, FieldSectionTooLarge { size: u64, limit: u64 }, BlockedStreamsExceeded { limit: u64 }, StreamReset { stream_id: u64, code: u64 }, GoAway { id: u64 }, Closed { is_application: bool, code: u64, reason: str }, Timeout, Transport { detail: str } }
```

Typed error set for `pkg/http/h3`.

<div class="ref-item" id="http-h3-Event"><a class="ref-name" href="#http-h3-Event">http.h3.Event</a></div>

```blood sig
pub enum Event { SettingsReceived { settings: Settings }, Headers { stream_id: quic.StreamId, headers: std.Vec<Header>, fin: bool }, InformationalHeaders { stream_id: quic.StreamId, status: u16, headers: std.Vec<Header> }, Data { stream_id: quic.StreamId, data: std.bytes.Bytes, fin: bool }, Trailers { stream_id: quic.StreamId, trailers: std.Vec<Header> }, Finished { stream_id: quic.StreamId }, StreamReset { stream_id: quic.StreamId, error_code: u64 }, GoAway { id: u64 }, Datagram { stream_id: quic.StreamId, data: std.bytes.Bytes }, Closed { is_application: bool, code: u64 } }
```

Events emitted by an HTTP/3 connection (`State`, `Connection`, `Client`).

<div class="ref-item" id="http-h3-Role"><a class="ref-name" href="#http-h3-Role">http.h3.Role</a></div>

```blood sig
pub enum Role { Client, Server }
```

Local endpoint role in an HTTP/3 connection.

<div class="ref-item" id="http-h3-ServerEvent"><a class="ref-name" href="#http-h3-ServerEvent">http.h3.ServerEvent</a></div>

```blood sig
pub enum ServerEvent { PeerConnected { conn_id: u64, peer_addr: std.sys.SocketAddr }, SettingsReceived { conn_id: u64, settings: Settings }, Headers { conn_id: u64, stream_id: quic.StreamId, headers: std.Vec<Header>, fin: bool }, Data { conn_id: u64, stream_id: quic.StreamId, data: std.bytes.Bytes, fin: bool }, Trailers { conn_id: u64, stream_id: quic.StreamId, trailers: std.Vec<Header> }, Finished { conn_id: u64, stream_id: quic.StreamId }, StreamReset { conn_id: u64, stream_id: quic.StreamId, error_code: u64 }, GoAway { conn_id: u64, id: u64 }, Datagram { conn_id: u64, stream_id: quic.StreamId, data: std.bytes.Bytes }, PeerClosed { conn_id: u64, is_application: bool, code: u64 } }
```

Events emitted by a multi-connection live UDP HTTP/3 `Server`.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-h3-ALPN"><a class="ref-name" href="#http-h3-ALPN">http.h3.ALPN</a></div>

```blood sig
pub const ALPN: str
```

HTTP/3 ALPN protocol identifier (RFC 9114 §3.1).

<div class="ref-item" id="http-h3-ERR_CLOSED_CRITICAL_STREAM"><a class="ref-name" href="#http-h3-ERR_CLOSED_CRITICAL_STREAM">http.h3.ERR_CLOSED_CRITICAL_STREAM</a></div>

```blood sig
pub const ERR_CLOSED_CRITICAL_STREAM: u64
```

<div class="ref-item" id="http-h3-ERR_CONNECT_ERROR"><a class="ref-name" href="#http-h3-ERR_CONNECT_ERROR">http.h3.ERR_CONNECT_ERROR</a></div>

```blood sig
pub const ERR_CONNECT_ERROR: u64
```

<div class="ref-item" id="http-h3-ERR_DATAGRAM_ERROR"><a class="ref-name" href="#http-h3-ERR_DATAGRAM_ERROR">http.h3.ERR_DATAGRAM_ERROR</a></div>

```blood sig
pub const ERR_DATAGRAM_ERROR: u64
```

RFC 9297 §2.1 malformed HTTP/3 Datagram error code.

<div class="ref-item" id="http-h3-ERR_EXCESSIVE_LOAD"><a class="ref-name" href="#http-h3-ERR_EXCESSIVE_LOAD">http.h3.ERR_EXCESSIVE_LOAD</a></div>

```blood sig
pub const ERR_EXCESSIVE_LOAD: u64
```

<div class="ref-item" id="http-h3-ERR_FRAME_ERROR"><a class="ref-name" href="#http-h3-ERR_FRAME_ERROR">http.h3.ERR_FRAME_ERROR</a></div>

```blood sig
pub const ERR_FRAME_ERROR: u64
```

<div class="ref-item" id="http-h3-ERR_FRAME_UNEXPECTED"><a class="ref-name" href="#http-h3-ERR_FRAME_UNEXPECTED">http.h3.ERR_FRAME_UNEXPECTED</a></div>

```blood sig
pub const ERR_FRAME_UNEXPECTED: u64
```

<div class="ref-item" id="http-h3-ERR_GENERAL_PROTOCOL_ERROR"><a class="ref-name" href="#http-h3-ERR_GENERAL_PROTOCOL_ERROR">http.h3.ERR_GENERAL_PROTOCOL_ERROR</a></div>

```blood sig
pub const ERR_GENERAL_PROTOCOL_ERROR: u64
```

<div class="ref-item" id="http-h3-ERR_ID_ERROR"><a class="ref-name" href="#http-h3-ERR_ID_ERROR">http.h3.ERR_ID_ERROR</a></div>

```blood sig
pub const ERR_ID_ERROR: u64
```

<div class="ref-item" id="http-h3-ERR_INTERNAL_ERROR"><a class="ref-name" href="#http-h3-ERR_INTERNAL_ERROR">http.h3.ERR_INTERNAL_ERROR</a></div>

```blood sig
pub const ERR_INTERNAL_ERROR: u64
```

<div class="ref-item" id="http-h3-ERR_MESSAGE_ERROR"><a class="ref-name" href="#http-h3-ERR_MESSAGE_ERROR">http.h3.ERR_MESSAGE_ERROR</a></div>

```blood sig
pub const ERR_MESSAGE_ERROR: u64
```

<div class="ref-item" id="http-h3-ERR_MISSING_SETTINGS"><a class="ref-name" href="#http-h3-ERR_MISSING_SETTINGS">http.h3.ERR_MISSING_SETTINGS</a></div>

```blood sig
pub const ERR_MISSING_SETTINGS: u64
```

<div class="ref-item" id="http-h3-ERR_NO_ERROR"><a class="ref-name" href="#http-h3-ERR_NO_ERROR">http.h3.ERR_NO_ERROR</a></div>

```blood sig
pub const ERR_NO_ERROR: u64
```

<div class="ref-item" id="http-h3-ERR_QPACK_DECODER_STREAM_ERROR"><a class="ref-name" href="#http-h3-ERR_QPACK_DECODER_STREAM_ERROR">http.h3.ERR_QPACK_DECODER_STREAM_ERROR</a></div>

```blood sig
pub const ERR_QPACK_DECODER_STREAM_ERROR: u64
```

<div class="ref-item" id="http-h3-ERR_QPACK_DECOMPRESSION_FAILED"><a class="ref-name" href="#http-h3-ERR_QPACK_DECOMPRESSION_FAILED">http.h3.ERR_QPACK_DECOMPRESSION_FAILED</a></div>

```blood sig
pub const ERR_QPACK_DECOMPRESSION_FAILED: u64
```

<div class="ref-item" id="http-h3-ERR_QPACK_ENCODER_STREAM_ERROR"><a class="ref-name" href="#http-h3-ERR_QPACK_ENCODER_STREAM_ERROR">http.h3.ERR_QPACK_ENCODER_STREAM_ERROR</a></div>

```blood sig
pub const ERR_QPACK_ENCODER_STREAM_ERROR: u64
```

<div class="ref-item" id="http-h3-ERR_REQUEST_CANCELLED"><a class="ref-name" href="#http-h3-ERR_REQUEST_CANCELLED">http.h3.ERR_REQUEST_CANCELLED</a></div>

```blood sig
pub const ERR_REQUEST_CANCELLED: u64
```

<div class="ref-item" id="http-h3-ERR_REQUEST_INCOMPLETE"><a class="ref-name" href="#http-h3-ERR_REQUEST_INCOMPLETE">http.h3.ERR_REQUEST_INCOMPLETE</a></div>

```blood sig
pub const ERR_REQUEST_INCOMPLETE: u64
```

<div class="ref-item" id="http-h3-ERR_REQUEST_REJECTED"><a class="ref-name" href="#http-h3-ERR_REQUEST_REJECTED">http.h3.ERR_REQUEST_REJECTED</a></div>

```blood sig
pub const ERR_REQUEST_REJECTED: u64
```

<div class="ref-item" id="http-h3-ERR_SETTINGS_ERROR"><a class="ref-name" href="#http-h3-ERR_SETTINGS_ERROR">http.h3.ERR_SETTINGS_ERROR</a></div>

```blood sig
pub const ERR_SETTINGS_ERROR: u64
```

<div class="ref-item" id="http-h3-ERR_STREAM_CREATION_ERROR"><a class="ref-name" href="#http-h3-ERR_STREAM_CREATION_ERROR">http.h3.ERR_STREAM_CREATION_ERROR</a></div>

```blood sig
pub const ERR_STREAM_CREATION_ERROR: u64
```

<div class="ref-item" id="http-h3-ERR_VERSION_FALLBACK"><a class="ref-name" href="#http-h3-ERR_VERSION_FALLBACK">http.h3.ERR_VERSION_FALLBACK</a></div>

```blood sig
pub const ERR_VERSION_FALLBACK: u64
```

<div class="ref-item" id="http-h3-FRAME_CANCEL_PUSH"><a class="ref-name" href="#http-h3-FRAME_CANCEL_PUSH">http.h3.FRAME_CANCEL_PUSH</a></div>

```blood sig
pub const FRAME_CANCEL_PUSH: u64
```

<div class="ref-item" id="http-h3-FRAME_DATA"><a class="ref-name" href="#http-h3-FRAME_DATA">http.h3.FRAME_DATA</a></div>

```blood sig
pub const FRAME_DATA: u64
```

<div class="ref-item" id="http-h3-FRAME_GOAWAY"><a class="ref-name" href="#http-h3-FRAME_GOAWAY">http.h3.FRAME_GOAWAY</a></div>

```blood sig
pub const FRAME_GOAWAY: u64
```

<div class="ref-item" id="http-h3-FRAME_HEADERS"><a class="ref-name" href="#http-h3-FRAME_HEADERS">http.h3.FRAME_HEADERS</a></div>

```blood sig
pub const FRAME_HEADERS: u64
```

<div class="ref-item" id="http-h3-FRAME_MAX_PUSH_ID"><a class="ref-name" href="#http-h3-FRAME_MAX_PUSH_ID">http.h3.FRAME_MAX_PUSH_ID</a></div>

```blood sig
pub const FRAME_MAX_PUSH_ID: u64
```

<div class="ref-item" id="http-h3-FRAME_PUSH_PROMISE"><a class="ref-name" href="#http-h3-FRAME_PUSH_PROMISE">http.h3.FRAME_PUSH_PROMISE</a></div>

```blood sig
pub const FRAME_PUSH_PROMISE: u64
```

<div class="ref-item" id="http-h3-FRAME_SETTINGS"><a class="ref-name" href="#http-h3-FRAME_SETTINGS">http.h3.FRAME_SETTINGS</a></div>

```blood sig
pub const FRAME_SETTINGS: u64
```

<div class="ref-item" id="http-h3-SETTING_ENABLE_CONNECT_PROTOCOL"><a class="ref-name" href="#http-h3-SETTING_ENABLE_CONNECT_PROTOCOL">http.h3.SETTING_ENABLE_CONNECT_PROTOCOL</a></div>

```blood sig
pub const SETTING_ENABLE_CONNECT_PROTOCOL: u64
```

<div class="ref-item" id="http-h3-SETTING_H3_DATAGRAM"><a class="ref-name" href="#http-h3-SETTING_H3_DATAGRAM">http.h3.SETTING_H3_DATAGRAM</a></div>

```blood sig
pub const SETTING_H3_DATAGRAM: u64
```

<div class="ref-item" id="http-h3-SETTING_MAX_FIELD_SECTION_SIZE"><a class="ref-name" href="#http-h3-SETTING_MAX_FIELD_SECTION_SIZE">http.h3.SETTING_MAX_FIELD_SECTION_SIZE</a></div>

```blood sig
pub const SETTING_MAX_FIELD_SECTION_SIZE: u64
```

<div class="ref-item" id="http-h3-SETTING_QPACK_BLOCKED_STREAMS"><a class="ref-name" href="#http-h3-SETTING_QPACK_BLOCKED_STREAMS">http.h3.SETTING_QPACK_BLOCKED_STREAMS</a></div>

```blood sig
pub const SETTING_QPACK_BLOCKED_STREAMS: u64
```

<div class="ref-item" id="http-h3-SETTING_QPACK_MAX_TABLE_CAPACITY"><a class="ref-name" href="#http-h3-SETTING_QPACK_MAX_TABLE_CAPACITY">http.h3.SETTING_QPACK_MAX_TABLE_CAPACITY</a></div>

```blood sig
pub const SETTING_QPACK_MAX_TABLE_CAPACITY: u64
```

<div class="ref-item" id="http-h3-STREAM_CONTROL"><a class="ref-name" href="#http-h3-STREAM_CONTROL">http.h3.STREAM_CONTROL</a></div>

```blood sig
pub const STREAM_CONTROL: u64
```

<div class="ref-item" id="http-h3-STREAM_PUSH"><a class="ref-name" href="#http-h3-STREAM_PUSH">http.h3.STREAM_PUSH</a></div>

```blood sig
pub const STREAM_PUSH: u64
```

<div class="ref-item" id="http-h3-STREAM_QPACK_DECODER"><a class="ref-name" href="#http-h3-STREAM_QPACK_DECODER">http.h3.STREAM_QPACK_DECODER</a></div>

```blood sig
pub const STREAM_QPACK_DECODER: u64
```

<div class="ref-item" id="http-h3-STREAM_QPACK_ENCODER"><a class="ref-name" href="#http-h3-STREAM_QPACK_ENCODER">http.h3.STREAM_QPACK_ENCODER</a></div>

```blood sig
pub const STREAM_QPACK_ENCODER: u64
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-h3-Error-wire_code"><a class="ref-name" href="#http-h3-Error-wire_code">http.h3.Error.wire_code</a></div>

```blood sig
pub fn Error.wire_code(e: Error) -> u64
```

Maps an HTTP/3 error to its RFC 9114 / RFC 9204 wire application error code.

<div class="ref-item" id="http-h3-find_header"><a class="ref-name" href="#http-h3-find_header">http.h3.find_header</a></div>

```blood sig
pub fn find_header(headers: Vec<Header>, name: str) -> Option<str>
```

Finds the first header value matching `name` as UTF-8, if present.

<div class="ref-item" id="http-h3-Header-from_bytes"><a class="ref-name" href="#http-h3-Header-from_bytes">http.h3.Header.from_bytes</a></div>

```blood sig
pub fn Header.from_bytes(name: [u8], value: [u8], sensitive: bool) -> Header fails { Error }
```

Constructs a `Header` from UTF-8 byte slices.

<div class="ref-item" id="http-h3-Header-name_str"><a class="ref-name" href="#http-h3-Header-name_str">http.h3.Header.name_str</a></div>

```blood sig
pub fn Header.name_str(h: Header) -> str
```

Returns `h.name` as UTF-8.

<div class="ref-item" id="http-h3-Header-named"><a class="ref-name" href="#http-h3-Header-named">http.h3.Header.named</a></div>

```blood sig
pub fn Header.named(h: Header, name: str) -> bool
```

Returns `true` if `h.name` equals `name` byte-for-byte.

<div class="ref-item" id="http-h3-Header-new"><a class="ref-name" href="#http-h3-Header-new">http.h3.Header.new</a></div>

```blood sig
pub fn Header.new(name: str, value: str) -> Header
```

Constructs a `Header` from UTF-8 strings.

<div class="ref-item" id="http-h3-Header-sensitive"><a class="ref-name" href="#http-h3-Header-sensitive">http.h3.Header.sensitive</a></div>

```blood sig
pub fn Header.sensitive(name: str, value: str) -> Header
```

Constructs a never-indexed (sensitive) `Header` (e.g., `authorization`, `cookie`).

<div class="ref-item" id="http-h3-Header-value_str"><a class="ref-name" href="#http-h3-Header-value_str">http.h3.Header.value_str</a></div>

```blood sig
pub fn Header.value_str(h: Header) -> str
```

Returns `h.value` as UTF-8.

<div class="ref-item" id="http-h3-Request-get"><a class="ref-name" href="#http-h3-Request-get">http.h3.Request.get</a></div>

```blood sig
pub fn Request.get(authority: str, path: str) -> Request
```

Builds a GET request with empty body.

<div class="ref-item" id="http-h3-Request-post"><a class="ref-name" href="#http-h3-Request-post">http.h3.Request.post</a></div>

```blood sig
pub fn Request.post(authority: str, path: str, move body: std.bytes.Bytes) -> Request
```

Builds a POST request with `body`.

<div class="ref-item" id="http-h3-Request-to_headers"><a class="ref-name" href="#http-h3-Request-to_headers">http.h3.Request.to_headers</a></div>

```blood sig
pub fn Request.to_headers(req: Request) -> Vec<Header>
```

Converts a `Request` into its ordered HTTP/3 header list (pseudo-headers first).

<div class="ref-item" id="http-h3-Response-new"><a class="ref-name" href="#http-h3-Response-new">http.h3.Response.new</a></div>

```blood sig
pub fn Response.new(status: u16, move body: std.bytes.Bytes) -> Response
```

Builds a response with `status` and `body`.

<div class="ref-item" id="http-h3-Response-ok"><a class="ref-name" href="#http-h3-Response-ok">http.h3.Response.ok</a></div>

```blood sig
pub fn Response.ok(body: str) -> Response
```

Builds a plain-text `200 OK` response.

<div class="ref-item" id="http-h3-Response-to_headers"><a class="ref-name" href="#http-h3-Response-to_headers">http.h3.Response.to_headers</a></div>

```blood sig
pub fn Response.to_headers(resp: Response) -> Vec<Header>
```

Converts a `Response` into its ordered HTTP/3 header list (`:status` first).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-h3-Eq_for_Config">Eq for http.h3.Config</code> <code id="http-h3-Eq_for_Error">Eq for http.h3.Error</code> <code id="http-h3-Eq_for_Header">Eq for http.h3.Header</code> <code id="http-h3-Eq_for_RequestTarget">Eq for http.h3.RequestTarget</code> <code id="http-h3-Eq_for_Role">Eq for http.h3.Role</code> <code id="http-h3-Eq_for_Settings">Eq for http.h3.Settings</code> <code id="http-h3-Hash_for_Role">Hash for http.h3.Role</code> <code id="http-h3-Show_for_Config">Show for http.h3.Config</code> <code id="http-h3-Show_for_Error">Show for http.h3.Error</code> <code id="http-h3-Show_for_Header">Show for http.h3.Header</code> <code id="http-h3-Show_for_RequestTarget">Show for http.h3.RequestTarget</code> <code id="http-h3-Show_for_Role">Show for http.h3.Role</code> <code id="http-h3-Show_for_Settings">Show for http.h3.Settings</code></p>


## pkg/http/h3/validate.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-h3-ValidatedHead"><a class="ref-name" href="#http-h3-ValidatedHead">http.h3.ValidatedHead</a></div>

```blood sig
pub struct ValidatedHead { status: u16, content_length: std.Option<u64>, is_informational: bool }
```

Validated metadata extracted from a request or response header section.

- `status: u16`: HTTP status code for responses (`0` for requests/trailers).
- `content_length: std.Option<u64>`: Parsed `content-length` value when present.
- `is_informational: bool`: True when the response is an informational `1xx` status (not final).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-h3-is_valid_header_name"><a class="ref-name" href="#http-h3-is_valid_header_name">http.h3.is_valid_header_name</a></div>

```blood sig
pub fn is_valid_header_name(name: [u8]) -> bool
```

Validates a regular HTTP/3 header field name (non-empty lowercase `tchar`).

<div class="ref-item" id="http-h3-is_valid_header_value"><a class="ref-name" href="#http-h3-is_valid_header_value">http.h3.is_valid_header_value</a></div>

```blood sig
pub fn is_valid_header_value(value: [u8]) -> bool
```

Validates an HTTP/3 header field value (RFC 9110 §5.5: no NUL/CR/LF, no leading/trailing OWS).

<div class="ref-item" id="http-h3-parse_status_code"><a class="ref-name" href="#http-h3-parse_status_code">http.h3.parse_status_code</a></div>

```blood sig
pub fn parse_status_code(value: [u8]) -> Option<u16>
```

Parses a 3-digit HTTP status code (`100..=599`, rejecting `101`).

<div class="ref-item" id="http-h3-validate_request_headers"><a class="ref-name" href="#http-h3-validate_request_headers">http.h3.validate_request_headers</a></div>

```blood sig
pub fn validate_request_headers(headers: Vec<Header>, allow_extended_connect: bool) -> ValidatedHead fails { Error }
```

Validates an HTTP/3 request header section per RFC 9114 §4.3.1.

<div class="ref-item" id="http-h3-validate_response_headers"><a class="ref-name" href="#http-h3-validate_response_headers">http.h3.validate_response_headers</a></div>

```blood sig
pub fn validate_response_headers(headers: Vec<Header>) -> ValidatedHead fails { Error }
```

Validates an HTTP/3 response header section per RFC 9114 §4.3.2.

<div class="ref-item" id="http-h3-validate_trailers"><a class="ref-name" href="#http-h3-validate_trailers">http.h3.validate_trailers</a></div>

```blood sig
pub fn validate_trailers(headers: Vec<Header>) fails { Error }
```

Validates an HTTP/3 trailer section (no pseudo-headers allowed, RFC 9114 §4.1).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-h3-Eq_for_FieldContext">Eq for http.h3.FieldContext</code> <code id="http-h3-Eq_for_ValidatedHead">Eq for http.h3.ValidatedHead</code> <code id="http-h3-Show_for_FieldContext">Show for http.h3.FieldContext</code> <code id="http-h3-Show_for_ValidatedHead">Show for http.h3.ValidatedHead</code></p>


## pkg/http/host_lookup_cached.blood

<p class="ref-kind">Layers</p>

<div class="ref-item" id="http-HostLookup-Cached"><a class="ref-name" href="#http-HostLookup-Cached">http.HostLookup.Cached</a></div>

```blood sig
pub layer http.HostLookup.Cached(ttl_ns: u64): http.HostLookup needs { http.HostLookup, std.sys.Clock, std.sys.Random } fails { std.sys.IoError }
```

Caches the wrapped `http.HostLookup` for `ttl_ns` nanoseconds in a table private to this
`provide` scope, as `http.HostLookup.FromCache` does with no background refresher.

Uses the default limits: up to `DEFAULT_HOST_CACHE_MAX_ENTRIES` names, and answers up to
`DEFAULT_HOST_CACHE_STALE_NS` past their TTL if a new lookup fails. `ttl_ns: 0` caches
nothing. Host names other than IP literals are ASCII-lowercased before keying and querying the
wrapped resolver, matching RFC 1035, `std.sys.Dns.Memory`, and ASCII `std.url.parse` hosts.

Draws a single 128-bit `std.crypto.SipKey` from [`std.sys.Random`](std-rand.html#std-sys-Random) to seed its internal
`std.SecureMap`, so untrusted host names cannot flood hash collisions; a failed random source
fails with `std.sys.IoError`. For deterministic tests or callers without [`std.sys.Random`](std-rand.html#std-sys-Random), use
[`http.HostLookup.CachedWithKey`](pkg-http.html#http-HostLookup-CachedWithKey). Provide it to the right of the resolver it wraps, and warm it
with `http.HostLookup.prewarm`.

<div class="ref-item" id="http-HostLookup-CachedWithKey"><a class="ref-name" href="#http-HostLookup-CachedWithKey">http.HostLookup.CachedWithKey</a></div>

```blood sig
pub layer http.HostLookup.CachedWithKey(key: std.crypto.SipKey, ttl_ns: u64): http.HostLookup needs { http.HostLookup, std.sys.Clock }
```

Like [`http.HostLookup.Cached`](pkg-http.html#http-HostLookup-Cached), seeding the internal `std.SecureMap` with an explicit
`std.crypto.SipKey` instead of drawing from [`std.sys.Random`](std-rand.html#std-sys-Random) (infallible to construct).
Hash-flooding protection requires an unpredictable secret key: supply a random secret key when
handling untrusted names, and reserve fixed keys for deterministic tests or callers that manage
their own key. Host names other than IP literals are ASCII-lowercased before keying and querying
the wrapped resolver, matching RFC 1035, `std.sys.Dns.Memory`, and ASCII `std.url.parse` hosts.

<div class="ref-item" id="http-HostLookup-FromCache"><a class="ref-name" href="#http-HostLookup-FromCache">http.HostLookup.FromCache</a></div>

```blood sig
pub layer http.HostLookup.FromCache(cache: HostCache): http.HostLookup needs { http.HostLookup, std.sys.Clock }
```

`http.HostLookup` answered from `cache`, asking the wrapped resolver for what it lacks.

- Canonical IPv4 and IPv6 literals (bare or bracketed) resolve to themselves and are never
  stored.
- Other host names are ASCII-lowercased before keying and before asking the wrapped resolver,
  matching RFC 1035, `std.sys.Dns.Memory`, and ASCII `std.url.parse` hosts.
- A fresh answer is returned without a lookup.
- A stale answer is returned at once while `HostCache.run_refresher` looks the host up. With
  no refresher running, one caller looks it up and any others get the stale answer meanwhile.
- If that lookup fails, or finds no address, the stale answer is returned.
- Otherwise the caller waits for the resolver and gets its `FetchError`. An empty answer fails
  `NoAddress`.

Callers that find no usable answer do not wait for each other: on a first lookup, past
`stale_until`, or once expired with `stale_ns: 0`, each one asks the resolver. An answer from a
lookup that started earlier never replaces one from a lookup that started later, however late it
arrives. When the refresh queue is full the stale answer is returned without queuing a refresh.

The table is a `std.SecureMap` keyed with the cache's `std.crypto.SipKey`; hash-flooding
protection requires an unpredictable secret key, so supply a random secret key when handling
untrusted names and reserve fixed keys for deterministic tests (see `HostCache`;
`HostCache.with_key` and [`http.HostLookup.CachedWithKey`](pkg-http.html#http-HostLookup-CachedWithKey) accept explicit keys without
[`std.sys.Random`](std-rand.html#std-sys-Random)).
The wrapped resolver must fail with `http.FetchError` rather than trap (see `HostCache`).

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-HostCache"><a class="ref-name" href="#http-HostCache">http.HostCache</a></div>

```blood sig
pub struct HostCache
```

Reference-counted, thread-safe table of resolved host names, served by
`http.HostLookup.FromCache`.

Clone with `HostCache.share` and release every handle with `HostCache.release`. Entries live
in a `std.SecureMap` with keyed hashing seeded by a 128-bit `std.crypto.SipKey`. Hash-flooding
protection requires an unpredictable secret key: `HostCache.new` draws one from
[`std.sys.Random`](std-rand.html#std-sys-Random); supply a random secret key when handling untrusted names, and reserve fixed
keys with `HostCache.with_key` for deterministic tests. `HostCache.prewarm` shares that same
key.

Host names other than IPv4 and IPv6 literals (bare or bracketed) are ASCII-lowercased before
they are keyed and before the wrapped resolver is queried, matching RFC 1035,
`std.sys.Dns.Memory`, and ASCII `std.url.parse` hosts. `max_entries` bounds the table's size.

`HostCache.prewarm` and `HostCache.run_refresher` ask the `http.HostLookup` in scope at
their call. Call them where that is the real resolver, outside the scope that provides
`http.HostLookup.FromCache` for the same cache. Inside it they would be answered by the cache
and store its old addresses again as new ones.

The wrapped `http.HostLookup` must report failures through `fails { http.FetchError }`. As with
`WorkerPool` and `Client.Reactor`, a trap inside it is not recovered: cache handles, the
refresher's place and refresh claims are given back by `defer`, which a trap skips. The cache's
own lock is never held during a lookup.

<div class="ref-item" id="http-HostCacheConfig"><a class="ref-name" href="#http-HostCacheConfig">http.HostCacheConfig</a></div>

```blood sig
pub struct HostCacheConfig { ttl_ns: u64, stale_ns: u64, max_entries: u64 }
```

Lifetimes and size limit of a `HostCache`.

An answer stored at `t` is fresh until `t + ttl_ns` and stale until `t + ttl_ns + stale_ns`.
Saturating sums never expire; `ttl_ns == 0` expires immediately even at `now == std.u64.MAX`.
A stale answer is served only while the host is being looked up again, or after that lookup
fails.

- `ttl_ns: u64`: How long an answer is served without asking the resolver again. With `0` an answer expires at once: every call is a refresh, and `stale_ns` alone decides whether the old answer may cover a failed or concurrent one.
- `stale_ns: u64`: How long past `ttl_ns` the old answer stays usable. `0` turns stale answers off; with `ttl_ns` also `0` nothing is stored.
- `max_entries: u64`: Most host names kept at once. `0` stores nothing, so every call reaches the resolver.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-DEFAULT_HOST_CACHE_MAX_ENTRIES"><a class="ref-name" href="#http-DEFAULT_HOST_CACHE_MAX_ENTRIES">http.DEFAULT_HOST_CACHE_MAX_ENTRIES</a></div>

```blood sig
pub const DEFAULT_HOST_CACHE_MAX_ENTRIES: u64
```

Host names a `HostCache` keeps before it evicts one to admit another.

<div class="ref-item" id="http-DEFAULT_HOST_CACHE_STALE_NS"><a class="ref-name" href="#http-DEFAULT_HOST_CACHE_STALE_NS">http.DEFAULT_HOST_CACHE_STALE_NS</a></div>

```blood sig
pub const DEFAULT_HOST_CACHE_STALE_NS: u64
```

How long past its TTL an answer may still be served while it is looked up again (5 minutes).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-HostCache-close"><a class="ref-name" href="#http-HostCache-close">http.HostCache.close</a></div>

```blood sig
pub fn HostCache.close(cache: HostCache)
```

Stops `HostCache.run_refresher` once its current lookup ends and drops queued refreshes.
Idempotent. The cache keeps answering: a stale host is then refreshed by the caller that asks.

<div class="ref-item" id="http-HostCache-new"><a class="ref-name" href="#http-HostCache-new">http.HostCache.new</a></div>

```blood sig
pub fn HostCache.new(config: HostCacheConfig) -> HostCache needs { std.sys.Random } fails { std.sys.IoError }
```

Allocates an empty `HostCache` with `config`, drawing a single 128-bit `std.crypto.SipKey`
from [`std.sys.Random`](std-rand.html#std-sys-Random) to seed its internal `std.SecureMap` so untrusted host names cannot
flood hash collisions. Fails with `std.sys.IoError` when the random source fails. For
deterministic tests or callers without [`std.sys.Random`](std-rand.html#std-sys-Random), use `HostCache.with_key`.

<div class="ref-item" id="http-HostCache-prewarm"><a class="ref-name" href="#http-HostCache-prewarm">http.HostCache.prewarm</a></div>

```blood sig
pub fn HostCache.prewarm(cache: HostCache, hosts: [str]) -> u64 needs { http.HostLookup, std.sys.Clock } fails { http.FetchError }
```

Looks up every distinct host name in `hosts` and stores the answers, so the first requests do
not wait on DNS. Returns how many names were looked up; IP literals are skipped.

Host names are ASCII-lowercased before deduplication, keying and querying the wrapped resolver,
matching RFC 1035, `std.sys.Dns.Memory`, and ASCII `std.url.parse` hosts. Deduplication uses a
`std.SecureMap` with the cache's own `std.crypto.SipKey` (drawn from [`std.sys.Random`](std-rand.html#std-sys-Random) by
`HostCache.new`, or an explicit key from `HostCache.with_key`).

Fails with the first lookup that fails, keeping the answers stored before it. A list longer than
`max_entries` evicts its own earlier names.

Call it outside the `http.HostLookup.FromCache` scope (see `HostCache`). Inside a cached scope
use `http.HostLookup.prewarm`.

<div class="ref-item" id="http-HostCache-release"><a class="ref-name" href="#http-HostCache-release">http.HostCache.release</a></div>

```blood sig
pub fn HostCache.release(move cache: HostCache)
```

Releases one reference to `cache`. The last one frees the table and any queued refreshes.

<div class="ref-item" id="http-HostCache-run_refresher"><a class="ref-name" href="#http-HostCache-run_refresher">http.HostCache.run_refresher</a></div>

```blood sig
pub fn HostCache.run_refresher(cache: HostCache) needs { http.HostLookup, std.sys.Clock }
```

Looks up stale hosts in the background until `HostCache.close` or until the calling task's
scope is cancelled, so callers get the old addresses at once instead of waiting. Returns
immediately when the cache is closed, when its config stores nothing, when another refresher is
running, or when the calling scope is already cancelled.

It blocks while it waits for work, so `fork` it under a concurrent `std.tasks.Tasks` layer such
as `std.tasks.PoolTasks`; a layer that runs `fork` inline never gets past it. Fork it outside the
`http.HostLookup.FromCache` scope (see `HostCache`), with `defer cache.close()` in the same
`scope` so that every exit path stops it before the join, as for `WorkerPool.run`. Keep that
`defer cache.close()` because under VM fibers `std.tasks.scope_cancelled()` is always `false`, so
a cancelled refresher that is not closed still finishes already-queued items before stopping.

Cancellation on a native thread finishes any lookup already in flight, starts none of the hosts
still buffered in the queue, leaves the cache open, and gives all queued claims back to callers.
A later caller for a stale host then refreshes it itself.

Hosts are looked up one at a time and up to 256 more wait in a queue. When the queue is full a
stale answer is still served at once but its refresh is not queued, and the next caller for that
host tries again. A failed refresh leaves the old answer in place, and the next caller inside the
stale window queues another.

<div class="ref-item" id="http-HostCache-share"><a class="ref-name" href="#http-HostCache-share">http.HostCache.share</a></div>

```blood sig
pub fn HostCache.share(cache: HostCache) -> HostCache
```

Returns another handle to the same `HostCache`. Release every handle with
`HostCache.release`.

<div class="ref-item" id="http-HostCache-with_key"><a class="ref-name" href="#http-HostCache-with_key">http.HostCache.with_key</a></div>

```blood sig
pub fn HostCache.with_key(key: std.crypto.SipKey, config: HostCacheConfig) -> HostCache
```

Allocates an empty `HostCache` with `config`, seeding its internal `std.SecureMap` with the
explicit `key` instead of drawing from [`std.sys.Random`](std-rand.html#std-sys-Random) (pure and infallible). Hash-flooding
protection requires an unpredictable secret key: supply a random secret key when handling
untrusted names, and reserve fixed keys for deterministic tests or caller-managed keys.

<div class="ref-item" id="http-HostLookup-prewarm"><a class="ref-name" href="#http-HostLookup-prewarm">http.HostLookup.prewarm</a></div>

```blood sig
pub fn http.HostLookup.prewarm(hosts: [str]) needs { http.HostLookup } fails { http.FetchError }
```

Resolves each of `hosts` through the `http.HostLookup` in scope and drops the answers, failing
on the first error. Under `http.HostLookup.Cached`, `http.HostLookup.CachedWithKey` or
`http.HostLookup.FromCache` this fills the cache before serving (the cached layer
ASCII-lowercases names before keying and querying the wrapped resolver); over an uncached
resolver it only checks that the names resolve. The cached layers use a `std.SecureMap` keyed
with a secret `std.crypto.SipKey`; hash-flooding protection requires an unpredictable secret
key, so supply a random secret key when handling untrusted names and reserve fixed keys for
deterministic tests. [`std.sys.Random`](std-rand.html#std-sys-Random) supplies one for [`http.HostLookup.Cached`](pkg-http.html#http-HostLookup-Cached), and
[`http.HostLookup.CachedWithKey`](pkg-http.html#http-HostLookup-CachedWithKey) and `HostCache.with_key` accept an explicit key.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_HostCacheConfig">std.Eq for http.HostCacheConfig</code> <code id="http-Eq_for_RefreshStart">std.Eq for http.RefreshStart</code> <code id="http-Show_for_HostCacheConfig">std.Show for http.HostCacheConfig</code></p>


## pkg/http/html.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-HtmlBuf"><a class="ref-name" href="#http-HtmlBuf">http.HtmlBuf</a></div>

```blood sig
pub struct http.HtmlBuf
```

A document written into one buffer that doubles as it fills, so an element appends bytes and
allocates nothing of its own.

<div class="ref-item" id="http-SafeHtml"><a class="ref-name" href="#http-SafeHtml">http.SafeHtml</a></div>

```blood sig
pub struct http.SafeHtml
```

Text that is safe to send as HTML, escaped once when it was built: the `priv` field has
`HtmlBuf.finish` and `SafeHtml.raw_trusted` as its only builders.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-HtmlBuf-attr"><a class="ref-name" href="#http-HtmlBuf-attr">http.HtmlBuf.attr</a></div>

```blood sig
pub fn http.HtmlBuf.attr(mut b: http.HtmlBuf, name: str, value: str) -> bool
```

Appends ` name="value"` with `value` escaped: the one way an attribute is written, and answers
whether it wrote. A `name` that is not an HTTP token is refused, so a quote or a space in it can
never close the tag and open an attribute of its own (`a" onclick="x`), and so are an `on*`
handler, `srcdoc` (parsed as nested HTML), `srcset`, `imagesrcset` (comma-separated URL
candidate lists), and URL-bearing names (`href`, `src`, `action`, `formaction`, `poster`,
`cite`, `data`) whose `value` fails the `attr_url` scheme check, all matched ASCII
case-insensitively.

<div class="ref-item" id="http-HtmlBuf-attr_url"><a class="ref-name" href="#http-HtmlBuf-attr_url">http.HtmlBuf.attr_url</a></div>

```blood sig
pub fn http.HtmlBuf.attr_url(mut b: http.HtmlBuf, name: str, value: str) -> bool
```

Appends ` name="value"` with `value` a URL: exactly `attr`, allowing only relative URLs
(no `:` before `/`, `?`, or `#`) and `http:`, `https:`, or `mailto:` schemes.

<div class="ref-item" id="http-HtmlBuf-close"><a class="ref-name" href="#http-HtmlBuf-close">http.HtmlBuf.close</a></div>

```blood sig
pub fn http.HtmlBuf.close(mut b: http.HtmlBuf, tag: str)
```

Appends `</tag>` when `tag` is a safe element name, and writes nothing when it is not.

<div class="ref-item" id="http-HtmlBuf-elem"><a class="ref-name" href="#http-HtmlBuf-elem">http.HtmlBuf.elem</a></div>

```blood sig
pub fn http.HtmlBuf.elem(mut b: http.HtmlBuf, tag: str, attrs: [(str, str)], text: str)
```

Appends `<tag ...>` with `attrs`, `text` escaped by `text`, and `</tag>` when `tag` is a safe
element name, and writes nothing at all when it is not.

<div class="ref-item" id="http-HtmlBuf-finish"><a class="ref-name" href="#http-HtmlBuf-finish">http.HtmlBuf.finish</a></div>

```blood sig
pub fn http.HtmlBuf.finish(move b: http.HtmlBuf) -> http.SafeHtml
```

Ends the document: its bytes as one `SafeHtml`, in the one copy that outlives the buffer.

<div class="ref-item" id="http-HtmlBuf-i64"><a class="ref-name" href="#http-HtmlBuf-i64">http.HtmlBuf.i64</a></div>

```blood sig
pub fn http.HtmlBuf.i64(mut b: http.HtmlBuf, n: i64)
```

Appends `n` in decimal with its sign, straight into the buffer.

<div class="ref-item" id="http-HtmlBuf-new"><a class="ref-name" href="#http-HtmlBuf-new">http.HtmlBuf.new</a></div>

```blood sig
pub fn http.HtmlBuf.new() -> http.HtmlBuf
```

An empty document, with no block until the first write.

<div class="ref-item" id="http-HtmlBuf-open"><a class="ref-name" href="#http-HtmlBuf-open">http.HtmlBuf.open</a></div>

```blood sig
pub fn http.HtmlBuf.open(mut b: http.HtmlBuf, tag: str, attrs: [(str, str)])
```

Appends `<tag ...>` with `attrs` when `tag` is a safe element name, and writes nothing when it
is not. `tag` is an ASCII letter followed by letters, digits or `-`, never `script` or `style`
(case-insensitive): trusted inline markup goes through `SafeHtml.raw_trusted`. Each attribute is
written as by `attr`, and a URL-bearing name (`href`, `src`, `action`, `formaction`, `poster`,
`cite`, `data`) is checked by `attr_url`, so an `on*` name, `srcdoc`, `srcset`, `imagesrcset`,
or a `javascript:` URL is skipped.

<div class="ref-item" id="http-HtmlBuf-raw"><a class="ref-name" href="#http-HtmlBuf-raw">http.HtmlBuf.raw</a></div>

```blood sig
pub fn http.HtmlBuf.raw(mut b: http.HtmlBuf, s: str)
```

Appends `s` as markup, unescaped: static tags and fragments, never a value a page holds.

<div class="ref-item" id="http-HtmlBuf-safe"><a class="ref-name" href="#http-HtmlBuf-safe">http.HtmlBuf.safe</a></div>

```blood sig
pub fn http.HtmlBuf.safe(mut b: http.HtmlBuf, h: http.SafeHtml)
```

Appends `h`'s text as it stands: a fragment nested in a page is copied, never escaped twice.

<div class="ref-item" id="http-HtmlBuf-text"><a class="ref-name" href="#http-HtmlBuf-text">http.HtmlBuf.text</a></div>

```blood sig
pub fn http.HtmlBuf.text(mut b: http.HtmlBuf, s: str)
```

Appends `s` as text: `& < > " '` become `&amp; &lt; &gt; &quot; &#39;`, so a value cannot open a
tag or leave an attribute. Every other byte, a whole UTF-8 scalar included, goes through.

<div class="ref-item" id="http-HtmlBuf-u64"><a class="ref-name" href="#http-HtmlBuf-u64">http.HtmlBuf.u64</a></div>

```blood sig
pub fn http.HtmlBuf.u64(mut b: http.HtmlBuf, n: u64)
```

Appends `n` in decimal, straight into the buffer.

<div class="ref-item" id="http-HtmlBuf-void_elem"><a class="ref-name" href="#http-HtmlBuf-void_elem">http.HtmlBuf.void_elem</a></div>

```blood sig
pub fn http.HtmlBuf.void_elem(mut b: http.HtmlBuf, tag: str, attrs: [(str, str)])
```

Appends a void element `<tag ...>` such as `<input ...>`, `<br>`, or `<meta ...>`, with the
same tag and attribute rules as `open`; writes nothing when `tag` is invalid.

<div class="ref-item" id="http-HtmlBuf-with_capacity"><a class="ref-name" href="#http-HtmlBuf-with_capacity">http.HtmlBuf.with_capacity</a></div>

```blood sig
pub fn http.HtmlBuf.with_capacity(cap: u64) -> http.HtmlBuf
```

An empty document that starts with room for `cap` bytes.

<div class="ref-item" id="http-Response-html"><a class="ref-name" href="#http-Response-html">http.Response.html</a></div>

```blood sig
pub fn Response.html(status: u16, move body: SafeHtml) -> Response
```

`status` answering with `body` as an HTML document (`text/html; charset=utf-8`).

<div class="ref-item" id="http-SafeHtml-as_str"><a class="ref-name" href="#http-SafeHtml-as_str">http.SafeHtml.as_str</a></div>

```blood sig
pub fn http.SafeHtml.as_str(v: http.SafeHtml) -> view str
```

`v`'s text without copying: the caller keeps `v` alive while it reads.

<div class="ref-item" id="http-SafeHtml-into_str"><a class="ref-name" href="#http-SafeHtml-into_str">http.SafeHtml.into_str</a></div>

```blood sig
pub fn http.SafeHtml.into_str(move v: http.SafeHtml) -> str
```

`v`'s text, moved out of `v`.

<div class="ref-item" id="http-SafeHtml-raw_trusted"><a class="ref-name" href="#http-SafeHtml-raw_trusted">http.SafeHtml.raw_trusted</a></div>

```blood sig
pub fn http.SafeHtml.raw_trusted(move s: str) -> http.SafeHtml
```

`s` taken as safe as it stands: the one escape hatch, for markup this program wrote itself.


## pkg/http/http.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-ConnLimits"><a class="ref-name" href="#http-ConnLimits">http.ConnLimits</a></div>

```blood sig
pub struct http.ConnLimits { max_head: u64, max_headers: u64, max_body: u64 }
```

Per-connection parser and body limits. The defaults match `MAX_HEAD`,
`MAX_HEADERS` and `Config.max_body`; raise them with
`Conn.with_limits` for an edge that accepts large headers or uploads.
A `max_body` of `0` leaves the connection's `Config.max_body` in charge (standalone
`next_request_with_limits` has no `Config` and enforces `max_body` literally, including `0`).

<div class="ref-item" id="http-Rejected"><a class="ref-name" href="#http-Rejected">http.Rejected</a></div>

```blood sig
pub struct http.Rejected { status: u16, at: u64 }
```

Why a request was refused: `status` is the response to send before closing the connection
(`400` malformed or ambiguous framing, `413` body over the limit, `414` target too long, `431` fields too large,
`417` unknown expectation, `501` unknown method or unsupported transfer coding, `505` not
HTTP/1.x), and `at` the offset of the first byte at fault.

<div class="ref-item" id="http-RequestHead"><a class="ref-name" href="#http-RequestHead">http.RequestHead</a></div>

```blood sig
pub struct http.RequestHead { method: Method, target: std.bytes.Span, path_len: u32, minor: u8, headers: std.bytes.Span, header_count: u32, content_length: u64, chunked: bool, keep_alive: bool, expect_continue: bool, header_mask: u8, authority: std.bytes.Span, upgrade: bool }
```

- `upgrade: bool`: True for an HTTP/1.1 request carrying a valid `Upgrade` header and an `upgrade` token in `Connection`, without a `close` token.

<div class="ref-item" id="http-WireRequest"><a class="ref-name" href="#http-WireRequest">http.WireRequest</a></div>

```blood sig
pub struct http.WireRequest { head: RequestHead, body: std.bytes.Span, trailers: std.bytes.Span }
```

One request. `body` is contiguous, dechunked in-place by Conn. Raw
trailer fields are exposed separately and never override the header section.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-HeadStep"><a class="ref-name" href="#http-HeadStep">http.HeadStep</a></div>

```blood sig
pub enum http.HeadStep { Whole { head: RequestHead, end: u64 }, More, Refused { status: u16, at: u64 } }
```

What the head at the front of the bytes is: whole and ending just before `end`, not all
here yet, or refused.

<div class="ref-item" id="http-Method"><a class="ref-name" href="#http-Method">http.Method</a></div>

```blood sig
pub enum http.Method { Get, Head, Post, Put, Delete, Patch, Options, Connect, Trace, Query }
```

A request method. Any other method is rejected with `501`.

<div class="ref-item" id="http-Parsed"><a class="ref-name" href="#http-Parsed">http.Parsed</a></div>

```blood sig
pub enum http.Parsed { Whole { req: WireRequest }, More, Refused { status: u16, at: u64 } }
```

What the bytes at the front of a connection's receive buffer are.

- `Whole { req: WireRequest }`: A whole request: its head and its body have both arrived.
- `More`: Part of a request, or nothing: more bytes are needed.
- `Refused { status: u16, at: u64 }`: Not a request this server takes: `status` is the response to send before closing the connection, `at` the offset of the first byte at fault (`http.Rejected`).

<div class="ref-item" id="http-ScanStop"><a class="ref-name" href="#http-ScanStop">http.ScanStop</a></div>

```blood sig
pub enum http.ScanStop { HtmlText, FieldValue, Token, Target, Uri }
```

The byte class that ends a scan `http.first_stopped_at` runs: an HTML text special, a byte an
HTTP field value may not hold, a byte outside the RFC 9110 `tchar` set, or a byte outside the
visible ASCII a request target holds, or a byte a raw URI path or query may not hold.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-HDR_ACCEPT_ENCODING"><a class="ref-name" href="#http-HDR_ACCEPT_ENCODING">http.HDR_ACCEPT_ENCODING</a></div>

```blood sig
pub const http.HDR_ACCEPT_ENCODING: u8
```

<div class="ref-item" id="http-HDR_ALL"><a class="ref-name" href="#http-HDR_ALL">http.HDR_ALL</a></div>

```blood sig
pub const http.HDR_ALL: u8
```

<div class="ref-item" id="http-HDR_IF_MODIFIED_SINCE"><a class="ref-name" href="#http-HDR_IF_MODIFIED_SINCE">http.HDR_IF_MODIFIED_SINCE</a></div>

```blood sig
pub const http.HDR_IF_MODIFIED_SINCE: u8
```

<div class="ref-item" id="http-HDR_IF_NONE_MATCH"><a class="ref-name" href="#http-HDR_IF_NONE_MATCH">http.HDR_IF_NONE_MATCH</a></div>

```blood sig
pub const http.HDR_IF_NONE_MATCH: u8
```

<div class="ref-item" id="http-HDR_IF_RANGE"><a class="ref-name" href="#http-HDR_IF_RANGE">http.HDR_IF_RANGE</a></div>

```blood sig
pub const http.HDR_IF_RANGE: u8
```

<div class="ref-item" id="http-HDR_RANGE"><a class="ref-name" href="#http-HDR_RANGE">http.HDR_RANGE</a></div>

```blood sig
pub const http.HDR_RANGE: u8
```

A parsed request head. `target` is the request target as sent (`/api/todos?x=1`),
`path_len` how much of it comes before any `?query` (`10` there), `minor`
the `1` of `HTTP/1.1`, and `headers` the header lines between the request line and the
blank line. `Content-Length` and `Connection` are read during the same pass: `keep_alive`
is HTTP/1.1's default unless `Connection: close`, or HTTP/1.0's only with
`Connection: keep-alive`. `chunked` is `Transfer-Encoding: chunked`, a body this parser leaves
undecoded: a server either decodes it itself or refuses the request.
Bitmask flags recorded in `RequestHead.header_mask` during `walk_head` so static/conditional
handlers can skip absent headers in `O(1)` without re-scanning `head.headers`. A synthetic
`RequestHead` defaults to `0xff` so callers fall back to scanning `head.headers`.

<div class="ref-item" id="http-MAX_HEAD"><a class="ref-name" href="#http-MAX_HEAD">http.MAX_HEAD</a></div>

```blood sig
pub const http.MAX_HEAD: u64
```

The longest request head accepted, request line through the blank line; `414` for an oversized target, otherwise `431`.

<div class="ref-item" id="http-MAX_HEADERS"><a class="ref-name" href="#http-MAX_HEADERS">http.MAX_HEADERS</a></div>

```blood sig
pub const http.MAX_HEADERS: u64
```

The most header lines accepted in one request; more is `431`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-colon_in"><a class="ref-name" href="#http-colon_in">http.colon_in</a></div>

```blood sig
pub fn http.colon_in(s: str, from: u64, to: u64) -> u64
```

The index of the first `:` in `s[from..to]`, or `min(to, s.len)` when no colon appears: a header
name ends there, and everything after it is the value.

<div class="ref-item" id="http-content_length"><a class="ref-name" href="#http-content_length">http.content_length</a></div>

```blood sig
pub fn http.content_length(rx: [u8], from: u64, to: u64) -> u64 fails { std.Malformed, std.Overflow } requires from <= to && to <= rx.len
```

The `Content-Length` value `rx[from..to]`: one or more digits and nothing else (no sign, no
space), fitting in a `u64` (RFC 9110 §8.6). The one reader of that field: the request parser
and `http.parse_reply` both call it, so a server and a client built here frame the same
message the same way. `Malformed` names the first byte that is not a digit (`from` when the
value is empty).

<div class="ref-item" id="http-field_value_end"><a class="ref-name" href="#http-field_value_end">http.field_value_end</a></div>

```blood sig
pub fn http.field_value_end(rx: [u8], from: u64, to: u64) -> u64 requires from <= to && to <= rx.len ensures
```

The offset of the first byte of `rx[from..to]` that may not appear in an HTTP field value
(`http.is_field_byte`), or `to`.

<div class="ref-item" id="http-header"><a class="ref-name" href="#http-header">http.header</a></div>

```blood sig
pub fn http.header(rx: [u8], head: http.RequestHead, name: str) -> std.bytes.Span fails { std.NotFound }
```

The value of the first header named `name` (compared ignoring ASCII case), without the
spaces around it, or `NotFound`.

<div class="ref-item" id="http-header_in"><a class="ref-name" href="#http-header_in">http.header_in</a></div>

```blood sig
pub fn http.header_in(rx: [u8], lines: std.bytes.Span, name: str) -> std.bytes.Span fails { std.NotFound }
```

The value of the first header named `name` among the header lines `lines` of `rx` (each
ending in CRLF), as `http.header` gives it: the one header lookup, for a request's head and
a reply's alike.

<div class="ref-item" id="http-is_field_byte"><a class="ref-name" href="#http-is_field_byte">http.is_field_byte</a></div>

```blood sig
pub fn http.is_field_byte(b: u8) -> bool
```

Whether `b` is allowed inside an HTTP header field value (RFC 9110 §5.5).

<div class="ref-item" id="http-is_ows"><a class="ref-name" href="#http-is_ows">http.is_ows</a></div>

```blood sig
pub fn http.is_ows(b: u8) -> bool
```

Whether `b` is HTTP optional whitespace (`SP` or `HTAB`).

<div class="ref-item" id="http-is_tchar"><a class="ref-name" href="#http-is_tchar">http.is_tchar</a></div>

```blood sig
pub fn http.is_tchar(b: u8) -> bool
```

Whether `b` is an HTTP token character (`tchar`, RFC 9110 §5.6.2).

<div class="ref-item" id="http-is_upgrade_request"><a class="ref-name" href="#http-is_upgrade_request">http.is_upgrade_request</a></div>

```blood sig
pub fn http.is_upgrade_request(rx: [u8], head: http.RequestHead) -> bool
```

Whether `head` is an HTTP/1.1 upgrade request with a non-empty `Upgrade` field.

<div class="ref-item" id="http-is_valid_host"><a class="ref-name" href="#http-is_valid_host">http.is_valid_host</a></div>

```blood sig
pub fn http.is_valid_host(value: [u8]) -> bool
```

Returns `true` if `value` is a valid non-empty HTTP `Host` / authority value
(`uri-host [ ":" port ]`, RFC 9110 §7.2): a strict RFC 4291 bracketed IPv6 literal or
RFC 3986 `reg-name` (excluding `,`), optionally followed by `:port` in `1..=65535`.

<div class="ref-item" id="http-is_valid_userinfo"><a class="ref-name" href="#http-is_valid_userinfo">http.is_valid_userinfo</a></div>

```blood sig
pub fn http.is_valid_userinfo(value: [u8]) -> bool
```

Returns `true` if `value` is a valid RFC 3986 §3.2.1 `userinfo`
(`*(unreserved / pct-encoded / sub-delims / ":")`, excluding `,` to match `is_valid_host`).

<div class="ref-item" id="http-line_end_of"><a class="ref-name" href="#http-line_end_of">http.line_end_of</a></div>

```blood sig
pub fn http.line_end_of(s: [u8], at: u64, limit: u64) -> u64 requires limit <= s.len
```

The offset of the first `\r\n` in `s[at..limit]`, or `limit`: where the line at `at` ends.
One scan for an answer's headers, a request's head and a reply's head; a caller reading into a
bounded slice passes its bound, the rest pass `s.len`.

<div class="ref-item" id="http-method_name"><a class="ref-name" href="#http-method_name">http.method_name</a></div>

```blood sig
pub fn http.method_name(m: http.Method) -> str
```

The case-sensitive spelling sent on the wire.

<div class="ref-item" id="http-next_head"><a class="ref-name" href="#http-next_head">http.next_head</a></div>

```blood sig
pub fn http.next_head(rx: [u8], mut last_scan: u64, limits: http.ConnLimits = http.ConnLimits {}) -> http.HeadStep
```

Parses the request head at the start of `rx` without waiting for its body (`last_scan`
resumes scanning across reads and stops at `end - 4` once the head is whole). `limits`
defaults to `http.ConnLimits {}`, bounding the head to `max_head` bytes and `max_headers`
lines.

<div class="ref-item" id="http-next_request"><a class="ref-name" href="#http-next_request">http.next_request</a></div>

```blood sig
pub fn http.next_request(rx: [u8], mut last_scan: u64, max_body: u64) -> http.Parsed
```

The request at the start of `rx`: `Whole` once its head and body have both arrived, `More`
until then (keep `last_scan` between calls, and reset it to `0` after consuming a request).
A head past `MAX_HEAD` or a body past `max_body` is `Refused` as soon as it is known,
without waiting for the rest; a chunked body has no length here, so it is refused (501).

<div class="ref-item" id="http-next_request_with_limits"><a class="ref-name" href="#http-next_request_with_limits">http.next_request_with_limits</a></div>

```blood sig
pub fn http.next_request_with_limits(rx: [u8], mut last_scan: u64, limits: http.ConnLimits) -> http.Parsed
```

`next_request` under caller head and body limits. Because there is no surrounding
`Config`, `limits.max_body` is enforced as the exact byte cap (including `0`, which refuses
any non-empty body with `413`).

<div class="ref-item" id="http-parse_head"><a class="ref-name" href="#http-parse_head">http.parse_head</a></div>

```blood sig
pub fn http.parse_head(rx: [u8], end: u64, limits: http.ConnLimits = http.ConnLimits {}) -> http.RequestHead fails { http.Rejected } requires end <= rx.len
```

Parses the complete head `rx[0..end]` (`end` from `scan_head`): the method by one 4-byte
compare, then the target, version and header lines by 8-byte scans. Rejects malformed
lines, a head past `limits.max_head` (default `MAX_HEAD`, clamped to `u32.MAX`; `414` when
the request target overflows, `431` otherwise), more than `limits.max_headers` header lines
(`431`, default `MAX_HEADERS`),
and ambiguous framing (RFC 9112 §6.3: two differing `Content-Length`s, or
`Transfer-Encoding` beside a length or naming any coding other than `chunked`).
`limits` defaults to `http.ConnLimits {}`.

<div class="ref-item" id="http-parse_method"><a class="ref-name" href="#http-parse_method">http.parse_method</a></div>

```blood sig
pub fn http.parse_method(rx: [u8], line_end: u64, mut after_method: u64) -> http.Method fails { http.Rejected } requires line_end <= rx.len
```

Parses the HTTP method at the start of `rx[0..line_end]` and sets `after_method` past its `' '`.

<div class="ref-item" id="http-path"><a class="ref-name" href="#http-path">http.path</a></div>

```blood sig
pub fn http.path(rx: [u8], head: http.RequestHead) -> str
```

The request target without its `?query`, as text.

<div class="ref-item" id="http-path_bytes"><a class="ref-name" href="#http-path_bytes">http.path_bytes</a></div>

```blood sig
pub fn http.path_bytes(rx: [u8], head: http.RequestHead) -> [u8] from { rx }
```

The request target without its `?query`, borrowed straight from `rx` with zero allocation.

<div class="ref-item" id="http-query_text"><a class="ref-name" href="#http-query_text">http.query_text</a></div>

```blood sig
pub fn http.query_text(rx: [u8], head: http.RequestHead) -> str
```

The request target's `?query` as text (`""` when it has none): what a route reads its query
parameters from.

<div class="ref-item" id="http-RequestHead-is_upgrade"><a class="ref-name" href="#http-RequestHead-is_upgrade">http.RequestHead.is_upgrade</a></div>

```blood sig
pub fn RequestHead.is_upgrade(head: http.RequestHead) -> bool
```

Whether `head` asks to switch protocols: HTTP/1.1 with an `upgrade`
token in `Connection`, no `close` token, and a valid `Upgrade` field.

<div class="ref-item" id="http-RequestHead-upgrade_protocol"><a class="ref-name" href="#http-RequestHead-upgrade_protocol">http.RequestHead.upgrade_protocol</a></div>

```blood sig
pub fn RequestHead.upgrade_protocol(head: http.RequestHead, rx: [u8]) -> Option<str>
```

The `Upgrade` field value of an upgrade request (`"websocket"`), or `None`
when the request is not an HTTP/1.1 upgrade request.

<div class="ref-item" id="http-scan_head"><a class="ref-name" href="#http-scan_head">http.scan_head</a></div>

```blood sig
pub fn http.scan_head(rx: [u8], mut last_scan: u64) -> u64 fails { std.NotFound } ensures
```

The offset just past the `\r\n\r\n` that ends the request head at the start of `rx`, or
`NotFound` when it hasn't arrived yet. Scanning resumes at `last_scan` and leaves it where
the next call should resume, so bytes arriving a few at a time are scanned once each.

<div class="ref-item" id="http-target"><a class="ref-name" href="#http-target">http.target</a></div>

```blood sig
pub fn http.target(rx: [u8], head: http.RequestHead) -> str
```

The request target as text. The parser only accepts visible ASCII there, so this never fails
for a head it built.

<div class="ref-item" id="http-text"><a class="ref-name" href="#http-text">http.text</a></div>

```blood sig
pub fn http.text(rx: [u8], off: u64, end: u64) -> str fails { std.Malformed }
```

`rx[off..end]` as one owned copy of text: `std.bytes.to_str` validates it once, so a
UTF-8 scalar stays whole, and bytes that are not UTF-8 fail `Malformed` at the first bad byte.
(It used to re-encode each byte as a Latin-1 scalar — `é`'s two bytes became two scalars, one
heap allocation per byte — and its ASCII branch swallowed a validation failure as `""`.)

<div class="ref-item" id="http-token_end"><a class="ref-name" href="#http-token_end">http.token_end</a></div>

```blood sig
pub fn http.token_end(rx: [u8], from: u64, to: u64) -> u64 requires from <= to && to <= rx.len ensures
```

The offset of the first byte of `rx[from..to]` that is not an HTTP `tchar`, or `to`.

<div class="ref-item" id="http-WireRequest-wire_len"><a class="ref-name" href="#http-WireRequest-wire_len">http.WireRequest.wire_len</a></div>

```blood sig
pub fn WireRequest.wire_len(req: WireRequest) -> u64
```

Includes transfer framing: the byte after this request starts the next one.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_ConnLimits">std.Eq for http.ConnLimits</code> <code id="http-Eq_for_Method">std.Eq for http.Method</code> <code id="http-Eq_for_Parsed">std.Eq for http.Parsed</code> <code id="http-Eq_for_Rejected">std.Eq for http.Rejected</code> <code id="http-Eq_for_RequestHead">std.Eq for http.RequestHead</code> <code id="http-Eq_for_WireRequest">std.Eq for http.WireRequest</code> <code id="http-Name_for_Method">std.Name for http.Method</code> <code id="http-Show_for_ConnLimits">std.Show for http.ConnLimits</code> <code id="http-Show_for_Method">std.Show for http.Method</code> <code id="http-Show_for_Parsed">std.Show for http.Parsed</code> <code id="http-Show_for_Rejected">std.Show for http.Rejected</code> <code id="http-Show_for_RequestHead">std.Show for http.RequestHead</code> <code id="http-Show_for_WireRequest">std.Show for http.WireRequest</code> <code id="http-Variants_for_Method">std.Variants for http.Method</code></p>


## pkg/http/internal/api.blood

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-internal-ParamMode"><a class="ref-name" href="#http-internal-ParamMode">http.internal.ParamMode</a></div>

```blood sig
pub enum ParamMode { Required, Optional, Wildcard }
```

Cardinality/wildcard shape of a contract parameter (makes optional wildcards unrepresentable).

<div class="ref-item" id="http-internal-PathMode"><a class="ref-name" href="#http-internal-PathMode">http.internal.PathMode</a></div>

```blood sig
pub enum PathMode { SegmentStrict, SegmentEncoded, Wildcard }
```

Decoding mode for a captured path parameter (wildcards never accept encoded slashes).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-internal-body_form"><a class="ref-name" href="#http-internal-body_form">http.internal.body_form</a></div>

```blood sig
pub fn body_form<Q: http.Query>(req: http.Request) -> Q fails { http.Answered }
```

Decodes `req`'s `application/x-www-form-urlencoded` body into `Q` (`400` ProblemDetails on error).

<div class="ref-item" id="http-internal-body_json"><a class="ref-name" href="#http-internal-body_json">http.internal.body_json</a></div>

```blood sig
pub fn body_json<T: std.Json>(req: http.Request) -> T fails { http.Answered }
```

Decodes `req`'s JSON request body into `T` (`422` ProblemDetails on invalid JSON).

<div class="ref-item" id="http-internal-body_raw_vec"><a class="ref-name" href="#http-internal-body_raw_vec">http.internal.body_raw_vec</a></div>

```blood sig
pub fn body_raw_vec(req: http.Request) -> Vec<u8>
```

Clones `req`'s raw request body bytes into an owned `Vec<u8>`.

<div class="ref-item" id="http-internal-client_body_form"><a class="ref-name" href="#http-internal-client_body_form">http.internal.client_body_form</a></div>

```blood sig
pub fn client_body_form<Q: http.Query>(move req: http.ClientRequest, value: Q) -> http.ClientRequest fails { http.ClientError }
```

Encodes `value` as an `application/x-www-form-urlencoded` body and sets the default
`Content-Type` when not already present.

<div class="ref-item" id="http-internal-client_body_json"><a class="ref-name" href="#http-internal-client_body_json">http.internal.client_body_json</a></div>

```blood sig
pub fn client_body_json<T: std.Json>(move req: http.ClientRequest, value: T) -> http.ClientRequest
```

Encodes `value` as JSON and attaches it as the request body via [`http.ClientRequest.with_json`](pkg-http.html#http-ClientRequest-with_json).

<div class="ref-item" id="http-internal-client_body_slice"><a class="ref-name" href="#http-internal-client_body_slice">http.internal.client_body_slice</a></div>

```blood sig
pub fn client_body_slice(move req: http.ClientRequest, data: [u8], default_content_type: str) -> http.ClientRequest fails { http.ClientError }
```

Copies `data` into an owned request body and sets `default_content_type` when not already
present.

<div class="ref-item" id="http-internal-client_body_vec"><a class="ref-name" href="#http-internal-client_body_vec">http.internal.client_body_vec</a></div>

```blood sig
pub fn client_body_vec(move req: http.ClientRequest, data: Vec<u8>, default_content_type: str) -> http.ClientRequest fails { http.ClientError }
```

Copies `data` into an owned request body and sets `default_content_type` when not already
present.

<div class="ref-item" id="http-internal-client_cookie_opt"><a class="ref-name" href="#http-internal-client_cookie_opt">http.internal.client_cookie_opt</a></div>

```blood sig
pub fn client_cookie_opt<T: http.ParamValue>(move req: http.ClientRequest, name: str, value: Option<T>) -> http.ClientRequest fails { http.ClientError }
```

Sets `name=value` in the request's `Cookie` header, replacing any existing entry with the
same case-sensitive name, when present, or returns `req` unchanged.

<div class="ref-item" id="http-internal-client_cookie_req"><a class="ref-name" href="#http-internal-client_cookie_req">http.internal.client_cookie_req</a></div>

```blood sig
pub fn client_cookie_req<T: http.ParamValue>(move req: http.ClientRequest, name: str, value: T) -> http.ClientRequest fails { http.ClientError }
```

Formats `value` with [`http.ParamValue`](pkg-http.html#http-ParamValue) and sets `name=value` in the request's
`Cookie` header, replacing any existing entry with the same case-sensitive name, mapping
invalid values to `http.ClientError.Request`.

<div class="ref-item" id="http-internal-client_header_opt"><a class="ref-name" href="#http-internal-client_header_opt">http.internal.client_header_opt</a></div>

```blood sig
pub fn client_header_opt<T: http.ParamValue>(move req: http.ClientRequest, name: str, value: Option<T>) -> http.ClientRequest fails { http.ClientError }
```

Sets request header `name` from `value` when present, or returns `req` unchanged.

<div class="ref-item" id="http-internal-client_header_req"><a class="ref-name" href="#http-internal-client_header_req">http.internal.client_header_req</a></div>

```blood sig
pub fn client_header_req<T: http.ParamValue>(move req: http.ClientRequest, name: str, value: T) -> http.ClientRequest fails { http.ClientError }
```

Formats `value` with [`http.ParamValue`](pkg-http.html#http-ParamValue) and sets request header `name`, mapping invalid
headers to `http.ClientError.Request`.

<div class="ref-item" id="http-internal-client_mount_base"><a class="ref-name" href="#http-internal-client_mount_base">http.internal.client_mount_base</a></div>

```blood sig
pub fn client_mount_base(base: str, mount_path: str) -> str
```

Joins a client base URL with a mounted child path using `client_join_base`. Callers supply
a base URL without `?` or `#`; `client_request` validates that when issuing a leaf request.

<div class="ref-item" id="http-internal-client_recv_bytes"><a class="ref-name" href="#http-internal-client_recv_bytes">http.internal.client_recv_bytes</a></div>

```blood sig
pub fn client_recv_bytes(move resp: http.ClientResponse) -> Vec<u8> fails { http.ClientError }
```

Requires a `2xx` status and moves out the raw response body bytes, wiping the URL and headers.

<div class="ref-item" id="http-internal-client_recv_empty"><a class="ref-name" href="#http-internal-client_recv_empty">http.internal.client_recv_empty</a></div>

```blood sig
pub fn client_recv_empty(move resp: http.ClientResponse) fails { http.ClientError }
```

Requires a `2xx` status and wipes the response URL, headers, and body.

<div class="ref-item" id="http-internal-client_recv_json"><a class="ref-name" href="#http-internal-client_recv_json">http.internal.client_recv_json</a></div>

```blood sig
pub fn client_recv_json<T: std.Json>(move resp: http.ClientResponse) -> T fails { http.ClientError }
```

Requires a `2xx` status, decodes the body as JSON into `T`, and wipes the response URL, headers, and body.

<div class="ref-item" id="http-internal-client_recv_text"><a class="ref-name" href="#http-internal-client_recv_text">http.internal.client_recv_text</a></div>

```blood sig
pub fn client_recv_text(move resp: http.ClientResponse) -> str fails { http.ClientError }
```

Requires a `2xx` status, decodes the body as UTF-8 text, and wipes the response URL, headers, and body.

<div class="ref-item" id="http-internal-client_recv_with_bytes"><a class="ref-name" href="#http-internal-client_recv_with_bytes">http.internal.client_recv_with_bytes</a></div>

```blood sig
pub fn client_recv_with_bytes(move resp: http.ClientResponse) -> http.With<Vec<u8>> fails { http.ClientError }
```

Requires a `2xx` status and returns a bytes [`http.With`](pkg-http.html#http-With) via [`http.With.from_client_bytes`](pkg-http.html#http-With-from_client_bytes).

<div class="ref-item" id="http-internal-client_recv_with_empty"><a class="ref-name" href="#http-internal-client_recv_with_empty">http.internal.client_recv_with_empty</a></div>

```blood sig
pub fn client_recv_with_empty(move resp: http.ClientResponse) -> http.With<()> fails { http.ClientError }
```

Requires a `2xx` status and returns a bodyless [`http.With`](pkg-http.html#http-With) carrying the status and headers,
wiping the URL and raw body bytes.

<div class="ref-item" id="http-internal-client_recv_with_json"><a class="ref-name" href="#http-internal-client_recv_with_json">http.internal.client_recv_with_json</a></div>

```blood sig
pub fn client_recv_with_json<T: std.Json>(move resp: http.ClientResponse) -> http.With<T> fails { http.ClientError }
```

Requires a `2xx` status and returns a JSON [`http.With`](pkg-http.html#http-With) via [`http.With.from_client_json`](pkg-http.html#http-With-from_client_json).

<div class="ref-item" id="http-internal-client_recv_with_text"><a class="ref-name" href="#http-internal-client_recv_with_text">http.internal.client_recv_with_text</a></div>

```blood sig
pub fn client_recv_with_text(move resp: http.ClientResponse) -> http.With<str> fails { http.ClientError }
```

Requires a `2xx` status and returns a text [`http.With`](pkg-http.html#http-With) via [`http.With.from_client_text`](pkg-http.html#http-With-from_client_text).

<div class="ref-item" id="http-internal-client_request"><a class="ref-name" href="#http-internal-client_request">http.internal.client_request</a></div>

```blood sig
pub fn client_request(method: http.Method, base: str, path_and_query: str) -> http.ClientRequest fails { http.ClientError }
```

Builds a [`http.ClientRequest`](pkg-http.html#http-ClientRequest) for `method` against `base` at `path_and_query`, failing
with `http.RequestError.InvalidUrl` when `base` contains a query or fragment.

<div class="ref-item" id="http-internal-client_send"><a class="ref-name" href="#http-internal-client_send">http.internal.client_send</a></div>

```blood sig
pub fn client_send(move req: http.ClientRequest) -> http.ClientResponse needs { http.Call } fails { http.ClientError }
```

Sends `req` through [`http.Call.execute`](pkg-http.html#http-Call-execute) and wipes the owned request.

<div class="ref-item" id="http-internal-cookie_opt"><a class="ref-name" href="#http-internal-cookie_opt">http.internal.cookie_opt</a></div>

```blood sig
pub fn cookie_opt<T: http.ParamValue>(req: http.Request, name: str) -> Option<T> fails { http.Answered }
```

Decodes an optional request cookie named `name` into `Option<T>`.

<div class="ref-item" id="http-internal-cookie_req"><a class="ref-name" href="#http-internal-cookie_req">http.internal.cookie_req</a></div>

```blood sig
pub fn cookie_req<T: http.ParamValue>(req: http.Request, name: str) -> T fails { http.Answered }
```

Decodes a required request cookie named `name` into `T`.

<div class="ref-item" id="http-internal-current_param_count"><a class="ref-name" href="#http-internal-current_param_count">http.internal.current_param_count</a></div>

```blood sig
pub fn current_param_count(b: http.RouterBuilder) -> u8 fails { http.RouteConflict }
```

Returns `b.current_param_count()?`.

<div class="ref-item" id="http-internal-error_response"><a class="ref-name" href="#http-internal-error_response">http.internal.error_response</a></div>

```blood sig
pub fn error_response<E: http.Status>(err: E) -> http.Response
```

Maps a handler error implementing `Status` to an RFC 9457 `application/problem+json` response.

<div class="ref-item" id="http-internal-header_opt"><a class="ref-name" href="#http-internal-header_opt">http.internal.header_opt</a></div>

```blood sig
pub fn header_opt<T: http.ParamValue>(req: http.Request, name: str) -> Option<T> fails { http.Answered }
```

Decodes an optional request header named `name` into `Option<T>`.

<div class="ref-item" id="http-internal-header_req"><a class="ref-name" href="#http-internal-header_req">http.internal.header_req</a></div>

```blood sig
pub fn header_req<T: http.ParamValue>(req: http.Request, name: str) -> T fails { http.Answered }
```

Decodes a required request header named `name` into `T`.

<div class="ref-item" id="http-internal-in_range"><a class="ref-name" href="#http-internal-in_range">http.internal.in_range</a></div>

```blood sig
pub fn in_range(id: u32, start: u32, end: u32) -> bool
```

Returns `true` when `id` falls in `[start, end)` and is not `NO_ROUTE`.

<div class="ref-item" id="http-internal-into_request"><a class="ref-name" href="#http-internal-into_request">http.internal.into_request</a></div>

```blood sig
pub fn into_request<R>(move at: http.At<R>) -> http.Request
```

Unwraps `at` into its owned `Request`.

<div class="ref-item" id="http-internal-join_path"><a class="ref-name" href="#http-internal-join_path">http.internal.join_path</a></div>

```blood sig
pub fn join_path(prefix: str, pattern: str) -> str
```

Joins `prefix` and `pattern`, normalizing `"/" + "/x"` -> `"/x"`, `"/api" + "/"` -> `"/api"`,
and `"/api/" + "/x"` -> `"/api/x"` (matching `RouterBuilder` prefix joining).

<div class="ref-item" id="http-internal-layout_mount"><a class="ref-name" href="#http-internal-layout_mount">http.internal.layout_mount</a></div>

```blood sig
pub fn layout_mount<R: http.ApiTable>(base_id: u32, param_offset: u8) -> (R, u32)
```

Delegates to `R.layout(base_id, param_offset)`.

<div class="ref-item" id="http-internal-make_contract"><a class="ref-name" href="#http-internal-make_contract">http.internal.make_contract</a></div>

```blood sig
pub fn make_contract<R: http.ApiTable>(move name: str, move prefix: str, move summary: str) -> http.ApiContract
```

Builds an `ApiContract` populated from `R.push_endpoints`.

<div class="ref-item" id="http-internal-make_endpoint"><a class="ref-name" href="#http-internal-make_endpoint">http.internal.make_endpoint</a></div>

```blood sig
pub fn make_endpoint(move operation: str, method: http.Method, move path: str, status: u16, move summary: str, is_public: bool, max_body: Option<u64>, route_kind: http.RouteKind, body_plan: http.BodyPlan, encoding: http.ParamEncoding, move params: Vec<http.ParamContract>, move response_type: str, move errors: Vec<str>) -> http.EndpointContract
```

Builds an `EndpointContract` entry.

<div class="ref-item" id="http-internal-make_param"><a class="ref-name" href="#http-internal-make_param">http.internal.make_param</a></div>

```blood sig
pub fn make_param(move name: str, move wire_name: str, location: http.ParamIn, move type_name: str, mode: ParamMode) -> http.ParamContract
```

Builds a `ParamContract` entry.

<div class="ref-item" id="http-internal-match_offset"><a class="ref-name" href="#http-internal-match_offset">http.internal.match_offset</a></div>

```blood sig
pub fn match_offset(id: u32, base_id: u32, leaf_count: u32) -> u32
```

Returns `id - base_id` when `id` falls in `[base_id, base_id + leaf_count)` (and is not
`NO_ROUTE`), else `NO_ROUTE`.

<div class="ref-item" id="http-internal-mount_endpoints"><a class="ref-name" href="#http-internal-mount_endpoints">http.internal.mount_endpoints</a></div>

```blood sig
pub fn mount_endpoints<R: http.ApiTable>(outer_prefix: str, mount_path: str, mut out: Vec<http.EndpointContract>)
```

Appends mounted child `R`'s endpoints under `join_path(outer_prefix, mount_path)`.

<div class="ref-item" id="http-internal-new_errors"><a class="ref-name" href="#http-internal-new_errors">http.internal.new_errors</a></div>

```blood sig
pub fn new_errors() -> Vec<str>
```

Creates an empty `Vec<str>`.

<div class="ref-item" id="http-internal-new_params"><a class="ref-name" href="#http-internal-new_params">http.internal.new_params</a></div>

```blood sig
pub fn new_params() -> Vec<http.ParamContract>
```

Creates an empty `Vec<ParamContract>`.

<div class="ref-item" id="http-internal-opt_u64"><a class="ref-name" href="#http-internal-opt_u64">http.internal.opt_u64</a></div>

```blood sig
pub fn opt_u64(present: bool, value: u64) -> Option<u64>
```

Returns `Some(value)` when `present` is `true`, else `None`.

<div class="ref-item" id="http-internal-path_param"><a class="ref-name" href="#http-internal-path_param">http.internal.path_param</a></div>

```blood sig
pub fn path_param<T: http.ParamValue>(req: http.Request, offset: u8, slot: u64, mode: PathMode) -> T from {} fails { http.Answered }
```

Decodes the captured path parameter at `offset + slot` into `T`.

<div class="ref-item" id="http-internal-push_endpoint"><a class="ref-name" href="#http-internal-push_endpoint">http.internal.push_endpoint</a></div>

```blood sig
pub fn push_endpoint(mut out: Vec<http.EndpointContract>, prefix: str, move ep: http.EndpointContract)
```

Joins `prefix` onto `ep.path` and appends `ep` to `out`.

<div class="ref-item" id="http-internal-push_error"><a class="ref-name" href="#http-internal-push_error">http.internal.push_error</a></div>

```blood sig
pub fn push_error(mut out: Vec<str>, move name: str)
```

Appends `name` to `out`.

<div class="ref-item" id="http-internal-push_param"><a class="ref-name" href="#http-internal-push_param">http.internal.push_param</a></div>

```blood sig
pub fn push_param(mut out: Vec<http.ParamContract>, move p: http.ParamContract)
```

Appends `p` to `out`.

<div class="ref-item" id="http-internal-query_opt"><a class="ref-name" href="#http-internal-query_opt">http.internal.query_opt</a></div>

```blood sig
pub fn query_opt<T: http.ParamValue>(pairs: [(str, str)], key: str, last_wins: bool) -> Option<T> fails { http.Answered }
```

Decodes an optional query parameter from `pairs`.

<div class="ref-item" id="http-internal-query_pairs"><a class="ref-name" href="#http-internal-query_pairs">http.internal.query_pairs</a></div>

```blood sig
pub fn query_pairs(req: http.Request) -> Vec<(str, str)> fails { http.Answered }
```

Parses `req.query()` once into decoded `(key, value)` pairs, failing with `400` on error.

<div class="ref-item" id="http-internal-query_req"><a class="ref-name" href="#http-internal-query_req">http.internal.query_req</a></div>

```blood sig
pub fn query_req<T: http.ParamValue>(pairs: [(str, str)], key: str, last_wins: bool) -> T fails { http.Answered }
```

Decodes a required query parameter from `pairs`.

<div class="ref-item" id="http-internal-query_struct"><a class="ref-name" href="#http-internal-query_struct">http.internal.query_struct</a></div>

```blood sig
pub fn query_struct<Q: http.Query>(pairs: [(str, str)]) -> Q fails { http.Answered }
```

Decodes an embedded `@derive(http.Query)` struct from `pairs`.

<div class="ref-item" id="http-internal-query_vec"><a class="ref-name" href="#http-internal-query_vec">http.internal.query_vec</a></div>

```blood sig
pub fn query_vec<T: http.ParamValue>(pairs: [(str, str)], key: str) -> Vec<T> fails { http.Answered }
```

Decodes a repeated query parameter from `pairs`.

<div class="ref-item" id="http-internal-register_leaf"><a class="ref-name" href="#http-internal-register_leaf">http.internal.register_leaf</a></div>

```blood sig
pub fn register_leaf(mut b: http.RouterBuilder, method: http.Method, pattern: str, id: u32, route_kind: http.RouteKind, encoding: http.ParamEncoding, max_body: Option<u64>, body_plan: http.BodyPlan) -> u32 fails { http.RouteConflict }
```

Registers one leaf route at `id` and returns `id + 1` (failing if `id == NO_ROUTE`).
Leaves `RoutePolicy.max_body` as `None` for `Spool` and `Worker` so `policy_buffered_max_body`
continues clamping their `max_bytes` against `Config.max_body` while those routes buffer in RAM.
Rejects `BodyPlan.Pipe` paired with an explicit `max_body` (`Pipe` does not accept a body cap).

<div class="ref-item" id="http-internal-register_mount"><a class="ref-name" href="#http-internal-register_mount">http.internal.register_mount</a></div>

```blood sig
pub fn register_mount<R: http.ApiTable>(mut b: http.RouterBuilder, prefix: str, base_id: u32) -> (R, u32) fails { http.RouteConflict }
```

Pushes `prefix`, registers `R` starting at `base_id`, and pops `prefix` on every exit path.

<div class="ref-item" id="http-internal-req_body_bytes"><a class="ref-name" href="#http-internal-req_body_bytes">http.internal.req_body_bytes</a></div>

```blood sig
pub fn req_body_bytes(req: http.Request) -> [u8] from { req }
```

Returns `req.body_bytes()`.

<div class="ref-item" id="http-internal-req_head"><a class="ref-name" href="#http-internal-req_head">http.internal.req_head</a></div>

```blood sig
pub fn req_head(req: http.Request) -> http.RequestHead
```

Returns `req.head`.

<div class="ref-item" id="http-internal-require_zero_params"><a class="ref-name" href="#http-internal-require_zero_params">http.internal.require_zero_params</a></div>

```blood sig
pub fn require_zero_params(b: http.RouterBuilder) fails { http.RouteConflict }
```

Fails closed with `RouteConflict.InvalidPattern` when `b` carries a parameterized prefix
(used by standalone `{T}.App.routes`, whose `{T}.App.handle` assumes `param_offset == 0`).

<div class="ref-item" id="http-internal-response_bytes"><a class="ref-name" href="#http-internal-response_bytes">http.internal.response_bytes</a></div>

```blood sig
pub fn response_bytes(status: u16, move bytes: Vec<u8>) -> http.Response
```

Builds a binary `Response` with `status`.

<div class="ref-item" id="http-internal-response_empty"><a class="ref-name" href="#http-internal-response_empty">http.internal.response_empty</a></div>

```blood sig
pub fn response_empty(status: u16) -> http.Response
```

Builds an empty `Response` with `status`.

<div class="ref-item" id="http-internal-response_json"><a class="ref-name" href="#http-internal-response_json">http.internal.response_json</a></div>

```blood sig
pub fn response_json<T: std.Json>(status: u16, value: T) -> http.Response
```

Builds an `application/json` `Response` with `status`.

<div class="ref-item" id="http-internal-response_text"><a class="ref-name" href="#http-internal-response_text">http.internal.response_text</a></div>

```blood sig
pub fn response_text(status: u16, move text: str) -> http.Response
```

Builds a `text/plain` `Response` with `status`.

<div class="ref-item" id="http-internal-swap_table"><a class="ref-name" href="#http-internal-swap_table">http.internal.swap_table</a></div>

```blood sig
pub fn swap_table<R: http.ApiTable>(mut slot: R) -> R
```

Swaps an affine `ApiTable` out of `slot` (replacing it with a zero-alloc default layout) so it
can be moved into a child `At` cursor and restored after the mount handler returns.

<div class="ref-item" id="http-internal-take_at"><a class="ref-name" href="#http-internal-take_at">http.internal.take_at</a></div>

```blood sig
pub fn take_at<R>(mut req: http.Request, move table: R) -> http.At<R>
```

Moves `req` (preserving its `rx` buffer) into an `At` cursor, leaving a zero-capacity dummy in `req`.

<div class="ref-item" id="http-internal-u32_sat_add"><a class="ref-name" href="#http-internal-u32_sat_add">http.internal.u32_sat_add</a></div>

```blood sig
pub fn u32_sat_add(a: u32, b: u32) -> u32
```

Saturating `u32` addition capped at `NO_ROUTE` (`u32.MAX`).

<div class="ref-item" id="http-internal-u8_sat_add"><a class="ref-name" href="#http-internal-u8_sat_add">http.internal.u8_sat_add</a></div>

```blood sig
pub fn u8_sat_add(a: u8, b: u8) -> u8
```

Saturating `u8` addition capped at `255`.

<div class="ref-item" id="http-internal-unmatched"><a class="ref-name" href="#http-internal-unmatched">http.internal.unmatched</a></div>

```blood sig
pub fn unmatched(req: http.Request) -> http.Response
```

Returns the canonical `404` or `405` (with `Allow`) `Response` for an unmatched `req`.

<div class="ref-item" id="http-internal-unpack_at"><a class="ref-name" href="#http-internal-unpack_at">http.internal.unpack_at</a></div>

```blood sig
pub fn unpack_at<R>(move at: http.At<R>) -> (http.Request, R)
```

Unpacks `at` into `(req, table)` so callers can restore both `rx` and affine mount tables.

<div class="ref-item" id="http-internal-url_append_query"><a class="ref-name" href="#http-internal-url_append_query">http.internal.url_append_query</a></div>

```blood sig
pub fn url_append_query(mut out: str, query: str)
```

Appends `?` followed by a bare encoded `query` string onto `out` when `query` is non-empty.

<div class="ref-item" id="http-internal-url_join"><a class="ref-name" href="#http-internal-url_join">http.internal.url_join</a></div>

```blood sig
pub fn url_join(prefix: str, rendered_path: str) -> str
```

Joins `prefix` and `rendered_path` (without query string), collapsing leading slashes so empty
leading captures never emit a protocol-relative `//...` URL.

<div class="ref-item" id="http-internal-url_join_mount"><a class="ref-name" href="#http-internal-url_join_mount">http.internal.url_join_mount</a></div>

```blood sig
pub fn url_join_mount(base: str, rest: str) -> str
```

Joins a rendered mount prefix `base` with a child's relative target `rest` (preserving any `?query`
or `#fragment` suffix on `rest`).

<div class="ref-item" id="http-internal-url_lit"><a class="ref-name" href="#http-internal-url_lit">http.internal.url_lit</a></div>

```blood sig
pub fn url_lit(mut out: str, text: str)
```

Appends literal path text `text` to `out`.

<div class="ref-item" id="http-internal-url_new"><a class="ref-name" href="#http-internal-url_new">http.internal.url_new</a></div>

```blood sig
pub fn url_new() -> str
```

Returns an empty URL accumulator.

<div class="ref-item" id="http-internal-url_param"><a class="ref-name" href="#http-internal-url_param">http.internal.url_param</a></div>

```blood sig
pub fn url_param<T: http.ParamValue>(mut out: str, value: T)
```

Formats `value` via `ParamValue` and RFC 3986 percent-encodes it as a single path segment
(also encoding bare `.` and `..` as `%2E` and `%2E%2E`).

<div class="ref-item" id="http-internal-url_query_struct"><a class="ref-name" href="#http-internal-url_query_struct">http.internal.url_query_struct</a></div>

```blood sig
pub fn url_query_struct<Q: http.Query>(value: Q, mut out: str, mut has_any: bool)
```

Appends a `@derive(http.Query)` struct's bare encoded parameters onto `out` (without a leading `?`).

<div class="ref-item" id="http-internal-url_wildcard"><a class="ref-name" href="#http-internal-url_wildcard">http.internal.url_wildcard</a></div>

```blood sig
pub fn url_wildcard<T: http.ParamValue>(mut out: str, value: T)
```

Formats a terminal `*wildcard` parameter, preserving `/` separators while percent-encoding each
segment (including `.` and `..`) and collapsing consecutive/leading slashes so a root catch-all
never emits a protocol-relative `//...` URL.

<div class="ref-item" id="http-internal-with_bytes"><a class="ref-name" href="#http-internal-with_bytes">http.internal.with_bytes</a></div>

```blood sig
pub fn with_bytes(move w: http.With<Vec<u8>>) -> http.Response
```

Converts a binary `With` into a `Response`, mapping `InvalidHeader` to `500`.

<div class="ref-item" id="http-internal-with_empty"><a class="ref-name" href="#http-internal-with_empty">http.internal.with_empty</a></div>

```blood sig
pub fn with_empty<T>(move w: http.With<T>) -> http.Response
```

Converts a bodyless `With` into a `Response`, mapping `InvalidHeader` to `500`.

<div class="ref-item" id="http-internal-with_json"><a class="ref-name" href="#http-internal-with_json">http.internal.with_json</a></div>

```blood sig
pub fn with_json<T: std.Json>(move w: http.With<T>) -> http.Response
```

Converts a JSON `With` into a `Response`, mapping `InvalidHeader` to `500`.

<div class="ref-item" id="http-internal-with_text"><a class="ref-name" href="#http-internal-with_text">http.internal.with_text</a></div>

```blood sig
pub fn with_text(move w: http.With<str>) -> http.Response
```

Converts a text `With` into a `Response`, mapping `InvalidHeader` to `500`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-internal-Eq_for_ParamMode">Eq for http.internal.ParamMode</code> <code id="http-internal-Eq_for_PathMode">Eq for http.internal.PathMode</code></p>


## pkg/http/server/app_service.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="http-ConnHandler"><a class="ref-name" href="#http-ConnHandler">http.ConnHandler</a></div>

```blood sig
pub service ConnHandler
```

Service-based low-level HTTP/1.1 connection handler: mirrors `Handler` so a layer can declare
its own `needs` while keeping `trait Handler` strictly pure.

<div class="ref-item" id="http-HeadGate"><a class="ref-name" href="#http-HeadGate">http.HeadGate</a></div>

```blood sig
pub service HeadGate
```

Optional pre-body head-gating service paired with `App` via `received_service_gated` and
`Reactor.dispatch_service_gated`. `req` already carries its matched `route_id`, `params`,
`route_pattern()`, `head`, and `rx` (with an empty `body_span`).

<div class="ref-item" id="http-StreamApp"><a class="ref-name" href="#http-StreamApp">http.StreamApp</a></div>

```blood sig
pub service StreamApp
```

Service-based streaming/upgrade counterpart of `App` (mirroring `StreamHandler` so layers
declare their own `needs` while keeping traits pure). Supports ordinary buffered replies, live
SSE streams, and `101 Switching Protocols` upgrade detach over `Reactor.dispatch_stream_service`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-HeadVerdict"><a class="ref-name" href="#http-HeadVerdict">http.HeadVerdict</a></div>

```blood sig
pub enum HeadVerdict { Proceed, ContinueThenProceed, Reply (Response) }
```

Pre-body gate decision returned by `HeadGate.check_head` and `StreamApp.check_head` once a
complete request head is parsed and matched against the router.

- `Proceed`: Accept the head and read the body without emitting `100 Continue`.
- `ContinueThenProceed`: Accept the head and emit `HTTP/1.1 100 Continue\r\n\r\n` if the peer sent `Expect: 100-continue` and body bytes are still awaited (RFC 9110 §10.1.1).
- `Reply (Response)`: Reject or answer immediately without reading the body or emitting `100 Continue`, writing the `2xx`–`5xx` response with `Connection: close` and dropping unread bytes. Interim `1xx` responses are dropped and close the connection.

<p class="ref-kind">Service operations</p>

<div class="ref-item" id="http-ConnHandler-check_head"><a class="ref-name" href="#http-ConnHandler-check_head">http.ConnHandler.check_head</a></div>

```blood sig
fn http.ConnHandler.check_head(head: RequestHead, rx: [u8], date: [u8], mut tx: std.bytes.Bytes) -> bool
```

Validates a complete request head in `rx` before its body is buffered. Return `true` to
accept, or write a refusal response with `Connection: close` into `tx` and return `false`.

<div class="ref-item" id="http-ConnHandler-handle"><a class="ref-name" href="#http-ConnHandler-handle">http.ConnHandler.handle</a></div>

```blood sig
fn http.ConnHandler.handle(req: WireRequest, rx: [u8], date: [u8], close: bool, mut tx: std.bytes.Bytes)
```

Writes the full HTTP response for `req` into `tx`; emit `Connection: close` when `close`.

<div class="ref-item" id="http-HeadGate-check_head"><a class="ref-name" href="#http-HeadGate-check_head">http.HeadGate.check_head</a></div>

```blood sig
fn http.HeadGate.check_head(req: Request) -> HeadVerdict
```

<div class="ref-item" id="http-StreamApp-check_head"><a class="ref-name" href="#http-StreamApp-check_head">http.StreamApp.check_head</a></div>

```blood sig
fn http.StreamApp.check_head(req: Request) -> HeadVerdict
```

Validates a complete, matched request head once before its body is buffered.

<div class="ref-item" id="http-StreamApp-handle"><a class="ref-name" href="#http-StreamApp-handle">http.StreamApp.handle</a></div>

```blood sig
fn http.StreamApp.handle(id: ConnId, mut req: Request, date: [u8], close: bool, mut tx: std.bytes.Bytes) -> StreamAction
```

Handles one completed, matched request on `id`, writing its response into `tx` and choosing
a `StreamAction`. `req` is borrowed mutably so `req.rx` is reused across requests.

<div class="ref-item" id="http-StreamApp-on_stream_close"><a class="ref-name" href="#http-StreamApp-on_stream_close">http.StreamApp.on_stream_close</a></div>

```blood sig
fn http.StreamApp.on_stream_close(id: ConnId, reason: StreamCloseReason)
```

Invoked once when a live SSE stream closes.

<div class="ref-item" id="http-StreamApp-on_upgrade_detach"><a class="ref-name" href="#http-StreamApp-on_upgrade_detach">http.StreamApp.on_upgrade_detach</a></div>

```blood sig
fn http.StreamApp.on_upgrade_detach(move detached: DetachedConn)
```

Invoked once after a `101 Switching Protocols` response finishes flushing and `detached`
has been unregistered from the reactor.

<div class="ref-item" id="http-StreamApp-routes"><a class="ref-name" href="#http-StreamApp-routes">http.StreamApp.routes</a></div>

```blood sig
fn http.StreamApp.routes(mut b: RouterBuilder) fails { RouteConflict }
```

Registers this application's routes into `b`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-compile_stream_app"><a class="ref-name" href="#http-compile_stream_app">http.compile_stream_app</a></div>

```blood sig
pub fn compile_stream_app() -> Router needs { StreamApp } fails { RouteConflict }
```

Collects routes from the provided `StreamApp` and compiles them into an immutable `Router`.

<div class="ref-item" id="http-HeadVerdict-for_head"><a class="ref-name" href="#http-HeadVerdict-for_head">http.HeadVerdict.for_head</a></div>

```blood sig
pub fn HeadVerdict.for_head(head: RequestHead) -> HeadVerdict
```

Default acceptance verdict for `head`: `HeadVerdict.ContinueThenProceed` when `head` carries
`Expect: 100-continue` (HTTP/1.1+), otherwise `HeadVerdict.Proceed`.

<div class="ref-item" id="http-Reactor-dispatch_handler_service"><a class="ref-name" href="#http-Reactor-dispatch_handler_service">http.Reactor.dispatch_handler_service</a></div>

```blood sig
pub fn Reactor.dispatch_handler_service<T: Transport>(mut r: Reactor, mut t: T, now: Now) needs { ConnHandler, std.sys.Poll } fails { std.sys.IoError }
```

Service-based counterpart of `Reactor.dispatch_with`, driving `ConnHandler`.

<div class="ref-item" id="http-Reactor-dispatch_handler_service_sockets"><a class="ref-name" href="#http-Reactor-dispatch_handler_service_sockets">http.Reactor.dispatch_handler_service_sockets</a></div>

```blood sig
pub fn Reactor.dispatch_handler_service_sockets(mut r: Reactor, t: SocketTransport, now: Now) needs { ConnHandler, std.sys.Net, std.sys.Poll } fails { std.sys.IoError }
```

Like `Reactor.dispatch_handler_service`, using `SocketTransport`.

<div class="ref-item" id="http-Reactor-dispatch_service"><a class="ref-name" href="#http-Reactor-dispatch_service">http.Reactor.dispatch_service</a></div>

```blood sig
pub fn Reactor.dispatch_service<T: Transport>(mut r: Reactor, mut t: T, router: Router, now: Now) needs { App, std.sys.Poll } fails { std.sys.IoError }
```

Accepts waiting connections, reads and answers ready connections via `App`, flushes
pipelined responses, and runs due timers.

<div class="ref-item" id="http-Reactor-dispatch_service_gated"><a class="ref-name" href="#http-Reactor-dispatch_service_gated">http.Reactor.dispatch_service_gated</a></div>

```blood sig
pub fn Reactor.dispatch_service_gated<T: Transport>(mut r: Reactor, mut t: T, router: Router, now: Now) needs { App, HeadGate, std.sys.Poll } fails { std.sys.IoError }
```

Like `Reactor.dispatch_service`, gating each request head through `HeadGate`.

<div class="ref-item" id="http-Reactor-dispatch_service_gated_sockets"><a class="ref-name" href="#http-Reactor-dispatch_service_gated_sockets">http.Reactor.dispatch_service_gated_sockets</a></div>

```blood sig
pub fn Reactor.dispatch_service_gated_sockets(mut r: Reactor, t: SocketTransport, router: Router, now: Now) needs { App, HeadGate, std.sys.Net, std.sys.Poll } fails { std.sys.IoError }
```

Like `Reactor.dispatch_service_gated`, using `SocketTransport`.

<div class="ref-item" id="http-Reactor-dispatch_service_sockets"><a class="ref-name" href="#http-Reactor-dispatch_service_sockets">http.Reactor.dispatch_service_sockets</a></div>

```blood sig
pub fn Reactor.dispatch_service_sockets(mut r: Reactor, t: SocketTransport, router: Router, now: Now) needs { App, std.sys.Net, std.sys.Poll } fails { std.sys.IoError }
```

Like `Reactor.dispatch_service`, using `SocketTransport`.

<div class="ref-item" id="http-Reactor-dispatch_stream_service"><a class="ref-name" href="#http-Reactor-dispatch_stream_service">http.Reactor.dispatch_stream_service</a></div>

```blood sig
pub fn Reactor.dispatch_stream_service<T: Transport>(mut r: Reactor, mut t: T, router: Router, now: Now) needs { StreamApp, std.sys.Poll } fails { std.sys.IoError }
```

Service-based counterpart of `Reactor.dispatch_stream`, driving `StreamApp` against a
compiled `Router` and delivering stream-close and upgrade-detach notifications before return.

<div class="ref-item" id="http-Reactor-dispatch_stream_service_sockets"><a class="ref-name" href="#http-Reactor-dispatch_stream_service_sockets">http.Reactor.dispatch_stream_service_sockets</a></div>

```blood sig
pub fn Reactor.dispatch_stream_service_sockets(mut r: Reactor, t: SocketTransport, router: Router, now: Now) needs { StreamApp, std.sys.Net, std.sys.Poll } fails { std.sys.IoError }
```

Like `Reactor.dispatch_stream_service`, using `SocketTransport`.

<div class="ref-item" id="http-received_handler_service"><a class="ref-name" href="#http-received_handler_service">http.received_handler_service</a></div>

```blood sig
pub fn received_handler_service(mut c: Conn, config: Config, now: Now) needs { ConnHandler }
```

Service-based counterpart of `received_with`, driving `ConnHandler` with pre-body head gating.

<div class="ref-item" id="http-received_handler_service_closing"><a class="ref-name" href="#http-received_handler_service_closing">http.received_handler_service_closing</a></div>

```blood sig
pub fn received_handler_service_closing(mut c: Conn, config: Config, now: Now) needs { ConnHandler }
```

Service-based counterpart of `received_with_closing`, forcing `Connection: close` during drain.

<div class="ref-item" id="http-received_service"><a class="ref-name" href="#http-received_service">http.received_service</a></div>

```blood sig
pub fn received_service(mut c: Conn, router: Router, config: Config, now: Now) needs { App }
```

Answers every complete request in `c.rx[c.at..]` (up to `PIPE_CAP`) through `router` and the
provided `App`, leaving response bytes in `c.tx` and updating phase. Matches each parsed
target via `Router.match_target_bytes` (answering `OPTIONS *` with `204 No Content` plus
`Allow`, and closing invalid targets with `400`) and enforces any matched route's
`PolicySummary.max_body` (`.Some(n)` overrides `Config.max_body`, including `0`, rejecting
oversized bodies with `413` and `Connection: close` before `check_head` / `100 Continue`;
`.None` inherits `Config.max_body`).

<div class="ref-item" id="http-received_service_closing"><a class="ref-name" href="#http-received_service_closing">http.received_service_closing</a></div>

```blood sig
pub fn received_service_closing(mut c: Conn, router: Router, config: Config, now: Now) needs { App }
```

Like `received_service`, forcing `Connection: close` on the wire (RFC 9112) during graceful
drain.

<div class="ref-item" id="http-received_service_gated"><a class="ref-name" href="#http-received_service_gated">http.received_service_gated</a></div>

```blood sig
pub fn received_service_gated(mut c: Conn, router: Router, config: Config, now: Now) needs { App, HeadGate }
```

Like `received_service`, gating each parsed, matched request head through `HeadGate`
before its body is buffered.

<div class="ref-item" id="http-received_service_gated_closing"><a class="ref-name" href="#http-received_service_gated_closing">http.received_service_gated_closing</a></div>

```blood sig
pub fn received_service_gated_closing(mut c: Conn, router: Router, config: Config, now: Now) needs { App, HeadGate }
```

Like `received_service_gated`, forcing `Connection: close` on the wire during drain.

<div class="ref-item" id="http-response_service"><a class="ref-name" href="#http-response_service">http.response_service</a></div>

```blood sig
pub fn response_service(router: Router, mut req: Request, date: [u8], mut tx: std.bytes.Bytes) -> bool needs { App }
```

Writes the answer to `req` into `tx` through `router` and the provided `App`: refuses
`CONNECT` with `501` and `Connection: close`, runs `Router.match_target_bytes` to answer
`OPTIONS *` with bodyless `204 No Content` and `Allow` (RFC 9110 §9.3.7) and reject invalid
targets (`BadTarget`) with `400` and `Connection: close`, enforces any matched route's
effective `PolicySummary.max_body` / `PolicySummary.body_plan` cap with `413` and
`Connection: close` before invoking `App.handle`,
delegates routing and stale-field clearing to `dispatch`, and suppresses the body on `HEAD`
while keeping `Content-Length` accurate. Returns whether this response closes the connection
(RFC 9112 §9.6); interim `1xx` answers return `true` without emitting `Connection: close`
(RFC 9110 §15.2).

<div class="ref-item" id="http-RouterBuilder-add_endpoint"><a class="ref-name" href="#http-RouterBuilder-add_endpoint">http.RouterBuilder.add_endpoint</a></div>

```blood sig
pub fn RouterBuilder.add_endpoint(mut b: RouterBuilder, endpoint: Endpoint, id: u32, route_kind: RouteKind = RouteKind.Reply) fails { RouteConflict }
```

Registers `endpoint` on `b` under `id` via `RouterBuilder.add`, forwarding
`endpoint.max_body` into the compiled route's `PolicySummary`. `route_kind` defaults to
`RouteKind.Reply` (so `GET` implicitly answers and advertises `HEAD`); pass an explicit kind
such as `RouteKind.Sse` or `RouteKind.Upgrade` inside `StreamApp.routes`. `id` must be unique
across the router, even for a different method or path; uniqueness is checked only by
`RouterBuilder.compile`, failing with `RouteConflict.DuplicateRouteId`.

<div class="ref-item" id="http-serve"><a class="ref-name" href="#http-serve">http.serve</a></div>

```blood sig
pub fn serve(port: u16) needs { App, std.sys.Net, std.sys.Poll, std.sys.Clock } fails { std.sys.IoError, RouteConflict }
```

Listens on `127.0.0.1:port` and serves the provided `App` with default `ServeOptions`.
Compiles the app's `Router` via `compile_app` before binding the socket.

<div class="ref-item" id="http-serve_on"><a class="ref-name" href="#http-serve_on">http.serve_on</a></div>

```blood sig
pub fn serve_on(listener: std.os.Fd, options: ServeOptions, on_tick: |u64| -> TickAction) needs { App, std.sys.Net, std.sys.Poll, std.sys.Clock } fails { std.sys.IoError, RouteConflict }
```

Serves the provided `App` on caller-owned `listener` under `options`, invoking `on_tick` once
per `options.tick_ms` (or once per reactor turn when `None`) and draining for
`options.drain_ms` when `on_tick` returns `TickAction.Stop`. `listener` remains owned by the
caller (never closed here); `options.addr` is ignored.

On Linux, when [`std.sys.Net.native_fd`](std-sys.html#std-sys-Net-native_fd) returns `Some` and [`std.sys.Poll.open`](std-sys.html#std-sys-Poll-open) returns a
kernel-backed queue ([`std.sys.Poller.is_system`](std-sys.html#std-sys-Poller-is_system)), this uses `try_serve_router_uring` and
falls back to the `Poll` `Reactor` if `io_uring` is unavailable. Virtual `Net` layers and
mock `Poll` layers backed by [`std.sys.test_poller`](std-sys.html#std-sys-test_poller) stay on `Poll` (wrapper layers that
delegate `Poll.open` to [`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live) return a system queue and are treated as
`Poll.Live`).

<div class="ref-item" id="http-serve_on_signals"><a class="ref-name" href="#http-serve_on_signals">http.serve_on_signals</a></div>

```blood sig
pub fn serve_on_signals(listener: std.os.Fd, signals: std.sys.SignalWatcher, options: ServeOptions, on_tick: |u64| -> TickAction) needs { App, std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Signals } fails { std.sys.IoError, RouteConflict }
```

Serves like `serve_on`, draining as soon as `signals` delivers a signal or `on_tick` returns
`TickAction.Stop`. Reuses `SignalCycle` for poll registration, no-fd wait capping, and
drain transitions. `listener` and `signals` remain owned by the caller.

<div class="ref-item" id="http-serve_with"><a class="ref-name" href="#http-serve_with">http.serve_with</a></div>

```blood sig
pub fn serve_with(port: u16, options: ServeOptions, on_tick: |u64| -> TickAction) needs { App, std.sys.Net, std.sys.Poll, std.sys.Clock } fails { std.sys.IoError, RouteConflict }
```

Listens on `options.addr:port` (default `LOOPBACK`; use `ANY_ADDR` for every interface)
and serves the provided `App` through `serve_on`, invoking `on_tick` per
`options.tick_ms`. Compiles the app's `Router` before binding the socket.


## pkg/http/server/duplex.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-Duplex"><a class="ref-name" href="#http-Duplex">http.Duplex</a></div>

```blood sig
pub linear struct Duplex
```

Must-consume bidirectional stream over a cleartext socket or TLS 1.3 [`tls.io.Stream`](pkg-tls.html#tls-io-Stream) plus any
preserved unread leading bytes.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-DuplexError"><a class="ref-name" href="#http-DuplexError">http.DuplexError</a></div>

```blood sig
pub enum DuplexError { Io { error: std.sys.IoError }, Tls { error: tls.Error } }
```

Transport or TLS error reported by a `Duplex` operation.

- `Io { error: std.sys.IoError }`: Underlying socket I/O error.
- `Tls { error: tls.Error }`: Underlying TLS 1.3 protocol or record I/O error.

<div class="ref-item" id="http-DuplexFlow"><a class="ref-name" href="#http-DuplexFlow">http.DuplexFlow</a></div>

```blood sig
pub enum DuplexFlow { Moved { n: u64 }, Blocked, Ended, Failed { error: DuplexError } }
```

Non-blocking result of a single `Duplex.read` or `Duplex.write` call.

- `Moved { n: u64 }`: Transferred `n` bytes (or `0` when called with a zero-length read/write).
- `Blocked`: Socket would block (`EAGAIN`/`EINTR`); wait for poll readiness and retry.
- `Ended`: Peer reached clean EOF (or returned `0` bytes on a non-empty write).
- `Failed { error: DuplexError }`: Fatal socket or TLS error.

<div class="ref-item" id="http-DuplexFlush"><a class="ref-name" href="#http-DuplexFlush">http.DuplexFlush</a></div>

```blood sig
pub enum DuplexFlush { Done, Pending, Failed { error: tls.Error } }
```

Non-blocking result of `Duplex.flush`.

- `Done`: All queued ciphertext (or cleartext) bytes have been written to the socket.
- `Pending`: Ciphertext remains queued; wait for `.Writable` readiness and call `Duplex.flush` again.
- `Failed { error: tls.Error }`: Fatal TLS error while flushing queued bytes.

<div class="ref-item" id="http-DuplexShutdown"><a class="ref-name" href="#http-DuplexShutdown">http.DuplexShutdown</a></div>

```blood sig
pub linear enum DuplexShutdown { Plain { duplex: Duplex }, TlsDone, TlsPending { closing: tls.io.Closing }, PlainFailed { duplex: Duplex, error: std.sys.IoError }, TlsFailed { error: tls.Error } }
```

Must-consume outcome of initiating a write-side half-close via `Duplex.shutdown_write`.

- `Plain { duplex: Duplex }`: Cleartext write side is shut down; keep reading from `duplex` until peer EOF, then close it.
- `TlsDone`: TLS `close_notify` alert was fully sent and the underlying TLS socket has been closed.
- `TlsPending { closing: tls.io.Closing }`: TLS `close_notify` alert is queued; finish or close `closing` via `tls.io.Closing`.
- `PlainFailed { duplex: Duplex, error: std.sys.IoError }`: Cleartext `shutdown_write` failed; `duplex` remains open and must still be closed.
- `TlsFailed { error: tls.Error }`: TLS `close_notify` failed and the underlying TLS socket has been closed.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-Duplex-alpn"><a class="ref-name" href="#http-Duplex-alpn">http.Duplex.alpn</a></div>

```blood sig
pub fn Duplex.alpn(d: Duplex) -> Option<str>
```

Negotiated ALPN protocol for a TLS-backed stream, or `None` for cleartext or when omitted.

<div class="ref-item" id="http-Duplex-buffered_len"><a class="ref-name" href="#http-Duplex-buffered_len">http.Duplex.buffered_len</a></div>

```blood sig
pub fn Duplex.buffered_len(d: Duplex) -> u64
```

Number of unread bytes currently buffered ahead of the underlying socket or TLS stream.

<div class="ref-item" id="http-Duplex-buffered_view"><a class="ref-name" href="#http-Duplex-buffered_view">http.Duplex.buffered_view</a></div>

```blood sig
pub fn Duplex.buffered_view(d: Duplex) -> [u8] from { d }
```

Borrows unread bytes currently buffered ahead of the underlying socket or TLS stream.

<div class="ref-item" id="http-Duplex-close"><a class="ref-name" href="#http-Duplex-close">http.Duplex.close</a></div>

```blood sig
pub fn Duplex.close(move d: Duplex) needs { std.sys.Net }
```

Closes `d`'s underlying socket or TLS stream (infallible, suitable for `defer`; zeroizes any
unread buffered TLS plaintext).

<div class="ref-item" id="http-Duplex-fd"><a class="ref-name" href="#http-Duplex-fd">http.Duplex.fd</a></div>

```blood sig
pub fn Duplex.fd(d: Duplex) -> i32
```

Non-owning raw descriptor number of `d` (for registering on a `Poller` while `d` stays alive).
Matches `DetachedConn.fd`.

<div class="ref-item" id="http-Duplex-flush"><a class="ref-name" href="#http-Duplex-flush">http.Duplex.flush</a></div>

```blood sig
pub fn Duplex.flush(move d: Duplex) -> (Duplex, DuplexFlush) needs { std.sys.Net }
```

Flushes any queued outbound TLS ciphertext on `d`. Always returns `DuplexFlush.Done` for
cleartext streams.

<div class="ref-item" id="http-Duplex-from_detached"><a class="ref-name" href="#http-Duplex-from_detached">http.Duplex.from_detached</a></div>

```blood sig
pub fn Duplex.from_detached(move d: DetachedConn) -> Duplex
```

Wraps a detached `SocketTransport` connection and its preserved unread trailing bytes.

The caller must ensure `d` originated from `SocketTransport` (matching `DetachedConn.into_fd`);
custom `Transport` integrations should unpack `d` via `DetachedConn.into_raw` instead.

<div class="ref-item" id="http-Duplex-from_fd"><a class="ref-name" href="#http-Duplex-from_fd">http.Duplex.from_fd</a></div>

```blood sig
pub fn Duplex.from_fd(id: ConnId, move fd: std.os.Fd, move buffered: std.bytes.Bytes) -> Duplex
```

Wraps an owned cleartext socket `fd` (tagged with `id`) and any already-buffered unread bytes.

<div class="ref-item" id="http-Duplex-from_tls"><a class="ref-name" href="#http-Duplex-from_tls">http.Duplex.from_tls</a></div>

```blood sig
pub fn Duplex.from_tls(id: ConnId, move stream: tls.io.Stream, move buffered: std.bytes.Bytes) -> Duplex
```

Wraps an established TLS 1.3 `stream` (tagged with `id`) and any already-buffered plaintext bytes.

<div class="ref-item" id="http-Duplex-id"><a class="ref-name" href="#http-Duplex-id">http.Duplex.id</a></div>

```blood sig
pub fn Duplex.id(d: Duplex) -> ConnId
```

Connection identifier associated with `d`.

<div class="ref-item" id="http-Duplex-into_fd"><a class="ref-name" href="#http-Duplex-into_fd">http.Duplex.into_fd</a></div>

```blood sig
pub fn Duplex.into_fd(move d: Duplex) -> (std.os.Fd, std.bytes.Bytes)
```

Unpacks `d` into its underlying OS socket descriptor and any remaining unread buffered bytes.

For TLS-backed streams, this discards TLS session state without sending `close_notify`
(matching [`tls.io.Stream.into_fd`](pkg-tls.html#tls-io-Stream-into_fd)); prefer `Duplex.shutdown_write` or `Duplex.close` for
normal teardown.

<div class="ref-item" id="http-Duplex-is_tls"><a class="ref-name" href="#http-Duplex-is_tls">http.Duplex.is_tls</a></div>

```blood sig
pub fn Duplex.is_tls(d: Duplex) -> bool
```

`true` when `d` is backed by TLS 1.3 rather than a cleartext socket.

<div class="ref-item" id="http-Duplex-needs_recv"><a class="ref-name" href="#http-Duplex-needs_recv">http.Duplex.needs_recv</a></div>

```blood sig
pub fn Duplex.needs_recv(d: Duplex) -> bool
```

`true` when `d` has no unread buffered plaintext and (for TLS) no complete coalesced ciphertext
record waiting inside [`tls.io.Stream`](pkg-tls.html#tls-io-Stream), so the caller may park waiting for `.Readable` readiness.

<div class="ref-item" id="http-Duplex-read"><a class="ref-name" href="#http-Duplex-read">http.Duplex.read</a></div>

```blood sig
pub fn Duplex.read(move d: Duplex, mut into: std.bytes.Bytes, max_bytes: u64) -> (Duplex, DuplexFlow) needs { std.sys.Net }
```

Appends up to `max_bytes` unread bytes from `d` into `into` without blocking.

Drains preserved leading bytes first without performing a syscall. When `max_bytes == 0`,
returns `DuplexFlow.Moved { n: 0 }` immediately. Because excess decrypted TLS plaintext and
coalesced TLS records inside [`tls.io.Stream`](pkg-tls.html#tls-io-Stream) are invisible to OS poll readiness, loop until
`DuplexFlow.Blocked` (or until `Duplex.needs_recv` returns `true`) before parking on
`.Readable`, and re-check `Duplex.wants_write` afterward.

<div class="ref-item" id="http-Duplex-shutdown_write"><a class="ref-name" href="#http-Duplex-shutdown_write">http.Duplex.shutdown_write</a></div>

```blood sig
pub fn Duplex.shutdown_write(move d: Duplex) -> DuplexShutdown needs { std.sys.Net }
```

Initiates graceful shutdown on `d`.

**Transport asymmetry:** for cleartext streams this is a write-side half-close — it calls
`std.sys.Net.shutdown_write` and returns `d` inside `DuplexShutdown.Plain` (or
`DuplexShutdown.PlainFailed` on error) so the caller can keep reading until peer EOF and then
close it. For TLS streams it delegates to [`tls.io.Stream.shutdown_write`](pkg-tls.html#tls-io-Stream-shutdown_write), which sends a
`close_notify` alert, zeroizes and discards any unread buffered plaintext (drain with
`Duplex.read` first if needed), and closes the entire underlying socket on `TlsDone` /
`TlsFailed` (or yields `TlsPending { closing }` to finish flushing `close_notify`).

<div class="ref-item" id="http-Duplex-wants_write"><a class="ref-name" href="#http-Duplex-wants_write">http.Duplex.wants_write</a></div>

```blood sig
pub fn Duplex.wants_write(d: Duplex) -> bool
```

`true` when `d` has unsent TLS ciphertext queued and should be watched for `.Writable` readiness.
Always `false` for cleartext streams. Callers should re-check `wants_write` after `Duplex.read`
as well, since a TLS 1.3 `KeyUpdate` can queue outbound ciphertext during a read.

<div class="ref-item" id="http-Duplex-write"><a class="ref-name" href="#http-Duplex-write">http.Duplex.write</a></div>

```blood sig
pub fn Duplex.write(move d: Duplex, data: [u8]) -> (Duplex, DuplexFlow) needs { std.sys.Net }
```

Attempts one non-blocking write of `data` to `d`.

For TLS streams, `data` is encrypted and flushed opportunistically; check `Duplex.wants_write`
and call `Duplex.flush` when `.Writable` if ciphertext remains queued.

<div class="ref-item" id="http-DuplexShutdown-close"><a class="ref-name" href="#http-DuplexShutdown-close">http.DuplexShutdown.close</a></div>

```blood sig
pub fn DuplexShutdown.close(move s: DuplexShutdown) needs { std.sys.Net }
```

Best-effort cleanup for any `DuplexShutdown` outcome.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_DuplexError">std.Eq for http.DuplexError</code> <code id="http-Eq_for_DuplexFlow">std.Eq for http.DuplexFlow</code> <code id="http-Eq_for_DuplexFlush">std.Eq for http.DuplexFlush</code> <code id="http-Show_for_DuplexError">std.Show for http.DuplexError</code> <code id="http-Show_for_DuplexFlow">std.Show for http.DuplexFlow</code> <code id="http-Show_for_DuplexFlush">std.Show for http.DuplexFlush</code></p>


## pkg/http/server/exchange.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="http-Exchange"><a class="ref-name" href="#http-Exchange">http.Exchange</a></div>

```blood sig
pub service Exchange
```

Unified, monomorphic, non-`shareable` Rung 2 HTTP server service.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="http-Exchange-FromApp"><a class="ref-name" href="#http-Exchange-FromApp">http.Exchange.FromApp</a></div>

```blood sig
pub layer http.Exchange.FromApp: Exchange needs { App }
```

Thin 2-operation adapter lifting any `App` into `Exchange`.

<div class="ref-item" id="http-Exchange-FromAppGated"><a class="ref-name" href="#http-Exchange-FromAppGated">http.Exchange.FromAppGated</a></div>

```blood sig
pub layer http.Exchange.FromAppGated: Exchange needs { App, HeadGate }
```

Adapter lifting an `App` paired with a `HeadGate` into `Exchange`, preserving
`HeadVerdict.Proceed` vs `HeadVerdict.ContinueThenProceed`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-ExchangeSession"><a class="ref-name" href="#http-ExchangeSession">http.ExchangeSession</a></div>

```blood sig
pub struct ExchangeSession
```

Persistent per-reactor correlation state for `Reactor.dispatch_exchange` and
`Reactor.dispatch_exchange_sockets`.

Create once via `ExchangeSession.new` and reuse across every turn of the same `Reactor` so
`request_id` stays monotonic and multi-turn `check_head -> handle`, live SSE `on_close`, and
`101` upgrade hand-offs correlate cleanly.

<div class="ref-item" id="http-FlightId"><a class="ref-name" href="#http-FlightId">http.FlightId</a></div>

```blood sig
pub struct FlightId
```

Opaque per-exchange flight identifier carried across `handle` -> `pull` / `pipe_chunk` /
`on_upgrade` / `on_close` because Blood services are monomorphic (no generic `Exchange<F>`).

<div class="ref-item" id="http-RequestMeta"><a class="ref-name" href="#http-RequestMeta">http.RequestMeta</a></div>

```blood sig
pub struct RequestMeta { request_id: u64, start_ns: u64, conn_id: ConnId, route_id: u32, match_status: u16, body_plan: BodyPlan, trace: std.Option<TraceContext>, cancelled: bool }
```

Cross-phase request metadata correlating `check_head`, `handle`, `on_send`, `pull`,
`pipe_chunk`, `on_upgrade`, and `on_close` for a single request.

`start_ns` is derived from the reactor's millisecond turn timestamp via saturating multiply
(millisecond granularity). `cancelled` is snapshotted in `check_head` and refreshed on entry to
`handle`.

<div class="ref-item" id="http-TestServer"><a class="ref-name" href="#http-TestServer">http.TestServer</a></div>

```blood sig
pub struct TestServer
```

Reusable zero-socket in-memory HTTP/1.1 test harness that compiles `Exchange.routes` once and
dispatches `TestReq` calls through the real `Conn` framing pipeline.

Each `TestServer.call` scopes a fresh `ExchangeSession` (`request_id` starts at `1`,
`conn_id` is `NO_CONN_ID`) with `SseHub.None`; `Exchange.on_close` does not run for `Outcome.Sse`
because there is no reactor loop.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-CompletedBody"><a class="ref-name" href="#http-CompletedBody">http.CompletedBody</a></div>

```blood sig
pub enum CompletedBody { Empty, Buffered, Spooled { path: str, len: u64 } }
```

Completed request body handed to `Exchange.handle` once the route's `BodyPlan` finishes.

- `Empty`: Request carried zero body bytes.
- `Buffered`: Full (dechunked) body resides inline in `req.rx` (read zero-copy via `req.body_bytes()` / `req.json()`).
- `Spooled { path: str, len: u64 }`: Full body was spooled to bounded temporary storage at `path` (`len` bytes). Reserved for the upcoming spool runtime lane; not yet constructed in this slice.

<div class="ref-item" id="http-ExchangeHeadVerdict"><a class="ref-name" href="#http-ExchangeHeadVerdict">http.ExchangeHeadVerdict</a></div>

```blood sig
pub enum ExchangeHeadVerdict { Proceed, ProceedNoContinue, Reply (Response) }
```

Pre-body gate decision returned by `Exchange.check_head`.

- `Proceed`: Accept the head and emit `100 Continue` automatically if the peer sent `Expect: 100-continue` and body bytes remain awaited.
- `ProceedNoContinue`: Accept the head without emitting `100 Continue` (matching `HeadVerdict.Proceed`).
- `Reply (Response)`: Reject or answer immediately without reading the body (interim `1xx` responses are dropped and close the connection).

<div class="ref-item" id="http-Outcome"><a class="ref-name" href="#http-Outcome">http.Outcome</a></div>

```blood sig
pub enum Outcome { Reply (Response), Pull { head: ResponseHead, flight: FlightId }, Sse { head: ResponseHead, config: SseConfig, flight: FlightId }, Pipe { upstream: ClientRequest, flight: FlightId }, Upgrade { head: ResponseHead, flight: FlightId }, Abort }
```

Response decision returned by `Exchange.handle` for one completed request.

- `Reply (Response)`: Complete buffered HTTP response.
- `Pull { head: ResponseHead, flight: FlightId }`: Streaming response driven by subsequent `Exchange.pull` calls for `flight` (chunked with `Connection: close` on HTTP/1.1 and close-delimited on HTTP/1.0 so truncated streams cannot desynchronize keep-alive framing).
- `Sse { head: ResponseHead, config: SseConfig, flight: FlightId }`: Live Server-Sent Events stream using `head` and `config`. Note that `SseWriter.from_response` normalizes `Content-Type`, `Cache-Control`, `X-Accel-Buffering`, and `Connection` after `on_send`; bodyless/interim statuses (`1xx`, `204`, `205`, `304`) respond without entering SSE mode.
- `Pipe { upstream: ClientRequest, flight: FlightId }`: Reverse-proxy splice from `upstream` on the owning ingress reactor's poller when [`http.PipeLane.Live`](pkg-http.html#http-PipeLane-Live) is provided (or `501` through `on_send` under default `PipeLane.None`, and `503` when `max_in_flight` is saturated).
- `Upgrade { head: ResponseHead, flight: FlightId }`: `101 Switching Protocols` upgrade hand-off delivering the detached connection to `Exchange.on_upgrade`. Rejected with `501` when returned by a `WorkerHandler`.
- `Abort`: Abort the connection without writing a response body.

<div class="ref-item" id="http-PullStep"><a class="ref-name" href="#http-PullStep">http.PullStep</a></div>

```blood sig
pub enum PullStep { More, Wait, Done, Abort }
```

Step result returned by `Exchange.pull` and `Exchange.pipe_chunk`.

- `More`: Wrote bytes into `out` and has more work; invoke again when writable.
- `Wait`: No bytes ready yet; for `Outcome.Pull` on a live `Reactor`, suspends the stream until the next reactor turn (for example after `ServerHandle.wake`). In single-shot `TestServer` / `call_exchange`, truncates and closes with `IoError`. For `Exchange.pipe_chunk`, the current upstream `chunk` is consumed and `Wait` is treated identically to `More` (upstream backpressure is governed by `EXCHANGE_PULL_HIGH_WATER`).
- `Done`: Stream finished cleanly.
- `Abort`: Abort and close the stream without emitting a clean terminator.

<p class="ref-kind">Service operations</p>

<div class="ref-item" id="http-Exchange-check_head"><a class="ref-name" href="#http-Exchange-check_head">http.Exchange.check_head</a></div>

```blood sig
fn http.Exchange.check_head(_meta: RequestMeta, _req: Request) -> ExchangeHeadVerdict
```

Validates a complete, matched request head before its body is buffered.

<div class="ref-item" id="http-Exchange-handle"><a class="ref-name" href="#http-Exchange-handle">http.Exchange.handle</a></div>

```blood sig
fn http.Exchange.handle(meta: RequestMeta, mut req: Request, body: CompletedBody) -> Outcome
```

Handles one completed, matched request synchronously and returns an `Outcome`.

<div class="ref-item" id="http-Exchange-on_close"><a class="ref-name" href="#http-Exchange-on_close">http.Exchange.on_close</a></div>

```blood sig
fn http.Exchange.on_close(_meta: RequestMeta, _reason: StreamCloseReason)
```

Invoked once when an exchange's reply/pull/pipe/abort finishes or when a live SSE stream
closes on a reactor loop. Not invoked when a request fails mid-body after `check_head`, for
`Outcome.Upgrade` (whether rejected, failed before detaching, or detached and handed off to
`Exchange.on_upgrade`), or for `Outcome.Sse` under single-shot `TestServer` / `call_exchange`.
An `Outcome.Upgrade` returned by a `WorkerHandler` is answered as a plain `501` reply, so it
does invoke this hook.

<div class="ref-item" id="http-Exchange-on_send"><a class="ref-name" href="#http-Exchange-on_send">http.Exchange.on_send</a></div>

```blood sig
fn http.Exchange.on_send(_meta: RequestMeta, mut _head: ResponseHead)
```

Pre-send choke point invoked for every exchange-produced response head (`check_head.Reply`,
`404`/`405` handled by `handle`, `Reply`, `Pull`, `Sse`, `Upgrade`, and `Pipe`). Does not run
for transport/parser refusals (`400`, `408`, `413`, `431`, `501 CONNECT`), `OPTIONS *`, or
interim `100 Continue`. An interim `1xx` returned from `check_head.Reply` is still suppressed
on the wire after `on_send`.

<div class="ref-item" id="http-Exchange-on_upgrade"><a class="ref-name" href="#http-Exchange-on_upgrade">http.Exchange.on_upgrade</a></div>

```blood sig
fn http.Exchange.on_upgrade(_meta: RequestMeta, _flight: FlightId, move detached: DetachedConn) -> std.Option<DetachedConn>
```

Receives ownership of a detached connection after an `Outcome.Upgrade` `101` flushes.

Return `Option.None` after taking ownership of `detached` (closing it or handing it off), or
return `Option.Some(detached)` to decline it so the dispatcher closes the underlying
descriptor through its `Transport`. The default returns `Option.Some(detached)` so
unconsumed upgrades never leak file descriptors.

<div class="ref-item" id="http-Exchange-pipe_chunk"><a class="ref-name" href="#http-Exchange-pipe_chunk">http.Exchange.pipe_chunk</a></div>

```blood sig
fn http.Exchange.pipe_chunk(_meta: RequestMeta, _flight: FlightId, chunk: [u8], done: bool, mut out: std.bytes.Bytes) -> PullStep
```

Transforms one upstream chunk for an active `Outcome.Pipe` `flight`.
Output may span multiple downstream frames; the next read waits for queue space.
Defaults to pass-through (appending `chunk` to `out` and finishing on `done`).
`chunk` is always consumed on return; returning `PullStep.Wait` behaves like
`PullStep.More` because upstream backpressure is governed by the downstream queue cap.

<div class="ref-item" id="http-Exchange-pull"><a class="ref-name" href="#http-Exchange-pull">http.Exchange.pull</a></div>

```blood sig
fn http.Exchange.pull(_meta: RequestMeta, _flight: FlightId, mut _out: std.bytes.Bytes) -> PullStep
```

Produces the next response body chunk for an active `Outcome.Pull` `flight`.

<div class="ref-item" id="http-Exchange-routes"><a class="ref-name" href="#http-Exchange-routes">http.Exchange.routes</a></div>

```blood sig
fn http.Exchange.routes(mut b: RouterBuilder) fails { RouteConflict }
```

Registers this exchange's routes and `RoutePolicy` metadata into `b`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-call_exchange"><a class="ref-name" href="#http-call_exchange">http.call_exchange</a></div>

```blood sig
pub fn call_exchange(req: TestReq, config: Config = Config {}) -> TestRes needs { Exchange }
```

Dispatches `req` through the full in-memory HTTP/1.1 `Conn` pipeline against `Exchange`,
using `config` for connection limits and framing (default `Config`). Uses a fresh
`ExchangeSession` and `NO_CONN_ID` with `SseHub.None`.

<div class="ref-item" id="http-compile_exchange"><a class="ref-name" href="#http-compile_exchange">http.compile_exchange</a></div>

```blood sig
pub fn compile_exchange() -> Router needs { Exchange } fails { RouteConflict }
```

Collects routes from the provided `Exchange` and compiles them into an immutable `Router`.

<div class="ref-item" id="http-ExchangeSession-close"><a class="ref-name" href="#http-ExchangeSession-close">http.ExchangeSession.close</a></div>

```blood sig
pub fn ExchangeSession.close(move s: ExchangeSession)
```

Releases the correlation maps held by `s`.

<div class="ref-item" id="http-ExchangeSession-new"><a class="ref-name" href="#http-ExchangeSession-new">http.ExchangeSession.new</a></div>

```blood sig
pub fn ExchangeSession.new() -> ExchangeSession
```

Creates a fresh `ExchangeSession` with `request_id` starting at `1`.
Structurally linear via `std.sync.Mutex`; consume with `ExchangeSession.close`.

<div class="ref-item" id="http-FlightId-new"><a class="ref-name" href="#http-FlightId-new">http.FlightId.new</a></div>

```blood sig
pub fn FlightId.new(raw: u64 = 0u64) -> FlightId
```

Creates a `FlightId` wrapping an opaque caller-chosen 64-bit correlation tag.

<div class="ref-item" id="http-FlightId-raw"><a class="ref-name" href="#http-FlightId-raw">http.FlightId.raw</a></div>

```blood sig
pub fn FlightId.raw(id: FlightId) -> u64
```

Returns the raw 64-bit correlation value (matching `ConnId.raw`).

<div class="ref-item" id="http-Reactor-dispatch_exchange"><a class="ref-name" href="#http-Reactor-dispatch_exchange">http.Reactor.dispatch_exchange</a></div>

```blood sig
pub fn Reactor.dispatch_exchange<T: Transport>(mut r: Reactor, mut t: T, router: Router, session: ExchangeSession, now: Now) needs { Exchange, SseHub, WorkerLane, PipeLane, std.sys.Poll } fails { std.sys.IoError }
```

Drives one turn of ready connections on `r` through `Exchange` and `router` using a custom
`Transport` and caller-owned `ExchangeSession`, delivering SSE close notifications (and
unsubscribing from `SseHub`) plus upgrade hand-offs. Any unmatched or declined `DetachedConn`
is closed through `t`.

Claims single-reactor ownership of `SseHub` for `r.id()` (failing with `IoKind.Invalid` if
another reactor already owns it) and retains that claim until the caller calls
`SseHub.release_reactor(r.id())` (`serve_exchange_on` releases automatically on exit).
When `WorkerLane` is active, also claims ownership of the lane for `r.id()` (using
`OffloadWake.none` unless the caller already attached a reactor [`std.sys.Waker`](std-sys.html#std-sys-Waker)), rejecting
a lane owned by another reactor, still draining a previously released reactor, or already
closed (sweeping any stranded `session` worker slots first when closed; callers tearing
down after an error should also call `SseHub.release_reactor(r.id())` if they claimed it
here). Call `WorkerLane.release_reactor(r.id())` on teardown after closing `r`'s active
worker slots.
When `PipeLane` is active, also claims ownership of the lane for `r.id()`; if claiming
`PipeLane` fails on a reactor that claimed `SseHub` or `WorkerLane` in this call, callers
tearing down after the error should release those newly acquired claims as well. Call
`Reactor.release_pipe_lane` before closing `r` (`serve_exchange_on` and `BoundServer`
release automatically on exit).

<div class="ref-item" id="http-Reactor-dispatch_exchange_sockets"><a class="ref-name" href="#http-Reactor-dispatch_exchange_sockets">http.Reactor.dispatch_exchange_sockets</a></div>

```blood sig
pub fn Reactor.dispatch_exchange_sockets(mut r: Reactor, t: SocketTransport, router: Router, session: ExchangeSession, now: Now) needs { Exchange, SseHub, WorkerLane, PipeLane, std.sys.Net, std.sys.Poll } fails { std.sys.IoError }
```

Like `Reactor.dispatch_exchange`, using `SocketTransport`.

<div class="ref-item" id="http-Reactor-release_pipe_lane"><a class="ref-name" href="#http-Reactor-release_pipe_lane">http.Reactor.release_pipe_lane</a></div>

```blood sig
pub fn Reactor.release_pipe_lane(mut r: Reactor) needs { PipeLane }
```

Releases any active `PipeLane` owned by `r`, deregistering and closing upstream sockets on
`r`'s shared poller. Manual callers of `Reactor.dispatch_exchange` /
`Reactor.dispatch_exchange_sockets` must call this before closing `r`.

<div class="ref-item" id="http-RequestMeta-from_request"><a class="ref-name" href="#http-RequestMeta-from_request">http.RequestMeta.from_request</a></div>

```blood sig
pub fn RequestMeta.from_request(req: Request, conn_id: ConnId, request_id: u64, start_ns: u64, body_plan: BodyPlan) -> RequestMeta
```

Builds a `RequestMeta` from a routed `Request`, parsing the first `traceparent` header with
`TraceContext.parse` and snapshotting `std.tasks.scope_cancelled()`.

<div class="ref-item" id="http-serve_exchange"><a class="ref-name" href="#http-serve_exchange">http.serve_exchange</a></div>

```blood sig
pub fn serve_exchange(port: u16, options: ServeOptions = ServeOptions {}) needs { Exchange, Ticker, SseHub, WorkerLane, PipeLane, std.sys.Net, std.sys.Poll, std.sys.Clock } fails { std.sys.IoError, RouteConflict }
```

Compiles `Exchange.routes`, then listens on `options.addr:port` (default `ServeOptions`) and
serves via `serve_exchange_on`.

<div class="ref-item" id="http-serve_exchange_on"><a class="ref-name" href="#http-serve_exchange_on">http.serve_exchange_on</a></div>

```blood sig
pub fn serve_exchange_on(listener: std.os.Fd, options: ServeOptions) needs { Exchange, Ticker, SseHub, WorkerLane, PipeLane, std.sys.Net, std.sys.Poll, std.sys.Clock } fails { std.sys.IoError, RouteConflict }
```

Serves the provided `Exchange` on caller-owned `listener` under `options`, driving `Ticker`
(default `Ticker.None`) and flushing `SseHub` (default `SseHub.None`) each reactor turn.
`listener` remains owned by the caller (never closed here).

<div class="ref-item" id="http-TestServer-call"><a class="ref-name" href="#http-TestServer-call">http.TestServer.call</a></div>

```blood sig
pub fn TestServer.call(server: TestServer, req: TestReq) -> TestRes needs { Exchange }
```

Dispatches `req` against `server`'s compiled router through the real HTTP/1.1 `Conn` pipeline.

<div class="ref-item" id="http-TestServer-get"><a class="ref-name" href="#http-TestServer-get">http.TestServer.get</a></div>

```blood sig
pub fn TestServer.get(server: TestServer, target: str) -> TestRes needs { Exchange }
```

Dispatches `GET target` against `server`.

<div class="ref-item" id="http-TestServer-new"><a class="ref-name" href="#http-TestServer-new">http.TestServer.new</a></div>

```blood sig
pub fn TestServer.new(config: Config = Config {}) -> TestServer needs { Exchange } fails { RouteConflict }
```

Compiles the enclosing `Exchange`'s routes once using `config` (default `Config`).

<div class="ref-item" id="http-TestServer-post_json"><a class="ref-name" href="#http-TestServer-post_json">http.TestServer.post_json</a></div>

```blood sig
pub fn TestServer.post_json<T: std.Json>(server: TestServer, target: str, value: T) -> TestRes needs { Exchange }
```

Dispatches `POST target` with JSON-encoded `value` against `server`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_FlightId">std.Eq for http.FlightId</code> <code id="http-Eq_for_PullStep">std.Eq for http.PullStep</code> <code id="http-Eq_for_RequestMeta">std.Eq for http.RequestMeta</code> <code id="http-Hash_for_FlightId">std.Hash for http.FlightId</code> <code id="http-Show_for_FlightId">std.Show for http.FlightId</code> <code id="http-Show_for_PullStep">std.Show for http.PullStep</code></p>


## pkg/http/server/offload.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-OffloadGate"><a class="ref-name" href="#http-OffloadGate">http.OffloadGate</a></div>

```blood sig
pub struct OffloadGate
```

Lock-free, bounded admission gate shareable across reactor shards and worker tasks.

Backed by a cache-line-padded atomic counter in [`std.sync.Shared`](std-sync.html#std-sync-Shared), so it is
`Portable + Shareable` (borrowable directly across scoped `fork` blocks), structurally
non-`Discard` (cannot be dropped silently, matching [`std.sys.Waker`](std-sys.html#std-sys-Waker)), and performs zero
heap allocations on `OffloadGate.try_acquire` and `OffloadPermit.release`. Call
`OffloadGate.share` to clone a handle for another shard or worker and consume every
handle with `OffloadGate.release`.

<div class="ref-item" id="http-OffloadJob"><a class="ref-name" href="#http-OffloadJob">http.OffloadJob</a></div>

```blood sig
pub linear struct OffloadJob<T>
```

Linear handle representing one admitted offload operation for a single `ConnId`.

Pass into a worker task (such as a `fork` or work channel under [`std.tasks.Tasks`](std-tasks.html#std-tasks-Tasks)) and
finish with `OffloadJob.complete` to enqueue the result and wake the shard, or
`OffloadJob.cancel` to release the slot immediately without sending a result.

<div class="ref-item" id="http-OffloadOptions"><a class="ref-name" href="#http-OffloadOptions">http.OffloadOptions</a></div>

```blood sig
pub struct OffloadOptions { max_in_flight: u64, retry_after_secs: std.Option<u64> }
```

Admission and shedding limits for an `OffloadGate` or `OffloadQueue`.

Setting `max_in_flight` to `0` is a fail-closed configuration that rejects every submission
immediately with `Overloaded`.

- `max_in_flight: u64`: Maximum concurrent in-flight operations admitted (`0` rejects every submission).
- `retry_after_secs: std.Option<u64>`: Optional `Retry-After` delay in seconds attached to `Overloaded` responses (RFC 9110 section 10.2.3). `.None` omits the header; `.Some(0)` emits `Retry-After: 0`.

<div class="ref-item" id="http-OffloadPermit"><a class="ref-name" href="#http-OffloadPermit">http.OffloadPermit</a></div>

```blood sig
pub linear struct OffloadPermit
```

Linear proof of one admitted slot on an `OffloadGate`.

Carries its own reference to the originating gate, so it cannot be dropped without releasing,
double-released, or released against a different gate. Consume it with
`OffloadPermit.release` (or `defer permit.release()` inside fallible blocks).

<div class="ref-item" id="http-OffloadQueue"><a class="ref-name" href="#http-OffloadQueue">http.OffloadQueue</a></div>

```blood sig
pub struct OffloadQueue<T>
```

Bounded admission gate paired with a capacity-bounded completion channel and optional shard wake.

`in_flight` tracks both active `OffloadJob`s and completed `OffloadResult`s still waiting
in the channel, so the channel (bounded to `max_in_flight`, or `1` when `max_in_flight == 0`
since [`std.sync.Channel.new`](std-sync.html#std-sync-Channel-new) treats `0` as unbounded) cannot overflow on completion. Call
`OffloadQueue.try_submit` before dispatching onto [`std.tasks.Tasks`](std-tasks.html#std-tasks-Tasks), harvest results on
the shard with `OffloadQueue.try_recv` or `OffloadQueue.drain_into`, and release with
`OffloadQueue.release` (or `OffloadQueue.close_drain` for linear payloads).

<div class="ref-item" id="http-OffloadResult"><a class="ref-name" href="#http-OffloadResult">http.OffloadResult</a></div>

```blood sig
pub struct OffloadResult<T> { conn: ConnId, value: T }
```

Completed offload payload paired with the originating generational `ConnId` (`slot` and
`gen`), allowing the reactor shard to discard stale completions after a slot closes or
detaches.

- `conn: ConnId`: Originating connection identifier (carries both slot index and generation).
- `value: T`: Owned result produced by the offload worker.

<div class="ref-item" id="http-Overloaded"><a class="ref-name" href="#http-Overloaded">http.Overloaded</a></div>

```blood sig
pub struct Overloaded { in_flight: u64, max_in_flight: u64, retry_after_secs: std.Option<u64> }
```

Admission refusal returned when an `OffloadGate` or `OffloadQueue` is at capacity or
when an `OffloadQueue` has been closed for draining.

- `in_flight: u64`: In-flight count observed when the submission was rejected.
- `max_in_flight: u64`: Configured `max_in_flight` ceiling of the rejecting gate or queue.
- `retry_after_secs: std.Option<u64>`: Optional `Retry-After` delay in seconds to include on the `503` response.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-OffloadWake"><a class="ref-name" href="#http-OffloadWake">http.OffloadWake</a></div>

```blood sig
pub enum OffloadWake { None, Poll { waker: std.sys.Waker }, Uring { wake: std.sync.Shared<std.sys.UringWake> } }
```

Optional cross-thread wake handle signaled when an `OffloadJob` publishes a completion.

Structurally non-`Discard` and `Portable + Shareable` via [`std.sys.Waker`](std-sys.html#std-sys-Waker) and
[`std.sync.Shared`](std-sync.html#std-sync-Shared). Consume every handle with `OffloadWake.release`.

- `None`: No wake notification is sent on completion.
- `Poll { waker: std.sys.Waker }`: Signals a [`std.sys.Poller`](std-sys.html#std-sys-Poller) via its [`std.sys.Waker`](std-sys.html#std-sys-Waker) (such as `Reactor.waker`).
- `Uring { wake: std.sync.Shared<std.sys.UringWake> }`: Signals a Linux `io_uring` shard polling a shared [`std.sys.UringWake`](std-sys.html#std-sys-UringWake).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-DEFAULT_OFFLOAD_MAX_IN_FLIGHT"><a class="ref-name" href="#http-DEFAULT_OFFLOAD_MAX_IN_FLIGHT">http.DEFAULT_OFFLOAD_MAX_IN_FLIGHT</a></div>

```blood sig
pub const DEFAULT_OFFLOAD_MAX_IN_FLIGHT: u64
```

Default maximum concurrent in-flight offload operations admitted by `OffloadOptions`.

<div class="ref-item" id="http-DEFAULT_OFFLOAD_RETRY_AFTER_SECS"><a class="ref-name" href="#http-DEFAULT_OFFLOAD_RETRY_AFTER_SECS">http.DEFAULT_OFFLOAD_RETRY_AFTER_SECS</a></div>

```blood sig
pub const DEFAULT_OFFLOAD_RETRY_AFTER_SECS: u64
```

Default `Retry-After` delay in seconds reported by `OffloadOptions` on overload.

<div class="ref-item" id="http-OVERLOADED_503_WIRE"><a class="ref-name" href="#http-OVERLOADED_503_WIRE">http.OVERLOADED_503_WIRE</a></div>

```blood sig
pub const OVERLOADED_503_WIRE: [u8; 136]
```

Pre-rendered RFC 9112 `503 Service Unavailable` response with `Connection: close` and
`Retry-After: 1` (136 bytes; matches `write_overloaded_503` with empty `date`,
`.Some(1)`, and `close: true`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-OffloadGate-in_flight"><a class="ref-name" href="#http-OffloadGate-in_flight">http.OffloadGate.in_flight</a></div>

```blood sig
pub fn OffloadGate.in_flight(gate: OffloadGate) -> u64
```

Current number of admitted slots on `gate` (`Acquire` ordering).

<div class="ref-item" id="http-OffloadGate-max_in_flight"><a class="ref-name" href="#http-OffloadGate-max_in_flight">http.OffloadGate.max_in_flight</a></div>

```blood sig
pub fn OffloadGate.max_in_flight(gate: OffloadGate) -> u64
```

Configured `max_in_flight` ceiling of `gate`.

<div class="ref-item" id="http-OffloadGate-new"><a class="ref-name" href="#http-OffloadGate-new">http.OffloadGate.new</a></div>

```blood sig
pub fn OffloadGate.new(options: OffloadOptions) -> OffloadGate
```

Creates a new `OffloadGate` enforcing `options`.

<div class="ref-item" id="http-OffloadGate-release"><a class="ref-name" href="#http-OffloadGate-release">http.OffloadGate.release</a></div>

```blood sig
pub fn OffloadGate.release(move gate: OffloadGate)
```

Drops this handle to `gate`, freeing the shared counter once the last gate handle and
`OffloadPermit` are released.

<div class="ref-item" id="http-OffloadGate-retry_after_secs"><a class="ref-name" href="#http-OffloadGate-retry_after_secs">http.OffloadGate.retry_after_secs</a></div>

```blood sig
pub fn OffloadGate.retry_after_secs(gate: OffloadGate) -> Option<u64>
```

Configured optional `Retry-After` hint in seconds for `gate`.

<div class="ref-item" id="http-OffloadGate-share"><a class="ref-name" href="#http-OffloadGate-share">http.OffloadGate.share</a></div>

```blood sig
pub fn OffloadGate.share(gate: OffloadGate) -> OffloadGate
```

Mints another owned handle to the same underlying gate state; release each with
`OffloadGate.release`.

<div class="ref-item" id="http-OffloadGate-try_acquire"><a class="ref-name" href="#http-OffloadGate-try_acquire">http.OffloadGate.try_acquire</a></div>

```blood sig
pub fn OffloadGate.try_acquire(gate: OffloadGate) -> OffloadPermit fails { Overloaded }
```

Atomically claims one slot on `gate` without blocking or allocating, or fails with
`Overloaded` when `in_flight >= max_in_flight`.

<div class="ref-item" id="http-OffloadGate-try_run"><a class="ref-name" href="#http-OffloadGate-try_run">http.OffloadGate.try_run</a></div>

```blood sig
pub fn OffloadGate.try_run<R: ?Discard>(gate: OffloadGate, body: || -> R from { body }) -> R fails { Overloaded }
```

Acquires one slot on `gate`, runs `body`, and releases the slot before returning.

For fallible bodies, call `OffloadGate.try_acquire` and pair it with
`defer permit.release()`.

<div class="ref-item" id="http-OffloadJob-cancel"><a class="ref-name" href="#http-OffloadJob-cancel">http.OffloadJob.cancel</a></div>

```blood sig
pub fn OffloadJob.cancel<T: ?Discard + std.Portable>(move job: OffloadJob<T>)
```

Abandons `job` without enqueueing a completion and releases its admitted slot immediately.

<div class="ref-item" id="http-OffloadJob-complete"><a class="ref-name" href="#http-OffloadJob-complete">http.OffloadJob.complete</a></div>

```blood sig
pub fn OffloadJob.complete<T: ?Discard + std.Portable>(move job: OffloadJob<T>, move value: T) -> Result<(), T>
```

Publishes `value` to the originating `OffloadQueue` without waiting on queue capacity
and signals its `OffloadWake`.

Because `in_flight` caps active jobs plus queued completions at `max_in_flight`, the
underlying [`std.sync.Channel`](std-sync.html#std-sync-Channel) never rejects a live completion for backpressure; however,
`Channel.try_send` is not strictly wait-free (it may briefly spin/park if a peer is
preempted between claiming a ring slot and publishing its sequence stamp, or take the
channel mutex if demoted to the slow path).

Returns `Ok(())` once enqueued; the admitted slot stays counted in `in_flight` until the
shard harvests it with `OffloadQueue.try_recv` or `OffloadQueue.drain_into` (or drops it
via `OffloadQueue.release` / `OffloadQueue.close_drain`). If the queue was already
closed, releases the slot immediately and returns `Err(value)` without waking.

<div class="ref-item" id="http-OffloadJob-conn"><a class="ref-name" href="#http-OffloadJob-conn">http.OffloadJob.conn</a></div>

```blood sig
pub fn OffloadJob.conn<T: ?Discard>(job: OffloadJob<T>) -> ConnId
```

Returns the generational `ConnId` associated with `job`.

<div class="ref-item" id="http-OffloadPermit-release"><a class="ref-name" href="#http-OffloadPermit-release">http.OffloadPermit.release</a></div>

```blood sig
pub fn OffloadPermit.release(move permit: OffloadPermit)
```

Releases this permit's admitted slot back to its originating `OffloadGate`.

<div class="ref-item" id="http-OffloadQueue-close"><a class="ref-name" href="#http-OffloadQueue-close">http.OffloadQueue.close</a></div>

```blood sig
pub fn OffloadQueue.close<T: ?Discard + std.Portable>(queue: OffloadQueue<T>)
```

Closes `queue` against new submissions and completions while leaving already-buffered
completions readable via `OffloadQueue.try_recv` or `OffloadQueue.drain_into`.

Any already-running `OffloadJob` calling `OffloadJob.complete` afterwards releases its
slot and receives `Err(value)`.

<div class="ref-item" id="http-OffloadQueue-close_drain"><a class="ref-name" href="#http-OffloadQueue-close_drain">http.OffloadQueue.close_drain</a></div>

```blood sig
pub fn OffloadQueue.close_drain<T: ?Discard + std.Portable>(move queue: OffloadQueue<T>, drop_item: |move OffloadResult<T>| -> () from { drop_item })
```

Closes `queue`, drains every buffered completion in FIFO order, releases their admitted
slots and the queue's handles, and passes each drained completion to `drop_item` so linear
(`?Discard`) payloads cannot leak on teardown.

<div class="ref-item" id="http-OffloadQueue-drain_into"><a class="ref-name" href="#http-OffloadQueue-drain_into">http.OffloadQueue.drain_into</a></div>

```blood sig
pub fn OffloadQueue.drain_into<T: ?Discard + std.Portable>(queue: OffloadQueue<T>, mut out: Vec<OffloadResult<T>>) -> u64
```

Drains all currently queued completions into `out` without waiting for new items, releases
their admitted slots, and returns the number of items appended. Uses `std.sync.Channel.drain`,
which briefly acquires the channel mutex.

<div class="ref-item" id="http-OffloadQueue-drain_wake"><a class="ref-name" href="#http-OffloadQueue-drain_wake">http.OffloadQueue.drain_wake</a></div>

```blood sig
pub fn OffloadQueue.drain_wake<T: ?Discard>(queue: OffloadQueue<T>)
```

Drains pending level-triggered readiness on `queue`'s attached `OffloadWake`.

Call *before* harvesting completions with `OffloadQueue.try_recv` or
`OffloadQueue.drain_into` and re-arming `io_uring` `push_poll_wake`.

<div class="ref-item" id="http-OffloadQueue-in_flight"><a class="ref-name" href="#http-OffloadQueue-in_flight">http.OffloadQueue.in_flight</a></div>

```blood sig
pub fn OffloadQueue.in_flight<T: ?Discard>(queue: OffloadQueue<T>) -> u64
```

Current number of admitted slots (active jobs plus un-drained completions) on `queue`.

<div class="ref-item" id="http-OffloadQueue-is_closed"><a class="ref-name" href="#http-OffloadQueue-is_closed">http.OffloadQueue.is_closed</a></div>

```blood sig
pub fn OffloadQueue.is_closed<T: ?Discard + std.Portable>(queue: OffloadQueue<T>) -> bool
```

Whether `queue` has been closed via `OffloadQueue.close`.

<div class="ref-item" id="http-OffloadQueue-max_in_flight"><a class="ref-name" href="#http-OffloadQueue-max_in_flight">http.OffloadQueue.max_in_flight</a></div>

```blood sig
pub fn OffloadQueue.max_in_flight<T: ?Discard>(queue: OffloadQueue<T>) -> u64
```

Configured `max_in_flight` ceiling of `queue`.

<div class="ref-item" id="http-OffloadQueue-new"><a class="ref-name" href="#http-OffloadQueue-new">http.OffloadQueue.new</a></div>

```blood sig
pub fn OffloadQueue.new<T: ?Discard + std.Portable>(options: OffloadOptions) -> OffloadQueue<T>
```

Creates a new `OffloadQueue` with no attached shard wake.

<div class="ref-item" id="http-OffloadQueue-pending"><a class="ref-name" href="#http-OffloadQueue-pending">http.OffloadQueue.pending</a></div>

```blood sig
pub fn OffloadQueue.pending<T: ?Discard + std.Portable>(queue: OffloadQueue<T>) -> u64
```

Approximate number of completed results currently buffered and waiting to be drained.

<div class="ref-item" id="http-OffloadQueue-release"><a class="ref-name" href="#http-OffloadQueue-release">http.OffloadQueue.release</a></div>

```blood sig
pub fn OffloadQueue.release<T: std.Portable>(move queue: OffloadQueue<T>)
```

Closes `queue`, releases slots for any remaining buffered completions, discards those
completions, and frees the queue's handles. Use `OffloadQueue.close_drain` for linear
(`?Discard`) payloads.

<div class="ref-item" id="http-OffloadQueue-retry_after_secs"><a class="ref-name" href="#http-OffloadQueue-retry_after_secs">http.OffloadQueue.retry_after_secs</a></div>

```blood sig
pub fn OffloadQueue.retry_after_secs<T: ?Discard>(queue: OffloadQueue<T>) -> Option<u64>
```

Configured optional `Retry-After` hint in seconds for `queue`.

<div class="ref-item" id="http-OffloadQueue-share_gate"><a class="ref-name" href="#http-OffloadQueue-share_gate">http.OffloadQueue.share_gate</a></div>

```blood sig
pub fn OffloadQueue.share_gate<T: ?Discard>(queue: OffloadQueue<T>) -> OffloadGate
```

Mints a shared handle to `queue`'s underlying `OffloadGate`; release with
`OffloadGate.release`.

<div class="ref-item" id="http-OffloadQueue-try_recv"><a class="ref-name" href="#http-OffloadQueue-try_recv">http.OffloadQueue.try_recv</a></div>

```blood sig
pub fn OffloadQueue.try_recv<T: ?Discard + std.Portable>(queue: OffloadQueue<T>) -> Option<OffloadResult<T>>
```

Pops one already-queued `OffloadResult` without waiting for new items and releases its
admitted slot. Note that `std.sync.Channel.try_recv` is not strictly wait-free: it may
briefly spin/park behind a producer preempted mid-slot-publish, or acquire the channel
mutex if demoted.

<div class="ref-item" id="http-OffloadQueue-try_submit"><a class="ref-name" href="#http-OffloadQueue-try_submit">http.OffloadQueue.try_submit</a></div>

```blood sig
pub fn OffloadQueue.try_submit<T: ?Discard + std.Portable>(queue: OffloadQueue<T>, conn: ConnId) -> OffloadJob<T> fails { Overloaded }
```

Reserves one slot for `conn` without blocking and returns a `linear` `OffloadJob` to hand
to a worker. Fails with `Overloaded` when `queue` is closed or at `max_in_flight`.

<div class="ref-item" id="http-OffloadQueue-with_wake"><a class="ref-name" href="#http-OffloadQueue-with_wake">http.OffloadQueue.with_wake</a></div>

```blood sig
pub fn OffloadQueue.with_wake<T: ?Discard + std.Portable>(options: OffloadOptions, move wake: OffloadWake) -> OffloadQueue<T>
```

Creates a new `OffloadQueue` that signals `wake` whenever an `OffloadJob` completes.

<div class="ref-item" id="http-OffloadWake-drain"><a class="ref-name" href="#http-OffloadWake-drain">http.OffloadWake.drain</a></div>

```blood sig
pub fn OffloadWake.drain(wake: OffloadWake)
```

Drains pending level-triggered wake readiness so the shard can re-arm without spinning.

Clears the underlying [`std.sys.UringWake`](std-sys.html#std-sys-UringWake) `eventfd` for `.Uring`; no-op for `.None` and
`.Poll` ([`std.sys.Poll`](std-sys.html#std-sys-Poll) drains its waker internally). Call *before* draining completions
and re-arming `push_poll_wake` so concurrent signals are not lost.

<div class="ref-item" id="http-OffloadWake-from_shared_uring"><a class="ref-name" href="#http-OffloadWake-from_shared_uring">http.OffloadWake.from_shared_uring</a></div>

```blood sig
pub fn OffloadWake.from_shared_uring(move wake: std.sync.Shared<std.sys.UringWake>) -> OffloadWake
```

Wraps an already-shared [`std.sys.UringWake`](std-sys.html#std-sys-UringWake) so the owning shard can retain a handle while
workers signal it, keeping the descriptor alive until all rings and jobs release it.

<div class="ref-item" id="http-OffloadWake-from_uring"><a class="ref-name" href="#http-OffloadWake-from_uring">http.OffloadWake.from_uring</a></div>

```blood sig
pub fn OffloadWake.from_uring(move wake: std.sys.UringWake) -> OffloadWake
```

Wraps an owned [`std.sys.UringWake`](std-sys.html#std-sys-UringWake) inside [`std.sync.Shared`](std-sync.html#std-sync-Shared) so worker jobs can share it
and close the underlying descriptor only after the last handle is released.

<div class="ref-item" id="http-OffloadWake-from_waker"><a class="ref-name" href="#http-OffloadWake-from_waker">http.OffloadWake.from_waker</a></div>

```blood sig
pub fn OffloadWake.from_waker(move waker: std.sys.Waker) -> OffloadWake
```

Wraps a [`std.sys.Waker`](std-sys.html#std-sys-Waker) (for example from `Reactor.waker`) as an `OffloadWake`.

<div class="ref-item" id="http-OffloadWake-none"><a class="ref-name" href="#http-OffloadWake-none">http.OffloadWake.none</a></div>

```blood sig
pub fn OffloadWake.none() -> OffloadWake
```

Returns an empty `OffloadWake` that performs no wake on completion.

<div class="ref-item" id="http-OffloadWake-release"><a class="ref-name" href="#http-OffloadWake-release">http.OffloadWake.release</a></div>

```blood sig
pub fn OffloadWake.release(move wake: OffloadWake)
```

Drops this `OffloadWake` handle, closing the underlying wake descriptor when the final
reference is released. Call without holding any tracked mutex.

<div class="ref-item" id="http-OffloadWake-share"><a class="ref-name" href="#http-OffloadWake-share">http.OffloadWake.share</a></div>

```blood sig
pub fn OffloadWake.share(wake: OffloadWake) -> OffloadWake
```

Clones `wake` by bumping its reference count (or returning `.None`). Release each clone
with `OffloadWake.release`.

<div class="ref-item" id="http-OffloadWake-signal"><a class="ref-name" href="#http-OffloadWake-signal">http.OffloadWake.signal</a></div>

```blood sig
pub fn OffloadWake.signal(wake: OffloadWake)
```

Signals the attached wake handle, if any. Call without holding any tracked mutex.

<div class="ref-item" id="http-Overloaded-to_response"><a class="ref-name" href="#http-Overloaded-to_response">http.Overloaded.to_response</a></div>

```blood sig
pub fn Overloaded.to_response(err: Overloaded) -> Response
```

Builds a `503 Service Unavailable` `text/plain` `Response` for `err`, setting
`Retry-After` when `err.retry_after_secs` is `.Some`.

<div class="ref-item" id="http-write_overloaded_503"><a class="ref-name" href="#http-write_overloaded_503">http.write_overloaded_503</a></div>

```blood sig
pub fn write_overloaded_503(mut tx: std.bytes.Bytes, date: [u8], retry_after_secs: Option<u64>, close: bool)
```

Appends a complete RFC 9112 `503 Service Unavailable` response (`text/plain`,
`Content-Length: 19`, body `"Service Unavailable"`) directly into `tx`.

`date` must be empty or a single validated `Date: <IMF-fixdate>\r\n` header line (such as
from `DateCache.header` or `date_header`); malformed values are skipped so callers
cannot inject extra header lines. When `date` is empty, `retry_after_secs` is `.Some(1)`,
and `close` is `true`, the written bytes match `OVERLOADED_503_WIRE` byte for byte.
Performs zero heap allocations when `tx` already has enough spare capacity.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_OffloadOptions">Eq for http.OffloadOptions</code> <code id="http-Eq_for_OffloadResult">impl&lt;T> Eq for http.OffloadResult&lt;T></code> <code id="http-Eq_for_Overloaded">Eq for http.Overloaded</code> <code id="http-IntoResponse_for_Overloaded">IntoResponse for http.Overloaded</code> <code id="http-Show_for_OffloadOptions">Show for http.OffloadOptions</code> <code id="http-Show_for_OffloadResult">impl&lt;T> Show for http.OffloadResult&lt;T></code> <code id="http-Show_for_Overloaded">Show for http.Overloaded</code> <code id="http-Status_for_Overloaded">Status for http.Overloaded</code></p>


## pkg/http/server/pipe.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="http-PipeLane"><a class="ref-name" href="#http-PipeLane">http.PipeLane</a></div>

```blood sig
pub service PipeLane default PipeLane.None
```

Non-`shareable` reactor-facing seam connecting `Outcome.Pipe` responses to an upstream
outbound client sharing the reactor's [`std.sys.Poller`](std-sys.html#std-sys-Poller).

<p class="ref-kind">Layers</p>

<div class="ref-item" id="http-PipeLane-Live"><a class="ref-name" href="#http-PipeLane-Live">http.PipeLane.Live</a></div>

```blood sig
pub layer http.PipeLane.Live(config: PipeConfig): PipeLane needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random, std.sys.TlsRoots, http.HostLookup }
```

`PipeLane` layer sharing the owning ingress `Reactor`'s [`std.sys.Poller`](std-sys.html#std-sys-Poller) with zero extra
poller descriptors. Host lookup (`http.HostLookup`) and the first HTTPS `std.sys.TlsRoots` load
run synchronously on the ingress reactor thread (see `PipeConfig`).

<div class="ref-item" id="http-PipeLane-None"><a class="ref-name" href="#http-PipeLane-None">http.PipeLane.None</a></div>

```blood sig
pub layer http.PipeLane.None: PipeLane
```

Zero-cost default `PipeLane` leaving `Outcome.Pipe` returning `501 Not Implemented`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-PipeConfig"><a class="ref-name" href="#http-PipeConfig">http.PipeConfig</a></div>

```blood sig
pub struct PipeConfig { client: ClientReactorConfig, max_in_flight: u64 }
```

Configuration for [`http.PipeLane.Live`](pkg-http.html#http-PipeLane-Live).

Note: upstream host resolution (`http.HostLookup.resolve`) runs synchronously on the ingress
reactor thread when opening each pipe (and `std.sys.TlsRoots` loads once on the first HTTPS
open), matching Blood's synchronous `HostLookup` contract. Prefer IP literals or a caching /
bounded `HostLookup` when serving concurrent traffic on the same reactor.

- `client: ClientReactorConfig`: Outbound HTTP/1.1 reactor configuration (SSRF, pooling, timeouts, TLS policy). Defaults to fail-closed `ClientReactorConfig.default` (`allow_http: false`, `allow_private_ips: false`). `read_chunk_bytes` is clamped to leave headroom under the downstream pull queue budget (`EXCHANGE_PULL_MAX_QUEUE_BYTES - EXCHANGE_PULL_HIGH_WATER - 32`).
- `max_in_flight: u64`: Maximum concurrent in-flight piped exchanges (`0` sheds every `Outcome.Pipe` with `503`).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-PipeAction"><a class="ref-name" href="#http-PipeAction">http.PipeAction</a></div>

```blood sig
pub enum PipeAction { OpenedHead { conn: ConnId, meta: RequestMeta, status: u16, headers: ClientHeaders, head_only: bool, minor: u8, has_body: bool }, OpenFailed { conn: ConnId, meta: RequestMeta, status: u16, head_only: bool }, Chunk { conn: ConnId, meta: RequestMeta, flight: FlightId, chunk: std.Vec<u8>, done: bool, minor: u8 }, Abort { conn: ConnId } }
```

One upstream event translated by `PipeLane.step` for the ingress `Reactor` to emit.

- `OpenedHead { conn: ConnId, meta: RequestMeta, status: u16, headers: ClientHeaders, head_only: bool, minor: u8, has_body: bool }`: Upstream response status and hop-by-hop-stripped headers are ready.
- `OpenFailed { conn: ConnId, meta: RequestMeta, status: u16, head_only: bool }`: Upstream resolution, dial, handshake, or header read failed before any bytes were sent.
- `Chunk { conn: ConnId, meta: RequestMeta, flight: FlightId, chunk: std.Vec<u8>, done: bool, minor: u8 }`: Upstream body chunk arrived (`done == true` marks clean upstream EOF; upstream handle is already closed and returned to the pool when reusable).
- `Abort { conn: ConnId }`: Upstream failed mid-body after headers were sent; abort the downstream connection without emitting a clean terminator.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-DEFAULT_PIPE_MAX_IN_FLIGHT"><a class="ref-name" href="#http-DEFAULT_PIPE_MAX_IN_FLIGHT">http.DEFAULT_PIPE_MAX_IN_FLIGHT</a></div>

```blood sig
pub const DEFAULT_PIPE_MAX_IN_FLIGHT: u64
```

Default ceiling on concurrent in-flight `Outcome.Pipe` exchanges per `PipeLane`.

<p class="ref-kind">Service operations</p>

<div class="ref-item" id="http-PipeLane-cancel"><a class="ref-name" href="#http-PipeLane-cancel">http.PipeLane.cancel</a></div>

```blood sig
fn http.PipeLane.cancel(reactor_id: u64, conn: ConnId)
```

Records that downstream `conn` closed so the next `step` cancels or closes its upstream leg.

<div class="ref-item" id="http-PipeLane-claim_reactor"><a class="ref-name" href="#http-PipeLane-claim_reactor">http.PipeLane.claim_reactor</a></div>

```blood sig
fn http.PipeLane.claim_reactor(reactor_id: u64) -> bool
```

Claims ownership of this lane for `reactor_id`. Idempotent for the same id; returns `false`
if already bound to a different reactor.

<div class="ref-item" id="http-PipeLane-enqueue"><a class="ref-name" href="#http-PipeLane-enqueue">http.PipeLane.enqueue</a></div>

```blood sig
fn http.PipeLane.enqueue(reactor_id: u64, conn: ConnId, meta: RequestMeta, move upstream: ClientRequest, flight: FlightId, head_only: bool, minor: u8) -> bool
```

Enqueues a new `Outcome.Pipe` exchange for `conn`. On wrong owner or `max_in_flight`
saturation, zeroizes `upstream` and returns `false` (so the caller replies `503`).

<div class="ref-item" id="http-PipeLane-finish_conn"><a class="ref-name" href="#http-PipeLane-finish_conn">http.PipeLane.finish_conn</a></div>

```blood sig
fn http.PipeLane.finish_conn(reactor_id: u64, mut poll: std.sys.Poller, conn: ConnId, abort: bool, now_ns: u64)
```

Terminates tracking for `conn` and cancels/closes its upstream leg (`abort == true` closes
without returning an unread socket to the keep-alive pool).

<div class="ref-item" id="http-PipeLane-is_active"><a class="ref-name" href="#http-PipeLane-is_active">http.PipeLane.is_active</a></div>

```blood sig
fn http.PipeLane.is_active() -> bool
```

Whether an active upstream pipe lane is wired (`false` for `PipeLane.None`, where
`Outcome.Pipe` responds `501 Not Implemented`).

<div class="ref-item" id="http-PipeLane-next_deadline_ns"><a class="ref-name" href="#http-PipeLane-next_deadline_ns">http.PipeLane.next_deadline_ns</a></div>

```blood sig
fn http.PipeLane.next_deadline_ns(reactor_id: u64) -> std.Option<u64>
```

Earliest upstream timer deadline in nanoseconds, `Some(0)` when immediate queued work
(opens, cancels, or buffered reactor events) is pending, or `None` when idle.

<div class="ref-item" id="http-PipeLane-refill"><a class="ref-name" href="#http-PipeLane-refill">http.PipeLane.refill</a></div>

```blood sig
fn http.PipeLane.refill(reactor_id: u64, mut poll: std.sys.Poller, ready_conns: [ConnId], now_ns: u64, mut aborts: std.Vec<ConnId>) -> bool
```

Issues the next upstream read for each `conn` in `ready_conns` that is currently streaming
with no read in flight (enforcing downstream-driven backpressure). Returns `true` if any
read immediately queued a completion event.

<div class="ref-item" id="http-PipeLane-release_reactor"><a class="ref-name" href="#http-PipeLane-release_reactor">http.PipeLane.release_reactor</a></div>

```blood sig
fn http.PipeLane.release_reactor(reactor_id: u64, mut poll: std.sys.Poller)
```

Releases `reactor_id`, deregistering and closing all upstream sockets on `poll` and
clearing pending opens/cancels. Must run before `poll` is closed.

<div class="ref-item" id="http-PipeLane-step"><a class="ref-name" href="#http-PipeLane-step">http.PipeLane.step</a></div>

```blood sig
fn http.PipeLane.step(reactor_id: u64, mut poll: std.sys.Poller, ready: [std.sys.PollEvent], now_ns: u64, mut out: std.Vec<PipeAction>) -> bool
```

Applies queued cancels, submits queued opens onto `poll`, dispatches matching egress events
from `ready` and due upstream timers at `now_ns`, and appends translated actions to `out`.
Returns `true` if a bounded-batch lane still has immediate work buffered and needs another
call; `PipeLane.Live` drains everything in one call and always returns `false`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_PipeConfig">std.Eq for http.PipeConfig</code> <code id="http-Show_for_PipeConfig">std.Show for http.PipeConfig</code></p>


## pkg/http/server/reactor_stream.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="http-StreamHandler"><a class="ref-name" href="#http-StreamHandler">http.StreamHandler</a></div>

```blood sig
pub trait StreamHandler
```

Opt-in request handler for `Reactor.dispatch_stream` supporting live SSE streams and `101`
upgrade detach alongside ordinary buffered HTTP responses.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-ClosedStream"><a class="ref-name" href="#http-ClosedStream">http.ClosedStream</a></div>

```blood sig
pub struct ClosedStream { id: ConnId, reason: StreamCloseReason }
```

Notification recorded once for every live SSE stream that ends.

<div class="ref-item" id="http-ConnId"><a class="ref-name" href="#http-ConnId">http.ConnId</a></div>

```blood sig
pub struct ConnId { slot: u32, gen: u32 }
```

Generational identifier for one live `Reactor` connection slot. Valid generations span
`1..=0x7fff_ffff`; after the slot closes or detaches, prior handles are rejected as stale.

<div class="ref-item" id="http-DetachedConn"><a class="ref-name" href="#http-DetachedConn">http.DetachedConn</a></div>

```blood sig
pub linear struct DetachedConn
```

Must-consume handle for a connection detached from `Reactor` after its `101 Switching
Protocols` response finished flushing. Once handed off, the reactor has already unregistered
its descriptor and will never read, write, or close it again; `buffered` holds every unread byte
already received after the upgrade request (for example, early/pipelined WebSocket frame bytes).
Callers must consume ownership via `DetachedConn.into_fd`, `DetachedConn.into_raw`, or
`DetachedConn.close`.

<div class="ref-item" id="http-SseConfig"><a class="ref-name" href="#http-SseConfig">http.SseConfig</a></div>

```blood sig
pub struct SseConfig { max_queue_bytes: u64, heartbeat_ms: u64, write_timeout_ms: u64 }
```

Per-stream bounds for a live SSE connection.

- `max_queue_bytes: u64`: Maximum unsent bytes buffered for this client before disconnecting (`0` uses `DEFAULT_SSE_MAX_QUEUE_BYTES`).
- `heartbeat_ms: u64`: Interval in milliseconds between idle keep-alive comments emitted via [`http.sse_keepalive`](pkg-http.html#http-sse_keepalive) (`0` disables heartbeats).
- `write_timeout_ms: u64`: Maximum milliseconds an un-drained outbound write may stall without progress before disconnecting (`0` inherits `Config.write_ms`).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-SsePush"><a class="ref-name" href="#http-SsePush">http.SsePush</a></div>

```blood sig
pub enum SsePush { Sent, Queued, Overflow, Stale, Closed }
```

Outcome of pushing bytes or an event to a live SSE stream.

- `Sent`: Accepted and completely flushed to the transport; no `InterestFlag.Writable` interest is armed.
- `Queued`: Accepted within `max_queue_bytes`; unsent bytes remain and `InterestFlag.Writable` is armed to drain.
- `Overflow`: Appending the frame would exceed `max_queue_bytes`; the stream was closed immediately.
- `Stale`: `id` does not refer to a live SSE stream (closed, detached, reused slot or non-SSE slot).
- `Closed`: Flushing hit peer EOF, a socket error, a failed poll modification or an active drain.

<div class="ref-item" id="http-StreamAction"><a class="ref-name" href="#http-StreamAction">http.StreamAction</a></div>

```blood sig
pub enum StreamAction { Respond, StartSse { config: SseConfig }, UpgradeDetach }
```

Decision returned by `StreamHandler.handle` for one completed HTTP/1.1 request.

- `Respond`: Treat `tx` as a normal buffered HTTP response (identical to `Handler.handle`). Any `101` response written under `Respond` is dropped and closes the connection without detaching; return `StreamAction.UpgradeDetach` to transfer socket ownership.
- `StartSse { config: SseConfig }`: Switch this connection into a live non-blocking SSE stream. If the handler wrote no bytes into `tx` for this request, [`http.begin_event_stream`](pkg-http.html#http-begin_event_stream) (`200 OK`) is written automatically; otherwise the handler's own headers (and any initial SSE events) are sent as-is.
- `UpgradeDetach`: Flush the `101 Switching Protocols` response written into `tx`, then unregister and detach the descriptor plus any already-buffered trailing bytes via `StreamHandler.on_upgrade_detach`. Requires an HTTP/1.1 upgrade request (without `Connection: close`) and a complete HTTP/1.1 `101` response head selecting offered `Upgrade` protocol(s); otherwise drops any non-final or malformed reply for this request and closes (preserving valid `2xx`–`5xx` rejections).

<div class="ref-item" id="http-StreamCloseReason"><a class="ref-name" href="#http-StreamCloseReason">http.StreamCloseReason</a></div>

```blood sig
pub enum StreamCloseReason { PeerClosed, Overflow, WriteTimeout, IoError, Closed, Shutdown }
```

Why a live SSE stream ended.

- `PeerClosed`: The peer closed its side (`EOF` or `Ready.Hangup`).
- `Overflow`: Outbound queued bytes exceeded `SseConfig.max_queue_bytes`.
- `WriteTimeout`: Queued outbound bytes made no progress before `write_timeout_ms`.
- `IoError`: A socket I/O error or poll re-registration failure occurred.
- `Closed`: Closed explicitly via `Reactor.close_stream` (or a `HEAD` request returning `StartSse`).
- `Shutdown`: Closed by `Reactor.begin_drain` or `Reactor.close`.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-DEFAULT_SSE_MAX_QUEUE_BYTES"><a class="ref-name" href="#http-DEFAULT_SSE_MAX_QUEUE_BYTES">http.DEFAULT_SSE_MAX_QUEUE_BYTES</a></div>

```blood sig
pub const DEFAULT_SSE_MAX_QUEUE_BYTES: u64
```

Default maximum unsent bytes queued per live SSE client (`256 KiB`, matching `PIPE_CAP`).

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="http-StreamHandler-check_head"><a class="ref-name" href="#http-StreamHandler-check_head">http.StreamHandler.check_head</a></div>

```blood sig
fn http.StreamHandler.check_head(mut h: Self, head: RequestHead, rx: [u8], date: [u8], mut tx: std.bytes.Bytes) -> bool
```

Validates a complete request head before its body is buffered (same contract as `Handler`).

<div class="ref-item" id="http-StreamHandler-handle"><a class="ref-name" href="#http-StreamHandler-handle">http.StreamHandler.handle</a></div>

```blood sig
fn http.StreamHandler.handle(mut h: Self, id: ConnId, req: WireRequest, rx: [u8], date: [u8], close: bool, mut tx: std.bytes.Bytes) -> StreamAction
```

Handles one complete request on `id`, writing into `tx` and choosing a `StreamAction`.

<div class="ref-item" id="http-StreamHandler-on_stream_close"><a class="ref-name" href="#http-StreamHandler-on_stream_close">http.StreamHandler.on_stream_close</a></div>

```blood sig
fn http.StreamHandler.on_stream_close(mut h: Self, id: ConnId, reason: StreamCloseReason)
```

Invoked once when an SSE stream closes, so callers can drop the subscriber handle without leaks.

<div class="ref-item" id="http-StreamHandler-on_upgrade_detach"><a class="ref-name" href="#http-StreamHandler-on_upgrade_detach">http.StreamHandler.on_upgrade_detach</a></div>

```blood sig
fn http.StreamHandler.on_upgrade_detach(mut h: Self, move detached: DetachedConn)
```

Invoked once after a `101 Switching Protocols` response has been completely flushed and the
connection has been unregistered from the reactor.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-ConnId-raw"><a class="ref-name" href="#http-ConnId-raw">http.ConnId.raw</a></div>

```blood sig
pub fn ConnId.raw(id: ConnId) -> u64
```

Packs `id` into the same 64-bit `(gen << 32) | slot` key used as its poll token.

<div class="ref-item" id="http-DetachedConn-buffered_view"><a class="ref-name" href="#http-DetachedConn-buffered_view">http.DetachedConn.buffered_view</a></div>

```blood sig
pub fn DetachedConn.buffered_view(d: DetachedConn) -> [u8] from { d }
```

Borrows any unread trailing bytes received after the upgrade request.

<div class="ref-item" id="http-DetachedConn-close"><a class="ref-name" href="#http-DetachedConn-close">http.DetachedConn.close</a></div>

```blood sig
pub fn DetachedConn.close(move d: DetachedConn) needs { std.sys.Net }
```

Closes `d`'s underlying OS socket (which must originate from `SocketTransport`) via
`std.sys.Net.close_quiet`. Infallible for `defer`, post-`Reactor.take_detached` cleanup, and
`StreamApp` layers declaring `needs { std.sys.Net }` (not callable inside a pure
`StreamHandler.on_upgrade_detach` trait method). Callers on custom `Transport`
implementations must unpack via `DetachedConn.into_raw` and close through their transport;
callers inspecting `IoError` should unpack via `DetachedConn.into_fd`.

<div class="ref-item" id="http-DetachedConn-fd"><a class="ref-name" href="#http-DetachedConn-fd">http.DetachedConn.fd</a></div>

```blood sig
pub fn DetachedConn.fd(d: DetachedConn) -> i32
```

Returns the raw descriptor number of `d` without consuming it.

<div class="ref-item" id="http-DetachedConn-id"><a class="ref-name" href="#http-DetachedConn-id">http.DetachedConn.id</a></div>

```blood sig
pub fn DetachedConn.id(d: DetachedConn) -> ConnId
```

Returns the connection identifier of `d`.

<div class="ref-item" id="http-DetachedConn-into_fd"><a class="ref-name" href="#http-DetachedConn-into_fd">http.DetachedConn.into_fd</a></div>

```blood sig
pub fn DetachedConn.into_fd(move d: DetachedConn) -> (std.os.Fd, std.bytes.Bytes)
```

Converts a detached descriptor number (from `SocketTransport`) back into an owned linear
`std.os.Fd` alongside its preserved `buffered` trailing bytes.

<div class="ref-item" id="http-DetachedConn-into_raw"><a class="ref-name" href="#http-DetachedConn-into_raw">http.DetachedConn.into_raw</a></div>

```blood sig
pub fn DetachedConn.into_raw(move d: DetachedConn) -> (ConnId, i32, std.bytes.Bytes)
```

Unpacks `d` into its raw `(id, fd, buffered)` fields for custom `Transport` integrations.

<div class="ref-item" id="http-Reactor-close_stream"><a class="ref-name" href="#http-Reactor-close_stream">http.Reactor.close_stream</a></div>

```blood sig
pub fn Reactor.close_stream<T: Transport>(mut r: Reactor, mut t: T, id: ConnId) -> bool needs { std.sys.Poll }
```

Closes a live SSE stream explicitly, unregistering it from `Poll`, closing its descriptor and
recording `StreamCloseReason.Closed`. Returns `false` for a stale or non-SSE handle.

<div class="ref-item" id="http-Reactor-close_stream_sockets"><a class="ref-name" href="#http-Reactor-close_stream_sockets">http.Reactor.close_stream_sockets</a></div>

```blood sig
pub fn Reactor.close_stream_sockets(mut r: Reactor, t: SocketTransport, id: ConnId) -> bool needs { std.sys.Net, std.sys.Poll }
```

Like `Reactor.close_stream`, using `SocketTransport`.

<div class="ref-item" id="http-Reactor-dispatch_stream"><a class="ref-name" href="#http-Reactor-dispatch_stream">http.Reactor.dispatch_stream</a></div>

```blood sig
pub fn Reactor.dispatch_stream<T: Transport, H: StreamHandler + ?Discard>(mut r: Reactor, mut t: T, mut h: H, now: Now) needs { std.sys.Poll } fails { std.sys.IoError }
```

Like `Reactor.dispatch_with`, driving a `StreamHandler` that can opt connections into live
SSE streaming or `101 Switching Protocols` upgrade detach. Closed SSE streams and completed
detach hand-offs are delivered to `h` before returning (including on listener accept error).

<div class="ref-item" id="http-Reactor-dispatch_stream_sockets"><a class="ref-name" href="#http-Reactor-dispatch_stream_sockets">http.Reactor.dispatch_stream_sockets</a></div>

```blood sig
pub fn Reactor.dispatch_stream_sockets<H: StreamHandler + ?Discard>(mut r: Reactor, t: SocketTransport, mut h: H, now: Now) needs { std.sys.Net, std.sys.Poll } fails { std.sys.IoError }
```

Like `Reactor.dispatch_stream`, using `SocketTransport`.

<div class="ref-item" id="http-Reactor-is_stream_alive"><a class="ref-name" href="#http-Reactor-is_stream_alive">http.Reactor.is_stream_alive</a></div>

```blood sig
pub fn Reactor.is_stream_alive(r: Reactor, id: ConnId) -> bool
```

Whether `id` currently refers to a live SSE stream on `r`.

<div class="ref-item" id="http-Reactor-push_sse"><a class="ref-name" href="#http-Reactor-push_sse">http.Reactor.push_sse</a></div>

```blood sig
pub fn Reactor.push_sse<T: Transport>(mut r: Reactor, mut t: T, id: ConnId, event: str, event_id: str, data: str, now_ms: u64) -> SsePush needs { std.sys.Poll }
```

Formats one SSE event via [`http.sse_event`](pkg-http.html#http-sse_event) and pushes it to `id`. Rejects stale handles with
`SsePush.Stale` and disconnects slow clients whose queued bytes would exceed
`SseConfig.max_queue_bytes` (`SsePush.Overflow`).

<div class="ref-item" id="http-Reactor-push_sse_raw"><a class="ref-name" href="#http-Reactor-push_sse_raw">http.Reactor.push_sse_raw</a></div>

```blood sig
pub fn Reactor.push_sse_raw<T: Transport>(mut r: Reactor, mut t: T, id: ConnId, bytes: [u8], now_ms: u64) -> SsePush needs { std.sys.Poll }
```

Pushes pre-formatted SSE frame bytes (for example built once with [`http.sse_event`](pkg-http.html#http-sse_event) or
[`http.sse_patch_elements`](pkg-http.html#http-sse_patch_elements) for fan-out across subscribers) to `id`.

<div class="ref-item" id="http-Reactor-push_sse_raw_sockets"><a class="ref-name" href="#http-Reactor-push_sse_raw_sockets">http.Reactor.push_sse_raw_sockets</a></div>

```blood sig
pub fn Reactor.push_sse_raw_sockets(mut r: Reactor, t: SocketTransport, id: ConnId, bytes: [u8], now_ms: u64) -> SsePush needs { std.sys.Net, std.sys.Poll }
```

Like `Reactor.push_sse_raw`, using `SocketTransport`.

<div class="ref-item" id="http-Reactor-push_sse_sockets"><a class="ref-name" href="#http-Reactor-push_sse_sockets">http.Reactor.push_sse_sockets</a></div>

```blood sig
pub fn Reactor.push_sse_sockets(mut r: Reactor, t: SocketTransport, id: ConnId, event: str, event_id: str, data: str, now_ms: u64) -> SsePush needs { std.sys.Net, std.sys.Poll }
```

Like `Reactor.push_sse`, using `SocketTransport`.

<div class="ref-item" id="http-Reactor-stream_count"><a class="ref-name" href="#http-Reactor-stream_count">http.Reactor.stream_count</a></div>

```blood sig
pub fn Reactor.stream_count(r: Reactor) -> u64
```

Number of live SSE streams currently open on `r`.

<div class="ref-item" id="http-Reactor-stream_queued"><a class="ref-name" href="#http-Reactor-stream_queued">http.Reactor.stream_queued</a></div>

```blood sig
pub fn Reactor.stream_queued(r: Reactor, id: ConnId) -> Option<u64>
```

Unsent bytes currently queued for live SSE stream `id`, or `None` when stale/not an SSE stream.

<div class="ref-item" id="http-Reactor-take_closed_streams"><a class="ref-name" href="#http-Reactor-take_closed_streams">http.Reactor.take_closed_streams</a></div>

```blood sig
pub fn Reactor.take_closed_streams(mut r: Reactor) -> Vec<ClosedStream>
```

Drains and returns any pending `ClosedStream` notifications not yet delivered to a
`StreamHandler` (for example after `Reactor.close` or an out-of-band `Reactor.push_sse`
overflow).

<div class="ref-item" id="http-Reactor-take_detached"><a class="ref-name" href="#http-Reactor-take_detached">http.Reactor.take_detached</a></div>

```blood sig
pub fn Reactor.take_detached(mut r: Reactor) -> Vec<DetachedConn>
```

Drains and returns any pending `DetachedConn` hand-offs not yet delivered to a
`StreamHandler` or `StreamApp`. Pending hand-offs left un-drained when `Reactor.close` or
`Reactor.close_sockets` runs are closed and discarded (unlike `Reactor.take_closed_streams`).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_ClosedStream">std.Eq for http.ClosedStream</code> <code id="http-Eq_for_ConnId">std.Eq for http.ConnId</code> <code id="http-Eq_for_SseConfig">std.Eq for http.SseConfig</code> <code id="http-Eq_for_SsePush">std.Eq for http.SsePush</code> <code id="http-Eq_for_StreamAction">std.Eq for http.StreamAction</code> <code id="http-Eq_for_StreamCloseReason">std.Eq for http.StreamCloseReason</code> <code id="http-Hash_for_ConnId">std.Hash for http.ConnId</code> <code id="http-Show_for_ClosedStream">std.Show for http.ClosedStream</code> <code id="http-Show_for_ConnId">std.Show for http.ConnId</code> <code id="http-Show_for_SseConfig">std.Show for http.SseConfig</code> <code id="http-Show_for_SsePush">std.Show for http.SsePush</code> <code id="http-Show_for_StreamAction">std.Show for http.StreamAction</code> <code id="http-Show_for_StreamCloseReason">std.Show for http.StreamCloseReason</code></p>


## pkg/http/server/reactor.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="http-Transport"><a class="ref-name" href="#http-Transport">http.Transport</a></div>

```blood sig
pub trait Transport
```

A server's non-blocking sockets: what `Reactor` asks of the kernel besides readiness. Nothing
here turns a real failure into a clean EOF: `Flow.Ended` is a read of 0, `Flow.Failed` is not.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-Reactor"><a class="ref-name" href="#http-Reactor">http.Reactor</a></div>

```blood sig
pub struct Reactor
```

Many connections on one readiness queue. An idle connection costs its `ConnSlot` and 17 bytes
of timer (no buffer until its first read, and none again once it has answered everything), and
nothing per turn.

<div class="ref-item" id="http-SocketTransport"><a class="ref-name" href="#http-SocketTransport">http.SocketTransport</a></div>

```blood sig
pub struct SocketTransport { listener: i32 }
```

The machine's sockets, accepted from `listener` through `std.sys.Net`.
Exposes inherent methods and pairs with the `Reactor.*_sockets` entry points so `Transport`
remains strictly pure.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-Accepted"><a class="ref-name" href="#http-Accepted">http.Accepted</a></div>

```blood sig
pub enum Accepted { Conn { fd: i32 }, Empty, Retry, Starved, Failed { code: i32 } }
```

One accept answer: a connection, nothing waiting, a dead handshake (the peer reset or aborted it
before it was taken), a starved kernel, a failure.

<div class="ref-item" id="http-Flow"><a class="ref-name" href="#http-Flow">http.Flow</a></div>

```blood sig
pub enum Flow { Moved { n: u64 }, Blocked, Ended, Failed }
```

What one socket call moved: bytes, nothing yet, the peer's clean end (a read of 0), or a failure.

<div class="ref-item" id="http-TickAction"><a class="ref-name" href="#http-TickAction">http.TickAction</a></div>

```blood sig
pub enum TickAction { Continue, Stop }
```

What a tick (or a signal) tells the server: keep serving, or start draining.

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="http-Transport-accept"><a class="ref-name" href="#http-Transport-accept">http.Transport.accept</a></div>

```blood sig
fn http.Transport.accept(mut t: Self) -> Accepted
```

The next connection waiting on the listener, or why there is none.

<div class="ref-item" id="http-Transport-close"><a class="ref-name" href="#http-Transport-close">http.Transport.close</a></div>

```blood sig
fn http.Transport.close(mut t: Self, fd: i32)
```

<div class="ref-item" id="http-Transport-read"><a class="ref-name" href="#http-Transport-read">http.Transport.read</a></div>

```blood sig
fn http.Transport.read(mut t: Self, fd: i32, mut rx: std.bytes.Bytes) -> Flow
```

One read onto the end of `rx`.

<div class="ref-item" id="http-Transport-shutdown_write"><a class="ref-name" href="#http-Transport-shutdown_write">http.Transport.shutdown_write</a></div>

```blood sig
fn http.Transport.shutdown_write(mut t: Self, fd: i32)
```

Ends our side once the last response is out, so the peer reads to its end.

<div class="ref-item" id="http-Transport-write"><a class="ref-name" href="#http-Transport-write">http.Transport.write</a></div>

```blood sig
fn http.Transport.write(mut t: Self, fd: i32, tx: std.bytes.Bytes, from: u64) -> Flow
```

One write of `tx[from..]`: how many bytes the socket took.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-errno_of"><a class="ref-name" href="#http-errno_of">http.errno_of</a></div>

```blood sig
pub fn errno_of(err: std.sys.IoError) -> i32
```

The `errno` behind an `std.sys.Net` failure: `io_of` keeps every code it has no kind for.

<div class="ref-item" id="http-Reactor-begin_drain"><a class="ref-name" href="#http-Reactor-begin_drain">http.Reactor.begin_drain</a></div>

```blood sig
pub fn Reactor.begin_drain<T: Transport>(mut r: Reactor, mut t: T, now_ms: u64, drain_ms: u64) needs { std.sys.Poll }
```

Starts a drain from `now_ms` that is over `drain_ms` later: the listener stops being watched,
each idle keep-alive connection is released at once and each writing one is told to close once
its answers are out. Asking twice keeps the deadline of the first ask.

<div class="ref-item" id="http-Reactor-begin_drain_sockets"><a class="ref-name" href="#http-Reactor-begin_drain_sockets">http.Reactor.begin_drain_sockets</a></div>

```blood sig
pub fn Reactor.begin_drain_sockets(mut r: Reactor, t: SocketTransport, now_ms: u64, drain_ms: u64) needs { std.sys.Net, std.sys.Poll }
```

Like `Reactor.begin_drain`, releasing idle connections through `SocketTransport`.

<div class="ref-item" id="http-Reactor-close"><a class="ref-name" href="#http-Reactor-close">http.Reactor.close</a></div>

```blood sig
pub fn Reactor.close<T: Transport>(mut r: Reactor, mut t: T) needs { std.sys.Poll }
```

Closes every open connection slot (never the caller's listener) and the readiness queue.
Active SSE streams are recorded in `closed_streams` with `StreamCloseReason.Shutdown` so
callers can drain them via `Reactor.take_closed_streams`. Pending detached upgrade descriptors
not yet drained via `Reactor.take_detached` or delivered to `on_upgrade_detach` are closed and
discarded; descriptors already handed off are no longer owned here and are never touched.

<div class="ref-item" id="http-Reactor-close_sockets"><a class="ref-name" href="#http-Reactor-close_sockets">http.Reactor.close_sockets</a></div>

```blood sig
pub fn Reactor.close_sockets(mut r: Reactor, t: SocketTransport) needs { std.sys.Net, std.sys.Poll }
```

Like `Reactor.close`, closing accepted descriptors through `SocketTransport`.

<div class="ref-item" id="http-Reactor-dispatch_with"><a class="ref-name" href="#http-Reactor-dispatch_with">http.Reactor.dispatch_with</a></div>

```blood sig
pub fn Reactor.dispatch_with<T: Transport, H: Handler + ?Discard>(mut r: Reactor, mut t: T, mut h: H, now: Now) needs { std.sys.Poll } fails { std.sys.IoError }
```

Handles what the last `wait` reported, then every deadline due by `now`, driving a low-level
`Handler`: accepts on the listener, reads and writes on each ready connection, and `tick`s
each expired phase.

<div class="ref-item" id="http-Reactor-dispatch_with_sockets"><a class="ref-name" href="#http-Reactor-dispatch_with_sockets">http.Reactor.dispatch_with_sockets</a></div>

```blood sig
pub fn Reactor.dispatch_with_sockets<H: Handler + ?Discard>(mut r: Reactor, t: SocketTransport, mut h: H, now: Now) needs { std.sys.Net, std.sys.Poll } fails { std.sys.IoError }
```

Like `Reactor.dispatch_with`, using `SocketTransport`.

<div class="ref-item" id="http-Reactor-id"><a class="ref-name" href="#http-Reactor-id">http.Reactor.id</a></div>

```blood sig
pub fn Reactor.id(r: Reactor) -> u64
```

Returns this reactor's non-zero process-unique identifier (for example to call
`SseHub.release_reactor` after driving a manual `Reactor` with `flush_sse_hub` or
`Reactor.dispatch_exchange`).

<div class="ref-item" id="http-Reactor-is_drained"><a class="ref-name" href="#http-Reactor-is_drained">http.Reactor.is_drained</a></div>

```blood sig
pub fn Reactor.is_drained(r: Reactor) -> bool
```

Whether a drain is under way and has nothing left to serve.

<div class="ref-item" id="http-Reactor-is_draining"><a class="ref-name" href="#http-Reactor-is_draining">http.Reactor.is_draining</a></div>

```blood sig
pub fn Reactor.is_draining(r: Reactor) -> bool
```

Whether a drain is under way.

<div class="ref-item" id="http-Reactor-open"><a class="ref-name" href="#http-Reactor-open">http.Reactor.open</a></div>

```blood sig
pub fn Reactor.open(config: Config, listener: i32, max_conns: u64) -> Reactor needs { std.sys.Poll } fails { std.sys.IoError }
```

A reactor over `listener` (already listening and non-blocking). A queue that cannot watch the
listener is closed before the error is passed on.

<div class="ref-item" id="http-Reactor-pooled_rx_buffers"><a class="ref-name" href="#http-Reactor-pooled_rx_buffers">http.Reactor.pooled_rx_buffers</a></div>

```blood sig
pub fn Reactor.pooled_rx_buffers(r: Reactor) -> u64
```

Number of `<= SERVE_READ` receive buffers currently cached in `r`'s pool.

<div class="ref-item" id="http-Reactor-unwatch_signal_fd"><a class="ref-name" href="#http-Reactor-unwatch_signal_fd">http.Reactor.unwatch_signal_fd</a></div>

```blood sig
pub fn Reactor.unwatch_signal_fd(mut r: Reactor, fd: std.os.BorrowedFd) needs { std.sys.Poll }
```

Stops watching a signal descriptor (a descriptor already dropped from the queue is not a failure).

<div class="ref-item" id="http-Reactor-wait"><a class="ref-name" href="#http-Reactor-wait">http.Reactor.wait</a></div>

```blood sig
pub fn Reactor.wait(mut r: Reactor, now_ms: u64) needs { std.sys.Poll } fails { std.sys.IoError }
```

Waits until a descriptor is ready or the earliest deadline passes; a paused listener's backoff is one.

<div class="ref-item" id="http-Reactor-wait_capped"><a class="ref-name" href="#http-Reactor-wait_capped">http.Reactor.wait_capped</a></div>

```blood sig
pub fn Reactor.wait_capped(mut r: Reactor, now_ms: u64, max_wait_ms: u64) needs { std.sys.Poll } fails { std.sys.IoError }
```

Like `Reactor.wait`, bounding each sleep to at most `max_wait_ms` when `max_wait_ms > 0`
(so stoppable multi-shard servers wake promptly on an atomic stop signal).

<div class="ref-item" id="http-Reactor-wait_until"><a class="ref-name" href="#http-Reactor-wait_until">http.Reactor.wait_until</a></div>

```blood sig
pub fn Reactor.wait_until(mut r: Reactor, now_ms: u64, max_wait_ms: Option<u64>) needs { std.sys.Poll } fails { std.sys.IoError }
```

<div class="ref-item" id="http-Reactor-waker"><a class="ref-name" href="#http-Reactor-waker">http.Reactor.waker</a></div>

```blood sig
pub fn Reactor.waker(mut r: Reactor) -> std.sys.Waker fails { std.sys.IoError }
```

An owned handle that ends this reactor's wait from another thread, tagged `std.sys.WAKE_TOKEN`.

<div class="ref-item" id="http-Reactor-watch_signal_fd"><a class="ref-name" href="#http-Reactor-watch_signal_fd">http.Reactor.watch_signal_fd</a></div>

```blood sig
pub fn Reactor.watch_signal_fd(mut r: Reactor, fd: std.os.BorrowedFd) needs { std.sys.Poll } fails { std.sys.IoError }
```

Watches `fd` (a tracked `BorrowedFd` from `Signals.poll_fd`) under `SIGNAL_TOKEN`, so a
signal ends a wait the way a ready connection would; `dispatch` answers it with nothing to do.

<div class="ref-item" id="http-SocketTransport-close"><a class="ref-name" href="#http-SocketTransport-close">http.SocketTransport.close</a></div>

```blood sig
pub fn SocketTransport.close(t: SocketTransport, fd: i32) needs { std.sys.Net }
```

Closes an accepted socket descriptor owned by the reactor.

<div class="ref-item" id="http-SocketTransport-read"><a class="ref-name" href="#http-SocketTransport-read">http.SocketTransport.read</a></div>

```blood sig
pub fn SocketTransport.read(t: SocketTransport, fd: i32, mut rx: std.bytes.Bytes) -> Flow needs { std.sys.Net }
```

One non-blocking read onto the end of `rx`. Descriptors arrive as numbers and stay the
reactor's, so each call lends the number back to `std.sys.Net` for one operation without closing it.

<div class="ref-item" id="http-SocketTransport-shutdown_write"><a class="ref-name" href="#http-SocketTransport-shutdown_write">http.SocketTransport.shutdown_write</a></div>

```blood sig
pub fn SocketTransport.shutdown_write(t: SocketTransport, fd: i32) needs { std.sys.Net }
```

Shuts our side of the socket, so a peer reads the last response and then a clean EOF.

<div class="ref-item" id="http-SocketTransport-write"><a class="ref-name" href="#http-SocketTransport-write">http.SocketTransport.write</a></div>

```blood sig
pub fn SocketTransport.write(t: SocketTransport, fd: i32, tx: std.bytes.Bytes, from: u64) -> Flow needs { std.sys.Net }
```

One non-blocking write of `tx[from..]`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_Accepted">std.Eq for http.Accepted</code> <code id="http-Eq_for_Flow">std.Eq for http.Flow</code> <code id="http-Eq_for_ReactorPhase">std.Eq for http.ReactorPhase</code> <code id="http-Eq_for_SlotState">std.Eq for http.SlotState</code> <code id="http-Eq_for_TickAction">std.Eq for http.TickAction</code> <code id="http-Show_for_ReactorPhase">std.Show for http.ReactorPhase</code> <code id="http-Show_for_SlotState">std.Show for http.SlotState</code> <code id="http-Show_for_TickAction">std.Show for http.TickAction</code> <code id="http-Transport_for_NoTransport">Transport for http.NoTransport</code></p>


## pkg/http/server/server.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-BoundServer"><a class="ref-name" href="#http-BoundServer">http.BoundServer</a></div>

```blood sig
pub linear struct BoundServer
```

Linear owner of a bound listening socket paired with a `ServerHandle`.

Consume with `BoundServer.run`, `BoundServer.run_on_signals`, `BoundServer.run_unix`,
`BoundServer.run_unix_on_signals`, `BoundServer.run_tls`,
`BoundServer.run_tls_on_signals`, or `BoundServer.close`.

<div class="ref-item" id="http-ServerConfig"><a class="ref-name" href="#http-ServerConfig">http.ServerConfig</a></div>

```blood sig
pub struct ServerConfig { addr: u32, port: u16, reuseport: bool, config: Config, max_conns: u64, tick_ms: std.Option<u64>, drain_ms: u64, handshake_timeout_ms: u64 }
```

Configuration for `BoundServer.bind`, `BoundServer.bind_unix`, and
`BoundServer.from_listener`.

`addr` (IPv4 host byte order, default `LOOPBACK`), `port` (`0` requests an ephemeral OS port),
and `reuseport` (`SO_REUSEPORT` when `true`) are read by `BoundServer.bind` and ignored by
`BoundServer.bind_unix` and `BoundServer.from_listener`.

<div class="ref-item" id="http-ServerHandle"><a class="ref-name" href="#http-ServerHandle">http.ServerHandle</a></div>

```blood sig
pub struct ServerHandle
```

Shareable, `Portable` control handle for a `BoundServer`.

Structurally non-`Discard` via `std.sync.Shared`: clone with `ServerHandle.share` and release
every handle with `ServerHandle.release`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-BoundAddr"><a class="ref-name" href="#http-BoundAddr">http.BoundAddr</a></div>

```blood sig
pub enum BoundAddr { Tcp { addr: u32, port: u16 }, Unix { path: str } }
```

Resolved listening endpoint held by a `BoundServer` and its `ServerHandle`.

- `Tcp { addr: u32, port: u16 }`: IPv4 TCP listener (`addr` in host byte order; `port` is the resolved OS-assigned port when bound with port `0`).
- `Unix { path: str }`: Unix-domain stream socket listener at `path`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-BoundAddr-is_unix"><a class="ref-name" href="#http-BoundAddr-is_unix">http.BoundAddr.is_unix</a></div>

```blood sig
pub fn BoundAddr.is_unix(a: BoundAddr) -> bool
```

`true` when `a` is a Unix-domain socket address.

<div class="ref-item" id="http-BoundAddr-port"><a class="ref-name" href="#http-BoundAddr-port">http.BoundAddr.port</a></div>

```blood sig
pub fn BoundAddr.port(a: BoundAddr) -> u16
```

Returns the bound TCP port, or `0` for a Unix-domain socket.

<div class="ref-item" id="http-BoundServer-addr"><a class="ref-name" href="#http-BoundServer-addr">http.BoundServer.addr</a></div>

```blood sig
pub fn BoundServer.addr(s: BoundServer) -> BoundAddr
```

Returns the resolved listening address of `s`.

<div class="ref-item" id="http-BoundServer-bind"><a class="ref-name" href="#http-BoundServer-bind">http.BoundServer.bind</a></div>

```blood sig
pub fn BoundServer.bind(move config: ServerConfig) -> (BoundServer, ServerHandle) needs { std.sys.Net } fails { std.sys.IoError }
```

Binds a non-blocking IPv4 TCP listener according to `config` (resolving an ephemeral port when
`config.port == 0`, and requesting `SO_REUSEPORT` when `config.reuseport == true`).

<div class="ref-item" id="http-BoundServer-bind_unix"><a class="ref-name" href="#http-BoundServer-bind_unix">http.BoundServer.bind_unix</a></div>

```blood sig
pub fn BoundServer.bind_unix(path: str, move config: ServerConfig) -> (BoundServer, ServerHandle) needs { std.sys.Net, std.sys.Unix } fails { std.sys.IoError }
```

Binds a non-blocking Unix-domain stream listener at `path`. Serve it with
`BoundServer.run_unix` or `BoundServer.run_unix_on_signals` (so accepted sockets use
`std.sys.Unix.accept` without `TCP_NODELAY`). The caller remains responsible for removing any
stale socket file at `path` before binding and cleaning it up after exit.

<div class="ref-item" id="http-BoundServer-close"><a class="ref-name" href="#http-BoundServer-close">http.BoundServer.close</a></div>

```blood sig
pub fn BoundServer.close(move s: BoundServer) needs { std.sys.Net }
```

Closes `s` without running its accept loop, closing the listener descriptor first and then
marking all associated `ServerHandle`s done (so waiters can rebind immediately).

<div class="ref-item" id="http-BoundServer-from_listener"><a class="ref-name" href="#http-BoundServer-from_listener">http.BoundServer.from_listener</a></div>

```blood sig
pub fn BoundServer.from_listener(move listener: std.os.Fd, addr: BoundAddr, move config: ServerConfig) -> (BoundServer, ServerHandle)
```

Wraps an already-bound listening descriptor `listener` and resolved `addr` into a
`(BoundServer, ServerHandle)` pair. `BoundServer` takes ownership of `listener` and closes it on
`BoundServer.run` exit or `BoundServer.close`.

<div class="ref-item" id="http-BoundServer-handle"><a class="ref-name" href="#http-BoundServer-handle">http.BoundServer.handle</a></div>

```blood sig
pub fn BoundServer.handle(s: BoundServer) -> ServerHandle
```

Returns an additional shared `ServerHandle` for `s` (release with `ServerHandle.release`).

<div class="ref-item" id="http-BoundServer-port"><a class="ref-name" href="#http-BoundServer-port">http.BoundServer.port</a></div>

```blood sig
pub fn BoundServer.port(s: BoundServer) -> u16
```

Returns the resolved TCP port of `s` (or `0` for a Unix-domain socket).

<div class="ref-item" id="http-BoundServer-run"><a class="ref-name" href="#http-BoundServer-run">http.BoundServer.run</a></div>

```blood sig
pub fn BoundServer.run(move s: BoundServer) needs { Exchange, Ticker, SseHub, WorkerLane, PipeLane, std.sys.Net, std.sys.Poll, std.sys.Clock } fails { std.sys.IoError, RouteConflict }
```

Runs a TCP `BoundServer` on the calling thread against the provided `Exchange`, `Ticker`,
and `SseHub` until `ServerHandle.shutdown` or `TickAction.Stop` triggers a graceful drain, or
until the task scope around it is cancelled, which ends it without one.
Always clears the reactor waker, closes the listener descriptor, and then marks all
`ServerHandle`s done on return. Fails with `IoKind.Invalid` if `s` was bound with
`BoundServer.bind_unix` (use `BoundServer.run_unix` instead).

<div class="ref-item" id="http-BoundServer-run_on_signals"><a class="ref-name" href="#http-BoundServer-run_on_signals">http.BoundServer.run_on_signals</a></div>

```blood sig
pub fn BoundServer.run_on_signals(move s: BoundServer, signals: std.sys.SignalWatcher) needs { Exchange, Ticker, SseHub, WorkerLane, PipeLane, std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Signals } fails { std.sys.IoError, RouteConflict }
```

Like `BoundServer.run`, also watching `signals`: `SIGHUP` bumps `generation` (matching
`ServerHandle.reload`) and recompiles `Exchange.routes` without draining (leaving
`ServerHandle.applied_generation` unchanged on `RouteConflict`), while any other watched
signal (such as `SIGINT` or `SIGTERM`) clears readiness and triggers graceful drain.

<div class="ref-item" id="http-BoundServer-run_tls"><a class="ref-name" href="#http-BoundServer-run_tls">http.BoundServer.run_tls</a></div>

```blood sig
pub fn BoundServer.run_tls(move s: BoundServer, move server: tls.TlsServer) needs { Exchange, Ticker, SseHub, WorkerLane, PipeLane, std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random } fails { std.sys.IoError, RouteConflict }
```

Like `BoundServer.run`, serving HTTP/1.1 over TLS 1.3 using `server` (with ALPN restricted
to `None` or `"http/1.1"`; other negotiated ALPN values fail closed). Fails closed with
`501 Not Implemented` on `Outcome.Upgrade` until `on_upgrade` transfers a linear `Duplex`,
and fails with `IoKind.Invalid` if `s` was bound with `BoundServer.bind_unix`.

<div class="ref-item" id="http-BoundServer-run_tls_on_signals"><a class="ref-name" href="#http-BoundServer-run_tls_on_signals">http.BoundServer.run_tls_on_signals</a></div>

```blood sig
pub fn BoundServer.run_tls_on_signals(move s: BoundServer, move server: tls.TlsServer, signals: std.sys.SignalWatcher) needs { Exchange, Ticker, SseHub, WorkerLane, PipeLane, std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random, std.sys.Signals } fails { std.sys.IoError, RouteConflict }
```

Like `BoundServer.run_tls`, also watching `signals`.

<div class="ref-item" id="http-BoundServer-run_unix"><a class="ref-name" href="#http-BoundServer-run_unix">http.BoundServer.run_unix</a></div>

```blood sig
pub fn BoundServer.run_unix(move s: BoundServer) needs { Exchange, Ticker, SseHub, WorkerLane, PipeLane, std.sys.Net, std.sys.Unix, std.sys.Poll, std.sys.Clock } fails { std.sys.IoError, RouteConflict }
```

Like `BoundServer.run`, for a Unix-domain `BoundServer` created with
`BoundServer.bind_unix` (or `BoundServer.from_listener` with `BoundAddr.Unix`). Accepts
via `std.sys.Unix.accept` so `TCP_NODELAY` is not applied to `AF_UNIX` sockets.

<div class="ref-item" id="http-BoundServer-run_unix_on_signals"><a class="ref-name" href="#http-BoundServer-run_unix_on_signals">http.BoundServer.run_unix_on_signals</a></div>

```blood sig
pub fn BoundServer.run_unix_on_signals(move s: BoundServer, signals: std.sys.SignalWatcher) needs { Exchange, Ticker, SseHub, WorkerLane, PipeLane, std.sys.Net, std.sys.Unix, std.sys.Poll, std.sys.Clock, std.sys.Signals } fails { std.sys.IoError, RouteConflict }
```

Like `BoundServer.run_on_signals`, for a Unix-domain `BoundServer`.

<div class="ref-item" id="http-ServerHandle-addr"><a class="ref-name" href="#http-ServerHandle-addr">http.ServerHandle.addr</a></div>

```blood sig
pub fn ServerHandle.addr(h: ServerHandle) -> BoundAddr
```

Returns a copy of the resolved listening address.

<div class="ref-item" id="http-ServerHandle-applied_generation"><a class="ref-name" href="#http-ServerHandle-applied_generation">http.ServerHandle.applied_generation</a></div>

```blood sig
pub fn ServerHandle.applied_generation(h: ServerHandle) -> u64
```

Returns the latest reload generation whose `compile_exchange` succeeded (starts at `0`).
Compare against `ServerHandle.generation` to detect a rejected reload (`RouteConflict`).

<div class="ref-item" id="http-ServerHandle-generation"><a class="ref-name" href="#http-ServerHandle-generation">http.ServerHandle.generation</a></div>

```blood sig
pub fn ServerHandle.generation(h: ServerHandle) -> u64
```

Returns the requested reload generation counter (starts at `0`).

<div class="ref-item" id="http-ServerHandle-is_done"><a class="ref-name" href="#http-ServerHandle-is_done">http.ServerHandle.is_done</a></div>

```blood sig
pub fn ServerHandle.is_done(h: ServerHandle) -> bool
```

`true` once the server has closed its listener and exited `BoundServer.run` (or
`BoundServer.close`).

<div class="ref-item" id="http-ServerHandle-is_ready"><a class="ref-name" href="#http-ServerHandle-is_ready">http.ServerHandle.is_ready</a></div>

```blood sig
pub fn ServerHandle.is_ready(h: ServerHandle) -> bool
```

`true` while the server is marked ready to accept traffic (set automatically when
`BoundServer.run` enters its serving loop and cleared atomically on `ServerHandle.shutdown`,
drain entry, or exit).

<div class="ref-item" id="http-ServerHandle-is_stopping"><a class="ref-name" href="#http-ServerHandle-is_stopping">http.ServerHandle.is_stopping</a></div>

```blood sig
pub fn ServerHandle.is_stopping(h: ServerHandle) -> bool
```

`true` once `ServerHandle.shutdown` (or a terminal signal) has been requested.

<div class="ref-item" id="http-ServerHandle-port"><a class="ref-name" href="#http-ServerHandle-port">http.ServerHandle.port</a></div>

```blood sig
pub fn ServerHandle.port(h: ServerHandle) -> u16
```

Returns the resolved TCP port (or `0` for a Unix-domain socket).

<div class="ref-item" id="http-ServerHandle-release"><a class="ref-name" href="#http-ServerHandle-release">http.ServerHandle.release</a></div>

```blood sig
pub fn ServerHandle.release(move h: ServerHandle)
```

Drops this reference, freeing the control block (and any remaining `WaitFlag`/`Waker`) once the
last handle is released.

<div class="ref-item" id="http-ServerHandle-reload"><a class="ref-name" href="#http-ServerHandle-reload">http.ServerHandle.reload</a></div>

```blood sig
pub fn ServerHandle.reload(h: ServerHandle) -> u64
```

Atomically increments the reload generation, wakes the running reactor, and returns the new
generation number. On the next turn, the server re-runs `compile_exchange` and swaps the
active `Router` if compilation succeeds (retaining the previous router on `RouteConflict`).

<div class="ref-item" id="http-ServerHandle-set_ready"><a class="ref-name" href="#http-ServerHandle-set_ready">http.ServerHandle.set_ready</a></div>

```blood sig
pub fn ServerHandle.set_ready(h: ServerHandle, ready: bool)
```

Updates the server's readiness flag (for example, `false` to fail load-balancer probes before
draining). Setting `true` is ignored once draining, stopping, or done.

<div class="ref-item" id="http-ServerHandle-share"><a class="ref-name" href="#http-ServerHandle-share">http.ServerHandle.share</a></div>

```blood sig
pub fn ServerHandle.share(h: ServerHandle) -> ServerHandle
```

Mints another owned reference to the same server control block; release each with
`ServerHandle.release`.

<div class="ref-item" id="http-ServerHandle-shutdown"><a class="ref-name" href="#http-ServerHandle-shutdown">http.ServerHandle.shutdown</a></div>

```blood sig
pub fn ServerHandle.shutdown(h: ServerHandle)
```

Atomically clears readiness, requests a graceful drain, and wakes the running reactor. Safe to
call repeatedly or before `BoundServer.run` starts.

<div class="ref-item" id="http-ServerHandle-wait"><a class="ref-name" href="#http-ServerHandle-wait">http.ServerHandle.wait</a></div>

```blood sig
pub fn ServerHandle.wait(h: ServerHandle)
```

Parks until the server exits `BoundServer.run` or is closed via `BoundServer.close`.

<div class="ref-item" id="http-ServerHandle-wait_timeout"><a class="ref-name" href="#http-ServerHandle-wait_timeout">http.ServerHandle.wait_timeout</a></div>

```blood sig
pub fn ServerHandle.wait_timeout(h: ServerHandle, timeout_ns: u64) -> bool
```

Parks up to `timeout_ns` nanoseconds (using 0 FDs via `std.sync.WaitFlag`) until the server
exits, returning `true` when finished or `false` on timeout.

<div class="ref-item" id="http-ServerHandle-wake"><a class="ref-name" href="#http-ServerHandle-wake">http.ServerHandle.wake</a></div>

```blood sig
pub fn ServerHandle.wake(h: ServerHandle)
```

Rings the server reactor's `Waker` (outside any mutex) if the reactor is currently running.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_BoundAddr">std.Eq for http.BoundAddr</code> <code id="http-Show_for_BoundAddr">std.Show for http.BoundAddr</code></p>


## pkg/http/server/sse_hub.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="http-SseHub"><a class="ref-name" href="#http-SseHub">http.SseHub</a></div>

```blood sig
pub shareable service SseHub default SseHub.None
```

Shareable pub/sub fan-out registry for live SSE connections managed by a single `Reactor`.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="http-SseHub-Memory"><a class="ref-name" href="#http-SseHub-Memory">http.SseHub.Memory</a></div>

```blood sig
pub layer http.SseHub.Memory(config: SseHubConfig): SseHub needs { std.sys.Random } fails { std.sys.IoError }
```

Bounded, HashDoS-resistant in-memory `SseHub` backed by a single mutex, a `std.SecureMap`
seeded from [`std.sys.Random`](std-rand.html#std-sys-Random), and a reverse `conn -> topics` index so
`SseHub.unsubscribe_all` touches only the connection's own topics.

`config` caps queued undrained frames per connection, distinct active topics across the hub,
and concurrent topic subscriptions per connection (each `0` selects the matching
`DEFAULT_SSE_HUB_*` constant). `SseHub.subscribe` returns `false` without mutating state
when either topic cap would be exceeded (re-subscribing to an already-subscribed topic remains
idempotent and returns `true`). Callers should still call `SseHub.unsubscribe_all` for any
connection subscribed outside an active SSE stream. Each instance serves a single `Reactor`
(enforced by `claim_reactor` / `release_reactor`).

For deterministic tests or sandboxed environments without [`std.sys.Random`](std-rand.html#std-sys-Random), use
`SseHub.MemoryWithKey` with an explicit `std.crypto.SipKey`.

<div class="ref-item" id="http-SseHub-MemoryWithKey"><a class="ref-name" href="#http-SseHub-MemoryWithKey">http.SseHub.MemoryWithKey</a></div>

```blood sig
pub layer http.SseHub.MemoryWithKey(key: std.crypto.SipKey, config: SseHubConfig): SseHub
```

Like `SseHub.Memory`, seeding the topic [`std.SecureMap`](std-map.html#std-SecureMap) with an explicit `SipKey`
instead of drawing from [`std.sys.Random`](std-rand.html#std-sys-Random) (pure and infallible; intended for deterministic
tests or callers that manage their own key).

<div class="ref-item" id="http-SseHub-None"><a class="ref-name" href="#http-SseHub-None">http.SseHub.None</a></div>

```blood sig
pub layer http.SseHub.None: SseHub
```

Default no-op `SseHub` layer: ignores subscriptions/publishes and returns no deliveries.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-SseDelivery"><a class="ref-name" href="#http-SseDelivery">http.SseDelivery</a></div>

```blood sig
pub struct SseDelivery { conn: ConnId, frame: SseFrame }
```

One queued delivery pairing a target live `ConnId` with its `SseFrame`.

<div class="ref-item" id="http-SseFrame"><a class="ref-name" href="#http-SseFrame">http.SseFrame</a></div>

```blood sig
pub struct SseFrame { event: str, id: str, data: str }
```

One logical Server-Sent Events frame queued through `SseHub`.

<div class="ref-item" id="http-SseHubConfig"><a class="ref-name" href="#http-SseHubConfig">http.SseHubConfig</a></div>

```blood sig
pub struct SseHubConfig { max_pending_per_conn: u64, max_topics: u64, max_topics_per_conn: u64 }
```

Capacity limits for `SseHub.Memory` and `SseHub.MemoryWithKey`.
Any field left at `0` selects its matching `DEFAULT_SSE_HUB_*` constant.

- `max_pending_per_conn: u64`: Maximum queued undrained frames per connection (`0` uses `DEFAULT_SSE_HUB_MAX_PENDING`).
- `max_topics: u64`: Maximum distinct active topics in the hub (`0` uses `DEFAULT_SSE_HUB_MAX_TOPICS`).
- `max_topics_per_conn: u64`: Maximum concurrent topic subscriptions per connection (`0` uses `DEFAULT_SSE_HUB_MAX_TOPICS_PER_CONN`).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-DEFAULT_SSE_HUB_MAX_PENDING"><a class="ref-name" href="#http-DEFAULT_SSE_HUB_MAX_PENDING">http.DEFAULT_SSE_HUB_MAX_PENDING</a></div>

```blood sig
pub const DEFAULT_SSE_HUB_MAX_PENDING: u64
```

Default per-connection pending frame cap for `SseHub.Memory` (`0` uses this default).

<div class="ref-item" id="http-DEFAULT_SSE_HUB_MAX_TOPICS"><a class="ref-name" href="#http-DEFAULT_SSE_HUB_MAX_TOPICS">http.DEFAULT_SSE_HUB_MAX_TOPICS</a></div>

```blood sig
pub const DEFAULT_SSE_HUB_MAX_TOPICS: u64
```

Default maximum number of distinct active topics for `SseHub.Memory` (`0` uses this default).

<div class="ref-item" id="http-DEFAULT_SSE_HUB_MAX_TOPICS_PER_CONN"><a class="ref-name" href="#http-DEFAULT_SSE_HUB_MAX_TOPICS_PER_CONN">http.DEFAULT_SSE_HUB_MAX_TOPICS_PER_CONN</a></div>

```blood sig
pub const DEFAULT_SSE_HUB_MAX_TOPICS_PER_CONN: u64
```

Default maximum concurrent topic subscriptions per connection for `SseHub.Memory` (`0` uses
this default).

<p class="ref-kind">Service operations</p>

<div class="ref-item" id="http-SseHub-claim_reactor"><a class="ref-name" href="#http-SseHub-claim_reactor">http.SseHub.claim_reactor</a></div>

```blood sig
fn http.SseHub.claim_reactor(_reactor_id: u64) -> bool
```

Claims exclusive consumer ownership of this hub for non-zero `reactor_id`. Returns `true`
if unclaimed or already owned by `reactor_id`, and `false` if another reactor owns it.

<div class="ref-item" id="http-SseHub-drain_pending"><a class="ref-name" href="#http-SseHub-drain_pending">http.SseHub.drain_pending</a></div>

```blood sig
fn http.SseHub.drain_pending() -> std.Vec<SseDelivery>
```

Drains all currently queued deliveries in FIFO order.

<div class="ref-item" id="http-SseHub-publish"><a class="ref-name" href="#http-SseHub-publish">http.SseHub.publish</a></div>

```blood sig
fn http.SseHub.publish(topic: str, frame: SseFrame) -> u64
```

Queues `frame` for every connection currently subscribed to `topic` (returning how many
subscribers accepted the frame without exceeding their pending cap).

<div class="ref-item" id="http-SseHub-push_to"><a class="ref-name" href="#http-SseHub-push_to">http.SseHub.push_to</a></div>

```blood sig
fn http.SseHub.push_to(conn: ConnId, frame: SseFrame) -> bool
```

Queues `frame` directly for `conn`, returning `false` if `conn`'s pending queue is full.

<div class="ref-item" id="http-SseHub-release_reactor"><a class="ref-name" href="#http-SseHub-release_reactor">http.SseHub.release_reactor</a></div>

```blood sig
fn http.SseHub.release_reactor(_reactor_id: u64)
```

Releases consumer ownership previously claimed by `reactor_id` (no-op if not owner).

<div class="ref-item" id="http-SseHub-subscribe"><a class="ref-name" href="#http-SseHub-subscribe">http.SseHub.subscribe</a></div>

```blood sig
fn http.SseHub.subscribe(conn: ConnId, topic: str) -> bool
```

Subscribes `conn` to `topic` (idempotent if already subscribed). Returns `true` when
subscribed or already subscribed, and `false` if rejected by the hub's topic limits
(or under `SseHub.None`).

<div class="ref-item" id="http-SseHub-subscriber_count"><a class="ref-name" href="#http-SseHub-subscriber_count">http.SseHub.subscriber_count</a></div>

```blood sig
fn http.SseHub.subscriber_count(topic: str) -> u64
```

Returns the number of connections currently subscribed to `topic`.

<div class="ref-item" id="http-SseHub-unsubscribe"><a class="ref-name" href="#http-SseHub-unsubscribe">http.SseHub.unsubscribe</a></div>

```blood sig
fn http.SseHub.unsubscribe(conn: ConnId, topic: str)
```

Removes `conn` from `topic` (no-op if not subscribed).

<div class="ref-item" id="http-SseHub-unsubscribe_all"><a class="ref-name" href="#http-SseHub-unsubscribe_all">http.SseHub.unsubscribe_all</a></div>

```blood sig
fn http.SseHub.unsubscribe_all(conn: ConnId)
```

Removes `conn` from every topic and drops its pending queued deliveries.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-flush_sse_hub"><a class="ref-name" href="#http-flush_sse_hub">http.flush_sse_hub</a></div>

```blood sig
pub fn flush_sse_hub<T: Transport>(mut r: Reactor, mut t: T, now_ms: u64) needs { SseHub, std.sys.Poll }
```

Drains all pending frames from `SseHub` into `r` through `t`, deduplicating and unsubscribing
any connection whose push reports `Stale`, `Closed`, or `Overflow`. Retains the single-reactor
claim on `r.id()` until the caller calls `SseHub.release_reactor(r.id())`; no-op if another
reactor owns the hub (`!SseHub.claim_reactor(r.id())`).

<div class="ref-item" id="http-flush_sse_hub_sockets"><a class="ref-name" href="#http-flush_sse_hub_sockets">http.flush_sse_hub_sockets</a></div>

```blood sig
pub fn flush_sse_hub_sockets(mut r: Reactor, t: SocketTransport, now_ms: u64) needs { SseHub, std.sys.Net, std.sys.Poll }
```

Like `flush_sse_hub`, writing frames through `SocketTransport`.

<div class="ref-item" id="http-SseFrame-data"><a class="ref-name" href="#http-SseFrame-data">http.SseFrame.data</a></div>

```blood sig
pub fn SseFrame.data(move data: str) -> SseFrame
```

Creates a data-only `SseFrame` with empty `event` and `id`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_SseDelivery">std.Eq for http.SseDelivery</code> <code id="http-Eq_for_SseFrame">std.Eq for http.SseFrame</code> <code id="http-Eq_for_SseHubConfig">std.Eq for http.SseHubConfig</code> <code id="http-Show_for_SseDelivery">std.Show for http.SseDelivery</code> <code id="http-Show_for_SseFrame">std.Show for http.SseFrame</code> <code id="http-Show_for_SseHubConfig">std.Show for http.SseHubConfig</code></p>


## pkg/http/server/static.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-ByteRange"><a class="ref-name" href="#http-ByteRange">http.ByteRange</a></div>

```blood sig
pub struct ByteRange { start: u64, end: u64 }
```

Resolved half-open byte interval `[start, end)` within a file (`start < end <= size`).

<div class="ref-item" id="http-FileHead"><a class="ref-name" href="#http-FileHead">http.FileHead</a></div>

```blood sig
pub struct FileHead { status: u16, content_type: str, etag: str, last_modified: str, total_len: u64, range: std.Option<ByteRange>, cache_control: std.Option<str>, nosniff: bool, is_head: bool }
```

Validated metadata and framing for an opened static file (`200` or `206`).

<div class="ref-item" id="http-FileOptions"><a class="ref-name" href="#http-FileOptions">http.FileOptions</a></div>

```blood sig
pub struct FileOptions { index: std.Option<str>, cache_control: std.Option<str>, symlinks: SymlinkPolicy, redirect_trailing_slash: bool, max_buffered_bytes: u64, nosniff: bool, sniff_content_type: bool }
```

Per-call options for `open_static_file` and `serve_file`.

Callers must still uphold the trusted-root precondition documented on `SymlinkPolicy`:
`symlinks` restricts static trees (and trailing-symlink swaps) and cannot defeat concurrent
untrusted directory-to-symlink/junction/reparse-point swaps until `std.sys.Fs` adds
handle-relative traversal (`open_at`).

- `index: std.Option<str>`: Default filename served for directories (validated as a single path segment; on Windows, colons, trailing `.` or space, and reserved DOS device names are also rejected).
- `max_buffered_bytes: u64`: Byte ceiling enforced by `serve_file` (and forwarded to `StaticReply.into_response`) on both `GET` and `HEAD`; selections larger than this return `413 Content Too Large`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-ByteRangeResult"><a class="ref-name" href="#http-ByteRangeResult">http.ByteRangeResult</a></div>

```blood sig
pub enum ByteRangeResult { None, Satisfied (ByteRange), Unsatisfiable, Ignore }
```

Result of parsing a `Range` header field against a representation of `size` bytes.

<div class="ref-item" id="http-Precondition"><a class="ref-name" href="#http-Precondition">http.Precondition</a></div>

```blood sig
pub enum Precondition { Proceed, NotModified, PreconditionFailed }
```

Outcome of evaluating RFC 9110 §13.2.2 request preconditions.

<div class="ref-item" id="http-StaticReply"><a class="ref-name" href="#http-StaticReply">http.StaticReply</a></div>

```blood sig
pub enum StaticReply { Reply (Response), File { head: FileHead, file: std.os.Fd, offset: u64, len: u64 } }
```

Outcome of `open_static_file`.

Structurally linear because `File` owns an open `std.os.Fd`; consume it with
`StaticReply.close`, `StaticReply.into_response`, or by destructuring `File` and closing
`file` via `std.sys.Fs`.

<div class="ref-item" id="http-SymlinkPolicy"><a class="ref-name" href="#http-SymlinkPolicy">http.SymlinkPolicy</a></div>

```blood sig
pub enum SymlinkPolicy { Forbid, WithinRoot }
```

How `open_static_file` and `serve_file` treat symbolic links inside a trusted `root` tree.

**Hard security precondition:** both variants require `root` to be a trusted directory tree
whose directories cannot be concurrently swapped for symlinks, junctions, or reparse points by
untrusted writers while serving. Because `std.sys.Fs` lacks handle-relative directory opens
(`open_at` + `O_NOFOLLOW` / `O_DIRECTORY`), neither variant prevents an intermediate directory
swap between `stat_os`/`resolve` and `open_os` from reaching a file outside `root`.

- `Forbid`: Rejects symlinks at `root`, every intermediate segment (`stat_os`), and the leaf (`OpenHow.ReadNonBlockNoFollow` plus `FileKind.File` and `Stat.file_id()` verification). Blocks static symlinks and trailing-symlink swaps, but does not prevent concurrent intermediate-directory replacement by untrusted writers.
- `WithinRoot`: Follows symlinks whose `Fs.resolve` target stays under the canonical `root`, then opens the resolved path with `OpenHow.ReadNonBlockNoFollow` and checks `FileKind.File` and `Stat.file_id()` parity. Intended for static trees; does not prevent concurrent intermediate-directory replacement by untrusted writers.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-ByteRange-len"><a class="ref-name" href="#http-ByteRange-len">http.ByteRange.len</a></div>

```blood sig
pub fn ByteRange.len(r: ByteRange) -> u64
```

Length in bytes of `r` (`r.end - r.start`, or `0` if `r.end <= r.start`).

<div class="ref-item" id="http-check_conditions"><a class="ref-name" href="#http-check_conditions">http.check_conditions</a></div>

```blood sig
pub fn check_conditions(req: WireRequest, rx: [u8], modified: Option<std.time.Timestamp>, etag: Option<str>) -> Precondition
```

Evaluates RFC 9110 §13.2.2 conditional request headers against an existing representation's
`modified` timestamp and `etag` across all matching header lines in `req`.

Precedence:
1. `If-Match` (strong comparison) -> `PreconditionFailed` on mismatch; when present, suppresses
   `If-Unmodified-Since`.
2. `If-Unmodified-Since` (floor-second comparison via [`http.parse_date`](pkg-http.html#http-parse_date)) -> `PreconditionFailed`
   when `modified` is strictly newer; malformed or duplicate values are ignored.
3. `If-None-Match` (weak comparison) -> `NotModified` for `GET`/`HEAD`, `PreconditionFailed`
   otherwise; when present, suppresses `If-Modified-Since`.
4. `If-Modified-Since` (`GET`/`HEAD` only, floor-second comparison) -> `NotModified` when
   `modified` is not strictly newer; malformed or duplicate values are ignored.

<div class="ref-item" id="http-file_etag"><a class="ref-name" href="#http-file_etag">http.file_etag</a></div>

```blood sig
pub fn file_etag(len: u64, modified: std.time.Timestamp) -> str
```

Builds a weak RFC 9110 `ETag` (`W/"<len_hex>-<sec_hex>-<nsec_hex>"`) from file length and
modification timestamp, omitting inode/device numbers. The tag is weak because `len` plus
`mtime` is not a proven strong validator: an in-place same-size replacement within the same
timestamp tick or coarser filesystem granularity can change bytes without changing metadata.
`If-None-Match` (weak comparison) still yields `304 Not Modified`, while `If-Match` and
`If-Range` (strong comparison, RFC 9110 §8.8.3.2, §13.1.1, §13.1.5) reject a weak `file_etag`
(`If-Match` returns `412` unless `*`; `If-Range` falls back to a full `200 OK`). Uses floor
division so pre-1970 negative timestamps format cleanly without unsigned wrap (prefixed with
`-`). Callers needing strong `If-Match` or `If-Range` validation must supply a proven strong
content-digest validator (such as SHA-256) directly to `check_conditions` or
`if_range_matches`.

<div class="ref-item" id="http-format_date"><a class="ref-name" href="#http-format_date">http.format_date</a></div>

```blood sig
pub fn format_date(t: std.time.Timestamp) -> str
```

Formats `t` as a 29-byte RFC 9110 §5.6.7 IMF-fixdate string (for example
`"Mon, 02 Nov 2026 23:15:04 GMT"`), reusing [`http.date_header`](pkg-http.html#http-date_header).

<div class="ref-item" id="http-if_range_matches"><a class="ref-name" href="#http-if_range_matches">http.if_range_matches</a></div>

```blood sig
pub fn if_range_matches(header: str, modified: Option<std.time.Timestamp>, etag: Option<str>) -> bool
```

Evaluates an RFC 9110 §13.1.5 `If-Range` header against `etag` (ignoring `modified`).

Accepts only a strong `ETag` match where both `header` and `etag` are valid strong entity-tags
(weak `W/` rejected on either side, no trailing bytes) with identical opaque-tag bytes.
Because `file_etag` emits weak tags (`W/"..."`), `open_static_file` declines `If-Range` and
serves a full `200 OK`; direct callers passing a proven strong entity-tag (such as a content
digest) still match.

HTTP-date `If-Range` values always return `false`: under RFC 9110 §8.8.2.2 and §13.1.5, an
origin server may only treat `Last-Modified` as a strong validator when it can guarantee the
representation did not change more than once within the second covered by that timestamp (not
merely by comparing `Last-Modified` against a later wall-clock `Date`, since a file fetched at
`12:00:00.100` and replaced at `12:00:00.900` shares the same second even when resumed at
`12:00:05`). Filesystem metadata alone cannot establish that guarantee.

<div class="ref-item" id="http-open_static_file"><a class="ref-name" href="#http-open_static_file">http.open_static_file</a></div>

```blood sig
pub fn open_static_file(root: std.path.OsPath, raw_path: str, req: Request, options: FileOptions = FileOptions {}) -> StaticReply needs { std.sys.Fs }
```

Resolves and opens `raw_path` beneath `root` for `req`, returning either a ready-to-send
control response (`304`, `308`, `404`, `405`, `412`, `416`, `500`) or `StaticReply.File`
holding a verified regular-file descriptor and exact byte range metadata.

**Hard security precondition:** `root` must be a trusted directory tree whose directories
cannot be concurrently swapped for symlinks, junctions, or reparse points by untrusted writers
while serving (see `SymlinkPolicy`).

`raw_path` must be the raw, undecoded sub-path (matching `req.path()` / `req.param()`): each
`/`-separated segment is percent-decoded once via `std.url.decode_segment` (on Windows, path
segments and `options.index` also reject colons, trailing `.` or space, and reserved DOS
device names). Directory listings
are never generated. `ETag` values are produced by `file_etag` (weak `W/"..."`), so
`If-None-Match` still yields `304`, `If-Match` matches only `*`, and `If-Range` (whether weak
entity-tag, strong entity-tag, or HTTP-date, which cannot be proven strong under RFC 9110
§8.8.2.2 from filesystem metadata alone) falls back to a full `200 OK`; plain `Range` without
`If-Range` still yields `206 Partial Content` on `GET`
(`Range` is ignored on `HEAD` per RFC 9110 §14.2). `Content-Type` is derived from the requested
filename (or configured `index`), not a resolved symlink target (known `text/*` extensions
append `; charset=utf-8` without reading the body for BOMs), falling back to `std.mime.sniff`
(`scriptable: false`) on unknown extensions (omitting `; charset=utf-8` on sniffed UTF-16
BOMs). `304 Not Modified` returns `Response.empty(304)` so `Content-Type` is omitted on the
wire by `write_response` and `Exchange`. On `HEAD`, control replies with a representation
(`308`, `404`, `412`, `416`, `500`) carry `Body.SizedEmpty` matching the equivalent `GET`
`Content-Length` and `Content-Type` with zero buffered bytes, and must be serialized under
`BodyMode.HeadOnly` (or `Exchange` `HEAD` handling). Does not require `std.sys.Clock`, so
future filesystem modification times are not clamped to message origination time.

<div class="ref-item" id="http-parse_byte_range"><a class="ref-name" href="#http-parse_byte_range">http.parse_byte_range</a></div>

```blood sig
pub fn parse_byte_range(header: str, size: u64) -> ByteRangeResult
```

Parses a single RFC 9110 §14.1.2 `bytes=` range specifier against a resource of `size` bytes.

Never traps on overflow. Returns `.None` for an empty header, `.Ignore` for unknown units,
malformed syntax, inverted bounds (`last < first`), or any comma-containing header (including
multi-range headers and trailing commas; per RFC 9110 §14.2 ignoring `Range` yields `200 OK`),
`.Unsatisfiable` for valid but out-of-bounds ranges (including `-0`, `first >= size`,
overflowing `first`, and any valid range against `size == 0`), and `.Satisfied` with a
half-open `[start, end)` interval otherwise (clamping `last >= size` to `size - 1`).

<div class="ref-item" id="http-serve_file"><a class="ref-name" href="#http-serve_file">http.serve_file</a></div>

```blood sig
pub fn serve_file(root: std.path.OsPath, raw_path: str, req: Request, options: FileOptions = FileOptions {}) -> Response needs { std.sys.Fs }
```

Serves a static file beneath `root` for `req` into a buffered `Response`, capped at
`options.max_buffered_bytes` on both `GET` and `HEAD`.

**Hard security precondition:** `root` must be a trusted directory tree whose directories
cannot be concurrently swapped for symlinks, junctions, or reparse points by untrusted writers
while serving (see `SymlinkPolicy`).

<div class="ref-item" id="http-StaticReply-close"><a class="ref-name" href="#http-StaticReply-close">http.StaticReply.close</a></div>

```blood sig
pub fn StaticReply.close(move r: StaticReply) needs { std.sys.Fs }
```

Closes any open file descriptor held by `r`.

<div class="ref-item" id="http-StaticReply-into_response"><a class="ref-name" href="#http-StaticReply-into_response">http.StaticReply.into_response</a></div>

```blood sig
pub fn StaticReply.into_response(move r: StaticReply, max_bytes: u64) -> Response needs { std.sys.Fs }
```

Consumes `r` (closing any open descriptor) and converts it into a buffered `Response`.

For both `GET` and `HEAD`, returns `413 Content Too Large` when the selected byte count exceeds
`max_bytes` (so `HEAD` matches `GET`'s status selection). For `GET`, returns `500 Internal
Server Error` if the file shrinks mid-read or fails to read. For `HEAD`, skips reading file
bytes and returns `Body.Empty` when `len == 0` or `Body.SizedEmpty(len)` when `len > 0` (and
returns `Body.SizedEmpty` on `413`/`500` matching `GET`'s declared `Content-Length` and
`Content-Type`), so `write_response` under `BodyMode.HeadOnly` and `Exchange` `HEAD`
responses emit the exact `Content-Length` without reading or sending body bytes. Serializing a
non-zero `Body.SizedEmpty` as a full body (`BodyMode.Full`) fails closed with `500 Internal
Server Error` and `Content-Length: 0`. Callers that need zero-copy streaming or files larger
than `max_bytes` should call `open_static_file` and `StaticReply.write_head` directly.

<div class="ref-item" id="http-StaticReply-write_head"><a class="ref-name" href="#http-StaticReply-write_head">http.StaticReply.write_head</a></div>

```blood sig
pub fn StaticReply.write_head(head: FileHead, mut tx: std.bytes.Bytes, date: [u8], close: bool)
```

Writes the HTTP/1.1 status line, headers, exact `Content-Length`, and terminating blank line
for `head` into `tx`, ready for `std.sys.Net.sendfile` or a `HEAD` reply.

Follows `pkg/http`'s appender convention (`mut tx` directly after `head`, matching
`PreparedReply.write` and `ResponseWriter.*`). All header values and `date` are validated
against CR/LF/control-byte injection; empty, OWS-only, or invalid `content_type` falls back
to `application/octet-stream` and empty, OWS-only, or invalid `cache_control` is omitted.
Emits `500 Internal Server Error` with `Content-Length: 0` if a
caller-constructed `head` has an invalid `status`/`range` combination.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_ByteRange">std.Eq for http.ByteRange</code> <code id="http-Eq_for_ByteRangeResult">std.Eq for http.ByteRangeResult</code> <code id="http-Eq_for_Precondition">std.Eq for http.Precondition</code> <code id="http-Eq_for_SymlinkPolicy">std.Eq for http.SymlinkPolicy</code> <code id="http-Show_for_ByteRange">std.Show for http.ByteRange</code> <code id="http-Show_for_ByteRangeResult">std.Show for http.ByteRangeResult</code> <code id="http-Show_for_Precondition">std.Show for http.Precondition</code> <code id="http-Show_for_SymlinkPolicy">std.Show for http.SymlinkPolicy</code></p>


## pkg/http/server/ticker.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="http-Ticker"><a class="ref-name" href="#http-Ticker">http.Ticker</a></div>

```blood sig
pub service Ticker default Ticker.None
```

Periodic reactor tick hook invoked by `serve_exchange` / `serve_exchange_on` according to
`ServeOptions.tick_ms`. Return `TickAction.Stop` to initiate graceful drain.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="http-Ticker-None"><a class="ref-name" href="#http-Ticker-None">http.Ticker.None</a></div>

```blood sig
pub layer http.Ticker.None: Ticker
```

Default no-op `Ticker` layer that always returns `TickAction.Continue`.

<p class="ref-kind">Service operations</p>

<div class="ref-item" id="http-Ticker-on_tick"><a class="ref-name" href="#http-Ticker-on_tick">http.Ticker.on_tick</a></div>

```blood sig
fn http.Ticker.on_tick(now_ms: u64) -> TickAction
```

Called with the current monotonic clock reading in milliseconds.


## pkg/http/server/timer_wheel.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-TimerWheel"><a class="ref-name" href="#http-TimerWheel">http.TimerWheel</a></div>

```blood sig
pub struct TimerWheel
```

One optional millisecond deadline per dense caller-owned slot in a 2-tier hierarchical wheel.
Nothing is heap-allocated until a slot is armed, and steady-state `set`, cancel, `next`, and
`pop_due` perform zero heap allocations once `slots` has grown to the highest slot index.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-TimerWheel-due_of"><a class="ref-name" href="#http-TimerWheel-due_of">http.TimerWheel.due_of</a></div>

```blood sig
pub fn TimerWheel.due_of(w: TimerWheel, slot: u64) -> Option<u64>
```

Exact armed deadline of `slot`, or `None` when unarmed or out of range.

<div class="ref-item" id="http-TimerWheel-is_empty"><a class="ref-name" href="#http-TimerWheel-is_empty">http.TimerWheel.is_empty</a></div>

```blood sig
pub fn TimerWheel.is_empty(w: TimerWheel) -> bool
```

Whether no slot has an armed deadline.

<div class="ref-item" id="http-TimerWheel-len"><a class="ref-name" href="#http-TimerWheel-len">http.TimerWheel.len</a></div>

```blood sig
pub fn TimerWheel.len(w: TimerWheel) -> u64
```

Number of currently armed slots.

<div class="ref-item" id="http-TimerWheel-new"><a class="ref-name" href="#http-TimerWheel-new">http.TimerWheel.new</a></div>

```blood sig
pub fn TimerWheel.new() -> TimerWheel
```

An empty timer wheel. Nothing is allocated until a slot is armed.

<div class="ref-item" id="http-TimerWheel-next"><a class="ref-name" href="#http-TimerWheel-next">http.TimerWheel.next</a></div>

```blood sig
pub fn TimerWheel.next(w: TimerWheel) -> Option<u64>
```

Exact smallest `due_ms` across all armed slots, or `None` when empty.

<div class="ref-item" id="http-TimerWheel-next_cached"><a class="ref-name" href="#http-TimerWheel-next_cached">http.TimerWheel.next_cached</a></div>

```blood sig
pub fn TimerWheel.next_cached(mut w: TimerWheel) -> Option<u64>
```

Like `TimerWheel.next`, caching a recomputed bucket minimum so repeated calls stay `O(1)`.

<div class="ref-item" id="http-TimerWheel-pop_due"><a class="ref-name" href="#http-TimerWheel-pop_due">http.TimerWheel.pop_due</a></div>

```blood sig
pub fn TimerWheel.pop_due(mut w: TimerWheel, now_ms: u64) -> Option<u64>
```

Removes and returns one armed slot whose `due_ms <= now_ms`, or `None` when nothing is due.

<div class="ref-item" id="http-TimerWheel-set"><a class="ref-name" href="#http-TimerWheel-set">http.TimerWheel.set</a></div>

```blood sig
pub fn TimerWheel.set(mut w: TimerWheel, slot: u64, due: Option<u64>) requires slot < std.u32.MAX_U64
```

Arms `slot` with exact millisecond deadline `due`, moves an existing deadline (re-arming to
the same value is an `O(1)` no-op), or (`None`) cancels it.


## pkg/http/server/uring_reactor.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-uring-ExitState"><a class="ref-name" href="#http-uring-ExitState">http.uring.ExitState</a></div>

```blood sig
pub struct http.uring.ExitState { ever_entered: bool, stopped: bool, has_fatal: bool }
```

Terminal state flags for [`http.uring.classify_exit`](pkg-http.html#http-uring-classify_exit).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-uring-ExitKind"><a class="ref-name" href="#http-uring-ExitKind">http.uring.ExitKind</a></div>

```blood sig
pub enum http.uring.ExitKind { Unavailable, Stopped, Failed }
```

Shared with `pkg/grpc`: reactor exit classification.

<div class="ref-item" id="http-uring-SendPush"><a class="ref-name" href="#http-uring-SendPush">http.uring.SendPush</a></div>

```blood sig
pub enum http.uring.SendPush { Queued, Empty { buf: std.bytes.Bytes }, Full { buf: std.bytes.Bytes }, InvalidFd { buf: std.bytes.Bytes } }
```

Result of queuing one `SEND` SQE; shared with `pkg/grpc`.

<div class="ref-item" id="http-UringRunOutcome"><a class="ref-name" href="#http-UringRunOutcome">http.UringRunOutcome</a></div>

```blood sig
pub enum UringRunOutcome { Unavailable, Stopped }
```

Outcome of `try_serve_router_uring`: either `io_uring` was unavailable before entering
service (caller can fall back to the `Poll` `Reactor`) or the server stopped cleanly.

- `Unavailable`: `io_uring` could not be opened or entered before serving; no connections were accepted.
- `Stopped`: The reactor stopped: after `on_tick` returned `TickAction.Stop` and a drain, or without one because the task scope around it was cancelled.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-uring-GEN_MASK"><a class="ref-name" href="#http-uring-GEN_MASK">http.uring.GEN_MASK</a></div>

```blood sig
pub const http.uring.GEN_MASK: u64
```

Mask of the 26-bit generation field in a CQE `user_data` (shared with `pkg/grpc`).

<div class="ref-item" id="http-uring-LINUX_ECANCELED"><a class="ref-name" href="#http-uring-LINUX_ECANCELED">http.uring.LINUX_ECANCELED</a></div>

```blood sig
pub const http.uring.LINUX_ECANCELED: i32
```

Negated Linux `ECANCELED` errno (`-errno`), kept numeric so this file compiles on macOS and Windows (shared with `pkg/grpc`).

<div class="ref-item" id="http-uring-LINUX_ENOBUFS"><a class="ref-name" href="#http-uring-LINUX_ENOBUFS">http.uring.LINUX_ENOBUFS</a></div>

```blood sig
pub const http.uring.LINUX_ENOBUFS: i32
```

Negated Linux `ENOBUFS` errno (`-errno`), kept numeric so this file compiles on macOS and Windows (shared with `pkg/grpc`).

<div class="ref-item" id="http-uring-LINUX_ENOTSOCK"><a class="ref-name" href="#http-uring-LINUX_ENOTSOCK">http.uring.LINUX_ENOTSOCK</a></div>

```blood sig
pub const http.uring.LINUX_ENOTSOCK: i32
```

Negated Linux `ENOTSOCK` errno (`-errno`), kept numeric so this file compiles on macOS and Windows (shared with `pkg/grpc`).

<div class="ref-item" id="http-uring-LINUX_EOPNOTSUPP"><a class="ref-name" href="#http-uring-LINUX_EOPNOTSUPP">http.uring.LINUX_EOPNOTSUPP</a></div>

```blood sig
pub const http.uring.LINUX_EOPNOTSUPP: i32
```

Negated Linux `EOPNOTSUPP` errno (`-errno`), kept numeric so this file compiles on macOS and Windows (shared with `pkg/grpc`).

<div class="ref-item" id="http-uring-MAX_CQES_PER_TURN"><a class="ref-name" href="#http-uring-MAX_CQES_PER_TURN">http.uring.MAX_CQES_PER_TURN</a></div>

```blood sig
pub const http.uring.MAX_CQES_PER_TURN: u32
```

Completions a turn handles at most before it looks at its timers and for a cancel again (shared with `pkg/grpc`).

<div class="ref-item" id="http-uring-SLOT_MASK"><a class="ref-name" href="#http-uring-SLOT_MASK">http.uring.SLOT_MASK</a></div>

```blood sig
pub const http.uring.SLOT_MASK: u64
```

Mask of the 32-bit slot field in a CQE `user_data` (shared with `pkg/grpc`).

<div class="ref-item" id="http-uring-TAG_ACCEPT"><a class="ref-name" href="#http-uring-TAG_ACCEPT">http.uring.TAG_ACCEPT</a></div>

```blood sig
pub const http.uring.TAG_ACCEPT: u64
```

Tag value for `ACCEPT` SQEs (shared with `pkg/grpc`).

<div class="ref-item" id="http-uring-TAG_CANCEL"><a class="ref-name" href="#http-uring-TAG_CANCEL">http.uring.TAG_CANCEL</a></div>

```blood sig
pub const http.uring.TAG_CANCEL: u64
```

Tag value for `ASYNC_CANCEL` SQEs (shared with `pkg/grpc`).

<div class="ref-item" id="http-uring-TAG_POLL"><a class="ref-name" href="#http-uring-TAG_POLL">http.uring.TAG_POLL</a></div>

```blood sig
pub const http.uring.TAG_POLL: u64
```

Tag value for `POLL_ADD` SQEs (shared with `pkg/grpc`).

<div class="ref-item" id="http-uring-TAG_RECV"><a class="ref-name" href="#http-uring-TAG_RECV">http.uring.TAG_RECV</a></div>

```blood sig
pub const http.uring.TAG_RECV: u64
```

Tag value for `RECV` SQEs (shared with `pkg/grpc`).

<div class="ref-item" id="http-uring-TAG_SEND"><a class="ref-name" href="#http-uring-TAG_SEND">http.uring.TAG_SEND</a></div>

```blood sig
pub const http.uring.TAG_SEND: u64
```

Tag value for `SEND` SQEs (shared with `pkg/grpc`).

<div class="ref-item" id="http-uring-TAG_STOP"><a class="ref-name" href="#http-uring-TAG_STOP">http.uring.TAG_STOP</a></div>

```blood sig
pub const http.uring.TAG_STOP: u64
```

Tag value for stop-wake SQEs (shared with `pkg/grpc`).

<div class="ref-item" id="http-uring-TAG_TIMEOUT"><a class="ref-name" href="#http-uring-TAG_TIMEOUT">http.uring.TAG_TIMEOUT</a></div>

```blood sig
pub const http.uring.TAG_TIMEOUT: u64
```

Tag value for timeout SQEs (shared with `pkg/grpc`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-try_serve_router_uring"><a class="ref-name" href="#http-try_serve_router_uring">http.try_serve_router_uring</a></div>

```blood sig
pub fn try_serve_router_uring(listener: std.os.Fd, router: Router, options: ServeOptions, on_tick: |u64| -> TickAction) -> UringRunOutcome needs { App, std.sys.Net, std.sys.Clock } fails { std.sys.IoError }
```

Linux `io_uring` server loop for `router` and the provided `App` on caller-owned `listener`,
invoked by default from `serve`, `serve_with`, and `serve_on` when `Net` and `Poll` are
both host-backed. Never closes `listener`. Returns `UringRunOutcome.Unavailable` with zero
side effects when `io_uring` cannot be opened or entered (callers can fall back to the `Poll`
`Reactor`), or `UringRunOutcome.Stopped` after `on_tick` returns `TickAction.Stop` and
draining ends, or without a drain when the task scope around it is cancelled.

Blocking waits use [`std.sys.Uring.submit_and_wait`](std-sys.html#std-sys-Uring-submit_and_wait) with `std.rt.enter_blocking(.Syscall)`,
`pool_host_wait_slice_ns` rescue slicing, enclosing `scope` cancellation wakeup (or a single
`CANCEL_POLL_SLICE_NS`-capped wait per call once already cancelled, matching
[`std.sys.Poll.Live`](std-sys.html#std-sys-Poll-Live), so loops are throttled rather than spun), and `-std.os.EINTR`
propagation (retried on the next reactor turn so ticks and shutdown checks run).

<div class="ref-item" id="http-uring-accept_is_fatal"><a class="ref-name" href="#http-uring-accept_is_fatal">http.uring.accept_is_fatal</a></div>

```blood sig
pub fn http.uring.accept_is_fatal(cfd: i32, ever_entered: bool) -> bool
```

True iff an `ACCEPT` CQE error is permanent (`EPERM`/`EOPNOTSUPP` trigger fallback only before entry); shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-cancel_once"><a class="ref-name" href="#http-uring-cancel_once">http.uring.cancel_once</a></div>

```blood sig
pub fn http.uring.cancel_once(mut ring: std.sys.Uring, target_ud: u64, ud: u64) -> bool
```

Pushes one typed cancel for `target_ud`, returning false when the ring is closed/uninitialized, the SQ is full, reserved tag bits (61..63) are set on `target_ud` or `ud`, or `SEND` `user_data` is unknown; shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-classify_exit"><a class="ref-name" href="#http-uring-classify_exit">http.uring.classify_exit</a></div>

```blood sig
pub fn http.uring.classify_exit(state: http.uring.ExitState) -> http.uring.ExitKind
```

Reactor exit classification; shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-flush_sq"><a class="ref-name" href="#http-uring-flush_sq">http.uring.flush_sq</a></div>

```blood sig
pub fn http.uring.flush_sq(mut ring: std.sys.Uring)
```

Submits queued SQEs without waiting for completions; shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-gen"><a class="ref-name" href="#http-uring-gen">http.uring.gen</a></div>

```blood sig
pub fn http.uring.gen(ud: u64) -> u64
```

Extracts the 26-bit generation from a CQE `user_data` word; shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-is_native_fd"><a class="ref-name" href="#http-uring-is_native_fd">http.uring.is_native_fd</a></div>

```blood sig
pub fn http.uring.is_native_fd(fd: i32) -> bool needs { std.sys.Net }
```

True iff `fd` has a native host descriptor under the active `std.sys.Net` layer; shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-is_transient_cqe"><a class="ref-name" href="#http-uring-is_transient_cqe">http.uring.is_transient_cqe</a></div>

```blood sig
pub fn http.uring.is_transient_cqe(res: i32) -> bool
```

True iff a CQE error code is transient (`EAGAIN` / `EINTR`) and should be retried; shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-next_gen"><a class="ref-name" href="#http-uring-next_gen">http.uring.next_gen</a></div>

```blood sig
pub fn http.uring.next_gen(mut gen_next: u64) -> u64
```

Allocates the next non-zero 26-bit generation (`1..=GEN_MASK`), wrapping past 0; shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-push_cancel"><a class="ref-name" href="#http-uring-push_cancel">http.uring.push_cancel</a></div>

```blood sig
pub fn http.uring.push_cancel(mut ring: std.sys.Uring, mut pending_cancel: Vec<u64>, target_ud: u64)
```

Cancels `target_ud`, retrying after a flush and deferring to `pending_cancel` if still full; shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-push_poll"><a class="ref-name" href="#http-uring-push_poll">http.uring.push_poll</a></div>

```blood sig
pub fn http.uring.push_poll(mut ring: std.sys.Uring, fd: i32, ud: u64) -> bool needs { std.sys.Net }
```

Queues a multishot `POLL_ADD` for `fd`, flushing once on pressure; shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-push_send_once"><a class="ref-name" href="#http-uring-push_send_once">http.uring.push_send_once</a></div>

```blood sig
pub fn http.uring.push_send_once(mut ring: std.sys.Uring, fd: i32, move tx: std.bytes.Bytes, from: u64, ud: u64) -> http.uring.SendPush needs { std.sys.Net }
```

Tries one `SEND` push for `fd` without flushing; shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-push_send_retry"><a class="ref-name" href="#http-uring-push_send_retry">http.uring.push_send_retry</a></div>

```blood sig
pub fn http.uring.push_send_retry(mut ring: std.sys.Uring, fd: i32, move tx: std.bytes.Bytes, from: u64, ud: u64) -> http.uring.SendPush needs { std.sys.Net }
```

Pushes `SEND` for `fd`, flushing and retrying once when the SQ is full; shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-shutdown_rd"><a class="ref-name" href="#http-uring-shutdown_rd">http.uring.shutdown_rd</a></div>

```blood sig
pub fn http.uring.shutdown_rd(ring: std.sys.Uring, fd: i32) needs { std.sys.Net }
```

Synchronously invokes `shutdown(2)` for the read half on `fd`'s native descriptor when available; shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-shutdown_rdwr"><a class="ref-name" href="#http-uring-shutdown_rdwr">http.uring.shutdown_rdwr</a></div>

```blood sig
pub fn http.uring.shutdown_rdwr(ring: std.sys.Uring, fd: i32) needs { std.sys.Net }
```

Synchronously invokes `shutdown(2)` for the read and write halves on `fd`'s native descriptor when available; shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-slot"><a class="ref-name" href="#http-uring-slot">http.uring.slot</a></div>

```blood sig
pub fn http.uring.slot(ud: u64) -> u64
```

Extracts the 32-bit slot index from a CQE `user_data` word; shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-tag"><a class="ref-name" href="#http-uring-tag">http.uring.tag</a></div>

```blood sig
pub fn http.uring.tag(ud: u64) -> u64
```

Extracts the 3-bit tag from a CQE `user_data` word; shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-take_bytes"><a class="ref-name" href="#http-uring-take_bytes">http.uring.take_bytes</a></div>

```blood sig
pub fn http.uring.take_bytes(mut b: std.bytes.Bytes) -> std.bytes.Bytes
```

Moves `b` out and leaves an empty buffer in its place; shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-tune_tcp"><a class="ref-name" href="#http-uring-tune_tcp">http.uring.tune_tcp</a></div>

```blood sig
pub fn http.uring.tune_tcp(ring: std.sys.Uring, fd: i32) needs { std.sys.Net }
```

Applies `ring.tune_tcp` to `fd`'s native descriptor when available; shared with `pkg/grpc`.

<div class="ref-item" id="http-uring-user_data"><a class="ref-name" href="#http-uring-user_data">http.uring.user_data</a></div>

```blood sig
pub fn http.uring.user_data(tag: u64, gen: u64, slot: u64) -> u64
```

Packs `(tag, gen, slot)` into a CQE `user_data` word; shared with `pkg/grpc`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_UringRunOutcome">Eq for http.UringRunOutcome</code> <code id="http-uring-Eq_for_ExitKind">Eq for http.uring.ExitKind</code> <code id="http-uring-Eq_for_ExitState">Eq for http.uring.ExitState</code> <code id="http-uring-Show_for_ExitKind">Show for http.uring.ExitKind</code> <code id="http-uring-Show_for_ExitState">Show for http.uring.ExitState</code></p>


## pkg/http/server/worker.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="http-WorkerHandler"><a class="ref-name" href="#http-WorkerHandler">http.WorkerHandler</a></div>

```blood sig
pub shareable service WorkerHandler default WorkerHandler.None
```

Shareable handler service invoked on worker tasks for `BodyPlan.Worker` routes.

Unlike `Exchange` (which is intentionally non-`shareable` for single-threaded reactor state),
`WorkerHandler` runs concurrently across the pool and receives the owned, fully-buffered
`Request` plus its `RequestMeta` and `CompletedBody`. The remaining lifecycle hooks
(`Exchange.on_send`, `Exchange.pull`, `Exchange.pipe_chunk`, `Exchange.on_close`) still
run on the reactor thread.

Subscribe connections only to one `SseHub`, provided around both `WorkerPool.run` and
[`http.WorkerLane.FromPool`](pkg-http.html#http-WorkerLane-FromPool). Workers remove a late outcome's connection from the hub around
`run`, and the lane removes every other dropped connection from its own.

<div class="ref-item" id="http-WorkerLane"><a class="ref-name" href="#http-WorkerLane">http.WorkerLane</a></div>

```blood sig
pub service WorkerLane default WorkerLane.None
```

Reactor-facing seam connecting `BodyPlan.Worker` routes to a bounded offload worker pool.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="http-WorkerHandler-None"><a class="ref-name" href="#http-WorkerHandler-None">http.WorkerHandler.None</a></div>

```blood sig
pub layer http.WorkerHandler.None: WorkerHandler
```

Default `WorkerHandler` returning `501 Not Implemented`.

<div class="ref-item" id="http-WorkerLane-FromPool"><a class="ref-name" href="#http-WorkerLane-FromPool">http.WorkerLane.FromPool</a></div>

```blood sig
pub layer http.WorkerLane.FromPool(pool: WorkerPool): WorkerLane needs { SseHub }
```

`WorkerLane` layer backed by an externally-managed `WorkerPool`. Provide it inside the
`SseHub` its reactor flushes, so connections whose outcomes were dropped leave that hub.

<div class="ref-item" id="http-WorkerLane-None"><a class="ref-name" href="#http-WorkerLane-None">http.WorkerLane.None</a></div>

```blood sig
pub layer http.WorkerLane.None: WorkerLane
```

Zero-cost default `WorkerLane` that keeps `BodyPlan.Worker` routes inline on `Exchange`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-WorkerConfig"><a class="ref-name" href="#http-WorkerConfig">http.WorkerConfig</a></div>

```blood sig
pub struct WorkerConfig { offload: OffloadOptions, workers: u64, max_response_bytes: u64 }
```

Configuration for `WorkerPool`.

- `offload: OffloadOptions`: Bounded admission ceiling and `Retry-After` policy (`max_in_flight == 0` sheds every request).
- `workers: u64`: Number of concurrent worker tasks. `0` picks `min(offload.max_in_flight, 4)`, or `WorkerPool.max_workers` when that is lower. A count above `WorkerPool.max_workers` is never clamped: `WorkerPool.new` fails with `WorkerLimitExceeded`. The cap is per pool and nothing reserves threads across pools, so pools that run at once must keep their combined workers within it.
- `max_response_bytes: u64`: Maximum serialized `Outcome.Reply` bytes accepted back onto the reactor (`0` uses `DEFAULT_WORKER_MAX_RESPONSE_BYTES`). Streaming outcomes use their own queue limits.

<div class="ref-item" id="http-WorkerLimitExceeded"><a class="ref-name" href="#http-WorkerLimitExceeded">http.WorkerLimitExceeded</a></div>

```blood sig
pub struct WorkerLimitExceeded { requested: u64, limit: u64 }
```

Returned by `WorkerPool.new` when `config.workers` exceeds `WorkerPool.max_workers`.

- `requested: u64`: The rejected `config.workers`.
- `limit: u64`: The most workers one pool may have in this process.

<div class="ref-item" id="http-WorkerPool"><a class="ref-name" href="#http-WorkerPool">http.WorkerPool</a></div>

```blood sig
pub struct WorkerPool
```

Reference-counted, thread-safe handle to a bounded offload worker pool backed by
`OffloadQueue` and [`std.sync.Channel`](std-sync.html#std-sync-Channel).

Clone with `WorkerPool.share` and release every handle with `WorkerPool.release` (matching
`ServerHandle`).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-DEFAULT_WORKER_MAX_RESPONSE_BYTES"><a class="ref-name" href="#http-DEFAULT_WORKER_MAX_RESPONSE_BYTES">http.DEFAULT_WORKER_MAX_RESPONSE_BYTES</a></div>

```blood sig
pub const DEFAULT_WORKER_MAX_RESPONSE_BYTES: u64
```

Default ceiling on a single serialized worker `Outcome.Reply` buffered on the reactor (16 MiB).

<p class="ref-kind">Service operations</p>

<div class="ref-item" id="http-WorkerHandler-handle"><a class="ref-name" href="#http-WorkerHandler-handle">http.WorkerHandler.handle</a></div>

```blood sig
fn http.WorkerHandler.handle(meta: RequestMeta, mut req: Request, body: CompletedBody) -> Outcome
```

Handles one offloaded `BodyPlan.Worker` request and returns its `Outcome`.

`Outcome.Reply` keeps the connection alive unless the client asked to close, it reached
`Config.max_requests`, the reactor is draining, or `Exchange.on_send` adds
`Connection: close`. Reads pause while the worker runs, so requests pipelined behind this one
wait for its reply. They are discarded only when the connection closes or the outcome is
`Outcome.Sse`, `Outcome.Pull` or `Outcome.Pipe`.

`Outcome.Upgrade` is rejected with `501 Not Implemented`. For `Outcome.Sse`, subscribe the
connection in `Exchange.on_send`: it is not an open SSE stream while the worker still runs, so
`SseHub` drops a subscriber that receives a frame before then. A keep-alive reply removes the
connection from `SseHub`, because its next request has the same `ConnId`.

<div class="ref-item" id="http-WorkerLane-claim_reactor"><a class="ref-name" href="#http-WorkerLane-claim_reactor">http.WorkerLane.claim_reactor</a></div>

```blood sig
fn http.WorkerLane.claim_reactor(reactor_id: u64, move wake: OffloadWake) -> bool
```

Binds this lane to `reactor_id` with its wake handle. Returns `false` if already bound to a
different reactor, shut down, or still running a job or release cleanup for a different reactor
(always releasing `wake` on failure). That last case protects outstanding `SseHub` removals: it
ends once every job started for that reactor has finished, and its workers and `release_reactor`
have made every removal they owe. It does not wait for `release_reactor` to cancel unstarted
jobs, which happens after ownership clears.

<div class="ref-item" id="http-WorkerLane-drain_into"><a class="ref-name" href="#http-WorkerLane-drain_into">http.WorkerLane.drain_into</a></div>

```blood sig
fn http.WorkerLane.drain_into(reactor_id: u64, mut out: std.Vec<OffloadResult<Outcome>>) -> u64
```

Drains all completed worker outcomes for `reactor_id` into `out` and returns the count appended.

<div class="ref-item" id="http-WorkerLane-in_flight"><a class="ref-name" href="#http-WorkerLane-in_flight">http.WorkerLane.in_flight</a></div>

```blood sig
fn http.WorkerLane.in_flight() -> u64
```

Number of worker jobs currently admitted (queued, running, or awaiting reactor drain), plus
any still-running detached jobs or in-progress `SseHub` unsubscribe batches from a
released or closed reactor. When an open, unbound pool reaches `0`, another reactor may
claim it.

<div class="ref-item" id="http-WorkerLane-is_active"><a class="ref-name" href="#http-WorkerLane-is_active">http.WorkerLane.is_active</a></div>

```blood sig
fn http.WorkerLane.is_active() -> bool
```

Whether an active worker pool is wired (`false` for `WorkerLane.None`, where `BodyPlan.Worker`
routes fall through to `Exchange.handle` inline).

<div class="ref-item" id="http-WorkerLane-is_closed"><a class="ref-name" href="#http-WorkerLane-is_closed">http.WorkerLane.is_closed</a></div>

```blood sig
fn http.WorkerLane.is_closed() -> bool
```

Whether an active worker pool has been closed via `WorkerPool.close`.

<div class="ref-item" id="http-WorkerLane-max_response_bytes"><a class="ref-name" href="#http-WorkerLane-max_response_bytes">http.WorkerLane.max_response_bytes</a></div>

```blood sig
fn http.WorkerLane.max_response_bytes() -> u64
```

Maximum serialized response bytes accepted per completed worker `Outcome.Reply`.

<div class="ref-item" id="http-WorkerLane-release_reactor"><a class="ref-name" href="#http-WorkerLane-release_reactor">http.WorkerLane.release_reactor</a></div>

```blood sig
fn http.WorkerLane.release_reactor(reactor_id: u64)
```

Detaches `reactor_id`, closing its completion queue and cancelling any queued unstarted jobs.

<div class="ref-item" id="http-WorkerLane-try_submit"><a class="ref-name" href="#http-WorkerLane-try_submit">http.WorkerLane.try_submit</a></div>

```blood sig
fn http.WorkerLane.try_submit(reactor_id: u64, conn: ConnId, meta: RequestMeta, move req: Request, move body: CompletedBody) -> std.Result<(), (Overloaded, Request)>
```

Admits and enqueues one worker request for `conn` owned by `reactor_id`. On wrong owner,
saturation, or shutdown, returns `Overloaded` alongside the untouched `req`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-WorkerPool-close"><a class="ref-name" href="#http-WorkerPool-close">http.WorkerPool.close</a></div>

```blood sig
pub fn WorkerPool.close(pool: WorkerPool)
```

Closes `pool` idempotently: rejects future submissions with `Overloaded`, closes its work
channel so `WorkerPool.run` workers exit once idle, cancels and zeroizes unstarted queued
jobs, and wipes the outcomes in any attached completion queue.

It never touches the caller's `SseHub`. It records the connections of the wiped outcomes, then
signals the owning reactor's wake. That reactor's [`http.WorkerLane.FromPool`](pkg-http.html#http-WorkerLane-FromPool) removes them from
its own hub on its next `drain_into` or `release_reactor` call.

<div class="ref-item" id="http-WorkerPool-in_flight"><a class="ref-name" href="#http-WorkerPool-in_flight">http.WorkerPool.in_flight</a></div>

```blood sig
pub fn WorkerPool.in_flight(pool: WorkerPool) -> u64
```

Number of worker jobs currently admitted (queued, running, or awaiting reactor drain), plus
any still-running detached jobs or in-progress `SseHub` unsubscribe batches from a
released or closed reactor. When an open, unbound pool reaches `0`, another reactor may
claim it.

<div class="ref-item" id="http-WorkerPool-max_workers"><a class="ref-name" href="#http-WorkerPool-max_workers">http.WorkerPool.max_workers</a></div>

```blood sig
pub fn WorkerPool.max_workers() -> u64 needs { std.tasks.Tasks }
```

The most workers `WorkerPool.new` accepts for one pool: three quarters of
[`std.tasks.Tasks.carrier_limit`](std-tasks.html#std-tasks-Tasks-carrier_limit), rounded down, and at least one. The rest stays free for the
reactor and other tasks, but `0` carriers remain free when `carrier_limit() <= 1`. Under
`std.tasks.PoolTasks` the first call sets up the native pool page.

<div class="ref-item" id="http-WorkerPool-new"><a class="ref-name" href="#http-WorkerPool-new">http.WorkerPool.new</a></div>

```blood sig
pub fn WorkerPool.new(config: WorkerConfig) -> WorkerPool needs { std.tasks.Tasks } fails { WorkerLimitExceeded }
```

Allocates a new `WorkerPool` with `config`. Fork `WorkerPool.run` to serve queued work,
and call `WorkerPool.close` before joining.

Fails with `WorkerLimitExceeded` when `config.workers` exceeds `WorkerPool.max_workers`. That
cap is per pool: this never counts the workers of other pools. It comes from
[`std.tasks.Tasks.carrier_limit`](std-tasks.html#std-tasks-Tasks-carrier_limit), so call this under the layer that will run the pool. Under
`std.tasks.PoolTasks` the first call sets up the native pool page.

<div class="ref-item" id="http-WorkerPool-release"><a class="ref-name" href="#http-WorkerPool-release">http.WorkerPool.release</a></div>

```blood sig
pub fn WorkerPool.release(move pool: WorkerPool)
```

Releases one reference to `pool`. When the final handle drops, drains and zeroizes any
remaining queued work and completion buffers. Like `WorkerPool.close`, it leaves `SseHub`
alone, so call `WorkerLane.release_reactor` first.

<div class="ref-item" id="http-WorkerPool-run"><a class="ref-name" href="#http-WorkerPool-run">http.WorkerPool.run</a></div>

```blood sig
pub fn WorkerPool.run(pool: WorkerPool) needs { WorkerHandler, SseHub, std.tasks.Tasks }
```

Runs `pool`'s worker tasks inside a structured `scope` until `WorkerPool.close` is called
and joins all workers. If the calling task is cancelled first, each worker finishes the request it
has (an idle one may still get one that arrives just then, and on VM fibers those still queued)
and leaves, and `run` closes `pool` itself, so no request waits for a worker that is gone.
Returns immediately if already started, already closed, or configured with `max_in_flight == 0`.

An outcome finished after its queue closed is wiped, and its connection is removed from the
`SseHub` provided around `run`. Keep `run` under the same hub that `WorkerHandler` subscribes
connections to. Another reactor cannot claim `pool` until every job already started for the
previous one has finished and its worker has made that removal. A `ConnId` is only unique within
its reactor, so join `run` before giving the hub to a reactor that does not use `pool`. Call
`WorkerLane.release_reactor` before releasing the final `WorkerPool` handle.

<div class="ref-item" id="http-WorkerPool-share"><a class="ref-name" href="#http-WorkerPool-share">http.WorkerPool.share</a></div>

```blood sig
pub fn WorkerPool.share(pool: WorkerPool) -> WorkerPool
```

Returns another handle pointing to the same `WorkerPool`. Release every handle with
`WorkerPool.release`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_WorkerConfig">std.Eq for http.WorkerConfig</code> <code id="http-Eq_for_WorkerLimitExceeded">std.Eq for http.WorkerLimitExceeded</code> <code id="http-Show_for_WorkerConfig">std.Show for http.WorkerConfig</code> <code id="http-Show_for_WorkerLimitExceeded">std.Show for http.WorkerLimitExceeded</code></p>


## pkg/http/sse_writer.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-SseWriter"><a class="ref-name" href="#http-SseWriter">http.SseWriter</a></div>

```blood sig
pub linear struct http.SseWriter
```

Zero-overhead linear token proving the SSE response head has been written into `tx`.

Open one with `SseWriter.begin`, `SseWriter.from_response`, or `ResponseWriter.sse`, write
frames with `SseWriter.event`, `SseWriter.send`, `SseWriter.patch_elements`, or
`SseWriter.keepalive`, and consume it with `SseWriter.finish`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-begin_event_stream"><a class="ref-name" href="#http-begin_event_stream">http.begin_event_stream</a></div>

```blood sig
pub fn http.begin_event_stream(mut tx: std.bytes.Bytes, status: u16, date: [u8])
```

Writes the head of an event stream as `status` (`200`) with the headers that keep a proxy from
buffering it, and `Connection: close`: an event stream never carries a second request, so the
connection ends when the stream does. There is no `Content-Length`.

<div class="ref-item" id="http-sse_event"><a class="ref-name" href="#http-sse_event">http.sse_event</a></div>

```blood sig
pub fn http.sse_event(mut out: std.bytes.Bytes, event: str, id: str, data: str)
```

Writes one event: `event` and `id` when given, `data` line by line, then the blank line.

<div class="ref-item" id="http-sse_keepalive"><a class="ref-name" href="#http-sse_keepalive">http.sse_keepalive</a></div>

```blood sig
pub fn http.sse_keepalive(mut out: std.bytes.Bytes)
```

Writes `: keepalive`, a comment no client dispatches: the beat that keeps a proxy's idle
timeout (Cloudflare's 125 s) from dropping a quiet stream.

<div class="ref-item" id="http-sse_patch_elements"><a class="ref-name" href="#http-sse_patch_elements">http.sse_patch_elements</a></div>

```blood sig
pub fn http.sse_patch_elements(mut out: std.bytes.Bytes, html: http.SafeHtml)
```

Writes a `datastar-patch-elements` event carrying `html` as its `elements` payload, escaped
once by the buffer that built it and keyed on every line: one bare `data:` line of html text
could be read by the client as a `selector`/`mode` directive.

<div class="ref-item" id="http-SseWriter-begin"><a class="ref-name" href="#http-SseWriter-begin">http.SseWriter.begin</a></div>

```blood sig
pub fn SseWriter.begin(mut tx: std.bytes.Bytes, status: u16, date: [u8]) -> SseWriter
```

Starts a `status` response (with optional `date` line) and writes the SSE headers. Delegates to
`SseWriter.from_response`.

<div class="ref-item" id="http-SseWriter-event"><a class="ref-name" href="#http-SseWriter-event">http.SseWriter.event</a></div>

```blood sig
pub fn SseWriter.event(w: SseWriter, mut tx: std.bytes.Bytes, event: str, id: str, data: str)
```

Writes one event frame with optional `event` and `id` and `data` line by line. Delegates to
`sse_event`.

<div class="ref-item" id="http-SseWriter-finish"><a class="ref-name" href="#http-SseWriter-finish">http.SseWriter.finish</a></div>

```blood sig
pub fn SseWriter.finish(move w: SseWriter)
```

Consumes `w`, closing the linear SSE stream token.

<div class="ref-item" id="http-SseWriter-from_response"><a class="ref-name" href="#http-SseWriter-from_response">http.SseWriter.from_response</a></div>

```blood sig
pub fn SseWriter.from_response(mut tx: std.bytes.Bytes, move response: ResponseWriter) -> SseWriter
```

Transitions `response` into an open Server-Sent Events stream, stripping any prior framing or
conflicting SSE control headers (`Content-Length`, `Transfer-Encoding`, `Content-Type`,
`Cache-Control`, `X-Accel-Buffering`, `Connection`), writing the four SSE headers, and ending
the header block with the blank line.

<div class="ref-item" id="http-SseWriter-keepalive"><a class="ref-name" href="#http-SseWriter-keepalive">http.SseWriter.keepalive</a></div>

```blood sig
pub fn SseWriter.keepalive(w: SseWriter, mut tx: std.bytes.Bytes)
```

Writes a `: keepalive` comment frame. Delegates to `sse_keepalive`.

<div class="ref-item" id="http-SseWriter-patch_elements"><a class="ref-name" href="#http-SseWriter-patch_elements">http.SseWriter.patch_elements</a></div>

```blood sig
pub fn SseWriter.patch_elements(w: SseWriter, mut tx: std.bytes.Bytes, html: http.SafeHtml)
```

Writes a `datastar-patch-elements` event carrying `html`. Delegates to `sse_patch_elements`.

<div class="ref-item" id="http-SseWriter-send"><a class="ref-name" href="#http-SseWriter-send">http.SseWriter.send</a></div>

```blood sig
pub fn SseWriter.send(w: SseWriter, mut tx: std.bytes.Bytes, data: str)
```

Writes a data-only event frame (no `event` or `id` field). Delegates to `sse_event`.


## pkg/http/sse.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-SseEvent"><a class="ref-name" href="#http-SseEvent">http.SseEvent</a></div>

```blood sig
pub struct http.SseEvent { event: str, data: str, id: str, retry: std.Option<u64> }
```

One dispatched Server-Sent Event (WHATWG §9.2.6). `event` defaults to `"message"`.

<div class="ref-item" id="http-SseParser"><a class="ref-name" href="#http-SseParser">http.SseParser</a></div>

```blood sig
pub struct http.SseParser { line: std.bytes.Bytes, data: std.bytes.Bytes, event_type: str, last_id: str, retry_ms: std.Option<u64>, event_retry: std.Option<u64>, has_data: bool, first_line: bool, pending_lf: bool, discard_line: bool, cancelled: bool }
```

Incremental WHATWG Server-Sent Events parser with zero 64 KiB cap, bounded line and data
buffers, and mid-stream cancel.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-SSE_DATA_MAX"><a class="ref-name" href="#http-SSE_DATA_MAX">http.SSE_DATA_MAX</a></div>

```blood sig
pub const http.SSE_DATA_MAX: u64
```

The most bytes one event's `data` may hold across its lines before the parser refuses it: the
same unbounded-buffer refusal, at a size that holds any real event.

<div class="ref-item" id="http-SSE_LINE_MAX"><a class="ref-name" href="#http-SSE_LINE_MAX">http.SSE_LINE_MAX</a></div>

```blood sig
pub const http.SSE_LINE_MAX: u64
```

The most bytes one line of an SSE stream may hold before the parser refuses it. WHATWG puts no
bound on a line, so a peer that never writes a newline would grow `p.line` until the process
dies; a real stream's longest line is an event dispatch far below this.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-read_deadline"><a class="ref-name" href="#http-read_deadline">http.read_deadline</a></div>

```blood sig
pub fn http.read_deadline(now: u64, ms: u64) -> u64
```

`now` plus `ms` milliseconds, saturated to `u64.MAX`: a caller's budget past the range of the
clock becomes a deadline at the end of time, never a multiply that traps (no timeout is
`Option.None`, never a magic number that a huge budget could also produce).

<div class="ref-item" id="http-sse_request"><a class="ref-name" href="#http-sse_request">http.sse_request</a></div>

```blood sig
pub fn http.sse_request(method: http.Method, url: str, headers: str, body: str) -> str fails { http.BadUrl, http.NoTls }
```

Builds an HTTP/1.1 request for a cleartext SSE endpoint (`Accept: text/event-stream`).

<div class="ref-item" id="http-sse_request_tls"><a class="ref-name" href="#http-sse_request_tls">http.sse_request_tls</a></div>

```blood sig
pub fn http.sse_request_tls(method: http.Method, url: str, headers: str, body: str) -> str fails { http.BadUrl }
```

Builds an HTTP/1.1 SSE request (`Accept: text/event-stream`) for an `http` or `https` URL
without failing `http.NoTls`, matching `http.request_text_tls`.

<div class="ref-item" id="http-SseParser-feed"><a class="ref-name" href="#http-SseParser-feed">http.SseParser.feed</a></div>

```blood sig
pub fn http.SseParser.feed(mut p: http.SseParser, src: std.bytes.Bytes, from: u64, to: u64, on_event: |http.SseEvent| -> bool) -> bool fails { http.BadReply }
```

Feeds decoded UTF-8 bytes into `p`, invoking `on_event` per event. Returns `false` on cancel.
A `from`/`to` window outside `src` is clamped to it, so a caller's budget can never trap.

<div class="ref-item" id="http-SseParser-new"><a class="ref-name" href="#http-SseParser-new">http.SseParser.new</a></div>

```blood sig
pub fn http.SseParser.new() -> http.SseParser
```

<div class="ref-item" id="http-SseParser-step"><a class="ref-name" href="#http-SseParser-step">http.SseParser.step</a></div>

```blood sig
pub fn http.SseParser.step(mut p: http.SseParser, src: [u8], mut at: u64) -> Option<http.SseEvent> fails { http.BadReply }
```

Advances `at` through `src`, returning the next dispatched event or `None` when `src` ends. Keep
one parser for the whole stream. For each new `src`, start `at` at `0` and call `step` until it
returns `None`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_SseEvent">std.Eq for http.SseEvent</code> <code id="http-Show_for_SseEvent">std.Show for http.SseEvent</code></p>


## pkg/http/tls_service.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="http-Tls"><a class="ref-name" href="#http-Tls">http.Tls</a></div>

```blood sig
pub service http.Tls
```

Client TLS transport seam decoupling `http.Client` from any concrete TLS implementation.

Because `http.Tls` sits below the HTTP request line, providers report failures as
`ClientError.Request` carrying `RequestError.Tls` (using `Method.Get` with `server_name`
on `connect`, or `""` on `read` and `write_some`); callers enrich that error with the
active request's method and URL when surfacing it.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="http-TlsNone"><a class="ref-name" href="#http-TlsNone">http.TlsNone</a></div>

```blood sig
pub layer TlsNone: http.Tls
```

Cleartext-only `http.Tls` layer that references zero symbols from `pkg/tls` or `pkg/tls/io`.

Fails `connect`, `read`, and `write_some` with `TlsErrorKind.Disabled` and safely consumes
any `TlsStream` handed to `close`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-TlsConnectConfig"><a class="ref-name" href="#http-TlsConnectConfig">http.TlsConnectConfig</a></div>

```blood sig
pub struct TlsConnectConfig { server_name: str, alpn_h2: bool, timeout_ms: u64 }
```

Per-connection parameters passed to `http.Tls.connect`.

- `timeout_ms: u64`: Optional handshake timeout in milliseconds (`0` uses the provider default).

<div class="ref-item" id="http-TlsIssuer"><a class="ref-name" href="#http-TlsIssuer">http.TlsIssuer</a></div>

```blood sig
pub struct TlsIssuer
```

Generator for process-unique `TlsStream` issuer capabilities.

<div class="ref-item" id="http-TlsMintCap"><a class="ref-name" href="#http-TlsMintCap">http.TlsMintCap</a></div>

```blood sig
pub struct TlsMintCap
```

Unforgeable capability bound to one `http.Tls` provider instance's non-zero issuer id.
Only `TlsIssuer.next` can mint one.

<div class="ref-item" id="http-TlsOpened"><a class="ref-name" href="#http-TlsOpened">http.TlsOpened</a></div>

```blood sig
pub struct TlsOpened { stream: TlsStream, alpn: TlsAlpn }
```

Result of a successful `http.Tls.connect`. Linear by its `stream` field: callers must
destructure it and consume `stream` via `http.Tls.close` (or `TlsStream.unpack`).

<div class="ref-item" id="http-TlsPeerInfo"><a class="ref-name" href="#http-TlsPeerInfo">http.TlsPeerInfo</a></div>

```blood sig
pub struct TlsPeerInfo { server_name: str, alpn: TlsAlpn }
```

Authenticated peer identity and negotiated ALPN of an established `TlsStream`.

<div class="ref-item" id="http-TlsStream"><a class="ref-name" href="#http-TlsStream">http.TlsStream</a></div>

```blood sig
pub linear struct TlsStream
```

Linear opaque handle to an open TLS stream managed by an `http.Tls` layer.

Providers obtain a private `TlsMintCap` from `TlsIssuer.next` and construct, borrow, and
consume handles through `TlsStream.mint`, `TlsStream.parts`, and `TlsStream.unpack`, which
require the matching capability so callers cannot forge or inspect another provider's handle.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-TlsAlpn"><a class="ref-name" href="#http-TlsAlpn">http.TlsAlpn</a></div>

```blood sig
pub enum TlsAlpn { None, Http11, H2 }
```

Application-layer protocol negotiated during a TLS handshake.

<p class="ref-kind">Service operations</p>

<div class="ref-item" id="http-Tls-close"><a class="ref-name" href="#http-Tls-close">http.Tls.close</a></div>

```blood sig
fn http.Tls.close(move s: TlsStream)
```

Closes and consumes `s` (whether handshaking, established, or failed). Providers must
verify ownership via `TlsStream.unpack(cap, move s)` and ignore handles minted by another issuer
rather than closing an unrelated slot.

<div class="ref-item" id="http-Tls-connect"><a class="ref-name" href="#http-Tls-connect">http.Tls.connect</a></div>

```blood sig
fn http.Tls.connect(fd_raw_or_token: u64, config: TlsConnectConfig) -> TlsOpened from {} fails { ClientError }
```

Starts TLS over an already-connected raw socket descriptor or opaque transport token,
returning the linear stream handle and negotiated ALPN. On failure the caller retains
ownership of the underlying descriptor or token.

<div class="ref-item" id="http-Tls-connect_start"><a class="ref-name" href="#http-Tls-connect_start">http.Tls.connect_start</a></div>

```blood sig
fn http.Tls.connect_start(fd_raw_or_token: u64, config: TlsConnectConfig) -> TlsStream from {} fails { ClientError }
```

Begins a TLS handshake over an already-connected raw socket descriptor or opaque transport
token without blocking on handshake I/O, returning a linear `TlsStream` in the handshaking
state. On failure the caller retains ownership of the underlying descriptor or token; on
success `TlsStream` owns the descriptor until consumed by `close`.

<div class="ref-item" id="http-Tls-handshake_within"><a class="ref-name" href="#http-Tls-handshake_within">http.Tls.handshake_within</a></div>

```blood sig
fn http.Tls.handshake_within(s: TlsStream, timeout_ns: std.Option<u64>) -> std.Option<TlsAlpn> fails { ClientError }
```

Advances an in-progress TLS handshake (including flushing the final client flight) on `s`,
waiting at most `timeout_ns` for this call (`None` sets no per-call wait limit, while the
overall handshake deadline established by `connect_start` still applies). Returns `Some(alpn)` once
established, `None` when `timeout_ns` elapses before completion (leaving `s` open and
preserving the single in-progress handshake), or fails on TLS/I/O/state error (leaving `s`
to be closed by the caller).

<div class="ref-item" id="http-Tls-peer_info"><a class="ref-name" href="#http-Tls-peer_info">http.Tls.peer_info</a></div>

```blood sig
fn http.Tls.peer_info(s: TlsStream) -> TlsPeerInfo fails { ClientError }
```

Returns the verified `server_name` and negotiated ALPN of an established `s`.
Fails `TlsErrorKind.Protocol` before handshake completion, or `TlsErrorKind.Closed`
once failed or closed.

<div class="ref-item" id="http-Tls-read_within"><a class="ref-name" href="#http-Tls-read_within">http.Tls.read_within</a></div>

```blood sig
fn http.Tls.read_within(s: TlsStream, max_bytes: u64, timeout_ns: std.Option<u64>) -> std.Option<std.Vec<u8>> from {} fails { ClientError }
```

Reads up to `max_bytes` of decrypted plaintext from `s`, waiting at most `timeout_ns`
(`None` waits without a deadline). Returns `Some(bytes)` on data, `Some([])` on clean
peer close-notify (or when `max_bytes == 0`), and `None` when `timeout_ns` elapses
before bytes arrive (leaving `s` open). Fails `TlsErrorKind.Protocol` if called before
`handshake_within` finishes.

<div class="ref-item" id="http-Tls-write_some_within"><a class="ref-name" href="#http-Tls-write_some_within">http.Tls.write_some_within</a></div>

```blood sig
fn http.Tls.write_some_within(s: TlsStream, data: [u8], timeout_ns: std.Option<u64>) -> std.Option<u64> fails { ClientError }
```

Writes a prefix of `data` onto `s`, waiting at most `timeout_ns` (`None` waits without
a deadline). Returns `Some(n)` once `n` plaintext bytes are accepted, or `None` when
`timeout_ns` elapses before any byte is accepted (leaving `s` open with nothing sent).
Passing an empty slice flushes queued ciphertext, returning `Some(0)` once drained or
`None` if `timeout_ns` elapses first. Fails `TlsErrorKind.Protocol` if called before
`handshake_within` finishes.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-Tls-read"><a class="ref-name" href="#http-Tls-read">http.Tls.read</a></div>

```blood sig
pub fn http.Tls.read(s: TlsStream, max_bytes: u64) -> Vec<u8> from {} needs { http.Tls } fails { ClientError }
```

Reads up to `max_bytes` of decrypted plaintext from `s` without a deadline, returning an
empty `Vec` on clean peer close-notify (delegates to `http.Tls.read_within`).

<div class="ref-item" id="http-Tls-write_some"><a class="ref-name" href="#http-Tls-write_some">http.Tls.write_some</a></div>

```blood sig
pub fn http.Tls.write_some(s: TlsStream, data: [u8]) -> u64 needs { http.Tls } fails { ClientError }
```

Writes a prefix of `data` onto `s` without a deadline, returning how many plaintext bytes
were accepted (delegates to `http.Tls.write_some_within`).

<div class="ref-item" id="http-TlsIssuer-next"><a class="ref-name" href="#http-TlsIssuer-next">http.TlsIssuer.next</a></div>

```blood sig
pub fn TlsIssuer.next() -> TlsMintCap
```

Returns a fresh capability from `std.sync.next_unique_id` so only the `http.Tls` provider
holding it can mint or inspect its `TlsStream` handles.

<div class="ref-item" id="http-TlsMintCap-id"><a class="ref-name" href="#http-TlsMintCap-id">http.TlsMintCap.id</a></div>

```blood sig
pub fn TlsMintCap.id(cap: TlsMintCap) -> u64
```

Numeric issuer identifier for diagnostics; cannot be turned back into a `TlsMintCap`.

<div class="ref-item" id="http-TlsStream-mint"><a class="ref-name" href="#http-TlsStream-mint">http.TlsStream.mint</a></div>

```blood sig
pub fn TlsStream.mint(cap: TlsMintCap, slot: u32, gen: u32) -> TlsStream
```

Constructs a linear `TlsStream` handle stamped with `cap`'s issuer and `(slot, gen)`.

<div class="ref-item" id="http-TlsStream-parts"><a class="ref-name" href="#http-TlsStream-parts">http.TlsStream.parts</a></div>

```blood sig
pub fn TlsStream.parts(cap: TlsMintCap, s: TlsStream) -> Option<(u32, u32)>
```

Borrows `s` and returns `Some((slot, gen))` only when `s` was minted by `cap`.

<div class="ref-item" id="http-TlsStream-unpack"><a class="ref-name" href="#http-TlsStream-unpack">http.TlsStream.unpack</a></div>

```blood sig
pub fn TlsStream.unpack(cap: TlsMintCap, move s: TlsStream) -> Option<(u32, u32)>
```

Consumes `s` and returns `Some((slot, gen))` only when `s` was minted by `cap`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_TlsAlpn">std.Eq for http.TlsAlpn</code> <code id="http-Eq_for_TlsConnectConfig">std.Eq for http.TlsConnectConfig</code> <code id="http-Eq_for_TlsIssuer">std.Eq for http.TlsIssuer</code> <code id="http-Eq_for_TlsMintCap">std.Eq for http.TlsMintCap</code> <code id="http-Eq_for_TlsPeerInfo">std.Eq for http.TlsPeerInfo</code> <code id="http-Show_for_TlsAlpn">std.Show for http.TlsAlpn</code> <code id="http-Show_for_TlsConnectConfig">std.Show for http.TlsConnectConfig</code> <code id="http-Show_for_TlsIssuer">std.Show for http.TlsIssuer</code> <code id="http-Show_for_TlsPeerInfo">std.Show for http.TlsPeerInfo</code></p>


## pkg/http/tls/native_tls/provider.blood

<p class="ref-kind">Layers</p>

<div class="ref-item" id="http-tls-Live"><a class="ref-name" href="#http-tls-Live">http.tls.Live</a></div>

```blood sig
pub layer Live: http.Tls needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random, std.sys.TlsRoots }
```

Pure-Blood `http.Tls` provider backed by `pkg/tls/io` and `pkg/tls`.

Each `provide { http.tls.Live }` scope creates isolated state with a unique non-zero
issuer ID; the slot-table mutex is released automatically when the scope exits. Every
`http.TlsStream` returned by `connect` is linear and must be closed via `http.Tls.close`
before leaving the scope (which sends a best-effort `close_notify`, wipes keys, and closes the
underlying descriptor via `tls.io.Stream.shutdown_write`). As a defensive backstop on scope
exit, a layer `defer` drains any leftover idle `Open` or `Closing` slots without touching
actively `Leased` slots.


## pkg/http/websocket.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="http-WsFrame"><a class="ref-name" href="#http-WsFrame">http.WsFrame</a></div>

```blood sig
pub struct http.WsFrame { fin: bool, opcode: u8, payload: std.Vec<u8>, masked: bool }
```

One decoded RFC 6455 frame: FIN, 4-bit opcode and unmasked payload bytes.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="http-WsDecoded"><a class="ref-name" href="#http-WsDecoded">http.WsDecoded</a></div>

```blood sig
pub enum http.WsDecoded { Incomplete, Frame { frame: WsFrame, consumed: u64 }, TooLarge { len: u64, max: u64 }, Malformed }
```

Result of `ws_decode_frame`: not enough bytes yet, one complete frame and how many input
bytes it consumed, a payload larger than the caller's cap, or an invalid header.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="http-WS_OPCODE_BINARY"><a class="ref-name" href="#http-WS_OPCODE_BINARY">http.WS_OPCODE_BINARY</a></div>

```blood sig
pub const WS_OPCODE_BINARY: u8
```

<div class="ref-item" id="http-WS_OPCODE_CLOSE"><a class="ref-name" href="#http-WS_OPCODE_CLOSE">http.WS_OPCODE_CLOSE</a></div>

```blood sig
pub const WS_OPCODE_CLOSE: u8
```

<div class="ref-item" id="http-WS_OPCODE_CONTINUATION"><a class="ref-name" href="#http-WS_OPCODE_CONTINUATION">http.WS_OPCODE_CONTINUATION</a></div>

```blood sig
pub const WS_OPCODE_CONTINUATION: u8
```

<div class="ref-item" id="http-WS_OPCODE_PING"><a class="ref-name" href="#http-WS_OPCODE_PING">http.WS_OPCODE_PING</a></div>

```blood sig
pub const WS_OPCODE_PING: u8
```

<div class="ref-item" id="http-WS_OPCODE_PONG"><a class="ref-name" href="#http-WS_OPCODE_PONG">http.WS_OPCODE_PONG</a></div>

```blood sig
pub const WS_OPCODE_PONG: u8
```

<div class="ref-item" id="http-WS_OPCODE_TEXT"><a class="ref-name" href="#http-WS_OPCODE_TEXT">http.WS_OPCODE_TEXT</a></div>

```blood sig
pub const WS_OPCODE_TEXT: u8
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="http-websocket_accept_key"><a class="ref-name" href="#http-websocket_accept_key">http.websocket_accept_key</a></div>

```blood sig
pub fn http.websocket_accept_key(client_key: str) -> str
```

The RFC 6455 §1.3 `Sec-WebSocket-Accept` value for `client_key`:
`base64(SHA1(client_key + GUID))`.

Trims optional leading and trailing HTTP whitespace (` ` and `\t`) and checks
that the key is a canonical 24-character standard base64 encoding of 16 octets
(RFC 6455 §4.1), returning `""` otherwise.

<div class="ref-item" id="http-ws_decode_frame"><a class="ref-name" href="#http-ws_decode_frame">http.ws_decode_frame</a></div>

```blood sig
pub fn http.ws_decode_frame(rx: [u8], max_payload: u64) -> http.WsDecoded
```

Decodes one RFC 6455 frame header and payload from `rx`. Never reads past `rx`; returns
`Incomplete` when more bytes are needed, `TooLarge` when the declared payload exceeds
`max_payload`, and `Malformed` for reserved bits/opcodes, invalid control frames, invalid
Close status codes or invalid UTF-8 in Close reasons and unfragmented TEXT frames. It sees one
frame, so the caller checks masking, fragment order, the total size, and UTF-8 across fragments.

<div class="ref-item" id="http-ws_encode_frame"><a class="ref-name" href="#http-ws_encode_frame">http.ws_encode_frame</a></div>

```blood sig
pub fn http.ws_encode_frame(fin: bool, opcode: u8, payload: [u8], mask: Option<[u8; 4]>) -> std.bytes.Bytes
```

Encodes one RFC 6455 frame. `mask` `Some(key)` masks the payload for a client frame;
`None` writes an unmasked server frame.

<div class="ref-item" id="http-ws_encode_frame_into"><a class="ref-name" href="#http-ws_encode_frame_into">http.ws_encode_frame_into</a></div>

```blood sig
pub fn http.ws_encode_frame_into(mut out: std.bytes.Bytes, fin: bool, opcode: u8, payload: [u8], mask: Option<[u8; 4]>)
```

Appends one RFC 6455 frame to `out`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="http-Eq_for_WsDecoded">std.Eq for http.WsDecoded</code> <code id="http-Eq_for_WsFrame">std.Eq for http.WsFrame</code> <code id="http-Show_for_WsDecoded">std.Show for http.WsDecoded</code> <code id="http-Show_for_WsFrame">std.Show for http.WsFrame</code></p>

