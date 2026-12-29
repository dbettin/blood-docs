![bloodpdf](web/assets/banner.png)

[![Live Studio](https://img.shields.io/badge/Live%20Studio-ilyasakin.dev%2Fbloodpdf-e5192e?style=for-the-badge)](https://ilyasakin.dev/bloodpdf/)
[![Mirror](https://img.shields.io/badge/Live%20Studio-ilyasakin.github.io%2Fbloodpdf-991b1b?style=for-the-badge)](https://ilyasakin.github.io/bloodpdf/)
[![Chrome 159 Parity](https://img.shields.io/badge/Chrome%20159%20Parity-0.9983%20SSIM-2563eb?style=for-the-badge)](#chrome-159-11-visual-parity)
[![Wasm Imports](https://img.shields.io/badge/Wasm%20Host%20Imports-0-10b981?style=for-the-badge)](#security-model-caps---ssrf-impossible)
[![License: MIT](https://img.shields.io/badge/License-MIT-0f172a?style=for-the-badge)](LICENSE)

[![npm](https://img.shields.io/npm/v/bloodpdf?style=for-the-badge&logo=npm&color=cb3837)](https://www.npmjs.com/package/bloodpdf)
[![PyPI](https://img.shields.io/pypi/v/bloodpdf?style=for-the-badge&logo=pypi&logoColor=white&color=3775a9)](https://pypi.org/project/bloodpdf/)
[![NuGet](https://img.shields.io/nuget/v/BloodPdf?style=for-the-badge&logo=nuget&color=004880)](https://www.nuget.org/packages/BloodPdf)
[![Homebrew](https://img.shields.io/badge/Homebrew-ilyasakin%2Ftap%2Fbloodpdf-fbb040?style=for-the-badge&logo=homebrew&logoColor=white)](https://github.com/ilyasakin/homebrew-tap)
[![BloodPkg](https://img.shields.io/badge/BloodPkg-bloodpdf-b91c1c?style=for-the-badge)](https://bloodpkg.org/pkg/ilyasakin/bloodpdf/bloodpdf/)

> **Try it live in your browser:** **[ilyasakin.dev/bloodpdf](https://ilyasakin.dev/bloodpdf/)** · **[ilyasakin.github.io/bloodpdf](https://ilyasakin.github.io/bloodpdf/)** — Interactive zero-dependency HTML/CSS-to-PDF studio powered by `bloodpdf.wasm` (0 Wasm host imports) with live editing, **13 global production presets** (enterprise SaaS invoice, multi-page financial report, media lab, product catalog, telemetry sheet, resume, technical spec, boarding pass, multilingual UTF-8, Arabic/Persian RTL invoice, 14-script World Scripts specimen, and 50/100-page stress tests), and instant PDF 1.7 preview.

# bloodpdf v1.4.0

A **pure-Blood (`caps: []`) HTML5 + CSS3 Paged Media to PDF 1.7 rendering engine** with **zero `unsafe` blocks**, **zero C dependencies**, and **zero WebAssembly host imports** — achieving **`0.9983 SSIM` (Mean MAE `0.11`) Chrome 159 1:1 visual parity across 29 verification cases (including Arabic/Persian RTL `0.9971` and 14 world scripts `0.9920`)** and **`O(1)` streaming memory (`6.4 MiB` peak RSS at 1,001 pages / `4.3 MiB` in Wasm)** while replacing 400 MB+ Headless Chrome / Puppeteer containers with a single deterministic, **SSRF-impossible** sub-megabyte binary:

- **Native CLI (`bloodpdf`)** — single static binary (`bloodpdf input.html -o out.pdf`, `--stdin`, `--css`, `--font`, `--page-size`, `--landscape`, `--no-compress`, `--tagged`, `--margin`, `--header-template`, `--footer-template`, `--json`)
- **Zero-Import WebAssembly (`bloodpdf.wasm`)** — runs identically in **Cloudflare Workers**, **Browsers**, **Node.js 20+**, **Deno**, and **Bun** with `WebAssembly.Module.imports(mod).length === 0`
- **Multi-Language SDKs** — official **npm** (`bloodpdf`), **PyPI** (`bloodpdf`), **NuGet** (`BloodPdf`), and **Homebrew** (`ilyasakin/tap/bloodpdf`) packages producing **bit-for-bit identical SHA-256 PDFs**
- **Live Browser Studio (`web/`)** — instant HTML/CSS-to-PDF editor with **13 global presets** and bundled SIL OFL 1.1 IBM Plex + lazy-loaded Noto Sans script UTF-8 fonts

---

## Chrome 159 1:1 Visual Parity

`bloodpdf` is verified pixel-by-pixel against **Headless Chrome 159 (Blink + SkPDF)** across **29 real-world and conformance test cases** (invoices, multi-page financial reports, Flexbox, CSS Grid, repeating `<thead>` tables, multicol, inline SVG, RGBA PNG/JPEG/BMP/GIF media, Arabic/Persian RTL, 14 world scripts, HarfBuzz/Blink i18n edge cases, and adversarial layouts):

- **Mean SSIM:** **`0.9983`** (Mean MAE: **`0.11`** / 255 across all 29 cases; `preset-rtl-arabic` **`0.9971`**, `micro-i18n-edgecases` **`0.9962`**, `preset-world-scripts` **`0.9920`**)
- **Page Count Accuracy:** **100% exact match** against Chrome 159
- **Cross-Runtime Determinism:** **100% byte-for-byte identical SHA-256** across Native CLI, Browser/Node Wasm, Python SDK, and .NET SDK

---

## Security Model (`caps: []` — SSRF-Impossible)

HTML-to-PDF services powered by Headless Chromium, Playwright, or `wkhtmltopdf` are a notorious source of **Server-Side Request Forgery (SSRF)**, cloud metadata theft (`http://169.254.169.254/`), local file exfiltration (`file:///etc/passwd`), and memory-corruption CVEs.

`bloodpdf` eliminates the entire attack class **at compile time**:

| Threat Vector | Headless Chrome / Puppeteer / WeasyPrint | `bloodpdf` (`caps: []`) |
|---|---|---|
| **SSRF (`<img src="http://169.254.169.254/...">`)** | Fetches URLs unless blocked by fragile proxy/network rules | **Mathematically impossible** — `core/` and `wasm/` declare `caps: []` (zero network syscalls, 0 Wasm imports) |
| **Local File Read (`<link href="file:///etc/passwd">`)** | Requires strict sandbox flags & chroot/seccomp tuning | **Mathematically impossible** — no filesystem capability exists anywhere in `core/` or `wasm/` |
| **Memory-Corruption RCE (C++ / Skia / FreeType)** | Millions of LoC of unsafe C/C++ | **Zero `unsafe` blocks** across `core/` and `wasm/` — pure Blood from HTML5 tokenizer to DEFLATE & TrueType subsetter |
| **Non-Deterministic Output** | Timestamps, font-config drift, OS rendering differences | **100% byte-for-byte deterministic** — identical SHA-256 across macOS ARM64, Linux x86_64, Node, Python, .NET, and Browser Wasm |
| **Cold Start & Memory Footprint** | 400+ MiB image, 150–400 MiB RAM, hundreds of ms cold start | **Sub-megabyte `.wasm`**, sub-millisecond instantiation, single-digit ms renders |

See [`SECURITY.md`](SECURITY.md) for the full threat model and verification invariants.

---

## Quick Start

### JavaScript / TypeScript (npm — Node.js, Browsers, Cloudflare Workers, Deno, Bun)

```sh
npm i bloodpdf
```

```js
import { readFileSync, writeFileSync } from 'node:fs';
import { createEngine } from 'bloodpdf';

const engine = await createEngine(); // verifies 0 Wasm host imports
engine.registerFont({
  family: 'IBM Plex Sans',
  weight: 400,
  data: readFileSync('./IBMPlexSans-Regular.ttf'),
});

const { pdf, pageCount, renderMs } = engine.renderDetailed(
  `<h1 style="font-family: 'IBM Plex Sans'">Invoice — €3,180.00 · ₺114.600,00 ✓</h1>`,
  { pageSize: 'A4', margin: '15mm' }
);
writeFileSync('invoice.pdf', pdf);
console.log(`Rendered ${pageCount} page(s) in ${renderMs.toFixed(2)} ms`);
```

### Python (PyPI)

```sh
pip install bloodpdf
```

```python
from pathlib import Path
import bloodpdf

with bloodpdf.Engine() as engine:
    engine.register_font("IBM Plex Sans", Path("IBMPlexSans-Regular.ttf").read_bytes(), weight=400)
    result = engine.render_detailed(
        "<h1 style=\"font-family: 'IBM Plex Sans'\">Invoice — €3,180.00 · ₺114.600,00 ✓</h1>",
        page_size="A4",
        margin="15mm",
    )
    Path("invoice.pdf").write_bytes(result.pdf)
    print(f"Rendered {result.page_count} page(s) in {result.render_ms:.2f} ms")
```

### .NET / C# (NuGet — .NET 6/7/8/9/10)

```sh
dotnet add package BloodPdf
```

```csharp
using BloodPdf;

using var engine = new BloodPdfEngine();
engine.RegisterFont("IBM Plex Sans", File.ReadAllBytes("IBMPlexSans-Regular.ttf"), weight: 400);

var result = engine.RenderDetailed(
    "<h1 style=\"font-family: 'IBM Plex Sans'\">Invoice — €3,180.00 · ₺114.600,00 ✓</h1>",
    new RenderOptions { PageSize = PageSize.A4, Margin = "15mm" });

File.WriteAllBytes("invoice.pdf", result.Pdf);
Console.WriteLine($"Rendered {result.PageCount} page(s) in {result.RenderMs:F2} ms");
```

### Homebrew (macOS & Linux)

```sh
brew install ilyasakin/tap/bloodpdf
```

### Native CLI

```sh
# Render HTML file with bundled UTF-8 TrueType fonts
bloodpdf invoice.html -o invoice.pdf \
  --font web/fonts/IBMPlexSans-Regular.ttf \
  --font web/fonts/IBMPlexSans-Bold.ttf \
  --font web/fonts/IBMPlexMono-Regular.ttf

# Read from stdin, apply extra CSS, landscape Letter, JSON telemetry
cat report.html | bloodpdf --stdin -o report.pdf \
  --css print.css --page-size Letter --landscape --margin 15mm --json
```

### Colour emoji

Register a TrueType font with COLR v0 and CPAL tables after your normal text and monochrome fallback fonts. For example, add `--font "Emoji=emoji.ttf"` to the CLI invocation. No colour font is bundled. Check the font's redistribution and artwork licences before shipping it.

For supplementary pictographs (U+1F000–U+1FAFF), the renderer can use colour layers from a separate face while retaining the original glyph advances and searchable text. A variation selector (U+FE0F) requests colour for symbols such as ❤️. Plain ❤ and ✓ stay in the selected text face. The renderer uses the first palette and simple TrueType outlines. It falls back to the original glyph when a layer cannot be decoded. Keep the monochrome fallback for unsupported glyphs. Bitmap-only fonts and COLR v1 paints are unsupported.

Inline text can use a font's direct OpenType `ccmp` ligatures for keycaps, skin tones, regional flags and joined pictographs such as 1️⃣ 👍🏽 🇸🇪 👨‍👩‍👧. Each composed glyph occupies one advance and carries its original sequence in PDF `ActualText`. Without a matching ligature, flags and joined pictographs can appear as separate symbols. Uncombined skin tones and enclosing keycap marks are omitted visually.

### Cloudflare Workers (Zero-Import Edge PDF)

```js
import bloodpdfWasm from 'bloodpdf/bloodpdf.wasm';
import { createEngine } from 'bloodpdf';

let enginePromise;

export default {
  async fetch(request) {
    enginePromise ??= createEngine(bloodpdfWasm);
    const engine = await enginePromise;
    const html = await request.text();
    const pdf = engine.render(html, { pageSize: 'A4', margin: '15mm' });
    return new Response(pdf, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'inline; filename="document.pdf"',
      },
    });
  },
};
```

### Headers and Footers on Every Page

`headerTemplate` and `footerTemplate` take HTML and print it in the top and bottom margin of every page, with the meaning Puppeteer and Playwright give them:

```js
const pdf = engine.render(html, {
  margin: { top: '30mm', bottom: '20mm', left: '15mm', right: '15mm' },
  headerTemplate: '<div style="font-size: 9pt; width: 100%; padding: 0 15mm">Quarterly Report</div>',
  footerTemplate: `<div style="font-size: 9pt; width: 100%; text-align: center">
    Page <span class="pageNumber"></span> of <span class="totalPages"></span>
  </div>`,
});
```

- Elements with the class `pageNumber`, `totalPages` or `title` are filled in for each page. `date` and `url` keep the text the template gives them, so output stays deterministic.
- As in Chrome, text starts at `1px`, so set a `font-size`, and the two templates share one document that sees none of the page's own styles.
- A template left out prints nothing. Leave room for it with the page margin.
- The same options are `--header-template` / `--footer-template` in the CLI (paths to `.html` files), `header_template` / `footer_template` in Python and `HeaderTemplate` / `FooterTemplate` in .NET.
- For text alone, `@page` margin boxes with `counter(page)` and `counter(pages)` work too.

### Tagged PDFs

Enable `--tagged` in the CLI, `{ tagged: true }` in JavaScript, `tagged=True` in Python or `new RenderOptions { Tagged = true }` in .NET. Tagging is off by default. It adds structure objects to the PDF and retains structure and content references until the end of the document, including when streaming large tables.

Use semantic HTML, `<html lang="…">`, a document title, header cells with `scope`, and meaningful image `alt` text. Use `alt=""` for decorative images. The structure follows HTML order, which can differ from CSS paint order. Page margins, fixed header and footer landmarks, repeated table groups and decorative drawing operations are artifacts. Other fixed content appears once in the reading order. Authors should check the resulting reading order and descriptions. Tagging alone does not establish PDF/UA conformance.

---

## Feature Matrix

| Subsystem | Capabilities Implemented (100% Pure Blood, `caps: []`) |
|---|---|
| **HTML5 Parser** | Tolerant tokenizer & tree builder, void elements, optional/auto-closing tags, raw-text `<style>`, foreign `<svg>` case preservation (`viewBox`, `strokeWidth`), full named + decimal/hex UTF-8 entities, `<title>` / `<meta>` metadata, `data:` URIs |
| **CSS3 & Paged Media** | Specificity `(a,b,c)`, combinators (` `, `>`, `+`, `~`), attribute selectors, `:first-child`/`:last-child`/`:nth-child`/`:not`, `::before`/`::after`, CSS custom properties (`--var` / `var()`), `calc()`, `linear-gradient()`, `@media print`, `@font-face`, `@page` / `:first` / `:left` / `:right`, `@top-*` / `@bottom-*` margin boxes with `counter(page)` & `counter(pages)` |
| **Layout Engine** | Block & Inline formatting contexts, **Flexbox** (`row`/`column`, `wrap`, `justify-content`, `align-items`, `flex-grow`/`shrink`/`basis`, `gap`, `order`), **CSS Grid** (`fr`, `repeat()`, `minmax()`, explicit spans, auto-flow), **Tables** (`table-layout: auto|fixed`, `colspan`/`rowspan`, `border-collapse`, **repeating `<thead>` across page breaks**), `column-count` multicol, `float`, `border-radius`, dashed/dotted/double borders, Gaussian `box-shadow`, isolated `opacity` groups, `overflow: hidden`, `position`, `transform`, native form controls |
| **Pagination & Navigation** | Smart page fragmentation, `break-before`/`break-after`/`break-inside: avoid`, `orphans`/`widows`, automatic PDF `/Outlines` bookmarks from `<h1>`–`<h6>`, clickable `/Annots` external `/URI` links and internal `#anchor` jumps |
| **UTF-8 Typography** | Standard 14 PDF fonts **plus** pure-Blood TrueType (`.ttf`) SFNT parser, GSUB ligatures & minimal glyph subsetter emitting `Type0 / CIDFontType2 (Identity-H)` with `/W` widths and lossless `/ToUnicode` CMap — full Latin/Turkish (`ğüşiöçĞÜŞİÖÇ`, `₺`), EUR (`€`), GBP (`£`), JPY (`¥`), symbols (`—`, `•`, `✓`) render and copy-paste cleanly |
| **Media & Vector Graphics** | Pure-Blood PNG decoder (all 5 scanline unfilters, color types 0/2/3/4/6, alpha `/SMask`, `gAMA` sRGB), zero-reencode JPEG `/DCTDecode` passthrough, crisp native **inline `<svg>` vectorizer** (`path` incl. arcs/Beziers, `rect`, `circle`, `ellipse`, `line`, `polygon`, `polyline`, `text`, `linearGradient`, `viewBox`, nested `transform`) |
| **PDF 1.7 Writer** | Pure-Blood RFC 1951 DEFLATE (`FlateDecode`), exact byte-offset `xref` table, deterministic object IDs, `/ExtGState`, clipping paths, `/ShadingType 2` linear gradients |

---

## Presentation MathML

Use `<math>` inline or `<math display="block">` for a centered equation. The
renderer keeps tokens as PDF text and draws fraction bars and radicals as
vectors. Register a TrueType font with the required symbols and select it on
`math` via CSS. For example, with STIX Two Math registered:

```html
<style>math { font-family: "STIX Two Math"; font-size: 16pt }</style>
<p>Let <math><msub><mi>x</mi><mn>1</mn></msub></math> be the first sample.</p>
<math display="block">
  <mi>r</mi><mo>=</mo>
  <msqrt><mfrac><mi>a</mi><mi>b</mi></mfrac></msqrt>
</math>
```

The supported subset includes `mrow`, `mi`, `mn`, `mo`, `mtext`, `mfrac`,
`msqrt`, `mroot`, `msub`, `msup`, `msubsup`, `munder`, `mover` and `munderover`.
`semantics` uses its first presentation child and skips subsequent annotations.
Single ASCII letters in `mi` use mathematical italic glyphs when available
unless `mathvariant="normal"` is set.

Empty tokens and empty rows take up no space. Self-closing MathML elements
work inside `math`, so `<msup><mrow/><mn>2</mn></msup>` places an isolated
superscript on an empty base.

The outer `math` element honors `hidden` and CSS width and height constraints.
The formula shrinks to fit a smaller box and stays centered in a larger one.

Each formula uses the outer element's font and color. Spacing and script sizes
are approximate. Child styles, matrices, stretchy delimiters, TeX input and
semantic PDF math tags are outside this subset. Unsupported elements, invalid
argument counts and over-budget formulas produce `[MathML?]` and a warning.
This includes formulas in streamed table rows. The CLI prints the first
MathML warning to stderr.
Limits per formula are 24 levels below the root, 1,024 visited nodes and
16 KiB of text, with at most 4 KiB per token.

## Architecture

```
  HTML5 + CSS3 + TTF Fonts (in-memory bytes, zero I/O)
        │
        ▼
  ┌──────────────┐   ┌──────────────┐   ┌─────────────────────────┐
  │  html.blood  │──▶│  css.blood   │──▶│ font / text / image /   │
  │  HTML5 DOM   │   │ Cascade+@page│   │ svg.blood (TTF/PNG/SVG) │
  └──────────────┘   └──────────────┘   └────────────┬────────────┘
                                                     │
        ┌────────────────────────────────────────────┘
        ▼
  ┌──────────────┐   ┌──────────────┐   ┌─────────────────────────┐
  │ layout.blood │──▶│paginate.blood│──▶│ pdf.blood + deflate.bl  │
  │Flex/Grid/Tbl │   │thead/Counters│   │ Deterministic PDF 1.7   │
  └──────────────┘   └──────────────┘   └─────────────────────────┘
        │                                            │
        └────────── All core/ & wasm/: caps: [] ─────┴──▶ PDF Bytes
```

| Component | Path | Capabilities | Role |
|---|---|---|---|
| `bloodpdf` | `core/` | `caps: []` | Pure-Blood HTML5, CSS3, TrueType subsetter, PNG/JPEG/SVG, Layout, Pagination, DEFLATE, PDF 1.7 writer |
| `bloodpdf.wasm` | `wasm/` | `caps: []` | Zero-import WebAssembly entrypoint (`0` host imports, linear-memory ABI) |
| `bloodpdf.cli` | `cli/` | `caps: [.Stdio, .Env, .Fs]` | Native CLI reading HTML/CSS/TTF files or `--stdin` and writing deterministic PDFs |
| JS / Edge SDK | `sdk/js/` | Zero deps | Cross-runtime ESM + TypeScript SDK for Node.js, Browsers, Cloudflare Workers, Deno, Bun |
| .NET SDK | `sdk/dotnet/` | `net6.0+` | Idiomatic C# NuGet package (`BloodPdf`) embedding zero-import `bloodpdf.wasm` via Wasmtime |
| Python SDK | `sdk/python/` | `>=3.10` | Pythonic PyPI wheel (`bloodpdf`) bundling zero-import `bloodpdf.wasm` via Wasmtime |
| Live Studio | `web/` | Browser Wasm | Interactive split-pane studio with **13 global presets** & bundled IBM Plex + lazy-loaded Noto Sans OFL UTF-8 fonts |
| Benchmarks | `bench/` | Node 24 | Reproducible comparison suite (`bloodpdf` Native + Wasm vs Headless Chrome) |

---

## Build from Source

Requires [Blood](https://blood-lang.org) `v0.0.25`, Node.js 20+, and `wasm-ld` (`lld-22`/`lld-23`).

```sh
export PATH="$HOME/.blood/bin:$PATH"

# Typecheck, run pure-Blood unit & integration tests, and lint (0 warnings)
blood check && blood test && blood lint

# Build release Native CLI + zero-import Wasm (auto-verifies 0 host imports)
./scripts/build.sh --release

# Run JS/Wasm SDK, E2E, .NET, and Python test suites
node sdk/js/test.mjs
node scripts/test-e2e.mjs
dotnet test sdk/dotnet/BloodPdf.sln
uv run --with wasmtime python -m unittest discover -s sdk/python/tests

# Run the Live Web Studio locally
python3 -m http.server 8080 --directory web
```

---

## Release Binary Sizes

Built with `./scripts/build.sh --release`:

<!-- RELEASE_SIZES_START -->
| Artifact | Raw | `gzip -9` | `brotli -Z` | Notes |
|---|---:|---:|---:|---|
| `dist/bloodpdf` | 1,574,085 B (1,537.2 KiB) | 821,214 B (802.0 KiB) | 631,942 B (617.1 KiB) | Native CLI binary (`arm64`) |
| `dist/bloodpdf.wasm` | 997,190 B (973.8 KiB) | 441,346 B (431.0 KiB) | 359,765 B (351.3 KiB) | **0 host imports**, `caps: []`, zero `unsafe` |
<!-- RELEASE_SIZES_END -->

---

## Benchmarks

Reproducible benchmark comparing `bloodpdf` (Wasm & Native CLI) against Headless Chrome across real production workloads (`node bench/run.mjs --markdown`):

<!-- BENCHMARKS_START -->
| Workload | Pages | `bloodpdf` Wasm (warm) | `bloodpdf` Native CLI (cold) | Headless Chrome (warm CDP) | Headless Chrome (cold CLI) | Speedup (Warm) |
|---|---:|---:|---:|---:|---:|---:|
| Enterprise SaaS Invoice (1p, USD/EUR + SVG QR) | 1 | **7.22 ms** | 8.60 ms | 60.8 ms | 597 ms | **8.4×** |
| Executive Financial Report (multi-page + SVG charts) | 4 | **3.58 ms** | 7.94 ms | 74.9 ms | 586 ms | **20.9×** |
| 50-Page Table Stress Test (2,150 rows) | 51 | **17.5 ms** | 15.7 ms | 775 ms | 1463 ms | **44.2×** |
| 100-Page Table Stress Test (4,300 rows) | 101 | **33.8 ms** | 24.9 ms | 1740 ms | 2740 ms | **51.5×** |

| Engine | Artifact Footprint | Cold Start | Peak RSS Memory | Wasm Imports / Attack Surface |
|---|---:|---:|---:|---|
| **`bloodpdf.wasm`** | **973.8 KiB** (431.0 KiB gz) | **14.7 ms** | **3.7–6.1 MiB** (linear memory) | **0 imports (`caps: []`, SSRF-impossible)** |
| **`bloodpdf` Native CLI** | **1.5 MiB** | **8.60 ms** | **5.8 MiB** (6.3 MiB @ 1,001p / 170 ms) | Pure Blood core (`caps: []`) |
| Headless Chrome | 1504.4 MiB | 597 ms | 1134.3 MiB | Full browser + network/FS stack (SSRF risk) |

> Measured on darwin arm64 (Apple M3 Pro), Node v24.24.0 (median of 5 warm Wasm / 3 CLI runs; all 5 IBM Plex UTF-8 TTF fonts loaded; full Flate compression enabled — optional `--no-compress` / `{ compress: false }` renders 51p in **14.4 ms** Wasm / **8.3 ms** CLI and 101p in **27.8 ms** Wasm / **14.6 ms** CLI).
<!-- BENCHMARKS_END -->

---

## License

- **Engine, CLI, Wasm, SDKs, Studio, Benchmarks:** [MIT License](LICENSE) © 2026 İlyas Akın
- **Bundled UTF-8 Fonts (`web/fonts/IBMPlex*.ttf`, `web/fonts/NotoSans*.ttf`):** [SIL Open Font License 1.1](web/fonts/OFL-IBM-Plex.txt) © IBM Corp. / [SIL Open Font License 1.1](web/fonts/OFL-Noto-Sans.txt) © Google LLC
