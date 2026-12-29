# `blood-meter` (`v0.4.0`)

[![License: MIT OR Apache-2.0](https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue.svg)](LICENSE-MIT)
[![Version: v0.4.0](https://img.shields.io/badge/version-v0.4.0-informational.svg)](CHANGELOG.md)
[![Blood Toolchain: 0.0.25](https://img.shields.io/badge/blood-0.0.25%20verified-orange.svg)](workspace.blood)

Overflow-safe token & micro-USD budget ledger (with compile-time linear `BudgetTicket` reserve/settle/release), `#1535` idempotency-safe retry & circuit-breaker engine, and **100.00% Draft 2020-12 core-compliant** JSON Schema validator (`1,262/1,262` PASS, `0` FAIL, `0` UNSUP; linear-time ReDoS-proof NFA regex, full `$id`/`$anchor`/`$dynamicRef`/`$vocabulary`/`external_schemas`, compiled-schema cache) written in Anomaly's [Blood](https://github.com/anomalyco/blood) programming language, dual-licensed under **MIT OR Apache-2.0**.

> **Status**: Pre-alpha (`v0.4.0`). Compiled and verified on live `blood 0.0.25 (store vintage #e480e909)` on `macOS 15.8.2 (24H232)` (`arm64`, Apple M3 Max). All accepted benchmarks (`json-schema-org/JSON-Schema-Test-Suite`, Node `ajv 8.21.0`, Python `jsonschema 4.26.0`, float-drift & `#1535` retry safety) reproduce offline via `python3 -B -I bench/recount_accepted.py`.

---

## Top 5 Commercial Benefits ([Full Evaluation & Pilot Guide](PILOT.md))

1. **Runaway Agent Spend FinOps Cap** — exact `u64` `micro_usd` (`\$1 = 1_000_000`) + compile-time linear `BudgetTicket` conservation (`0` drift across `10,000` fractional charges vs IEEE-754 `f64` drift `+7.079e-13` USD that falsely rejects a strict `\$3.6664` cap).
2. **Zero Double-Charge / Duplicate-Side-Effect Retries (`#1535`)** — **`0` unsafe retries** and **`0` circuit violations** across `1,000` faulted calls (`500` unsafe, `500` safe), vs **`400` unsafe retries** and **`100` circuit violations** for both naive always-retry and status-only retry middleware.
3. **100.00% Official Draft 2020-12 Core Schema Gate** — **`1,262/1,262` PASS (`100.00%`)**, **`0` FAIL**, **`0` UNSUP**, beating both `python_jsonschema_2020` (`1,252/1,262`, `4` fail) and `ajv_2020` (`1,188/1,262`, `44` fail) apples-to-apples with `externalSchemas` enabled, using pure-Blood linear-time (ReDoS-proof) NFA regex (`core/src/regex_nfa.blood`) and RFC 3986 URI resolution (`core/src/uri.blood`).
4. **High-Density Sidecar / Edge Economics** — persistent `--session` compiled-schema cache (`register-schema`, `MAX_CACHED_SCHEMAS = 64`) on live `blood 0.0.25` reaches **`63,356.3 ops/s`** (`0.0106 ms` p50, **`2,400 KB` RSS**): **`2.23×`** inline Blood, **`1.54×` faster / `9.7×` less RAM** than `py_jsonschema_compiled`, and **`233.5×` faster / `48.1×` less RAM** than `ajv_fresh`.
5. **Auditable Compliance & Independent Replication** — zero-capability `core/` (`caps: []`, zero `unsafe`), minimal `cli/` (`caps: [.Stdio, .Env]`), `20/20` unit/CLI tests, `256`-seed VM & release property tests, `6/6` negative compiler proofs, and offline `recount_accepted.py` verification.

---

## Core Capabilities

1. **Compile-Time Linear `BudgetTicket` & Overflow-Safe Ledger (`core/src/linear.blood`, `core/src/budget.blood`)**
   - All currency is exact integer `micro_usd: u64` (`\$1 = 1_000_000` micro-USD) with zero floating-point money math and overflow-safe `std.u64.checked_add` / `checked_sub` / `mul_wide` / `div_rem_wide`.
   - `reserve_budget(...) -> BudgetTicket` returns a **linear** `BudgetTicket` (`priv` fields, read-only public getters) that must be consumed exactly once by `settle_ticket(mut ledger, move ticket, ...)` or `release_ticket(mut ledger, move ticket)` — dropping a reservation (`linear_not_consumed`) or double-settling (`use_after_move`) is a compile-time error.
   - Enforces hard conservation invariants (`reserved + spent + remaining == cap` and `reserved_steps + used_steps + remaining_steps == max_steps`) across normal settlements, overruns, and error rollbacks, proven across 256 seeds on both `--engine vm` and `--release`.

2. **Idempotent-Safe Retry & Circuit-Breaker Engine (`core/src/retry.blood`, mitigating `anomalyco/blood#1535`)**
   - Directly addresses [`anomalyco/blood#1535`](https://github.com/anomalyco/blood/issues/1535) (blindly retrying `PUT` after broken reused connections without knowing whether bytes reached the server).
   - Classifies `(http_method, idempotency_key_present, failure_kind, http_status, attempt, retry_after_ms, circuit_state)` into `RETRY_WITH_BACKOFF`, `DO_NOT_RETRY_UNSAFE`, `CIRCUIT_OPEN`, or `ABORT_PERMANENT`.
   - Blocks retries on non-idempotent methods (`POST`, `PUT`, `PATCH`, `DELETE`) for indeterminate failures (`broken_pipe`, `connection_reset`, `timeout_after_send`, `unexpected_eof`, `unknown_transport`, `408`/`500`/`502`/`504`) unless an explicit idempotency key is bound, while permitting pre-send safe transport failures (`connect_refused`, `dns_error`, `tls_handshake_failed`, `pool_closed_before_send`) and explicit backpressure (`429`, `503`), with deterministic bounded exponential backoff and `CLOSED -> OPEN -> HALF_OPEN` circuit transitions.

3. **Strict JSON Schema Draft 2020-12 Engine & Compiled-Schema Cache (`core/src/schema2020.blood`, `core/src/json_guard.blood`)**
   - Pure Blood validator compiled into `SchemaDoc` and evaluated directly over `std.json.Cursor` (avoiding `std.json.Doc` lowering pitfalls like `#2148`).
   - Exact `DecimalRepr` lexical big-decimal arithmetic (no `f64` truncation or IEEE-754 drift): handles `1.0`/`-0.0`/`1e20`/`1.5e1` as `"integer"`, separates `false`/`0`/`1`/`true`, distinguishes `9007199254740993 > 9007199254740992`, and evaluates decimal `multipleOf` (`0.0075 % 0.0001 == 0`, `0.03 % 0.01 == 0`) exactly.
   - **New in `v0.2.0`**: `propertyNames`, `dependentRequired`, `dependentSchemas`, `contains` + `minContains` (incl. `0`) + `maxContains`, `unevaluatedProperties`, `unevaluatedItems` with `EvalAnn` annotation tracking (zero overhead when `!doc.has_uneval`), and persistent `SchemaCache` (`register-schema` + `schema_id`, `MAX_CACHED_SCHEMAS = 64`).
   - **New in `v0.4.0`**: Pure-Blood linear-time Thompson NFA regex (`core/src/regex_nfa.blood`: `pattern`, `patternProperties`, Unicode `\p{Letter}`/`\p{L}`, ReDoS-proof bounded compilation), RFC 3986 URI resolver + percent-decoding (`core/src/uri.blood`), embedded `$id`, `$anchor`, `$dynamicAnchor`, `$dynamicRef` (Draft 2020-12 bookend rule + dynamic scope stack), `$vocabulary` metaschema gating, optional inline `external_schemas` registry (for offline resolution of external URIs — zero network calls), empty `enum: []`, and lazy `$ref` compilation into unknown keywords.
   - Unregistered remote `$ref`, unregistered custom `$schema`, invalid regex syntax, and unresolved `$dynamicRef` still **fail closed** with `MeterError.SchemaError` (exit `2`).
   - Single-pass strict JSON framing rejects duplicate keys (including `\u0061` vs `a`), `NaN`/`Infinity`/`-Infinity`, unpaired/inverted UTF-16 surrogates, trailing tokens, and depth `> 128`.

---

## Compiler & Runtime Compatibility

- **Verified Blood toolchain**: `blood 0.0.25 (store vintage #e480e909)`
- **Host runtimes**: `macOS 15.8.2 (24H232)` (`arm64`, Apple M3 Max, 16 CPUs, 48.0 GiB RAM), `Python 3.13.1` (`python3 -I`), `Node.js v25.4.0`
- **External benchmark peers (installed outside repo, never committed)**: `json-schema-org/JSON-Schema-Test-Suite` (`5010d028b8ad1ae1cce4ee85e495730cd38f374a`), Node `ajv 8.21.0`, Python `jsonschema 4.26.0`.
- **`0.0.25`-compatible idioms enforced across `core/` and `cli/`**:
  - Explicit `namespace core` / `namespace cli` at top of every file and explicit `pub`/`priv` visibility on declarations and struct fields.
  - No user-defined types named `Self` or root primitives; no `#4872` triangular pair loops; release-compatible property tests using `std.tape.fresh(seed)`.
  - Zero `unsafe` and zero unaudited cryptography or TLS.

---

## Quickstart & Verification

```sh
export BLOOD_TOOLCHAIN_AUTO=0 BLOOD_OFFLINE=1 PYTHONDONTWRITEBYTECODE=1

make check         # blood --json check (0 errors)
make lint          # blood lint (0 findings)
make test          # 20 unit & CLI capability tests (20/20 pass)
make test-vm       # 256-seed property tests on --engine vm (3 x 256 pass)
make test-release  # 256-seed property tests on --release (3 x 256 pass)
make build         # Release binary at cli/blood-meter (--opt 3)
make negative      # 6/6 negative compiler fixtures
make conformance   # 81/81 Draft 2020-12 canonical conformance (Blood/Python/Node)
make mcp-test      # 11/11 black-box stdio MCP acceptance suites
make agensi        # 12/12 offline Agensi skill verifier checks
make recount       # Recompute v0.1.0 mixed-corpus 3-trial summary
python3 -B -I bench/recount_accepted.py  # Recompute v0.1.0 -> v0.2.0 official suite, peer & financial/retry tables
```

### Session `register-schema` & `schema_id` Cache (`v0.2.0`)

Inside `./cli/blood-meter --session`, register a schema once (up to `64` entries per session) and reference it by `schema_id` in `validate-schema` or `gate`:

```json
{"op":"register-schema","id":1,"schema_id":"dispatch-v1","schema":{"type":"object","required":["site","kw"],"properties":{"site":{"type":"string","minLength":1},"kw":{"type":"integer","minimum":0}},"unevaluatedProperties":false}}
{"op":"validate-schema","id":2,"schema_id":"dispatch-v1","instance":{"site":"sub-a","kw":250}}
{"op":"gate","id":3,"schema_id":"dispatch-v1","instance":{"site":"sub-a","kw":250},"budget":null,"retry":null}
```

### CLI Subcommands & Exit Codes (`./cli/blood-meter`)

| Subcommand | Exit `0` | Exit `1` | Exit `2` |
|---|---|---|---|
| `budget` | `allowed: true` | `allowed: false` (budget/step cap, unsettled tickets, duplicate/missing `ticket_key`) | Malformed JSON, unknown field, invalid model/op, `u64` overflow, `> 1 MiB` |
| `retry-check` | `RETRY_WITH_BACKOFF` | `DO_NOT_RETRY_UNSAFE` / `CIRCUIT_OPEN` / `ABORT_PERMANENT` | Malformed JSON, unknown field, invalid method/failure/status pairing |
| `validate-schema` | `valid: true` | `valid: false` | Malformed JSON, invalid/unsupported keyword (`pattern`, remote `$ref`), cache miss, cycle/depth error |
| `gate` | `passed: true` | `passed: false` (budget fail, preflight `CIRCUIT_OPEN`/unsafe retry, or schema fail) | Malformed JSON, all 3 sections null/missing, invalid sub-payload |
| `--session` | NDJSON `{"ok":bool,"exit_code":0\|1,"result":...}` (supports `register-schema`, echoes `"id"`); exits `0` on EOF | — | Malformed/oversize (`> 1 MiB`) line emits `{"ok":false,"exit_code":2,"error":...}` & resumes |

---

## Accepted External Benchmarks (`python3 -B -I bench/recount_accepted.py`)

### 1. Official `json-schema-org/JSON-Schema-Test-Suite` (Draft 2020-12 Core)

Suite SHA `5010d028b8ad1ae1cce4ee85e495730cd38f374a` (`1,262` core cases; `955` optional `format-*` excluded; `*-legacy.json` excluded via official `compatibility` filter):

| Runner | PASS | FAIL | UNSUP (Fail-Closed) | Crash | Overall % | Supported Acc % |
|---|---:|---:|---:|---:|---:|---:|
| `blood_meter_v010` | 948/1,262 | 163 | 151 | 0 | 75.12% | 85.33% |
| `blood_meter_v020` | 1,020/1,262 | 2 | 240 | 0 | 80.82% | 99.80% |
| `blood_meter_v030` (`blood 0.0.25`) | 1,015/1,262 | 0 | 247 | 0 | 80.43% | 100.00% |
| **`blood_meter_v040` (`blood 0.0.25`, `externalSchemas`)** | **1,262/1,262** | **0** | **0** | **0** | **100.00%** | **100.00%** |
| `ajv_2020` (`8.21.0`, `externalSchemas`) | 1,188/1,262 | 44 | 30 | 0 | 94.14% | 96.43% |
| `python_jsonschema_2020` (`4.26.0`, `externalSchemas`) | 1,252/1,262 | 4 | 6 | 0 | 99.21% | 99.68% |

- **`v0.1.0 -> v0.4.0` delta**: **+314 PASS** (+24.88 pp), **-163 FAIL (-100.0%)**, **-151 UNSUP (-100.0%)**, **+14.67 pp supported accuracy**.
- **Apples-to-apples vs real peers (`externalSchemas` enabled on all 3)**: **`+74 PASS` / `-44 FAIL`** vs `ajv_2020` (`8.21.0`), **`+10 PASS` / `-4 FAIL`** vs `python_jsonschema_2020` (`4.26.0`).

### 2. 3-Trial Interleaved Peer Benchmark (`500` Nested Energy/Agent/GPU Schemas, Median of 3)

| Runner (`v0.4.0` on live `blood 0.0.25`) | Wall (ms) | Ops/s | p50 (ms) | p95 (ms) | RSS (KB) | Correct |
|---|---:|---:|---:|---:|---:|---:|
| **`blood_session_cached`** | **7.89** | **63,356.3** | **0.0106** | **0.0142** | **2,400** | **1,500/1,500** |
| `blood_session_inline` | 17.56 | 28,466.9 | 0.0252 | 0.0316 | 2,320 | 1,500/1,500 |
| `py_jsonschema_compiled` (`4.26.0`) | 12.18 | 41,057.1 | 0.0242 | 0.0305 | 23,232 | 1,500/1,500 |
| `py_jsonschema_fresh` (`4.26.0`) | 13.98 | 35,774.5 | 0.0279 | 0.0377 | 23,504 | 1,500/1,500 |
| `ajv_fresh` (`8.21.0`) | 1,842.59 | 271.4 | 3.6240 | 4.1807 | 115,557 | 1,500/1,500 |
| `ajv_compiled` (`8.21.0`, in-proc V8 JIT) | 0.67 | 746,454.7 | 0.0007 | 0.0030 | 29,514 | 1,500/1,500 |

- **`blood_session_cached` vs `blood_session_inline`**: **2.23×** throughput (`p50 0.0252 -> 0.0106 ms`).
- **`blood_session_cached` vs `py_jsonschema_compiled`**: **1.54×** throughput, **9.7×** less RSS.
- **`blood_session_cached` vs `ajv_fresh`**: **233.5×** throughput, **48.1×** less RSS.
- **Disclosed trade-off**: In-process V8 JIT `ajv_compiled` is **11.8× faster** than Blood over subprocess pipe IPC while consuming **12.3× more RAM** (`29,514 KB` vs `2,400 KB`).

### 3. Financial Float-Drift & `#1535` Retry-Safety Benchmarks

- **Float drift (`10,000` fractional charges, exact `3,666,400` micro-USD)**: IEEE-754 `f64` sums to `3.666400000001` (`+7.079e-13` USD drift), falsely rejects a strict `\$3.6664` cap (`f64_10k_cap_false_reject: true`), and hits `0.1 + 0.2 > 0.3` (`true`). `blood-meter` exact integer arithmetic has **`0` drift**.
- **Retry safety (`1,000` faulted calls: `500` unsafe, `500` safe)**:
  - `blood_meter`: **`0` unsafe retries**, **`0` circuit violations**, **`0` missed safe retries**.
  - `naive_always_retry`: `400` unsafe retries, `100` circuit violations, `0` missed safe retries.
  - `naive_status_only_retry`: `400` unsafe retries, `100` circuit violations, `0` missed safe retries.

*(Legacy `v0.1.0` mixed-corpus benchmarks remain reproducible via `make recount` — `5,226.0 ops/s` session / `483.3 ops/s` oneshot / `2,400 KB` RSS across `500` mixed budget/retry/schema/gate ops, `81/81` canonical conformance.)*

---

## What This Does Not Prove (Honest Limitations)

- **Pre-alpha Blood `0.0.25`**: Compiled and verified live on `blood 0.0.25 (store vintage #e480e909)`. (Upstream `v0.0.26` is newer and not yet adopted.)
- **In-Process V8 JIT Advantage**: `ajv_compiled` (running inside V8 with JIT codegen) beats `blood_session_cached` (running across subprocess stdin/stdout pipes) by **11.8×** on raw throughput (`746,454.7` vs `63,356.3 ops/s`), at the cost of **12.3×** higher RSS (`29,514` vs `2,400 KB`) and lower official Draft 2020-12 core compliance (`1,188/1,262` with `44` fails vs `blood-meter`'s `1,262/1,262` with `0` fails).
- **Offline `external_schemas` & Regex Scope**: All `1,262/1,262` core cases run completely offline (`caps: []`, zero HTTP) using inline `external_schemas` when a test defines `externalSchemas`; unregistered remote `$ref` / custom `$schema` still fail closed. The pure-Blood Thompson NFA (`core/src/regex_nfa.blood`) is ReDoS-proof (`MAX_NFA_STATES = 4096`) and supports ECMA-262 literals, `.`, `^`/`$`, `[...]`, `(...)`, `(?:...)`, `|`, `*`/`+`/`?`/`{m,n}`, `\d`/`\w`/`\s`, `\xHH`/`\uHHHH`/`\u{...}`, and `\p{Letter}`/`\p{L}` (unsupported `\p{...}` categories or backreferences fail closed with `SchemaError`). Optional `format-*` assertions (`955` tests) and `contentEncoding`/`contentMediaType` are excluded/unasserted.
- **Stateless & Bounded Scope**: Inputs and `--session` lines are bounded at `1 MiB` (`1,048,576` bytes); `SchemaCache` holds at most `64` schemas per session; the retry engine is pure/stateless (no wall-clock jitter or cross-process circuit persistence).
- **ROI Disclaimer**: Any cost illustrations in [PILOT.md](PILOT.md) are *"Assumptions for discussion only — neither a quote nor measured savings."*
