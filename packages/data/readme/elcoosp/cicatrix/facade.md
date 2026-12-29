<div align="center">
  <img src="https://cdn.jsdelivr.net/gh/elcoosp/cicatrix@main/docs/logo.png" alt="cicatrix Logo" width="300"/>
  <p>
    <strong>Incremental computation engine for Blood: memoized queries, dependency scars, red-green validation and early cutoff.</strong><br/>
    You declare inputs and pure queries; cicatrix remembers the exact dependency edges behind every result and re-executes only what an edit actually changed. Built for compilers, language servers and build systems that must answer in milliseconds after an edit, with an explainable trace of every recomputation.
  </p>
  <p>
    <a href="https://github.com/elcoosp/cicatrix/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/elcoosp/cicatrix/ci.yml?style=flat-square&label=ci" alt="CI status"/></a>
    <a href="cicatrix.blood"><img src="https://img.shields.io/badge/version-0.1.0-blue?style=flat-square" alt="Version 0.1.0"/></a>
    <a href="LICENSE-MIT"><img src="https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue?style=flat-square" alt="License: MIT OR Apache-2.0"/></a>
    <a href="workspace.blood"><img src="https://img.shields.io/badge/blood-0.0.26-B3122E?style=flat-square" alt="Blood toolchain 0.0.26"/></a>
    <a href="docs/STATUS.md"><img src="https://img.shields.io/badge/tests-311%20passing-brightgreen?style=flat-square" alt="Tests passing"/></a>
    <a href="docs/CLAIMS.md"><img src="https://img.shields.io/badge/unsafe-0-brightgreen?style=flat-square" alt="Zero unsafe"/></a>
    <a href="ROADMAP.md"><img src="https://img.shields.io/badge/gates-27-B3122E?style=flat-square" alt="27 gates"/></a>
  </p>
  <p>
    <a href="#quickstart">Quickstart</a> •
    <a href="#features">Features</a> •
    <a href="#how-it-works">How it works</a> •
    <a href="#usage">Usage</a> •
    <a href="#benchmarks">Benchmarks</a> •
    <a href="docs/guide.md">Guide</a>
  </p>
</div>

## Quickstart

