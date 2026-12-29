<div align="center">
	<img src="logo.svg" width="90px" alt="Heme">
</div>

<h1 align="center">Heme</h1>

<div align="center">

[![Blood 0.0.26](https://img.shields.io/badge/Blood-0.0.26-C4122F?style=flat&labelColor=16090C)](https://blood-lang.org)
[![License](https://img.shields.io/badge/license-MIT-C4122F?style=flat&labelColor=16090C)](LICENSE)
[![OpenAPI](https://img.shields.io/badge/OpenAPI-3.1-C4122F?style=flat&labelColor=16090C)](#run-the-examples)
[![Scalar Docs](https://img.shields.io/badge/Docs-Scalar-C4122F?style=flat&labelColor=16090C)](#run-the-examples)
[![Early alpha](https://img.shields.io/badge/status-early_alpha-C4122F?style=flat&labelColor=16090C)](#license)

</div>

FastAPI-inspired HTTP API framework in **[Blood](https://blood-lang.org)** (`v0.0.26`), featuring:

- **Declarative typed routes & clients** via `@derive(http.Api)`
- **Automatic OpenAPI 3.1.0 & contract checks** via compile-time `@derive(heme.Schema)` / `@derive(heme.Input)` and `check_openapi_contract`
- **Compile-time DTO validation & HTTP errors** via `@derive(heme.Input)` / `@derive(heme.Validate)` (including `one_of` and cross-field `check:` validators), `422` JSON responses, and `HttpException`
- **Hardened Scalar API docs** at `/docs` with `ETag`/`304`, SRI, strict CSP, and privacy-first defaults
- **Composable `http.App` middlewares** for security (`SecurityHeadersApp`, `CorsApp`), auth & sessions (`AuthGuardApp`, `SessionApp`), CIDR-aware rate limiting, gzip compression, and redirects
- **Uploads, static files & streaming** via binary-safe `Multipart`, `StaticFilesApp` (`Range`/`ETag`), SSE (`SseStream`), and NDJSON/binary `ChunkStream`
- **Zero-socket testing** via FastAPI-style `TestClient` (cookies, Bearer, JSON) and `http.Call.Loopback`

## Installation (New Project)

Requires **Blood 0.0.26+**. Add Heme to a brand-new Blood project without bringing any of the repository's `examples/` along (`blood pkg add` fetches only the root `heme` library in `src/`):

```sh
blood new my_api
cd my_api
blood pkg add github:carlosxfelipe/heme --branch main
blood check
blood test
```

On the first `blood pkg add` run, Blood will print the transitive `http` capability `grants` to approve in `package.blood` (then re-run `blood pkg add`). Once a release tag is published, `@v0.1.0` can be used in place of `--branch main`.

<details>
<summary><strong>Required <code>grants</code> in <code>package.blood</code></strong></summary>

```blood
Package {
    name: "my_api"
    version: "0.1.0"
    entry: "my_api.main"
    grants: [
        Grant { via: ["heme", "http"], caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
        Grant { via: ["heme", "http", "schedule"], caps: [.Clock] }
        Grant { via: ["heme", "http", "tls"], caps: [.Fs] }
        Grant { via: ["heme", "http", "tls.io"], caps: [.Fs, .Net] }
    ]
}
```

</details>

### Minimal Quickstart

Replace `main.blood` in your new project and run `blood check && blood test`:

```blood
namespace my_api

@derive(std.Json, heme.Schema)
pub struct HelloResponse {
    pub message: str
}

@derive(http.Api)
pub service HelloApi {
    @http.get(path: "/")
    fn hello() -> HelloResponse
}

pub layer HelloApiImpl: HelloApi {
    fn hello() -> HelloResponse {
        HelloResponse { message: "Hello from Heme!" }
    }
}

pub fn main() fails { std.sys.IoError, http.RouteConflict } {
    provide { std.sys.Host } {
        provide {
            HelloApiImpl,
            HelloApi.Http.App,
            heme.ErrorHandlerApp(heme.ErrorHandlerConfig {}),
        } {
            let listener = http.listen(3000u16)?
            defer { std.sys.Net.close(move listener) ?? () }
            let signals = std.sys.Signals.open([.Int, .Term])?
            defer signals.close() ?? ()
            http.serve_on_signals(listener, signals, http.ServeOptions {}, { _ => .Continue })?
        }
    }
}

test "hello with TestClient" {
    provide { HelloApiImpl, HelloApi.Http.App } {
        let client = heme.TestClient.new()
        let resp = client.get("/")
        assert resp.status == 200u16
        assert resp.json<HelloResponse>()?.message == "Hello from Heme!"
    }
}
```

## Workspace Structure

```text
heme/
├── src/                   # Core library (`schema`, `validate`, `input`, `errors`, `openapi`, `contract`, `scalar`, `docs`, `middleware`, `multipart`, `session`, `sse`, `test_client`)
├── packages/
│   ├── live/              # `heme_live` host adapters (`SessionIdGenRandom`, `SystemRateLimitClock`)
│   └── static/            # `heme_static` static files (`StaticFilesApp`, traversal jail, ETag/304, Range)
├── examples/
│   ├── todos/             # Todo List CRUD & `/app` UI (`heme_todos`, :3000)
│   ├── auth/              # JWT, Argon2id, OTP reset & Admin RBAC UI (`heme_auth`, :8000)
│   └── streaming/         # SSE, NDJSON, Multipart upload & Session demo (`heme_streaming`, :3001)
└── scripts/verify.sh      # Full gate (check, lint, test, --guard, --asan, VM fuzz)
```

## Run the Examples

### Todos API (`examples/todos`)

```sh
cd heme
blood run todos_example.main
```

Then open:
- Todos UI: `http://127.0.0.1:3000/` (redirects to `/app`)
- Scalar UI: `http://127.0.0.1:3000/docs`
- OpenAPI 3.1 JSON: `http://127.0.0.1:3000/openapi.json`

<p align="center">
  <img src="preview/todos-app.png" alt="Heme Todos App UI" width="98%">
</p>

### Auth & RBAC API (`examples/auth`)

```sh
cd heme
# Optional: seed demo users & admin@example.com (password: password123)
blood run auth_example.seed.main -- all
# Or via the main entrypoint/binary:
# blood run auth_example.main -- seed [all|users|superuser|set-superuser]

blood run auth_example.main
```

Then open:
- Admin Panel: `http://127.0.0.1:8000/` (redirects to `/admin`)
- Scalar UI: `http://127.0.0.1:8000/api/v1/docs`
- OpenAPI 3.1 JSON: `http://127.0.0.1:8000/api/v1/openapi.json`

<p align="center">
  <img src="preview/admin-users.png" alt="Heme Auth Admin Panel — Users list" width="49%">
  <img src="preview/admin-user-detail.png" alt="Heme Auth Admin Panel — User detail" width="49%">
</p>

### Streaming, Uploads & Sessions API (`examples/streaming`)

```sh
cd heme
blood run streaming_example.main
```

Then open:
- Static Demo UI: `http://127.0.0.1:3001/` (redirects to `/app`)
- Scalar UI: `http://127.0.0.1:3001/docs`
- OpenAPI 3.1 JSON: `http://127.0.0.1:3001/openapi.json`

<p align="center">
  <img src="preview/streaming-app.png" alt="Heme Streaming, Multipart Upload & Session Demo" width="98%">
</p>

> **Pre-alpha notice:** Blood `0.0.26` (`std.crypto` and `pkg/jwt`) is pre-alpha and unaudited; use `examples/auth` for learning, prototyping, and framework testing rather than un-audited production deployments.

## Check, Lint, Test & Build

```sh
./scripts/verify.sh
# Or run individual gates:
blood check
blood lint
blood test --skip-tag fuzz
blood test --release --guard --skip-tag fuzz
blood test --asan --skip-tag fuzz
blood test --engine vm --tag fuzz --fuzz 40
blood build todos_example.main -o ./heme-todos
blood build auth_example.main -o ./heme-auth
blood build streaming_example.main -o ./heme-streaming
```

## Benchmarks (Heme vs. Golang)

Local HTTP/1.1 keep-alive benchmarks comparing compiled **Heme** binaries (measured on `Blood 0.0.23`) against equivalent **Golang** (`go1.27.4`) binaries on the same machine (`Intel Core i3-10110U @ 2.10GHz`, 4 threads, Linux `x86_64`, `DisableCompression: true`, `1s` warmup + `5s` measured per endpoint, `0` failed requests).

### 1. Todos API (In-Memory CRUD)

Compiled **Heme** Todo binary vs. **Golang** (`net/http` + `chi` + struct validation), running an equivalent middleware stack (CORS + routing + JSON serialization/validation + in-memory mutex store, with no request logging or compression) at `16` concurrent keep-alive connections:

#### Binary Size & Memory (RSS)

| Metric | Heme (Blood) | Golang (`net/http` + `chi`) |
| --- | ---: | ---: |
| Compiled binary size | **954 KB** | 15 MB |
| Idle RSS memory | **2.6 MB** (`2,632 KB`) | 11.8 MB (`12,080 KB`) |
| Post-load RSS memory | **16.2 MB** (`16,564 KB`) | 38.2 MB (`39,100 KB`) |

#### Throughput & Latency

| Endpoint | Stack | Req/s | Avg (ms) | p50 (ms) | p95 (ms) | p99 (ms) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| `GET /todos` | **Heme (Blood)** | **58,937** | **0.268** | **0.223** | **0.575** | **1.124** |
| `GET /todos` | Golang | 37,138 | 0.427 | 0.332 | 1.058 | 2.143 |
| `GET /todos/1` | **Heme (Blood)** | **59,468** | **0.266** | **0.221** | **0.568** | **1.126** |
| `GET /todos/1` | Golang | 36,435 | 0.435 | 0.337 | 1.098 | 2.154 |
| `POST /todos` | **Heme (Blood)** | **58,882** | **0.267** | **0.218** | **0.616** | **1.160** |
| `POST /todos` | Golang | 33,655 | 0.470 | 0.353 | 1.213 | 2.425 |

### 2. Auth & RBAC API (JWT HS256 + Argon2id + SQLite)

Compiled **Heme** Auth binary (`bsqlite` + `pkg/jwt` + `std.crypto.argon2id`) vs. **Golang** (`net/http` + `chi` + `huma` + `modernc.org/sqlite` + `golang-jwt` + `golang.org/x/crypto/argon2`), both using identical middleware layers (Request ID, security headers, CORS, Bearer JWT auth guard) and Argon2id `64 MiB, t=3, p=2` backed by an on-disk SQLite database. Tested with `16` concurrent connections (`4` concurrent connections for Argon2id `POST /api/v1/auth/login`):

#### Binary Size & Memory (RSS)

| Metric | Heme (Blood) | Golang (`chi` + `huma` + `sqlite`) |
| --- | ---: | ---: |
| Compiled binary size | **6.5 MB** | 21.9 MB |
| Idle RSS memory | **2.1 MB** (`2,112 KB`) | 16.8 MB (`17,220 KB`) |
| Post-load RSS memory | **2.1 MB** (`2,112 KB`) | 538.5 MB (`551,468 KB`) |

#### Throughput & Latency

| Endpoint | Stack | Conc | Req/s | Avg (ms) | p50 (ms) | p95 (ms) | p99 (ms) |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `GET /api/health` | **Heme (Blood)** | 16 | **56,150** | **0.283** | **0.235** | **0.586** | **1.114** |
| `GET /api/health` | Golang | 16 | 39,587 | 0.402 | 0.310 | 1.021 | 2.015 |
| `POST /api/v1/token/verify` | **Heme (Blood)** | 16 | **39,966** | **0.398** | **0.348** | **0.749** | **1.139** |
| `POST /api/v1/token/verify` | Golang | 16 | 22,300 | 0.713 | 0.593 | 1.711 | 2.691 |
| `GET /api/v1/auth/me` | **Heme (Blood)** | 16 | 5,745 | 2.781 | 2.573 | **4.952** | **5.514** |
| `GET /api/v1/auth/me` | Golang | 16 | **7,779** | **2.053** | **1.586** | 5.279 | 7.838 |
| `POST /api/v1/auth/login` | **Heme (Blood)** | 4 | 6.8 | 568.701 | 464.662 | 939.977 | 950.456 |
| `POST /api/v1/auth/login` | Golang | 4 | **15.4** | **259.801** | **253.768** | **304.066** | **314.107** |

- **HTTP / JSON / JWT overhead:** Heme delivered **+42% to +79% higher throughput** with ~2x lower p99 tail latency on `/api/health` and `/api/v1/token/verify`.
- **Authenticated SQLite read (`/api/v1/auth/me`):** Golang achieved higher mean throughput (`7,779` vs. `5,745 req/s`), while Heme kept lower p95/p99 tail latency (`5.5 ms` vs. `7.8 ms` p99).
- **Argon2id login (`/api/v1/auth/login`):** Golang led (`15.4` vs. `6.8 req/s`) thanks to `golang.org/x/crypto/argon2` assembly routines vs. Blood's pure pre-alpha `std.crypto.argon2id`.
- **Memory footprint:** Without a tracing GC, Heme stayed at **2.1 MB RSS** after returning temporary `64 MiB` Argon2id buffers to the OS, whereas Golang's GC retained **538.5 MB RSS** after the same login spike.

## License

[MIT](LICENSE)

Heme is an independent project. It is not affiliated with, made or endorsed by Anomaly, who make Blood.

