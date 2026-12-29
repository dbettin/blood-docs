<p align="center">
  <img src="docs/assets/banner.jpg" alt="Bloodpack — React Native Bundler in 100% Pure Blood" width="100%" />
</p>

<p align="center">
  <strong>English</strong> ·
  <a href="README.ko.md">한국어</a> ·
  <a href="README.zh-CN.md">简体中文</a> ·
  <a href="README.ja.md">日本語</a>
</p>

<p align="center">
  <strong>A standalone React Native bundler written in 100% pure <a href="https://blood-lang.org">Blood</a>.</strong><br/>
  No Node.js. No Babel. No SWC. No C/C++. No <code>unsafe</code>. No <code>extern</code>. Just one <strong>2.4 MB</strong> native binary.
</p>

<p align="center">
  <a href="https://github.com/ananjaemin/bloodpack/releases/tag/v0.1.0"><img src="https://img.shields.io/badge/release-v0.1.0-dc2626?style=flat-square" alt="Release v0.1.0" /></a>
  <img src="https://img.shields.io/badge/language-100%25%20Pure%20Blood-991b1b?style=flat-square" alt="100% Pure Blood" />
  <img src="https://img.shields.io/badge/binary-2.4%20MB-1e293b?style=flat-square" alt="2.4 MB Binary" />
  <img src="https://img.shields.io/badge/tests-366%20passing-16a34a?style=flat-square" alt="366 Tests Passing" />
  <img src="https://img.shields.io/badge/unsafe%20%2F%20C%20files-0-0f172a?style=flat-square" alt="Zero unsafe or C files" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-475569?style=flat-square" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="#benchmarks">Benchmarks</a> •
  <a href="#ecosystem-showdown-7-react-native-bundlers">7-Bundler Showdown</a> •
  <a href="#why-pure-blood">Why Pure Blood</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#quick-start">Quick Start</a> •
  <a href="#diagnostics">Diagnostics</a> •
  <a href="#current-limits--roadmap">Roadmap</a>
</p>

---

### At a Glance

| | |
|---|---|
| **Blazing Cold & Warm Builds** | **68.4 ms** no-cache cold & **7.5 ms** warm on RN 0.89.1 HelloWorld · **108 ms** cold / **8.9 ms** warm on Facebook RNTester · **162 ms** cold / **12.0 ms** warm on Expo 58 + Expo Router (**31×–114× faster than Metro**, **5.5×–7.5× cold / 45×–63× warm vs Rollipop (Rolldown)**, **15×–20× cold vs Re.Pack (Rspack + SWC)**) |
| **Live Fast Refresh Server** | On-demand multi-platform HTTP/1.1 + RFC 6455 WebSocket `/hot` (`HMRClient`) + `/symbolicate` with **36.1 ms** median edit → update latency over native macOS `FSEvents` |
| **Full RN & Expo Pipeline** | Resolver (`tsconfig.json` `paths`/`extends`, density-only `@2x`/`@3x` assets, `try/catch` optional `require`), TS/Flow/JSX/ESM→CJS transpiler, short-circuit DCE, pure-Blood local identifier mangler, `require.context`, Source Map v3 + Hermes `.hbc` composition |
| **Verified on Real Apps** | **366 / 366** workspace release tests (including real `hermesc`) + **12 / 12** unmodified real-app bundles (`HelloWorld`, `RNTesterApp`, Expo 58 `main`, iOS & Android, prod & dev) verified with `hermesc` and Node VM `AppRegistry` registration |

---

## Benchmarks

<p align="center">
  <img src="docs/assets/benchmarks.svg" alt="Bloodpack vs Rattlepack vs Metro — 3 Real Unmodified Apps (iOS, 5-run Median)" width="100%" />
</p>

Measured on **Apple M1 Max (10-core, macOS arm64)**, Node `v24.22.1`, Metro `0.88.2`, real `hermesc -O -g0 -emit-binary`. Every number below is a **5-run sequential median** with zero competing load. Every bundle from every tool compiled cleanly with `hermesc` (exit 0), and all 12 Bloodpack prod/dev bundles passed Node VM runtime `AppRegistry` registration with zero fatal errors.

