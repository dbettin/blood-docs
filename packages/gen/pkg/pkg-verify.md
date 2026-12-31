---
title: verify
description: Property tests, model checking and simulation. 187 public items.
---

```sh
blood pkg add verify
```

This page has the README from [pkg/verify](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/verify) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure Blood verification library (`caps: []`; `test_caps: [.Clock, .Env, .Scheduler, .Stdio]` for its own test
batch). Bind a model once with `verify.spec<M, S, A>(model)` and drive every engine as a method on
it, or run single-closure property, differential, and simulation tests over `std.Tape`. Those
engines share one `FailureId`, one `std.Tape`, one `bt1_` replay token codec, one `std.tape.ShrinkCursor`,
and one `Proof<A>` verdict.

## Core vocabulary (`model.blood`)

- `Model<S, A>`: `init`, `actions`, `step` (`Option<S>`), and `check` (safety invariants `[]P`).
  `actions` and `check` write into caller-owned `mut Vec` buffers so walks reuse storage without
  allocating per state. `check` defaults to an empty no-op (so models without safety invariants only
  implement `init`, `actions`, and `step`); `actions` stays required so omitting transitions cannot
  pass vacuously when `deadlock: false`.
- `Symmetric<S>`: optional `canonical(m, s) -> S`. Call `spec.fold()` to obtain a
  `Spec<M, S, A, Folded<M, S>>`.
- `Named<A>`: stable action name used in `FailureId` and witnesses (kept separate from `std.Show` so
  failure identity does not shift while payloads shrink).
- `Spec<M, S, A, C>` / `verify.spec<M, S, A>(move m)`: fixes the model, state, action, and symmetry
  mode (`Exact<M, S>` or `Folded<M, S>`) once so later driver calls need no type arguments. All
  exhaustive/liveness/conformance methods borrow `Spec`, keeping non-`Copy` models reusable
  (`Spec.{try_,}linearizable`, `Spec.{try_,}campaign`, and `Spec.sweep` move `Spec` and require
  `Exact<M, S>`).
- `Proof<A>`:
  - `Proved { stats: ProofStats }` (`Graph { states, edges, depth, folded, sccs, fair }` or
    `Linear { calls, configs, keys }`)
  - `Bounded { states, edges, depth, reason: StopReason }` (stopped early on `MaxStates` or
    `MaxDepth` — never a proof)
  - `Sampled { accepted, rejected, masked }` (randomized trials passed — evidence, never a proof)
  - `Violated { id: FailureId, detail: str, witness: Witness<A>, secondary: Vec<FailureId> }`
  - `Unknown { reason: UnknownReason, detail: str }` (`NoTrials`, `AllRejected`, `EmptyProperties`,
    `IncompleteSpace`, `BudgetExceeded`, `DriftedReplay`, `FoldedLiveness`, `InvalidSpec`,
    `Internal`)
- `Witness<A>`: `Trace { steps, root }`, `Lasso { stem, cycle, root }`, `Edge { steps, stutters, root }`,
  or `Tape { witness: TapeWitness }` (with `WitnessOrigin.Trial { attempt, trial_seed, campaign_seed,
  rejected_before, draws, token, steps }` — where `campaign_seed: Option<u64>` is `.Some` on fresh
  runs and `.None` on strict `bt1_` replays — or `WitnessOrigin.CampaignEnd { seed, attempted }`,
  `ShrinkReport`, `masked`, and `Option<RenderedInput>`).
- `FailureKind`: typed built-in kinds (`DiffDiverge`, `Conform*`, `HistoryMalformed`,
  `Linearizability`, `InitNone`, `StepNone`, `Deadlock`, `Liveness`, `DuplicateLawBit`,
  `Symmetry*`, `Reach*`) plus `Custom(str)` (formatted
  with a `custom:` prefix so user labels never collide with built-in names).
- `Replay<F>`: `Fails { draws, info }`, `Passes`, or `Refused { reason: RefusalKind, why }`.

Core drivers follow the **fail-by-default shell / pure `try_*` core** split: ordinary tests call
the asserting entry point (requiring `std.test.Asserts`), while mutation gates (`verify.breaks`)
and tests inspecting `ProofStats` or negative outcomes call `try_*` (or `verify.check` /
`verify.check_compare`). `simulate`, `simulate_with`, free `campaign`, free `sweep`, and
`Spec.sweep` are pure-only with no asserting shell. `Spec.walk` is the exception among asserting
drivers: it has no separate pure `try_walk` core, takes `needs { std.Gen, std.test.Asserts }`,
requires an exact `Spec<M, S, A, Exact<M, S>>`, returns without failing on a pre-rejected, drifted,
or draw-limited tape (marking drift and draw limits as rejected on the tape), and tags failures
with a deterministic 64-bit `(domain, suite, op, kind)` identity (`"bug"` for model failures,
`"internal"` for `tape.missing`) via `std.test.fail_tagged` (for downstream runner/shrinker
failure locking).
When `options.name` is empty, suite names
default to `"property"` (`property` / `check`), `"compare"` (`compare` / `check_compare`),
`"explore"`, `"liveness"` (`{try_,}liveness{,_of}`), `"conform"`, `"refine"` (`{try_,}refine{,_out}`),
`"linearizable"`, `"campaign"` (`Spec.{try_,}campaign`), `"sweep"` (`Spec.sweep`), and `"walk"`
(`Spec.walk`). Free
`campaign`, `sweep`, `simulate`, and `simulate_with` take a positional `name` overridden by a
non-empty `options.name`, falling back to `"campaign"` (`"sweep"` for free `sweep`) only when both
are empty.

## Drivers

