<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/brand/vein-logo-horizontal-dark.svg">
    <source media="(prefers-color-scheme: light)" srcset="assets/brand/vein-logo-horizontal-light.svg">
    <img src="assets/brand/vein-logo-horizontal-light.svg" alt="Vein" width="520">
  </picture>
</p>

<p align="center">
  <strong>An HTTP framework for <a href="https://github.com/anomalyco/blood">Blood</a>, built on <code>pkg/http</code>.</strong><br>
  Small, direct routing with typed inputs, validation, sessions, templates, streaming, SSE, WebSockets, TLS and HTTP/2.
</p>

<p align="center">
  <a href="https://github.com/anomalyco/blood"><img alt="Blood 0.0.26" src="https://img.shields.io/badge/Blood-0.0.26-e6194b?style=flat-square"></a>
  <a href="#tests"><img alt="349 tests passing" src="https://img.shields.io/badge/tests-349%20passing-2ea043?style=flat-square"></a>
  <a href="https://docs.bloodvein.xyz/"><img alt="Docs site" src="https://img.shields.io/badge/docs-docs.bloodvein.xyz-1f6feb?style=flat-square"></a>
  <a href="docs/README.md"><img alt="Local guides" src="https://img.shields.io/badge/guides-read%20the%20docs-1f6feb?style=flat-square"></a>
  <a href="docs/reference/llm-guide.md"><img alt="LLM guide" src="https://img.shields.io/badge/LLM-guide-8250df?style=flat-square"></a>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#what-is-inside">Features</a> ·
  <a href="https://docs.bloodvein.xyz/">Docs site</a> ·
  <a href="docs/README.md">Local guides</a> ·
  <a href="examples/README.md">Examples</a> ·
  <a href="docs/guides/cookbook.md">Cookbook</a> ·
  <a href="#built-for-ai-agents">AI agents</a>
</p>

Vein keeps a small, direct API: a router with `:params` and `*wildcards`, groups, middleware
chains, and a `Context` holding request data and response helpers. On top of that it adds the
things a real service tends to need: typed extractors and validation, sessions and cookies,
templates, streaming and SSE, WebSockets, built-in middleware, TLS and HTTP/2, and both
in-memory and live test helpers. It is written in idiomatic Blood, lives in one `vein` namespace,
and adds one dependency to your package.

> **Pre-alpha:** Vein and Blood are early and evolving. The TLS, crypto and HTTP/2 pieces used by
> `pkg/http` and `pkg/tls` are unaudited, so do not expose them to hostile production traffic yet.

## Quick start

