# `blood-mcp-http` (`v0.4.0`)

Zero-capability, linear-typed **MCP Streamable HTTP** (`2025-03-26`, `2025-06-18`, `2025-11-25`, and `2026-07-28`, stateful & stateless `server/discover`) protocol engine, bounded CLI, loopback HTTP bridge, and stdio MCP server written in Anomaly's [Blood](https://github.com/anomalyco/blood) programming language (`v0.0.25`), dual-licensed under **MIT OR Apache-2.0**.

> **Status**: Experimental / Pre-alpha (`v0.4.0`, compiled and verified live on `blood 0.0.25 (store vintage #e480e909)` on `macOS 15.8.2` arm64).

---

## Top 5 Commercial Applications

Written so any AI agent, architect, or engineering team evaluating `blood-mcp-http` can map its compile-time and runtime guarantees directly to production pain points:

### 1. Enterprise MCP Security Gateway & Zero-Capability Protocol Firewall
- **Commercial pain:** Connecting AI agents to internal APIs over HTTP exposes organizations to DNS rebinding, CSRF, parser-differential argument smuggling (CWE-436: duplicate keys like `{"\u0061":1,"a":2}`), non-standard `NaN`/`Infinity`, and deep-nesting DoS crashes.
- **Why `blood-mcp-http` wins:** `core/` declares `caps: []` (zero filesystem, socket, clock, env, or FFI access). Single-pass `std.json.Cursor` validation rejects duplicate keys, `NaN`/`Infinity`, trailing tokens, and >128-level nesting (`340/340` parity across Blood, bridge, MCP, and skill; `0` crashes on `nst/JSONTestSuite`), while strict `Host`/`Origin` authority checks (`403`) and SEP-2243 `Mcp-Method`/`Mcp-Name` validation (`400` / `-32020`) stop mismatched routing before tool handlers execute.
- **How to integrate:** Place `./cli/blood-mcp-http --session` (or `host/http_bridge.py` behind your TLS reverse proxy) in front of downstream tool workers to gate every inbound `/mcp` request.