### 1. HelloWorld (`@react-native-community/template@0.89.1`, ~512 prod modules)

| Metric (iOS / Android) | Bloodpack (Pure Blood) | Rattlepack (Node + Rust/SWC) | Metro `0.88.2` | Bloodpack Speedup |
|---|---:|---:|---:|---:|
| **Cold Prod** *(no cache)* | **68.4 / 69.6 ms** | — | — | — |
| **Cold Prod** *(cached)* | **77.3 / 75.3 ms** | 579.1 / 586.3 ms | 2,819.9 / 2,825.1 ms | **36×–38×** vs Metro · **7.5×–7.8×** vs Rattlepack |
| **Warm Cached Prod** | **7.5 / 7.3 ms** | 78.5 / 82.8 ms | 856.1 / 793.5 ms | **109×–114×** vs Metro · **10.5×–11.3×** vs Rattlepack |
| **1-File Edit Cached** (`App.tsx`) | **37.5 / 37.2 ms** | 139.8 / 139.6 ms | — | **3.7×–3.8×** vs Rattlepack |
| **Live HMR** (`App.tsx` → WS `/hot`) | **36.1 ms** *(29.7–45.4 ms)* | — | — | Native FSEvents + incremental rebuild |
| **Prod JS / gzip-9** (iOS) | **1.27 MB / 257 KB** | 727 KB / 210 KB | 1.73 MB / 295 KB | **26% smaller JS** than Metro |
| **Hermes `.hbc`** (iOS / Android) | **970 / 974 KB** | 879 / 882 KB | 934 / 937 KB | Within 4% of Metro |

### 2. Facebook RNTester (RN `0.89.1`, 778 iOS / 776 Android modules + 45 asset families)

| Metric (iOS / Android) | Bloodpack (Pure Blood) | Rattlepack (Node + Rust/SWC) | Metro `0.88.2` | Bloodpack Speedup |
|---|---:|---:|---:|---:|
| **Cold Prod** *(no cache)* | **97.6 / 96.2 ms** | — | — | — |
| **Cold Prod** *(cached)* | **108.0 / 107.4 ms** | 882.4 / 958.1 ms | 3,400.2 / 3,485.4 ms | **31.5×–32.5×** vs Metro · **8.2×–8.9×** vs Rattlepack |
| **Warm Cached Prod** | **8.9 / 8.8 ms** | 85.9 / 89.9 ms | 886.3 / 856.4 ms | **97×–100×** vs Metro · **9.7×–10.2×** vs Rattlepack |
| **1-File Edit Cached** (`RNTesterAppShared.js`) | **58.1 / 59.3 ms** | 198.1 / 196.1 ms | — | **3.3×–3.4×** vs Rattlepack |
| **Prod JS / gzip-9** (iOS) | **2.24 MB / 448 KB** | 1.48 MB / 382 KB | 3.27 MB / 506 KB | **31% smaller JS** than Metro |
| **Hermes `.hbc`** (iOS / Android) | **1.77 / 1.78 MB** | 1.66 / 1.65 MB | 1.73 / 1.73 MB | Within 3% of Metro |

### 3. Expo 58 + Expo Router (`expo-template-default@58.0.41`, 1,570 iOS / 1,675 Android modules + 20–23 assets)

| Metric (iOS / Android) | Bloodpack (Pure Blood) | Rattlepack (standalone) | Expo Metro (`export:embed`) | Bloodpack Speedup |
|---|---:|---:|---:|---:|
| **Cold Prod** *(no cache)* | **147.3 / 157.0 ms** | — | — | — |
| **Cold Prod** *(cached)* | **161.8 / 175.1 ms** | 2,366.8 / 2,349.8 ms | 12,398.6 / 12,496.3 ms | **71×–77×** vs Expo Metro · **13.4×–14.6×** vs Rattlepack |
| **Warm Cached Prod** | **12.0 / 12.4 ms** | 289.1 / 360.1 ms | 1,318.3 / 1,391.9 ms | **110×–112×** vs Expo Metro · **24×–29×** vs Rattlepack |
| **1-File Edit Cached** (`src/app/index.tsx`) | **100.7 / 114.0 ms** | 633.3 / 693.2 ms | — | **6.1×–6.3×** vs Rattlepack |
| **Prod JS / gzip-9** (iOS) | **3.17 MB / 627 KB** | 2.23 MB / 604 KB | 2.46 MB / 573 KB | Routes (`_layout`, `explore`, `index`) via `require.context` |
| **Hermes `.hbc`** (iOS / Android) | **2.58 / 2.79 MB** | 2.84 / 3.03 MB | 2.99 / 3.19 MB | **13%–14% smaller `.hbc` than Metro** · **8%–9% smaller than Rattlepack** |

