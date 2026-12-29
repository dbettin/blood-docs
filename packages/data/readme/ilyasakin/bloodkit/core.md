<p align="center">
  <img src="docs/assets/bloodkit-banner.png" alt="bloodkit — Pure Blood Sandboxed Virtual Bash & VFS" width="100%" />
</p>

<p align="center">
  <a href="https://ilyasakin.dev/bloodkit/"><img src="https://img.shields.io/badge/Live%20Playground-ilyasakin.dev%2Fbloodkit-e5192e?style=flat-square" alt="Live Playground" /></a>
  <a href="https://bloodkit.bloodpkgs.org/"><img src="https://img.shields.io/badge/Mirror-bloodkit.bloodpkgs.org-991b1b?style=flat-square" alt="bloodkit.bloodpkgs.org" /></a>
  <img src="https://img.shields.io/badge/version-v1.2.0-e5192e?style=flat-square" alt="v1.2.0" />
  <img src="https://img.shields.io/badge/Blood-caps%3A%20%5B%5D-111827?style=flat-square&labelColor=b91c1c" alt="caps: []" />
  <img src="https://img.shields.io/badge/Wasm%20Imports-0-16a34a?style=flat-square" alt="0 Wasm imports" />
  <img src="https://img.shields.io/badge/GNU%20Bookworm%20Parity-371%2F371%20(100%25)-2563eb?style=flat-square" alt="371/371 GNU Parity" />
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/bloodkit-wasm"><img src="https://img.shields.io/npm/v/bloodkit-wasm?style=flat-square&logo=npm&label=npm%20bloodkit-wasm&color=cb3837" alt="npm bloodkit-wasm" /></a>
  <a href="https://pypi.org/project/bloodkit-bash/"><img src="https://img.shields.io/pypi/v/bloodkit-bash?style=flat-square&logo=pypi&logoColor=white&label=PyPI%20bloodkit-bash&color=3775a9" alt="PyPI bloodkit-bash" /></a>
  <a href="https://www.nuget.org/packages/BloodKit"><img src="https://img.shields.io/nuget/v/BloodKit?style=flat-square&logo=nuget&label=NuGet%20BloodKit&color=004880" alt="NuGet BloodKit" /></a>
  <a href="https://github.com/ilyasakin/homebrew-tap"><img src="https://img.shields.io/badge/Homebrew-ilyasakin%2Ftap%2Fbloodkit-fbb040?style=flat-square&logo=homebrew&logoColor=white" alt="Homebrew bloodkit" /></a>
</p>

<p align="center">
  <strong><a href="https://ilyasakin.dev/bloodkit/">Launch Live Wasm Playground &rarr; ilyasakin.dev/bloodkit</a></strong> &nbsp;·&nbsp;
  <strong><a href="https://bloodkit.bloodpkgs.org/">bloodkit.bloodpkgs.org</a></strong>
</p>

# bloodkit

A sandboxed virtual Bash interpreter and in-memory virtual filesystem written in **pure Blood (`caps: []`)**, compiling from a single codebase to **native binaries, an in-process Node N-API addon, a zero-import WebAssembly module (browser, Node, & Wasmtime AOT), and a C ABI shared library**.

Purpose-built for AI coding-agent sandboxes, deterministic script execution, and interactive browser terminals — with **compile-time proven zero host syscalls** and **microsecond execution latency**.

---

## Install

| Ecosystem | Command | Package |
|---|---|---|
| **JavaScript / TypeScript (npm)** | `npm i bloodkit-wasm` | [`bloodkit-wasm`](sdk/js/) (zero-import Wasm bundled) |
| **Python (PyPI)** | `pip install bloodkit-bash` | [`bloodkit-wasm`](sdk/python/) (`wasmtime` + zero-import Wasm) |
| **.NET / C# (NuGet)** | `dotnet add package BloodKit` | [`BloodKit`](sdk/dotnet/) (`net6.0` + `Wasmtime` embedded Wasm) |
| **Native CLI (Homebrew)** | `brew install ilyasakin/tap/bloodkit` | Native `bloodkit` CLI binary |

---

## Performance At a Glance

Every number below is **100% measured on real hardware** (Apple M3 Pro, 11 cores, 36 GiB RAM, macOS 27.2.1 arm64, Node v24.24.0, Docker 29.10.1) against every major real-world Bash sandbox, virtual shell, OS shell, and Docker container runtime — with exit code `0` and output verification asserted on every single command. Full machine-readable output lives in [`bench/results.json`](bench/results.json).

| Native In-Process (N-API) | Zero-Import Wasm (Batch) | Warm Single-Cmd Latency | 500-File VFS Wasm / Native | Wasm Sandbox Surface | GNU Bookworm Parity |
| :---: | :---: | :---: | :---: | :---: | :---: |
| **115.3k ops/s**<br><sub>0.87 ms / 100 agent cmds</sub> | **28.0k ops/s**<br><sub>3.57 ms / 100 cmds · 0 imports</sub> | **2 µs** Native<br><sub>**4 µs** Warm Wasm (2.00×)</sub> | **1.52×** Batch · **1.71×** Per-Cmd<br><sub>1.01 ms Native vs 1.54 ms / 1.73 ms Wasm</sub> | **`0` host imports**<br><sub>`caps: []` compile-time proof</sub> | **371 / 371 (100%)**<br><sub>+ 4,000+ seeded fuzz runs</sub> |

### 100-Command AI Agent Edit Loop (`find`, `grep`, `sed -i`, `awk`, `jq`, `sort|uniq`, `diff -u`)

> 10 cycles of 10 identical coding-agent commands over the same 8-file repo (`src/`, `config/app.json`, `data/metrics.csv`, `logs/app.log`). Higher bar = faster (`log10` throughput scale).