### 2. Crash-Isolated Localhost IDE & Desktop Agent Tool Host
- **Commercial pain:** Desktop/IDE agents running local HTTP MCP servers suffer from two failure modes: memory bloat (heavy runtimes eating 85+ MB RSS per tool host) and cascading server crashes when a malformed payload or trapped worker dies (`anomalyco/blood#960`).
- The [corrected loopback test](bench/accepted_benchmarks.md#d1-corrected-loopback-measurements-blood-0025) measured 600/600 valid bridge responses with 0.1915 ms median latency. The MCP SDK measured 0.3112 ms, Python 0.1886 ms and Node 0.1740 ms. The earlier comparison included rate-limit failures and has been withdrawn. When a child worker is killed (`SIGKILL`) or times out (`10s`), `BloodWorker` returns a sanitized `503`, increments `/healthz.respawns`, and respawns cleanly without dropping the HTTP listener.
- **How to integrate:** Run `python3 -I host/http_bridge.py --host 127.0.0.1 --port 8765` (loopback-only) or embed `mcp_stdio.py` via `antigravity/blood-mcp-http/mcp_config.json`.

### 3. Multi-Revision MCP CI/CD Conformance & Schema Regression Gate
- **Commercial pain:** MCP clients and servers span four breaking protocol revisions (`2025-03-26` batching, `2025-06-18` mandatory `MCP-Protocol-Version`, `2025-11-25` tasks, and `2026-07-28` stateless `server/discover` + SEP-2243 headers + `ListToolsResult` cache fields). Shipping a silent wire regression breaks enterprise agent integrations.
- **Why `blood-mcp-http` wins:** Deterministic, offline, zero-network verification across all four revisions (`18/18` built-in conformance clauses, `13/13` official `@modelcontextprotocol/conformance@0.2.0` `2025-11-25`, [`44/44` testable (`44/50` total)](bench/results/mcp_conformance_0.3.0.csv) `2026-07-28` with `14/14` `http-header-validation` and `24/24` testable `server-stateless`) plus **`1,262/1,262` (`100.00%`, `0` FAIL, `0` UNSUP)** on the official `json-schema-org/JSON-Schema-Test-Suite` Draft 2020-12 core suite (ported from `blood-meter v0.4.0` with pure-Blood linear-time Thompson NFA regex, RFC 3986 URI + RFC 6901 pointer resolution, embedded `$id`/`$anchor`/`$dynamicAnchor`/`$dynamicRef`, `$vocabulary`, and inline `external_schemas`).
- **How to integrate:** Run `cli/blood-mcp-http conformance` / `validate` in CI, call `mcp_http_validate` & `mcp_http_conformance` from agent pipelines, or execute the zero-dep Python companion `agensi/blood-mcp-http-check/scripts/mcp_http_verify.py verify`.

### 4. Regulated Human-in-the-Loop Approval & Task Execution (`io.modelcontextprotocol/tasks`)
- **Commercial pain:** In finance, procurement, healthcare, and energy/microgrid dispatch, an agent double-answering a request, mutating a finalized approval, or leaking one customer's task ID into another session is a direct financial or compliance incident.
- **Why `blood-mcp-http` wins:** Linear types (`ResponsePermit`, `SessionLease` in `core/src/linear.blood`) turn single-response and session-termination guarantees into **compile-time proofs** (`linear_not_consumed`, `use_after_move`, verified by `6/6` negative compiler fixtures). Tasks follow a monotonic `submitted → working → input_required → completed|failed|cancelled` state machine with terminal lock-in (`-32602`), `task_support` enforcement, and strict cross-session isolation.
- **How to integrate:** Dispatch stateful approval workflows (`approval_task`, `tasks/get`, `tasks/update`, `tasks/cancel`) through `POST /mcp` or `mcp_http_dispatch`.

### 5. Resilient Real-Time Agent Streaming & Notification Broker (SSE `Last-Event-ID` + `subscriptions/listen`)
- **Commercial pain:** Long-running agent jobs over mobile, browser, or edge networks drop connections constantly. Without bounded event history, cursor replay, and filtered subscriptions, agents either lose critical status updates or re-trigger duplicate side effects.
- **Why `blood-mcp-http` wins:** Built-in bounded SSE history (`MAX_SSE_HISTORY = 256`), `GET /mcp` `Last-Event-ID` replay (rejecting invalid or foreign session IDs with `400`), `2026-07-28` `subscriptions/listen` with `notifications/subscriptions/acknowledged` and `_meta["io.modelcontextprotocol/subscriptionId"]`, and per-session sliding-window rate limiting (`429` + `Retry-After`) — all in reusable scratch-buffer, zero-`unsafe` Blood.
- **How to integrate:** Open `GET /mcp` with `Accept: text/event-stream` and `Last-Event-ID` for reconnect replay, or subscribe via `subscriptions/listen` and `subscriptions/unsubscribe`.

---

## Compiler & Runtime Compatibility

- **Verified Blood toolchain**: `blood 0.0.25 (store vintage #e480e909)` (`BLOOD_TOOLCHAIN_AUTO=0 BLOOD_OFFLINE=1 PYTHONDONTWRITEBYTECODE=1`)
- **Verified host environment**: `macOS 15.8.2 (24H232)` on Apple M3 Max (16 CPUs, 48.0 GiB RAM), `Python 3.13.1` (`python3 -I`), `Node.js v25.4.0`
- **`0.0.25`-compatible language rules enforced across `core/` and `cli/`**:
  - Top-of-file `namespace` (`namespace core`, `namespace cli`) and explicit `pub`/`priv` visibility on all items and struct fields.
  - Public accessor methods for cross-package reads (`ResponsePermit.request_seq`, `SessionLease.id`, `SessionLease.proto_version`, `SessionLease.seq`, `ProtocolError.message`, `JsonRpcErr.code`, `JsonRpcErr.http_status`, `JsonRpcErr.message`).
  - No user-defined types named `Self` or root primitives (`u8`..`u64`, `i8`..`i64`, `f32`, `f64`, `bool`, `str`).
  - No triangular pair loops (`for i in 0..n { for j in (i+1)..n { ... } }`, avoiding Blood `#4872` miscompile).
  - Release-compatible seeded property tests using `test "name" (seed: u64)` with `let t = std.tape.fresh(seed)` inside the body (identical across `--engine vm` and `--release`).
  - Strict `std.json.Cursor` single-pass validation, explicit `try { ... } catch` error boundaries around linear scopes (`ResponsePermit` / `SessionLease`), overflow-safe integer arithmetic (`checked_add`, `checked_mul`, `saturating_add`, `saturating_sub`), and zero `unsafe` in `core/` and `cli/`.
  - Zero use of Blood's unaudited cryptography or TLS packages (`std.crypto`, `pkg/tls`, `pkg/jwt`, `std.hash` BLAKE3, `std.SecureMap.new()`).

---

## Quickstart

Always pin offline, non-updating toolchain settings when running Blood locally:

```sh
export BLOOD_TOOLCHAIN_AUTO=0 BLOOD_OFFLINE=1 PYTHONDONTWRITEBYTECODE=1
```

### Build & Verify

```sh
make check         # blood --json check
make lint          # blood lint
make test          # blood test (unit + CLI Stdio.Capture/Env.Test suite)
make test-prop     # blood test --seeds 256 (VM and --release)
make negative      # 6 negative compiler fixtures (bench/verify_negative.py)
make build         # blood build cli.main --release --opt 3 -o cli/blood-mcp-http
make conformance   # 18/18 Streamable HTTP clauses across --session and live http_bridge.py
make test-bridge   # Loopback HTTP bridge + child SIGKILL crash isolation & respawn tests
make test-mcp      # 8 black-box stdio MCP acceptance suites
make bench         # 3 interleaved 500-request trials across 9 Blood/Python/Node runners
make recount       # Offline verification of bench/results/trial_*.csv + environment.json
make bench-accepted    # Re-run 4 accepted external suites (conformance, JSON Schema, JTS, SDK/twitter.json)
make recount-accepted  # Offline audit of bench/results/accepted/*.csv + environment.json
make wasm-check    # Check wasm-ld availability and print documented skip status
make agensi-check  # Offline Agensi skill demo + example/verify round-trip
```

### Run the Loopback HTTP Bridge (`host/http_bridge.py`)

```sh
python3 -I host/http_bridge.py --host 127.0.0.1 --port 8765
```

- Binds loopback (`127.0.0.1` or `::1`) only and serves `/mcp` (`POST`, `GET`, `DELETE`) plus `/healthz` (`{"ok":true,"respawns":<count>}`).
- Enforces `1 MiB` (`1,048,576` byte) `Content-Length` bounds and `10s` subprocess read timeouts.
- Isolates Blood worker crashes/exits (`anomalyco/blood#960`): if `./cli/blood-mcp-http --session` dies or times out, `BloodWorker` cleans up the child, increments `respawns`, respawns a fresh worker, and returns a sanitized `503 Service Unavailable` for the interrupted call without crashing the HTTP server.

### Run the Blood CLI (`cli/blood-mcp-http`)

`cli/blood-mcp-http` reads bounded stdin (`MAX_INPUT_BYTES = 1,048,576`) and emits 1 compact JSON line per response:

- `validate`: `{"kind":"http"|"jsonrpc"|"schema", ...}` -> exit `0` (`ok:true`), `1` (validation rejected), or `2` (CLI/parse error).
- `dispatch`: `<HttpRequest>` or `{"config":<EngineConfig?>,"requests":[...]}` -> exit `0` (all `< 400` and no JSON-RPC error), `1` (HTTP `>= 400` or JSON-RPC error), or `2` (CLI/parse error).
- `conformance`: optional `{}` -> runs built-in `McpHttpEngine.run_self_conformance(0)` and exits `0` on pass.
- `--session`: persistent NDJSON loop supporting `http`, `validate_schema`, `validate_jsonrpc`, `notify`, `advance_task`, `reset`, and `conformance`.

### Run the Stdio MCP Bridge (`mcp_stdio.py`)

```sh
PYTHONDONTWRITEBYTECODE=1 python3 -I mcp_stdio.py
```

Exposes 3 bounded tools (`additionalProperties: false`, zero path arguments): `mcp_http_validate`, `mcp_http_dispatch`, and `mcp_http_conformance`. Antigravity plugin configuration lives in `antigravity/blood-mcp-http/{plugin.json,mcp_config.json}`, the official MCP Registry manifest is in `server.json`, and the offline Agensi companion bundle is in `agensi/blood-mcp-http-skill-v0.4.0.zip`.

---

## Architecture & Least-Privilege Capability Containment

```text
blood-mcp-http/
├── workspace.blood                 # Toolchain "0.0.25", members ["core", "cli"]
├── core/                           # caps: [] — zero I/O, linear ResponsePermit/SessionLease, security, SSE, schema, tasks
├── cli/                            # caps: [.Stdio, .Env] — 1 MiB bounded stdin/stdout CLI & --session loop
├── host/http_bridge.py             # python3 -I loopback HTTP server + worker crash/timeout respawn
├── mcp_stdio.py                    # python3 -I stdio MCP wrapper (rate limit, strict JSON, 3 tools)
├── negative/                       # 6 negative compiler tests (bench/verify_negative.py)
├── bench/                          # conformance.py, tests, 500-req workload, Python/Node baselines, run_bench.py, recount.py
├── antigravity/blood-mcp-http/     # Antigravity plugin metadata & MCP config
└── agensi/                         # Offline Python 3.10+ skill bundle & verifier script
```

### Capability Boundary Rationale (`caps: []` vs `caps: [.Stdio, .Env]`)

- **`core/` declares `caps: []`**: Zero ambient or explicit capabilities. `core/` cannot touch filesystems, sockets, stdio, environment variables, clocks (timestamps arrive via `HttpRequest.now_ms`), randomness, databases, or FFI.
- **`cli/` declares `caps: [.Stdio, .Env]`**: In Blood `0.0.21`, `std.os.args()` and `std.sys.Env.Test` require `.Env`, while `.Fs`, `.Net`, `.Process`, `.Clock`, `.Random`, `.Db`, `.Tty`, `.Scheduler`, and `.Ffi` remain strictly withheld.
- **Outside Blood (`host/http_bridge.py`)**: TCP loopback socket binding (`127.0.0.1` / `::1`), TLS proxy integration, wall-clock `now_ms`, and worker subprocess crash recovery live in Python so Blood never invokes unaudited `pkg/tls` or `.Net`/`.Process` capabilities.

### Linear Type Invariants (`core/src/linear.blood`)

- **`ResponsePermit`**: Every inbound `HttpRequest` mints a linear `ResponsePermit` that MUST be consumed via `finish_json_response`, `finish_sse_response` / `finish_sse_response_with_scratch`, or `finish_empty_response`. Dropping a permit (`linear_not_consumed`) or answering twice (`use_after_move`) fails compilation.
- **`SessionLease`**: Active session dispatch checks out a linear `SessionLease` that MUST be either committed back (`commit_session_lease`) or terminated (`terminate_session_lease`).

Verified continuously by `python3 -I bench/verify_negative.py` (`6/6` compiler rejections):
1. `negative/linear_permit_skipped.txt` -> `linear_not_consumed`
2. `negative/linear_lease_double_use.txt` -> `use_after_move`
3. `negative/cli_fs_escape.txt` -> `service_wiring`
4. `negative/core_stdio_escape.txt` -> `service_wiring`
5. `negative/immutable_borrow_mut.txt` -> `cannot_mutate_immutable_borrow`
6. `negative/unhandled_protocol_error.txt` -> `unhandled_failure`

---

## Protocol Conformance Summary (`18/18` Clauses)

`python3 -I bench/conformance.py` verifies `18/18` clauses (`9` against `./cli/blood-mcp-http --session` + `9` against live loopback `host/http_bridge.py`) across `2025-03-26`, `2025-06-18`, `2025-11-25`, and `2026-07-28`:

| Area | Enforced Behavior |
|---|---|
| Transport & Framing | `/mcp` only (`404`), `GET`/`POST`/`DELETE` only (`405` + `Allow`), `Content-Length` match & `1 MiB` cap (`400`/`413`), `Content-Type: application/json` (`415`), `Accept` `q=0` / `*/*` rejection (`406`) |
| DNS Rebinding & CSRF | Authority-only `Host` (`403`), `Origin` loopback allowlist (`403` on evil, `null`, userinfo, path, or mismatched port) |
| Version Negotiation & Batching | `2025-03-26` allows JSON-RPC batches & omitted `MCP-Protocol-Version`; `>= 2025-06-18` requires matching `MCP-Protocol-Version` (`400`) and rejects batches (`400` / `-32600`); stateless `2026-07-28` adds `server/discover`, SEP-2243 `Mcp-Method`/`Mcp-Name` OWS trim + `-32020`, SEP-2575 `_meta` checks, `-32022` `UnsupportedProtocolVersionError`, `404`/`-32601` removed methods, and `resultType`/`cacheScope`/`ttlMs` on `ListToolsResult` |
| Session & Rate Limits | `Mcp-Session-Id` minting on `initialize`, `DELETE /mcp` `204` + reuse `404`, per-session sliding window `429` + `Retry-After` |
| SSE & Subscriptions | `id:`/`event:`/`data:` framing, `GET /mcp` `Last-Event-ID` replay (invalid/foreign -> `400`), `2026-07-28` `subscriptions/listen` SSE stream + filtered notifications + `subscriptions/unsubscribe` |
| Tasks & `input_required` | `submitted -> working -> input_required -> completed|failed|cancelled`, terminal lock-in (`-32602`), `task_support` enforcement, cross-session isolation, `tasks/result` allowed in `2025-11-25` and `-32601` in `2026-07-28` |
| Strict JSON & Schema | Single-pass `std.json.Cursor` duplicate-key (including `\uXXXX`), `NaN`/`Infinity`, trailing-token, and 128-level nesting depth rejection (`400` / `-32700`), `202` on notifications, Draft 2020-12 JSON Schema subset (`type` incl. `1.0`/`1e2`, `required`, `properties`, `additionalProperties` bool/subschema, `enum`, `const` incl. `null`, UTF-8 scalar `minLength`/`maxLength`, `minimum`/`maximum`, `exclusiveMinimum`/`exclusiveMaximum`, `items`, `minItems`/`maxItems`/`uniqueItems`, `minProperties`/`maxProperties`, boolean schemas) |

---

## Accepted External Benchmarks & Why Use `blood-mcp-http`

### Current MCP & Schema checks (`v0.4.0`, Blood `0.0.25`)

- **Full Draft 2020-12 Core Schema Suite (`json-schema-org/JSON-Schema-Test-Suite` @ `5010d028b8ad`)**: **`1,262/1,262` (`100.00%`, `0` FAIL, `0` UNSUP)** via `cli/blood-mcp-http --session` (`validate_schema` with optional `external_schemas_json`). Results live in [`bench/results/accepted/json_schema_suite_full_v040.json`](bench/results/accepted/json_schema_suite_full_v040.json) and `.csv`. (The standalone Python companion `agensi/blood-mcp-http-check/scripts/mcp_http_verify.py` keeps the 389-case 17-keyword subset.)
- **Official `@modelcontextprotocol/conformance@0.2.0`**: The [per-check results](bench/results/mcp_conformance_0.3.0.csv) use Blood 0.0.25, the default loopback bridge and the same nine scenarios as the historical release. The `2025-11-25` suite passed **`13/13` (`100%`)**. For `2026-07-28`, **`44/44` testable (`44/50` total)** checks succeeded, including **`14/14` `http-header-validation`** and **`24/24` testable `server-stateless`**. Four checks failed because the server intentionally omits synthetic conformance-harness diagnostic tools (`test_missing_capability`, `test_streaming_elicitation`, `test_logging_tool`) rather than polluting production `tools/list`; the suite warned about tool-list notifications and skipped the optional prompt-list notification check.

For [stateless tool calls](https://modelcontextprotocol.io/specification/2026-07-28/server/tools#error-handling), invalid arguments to a known tool now produce a completed result with `isError: true` and a validation message. Clients must check that flag before using a result. Unknown names and malformed envelopes remain JSON-RPC errors. Run `make conformance` to exercise valid and invalid calls directly and over loopback.

### Historical v0.2.0 results

Full report, pinned commits, and per-vector breakdowns: [`bench/accepted_benchmarks.md`](bench/accepted_benchmarks.md). Audit offline (zero network, stdlib only) via `make recount-accepted` (`python3 -I bench/recount_accepted.py`).

| Benchmark (Pinned Source, License) | Key Verified Result (`v0.2.0`) |
|---|---|
| **`@modelcontextprotocol/conformance@0.2.0`** (MIT) | **`13/13` (`100%`)** on `2025-11-25` (`server-initialize`, `server-session-lifecycle`, `ping`, `tools-list`, `dns-rebinding-protection`) · **`43/50`** on `2026-07-28` (`dns-rebinding-protection` `2/2`, `tools-list` `4/4`, `http-header-validation` `13/14`, `server-stateless` `24/30` with `24/24` testable checks passing). |
| **`json-schema-org/JSON-Schema-Test-Suite`** (`5010d028b8ad`, MIT; Draft 2020-12) | **`389/389` (`100.00%`)** Blood pass, **`389/389` (`100.00%`)** Skill pass, **`389/389` (`100.00%`)** parity across 17 supported keyword files (55 out-of-scope groups filtered transparently). Caught & fixed `"const": null` bug. |
| **`nst/JSONTestSuite`** (`1ef36fa01286`, MIT; 340 vectors) | **`340/340` (`100.00%`)** `Blood==Bridge==MCP==Skill` parity (`93/95` `y_*`, `188/188` `n_*` rejected, `0` crashes). Caught & fixed Python `RecursionError` DoS crash across all 4 Python parsers. |
| **`nativejson-benchmark` `twitter.json`** (`478d5727c2a4`, MIT; 631,514 B) | Single-pass strict validation: **`blood_validate` `1.9804 ms` (`304.1 MB/s`)** — **`1.81×` faster** than `python_strict_validate` (`3.5768 ms`, `168.4 MB/s`); non-strict `node_parse_nonstrict` `0.7784 ms` (`773.7 MB/s`). |

---

## Optimization & 500-Request Benchmark Results

### Optimization Summary (`bench/optimization_notes.md`)

1. **Opt 1 (Zero-Alloc Scanning & Single-Pass Parsing)**: Switched `cli.blood` `--session` newline scanning to SIMD `std.bytes.find_byte(..., 10u8)` with zero-copy complete-line slices, replaced temporary string/`Vec` allocations in `http_security.blood` with zero-alloc byte-range scanning + `req.body.len()`, and fused `parse_jsonrpc_payload` (`json_guard.blood`) to `probe.next_doc()` + `f.key_eq` bitmask checks.
2. **Opt 2 (Reusable Scratch Buffer & In-Place Session Fast Path)**: Added a reusable `std.bytes.Bytes` scratch buffer across `engine.blood`, `sse.blood` (with SIMD `find_byte`), and `linear.blood`, added `validate_schema_prevalidated_str` in `schema.blood`, switched `cli.blood` `--session` HTTP responses to zero-alloc `write_session_http_response` + single-pass `parse_session_command`, and added an in-place `Map.with_value_mut` fast path in `engine.blood`.
3. **Opt 3 (`v0.2.0` Single-Pass JSON Guard & Persistent Bridge Selector)**: Removed the redundant `check_single_doc` pre-pass from `validate_json_with_limit` (`json_guard.blood`, single `mut root: Cursor` pass with 128-level depth guard), enabled `disable_nagle_algorithm = True` on `McpHttpBridgeHandler`, and persisted `selectors.DefaultSelector` per worker process in `host/http_bridge.py`.

| Runner | Metric | Before | `v0.1.0` (Opt 2) | `v0.2.0` (Opt 3 Final) | Total Delta |
|---|---|---:|---:|---:|---:|
| `blood_session` | Median p50 | `0.0230 ms` | `0.0209 ms` | **`0.0196 ms`** | **-14.8%** |
| `blood_session` | p95 / p99 | `0.0393` / `0.0517 ms` | `0.0332` / `0.0471 ms` | **`0.0302` / `0.0399 ms`** | **-23.2% / -22.8%** |
| `blood_session` | Throughput | `40,237.1 req/s` | `44,960.7 req/s` | **`47,708.4 req/s`** | **+18.6% throughput** |
| `blood_http_bridge` | Median p50 | `0.1343 ms` | `0.1207 ms` | **`0.1166 ms`** | **-13.2%** |
| `blood_http_bridge` | Throughput | `7,080.8 req/s` | `7,756.0 req/s` | **`8,289.0 req/s`** | **+17.1% throughput** |
| `blood_oneshot` | Median p50 | `2.6920 ms` | `2.1305 ms` | **`1.9156 ms`** | **-28.8%** |

### Head-to-Head 3-Trial Interleaved Summary (`python3 -I bench/recount.py`)

Workload: 500 synthetic MCP Streamable HTTP requests (`bench/fixtures/requests_500.jsonl`: 250 clean + 250 adversarial), 3 fresh interleaved trials, 5 warmup items per runner on Apple M3 Max / macOS 15.8.2 (`blood 0.0.21`, `Python 3.13.1`, `Node.js v25.4.0`):

| Runner | Mean (ms) | Median p50 (ms) | p95 (ms) | p99 (ms) | Total (ms) | Req/sec |
|---|---:|---:|---:|---:|---:|---:|
| `blood_session` | `0.0210` | `0.0196` | `0.0302` | `0.0399` | `10.48` | `47,708.4` |
| `blood_oneshot` | `1.9753` | `1.9156` | `2.5537` | `3.0419` | `987.65` | `506.3` |
| `blood_http_bridge` | `0.1206` | `0.1166` | `0.1545` | `0.1837` | `60.32` | `8,289.0` |
| `python_session` | `0.0591` | `0.0570` | `0.0818` | `0.0985` | `29.53` | `16,933.8` |
| `python_oneshot` | `48.2533` | `47.7086` | `52.9569` | `54.9129` | `24,126.65` | `20.7` |
| `python_http` | `0.1149` | `0.1111` | `0.1616` | `0.1980` | `57.45` | `8,703.2` |
| `node_session` | `0.0590` | `0.0535` | `0.0954` | `0.1597` | `29.52` | `16,937.5` |
| `node_oneshot` | `81.3498` | `80.7904` | `86.8505` | `88.5350` | `40,674.92` | `12.3` |
| `node_http` | `0.0923` | `0.0825` | `0.1686` | `0.2327` | `46.15` | `10,834.1` |

- **Blood Speedups**:
  - `session`: **2.82x** req/s vs Python (**2.91x** p50), **2.82x** req/s vs Node (**2.73x** p50)
  - `oneshot`: **24.43x** req/s vs Python (**24.91x** p50), **41.18x** req/s vs Node (**42.18x** p50)
  - `http`: **0.95x** req/s vs Python (**0.95x** p50), **0.77x** req/s vs Node (**0.71x** p50) (reflecting the extra Python `http_bridge.py` -> Blood pipe IPC hop isolating `caps: []` Blood from `.Net`/`.Fs`)
- **Within-runner determinism (all 3 trials)**: `4500/4500` (`100.00%`)
- **Cross-runtime parity (Blood==Py==Node session/oneshot + `blood_http_bridge`/`python_http`)**: `500/500` (`100.00%`)
- **Cross-runtime accept/reject parity (all 9 runners)**: `500/500` (`100.00%`); exact status+hash across all 9 is `491/500` (`98.20%`) because Node.js v25 `llhttp` rejects HTTP/1.1 requests missing `Host` with `400 Bad Request` before `baseline.mjs` runs, whereas Blood and Python return `403 Forbidden`.
- **Adversarial catch rate (all 9 runners)**: `750/750` (`100.00%`) rejected (`750/750` exact status on 8/9 runners; `723/750` exact status + `27/750` `400` parser rejection on `node_http`).
- **Clean false-rejection rate (all 9 runners)**: `0/750` (`0.00%`).

---

## What This Does Not Prove

- **Loopback HTTP only / no built-in TLS**: `host/http_bridge.py` binds plain HTTP on `127.0.0.1` / `::1` only. Blood's unaudited `pkg/tls` is intentionally unused; non-loopback or production deployments must terminate TLS and authenticate callers in a reverse proxy in front of the bridge.
- **Pre-alpha `0.0.25` compiler**: Compiled and tested live on `blood 0.0.25 (store vintage #e480e909)` with zero lint findings (upstream `v0.0.26` is newer and not yet adopted). Historical `v0.2.0` throughput tables above were recorded on `blood 0.0.21`.
- **Simulated in-memory handlers**: Built-in tools (`echo_validated`, `approval_task`) and task/subscription stores are deterministic in-memory simulations; this does not benchmark arbitrary stateful backend plugins or external database I/O.
- **Single-host synthetic microbenchmark**: The 500-request fixture (`bench/fixtures/requests_500.jsonl`) is deterministically generated on one machine (`Apple M3 Max`, `macOS 15.8.2`) and does not prove WAN throughput, multi-tenant scaling, or protection against OS-level resource exhaustion outside the `1 MiB` payload and `1,024` session caps.
- **Unverified Python host wrapper**: Blood's `caps: []` and linear-type guarantees apply inside `core/` (and `caps: [.Stdio, .Env]` inside `cli/`). `host/http_bridge.py` and `mcp_stdio.py` are stdlib-only `python3 -I` wrappers tested via integration/black-box suites, not formally verified.
- **Draft 2020-12 optional `format-*` & optional conformance fixtures**: `core/src/schema2020.blood` passes **`1,262/1,262` (`100.00%`)** of the Draft 2020-12 core validation suite (with linear-time Thompson NFA regex, RFC 3986 URI + RFC 6901 pointer resolution, `$dynamicAnchor`/`$dynamicRef`, `$vocabulary`, and inline `external_schemas`); optional `format-*` assertions (955 cases) remain annotation-only by default, and the standalone Python companion keeps the 389-case 17-keyword subset. In `@modelcontextprotocol/conformance@0.2.0` `2026-07-28`, synthetic diagnostic harness fixtures (`test_missing_capability`, `test_streaming_elicitation`, `test_logging_tool`) are intentionally omitted to avoid polluting `tools/list`.
- **Wasm32 target skipped locally**: `wasm-ld` is absent on the test machine and `core/` exposes no `@export` FFI surface (`make wasm-check` records this cleanly).

---

## License

Dual-licensed under **MIT OR Apache-2.0** ([`LICENSE-MIT`](LICENSE-MIT), [`LICENSE-APACHE`](LICENSE-APACHE)).
