# aortix

**Fast, zero-dependency, contract-first HTTP/1.1 web framework for [Blood](https://blood-lang.org) (`0.0.26`)** — explicit APIs, zero-allocation hot paths, single-source OpenAPI 3.1 + `422` validation, and native SSE. Predictable for humans and coding agents.

[Docs Site](https://pichxyaponn.github.io/aortix/) · [Getting Started](docs/getting-started.md) · [Starter Template](template/) · [Benchmarks](docs/benchmarks.md) · [`llms.txt`](llms.txt)

## Highlights

- **Fluent builder API** — chain `.static_text`, `.static_json`, `.static_dir`, `.get`/`.post`/`.put`/`.patch`/`.delete`/`.options`, `.group`, `.plugin`, `.with_cors`, `.with_gzip`/`.with_compression`, `.with_security_headers`/`.with_default_header`, `.with_request_id`, `.with_rate_limit`, `.with_openapi`, `.with_schema`, `.doc`, `.before`, `.after`, `.on_error`, and `.on_not_found` on `App<S>`.
- **Zero-allocation static & dynamic hot paths** — two-phase AOT static templates with flat `O(1)` exact-match dispatch (`3.81M req/s` on depth-16 pipelined `pipe16_1w` / `187,056 req/s` on non-pipelined `oha_ka_1w`, `102.0%` of raw `blood-http` at `2.5 MB` RSS) plus zero-allocation reusable `CtxScratch` dynamic routing (`3.01M req/s` `pipe16_1w` / `186,193 req/s` `oha_ka_1w` at `2.5 MB` RSS) and zero-alloc AOT gzip/OpenAPI/Scalar templates, all enforced in tests with `@budget(max_heap_allocs: 0)` and `spills=0` on arm64.
- **Native Chunked Response Streaming & Server-Sent Events (SSE)** — RFC 9112 §7.1 HTTP/1.1 `Transfer-Encoding: chunked` streaming (`chunked`, `chunked_text`, incremental pull generator `stream`/`stream_with`, HTTP/1.0 raw-body + `Connection: close` fallback, `HEAD` 0-byte body) and native WHATWG HTML §9.2.6 SSE (`sse_events`, `sse_stream`/`sse_stream_with`, live pub/sub `sse_subscribe`/`sse_subscribe_many` + `with_sse_publish` backed by lock-safe, HashDoS-immune `SseHub`) with multi-topic `Last-Event-ID` chronological replay rings, `: keepalive\n\n` heartbeats, per-connection `max_sse_write_buf` slow-consumer eviction + buffer compaction, `text/event-stream` gzip/buffering guards, OpenAPI `.with_response_sse(...)` docs, and graceful `SIGTERM`/`SIGINT` `0\r\n\r\n` stream termination across both 1-worker and N-worker servers.
- **Full Request Contract Validation + OpenAPI 3.1 + Scalar UI** — build schemas once with `Schema.object()` / `.string()` / `.integer()` / `.number()` / `.boolean()` / `.array()` / `.ref_name()`, get automatic `422 Unprocessable Entity` validation across **`path`, `query`, `header`, `cookie`, and JSON `body`** from one `RouteDoc` source of truth (OpenAPI 3.1 `style: form`/`simple` arrays, JSON `content` object params, scalar HPP duplicate rejection, strict percent/UTF-8 & 64-bit integer checks, Unicode code-point lengths, duplicate-key rejection, strict `email`/`uri`/`uuid` formats), AOT pre-rendered `/openapi.json` (OpenAPI `3.1.0`), and a built-in Scalar API Reference UI on `/docs` (`Scalar.createApiReference`).
- **Hardened HTTP/1.1 engine** — `kqueue`/`std.sys.Poll` non-blocking server with L1-hot per-worker scratch buffers (`~2.5 MB` RSS), RFC 9110/9112 validation (`tchar` bitmask, strict single `Host`, `Content-Length` framing, bounded `Transfer-Encoding: chunked` request decoding with strict RFC 9112 §7.1.1 `chunk-ext`/trailer/bare-LF validation and anti-smuggling guards blocking `TE+CL`/HTTP/1.0/duplicate/unsupported codings, `HEAD` 0-byte body, `405` + `Allow`, sticky `Connection: close`, `431` graceful drain per RFC 9112 §9.6, full pipelined backpressure & `SHUT_WR` drain, idle timeout, Slowloris `header_timeout_sec` -> `408`, `max_connections` cap, accept-error backoff, and graceful `SIGINT`/`SIGTERM` shutdown on both 1-worker and multi-worker modes that finishes requests and pull streams already in flight before `shutdown_timeout_sec`).
- **AOT + dynamic gzip compression & security headers** — zero-dep `std.compress.gzip` compression honoring RFC 9110 `Accept-Encoding` `q`-values (including `identity` preference & `q=0` opt-out), `Cache-Control: no-transform` & `206`/`Content-Range` guards, multi-`Vary` merging, consistent `200`/`304` weak `ETag` (`W/"..."`), pre-compressing static/OpenAPI/Scalar templates AOT and reusing per-worker `CompressScratch` for dynamic responses; plus override-safe `.with_security_headers()` / `.with_default_header(...)` (including wire `400`/`408`/`413`/`431`/`500` error templates), `.on_error`, and `App.listen_mut` + `App.into_state()`.
- **Batteries-included web DX** — functional `.plugin(...)` composition, scoped `.group(...)` middleware (preserving zero-alloc static routes outside groups and guarding `405`/`404`), built-in CORS (automatic `OPTIONS` preflight + `Vary: Origin`), `.static_dir(...)` with single-open `ReadNonBlockNoFollow` + `stat_fd` + `read_at`, MIME table, `ETag`/`If-None-Match` (`304`), RFC 9110 byte **`Range` (`206 Partial Content` / `416`)** with strong-only `If-Range` & multi-range DoS fallback, `Fs.resolve` symlink containment, `max_static_file_bytes` cap (`413`), and traversal guards (`403`), **bounded GCRA rate limiting** (`.with_rate_limit(...)` shared across multi-worker `serve` via `RateLimitStore`, plus standalone `RateLimiter` handle emitting `429` + `Retry-After` + `RateLimit-*`), **RFC 7578 `multipart/form-data`** file uploads (`ctx.multipart(...)` + filename traversal sanitizer + OpenAPI `.with_multipart_body(...)`), **RFC 6265bis typed `Cookie` builder** (`__Host-`/`__Secure-`/`SameSite`/`Partitioned`), **`bearer_token` / `basic_auth` / `const_eq`**, rightmost trusted-proxy **`client_ip(trusted_hops)`**, **`with_request_id(...)`**, URL percent-decoding (`param_decoded`/`query_decoded`), form body parsing (`form`/`form_or`), multi-header reading (`headers_all`), cookie parsing (`cookie`/`cookies_all`), and declarative `AccessLogger` service (`AccessLogger.Stderr` / `AccessLogger.JsonStderr` / `AccessLogger.None`).
- **Host I/O without breaking purity** — declarative `file(path, content_type)` responses plus custom `HostHandler` shareable services for `std.sys.Fs` and `std.sys.Clock`.
- **In-memory testing** — test routes, params, query strings, JSON payloads, schema validation, OpenAPI/Scalar output, cookies, CORS, hooks, and mocked host layers inside `blood test` without opening TCP sockets.

## Install

`aortix` is published as a pure library package under `packages/aortix` (**1 dependency, 0 `Grant` blocks** — separate from workspace examples so `blood pkg` capability checks pass cleanly). For a ready-to-run standalone app with REST, Schema `422`, Scalar `/docs`, native SSE, and tests, copy [`template/`](template/).

```sh
blood pkg add github:pichxyaponn/aortix@v0.4.0 --path packages/aortix --caps Clock,Fs,Net,Process,Scheduler,Stdio
```

Or inside a Blood workspace (`package.blood`):

```blood
Dep { name: "aortix", caps: [.Fs, .Net, .Clock, .Stdio, .Scheduler, .Process] }
```

## Quick start

```blood
namespace demo

pub fn main() fails { std.sys.IoError, std.Malformed } {
    provide { std.sys.Host, aortix.HostHandler.None, aortix.AccessLogger.Stderr } {
        let app = aortix.App.new()
            .with_access_log()
            .static_text("/plaintext", "Hello, World!")
            .get("/hello/:name") { ctx =>
                let name = ctx.param_decoded("name") ?? "world"
                aortix.text("Hello, $name!")
            }
        app.listen("127.0.0.1:8080")?
    }
}
```

For a complete app with Schema `422` validation, OpenAPI 3.1 + Scalar `/docs`, native SSE (`/events`), `HostHandler`, and in-memory tests, see [`template/`](template/) or the [Docs Site](https://pichxyaponn.github.io/aortix/docs/getting-started/).

## Core API

### Routing, plugins & static files

| Method | Purpose |
|---|---|
| `.static_text(path, body)` / `.static_json(path, body)` | Two-phase AOT pre-rendered `GET` route (zero heap allocs on hot path when no hooks/CORS are attached) |
| `.static_dir(prefix, root_dir)` | Serve a directory with automatic `index.html`, MIME detection, percent-decode, and traversal/`..` blocking (`403`) |
| `.get` / `.post` / `.put` / `.patch` / `.delete` / `.options` | Register dynamic route handler `fn(Ctx<S>) -> Res` |
| `.route(method, path, handler)` | Register handler for an explicit `Method` |
| `.group(prefix) { move g => ... }` | Nest routes under a normalized path prefix (leading `/` added; `:param` and `*` segments allowed) |
| `.plugin(setup_fn)` | Compose modular route/middleware groups (`(move App<S>) -> App<S>`) |
| `:param` and `*wildcard` | Dynamic path parameters (`ctx.param`, `param_or`, `param_u64`, `param_decoded`) |

Exact paths match in `O(1)` before dynamic segment patterns. `HEAD` automatically falls back to `GET` with a 0-byte body, and unmatched methods return `405 Method Not Allowed` with an `Allow` header.

### State, configuration, CORS & hooks

- **Typed state:** `App.with_state(move my_state)` exposes `ctx.state` inside every handler (`S: std.Clone + std.Storable` for `App.listen`).
- **Order-independent config:** `.with_config(AppConfig { ... })` can be called before or after registering static routes; `App.compile()` sanitizes `server_name`, floors `max_read_buf >= max_body_bytes + 8192`, and builds all static/error templates once. `AppConfig` configures `server_name`, `backlog`, `max_read_buf` (128 KiB), `max_write_buf` (256 KiB), `max_body_bytes` (64 KiB), `max_static_file_bytes` (16 MiB), `max_connections` (`4096`), `idle_timeout_sec` (`60`), `header_timeout_sec` (`10`, Slowloris guard returning `408`), `shutdown_timeout_sec` (`5`), `sse_heartbeat_sec` (`15`), `max_sse_write_buf` (256 KiB), and `access_log` (`false`, enabled via `.with_access_log()`).
- **CORS, compression & security headers:**
  - `.with_cors(CorsConfig { ... })` automatically answers unmatched `OPTIONS` preflight requests with `204 No Content`, attaches `Access-Control-Allow-Origin` (+ `Vary: Origin` merged cleanly with `Accept-Encoding` when compression is also enabled).
  - `.with_gzip()` / `.with_compression(CompressionConfig { level, min_bytes, .. })` pre-compresses eligible static, `/openapi.json`, and `/docs` templates AOT and reuses a lazy per-worker `CompressScratch` for dynamic responses (honoring `Accept-Encoding` `q=0`, skipping incompressible binary MIME types, and weakening strong `ETag`s to `W/"..."`).
  - `.with_security_headers()` and `.with_default_header(name, value)` bake default headers AOT into static/OpenAPI templates and apply override-safely across dynamic, `404`, and `405` responses.
- **Error & state lifecycle:** `.on_error { ctx, err => ... }` customizes `HostHandler` `HttpError` responses (with `err.status_code()` and `err.message()`); `app.listen_mut(addr)?` paired with `app.into_state()` lets apps reclaim owned state after graceful shutdown.
- **Middleware hooks & access logging:**
  - `.before { mut ctx => ... }` and `.after { ctx, mut res => ... }` are global at the root and **automatically scoped to the group prefix** when registered inside `.group("/prefix") { ... }`. Scoped hooks guard matched routes, `405`, and `404` under their prefix (prefix segments are matched like route patterns, so `.group("/orgs/:org")` guards `/orgs/42/...`) while keeping static routes outside that prefix on the zero-alloc fast path.
  - Access logging uses the declarative `AccessLogger` service (`aortix.AccessLogger.Stderr`, `aortix.AccessLogger.None`, or a custom layer) enabled via `.with_access_log()`.
- **Rate limiting, request ID & structured logging:**
  - `.with_rate_limit(RateLimitConfig { requests, window_sec, burst, max_keys, key_source })` enforces HashDoS-immune integer-ns GCRA limits globally or scoped inside `.group(...)` (shared automatically across workers in `serve`/`serve_with_hub` via `RateLimitStore`), emitting `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset`, and `429 Too Many Requests` + `Retry-After` while keeping routes outside the group on the zero-alloc fast path. Use `RateLimiter.new(cfg)` (`defer lim.release()`) directly for custom per-user/plan quotas.
  - `.with_request_id(RequestIdConfig { header, trust_incoming })` validates incoming IDs (`[A-Za-z0-9._-]`, `<=128B`) or generates lock-free monotonic hex IDs, echoes the response header, exposes `ctx.request_id()`, and attaches `request_id` to `LogEntry` (`AccessLogger.Stderr` / `AccessLogger.JsonStderr`).
- **Request & response helpers:**
  - Request: `param`, `param_or`, `param_u64`, `param_decoded`, `query`, `query_or`, `query_u64`, `query_decoded`, `header("lowercase-name")`, `headers_all("lowercase-name")`, `cookie("name")` (scans multi-line `Cookie` headers), `bearer_token()`, `basic_auth()`, `client_ip(trusted_hops)` (raw-byte rightmost `X-Forwarded-For` parser), `request_id()`, `conn_id`, `form("key")`, `form_or("key", fallback)`, `multipart(cfg)` / `multipart_default()` (RFC 7578 binary-safe uploads + `safe_filename()`), `body_bytes()`, `body_len()`, `body_utf8()`, `body_str()`, `elapsed_ns()`, `const_eq` / `const_eq_str`, and `parse_json<T>(ctx.body_str())`.
  - Response: `text`, `html`, `json<T>`, `json_raw`, `raw_bytes`, `file`, `file_in` (single-open `ReadNonBlockNoFollow` + `Range` `206`/`416` + `If-Range` + `Accept-Ranges: bytes`), `chunked`, `chunked_text`, `stream`, `stream_with`, `sse_events`, `sse_stream`, `sse_stream_with`, `sse_subscribe`, `sse_subscribe_many`, `no_content` (`204`, omits `Content-Length`), `not_modified` (`304`, omits `Content-Length` & body), `redirect` (returns `400` if `location` contains CRLF/NUL), `status_text`, `bad_request`, `unauthorized`, `forbidden`, `not_found`, `too_many_requests`, `internal_error`. Chain `.with_status`, `.with_header`, `.with_content_type`, `.with_cookie`, `.with_set_cookie(Cookie)` (RFC 6265bis `__Host-`/`__Secure-`/`SameSite`/`Partitioned`), `.with_chunk`, `.with_chunk_bytes`, `.with_last_event_id`, `.with_retry_ms`, `.with_sse_event`, `.with_sse_publish`, `.with_max_chunks`, or mutate with `.add_header`.

### Chunked response streaming & native Server-Sent Events (SSE)

Stream arbitrary chunked bodies or live SSE feeds without touching `pkg/http` or breaking pure handler signatures:

```blood
let hub = aortix.SseHub.default()
defer hub.release()

let app = aortix.App.new()
    .get("/stream/tokens/:n") { ctx =>
        let n = ctx.param_u64("n") ?? 5u64
        aortix.sse_stream_with(n, "tok") { mut sc, mut out =>
            if sc.step >= sc.tag { return false }
            aortix.write_sse_event(
                mut out,
                aortix.SseEvent.named("token", "${sc.seed}-${sc.step}").with_id("${sc.step + 1u64}"),
            )
            sc.step += 1u64
            sc.step < sc.tag
        }
    }
    .get("/rooms/:room/events") { ctx =>
        let room = ctx.param_decoded("room") ?? "lobby"
        aortix.sse_subscribe(room)
            .with_last_event_id(ctx.header("last-event-id") ?? "")
            .with_retry_ms(2000u64)
            .with_sse_event(aortix.SseEvent.named("connected", room))
    }
    .doc(aortix.RouteDoc.new("Room SSE feed").with_response_sse(200u16, "Live text/event-stream"))
    .post("/rooms/:room/events") { ctx =>
        let room = ctx.param_decoded("room") ?? "lobby"
        aortix.text("queued")
            .with_status(202u16)
            .with_sse_publish(room, aortix.SseEvent.named("message", ctx.body_str()))
    }

app.listen_with_hub("127.0.0.1:8080", hub)?
```

- **Protocol & framing guarantees:** HTTP/1.1 emits `Transfer-Encoding: chunked` (preserving keep-alive reuse after finite chunked/pull streams) and HTTP/1.0 falls back to raw body + `Connection: close` with no `Transfer-Encoding`; SSE automatically sets `Content-Type: text/event-stream`, `Cache-Control: no-cache, no-transform`, and `X-Accel-Buffering: no`, skips gzip compression, ignores `id` values containing `\0` (WHATWG HTML §9.2.6), and drains + writes `0\r\n\r\n` cleanly on `SIGTERM`/`SIGINT`, `close_topic`, and TCP `SHUT_WR`.
- **Bounded pub/sub & multi-worker fan-out:** `SseHub` is a shareable handle usable across pure routes (`.with_sse_publish`), `HostHandler`, background `fork` tasks (`hub.publish`), `listen_with_hub`/`listen_mut_with_hub`, and multi-worker `serve_with_hub`. `SseConfig` bounds `max_topics`, `max_subscribers`, `max_topics_per_conn`, `max_pending_per_conn`, `max_replay_per_topic`, `max_replay_bytes_per_topic`, `max_event_wire_bytes` (128 KiB default, accounting for multi-line `data:` expansion), and `max_topic_len`; capacity refusal on subscribe returns `503 Service Unavailable` preserving CORS/`.after`/security headers and logging `503` to `AccessLogger`. Publishing is fire-and-forget: `.with_sse_publish` does not change the route's response, and `hub.publish` returns the number of local deliveries, so an event the hub refuses (for example over `max_event_wire_bytes`) is dropped without an error status. Check the event size in the handler if the caller needs a `413`.
- **Pull stream limits:** `stream`/`stream_with`/`sse_stream_with` stop after `65536` non-empty chunks by default (`.with_max_chunks(n)`, `0` = unlimited). A stream stopped by that cap, or by the `SIGTERM` shutdown deadline, closes the connection without the `0\r\n\r\n` terminator so clients see it as incomplete (RFC 9112 §8). Empty generator steps only yield to the event loop; they never end the stream.

### Schema validation, OpenAPI 3.1 & Scalar UI

Define reusable JSON Schema Draft 2020-12 schemas once to drive both runtime `422 Unprocessable Entity` request validation and AOT pre-rendered OpenAPI 3.1.0 documentation (`/openapi.json` + Scalar UI on `/docs`):

```blood
let create_task = aortix.Schema.object()
    .prop("title", aortix.Schema.string().min_len(1u64).max_len(200u64).example("Ship OpenAPI 3.1"))
    .optional("priority", aortix.Schema.integer().min_i64(1i64).max_i64(5i64).example("1"))
    .strict()

let app = aortix.App.new()
    .with_openapi(aortix.OpenApiConfig {
        title: "Tasks API"
        version: "1.0.0"
        ..aortix.OpenApiConfig {}
    })
    .with_api_key_auth("apiKey", "X-Api-Key")
    .with_schema("CreateTask", move create_task)
    .post("/api/v1/tasks") { ctx => aortix.json_raw(ctx.body_str()).with_status(201u16) }
    .doc(
        aortix.RouteDoc.new("Create task")
            .with_tag("tasks")
            .with_security("apiKey")
            .with_body(aortix.Schema.ref_name("CreateTask"))
            .with_response(201u16, "Created", aortix.Schema.ref_name("CreateTask"))
    )
```

- **Runtime validation:** validates `path`, `query`, `header`, `cookie`, and JSON `body` (including decoded `Transfer-Encoding: chunked` bodies) from one `RouteDoc` source of truth (opt out with `.with_params_doc_only()` / `.with_body_doc_only()`), checking Unicode code-point string lengths, duplicate JSON object keys (`422` parser-differential defense), JSON Schema integers, strict `email`/`uri`/`uuid` formats, arrays, `$ref`, and `strict()` unknown-key rejection (duplicate keys are also rejected inside `Schema.any()` values and undeclared fields; an array over `max_items` skips per-item checks; a `422` lists at most 64 issues plus one truncation note), while keeping unvalidated routes on the zero-alloc `CtxScratch` fast path.
- **OpenAPI 3.1 & Scalar:** `/openapi.json` and `/docs` are compiled once in `App.compile()` as pre-rendered `StaticTemplate`s (zero runtime serialization overhead, zero impact on user static route caps), with URL scheme allowlisting and inline script escaping on Scalar's `Scalar.createApiReference('#app', ...)` mount.

### Host I/O in handlers

Because Blood `0.0.26` stored function pointers (`fn(Ctx<S>) -> Res`) cannot declare `needs` or `fails`, `aortix` provides two host-I/O patterns:

1. **Declarative file serving** — return `aortix.file("public/index.html", "text/html")` or register `.static_dir("/assets", "public")`. Files are read via `std.sys.Fs`, with absolute paths and `..` segments blocked (`403`).
2. **`HostHandler` shareable service** — register `.host_get` / `.host_post` / `.host_put` / `.host_delete` with a `u64` tag and provide a layer:

```blood
layer MyHost: aortix.HostHandler needs { std.sys.Fs, std.sys.Clock } {
    fn handle(tag: u64, ctx: aortix.HostCtx) -> aortix.Res fails { aortix.HttpError } {
        if tag == 1u64 {
            let now_ns = std.time.wall_ns()
            return aortix.json_raw("{\"unix_ns\":$now_ns}")
        }
        fail .NotFound { msg: "unknown host route" }
    }
}
```

`HttpError` variants (`.BadRequest`, `.Unauthorized`, `.Forbidden`, `.NotFound`, `.Internal`, `.Custom`) map automatically to HTTP status responses. Since `std.sys.Env` and `std.sys.Signals` are non-shareable in Blood `0.0.26`, read environment variables at startup and pass them into `App.with_state(...)`.

### Multi-worker serving

- **1 worker (supports custom `App<S>`):** `app.listen("127.0.0.1:8080")?` or `app.listen_with_hub("127.0.0.1:8080", hub)?` (and `listen_mut` / `listen_mut_with_hub`)
- **N workers (per-worker `kqueue` loop & router, unified `AppConfig.backlog` + accept backoff):** implement `layer MyFactory: aortix.AppFactory` and call `aortix.serve("127.0.0.1:8080", workers)?` or `aortix.serve_with_hub("127.0.0.1:8080", workers, hub)?` inside `provide { std.sys.Host, std.tasks.PoolTasks, MyHost, MyFactory }`.

### In-memory testing

Run full request/response assertions inside `blood test` with `std.sys.MemFs` and `std.sys.Clock.Fixed`:

```blood
provide { std.sys.MemFs, std.sys.Clock.Fixed, aortix.HostHandler.None, aortix.AccessLogger.None } {
    assert app.test_get("/users/42?page=3").status == 200u16
    assert app.test_post("/echo", "ping").status == 200u16
    assert app.test_method("OPTIONS", "/users/42", "").status == 204u16
    assert app.handle_raw("GET /plaintext HTTP/1.1\r\nHost: localhost\r\n\r\n").body == "Hello, World!"
}
```

For SSE pub/sub and `Last-Event-ID` tests, use `app.test_get_with_hub`, `app.test_post_with_hub`, `app.handle_raw_with_hub`, and `resp.decoded_chunked_body()`.

## Showcase examples

Run any of the full-featured examples directly from the workspace root, then open `/docs` in your browser for interactive Scalar API documentation:

```sh
# 1) URL Shortener (Web UI + ETag/304 + thread-safe clicks + scoped admin auth + OpenAPI/Scalar)
blood run aortix_url_shortener.main -- 127.0.0.1:8080

# 2) Tasks REST CRUD API (GET/POST/PUT/PATCH/DELETE + Schema 422 validation + atomic JSON + Scalar /docs)
blood run aortix_tasks_api.main -- 127.0.0.1:8081 tasks_db.json

# 3) Live Events (Native SSE rooms + Last-Event-ID replay + background fork ticker + token stream + Scalar /docs)
blood run aortix_live_events.main -- 127.0.0.1:8082
```

## Build, run & verify

```sh
# Unit tests (41/41 across aortix + all examples), type check, and linter (0 lint findings)
blood test
blood check && blood lint

# Native optimized build of the workspace CLI example
BLOOD_CPU=native blood build aortix_cli.main --opt 3 --lto thin -o aortix

# Self-check and CLI modes: ./aortix [addr] [workers] [static|dynamic|demo|cap]
./aortix --self-check
./aortix 127.0.0.1:8080 1 demo

# Live HTTP/1.1 compliance, hardening, chunked request/response, SSE pub/sub, full 422 contract, gzip, ETag/304, Range 206/416, GCRA 429, multipart uploads, OpenAPI/Scalar, burst, SIGTERM & showcase examples suite (18 suites)
python3 verify_aortix.py

# Release hygiene, hot-path register spill gate, and external `blood pkg` consumer installability checks
./scripts/check_release_hygiene.sh
./scripts/check_hotpath_spills.sh
./scripts/check_pkg_consumer.sh

# Interleaved 5-round Blood-framework benchmark runner with regression gate (set AORTIX_BENCH_DIR)
python3 bench_aortix.py 5 2 --cooldown 60 --round-cooldown 8 --min-static-ratio 0.93
```

## Measured performance (Blood `0.0.26` frameworks)

Measured on Apple M2 (macOS arm64), **1 worker / 1 core saturated**, **5 interleaved rounds** (2s/run + 1s warmup, 60s scenario cooldown + 8s round cooldown, `thermal_drift.detected: false` — `-2.13%` median drop on `pipe16_1w`, `-0.23%` median drop on `oha_ka_1w`, `0/5` affected targets), **0 errors across all 50 runs**, with exact **126-byte HTTP/1.1 response parity** (`200 OK`, RFC 7231 `Date`, `Server`, `Content-Type: text/plain`, `Content-Length: 13`, body `"Hello, World!"`; raw data in [`bench_results.json`](bench_results.json)):

- **Workloads:**
  - `pipe16_1w` — HTTP/1.1 pipelined plaintext (`64` connections, pipeline depth `16`, `2` load-generator threads)
  - `oha_ka_1w` — HTTP/1.1 keep-alive non-pipelined plaintext (`oha`, `64` connections, no compression)

| Blood `0.0.26` Framework | `pipe16_1w` median (req/s) | `oha_ka_1w` median (req/s) | `oha` p50 / p99 | RSS |
|---|---:|---:|---|---:|
| **`aortix` static** (`.static_text`, `v0.4.0`) | **3,808,108** | **187,056** | **0.285 / 0.606 ms** | **2.5 MB** |
| **`aortix` dynamic** (`.get` closure, 0 allocs) | **3,009,069** | **186,193** | **0.285 / 0.605 ms** | **2.5 MB** |
| Blood `pkg/http` (`0.0.26`, first-party) | 2,530,866 | 180,811 | 0.295 / 0.628 ms | 2.0 MB |
| `Blust` `v0.4.0` | 1,512,571 | 170,637 | 0.317 / 0.674 ms | 2.0 MB |

*Reference ceiling — raw hardcoded Blood TCP loop (`blood-http`, no router): `3,731,947 req/s` (`pipe16_1w`), `188,460 req/s` (`oha_ka_1w`), `0.282 / 0.578 ms` (`p50/p99`), `6.1 MB` RSS.*

Key takeaways (same machine, same compiler `blood 0.0.26`, same interleaved harness):
- **`aortix` static** runs **1.50x** faster than Blood's first-party `pkg/http` and **2.52x** faster than `Blust v0.4.0` on depth-16 pipelined `pipe16_1w` (**+3.5%** / **+9.6%** on non-pipelined `oha_ka_1w`), reaching **102.0%** of our raw TCP ceiling on `pipe16_1w` at **2.5 MB RSS**.
- **`aortix` dynamic** (`.get` closure with full `O(1)` `ExactSlot` routing and zero-allocation `CtxScratch` reuse) runs **1.19x** faster than `Blood pkg/http` and **1.99x** faster than `Blust v0.4.0` on `pipe16_1w` (**+3.0%** / **+9.1%** on `oha_ka_1w`) at **2.5 MB RSS**.

## Workspace structure

| Path | Responsibility |
|---|---|
| `workspace.blood` | Workspace manifest (`packages/*`, `examples/*`, pinned to Blood `0.0.26`) |
| `packages/aortix/package.blood` | Pure library package manifest (`aortix` v0.4.0, no `entry`, explicit `caps`) |
| `packages/aortix/wire.blood` | Wire parser (`WireRequest.is_http11`), bounded chunked request decoder, URL percent-decode, cookie parser, `DateCache`, `StaticTemplate`, `Allow` |
| `packages/aortix/router.blood` | `O(1)` zero-alloc `ExactSlot` route map plus `:param` / `*wildcard` segment matcher |
| `packages/aortix/auth.blood` | RFC 6265bis `Cookie` builder, `const_eq`, `Bearer`/`Basic` auth parsers, raw-byte rightmost `X-Forwarded-For` IP parser, `RequestIdConfig` |
| `packages/aortix/ratelimit.blood` | Bounded HashDoS-immune GCRA `RateLimitTable`, shareable `RateLimiter` handle, and cross-worker `RateLimitStore` service |
| `packages/aortix/multipart.blood` | Hardened RFC 7578 `multipart/form-data` parser with anti-differential guards and upload filename sanitizer |
| `packages/aortix/stream.blood` | RFC 9112 chunked response framing, WHATWG §9.2.6 SSE wire encoder, `StreamPull`, `SseSpec`, `SseConfig`, and HashDoS-immune `SseHub` pub/sub + replay ring |
| `packages/aortix/response.blood` | `Res`, `HttpError`, MIME table, `resolve_file_body`, buffered/chunked/pull/SSE response builders, fast & streaming wire encoders |
| `packages/aortix/context.blood` | `Ctx<S>`, reusable `CtxScratch` (+ lazy `CompressScratch` & deferred SSE/publish fields), `HostCtx`, `HostHandler` shareable service, `parse_json` |
| `packages/aortix/pipeline.blood` | `CompressionConfig`, RFC 9110 `Accept-Encoding` parser, AOT + dynamic `gzip` (skipping streaming/`text/event-stream`), `Vary` merge, `ETag` weakening, default/security headers |
| `packages/aortix/schema.blood` | JSON Schema Draft 2020-12 DSL, runtime `422` validator (`path`/`query`/`header`/`cookie`/`body`), Unicode code points, dup-key guard, formats |
| `packages/aortix/openapi.blood` | OpenAPI 3.1.0 spec builder, `RouteDoc` helpers (incl. `.with_response_sse`), and hardened Scalar API Reference HTML generator |
| `packages/aortix/app.blood` | Two-phase `App<S>`, `AppConfig`, `CorsConfig`, `RouteValidator`, plugins, static dir, AOT OpenAPI/Scalar/gzip, `.on_error`, fast & streaming dispatch paths |
| `packages/aortix/test_client.blood` | In-memory `TestResponse`, `handle_raw` / `test_*` / `*_with_hub` helpers, `decoded_chunked_body`, and core unit/budget test suite |
| `packages/aortix/server.blood` | `kqueue`/`std.sys.Poll` engine with L1-hot shared scratch buffers, streaming/SSE `ConnMode`, heartbeat/backpressure/compaction, timeouts, graceful `SIGINT`/`SIGTERM` (1w & Nw), `listen_with_hub` & `serve_with_hub` |
| `examples/cli/` | Standalone workspace binary (`aortix_cli`) demonstrating `static`, `dynamic`, `demo`, `cap`, `--self-check` |
| `examples/url_shortener/` | Real-world URL shortener with Web UI, `ETag`/`304`, thread-safe clicks, scoped admin auth, Schema + Scalar `/docs` |
| `examples/tasks_api/` | Full REST CRUD API (`GET`/`POST`/`PUT`/`PATCH`/`DELETE`) with full contract `422` validation, gzip, security headers, `.on_error`, Scalar `/docs` |
| `examples/live_events/` | Live SSE rooms app with HTML `EventSource` client, `Last-Event-ID` replay, background `fork` ticker, token pull stream, `HostHandler` stats, Schema `422`, Scalar `/docs` |
| `verify_aortix.py` | End-to-end live TCP compliance, hardening, chunked request/response, SSE pub/sub, contract `422`, gzip, ETag/304, Range `206`/`416`, GCRA `429`, multipart upload, OpenAPI/Scalar, burst, SIGTERM & showcase examples suite (18 suites) |
| `template/` | Standalone starter app (**1 Dep, 0 Grants**) with REST, Schema `422`, Scalar `/docs`, native SSE, tests, and `AGENTS.md` |
| `docs/` | Modular documentation guides (Getting Started, Routing, Validation/OpenAPI, Streaming/SSE, Host I/O/Testing, Benchmarks, Security) |
| `website/` | Zero-dependency Python static site generator (`build.py`) & internal link checker (`check_links.py`) for GitHub Pages |
| `llms.txt` | Generated AI-agent index pointing to raw Markdown guides, `template/`, and examples |
| `scripts/check_release_hygiene.sh` | Pre-release hygiene, `SECURITY.md`, toolchain pin parity, Quick Start compile/lint, benchmark source-hash freshness, CI & docs checks |
| `scripts/check_hotpath_spills.sh` | Static register-spill gate (`spills=0` on arm64, `<=32` on x86_64 for `aortix.App.dispatch_slow`) |
| `scripts/check_pkg_consumer.sh` | External `blood pkg` consumer smoke check (v0.1 + v0.2 + v0.3 + v0.4 public APIs, supports `--snapshot`) |
| `scripts/check_template.sh` | Standalone `template/` smoke check (`blood pkg lock && blood check && blood test && blood lint`, supports `--snapshot`) |
| `bench_aortix.py` | Interleaved Blood-framework benchmark harness with thermal-drift check and `--min-static-ratio` gate (`bench_results.json`) |
| `.github/workflows/ci.yml` | GitHub Actions CI matrix (`macos-15` + `ubuntu-latest`) running tests, lint, live suite, consumer & template checks |
| `.github/workflows/pages.yml` | GitHub Pages deployment workflow building and link-checking `website/dist/` |
| `LICENSE` | MIT License |

## Known limitations

- **Multi-worker `AppFactory`** returns `App<()>`; use `App.listen` / `App.listen_mut` (or `*_with_hub`) for typed `App<S>`, or share cross-worker state through a user-defined `shareable service` (or `SseHub`).
- **HTTP/1.1 without built-in TLS/WebSockets/HTTP2:** TLS termination, WebSockets, and HTTP/2 are out of scope for core v0.4 (Blood's `pkg/tls` and `std.crypto` are unaudited pre-alpha; run behind Caddy/Nginx/Cloudflare for TLS termination).