```text
bloodkit Native (In-Process N-API)  ████████████████████████████     0.87 ms  115,340 ops/s  (2,927× vs Docker)
bloodkit Wasm (Batch ABI, 0 imp)    ███████████████████████░░░░░     3.57 ms   28,019 ops/s  (  713× vs Docker)
bloodkit Wasm (Warm, 0 imports)     ██████████████████████░░░░░░     4.64 ms   21,542 ops/s  (  549× vs Docker)
bloodkit Native (--session-ndjson)  █████████████████░░░░░░░░░░░    19.9  ms    5,021 ops/s  (  128× vs Docker)
@everruns/bashkit (Rust NAPI-RS)    ████████████████░░░░░░░░░░░░    28.5  ms    3,509 ops/s  ( 89.3× vs Docker)
gbash --server (Go mvdan/sh RPC)    █████████████░░░░░░░░░░░░░░░    80.6  ms    1,241 ops/s  ( 31.6× vs Docker)
@everruns/bashkit-wasm (Warm Wasm)  ████████████░░░░░░░░░░░░░░░░    94.2  ms    1,062 ops/s  ( 27.0× vs Docker)
just-bash (TypeScript / Node)       █████████░░░░░░░░░░░░░░░░░░░   265.6  ms      377 ops/s  (  9.6× vs Docker)
System dash (POSIX OS shell)        █████░░░░░░░░░░░░░░░░░░░░░░░   804.9  ms      124 ops/s  (  3.2× vs Docker)
System zsh (macOS OS shell)         █████░░░░░░░░░░░░░░░░░░░░░░░   862.0  ms      116 ops/s  (  3.0× vs Docker)
gosh (Go mvdan/sh CLI)              █████░░░░░░░░░░░░░░░░░░░░░░░   867.0  ms      115 ops/s  (  2.9× vs Docker)
brush (Rust Bash CLI)               ████░░░░░░░░░░░░░░░░░░░░░░░░  1018.6  ms       98 ops/s  (  2.5× vs Docker)
System GNU bash (host disk)         ██░░░░░░░░░░░░░░░░░░░░░░░░░░  1642.3  ms       61 ops/s  (  1.6× vs Docker)
Docker persistent (docker exec)     █░░░░░░░░░░░░░░░░░░░░░░░░░░░  2546.3  ms       39 ops/s  (  1.0× vs Docker)
```

- **32.8× faster** than native Rust `@everruns/bashkit` (`0.87 ms` vs `28.5 ms`) — and even **zero-import Wasm Batch (`3.57 ms`) is 8.0× faster than native Rust `@everruns/bashkit`**!
- **92.6× faster** than Go `gbash --server` (`80.6 ms`), **305× faster** than Vercel's `just-bash` (`265.6 ms`), **1,888× faster** than host `GNU bash` (`1,642.3 ms`), and **2,927× faster** than persistent Docker `docker exec` (`2,546.3 ms`).

### 500-File Large-VFS Scaling (1.19 MiB Repo · 50 Mixed Read/Search/Edit Commands)

> Seeds 500 `.js`/`.json`/`.log` files across 10 directories once, then runs 50 mixed `echo`, `ls`, `find`, `grep -rn`, `wc -l`, `sed -i`, and `diff -u` commands. Higher bar = faster (`log10` throughput scale).

```text
bloodkit Native (In-Process N-API)  ████████████████████████████    1.01 ms   49,616 ops/s  (  1.00× vs Native)
bloodkit Wasm (Batch ABI, 0 imp)    ██████████████████████████░░    1.54 ms   32,390 ops/s  (  1.52× vs Native)
bloodkit Wasm (Warm, 0 imports)     █████████████████████████░░░    1.73 ms   28,832 ops/s  (  1.71× vs Native)
bloodkit Native (--session-ndjson)  ████████████████████████░░░░    2.20 ms   22,715 ops/s  (  2.18× vs Native)
@everruns/bashkit-wasm (Warm Wasm)  ███████████████░░░░░░░░░░░░░   15.2  ms    3,294 ops/s  ( 15.03× vs Native)
@everruns/bashkit (Rust NAPI-RS)    ███████████████░░░░░░░░░░░░░   16.9  ms    2,953 ops/s  ( 16.76× vs Native)
just-bash (TypeScript / Node)       █████████░░░░░░░░░░░░░░░░░░░   57.7  ms      866 ops/s  ( 57.17× vs Native)
gbash --server (Go mvdan/sh RPC)    █░░░░░░░░░░░░░░░░░░░░░░░░░░░  340.0  ms      147 ops/s  (336.63× vs Native)
```

- On a realistic 500-file repository, **`bloodkit` zero-import Wasm runs within `1.52×` (Batch) / `1.71×` (per-command) of Native N-API**, while outperforming native Rust `@everruns/bashkit` by **9.8×–16.8×**, `just-bash` by **33×–57×**, and Go `gbash --server` by **197×–337×**.

---

## Head-to-Head Benchmarks (Full Reproducible Results)

Reproduce locally after `./scripts/build.sh --release --wasm-only` (browser `--opt z` `web/bloodkit.wasm`) and `./scripts/build.sh --speed --emit-c --aot` (`--opt 3 --lto full` `dist/` binaries, N-API addon, and Wasmtime `.cwasm`):

```sh
# Optional: install competitor packages in an isolated temp folder outside the repo
mkdir -p /tmp/bloodkit-bench-deps && (cd /tmp/bloodkit-bench-deps && npm init -y && npm install just-bash @everruns/bashkit @everruns/bashkit-wasm)

# Run the full head-to-head suite and refresh bench/results.json (auto-detects Docker, gbash, brush, gosh, dash, zsh)
node bench/run.mjs --profile "--opt 3 --lto full"
```

_Measured on 2026-12-27 · Apple M3 Pro (11 cores, 36 GiB RAM) · macOS 27.2.1 (arm64) · Node v24.24.0 · `blood 0.0.23` (`--release --opt 3 --lto full` for `dist/`, `--release --opt z --lto full` for browser `web/bloodkit.wasm`)._
_Verified engines: `bloodkit v1.2.0` (Wasm ABIs: Binary+u32+Batch, `prewarm_mem`: active, Native N-API: active, Wasmtime AOT: `52.0.0`) · `just-bash@3.6.5` (Apache-2.0) · `@everruns/bashkit@0.25.0` (MIT, native Rust NAPI-RS + CLI) · `@everruns/bashkit-wasm@0.25.0` (MIT, Rust `wasm-bindgen`) · `gbash-extras 0.0.41` (Go / `mvdan/sh`) · `brush 0.5.0` (Rust) · `gosh` (`mvdan/sh v3.15.0`, Go) · `Docker 29.10.1` (`bloodkit-gnu-oracle:bookworm`) · `dash` · `zsh 5.9` · `GNU bash 5.3.20`. Raw JSON results live in [`bench/results.json`](bench/results.json) (see [`bench/README.md`](bench/README.md) for methodology; every command in every engine asserts exit code `0` and verified outputs)._

### Table 1 — 100-Command AI Agent Edit Loop (`find`, `grep`, `sed -i`, `awk`, `jq`, `sort|uniq`, `diff -u`)

