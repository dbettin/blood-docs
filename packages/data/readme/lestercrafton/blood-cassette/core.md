# `blood-cassette`

Deterministic AI agent eval, cassette replay, and 5-class fault-injection harness written in Anomaly's [Blood](https://github.com/anomalyco/blood) programming language (`v0.0.25`), dual-licensed under **MIT OR Apache-2.0**.

> **Status**: Experimental / Pre-alpha (`v0.3.0`, compiled and verified live on `blood 0.0.25 (store vintage #e480e909)`). Verified offline on `macOS 15.8.2` (`arm64`) with deterministic synthetic workloads.

---

## Compiler & Runtime Compatibility

- **Verified Blood toolchain**: `blood 0.0.25 (store vintage #e480e909)`
- **Verified host runtimes**: `macOS 15.8.2 (24H232)` on Apple M3 Max (16 CPUs, 48.0 GiB RAM), `Python 3.13.1`, `Node.js v25.4.0`
- **`0.0.25`-compatible idioms enforced across `core/` and `cli/`**:
  - Top-of-file `namespace` (`namespace core`, `namespace cli`) and explicit `pub`/`priv` visibility on all items and struct fields.
  - Public accessor methods for cross-package reads (`CassetteSlot.index`, `CassetteSlot.tool_name`, `ReplayPermit.consumed`, `ReplayPermit.total`, `ReplayPermit.faults`).
  - No user-defined types named `Self` or root primitives (`u8`..`u64`, `i8`..`i64`, `f32`, `f64`, `bool`, `str`).
  - No triangular pair loops (`for i in 0..n { for j in (i+1)..n { ... } }`, avoiding Blood miscompile `#4872`).
  - Release-compatible seeded property tests using `test "name" (seed: u64)` with `let t = std.tape.fresh(seed)` inside the body.
  - Strict `std.json.Cursor` single-pass validation before `std.json.decode_bytes<T>` (single-document check, unescaped duplicate-key rejection across nested objects, exact allowed-field bitmasks, `NaN`/`Infinity` rejection).
  - Overflow-safe integer math (`checked_add`, `checked_sub`, `checked_mul`, `saturating_add`, explicit bounds).
  - Zero use of Blood's unaudited cryptography or TLS packages (`std.crypto`, `pkg/tls`, `pkg/jwt`, `std.hash` BLAKE3).

---

## Quickstart

Always pin offline, non-updating toolchain settings when running Blood locally:

```sh
export BLOOD_TOOLCHAIN_AUTO=0 BLOOD_OFFLINE=1 PYTHONDONTWRITEBYTECODE=1
```

### Build & Verify

```sh
make check        # blood --json check
make lint         # blood lint
make test         # blood test (unit + CLI Capture/Env.Test suite)
make test-props   # blood test --seeds 256 (VM and --release)
make negative     # 6 negative compiler fixtures (linear_not_consumed, use_after_move, service_wiring, ...)
make build        # blood build cli.main --release --opt 3 -o cli/blood-cassette
make wasm-check   # checks wasm-ld availability and documents skip status
make recount           # offline verification of bench/results/*.csv (500 synthetic traces)
make recount-accepted  # offline verification of bench/results/accepted/*.csv (4 external suites)
make bench-accepted    # re-run JSONTestSuite, RFC 8785 JCS, tau-bench, twitter.json
make agensi-test       # offline Agensi skill demo + example/verify round-trip
```

### CLI Usage (`cli/blood-cassette`)

`cli/blood-cassette` reads bounded JSON from stdin (`MAX_INPUT_BYTES = 1,048,576`) and writes compact JSON receipts to stdout:

| Subcommand | Stdin Schema | Exit `0` | Exit `1` | Exit `2` |
|---|---|---|---|---|
| `record` | `{"cassette_id","seed","steps"}` | Valid `Cassette` emitted | — | Invalid JSON / schema |
| `replay` | `{"cassette":Cassette,"observed":ObservedTrace}` | `verdict == "PASS"` | `"FAULT"` or `"FAIL"` | Invalid JSON / schema |
| `diff` | `{"cassette":Cassette,"observed":ObservedTrace}` | `identical == true` | `identical == false` | Invalid JSON / schema |
| `gate` | `{"cassette":Cassette,"observed":ObservedTrace}` | `passed == true` | `passed == false` | Invalid JSON / schema |
| `fuzz` | `{"cassette":Cassette,"seed":u64,"rounds":u64}` | 100% fault catch & 0 clean false rejects | Regression detected | Invalid JSON / schema |
| `--session` | Newline-delimited `{"op":"...","..."}` | Prints `{"ok":bool,"exit_code":u8,"result":...}` per line; exits `0` on EOF | — | Write/read error or invalid line (`"exit_code":2`) |

