<div align="center">
  <img src="https://cdn.jsdelivr.net/gh/elcoosp/thrombin@main/docs/logo.png" alt="Thrombin Logo" width="300"/>
  <p>
    <strong>Typed errors and diagnostics for Blood: derive once, render terminal, JSON, logs and CI.</strong><br/>
    Thrombin turns a plain Blood enum into a structured diagnostic with codes, help, severity, retry hints and causal chains. An erased <code>Report</code> carries context through your APIs, then renders the same error as a terminal report, compact line, JSON or GitHub annotation with sanitization on by default.
  </p>
  <p>
    <a href="https://github.com/elcoosp/thrombin/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/elcoosp/thrombin/ci.yml?style=flat-square&label=ci" alt="CI status"/></a>
    <a href="https://github.com/elcoosp/thrombin/releases/tag/v0.2.0"><img src="https://img.shields.io/badge/version-0.2.0-blue?style=flat-square" alt="Version 0.2.0"/></a>
    <a href="LICENSE-MIT"><img src="https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue?style=flat-square" alt="License: MIT OR Apache-2.0"/></a>
    <a href="workspace.blood"><img src="https://img.shields.io/badge/blood-0.0.26-B3122E?style=flat-square" alt="Blood toolchain 0.0.26"/></a>
    <a href="docs/STATUS.md"><img src="https://img.shields.io/badge/tests-195%20passing-brightgreen?style=flat-square" alt="195 tests passing"/></a>
    <a href="docs/CLAIMS.md"><img src="https://img.shields.io/badge/unsafe-0-brightgreen?style=flat-square" alt="Zero unsafe"/></a>
    <a href="ROADMAP.md"><img src="https://img.shields.io/badge/gates-10%20passing-B3122E?style=flat-square" alt="10 gates passing"/></a>
  </p>
  <p>
    <a href="#quickstart">Quickstart</a> •
    <a href="#usage">Usage</a> •
    <a href="#benchmarks">Benchmarks</a> •
    <a href="#fuzzing">Fuzzing</a> •
    <a href="#adopting-thrombin">Adopting</a> •
    <a href="#how-it-works">How it works</a> •
    <a href="ARCHITECTURE.md">Architecture</a>
  </p>
</div>