---

### Ecosystem Showdown: 7 React Native Bundlers

Head-to-head comparison against the fastest & most widely used React Native bundlers in today's ecosystem on the same **`@react-native-community/template@0.89.1`** app (5-run Latin-square rotated interleaved medians, iOS / Android prod, Apple M1 Max). Every single bundler passed `hermesc -O -g0` and Node VM `AppRegistry` (`HelloWorld`) verification.

| Bundler | Engine | Cold *(no cache)* | Cold *(cached)* | Warm *(cached)* | JS / gzip (iOS) | Hermes `.hbc` (iOS) | Bloodpack Speedup *(Cold / Warm)* |
|---|---|---:|---:|---:|---:|---:|---|
| **Bloodpack** | **100% Pure Blood** | **95.9 / 79.8 ms** | **114.6 / 86.9 ms** | **11.9 / 7.9 ms** | 1.27 MB / 257 KB | **970 KB** | **baseline (1×)** |
| **Rollipop `1.0.0-beta.6`** | Rust (**Rolldown**) | 597.3 / 606.9 ms | 634.4 / 652.2 ms | 538.4 / 501.1 ms | 716 KB / 193 KB | 912 KB | **5.5×–7.5×** cold · **45×–63×** warm |
| **Rattlepack `0.8.0-alpha.0`** | Node + Rust/SWC | — | 769.2 / 739.1 ms | 104.0 / 90.1 ms | 727 KB / 210 KB | 879 KB | **6.7×–8.5×** cold · **8.7×–11.4×** warm |
| **Re.Pack `5.5.1` *(SWC minifier)*** | Rust (**Rspack `2.3.7`** + SWC) | 1,795.4 / 1,778.6 ms | 1,747.6 / 1,765.2 ms | 538.6 / 497.3 ms | 878 KB / 225 KB | 1,019 KB | **15×–20×** cold · **45×–63×** warm |
| **`react-native-esbuild` `0.6.0`** *(patched)* | Go (**esbuild `0.28.2`**) | 2,084.2 / 1,725.5 ms | — | — | 707 KB / 207 KB | 1,032 KB | **22×** no-cache cold |
| **Metro `0.88.2`** | Node + Babel (RN default) | — | 3,796.6 / 3,423.4 ms | 756.8 / 666.4 ms | 1.73 MB / 295 KB | 934 KB | **33×–39×** cold · **64×–84×** warm |
| **Re.Pack `5.5.1` *(default Terser)*** | Rust (**Rspack `2.3.7`** + Terser) | 3,930.2 / 3,717.8 ms | 4,382.4 / 3,712.7 ms | 2,637.0 / 2,622.6 ms | 885 KB / 226 KB | 1,026 KB | **38×–43×** cold · **222×–332×** warm |

> Bloodpack's Hermes `.hbc` (**970 KB**) is smaller than both **Re.Pack + Rspack** (1,019–1,026 KB) and **`react-native-esbuild`** (1,032 KB), while running **5.5×–7.5× faster cold** and **45×–63× faster warm** than Rust Rolldown-based **Rollipop**.

<details>
<summary><strong>Methodology & Honest Notes</strong></summary>

