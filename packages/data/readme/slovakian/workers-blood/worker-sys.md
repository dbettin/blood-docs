# workers-blood

Cloudflare Workers SDK, WIT RPC code generator, and Wasm build toolchain rewritten from [`cloudflare/workers-rs`](https://github.com/cloudflare/workers-rs) (commit `9ccf5396`) in the [Blood](https://github.com/anomalyco/blood) programming language (`0.0.25`).

`workers-blood` compiles Blood Workers to compact freestanding `wasm32-unknown-unknown` modules (~173–520 KiB) with zero `unsafe`, explicit capability/service boundaries, and zero-JS deterministic native testing via `blood test`.

## Architecture

```mermaid
flowchart LR
    W["User Worker (Blood)"] --> SDK["worker (caps: [], zero FFI)"]
    SDK --> SYS["worker_sys.Host service + Wire DTOs"]
    SYS -->|"wasm32-unknown-unknown"| WASM["worker_wasm (isolated FFI leaf)"]
    SYS -->|"native blood test"| MEM["worker_sys.Host.Memory (in-memory simulator)"]
    WASM <-->|"wb_host_call / async replay"| JS["build/index_bg.js + build/index.js"]
    JS <--> CF["Cloudflare Workers Runtime (KV, R2, D1, DO, Queues, Cache, Fetch, AI...)"]
```

- **Isolated FFI & Zero-JS Native Testing**: `worker-sys`, `worker`, and `worker-codegen` declare `caps: []` and zero FFI imports. All host interaction flows through Blood's `worker_sys.Host` service effect, so every Worker and binding can be tested natively with `blood test` against `worker_sys.Host.Memory`.
- **Freestanding Wasm Async Replay Bridge**: Because Blood compiles directly to freestanding `wasm32-unknown-unknown` without JSPI or `wasm-bindgen`, `worker-wasm` and the `worker-build`-generated `index_bg.js` implement a deterministic replay-log host bridge: synchronous ops complete on pass 1 via a 4 KiB scratch buffer (pulling larger payloads via `wb_host_result_len` + `wb_host_read_result`), while async Cloudflare bindings return `STATUS_SUSPEND (-2)` -> JS `await`s the real Promise, caches the serialized result for that sequence index, and replays cleanly.
- **No Proc Macros Required**: Instead of `worker-macros`, entrypoints are typed Blood dispatch functions (`worker.dispatch_fetch`, `dispatch_scheduled`, `dispatch_queue`, `dispatch_email`, `dispatch_connect_tcp`, `dispatch_connect_udp`, `dispatch_durable_fetch`, `dispatch_durable_alarm`, `dispatch_durable_ws_message`, `dispatch_durable_ws_close`) wired via `worker_wasm.run_export`.

## Workspace Layout

| Package | Role | `caps` / FFI |
|---|---|---|
| [`worker-sys`](worker-sys/) | Wire opcodes, `@derive(std.Json)` DTOs, `service Host`, `Host.Memory` simulator | `caps: []`, zero FFI |
| [`worker-wasm`](worker-wasm/) | Isolated `extern service WasmBridge` (`wb_*`), `worker_wasm.Host`, `run_export` | Wasm leaf (`--allow-undefined`) |
| [`worker`](worker/) | Core HTTP (`Request`, `Response`, `Headers`, `Cors`, `FormData`, `Router`), Streams/Crypto, and all Cloudflare bindings (KV, R2, D1, DO + SQLite + Hibernatable WS, Queues, Cache, Fetch/Fetcher/DynamicDispatcher, WebSockets, TCP/UDP Sockets, Containers, Hyperdrive, Email, AI, Analytics Engine, Rate Limiter, Secrets Store, Spans, Signal) | `caps: []`, zero FFI |
| [`worker-codegen`](worker-codegen/) | Pure Blood WIT lexer/parser (line/col diagnostics) and Blood Workers RPC client generator | `caps: []`, zero FFI |
| [`worker-build`](worker-build/) | Cross-platform Blood CLI: compiles `wasm32-unknown-unknown`, merges Wasm `producers` custom section, parses Export Section 7, generates `build/index.js`, `build/index_bg.js`, `build/worker/shim.mjs`, `build/package.json`, plus `codegen` subcommand | Native CLI |
| [`examples/`](examples/) | `hello-world`, `router`, `kv`, `durable-counter`, and `rpc` (generated from `calculator.wit`) | Examples |
| [`test/sandbox`](test/sandbox/) & [`test/e2e`](test/e2e/) | Full-binding sandbox Worker + Bun Wasm E2E harness | Integration / E2E |

## Quickstart

### Prerequisites

- **Blood `0.0.25`** ([`anomalyco/blood`](https://github.com/anomalyco/blood))
- **LLVM `clang` + `wasm-ld`** with `wasm32` target support (on macOS: `brew install llvm lld`, then set `BLOOD_CC=/opt/homebrew/opt/llvm/bin/clang` and `BLOOD_WASM_LD=/opt/homebrew/opt/lld/bin/wasm-ld`)
- **Bun** (for running `test/e2e/worker.test.mjs`)

### Check, Lint, and Native Unit Tests

```sh
blood check
blood lint
blood test
```

### Build `worker-build` and Compile Workers to WebAssembly

```sh
blood build worker_build.main --release -o build/worker-build

# Build any Worker package to build/index.js + build/index_bg.js + build/index_bg.wasm
./build/worker-build examples/hello-world
./build/worker-build examples/router
./build/worker-build examples/kv
./build/worker-build examples/durable-counter
./build/worker-build test/sandbox

# Run real compiled Wasm E2E tests
bun test test/e2e/worker.test.mjs
```

### Generate Workers RPC Clients from WIT

```sh
./build/worker-build codegen \
  --input examples/rpc/calculator.wit \
  --output examples/rpc/calculator_rpc.blood \
  --namespace example_rpc
```

## Example: Minimal Worker (`examples/hello-world`)

```blood
namespace example_hello_world

priv fn handle_fetch(req: worker.Request, _env: worker.Env, _ctx: worker.Context) -> worker.Response needs { worker_sys.Host } fails { worker.Error } {
    worker.console_log("${req.method().as_str()} ${req.path()}")
    worker.Response.ok("Hello, World from Blood!")?
}

@export("wb_fetch")
pub fn wb_fetch(raw_req: [u8]) -> i32 needs { worker_wasm.WasmBridge } {
    provide { worker_wasm.Host } { worker_wasm.run_export(raw_req) { json => worker.dispatch_fetch(json, true, { move req, env, ctx => try handle_fetch(req, env, ctx) }) } }
}
```

## Example: Native Zero-JS Testing with `Host.Memory`

```blood
test "KV put and get without JS or wrangler" {
    let st = worker_sys.MemoryState.new()
    st.add_kv("ITEMS")
    let cell = worker_sys.MemoryCell.new(move st)
    errdefer worker_sys.MemoryCell.close(move cell)
    provide { worker_sys.Host.Memory(cell.handle()) } {
        let kv = worker.Env.new().kv("ITEMS")?
        kv.put("greeting", "hello from Blood").execute()?
        assert kv.get("greeting").text()? == .Some("hello from Blood")
    }
    worker_sys.MemoryCell.close(move cell)
}
```

## Verification & Ecosystem Tooling

This repository was developed and verified with:

- **Blood `0.0.25` Compiler Gates**:
  - `blood check` -> `ok: check`
  - `blood lint` -> `ok: 0 lint findings`
  - `blood test` -> **25/25 tests passed** (0 failed, 0 skipped, 0 refused), including VM property testing (`std.Tape`) and generated WIT RPC client tests.
- **Real WebAssembly E2E (`test/e2e/worker.test.mjs`)**:
  - Compiled Wasm sizes: `example_hello_world` (173 KiB), `example_kv` (202 KiB), `example_router` (214 KiB), `example_durable_counter` (245 KiB), `worker_sandbox` (520 KiB).
  - `bun test test/e2e/worker.test.mjs` -> **5/5 suites, 52 assertions passed** exercising real compiled `.wasm` modules and generated JS shims across Router, CORS, DigestStream, Signal, KV, R2, D1, Durable Objects + alarms, Cache, Fetch subrequest, Rate Limiter, Secrets/Vars, Queues producer/consumer, Cron `scheduled`, and Error 500 handling.
- **[`blood-anything`](https://github.com/cmdr-chara/blood-anything) Differential Verification** (Rust `workers-rs` reference adapters vs compiled Blood `0.0.25` adapters):
  - **4 declared units** (`producers`, `router`, `cors_headers`, `wit_codegen`), **24 recorded cases**, **400 differential fuzz samples** (`--seed 13 --count 100` each), **46 unseen gate inputs** (32 fuzzed + 14 structured holdouts) -> **`GATE PASS`**.
  - Differential fuzzing caught and minimized a genuine wildcard empty-segment edge case (`GET /files/` against `/files/*path`), which was fixed in [`worker/router.blood`](worker/router.blood) and covered by a regression test.
  - Process-level benchmark (`ba.py bench --runs 20`): Blood native binaries matched `rustc -O` within **0.97×–1.055×** (~2.0–2.2 ms including process startup).
- **[`bandage`](https://github.com/anveld-dev/bandage) Static Analysis** (`bandage.toml` with package boundary rules):
  - `bandage --fail-on warn` -> **0 errors, 0 warnings, 0.0% duplicated** across 60 files.
  - `bandage complexity` -> **0 functions over complexity limit 25**.
- **[`blood-mcp`](https://github.com/AndreaGriffiths11/blood-mcp) Verification**:
  - `check_agents_md` -> **100/100** (`AGENTS.md`, 56 lines, 5 headings, 0 findings).
  - `blood_check` -> `ok`; `blood_test` -> 25/25 passed via JSON-RPC stdio.

## Conformance & Scope Limits

See [`SPEC-CONFORMANCE.md`](SPEC-CONFORMANCE.md) for a module-by-module parity matrix against `cloudflare/workers-rs`.

Honest scope limits:
- Live Cloudflare edge deployment (`wrangler deploy` against production Cloudflare infrastructure) has not been executed from this offline environment; E2E testing executes the real `wasm32-unknown-unknown` binaries and generated ESM runtime shims under Bun.
- The async replay host bridge requires deterministic user code before async binding calls (a standard property of pure request handlers; avoid non-idempotent side effects before `await`-backed host calls, or isolate them behind host operations).
- Rust-specific ecosystem integrations (`wasm-bindgen`, `web-sys`, `axum`/`http` crate adapters, Emscripten `wasm32-unknown-emscripten` build mode, and Rust procedural macros) are intentionally replaced by idiomatic Blood APIs rather than emulated.

## License

Licensed under the Apache License, Version 2.0 ([`LICENSE`](LICENSE)).
