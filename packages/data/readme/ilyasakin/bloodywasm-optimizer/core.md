![bloodywasm-optimizer](assets/banner.png)

[![Live Studio](https://img.shields.io/badge/Live%20Studio-ilyasakin.dev%2Fbloodywasm--optimizer-e5192e?style=for-the-badge)](https://ilyasakin.dev/bloodywasm-optimizer/)
[![Mirror](https://img.shields.io/badge/Mirror-wasmopt.bloodpkgs.org-991b1b?style=for-the-badge)](https://wasmopt.bloodpkgs.org/)
[![Pure Blood](https://img.shields.io/badge/Pure%20Blood-caps%3A%20%5B%5D-dc2626?style=for-the-badge)](#architecture)
[![Wasm Host Imports](https://img.shields.io/badge/Wasm%20Host%20Imports-0-10b981?style=for-the-badge)](#architecture)
[![Speed vs Binaryen](https://img.shields.io/badge/vs%20Binaryen%20wasm--opt-30.8x%20Faster-dc2626?style=for-the-badge)](#head-to-head-benchmark-vs-binaryen-wasm-opt)
[![License: MIT](https://img.shields.io/badge/License-MIT-09090b?style=for-the-badge)](LICENSE)

[![npm](https://img.shields.io/npm/v/bloodywasm-optimizer?style=for-the-badge&logo=npm&color=cb3837)](https://www.npmjs.com/package/bloodywasm-optimizer)
[![PyPI](https://img.shields.io/pypi/v/bloodywasm-optimizer?style=for-the-badge&logo=pypi&logoColor=white&color=3775a9)](https://pypi.org/project/bloodywasm-optimizer/)
[![NuGet](https://img.shields.io/nuget/v/BloodyWasmOptimizer?style=for-the-badge&logo=nuget&color=004880)](https://www.nuget.org/packages/BloodyWasmOptimizer)
[![Homebrew](https://img.shields.io/badge/Homebrew-ilyasakin%2Ftap%2Fbloodywasm--optimizer-fbb040?style=for-the-badge&logo=homebrew&logoColor=white)](https://github.com/ilyasakin/homebrew-tap)

# bloodywasm-optimizer v1.0.0

> **Live Web Studio (100% Client-Side, Zero Upload):** [ilyasakin.dev/bloodywasm-optimizer](https://ilyasakin.dev/bloodywasm-optimizer/) · [wasmopt.bloodpkgs.org](https://wasmopt.bloodpkgs.org/)

A **pure-Blood (`caps: []`), zero-`unsafe`, zero-host-import WebAssembly binary optimizer** engineered as a blazing-fast, sub-1MB drop-in replacement for Binaryen `wasm-opt` — compiling from one deterministic codebase into:

- **Native CLI (`bloodywasm-optimizer`)** — `wasm-opt`-compatible CLI (`-O0`..`-Oz`, `--converge`, `--strip-debug`, `--strip-producers`, `--print-passes`, `--inspect`, `--wat`, `--json`)
- **Zero-Import WebAssembly (`bloodywasm-optimizer.wasm`)** — sub-1MB self-hosting Wasm optimizer with `WebAssembly.Module.imports(mod).length === 0` and 100% SHA-256 bit-identical parity with the Native CLI
- **Multi-Language SDKs** — official packages for **npm (`bloodywasm-optimizer`)**, **PyPI (`bloodywasm-optimizer`)**, **NuGet (`BloodyWasmOptimizer`)**, and **Homebrew (`ilyasakin/tap/bloodywasm-optimizer`)**
- **Obsidian-and-Crimson Web Studio (`web/`)** — 100% client-side Drop-a-Wasm optimizer with 1-click self-optimization, live Gzip/Brotli savings, section comparison bars, pass-by-pass waterfall, and WAT diff preview

---

## Head-to-Head Benchmark vs Binaryen `wasm-opt`

Measured across 6 real-world production `.wasm` binaries (PlayStation 1 emulator, DOOM, Quake, WebAssembly runtime, HTML-to-PDF engine, and POSIX shell) against **Binaryen `wasm-opt version 134 -Oz`** (`node scripts/bench-vs-binaryen.mjs`):

- **Smaller Raw Output than Binaryen `-Oz`:** **5,549,033 B (-9.41%)** vs Binaryen's **5,556,643 B (-9.28%)** (**-7,610 B smaller**)
- **Smaller Brotli-11 Output than Binaryen `-Oz`:** **1,533,352 B** vs Binaryen's **1,541,812 B** (**-8,460 B smaller**)
- **30.8× Faster Native CLI:** **1,595 ms** total vs Binaryen's **49,159 ms**
- **15.5× Faster Even Running Inside Wasm:** `dist/bloodywasm-optimizer.wasm` completes all 6 binaries in **3,172 ms** — **15.5× faster than native C++ Binaryen** with **100% SHA-256 bit-identical output** to the Native CLI!

<!-- BENCHMARKS_START -->
### Size & Speed Benchmark vs Binaryen (`wasm-opt version 134 -Oz`)

| Binary | Original | Binaryen `-Oz` | `bloodywasm-optimizer` `-Oz` | Brotli-11 (Bin vs BWO) | Binaryen Time | BWO CLI Time | Speedup | Validate | Semantics |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: | :---: |
| `bloodpsx.wasm` | 393,141 B | 349,558 B (-11.09%) | **351,736 B (-10.53%)** | 101,490 vs **100,770 B** | 2,107 ms | **179 ms** | **11.7×** | PASS | PASS |
| `blooddoom.wasm` | 557,669 B | 499,554 B (-10.42%) | **502,380 B (-9.91%)** | 137,808 vs **137,648 B** | 5,159 ms | **131 ms** | **39.5×** | PASS | PASS |
| `bloodquake.wasm` | 753,642 B | 693,681 B (-7.96%) | **694,499 B (-7.85%)** | 197,045 vs **197,670 B** | 3,419 ms | **175 ms** | **19.5×** | PASS | PASS |
| `bloodywasm.wasm` | 766,082 B | 677,788 B (-11.53%) | **671,063 B (-12.40%)** | 144,598 vs **143,707 B** | 11,249 ms | **243 ms** | **46.4×** | PASS | PASS |
| `bloodpdf.wasm` | 968,550 B | 874,223 B (-9.74%) | **874,559 B (-9.70%)** | 299,138 vs **299,748 B** | 2,909 ms | **192 ms** | **15.2×** | PASS | PASS |
| `bloodkit.wasm` | 2,686,118 B | 2,461,839 B (-8.35%) | **2,454,796 B (-8.61%)** | 661,733 vs **653,809 B** | 24,315 ms | **676 ms** | **36.0×** | PASS | PASS |
| **Total (6 binaries)** | **6,125,202 B** | **5,556,643 B (-9.28%)** | **5,549,033 B (-9.41%)** | **1,541,812 vs 1,533,352 B** | **49,159 ms** | **1,595 ms** | **30.8×** | **6/6 PASS** | **6/6 PASS** |

### V8 Runtime Speed Comparison (Unoptimized vs Binaryen `-O3` vs `bloodywasm-optimizer -O3`)

| Binary | Workload | Unoptimized | Binaryen `-O3` | BWO `-O3` | BWO `-Oz` | vs Unopt | Bit-Exact |
| --- | --- | ---: | ---: | ---: | ---: | ---: | :---: |
| `bloodpsx.wasm` | 50 PSX frames | 1,302.9 ms | 1,576.8 ms | **812.9 ms** | 462.6 ms | 1.60× | PASS |
| `blooddoom.wasm` | 60 DOOM ticks+renders | 38.3 ms | 42.3 ms | **40.3 ms** | 36.5 ms | 0.95× | PASS |
| `bloodquake.wasm` | 30 Quake E1M1 frames | 35.1 ms | 37.3 ms | **30.1 ms** | 31.5 ms | 1.17× | PASS |
| `bloodywasm.wasm` | 200× `fac-rec(20)` | 54.7 ms | 28.9 ms | **16.3 ms** | 31.1 ms | 3.35× | PASS |
| `bloodpdf.wasm` | 10 PDF renders | 177.7 ms | 177.2 ms | **160.2 ms** | 152.1 ms | 1.11× | PASS |
| `bloodkit.wasm` | 10 shell pipelines | 16.8 ms | 21.6 ms | **23.1 ms** | 20.2 ms | 0.73× | PASS |
<!-- BENCHMARKS_END -->

---

## Release Binary Sizes

Built with `./scripts/build.sh` (`blood` v0.0.25, `--release`, LTO full):

<!-- RELEASE_SIZES_START -->
| Artifact | Raw | `gzip -9` | `brotli -11` | Notes |
| --- | ---: | ---: | ---: | --- |
| `dist/bloodywasm-optimizer` | 714,193 B (697.5 KiB) | 306,701 B (299.5 KiB) | 236,022 B (230.5 KiB) | Native CLI binary (`--opt 3 --lto full`) |
| `dist/bloodywasm-optimizer.wasm` | **402,557 B (393.1 KiB)** | **130,877 B (127.8 KiB)** | **101,287 B (98.9 KiB)** | **0 host imports**, `caps: []`, 0 `unsafe`, self-hosting |
<!-- RELEASE_SIZES_END -->

---

## Optimization Passes

All passes are **100% sound, deterministic, and iterative** (explicit heap stacks — zero deep recursion, safe even on deeply nested Wasm binaries inside a 4 MB Wasm stack):

### Whole-Module Passes (`core/src/passes_module.blood`, `mod_*.blood`)
| Pass | Description |
|---|---|
| **Canonical Minimal LEB128** | Re-encodes all section sizes, function body sizes, and immediates into minimal canonical LEB128 (eliminating 5-byte `wasm-ld` relocation padding) |
| **Custom Section Stripping** | Removes `name`, `producers`, `target_features`, DWARF (`.debug_*`), and source-map sections according to preset/flags |
| **Whole-Module Reachability GC** | Exact reachability tree-shaking from exports, `start`, active elements/data, and referenced passive segments; drops dead functions, globals, tables, memories, segments, and unused imports |
| **Type Deduplication** | Deduplicates identical function signatures, remaps all function/import/`call_indirect`/multi-value block indices, and strips unused types |
| **Exact & Parameterized ICF** | Fixed-point hash + structural Identical Code Folding plus parameterized merging of skeleton-identical functions differing in constant immediates (`merge_similar_funcs`) with strict net-byte savings guards |
| **Global Constant Propagation** | Converts unwritten internal mutable globals to immutable, inlines constant globals at every `global.get`, and eliminates dead internal globals |
| **Function Inlining & DAE** | Locality-preserving single-caller & tiny-leaf inlining with zero-overhead argument substitution, plus Dead Argument Elimination (DAE), unused-return stripping, and constant-argument propagation |
| **Active Data Segment Packing** | Strips leading/trailing zeros, splits long zero runs, and coalesces adjacent active data segments while strictly preserving instantiation bounds semantics |
| **Locality-Preserving Hot Reordering** | Promotes only the hottest internal functions and globals into 1-byte LEB128 indices (`< 128`) while preserving relative module locality for optimal Brotli/Gzip compression |

### Function-Body & Instruction Passes (`core/src/passes_func.blood`, `fn_*.blood`)
| Pass | Description |
|---|---|
| **Constant Folding & Algebraic Peephole** | Spec-exact i32/i64/f32/f64 folding (preserving IEEE-754 NaN/`-0.0`, division traps, shift masking, and 64-bit `memarg.offset` semantics), identity/boolean simplifications, constant `select`/`br_if`/`if` folding |
| **Dead Code & Vacuum** | Unreachable tail pruning after unconditional transfers, pure `drop` elimination, `nop` & empty block/loop/else cleanup |
| **CFG Simplification & Tail Code Folding** | Stack-height-verified branch pruning, `block { cond; if { A; br 1 }; B }` -> `if..else`, block/if `local.set` hoisting to value-returning blocks, trampoline block forwarding, and O(N) duplicate terminating-tail code folding (`return`/`unreachable` epilogue deduplication) |
| **Local Optimization & Coalescing** | `local.set` + `local.get` -> `local.tee`, dominating single-def constant/param copy propagation, pure expression & commutative stack sinking, dead store elimination before exits, loop-aware live-range local coalescing, and frequency-ordered local packing |

---

## Architecture

```
  Input .wasm bytes
        │
        ▼
  ┌────────────────┐     ┌────────────────────────────────────────┐     ┌────────────────┐
  │  decode.blood  │────▶│  Compact Flat-Arena IR (ir.blood)      │────▶│  encode.blood  │
  │ MVP+SIMD+Ref   │     │  Iterative Passes (module + func)      │     │ Canonical LEB  │
  └────────────────┘     │  Fixed-point pipeline (--converge)     │     └───────┬────────┘
                         └───────────────────┬────────────────────┘             │
                                             ▼                                  ▼
                                   report.blood + wat.blood            Optimized .wasm
                                 (Pass JSON + WAT Disassembly)     (Native === Wasm SHA-256)
```

| Component | Path | Capabilities | Role |
|---|---|---|---|
| Core Optimizer | `core/` | `caps: []` | Flat-arena Wasm IR, binary decoder/encoder, WAT disassembler, JSON telemetry, module & function passes (0 `unsafe`) |
| Wasm Library | `wasm/` | `caps: []` | Zero-import WebAssembly library (`dist/bloodywasm-optimizer.wasm`, 0 `unsafe`, 0 host imports) |
| Native CLI | `cli/` | `caps: [.Stdio, .Env, .Fs]` | `wasm-opt`-compatible native binary (`dist/bloodywasm-optimizer`) |
| JS / TS SDK | `sdk/js/` | Zero deps | Cross-runtime ESM SDK (`npm i bloodywasm-optimizer`) for Node.js, Browsers & Workers with module caching & automatic trap recovery |
| Python SDK | `sdk/python/` | Wasmtime | Typed Python 3.10+ SDK (`pip install bloodywasm-optimizer`) bundling zero-import Wasm |
| .NET SDK | `sdk/dotnet/` | Wasmtime | Self-contained `net6.0+` NuGet SDK (`dotnet add package BloodyWasmOptimizer`) embedding zero-import Wasm |
| Web Studio | `web/` | Browser Wasm | 100% client-side Obsidian-and-Crimson Drop-a-Wasm optimizer studio ([ilyasakin.dev/bloodywasm-optimizer](https://ilyasakin.dev/bloodywasm-optimizer/) · [wasmopt.bloodpkgs.org](https://wasmopt.bloodpkgs.org/)) |
| Verification | `scripts/` | Node 24 | W3C Wasm 1.0 spec differential suite, 6-binary E2E suite, and Binaryen benchmark harness |

---

## Install & Usage

### JavaScript / TypeScript (npm)

```sh
npm i bloodywasm-optimizer
```

```js
import { readFileSync, writeFileSync } from 'node:fs';
import { createOptimizer, optimizeWasm } from 'bloodywasm-optimizer';

const input = readFileSync('app.wasm');

// One-shot optimization (auto-loads bundled zero-import bloodywasm-optimizer.wasm)
const result = await optimizeWasm(input, {
  level: 'Oz',
  converge: true,
  stripDebug: true,
  stripProducers: true,
});

console.log(
  `Optimized ${result.originalSize} -> ${result.optimizedSize} bytes ` +
    `(-${result.savedPercent.toFixed(2)}%) in ${result.elapsedMs.toFixed(1)} ms`
);
writeFileSync('app.opt.wasm', result.bytes);

// Or manage a reusable optimizer instance (0 host imports verified + automatic trap recovery)
const optimizer = await createOptimizer();
const info = optimizer.inspect(result.bytes, { emitWat: true });
console.log(info.functionCount, 'functions,', info.exports.length, 'exports');
optimizer.dispose();
```

### Python (PyPI)

```sh
pip install bloodywasm-optimizer
```

```python
from pathlib import Path
import bloodywasm_optimizer as bwo

raw = Path("app.wasm").read_bytes()
result = bwo.optimize(raw, level="Oz", converge=True)

Path("app.opt.wasm").write_bytes(result.wasm)
print(f"Saved {result.saved_bytes:,} B (-{result.saved_percent:.2f}%) in {result.elapsed_ms:.1f} ms")
```

### .NET / C# (NuGet)

```sh
dotnet add package BloodyWasmOptimizer
```

```csharp
using BloodyWasmOptimizer;

using var optimizer = new WasmOptimizer();
var result = optimizer.Optimize(File.ReadAllBytes("app.wasm"), new OptimizeOptions
{
    Level = OptimizationLevel.Oz,
    Converge = true,
});

File.WriteAllBytes("app.opt.wasm", result.Wasm);
Console.WriteLine($"Saved {result.SavedBytes:N0} B (-{result.SavedPercent:F2}%)");
```

### Native CLI (Homebrew)

```sh
brew install ilyasakin/tap/bloodywasm-optimizer
```

```sh
# Optimize for smallest binary size (-Oz) with fixed-point convergence
bloodywasm-optimizer input.wasm -Oz --converge -o output.wasm

# Strip debug & producers metadata, print pass-by-pass telemetry
bloodywasm-optimizer input.wasm -Os --strip-debug --strip-producers --print-passes -o output.wasm

# Inspect a binary and emit WAT preview as JSON
bloodywasm-optimizer input.wasm --inspect --wat --json
```

---

## Build from Source

Requires [Blood](https://blood-lang.org) `v0.0.25+`, Node.js 20+, and `wasm-ld`.

```sh
export PATH="$HOME/.blood/bin:$PATH"

# Typecheck, unit tests, and lint (0 findings)
blood check && blood test && blood lint

# Build release Native CLI + zero-import sub-1MB Wasm
./scripts/build.sh

# Run the Obsidian-and-Crimson Web Studio locally
python3 -m http.server 8080 --directory web
# Open http://localhost:8080/
```

---

## Verification Suites

```sh
# Zero-dependency JS/TS SDK tests (0 imports, trap recovery, determinism)
node sdk/js/test.mjs

# W3C WebAssembly 1.0 Spec Suite differential verification (Before === After)
node scripts/test-spec.mjs

# End-to-end verification across all 6 real-world Blood .wasm binaries + self-hosting
node scripts/test-e2e.mjs

# Head-to-head benchmark vs Binaryen wasm-opt
node scripts/bench-vs-binaryen.mjs
```

---

## License

[MIT License](LICENSE) © 2026 İlyas Akın