Requires [Blood](https://github.com/anomalyco/blood) v0.0.26 or newer (`blood --version`).

```bash
git clone https://github.com/elcoosp/cicatrix
cd cicatrix
export PATH="$HOME/.blood/bin:$PATH"
blood load .
blood test -k 'gate G0'
```

```text
ok: load
ok listed=0 picked=3 executed=0 passed=3 failed=0 skipped=0 refused=0 cached=3
```

Run the whole suite with `blood test`; the performance gates read `slo.toml` and need the optimised
build: `blood test -k 'gate G10' --release`.

## Features

- **Memoized answers with their proof**: every cached value keeps `changed_at`, `verified_at` and the exact dependency list recorded during its last execution.
- **Red-green validation and early cutoff**: a suspect entry re-checks only its dependencies, and a recomputed value with an unchanged fingerprint does not disturb its consumers (diamond edit: 1 execution, 1 cutoff).
- **Durable memos in a checksummed CIC1 store**: records reload *unverified* and are revalidated against the current revision; a corrupt record is never turned into a value.
- **Shared snapshots across fibers**: revision-pinned snapshots, per-slot single flight, snapshot-level cancellation — eight fibers run 3.7× faster than one.
- **Explainability**: execution events, counters, a provenance trace (`Runtime.explain`), a Graphviz dump, and a store-only CLI (`inspect`, `list`, `verify`, `gc`, `explain`, `dot`).
- **Bounded and deterministic**: an event ring bounded by capacity, eviction that never changes a returned value, a model oracle over random DAGs, and 19 gates (G0–G19) green on `main`.

## How it works

Two stamps per entry carry the algorithm: `changed_at` (when the value actually changed) and `verified_at`
(when its dependency list was last known valid). A snapshot pins the revision; a query call either hits a
fresh entry, validates the suspect entry's dependencies, or executes the query and records the edges it
read through `Db`. A recomputed value whose fingerprint equals the previous one is a cutoff: its
`changed_at` stays behind and its consumers do not move.

```mermaid
flowchart LR
  input["input: source"] --> tokens --> names
  tokens --> doc
  names --> types
  doc --> types
  types --> diagnostics
```

| Package | Directory | Role |
|---|---|---|
| `cicatrix.core` | `core/` | fingerprints, stamps, slots, deps, codecs, `Error` |
| `cicatrix.memo` | `memo/` | memo `Entry`, `Table`, eviction |
| `cicatrix.graph` | `graph/` | `Active` cycle stack, validation predicates |
| `cicatrix.engine` | `engine/` | `Runtime`, `Snapshot`, `Db`, fetch / validate / execute |
| `cicatrix.disk` | `disk/` | CIC1 record codec and the durable `Store` |
| `cicatrix.obs` | `obs/` | events, stats, traces, DOT rendering |
| `cicatrix.cli` | `cli/` | the `cicatrix` binary |
| `cicatrix.bench` | `bench/` | workloads B1–B7 and the SLO ledger |
| `cicatrix.examples` | `examples/` | miniature compiler pipeline |
| `cicatrix.gates` | `gates/` | one file per gate, G0–G19 |

## Usage

A host registers inputs, declares derived queries with `impl cicatrix.engine.Query` (whose `compute` reads
dependencies through `db`), writes inputs with `Runtime.set`, and reads through a revision-pinned snapshot:

```blood
namespace host

/// A derived query: reads the `source` input and memoizes its byte length.
struct SourceLen {}

impl cicatrix.engine.Query for SourceLen {
    fn spec() -> cicatrix.core.Spec {
        cicatrix.core.Spec { name: "source_len", version: 1u32, kind: .Derived, durability: .Low }
    }

    fn compute(db: cicatrix.engine.Db, key: cicatrix.core.Key) -> cicatrix.core.Value fails { cicatrix.core.Error } {
        let src: cicatrix.core.Value = cicatrix.engine.Db.get_by(
            db,
            cicatrix.core.QueryId { name: "source", version: 1u32 },
            key,
        )?
        match cicatrix.core.Value.as_str(src) {
            .Some(s) => cicatrix.core.Value.from_u64(s.len()),
            .None => cicatrix.core.Value.from_u64(0u64),
        }
    }
}

priv fn close_snap(move snap: cicatrix.engine.Snapshot) {
    cicatrix.engine.Snapshot.close(move snap)
}

priv fn close_rt(move rt: cicatrix.engine.Runtime) needs { std.sys.Fs } {
    let _ = try { cicatrix.engine.Runtime.close(move rt)? } catch { e => { let _ = e; 0u64 } }
}

pub fn source_len_demo() -> u64 needs { std.sys.Fs } fails { cicatrix.core.Error } {
    let rt: cicatrix.engine.Runtime = cicatrix.engine.Runtime.new(cicatrix.engine.Options { event_capacity: 1024u64 })?
    defer close_rt(move rt)
    let source: cicatrix.core.QueryId = cicatrix.engine.Runtime.input(mut rt, cicatrix.core.Spec {
        name: "source", version: 1u32, kind: .Input, durability: .Low,
    })?
    let _ = cicatrix.engine.Runtime.declare<SourceLen>(mut rt)?
    let key: cicatrix.core.Key = cicatrix.core.Key.from_str("a.bf")
    let _ = cicatrix.engine.Runtime.set(mut rt, source, key.clone(), cicatrix.core.Value.from_str("fn alpha() {}"))?
    let snap: cicatrix.engine.Snapshot = cicatrix.engine.Runtime.snapshot(rt)?
    defer close_snap(move snap)
    let out: cicatrix.core.Value = cicatrix.engine.Snapshot.get<SourceLen>(snap, key)?
    cicatrix.core.Value.as_u64(out) ?? 0u64
}
```

The host package needs `Dep { name: "cicatrix.engine", caps: [.Fs] }` and the callers need
`needs { std.sys.Fs }`. The full walkthrough — query graph, snapshot loop, durable runtime, explain and
the CLI tour — is in [docs/guide.md](docs/guide.md).

### CLI

Built with `blood build cli -o cicatrix`; it reads a store directory and never builds a runtime.

| Command | Output |
|---|---|
| `cicatrix version` | `cicatrix 0.1.0 format 1` |
| `cicatrix inspect <dir>` | `empty`, or count / bytes / epoch / format |
| `cicatrix list <dir> [--query Q] [--limit N]` | one line per entry |
| `cicatrix verify <dir>` | `ok / corrupt / skipped`, exit 3 when anything is corrupt |
| `cicatrix gc <dir> [--max-entries N] [--dry-run]` | `removed` / `bytes` |
| `cicatrix explain <dir> <query> <key8-or-hex>` | the stored trace of one entry |
| `cicatrix dot <dir>` | Graphviz DOT of the stored dependency graph |

## Benchmarks

Method: `blood test -k 'gate G10' --release` on an arm64 Mac mini (M4, 10 cores), median of five timed
passes after one warm-up; thresholds live in [slo.toml](slo.toml), the harness in
[bench/bench.blood](bench/bench.blood).

| Id | Workload | Budget | Measured |
|---|---|---|---|
| B1 | warm hits: 1000 entries, 1000000 calls | ≤ 400 ns/hit, ≤ 1 alloc | 215 ns/hit |
| B2 | cold chain: 10000 queries | ≤ 50 ms, ≤ 5 µs/query | 1.48 µs/query |
| B3 | diamond edit: 8 levels, 511 nodes | ≤ 8 executions, ≥ 1 cutoff | 1 execution, 1 cutoff |
| B4 | one-edit graph: 1000 chains of 100, 100000 nodes | ≤ 500 executions, ≤ 0.5 % of cold, ≥ 99.5 % hits | 100 executions, 99.9 % hits |
| B5 | parallel: 8 fibers × 5000 chains | ≥ 2.5× | 3.7× |
| B6 | restore: 10000 entries, 1000 roots | ≤ 300 ms, ≤ 1 % executions | 24.1 ms, 0 executions |
| B7 | cycle detection: depth 100 | ≤ 300 µs | 69 µs |

Budgets derived from measurement are recorded as ADRs in [docs/decisions/](docs/decisions/):

- [ADR-001-b1-hit-allocation-floor.md](docs/decisions/ADR-001-b1-hit-allocation-floor.md) — the hit path allocates exactly one block: the returned `Value`.
- [ADR-002-b7-cycle-budget.md](docs/decisions/ADR-002-b7-cycle-budget.md) — B7 cycle budget raised to 300 µs.
- [ADR-003-b6-restore-budget.md](docs/decisions/ADR-003-b6-restore-budget.md) — B6 restore budget raised to 300 ms.
- [ADR-004-b5-parallel-budget.md](docs/decisions/ADR-004-b5-parallel-budget.md) — B5 parallel budget set at 2.5×.
- [ADR-005-b1-hit-budget.md](docs/decisions/ADR-005-b1-hit-budget.md) — B1 warm-hit budget set at 400 ns.
- [ADR-006-store-lock.md](docs/decisions/ADR-006-store-lock.md) — `<dir>/lock` store ownership with stale reclaim.
- [ADR-007-best-pass-timing-estimator.md](docs/decisions/ADR-007-best-pass-timing-estimator.md) — timing gates assert the best pass of N, not the median.
- [ADR-008-transitive-input-bloom.md](docs/decisions/ADR-008-transitive-input-bloom.md) — a 256-bit bloom of transitive inputs on each memo entry lets an unchanged chain validate in O(1).
- [ADR-009-b1-integer-key-fast-path.md](docs/decisions/ADR-009-b1-integer-key-fast-path.md) — `Snapshot.get_u64` addresses the same cells as `Snapshot.get` without building a key buffer.
- [ADR-008-transitive-input-bloom.md](docs/decisions/ADR-008-transitive-input-bloom.md) — `Entry.inputs_bloom` lets unchanged chains validate in O(1).

## Fuzzing

`cicatrix.fuzz` drives three real `coag.campaign.Target` campaigns over the engine. coag is pinned from
GitHub at `v0.1.0` in [fuzz/package.blood](fuzz/package.blood) and [package.lock](package.lock) — never a
local path.

| Target | What it fuzzes |
|---|---|
| `cicatrix.equivalence` | random DAGs (fan-in ≤ 3) and random edits: after every edit the engine's incremental answers equal a naive from-scratch recompute, and early cutoffs never change a value |
| `cicatrix.invalidation` | random sequences of `Runtime.set`, eviction (`max_entries`), durable close/reopen restore and re-query stay consistent with the oracle |
| `cicatrix.stress` | graph stress: deep chains and wide fan-out up to a few thousand nodes, plus random layered DAGs |

The CI gate runs a short seeded campaign per target (768 execs total, deterministic):

```sh
blood test -k 'gate G25'
```

The gate ratchets each fresh ledger row against the committed reference
[ledger/cicatrix.jsonl](ledger/cicatrix.jsonl); to run a longer campaign, copy a `g25_run` call from
[gates/g25.blood](gates/g25.blood) with a new seed / `max_execs` and point `ledger` at a scratch file.

Last results (gate seeds, 4 workers, Blood 0.0.26, macOS arm64):

| Target | Seed | Execs | Edges | Edge buckets | Verdict |
|---|---|---|---|---|---|
| `cicatrix.equivalence` | `0x25e0` | 512 | 41 | 7 | Sampled |
| `cicatrix.invalidation` | `0x25e1` | 128 | 35 | 6 | Sampled |
| `cicatrix.stress` | `0x25e2` | 128 | 26 | 5 | Sampled |

Findings: the invalidation target found cicatrix issue
[#19](https://github.com/elcoosp/cicatrix/issues/19) — `Runtime.flush` evicted dirty derived entries before
writing them, so a re-open could serve the stale persisted record. Fixed in `engine/engine.blood` (a
restored entry is validated against the revision its value was recorded at, not the previous epoch floor);
the seed-2035 regression is pinned in `gates/g25.blood`.

## Status

> [!NOTE]
> v0.1, pre-release. Every row R0–R27 of the [roadmap](ROADMAP.md) is implemented and gated, and all
> 27 gates (311 tests) are green on `main` under Blood v0.0.26 (`blood check` clean). macOS arm64 is
> the measured host. Per-gate detail in [docs/STATUS.md](docs/STATUS.md), proofs in
> [docs/CLAIMS.md](docs/CLAIMS.md).

Known limits: the event ring keeps only the last `event_capacity` events, and no per-query allocation
budget is accounted for inside the engine (the B1 `@budget` probe is the only allocation gate).

## Learn more

- [docs/guide.md](docs/guide.md) — end-to-end host guide, durable runtime, explain and CLI tour
- [ARCHITECTURE.md](ARCHITECTURE.md) — model, invariants, frozen API, CIC1 format
- [ROADMAP.md](ROADMAP.md) — rows, lanes, gates and evidence
- [examples/README.md](examples/README.md) — the miniature compiler pipeline, edit by edit
- [CHANGELOG.md](CHANGELOG.md) — what shipped in 0.1.0
- [SECURITY.md](SECURITY.md) and [docs/threat-model.md](docs/threat-model.md) — reporting, assets, parsers, accepted risks
- [AGENTS.md](AGENTS.md) — the rules every lane follows
