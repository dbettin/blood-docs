# Evlog Lens

<img src="assets/evlog-lens.svg" alt="Evlog Lens logo" width="80" height="80">

A native workspace for structured logs. Follow the signal. Find the story.

Built with [Blood](https://github.com/anomalyco/blood) (`0.0.20`) and a native GTK3 desktop shell (`gtk+-3.0` + `json-glib-1.0` via Blood's `ffi` manifest support) for Linux, macOS, and Windows. Features a Graphite dark theme, native vector app icon, interactive click-and-drag activity histogram, PostHog-style time range & dual calendar picker, structured JSON/NDJSON ingestion, query predicates, correlation timelines, background cancellable imports, and local-first session/view persistence.

## Prerequisites

- [Blood](https://github.com/anomalyco/blood) (`blood 0.0.20` or compatible)
- Clang 16+
- GTK3 & `json-glib` development libraries (`gtk+-3.0`, `json-glib-1.0`)

**Linux (Debian / Ubuntu):**
```sh
sudo apt-get install -y clang libgtk-3-dev libjson-glib-dev
```

**Linux (Fedora):**
```sh
sudo dnf install clang gtk3-devel json-glib-devel
```

**Linux (Arch Linux):**
```sh
sudo pacman -S --needed clang gtk3 json-glib
```

**macOS (Homebrew):**
```sh
brew install gtk+3 json-glib
```

**Windows (MSYS2 UCRT64 shell):**
```sh
pacman -S --needed mingw-w64-ucrt-x86_64-clang mingw-w64-ucrt-x86_64-gtk3 mingw-w64-ucrt-x86_64-json-glib
export CPATH="$(pkg-config --cflags-only-I gtk+-3.0 json-glib-1.0 | sed 's/-I//g; s/ /:/g')"
export LIBRARY_PATH="/ucrt64/lib"
```

> Verified end-to-end on Linux; macOS and Windows `Link` blocks are configured in [`package.blood`](package.blood) for standard Homebrew and MSYS2 UCRT64 prefixes.

## Build & Run

```sh
# Typecheck & ownership check
blood check

# Build native release executable
blood build evlog_lens.main --release -o ./evlog-lens
```

Launch an empty workspace, explore the built-in 50-event sample incident, jump directly to a scene, or open your own files:

```sh
./evlog-lens
./evlog-lens --sample
./evlog-lens --scene incident
./evlog-lens --load examples/sample-evlog.ndjson
./evlog-lens --load api.ndjson --load worker.jsonl
```

Scenes: `sample`, `incident`, `errors`, `json`, `session`.

Regenerate the SVG logo asset:

```sh
./evlog-lens --export-logo assets/evlog-lens.svg
```

## Features

- **Interactive Time & Calendar Filtering**:
  - **Time Range Popover** (`All time`, `Last 5m`, `15m`, `30m`, `1h`, `6h`, `24h`, `7d`) paired with **dual From/To Calendar + HH:MM:SS pickers** (auto-seeded to the loaded dataset's date range) and ISO 8601 bounds.
  - **Interactive Cairo Activity Histogram**: Hover any bar for bucket timestamps and error/warning counts; **click-and-drag** across bars to zoom into that exact time slice; **double-click** to reset.
  - **Around-Event Time Zoom**: Click `±1m` / `±5m` in the Inspector or right-click any table row to inspect the window around an event.
- **One-Click Attribute & Correlation Filtering**:
  - Quick filter chips (`All`, `Errors`, `Warnings`, `Slow >=1s`, `5xx`), collapsible advanced filters (`Method`, exact `Status`, ISO `Start`/`End`), `+` filter buttons in the Inspector `Fields` tab, right-click row context menu, and `Follow request/trace/session/user` correlation links.
- **Structured Ingestion & Background Imports**:
  - Imports JSON objects, arrays, `{ "events": [...] }`, JSONL, and NDJSON via native multi-file chooser or **drag-and-drop** anywhere on the window.
  - Runs file reading and parsing on a structured Blood background task (`std.tasks.PoolTasks` + `std.sync.Channel` + `std.sync.Atomic`) with live progress and **Cancel import**.
  - Valid entries survive malformed lines; inspect file/line diagnostics in the **Issues** drawer.
- **Inspector & Persistence**:
  - Resizable 4-tab inspector (`Fields` with `WHY`/`FIX` callouts, `JSON` with **Copy JSON**, `Timeline`, `Session`), `UTC`/`Local` timestamp toggle, `Esc` to close inspector, `Ctrl+Q` to quit.
  - Atomic local persistence for sessions and saved views under `$XDG_DATA_HOME/evlog-lens` (or `$HOME/.local/share/evlog-lens`), with legacy `evlog-explorer-rust` discovery.

## Verify

```sh
blood check
blood test --release
blood lint
```

Tests run headlessly using `std.sys.MemFs`, `std.sys.Clock.Fixed`, and the JSON GUI command/snapshot bridge (no display server required).

## Code Layout

- [`package.blood`](package.blood) — Blood package manifest and Linux GTK3 FFI link configuration.
- [`src/log.blood`](src/log.blood) — Zero-copy JSON path lookup, event normalization, cancellable parser, and pre-compiled search terms.
- [`src/query.blood`](src/query.blood) — Filter state, saved view serialization, validation, and query compilation.
- [`src/dataset.blood`](src/dataset.blood) — Cached `Workspace`, source rebasing, stats/p95 summaries, time-bucketed histogram, and timelines.
- [`src/storage.blood`](src/storage.blood) — Collision-free atomic local persistence for `views.json` and `session.json`.
- [`src/importer.blood`](src/importer.blood) — Cancellable multi-file log reader with progress callbacks and per-file diagnostics.
- [`src/app.blood`](src/app.blood) — Framework-independent `AppState`, actions, scenes, NDJSON export, and SVG logo generation.
- [`src/gui.blood`](src/gui.blood) — Incremental GUI snapshot protocol, command dispatcher, dynamic buffer loop, and structured background import worker.
- [`native/`](native/) — Modular GTK3 + `json-glib` native desktop shell:
  - [`gui_internal.h`](native/gui_internal.h) — Shared widget state and cross-module declarations.
  - [`gui_gtk.c`](native/gui_gtk.c) — Window shell, Graphite CSS, dual calendar popover, drag-and-drop, debounced search, native dialogs, and modular state sync (`sync_header_and_issues`, `sync_toolbar`, `sync_sidebar`, `sync_table`).
  - [`gui_logo.c`](native/gui_logo.c) — Cairo vector brand mark and 128×128 native window/taskbar icon.
  - [`gui_hist.c`](native/gui_hist.c) — Interactive Cairo activity histogram with click-and-drag time brush and hover readout.
  - [`gui_inspector.c`](native/gui_inspector.c) — 4-tab event inspector (`Fields` with `+` filter & `±1m`/`±5m` buttons, `JSON` with clipboard copy, `Timeline`, `Session`).
- [`src/main.blood`](src/main.blood) — CLI argument parsing and application entrypoint.
- [`src/sample.blood`](src/sample.blood) — Embedded 50-event sample incident dataset.
- [`src/tests.blood`](src/tests.blood) — Unit, `MemFs` storage, CLI, GUI bridge, cancellation, and seeded property tests.
