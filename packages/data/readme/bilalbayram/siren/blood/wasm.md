# Siren

**Mermaid CLI, without Chromium.**  
Pure-Blood native CLI (**2.33 MiB**) and zero-import WebAssembly module (**631 KiB gzip**) that renders **23 Mermaid diagram families** to **SVG, PNG, and PDF** in milliseconds — zero browser, zero Puppeteer, zero Node runtime.

![Siren Benchmark Comparison](./assets/siren-benchmark-card.png)

---

## Why Siren?

Drawing 14 bytes of Mermaid text (`graph LR / A-->B`) with upstream `@mermaid-js/mermaid-cli` boots Node.js, Puppeteer, and a 291 MB headless Chromium binary — spending **~685 ms**, **135 MiB RAM**, and **913 MB on disk**.

**Siren** replaces the entire browser stack with a pure, deterministic Blood engine (`caps: []`, zero `unsafe`, zero external WASM host imports):

| Metric | Upstream `mmdc` (Chromium) | **Siren Native CLI** | **Siren WASM** | Improvement |
|---|---:|---:|---:|---:|
| **Disk footprint** | 913 MB (`node_modules` + Chromium) | **2.33 MiB** single binary | **631 KiB** gzip (`0` imports) | **392× smaller** |
| **12-diagram `README.md` (SVG)** | 1,973.1 ms (327 MiB RAM) | **6.75 ms** (4.6 MiB RAM) | batch CLI | **292× faster · 71× less RAM** |
| **Single `flowchart1.svg`** | 684.5 ms (135 MiB RAM) | **3.61 ms** (4.2 MiB RAM) | **0.115 ms** | **190× CLI · 5,931× WASM** |
| **Single `flowchart1.png`** | 698.0 ms (134 MiB RAM) | **7.26 ms** (6.1 MiB RAM) | **2.774 ms** | **96× CLI · 252× WASM** |
| **Single `flowchart1.pdf`** | 679.4 ms (134 MiB RAM) | **5.50 ms** (4.8 MiB RAM) | **0.762 ms** | **124× CLI · 892× WASM** |
| **Single `sequence.svg`** | 445.6 ms (122 MiB RAM) | **4.00 ms** (4.2 MiB RAM) | **0.100 ms** | **112× CLI · 4,464× WASM** |
| **Architecture + Iconify Logos** | 775.9 ms (214 MiB RAM) | **31.16 ms** (33.4 MiB RAM) | **0.170 ms** | **25× CLI · 4,574× WASM** |
| **1,000-render WASM endurance** | — | — | **73.23 ms** (13,655/s) | **Flat 4.75 → 4.75 MiB** |

<sub>Medians on AMD Ryzen 7 8745HS (16 cores, linux x64), blood 0.0.22 vs `@mermaid-js/mermaid-cli` (Node v26.13.0 + headless Chromium).</sub>

---

## Quick Start

### Native CLI (Drop-In `mmdc` Flags)

```sh
# Render a Mermaid file to SVG, PNG, or PDF
siren -i diagram.mmd -o diagram.svg
siren -i diagram.mmd -o diagram.png -b transparent -s 2
siren -i diagram.mmd -o diagram.pdf --pdf-paper-format A4

# Stdin -> Stdout (pipeline & SIGPIPE safe)
printf 'graph LR\n  A[Mermaid] --> B[Siren]\n' | siren -q -i - -o - -e svg

# Parallel Markdown extraction (12 diagrams in ~6.8 ms)
siren -i README.md -o README.rendered.md -a assets -e svg -j 4

# Iconify icon packs (e.g. AWS / brand logos)
siren -i architecture.mmd -o architecture.svg --iconPacks @iconify-json/logos
```

### WebAssembly (Browser, Cloudflare Workers, Deno, Bun, Node)

`siren.wasm` has **zero external host imports** (`WebAssembly.Module.imports(mod).length === 0`) and `siren-wasm-core.mjs` imports zero `node:*` built-ins.

```js
// Browser / Edge / Workers (zero Node dependencies)
import { SirenWasm } from "./blood/wasm/js/siren-wasm-core.mjs";

const engine = await SirenWasm.load("/siren.wasm");
const { data, width, height } = engine.render("graph LR\n  A --> B", "svg", {
  theme: "dark",
});
const svgText = new TextDecoder().decode(data);
```

```js
// Node.js drop-in replacement for @mermaid-js/mermaid-cli
import { renderMermaid, run } from "./blood/wasm/js/siren-wasm.mjs";

const { data } = await renderMermaid(null, "sequenceDiagram\n  Alice->>Bob: Hi", "png");
await run("README.md", "README.out.md", { quiet: true, outputFormat: "svg" });
```

### Docker (~10 MB Image, Zero Chromium)

```sh
docker build -t siren .
docker run --rm -v "$PWD:/data" siren -i diagram.mmd -o diagram.svg
# Also ships a drop-in `mmdc` symlink inside the container
```

---

## Supported Diagram Families (23)

`flowchart` / `graph` · `sequenceDiagram` · `stateDiagram` / `stateDiagram-v2` · `classDiagram` / `classDiagram-v2` · `erDiagram` · `gitGraph` · `pie` · `gantt` · `mindmap` (classic & `tidy-tree`) · `timeline` · `architecture-beta` · `radar-beta` · `treemap-beta` · `treeView-beta` · `usecase-beta` · `venn-beta` · `ishikawa-beta` · `swimlane-beta` · `zenuml` · `journey` · `quadrantChart` · `xychart-beta` · `sankey-beta`

---

## Architecture & Guarantees

- **Strict capability isolation:** `blood/core` declares `caps: []`, contains **zero `unsafe`** and **zero FFI**. Only the thin `blood/cli` shell holds OS capabilities.
- **Zero-import WebAssembly:** `WebAssembly.Module.imports(new WebAssembly.Module(wasmBytes))` is strictly `[]`.
- **Self-contained typography & rasters:** 1,060 embedded TrueType glyphs (ASCII, Latin Extended, Turkish, Greek, Cyrillic, Arabic + UAX #9 BiDi shaping, Japanese Kana, CJK) + optional WOFF2 subset + pure-Blood PNG/JPEG/WebP decoder for embedded `<img>` data URIs.
- **Fail-closed parsing:** Malformed Mermaid, YAML frontmatter, or JSON config inputs return structured errors (CLI exit `1`) — never traps, panics, or silent blank SVGs.
- **Mechanical ratchets:** `sh tools/kaizen-check` enforces zero lint warnings/advices, binary/WASM size caps, zero host imports, and live `SKILL.md` flag parity on every build.

---

## Building from Source

Requires the [Blood](https://blood-lang.org) compiler (`blood 0.0.22`):

```sh
# Typecheck, lint, unit + fuzz tests
blood check --all-errors
blood lint
blood test
blood test -k fuzz --fuzz 300

# Release builds
blood build blood/cli --release -o dist/siren
blood build blood/wasm --release --target wasm32-unknown-unknown --emit cdylib --opt z -o dist/siren.wasm

# Mechanical hygiene & monotonic ratchets
sh tools/kaizen-check
```

---

## License & Attribution

MIT License — see [LICENSE](./LICENSE) and [THIRD_PARTY_LICENSES.md](./THIRD_PARTY_LICENSES.md) (including upstream `@mermaid-js/mermaid-cli` test fixture attribution and embedded open-source font notices).