Example one-shot `record` + `replay`:

```sh
printf '{"cassette_id":"demo-1","seed":42,"steps":[{"step":0,"call_id":"c0","tool":"search","args_json":"{\\"q\\":\\"alpha\\"}","response_json":"{\\"hits\\":1}","expected_status":"ok","fault":"Clean"}]}\n' \
  | ./cli/blood-cassette record
```

Example persistent `--session` call:

```sh
printf '{"op":"replay","cassette":{"version":"blood-cassette/v1","cassette_id":"demo-1","seed":42,"steps":[{"step":0,"call_id":"c0","tool":"search","args_json":"{\\"q\\":\\"alpha\\"}","response_json":"{\\"hits\\":1}","expected_status":"ok","fault":"Clean"}]},"observed":{"cassette_id":"demo-1","steps":[{"step":0,"call_id":"c0","tool":"search","args_json":"{ \\"q\\" : \\"alpha\\" }","response_json":"{\\"hits\\":1}","status":"ok","http_status":200,"latency_ms":12,"ack_received":true,"response_count":1}]}}\n' \
  | ./cli/blood-cassette --session
```

### MCP Stdio Bridge (`mcp_stdio.py`)

Run the zero-dependency Python 3.10+ stdio MCP server in isolated mode (backed by a persistent `cli/blood-cassette --session` subprocess):

```sh
PYTHONDONTWRITEBYTECODE=1 python3 -I mcp_stdio.py
```

Exposed bounded tools (`additionalProperties: false`, inline `cassette` and `observed` JSON objects only — zero filesystem path parameters):
- `cassette_replay`
- `cassette_diff`
- `cassette_gate`

Editor plugin configuration for Antigravity lives under `antigravity/blood-cassette/plugin.json` and `antigravity/blood-cassette/mcp_config.json`, and the official MCP Registry manifest is in `server.json`.

### Agensi Companion Skill (`agensi/`)

The offline companion bundle `agensi/blood-cassette-skill-v0.3.0.zip` contains `blood-cassette-check/SKILL.md` and `blood-cassette-check/scripts/cassette_verify.py`:

```sh
PYTHONDONTWRITEBYTECODE=1 python3 -I agensi/blood-cassette-check/scripts/cassette_verify.py demo
PYTHONDONTWRITEBYTECODE=1 python3 -I agensi/blood-cassette-check/scripts/cassette_verify.py example \
  | PYTHONDONTWRITEBYTECODE=1 python3 -I agensi/blood-cassette-check/scripts/cassette_verify.py verify
```

---

## Architecture & Least-Privilege Containment

```text
blood-cassette/
├── workspace.blood                 # Toolchain "0.0.25", members ["core", "cli"]
├── core/                           # caps: [] — pure schema, strict Cursor JSON guard, linear replay, 5-class faults
├── cli/                            # caps: [.Stdio, .Env] — bounded stdin/stdout CLI & --session loop
├── negative/                       # 6 compile-time bypass fixtures verified by bench/verify_negative.py
├── bench/                          # 500-trace suite, 4 accepted external suites, recount scripts, notes
├── mcp_stdio.py                    # python3 -I stdio MCP bridge over persistent cli/blood-cassette --session
├── server.json                     # Official MCP Registry manifest (<100 char description)
├── antigravity/blood-cassette/     # Plugin metadata & MCP config
└── agensi/                         # Offline Python 3.10+ skill bundle & verifier script
```

### Capability Containment Rationale (`caps: []` and `caps: [.Stdio, .Env]`)