| Engine | Total (100 cmds) | Throughput | Speedup vs `GNU bash` | Speedup vs `Docker exec` | Ratio vs `bloodkit` N-API |
|---|---:|---:|---:|---:|---:|
| **bloodkit Native** (In-Process N-API) | **0.87 ms** | **115,340.3 ops/s** | **1,887.68×** | **2,926.8×** | **1.00×** |
| **bloodkit Wasm** (Warm TurboFan Batch ABI, 1 call, 0 imports) | **3.57 ms** | **28,019.1 ops/s** | **460.02×** | **713.3×** | **4.10×** |
| **bloodkit Wasm** (Warm V8 TurboFan, Binary+u32+Batch, 0 imports) | **4.64 ms** | **21,542.4 ops/s** | **353.94×** | **548.8×** | **5.33×** |
| **bloodkit Wasm** (stateless `run_json`, 0 imports) | 9.92 ms | 10,080.9 ops/s | 165.55× | 256.7× | 11.40× |
| **bloodkit Wasm** (Cold Liftoff, Binary+u32+Batch, 0 imports) | 15.1 ms | 6,609.1 ops/s | 108.54× | 168.3× | 17.39× |
| **bloodkit Native** (`--session-ndjson`) | 19.9 ms | 5,020.8 ops/s | 82.44× | 127.8× | 22.90× |
| `@everruns/bashkit@0.25.0` (Native Rust NAPI-RS) | 28.5 ms | 3,509.4 ops/s | 57.62× | 89.3× | 32.76× |
| `gbash --server` (`gbash-extras 0.0.41`, Go `mvdan/sh` JSON-RPC) | 80.6 ms | 1,241.3 ops/s | 20.39× | 31.6× | 92.60× |
| `@everruns/bashkit-wasm@0.25.0` (Warm V8 TurboFan) | 94.2 ms | 1,061.6 ops/s | 17.43× | 27.0× | 108.28× |
| `@everruns/bashkit-wasm@0.25.0` (Cold Liftoff) | 96.3 ms | 1,037.9 ops/s | 17.04× | 26.4× | 110.75× |
| `just-bash@3.6.5` (TypeScript / Node) | 265.6 ms | 376.5 ops/s | 6.18× | 9.6× | 305.31× |
| **bloodkit Native** (`--json-stdio`, process/cmd) | 597.6 ms | 167.3 ops/s | 2.75× | 4.3× | 686.93× |
| System `dash` (POSIX OS shell, disk workspace) | 804.9 ms | 124.2 ops/s | 2.04× | 3.2× | 925.20× |
| System `zsh 5.9` (macOS default shell, disk workspace) | 862.0 ms | 116.0 ops/s | 1.91× | 3.0× | 990.83× |
| `gosh` (`mvdan/sh v3.15.0`, Go CLI, disk workspace) | 867.0 ms | 115.3 ops/s | 1.89× | 2.9× | 996.53× |
| `brush 0.5.0` (Rust Bash CLI, disk workspace) | 1,018.6 ms | 98.2 ops/s | 1.61× | 2.5× | 1,170.86× |
| System `GNU bash 5.3.20` (host disk workspace) | 1,642.3 ms | 60.9 ops/s | 1.00× | 1.6× | 1,887.68× |
| Docker persistent container (`docker exec`, Debian bookworm) | 2,546.3 ms | 39.3 ops/s | 0.64× | 1.0× | 2,926.80× |

### Table 2 — Cold Start, Warm Single-Command Latency & Wasmtime AOT (`.cwasm`)

| Engine | Fresh Sandbox / Spawn Median | Cold Load + 1st Run (Fresh Isolate) | Warm Median (100 runs) | Warm p95 |
|---|---:|---:|---:|---:|
| **bloodkit Native** (In-Process N-API) | **0.009 ms** | **3.96 ms** | **0.002 ms** | **0.003 ms** |
| **bloodkit Wasm** (Warm V8 TurboFan, Binary+u32+Batch, 0 imports) | **0.073 ms** | **21.2 ms** | **0.004 ms** | **0.004 ms** |
| **bloodkit Wasm** (Cold Liftoff, Binary+u32+Batch, 0 imports) | **0.073 ms** | **21.2 ms** | 0.007 ms | 0.021 ms |
| **bloodkit Wasm** (stateless `run_json`, 0 imports) | **0.073 ms** | **21.2 ms** | 0.012 ms | 0.056 ms |
| **bloodkit Native** (`--session-ndjson`) | 3.31 ms | 3.31 ms | **0.015 ms** | **0.074 ms** |
| **bloodkit Native** (`--json-stdio`, process/cmd) | 3.31 ms | 3.31 ms | 2.94 ms | 4.09 ms |
| `@everruns/bashkit@0.25.0` (Native Rust NAPI-RS) | 0.109 ms | 7.56 ms | 0.012 ms | 0.032 ms |
| `@everruns/bashkit-wasm@0.25.0` (Warm V8 TurboFan) | 0.159 ms | 41.3 ms | 0.019 ms | 0.033 ms |
| `@everruns/bashkit-wasm@0.25.0` (Cold Liftoff) | 0.159 ms | 41.3 ms | 0.031 ms | 0.079 ms |
| `gbash --server` (Go `mvdan/sh` JSON-RPC) | 0.150 ms | 9.87 ms | 0.088 ms | 0.342 ms |
| `just-bash@3.6.5` (TypeScript / Node) | 1.29 ms | 102.7 ms | 0.504 ms | 0.727 ms |
| System `dash -c` (POSIX OS shell) | 2.37 ms | 2.37 ms | 3.60 ms | 6.61 ms |
| `gosh -c` (`mvdan/sh v3.15.0`, Go) | 3.92 ms | 3.92 ms | 8.02 ms | 27.6 ms |
| `brush -c` (`brush 0.5.0`, Rust) | 4.84 ms | 4.84 ms | 6.38 ms | 9.74 ms |
| System `zsh -c` (`zsh 5.9`) | 4.89 ms | 4.89 ms | 4.96 ms | 7.59 ms |
| `bashkit -c` (`bashkit 0.25.0` Native CLI) | 5.38 ms | 5.38 ms | 5.95 ms | 6.61 ms |
| System `GNU bash -c` (`5.3.20`) | 6.98 ms | 6.98 ms | 7.86 ms | 11.3 ms |
| Docker persistent (`docker exec`, Debian bookworm) | 22.2 ms | 143.7 ms | 32.7 ms | 39.6 ms |
| Docker cold container (`docker run --rm`, Debian bookworm) | 143.7 ms | 143.7 ms | — | — |

**Wasmtime 52.0.0 AOT (`.cwasm`, Cranelift `-O opt-level=2`, `0` host imports):**

| Metric | Value |
|---|---:|
| `.cwasm` AOT Artifact (`-O opt-level=2`) | **4.98 MiB** raw / 2.49 MiB gzip / 2.07 MiB brotli (`1.95×` of `.wasm`) |
| `wasmtime compile -O opt-level=2` Median | **291.9 ms** (3 runs) |
| Cold AOT CLI Invoke (`--allow-precompiled --invoke __wasm_call_ctors`) | **6.63 ms** median / 7.07 ms p95 |
| Uncached Cold JIT CLI Invoke (`-C cache=n --invoke __wasm_call_ctors`) | 286.5 ms median (**43.22×** faster with AOT) |
| Wasmtime AOT Cold Invoke Peak RSS | **12.61 MiB** |

