<div align="center">
  <img src="https://cdn.jsdelivr.net/gh/elcoosp/coag@main/docs/logo.png" alt="coag logo" width="300"/>
  <p>
    <strong>A campaign engine for Blood's property-testing and fuzzing stack: persistent corpus, parallel coverage-guided runs, schedule-exploring witnesses that replay bit-for-bit.</strong><br/>
    Blood ships the deterministic choice tape, the shrinker, the 64 KiB edge map, <code>Proof&lt;A&gt;</code> verdicts and a Wing–Gong linearizability checker; <code>blood test --fuzz</code> drives them in one in-memory, VM-only campaign. coag runs them as persistent, parallel, schedule-exploring campaigns and records every failure as a <code>bt1_</code> token that shrinks and replays serially. Written in Blood, for people fuzzing Blood programs.
  </p>
  <p>
    <a href="https://github.com/elcoosp/coag/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/elcoosp/coag/ci.yml?style=flat-square&label=ci" alt="CI status"/></a>
    <a href="https://github.com/elcoosp/coag/releases/latest"><img src="https://img.shields.io/github/v/release/elcoosp/coag?style=flat-square" alt="Latest release"/></a>
    <a href="LICENSE-MIT"><img src="https://img.shields.io/badge/license-MIT%20OR%20Apache--2.0-blue?style=flat-square" alt="License: MIT OR Apache-2.0"/></a>
    <a href="workspace.blood"><img src="https://img.shields.io/badge/blood-0.0.26-B3122E?style=flat-square" alt="Blood toolchain 0.0.26"/></a>
    <a href="docs/STATUS.md"><img src="https://img.shields.io/badge/tests-197%20passing-brightgreen?style=flat-square" alt="Tests passing"/></a>
    <a href="docs/CLAIMS.md"><img src="https://img.shields.io/badge/unsafe-0-brightgreen?style=flat-square" alt="Zero unsafe"/></a>
    <a href="evidence/"><img src="https://img.shields.io/badge/gates-117%20passing-brightgreen?style=flat-square" alt="Gates passing"/></a>
  </p>
  <p>
    <a href="#quickstart">Quickstart</a> •
    <a href="#features">Features</a> •
    <a href="#how-it-works">How it works</a> •
    <a href="#usage">Usage</a> •
    <a href="#status-and-limits">Status</a>
  </p>
</div>

