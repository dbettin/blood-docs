<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="site/assets/plasma-logo.svg" />
  <source media="(prefers-color-scheme: light)" srcset="site/assets/plasma-logo-light.svg" />
  <img src="site/assets/plasma-logo-light.svg" alt="plasma" height="64" />
</picture>

<p><strong>A FastAPI-inspired, Blood-native web framework — compile-time DI, OpenAPI 3.1, async HTTP/1.1, and Cloudflare Workers Wasm.</strong></p>

<p>
  <a href="https://plasma.hlix.ai"><img src="https://img.shields.io/badge/docs-plasma.hlix.ai-E40017?style=flat-square" alt="docs" /></a>
  <a href="https://github.com/anomalyco/blood"><img src="https://img.shields.io/badge/Blood-0.0.26+-FF7A00?style=flat-square" alt="Blood" /></a>
  <a href="https://github.com/hlix-ai/plasma/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/hlix-ai/plasma/ci.yml?branch=main&amp;style=flat-square&amp;label=CI" alt="CI" /></a>
  <a href="https://plasma.hlix.ai"><img src="https://img.shields.io/badge/blood--scanner-86%2F100%20B-FFCC00?style=flat-square" alt="blood-scanner" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-0B0B0C?style=flat-square" alt="license" /></a>
</p>

<p>
  <a href="#quickstart">Quickstart</a> ·
  <a href="#features">Features</a> ·
  <a href="#workspace-packages">Packages</a> ·
  <a href="https://plasma.hlix.ai/#docs">Docs</a> ·
  <a href="#part-of-the-hlix-open-source-blood-stack">Blood Stack</a>
  <br/>
  ⭐ <a href="https://github.com/hlix-ai/plasma">Support us with a star on GitHub</a>
</p>

</div>

# Plasma

A FastAPI-inspired, **Blood-native** web framework for Blood 0.0.26+ — no third-party dependencies, zero hidden global state, compile-time ownership, typed effects, automatic OpenAPI 3.1, and edge/Wasm compatibility.

## Why Plasma drops `Depends()`

FastAPI relies on runtime `Depends()` graphs and `app.dependency_overrides` because Python lacks static effect typing. Blood does not. Plasma replaces `Depends()` with three cleaner, compile-time-verified patterns:

1. **Native Blood `needs` / `provide` for all services** — databases, stores, mailers, config, clocks, auth verifiers, session stores, and trace sinks are declared directly in handler signatures. Missing wiring is a compile error. Tests simply `provide` fake or in-memory layers — no `dependency_overrides`.
2. **Django-style middleware for cross-cutting concerns** — error handling, CORS, request ID, tracing, Bearer/API-key auth, sessions, and rate limiting are composable wrapping layers (`layer Handler.<Name>: Handler needs { Handler, ... }`). Auth and session middleware run once for the app/router and populate request-scoped services (`CurrentUser`, `CurrentSession`, `CurrentRequest` via `RequestScope(req)`) so route handlers never repeat auth wiring.
3. **Axum-style typed extractors** — `Path`, `Query`, `Header`, `Cookie`, `Json`, `Form`, and `RawBody` keep FastAPI's best ergonomics: automatic validation, structured **422 Unprocessable Entity** errors (`{"detail":[{"loc":[...],"msg":"...","type":"..."}]}`), and automatic **OpenAPI 3.1.0** + `/openapi.json` + `/docs` (Swagger UI) + `/redoc` (ReDoc) straight from Blood types.

## Quickstart

```blood
namespace hello_api

pub shareable service Greeter {
    fn greet(name: str, excited: bool) -> str
}

pub layer Greeter.Friendly: Greeter {
    fn greet(name: str, excited: bool) -> str {
        if excited { "Hello, $name!" } else { "Hello, $name." }
    }
}

priv fn router() -> plasma.Router {
    plasma.Router.new()
        .with_info("Hello API", "0.1.0", "Minimal Blood-native Plasma API.")
        .route(
            plasma.Route.get("hello", "/hello/{name}")
                .path_param("name", plasma.JsonSchema.string(), "Caller name")
                .query_param("excited", plasma.JsonSchema.boolean(), false, "Add exclamation")
                .response_typed<Greeting>(200, "Greeting response")
        )
}

priv layer AppHandler: plasma.Handler needs { Greeter } {
    fn handle(req: plasma.Request) -> plasma.Response {
        router().dispatch(req) { name, ctx =>
            try {
                match name {
                    "hello" => {
                        let caller = plasma.Path.str(ctx, "name")?
                        let excited = plasma.Query.bool_or(ctx, "excited", false)?
                        plasma.Response.json(200, Greeting { message: Greeter.greet(caller, excited) })
                    },
                    _ => plasma.Response.not_found("route not found"),
                }
            }
        }
    }
}
```

