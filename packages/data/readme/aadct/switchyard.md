# Switchyard

[![BloodPkg](https://bloodpkg.org/badge/aadct/switchyard.svg)](https://bloodpkg.org/pkg/aadct/switchyard/)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-f59e0b)](https://aadct.github.io/switchyard/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**[▶ Live Interactive Demo (GitHub Pages)](https://aadct.github.io/switchyard/)** — standalone browser simulation (no backend needed; try [`?preset=storm`](https://aadct.github.io/switchyard/?preset=storm) or [`?preset=slow&match=/api`](https://aadct.github.io/switchyard/?preset=slow&match=/api)).

![Switchyard railway-interlocking demo](docs/switchyard_demo.png)

A small loopback (`127.0.0.1`) TCP/HTTP chaos proxy written in **Blood `0.0.25`**, with a live railway-interlocking web panel where requests travel as articulated trains across animated switches, holding loops, slow freight spurs, a silent FIN drop siding, and a kernel `TCP RST` derail spur.

> **Pre-alpha notice:** Built on Blood `0.0.25` (pre-alpha). Unaudited local-dev tool only — **no TLS**, no authentication, binds to `127.0.0.1` by default, do not expose to the internet or production traffic.

## What works today

- **Native Blood chaos proxy** (`src/proxy.blood`, `std`-only plus 2 libc symbols `setsockopt`/`signal`):
  - Single-threaded non-blocking `std.sys.Poll` reactor (epoll on Linux).
  - HTTP/1.1 request/response parsing (`Connection` rewritten to `close` per trip so each request maps cleanly to one railway trip) with raw TCP fallback after a `150 ms` sniff window.
  - **Live hot-toggle chaos knobs** via `POST /api/config` (and CLI flags):
    - `latency_ms` / `jitter_ms` — holds the **response** once per request (not per `recv()` chunk) via monotonic `std.sys.Clock.now()`.
    - `slow_bps` — linear byte-budget pacing across outbound response chunks (`0` = off).
    - `drop_pct` — drains incoming request bytes briefly (up to `16 KiB` / `60 ms`), then calls `shutdown_write` + `close()` for a clean **TCP FIN** (`Empty reply from server`, `curl` exit `52`).
    - `reset_pct` — applies `SO_LINGER { l_onoff: 1, l_linger: 0 }` + `close()` for a **true kernel TCP RST** (`Connection reset by peer`, `curl` exit `56`).
    - `paused` — parks incoming connections in the entrance queue until unpaused.
  - **Per-path route rule (`--match /api` / `"match_prefix"`)**: chaos applies only to matching HTTP path prefixes; non-matching routes (e.g. `/health`) stay on the Express Mainline.
  - Deterministic PRNG (`xorshift64*`) reproducible via `--seed`.
  - Atomic `POST /api/config` JSON validation (rejects empty/non-object bodies, trailing garbage, bad prefixes, and partial type errors with `400` without mutating active config).
  - Clean `HTTP/1.1 502 Bad Gateway` on both synchronous and asynchronous (`InProgress` → `connect_finish`) upstream refusal; large/chunked responses keep draining after upstream EOF without truncating or `EPOLLHUP` busy-spinning.
  - Embedded **live web UI + REST API + SSE event stream** (`/`, `/api/state`, `/api/config`, `/api/reset-stats`, `/api/events`) compiled straight into the single binary via `scripts/embed_ui.py`.
- **Responsive Canvas 2D UI** (`web/index.html`, ~65 KB, zero external CDN dependencies):
  - **Route Rule** input + quick chips (`All`, `/api`, `/checkout`, `/auth`) and **clickable Interlocking Tape rows** revealing full metadata + copyable `curl` replay command.
  - **Live mode**: connects to `/api/events` SSE and renders real `curl`/HTTP requests and live lever updates.
  - **Standalone `--demo` mode**: open `web/index.html?demo=1` (or `switchyard_demo.html`) directly in any phone or desktop browser with no backend required (defaults to `match_prefix: "/api"` so `/health` glides straight down Express Mainline while `/api/*` hits chaos spurs).
  - Tested on desktop (`1280×960`) and portrait phone (`390×844`, `scrollWidth == clientWidth == 390`, 0 console errors).

## Real measurements (Linux x86-64, Blood `0.0.25`)

| Metric | Measured value |
|---|---:|
| Release binary (`switchyard`, incl. 65 KB embedded UI) | **619 KB** |
| Resident memory (`VmRSS`) under E2E test | **2,592 kB (~2.5 MiB)** |
| Standalone demo HTML (`web/index.html`) | **65 KB** |
| Unit tests (`blood test`) | **14 / 14 passed** |
| `blood check` / `blood lint` | **ok / 0 lint findings** |
| E2E test suite (`scripts/e2e_test.py`) | **all 19 checks passed** |

E2E results from `python3 scripts/e2e_test.py`:

| Check | Result |
|---|---|
| `ui_html` | OK (`66,195 B`) |
| `normal_get` | OK (`0.8 ms`) |
| `curl_normal` / `curl_post` | OK (`POST` SHA-256 verified) |
| `latency_500ms` | OK (`504.7 ms`, once per trip) |
| `slow_250bps` | OK (`1,357.5 ms` for `338 B`; theoretical `1,352 ms`) |
| `drop_fin` | OK (`EMPTY_FIN`, `curl` exit `52`, `60.8 ms`) |
| `reset_tcp_rst` | OK (`TCP_RST`, `curl` exit `56`, `0.2 ms`) |
| `pause_resume` | OK (held queued, released on resume, `251.8 ms`) |
| `burst_12x` | OK (`12 / 12` concurrent requests) |
| `chunked_rx` | OK (`220 B` chunked transfer intact) |
| `large_512k` | OK (`524,288 B` SHA-256 match, `1.8 ms`) |
| `large_1m` | OK (`1,048,576 B` SHA-256 match, `2.3 ms`) |
| `post_256k` | OK (`262,134 B` SHA-256 match) |
| `route_match` | OK (`/health=0.6ms`, `/api/orders=TCP_RST`) |
| `invalid_cfg` | OK (`5 / 5` rejected with `400`, atomic) |
| `sse_churn` | OK (`5 -> RST 2 + FIN 1 -> 2` exact `sse_clients`) |
| `dead_up_502` | OK (`502 Bad Gateway`, `0.2 ms`) |
| `sse_stream` | OK (`29,772 B`, `state`, `route`, `complete`, `dropped`, `reset`, `config`) |
| `final_stats` | `total=32 ok=27 delayed=1 slowed=1 drop=2 rst=3 err=0` |

## Why Canvas 2D instead of `pkg/ui/web`?

We tested `pkg/ui/web` on Blood `0.0.25` first. It fetched and compiled cleanly to `wasm32-unknown-unknown --emit cdylib`:

- Raw probe WASM: **747 KB**
- After `wasm-opt -Oz`: **672 KB** (**261 KB** gzipped)
- Imports: **`[]`** (zero host imports)

However, `ui.web` also expects its JS host/renderer modules (~140 KB across `host.js`, `render.js`, `window.js`, `abi.js`, `editor.js`, `trap.js`) served alongside a `.wasm` file, and its renderer targets desktop-style widget trees rather than a single-file offline HTML demo with custom curved railway tracks, sparks, SSE telemetry, and mobile touch layout. Using a self-contained **60 KB** Canvas 2D HTML+JS frontend kept both the embedded native binary and the phone demo tiny, fast, and zero-dependency.

## Blood `0.0.25` pre-alpha quirks encountered

1. **No `if let` syntax:** use `if expr is .Some(x) { ... }`. In `assert`, patterns cannot bind (`assert h is .Some(_)`).
2. **`extern service` cannot appear in `main`'s `needs`:** wrap `main`'s body in `provide { switchyard.SockFfi } { ... }`.
3. **Linear `Fd` must be consumed on every exit path:** catching `set_nonblocking` failures requires extracting `into_raw(move l)` and closing before re-failing.
4. **Block strings (`"""`):** text must start on the line after the opening `"""`.
5. **Literal `$` in strings:** escape as `$$`, not `\$` (`scripts/embed_ui.py` handles this automatically).
6. **4-byte `SockOpt` limit in `std.os.Libc.setsockopt`:** Linux `SO_LINGER` requires an 8-byte `struct linger { int; int; }`, so Switchyard declares a 2-symbol `extern service` (`setsockopt`, `signal` for `SIGPIPE` → `SIG_IGN`).
7. **`std.os.args()[0]` is the first user flag**, not the executable path.
8. **WASM flags:** `blood build` does not accept `--export-memory` on the CLI (it belongs in `package.blood` `ld_flags`), and `wasm-opt` needs `--enable-simd --enable-bulk-memory --enable-nontrapping-float-to-int --enable-sign-ext`.
9. **`ui.web` transitive FFI grant:** adding `ui.web` requires `Grant { via: ["ui.web", "ui"], allow_ffi: true, allow_callbacks: ["blood_ui_live_relayout_cb"] }` in `package.blood`.

## Known proxy limits

- Loopback / local dev HTTP/1.x and raw TCP only — **no TLS / HTTPS termination**, no HTTP/2 or WebSockets.
- Incoming HTTP requests rewrite `Connection` to `close` per trip (no HTTP keep-alive pipelining).
- Latency holds and `slow_bps` throttling apply to the **upstream → client response direction**; request body streaming is forwarded straight through.
- `drop_pct` uses a `60 ms` / `16 KiB` RX drain window before `shutdown_write` + `close()`; if a client sends more unread bytes after closing, Linux TCP can still emit an RST.
- `blood lint` passes cleanly with **0 findings**.

## Build & run

Requires Blood `0.0.25` (with `HOME` pointing to the directory containing `.blood/`).

```sh
# 1. Re-embed web/index.html if edited (also exports standalone demo HTML)
python3 scripts/embed_ui.py

# 2. Unit tests, type/ownership check, and release binary
blood test
blood check
blood build --release -o switchyard

# 3. Run the automated E2E suite against a local upstream
python3 scripts/e2e_test.py
```

### Live demo (with local upstream)

```sh
python3 scripts/demo_upstream.py 127.0.0.1:9000 &
./switchyard --listen 127.0.0.1:8080 --upstream 127.0.0.1:9000 --ui-port 8081
# Open http://127.0.0.1:8081/ in your browser, then send traffic:
curl -i http://127.0.0.1:8080/api/orders
```

### Standalone demo (no backend, phone-friendly)

Try the hosted demo at **[aadct.github.io/switchyard](https://aadct.github.io/switchyard/)** (defaults to standalone demo mode), or open `docs/index.html` / `web/index.html?demo=1` locally in any modern browser. Append `?preset=lag|slow|flaky|storm|clear` or `&match=/api` to customize the scene.

### CLI flags

```text
--listen HOST:PORT    Proxy listen address (default: 127.0.0.1:8080)
--upstream HOST:PORT  Upstream TCP/HTTP address (default: 127.0.0.1:9000)
--ui-port PORT        Control API + web UI port (0 disables; default: 8081)
--ui HOST:PORT        Control API + web UI bind address (or 'off')
--latency-ms N        Base response delay in ms (0..60000)
--jitter-ms N         Random +/- jitter in ms (0..30000)
--drop-pct N          Silent FIN drop probability 0..100
--reset-pct N         True TCP RST (SO_LINGER) probability 0..100
--slow-bps N          Response throttle in bytes/sec (0 = off)
--match PREFIX        Apply chaos only to HTTP paths starting with PREFIX (e.g. /api)
--paused              Start paused (hold incoming requests in queue)
--seed N              Deterministic PRNG seed (u64)
--max-conns N         Max concurrent connections (1..4096, default: 256)
--demo                Print standalone demo instructions
--help, -h            Show help
```

## License

MIT — see [LICENSE](LICENSE).