_CLI-only probe (one OS process per invoke); in-process Wasmtime embedders deserialize `.cwasm` once via `Module::deserialize_file` with `0` host imports (see [`bench/wasmtime-aot/README.md`](bench/wasmtime-aot/README.md))._

### Table 3 — 500-File Large-VFS Scaling (500 files, 1.19 MiB virtual repo, 50 cmds)

Measures O(1) CoW VFS journal and directory-index scaling on a realistic 500-file repository across read-only commands, mixed read/search queries, and single-file in-place mutations (`sed -i`):

| Engine | Read-Only `echo` Median | Read-Only Mix Median | Single-File `sed -i` Median | Total (50 cmds) | Throughput | Wasm / Native |
|---|---:|---:|---:|---:|---:|---:|
| **bloodkit Native** (In-Process N-API) | **2.9 µs** | **12.9 µs** | **12.6 µs** | **1.01 ms** | **49,615.5 ops/s** | **1.00×** |
| **bloodkit Wasm** (Warm TurboFan Batch ABI, 1 call, 0 imports) | — (batch) | — (batch) | — (batch) | **1.54 ms** | **32,390.4 ops/s** | **1.52×** |
| **bloodkit Wasm** (Warm V8 TurboFan, Binary+u32+Batch, 0 imports) | **6.7 µs** | **31.2 µs** | **28.9 µs** | **1.73 ms** | **28,832.3 ops/s** | **1.71×** |
| **bloodkit Native** (`--session-ndjson`) | **18.6 µs** | **35.1 µs** | **35.1 µs** | **2.20 ms** | **22,715.2 ops/s** | 2.18× |
| `@everruns/bashkit-wasm@0.25.0` (Warm V8 TurboFan) | 30.8 µs | 141 µs | 123 µs | 15.2 ms | 3,293.8 ops/s | — |
| `@everruns/bashkit@0.25.0` (Native Rust NAPI-RS) | 24.9 µs | 112 µs | 92.2 µs | 16.9 ms | 2,952.5 ops/s | — |
| `@everruns/bashkit-wasm@0.25.0` (Cold Liftoff) | 26.8 µs | 149 µs | 108 µs | 19.5 ms | 2,568.1 ops/s | — |
| **bloodkit Wasm** (Cold Liftoff, Binary+u32+Batch, 0 imports) | 10.4 µs | 64.7 µs | 46.4 µs | 35.9 ms | 1,394.7 ops/s | 35.50× |
| `just-bash@3.6.5` (TypeScript / Node) | 597 µs | 712 µs | 817 µs | 57.7 ms | 866.0 ops/s | — |
| `gbash --server` (`gbash-extras 0.0.41`, Go `mvdan/sh` JSON-RPC) | 406 µs | 710 µs | 265 µs | 340.0 ms | 147.1 ops/s | — |

**Wasm / Native Ratio & V8 Liftoff → TurboFan Tier-Up Summary:**

| Workload | Cold Liftoff Wasm / Native | Warm TurboFan Wasm / Native | Batch Wasm / Native | Liftoff → TurboFan Speedup |
|---|---:|---:|---:|---:|
| Warm Single-Cmd Latency | 3.50× | **2.00×** | — | **1.75×** |
| 100-Cmd AI Agent Edit Loop | 17.39× | **5.33×** | **4.10×** | **3.26×** |
| 500-File Large-VFS (50 cmds) | 35.50× | **1.71×** | **1.52×** | **20.67×** |

### Table 4 — Artifact Footprint, Sandbox Surface & Peak Memory

#### Binary / Bundle / Container Image Footprint

| Artifact / Runtime | Raw | Gzip (-9) | Brotli | Wasm Host Imports / Surface |
|---|---:|---:|---:|---:|
| **bloodkit** `web/bloodkit.wasm` (`--opt z --lto full`, browser) | **1.77 MiB** | 676.0 KiB | **494.4 KiB** | **`0`** (28 exports, Binary+u32+Batch) |
| **bloodkit** `dist/bloodkit.wasm` (`--opt 3 --lto full`, speed) | 2.56 MiB | 934.1 KiB | 651.4 KiB | **`0`** (28 exports, Binary+u32+Batch) |
| **bloodkit** `dist/bloodkit.cwasm` (`wasmtime 52.0.0`, `-O opt-level=2`) | 4.98 MiB | 2.49 MiB | 2.07 MiB | **`0`** (Wasmtime Cranelift AOT) |
| **bloodkit** `dist/bloodkit` (`--opt 3 --lto full`, Native CLI) | **2.23 MiB** | 1.15 MiB | 832.5 KiB | Native CLI (`caps: [.Stdio, .Env]`) |
| **bloodkit** `dist/libbloodkit.dylib` (`--opt 3 --lto full`, C ABI) | **2.34 MiB** | 1.21 MiB | 872.6 KiB | C ABI cdylib (`caps: []`) |
| **bloodkit** `dist/bloodkit_napi.node` (Node N-API addon) | **52.2 KiB** | 6.6 KiB | **5.4 KiB** | Native N-API binding |
| `just-bash@3.6.5` browser bundle (`pkg: 21.28 MiB`) | 1.25 MiB | 362.9 KiB | **295.4 KiB** | JS runtime (no Wasm) |
| `gosh` (`mvdan/sh v3.15.0`, Go) | 5.01 MiB | — | — | Native Go shell |
| `brush` (`brush 0.5.0`, Rust) | 5.82 MiB | — | — | Native Rust shell |
| `@everruns/bashkit-wasm@0.25.0` `.wasm` (`pkg: 20.94 MiB`) | 7.53 MiB | 3.00 MiB | 2.42 MiB | **75** (84 exports, JS-only) |
| `bashkit` CLI (`bashkit 0.25.0`, Rust) | 15.03 MiB | — | — | Native Rust CLI |
| `@everruns/bashkit@0.25.0` `darwin-arm64.node` (`pkg: 229.35 MiB`) | 39.99 MiB | — | — | Native NAPI-RS addon |
| `gbash` (`gbash-extras 0.0.41`, Go / `mvdan/sh`; base: `14.66 MiB`) | 42.38 MiB | — | — | Native Go CLI / RPC server |
| Docker image `bloodkit-gnu-oracle:bookworm` | 197.63 MiB | — | — | Linux OCI container image |

#### Peak Memory Footprint (Standalone & Inside Node.js)