| File | Public API | Notes |
| --- | --- | --- |
| `space.blood` | `Spec.explore`, `Spec.try_explore`, `ExploreOptions`, `Space<S, A, C>`, `Explored<S, A, C>`, `StateId`, `Arrival<A>` | Breadth-first exploration over `Arena<StateId, S>` + `Map`. `Space` exposes `states_len`, `get_cloned`, `generated_edges`, `is_exhausted`, and `trace`. Folded mode (`spec.fold()`) certifies concrete safety, deadlocks, `canonical` idempotence, and 1-step canonical-successor multiset equivalence up to `max_states` / `max_depth` (returning `Bounded { reason: StopReason.MaxStates | MaxDepth, .. }` if hit) and the internal `SYM_CONCRETE_LIMIT = 32,768` concrete-state cap (returning `Unknown(.BudgetExceeded)` if hit). |
| `liveness.blood` | `Spec.liveness`, `Spec.try_liveness`, `Spec.liveness_of`, `Spec.try_liveness_of`, `LivenessOptions`, `Temporal<S, A, P, K>`, `Property<P>`, `Fairness<K>` | Decides temporal properties under fairness; see [Liveness semantics](#liveness-semantics) below. |
| `conform.blood` | `Spec.conform`, `Spec.try_conform`, `Spec.refine`, `Spec.try_refine`, `Spec.refine_out`, `Spec.try_refine_out`, `ConformOptions`, `RefineOptions`, `Sut<S, A>`, `Refused`, `Snapshot<Snap>` | Exact-only conformance replay and refinement; see [Conformance and refinement](#conformance-and-refinement) below. |
| `linear.blood` | `Spec.linearizable`, `Spec.try_linearizable`, `LinearOptions`, `Call<A>` (`Call.completed`, `Call.indeterminate`) | Wing–Gong search with Lowe's memo over coupled key components, enforcing real-time and per-client program order (including tied timestamps). Indeterminate calls have `return_t: .None` (`:info`). Malformed calls (`return_t < invoke_t`) yield `Violated` (`HistoryMalformed`). Set `LinearOptions.replay` to strictly replay a saved `bt1_` witness. |
| `pbt.blood` | `verify.property`, `verify.check`, `TrialOptions` | Single-closure tape property testing (`(mut std.Tape) -> bool`) with ShortLex shrinking, `replay:`, and `regress:`. Zero total accepted trials return `Unknown` (`AllRejected` or `NoTrials`). |
| `compare.blood` | `verify.compare`, `verify.check_compare` | Differential testing of `fast` vs `full` oracle sharing `TrialOptions`, shrinking, `replay:`, and `regress:`. |
| `run.blood` | `Spec.campaign`, `Spec.try_campaign`, `Spec.sweep`, `Spec.walk`, `campaign`, `sweep`, `simulate`, `simulate_with`, `replay_simulate`, `SweepMode`, `Harvest`, `Check` (takes `CampaignOptions` and `WalkOptions` from `model.blood`) | Randomized tape-backed campaigns and bug-harvesting sweeps over `Spec`, custom `Judge` impls (using `Trial` and returning `Check`), or closure-based simulations paired with `ReachTracker`. `Spec.walk` runs one `std.Gen` tape walk with `WalkOptions` (`max_steps = 64`, `deadlock = false`, `name = ""`), defaulting the suite name to `"walk"`. |
| `shrink.blood` | `Judge`, `shrink` | Identity-locked ShortLex shrink driver over `std.tape.ShrinkCursor` (in `std/tape/shrink.blood`, with `std.tape.ShrinkCursor.Stats` and `std.tape.ShrinkCursor.Stage`). Shrinking is heuristic (bounded by `std.tape.ShrinkCursor`'s internal scan limit of 64 and the replay budget), so witnesses are small rather than guaranteed globally minimal. |
| `reach.blood` | `ReachTracker` (`new`, `expect`, `always`, `always_or_unreachable`, `sometimes`, `reachable`, `unreachable`, `maximize`, `minimize`, `failed`, `immediate_failure`, `site`, `watermark`, `sites_len`, `merge`, `check_all`, `summary`), `SwarmMask` (`all`, `from_bits`, `bits`, `count`, `enabled`, `active_count`, `pick_enabled`), `swarm_mask`, `swarm_fault_mask` | Zero-ambient-state Antithesis-style reachability tracking, guidance watermarks, and Groce swarm masks (max 64 bits, enforced via private fields). Predeclare required sites with `rt.expect(.Always, name)` / `rt.expect(.Sometimes, name)` / `rt.expect(.Reachable, name)` to catch vacuous passes. |
| `break_gate.blood` | `breaks`, `all_break`, `BreakOptions`, `BreakVerdict` (`render`), `SurvivedKind` | Fail-first mutation gate. Any non-`Violated` verdict (`Proved`, `Bounded`, `Sampled`, `Unknown`) reports `Survived`. `BreakOptions { op, kind }` pins the expected `FailureId`. |
| `assert.blood` | `Proof.assert_ok`, `Proof.assert_proved`, `Proof.assert_violated`, `BreakVerdict.assert_caught`, `assert_all_break`, `ReachTracker.assert_all` | Consolidated test assertions delegating to `std.test.fail_msg` (`needs { std.test.Asserts }`). `assert_ok` accepts `Proved` or `Sampled`. |
| `statechart.blood`, `mermaid.blood`, `trace.blood` | `@derive(verify.Statechart)`, `Statechart`, `ChartMark`, `ChartNode`, `StatechartAttrs`, `render_enum_statechart`, `Spec.render_statechart`, `Spec.replay_trace`, `Spec.format_proof`, `Spec.format_tape`, `ReplayTrace` | Projects enums/phase structs onto Mermaid `stateDiagram-v2` diagrams (`Statechart.chart_detail` defaults to `""`) and formats step-by-step graph and `bt1_` traces. Unreachable nodes are annotated only on `Proved` exact spaces; folded spaces are marked `representative-only`. |

### Liveness semantics

- `liveness.blood` decides `Eventually` (`<>P`), `AlwaysEventually` (`[]<>P`), `EventuallyAlways` (`<>[]P`), and `LeadsTo` (`P ~> Q`) under `Weak`/`Strong` fairness via iterative Tarjan SCCs.
- `Temporal.{law, law_bit, properties}` default to `.None`, `0u8`, and empty: unfair models using `liveness_of` only implement `holds`, `liveness` callers also implement `properties`, and single-law fair models only omit `law_bit` (two distinct laws sharing bit `0` in `fair` or checked graph edges fail closed with `DuplicateLawBit`).
- Precondition failures return `Unknown` (`.EmptyProperties`, `.IncompleteSpace`, or `.InvalidSpec` for fairness law bits above 63) or `Violated` (`FailureKind.DuplicateLawBit` for shared bits or duplicate `fair` entries).
- Folded spaces can never return `Proved` (so asserting `liveness`/`liveness_of` require `Exact<M, S>`; `try_liveness*` accept folded spaces and return `Violated` only when a quotient lasso replays concretely while staying fair and violating the property, otherwise `Unknown(.FoldedLiveness)` or the defensive `Unknown(.Internal)` fallback).

### Conformance and refinement

- Exact-only (`Exact<M, S>` on both `Spec` and `Space`; folded spaces and mismatched model types are rejected at compile time).
- `conform` replays every reachable edge (and offered illegal action) from a fresh `Sut.reset`.
- `refine` explores every reachable concrete `(Snapshot, observe)` realization via BFS with one `reset`, checking legal edges (up to `max_stutter` stuttering retries), illegal actions (`Model.step == None` -> `Refused`), and `Snapshot.restore` soundness (capped at 64 realizations per abstract state and `max(16 * states, 4096)` total -> `Unknown(.BudgetExceeded)`).
- `Sut.apply` returns `()`; to verify per-step outputs, store the latest output on the SUT (excluded from `Sut.observe` and `Snapshot.save` identity, overwritten or cleared on every accepted `apply`) and inspect it via `refine_out` / `try_refine_out`.

## Examples

### Exhaustive check, liveness, refinement, and mutation gate

```blood show
let sp = verify.spec<MyModel, MyState, MyAct>(MyModel {})
let space = sp.explore(.{ name: "my_proto", deadlock: true })
sp.liveness(space, .{ name: "my_proto" })
sp.conform(space, mut sut, .{ name: "my_proto" })

sp.refine(space, mut snap_sut, .{ name: "my_proto", max_stutter: 1 }) { i: ImplState =>
    i.to_model()
}

// With per-step output verification:
sp.refine_out(
    space,
    mut snap_sut,
    .{ name: "my_proto" },
    { i: ImplState => i.to_model() },
    { s: MyState, a: MyAct, code: MySut => code.last_out == expected(s, a) },
)

// Symmetry folding:
let folded = sp.fold().try_explore(.{ name: "my_proto_folded", deadlock: true })
assert folded.verdict is .Proved { stats: .Graph { folded: n, .. } } && n > 0

// Fail-first mutation gate:
let mutant_proof = verify.spec<MyModel, MyState, MyAct>(MyModel { bug: true })
    .try_explore(.{ name: "my_proto", deadlock: true }).verdict
verify.assert_all_break([
    verify.breaks("planted_bug", mutant_proof, op: .Some("state"), kind: .Some(.Deadlock)),
])
```

### Property and differential testing

Draw choices directly on `std.Tape` using its companion methods (`t.draw<T>()`, `t.bool()`,
`t.pick(n)`, `t.uint_span(lo, hi)`, `t.int_span(lo, hi)`, `t.bytes(max)`, `t.ascii(max)`,
`t.utf8(max)`, `t.vec(max, elem)`, `t.assume(cond)`, and final-replay-only `t.show(name, val)`):

```blood show
test "zigzag round-trips" {
    verify.property(seed: 494, trials: 200) { mut t =>
        let bits = t.draw<u64>()
        zigzag_decode(zigzag_encode(bits)) == bits
    }
}

test "fast matches reference oracle" (seed: u64) {
    verify.compare<Vec<u64>, u64>(
        .{ name: "fast_max", seed, trials: 64, shrink_replays: 512 },
        { mut t: std.Tape => t.vec<u64>(16) { mut t => t.draw<u64>() } },
        { xs: Vec<u64> => max_fast(xs) },
        { xs: Vec<u64> => max_oracle(xs) },
    )
}
```

### Replay tokens

In-process asserting shells and formatters (`verify.property`, `verify.compare`, `Spec.campaign`,
`Spec.linearizable`, `Proof.assert_*`, `BreakVerdict.render`, `all_break`, `assert_all_break`,
`Spec.format_proof` /
`Spec.format_tape`, and `Spec.render_statechart`; pure drivers like `simulate` return the token inside
`Proof`) emit `replay token: <quoted>` rather than `blood test --replay`, because the
test runner replays only tests whose signature takes `(seed: u64)` (plus optional trailing
`mut t: std.Tape`) with a token matching the exact test root name. Pass an in-process token back via
`replay:` or `regress:` in `TrialOptions`, `LinearOptions.replay`, `verify.replay_simulate`, or
`Spec.replay_trace`. Empty-suite and drifted tokens are omitted; `trial_seed` and `campaign_seed`
are printed separately on fresh runs, and `campaign_seed` is `.None` (omitted when printed) on
strict `bt1_` replays because the token encodes only `trial_seed`. `simulate`, `simulate_with`,
`replay_simulate`, `sweep`, `campaign`, `Spec.{try_campaign, campaign, sweep, replay_trace}`
(plus `Spec.{format_proof, format_tape}` when replaying a `bt1_` model witness), `check`,
`property` (including the final `std.Tape.show` trace replay), `check_compare`, and `compare`
(seeded once per trial before `gen`, not between `gen`, `fast`, and `full`) call
`std.tasks.fiber_seed` with `trial_seed` before each fresh trial, shrink replay, and strict
`replay`/`regress` run (a no-op natively and during `const` evaluation; under the BIR VM this
reproduces scheduler choices given the same runnable fibers, without adding a tape draw,
reconstructing unrelated live fibers, or rewinding `std.tasks.fiber_now()`). Standalone
`verify.shrink` (no `trial_seed` parameter), `Spec.walk` (caller-owned `std.Gen`), and
`Spec.{try_linearizable, linearizable}` (offline sequential-model search whose `bt1_` seed slot
stores the partition `key`) do not call `fiber_seed`.

## Allocation contract & caching

- `pkg/verify/budget_tests.blood` checks `@budget(max_heap_allocs: 0)` on:
  1. Reused `Model.actions` and `Model.check` buffers with reserved capacity.
  2. `ReachTracker.{always, sometimes, maximize}` on already-registered sites.
  3. `SwarmMask.enabled` and in-range `std.Tape.pick` on pre-reserved storage.
  4. `verify.spec` and `Spec.fold` on a `Copy` model.
- Cacheable (`needs {}`, fiber-free) tests are remembered in the store's verdict cache keyed by the compiler
  image, target, `BLOOD_*` settings, and transitive cone digest (`BLOOD_NO_VERDICT_CACHE=1` forces
  re-execution).

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="verify-Judge"><a class="ref-name" href="#verify-Judge">verify.Judge</a><a class="ref-of" href="#of-verify-Judge">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/shrink.blood#L11" target="_blank" rel="noopener" title="verify.Judge on GitHub">pkg/verify/shrink.blood ↗</a></div>

```blood sig
pub trait verify.Judge
```

Identity-locked heuristic shrinking: one failing tape walks down strictly in ShortLex order
(shorter length first, then lexicographically smaller draws) to the smallest witness found by
its phased pass schedule that still fails the same way and contains no out-of-width draws under
`StrictReplay`. Because the 1-by-1 boundary scan skips slots above `std.tape.ShrinkCursor`'s internal scan limit (64), finishing
the schedule (`exhausted == false`) does not certify global ShortLex minimality on non-monotone
predicates; `exhausted` specifically reports that the replay budget ran out first. A candidate
that fails a different bug is harvested into `secondary`, never adopted; a candidate that stops
failing or sets `std.Tape.rejected` is refused outright.

<div class="ref-members" id="of-verify-Judge">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-Judge-run" data-of="verify.Judge"><a class="ref-name" href="#verify-Judge-run">verify.Judge.run</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/shrink.blood#L18" target="_blank" rel="noopener" title="verify.Judge.run on GitHub">pkg/verify/shrink.blood ↗</a></div>

```blood sig
fn verify.Judge.run(j: Self, mut tr: Trial) -> Check
```

Runs one trial against `tr`. Implementations may draw via `Trial.pick`, or move the
underlying `std.Tape` out with `Trial.take_tape` and return it with `Trial.put_tape` before
returning (so `rejected`, `bad`, and `at` stay authoritative for rejection, strict-replay
drift detection, and shrinking). Record step frames via `Trial.record_span` /
`Trial.record_spans` so shrinking can delete or swap whole steps, and check
`Trial.draw_limit_hit()` cooperatively in variable-width or large step loops.

</div>

<div class="ref-item" id="verify-Model"><a class="ref-name" href="#verify-Model">verify.Model</a><a class="ref-of" href="#of-verify-Model">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L606" target="_blank" rel="noopener" title="verify.Model on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub trait verify.Model<S, A>
```

A pure state machine, stated once: its initial states, the actions legal in a state, the state
one action leads to, and the safety invariants a state breaks. `m` carries configuration only
(`N`, a cap), never mutable state, and every method is a pure function of its arguments. `out`
and `broken` are the caller's buffers, cleared and reused, so a walk of a million states
allocates nothing inside its loop.

<div class="ref-members" id="of-verify-Model">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-Model-actions" data-of="verify.Model"><a class="ref-name" href="#verify-Model-actions">verify.Model.actions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L610" target="_blank" rel="noopener" title="verify.Model.actions on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
fn verify.Model.actions(m: Self, s: S, mut out: std.Vec<A>)
```

Every action legal in `s`.

<div class="ref-item" id="verify-Model-check" data-of="verify.Model"><a class="ref-name" href="#verify-Model-check">verify.Model.check</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L614" target="_blank" rel="noopener" title="verify.Model.check on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
fn verify.Model.check(_m: Self, _s: S, mut _broken: std.Vec<FailureId>)
```

Every invariant `s` breaks, appended to `broken` (default: none).

<div class="ref-item" id="verify-Model-init" data-of="verify.Model"><a class="ref-name" href="#verify-Model-init">verify.Model.init</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L608" target="_blank" rel="noopener" title="verify.Model.init on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
fn verify.Model.init(m: Self, mut out: std.Vec<S>)
```

Every initial state.

<div class="ref-item" id="verify-Model-step" data-of="verify.Model"><a class="ref-name" href="#verify-Model-step">verify.Model.step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L612" target="_blank" rel="noopener" title="verify.Model.step on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
fn verify.Model.step(m: Self, s: S, a: A) -> std.Option<S> from {}
```

The state `a` leads to from `s`, or `None` when `a` is not legal there.

</div>

<div class="ref-item" id="verify-Named"><a class="ref-name" href="#verify-Named">verify.Named</a><a class="ref-of" href="#of-verify-Named">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L625" target="_blank" rel="noopener" title="verify.Named on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub trait verify.Named<A>
```

The one name an action goes by in a failure id, a witness and a printed trace.

<div class="ref-members" id="of-verify-Named">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-Named-action_name" data-of="verify.Named"><a class="ref-name" href="#verify-Named-action_name">verify.Named.action_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L626" target="_blank" rel="noopener" title="verify.Named.action_name on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
fn verify.Named.action_name(m: Self, a: A) -> str
```

</div>

<div class="ref-item" id="verify-Snapshot"><a class="ref-name" href="#verify-Snapshot">verify.Snapshot</a><a class="ref-of" href="#of-verify-Snapshot">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/conform.blood#L26" target="_blank" rel="noopener" title="verify.Snapshot on GitHub">pkg/verify/conform.blood ↗</a></div>

```blood sig
pub trait verify.Snapshot<Snap>
```

Code under test that can stand still: `save` keeps where it is and `restore` puts it back, a copy
of its state in memory or a handle to a sealed snapshot in a store.

<div class="ref-members" id="of-verify-Snapshot">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-Snapshot-restore" data-of="verify.Snapshot"><a class="ref-name" href="#verify-Snapshot-restore">verify.Snapshot.restore</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/conform.blood#L28" target="_blank" rel="noopener" title="verify.Snapshot.restore on GitHub">pkg/verify/conform.blood ↗</a></div>

```blood sig
fn verify.Snapshot.restore(mut sut: Self, move snap: Snap)
```

<div class="ref-item" id="verify-Snapshot-save" data-of="verify.Snapshot"><a class="ref-name" href="#verify-Snapshot-save">verify.Snapshot.save</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/conform.blood#L27" target="_blank" rel="noopener" title="verify.Snapshot.save on GitHub">pkg/verify/conform.blood ↗</a></div>

```blood sig
fn verify.Snapshot.save(sut: Self) -> Snap from {}
```

</div>

<div class="ref-item" id="verify-Statechart"><a class="ref-name" href="#verify-Statechart">verify.Statechart</a><a class="ref-of" href="#of-verify-Statechart">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/statechart.blood#L45" target="_blank" rel="noopener" title="verify.Statechart on GitHub">pkg/verify/statechart.blood ↗</a></div>

```blood sig
pub trait verify.Statechart
```

<div class="ref-members" id="of-verify-Statechart">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-Statechart-chart_detail" data-of="verify.Statechart"><a class="ref-name" href="#verify-Statechart-chart_detail">verify.Statechart.chart_detail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/statechart.blood#L51" target="_blank" rel="noopener" title="verify.Statechart.chart_detail on GitHub">pkg/verify/statechart.blood ↗</a></div>

```blood sig
fn verify.Statechart.chart_detail(_s: Self) -> str from {}
```

Formatted payload fields of `s` (`"gen=1, frames=2"`), or `""` when fieldless (default: `""`).

<div class="ref-item" id="verify-Statechart-chart_id" data-of="verify.Statechart"><a class="ref-name" href="#verify-Statechart-chart_id">verify.Statechart.chart_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/statechart.blood#L49" target="_blank" rel="noopener" title="verify.Statechart.chart_id on GitHub">pkg/verify/statechart.blood ↗</a></div>

```blood sig
fn verify.Statechart.chart_id(s: Self) -> str from {}
```

Mermaid state identifier for `s`.

<div class="ref-item" id="verify-Statechart-chart_nodes" data-of="verify.Statechart"><a class="ref-name" href="#verify-Statechart-chart_nodes">verify.Statechart.chart_nodes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/statechart.blood#L47" target="_blank" rel="noopener" title="verify.Statechart.chart_nodes on GitHub">pkg/verify/statechart.blood ↗</a></div>

```blood sig
fn verify.Statechart.chart_nodes() -> std.Vec<ChartNode>
```

Declared control-state nodes in source declaration order.

</div>

<div class="ref-item" id="verify-Sut"><a class="ref-name" href="#verify-Sut">verify.Sut</a><a class="ref-of" href="#of-verify-Sut">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/conform.blood#L13" target="_blank" rel="noopener" title="verify.Sut on GitHub">pkg/verify/conform.blood ↗</a></div>

```blood sig
pub trait verify.Sut<S, A>
```

The thing under test, bound to the very same `Model`: it starts over at `reset`, applies one
legal action, and reports the state it is in. Nothing of the model's transition logic is
written twice: `Spec.try_conform` drives every reachable edge through `apply` and compares
`observe` with the model's own next state, so code and model cannot drift apart.

`apply` produces no return value: suites that also verify per-step outputs store the latest
output on the SUT and check it via `Spec.try_refine_out` / `Spec.refine_out`. Keep that output
field out of `Sut.observe` and `Snapshot.save` identity and overwrite (or clear) it on every
accepted `apply` so identical concrete realizations do not split by prior output and
`check_out` cannot read a stale value.

<div class="ref-members" id="of-verify-Sut">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-Sut-apply" data-of="verify.Sut"><a class="ref-name" href="#verify-Sut-apply">verify.Sut.apply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/conform.blood#L15" target="_blank" rel="noopener" title="verify.Sut.apply on GitHub">pkg/verify/conform.blood ↗</a></div>

```blood sig
fn verify.Sut.apply(mut sut: Self, a: A) fails { Refused }
```

<div class="ref-item" id="verify-Sut-observe" data-of="verify.Sut"><a class="ref-name" href="#verify-Sut-observe">verify.Sut.observe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/conform.blood#L16" target="_blank" rel="noopener" title="verify.Sut.observe on GitHub">pkg/verify/conform.blood ↗</a></div>

```blood sig
fn verify.Sut.observe(sut: Self) -> S from {}
```

<div class="ref-item" id="verify-Sut-reset" data-of="verify.Sut"><a class="ref-name" href="#verify-Sut-reset">verify.Sut.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/conform.blood#L14" target="_blank" rel="noopener" title="verify.Sut.reset on GitHub">pkg/verify/conform.blood ↗</a></div>

```blood sig
fn verify.Sut.reset(mut sut: Self)
```

</div>

<div class="ref-item" id="verify-Symmetric"><a class="ref-name" href="#verify-Symmetric">verify.Symmetric</a><a class="ref-of" href="#of-verify-Symmetric">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L620" target="_blank" rel="noopener" title="verify.Symmetric on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub trait verify.Symmetric<S>
```

A model's symmetry, opted into: `s` in its canonical form, the representative of every state
the model cannot tell apart. A model with no symmetry does not implement it, and its walks fold
nothing.

<div class="ref-members" id="of-verify-Symmetric">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-Symmetric-canonical" data-of="verify.Symmetric"><a class="ref-name" href="#verify-Symmetric-canonical">verify.Symmetric.canonical</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L621" target="_blank" rel="noopener" title="verify.Symmetric.canonical on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
fn verify.Symmetric.canonical(m: Self, s: S) -> S from {}
```

</div>

<div class="ref-item" id="verify-SymmetryMode"><a class="ref-name" href="#verify-SymmetryMode">verify.SymmetryMode</a><a class="ref-of" href="#of-verify-SymmetryMode">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L638" target="_blank" rel="noopener" title="verify.SymmetryMode on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub trait verify.SymmetryMode<M, S>
```

Engine dispatch. Callers never implement or name it.

<div class="ref-members" id="of-verify-SymmetryMode">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-SymmetryMode-copy_mode" data-of="verify.SymmetryMode"><a class="ref-name" href="#verify-SymmetryMode-copy_mode">verify.SymmetryMode.copy_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L641" target="_blank" rel="noopener" title="verify.SymmetryMode.copy_mode on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
fn verify.SymmetryMode.copy_mode(c: Self) -> Self
```

<div class="ref-item" id="verify-SymmetryMode-folds" data-of="verify.SymmetryMode"><a class="ref-name" href="#verify-SymmetryMode-folds">verify.SymmetryMode.folds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L640" target="_blank" rel="noopener" title="verify.SymmetryMode.folds on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
fn verify.SymmetryMode.folds(c: Self) -> bool
```

<div class="ref-item" id="verify-SymmetryMode-key" data-of="verify.SymmetryMode"><a class="ref-name" href="#verify-SymmetryMode-key">verify.SymmetryMode.key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L639" target="_blank" rel="noopener" title="verify.SymmetryMode.key on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
fn verify.SymmetryMode.key(c: Self, m: M, s: S) -> std.Option<S> from {}
```

</div>

<div class="ref-item" id="verify-Temporal"><a class="ref-name" href="#verify-Temporal">verify.Temporal</a><a class="ref-of" href="#of-verify-Temporal">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/liveness.blood#L47" target="_blank" rel="noopener" title="verify.Temporal on GitHub">pkg/verify/liveness.blood ↗</a></div>

```blood sig
pub trait verify.Temporal<S, A, P, K>
```

The machine's temporal specification over its own predicate enum `P` and law enum `K`.

<div class="ref-members" id="of-verify-Temporal">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-Temporal-holds" data-of="verify.Temporal"><a class="ref-name" href="#verify-Temporal-holds">verify.Temporal.holds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/liveness.blood#L49" target="_blank" rel="noopener" title="verify.Temporal.holds on GitHub">pkg/verify/liveness.blood ↗</a></div>

```blood sig
fn verify.Temporal.holds(m: Self, p: P, s: S) -> bool
```

Whether `p` holds in `s`.

<div class="ref-item" id="verify-Temporal-law" data-of="verify.Temporal"><a class="ref-name" href="#verify-Temporal-law">verify.Temporal.law</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/liveness.blood#L51" target="_blank" rel="noopener" title="verify.Temporal.law on GitHub">pkg/verify/liveness.blood ↗</a></div>

```blood sig
fn verify.Temporal.law(_m: Self, _a: A) -> std.Option<K> from {}
```

The fairness law `a` answers to, if any (default: `Option.None`).

<div class="ref-item" id="verify-Temporal-law_bit" data-of="verify.Temporal"><a class="ref-name" href="#verify-Temporal-law_bit">verify.Temporal.law_bit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/liveness.blood#L55" target="_blank" rel="noopener" title="verify.Temporal.law_bit on GitHub">pkg/verify/liveness.blood ↗</a></div>

```blood sig
fn verify.Temporal.law_bit(_m: Self, _law: K) -> u8
```

`law`'s own bit of a `u64` mask, `0..63`: a different one per law (default: `0u8`,
covering unfair and single-law models; distinct laws sharing a bit in `fair` or checked
graph edges fail closed with `FailureKind.DuplicateLawBit`).

<div class="ref-item" id="verify-Temporal-properties" data-of="verify.Temporal"><a class="ref-name" href="#verify-Temporal-properties">verify.Temporal.properties</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/liveness.blood#L59" target="_blank" rel="noopener" title="verify.Temporal.properties on GitHub">pkg/verify/liveness.blood ↗</a></div>

```blood sig
fn verify.Temporal.properties(_m: Self, mut _props: std.Vec<Property<P>>, mut _fair: std.Vec<Fairness<K>>)
```

The properties every run must keep, and the fairness laws the runs are held to (default:
none — useful with `Spec.{try_,}liveness_of`; `Spec.{try_,}liveness` returns
`Unknown(.EmptyProperties)` when omitted).

</div>


## Structs

<div class="ref-item" id="verify-BreakOptions"><a class="ref-name" href="#verify-BreakOptions">verify.BreakOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/break_gate.blood#L31" target="_blank" rel="noopener" title="verify.BreakOptions on GitHub">pkg/verify/break_gate.blood ↗</a></div>

```blood sig
pub struct verify.BreakOptions { op: std.Option<str>, kind: std.Option<FailureKind> }
```

Optional filters pinning which `FailureId` `op` and/or typed `FailureKind` a mutant must trip.
Pass `.{}` to accept any `Proof.Violated`, or trailing labeled args such as
`op: .Some("state"), kind: .Some(.Deadlock)`.

<div class="ref-item" id="verify-Call"><a class="ref-name" href="#verify-Call">verify.Call</a><a class="ref-of" href="#of-verify-Call">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/linear.blood#L14" target="_blank" rel="noopener" title="verify.Call on GitHub">pkg/verify/linear.blood ↗</a></div>

```blood sig
pub struct verify.Call<A> { client: u16, invoke_t: u64, return_t: std.Option<u64>, key: u64, op: A }
```

Linearizability: whether concurrent calls could have run one at a time, in an order real time
and per-client program order allow, against the walks' own `Model`: an action carries its
answer, so `Model.step` refusing it is the spec. Wing and Gong's search with Lowe's memo over
coupled key components (`coupled_components`): independent keys stay singletons and are checked
separately, while keys linked by per-client program order not implied by strict real time are
checked jointly as state tuples. Supports Porcupine `:info` indeterminate calls (crashed or
timed-out calls that may take effect at any point at or after `invoke_t`, or not at all).
One call in a concurrent history: its client, when it was invoked, when it returned (`.Some(t)`
for a completed call, `.None` for a Jepsen/Porcupine `:info` indeterminate call), its key, and
its action and answer.

<div class="ref-members" id="of-verify-Call">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-Call-completed" data-of="verify.Call"><a class="ref-name" href="#verify-Call-completed">verify.Call.completed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/linear.blood#L23" target="_blank" rel="noopener" title="verify.Call.completed on GitHub">pkg/verify/linear.blood ↗</a></div>

```blood sig
pub fn verify.Call.completed<A>(client: u16, invoke_t: u64, return_t: u64, key: u64, move op: A) -> Call<A>
```

Constructs a completed call that invoked at `invoke_t` and returned at `return_t`.

<div class="ref-item" id="verify-Call-indeterminate" data-of="verify.Call"><a class="ref-name" href="#verify-Call-indeterminate">verify.Call.indeterminate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/linear.blood#L29" target="_blank" rel="noopener" title="verify.Call.indeterminate on GitHub">pkg/verify/linear.blood ↗</a></div>

```blood sig
pub fn verify.Call.indeterminate<A>(client: u16, invoke_t: u64, key: u64, move op: A) -> Call<A>
```

Constructs a Porcupine `:info` indeterminate call that invoked at `invoke_t` and crashed or
timed out without a definitive return: it may linearize at any time `>= invoke_t` or not at all.

</div>

<div class="ref-item" id="verify-CampaignOptions"><a class="ref-name" href="#verify-CampaignOptions">verify.CampaignOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L126" target="_blank" rel="noopener" title="verify.CampaignOptions on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub struct verify.CampaignOptions { seed: u64, trials: u64, max_steps: u64, shrink_replays: u64, name: str }
```

Options for stateful campaign drivers (`campaign`, `sweep`, `simulate`, `Spec.campaign`,
`Spec.try_campaign`, and `Spec.sweep`).

On free drivers (`campaign`, `sweep`, `simulate`, `simulate_with`), a non-empty `name` takes
precedence over the positional `name` argument. When both are empty, `Spec` and free drivers
fall back to `"campaign"` or `"sweep"` so emitted `bt1_` replay tokens carry a non-empty suite
(call-site `file:line` naming awaits `std.Site` / `@caller` in `std`).

<div class="ref-item" id="verify-ChartNode"><a class="ref-name" href="#verify-ChartNode">verify.ChartNode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/statechart.blood#L13" target="_blank" rel="noopener" title="verify.ChartNode on GitHub">pkg/verify/statechart.blood ↗</a></div>

```blood sig
pub struct verify.ChartNode { id: str, label: str, mark: ChartMark, targets: std.Vec<str>, via: str }
```

One control state declared on a `@derive(verify.Statechart)` enum or struct.

<div class="ref-item" id="verify-ConformOptions"><a class="ref-name" href="#verify-ConformOptions">verify.ConformOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/conform.blood#L37" target="_blank" rel="noopener" title="verify.ConformOptions on GitHub">pkg/verify/conform.blood ↗</a></div>

```blood sig
pub struct verify.ConformOptions { name: str, mode: SweepMode }
```

Options for `Spec.conform` and `Spec.try_conform`.

- `name`: suite name stamped onto failure ids and verdict details. When empty, defaults to
  `"conform"` (call-site `file:line` derivation awaits `std.Site` / `@caller` in `std`).
- `mode`: whether to stop at the first failure (`.FirstFailure`) or harvest every distinct
  failure id (`.HarvestAll`).

<div class="ref-item" id="verify-Exact"><a class="ref-name" href="#verify-Exact">verify.Exact</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L631" target="_blank" rel="noopener" title="verify.Exact on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub struct verify.Exact<M, S>
```

Symmetry mode tag keeping every state in its own class.

<div class="ref-item" id="verify-Explored"><a class="ref-name" href="#verify-Explored">verify.Explored</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/space.blood#L178" target="_blank" rel="noopener" title="verify.Explored on GitHub">pkg/verify/space.blood ↗</a></div>

```blood sig
pub struct verify.Explored<S, A, C> { space: Space<S, A, C>, verdict: Proof<A> }
```

One exhaustive walk: the space it built and what it decided.

<div class="ref-item" id="verify-ExploreOptions"><a class="ref-name" href="#verify-ExploreOptions">verify.ExploreOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/space.blood#L7" target="_blank" rel="noopener" title="verify.ExploreOptions on GitHub">pkg/verify/space.blood ↗</a></div>

```blood sig
pub struct verify.ExploreOptions { name: str, max_states: std.Option<u64>, max_depth: std.Option<u64>, deadlock: bool }
```

What one exhaustive walk may spend: an optional suite name (defaulting to `"explore"` when
empty), how many states it may check and how deep (`None` for no bound), and whether a state
with no legal action is a deadlock. Folding is not a setting: call `Spec.fold` before
`Spec.try_explore` or `Spec.explore`.

<div class="ref-item" id="verify-FailureId"><a class="ref-name" href="#verify-FailureId">verify.FailureId</a><a class="ref-of" href="#of-verify-FailureId">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L79" target="_blank" rel="noopener" title="verify.FailureId on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub struct verify.FailureId { op: str, kind: FailureKind, .. }
```

What failed: the suite (`.Some(name)` with a non-empty name when stamped by a runner, or
`.None` for an unstamped model invariant from `Model.check`), the operation, and the typed kind
of failure. One bug is one id; the shrinker locks the campaign's target and refuses ids that
differ.

<div class="ref-members" id="of-verify-FailureId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-FailureId-in_suite" data-of="verify.FailureId"><a class="ref-name" href="#verify-FailureId-in_suite">verify.FailureId.in_suite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L93" target="_blank" rel="noopener" title="verify.FailureId.in_suite on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.FailureId.in_suite(suite: str, op: str, move kind: FailureKind) -> FailureId
```

A failure id attached to `suite`. An empty `suite` becomes `.None` rather than `.Some("")`.

<div class="ref-item" id="verify-FailureId-invariant" data-of="verify.FailureId"><a class="ref-name" href="#verify-FailureId-invariant">verify.FailureId.invariant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L87" target="_blank" rel="noopener" title="verify.FailureId.invariant on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.FailureId.invariant(op: str, move kind: FailureKind) -> FailureId
```

A suite-agnostic failure id for `Model.check` (tagged with a suite by the runner), with no
empty-string `suite` placeholder.

<div class="ref-item" id="verify-FailureId-suite_name" data-of="verify.FailureId"><a class="ref-name" href="#verify-FailureId-suite_name">verify.FailureId.suite_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L99" target="_blank" rel="noopener" title="verify.FailureId.suite_name on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.FailureId.suite_name(id: FailureId) -> Option<str>
```

The non-empty suite name carried by `id`, or `.None` when unstamped.

<div class="ref-item" id="verify-FailureId-text" data-of="verify.FailureId"><a class="ref-name" href="#verify-FailureId-text">verify.FailureId.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L112" target="_blank" rel="noopener" title="verify.FailureId.text on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.FailureId.text(id: FailureId) -> str
```

The id as one line.

</div>

<div class="ref-item" id="verify-FailureReport"><a class="ref-name" href="#verify-FailureReport">verify.FailureReport</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L292" target="_blank" rel="noopener" title="verify.FailureReport on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub struct verify.FailureReport { id: FailureId, detail: str, witness: TapeWitness }
```

One distinct failure collected by `sweep` inside `Harvest.reports`.

<div class="ref-item" id="verify-Folded"><a class="ref-name" href="#verify-Folded">verify.Folded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L635" target="_blank" rel="noopener" title="verify.Folded on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub struct verify.Folded<M, S>
```

Symmetry mode tag folding every state to `Symmetric.canonical`.

<div class="ref-item" id="verify-Harvest"><a class="ref-name" href="#verify-Harvest">verify.Harvest</a><a class="ref-of" href="#of-verify-Harvest">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/run.blood#L19" target="_blank" rel="noopener" title="verify.Harvest on GitHub">pkg/verify/run.blood ↗</a></div>

```blood sig
pub struct verify.Harvest { trials: u64, masked: u64, reports: std.Vec<FailureReport>, secondary: std.Vec<FailureId>, .. }
```

What a sweep found: the trials it ran, the known bugs they met masked, one report per distinct
bug in the order the trials met them, and the other bugs the shrinks met that no trial
reported.

- `masked: u64`: Total masked steps across accepted trials (saturating at `std.u64.MAX`).

<div class="ref-members" id="of-verify-Harvest">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-Harvest-internal_error" data-of="verify.Harvest"><a class="ref-name" href="#verify-Harvest-internal_error">verify.Harvest.internal_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/run.blood#L31" target="_blank" rel="noopener" title="verify.Harvest.internal_error on GitHub">pkg/verify/run.blood ↗</a></div>

```blood sig
pub fn verify.Harvest.internal_error(h: Harvest) -> Option<str>
```

Internal runner error recorded if a judge failed to return its tape via `Trial.put_tape`
during either a trial or a shrink replay (preserving any verified failing reports recorded up
to the abort), or `.None` when every trial and shrink replay returned its tape cleanly.

</div>

<div class="ref-item" id="verify-LinearOptions"><a class="ref-name" href="#verify-LinearOptions">verify.LinearOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/linear.blood#L50" target="_blank" rel="noopener" title="verify.LinearOptions on GitHub">pkg/verify/linear.blood ↗</a></div>

```blood sig
pub struct verify.LinearOptions { max_configs: u64, shrink_replays: u64, name: str, replay: str }
```

Options for `Spec.linearizable` and `Spec.try_linearizable`.

- `max_configs`: one budget of `max_configs` `(state, linearized calls)` configurations, with
  coupled roots counted separately against the same cap, shared across components, frontier
  probes, and shrink replays. Stops with `Proof.Unknown { reason: .BudgetExceeded, .. }` on the
  first component that exhausts it, or halts frontier tightening and shrinking early once a
  violation is found.
- `shrink_replays`: replays a shrink may spend minimizing a failing history.
- `name`: suite name stamped onto failure ids, details, and `bt1_` replay tokens. When empty,
  defaults to `"linearizable"` so emitted tokens carry a non-empty suite and round-trip via
  `replay:` (call-site `file:line` derivation awaits `std.Site` / `@caller` in `std`).
- `replay`: when non-empty, strictly replays only this saved `bt1_` token instead of running
  the full linearizability search.

<div class="ref-item" id="verify-LivenessOptions"><a class="ref-name" href="#verify-LivenessOptions">verify.LivenessOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/liveness.blood#L757" target="_blank" rel="noopener" title="verify.LivenessOptions on GitHub">pkg/verify/liveness.blood ↗</a></div>

```blood sig
pub struct verify.LivenessOptions { name: str }
```

Options for `Spec.liveness`, `Spec.try_liveness`, `Spec.liveness_of`, and `Spec.try_liveness_of`.

- `name`: suite name stamped onto failure ids and verdict details. When empty, defaults to
  `"liveness"`.

<div class="ref-item" id="verify-ReachSite"><a class="ref-name" href="#verify-ReachSite">verify.ReachSite</a><a class="ref-of" href="#of-verify-ReachSite">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L38" target="_blank" rel="noopener" title="verify.ReachSite on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub struct verify.ReachSite { name: str, kind: ReachKind, hits: u64, true_hits: u64 }
```

Accumulated observations for one named assertion site.

<div class="ref-members" id="of-verify-ReachSite">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-ReachSite-false_hits" data-of="verify.ReachSite"><a class="ref-name" href="#verify-ReachSite-false_hits">verify.ReachSite.false_hits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L46" target="_blank" rel="noopener" title="verify.ReachSite.false_hits on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachSite.false_hits(s: ReachSite) -> u64
```

Number of evaluations on `s` that were false (derived from `hits - true_hits`).

</div>

<div class="ref-item" id="verify-ReachTracker"><a class="ref-name" href="#verify-ReachTracker">verify.ReachTracker</a><a class="ref-of" href="#of-verify-ReachTracker">18 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L104" target="_blank" rel="noopener" title="verify.ReachTracker on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub struct verify.ReachTracker
```

Zero-ambient-state tracker of reachability sites and guidance watermarks across a run or
campaign. Per-trial trackers merge into a campaign tracker via `ReachTracker.merge`.

<div class="ref-members" id="of-verify-ReachTracker">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-ReachTracker-always" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-always">verify.ReachTracker.always</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L246" target="_blank" rel="noopener" title="verify.ReachTracker.always on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.always(mut rt: ReachTracker, name: str, cond: bool) -> bool
```

Records an `Always` check: fails immediately when `cond` is false, and requires at least one
evaluation when `check_all` / `assert_all` runs. Returns `cond`.

<div class="ref-item" id="verify-ReachTracker-always_or_unreachable" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-always_or_unreachable">verify.ReachTracker.always_or_unreachable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L252" target="_blank" rel="noopener" title="verify.ReachTracker.always_or_unreachable on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.always_or_unreachable(mut rt: ReachTracker, name: str, cond: bool) -> bool
```

Records an `AlwaysOrUnreachable` check: fails immediately when `cond` is false, passes if never
evaluated. Returns `cond`.

<div class="ref-item" id="verify-ReachTracker-assert_all" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-assert_all">verify.ReachTracker.assert_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/assert.blood#L97" target="_blank" rel="noopener" title="verify.ReachTracker.assert_all on GitHub">pkg/verify/assert.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.assert_all(rt: ReachTracker) needs { std.test.Asserts }
```

Fails the calling test when any reachability contract on `rt` failed (including vacuous 0-hit
`always`, never-true `sometimes`, never-reached `reachable`, or any hit `unreachable`).

<div class="ref-item" id="verify-ReachTracker-check_all" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-check_all">verify.ReachTracker.check_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L410" target="_blank" rel="noopener" title="verify.ReachTracker.check_all on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.check_all(rt: ReachTracker) -> Vec<ReachFailure>
```

Evaluates every site's contract across `rt`, returning all violated sites in registration order.
Catches immediate failures (`always` false, `unreachable` hit, kind mismatch) as well as
campaign-end vacuous/dead-code failures (`always` never evaluated, `sometimes` never true,
`reachable` never reached).

<div class="ref-item" id="verify-ReachTracker-expect" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-expect">verify.ReachTracker.expect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L203" target="_blank" rel="noopener" title="verify.ReachTracker.expect on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.expect(mut rt: ReachTracker, kind: ReachKind, name: str)
```

Pre-declares a reachability contract `kind` for `name` so `check_all` / `assert_all` checks it
even if no trial ever enters the branch recording it (preventing vacuous passes on dead code).

<div class="ref-item" id="verify-ReachTracker-failed" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-failed">verify.ReachTracker.failed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L327" target="_blank" rel="noopener" title="verify.ReachTracker.failed on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.failed(rt: ReachTracker) -> bool
```

Whether an immediate failure (`always` false, `always_or_unreachable` false, `unreachable` hit,
or conflicting site kinds) has already fired on `rt`.

<div class="ref-item" id="verify-ReachTracker-immediate_failure" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-immediate_failure">verify.ReachTracker.immediate_failure</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L332" target="_blank" rel="noopener" title="verify.ReachTracker.immediate_failure on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.immediate_failure(rt: ReachTracker) -> Option<ReachFailure>
```

The first immediate failure recorded on `rt`, if any.

<div class="ref-item" id="verify-ReachTracker-maximize" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-maximize">verify.ReachTracker.maximize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L315" target="_blank" rel="noopener" title="verify.ReachTracker.maximize on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.maximize(mut rt: ReachTracker, name: str, val: i64) -> bool
```

Tracks the maximum observed `val` for `name`. Returns `true` when `val` sets a new high record
(or is the first observation).

<div class="ref-item" id="verify-ReachTracker-merge" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-merge">verify.ReachTracker.merge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L359" target="_blank" rel="noopener" title="verify.ReachTracker.merge on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.merge(mut dst: ReachTracker, src: ReachTracker)
```

Merges all observations and watermarks from one trial's `src` into campaign tracker `dst`.

<div class="ref-item" id="verify-ReachTracker-minimize" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-minimize">verify.ReachTracker.minimize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L321" target="_blank" rel="noopener" title="verify.ReachTracker.minimize on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.minimize(mut rt: ReachTracker, name: str, val: i64) -> bool
```

Tracks the minimum observed `val` for `name`. Returns `true` when `val` sets a new low record
(or is the first observation).

<div class="ref-item" id="verify-ReachTracker-new" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-new">verify.ReachTracker.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L119" target="_blank" rel="noopener" title="verify.ReachTracker.new on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.new() -> ReachTracker
```

An empty reachability tracker.

<div class="ref-item" id="verify-ReachTracker-reachable" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-reachable">verify.ReachTracker.reachable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L265" target="_blank" rel="noopener" title="verify.ReachTracker.reachable on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.reachable(mut rt: ReachTracker, name: str)
```

Marks a `Reachable` checkpoint as reached.

<div class="ref-item" id="verify-ReachTracker-site" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-site">verify.ReachTracker.site</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L341" target="_blank" rel="noopener" title="verify.ReachTracker.site on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.site(rt: ReachTracker, name: str) -> Option<ReachSite>
```

Looks up accumulated observations for site `name`.

<div class="ref-item" id="verify-ReachTracker-sites_len" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-sites_len">verify.ReachTracker.sites_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L114" target="_blank" rel="noopener" title="verify.ReachTracker.sites_len on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.sites_len(rt: ReachTracker) -> u64
```

Number of distinct reachability sites registered on `rt`.

<div class="ref-item" id="verify-ReachTracker-sometimes" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-sometimes">verify.ReachTracker.sometimes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L258" target="_blank" rel="noopener" title="verify.ReachTracker.sometimes on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.sometimes(mut rt: ReachTracker, name: str, cond: bool) -> bool
```

Records a `Sometimes` observation: never fails mid-trial, but fails at campaign end unless
`cond` was true at least once across the campaign. Returns `cond`.

<div class="ref-item" id="verify-ReachTracker-summary" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-summary">verify.ReachTracker.summary</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L464" target="_blank" rel="noopener" title="verify.ReachTracker.summary on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.summary(rt: ReachTracker) -> str
```

Plain-text report of all tracked reachability sites and guidance watermarks.

<div class="ref-item" id="verify-ReachTracker-unreachable" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-unreachable">verify.ReachTracker.unreachable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L271" target="_blank" rel="noopener" title="verify.ReachTracker.unreachable on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.unreachable(mut rt: ReachTracker, name: str)
```

Marks an `Unreachable` checkpoint: fails immediately because execution reached it.

<div class="ref-item" id="verify-ReachTracker-watermark" data-of="verify.ReachTracker"><a class="ref-name" href="#verify-ReachTracker-watermark">verify.ReachTracker.watermark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L350" target="_blank" rel="noopener" title="verify.ReachTracker.watermark on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachTracker.watermark(rt: ReachTracker, name: str) -> Option<Watermark>
```

Looks up accumulated watermark statistics for `name`.

</div>

<div class="ref-item" id="verify-RefineOptions"><a class="ref-name" href="#verify-RefineOptions">verify.RefineOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/conform.blood#L50" target="_blank" rel="noopener" title="verify.RefineOptions on GitHub">pkg/verify/conform.blood ↗</a></div>

```blood sig
pub struct verify.RefineOptions { name: str, max_stutter: u64, mode: SweepMode }
```

Options for `Spec.refine`, `Spec.try_refine`, `Spec.refine_out`, and `Spec.try_refine_out`.

- `name`: suite name stamped onto failure ids and verdict details. When empty, defaults to
  `"refine"` (call-site `file:line` derivation awaits `std.Site` / `@caller` in `std`).
- `max_stutter`: maximum accepted stuttering retries per legal edge where the projected state
  stays at the source state before progressing to the target state.
- `mode`: whether to stop at the first failure (`.FirstFailure`) or harvest every distinct
  failure id (`.HarvestAll`).

<div class="ref-item" id="verify-Refused"><a class="ref-name" href="#verify-Refused">verify.Refused</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/conform.blood#L22" target="_blank" rel="noopener" title="verify.Refused on GitHub">pkg/verify/conform.blood ↗</a></div>

```blood sig
pub struct verify.Refused
```

The thing under test refused a step its model calls legal, or a conformance run could not
replay one: the drift a suite reports.

<div class="ref-item" id="verify-ReplayTrace"><a class="ref-name" href="#verify-ReplayTrace">verify.ReplayTrace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/trace.blood#L11" target="_blank" rel="noopener" title="verify.ReplayTrace on GitHub">pkg/verify/trace.blood ↗</a></div>

```blood sig
pub struct verify.ReplayTrace { id: FailureId, text: str }
```

Rendered failure produced when `Spec.replay_trace` reproduces a violation.

<div class="ref-item" id="verify-ShrinkReport"><a class="ref-name" href="#verify-ShrinkReport">verify.ShrinkReport</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L195" target="_blank" rel="noopener" title="verify.ShrinkReport on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub struct verify.ShrinkReport { draws_before: u64, draws_after: u64, replays: u64, stopped: bool }
```

How far a tape witness shrunk and whether shrinking stopped early (either because its replay
budget ran out or because a shrink replay aborted on an internal tape error).

<div class="ref-item" id="verify-Shrunk"><a class="ref-name" href="#verify-Shrunk">verify.Shrunk</a><a class="ref-of" href="#of-verify-Shrunk">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L156" target="_blank" rel="noopener" title="verify.Shrunk on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub struct verify.Shrunk { draws: std.Vec<u64>, frames: std.Vec<StepFrame>, replays: u64, stopped: bool, secondary: std.Vec<FailureId>, .. }
```

A shrunk failure: the smallest tape that still fails with the locked id, the frames of its
steps, what shrinking cost in replays, whether shrinking stopped early (replay budget exhausted
or aborted on an internal tape error), and every different bug met on the way.

<div class="ref-members" id="of-verify-Shrunk">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-Shrunk-internal_error" data-of="verify.Shrunk"><a class="ref-name" href="#verify-Shrunk-internal_error">verify.Shrunk.internal_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L167" target="_blank" rel="noopener" title="verify.Shrunk.internal_error on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.Shrunk.internal_error(s: Shrunk) -> Option<str>
```

Internal runner error recorded if a judge misused `Trial.take_tape` / `Trial.put_tape` during
shrinking, or `.None` when every replay returned its tape cleanly.

</div>

<div class="ref-item" id="verify-Space"><a class="ref-name" href="#verify-Space">verify.Space</a><a class="ref-of" href="#of-verify-Space">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/space.blood#L60" target="_blank" rel="noopener" title="verify.Space on GitHub">pkg/verify/space.blood ↗</a></div>

```blood sig
pub struct verify.Space<S, A, C>
```

Every distinct state of one machine, how it was first reached, its depth, the transitions the
walk actually expanded (resolved to interned representative `StateId`s), and the `std.Map`
index over canonical keys. `states` holds the concrete state a walk first reached and `seen`
maps its canonical key to its `StateId`, so identity comes from `canonical` while every trace
stays a real path from `init` without keeping a second `Arena` copy of keys.

<div class="ref-members" id="of-verify-Space">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-Space-generated_edges" data-of="verify.Space"><a class="ref-name" href="#verify-Space-generated_edges">verify.Space.generated_edges</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/space.blood#L88" target="_blank" rel="noopener" title="verify.Space.generated_edges on GitHub">pkg/verify/space.blood ↗</a></div>

```blood sig
pub fn verify.Space.generated_edges<S, A, C>(g: Space<S, A, C>) -> u64
```

Total transitions recorded while walking `g` (matching `g.edges.len()`: edges from expanded
representatives/states to already-seen or admitted states).

<div class="ref-item" id="verify-Space-get_cloned" data-of="verify.Space"><a class="ref-name" href="#verify-Space-get_cloned">verify.Space.get_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/space.blood#L82" target="_blank" rel="noopener" title="verify.Space.get_cloned on GitHub">pkg/verify/space.blood ↗</a></div>

```blood sig
pub fn verify.Space.get_cloned<S: std.Clone, A, C>(g: Space<S, A, C>, idx: u64) -> Option<S>
```

Owned clone of the `idx`-th explored state in breadth-first admission order, or `.None` when
`idx >= g.states_len()`.

<div class="ref-item" id="verify-Space-is_exhausted" data-of="verify.Space"><a class="ref-name" href="#verify-Space-is_exhausted">verify.Space.is_exhausted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/space.blood#L91" target="_blank" rel="noopener" title="verify.Space.is_exhausted on GitHub">pkg/verify/space.blood ↗</a></div>

```blood sig
pub fn verify.Space.is_exhausted<S, A, C>(g: Space<S, A, C>) -> bool
```

Whether the walk that built `g` finished without hitting a bound or violation.

<div class="ref-item" id="verify-Space-states_len" data-of="verify.Space"><a class="ref-name" href="#verify-Space-states_len">verify.Space.states_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/space.blood#L78" target="_blank" rel="noopener" title="verify.Space.states_len on GitHub">pkg/verify/space.blood ↗</a></div>

```blood sig
pub fn verify.Space.states_len<S, A, C>(g: Space<S, A, C>) -> u64
```

Number of distinct states currently stored in `g`.

<div class="ref-item" id="verify-Space-trace" data-of="verify.Space"><a class="ref-name" href="#verify-Space-trace">verify.Space.trace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/space.blood#L143" target="_blank" rel="noopener" title="verify.Space.trace on GitHub">pkg/verify/space.blood ↗</a></div>

```blood sig
pub fn verify.Space.trace<S, A: std.Clone, C>(g: Space<S, A, C>, id: StateId) -> Vec<A>
```

The shortest prefix that reaches `id`: the actions from an initial state, in order.

</div>

<div class="ref-item" id="verify-Spec"><a class="ref-name" href="#verify-Spec">verify.Spec</a><a class="ref-of" href="#of-verify-Spec">23 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L661" target="_blank" rel="noopener" title="verify.Spec on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub struct verify.Spec<M, S, A, C> { model: M, .. }
```

One model, with its state, action and symmetry mode fixed.

<div class="ref-members" id="of-verify-Spec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-Spec-campaign" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-campaign">verify.Spec.campaign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/run.blood#L213" target="_blank" rel="noopener" title="verify.Spec.campaign on GitHub">pkg/verify/run.blood ↗</a></div>

```blood sig
pub fn verify.Spec.campaign<M: Model<S, A> + Named<A>, S: std.Clone, A: std.Clone>(move s: Spec<M, S, A, Exact<M, S>>, options: CampaignOptions) needs { std.test.Asserts }
```

Fail-by-default shell over `Spec.try_campaign`, calling `Proof.assert_ok` on the result
(rejecting `Violated`, `Unknown`, and `Bounded`).

<div class="ref-item" id="verify-Spec-conform" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-conform">verify.Spec.conform</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/conform.blood#L811" target="_blank" rel="noopener" title="verify.Spec.conform on GitHub">pkg/verify/conform.blood ↗</a></div>

```blood sig
pub fn verify.Spec.conform<M: Model<S, A> + Named<A>, T: Sut<S, A>, S: std.Clone + std.Eq + std.Hash, A: std.Clone>(s: Spec<M, S, A, Exact<M, S>>, g: Space<S, A, Exact<M, S>>, mut sut: T, options: ConformOptions) needs { std.test.Asserts }
```

Fail-by-default shell over `Spec.try_conform`, asserting `Proof.assert_proved()`.

Callers inspecting `ProofStats`, expecting `Violated` / `Unknown`, or feeding `verify.breaks`
must call `Spec.try_conform`.

<div class="ref-item" id="verify-Spec-explore" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-explore">verify.Spec.explore</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/space.blood#L218" target="_blank" rel="noopener" title="verify.Spec.explore on GitHub">pkg/verify/space.blood ↗</a></div>

```blood sig
pub fn verify.Spec.explore<M: Model<S, A>, S: std.Clone + std.Eq + std.Hash, A: std.Clone, C: SymmetryMode<M, S>>(s: Spec<M, S, A, C>, options: ExploreOptions) -> Space<S, A, C> needs { std.test.Asserts }
```

Fail-by-default shell over `Spec.try_explore`: asserts `Proof.assert_proved()` (rejecting
`Violated`, `Unknown`, and `Bounded`) and returns the explored `Space<S, A, C>`.

Callers who intentionally run a `Bounded` walk, inspect `.verdict` / stats, or pass a
verdict to `verify.breaks` must call `Spec.try_explore`.

<div class="ref-item" id="verify-Spec-fold" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-fold">verify.Spec.fold</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L672" target="_blank" rel="noopener" title="verify.Spec.fold on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.Spec.fold<M: Symmetric<S>, S, A>(move s: Spec<M, S, A, Exact<M, S>>) -> Spec<M, S, A, Folded<M, S>>
```

Switches a spec to symmetry-folded mode using `M`'s `Symmetric<S>` implementation.

<div class="ref-item" id="verify-Spec-format_proof" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-format_proof">verify.Spec.format_proof</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/trace.blood#L465" target="_blank" rel="noopener" title="verify.Spec.format_proof on GitHub">pkg/verify/trace.blood ↗</a></div>

```blood sig
pub fn verify.Spec.format_proof<M: Model<S, A> + Named<A>, S: Clone + Eq + Statechart, A: Clone, C>(s: Spec<M, S, A, C>, suite: str, proof: Proof<A>, max_steps: Option<u64>) -> str
```

Formats any `Proof<A>` (including `Witness.Trace`, `Edge`, `Lasso`, and `Tape`) against `s`
using `S`'s `@derive(verify.Statechart)`, preserving `Bounded`, `Sampled`, and `Unknown`
honesty. Replaying a `ModelJudge` `bt1_` witness calls `std.tasks.fiber_seed` with its
`trial_seed` (as in `Spec.replay_trace`).

<div class="ref-item" id="verify-Spec-format_tape" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-format_tape">verify.Spec.format_tape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/trace.blood#L485" target="_blank" rel="noopener" title="verify.Spec.format_tape on GitHub">pkg/verify/trace.blood ↗</a></div>

```blood sig
pub fn verify.Spec.format_tape<M: Model<S, A> + Named<A>, S: Clone + Statechart, A: Clone, C, B>(s: Spec<M, S, A, C>, suite: str, proof: Proof<B>, max_steps: Option<u64>) -> str
```

Formats a tape-backed `Proof<B>` (such as `Proof<StepFrame>` from `campaign` or `simulate`)
against `s` using `S`'s `@derive(verify.Statechart)`, printing `trial_seed` and (on fresh
runs) `campaign_seed` separately and omitting the replay token on empty suites or drift.
Replaying a `ModelJudge` `bt1_` witness calls `std.tasks.fiber_seed` with its `trial_seed`.

<div class="ref-item" id="verify-Spec-linearizable" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-linearizable">verify.Spec.linearizable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/linear.blood#L1170" target="_blank" rel="noopener" title="verify.Spec.linearizable on GitHub">pkg/verify/linear.blood ↗</a></div>

```blood sig
pub fn verify.Spec.linearizable<M: Model<S, A> + Named<A>, S: std.Clone + std.Eq + std.Hash, A: std.Clone>(move s: Spec<M, S, A, Exact<M, S>>, move calls: Vec<Call<A>>, options: LinearOptions) needs { std.test.Asserts }
```

Fail-by-default shell over `Spec.try_linearizable`.

Requires `Proof.Proved` for a full check, or `Proof.Sampled` when `options.replay` is
non-empty, failing the calling test otherwise with the rendered witness and replay token.

<div class="ref-item" id="verify-Spec-liveness" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-liveness">verify.Spec.liveness</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/liveness.blood#L911" target="_blank" rel="noopener" title="verify.Spec.liveness on GitHub">pkg/verify/liveness.blood ↗</a></div>

```blood sig
pub fn verify.Spec.liveness<M: Model<S, A> + Temporal<S, A, P, K>, S: std.Clone + std.Eq + std.Hash, A: std.Clone, P: std.Clone, K: std.Clone + std.Eq>(s: Spec<M, S, A, Exact<M, S>>, g: Space<S, A, Exact<M, S>>, options: LivenessOptions) needs { std.test.Asserts }
```

Fail-by-default shell over `Spec.try_liveness`, asserting `Proof.assert_proved()`.

Restricted to `Exact<M, S>` because a folded liveness check can never return `Proved`; folded
callers must use `Spec.try_liveness`.

<div class="ref-item" id="verify-Spec-liveness_of" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-liveness_of">verify.Spec.liveness_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/liveness.blood#L897" target="_blank" rel="noopener" title="verify.Spec.liveness_of on GitHub">pkg/verify/liveness.blood ↗</a></div>

```blood sig
pub fn verify.Spec.liveness_of<M: Model<S, A> + Temporal<S, A, P, K>, S: std.Clone + std.Eq + std.Hash, A: std.Clone, P: std.Clone, K: std.Clone + std.Eq>(s: Spec<M, S, A, Exact<M, S>>, g: Space<S, A, Exact<M, S>>, props: Vec<Property<P>>, fair: Vec<Fairness<K>>, options: LivenessOptions) needs { std.test.Asserts }
```

Fail-by-default shell over `Spec.try_liveness_of`, asserting `Proof.assert_proved()`.

Restricted to `Exact<M, S>` because a folded liveness check can never return `Proved`; folded
callers must use `Spec.try_liveness_of`.

<div class="ref-item" id="verify-Spec-refine" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-refine">verify.Spec.refine</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/conform.blood#L855" target="_blank" rel="noopener" title="verify.Spec.refine on GitHub">pkg/verify/conform.blood ↗</a></div>

```blood sig
pub fn verify.Spec.refine< M: Model<S, A> + Named<A>, T: Sut<I, A> + Snapshot<Snap>, S: std.Clone + std.Eq + std.Hash, A: std.Clone + std.Eq + std.Storable, I: std.Clone + std.Eq + std.Storable, Snap: std.Clone + std.Eq + std.Storable, >(s: Spec<M, S, A, Exact<M, S>>, g: Space<S, A, Exact<M, S>>, mut sut: T, options: RefineOptions, project: |I| -> S from {}) needs { std.test.Asserts }
```

Fail-by-default shell over `Spec.try_refine`, asserting `Proof.assert_proved()`.

<div class="ref-item" id="verify-Spec-refine_out" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-refine_out">verify.Spec.refine_out</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/conform.blood#L901" target="_blank" rel="noopener" title="verify.Spec.refine_out on GitHub">pkg/verify/conform.blood ↗</a></div>

```blood sig
pub fn verify.Spec.refine_out< M: Model<S, A> + Named<A>, T: Sut<I, A> + Snapshot<Snap>, S: std.Clone + std.Eq + std.Hash, A: std.Clone + std.Eq + std.Storable, I: std.Clone + std.Eq + std.Storable, Snap: std.Clone + std.Eq + std.Storable, >(s: Spec<M, S, A, Exact<M, S>>, g: Space<S, A, Exact<M, S>>, mut sut: T, options: RefineOptions, project: |I| -> S from {}, check_out: |S, A, T| -> bool) needs { std.test.Asserts }
```

Fail-by-default shell over `Spec.try_refine_out`, asserting `Proof.assert_proved()`.

<div class="ref-item" id="verify-Spec-render_statechart" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-render_statechart">verify.Spec.render_statechart</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/mermaid.blood#L317" target="_blank" rel="noopener" title="verify.Spec.render_statechart on GitHub">pkg/verify/mermaid.blood ↗</a></div>

```blood sig
pub fn verify.Spec.render_statechart<M: Model<S, A> + Named<A>, S: Clone + Eq + Hash + Statechart, A: Clone, C>(m: M, suite: str, found: Explored<S, A, C>) -> str
```

Convenience wrapper rendering a finished `Explored<S, A, C>` walk as a Mermaid
`stateDiagram-v2` from the transitions recorded in `found.space.edges` during `Spec.try_explore`.

<div class="ref-item" id="verify-Spec-replay_trace" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-replay_trace">verify.Spec.replay_trace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/trace.blood#L88" target="_blank" rel="noopener" title="verify.Spec.replay_trace on GitHub">pkg/verify/trace.blood ↗</a></div>

```blood sig
pub fn verify.Spec.replay_trace<M: Model<S, A> + Named<A>, S: Clone + Statechart, A: Clone, C>(s: Spec<M, S, A, C>, token: str, max_steps: Option<u64>) -> Replay<ReplayTrace>
```

Decodes a `bt1_` counterexample token and replays its `Trial` tape strictly against `s.model`,
formatting each state transition through `S`'s `@derive(verify.Statechart)`. Pass `.Some(n)` for
a strict step-count width (`n == 0` stays strict) or `.None` to decode at full `u64` width.
Omits the `replay token:` line when the token's suite is empty or the replay is refused.
Calls `std.tasks.fiber_seed` with the token's `trial_seed` before walking `s.model`.

<div class="ref-item" id="verify-Spec-sweep" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-sweep">verify.Spec.sweep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/run.blood#L239" target="_blank" rel="noopener" title="verify.Spec.sweep on GitHub">pkg/verify/run.blood ↗</a></div>

```blood sig
pub fn verify.Spec.sweep<M: Model<S, A> + Named<A>, S: std.Clone, A: std.Clone>(move s: Spec<M, S, A, Exact<M, S>>, options: CampaignOptions, mode: SweepMode) -> Harvest
```

Runs a randomized tape-backed sweep over the exact spec `s`, harvesting failures per `mode`.
Calls `std.tasks.fiber_seed(trial_seed)` before each trial and shrink replay (as in `sweep`).

<div class="ref-item" id="verify-Spec-try_campaign" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-try_campaign">verify.Spec.try_campaign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/run.blood#L204" target="_blank" rel="noopener" title="verify.Spec.try_campaign on GitHub">pkg/verify/run.blood ↗</a></div>

```blood sig
pub fn verify.Spec.try_campaign<M: Model<S, A> + Named<A>, S: std.Clone, A: std.Clone>(move s: Spec<M, S, A, Exact<M, S>>, options: CampaignOptions) -> Proof<StepFrame>
```

Runs a randomized tape-backed campaign over the exact spec `s`, returning the pure `Proof`.
Calls `std.tasks.fiber_seed(trial_seed)` before each trial and shrink replay (as in `campaign`).

<div class="ref-item" id="verify-Spec-try_conform" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-try_conform">verify.Spec.try_conform</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/conform.blood#L797" target="_blank" rel="noopener" title="verify.Spec.try_conform on GitHub">pkg/verify/conform.blood ↗</a></div>

```blood sig
pub fn verify.Spec.try_conform<M: Model<S, A> + Named<A>, T: Sut<S, A>, S: std.Clone + std.Eq + std.Hash, A: std.Clone>(s: Spec<M, S, A, Exact<M, S>>, g: Space<S, A, Exact<M, S>>, mut sut: T, options: ConformOptions) -> Proof<A>
```

Checks reset-based edge conformance of `sut` against the exact spec `s` over its already
explored exact `Space` `g`, returning the pure `Proof<A>`.

Replays every reachable `(s, a, s')` edge (and any offered action with `Model.step == None`)
from a fresh `Sut.reset` along its shortest `csr` prefix. Both `s` and `g` must carry
`Exact<M, S>`, so folded specs/spaces and mismatched model types are rejected at compile time.
Borrows `s` so non-`Copy` models remain reusable without cloning.

Outcomes: `Proof.Proved` when closed and single-rooted with every edge matching;
`Proof.Violated` (`Witness.Edge`) on reset drift or an edge refusal/acceptance/drift;
`Proof.Unknown` for `.IncompleteSpace` (unexhausted walk, root/edge mismatch, multiple roots,
or reset landing on another legal root) or `.Internal`.

<div class="ref-item" id="verify-Spec-try_explore" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-try_explore">verify.Spec.try_explore</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/space.blood#L206" target="_blank" rel="noopener" title="verify.Spec.try_explore on GitHub">pkg/verify/space.blood ↗</a></div>

```blood sig
pub fn verify.Spec.try_explore<M: Model<S, A>, S: std.Clone + std.Eq + std.Hash, A: std.Clone, C: SymmetryMode<M, S>>(s: Spec<M, S, A, C>, options: ExploreOptions) -> Explored<S, A, C>
```

Explores every state reachable from `Model.init` breadth first under `s`'s symmetry mode `C`,
returning both the built `Space<S, A, C>` and the pure `Proof<A>`.

In exact mode every state is its own class. In folded mode (via `Spec.fold`) the returned
`Space` keeps one concrete representative per canonical class (the first reached) so
representative paths replay step for step via `Model.step`, while certifying concrete safety,
deadlocks, `Symmetric.canonical` idempotence, and 1-step canonical-successor multiset
equivalence in strict BFS order up to `options.max_states` (and at most `SYM_CONCRETE_LIMIT` =
32,768), returning `Bounded` when `options` limits hit first or `Unknown` at
`SYM_CONCRETE_LIMIT`.

<div class="ref-item" id="verify-Spec-try_linearizable" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-try_linearizable">verify.Spec.try_linearizable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/linear.blood#L1158" target="_blank" rel="noopener" title="verify.Spec.try_linearizable on GitHub">pkg/verify/linear.blood ↗</a></div>

```blood sig
pub fn verify.Spec.try_linearizable<M: Model<S, A> + Named<A>, S: std.Clone + std.Eq + std.Hash, A: std.Clone>(move s: Spec<M, S, A, Exact<M, S>>, move calls: Vec<Call<A>>, options: LinearOptions) -> Proof<Call<A>>
```

Checks whether `calls` linearize against the exact spec `s`, returning the pure `Proof`.

Partitioned into closed-interval coupled key components, enforcing real-time order and
per-client program order (ordered per client by `invoke_t`, breaking ties by input index
`i < j`). Indeterminate calls (`return_t is .None`, `:info`) may linearize at any time
`>= invoke_t` or not at all. Rejects malformed completed calls (`return_t < invoke_t`) and
rootless models as `Proof.Violated`. When `options.replay` is non-empty, strictly replays only
that saved `bt1_` token (`Proof.Sampled` on pass, `Proof.Violated` on failure, `Proof.Unknown`
on invalid token, drift, or budget exhaustion). Requires `Exact<M, S>` (folded specs are rejected at compile
time).

<div class="ref-item" id="verify-Spec-try_liveness" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-try_liveness">verify.Spec.try_liveness</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/liveness.blood#L885" target="_blank" rel="noopener" title="verify.Spec.try_liveness on GitHub">pkg/verify/liveness.blood ↗</a></div>

```blood sig
pub fn verify.Spec.try_liveness<M: Model<S, A> + Temporal<S, A, P, K>, S: std.Clone + std.Eq + std.Hash, A: std.Clone, P: std.Clone, K: std.Clone + std.Eq, C: SymmetryMode<M, S>>(s: Spec<M, S, A, C>, g: Space<S, A, C>, options: LivenessOptions) -> Proof<A>
```

Decides every liveness property declared by `Temporal.properties` over an already explored
`Space` matching `s`'s symmetry mode `C`, returning the pure `Proof`.

Precondition failures match `Spec.try_liveness_of` (`Unknown` for `.EmptyProperties`,
`.IncompleteSpace`, or `.InvalidSpec`, and `Violated` for `FailureKind.DuplicateLawBit` on
duplicate entries or shared bits). A folded walk never proves a property; once preconditions
pass it returns only `Violated`, `Unknown(.FoldedLiveness)`, or the defensive
`Unknown(.Internal)` fallback.

<div class="ref-item" id="verify-Spec-try_liveness_of" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-try_liveness_of">verify.Spec.try_liveness_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/liveness.blood#L867" target="_blank" rel="noopener" title="verify.Spec.try_liveness_of on GitHub">pkg/verify/liveness.blood ↗</a></div>

```blood sig
pub fn verify.Spec.try_liveness_of<M: Model<S, A> + Temporal<S, A, P, K>, S: std.Clone + std.Eq + std.Hash, A: std.Clone, P: std.Clone, K: std.Clone + std.Eq, C: SymmetryMode<M, S>>(s: Spec<M, S, A, C>, g: Space<S, A, C>, props: Vec<Property<P>>, fair: Vec<Fairness<K>>, options: LivenessOptions) -> Proof<A>
```

Decides explicit temporal properties `props` under fairness laws `fair` over an already
explored `Space` matching `s`'s symmetry mode `C`, returning the pure `Proof`.

Precondition failures return `Unknown` (`.EmptyProperties`, `.IncompleteSpace`, or
`.InvalidSpec` for fairness law bits above 63) or `Violated` (`FailureKind.DuplicateLawBit`
when two fairness laws share a bit or the same fairness law appears twice in `fair`). A folded
walk never proves a property, with or without fairness: a class stands for states the walk
never expanded, so once preconditions pass a folded check returns only `Violated` (when a
quotient lasso replays concretely), `Unknown(.FoldedLiveness)`, or the defensive
`Unknown(.Internal)` fallback if a fair component yields no cycle through its entry state.

<div class="ref-item" id="verify-Spec-try_refine" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-try_refine">verify.Spec.try_refine</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/conform.blood#L836" target="_blank" rel="noopener" title="verify.Spec.try_refine on GitHub">pkg/verify/conform.blood ↗</a></div>

```blood sig
pub fn verify.Spec.try_refine< M: Model<S, A> + Named<A>, T: Sut<I, A> + Snapshot<Snap>, S: std.Clone + std.Eq + std.Hash, A: std.Clone + std.Eq + std.Storable, I: std.Clone + std.Eq + std.Storable, Snap: std.Clone + std.Eq + std.Storable, >(s: Spec<M, S, A, Exact<M, S>>, g: Space<S, A, Exact<M, S>>, mut sut: T, options: RefineOptions, project: |I| -> S from {}) -> Proof<A>
```

Checks snapshot-backed refinement (`Impl => Spec`) of `sut` against the exact spec `s` over its
exact `Space` `g` through the projection `project`, returning the pure `Proof<A>`.

Explores every reachable concrete `(Snapshot, observe)` realization via BFS with a single
initial `Sut.reset`, checking legal edges (up to `options.max_stutter` stuttering retries),
every illegal action in the model's discovered alphabet, and `Snapshot.restore` soundness. Does
not check per-step SUT outputs; use `Spec.try_refine_out` to verify outputs after legal edges.
Both `s` and `g` require `Exact<M, S>`, rejecting folded specs/spaces and mismatched models at
compile time. Borrows `s` so non-`Copy` models remain reusable without cloning.

Outcomes: `Proof.Proved` when closed, single-rooted, within concrete-state caps, and every
legal edge, illegal action, and restore matches;
`Proof.Violated` (`Witness.Edge`) on reset drift, edge refusal/acceptance/drift, or restore
failure; `Proof.Unknown` for `.IncompleteSpace`, `.BudgetExceeded` (per-state cap 64 or global
cap `max(16 * states, 4096)`), or `.Internal`.

<div class="ref-item" id="verify-Spec-try_refine_out" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-try_refine_out">verify.Spec.try_refine_out</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/conform.blood#L881" target="_blank" rel="noopener" title="verify.Spec.try_refine_out on GitHub">pkg/verify/conform.blood ↗</a></div>

```blood sig
pub fn verify.Spec.try_refine_out< M: Model<S, A> + Named<A>, T: Sut<I, A> + Snapshot<Snap>, S: std.Clone + std.Eq + std.Hash, A: std.Clone + std.Eq + std.Storable, I: std.Clone + std.Eq + std.Storable, Snap: std.Clone + std.Eq + std.Storable, >(s: Spec<M, S, A, Exact<M, S>>, g: Space<S, A, Exact<M, S>>, mut sut: T, options: RefineOptions, project: |I| -> S from {}, check_out: |S, A, T| -> bool) -> Proof<A>
```

Checks snapshot-backed refinement like `Spec.try_refine`, also calling `check_out(s, a, sut)`
after each accepted legal edge `(s, a, want)` whose projected post-state equals `want`.

`check_out` is not invoked on refused steps or intermediate stuttering steps. Returning `false`
files `FailureKind.ConformOutput` (while still exploring the post-state under `.HarvestAll`).
Any output field read by `check_out` must be overwritten (or cleared) on every accepted
`Sut.apply` and kept out of `Sut.observe` and `Snapshot.save` identity (so restoring a saved
realization cannot leak a stale output or trigger `ConformRestore`).

<div class="ref-item" id="verify-Spec-walk" data-of="verify.Spec"><a class="ref-name" href="#verify-Spec-walk">verify.Spec.walk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/run.blood#L226" target="_blank" rel="noopener" title="verify.Spec.walk on GitHub">pkg/verify/run.blood ↗</a></div>

```blood sig
pub fn verify.Spec.walk<M: Model<S, A> + Named<A>, S: std.Clone, A: std.Clone>(s: Spec<M, S, A, Exact<M, S>>, options: WalkOptions) needs { std.Gen, std.test.Asserts }
```

Runs one randomized walk over the exact spec `s` drawing choices from `std.Gen`, failing
via `std.test.Asserts` if the model has no initial states, breaks an invariant, refuses an
offered action, or (when `options.deadlock` is true) reaches a step with no legal actions
before `planned` steps finish; a `0`-step walk checks only the initial state and its invariant.
A tape already marked rejected returns without drawing or failing; strict-replay drift or
reaching a tape draw ceiling marks the tape rejected instead of passing or failing.

</div>

<div class="ref-item" id="verify-StatechartAttrs"><a class="ref-name" href="#verify-StatechartAttrs">verify.StatechartAttrs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/statechart.blood#L22" target="_blank" rel="noopener" title="verify.StatechartAttrs on GitHub">pkg/verify/statechart.blood ↗</a></div>

```blood sig
pub struct verify.StatechartAttrs { label: str, initial: bool, terminal: bool, phase: bool, to: str, via: str }
```

Optional attributes accepted by `@verify.Statechart(...)` on enum variants and struct fields.

<div class="ref-item" id="verify-StateId"><a class="ref-name" href="#verify-StateId">verify.StateId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/space.blood#L24" target="_blank" rel="noopener" title="verify.StateId on GitHub">pkg/verify/space.blood ↗</a></div>

```blood sig
pub struct verify.StateId
```

The index of one distinct state in a `Space`: dense, typed, and never a bare index.

<div class="ref-item" id="verify-StepFrame"><a class="ref-name" href="#verify-StepFrame">verify.StepFrame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L344" target="_blank" rel="noopener" title="verify.StepFrame on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub struct verify.StepFrame { start: u64, end: u64, action_tag: str }
```

One executed step, kept as it ran: where its draws sit in the tape, and the action's tag.

<div class="ref-item" id="verify-SwarmMask"><a class="ref-name" href="#verify-SwarmMask">verify.SwarmMask</a><a class="ref-of" href="#of-verify-SwarmMask">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L497" target="_blank" rel="noopener" title="verify.SwarmMask on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub struct verify.SwarmMask
```

A per-seed Groce swarm subset over up to 64 actions, features, or fault classes.

Disabling random subsets per seed prevents mutually interfering actions (e.g. `Del` undoing
`Put`, or `Compact` hiding a `Wal` bug) from masking deep states, while encoding `0` = off and
`1` = on lets ShortLex shrinking strip unnecessary features automatically.

<div class="ref-members" id="of-verify-SwarmMask">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-SwarmMask-active_count" data-of="verify.SwarmMask"><a class="ref-name" href="#verify-SwarmMask-active_count">verify.SwarmMask.active_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L540" target="_blank" rel="noopener" title="verify.SwarmMask.active_count on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.SwarmMask.active_count(m: SwarmMask) -> u64
```

Number of enabled features in `m`.

<div class="ref-item" id="verify-SwarmMask-all" data-of="verify.SwarmMask"><a class="ref-name" href="#verify-SwarmMask-all">verify.SwarmMask.all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L523" target="_blank" rel="noopener" title="verify.SwarmMask.all on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.SwarmMask.all(count: u64) -> SwarmMask
```

A `SwarmMask` with all `count` features (clamped to `0..=64`) enabled.

<div class="ref-item" id="verify-SwarmMask-bits" data-of="verify.SwarmMask"><a class="ref-name" href="#verify-SwarmMask-bits">verify.SwarmMask.bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L503" target="_blank" rel="noopener" title="verify.SwarmMask.bits on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.SwarmMask.bits(m: SwarmMask) -> u64
```

Raw bitmask of enabled features (bits at or above `count()` are always cleared).

<div class="ref-item" id="verify-SwarmMask-count" data-of="verify.SwarmMask"><a class="ref-name" href="#verify-SwarmMask-count">verify.SwarmMask.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L508" target="_blank" rel="noopener" title="verify.SwarmMask.count on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.SwarmMask.count(m: SwarmMask) -> u64
```

Number of features tracked by `m` (always `<= 64`).

<div class="ref-item" id="verify-SwarmMask-enabled" data-of="verify.SwarmMask"><a class="ref-name" href="#verify-SwarmMask-enabled">verify.SwarmMask.enabled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L535" target="_blank" rel="noopener" title="verify.SwarmMask.enabled on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.SwarmMask.enabled(m: SwarmMask, idx: u64) -> bool
```

Whether feature `idx` is enabled in `m`.

<div class="ref-item" id="verify-SwarmMask-from_bits" data-of="verify.SwarmMask"><a class="ref-name" href="#verify-SwarmMask-from_bits">verify.SwarmMask.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L529" target="_blank" rel="noopener" title="verify.SwarmMask.from_bits on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.SwarmMask.from_bits(bits: u64, count: u64) -> SwarmMask
```

A `SwarmMask` constructed from raw `bits`, masked to `count` features (clamped to `0..=64`).

<div class="ref-item" id="verify-SwarmMask-pick_enabled" data-of="verify.SwarmMask"><a class="ref-name" href="#verify-SwarmMask-pick_enabled">verify.SwarmMask.pick_enabled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L546" target="_blank" rel="noopener" title="verify.SwarmMask.pick_enabled on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.SwarmMask.pick_enabled(m: SwarmMask, mut t: std.Tape) -> Option<u64>
```

Picks one enabled feature index `0..m.count()` uniformly from `t`, or `None` when no feature is
enabled.

</div>

<div class="ref-item" id="verify-TapeWitness"><a class="ref-name" href="#verify-TapeWitness">verify.TapeWitness</a><a class="ref-of" href="#of-verify-TapeWitness">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L229" target="_blank" rel="noopener" title="verify.TapeWitness on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub struct verify.TapeWitness { origin: WitnessOrigin, shrink: ShrinkReport, masked: u64, rendered: std.Option<RenderedInput>, .. }
```

Where a tape failure came from. Its id and detail live on `Proof.Violated`.

- `masked: u64`: Total masked trials/steps accumulated across the run, saturating at `std.u64.MAX`.

<div class="ref-members" id="of-verify-TapeWitness">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-TapeWitness-token" data-of="verify.TapeWitness"><a class="ref-name" href="#verify-TapeWitness-token">verify.TapeWitness.token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L283" target="_blank" rel="noopener" title="verify.TapeWitness.token on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.TapeWitness.token(w: TapeWitness) -> Option<str>
```

The `bt1_` replay token carried by `w`, or `.None` for campaign-end failures or omitted tokens.

</div>

<div class="ref-item" id="verify-Trial"><a class="ref-name" href="#verify-Trial">verify.Trial</a><a class="ref-of" href="#of-verify-Trial">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L358" target="_blank" rel="noopener" title="verify.Trial on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub struct verify.Trial
```

One stateful trial's tape, recorded step frames, and metadata.

The runner owns the underlying `std.Tape` inside `Trial`, drawing the planned step count at the
trial's length slot (slot 0 in standalone trials) so deleting a recorded step span shrinks the
count alongside its draws. Judges either draw directly with `Trial.pick`, or move the tape out
with `Trial.take_tape` and return it with `Trial.put_tape` before returning from `Judge.run`.
Forgetting `put_tape` or calling `take_tape` twice without returning is reported as
`Proof.Unknown { reason: UnknownReason.Internal, .. }`.

<div class="ref-members" id="of-verify-Trial">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-Trial-add_masked" data-of="verify.Trial"><a class="ref-name" href="#verify-Trial-add_masked">verify.Trial.add_masked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L491" target="_blank" rel="noopener" title="verify.Trial.add_masked on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.Trial.add_masked(mut tr: Trial, n: u64)
```

Adds `n` known masked hits to this trial's saturating masked counter.

<div class="ref-item" id="verify-Trial-cursor" data-of="verify.Trial"><a class="ref-name" href="#verify-Trial-cursor">verify.Trial.cursor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L398" target="_blank" rel="noopener" title="verify.Trial.cursor on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.Trial.cursor(tr: Trial) -> u64
```

Current read cursor (`std.Tape.at`) on the held tape, or `0` while the tape is taken out
(while holding the tape directly, read `tape.at` on the moved-out `std.Tape` instead).

<div class="ref-item" id="verify-Trial-draw_limit_hit" data-of="verify.Trial"><a class="ref-name" href="#verify-Trial-draw_limit_hit">verify.Trial.draw_limit_hit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L498" target="_blank" rel="noopener" title="verify.Trial.draw_limit_hit on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.Trial.draw_limit_hit(mut tr: Trial) -> bool
```

Whether the next draw on `tr` would exceed its strict shrink replay draw ceiling. Custom
`Judge` implementations with variable-width steps should check this immediately before drawing
in loops; returning `true` marks the replay as truncated so the shrinker discards it.

<div class="ref-item" id="verify-Trial-pick" data-of="verify.Trial"><a class="ref-name" href="#verify-Trial-pick">verify.Trial.pick</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L433" target="_blank" rel="noopener" title="verify.Trial.pick on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.Trial.pick(mut tr: Trial, bound: u64) -> u64 requires bound >= 1
```

Draws one choice in `0..bound` directly from the trial's held tape.

<div class="ref-item" id="verify-Trial-planned" data-of="verify.Trial"><a class="ref-name" href="#verify-Trial-planned">verify.Trial.planned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L392" target="_blank" rel="noopener" title="verify.Trial.planned on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.Trial.planned(tr: Trial) -> u64
```

Planned step count drawn from the trial's length slot (slot 0 in standalone `Trial`
constructors), in `0..=max_steps`.

<div class="ref-item" id="verify-Trial-put_tape" data-of="verify.Trial"><a class="ref-name" href="#verify-Trial-put_tape">verify.Trial.put_tape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L424" target="_blank" rel="noopener" title="verify.Trial.put_tape on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.Trial.put_tape(mut tr: Trial, move tape: std.Tape)
```

Returns the `std.Tape` previously removed via `Trial.take_tape`.

Calling `put_tape` while a tape is already held flags an internal tape error without
overwriting the original tape.

<div class="ref-item" id="verify-Trial-record_span" data-of="verify.Trial"><a class="ref-name" href="#verify-Trial-record_span">verify.Trial.record_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L468" target="_blank" rel="noopener" title="verify.Trial.record_span on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.Trial.record_span(mut tr: Trial, start: u64, end: u64, action_tag: str)
```

Records one executed step frame covering draws `start..end` so shrinking can delete or swap it.
When the trial came from a `std.Gen` tape with a length slot, the tape must remain held (not
taken out via `Trial.take_tape`) when `record_span` is called: it mirrors the span onto that
tape via `t.mark(ls, start)` when the tape is still at `end` (matching `walk_model_judge`),
so the shrinker can delete the step and step the planned count down with it.

<div class="ref-item" id="verify-Trial-record_spans" data-of="verify.Trial"><a class="ref-name" href="#verify-Trial-record_spans">verify.Trial.record_spans</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L484" target="_blank" rel="noopener" title="verify.Trial.record_spans on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.Trial.record_spans(mut tr: Trial, spans: [std.tape.Span], action_tag: str)
```

Records each `std.tape.Span` in `spans` as a step frame tagged with `action_tag`.

<div class="ref-item" id="verify-Trial-reject" data-of="verify.Trial"><a class="ref-name" href="#verify-Trial-reject">verify.Trial.reject</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L445" target="_blank" rel="noopener" title="verify.Trial.reject on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.Trial.reject(mut tr: Trial)
```

Marks the trial's held tape rejected so drivers exclude it from accepted evidence and shrinking.

<div class="ref-item" id="verify-Trial-rejected" data-of="verify.Trial"><a class="ref-name" href="#verify-Trial-rejected">verify.Trial.rejected</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L456" target="_blank" rel="noopener" title="verify.Trial.rejected on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.Trial.rejected(tr: Trial) -> bool
```

Whether the trial's held tape has been marked rejected.

<div class="ref-item" id="verify-Trial-take_tape" data-of="verify.Trial"><a class="ref-name" href="#verify-Trial-take_tape">verify.Trial.take_tape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L410" target="_blank" rel="noopener" title="verify.Trial.take_tape on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.Trial.take_tape(mut tr: Trial) -> std.Tape
```

Moves the trial's `std.Tape` out so an inner harness can own it directly.

Must be paired with `Trial.put_tape` before `Judge.run` returns. Calling `take_tape` when the
tape is already absent flags an internal tape error and returns a bounded strict-replay dummy
tape (honoring the active draw ceiling) instead of trapping.

</div>

<div class="ref-item" id="verify-TrialOptions"><a class="ref-name" href="#verify-TrialOptions">verify.TrialOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/pbt.blood#L26" target="_blank" rel="noopener" title="verify.TrialOptions on GitHub">pkg/verify/pbt.blood ↗</a></div>

```blood sig
pub struct verify.TrialOptions { seed: u64, trials: u64, shrink_replays: u64, replay: str, regress: std.Vec<str>, name: str }
```

Options for stateless property (`verify.check`, `verify.property`) and differential
(`verify.check_compare`, `verify.compare`) drivers.

- `seed == 0` derives a deterministic non-zero seed via FNV-1a from the resolved suite name
  (call-site `file:line` derivation awaits `std.Site` / `@caller` in `std`).
- `name == ""` defaults to `"property"` (or `"compare"` for differential checks) so emitted
  `bt1_` replay tokens carry a non-empty suite and round-trip via `replay:`.
- Non-empty `replay` runs only that `bt1_` token strictly, ignoring `seed`, `trials`, and
  `regress`.
- Empty `replay` runs every token in `regress` strictly first, then `trials` fresh trials.

<div class="ref-item" id="verify-WalkOptions"><a class="ref-name" href="#verify-WalkOptions">verify.WalkOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L140" target="_blank" rel="noopener" title="verify.WalkOptions on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub struct verify.WalkOptions { max_steps: u64, deadlock: bool, name: str }
```

Options for one randomized `Spec.walk` run driven by `std.Gen` (typically inside a `prop`).

- `max_steps` bounds the planned step count drawn in `0..=max_steps`.
- When `deadlock` is true, reaching a step with no legal actions before `planned` steps
  finish fails the walk; a `0`-step walk checks only the initial state and its invariant.
- `name` defaults to `"walk"` when empty for failure messages.

<div class="ref-item" id="verify-Watermark"><a class="ref-name" href="#verify-Watermark">verify.Watermark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L58" target="_blank" rel="noopener" title="verify.Watermark on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub struct verify.Watermark { name: str, dir: WatermarkDir, hits: u64, best: i64, last: i64 }
```

Accumulated extreme value for one named guidance metric (`maximize` or `minimize`).


## Enums

<div class="ref-item" id="verify-Arrival"><a class="ref-name" href="#verify-Arrival">verify.Arrival</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/space.blood#L38" target="_blank" rel="noopener" title="verify.Arrival on GitHub">pkg/verify/space.blood ↗</a></div>

```blood sig
pub enum verify.Arrival<A> { Root, Edge { from: StateId, act: A } }
```

How a distinct state was first reached: as an initial state, or by one action from its parent.
A breadth-first walk reaches every state by its shortest prefix, so this arrival tree is the
shortest counterexample path to anything in the graph.

<div class="ref-item" id="verify-BreakVerdict"><a class="ref-name" href="#verify-BreakVerdict">verify.BreakVerdict</a><a class="ref-of" href="#of-verify-BreakVerdict">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/break_gate.blood#L39" target="_blank" rel="noopener" title="verify.BreakVerdict on GitHub">pkg/verify/break_gate.blood ↗</a></div>

```blood sig
pub enum verify.BreakVerdict { Caught { mutant: str, id: FailureId, token: std.Option<str>, detail: str }, WrongFailure { mutant: str, id: FailureId, token: std.Option<str>, why: str }, Survived { mutant: str, kind: SurvivedKind, why: str } }
```

What one fail-first mutation check decided: `Caught` with the `FailureId` and optional `bt1_`
replay token when the mutant failed as required, `WrongFailure` when `breaks` caught a
different failure than `options` asked for, or `Survived` when the spec did not violate at all.

<div class="ref-members" id="of-verify-BreakVerdict">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-BreakVerdict-assert_caught" data-of="verify.BreakVerdict"><a class="ref-name" href="#verify-BreakVerdict-assert_caught">verify.BreakVerdict.assert_caught</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/assert.blood#L78" target="_blank" rel="noopener" title="verify.BreakVerdict.assert_caught on GitHub">pkg/verify/assert.blood ↗</a></div>

```blood sig
pub fn verify.BreakVerdict.assert_caught(v: BreakVerdict) needs { std.test.Asserts }
```

Asserts that a mutation-gate verdict caught the mutant as `BreakVerdict.Caught`.

<div class="ref-item" id="verify-BreakVerdict-render" data-of="verify.BreakVerdict"><a class="ref-name" href="#verify-BreakVerdict-render">verify.BreakVerdict.render</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/break_gate.blood#L190" target="_blank" rel="noopener" title="verify.BreakVerdict.render on GitHub">pkg/verify/break_gate.blood ↗</a></div>

```blood sig
pub fn verify.BreakVerdict.render(v: BreakVerdict) -> str
```

One human-readable line (plus a `replay token:` line when a valid, non-empty-suite `bt1_` token
is present; never prints `blood test --replay`).

</div>

<div class="ref-item" id="verify-ChartMark"><a class="ref-name" href="#verify-ChartMark">verify.ChartMark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/statechart.blood#L9" target="_blank" rel="noopener" title="verify.ChartMark on GitHub">pkg/verify/statechart.blood ↗</a></div>

```blood sig
pub enum verify.ChartMark { Plain, Initial, Terminal, InitialTerminal }
```

Whether a declared statechart node is plain, initial (`[*] --> S`), terminal (`S --> [*]`), or both.

<div class="ref-item" id="verify-Check"><a class="ref-name" href="#verify-Check">verify.Check</a><a class="ref-of" href="#of-verify-Check">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/run.blood#L248" target="_blank" rel="noopener" title="verify.Check on GitHub">pkg/verify/run.blood ↗</a></div>

```blood sig
pub enum verify.Check { Pass, Fail { op: str, kind: FailureKind, detail: str }, Reject }
```

Outcome of one `Judge.run` or closure-based `simulate` trial.

<div class="ref-members" id="of-verify-Check">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-Check-fail" data-of="verify.Check"><a class="ref-name" href="#verify-Check-fail">verify.Check.fail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/run.blood#L255" target="_blank" rel="noopener" title="verify.Check.fail on GitHub">pkg/verify/run.blood ↗</a></div>

```blood sig
pub fn verify.Check.fail(op: str, move kind: FailureKind, detail: str) -> Check
```

Failing trial verdict naming the failing operation, typed failure kind, and detail.

</div>

<div class="ref-item" id="verify-FailureKind"><a class="ref-name" href="#verify-FailureKind">verify.FailureKind</a><a class="ref-of" href="#of-verify-FailureKind">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L13" target="_blank" rel="noopener" title="verify.FailureKind on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub enum verify.FailureKind { DiffDiverge, ConformRefused, ConformAccepted, ConformDrift, ConformOutput, ConformReset, ConformRestore, HistoryMalformed, Linearizability, InitNone, StepNone, Deadlock, Liveness, DuplicateLawBit, SymmetryNonIdempotent, SymmetryUnsound, Reach { kind: ReachKind, name: str }, ReachSiteMismatch { name: str }, ReachWatermarkMismatch { name: str }, Custom (str) }
```

verify: model-based testing in pure Blood. One `Model` states a system once — its initial states,
the actions legal in a state, the pure transition, and the safety audit — and every driver reads
it: the breadth-first walk, the liveness check, edge conformance against real code. A tape
campaign walks trials of actions from one `std.Tape`, and a failure comes back with a seed, a
shrunken tape and one `FailureId`. Shrinking is locked to that id: a candidate only counts when
it fails the same way, and other bugs met on the way are harvested, never adopted. Every driver
answers in one `Proof<A>`.
The kind of failure a `FailureId` names. Built-in drivers report typed variants; user-defined
safety invariants (`Model.check`) and closure checks (`Check.Fail`) use `Custom`.

<div class="ref-members" id="of-verify-FailureKind">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-FailureKind-text" data-of="verify.FailureKind"><a class="ref-name" href="#verify-FailureKind-text">verify.FailureKind.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L38" target="_blank" rel="noopener" title="verify.FailureKind.text on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.FailureKind.text(k: FailureKind) -> str
```

Canonical machine-stable label for a `FailureKind`, used by `FailureId.text` and summaries.
`FailureKind.Custom` is prefixed with `custom:` so it never collides with built-in variants.

</div>

<div class="ref-item" id="verify-Fairness"><a class="ref-name" href="#verify-Fairness">verify.Fairness</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/liveness.blood#L41" target="_blank" rel="noopener" title="verify.Fairness on GitHub">pkg/verify/liveness.blood ↗</a></div>

```blood sig
pub enum verify.Fairness<K> { Weak { law: K }, Strong { law: K } }
```

One fairness law over the model's own law enum `K`. `Weak` binds an action enabled in every
state of a run and `Strong` one enabled in any of them, so `SF` is the law a scheduler must keep
for a waiter it can always reach and `WF` only for one it can never pass by. A law is a variant,
never a string, so a misspelt one does not compile.

<div class="ref-item" id="verify-Proof"><a class="ref-name" href="#verify-Proof">verify.Proof</a><a class="ref-of" href="#of-verify-Proof">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L705" target="_blank" rel="noopener" title="verify.Proof on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub enum verify.Proof<A> { Proved { stats: ProofStats }, Bounded { states: u64, edges: u64, depth: u32, reason: StopReason }, Sampled { accepted: u64, rejected: u64, masked: u64 }, Violated { id: FailureId, detail: str, witness: Witness<A>, secondary: std.Vec<FailureId> }, Unknown { reason: UnknownReason, detail: str } }
```

What any driver decided, in one lattice: every distinct state, edge and component checked; a
bound it stopped at; random trials that all passed, which is evidence and never a proof; a bug
with its counterexample and every other distinct bug the run met; or nothing decided, and why.

- `Sampled { accepted: u64, rejected: u64, masked: u64 }`: `masked` saturates at `std.u64.MAX`.

<div class="ref-members" id="of-verify-Proof">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-Proof-assert_ok" data-of="verify.Proof"><a class="ref-name" href="#verify-Proof-assert_ok">verify.Proof.assert_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/assert.blood#L52" target="_blank" rel="noopener" title="verify.Proof.assert_ok on GitHub">pkg/verify/assert.blood ↗</a></div>

```blood sig
pub fn verify.Proof.assert_ok<A>(proof: Proof<A>) needs { std.test.Asserts }
```

Asserts that `proof` is `Proof.Proved` or `Proof.Sampled` (rejecting `Violated`, `Unknown`,
and `Bounded`).

<div class="ref-item" id="verify-Proof-assert_proved" data-of="verify.Proof"><a class="ref-name" href="#verify-Proof-assert_proved">verify.Proof.assert_proved</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/assert.blood#L60" target="_blank" rel="noopener" title="verify.Proof.assert_proved on GitHub">pkg/verify/assert.blood ↗</a></div>

```blood sig
pub fn verify.Proof.assert_proved<A>(proof: Proof<A>) needs { std.test.Asserts }
```

Asserts that `proof` is an exhaustive `Proof.Proved` verdict.

<div class="ref-item" id="verify-Proof-assert_violated" data-of="verify.Proof"><a class="ref-name" href="#verify-Proof-assert_violated">verify.Proof.assert_violated</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/assert.blood#L69" target="_blank" rel="noopener" title="verify.Proof.assert_violated on GitHub">pkg/verify/assert.blood ↗</a></div>

```blood sig
pub fn verify.Proof.assert_violated<A>(proof: Proof<A>) needs { std.test.Asserts }
```

Asserts that `proof` is `Proof.Violated` (for negative-control checks).

<div class="ref-item" id="verify-Proof-token" data-of="verify.Proof"><a class="ref-name" href="#verify-Proof-token">verify.Proof.token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L720" target="_blank" rel="noopener" title="verify.Proof.token on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.Proof.token<A>(proof: Proof<A>) -> Option<str>
```

The `bt1_` replay token carried by `proof`, or `.None` when its witness carries no token.

</div>

<div class="ref-item" id="verify-ProofStats"><a class="ref-name" href="#verify-ProofStats">verify.ProofStats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L697" target="_blank" rel="noopener" title="verify.ProofStats on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub enum verify.ProofStats { Graph { states: u64, edges: u64, depth: u32, folded: u64, sccs: u64, fair: u64 }, Linear { calls: u64, configs: u64, keys: u32 } }
```

Verified statistics carried by `Proof.Proved`, typed to the engine that produced the proof.

<div class="ref-item" id="verify-Property"><a class="ref-name" href="#verify-Property">verify.Property</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/liveness.blood#L8" target="_blank" rel="noopener" title="verify.Property on GitHub">pkg/verify/liveness.blood ↗</a></div>

```blood sig
pub enum verify.Property<P> { Eventually { pred: P }, AlwaysEventually { pred: P }, EventuallyAlways { pred: P }, LeadsTo { trigger: P, response: P } }
```

What a liveness check asks of every run that lasts forever. `pred` is the machine's own
predicate enum, so a specification is data and `Temporal` is its only reader: `<>P`, `[]<>P`
(starvation freedom, resource reclamation), `<>[]P` (convergence) and `P ~> Q`. `[]P` is a safety
invariant, and `Model.check` states it.

<div class="ref-item" id="verify-ReachBreach"><a class="ref-name" href="#verify-ReachBreach">verify.ReachBreach</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L79" target="_blank" rel="noopener" title="verify.ReachBreach on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub enum verify.ReachBreach { Immediate, EndOfRun }
```

When a `ReachFailure.Contract` violation fires: mid-trial (`Immediate`, for a false `always` /
`always_or_unreachable` or a hit `unreachable`) or only at campaign end (`EndOfRun`, for an
unreached `always`, never-true `sometimes`, or never-hit `reachable`).

<div class="ref-item" id="verify-ReachFailure"><a class="ref-name" href="#verify-ReachFailure">verify.ReachFailure</a><a class="ref-of" href="#of-verify-ReachFailure">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L88" target="_blank" rel="noopener" title="verify.ReachFailure on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub enum verify.ReachFailure { Contract { name: str, kind: ReachKind, detail: str, breach: ReachBreach }, Mismatch { name: str, mismatch: ReachMismatch, detail: str } }
```

One violated reachability contract or tracker-configuration mismatch, either immediate
(`always` false, `unreachable` hit, or any `Mismatch`) or campaign-end (`always` unreached,
`sometimes` never true, `reachable` never hit).

<div class="ref-members" id="of-verify-ReachFailure">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="verify-ReachFailure-detail" data-of="verify.ReachFailure"><a class="ref-name" href="#verify-ReachFailure-detail">verify.ReachFailure.detail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L94" target="_blank" rel="noopener" title="verify.ReachFailure.detail on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.ReachFailure.detail(f: ReachFailure) -> str
```

Human-readable explanation of `f`.

</div>

<div class="ref-item" id="verify-ReachKind"><a class="ref-name" href="#verify-ReachKind">verify.ReachKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L18" target="_blank" rel="noopener" title="verify.ReachKind on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub enum verify.ReachKind { Always, AlwaysOrUnreachable, Sometimes, Reachable, Unreachable }
```

Which Antithesis contract a named reachability site enforces across a campaign:
- `Always`: fails immediately if ever false, AND fails at campaign end if never evaluated (no
  vacuous passes).
- `AlwaysOrUnreachable`: fails immediately if ever false; passes when never reached.
- `Sometimes`: records hits across a campaign and fails at campaign end if never true.
- `Reachable`: records hits across a campaign and fails at campaign end if never reached.
- `Unreachable`: fails immediately if ever reached.

<div class="ref-item" id="verify-ReachMismatch"><a class="ref-name" href="#verify-ReachMismatch">verify.ReachMismatch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L70" target="_blank" rel="noopener" title="verify.ReachMismatch on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub enum verify.ReachMismatch { SiteKind, WatermarkDir }
```

Configuration mismatch recorded by `ReachTracker` when a name is reused with a conflicting
contract kind or watermark direction. Kept separate from `ReachKind` so tracker-misuse errors
carry distinct `FailureKind` identities and never collide with Antithesis site contracts.

<div class="ref-item" id="verify-RefusalKind"><a class="ref-name" href="#verify-RefusalKind">verify.RefusalKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L328" target="_blank" rel="noopener" title="verify.RefusalKind on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub enum verify.RefusalKind { EmptyToken, MalformedToken, Overflow, Drifted, DrawLimit }
```

Why a strict replay refused a witness token instead of passing or reproducing a failure.

<div class="ref-item" id="verify-RenderedInput"><a class="ref-name" href="#verify-RenderedInput">verify.RenderedInput</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L204" target="_blank" rel="noopener" title="verify.RenderedInput on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub enum verify.RenderedInput { Diff { input: str, fast: str, oracle: str } }
```

Rendered counterexample input carried by differential tape witnesses.

<div class="ref-item" id="verify-Replay"><a class="ref-name" href="#verify-Replay">verify.Replay</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L337" target="_blank" rel="noopener" title="verify.Replay on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub enum verify.Replay<F> { Fails { draws: std.Vec<u64>, info: F }, Passes, Refused { reason: RefusalKind, why: str } }
```

Outcome of strictly replaying a saved witness token.

<div class="ref-item" id="verify-StopReason"><a class="ref-name" href="#verify-StopReason">verify.StopReason</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L679" target="_blank" rel="noopener" title="verify.StopReason on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub enum verify.StopReason { MaxStates, MaxDepth }
```

Why an exhaustive walk stopped before every state was seen. A walk that stops early is never a
proof, and never reports one.

<div class="ref-item" id="verify-SurvivedKind"><a class="ref-name" href="#verify-SurvivedKind">verify.SurvivedKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/break_gate.blood#L11" target="_blank" rel="noopener" title="verify.SurvivedKind on GitHub">pkg/verify/break_gate.blood ↗</a></div>

```blood sig
pub enum verify.SurvivedKind { Proved, Bounded, Sampled, Unknown }
```

Which non-violated verdict a surviving mutant escaped with, worst last: proved, bounded,
sampled, unknown. `Violated` cannot be represented here.

<div class="ref-item" id="verify-SweepMode"><a class="ref-name" href="#verify-SweepMode">verify.SweepMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/run.blood#L11" target="_blank" rel="noopener" title="verify.SweepMode on GitHub">pkg/verify/run.blood ↗</a></div>

```blood sig
pub enum verify.SweepMode { FirstFailure, HarvestAll }
```

The runner: one trial walks a tape of actions against a model and the thing under test, and a
sweep walks fresh trials, stopping at the first bug or harvesting every distinct one. A suite
hands the runner one `Judge`: its data and a walk of one tape, concrete end to end, that runs
one trial and reports how it ended. The runner keeps everything else: the step audit, the failure shapes, the
trial loop, the shrink, and the count of known bugs the trials met masked.
How far a sweep goes: stop at the first bug, or run every trial and harvest every distinct
bug, each shrunk under its own id.

<div class="ref-item" id="verify-UnknownReason"><a class="ref-name" href="#verify-UnknownReason">verify.UnknownReason</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L300" target="_blank" rel="noopener" title="verify.UnknownReason on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub enum verify.UnknownReason { NoTrials, AllRejected, EmptyProperties, IncompleteSpace, BudgetExceeded, DriftedReplay, FoldedLiveness, InvalidSpec, Internal }
```

Why a driver returned `Proof.Unknown` instead of a proof, bound, sample, or violation.

<div class="ref-item" id="verify-WatermarkDir"><a class="ref-name" href="#verify-WatermarkDir">verify.WatermarkDir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L52" target="_blank" rel="noopener" title="verify.WatermarkDir on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub enum verify.WatermarkDir { Maximize, Minimize }
```

Direction of a guidance watermark.

<div class="ref-item" id="verify-Witness"><a class="ref-name" href="#verify-Witness">verify.Witness</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L688" target="_blank" rel="noopener" title="verify.Witness on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub enum verify.Witness<A> { Trace { steps: std.Vec<A>, root: std.Option<u64> }, Lasso { stem: std.Vec<A>, cycle: std.Vec<A>, root: std.Option<u64> }, Edge { steps: std.Vec<A>, stutters: std.Vec<u64>, root: std.Option<u64> }, Tape { witness: TapeWitness } }
```

The counterexample a verdict carries: a safety invariant or a deadlock as the shortest actions
from an initial state; a liveness failure as the run to a state and the cycle from it a fair run
may repeat forever; a conformance drift as the actions through the edge the code got wrong; or a
random trial, shrunk, with the token that replays it.

<div class="ref-item" id="verify-WitnessOrigin"><a class="ref-name" href="#verify-WitnessOrigin">verify.WitnessOrigin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L215" target="_blank" rel="noopener" title="verify.WitnessOrigin on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub enum verify.WitnessOrigin { Trial { attempt: u64, trial_seed: u64, campaign_seed: std.Option<u64>, rejected_before: u64, draws: std.Vec<u64>, token: std.Option<str>, steps: std.Option<u64> }, CampaignEnd { seed: u64, attempted: u64 } }
```

Where a `TapeWitness` came from: a single failing trial (with separate `trial_seed` and
`campaign_seed`, 0-based `attempt` index, prior `rejected_before` count, shrunk `draws`,
optional `bt1_` replay `token`, and optional step count) or a campaign-end failure with no
single-trial witness (carrying the campaign base `seed` and total `attempted` trials).
`campaign_seed` is `.Some` on fresh runs and `.None` on strict `bt1_` replays because the token
encodes only `trial_seed`; formatters omit `campaign_seed` when `.None`.


## Functions

<div class="ref-item" id="verify-all_break"><a class="ref-name" href="#verify-all_break">verify.all_break</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/break_gate.blood#L116" target="_blank" rel="noopener" title="verify.all_break on GitHub">pkg/verify/break_gate.blood ↗</a></div>

```blood sig
pub fn verify.all_break(checks: Vec<BreakVerdict>) -> Result<u64, str>
```

Folds a batch of fail-first checks: `Ok(count)` only when at least one mutant was checked and
every single one was `Caught`; `Err(why)` on an empty list or at the first surviving or
wrong-failure mutant (appending a `replay token:` line when a wrong-failure verdict carries a
valid, non-empty-suite `bt1_` token).

<div class="ref-item" id="verify-assert_all_break"><a class="ref-name" href="#verify-assert_all_break">verify.assert_all_break</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/assert.blood#L88" target="_blank" rel="noopener" title="verify.assert_all_break on GitHub">pkg/verify/assert.blood ↗</a></div>

```blood sig
pub fn verify.assert_all_break(checks: Vec<BreakVerdict>) needs { std.test.Asserts }
```

Asserts that `all_break(checks)` succeeded: at least one mutant was checked and every single
one was `BreakVerdict.Caught`.

<div class="ref-item" id="verify-breaks"><a class="ref-name" href="#verify-breaks">verify.breaks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/break_gate.blood#L48" target="_blank" rel="noopener" title="verify.breaks on GitHub">pkg/verify/break_gate.blood ↗</a></div>

```blood sig
pub fn verify.breaks<A>(mutant: str, proof: Proof<A>, options: BreakOptions) -> BreakVerdict
```

Checks that `mutant` breaks the specification (`Proof.Violated`), optionally pinning `options.op`
and/or typed `options.kind` so a mutant cannot pass by tripping an unrelated bug. Any other
verdict — `Proved`, `Bounded`, `Sampled`, or `Unknown` — counts as `Survived`.

<div class="ref-item" id="verify-campaign"><a class="ref-name" href="#verify-campaign">verify.campaign</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/run.blood#L178" target="_blank" rel="noopener" title="verify.campaign on GitHub">pkg/verify/run.blood ↗</a></div>

```blood sig
pub fn verify.campaign<J: Judge>(name: str, options: CampaignOptions, judge: J) -> Proof<StepFrame>
```

A sweep that stops at its first bug: every trial passed, which is `Sampled` evidence and never
a proof, or that bug `Violated` with its shrunk tape as the witness and the other bugs its
shrink met. A non-empty `options.name` overrides `name`; if both are empty, the suite
defaults to `"campaign"`. Calls `std.tasks.fiber_seed(trial_seed)` before each trial and each
shrink replay (matching `simulate_with`).

<div class="ref-item" id="verify-check"><a class="ref-name" href="#verify-check">verify.check</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/pbt.blood#L55" target="_blank" rel="noopener" title="verify.check on GitHub">pkg/verify/pbt.blood ↗</a></div>

```blood sig
pub fn verify.check(options: TrialOptions, body: |mut std.Tape| -> bool) -> Proof<()>
```

Pure property-test driver: runs `body` according to `options` and returns `Proof<()>`.

- When `options.replay` is non-empty, replays only that `bt1_` token strictly (ignoring
  `seed`, `trials`, and `regress`): `.Sampled { accepted: 1, rejected: 0, masked: 0 }` on pass,
  `.Violated` on failure, or `.Unknown` (`.InvalidSpec`, `.DriftedReplay`, or `.AllRejected`).
- Otherwise replays every token in `options.regress` strictly first (stopping on the first
  `.Violated` or `.Unknown`), then runs `options.trials` fresh trials and shrinks the first
  failure. Returns `.Unknown(.AllRejected)` when all attempts were rejected, or
  `.Unknown(.NoTrials)` when total accepted trials is `0` with no rejections.

`std.Tape.show` notes are captured on a single final strict replay of a failing witness
(with `t.tracing == false` during normal trials and shrinking) and appended to
`Proof.Violated.detail` before `; seed`; empty reproducing replays leave `detail` unchanged,
and non-reproducing replays append `; trace: did not reproduce (<reason>)` instead of notes.
Calls `std.tasks.fiber_seed` with `trial_seed` before each fresh trial, shrink replay,
`replay`/`regress` run, and final tracing replay (matching `simulate_with`).

Marked `@inline` with no `from {}` ceiling so trailing blocks can capture caller locals cleanly
under `block_expand` without duplicating the trial/shrink driver.

<div class="ref-item" id="verify-check_compare"><a class="ref-name" href="#verify-check_compare">verify.check_compare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/compare.blood#L18" target="_blank" rel="noopener" title="verify.check_compare on GitHub">pkg/verify/compare.blood ↗</a></div>

```blood sig
pub fn verify.check_compare<I: std.Show, O: std.Eq + std.Show>(options: TrialOptions, gen: |mut std.Tape| -> I from {}, fast: |I| -> O from {}, full: |I| -> O from {}) -> Proof<()>
```

Pure differential-test driver returning `Proof<()>`.

Agreement returns `Proof.Sampled`; divergence returns `Proof.Violated` with
`FailureKind.DiffDiverge`, `op == "compare"`, a compare-protocol tape witness, and
`RenderedInput.Diff { input, fast, oracle }` captured from the accepted failing run without
re-running `gen`, `fast`, or `full`. Replay/regress/vacuity semantics match `verify.check`;
`std.tasks.fiber_seed(trial_seed)` runs once per trial before `gen` (not between `gen`, `fast`,
and `full`).

<div class="ref-item" id="verify-compare"><a class="ref-name" href="#verify-compare">verify.compare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/compare.blood#L82" target="_blank" rel="noopener" title="verify.compare on GitHub">pkg/verify/compare.blood ↗</a></div>

```blood sig
pub fn verify.compare<I: std.Show, O: std.Eq + std.Show>(options: TrialOptions, gen: |mut std.Tape| -> I from {}, fast: |I| -> O from {}, full: |I| -> O from {}) needs { std.test.Asserts }
```

Fail-by-default differential-test shell: calls `verify.check_compare(...).assert_ok()`.

<div class="ref-item" id="verify-derive_statechart"><a class="ref-name" href="#verify-derive_statechart">verify.derive_statechart</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/statechart.blood#L293" target="_blank" rel="noopener" title="verify.derive_statechart on GitHub">pkg/verify/statechart.blood ↗</a></div>

```blood sig
pub fn verify.derive_statechart(s: std.meta.Schema) -> std.meta.DerivePlan
```

Deriver for `@derive(verify.Statechart)`: emits `chart_nodes`, `chart_id`, and `chart_detail`.

<div class="ref-item" id="verify-property"><a class="ref-name" href="#verify-property">verify.property</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/pbt.blood#L77" target="_blank" rel="noopener" title="verify.property on GitHub">pkg/verify/pbt.blood ↗</a></div>

```blood sig
pub fn verify.property(options: TrialOptions, body: |mut std.Tape| -> bool) needs { std.test.Asserts }
```

Fail-by-default property-test shell: runs `body` according to `options` (capturing
`std.Tape.show` notes on a single final strict replay of a failing witness, with
`t.tracing == false` during normal trials and shrinking, appended to `Proof.Violated.detail`
before `; seed`, or `; trace: did not reproduce (<reason>)` when that replay does not
reproduce) and calls `Proof.assert_ok` on the resulting `Proof<()>`. Reseeds the VM fiber
scheduler with `std.tasks.fiber_seed(trial_seed)` the same way as `check`.

<div class="ref-item" id="verify-render_enum_statechart"><a class="ref-name" href="#verify-render_enum_statechart">verify.render_enum_statechart</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/mermaid.blood#L111" target="_blank" rel="noopener" title="verify.render_enum_statechart on GitHub">pkg/verify/mermaid.blood ↗</a></div>

```blood sig
pub fn verify.render_enum_statechart<S: Statechart>(title: str) -> str
```

Renders a static Mermaid `stateDiagram-v2` directly from a `@derive(verify.Statechart)` enum's
declared variants and `@verify.Statechart(initial, terminal, label, to, via)` attributes.

<div class="ref-item" id="verify-replay_simulate"><a class="ref-name" href="#verify-replay_simulate">verify.replay_simulate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/run.blood#L400" target="_blank" rel="noopener" title="verify.replay_simulate on GitHub">pkg/verify/run.blood ↗</a></div>

```blood sig
pub fn verify.replay_simulate(token: str, mut reach: ReachTracker, body: |mut std.Tape, mut ReachTracker| -> Check from {}) -> Result<Check, str>
```

Replays a `bt1_` token produced by `simulate` / `simulate_with` strictly (`StrictReplay`) on a
fresh per-trial `ReachTracker`, returning `Err` on token or witness drift, or `Ok(Check)`
resolved strictly from that replay (so prior failures already in `reach` cannot mask a passing
replay). Calls `std.tasks.fiber_seed` with the token's `trial_seed` before `body` (a no-op
natively and during `const` evaluation; does not rewind `std.tasks.fiber_now()`). Accepted
replays merge their observations into `reach`.

<div class="ref-item" id="verify-shrink"><a class="ref-name" href="#verify-shrink">verify.shrink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/shrink.blood#L258" target="_blank" rel="noopener" title="verify.shrink on GitHub">pkg/verify/shrink.blood ↗</a></div>

```blood sig
pub fn verify.shrink<J: Judge>(judge: J, lock: FailureId, max_steps: u64, budget: u64, move draws: Vec<u64>) -> Shrunk
```

Shrinks one failing tape under its failure's id, strictly reducing by ShortLex order, respecting
`std.Tape.rejected`, and normalizing any out-of-width draws so the final tape replays strictly.
At most `budget` replays are spent. Does not call `std.tasks.fiber_seed` (it takes no
`trial_seed`); fiber-dependent callers should seed inside `Judge.run` or use `sweep`/`campaign`.

<div class="ref-item" id="verify-simulate"><a class="ref-name" href="#verify-simulate">verify.simulate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/run.blood#L385" target="_blank" rel="noopener" title="verify.simulate on GitHub">pkg/verify/run.blood ↗</a></div>

```blood sig
pub fn verify.simulate(name: str, options: CampaignOptions, body: |mut std.Tape, mut ReachTracker| -> Check from {}) -> Proof<StepFrame>
```

Ergonomic closure-based simulation campaign with automatic `ReachTracker` verification and
ShortLex `std.Tape` witness shrinking to minimal `bt1_` tokens. A non-empty `options.name`
overrides `name`; if both are empty, the suite defaults to `"campaign"`.

<div class="ref-item" id="verify-simulate_with"><a class="ref-name" href="#verify-simulate_with">verify.simulate_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/run.blood#L291" target="_blank" rel="noopener" title="verify.simulate_with on GitHub">pkg/verify/run.blood ↗</a></div>

```blood sig
pub fn verify.simulate_with(name: str, options: CampaignOptions, mut reach: ReachTracker, body: |mut std.Tape, mut ReachTracker| -> Check from {}) -> Proof<StepFrame>
```

Runs a closure-based simulation campaign with an explicit `mut ReachTracker`:
- Each trial runs with a fresh `std.Tape` (seeded deterministically via SplitMix64 from
  `options.seed` and attempt `k`) and a fresh per-trial `ReachTracker`, and calls
  `std.tasks.fiber_seed(trial_seed)` before `body` (and before each shrink replay). That is a
  no-op natively and during `const` evaluation; under the BIR VM it resets the fiber scheduler
  RNG without consuming a tape draw or rewinding `std.tasks.fiber_now()`, and an explicit
  `fiber_seed` inside `body` overrides it.
- Any `Check.Fail` or immediate reachability breach (`always` false, `always_or_unreachable`
  false, `unreachable` hit) stops the campaign and ShortLex-shrinks the failing `std.Tape` into
  a minimal `bt1_` token (verified under `StrictReplay`).
- Non-rejected passing trials merge their reachability hits and watermarks into `reach`.
- After all trials finish, if every trial was rejected (`ran == 0`), returns
  `Proof.Unknown { reason: .AllRejected, .. }` before checking `reach`; otherwise
  `reach.check_all()` enforces campaign-end contracts (`always` evaluated at least once,
  `sometimes` true at least once, `reachable` hit at least once).
- A non-empty `options.name` overrides `name`; if both are empty, the suite defaults to `"campaign"`.

<div class="ref-item" id="verify-spec"><a class="ref-name" href="#verify-spec">verify.spec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood#L667" target="_blank" rel="noopener" title="verify.spec on GitHub">pkg/verify/model.blood ↗</a></div>

```blood sig
pub fn verify.spec<M, S, A>(move m: M) -> Spec<M, S, A, Exact<M, S>>
```

Binds `m` with its state and action types once so subsequent driver calls infer them.

<div class="ref-item" id="verify-swarm_fault_mask"><a class="ref-name" href="#verify-swarm_fault_mask">verify.swarm_fault_mask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L584" target="_blank" rel="noopener" title="verify.swarm_fault_mask on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.swarm_fault_mask(mut t: std.Tape, count: u64) -> SwarmMask
```

Groce swarm mask for `count` optional fault classes (clamped to `0..=64`), allowing the
all-disabled healthy baseline (`bits == 0`). Each fault draws `0` (off) or `1` (on), so
ShortLex shrinking turns off every fault unnecessary for a failure.

<div class="ref-item" id="verify-swarm_mask"><a class="ref-name" href="#verify-swarm_mask">verify.swarm_mask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood#L566" target="_blank" rel="noopener" title="verify.swarm_mask on GitHub">pkg/verify/reach.blood ↗</a></div>

```blood sig
pub fn verify.swarm_mask(mut t: std.Tape, count: u64) -> SwarmMask
```

Groce swarm testing mask for `count` actions/features (clamped to `0..=64`), drawn from `t`.
Always enables at least one feature whenever `count > 0` by drawing one guaranteed feature
index first (`0` = simplest) and an independent `0`/`1` coin for every other feature, keeping
tape length constant (`count` draws) and allowing ShortLex shrinking to disable unused features.

<div class="ref-item" id="verify-sweep"><a class="ref-name" href="#verify-sweep">verify.sweep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/run.blood#L168" target="_blank" rel="noopener" title="verify.sweep on GitHub">pkg/verify/run.blood ↗</a></div>

```blood sig
pub fn verify.sweep<J: Judge>(name: str, options: CampaignOptions, mode: SweepMode, judge: J) -> Harvest
```

Fresh trials from `options.seed`, each failing trial whose bug is new shrunk under its own id and
reported. `FirstFailure` stops at the first report; `HarvestAll` runs every trial, so one
sweep over several planted bugs reports each of them. A non-empty `options.name` overrides
`name`; if both are empty, the suite defaults to `"sweep"`. Calls
`std.tasks.fiber_seed(trial_seed)` before each trial and each shrink replay (matching
`simulate_with`).


## Trait implementations

<p class="ref-impls"><code id="verify-arena_Ordinal_for_StateId">std.arena.Ordinal for verify.StateId</code> <code id="verify-Eq_for_ChartMark">Eq for verify.ChartMark</code> <code id="verify-Eq_for_ChartNode">Eq for verify.ChartNode</code> <code id="verify-Eq_for_EventKey">Eq for verify.EventKey</code> <code id="verify-Eq_for_EventTime">Eq for verify.EventTime</code> <code id="verify-Eq_for_Exact">impl&lt;M, S> Eq for verify.Exact&lt;M, S></code> <code id="verify-Eq_for_FailureId">Eq for verify.FailureId</code> <code id="verify-Eq_for_FailureKind">Eq for verify.FailureKind</code> <code id="verify-Eq_for_Folded">impl&lt;M, S> Eq for verify.Folded&lt;M, S></code> <code id="verify-Eq_for_ProofStats">Eq for verify.ProofStats</code> <code id="verify-Eq_for_ReachBreach">std.Eq for verify.ReachBreach</code> <code id="verify-Eq_for_ReachFailure">std.Eq for verify.ReachFailure</code> <code id="verify-Eq_for_ReachKind">std.Eq for verify.ReachKind</code> <code id="verify-Eq_for_ReachMismatch">std.Eq for verify.ReachMismatch</code> <code id="verify-Eq_for_RefusalKind">Eq for verify.RefusalKind</code> <code id="verify-Eq_for_RenderedInput">Eq for verify.RenderedInput</code> <code id="verify-Eq_for_ShrinkReport">Eq for verify.ShrinkReport</code> <code id="verify-Eq_for_SigEntry">Eq for verify.SigEntry</code> <code id="verify-Eq_for_SortKey">Eq for verify.SortKey</code> <code id="verify-Eq_for_StateId">Eq for verify.StateId</code> <code id="verify-Eq_for_SurvivedKind">std.Eq for verify.SurvivedKind</code> <code id="verify-Eq_for_SwarmMask">std.Eq for verify.SwarmMask</code> <code id="verify-Eq_for_TapeProtocol">Eq for verify.TapeProtocol</code> <code id="verify-Eq_for_TupleKey">std.Eq for verify.TupleKey</code> <code id="verify-Eq_for_UnknownReason">Eq for verify.UnknownReason</code> <code id="verify-Eq_for_WatermarkDir">std.Eq for verify.WatermarkDir</code> <code id="verify-Eq_for_WitnessOrigin">Eq for verify.WitnessOrigin</code> <code id="verify-Hash_for_StateId">Hash for verify.StateId</code> <code id="verify-Hash_for_SwarmMask">std.Hash for verify.SwarmMask</code> <code id="verify-Hash_for_TupleKey">std.Hash for verify.TupleKey</code> <code id="verify-Judge_for_HistoryJudge">impl&lt;M: Model&lt;S, A>, S: std.Clone + std.Eq + std.Hash, A: std.Clone> Judge for verify.HistoryJudge&lt;M, S, A></code> <code id="verify-Judge_for_ModelJudge">impl&lt;M: Model&lt;S, A> + Named&lt;A>, S: Clone, A: Clone> Judge for verify.ModelJudge&lt;M, S, A></code> <code id="verify-Ord_for_EventKey">Ord for verify.EventKey</code> <code id="verify-Ord_for_EventTime">Ord for verify.EventTime</code> <code id="verify-Ord_for_ReachKind">std.Ord for verify.ReachKind</code> <code id="verify-Ord_for_ReachMismatch">std.Ord for verify.ReachMismatch</code> <code id="verify-Ord_for_SortKey">Ord for verify.SortKey</code> <code id="verify-Ord_for_StateId">Ord for verify.StateId</code> <code id="verify-Ord_for_SurvivedKind">std.Ord for verify.SurvivedKind</code> <code id="verify-Ord_for_WatermarkDir">std.Ord for verify.WatermarkDir</code> <code id="verify-Show_for_FailureKind">std.Show for verify.FailureKind</code> <code id="verify-Show_for_ReachBreach">std.Show for verify.ReachBreach</code> <code id="verify-Show_for_SurvivedKind">std.Show for verify.SurvivedKind</code> <code id="verify-SymmetryMode_for_Exact">impl&lt;M, S> SymmetryMode&lt;M, S> for verify.Exact&lt;M, S></code> <code id="verify-SymmetryMode_for_Folded">impl&lt;M: Symmetric&lt;S>, S> SymmetryMode&lt;M, S> for verify.Folded&lt;M, S></code></p>


## Files

| File | Items |
|---|---|
| [pkg/verify/assert.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/assert.blood) | 6 |
| [pkg/verify/break_gate.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/break_gate.blood) | 6 |
| [pkg/verify/compare.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/compare.blood) | 2 |
| [pkg/verify/conform.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/conform.blood) | 16 |
| [pkg/verify/linear.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/linear.blood) | 6 |
| [pkg/verify/liveness.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/liveness.blood) | 12 |
| [pkg/verify/mermaid.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/mermaid.blood) | 2 |
| [pkg/verify/model_judge.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model_judge.blood) | 0 |
| [pkg/verify/model.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/model.blood) | 56 |
| [pkg/verify/pbt.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/pbt.blood) | 3 |
| [pkg/verify/reach.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/reach.blood) | 37 |
| [pkg/verify/run.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/run.blood) | 14 |
| [pkg/verify/shrink.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/shrink.blood) | 3 |
| [pkg/verify/space.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/space.blood) | 12 |
| [pkg/verify/statechart.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/statechart.blood) | 8 |
| [pkg/verify/trace.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/verify/trace.blood) | 4 |