- **3-App benchmarks (sections 1–3)** ran sequentially on an idle M1 Max (`68.4 ms` Bloodpack no-cache / `7.5 ms` warm). **The 7-bundler showdown** ran in a 5-round Latin-square rotated loop under concurrent machine load (`loadavg ~30–36`), so all 7 bundlers experienced identical contention and relative ratios are apples-to-apples.
- **CLI invocation**: Bloodpack and Rattlepack run directly; Rollipop runs its own CLI; Metro, Re.Pack, and `react-native-esbuild` run through the React Native CLI. No source maps, asset copy, or Hermes compilation were included inside timed build intervals.
- **Tool-specific notes**:
  - `react-native-esbuild@0.6.0` fails out of the box on RN 0.89.1 (`rn-get-polyfills`, `@react-native/assets-registry`, and modern Flow syntax); our benchmark patched those shims and replaced its Flow loader with `flow-parser` so it could build and pass `hermesc` + `HelloWorld` registration. It does not expose a persistent disk cache mode.
  - `@callstack/repack@5.5.1` + `@rspack/core@2.3.7` was tested both with its default Terser minifier and tuned with Rspack's native SWC minifier (`enablePackageExports: true`, `ajv@8`), using a test double for its native `ScriptManager` TurboModule during Node VM registration verification.
  - All Bloodpack and Rattlepack Expo 58 runs use standalone JS/TS/Flow transforms without custom Babel plugins (`react-native-reanimated` worklets require Babel on device; see *Current Limits*). `expo export:embed` also generates Expo Router's static route manifest alongside Metro.
- **Output size**: Bloodpack's pure-Blood minifier combines whitespace/comment compaction, short-circuit boolean & constant-branch DCE (`__DEV__`, `Platform.OS`, `process.env.NODE_ENV`), dead-branch dependency pruning, and conservative module-level local identifier mangling (~11% JS reduction at ~3 ms overhead). Because Hermes bytecode already strips local variable names, `.hbc` size is driven primarily by dead-code elimination rather than identifier length.
- Reproduce HelloWorld benchmarks locally with [`bench/rn89.mjs`](bench/rn89.mjs):
  ```sh
  blood build app --release --opt 3 --lto thin -o ./bloodpack
  node bench/rn89.mjs --bin ./bloodpack --runs 5
  ```

</details>

---

## Why Pure Blood?

Most fast JS bundlers either embed a Node.js orchestration layer or link C/Rust FFI bridges. Bloodpack is an experiment in pushing a **single-language, capability-checked systems compiler** all the way through a real React Native toolchain:

1. **Compiler-Enforced Pure Passes (`caps: []`)**: All four core compiler & graph packages (`pkg/graph`, `pkg/extract`, `pkg/sourcemap`, `pkg/transform`) declare empty algebraic capabilities (`caps: []`). The Blood compiler statically forbids any filesystem, network, clock, or FFI call inside them — letting `app` safely fan out extraction, transpilation, and source map encoding across all CPU cores via `std.tasks.PoolTasks` with **byte-for-byte identical output** between parallel and serial builds.
2. **Verified Single-File Binary Snapshot Cache**: Every cached build writes two compact binary files (`snap-*` + `mods-*`) tracking exact file stats, symlink targets, and observed directory listings. When nothing changed, Bloodpack verifies the entire project graph in **7–12 ms** and emits the bundle without parsing a single JS file.
3. **Zero Runtime Dependencies**: The entire bundler, transpiler, watcher, HTTP/WebSocket HMR server, and diagnostic suite compiles with Thin LTO into a single **2.4 MB** executable.

---

## Architecture

```mermaid
flowchart LR
    CLI["app (bloodpack CLI)<br/>PoolTasks Wave BFS + Binary Cache + Diag"]
    RES["pkg/resolver<br/>Node/RN/Metro + tsconfig paths"]
    EXT["pkg/extract [caps: []]<br/>JS/TS/Flow import, optional & context lexer"]
    TRN["pkg/transform [caps: []]<br/>TS/Flow/JSX/ESM + Fast Refresh + DCE + Mangle"]
    BND["pkg/bundle<br/>Metro Prelude + Assets + NFA Context + hermesc"]
    MAP["pkg/sourcemap [caps: []]<br/>VLQ v3 + Hermes Compose + Symbolicate"]
    GRP["pkg/graph [caps: []]<br/>Kosaraju SCC + Reverse Invalidation"]
    WTC["pkg/watch<br/>Native FSEvents + Unix Socket Daemon"]
    HMR["pkg/hmr<br/>HTTP/1.1 + RFC 6455 WS /hot + On-Demand"]

    CLI --> RES
    CLI --> EXT
    CLI --> TRN
    CLI --> BND
    CLI --> MAP
    CLI --> GRP
    CLI --> WTC
    CLI --> HMR
    BND --> GRP
    HMR --> MAP
```

