<div align="center">

<img src="https://cdn.jsdelivr.net/gh/elcoosp/aorte@main/docs/logo.png" width="300" alt="aorte logo">

**The CLI experience layer for Blood — docs, completions, config provenance and a 27 ns zero-allocation argv scanner**

Derive-first commands stay exactly as `std.cli` wrote them. aorte adds the layers std leaves out, and a fast path that cuts a 3-token parse from 612 ns to 27 ns (42 ns with the same per-call argv clone, 14.6×; blood 0.0.26, `Mac-mini-2.local` arm64, 2026-12-29; `bench/ledger.jsonl` S1 `parse_ns_per_call`, `fast_scan_ns`, `fast_scan_clone_ns`) without breaking a single test against it.

<a href="https://github.com/elcoosp/aorte/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/elcoosp/aorte/ci.yml?style=flat-square&label=ci" alt="CI status"/></a>
<a href="https://github.com/elcoosp/aorte/releases/latest"><img src="https://img.shields.io/github/v/release/elcoosp/aorte?style=flat-square" alt="Latest release"/></a>
<a href="LICENSE-MIT"><img src="https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue?style=flat-square" alt="License: MIT OR Apache-2.0"/></a>
<a href="workspace.blood"><img src="https://img.shields.io/badge/blood-0.0.26-B3122E?style=flat-square" alt="Blood toolchain 0.0.26"/></a>
<a href="STATUS.md"><img src="https://img.shields.io/badge/tests-159%20passing-brightgreen?style=flat-square" alt="Tests passing"/></a>
<a href="aorte/scanner.blood"><img src="https://img.shields.io/badge/proof-Proof.Proved-B3122E?style=flat-square" alt="Scanner proof"/></a>
<img src="https://img.shields.io/badge/unsafe-0-brightgreen?style=flat-square" alt="Zero unsafe"/>

<p align="center"><a href="#quickstart">Quickstart</a> • <a href="#features">Features</a> • <a href="#the-fast-path">Fast path</a> • <a href="#usage">Usage</a> • <a href="#status">Status</a></p>

</div>

## Quickstart

```sh
export PATH="$HOME/.blood/bin:$PATH"     # blood 0.0.26, Clang 16+
git clone https://github.com/elcoosp/aorte && cd aorte
blood check && blood test                  # 118 tests
blood build bench.main -o /tmp/aorte_bench && /tmp/aorte_bench
```

Your existing `@derive(cli.Command)` type already works — nothing to migrate:

```blood
@derive(cli.Command)
pub struct Greet {
    @cli.Command(short: "n", help: "How many times to greet")
    count: u64 = 1,
    @cli.Command(positional: true, help: "Who to greet")
    names: Vec<str>,
}

pub fn main() -> u8 needs { std.sys.Env, std.sys.Stdio } {
    let ext = aorte.Ext.new("greet")
        .about("Greet people")
        .example("greet twice", "greet -n 2 ana")
        .bind_env("count", "greet.count", "GREET_COUNT")
    aorte.run<Greet>(ext) { g => greet(g) }
}
```

## Features

- **Docs from the same spec** — `aorte.man_page` emits a roff man page and
  `aorte.markdown_page` a markdown tree; both read the one model parsed from
  `cli.help`, so they cannot drift from your flags.
- **Six shells** — bash/zsh/fish through `std.cli`, plus powershell, elvish and
  nushell emitters, and the `__complete` reply protocol, which serves static doc
  spellings plus typed completion providers registered with `Ext.provider`.
- **Config with provenance** — `Cli > Env > File > Default`, every value keeps
  where it came from, secrets render `[redacted]`, and `--aorte-explain` prints
  the chain.
- **Multicall** — one binary, many names: argv0 dispatch, `--aorte-as`,
  busybox first-argument mode.
- **Diagnostics that teach** — edit-distance suggestions, rustc-style caret
  errors, control-character sanitization on every echo, an append-only `AOR-`
  registry.
- **Tested claims** — `argv-golden-v1` records, trycmd-style transcripts, a
  `pkg/verify` model of the scanner phases with `Proof.Proved` asserted in
  the tests, and a benchmark ledger instead of adjectives.
- **A fast path worth the name** — `aorte.scan` parses a 3-token argv in
  **27 ns with zero heap allocations** (42 ns with the same per-call argv clone;
  blood 0.0.26, `Mac-mini-2.local` arm64, 2026-12-29; `bench/ledger.jsonl` S1
  `fast_scan_ns`, `fast_scan_clone_ns`, `fast_scan_heap_allocs`), against
  612 ns for `aorte.parse` (`parse_ns_per_call`), with subcommands, aliases,
  negation and relations.

## The fast path

`std.cli`'s reusable-spec parse measured 493 ns on blood 0.0.26
(`bench/ledger.jsonl` S1 `parse_prepared_ns_per_call`; includes a per-call argv
clone), and `cli.matches(spec.clone(), args)` 444 ns (`matches_ns`):
`cli.Spec` is `move`-only and `cli.Matches` is sealed. aorte's answer is its own
matcher.