- **`core/` declares `caps: []`**: Zero ambient or explicit capabilities. `core` cannot touch the filesystem, network, stdio, environment, clock, randomness, databases, or FFI.
- **`cli/` declares `caps: [.Stdio, .Env]`**: In Blood `v0.0.21`, `std.os.args()` and `std.sys.Env.Test` require `.Env` (`blood --json check` rejects `std.os.args()` under bare `caps: [.Stdio]` with `service_wiring`, and `std.os.Argv` requires `.Ffi`). `cli/` therefore declares only `[.Stdio, .Env]` while strictly withholding `.Fs`, `.Net`, `.Process`, `.Clock`, `.Random`, `.Db`, `.Tty`, `.Scheduler`, and `.Ffi`. All host file I/O and subprocess lifecycle management remain outside Blood in callers or `mcp_stdio.py`.
- **Compile-time linear step accounting (`core/src/linear.blood`)**: `CassetteSlot` and `ReplayPermit` are Blood `linear` structs. `open_replay` allocates `Vec<CassetteSlot>` via `std.Vec.new_linear()`, and `replay_trace` must consume every slot via `std.Vec.drain_with(move slots)` into either `consume_slot_with_scratch` or `abort_slot`. Dropping a slot or consuming it twice fails compilation (`linear_not_consumed`, `use_after_move`), verified continuously by `bench/verify_negative.py`:
  1. `negative/linear_slot_skipped.txt` -> `linear_not_consumed`
  2. `negative/linear_slot_double_consume.txt` -> `use_after_move`
  3. `negative/cli_fs_escape.txt` -> `service_wiring`
  4. `negative/core_stdio_escape.txt` -> `service_wiring`
  5. `negative/immutable_borrow_mut.txt` -> `cannot_mutate_immutable_borrow`
  6. `negative/unhandled_json_error.txt` -> `unhandled_failure`
- **MCP Bridge Security Controls (`mcp_stdio.py`)**:
  - Runs in isolated Python mode (`python3 -I`) using standard library modules only.
  - Bounds stdin line reads at `1,048,576` bytes (`readline(MAX_LINE_BYTES + 1)` + bounded drain) so oversized payloads cannot force unbounded memory allocation.
  - Strictly rejects duplicate JSON keys (`object_pairs_hook`), `NaN`/`Infinity`/`-Infinity` (`parse_constant`), and invalid UTF-8.
  - Applies a sliding-window rate limit (60 calls / 10 seconds -> `isError: true`).
  - Sanitizes all error paths so filesystem paths, environment variables, and Python tracebacks are never emitted in JSON-RPC or MCP tool errors.

### Wasm32 `cdylib` Check

Wasm32 `cdylib` compilation was skipped locally because `wasm-ld` is not installed on this host (`command -v wasm-ld` is absent) and `core/` is a pure `caps: []` package with no `@export` / FFI entrypoints. Running `make wasm-check` verifies `wasm-ld` availability and prints the documented skip status.

---

## Fault Classes Detected

1. **`lost_ack`**: `ack_received == false` or `status == "lost_ack"`.
2. **`timeout`**: `status == "timeout"`, `http_status == 504`, `latency_ms > timeout_ms`, or `latency_ms > 30000`.
3. **`rate_limit_429`**: `http_status == 429` or `status == "rate_limit_429"`.
4. **`malformed_json`**: `status == "malformed_json"` or `response_json` fails strict `std.json.Cursor` RFC 8259 + duplicate-key validation.
5. **`duplicate_response`**: `response_count > 1`, `status == "duplicate_response"`, or a repeated `call_id` within a trace.

---

## Optimization & 500-Trace Benchmark Results

### Before vs. After Optimization (`bench/optimization_notes.md`)

1. **Single-pass typed `std.json.Cursor` validation**: Fused duplicate-key, field-allowlist (`u64` bitmask), `Field.key_eq`, and EOF checks into 1 cursor pass before `std.json.decode_bytes<T>`, reducing full-input JSON traversals from 4 passes to 2.
2. **Canonical fast-path & SIMD session framing**: Added `args_valid`/`resp_valid` fast-paths on `CassetteSlot`, reused a single `std.bytes.Bytes` scratch buffer across steps, and switched `--session` newline scanning to SIMD `std.bytes.find_byte(..., 10u8)`.

| Runner | Metric | Before | After | Delta |
|---|---|---:|---:|---:|
| `blood_session` | Median of trial medians | `0.0660 ms` | `0.0395 ms` | **-40.2% latency (1.67x faster)** |
| `blood_session` | p95 latency (median trial) | `0.1038 ms` | `0.0596 ms` | **-42.6%** |
| `blood_session` | p99 latency (median trial) | `0.1138 ms` | `0.0688 ms` | **-39.5%** |
| `blood_session` | Throughput (median trial) | `13,689.2 /s` | `22,858.1 /s` | **+67.0% throughput** |
| `blood_oneshot` | Median of trial medians | `2.0698 ms` | `2.2144 ms` | ~flat (macOS `fork`/`execve` bound ~2.0 ms) |

