# bouze

[![BloodPkg](https://bloodpkg.org/badge/sebastienros/bouze.svg)](https://bloodpkg.org/pkg/sebastienros/bouze/)

[![Build](https://github.com/sebastienros/bouze/actions/workflows/build.yml/badge.svg)](https://github.com/sebastienros/bouze/actions/workflows/build.yml)
[![Release](https://img.shields.io/github/v/release/sebastienros/bouze)](https://github.com/sebastienros/bouze/releases/latest)
[![Docs](https://github.com/sebastienros/bouze/actions/workflows/docs.yml/badge.svg)](https://sebastienros.github.io/bouze/)
[![HOL Blood scan](https://img.shields.io/endpoint?url=https%3A%2F%2Fhol.org%2Fapi%2Fregistry%2Fbadges%2Fblood%2Fawesome-bouze)](https://hol.org/registry/blood-lang/awesome-bouze/trust)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

A pure-[Blood](https://github.com/anomalyco/blood) rewrite of [Douze](https://github.com/sebastienros/douze) (static site generator) using `bouze.yml` (and also accepting `douze.yml`) workflow files and matching Douze's output.

**Documentation:** [sebastienros.github.io/bouze](https://sebastienros.github.io/bouze/) (built with `bouze` itself from [`docs/`](docs/)).

**Reusable package:** [`pkg/liquid`](pkg/liquid/README.md) — standalone, zero-dependency, zero-capability (`caps: []`) Liquid template engine in pure Blood.

Zero C/FFI dependencies — compiled to a single native executable built entirely on Blood's standard library (`std.tasks.PoolTasks`, `std.sys.Fs`, `std.sys.Net`) and first-party pure-Blood packages (`yaml`, `md`, `toml`, `csv`, `xml`, `html`, `regex`, `zip`, `mermaid`, `math.tex`), with full TextMate syntax highlighting (`tm-grammars`, `tm-themes`, and Blood's `source.blood`).

## Install

Prebuilt native binaries are published on [GitHub Releases](https://github.com/sebastienros/bouze/releases) for Linux (`linux-x64`, `linux-arm64`), macOS Apple silicon (`osx-arm64`), and Windows x64 (`win-x64`).

**Linux & macOS:**

```sh
# Install the latest release into ~/.bouze/bin (verifies SHA-256)
curl -fsSL https://github.com/sebastienros/bouze/releases/latest/download/install.sh | sh

# Or pin v0.1.0 explicitly
curl -fsSL https://github.com/sebastienros/bouze/releases/download/v0.1.0/install.sh | sh -s -- --version 0.1.0
```

**Windows (PowerShell):**

```powershell
# Install the latest release into %LOCALAPPDATA%\bouze\bin (verifies SHA-256)
irm https://github.com/sebastienros/bouze/releases/latest/download/install.ps1 | iex
```

Verify the installation and build a site:

```sh
bouze --version

# Build a site (parallel across all CPU cores by default)
bouze -s path/to/site -o path/to/_site

# Control worker parallelism
bouze -p 4 -s path/to/site -o path/to/_site

# Build and serve a site locally over HTTP
bouze serve -s path/to/site --port 8080

# Print the effective workflow YAML (including inferred default workflow)
bouze --print-workflow -s path/to/site
```

## Build from Source

Requires Blood `0.0.24` (and `clang` on Linux):

```sh
# Install pinned Blood 0.0.24
./scripts/setup-blood.sh
export PATH="$HOME/.blood/bin:$PATH"

# Fetch locked Blood packages, check, test, and build ./bouze
blood pkg fetch
blood check
blood test
blood build -o bouze
```

Or run `./scripts/build.sh --docs` to execute all checks, build `./bouze`, and build `docs/`.

## Implemented Features

- **Workflow engine:** `bouze.yml` (also accepts `douze.yml`) loader/validator, inferred `DefaultWorkflow`, DAG topological sort, multi-core parallel step execution (`std.tasks.PoolTasks` with `-p`/`--parallelism`), consumer-counted buffer release, glob matching (`**`, `*`, `?`, `{a,b}`, `[a-z]`, `!negation`), and `ScopeSet` precedence (own -> folder chain -> site -> settings with object completion -> fallback -> default).
- **Liquid template engine:** full tokenizer/parser/evaluator (`{{ }}`, `{% %}`, whitespace trim, `raw`, `comment`, `liquid`, `assign`, `capture`, `if`/`elsif`/`else`/`unless`, `case`/`when`, `for` + `forloop`, `include`/`render`), pre-parsed include/layout caches, Markdown `FenceTable` protection, content-type output encoding, and built-in site filters (`slug`, `raw`, `json`, `date`, `date_to_xmlschema`, `date_to_rfc822`, `toc`, `previous_item`, `next_item`, `nav_active`, `nav_prev_next`, `nav_breadcrumbs`, `nav_flatten`, `nav_section`, `group_by`, `term`, `terms`, `related`, `excerpt`, `reading_time`, `feed`, etc.).
- **Markdown + built-in extensions:** CommonMark + GFM tables/tasklists/autolinks, custom containers & asides (`:::note`, `:::tip`, `:::caution`, `:::danger`), GitHub alerts (`> [!NOTE]`), `::::tabs`/`:::tab`, footnotes, inline/display LaTeX -> MathML (`$...$`, `$$...$$`, ```` ```math ````), Mermaid -> SVG, Graphviz DOT -> SVG, YAML charts -> SVG, code fence metadata preservation, and relative link/asset rewriting via `collections:sources`.
- **Built-in steps (19):** `data`, `frontmatter`, `git`, `permalink`, `collect`, `paginate`, `liquid`, `check-markdown`, `markdown`, `headings`, `check-code`, `highlight`, `layout`, `links`, `redirects`, `check-links`, `minisearch`, `sitemap`, `write`.
- **Built-in HTTP dev server:** `serve` subcommand (`--port`, `--host`, `--drafts`/`--no-drafts`) serving generated output over `std.sys.Net`.