**1. Add Vein to your package.** Blood has no central registry: packages are fetched from Git
and pinned in `package.lock`. Pin the newest release tag (currently `v0.2.2`; check
[Releases](https://github.com/psnwd/vein/releases) for a newer one):

```sh
blood pkg add github:psnwd/vein@v0.2.2
blood pkg lock
```

`blood pkg add` prints the `Dep` and `Grant` lines for your manifest. To track unreleased
changes instead, use `blood pkg add github:psnwd/vein --branch main`.

<details>
<summary><strong>Full <code>package.blood</code> manifest</strong> (for hand-written manifests)</summary>

```blood
Package {
    name: "my_app"
    deps: [
        Dep { name: "vein",
              source: .Git { url: "https://github.com/psnwd/vein.git", tag: "v0.2.2" },
              caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio] }
    ]
    grants: [
        Grant { via: ["vein", "http"], caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
        Grant { via: ["vein", "otel"], caps: [.Clock, .Env, .Random] }
        Grant { via: ["vein", "otel.http"], caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio] }
        Grant { via: ["vein", "otel.http", "log"], caps: [.Clock, .Env, .Fs, .Stdio] }
        Grant { via: ["vein", "schedule"], caps: [.Clock] }
        Grant { via: ["vein", "tls"], caps: [.Fs] }
        Grant { via: ["vein", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

See [Getting started](docs/getting-started.md) for capabilities and grants in detail.

</details>

**2. Write a server.**

```blood
namespace my_app

@derive(std.Json)
pub struct Pong { pub message: str }

pub fn ping(mut c: vein.Context) {
    c.json(200u16, Pong { message: "pong" })
}

pub fn main() -> u8 {
    let e = vein.default()            // logger middleware installed
    e.get("/ping", ping)
    provide { std.sys.Host } {
        let result: Result<(), vein.Error> = try vein.run(move e, ":8080")
        match result { .Ok(_) => 0, .Err(err) => { std.sys.Stdio.eprintln("vein: $err"); 1 } }
    }
}
```

**3. Run it.**

```sh
blood run my_app.main                   # your server on :8080 (PORT overrides)
curl http://127.0.0.1:8080/ping         # {"message":"pong"}

blood test                              # in this repo: 349 framework and example tests
```

## The API at a glance

Typed input, validation, auth, SSE and WebSockets use the same small set of ideas: derive a
struct, write a plain function, register it.

```blood
@derive(std.Json)
pub struct User {
    pub id: u64,
    pub name: str,
}

@derive(std.Json, http.Query, vein.Validate)
pub struct NewUser {
    @vein.Validate(required, min_len: 2, max_len: 40) pub name: str,
    @vein.Validate(required, min: 1, max: 120) pub age: u64 = 18u64,
}

fn get_user(mut c: vein.Context) {
    c.json(200u16, User { id: 7u64, name: "Ada".clone() })
}

fn create_user(mut c: vein.Context) {
    let .Some(user) = c.bind_validated<NewUser>() else { return }   // rejects bad input
    c.json(201u16, user)
}

fn events(mut c: vein.Context) {
    c.sse_topic("room/${c.param("room")}")
}

fn chat(mut ws: vein.WsConn) {
    if ws.kind() is .Text {
        ws.send_text("echo:${ws.text()}")
    }
}

fn routes() -> vein.Engine {
    let e = vein.default()
    e.api_keys(["secret-key"])
    e.get("/users/:id", get_user)
    e.post("/users", create_user)
    e.sse("/events/:room", events)          // serve with vein.run_exchange*
    e.websocket("/ws/:room", chat)
    e
}
```

## What is inside

<p align="center">
  <img src="assets/readme/whats-inside.svg" alt="Vein request pipeline: routing, middleware, binding and validation, handler and context, with shared store, background work, transports and testing" width="100%">
</p>

One namespace, one dependency, and a direct request path. The main pieces:

<table>
  <tr>
    <td width="33%" valign="top" align="center">
      <img src="assets/readme/icon-routing.svg" width="56" alt="">
      <h3>Routing and binding</h3>
      <p>Typed params, wildcards, groups, hosts and mounts. JSON, query, form, multipart, XML, YAML, TOML, MessagePack, BSON and protobuf input through extractors.</p>
      <p><a href="docs/guides/routing.md">Routing</a> · <a href="docs/guides/binding.md">Binding</a> · <a href="docs/guides/extractors.md">Extractors</a></p>
    </td>
    <td width="33%" valign="top" align="center">
      <img src="assets/readme/icon-binding.svg" width="56" alt="">
      <h3>Validation and auth</h3>
      <p>Derive validation with localized messages and JSON Schema export, JWT, API keys and Basic auth, CSRF, signed and encrypted cookies, and server-side sessions.</p>
      <p><a href="docs/guides/binding.md">Validation</a> · <a href="docs/guides/cookies-and-sessions.md">Cookies and sessions</a></p>
    </td>
    <td width="33%" valign="top" align="center">
      <img src="assets/readme/icon-middleware.svg" width="56" alt="">
      <h3>Middleware that ships</h3>
      <p>Structured logs, CORS, compression, body limits, rate limits, caching, ETags, metrics, OpenTelemetry tracing, secure headers and maintenance mode.</p>
      <p><a href="docs/guides/middleware.md">Middleware</a> · <a href="docs/guides/context.md">State and helpers</a></p>
    </td>
  </tr>
  <tr>
    <td width="33%" valign="top" align="center">
      <img src="assets/readme/icon-realtime.svg" width="56" alt="">
      <h3>Streaming and realtime</h3>
      <p>Chunked and lazy streams, SSE with replay and heartbeats, RFC 6455 WebSockets with permessage-deflate, rooms, topics, presence and cross-process federation.</p>
      <p><a href="docs/guides/streaming.md">Streaming and SSE</a> · <a href="docs/guides/websocket-engine.md">WebSocket engine</a></p>
    </td>
    <td width="33%" valign="top" align="center">
      <img src="assets/readme/icon-serving.svg" width="56" alt="">
      <h3>Serving and transports</h3>
      <p>Multi-threaded shards and worker routes, graceful drain, cron and job queues, TLS 1.3, HTTP/2, Unix sockets, OpenAPI 3.0/3.1 export, API versioning and contract checks, a built-in API reference page, reliability helpers and a shared rate-limit backend.</p>
      <p><a href="docs/guides/serving.md">Serving</a> · <a href="docs/guides/api-reference.md">API reference</a></p>
    </td>
    <td width="33%" valign="top" align="center">
      <img src="assets/readme/icon-testing.svg" width="56" alt="">
      <h3>Testing and tooling</h3>
      <p>In-memory request helpers, a live loopback testkit with HTTP, SSE and WebSocket clients, runnable examples, an LLM guide and an installable agent skill.</p>
      <p><a href="docs/guides/testing.md">Testing</a> · <a href="examples/README.md">Examples</a> · <a href="docs/reference/llm-guide.md">LLM guide</a></p>
    </td>
  </tr>
</table>

<p align="center">
  <a href="docs/reference/features.md"><strong>Full feature checklist</strong></a>
</p>

## Documentation

The hosted documentation lives at **[docs.bloodvein.xyz](https://docs.bloodvein.xyz/)**. The same
guides are also in [`docs/`](docs/README.md) in this repository.

<table>
  <tr>
    <td width="33%" valign="top">
      <h3>Learn</h3>
      <ul>
        <li><a href="docs/getting-started.md"><strong>Getting started</strong></a><br>Project layout, dependency setup, first server</li>
        <li><a href="docs/guides/routing.md"><strong>Routing</strong></a><br>Params, constraints, groups, hosts, named routes, mounts</li>
        <li><a href="docs/guides/context.md"><strong>Context, state and helpers</strong></a><br>Request accessors, responses, store, idempotency, config</li>
        <li><a href="docs/guides/binding.md"><strong>Request binding</strong></a><br>JSON, forms, multipart, XML/YAML/TOML and validation</li>
        <li><a href="docs/guides/extractors.md"><strong>Extractors and rejections</strong></a><br>Typed extraction, wrappers and content negotiation</li>
        <li><a href="docs/guides/errors-lifecycle-config.md"><strong>Errors, lifecycle and config</strong></a><br>Catchers, hooks, fairings, config files and profiles</li>
      </ul>
    </td>
    <td width="33%" valign="top">
      <h3>Build</h3>
      <ul>
        <li><a href="docs/guides/uploads-and-files.md"><strong>Uploads and files</strong></a><br>Multipart parts, saved uploads and downloads</li>
        <li><a href="docs/guides/cookies-and-sessions.md"><strong>Cookies and sessions</strong></a><br>Signed, encrypted and key-ring cookies, sessions</li>
        <li><a href="docs/guides/templates-and-renderers.md"><strong>Templates and renderers</strong></a><br>Layouts, partials, loops and structured formats</li>
        <li><a href="docs/guides/middleware.md"><strong>Middleware</strong></a><br>Built-in stack and your own <code>fn(mut Context)</code></li>
        <li><a href="docs/guides/streaming.md"><strong>Streaming, SSE and WebSockets</strong></a><br>Chunked and lazy streams, SSE rooms, WebSocket routes</li>
        <li><a href="docs/guides/websocket-engine.md"><strong>WebSocket engine</strong></a><br>Frames, hub, presence, recovery and federation</li>
      </ul>
    </td>
    <td width="33%" valign="top">
      <h3>Ship and explore</h3>
      <ul>
        <li><a href="docs/guides/serving.md"><strong>Serving and transports</strong></a><br>Threads, workers, shutdown, TLS, HTTP/2, Unix sockets</li>
        <li><a href="docs/guides/api-reference.md"><strong>API reference page</strong></a><br>Built-in <code>/docs</code> and OpenAPI JSON</li>
        <li><a href="docs/guides/testing.md"><strong>Testing</strong></a><br>In-memory clients and live loopback testkit</li>
        <li><a href="docs/guides/cookbook.md"><strong>Cookbook</strong></a><br>Copy-paste recipes for common API tasks</li>
        <li><a href="docs/reference/features.md"><strong>Feature overview</strong></a><br>Full capability checklist</li>
        <li><a href="docs/reference/examples.md"><strong>Examples</strong></a><br>Runnable programs and micro-benchmarks</li>
        <li><a href="docs/reference/brand.md"><strong>Brand and logo</strong></a><br>SVG masters, palette and icons</li>
      </ul>
    </td>
  </tr>
</table>

<p align="center">
  <a href="https://docs.bloodvein.xyz/"><strong>Open docs.bloodvein.xyz</strong></a> ·
  <a href="docs/README.md"><strong>Browse local guides</strong></a>
</p>

## Built for AI agents

Vein ships a guide and a skill so coding assistants can start without reading every page above:

| File | Purpose |
|---|---|
| [LLM guide](docs/reference/llm-guide.md) | Core ideas, common tasks, gotchas and a map of the source files |
| [Agent skill](docs/skills/SKILL.md) | Installable skill with rules, a quick API map and links to references |
| [Quick reference](docs/skills/references/quick-reference.md) | Public API grouped by area |
| [Troubleshooting](docs/skills/references/troubleshooting.md) | Common Blood compiler errors and Vein runtime fixes |
| [`llms.txt`](llms.txt) | Compact link index for LLM tooling |
| [Agent notes](AGENTS.md) | Repository rules and verification steps for coding agents |

## Examples

Runnable programs live in [`examples/`](examples/README.md), one folder each. Every example is
small enough to read in one sitting, and [`notes_api`](examples/notes_api/main.blood) is the
full production-shaped walkthrough:

| Example | Shows |
|---|---|
| [hello](examples/hello/main.blood) | JSON and text routes, path params, custom 404, graceful drain on signals |
| [todo](examples/todo/main.blood) | REST CRUD on the shared store with unique IDs and atomic updates |
| [notes_api](examples/notes_api/main.blood) | **Full API example**: extractors, validation, rejections, catchers, lifecycle and typed state, auth, negotiation, observability |
| [templates](examples/templates/main.blood) | Layouts, partials, loops, escaping, static CSS |
| [auth](examples/auth/main.blood) | Basic auth, Bearer, API keys, login |
| [sessions](examples/sessions/main.blood) | Cookie sessions with guarded groups and random session IDs |
| [uploads](examples/uploads/main.blood) | Multipart uploads, listing, downloads |
| [stream](examples/stream/main.blood) | SSE, WebSocket echo, chunked streaming, `/shutdown` |
| [tls](examples/tls/main.blood) | HTTPS with TLS 1.3 (`pkg/tls`, pre-alpha) |

```sh
blood run vein.examples.hello.main       # smallest JSON server
blood run vein.examples.notes_api.main   # full API example
blood run vein.examples.stream.main      # SSE, WebSocket and chunked streams
```

See [`examples/README.md`](examples/README.md) for curl walkthroughs and expected output.

## Tests

```sh
blood check              # typecheck framework and examples
blood test               # 349 framework, example and workspace tests
blood test tests/production_readiness_tests.blood --timeout 60   # concurrency and deterministic suite
blood lint               # style and lint advice
blood bench -k context   # micro-benchmarks in bench/benchmarks.blood
```

The suite covers in-memory routing and binding, middleware, sessions, templates, streaming,
SSE and WebSockets, threaded and worker serving, TLS federation, transaction and concurrency
examples, and the live loopback testkit. The separate production-readiness suite covers
concurrent rate-limit check/increment, snapshot/merge under active writes, concurrent half-open
circuit-breaker probes, deterministic limiter clock boundaries and parent-child trace IDs.

<details>
<summary><strong>Scope and deferred work</strong></summary>

Some capabilities are deferred or blocked outside this package: async handlers, socket-level
request streaming, generic composable layers, HTTP/3, and similar. Blood's TLS and crypto
packages used by `pkg/http` and `pkg/tls` are early pre-alpha and unaudited.

</details>
