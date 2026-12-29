<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="brand/readme-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="brand/readme-light.png">
    <img src="brand/readme-light.png" alt="Pagola — HTML templates + JSON data, rendered to print-ready PDFs" width="100%">
  </picture>
</p>

<p align="center">
  <a href="https://github.com/maulanashalihin/pagola-pdf/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/maulanashalihin/pagola-pdf/ci.yml?branch=main&amp;style=flat-square&amp;label=CI" alt="CI status"></a>
  <a href="https://github.com/maulanashalihin/pagola-pdf/releases/latest"><img src="https://img.shields.io/github/v/release/maulanashalihin/pagola-pdf?style=flat-square&amp;label=release&amp;color=8c1f18" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/maulanashalihin/pagola-pdf?style=flat-square&amp;color=1b1215" alt="MIT license"></a>
  <a href="SKILL.md#setup-once-per-machine-executed-by-the-agent"><img src="https://img.shields.io/badge/downloads-SHA--256%20verified-1b1215?style=flat-square" alt="Downloads SHA-256 verified"></a>
</p>

**The user describes the document; the AI agent does the rest.** Pagola
renders HTML templates filled with plain JSON data into beautiful, fast,
deterministic PDFs — drawn by
[`blood-browser`](https://github.com/context-dot-dev/blood-browser) 0.1.12,
the Blood ecosystem's own headless browser (a single ±24 MB binary; no
Chrome, no Node, no Python graph).

Templates and data are plain text; the engine and CLI stay fixed. Every
substitution is HTML-escaped, missing keys fail loudly with the full list,
and 14 tested templates plus a data-driven `pagola deck` generator and a
craft reference let an agent go from description to print-ready pages
without starting from a blank page each time. How this stacks up against the Python-based generators it replaces —
speed, memory, footprint — is measured under
[Benchmarks](#benchmarks) below.

![Pagola — 14 templates, 14 art directions](brand/library.png)

![Pagola template gallery](gallery/overview.png)

*14 built-in templates across 7 paper classes — each with its own art
direction and typographic voice, not one house template. Open
[`gallery/overview.png`](gallery/overview.png) or
[`examples/INDEX.md`](examples/INDEX.md) for details.*

## Installation

Requirements: none at runtime — native binaries for macOS (Apple
Silicon), Linux (x64/arm64), and Windows (x64), plus plain-text templates
and JSON data. There is no installer script to trust or run: the prompt
below points your agent at `SKILL.md`, whose Setup section downloads and
checksum-verifies everything with your shell's native commands (bash or
PowerShell).

Copy-paste this prompt to your AI agent (Claude Code, OpenCode, or any
terminal agent):

```
Set up Pagola on this machine.
https://raw.githubusercontent.com/maulanashalihin/pagola-pdf/v0.12.0/SKILL.md
Follow its Setup section and report back only when `pagola doctor` passes.
```

The prompt stays short on purpose: the Setup section in `SKILL.md` is the
single source of truth — check-first (no reinstall of a healthy toolchain),
verified downloads, install, skill registration, and the doctor check.

### Homebrew (macOS Apple Silicon, Linux)

```bash
brew tap maulanashalihin/pagola
brew install pagola   # includes the pinned blood-browser engine
pagola doctor
```

Homebrew installs are updated with `brew upgrade pagola` (the built-in
`pagola update` is for tarball installs). Templates and the agent skill
guide live under `$(brew --prefix)/share/pagola`; agents register the
skill from there (`SKILL.md` Setup step 4).