### 3-Trial Interleaved Head-to-Head Summary (`python3 -I bench/recount.py`)

Workload: 500 synthetic traces (`bench/fixtures/traces_500.jsonl`, 2,015,933 bytes; 250 clean traces including `latchscribe_synthetic_handoff_000` and 250 fault traces evenly split across all 5 classes), 3 fresh interleaved trials, 5 warmup traces per runner on Apple M3 Max / macOS 15.8.2 (`blood 0.0.21`, `Python 3.13.1`, `Node.js v25.4.0`):

| Runner | Med-of-Med (ms) | p50 (ms) | p95 (ms) | p99 (ms) | Throughput/s | Cassette B (avg) |
|---|---:|---:|---:|---:|---:|---:|
| `blood_session` | `0.0380` | `0.0380` | `0.0552` | `0.0611` | `21297.0` | `1863.5` |
| `blood_oneshot` | `2.3854` | `2.3854` | `3.1954` | `3.4891` | `393.0` | `1863.5` |
| `node_session` | `0.0995` | `0.0995` | `0.1704` | `0.2301` | `8482.4` | `1863.5` |
| `node_oneshot` | `61.2421` | `61.2421` | `66.2869` | `91.2487` | `15.9` | `1863.5` |
| `python_session` | `0.2758` | `0.2758` | `0.4380` | `0.4654` | `3389.9` | `1863.5` |
| `python_oneshot` | `25.5381` | `25.5381` | `28.6014` | `29.5248` | `38.6` | `1863.5` |

- **Within-runner determinism (all 3 trials)**: `3000/3000` (`100.00%`) identical SHA-256 receipt hashes.
- **Cross-runtime receipt parity (`Blood == Python == Node`)**: `500/500` (`100.00%`) identical SHA-256 receipt hashes.
- **Fault-injection catch rate (all 6 runners)**: `150/150` (`100%`) across all 5 classes (`lost_ack`, `timeout`, `rate_limit_429`, `malformed_json`, `duplicate_response`).
- **Clean false-rejection rate (all 6 runners)**: `0/750` (`0.00%`).

---

## Accepted External Benchmarks & Why Use `blood-cassette`

Full report, pinned commits, and per-vector breakdowns: [`bench/accepted_benchmarks.md`](bench/accepted_benchmarks.md). Audit offline via `make recount-accepted` (`python3 -I bench/recount_accepted.py`).

### Why Use These Patterns Instead of Stock Defaults?

| Guarantee | `blood-cassette` | Stock Blood `std.json.decode_bytes<T>` | Stock Python `json.loads` | Stock Node `JSON.parse` |
|---|---|---|---|---|
| **Compile-time step accounting (`linear.blood`)** | Yes (6 negative fixtures in `negative/*.txt`) | No | No | No |
| **Unknown field rejection (anti-smuggling)** | **Reject** (`u64` bitmask cursor guard) | **Accept** (`smuggled_path` ignored) | **Accept** | **Accept** |
| **Duplicate keys (incl. `\u0061` vs `a`)** | **Reject** | **Reject** | **Accept** (last-wins) | **Accept** (last-wins) |
| **`NaN` / `Infinity` / `-Infinity`** | **Reject** | **Reject** | **Accept** (3 `n_*` failures) | **Reject** |
| **RFC 8785 (JCS) canonicalization** | **`6/6` official + `22/22` ES6 floats** | N/A | Manual | Manual |
| **Capability containment** | `core/`: `caps: []`; `cli/`: `caps: [.Stdio, .Env]` | Caller-dependent | Ambient FS/Net/Exec | Ambient FS/Net/Exec |

### Summary Across 4 Accepted Permissive-License Suites (`v0.2.0`)

