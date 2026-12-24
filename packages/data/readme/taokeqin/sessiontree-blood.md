# SessionTree in Blood

A Blood-language port of SessionTree using Blood's `ui` package for the native desktop window.
It reads the same local agent logs and SQLite stores as the Rust app, builds the same
agent → project → session tree, and offers the same CLI entry points.

The desktop UI uses a modern macOS dark layout with a responsive treemap, a native-feeling
toolbar, overview/review/live sidebar panels, share masking, and English / 简体中文 / 日本語
translations.

## Build and run

```sh
blood pkg lock     # fetch and verify packages (first checkout only)
blood check
blood test
blood build sessiontree.main -o sessiontree
```

Then:

```sh
./sessiontree                 # native window (ui package)
./sessiontree --scan          # print a text summary of all local sessions
./sessiontree --live          # running agent processes, table
./sessiontree --live --json   # machine-readable live report
./sessiontree --version
```

`--target` can be passed to `blood build` for cross builds.

## What it reads

Claude Code, Codex, Pi, DeepSeek Harness (dsh), ZCode, Antigravity, Kiro, OpenCode, MiMo Code,
Cursor and Copilot, using the same locations and environment overrides as the Rust app
(`SESSIONTREE_*_ROOT`, `SESSIONTREE_*_DB`, `SESSIONTREE_CLAUDE_ROOT`, etc.).

The metadata cache lives in the app data directory as `session-index-blood.json`. On first use it
also reads an existing Rust `session-index.json` as a warm start, and reuses entries whose file
mtime and size still match.

## Desktop app

The window shows the drill-down treemap, metric/range controls (tokens, cost, messages; All/1D/
7D/30D/90D/custom), search across agents/projects/sessions, details and signals, the Review
findings, the Live process panel, the Compare agents sheet, the custom range sheet and the
Share sheet. Share can mask names and numbers into a copied summary, copy a Markdown report or
CSV, or save a window PNG. The language button cycles English / 简体中文 / 日本語.

Limitations compared with the Rust app: the share sheet copies a redacted Markdown summary
rather than rendering a separate PNG poster; the ESR/NSh window title-bar integration is replaced
by the standard Blood `ui` window; numerals are formatted without the Rust global hide-number
hook outside the share summary.