| Target | Metric | Value |
|---|---|---:|
| System `dash -c` (standalone) | Peak RSS | 1.03 MiB |
| System `zsh -c` (standalone) | Peak RSS | 2.83 MiB |
| **bloodkit Native** (`--json-stdio` / `-c`, standalone) | Peak RSS | **3.20 MiB** |
| **bloodkit Wasm** (after 100-cmd session loop, prewarmed) | Wasm Linear Memory | **5.13 MiB** (`5,373,952 B`) |
| `gosh -c` (standalone) | Peak RSS | 6.06 MiB |
| System `GNU bash -c` (standalone) | Peak RSS | 6.58 MiB |
| `brush -c` (standalone) | Peak RSS | 7.84 MiB |
| `bashkit -c` (standalone) | Peak RSS | 11.70 MiB |
| **bloodkit Wasmtime AOT** (cold CLI invoke) | Peak RSS | **12.61 MiB** |
| `gbash -c` (standalone) | Peak RSS | 21.58 MiB |
| Node.js `v24.24.0` empty process (baseline) | Peak RSS | 42.30 MiB |
| **bloodkit Native (N-API)** inside Node.js (fresh isolate) | Peak RSS | **49.31 MiB** |
| `@everruns/bashkit@0.25.0` inside Node.js (fresh isolate) | Peak RSS | 56.41 MiB |
| **bloodkit Wasm** inside Node.js (fresh isolate) | Peak RSS | 61.45 MiB |
| `just-bash@3.6.5` inside Node.js (fresh isolate) | Peak RSS | 81.05 MiB |
| `@everruns/bashkit-wasm@0.25.0` inside Node.js (fresh isolate) | Peak RSS | 85.11 MiB |

### Table 5 — Why Is `bloodkit` This Fast?

| Optimization | Subsystem | Real Impact |
|---|---|---|
| **O(1) CoW Dirty-Journal VFS & Directory Index** | `core/src/vfs.blood` | Eliminates full-VFS cloning and directory scans per command. On a 500-file (1.19 MiB) virtual repo, `echo` takes **2.9 µs** (Native) / **6.7 µs** (Wasm) and single-file `sed -i` takes **12.6 µs** (Native) / **28.9 µs** (Wasm). |
| **Zero-JSON `u32` Handle & Batch Binary ABI** | `wasm/src/main.blood` | `*32` Wasm exports (`bloodkit_session_exec_raw32`, `bloodkit_session_exec_batch_raw32`, `bloodkit_prewarm_mem`) eliminate JS `BigInt` marshalling, JSON encode/decode overhead, mid-loop `memory.grow` stalls, and multi-command boundary crossings. |
| **Cached Wasm Memory Views + ASCII Fast-Path** | `sdk/js/`, `web/` | Reuses `Uint8Array`/`DataView` handles (auto-resyncing on `memory.grow`) and encodes/decodes ASCII strings directly into linear memory without `TextEncoder`/`TextDecoder` churn. |
| **256-Bit Bitset + Literal Prefilter + Arena Thompson NFA** | `core/src/regex.blood` | Guaranteed linear-time regex matching (zero ReDoS) with fast literal/character-class prefiltering and zero-copy VFS byte slices (`Vfs.read_bytes_view`) across `grep`, `sed`, `awk`, `wc`, `cut`, `tr`, `sort`, `uniq`, and `diff`. |
| **AST Script Cache (`eval_script_cached`)** | `core/src/session.blood` | Caches parsed ASTs across repeated session commands, skipping redundant lexing and parsing in iterative AI agent loops. |
| **In-Process Node N-API Addon (`52.2 KiB`)** | `sdk/native/` | Direct C ABI binding inside Node.js with zero IPC serialization overhead — delivering **0.002 ms** warm latency and **115,340 ops/s** on 100 agent commands. |
| **Aggressive LLVM Codegen (`--opt 3 --lto full` + Wasmtime AOT)** | `scripts/build.sh` | Full-LTO LLVM optimization across both native (`dist/bloodkit`, `libbloodkit.dylib`) and Wasm (`dist/bloodkit.wasm`), plus Cranelift `-O opt-level=2` `.cwasm` AOT cutting Wasmtime cold start by **43.2×**. |

---

## Ecosystem Feature Comparison