| Benchmark (Pinned Commit, License) | Key Verified Result |
|---|---|
| **`nst/JSONTestSuite`** (`1ef36fa01286`, MIT; 318 parsing + 22 transform) | **`340/340` (`100.00%`)** decision parity across `blood_json_guard`, `cassette_verify.py`, and `mcp_stdio.py`: **`93/95` `y_*`** (rejects only 2 duplicate-key fixtures by design), **`188/188` `n_*` rejected**, `20/15` `i_*`, `16/6` `transform`, **`0` crashes**. Stock Python accepted `3` `n_*` constants (`NaN`, `Infinity`, `-Infinity`); Python/Node accepted duplicate keys and `smuggled_path`; stock Blood `std.json.decode_bytes<Cassette>` accepted `smuggled_path`. |
| **RFC 8785 JCS** (`cyberphone/json-canonicalization` @ `32a48195b9b2`, Apache-2.0; 6 vectors + 22 ES6 floats) | **`blood_json_guard` & `cassette_verify.py`**: **`6/6` parsed, `6/6` idempotent, `6/6` byte-exact RFC 8785** (`arrays`, `french`, `structures`, `unicode`, `values`, `weird`) + **`22/22` ES6 boundary floats** matching Node/V8 `JSON.stringify`. |
| **`sierra-research/tau-bench`** (`59a200c6d575`, MIT; 50 airline + 115 retail = **165 tasks**, 740 actions, 9 zero-action) | **`0/165` (`0.00%`) clean false rejects**, **`156/156` (100%)** on all 5 fault & 5 drift classes, **`1,725/1,725` (`100.00%`)** verdict parity (`Blood==Py==Node==Skill`) & SHA-256 receipt parity (`Blood==Py==Node`), **`15/15`** `mcp_stdio.py` checks. 3-trial `--session`: **`blood_session` `0.0285 ms` med (`29,163.7/s`)** vs `node_session` `0.0631 ms` (`13,662.6/s`) and `python_session` `0.1684 ms` (`5,419.6/s`). |
| **`nativejson-benchmark` `twitter.json`** (`478d5727c2a4`, MIT; **631,514 B**, 3×50 iters) | Single-pass strict validation: **`blood_validate` `1.6182 ms` (`372.2 MB/s`)** vs `python_strict_validate` `3.6353 ms` (`165.7 MB/s`); non-strict `node_parse_nonstrict` `0.8033 ms` (`749.7 MB/s`). RFC 8785 canonicalization: **`blood_canonicalize` `3.1707 ms` (`189.9 MB/s`)** — **5.98× faster** than strict RFC 8785 Python (`18.9690 ms`, `31.7 MB/s`) and virtually tied with non-strict Node (`3.1656 ms`, `190.2 MB/s`). `0` idempotency failures. |

---

## What This Does Not Prove (Limitations)

- **Synthetic workloads & mock tool responses**: The 500-trace benchmark (`bench/fixtures/traces_500.jsonl`, including `latchscribe_synthetic_handoff_000`) is deterministically generated. The `τ-bench` benchmark replays authentic ground-truth task `Action(name, kwargs)` sequences paired with deterministic synthetic mock responses (`{"ok":true,"action":name,"step":i}`). Neither benchmark measures live production agent traffic or real-world LLM latency.
- **RFC 8785 test scope (no cryptographic signing)**: Both `blood_json_guard` and `cassette_verify.py` match `6/6` official RFC 8785 JCS vectors and `22/22` ES6 boundary floats vs V8, but `es6testfile100m.txt.gz` (100M random floats) was not run locally and `blood-cassette` does not perform cryptographic signing or attestation.
- **Offline trace verification vs. live nondeterminism**: `blood-cassette` checks supplied cassette and observed JSON traces deterministically; it does not execute live tools, sandbox external agent processes, or eliminate nondeterminism in remote LLM/HTTP providers.
- **Compiler vintage**: Compiled and verified live on `blood 0.0.25 (store vintage #e480e909)` (upstream `v0.0.26` is newer and not yet adopted). Historical `v0.2.0` throughput tables above were recorded on `blood 0.0.21`.
- **No cryptographic authenticity**: `blood-cassette` verifies structural, ordering, canonical JSON, and fault-classification invariants over supplied inputs. It does not verify TLS certificates, signatures, JWTs, or remote provider attestation (Blood's unaudited `std.crypto`, `pkg/tls`, and `pkg/jwt` are intentionally unused).
- **1 MiB input bound**: One-shot CLI requests, `--session` lines, and `mcp_stdio.py` JSON-RPC lines are capped at `1,048,576` bytes. Larger traces are rejected cleanly rather than buffered unboundedly.
- **Wasm32 target skipped locally**: `wasm-ld` is absent on the test machine and `core/` exposes no `@export` FFI surface.

---

## License

Dual-licensed under **MIT OR Apache-2.0** ([`LICENSE-MIT`](LICENSE-MIT), [`LICENSE-APACHE`](LICENSE-APACHE)).