Test completely offline without opening a socket:

```blood
provide { Greeter.Friendly, AppHandler } {
    let res = plasma.TestClient.get("/hello/Plasma").query("excited", "true").send()
    assert res.status() == 200
}
```

## Features

| Area | What Plasma ships in v0.1 |
| --- | --- |
| Routing | `{param}`, `:param`, `{*wildcard}`, `static > param > wildcard` precedence, sub-routers (`include_router`), `route_group`, modular `match_request`, `HEAD` fallback, `405` with `Allow`, `Router.validate()` |
| Extractors | `Path` (incl. `f64`), `Query` (incl. infallible `Context.query` & `f64`), `Header` (incl. `accepts`), `Cookie`, `Json` (`extract`, `extract_optional`, `extract_validated`, `extract_schema`, `extract_strict`), `Form`, binary-safe `Multipart`, `RawBody` |
| Binary & Extensions | Exact `Vec<u8>` bodies on `Request`, `Response`, `MultipartPart`, and `ChunkStream.write_bytes`, plus middleware `extensions` (`Request.ext`/`with_ext` and `CurrentRequest.request_ext`) |
| Validation | Recursive JSON Schema 2020-12 checks (incl. `email`, `uuid`, `date`, `uri` formats) + custom `Validate` + `Validator` helpers, FastAPI-compatible 422 JSON (`loc`, `msg`, `type`) |
| OpenAPI & Docs | Automatic OpenAPI `3.1.0` JSON (`nullable` as `["type","null"]`, `$ref`, `securitySchemes`, `HTTPValidationError`, `multipart_body`, `binary_body`) + `/openapi.json` + `/docs` + `/redoc` |
| DI & Context | Native `needs` / `provide`, `Clock`, `RequestIdGen`, `TraceSink`, `Auth`, `SessionStore`, `WsHandler` (`BearerAuth`, `ApiKeyAuth`), `RequestScope` (`CurrentUser`, `CurrentSession`, `CurrentRequest`) |
| Middleware | `ErrorHandler`, `Cors`, `RequestId`, `Tracing`, `BearerAuth`, `ApiKeyAuth`, `Session` (`Save`/`Rotate`/`Destroy`), `Csrf`, `HmacAuth` (constant-time SHA-256), `BodyLimit`, `TrustedProxy`, `SecurityHeaders`, `RateLimit`, `ETag` (`304`), `Compress` (`gzip`), `StaticFiles` |
| Streaming & WS | Server-Sent Events (`SseEvent`, `SseStream`, `LiveSseWriter`, `parse_sse_events`, `Last-Event-ID`), chunked / binary / NDJSON (`ChunkStream`), and RFC 6455 WebSockets (`ws_handshake_response`, `ws_negotiate_protocol`, `ws_decode_frame`, `WsHandler`) |
| Transports | In-memory `TestClient`, native HTTP/1.1 + WS TCP server (`plasma.serve`, built on Blood's official `http` package, with chunked streams, `Expect: 100-continue`, `listen_any`, read timeouts, signal drain), Cloudflare Workers / Wasm `cdylib` (`plasma.workers` with binary envelopes, JSPI `HostKv` get/put/delete, `HostFetch`, `scheduled` cron, and `PlasmaWebSocketDO`) |

## Workspace Packages

| Path | Package | Caps | Purpose |
| --- | --- | --- | --- |
| `packages/core` | `plasma` | `[]` | Pure core framework: HTTP (binary-safe), extensions, router (`match_request`/`route_group`), extractors, `Multipart`, 422 validation, OpenAPI 3.1, services, middleware (`ETag`, `Compress`, `RateLimit`, `SecurityHeaders`, auth/session), SSE, RFC 6455 WebSockets, `TestClient` |
| `packages/serve` | `plasma.serve` | `[.Clock, .Fs, .Net, .Process, .Random, .Scheduler]` | Serves a Plasma handler on Blood's official `http` package: up to `max_concurrency` connections at once, chunked streams, read timeouts, signal-driven graceful drain (`serve_on_signals`), WebSocket sessions (`serve_on_signals_ws`/`serve_async_ws`), and live SSE |
| `packages/static` | `plasma.static` | `[.Fs]` | Safe static file serving middleware with path-traversal jail, MIME detection, ETag/304, HTTP Range/206/416, and `MemFs` offline tests |
| `packages/workers` | `plasma.workers` | `[]` | Edge JSON/Base64 bridge, JSPI `HostKv`, Hibernating WebSocket Durable Object bridge (`runtime.mjs`), and Node E2E tests |
| `packages/workers/wasm` | `plasma.workers.wasm` | FFI (`plasma_*`) | Standalone `wasm32-unknown-unknown` `cdylib` edge API (~155 KiB gzipped) |
| `examples/hello-api` | `hello_api` | `[.Stdio]` | Minimal `needs`/`provide` service, path/query/JSON extractors, OpenAPI 3.1 |
| `examples/crud-todo-openapi` | `crud_todo_openapi` | `[.Stdio]` | Full CRUD Todo API with `TodoStore`, middleware stack, `CurrentUser`, 422, OpenAPI 3.1 |
| `examples/sse-streaming` | `sse_streaming` | `[.Stdio]` | SSE streaming with `Last-Event-ID` resume and chunked NDJSON |
| `examples/http1-server` | `http1_server` | `[.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]` | Native HTTP/1.1 + WebSocket TCP server used by the Node `llhttp` and RFC 6455 wire oracles |

## Verification

```sh
./scripts/verify.sh
```

Runs `blood check`, `blood lint` on every package and example, `blood test`, all three offline examples, `node --check`, the `wasm32-unknown-unknown` `cdylib` build, and `node --test packages/workers/tests/worker_host.test.mjs`.

## Documentation

- [ARCHITECTURE.md](ARCHITECTURE.md)
- [docs/getting-started.md](docs/getting-started.md)
- [docs/routing-and-validation.md](docs/routing-and-validation.md)
- [docs/dependency-injection.md](docs/dependency-injection.md)
- [docs/middleware-and-auth.md](docs/middleware-and-auth.md)
- [docs/openapi-and-docs.md](docs/openapi-and-docs.md)
- [docs/streaming-and-sse.md](docs/streaming-and-sse.md)
- [docs/edge-and-deployment.md](docs/edge-and-deployment.md)
- [docs/formal-verification.md](docs/formal-verification.md)
- [specs/README.md](specs/README.md)
- [CONTRIBUTING.md](CONTRIBUTING.md)

## License

MIT — Copyright (c) 2026 hlix-ai. See [LICENSE](LICENSE).

> [!TIP]
> **Enjoying Plasma?** Support the project with a star on GitHub: [⭐ Star hlix-ai/plasma](https://github.com/hlix-ai/plasma). It helps other Blood developers discover it, and it genuinely helps us keep improving it.

## Part of the Hlix Open-Source Blood Stack

| Project | What it does | Docs | Source |
| --- | --- | --- | --- |
| **plasma** | Blood-native web framework with compile-time DI, OpenAPI 3.1, async HTTP/1.1 keep-alive, and Cloudflare Workers Wasm | [plasma.hlix.ai](https://plasma.hlix.ai) | [hlix-ai/plasma](https://github.com/hlix-ai/plasma) |
| **bloody-agents** | Durable serverless agent runtime with append-only replay logs, human approvals, and explicit capabilities | [agents.hlix.ai](https://agents.hlix.ai) | [hlix-ai/bloody-agents](https://github.com/hlix-ai/bloody-agents) |
| **bloody-checks** | Incremental content-hashed verification runner and native Blood policy scanner | [checks.hlix.ai](https://checks.hlix.ai) | [hlix-ai/bloody-checks](https://github.com/hlix-ai/bloody-checks) |

Built in Blood by [hlix.ai](https://hlix.ai).