```blood
let table = aorte.fast_table(aorte.spec_for<Greet>(ext), ext)  // once, 19.4 µs
let s = aorte.Scratch.new()
let _ = aorte.scan(table, argv, mut s)?                        // 27 ns (42 w/ argv clone), 0 allocs
let count = s.uint(table, argv, "count", 1)
let names = s.rest(argv)                                       // positionals
let cmd   = s.sub(table)                                       // chosen subcommand
```

With `impl aorte.FromFound for Greet` — ten lines, or generated by
`tools/aorte-gen/gen.py` from your struct source — it becomes one call:

```blood
let g = aorte.parse_fast<Greet>(table, argv)?
```

Parity with `std.cli` is checked on a 10-case argv matrix, a 43-vector
`argv-golden-v1` parity corpus covering required fields, empty enum, unexpected
operands, arity > 1, `--no-` negation, empty `--name=` values and `--` (gate G1
asserts ≥ 30), and a 60-case generated fuzz corpus comparing accept/reject
**and** the decoded values, and the zero-allocation claim is a
`@budget(max_heap_allocs: 0)` test.

Measured on `Mac-mini-2.local` (arm64), blood 0.0.26, release build, 50 000
iterations, min of five runs, in a quiet window (1-minute load average 7.79 at
start; `sh bench/run.sh /tmp/aorte-bench`); each figure is the matching 0.0.26
`bench/ledger.jsonl` S1 record (`heap_allocs_parse_total` is the 0.0.23 record;
setup costs are measured separately as `argv_clone_ns` 16, `ext_build_ns` 21,
`scratch_new_ns` 9, so both parse and scan pay the same per-call argv clone):

| path | ns / call | heap allocs |
|---|---|---|
| `aorte.parse` (incl. ext build + argv clone) | 612 | 10 |
| `aorte.parse_prepared` (incl. argv clone) | 493 | 10 |
| `aorte.scan` | **27** (42 with argv clone) | **0** |
| `aorte.man_page` → `man_prepared` | 4052 → **1892** | — |

Startup and binary size (S4/S5) and a tiny Rust clap 4.6.10 CLI parsing the same
3-token argv (`bench/competitors/clap`, built only by `bench/run.sh`, never by
CI) measured the same way:

| metric | aorte | std.cli | clap |
|---|---|---|---|
| startup `--version`, median | **3.856 ms** | 5.733 ms | 5.461 ms |
| process `-n 2 --tls`, median | **4.513 ms** | 5.592 ms | 5.487 ms |
| binary size | 633 451 B (+18 B vs std.cli) | 633 433 B | **518 016 B** |
| in-process parse (with argv clone) | **493 ns** | 444 ns | 4005 ns |