| Dimension | `bloodkit v1.2.0` | `just-bash@3.6.5` (Vercel Labs) | `bashkit@0.25.0` (Everruns) | `gbash 0.0.41` / `mvdan/sh` (Go) | `brush 0.5.0` (Rust) | Docker / MicroVMs (E2B, Modal, Daytona) |
|---|---|---|---|---|---|---|
| **Language & License** | Pure Blood (`caps: []`) | TypeScript (Apache-2.0) | Rust (MIT) | Go (Apache-2.0 / BSD-3) | Rust (MIT) | C / Linux kernel / OCI (GPL / Apache) |
| **Compile-Time Syscall Proof** | **Yes (`caps: []`)** — core cannot even link host I/O | No (JS/V8 realm + `DefenseInDepthBox`) | No (in-process Rust sandbox; no `fork`/`exec`) | No (Go VFS/policy sandbox; `mvdan/sh` alone is unsandboxed) | No (OS shell; spawns host processes) | OS kernel namespaces, cgroups, seccomp / KVM microVM |
| **Zero-Import Wasm** | **Yes (`0` imports, `494.4 KiB` br `--opt z`)** — Browser, Node, Wasmtime AOT, Wasmer, Edge | Pure JS browser bundle (`295.4 KiB` br; no Wasm) | `7.53 MiB` (`2.42 MiB` br), **75 `wasm-bindgen` JS imports** (no Wasmtime/Wasmer) | Parser-only Wasm (`sh-syntax`), no full sandbox Wasm | No | No |
| **Single-Codebase Native + Wasm + C ABI** | **Yes** — CLI, N-API, Zero-Import Wasm, `.cwasm` AOT, C ABI (`bloodkit.h`), JS/TS SDK | JS/TS only (Node + Browser) | Rust crate, PyO3, NAPI-RS (`39.99 MiB`), Browser Wasm | Go library, CLI (`14.7`/`42.4 MiB`), JSON-RPC `--server` | Rust crate & CLI (`5.82 MiB`) | Container / VM APIs & CLIs |
| **100-Cmd Agent Edit Loop** | **0.87 ms** N-API · **3.57 ms** Wasm Batch · **4.64 ms** Warm Wasm | 265.6 ms | 28.5 ms NAPI-RS · 94.2 ms Warm Wasm | 80.6 ms (`gbash --server`) · 867.0 ms (`gosh`) | 1,018.6 ms (host disk) | 2,546.3 ms (`docker exec`) |
| **Cold Start (Fresh Sandbox)** | **0.009 ms** N-API · **0.073 ms** Wasm · **6.63 ms** Wasmtime AOT | 1.29 ms (`102.7 ms` cold `import`) | 0.109 ms NAPI-RS · 0.159 ms Wasm | 0.150 ms RPC · 9.87 ms CLI | 4.84 ms CLI | **143.7 ms** `docker run --rm` (local) · ~150–500 ms cloud microVM |
| **Large-VFS O(1) CoW Diffs (500 files)** | **Yes** — **1.01 ms** Native / **1.54 ms** Wasm Batch (`12.6 µs` `sed -i`) | 57.7 ms (`817 µs` `sed -i`) | 16.9 ms NAPI-RS (`92.2 µs` `sed -i`) / 15.2 ms Wasm | 340.0 ms (`gbash --server` overlay, `265 µs` `sed -i`) | Host filesystem | Container overlay2 / VM block disk |
| **GNU Bookworm Differential Parity** | **371/371 (100.0%)** + **4,000+ seeded fuzz** + byte-identical `Native === Wasm` | Broad compat suite (minor GNU divergences; no `patch`) | POSIX 1003.1-2024 + extensive Rust test suite | Strong `mvdan/sh` parser + Go coreutils (`grep -rn` emits abs paths) | High Bash compatibility (real OS coreutils) | Reference GNU Linux userspace itself |
| **Built-in Coreutils** | ~80 zero-copy tools (`grep`, `sed`, `awk`, `jq`, `patch`, `diff`, `find`, `date`, `sha256sum`, `mktemp`, `sort`, `uniq`, `xargs`, `comm`, `paste`, `xxd`, `od`, `tree`, `stat`, …) | 60+ tools (`grep`, `rg`, `sed`, `awk`, `jq`, `yq`, `xan`, `tar`, `gzip`, `curl`, optional Node `python3`/`sqlite3`; no `patch`) | **200+ tools** (`grep`, `sed`, `awk`, `jq`, `yq`, `patch`, `tar`, `curl`/`wget`, optional Python/TS/SQLite, Git, `vi`) | `gbash-extras`: 100+ Go tools (`rg`, `sed`, `awk`, `jq`, `xan`, `tar`, `diff`); `gosh` delegates to host PATH | Bash builtins + host OS coreutils | Full Linux distro + `apt`/`pip`/`npm`/`cargo` |
| **Binary-Safe VFS & Symlinks** | O(1) CoW journal + dir-indexed binary-safe VFS + virtual symlinks (`ln -s`, `readlink`, `realpath`) | `InMemoryFs`, `OverlayFs`, `ReadWriteFs`, `MountableFs` + symlinks & hard links | `InMemoryFs`, `OverlayFs`, `MountableFs`, `LazyFs`, `RealFs` + symlinks | In-memory overlay (`--root`) & host root (`--readwrite-root`) + symlinks | Host OS filesystem | Full POSIX / overlay2 filesystem |
| **GuardFS Policy & Resource Limits** | `SandboxLimits` (steps/loops/depth/regex/output/VFS) + `GuardPolicy` read-only paths & command allow/deny + `SecureMap` HashDoS defense | `normal`/`hardened` caps + HTTP URL allowlists + `DefenseInDepthBox` | Command/loop/memory/timeout/parser-fuel caps + URL allowlists + pre-exec script analysis | File-size limits, exec timeouts, session TTL, policy registry, structured tracing | Standard shell options | cgroups, seccomp, AppArmor, network namespaces |
| **Persistent Sessions & Per-Call ChangeSet** | **Persistent `Session`** (`cwd`, env, vars, functions, arrays, VFS, AST cache) + `execBatchSync` + **per-command & cumulative ChangeSet diffs** | Shared VFS across `exec()` (shell vars reset per call; no built-in per-call ChangeSet) | Persistent shell & VFS + binary snapshot / diff / checkout APIs | Persistent `--server` JSON-RPC sessions (no built-in per-call ChangeSet) | Interactive / persistent shell process | Stateful container (`docker diff` externally) |

### Best Fit — Where Each Tool Shines

- **Choose `bloodkit`** when you want **compile-time proven zero host syscalls (`caps: []`, `0` Wasm host imports)**, **unmatched microsecond latency and throughput** (`0.87 ms` / `115.3k ops/s` Native N-API, `3.57 ms` / `28.0k ops/s` zero-import Wasm Batch, `1.01 ms` / `1.54 ms` on a 500-file repo, `6.63 ms` Wasmtime AOT), a **tiny footprint** (`494.4 KiB` brotli browser Wasm, `2.23 MiB` CLI, `52.2 KiB` N-API addon, `3.20 MiB` Peak RSS), **100% verified GNU Bookworm differential parity** with byte-identical `Native === Wasm` determinism, built-in **per-command ChangeSet diffs**, or polyglot embedding via a **C ABI**.
- **Choose `just-bash`** when you are deep in the **TypeScript / Vercel AI SDK** ecosystem (`bash-tool`, `@vercel/sandbox`-compatible API), need **AST transform plugins**, custom TypeScript commands via `defineCommand`, optional Node-side `python3` / `js-exec` / `sqlite3`, or the smallest pure-JS brotli browser bundle (`295.4 KiB`).
- **Choose `bashkit`** when you want a **Rust-native crate** with **200+ built-ins** (including allowlisted `curl`/`wget`, `yq`, `tar`, Git, interactive `vi` terminal, and embedded Python/TS/SQLite runtimes), live `LazyFs`/`RealFs` mounts, or official PyO3 Python / AI SDK adapters.
- **Choose `gbash` / `mvdan/sh`** when your agent backend is written in **Go** and you want native Go library embedding, `mvdan/sh` AST inspection/formatting (`shfmt`), or a JSON-RPC Go sandbox server (`gbash --server`).
- **Choose `brush`** when you want a modern **Rust drop-in replacement for GNU Bash** operating directly against a real host or container filesystem.
- **Choose Docker / MicroVMs (E2B, Modal, Daytona)** when agents must execute **arbitrary untrusted native binaries**, compilers (`gcc`, `rustc`), language package managers (`pip`, `npm`, `cargo`), or full Linux kernel workloads.

---

## Architecture

