# QR2953

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-0ea5e9)](https://aadct.github.io/qr2953/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**[▶ Live Interactive Demo (GitHub Pages)](https://aadct.github.io/qr2953/)** — runs completely offline with zero network requests; embeds all 6 compiled `.wasm` engines (`Blood vm_only`, `Blood qrvm gz9`, `Zig + BrkAllocator`, `Rust + dlmalloc`, `Rust static`, `Zig static`), live 64×64 renderer, hex bytecode editor + disassembler, SHA-256 verification, `.wasm` download, and QR v40-L images.

![QR2953 benchmark summary](docs/qr2953_bench.png)

An honest, reproducible WebAssembly size and speed experiment targeting the **2,953-byte** binary capacity limit of a single **QR Code v40-L** (177×177 modules, 8-bit byte mode, ECC L).

Same pure 20-opcode deterministic 32-bit stack VM (`qrvm` + IEEE CRC-32 + 3 built-in visual bytecode presets) compiled to freestanding `wasm32-unknown-unknown` (**0 imports**) in:

- **Blood `0.0.25`** (`--emit cdylib --opt z|s|3 --lto full`, store vintage `#e480e909`)
- **Rust `1.101.0`** (`#![no_std]`, both static-scratch **and** `dlmalloc 0.2.14`)
- **Zig `0.17.1`** (`-target wasm32-freestanding -fno-entry -rdynamic -fstrip`, both static-scratch **and** `std.heap.wasm_allocator` / `BrkAllocator`)

Optimized with **`wasm-opt 120 -Oz --all-features --converge`**, validated with `wasm-validate --enable-all`, and benchmarked in **Node `v22.22.1`**.

## Honest Headline Findings

1. **Apples-to-apples WITH real heap allocators (`qrvm`, 7 user exports + alloc/free, 0 imports):**
   - **Zig `0.17.1` (`std.heap.wasm_allocator` / `BrkAllocator`, `-OReleaseSmall -fstrip`)**: `2,425 B` raw → **`2,194 B`** `oz` (fits raw QR v40-L, 759 B headroom). Note: `BrkAllocator` is a minimal bump + power-of-two size-class freelist (non-coalescing).
   - **Blood `0.0.25` (built-in `blood_alloc`/`blood_free` + trap firewall, `--opt z --lto full`)**: `5,096 B` raw → **`4,459 B`** `oz` (**33.7% smaller than Rust+`dlmalloc` oz**, **23.3% smaller gzip-9**, **23.2% smaller brotli-11**). Over raw 2,953 B by `+1,506 B`; fits when **gzip-9 wrapped (`2,433 B`)**. (`--opt s --lto full` is `4,455 B` `oz`.)
   - **Rust `1.101.0` (`no_std` + `dlmalloc 0.2.14`, the same allocator family as Rust `std` on `wasm32`)**: `7,931 B` raw → **`6,726 B`** `oz` (`3,173 B` gzip-9, **`2,953 B`** brotli-11 — 0 bytes headroom). Note: `dlmalloc` is a full coalescing general-purpose allocator.
2. **Without a heap allocator (static 8 KB scratch buffer on Rust/Zig):**
   - **Zig `0.17.1` (`-OReleaseSmall -fstrip`)**: `1,850 B` raw → **`1,678 B`** `oz` (fits raw QR v40-L).
   - **Rust `1.101.0` (`opt-level="z"`)**: `2,071 B` raw → **`1,797 B`** `oz` (fits raw QR v40-L).
   - **Zig `0.17.1` (`-OReleaseFast -fstrip`)**: `2,216 B` raw → **`2,128 B`** `oz` (fits raw QR v40-L — see methodology fix below!).
3. **Single-export VM (`vm_only`, 1 user export `vm_exec`):**
   - **Blood `0.0.25` (stock `blood build`)**: **`2,934 B` raw / `2,621 B` `oz`** — fits raw, unmodified inside a single QR v40-L (332 B headroom after `wasm-opt -Oz`).
   - **Blood `0.0.25` (`wasm-metadce` keeping only `memory` + `vm_exec`)**: **`1,167 B`** `oz` (`672 B` gz9, `639 B` br11), dropping `1,454 B` of unused allocator/trap exports.
   - **Rust `1.101.0`**: `1,034 B` raw / **`915 B`** `oz`.
   - **Zig `0.17.1`**: `929 B` raw / **`872 B`** `oz`.
4. **Can Blood shrink further without cheating?**
   - `wasm-strip` saves **`0 B`** on all size-mode raw `.wasm` outputs (no custom/debug sections).
   - `--opt s --lto full` shaves only **4 B** (`4,459 B` → `4,455 B` `oz`). `--lto off` is rejected on Wasm release builds (`WebAssembly release builds require LTO`).
   - `BLOOD_CPU=-mno-simd128` is **+28 B larger** (`4,487 B` `oz`) because default SIMD128 uses `v128.load`/`v128.store` for compact constant preset copies.
   - Post-processing `qrvm_blood.oz.wasm` with Binaryen `wasm-metadce` (keeping only `memory` + 7 user exports) drops `blood_alloc` (~644 B) to reach **`3,708 B`** (`2,005 B` gz9), **not** under `2,953 B`, because `render_preset` and `preset_copy` still reference `blood_free` (~612 B) to clear any heap-allocated `last_trap_msg_ptr` buffer left from an earlier trapped call.
5. **Speed (`Node v22.22.1`, median of 25 runs after 5 warmups):**
   - At `-O3` / `ReleaseFast`, **Blood is effectively tied (and slightly faster on P1/P2)** with Rust and Zig (both static-scratch and allocator builds).
   - At `-Oz` / `ReleaseSmall`, Rust and Zig are slightly faster on the VM pixel loops (`~3.1–6.2 ms` vs. Blood `4.1–6.6 ms`); bitwise CRC-32 ties at `~7.3–7.4 ms` (`~3.1–3.2 ms` at `-O3`).

## Methodology Fix (Audit Log)

- **Zig `-fstrip` bug fixed:** The initial revision omitted `-fstrip` on `zig build-exe`, causing `-OReleaseFast` to keep ~10.4 KB of DWARF debug sections (`12,627 B` raw / `10,996 B` `oz` because Binaryen 120 could not strip `DW_LNE_define_file`). With `-fstrip`, `zig_qrvm_fast` is **`2,216 B` raw / `2,128 B` `oz`**, and `zig_alloc_fast` is **`2,839 B` raw / `2,694 B` `oz`**.
- **Allocator parity test added:** All three allocator-equipped variants (`blood_alloc`/`blood_free`, `rust_alloc`/`rust_free` via `dlmalloc 0.2.14`, `zig_alloc`/`zig_free` via `std.heap.wasm_allocator`) are sanity-tested for alignment (16/32 B), non-overlap, read/write integrity, `free`, and re-allocation reuse.

## Full Size Table (bytes; QR v40-L binary limit = 2,953 B)

| Variant | Allocator | Raw | `wasm-opt -Oz` | `gzip -9` (oz) | `brotli -q 11` (oz) | i/e | Raw `oz` ≤ 2,953? |
| --- | --- | ---: | ---: | ---: | ---: | :---: | :---: |
| `blood_qrvm_oz_flag` | `blood_alloc` | 5,096 | **4,459** | 2,433 | 2,268 | 0/12 | NO (+1,506 B) |
| `blood_qrvm_opts` | `blood_alloc` | 5,102 | **4,455** | 2,451 | 2,289 | 0/12 | NO (+1,502 B) |
| `blood_qrvm_nosimd` | `blood_alloc` | 5,126 | **4,487** | 2,435 | 2,271 | 0/12 | NO (+1,534 B) |
| `blood_qrvm_metadce` | `stripped*` | — | **3,708** | 2,005 | 1,858 | 0/8 | NO (+755 B) |
| `rust_qrvm_z` | `static_8k` | 2,071 | **1,797** | 1,051 | 995 | 0/9 | **YES** |
| `zig_qrvm_small` | `static_8k` | 1,850 | **1,678** | 959 | 908 | 0/10 | **YES** |
| `rust_qrvm_dlmalloc` | `dlmalloc` | 7,931 | **6,726** | 3,173 | 2,953 | 0/10 | NO (+3,773 B) |
| `zig_qrvm_wasmalloc` | `BrkAllocator` | 2,425 | **2,194** | 1,224 | 1,161 | 0/11 | **YES** |
| `blood_qrvm_fast` | `blood_alloc` | 6,006 | **5,377** | 2,722 | 2,470 | 0/12 | NO (+2,424 B) |
| `rust_qrvm_fast` | `static_8k` | 2,326 | **2,109** | 1,131 | 1,069 | 0/9 | **YES** |
| `zig_qrvm_fast` | `static_8k` | 2,216 | **2,128** | 1,116 | 1,055 | 0/10 | **YES** |
| `rust_alloc_fast` | `dlmalloc` | 11,352 | **10,086** | 4,169 | 3,592 | 0/10 | NO (+7,133 B) |
| `zig_alloc_fast` | `BrkAllocator` | 2,839 | **2,694** | 1,399 | 1,307 | 0/11 | **YES** |
| `blood_vm_only` | `blood_alloc` | 2,934 | **2,621** | 1,469 | 1,414 | 0/6 | **YES** |
| `blood_vm_metadce` | `stripped*` | — | **1,167** | 672 | 639 | 0/2 | **YES** |
| `rust_vm_only` | `static_256` | 1,034 | **915** | 533 | 512 | 0/3 | **YES** |
| `zig_vm_only` | `static_256` | 929 | **872** | 500 | 479 | 0/4 | **YES** |
| `blood_floor` | `blood_alloc` | 1,853 | **1,616** | 1,002 | 960 | 0/6 | **YES** |
| `rust_floor` | `none` | 58 | **58** | 78 | 60 | 0/2 | **YES** |
| `zig_floor` | `none` | 94 | **87** | 103 | 77 | 0/3 | **YES** |
| `rust_dlmalloc_floor` | `dlmalloc` | 5,966 | **5,023** | 2,265 | 2,083 | 0/4 | NO (+2,070 B) |
| `zig_wasmalloc_floor` | `BrkAllocator` | 705 | **637** | 423 | 397 | 0/5 | **YES** |

*`stripped*` = post-processed with standard Binaryen `wasm-metadce` keeping only `memory` + user exports (no source edits).*

## Speed Table (Node `v22.22.1`, median ms, warmup=5, runs=25)

| Variant | Preset 0 (16f) | Preset 1 `JZ` (16f) | Preset 2 Plasma (16f) | CRC-32 (4 KB × 200) |
| --- | ---: | ---: | ---: | ---: |
| `blood_z` | 4.286 | 4.137 | 6.631 | 7.347 |
| `blood_z_raw` | 4.115 | 3.884 | 6.332 | 7.340 |
| `rust_z` | 3.316 | 3.099 | 5.356 | 7.366 |
| `zig_small` | 4.099 | 3.414 | 6.187 | 7.438 |
| `rust_dlmalloc_z` | 3.497 | 3.089 | 5.512 | 7.376 |
| `zig_wasmalloc_s` | 3.493 | 3.140 | 6.003 | 7.371 |
| `blood_fast_raw` | 2.808 | 2.652 | 5.011 | 3.167 |
| `rust_fast_raw` | 2.830 | 2.954 | 5.655 | 3.166 |
| `zig_fast_raw` | 2.798 | 2.908 | 5.407 | 3.105 |
| `rust_dlmalloc_fast` | 3.037 | 2.859 | 5.686 | 3.149 |
| `zig_wasmalloc_fast` | 2.938 | 2.729 | 5.373 | 3.152 |

`vm_only` (16,384 JS→Wasm `vm_exec` calls, Preset 2 × 4 frames):
- `blood_vm_only`: **1.478 ms**
- `blood_vm_metadce`: **1.500 ms**
- `rust_vm_only`: **1.376 ms**
- `zig_vm_only`: **1.406 ms**

All 13 `qrvm` builds and 4 `vm_only` builds produce bit-for-bit identical outputs and benchmark XOR sinks.

## QR v40-L Round-Trip Verification (`qrencode -8` → `zxing-cpp` → SHA-256 → Node)

| QR Image | Encoding | QR Payload | Wasm Size | SHA-256 (decoded `.wasm`) | Node Exec |
| --- | --- | ---: | ---: | --- | --- |
| `dist/qr/qr2953_blood_vm.png` | **raw** | 2,621 B | 2,621 B | `3fefa3b65da22fe15c4c860369bd9f286eb73cb1fe506e2aba79acf59840e252` | `loop_sum=15` OK |
| `dist/qr/qr2953_blood_full_gz.png` | **gzip-9** | 2,433 B | 4,459 B | `456471dcdc80cd9a6dcddc7ffbc67de2f0e240059c977137677c2d2f8c278c22` | 3 presets OK |
| `dist/qr/qr2953_zig_alloc.png` | **raw** | 2,194 B | 2,194 B | `c6d4e3feb34629beab537ce326740fbe061b058096ebfe086c3b7931cae5c18f` | 3 presets OK |
| `dist/qr/qr2953_rust_full.png` | **raw** | 1,797 B | 1,797 B | `a4379b161b5ede76350149b6d0b2e98ab39a73bba221a2b252432dacc5decd42` | 3 presets OK |
| `dist/qr/qr2953_zig_full.png` | **raw** | 1,678 B | 1,678 B | `ac1fab406fd9ff3c21a4ec286f45321851a540c7205ee52ddaff28057c4cf9f9` | 3 presets OK |

## Reproduce

```bash
./bench.sh
./make_qr.sh
node ./build_demo.mjs
python3 ./make_chart.py
```

Open [`docs/index.html`](docs/index.html) (published via GitHub Pages at [aadct.github.io/qr2953](https://aadct.github.io/qr2953/)) or `web/index.html` offline in any desktop or mobile browser (zero network requests): embeds all 6 compiled Wasm engines (`Blood vm_only`, `Blood qrvm gz9`, `Zig + BrkAllocator`, `Rust + dlmalloc`, `Rust static`, `Zig static`), live 64×64 renderer, custom hex bytecode editor + disassembler + opcode reference, SHA-256 copy + `.wasm` download, full size/speed tables, and QR v40-L images. Set `OUT_PNG=/path/to/file.png` when running `make_chart.py` to also write a copy outside `dist/qr2953_bench.png`.

## Pre-alpha Notes (Blood `0.0.25`)

- Blood is pre-alpha (`0.0.25`): no backwards-compatibility guarantees before 1.0.
- `ld_flags: ["--export-memory"]` under `Ffi.common` breaks native `blood test` (passed to `clang-21`); `blood build --target wasm32-unknown-unknown --emit cdylib` already exports `memory` without it.
- Overflow checks stay on in release builds; `@overflow(wrap)` is applied explicitly in `qrvm.blood` and `vm_only.blood` to match Rust `wrapping_*` and Zig `+%`/`-%`/`*%`.

## License

MIT (`LICENSE`).