<details>
<summary><strong>9-Package Workspace Breakdown</strong></summary>

| Package | Namespace | Caps | Responsibilities |
|---|---|---|---|
| [`pkg/graph`](pkg/graph) | `bp_graph` | `[]` | Kosaraju SCC cycle detection, deterministic DFS bundle ordering, reverse transitive invalidation |
| [`pkg/extract`](pkg/extract) | `bp_extract` | `[]` | Single-pass lexer for static/dynamic `import`, `require`, `try/catch` optional `require`, `require.resolveWeak`, `require.context` |
| [`pkg/sourcemap`](pkg/sourcemap) | `bp_sourcemap` | `[]` | Base64-VLQ, Source Map v3 & indexed `sections`, Hermes bytecode map composition, `/symbolicate` + code frames |
| [`pkg/transform`](pkg/transform) | `bp_transform` | `[]` | Line-preserving TypeScript (`satisfies`, instantiation expressions, angle-bracket casts, `readonly #field`), Flow (`component(...)`, `interface {}`, `match`, chained class-field arrow types), JSX/TSX, ESM→Metro CJS, React Fast Refresh (`$RefreshReg$`/`$RefreshSig$`), `env_defines`, short-circuit DCE, compactor & pure-Blood local identifier mangler |
| [`pkg/resolver`](pkg/resolver) | `bp_resolver` | `Fs` | Package `exports`/`imports`, platform extensions (`.ios.tsx`, `.native.js`), `tsconfig.json`/`jsconfig.json` (`paths`, `baseUrl`, `extends`, `${configDir}`, JSONC) |
| [`pkg/bundle`](pkg/bundle) | `bp_bundle` | `Fs, Process, Random` | Metro runtime prelude (`__d`/`__r`/`__s`/`__accept`), RN polyfills + `InitializeCore`, density-only (`@2x`/`@3x`) & multi-scale asset metadata + iOS/Android copy, ReDoS-safe Thompson NFA regex `require.context` builder, `DiskCache`, `hermesc` |
| [`pkg/watch`](pkg/watch) | `bp_watch` | `Fs, Libc, Net` | O(1)-root native macOS `FSEvents` watcher + exclusive-locked Unix socket delta daemon |
| [`pkg/hmr`](pkg/hmr) | `bp_hmr` | `Fs, Net, Clock, Crypto` | Single-thread non-blocking HTTP/1.1 + RFC 6455 WebSocket server, standard RN `HMRClient` `/hot` protocol, `/symbolicate`, on-demand multi-platform serving, strict `Host`/`Origin`/`Sec-Fetch-Site` checks |
| [`app`](app) | `bloodpack` | `Host, Libc, Tasks` | Full CLI (`bundle`, `serve`, `doctor`, `trace`, `cycles`, `impact`, plus Rattlepack-compatible plumbing), verified binary snapshot + module disk cache |

</details>

---

## Quick Start

### Option 1: Pre-built Binary (macOS Apple Silicon)