| Package | Path | Capabilities | Purpose |
|---|---|---|---|
| `bloodkit` | `core/` | `caps: []` | Pure binary-safe CoW VFS + dir index + symlinks + ChangeSet diff, lexer, parser, AST cache, evaluator, `Session`, `SandboxLimits`/`GuardPolicy`, Thompson-NFA regex & zero-copy GNU-parity builtins, JSON + Binary API |
| `bloodkit.cli` | `cli/` | `caps: [.Stdio, .Env]` | Native CLI (`bloodkit -c "..."`, `--json-stdio`, persistent `--session-ndjson`) |
| `bloodkit.wasm` | `wasm/` | `caps: []` | Zero-import WebAssembly & native C ABI cdylib (`28` exports: `bloodkit_run_json`, JSON/Binary/u32/Batch session ABI & `prewarm_mem`) |
| JS/TS, N-API & C SDKs | `sdk/` | Host wrapper | Zero-dependency ESM/TS SDK (`sdk/js/`), in-process Node N-API addon (`sdk/native/`), and C ABI smoke suite (`sdk/c/`) |
| Parity harness & fuzzer | `parity/` | Docker (oracle only) | 3-way differential testing & seeded fuzzing: GNU Bash (Debian bookworm) vs Native vs Wasm |
| Benchmark suite | `bench/` | Node + `/usr/bin/time` | Reproducible cold/warm latency, 100-command agent edit loop, 500-file Large-VFS scaling, Peak RSS & binary size suite |
| Browser playground | `web/` | Browser (zero CDN) | Interactive Wasm playground with VFS explorer, ChangeSet diff viewer, REPL & examples |

## Security Model, Resource Limits & GuardFS Policy

`bloodkit` enforces defense in depth at compile time and runtime:

1. **Zero Host Capabilities (`caps: []`)**: Neither `core/` nor `wasm/` holds any host I/O capability. Even a hypothetical interpreter bug cannot open host files, spawn host processes, or open sockets because no host imports exist in `dist/bloodkit.wasm`.
2. **Hard Resource Limits (`SandboxLimits`)**: Configurable per-request caps protect against infinite loops, fork/recursion bombs, regex backtracking, and output/VFS OOM attacks:
   - `max_steps`, `max_loop_iters`, `max_call_depth`, `max_regex_steps`
   - `max_output_bytes` (with `stdout_truncated` / `stderr_truncated` indicators on `RunResponse`)
   - `max_vfs_bytes`, `max_file_size`, `max_file_count`
3. **GuardFS & Command Policy (`GuardPolicy`)**:
   - `read_only_paths` and `read_only_prefixes` block writes/mutations to protected workspace paths (redirections and mutating builtins).
   - `allow_commands` / `deny_commands` gate command execution before dispatch with customizable per-command denial hints (exit code `126`).
4. **HashDoS Resistance & Determinism**: Shell variable/env maps use `std.SecureMap` and virtual timestamps (`date`) run against a deterministic virtual epoch so `Native === Wasm` remains byte-identical.

## Quickstart & Build Modes