aorte wins on parse latency, process wall time and binary size against std.cli
(+18 B, inside the +15 KB S5 budget after the explain stack became opt-in); it
loses on command construction (`describe_ns` 175 vs clap's 113) and clap is
115 435 B smaller than aorte. The ledger keys
are `startup_version_aorte_ms`, `startup_version_std_ms`,
`startup_version_clap_ms`, `parse_wall_aorte_ms`, `parse_wall_std_ms`,
`parse_wall_clap_ms`, `startup_aorte_bytes`, `startup_std_bytes`,
`startup_clap_bytes`, `binary_delta_bytes`, `parse_prepared_ns_per_call`,
`clap_parse_ns`, `describe_ns`, `clap_build_ns`, and `fast_scan_ns`.

The breakdown behind each number lives in [`bench/CLAIMS.md`](bench/CLAIMS.md)
with its ledger record.

## Usage

**Prepare once, parse or render many times**

```blood
let cmd = aorte.prepare<Greet>(ext())          // spec + model built once
let g   = aorte.parse_prepared<Greet>(cmd, argv)?
let man = aorte.man_prepared(cmd)
```

**Subcommands on one enum, one entry point**

```blood
@derive(cli.Command)
pub enum Cmd {
    Check { format: str = "tty", out: str = "" },
    Extract { locale: str = "en" },
    Doctor,
}

pub fn main() -> u8 needs { std.sys.Env, std.sys.Stdio } {
    aorte.run<Cmd>(ext()) { c => match c {
        Cmd.Check { format, out } => check(format, out),
        Cmd.Extract { locale } => extract(locale),
        Cmd.Doctor => doctor(),
    } }
}
```

`aorte.run` reads the process args, dispatches the subcommand, answers `--help` and
`--version`, and exits `2` on a usage refusal — the body's `u8` is the exit code.
Annotate a variant field with `@cli.Command(short: "o", long: "out", help: "…")` to pick
its spelling. For a per-subcommand `Ext`, build one in the match arm and take its help
surface from `aorte.parse_help(cli.help(aorte.spec_for<Cmd>(ext), cli.ROOT_CMD, cli.HelpLevel.All), "tool")`.

**Config layers with provenance**

```blood
let ext = aorte.Ext.new("serve")
    .bind_env("port", "serve.port", "PORT")
    .bind_secret("token", "serve.token")
let rows = aorte.resolve(ext.binds, cli_values, env_values, file_values)
let lines = aorte.explain_rows(rows)           // secrets print [redacted]
```

**Multicall**

```sh
ln -s tool add && ln -s tool rm
tool --aorte-as rm file
```

**Everything else**

| Layer | Module |
|---|---|
| Model, metadata | `aorte/model.blood`, `aorte/ext.blood` |
| Entry points, directives | `aorte/parse.blood`, `aorte/prepared.blood` |
| Zero-alloc scanner, `FromFound` | `aorte/fast.blood`, `aorte/from_found.blood` |
| Sources, multicall | `aorte/source.blood`, `aorte/multicall.blood` |
| Docs, completion | `aorte/man.blood`, `aorte/markdown.blood`, `aorte/shells.blood` |
| Diagnostics, explain | `aorte/diag.blood`, `aorte/explain.blood` |
| Testing, proofs, bench | `aorte/golden.blood`, `aorte/transcript.blood`, `aorte/differential.blood`, `aorte/scanner.blood`, `bench/` |

## How it works

```mermaid
flowchart TD
    A["@derive(cli.Command)"] --> B["cli.Spec"]
    B --> C["cli.help(spec, root, .All)"]
    C --> D["aorte.CommandDoc"]
    D --> E["man · markdown · completion · explain · diagram · diagnostics"]
    B --> F["aorte.fast_table"]
    F --> G["aorte.scan(table, argv, scratch)<br/>27 ns · 0 allocs"]
```

`aorte.CommandDoc` is parsed from the public help surface because `cli.Arg`'s
help, defaults and spellings are private to `std.cli`; the help-parity tests keep
that bridge honest. `aorte.Ext` carries the metadata std has no place for —
examples, config binds, aliases, relations, negations, delimiters.

## Status

- **Maturity:** v0.1.0, pre-alpha, pinned to Blood 0.0.26. `std.cli` is the
  semantic reference; the differential lane is the referee.
- **Platforms:** macOS 15+ arm64 and Linux (whatever Blood 0.0.26 builds on).
- **Known limits:** the zero-alloc fast path covers flat commands and
  subcommands — no env fallback, `arity > 1`, or grouped options; `aorte.parse`
  is bounded by `std.cli`. No argfiles, by design.
- **Issues and questions:** [GitHub issues](https://github.com/elcoosp/aorte/issues).

## Fuzzing

`fuzz/` is a workspace member that drives aorte with
[coag](https://github.com/elcoosp/coag) (`0.1.0`, pinned by tag in
`fuzz/package.lock`). Five targets, one per property family:

| Target | Family | Property |
|---|---|---|
| `completion` | `shells.candidates_for` | candidates are exactly the doc spellings that start with the prefix, sorted and inside the prefix |
| `man_roff` | `man.man_from_doc` | a dot-leading line in any rendered value cannot reach the page as a raw roff request |
| `provenance` | `source.resolve`, `source.explain_rows` | the fixed precedence Cli > Env > File > Default, its shadowed layers, and the secret redaction |
| `config_file` | `source.load_file_values` | the line discipline (blank, comment, keyless) and the key/value shape |
| `argv` | `argv_for`, `differential.run_case` | a doc-shaped argv never traps the parser and two runs agree |

```bash
blood test -k gate                  # the CI gate: 1024 execs per target + the ledger ratchet
blood build aorte.fuzz.main -o ./fuzz-run
FUZZ_EXECS=2000000 FUZZ_WORKERS=8 FUZZ_SEED=3232301065 ./fuzz-run
```

`fuzz/ledger/*.jsonl` is the reference run at `FUZZ_SEED=3232301057`, 1024 execs,
2 workers — the seed and width the gate test uses. The gate test runs the same
campaign and fails on any `coag.report.ratchet` regression of `edges`,
`edge_buckets` or `milestones`.

Last run: **8 seeds × 5 targets × 2,000,000 execs (80,000,000 executions), 0
failures**; the gate itself at 1024 execs per target, 0 failures.

The properties found two defects in aorte, both fixed in
[986f5cf](https://github.com/elcoosp/aorte/commit/986f5cf): `roff_escape`
escaped a leading dot on the first line only (a multi-line value could inject a
roff request line) and no longer rewrites inner dots, and `load_file_values`
accepted a line with nothing before the `=` as a binding with an empty key.

## Learn more

- [ARCHITECTURE.md](ARCHITECTURE.md) — ground truth, design, ADRs
- [ROADMAP.md](ROADMAP.md) — milestones and gates
- [STATUS.md](STATUS.md) — handoff log
- [bench/CLAIMS.md](bench/CLAIMS.md) — the numbers and their ledger records
- [examples/](examples) — greet, todo, multicall, config-layered, orm