![coag demo: a 256-execution campaign finds a planted parser bug, shrinks the witness to "10", and replays it to the same FailureId](https://cdn.jsdelivr.net/gh/elcoosp/coag@main/docs/demo.gif)

## Quickstart

Requires Blood 0.0.26 or later on macOS 15+ arm64 or Linux x86-64-v3, plus git.

```bash
curl -fsSLO https://raw.githubusercontent.com/anomalyco/blood/HEAD/tools/install/install.sh
sh install.sh
export PATH="$HOME/.blood/bin:$PATH"
git clone https://github.com/elcoosp/coag && cd coag
blood load .
blood build coag.cli.main -o coag
./coag demo
```

```text
coag demo
target    json number parser — a run of digits, no leading zero unless "0"
----------------------------------------
[1/3] campaign
campaign  coag-demo
seed      0xc0a90024
workers   2
verdict   Violated
----------------------------------------
execs     256 execs · 140,248 exec/s
edges     47 edges · 2 bucket classes
corpus    68 -> 21 entries · 6,038 bytes
failures  86

[2/3] shrink
FAIL  parser rejects a valid number: "10"
  witness "10" (2 bytes)
  size    3 bytes -> 2 bytes · 23 shrink steps
  failure coag.demo json_number_parser custom:parser-disagrees-with-reference
  token   bt1_9_coag-demo_16048198905675608525_1_1_0

[3/3] replay
result    ✔ reproduced  coag.demo json_number_parser custom:parser-disagrees-with-reference
detail    parser rejects a valid number: "10"

next
  replay  coag replay bt1_9_coag-demo_16048198905675608525_1_1_0
  gate    blood test -k 'gate G24'
  store   .coag/demo-corpus · ledger .coag/demo-ledger.jsonl
```

`--color` adds ANSI colour (honours `NO_COLOR`). Then run the gates and the scheduler example:

```bash
blood test -k 'gate G'                       # every gate G0..G33 and meta M1..M5
blood test -k 'quickstart' --show-output     # the campaign + scheduler example
```

> [!NOTE]
> `blood test -k` exits `2` on zero matches — that is not a pass. Each gate's numbers live in [`evidence/`](evidence/).

## Features

- **Persistent, minimised corpus.** COG1 records are content-addressed by BLAKE3 and stored in an append-only CRC-checked log; greedy `Store.minimise` kept **122 of 600** entries at equal coverage — 80% smaller ([evidence/G1.md](evidence/G1.md)).
- **Parallel campaigns, deterministic witnesses.** Workers get SplitMix64-derived seeds, the coordinator is the only corpus writer, and every failure is strict-replayed serially first: **1203/1203** replays reproduced the same `FailureId` ([evidence/G2.md](evidence/G2.md)). exec/s scaled from 70,043 at 1 worker to 326,336 at 8 on a CPU-bound target — 466% ([evidence/G12.md](evidence/G12.md)).
- **Schedule exploration on the same tape.** PCT (then DPOR over owned `Cell`/`Chan`/`Lock` primitives) draws priorities and data from one tape, so the schedule is part of the `bt1_` witness: the KV lost-update race was found in 80 steps, oracle-confirmed by `Spec.linearizable`, and shrunk to 12 frames ([evidence/G3.md](evidence/G3.md)); DPOR explored 16 complete interleavings where PCT needed 64 ([evidence/G3b.md](evidence/G3b.md)).
- **Hybrid fitness with power schedules.** Energy comes from edge-bucket novelty plus reachability watermark deltas; `.Fast` covered 109 bucket classes against 106 for round-robin `.Explore` ([evidence/G5.md](evidence/G5.md)).
- **Grammar campaigns.** EBNF derivations are drawn from the tape (one span per repetition, so deleting a repetition is one shrink probe); a seeded parser bug shrank from 715 bytes to 2 ([evidence/G16.md](evidence/G16.md)).
- **Simulated host per trial.** An optional `Target.sim_host()` hook routes the trial tape through `std.sim.SimHost`, so clock, fs faults, net and random vary with the seed and replay exactly ([evidence/G14.md](evidence/G14.md)).
- **Benchmarks, measured like-for-like.** On an M4, a plain native driver of the same property (draw a 1..4 digit number, check the JSON-number rule, 2,000 execs) runs **10,180,292 exec/s** (median) against **500,777 exec/s** for the full campaign at 1 worker with the persistent corpus on — **20.3×**, ABBA-interleaved 5 pairs, 1-minute load 15.9 → 13.9 ([docs/BENCHMARKS.md](docs/BENCHMARKS.md)).
- **Ledger, SARIF and a CI ratchet.** Every campaign emits a `schema_version: 1` JSONL row; `ratchet` exits non-zero on any bucket-class, edge-count or milestone drop ([evidence/G7.md](evidence/G7.md)).

## How it works

One campaign iteration is one tape. `coag.fit` picks a parent from the corpus and the energy for it, the worker runs the target on a fresh tape derived from the campaign seed, and the coordinator folds the result into one `EdgeMap`, one `Fit` and the single `corpus.Store` writer. Failures are strict-replayed, shrunk with `std.tape.ShrinkCursor` and returned as `bt1_` tokens.

```mermaid
flowchart TB
  CLI["coag (facade + CLI)"] --> CAMP["coag.campaign"]
  CAMP --> CORP["coag.corpus"]
  CAMP --> FIT["coag.fit"]
  CAMP --> COV["coag.cov"]
  CAMP --> SCHED["coag.sched"]
  CAMP --> GRAM["coag.gram"]
  CAMP --> REP["coag.report"]
  FIT --> CORP
  FIT --> COV
  CORP --> TAPE["std.Tape · bt1_ · ShrinkCursor"]
  SCHED --> TASKS["std.tasks · CancelToken · fibers"]
  CAMP --> VERIFY["pkg/verify · Proof · FailureId · ReachTracker"]
  CAMP --> SIM["std.sim.SimHost"]
  REP --> LEDGER[("ledger/*.jsonl")]
```

The full contract, wire formats and module surfaces are in [ARCHITECTURE.md](ARCHITECTURE.md); the design decisions behind each amendment are in [docs/decisions/](docs/decisions/).

## Usage

### Run a campaign from the CLI

```bash
./coag demo                                        # guided: find, shrink, replay
./coag run --seed 3232301066 --execs 256 --workers 2 --ledger ledger.jsonl
```

```text
coag run
campaign  coag-example
seed      0xc0a9000a
workers   2
verdict   Violated
----------------------------------------
execs     256 execs · 208,561 exec/s
edges     24 edges · 1 bucket class
corpus    13 -> 12 entries · 1,056 bytes
failures  21

FAIL  low six bits all ones
  witness 2 draws
  failure coag.example prefix6 custom:prefix6
  token   bt1_12_coag-example_7204577530465901098_365985663_1439981972
  more    20 further failures (first shown)

next
  coag replay bt1_12_coag-example_7204577530465901098_365985663_1439981972
```

### Library

A target is a type implementing `coag.campaign.Target`; `coag.campaign.run<T>(options)` drives it and returns a `Proof` plus the ledger row:

```blood
@derive(Copy)
struct Split {}

impl coag.campaign.Target for Split {
    fn name() -> str { "split" }
    fn run(mut tape: std.Tape, mut ctx: coag.campaign.Ctx) -> coag.campaign.Coverage {
        let n: u64 = tape.uint_span(0u64, 63u64)
        if n == 63u64 {
            let id: verify.FailureId = verify.FailureId.in_suite("demo", "split", verify.FailureKind.Custom("edge"))
            return coag.campaign.Coverage.fail(id, "n = 63")
        }
        coag.campaign.Coverage.pass()
    }
}
```

Then run it:

```blood
let run: coag.campaign.Run = coag.campaign.run<Split>(coag.campaign.Options {
    name: "split",
    seed: 42u64,
    workers: 4u64,
    max_execs: 4096u64,
    ledger: "ledger/split.jsonl",
})?
```

Working end-to-end code (campaign, corpus, scheduler and ledger) is in [examples/quickstart.blood](examples/quickstart.blood); four more runnable examples live in [`examples/`](examples/); the snippet above is asserted by [examples/readme_split.blood](examples/readme_split.blood).

### CLI

| Command | What it does |
| --- | --- |
| `demo` | Guided three-beat demo over the planted JSON-number parser bug: campaign, shrink, replay (`--seed`, `--execs`, `--workers`, `--color`) |
| `run` | Run the built-in example campaign and print its ledger summary (`--seed`, `--execs`, `--workers`, `--ledger`) |
| `replay <token>` | Strict-replay one `bt1_` token against the example target |
| `corpus cmin --dir DIR` | Minimise a corpus directory and report before/after counts and bytes |
| `ratchet --baseline A --current B` | Compare the last ledger line of two ledgers; exit 1 on a coverage drop |

Argv is parsed through [aorte](https://github.com/elcoosp/aorte) `v0.1.2` over the same `Command`
tree, so `--help`, `--version`, plain report text and the exit codes stay byte-identical to the
`std.cli` baseline. The hidden `--aorte-explain` / `--aorte-diagram` directives and the
`__complete` reply protocol are additive; the default path never needs them.

### Gate the CI

```bash
blood test -k 'gate G'      # gates, then
./coag ratchet --baseline ledger/main.jsonl --current ledger/branch.jsonl
```

## Determinism contract

- The tape is the only nondeterminism: no wall clock, no unseeded `Random`, no hash-map order, no worker count inside a target's choices.
- A campaign is a function of its seed; re-sharding across 1–8 workers yields the same failure set (meta-gate M2).
- Every recorded witness is replayed alone on a fresh tape and must reproduce the same `FailureId` before it is stored or promoted.
- Every `bt1_` token comes from `std.tape.replay_token`; content ids are BLAKE3 of the record body, with no timestamps or counters.

## Status and limits

> [!IMPORTANT]
> Pre-1.0 and moving fast. Tested on macOS 15+ arm64 with Blood 0.0.26; the workspace pins that toolchain. Interfaces may change without notice before 1.0.

Known limits, measured or scoped:

- Native coverage guidance exists as a proposal — [docs/upstream/0001-native-edge-map.md](docs/upstream/0001-native-edge-map.md) — not a merged compiler change; `coag.cov.native_available()` is `false` and campaigns are VM-only.
- WASM execution is unavailable with the current toolchain linker (`wasm-ld` version mismatch); the engine tuple names `wasm` and `native` as deferred.
- DPOR observes only coag's owned primitives (`Cell`, `Chan`, `Lock`), not arbitrary std types.
- The G2 wall-clock scaling gate skips with a diagnostic on a heavily loaded host instead of failing; the threshold (3.5× from 1 to 8 workers) was never lowered.
- `pkg/tui` is not wired: the report frame is plain text.
- Native trap catching is a documented gap ([ADR-007](docs/decisions/ADR-007-campaign-driver-and-traps.md)).

## Reporting a finding

Open an issue with the [finding template](https://github.com/elcoosp/coag/issues/new?template=finding.yml). Include:

- the command you ran and the coag ref you pinned (`v0.1.0` or the commit SHA in your `package.blood`);
- `blood --version`;
- the seed, `execs`, `workers` (and `--ledger` path if you used one);
- the failure: expected vs actual, plus the last ledger line (`ledger/<campaign>.jsonl`);
- for a witness problem: the `bt1_` token and the `FailureId` it should reproduce.

A witness that does not replay serially on a fresh tape is a bug: per the determinism contract it
must reproduce the same `FailureId`.

## Learn more

- [ARCHITECTURE.md](ARCHITECTURE.md) — thesis, wire formats, module contracts, deferred work.
- [docs/BENCHMARKS.md](docs/BENCHMARKS.md) — the like-for-like benchmark (plain native driver, campaign, the VM fuzzer), with the load and the variance.
- [ROADMAP.md](ROADMAP.md) — every row, its gate and its measured threshold.
- [evidence/](evidence/) — the raw output and numbers behind each gate.
- [docs/decisions/](docs/decisions/) — ADRs, with an index in [docs/decisions/README.md](docs/decisions/README.md).
- [examples/](examples/) — runnable campaigns: quickstart, race, grammar, simulated host, scripted ledger flow.
- [docs/consuming.md](docs/consuming.md) — consume coag from another repository via `blood pkg add` (caps and grants per package).
- [CHANGELOG.md](CHANGELOG.md) — release notes and known issues per tag.