Requires [Blood](https://blood-lang.org) (`v0.0.25+`), Clang 16+, Node 20+, and `wasm-ld` (or `rust-lld` via `scripts/wasm-ld`).

```sh
# 1. Typecheck, test, and lint (0 warnings)
blood check
blood test
blood lint

# 2. Fast dev build (Native + Wasm -> dist/ and web/bloodkit.wasm)
./scripts/build.sh

# 3. Browser size-optimized Wasm build (--release --opt z --lto full -> web/bloodkit.wasm)
./scripts/build.sh --release --wasm-only

# 4. Speed-optimized build (--release --opt 3 --lto full) + C ABI + Node N-API + Wasmtime AOT (.cwasm)
./scripts/build.sh --speed --emit-c --aot

# 5. Run the Native CLI (one-shot, JSON stdio, or persistent NDJSON session)
./dist/bloodkit -c 'echo hello > a.txt && cat a.txt'
./dist/bloodkit --json-stdio < request.json
./dist/bloodkit --session-ndjson
```

### Build Script Flags (`scripts/build.sh`)

| Flag | Behavior |
|---|---|
| *(default)* / `--dev` | Fast incremental dev build of `dist/bloodkit` and `dist/bloodkit.wasm` |
| `--release` | Size-optimized build with `blood build --release --opt z --lto full` (runs `wasm-opt -Oz` if available; updates `web/bloodkit.wasm` at `494.4 KiB` brotli) |
| `--speed` | Speed-optimized build with `blood build --release --opt 3 --lto full` (runs `wasm-opt -O4` if available; preserves `web/bloodkit.wasm` unless `--update-web` is passed) |
| `--pgo` | Optional Profile-Guided Optimization pass for native targets (implies `--speed` unless `--release` is set) |
| `--emit-c` | Also emits `dist/libbloodkit.{dylib,so}`, generated `dist/bloodkit.h`, and the Node N-API addon `dist/bloodkit_napi.node` |
| `--aot` | Also AOT-compiles `dist/bloodkit.wasm` → `dist/bloodkit.cwasm` via `wasmtime compile -O opt-level=2` (if `wasmtime` is on `PATH`) |
| `--update-web` | Copy `dist/bloodkit.wasm` to `web/bloodkit.wasm` (default on for `--dev`/`--release`, off for `--speed`) |
| `--wasm-only` | Builds only `dist/bloodkit.wasm` (used with `--release` for `web/bloodkit.wasm` / Vercel / GitHub Pages) |
| `--native-only` | Builds only `dist/bloodkit` |

Every build prints a raw / `gzip -9` / `brotli` size telemetry table and asserts `WebAssembly.Module.imports(mod).length === 0`.

## Embeddable SDKs, Node N-API & C ABI

### JavaScript / TypeScript SDK (`bloodkit-wasm`, `sdk/js/`) & In-Process Node N-API (`sdk/native/`)

```sh
npm i bloodkit-wasm
```

Zero-dependency ESM package with full `.d.ts` types, supporting **zero-import Wasm** with automatic Zero-JSON Binary + `u32` handle + Batch (`execBatchSync`/`execBatch`) ABI (Browser & Node), **In-Process Node N-API** (`dist/bloodkit_napi.node`, microsecond latency), and **Native CLI `--session-ndjson`** (Node):

```js
import { createSession, runOnce } from 'bloodkit-wasm';

// One-shot sandboxed run
const res = await runOnce({
  script: 'grep -rn TODO src/ | wc -l',
  files: [{ path: 'src/app.js', content: '// TODO: ship v1.2\n' }],
});

// Persistent multi-turn AI agent session (preserves VFS, cwd, env, functions, arrays)
const session = await createSession({
  cwd: '/work',
  files: [{ path: 'README.md', content: '# Demo\n' }],
});
await session.exec('export ROLE=agent && mkdir -p out');
const step = await session.exec('echo "hello $ROLE" > out/msg.txt && cat out/msg.txt');
console.log(step.stdout, step.changes); // per-call ChangeSet diff

// Single-crossing Wasm Turbo batch execution (execBatchSync / execBatch)
const batch = await session.execBatch(['wc -l out/msg.txt', 'cat out/msg.txt']);
const snap = await session.snapshot();  // full VFS + cumulative diff
await session.close();
```

Run the SDK and N-API test suites:

```sh
cd sdk/js && npm run build && npm test
node --test sdk/native/test.mjs
```

### Python SDK (`bloodkit-wasm`, `sdk/python/`)

```sh
pip install bloodkit-bash
```

```python
from bloodkit_wasm import Session, run

res = run("echo 'hello from bloodkit'")
with Session() as s:
    s.write_file("data.json", b'{"nums":[10,20,30]}\n')
    out = s.exec("jq '.nums[]' data.json | awk '{s+=$1} END {print s}'")
    print(out.stdout.strip())  # 60
```

### .NET / C# SDK (`BloodKit`, `sdk/dotnet/`)

```sh
dotnet add package BloodKit
```

```csharp
using BloodKit;

using var session = new BloodKitSession();
session.WriteFile("data.json", "{\"nums\":[10,20,30]}\n");
var res = session.Exec("jq '.nums[]' data.json | awk '{s+=$1} END {print s}'");
Console.WriteLine(res.Stdout.Trim()); // 60
```

### Native C ABI (`dist/libbloodkit.{dylib,so}` + `dist/bloodkit.h`)

Build the native shared library and auto-generated C header with `./scripts/build.sh --release --emit-c` (or `./scripts/build-c.sh`), then embed directly from C, C++, Rust, Go, or Python `ctypes`:

```c
#include "dist/bloodkit.h"
#include <stdio.h>
#include <string.h>

int main(void) {
  const char *req = "{\"script\":\"echo hello from C ABI\",\"files\":[],\"env\":[]}";
  uint8_t out[4096];
  int64_t n = bloodkit_run_json((const uint8_t *)req, strlen(req), out, sizeof(out));
  if (n > 0) fwrite(out, 1, (size_t)n, stdout);
  return 0;
}
```

Run the C ABI smoke test:

```sh
./sdk/c/test.sh
```

## GNU Bookworm Differential Parity

Every test case in `parity/cases/*.json` specifies initial VFS files, stdin, env, and a Bash script.
`parity/run.mjs` verifies 3-way parity across:

1. **GNU Bash + GNU coreutils** inside a `debian:bookworm-slim` container (`parity/docker/oracle.py`), cached in `parity/golden/gnu-bookworm.json` (or run directly via `--live`).
2. **`bloodkit` Native** (`dist/bloodkit --json-stdio`).
3. **`bloodkit` Wasm** (`dist/bloodkit.wasm` instantiated in Node with `{}` imports).

Each case asserts exact parity on `exit_code`, `stdout`, normalized VFS `changes`, stderr presence, and strict byte-for-byte `Native === Wasm` JSON equality.

```sh
node parity/run.mjs                         # Full parity check (Native vs GNU golden + Native === Wasm)
node parity/run.mjs --suite text --filter jq
node parity/run.mjs --update                # Regenerate golden fixtures from Docker GNU bookworm
node parity/gen-readme-table.mjs            # Refresh the table below
```

<!-- PARITY_TABLE_START -->

| Suite | Coverage | GNU Bookworm Parity | Native == Wasm |
|---|---|---:|---:|
| `core` | Quoting, variables, lists, pipelines, redirects, core VFS & builtins | 25/25 (100.0%) | 25/25 (100.0%) |
| `shell` | Control flow (`if`/`for`/`while`/`until`/`case`), functions, subshells, `[[ ]]`, `read`, `set`, heredocs | 36/36 (100.0%) | 36/36 (100.0%) |
| `expansions` | Arithmetic `$((...))`, `$(...)`, parameter expansions, arrays, braces, globbing, ANSI-C quoting | 32/32 (100.0%) | 32/32 (100.0%) |
| `text` | `grep`, `sed`, `awk`, `jq`, `sort`, `uniq`, `cut`, `tr`, `rev`, `paste`, `nl`, `fold`, `comm`, `diff` | 49/49 (100.0%) | 49/49 (100.0%) |
| `vfs` | `find`, `xargs`, `tee`, `seq`, `basename`/`dirname`/`realpath`, `stat`, `ls`, `cat`, `head`/`tail`, `wc`, `base64`, `printf`, `expr`, `tac` | 22/22 (100.0%) | 22/22 (100.0%) |
| `agent-loops` | End-to-end AI coding-agent workflows (refactor, log analytics, JSON config, ETL, strict CI checks) | 15/15 (100.0%) | 15/15 (100.0%) |
| `coding-agent` | Real AI coding-agent edit loops: CRLF/BOM preservation, Turkish/UTF-8 text, `sed -i`, `grep`/`find`/`xargs`, `jq`/`awk`, `diff`/`patch` round-trips | 60/60 (100.0%) | 60/60 (100.0%) |
| `v1-features` | v1.0 additions: virtual symlinks (`ln -s`/`readlink`/`realpath`), `patch`, `declare -A`, `getopts`, `date`, `sha256sum`, `mktemp` | 60/60 (100.0%) | 60/60 (100.0%) |
| `deep-edge` | Deep GNU Bash & coreutils edge cases: quoting, heredocs, `awk`/`sed`/`jq` corner cases, `grep`/`sort`/`uniq`/`cut`/`tr`/`comm`/`paste`/`printf` | 72/72 (100.0%) | 72/72 (100.0%) |
| **Total** | **All 9 differential parity suites** | **371/371 (100.0%)** | **371/371 (100.0%)** |

_Oracle: Debian bookworm (`bloodkit-gnu-oracle:bookworm`) — Bash (5.2.15(1)-release), coreutils (9.1), grep (3.8), sed (4.9), gawk (5.2.1), jq-1.6, diffutils (3.8), patch (2.7.6)._

<!-- PARITY_TABLE_END -->

## Seeded Differential Fuzzing

`parity/fuzz.mjs` generates deterministic, multi-family Bash scripts (arithmetic, parameter expansions, control flow, text pipelines, `awk`, `jq`, and VFS mutations) from a seeded PRNG (`--seed <N> --count <N>`) and checks 3-way differential parity against `bloodkit-gnu-oracle:bookworm`, Native `dist/bloodkit`, and Wasm `dist/bloodkit.wasm`.

```sh
node parity/fuzz.mjs --seed 1 --count 2000 --jobs 4
```

## Interactive Browser Wasm Playground

Try it live at **[https://ilyasakin.dev/bloodkit/](https://ilyasakin.dev/bloodkit/)**, or serve `web/` locally with any static HTTP server after running `./scripts/build.sh` (or `--release`):

```sh
python3 -m http.server 8080 --directory web
```

The playground runs 100% client-side with zero external CDN dependencies and deploys to Vercel (`vercel.json` / `scripts/vercel-build.sh`) and GitHub Pages ([`.github/workflows/pages.yml`](.github/workflows/pages.yml)).