For developers working from a checkout, build the CLI from source with
the [Blood toolchain](https://github.com/anomalyco/blood) (0.0.25):

```bash
blood build --release -o pagola      # native binary (pagola.exe on Windows)
./pagola doctor                      # verify any time
```

### As an agent skill (Claude plugin / zip)

The setup prompt above already registers Pagola as a skill with every
detected agent on the machine (Claude Code, OpenCode, Codex — wherever
their config directory already exists), so future sessions load it
automatically. This repository is also packaged as an agent skill for
manual and plugin installs:

- **Claude Code plugin:**
  `/plugin marketplace add maulanashalihin/pagola-pdf` then
  `/plugin install pagola@pagola`
- **Claude.ai / Claude desktop:** download `pagola-skill-0.12.0.zip` from
  the [latest release](https://github.com/maulanashalihin/pagola-pdf/releases/latest)
  and upload it under Customize → Skills.
- **Manual:** copy `plugins/pagola/skills/pagola` into
  `~/.claude/skills/pagola`.

The skill bundles `SKILL.md`, the craft/review/engine references, the
technique recipes, the visual gallery, and the example index. After setup,
everything lives under `~/.local/share/pagola/`.

## Usage

```bash
pagola render invoice   --data examples/invoice.json   -o invoice.pdf
pagola render proposal  --data examples/proposal.json  -o proposal.pdf
pagola render report    --data examples/report.json    -o report.pdf
pagola render slides    --data examples/slides.json    -o slides.pdf
pagola deck  examples/deck.json                        -o deck.pdf
pagola templates        # list installed templates
pagola doctor           # check engine + smoke render
pagola version
pagola update [--check] # update to the latest GitHub release (checksum-verified; --check only reports)
```

Installed examples live at `~/.local/share/pagola/examples/`; in a
checkout they are under `examples/`. A template may be a built-in name or a
path to your own `.html` file (with or without `--data`).

### Data format

`{{dotted.path}}` placeholders are filled from JSON and are **always
HTML-escaped** (data never becomes code). Loops may nest:

```html
{{#each items}}<tr><td>{{@index}}</td><td>{{description}}</td><td>{{amount}}</td></tr>{{/each}}
```

Inside a loop, field names resolve against the item first, then outer items,
then the root. `{{@index}}` is the 1-based index; `{{.}}` is the scalar item.
Missing keys are reported all at once in a single message — complete the
JSON and render again. Values are printed verbatim, so formatting
(currency, dates, decimals) is written in the JSON data.

### Full slide decks (`pagola deck`)

For a mixed deck of any length — cover, statement, KPI strip, image-led
slides, charts, tables, flowcharts, timelines, matrices, funnels, Gantt
roadmaps, quote, closing — write one JSON file and run `pagola deck`:

```bash
pagola deck examples/deck.json -o deck.pdf
```

- **18 slide layouts** with photo slots (`image-split`, `image-grid`,
  `image-full`), image sourcing guidance from Pexels/Unsplash/Pixabay via
  the included `blood-browser`, and optional `theme` colours.
- **7 chart types** drawn as static inline SVG with zero-baseline geometry
  computed from numeric data: `column`, `bar`, `line`, `area`, `donut`,
  `stacked` (100%), `waterfall` (with `total_indices`).
- **5 diagram types**: `flow` (flowchart), `timeline`, `matrix` (2×2),
  `funnel`, `gantt`.
- **PDF 16:9 only** — no PowerPoint/PPTX, no animation or video; all JSON
  text is HTML-escaped and invalid data fails before rendering.

See the 21-slide sample [`examples/deck.pdf`](examples/deck.pdf) (source
[`examples/deck.json`](examples/deck.json)), the visual shelf
[`references/slides/sheet-1.jpg`](references/slides/sheet-1.jpg), and the
playbook [`references/slides.md`](references/slides.md) for the schema,
media workflow, limits and QA rubric.

## Built-in templates

Template names link to their rendered preview; every template also ships a
JSON example in [`examples/`](examples/INDEX.md).

| Template | Paper | For |
|---|---|---|
| [`financial-report`](gallery/financial-report.png) | A4 / Letter | Financial report: pine editorial layout, KPI ledger, statements, ratios, cash flow |
| [`report`](gallery/report.png) | A4 | Management report: editorial standfirst, metric ledger, findings, progress, next steps |
| [`proposal`](gallery/proposal.png) | A4 | Consulting proposal: navy hero, objectives, scope, Gantt timeline, investment, signatures |
| [`invoice`](gallery/invoice.png) | A4 / Letter | Invoice: accountancy layout, line items, ruled total, plain status, payment notes |
| [`quotation`](gallery/quotation.png) | A4 | Quotation: matching stationery, scope lines, ruled total, terms, acceptance lines |
| [`letter`](gallery/letter.png) | A4 / Letter | Formal letter: ink-only letterhead, reference/date, serif body, signature block |
| [`resume`](gallery/resume.png) | A4 | Monochrome editorial CV: Georgia name, profile + experience, hairline sidebar |
| [`slides`](gallery/slides.png) | 16:9 | Narrative deck template: six different layouts — cover, statement, chart, table, quote, priorities. For any-length mixed decks with photos and diagrams, use `pagola deck` above |
| [`book`](gallery/book.png) | A5 | Book: art-led Title Zone cover, quiet prose interior with epigraphs and indented paragraphs |
| [`certificate`](gallery/certificate.png) | A4 landscape | Certificate: letterpress composition, guilloche rosette, monogram seal, signatures |
| [`menu`](gallery/menu.png) | A4 | Bistro menu: serif masthead, hairline sections, italic descriptions, ink prices |
| [`newsletter`](gallery/newsletter.png) | A4 | Editorial journal: newspaper masthead, cover story, contents rail, page-2 dispatches |
| [`poster`](gallery/poster.png) | A3 | Art-led event poster: 4 layouts via `layout` field (scrim, band, window, split) — artwork, oversized title, date/venue/CTA grid, footer |
| [`infographic`](gallery/infographic.png) | A4 | Data infographic: 4 layouts via `layout` field (pulse, hero, bars, timeline) — editorial title, hero stat, proportional bar band, 3-stat ledger, source footer |

Each template declares its default paper via a `<!-- pagola:paper … -->`
hint; `--paper` overrides it (a preset or explicit CSS dimensions). Paper
sizes follow the standards in `AGENTS.md`: document templates render on A4 by
default (Letter verified on `financial-report`, `invoice`, `letter`), `slides` on
16:9 (338.7×190.5 mm), `book` on A5 (148×210 mm), `certificate` on A4
landscape, `poster` on A3 (297×420 mm), and `infographic` on A4 (210×297 mm).

Templates are starting points, not locked forms: agents may copy and adapt
them per document — palette and typography included, for the user's brand
— or render freeform HTML of their own. Rendered examples of every template
are committed as `examples/<name>.pdf`.

## Benchmarks

Fair test: every HTML engine gets the **same filled template** — the shipped
`templates/financial-report.html` filled with `examples/financial-report.json`
(3 A4 pages; HTML exported with `pagola render … --keep-html`). Warm
median of 5 fresh-process runs including startup, Apple silicon, December
2026; Max RSS from `/usr/bin/time -l`. Each tool runs its own default
backend — blood-browser for Pagola, WeasyPrint's own renderer, ReportLab
inside xhtml2pdf, Chromium via Playwright; no Python engine goes through
blood-browser. Reproduce with `scripts/benchmark_templates.py`.

| Engine | Compose (warm) | Max RSS | PDF size | Runtime dependencies |
|---|---|---|---|---|
| **Pagola** (Blood binary + blood-browser) | **0.03s** | **31 MB** | **66 KB** | **None** — 2 native binaries (0.6 MB CLI + 24 MB engine, ~25 MB total) |
| xhtml2pdf 0.2.29 (Python, HTML→ReportLab) | 0.27s | 65 MB | 13 KB (layout broken) | Python 3.14 (88 MB) + ~54 MB pip packages (xhtml2pdf, ReportLab, lxml, Pillow, pypdf, svglib, html5lib) |
| Chromium via Playwright 1.66 (Python) | 0.37s | 130 MB† | 211 KB | Python 3.14 (88 MB) + Playwright (~170 MB incl. Node driver) + Chromium headless shell (~210 MB; full Chromium ~380 MB) |
| WeasyPrint 68.1 (Python, HTML/CSS) | 0.44s | 105 MB | 39 KB | Python 3.14 (88 MB) + ~44 MB pip packages + system Pango/Cairo/HarfBuzz/Fontconfig |

† Chromium runs several helper processes; summed RSS peaks around 470 MB.
`/usr/bin/time -l` reports the largest single process.

All three pages are visually indistinguishable between Pagola, WeasyPrint
and Chromium; xhtml2pdf ignores flex/`box-sizing` (chart bars disappear,
spacing breaks). On the one-page `invoice` template with the same method:
Pagola 0.02s, xhtml2pdf 0.20s, WeasyPrint 0.33s, Chromium 0.37s. Per 100
documents on `financial-report`: ~3s (Pagola) vs ~27s (xhtml2pdf), ~37s
(Chromium), ~44s (WeasyPrint). The footprint difference is sharper: two
native binaries against an interpreter, pip packages and (for Chromium) a
browser download. The trade-offs are equally concrete: blood-browser files
run larger than WeasyPrint's (font subsetting), its CSS subset has no
JavaScript or Grid, and xhtml2pdf-class engines quietly break flex layouts —
see [Known limitations](#known-limitations). Each Python tool keeps its
niche: WeasyPrint for advanced paged media, ReportLab for the smallest files,
PyMuPDF for post-processing (mind its AGPL/commercial dual license), and
Chromium when a document genuinely needs the web platform.

Tools that do not consume HTML templates — ReportLab, PyMuPDF, Typst, LaTeX
— rebuild the document in their own API instead, so they cannot enter a
same-file race. That study (same content, separate source file per tool)
lives in [`RESEARCH.md`](RESEARCH.md); footprints range from ReportLab
(Python 3.14 + ~24 MB packages) and PyMuPDF (Python 3.14 + ~377 MB packages
with deps) to Typst (single 43 MB binary) and LaTeX/Tectonic (19 MB binary
plus a downloaded TeX bundle).

## Skill reference library

`SKILL.md` is the agent's operating manual; the repository ships the
references that make its output consistent:

- [`references/craft.md`](references/craft.md) — art direction, anti-slop rules,
  type scale, spacing, tables, charts, genre expectations
- [`references/review.md`](references/review.md) — blocking defects (including
  template/AI-slop tells), 1–10 rubric, look-and-fix loop
- [`references/techniques/`](references/techniques/INDEX.md) — tested
  recipes: layout, data visuals, decorative assets
- [`references/book-cover.md`](references/book-cover.md) — book-cover
  playbook: 6 reference layouts (`references/covers/`), shared art shelf
  (`references/media.md`), look-and-fix rubric, full-bleed workflow
- [`references/book-interior.md`](references/book-interior.md) — book
  interior playbook: front matter, flowing prose, quiet chapter openers,
  running heads/folios, rubric + `references/interiors/` templates
- [`references/poster.md`](references/poster.md) — poster playbook:
  4 art-led A3 layouts (`references/posters/`), shared art shelf,
  viewing-distance type numbers, rubric, full-bleed workflow
- [`references/infographic.md`](references/infographic.md) — data
  infographic playbook: 4 A4 layouts in one template via `layout`
  (`pulse` / `hero` / `bars` / `timeline`, `references/infographics/`),
  sourced-data rules, chart geometry, rubric
- [`references/media.md`](references/media.md) — shared art shelf for
  covers and posters: photo-search workflow via `blood-browser`, free
  stock shelf, generate prompts, open-license sources and licensing rules
- [`references/engine-limits.md`](references/engine-limits.md) — verified
  CSS support and known engine gaps (flex `gap`, CSS grid, counters, fonts)
- [`references/document-types.md`](references/document-types.md) — when to
  use which template and how to adapt it
- [`gallery/`](gallery/) — page previews and the full contact sheet

## Brand

The identity lives in [`brand/`](brand/README.md): the wordmark
`logo.svg/png` (light) and `logo-dark.svg/png` (dark), the standalone
`mark.svg/png`, the one-colour `wordmark.svg/png`, the ink-tile
`icon.svg/png`, theme-aware 1600×460 README banners (`readme-light.png`,
`readme-dark.png`), a 1280×640 social banner (`brand/banner.png`),
`brand/library.png`, and usage rules. **Pagola** is set in Inter ExtraBold
(wght 800, opsz 32, tracking −0.044em) — outlined in the SVGs so it renders
identically everywhere — and its "o" is a press-red disc with a folded page
corner: one shape that reads as the letter **o**, a **page**, and a
**fold**. The README banner is drawn with
[Bediz](https://github.com/code-a-man/bediz) from
`scripts/draw_readme_banner.mjs`. "PDF" is a descriptor only, never part of
the wordmark: the product is Pagola, the repo `pagola-pdf`, and the domains
are `pagola.dev` (+ `pagolapdf.com`).

## Security

- **Reporting:** use GitHub's private
  [vulnerability reporting](https://github.com/maulanashalihin/pagola-pdf/security/advisories/new);
  see [`SECURITY.md`](SECURITY.md). Engine issues belong to
  [`blood-browser`](https://github.com/context-dot-dev/blood-browser).
- **Process execution:** `pagola` starts exactly one external program —
  the pinned `blood-browser` engine binary (or the path given by `--engine`
  / `BLOOD_BROWSER_BIN`). Arguments are fixed flags plus CLI-supplied paths;
  template and JSON content are written to an HTML file and are never turned
  into command-line arguments. No shell is invoked.
- **Data handling:** substitutions are HTML-escaped by construction, and
  rendering is local (no network calls from the CLI).

## Known limitations

- Rendering uses the blood-browser CSS subset: rely on static CSS, flex,
  tables, `@page` margin boxes for page-number footers. No JavaScript or
  chart libraries, no CSS Grid, and **flex `gap` is ignored** (use margins).
- Fonts follow the system stacks (`Helvetica Neue, Arial, sans-serif` and
  `Georgia, "Times New Roman", serif`).
- PDF/A and tagged PDF are engine roadmap items, not v1 promises.
- Prebuilt binaries exist for macOS arm64, Linux x64/arm64, and Windows
  x64 only, and they are unsigned (no Developer ID/Authenticode yet):
  browsers may quarantine the macOS build and SmartScreen may warn on
  Windows, while the agent setup path (curl/tar) is unaffected. Where the
  native binary will not execute, the tarball's `pagola.py` stdlib-only
  Python fallback covers `render`/`doctor`/`templates` (not `deck`) as
  long as the engine binary runs; otherwise build `pagola` from source
  with the Blood toolchain and supply the engine via `BLOOD_BROWSER_BIN`.

## Roadmap

- **v2:** the Bediz Canvas engine (`exp/canvas-bediz`) as the precision
  backend (native vectors, annotations, PDF/A), sharing the same layout core.
- More templates and richer data binding, driven by real usage.

## Research

v1 is the HTML-rendering path. The full study behind that choice — the
six-renderer study, plus the three prototyped approaches — lives in
[`RESEARCH.md`](RESEARCH.md) and [`APPROACHES.md`](APPROACHES.md); the
generator implementations behind its numbers are under
[`financial-report/`](financial-report/).

## License

MIT — see `LICENSE`. The rendering engine is
[blood-browser](https://github.com/context-dot-dev/blood-browser), a
separate project in the Blood ecosystem.
