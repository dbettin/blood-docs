# Sort Dashboard

[![Built with Blood](https://img.shields.io/badge/Built%20with-Blood%200.0.19-dc2626?style=flat-square)](https://github.com/anomalyco/blood)
[![Target](https://img.shields.io/badge/Target-WebAssembly%20(78%20KB)-654ff0?style=flat-square)](#build--run-locally)
[![Imports](https://img.shields.io/badge/Wasm%20Imports-0-22c55e?style=flat-square)](#architecture)
[![Algorithms](https://img.shields.io/badge/Algorithms-18-38bdf8?style=flat-square)](#included-algorithms)
[![Repository](https://img.shields.io/badge/GitHub-BanguDevClub%2Fsort--dashboard-181717?style=flat-square&logo=github)](https://github.com/BanguDevClub/sort-dashboard)

An interactive sorting algorithm visualizer and side-by-side comparator powered by [**Blood**](https://github.com/anomalyco/blood) compiled to **zero-import WebAssembly** (`wasm32-unknown-unknown`, **78 KB**), paired with a zero-dependency HTML/CSS/Canvas web UI.

Watch sorting algorithms animate in real time, race up to **four algorithms simultaneously** on the exact same dataset, step forward and backward one exact operation at a time, measure real **Blood WebAssembly execution time**, and explore each algorithm's **history, theory, and pseudocode** in an interactive modal.

> **Repository:** [https://github.com/BanguDevClub/sort-dashboard](https://github.com/BanguDevClub/sort-dashboard)

---

## Features

- **Pure Blood → WebAssembly Core (`78 KB`, `0` imports, `0` dependencies)**
  - All 18 sorting algorithms, reversible `SortStep` tracing, dataset generation, speed profiles, and algorithm metadata compile straight from Blood into `web/sort_dashboard.wasm` with `--opt 3`.
  - Runs anywhere with a browser — zero C dependencies, zero npm packages, zero bundler step.
  - Works natively for unit tests and statistical benchmarks via `blood test` and `blood bench`.
- **Single Visualizer & 2×2 Compare Race Mode**
  - **Single View:** Full-width high-DPI Canvas bar chart with semantic highlighting (unsorted, comparing, swapping/writing, pivot, sorted), value labels (`n <= 28`), progress bar, and keyboard shortcut hints.
  - **Compare (4) View:** Synchronized 4-lane race on the exact same dataset with quick presets:
    - *Classic vs Modern* (`Quick`, `Merge`, `Timsort`, `Bubble`)
    - *Language Runtimes* (`Timsort`, `Introsort`, `Dual-Pivot Quick`, `PDQSort`)
    - *Slow / Hall of Shame* (`Bubble`, `Cocktail`, `Stooge`, `Bogosort`)
    - Per-lane `<` / `>` cycling, dropdown selectors, and finish rank badges (`#1`–`#4`).
- **Live Metrics**
  - **Comparisons** (current vs total)
  - **Swaps / Writes** (current vs total)
  - **Auxiliary Space** (measured peak bytes + Big-O notation)
  - **Wasm Time** (real `performance.now()` timing of un-instrumented Blood Wasm `sd_bench_raw` loops)
- **Playback & Exact O(1) Stepping**
  - Play / Pause, Reset, **Step Forward**, and **Step Backward** (every `Write` stores `prev` for exact O(1) rewinding).
  - Speed slider (`1x` slow motion at ~280 ms/step up to `100x` turbo batching multiple steps per 16 ms frame, driven by Blood's `sd_speed_profile`).
  - Distributions: `Random`, `Nearly Sorted`, `Reversed`, `Few Unique`.
  - Sizes: `10`, `24`, `48`, `100`, `250`, `500`, `1000` elements.
- **Interactive Info Modal**
  - Click **More Info**, `?` in the sidebar, `Info` on any compare lane, or press `I` to view origin author/year, complexity chips (`Best`, `Average`, `Worst`, `Space`, `Stable`), and three tabs: **History & Overview**, **Theory & Mechanics**, and **Pseudocode** (with one-click copy).
  - Dismiss with `Esc`, Close button, or clicking the backdrop.
- **Dark & Light Themes** + direct clickable GitHub repository link.

---

## Included Algorithms (18)

| Category | Algorithms |
|---|---|
| **Classical (7)** | Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, Quick Sort (median-of-three), Heap Sort, Shell Sort (Knuth gaps) |
| **Language Stdlib (4)** | Timsort (Python/Java/Android style), Introsort (C++ `std::sort` style), Dual-Pivot Quick (Java `Arrays.sort` style), PDQSort (Go/Rust unstable lineage) |
| **Specialized (4)** | Counting Sort, Radix Sort (LSD base-10), Comb Sort (gap / 1.3), Cocktail Shaker Sort |
| **Slow on Purpose (3)** | Bogosort, Stooge Sort (`O(n^2.71)`), Slowsort (`O(n^(log n))` — "multiply and surrender") |

> Slow-on-purpose algorithms (and extreme cases) are safely capped at `5,000,000` animation trace steps (`CAPPED` badge displayed) with a lazily-grown Wasm buffer and bounded raw-timing sizes so the browser stays responsive.

---

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `Space` | Play / Pause |
| `←` / `→` | Step Backward / Step Forward |
| `R` | Reset current animation |
| `S` | Shuffle fresh dataset |
| `I` | Open Info Modal for active algorithm |
| `M` | Mute / unmute chiptune sound effects |
| `T` | Toggle Dark / Light theme |
| `Esc` | Close Info Modal |

---

## Build & Run Locally

### 1. Install Blood Toolchain

```bash
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh && sh install.sh
export PATH="$HOME/.blood/bin:$PATH"
blood --version
```

### 2. Build, Check, Lint & Test

```bash
# Clone the repo
git clone https://github.com/BanguDevClub/sort-dashboard.git
cd sort-dashboard

# Typecheck & ownership check (zero dependencies)
blood check

# Run soundness, style & dead-code lints (0 findings)
blood lint

# Run native correctness, reversibility, metadata & Wasm ABI tests
blood test --show-output

# Run statistical sorting benchmarks
blood bench

# Compile release WebAssembly module -> web/sort_dashboard.wasm (~78 KB)
./script/build.sh
```

### 3. Serve the Web App

Browsers require HTTP to fetch `.wasm` files (rather than `file://`):

```bash
./script/start.sh          # uses PORT=8080 by default; builds .wasm if missing
# or: PORT=3000 ./script/start.sh --build
```

Then open **http://localhost:8080**.

> **Deploy anywhere:** `web/` is a self-contained static directory (`index.html`, `styles.css`, `app.js`, `sort_dashboard.wasm`) ready for GitHub Pages, Cloudflare Pages, Netlify, or any static host.

---

## Architecture

```text
sort-dashboard/
├── package.blood        # Zero-dep Blood manifest (exports: sd_*)
├── src/
│   ├── sorts.blood      # 18 algorithms, reversible SortStep tracer, run_raw_sort kernels
│   ├── algo_info.blood  # History, theory, complexity, and pseudocode for all 18 algorithms
│   ├── state.blood      # Pure SortRunner (O(1) rewind), speed_profile, compare presets
│   ├── wasm_api.blood   # Zero-import @export WebAssembly ABI (`sd_*`)
│   └── sorts_tests.blood # Correctness, reversibility, metadata, Wasm ABI tests & bench_*
├── script/
│   ├── build.sh         # One-command release wasm32-unknown-unknown --emit cdylib build
│   └── start.sh         # Builds Wasm if missing and serves web/ over HTTP
├── web/
│   ├── index.html       # Accessible app shell, modal & GitHub link
│   ├── styles.css       # Dark/Light design tokens, layout & animations
│   ├── app.js           # Zero-dep Blood Wasm bridge, Canvas renderer, playback & compare UI
│   ├── audio.js         # Zero-dep 8-bit chiptune Web Audio synthesizer
│   └── sort_dashboard.wasm
├── README.md
└── AGENTS.md            # Guidelines & best practices for optimization and build time
```

### Wasm Export Contract (`sd_*`)

| Export | Purpose |
|---|---|
| `sd_algo_count() -> u32` | Returns `18`. |
| `sd_max_trace_steps() -> u32` | Returns `5000000` trace step cap. |
| `sd_dataset_gen(kind, size, seed_lo, seed_hi, mut out) -> u32` | Writes deterministic dataset into caller-allocated Wasm memory. |
| `sd_trace_into(algo, input, seed_lo, seed_hi, mut out_steps, mut out_meta) -> u32` | Packs reversible `SortStep` records (4 `u32` words each) + 8 summary words. |
| `sd_bench_raw(algo, input, seed_lo, seed_hi, iters) -> u32` | Runs un-instrumented Blood Wasm sorts for `performance.now()` timing. |
| `sd_speed_profile(speed, mut out)` | Maps speed slider (`1..100`) to `[steps_per_tick, interval_ms]`. |
| `sd_algo_meta(algo, mut out_nums, mut out_buf) -> u32` | Writes flags + 12 length-prefixed UTF-8 metadata fields straight from `algo_info.blood`. |
| `sd_is_sorted(input) -> u32` | Returns `1` if non-decreasing, else `0`. |

---

## Contributing

Issues and PRs are welcome at [https://github.com/BanguDevClub/sort-dashboard](https://github.com/BanguDevClub/sort-dashboard)!
Read [AGENTS.md](AGENTS.md) for Blood language rules, Wasm ABI best practices, optimization patterns, and build-time tips.

## License

MIT — built by [BanguDevClub](https://github.com/BanguDevClub) with [Blood](https://github.com/anomalyco/blood).