Download the standalone `2.4 MB` binary from [Releases](https://github.com/ananjaemin/bloodpack/releases/tag/v0.1.0):

```sh
curl -fsSL https://github.com/ananjaemin/bloodpack/releases/download/v0.1.0/bloodpack-darwin-arm64 -o bloodpack
chmod +x bloodpack
./bloodpack doctor /path/to/your-rn-app
```

### Option 2: Build from Source

Requires the [Blood](https://blood-lang.org) toolchain (`v0.0.23+`):

```sh
export SDKROOT="$(xcrun --sdk macosx --show-sdk-path)"

blood check
blood test --release
blood build app --release --opt 3 --lto thin -o ./bloodpack
```

### Option 3: Drop-in React Native CLI (`react-native.config.js`)

Wire Bloodpack directly into `npx react-native bundle`, `npx react-native start`, Xcode, and Gradle using the thin adapter in [`adapters/react-native/commands.cjs`](adapters/react-native/commands.cjs) (kept outside `app/` & `pkg/` so the core stays 100% pure Blood):

```js
// react-native.config.js
module.exports = {
  commands: require('/path/to/bloodpack/adapters/react-native/commands.cjs'),
};
```

> Set `BLOODPACK_BIN=/path/to/bloodpack` if the binary is not on your `PATH`.

### Bundle & Serve

```sh
# Production iOS bundle compiled directly to Hermes .hbc + composed Source Map v3
./bloodpack bundle index.js \
  --root /path/to/rn-app \
  --platform ios \
  --prod \
  --hermes \
  --cache-dir ./.bloodpack-cache \
  --out ./dist/main.jsbundle.hbc \
  --sourcemap-out ./dist/main.jsbundle.hbc.map \
  --assets-dest ./dist/assets

# Live dev server: serves iOS & Android on demand + React Fast Refresh on /hot
./bloodpack serve --root /path/to/rn-app --entry index.js --port 8081
```

<details>
<summary><strong>All CLI Flags & Low-Level Plumbing Commands</strong></summary>

- **`bundle` flags**: `--root DIR`, `--platform ios|android`, `--dev` / `--prod`, `--minify` / `--no-minify` (defaults to `!dev`), `--jsx classic|automatic`, `--fast-refresh`, `--no-polyfills`, `--no-parallel`, `--out FILE`, `--sourcemap-out FILE`, `--sourcemap-url URL`, `--assets-dest DIR`, `--hermes`, `--hermesc PATH`, `--cache-dir DIR`.
- **`serve` flags**: `--root DIR`, `--host ADDR`, `--lan`, `--port N`, `--entry FILE`, `--platform ios|android`, `--jsx classic|automatic`, `--no-fast-refresh`, `--no-polyfills`, `--no-parallel`, `--cache-dir DIR`.
  - Serves `/index.js.bundle?platform=ios|android`, `/hot` (`HMRClient` WebSocket), `/rattle-hot`, `POST /symbolicate`, `/status`, `/assets/...`, and automatically reloads `.env*` & `tsconfig.json`.
- **Plumbing commands** (Rattlepack-compatible): `resolve`, `batch`, `stream`, `observe`, `watch-stream`, `graph-core`, `link`, `check`, `extract`, `watch`, `daemon`.

</details>

---

## Diagnostics

Bloodpack ships with four built-in graph & environment diagnostics that work **even when a build is broken** (all support `--json`):

```sh
# 1. Project health check (RN/Expo detection, tsconfig rules, .env keys without values, hermesc, watcher)
./bloodpack doctor /path/to/rn-app

# 2. Shortest import chain from entry to any target file or package
./bloodpack trace index.js FlatList --root /path/to/rn-app --platform ios

# 3. Circular dependency cycles via Kosaraju SCC
./bloodpack cycles index.js --root /path/to/rn-app --platform ios

# 4. Every module transitively impacted by editing one or more files
./bloodpack impact index.js App.tsx --root /path/to/rn-app --platform ios
```

```text
$ ./bloodpack doctor /path/to/expo-app
root:     /path/to/expo-app
stack:    React Native, Expo, Expo Router
tsconfig: tsconfig.json (2 path rules)
env:      NODE_ENV, EXPO_OS, EXPO_ROUTER_APP_ROOT (0 secrets leaked)
hermesc:  ok
watcher:  ok (FSEvents)
```

---

## Current Limits & Roadmap

- **Babel/plugin transforms**: Custom Babel plugins (e.g., `react-native-reanimated` worklets, NativeWind) are not implemented yet.
- **Full-scope AST mangling**: `pkg/transform/mangle.blood` uses conservative module-level lexical mangling (skipping modules with `eval`/`with` and preserving inferred function/class names). Full per-scope AST renaming and expression compression can further shrink raw JS size.
- **OS backends**: Native filesystem watching (`pkg/watch`) currently targets macOS `FSEvents`; Linux (`inotify`) and Windows (`ReadDirectoryChangesW`) backends are planned.
- **Monorepo symlinks**: On-demand `serve` rejects entrypoints whose resolved realpath escapes `--root` by default.

---

## Credits & License

Built with [Blood](https://blood-lang.org) and inspired by Rattlepack and Metro. Released under the [MIT License](LICENSE).
