![bloodywasm](docs/assets/bloodywasm-banner.png)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-ilyasakin.dev%2Fbloodywasm-e5192e?style=for-the-badge)](https://ilyasakin.dev/bloodywasm/)
[![Mirror](https://img.shields.io/badge/Mirror-bloodywasm.bloodpkgs.org-991b1b?style=for-the-badge)](https://bloodywasm.bloodpkgs.org/)
[![npm](https://img.shields.io/npm/v/bloodywasm?style=for-the-badge&logo=npm&color=cb3837)](https://www.npmjs.com/package/bloodywasm)
[![PyPI](https://img.shields.io/pypi/v/bloodywasm?style=for-the-badge&logo=pypi&logoColor=white&color=3775a9)](https://pypi.org/project/bloodywasm/)
[![NuGet](https://img.shields.io/nuget/v/BloodyWasm?style=for-the-badge&logo=nuget&color=004880)](https://www.nuget.org/packages/BloodyWasm)
[![Homebrew](https://img.shields.io/badge/Homebrew-ilyasakin%2Ftap%2Fbloodywasm-fbb040?style=for-the-badge&logo=homebrew&logoColor=white)](https://github.com/ilyasakin/homebrew-tap)

> **Try it live in your browser:** **[ilyasakin.dev/bloodywasm](https://ilyasakin.dev/bloodywasm/)** · **[bloodywasm.bloodpkgs.org](https://bloodywasm.bloodpkgs.org/)** — Interactive zero-dependency **Wasm-in-Wasm & WASI-in-Wasm playground** running `bloodywasm.wasm` (0 imports) side-by-side against browser V8 with live fuel metering and drag-and-drop `.wasm` execution.

# bloodywasm v1.0.0

A **pure Blood (`caps: []`) WebAssembly 1.0 + WASI Preview 1 runtime** (plus bulk memory & `v128` SIMD extensions) with **zero `unsafe` blocks** and compile-time proven **zero host syscalls** — compiling from one codebase into:

- **Native CLI (`dist/bloodywasm`)** — drop-in `run` / `validate` / `inspect` runtime with `--dir`, `--env`, `--invoke`, and deterministic `--fuel` metering
- **Zero-import WebAssembly (`dist/bloodywasm.wasm`)** — deterministic **Wasm-in-Wasm** execution (including **WASI-in-Wasm**) with **0 Wasm imports**
- **C11 Shared Library (`dist/libbloodywasm.{dylib,so}` + `dist/bloodywasm.h`)** — embeddable native C ABI
- **Zero-dependency TypeScript/ESM SDK (`sdk/js/`)** — Node 20+/24+, browsers, Deno, and Bun

### Highlights

- **100.0% W3C WebAssembly 1.0 Binary Spec Conformance:** **18,367 / 18,367** official `WebAssembly/spec` (`w3c-1.0`) assertions passing (**0 failed**, **0 skipped cross-module/register**) across all **71 / 71** executed binary spec files.
- **100.0% Native == Wasm-in-Wasm Parity:** **2,253 / 2,253** spec parity assertions + **21 / 21** 3-way differential V8 checks with **0 mismatches**.
- **Pure-Blood Virtual WASI Preview 1 (`caps: []`):** Full `wasi_snapshot_preview1` syscall suite with capability-sandboxed virtual FS, deterministic clocks/PRNG, stdin/stdout/stderr capture, and `proc_exit` — running identically in Native CLI and inside `dist/bloodywasm.wasm`.
- **Dual Wasm³ Inception Verified:** Executes both [`bloodkit.wasm`](parity/inception_bloodkit.mjs) (virtual Bash + VFS) and [`blooddoom.wasm`](parity/inception_blooddoom.mjs) (320×200 RGBA DOOM E1M1 renderer) inside `V8 → dist/bloodywasm.wasm → guest.wasm` with **100% byte-exact output & framebuffer SHA-256 parity**.

---

## Install

| Ecosystem | Command | Package |
|---|---|---|
| **JavaScript / TypeScript (npm)** | `npm i bloodywasm` | [`bloodywasm`](sdk/js/) (zero-import Wasm bundled) |
| **Python (PyPI)** | `pip install bloodywasm` | [`bloodywasm`](sdk/python/) (`wasmtime` + zero-import Wasm) |
| **.NET / C# (NuGet)** | `dotnet add package BloodyWasm` | [`BloodyWasm`](sdk/dotnet/) (`net6.0` + `Wasmtime` embedded Wasm) |
| **Native CLI (Homebrew)** | `brew install ilyasakin/tap/bloodywasm` | Native `bloodywasm` CLI binary |

---

## Why `bloodywasm`?

> **Honest framing:** In a browser, `bloodywasm.wasm` is **not** trying to beat V8 on raw throughput — it is a zero-import, instruction-metered **sandbox and showcase**. As a native binary, C ABI library, or deterministic Wasm-in-Wasm host, `bloodywasm` occupies the **`wasmi`** niche with a stronger compiler-enforced security boundary.

| Use Case | Why V8 / Wasmtime / JIT Runtimes Fall Short | How `bloodywasm` Solves It |
|---|---|---|
| **Untrusted AI Agent & Multi-Tenant Plugin Sandboxes** | JIT runtimes carry 100k+ LoC of `unsafe` C++/Rust + `mmap`/`mprotect` (`W^X`) codegen — a recurring source of sandbox-escape CVEs. | **`caps: []` + zero `unsafe` in `core/` and `wasm/`.** The Blood compiler itself mathematically forbids host filesystem, network, clock, and env syscalls across the entire VM core. |
| **Instruction-Level Fuel Metering & Deterministic Replay** | Browser `WebAssembly.instantiate` has **no fuel metering** — an untrusted `while (true) {}` hangs the thread/Worker until killed. | **Exact per-instruction `--fuel` / `maxSteps` limits** plus 100% deterministic in-memory virtual **WASI Preview 1** (VFS, clocks, PRNG, stdio) — ideal for online judges, browser coding playgrounds, rule engines, and lockstep replays. |
| **No-JIT / W^X-Restricted Environments** | iOS, consoles, embedded targets, and hardened `seccomp`/SELinux containers forbid `MAP_JIT` / RWX executable memory. | **Pure interpreter with zero dynamic codegen** — embeds cleanly as a ~408 KiB C11 shared library (`libbloodywasm.{dylib,so}` + `bloodywasm.h`) or a 519 KiB (`105 KiB` brotli) zero-import `.wasm` module. |
| **Native Plugin Host for the Blood Ecosystem** | [Blood](https://blood-lang.org) is a new systems language with no native Wasm runtime. | First **100.0% W3C WebAssembly 1.0 + WASI** pure-Blood runtime — embed Rust, C, Zig, Go, or AssemblyScript plugins inside any Blood application. |
| **Auditable, Zero-Dependency Wasm³ Reference** | Production JITs are opaque black boxes to inspect or step through. | Single self-contained pure-Blood codebase capable of running real-world guests (`bloodkit.wasm` Bash, `blooddoom.wasm` DOOM E1M1) with byte-exact parity inside both Native and Wasm-in-Wasm. |

---

## Architecture

| Component | Path | Capabilities | Purpose |
|---|---|---|---|
| `bloodywasm` | `core/` | `caps: []` | Pure-Blood multi-module `Store`, Wasm 1.0 + SIMD VM, validator, and virtual WASI Preview 1 (zero `unsafe`, zero host syscalls) |
| `bloodywasm.cli` | `cli/` | `caps: [.Stdio, .Env, .Fs]` | Drop-in native CLI (`run`, `validate`, `inspect`, `--json-stdio`) with host `--dir` VFS sync |
| `bloodywasm.wasm` | `wasm/` | `caps: []` | Zero-import Wasm build & native C ABI cdylib (`bloodywasm_run_json`, `bloodywasm_abi_version`) |
| C Embedder Test | `cabi/` | C11 (`clang`) | Native C11 embedder smoke test against `dist/libbloodywasm.{dylib,so}` + `dist/bloodywasm.h` |
| TypeScript/ESM SDK | `sdk/js/` | Zero deps | Cross-runtime JS/TS SDK wrapping `dist/bloodywasm.wasm` |
| Parity & Inception | `parity/` | Node 24 V8 | 3-way differential parity, official `WebAssembly/spec` runner, `bloodkit.wasm` & `blooddoom.wasm` Wasm³ inception |
| Benchmarks | `bench/` | Node 24 / `wasmtime` | Reproducible 4-workload benchmark suite comparing V8, `wasmtime`, Native, and Wasm-in-Wasm |

### Core Modules (`core/src/`, strictly `caps: []`, zero `unsafe`)

| Module | Responsibility |
|---|---|
| `types.blood` | Wasm 1.0 + bulk-memory + `v128` SIMD IR, bit-exact `Val` (`I32`/`I64`/`F32`/`F64`/`V128`), sections 1–12, `DecodeConfig`, `ValidationError` |
| `leb128.blood` | Strict canonical LEB128 (`u32`, `i32`, `s33`, `i64`), IEEE-754 `f32`/`f64`/`v128` bit readers, hex codecs |
| `memory.blood` | Bounds-checked linear memory (`u64` overflow-safe), all 8/16/32/64/128-bit load/store widths, `memory.copy` / `memory.fill` |
| `num_ops.blood` | Spec-exact pure-Blood `i32`/`i64`/`f32`/`f64` arithmetic, bitwise, NaN-canonicalizing, rounding, and trapping/saturating truncation ops |
| `decoder.blood` | Strict binary decoder (`strict_wasm1` toggle) validating section ordering, canonical LEB128, UTF-8 names, reserved bytes, and opcodes |
| `validator.blood` | Complete Wasm 1.0 static module & Appendix A polymorphic operand-stack / control-frame validator (`validate_module`) |
| `store.blood` | Multi-module `Store` with shared tables/memories/globals, typed import linking, atomic Wasm 1.0 instantiation, built-in `spectest`, and WASI dispatch hook |
| `vm.blood` | Iterative explicit-frame stack VM (`Vec<Frame>`), fuel metering, cross-module `call`/`call_indirect`, `br_table`, `start`, multi-value blocks, bulk memory & `v128` SIMD |
| `wasi.blood` | Pure-Blood virtual `wasi_snapshot_preview1` host (stdio, preopens, sandboxed VFS, args/env, deterministic clocks/PRNG, `poll_oneoff`, `proc_exit`) |
| `api.blood` | Stateless JSON API (`run`, `decode`, `validate`, `session`, multi-module `script`) with bit-exact `f32`/`f64` values and virtual WASI config/outputs |

---

## Release Binary Sizes

Built with `./scripts/build.sh --release --emit-c` (`blood build --release --opt z --lto full` on macOS arm64, Blood v0.0.25):

<!-- RELEASE_SIZES_START -->
| Artifact | Raw | `gzip -9` | `brotli -Z` | Notes |
|---|---:|---:|---:|---|
| `dist/bloodywasm` | 535,031 B (522.5 KiB) | 290,535 B (283.7 KiB) | 239,046 B (233.4 KiB) | Native CLI binary |
| `dist/bloodywasm.wasm` | 531,542 B (519.1 KiB) | 142,445 B (139.1 KiB) | 107,490 B (105.0 KiB) | **0 imports**, pure Wasm-in-Wasm |
| `dist/libbloodywasm.dylib` | 418,048 B (408.2 KiB) | 217,629 B (212.5 KiB) | 179,810 B (175.6 KiB) | Native C ABI shared library (+ `dist/bloodywasm.h`) |
<!-- RELEASE_SIZES_END -->

---

## Quickstart & CLI

Requires [Blood](https://blood-lang.org) (`v0.0.25+`), Node 20+ (tested on Node 24), `wasm-ld` (via `scripts/wasm-ld`), and `wasm-tools` (for converting official `WebAssembly/spec` `.wast` suites).

```sh
export PATH="$HOME/.blood/bin:$PATH"

# 1. Typecheck, unit tests, and lint (0 warnings)
blood check && blood test && blood lint

# 2. Build release Native CLI, zero-import Wasm-in-Wasm, and C ABI shared library + header
./scripts/build.sh --release --emit-c

# 3. Drop-in CLI usage
./dist/bloodywasm --version
./dist/bloodywasm validate module.wasm --strict-wasm1
./dist/bloodywasm inspect module.wasm
./dist/bloodywasm run app.wasm --dir ./work --env MODE=prod --fuel 50000000 -- arg1 arg2
./dist/bloodywasm run math.wasm --invoke add 20 22
```

### Verification & Test Commands

```sh
# 3-way differential parity (V8 WebAssembly == Native == Wasm-in-Wasm)
node parity/run.mjs

# Official WebAssembly/spec (w3c-1.0) core suite + Wasm-in-Wasm parity (100.0%)
node parity/spec_runner.mjs --strict-wasm1 --parity --fail-on-error

# C ABI embedder smoke test (clang -std=c11 -Wall -Wextra -Werror)
sh ./cabi/run_smoke.sh

# Zero-dependency JS/TS SDK tests (including WASI-in-Wasm)
node sdk/js/test.mjs

# Dual Wasm^3 inception suites (bloodkit.wasm + blooddoom.wasm E1M1)
node parity/inception_bloodkit.mjs
node parity/inception_blooddoom.mjs

# Reproducible benchmark suite
node bench/run.mjs --markdown
```

---

## C ABI Embedding

`./scripts/build.sh --emit-c` (or `--all`) emits `dist/libbloodywasm.{dylib,so}` and a C11 header `dist/bloodywasm.h` exporting `bloodywasm_abi_version` and `bloodywasm_run_json`:

```c
#include "bloodywasm.h"

blood_thread_enter();
uint32_t abi = bloodywasm_abi_version(); // 1
uint8_t out[4096];
int64_t n = bloodywasm_run_json((const uint8_t *)req_json, strlen(req_json), out, sizeof(out));
// If n < 0, allocate (-n) bytes and retry; check blood_last_trap_code() == 0.
blood_thread_leave();
```

Compile and run the full 6-case C11 smoke test:

```sh
./scripts/build.sh --release --emit-c
sh ./cabi/run_smoke.sh
```

---

## JavaScript / TypeScript ESM SDK (`bloodywasm`, `sdk/js/`)

```sh
npm i bloodywasm
```

Zero external npm dependencies, complete `index.d.ts` definitions, automatic linear memory buffer resizing, and lossless IEEE-754 `DataView` value helpers (`Val`):

```js
import { BloodyWasm, Val } from 'bloodywasm';

const runtime = await BloodyWasm.load(); // auto-loads bundled bloodywasm.wasm, verifies 0 imports

// 1. Validate & run a guest module
const check = runtime.validate(guestBytes, { strictWasm1: true });
const res = runtime.run(guestBytes, 'add', [Val.i32(20), Val.i32(22)], { maxSteps: 1_000_000 });
console.log(res.results[0].value); // 42

// 2. Stateful instance (globals + linear memory + batch sessions)
const inst = runtime.instantiate(statefulBytes);
inst.writeMemory(128, new Uint8Array([10, 20, 30, 40]));
const [sum] = inst.call('sum_bytes', 128, 4); // 100

// 3. WASI-in-Wasm: run a WASI Preview 1 guest inside dist/bloodywasm.wasm!
const wasiRes = runtime.run(wasiGuestBytes, '_start', [], {
  wasi: { enabled: true, args: ['guest.wasm'], env: { RUNTIME: 'bloodywasm' } },
});
console.log(wasiRes.stdoutText, wasiRes.exitCode);
```

See [`sdk/js/README.md`](sdk/js/README.md) for full API docs.

### Python SDK (`bloodywasm`, `sdk/python/`)

```sh
pip install bloodywasm
```

```python
from bloodywasm import BloodyWasmRuntime, Val

with BloodyWasmRuntime() as rt:
    res = rt.run(guest_bytes, "add", [Val.i32(20), Val.i32(22)], max_steps=1_000_000)
    print(res.results[0].value)  # 42
```

### .NET / C# SDK (`BloodyWasm`, `sdk/dotnet/`)

```sh
dotnet add package BloodyWasm
```

```csharp
using BloodyWasm;

using var rt = new BloodyWasmRuntime();
var res = rt.Run(guestBytes, "add", new[] { WasmVal.I32(20), WasmVal.I32(22) }, maxSteps: 1_000_000);
Console.WriteLine(res.Results[0].AsInt32()); // 42
```

---

## Dual Wasm³ Inception

`bloodywasm` runs real, multi-hundred-KB pure-Blood WebAssembly applications inside **three layers** — `V8 WebAssembly` (oracle), `dist/bloodywasm` (Native), and `V8 → dist/bloodywasm.wasm → guest.wasm` (**Wasm³**) — asserting **100% byte-exact parity**:

1. **Bash + Virtual Filesystem (`parity/inception_bloodkit.mjs`):** Runs [`bloodkit.wasm`](../bloodkit/dist/bloodkit.wasm) (1.51 MiB, 0 imports) across 4 end-to-end Bash/VFS workloads (`vfs-redirect`, `pipeline-head-tail-wc`, `vars-env-test`, `vfs-cp-mv-rm-diff`) through its full memory/JSON ABI (`__wasm_call_ctors` → `blood_alloc` → `mem_write_hex` → `bloodkit_run_json` → `mem_read_hex` → `blood_free`), passing **4/4 Native + 1/1 Wasm³** (100% byte-identical, 312k–1.02M VM steps, 63.6 MiB host Wasm memory).
2. **DOOM E1M1 Software Renderer (`parity/inception_blooddoom.mjs`):** Runs [`blooddoom.wasm`](../blooddoom/dist/blooddoom.wasm) (301 KB, 0 imports) across 3 E1M1 workloads (`e1m1-spawn-snapshot`, `e1m1-walk-turn-fire`, `e1m1-batch-run-seq`), verifying **byte-exact 320×200 RGBA framebuffer SHA-256 hash parity** and engine status across **V8 == Native == Wasm³** (**3/3 Native + 3/3 Wasm³**, 13.8M–52.9M VM steps, 18.1 MiB host Wasm memory).

---

## Benchmarks

Generated via `node bench/run.mjs --markdown` against `--release --opt z --lto full` builds:

<!-- BENCHMARKS_START -->
| Workload | Node V8 Wasm (JIT) | `wasmtime` CLI | `bloodywasm` Native | `bloodywasm` Wasm-in-Wasm | VM Steps |
|---|---:|---:|---:|---:|---:|
| Recursive Fibonacci `fib(28)` | 1.4 ms | 20.7 ms | 278 ms | 584 ms | 11,313,023 |
| Linear Memory Copy (64 KiB x 2000 `memory.copy`) | 2.4 ms | 40.4 ms | 178 ms | 196 ms | 574,084 |
| SHA-256-like Bitwise/Rotr Mix (200,000 rounds) | 0.87 ms | 26.1 ms | 148 ms | 163 ms | 11,600,037 |
| `bloodkit.wasm` Startup + Bash/VFS JSON Exec (1.51 MiB) | 0.74 ms | n/a (host ABI) | 88.7 ms | 90.0 ms | 461,203 |

> Measured on darwin arm64 (Apple M3 Pro), Node v24.24.0, wasmtime 52.0.0 (78604e5c0 2026-12-21) (median of 3 runs; end-to-end compile/decode + instantiate + execute per invocation).
<!-- BENCHMARKS_END -->

---

## Spec Conformance Scoreboard

Regenerated directly from the built release binaries via:

```sh
node parity/spec_runner.mjs --strict-wasm1 --parity --write-scoreboard README.md
```

<!-- SPEC_SCOREBOARD_START -->
### Official `WebAssembly/spec` (`w3c-1.0` @ `f750d21dcc`) Core Test Suite

**Overall Binary Conformance:** **18367 / 18367 (100.0%)** across **74 spec files** (0 failed, 0 skipped cross-module/register, 492 WAT text-syntax skipped, 13.21s).
**Wasm-in-Wasm Parity (Native == `dist/bloodywasm.wasm`):** **2253 / 2253 (100.0%)**

| Assertion Kind | Passed | Failed | Skipped | Pass % |
|---|---:|---:|---:|---:|
| `assert_return` | 15793 | 0 | 0 | 100.0% |
| `assert_trap` | 461 | 0 | 0 | 100.0% |
| `assert_exhaustion` | 15 | 0 | 0 | 100.0% |
| `assert_invalid` | 989 | 0 | 0 | 100.0% |
| `assert_malformed` | 662 | 0 | 0 | 100.0% |
| `assert_unlinkable` | 95 | 0 | 0 | 100.0% |
| `assert_uninstantiable` | 2 | 0 | 0 | 100.0% |
| `action` | 42 | 0 | 0 | 100.0% |
| `module` | 308 | 0 | 0 | 100.0% |

<details>
<summary>Per-file breakdown (74 files)</summary>

| Spec File | Passed | Failed | Skipped | Pass % |
|---|---:|---:|---:|---:|
| `address.wast` | 238 | 0 | 0 | 100.0% |
| `align.wast` | 108 | 0 | 0 | 100.0% |
| `binary-leb128.wast` | 81 | 0 | 0 | 100.0% |
| `binary.wast` | 84 | 0 | 0 | 100.0% |
| `block.wast` | 168 | 0 | 0 | 100.0% |
| `br.wast` | 83 | 0 | 0 | 100.0% |
| `br_if.wast` | 117 | 0 | 0 | 100.0% |
| `br_table.wast` | 167 | 0 | 0 | 100.0% |
| `break-drop.wast` | 3 | 0 | 0 | 100.0% |
| `call.wast` | 82 | 0 | 0 | 100.0% |
| `call_indirect.wast` | 140 | 0 | 0 | 100.0% |
| `comments.wast` | 4 | 0 | 0 | 100.0% |
| `const.wast` | 390 | 0 | 0 | 100.0% |
| `conversions.wast` | 434 | 0 | 0 | 100.0% |
| `custom.wast` | 10 | 0 | 0 | 100.0% |
| `data.wast` | 45 | 0 | 0 | 100.0% |
| `elem.wast` | 50 | 0 | 0 | 100.0% |
| `endianness.wast` | 68 | 0 | 0 | 100.0% |
| `exports.wast` | 80 | 0 | 0 | 100.0% |
| `f32.wast` | 2511 | 0 | 0 | 100.0% |
| `f32_bitwise.wast` | 363 | 0 | 0 | 100.0% |
| `f32_cmp.wast` | 2406 | 0 | 0 | 100.0% |
| `f64.wast` | 2511 | 0 | 0 | 100.0% |
| `f64_bitwise.wast` | 363 | 0 | 0 | 100.0% |
| `f64_cmp.wast` | 2406 | 0 | 0 | 100.0% |
| `fac.wast` | 6 | 0 | 0 | 100.0% |
| `float_exprs.wast` | 804 | 0 | 0 | 100.0% |
| `float_literals.wast` | 83 | 0 | 0 | 100.0% |
| `float_memory.wast` | 84 | 0 | 0 | 100.0% |
| `float_misc.wast` | 440 | 0 | 0 | 100.0% |
| `forward.wast` | 4 | 0 | 0 | 100.0% |
| `func.wast` | 105 | 0 | 0 | 100.0% |
| `func_ptrs.wast` | 33 | 0 | 0 | 100.0% |
| `global.wast` | 77 | 0 | 0 | 100.0% |
| `i32.wast` | 443 | 0 | 0 | 100.0% |
| `i64.wast` | 389 | 0 | 0 | 100.0% |
| `if.wast` | 140 | 0 | 0 | 100.0% |
| `imports.wast` | 124 | 0 | 0 | 100.0% |
| `inline-module.wast` | 1 | 0 | 0 | 100.0% |
| `int_exprs.wast` | 89 | 0 | 0 | 100.0% |
| `int_literals.wast` | 30 | 0 | 0 | 100.0% |
| `labels.wast` | 28 | 0 | 0 | 100.0% |
| `left-to-right.wast` | 95 | 0 | 0 | 100.0% |
| `linking.wast` | 98 | 0 | 0 | 100.0% |
| `load.wast` | 83 | 0 | 0 | 100.0% |
| `local_get.wast` | 35 | 0 | 0 | 100.0% |
| `local_set.wast` | 52 | 0 | 0 | 100.0% |
| `local_tee.wast` | 96 | 0 | 0 | 100.0% |
| `loop.wast` | 78 | 0 | 0 | 100.0% |
| `memory.wast` | 67 | 0 | 0 | 100.0% |
| `memory_grow.wast` | 89 | 0 | 0 | 100.0% |
| `memory_redundancy.wast` | 7 | 0 | 0 | 100.0% |
| `memory_size.wast` | 38 | 0 | 0 | 100.0% |
| `memory_trap.wast` | 171 | 0 | 0 | 100.0% |
| `names.wast` | 482 | 0 | 0 | 100.0% |
| `nop.wast` | 87 | 0 | 0 | 100.0% |
| `return.wast` | 83 | 0 | 0 | 100.0% |
| `select.wast` | 110 | 0 | 0 | 100.0% |
| `skip-stack-guard-page.wast` | 10 | 0 | 0 | 100.0% |
| `stack.wast` | 4 | 0 | 0 | 100.0% |
| `start.wast` | 17 | 0 | 0 | 100.0% |
| `store.wast` | 60 | 0 | 0 | 100.0% |
| `switch.wast` | 27 | 0 | 0 | 100.0% |
| `table.wast` | 0 | 0 | 0 | — |
| `token.wast` | 0 | 0 | 0 | — |
| `traps.wast` | 32 | 0 | 0 | 100.0% |
| `type.wast` | 3 | 0 | 0 | 100.0% |
| `unreachable.wast` | 63 | 0 | 0 | 100.0% |
| `unreached-invalid.wast` | 111 | 0 | 0 | 100.0% |
| `unwind.wast` | 49 | 0 | 0 | 100.0% |
| `utf8-custom-section-id.wast` | 176 | 0 | 0 | 100.0% |
| `utf8-import-field.wast` | 176 | 0 | 0 | 100.0% |
| `utf8-import-module.wast` | 176 | 0 | 0 | 100.0% |
| `utf8-invalid-encoding.wast` | 0 | 0 | 0 | — |

</details>
<!-- SPEC_SCOREBOARD_END -->