![Thrombin rendering a config error reported from a real example](https://cdn.jsdelivr.net/gh/elcoosp/thrombin@main/docs/demo.png)

## Quickstart

Requires Blood 0.0.26 (`blood --version`). The repository is a Blood workspace; the `thrombin` library has no dependencies.

```bash
git clone https://github.com/elcoosp/thrombin.git
cd thrombin
export PATH="$HOME/.blood/bin:$PATH"
blood load .
blood run example.config.main
```

The example exits with status `1` and prints:

```text
error[CFG-002]: invalid value for server.port: expected `number` at column 12
  help: fix the value in the settings file
  see: https://example.dev/errors/
  at: examples/config/main.blood:44:5
  context: loading settings
    with: path=/etc/app/settings.toml
  context: reading server section
    at: examples/config/main.blood:44:5
  note: run `app init --check` to validate the file
  caused by:
    1. expected `number` at column 12
```

Run the whole suite with `blood check && blood lint && blood test` (195 tests).

## Features

- **One derive, full diagnostics.** `@derive(thrombin.Error)` generates `Show`, the `Diagnostic` impl and direct methods (`e.code()`, `e.help()`, `e.severity()`, `e.causes()`) from template attributes. Variants without a message fall back to a readable rendering, so adoption never blocks.
- **Erased `Report` with context.** Build a `fails { thrombin.Report }` from any derived error, chain `.ctx(...)`, attachments `.with(...)`, `.note(...)`, and recover the typed error with `.is::<T>()` / `.take::<T>()`.
- **Four output shapes.** `Graphical`, `Compact`, `Json` and `Github` handlers, plus `Group` aggregation for multi-error workflows and exit codes derived from severity.
- **Secure terminal output by default.** Control bytes (ANSI, C0, DEL, C1) are escaped in text handlers, GitHub annotation escaping covers `%`, commas, colons and newlines, metadata can be clamped with `max_text_bytes`, and `jsonrpc_string` safely encodes untrusted JSON-RPC ids.
- **Ecosystem adapters.** `std.log`, OpenTelemetry log records, HTTP status/bodies, JSON-RPC/MCP envelopes, GitHub annotations and opt-in backtrace frames.
- **Zero dependencies and no ambient authority.** `caps: []`, no FFI, no `unsafe`, no clock or environment reads inside the library.

## How it works

```mermaid
flowchart TD
    E["@derive(thrombin.Error)<br/>enum / struct"] --> C["core<br/>Diagnostic · Severity · RetryHint · Site"]
    E --> R["Report<br/>erased metadata + context frames"]
    R --> S["Snapshot<br/>neutral interop model"]
    R --> H["render<br/>Graphical · Compact · Json · Github"]
    S --> H
    H --> I["integrations<br/>std.log · OTel · HTTP · MCP · GitHub"]
    R --> X["explain registry / CLI"]
```

The derive is compile-time Blood (`std.meta`): it emits plain `Show` and `Diagnostic` code, so constructing or propagating a typed error allocates nothing beyond its own fields. `Report` is the erasure boundary: it captures metadata, the rendered message, causes and a JSON payload for typed downcast, then carries a chain of context frames. Renderers read the report directly without cloning it, escape untrusted text, and write one output buffer. The full API contract, invariants and ADRs live in [ARCHITECTURE.md](ARCHITECTURE.md); the threat model and benchmark log live in [docs/hardening.md](docs/hardening.md).

## Usage

### Typed errors

```blood
@derive(thrombin.Error, std.Json)
@thrombin.Error(code: "CFG-000", url: "https://example.dev/errors/")
pub enum ConfigError {
    @thrombin.Error(error: "config file {path} not found", code: "CFG-001", help: "run `app init` first")
    Missing { path: str },

    @thrombin.Error(error: "invalid value for {key}: {reason}", code: "CFG-002", http: 400)
    Invalid {
        key: str,
        @thrombin.Error(source: true)
        reason: ParseError,
    },
}
```

Templates support `{field}`, positional `{0}`, and literal `{{` / `}}`. Attributes cover `error`, `code`, `help`, `url`, `severity`, `http`, `retryable`, `backoff_ms`, `max_attempts`, `source`, and `transparent`. A field marked `from: true` on a single-field variant also generates `T.from(cause)`.

### Erased report, context, and exit code

```blood
pub fn main() -> u8 {
    let r: thrombin.Report = thrombin.Report.from<ConfigError>(ConfigError.Missing { path: "/etc/app.toml" })
    let r: thrombin.Report = thrombin.Report.ctx_at(move r, thrombin.Site.at("src/config.blood", 12u32, 5u32), "loading settings")
    let r: thrombin.Report = thrombin.Report.with(move r, "path", "/etc/app.toml")
    std.os.print("${thrombin.Report.render(move r, thrombin.Handler.Graphical)}\n")
    thrombin.Report.exit_code(r)
}
```

`RenderOptions` adds `width` wrapping, explicit backtrace frames, `sanitize`, and `max_text_bytes`:

```blood
let o: thrombin.RenderOptions = thrombin.RenderOptions { width: 80u32, max_text_bytes: 512u64, ..thrombin.RenderOptions.default() }
thrombin.Report.render_with(move r, thrombin.Handler.Graphical, o)
```

### Integrations

```blood
thrombin.Report.log(r)                                      // std.log at the derived level
thrombin.Report.otel(r, trace_id, span_id)                // OTel-shaped JSON record
let (status, body) = (thrombin.Report.status(r), thrombin.Report.http_json(r))
thrombin.Report.jsonrpc_string(r, untrusted_id)           // safe JSON-RPC / MCP error envelope
thrombin.Report.github(r)                                 // ::error annotations for GitHub Actions
```

The CLI explains registered codes:

```bash
blood run thrombin.cli.main -- explain THR-001   # 0: known code
blood run thrombin.cli.main -- explain --list    # 0: list codes
blood run thrombin.cli.main -- explain NOPE      # 2: unknown code
```

More runnable examples: [examples/config](examples/config) and [examples/report](examples/report).

## Benchmarks

Measured on an Apple M4 Mac mini (`Mac16,10`), Blood 0.0.26, release build, 2026-12-29; median of 5 samples, host load1 4.30→4.83. Reproduce on a quiet host (load average < 8) with five samples:

```bash
if [ -r /proc/loadavg ]; then LOAD=$(awk '{print $1}' /proc/loadavg); else LOAD=$(sysctl -n vm.loadavg | awk '{print $2}'); fi
[ "$(awk -v l="$LOAD" 'BEGIN {print (l + 0 < 8) ? 1 : 0}')" = 1 ] || { echo "host not quiet: load $LOAD"; exit 1; }
for sample in 1 2 3 4 5; do
  echo "--- sample $sample (load $LOAD) ---"
  blood test bench --release --show-output
done
```

| Workload | Iterations | ns/op |
|---|---:|---:|
| loop + `black_box` barrier (baseline) | 100,000 | 0.2 |
| happy path: `fails` returns Ok, `?` propagation | 100,000 | 1.2 |
| error construct: derived error, no formatting | 100,000 | 0.3 |
| `Show`: `std.text.show(err)` | 100,000 | 26.5 |
| `Report.from(err)` (metadata + JSON payload) | 100,000 | 57.9 |
| `Report.ctx` frame push | 50,000 | 23.0 |
| `Report.render` Graphical | 10,000 | 232.1 |
| `Report.render` Compact | 10,000 | 132.8 |
| `Report.render` Json | 10,000 | 282.7 |
| `Snapshot.json` | 10,000 | 297.2 |
| `sanitize_text` clean / hostile | 10,000 | 57.7 / 133.3 |
| `clamp_text` (UTF-8, max 32) | 10,000 | 14.6 |
| `Report.take` hit / miss | 5,000 | 36.6 / 24.1 |

The typed path stays allocation-free until display. The erasure boundary (`Report.from`) materialises metadata and the JSON payload once; renderers read the report directly without cloning it. Timings vary with machine load; the complete workload list and security threat table are in [docs/hardening.md](docs/hardening.md).

## Fuzzing

The `fuzz/` workspace member dogfoods [coag](https://github.com/elcoosp/coag), Blood's fuzzing and property-campaign runner, against thrombin's public invariants. The `thrombin` library package stays at `caps: []` with zero dependencies; only `thrombin.fuzz` depends on coag, pinned to the GitHub tag `v0.1.1` in `fuzz/package.blood` and `package.lock`.

Six coag targets run in parallel worker campaigns:

| Target | Invariants checked |
|---|---|
| `thrombin-report-roundtrip` | derived metadata survives context/attachments/notes, `Report.is`/`Report.take` return the original error, exit code matches severity |
| `thrombin-render-invariants` | all four handlers are deterministic and non-empty; sanitize on with color off leaks no control bytes |
| `thrombin-sanitize-clamp` | `sanitize_text` removes and is idempotent on hostile C0/C1/DEL input; `clamp_text` respects its byte ceiling and is idempotent |
| `thrombin-group-aggregate` | group length, codes, max severity, merge counts and all four group renderers agree |
| `thrombin-snapshot-json` | `Snapshot.json`, `Snapshot.json_with` and `Report.jsonrpc_string` emit JSON objects with no raw C0/DEL bytes |
| `thrombin-github-annotations` | GitHub handler emits `::` annotations with sanitized values and no forbidden control bytes |

Run the light CI gate (6 targets × 256 executions each, 2 workers):

```bash
blood test -k 'gate G9'
```

Run the full reference campaign (6 targets × 8192 executions each, 4 workers, writes the ledger):

```bash
blood run thrombin.fuzz.main
```

The committed reference run is in [ledger/thrombin.jsonl](ledger/thrombin.jsonl): 49,152 executions, 0 failures, every verdict `Sampled` (novel edges 18 / 13 / 10 / 9 / 5 / 4). The fuzz harness also surfaced a packaging bug upstream in coag (sub-packages declared `caps: []` so external consumers could not grant the capabilities their own code needed, [elcoosp/coag#2](https://github.com/elcoosp/coag/issues/2)), fixed upstream in v0.1.1. No thrombin invariant failed.

## Adopting thrombin

Thrombin can sit underneath another library's diagnostics without requiring that library to replace its own error model. Add it as a pinned GitHub dependency (`blood pkg add github:elcoosp/thrombin@<commit> --path thrombin --name thrombin`) or use the two integration forms below.

### Typed error enums

If a library owns an error enum, derive the diagnostic once and erase it at API boundaries:

```blood
@derive(thrombin.Error, Eq, std.Json)
@thrombin.Error(url: "https://example.dev/errors/")
pub enum StoreError {
    @thrombin.Error(error: "row {id} not found", code: "STORE-404", help: "refresh the table", http: 404)
    RowMissing { id: str },

    @thrombin.Error(error: "write conflict on {table}", code: "STORE-409", severity: "warning", retryable: true, backoff_ms: 50, max_attempts: 3)
    Conflict { table: str },
}

let r: thrombin.Report = thrombin.Report.from<StoreError>(StoreError.RowMissing { id: "42" })
let text: str = thrombin.Report.render(r, thrombin.Handler.Compact)
```

Return `fails { thrombin.Report }` across the API, or convert at the boundary with `Report.from<T>(e)`.

### Existing diagnostic models

A library that already produces messages, codes, severities or source locations can build a neutral `Snapshot` and render it with thrombin, without deriving anything. `Snapshot.render` and `Snapshot.render_with` run the same four handlers, including sanitization and width options:

```blood
let snap: thrombin.Snapshot = thrombin.Snapshot {
    kind: "example.Diagnostic",
    message: message,
    code: "EX-001",
    severity: thrombin.Severity.Error,
    help: help,
    url: "",
    retry: thrombin.RetryHint.none(),
    http_status: 422u16,
    causes: [],
    context: [thrombin.Frame {
        message: "compiling unit",
        site: thrombin.Site.at(file, line, col),
        attachments: [],
        notes: [],
    }],
    attachments: [],
    notes: [],
    payload: "",
    site: thrombin.Site.at(file, line, col),
    backtrace: [],
}
let cli_text: str = thrombin.Snapshot.render_with(
    snap,
    thrombin.Handler.Graphical,
    thrombin.RenderOptions { color: true, width: 80u32, ..thrombin.RenderOptions.default() },
)
```

Use `Snapshot.render` for the default options, or `Snapshot.render_with` to control color, width, sanitization and text clamping. `Report.snapshot(r)` exports a report, and `Report.from_snapshot(s)` rehydrates a snapshot for rendering.

## Status and support

> [!NOTE]
> Pre-1.0 (v0.1). Tested on Blood 0.0.26 with `blood check` clean, `blood lint` at zero findings and 195 passing tests. The `thrombin` package declares `caps: []` and has no dependencies.

Known limits, all upstream-blocked and documented in [ROADMAP.md](ROADMAP.md):

- `.ctx` cannot capture caller file:line yet: Blood 0.0.26 reports `@caller`/`std.Site` as `not_built_yet`. Use `.ctx_at(Site.at(file, line, col), ...)`.
- Blood has no `dyn`/`Any`, so `Report` captures metadata and a JSON payload at creation rather than lazily.
- Backtraces are explicit `Report.bt` frames, not symbolicated stacks.

Questions and bug reports: [open an issue](https://github.com/elcoosp/thrombin/issues).

## Learn more

- [ARCHITECTURE.md](ARCHITECTURE.md) — layers, frozen API, derive semantics, ADRs.
- [ROADMAP.md](ROADMAP.md) — milestones, gates and known gaps.
- [docs/STATUS.md](docs/STATUS.md) — ratchet gate floors and verified state.
- [docs/CLAIMS.md](docs/CLAIMS.md) — claims ledger with evidence pointers.
- [docs/hardening.md](docs/hardening.md) — security threat model, mitigations and benchmark measurements.
- [examples/](examples) — runnable config-error and multi-error examples.
- [AGENTS.md](AGENTS.md) — contributor and agent protocol.
