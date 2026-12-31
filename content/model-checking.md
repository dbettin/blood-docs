---
title: Model checking
description: blood test can try every state your design can reach and show you the steps that break it.
---

Some bugs need an unlucky order of events, such as a message arriving after the connection has closed, or two people pressing a button at the same moment. To find them, you write a small model of the system.

The checker explores the model:

1. It starts from the model's first state and tries every legal move.
2. From each new state it tries every move again.
3. It stops when no new states are left.

It's how you might work through a board game from the opening position, trying every line of play.

An *invariant* is a rule that must hold in every state: "both doors are never open" is one. A *liveness property* is a promise that something good eventually happens, like "everyone who waits gets in".

## Checking every state

The [`verify`](https://github.com/anomalyco/blood/tree/HEAD/pkg/verify) package checks models you write in ordinary Blood. It runs them as part of `blood test`.

A model implements these functions:

| Function | Gives |
|---|---|
| `init` | The starting states |
| `actions` | What can happen next from a state |
| `step` | The state after an action, or `.None` if the action isn't allowed there |
| `check` | The invariants every state must keep |

## A lock

Two clients share a lock. The invariant is that at most one client is inside at a time. The `careless` flag plants a bug: with it set, `step` lets a client in without checking who holds the lock.

```blood
@derive(Eq, Ord, Hash, Copy, Show)
pub struct Lock { holder: u8, inside: u8 }

@derive(Eq, Ord, Hash, Copy, Show)
pub enum Act { Enter(u8), Leave(u8) }

@derive(Copy)
pub struct LockModel { careless: bool }

impl verify.Named<Act> for LockModel {
    fn action_name(_m: Self, a: Act) -> str {
        match a {
            .Enter(w) => "enter $w"
            .Leave(w) => "leave $w"
        }
    }
}

impl verify.Model<Lock, Act> for LockModel {
    fn init(m: Self, mut out: Vec<Lock>) { out.push(Lock { holder: 0, inside: 0 }) }

    fn actions(m: Self, s: Lock, mut out: Vec<Act>) {
        for w in 1..=2u8 {
            out.push(.Enter(w))
            out.push(.Leave(w))
        }
    }

    fn step(m: Self, s: Lock, a: Act) -> Option<Lock> {
        match a {
            .Enter(w) => {
                if s.holder != 0 && !m.careless { return .None }
                .Some(Lock { holder: w, inside: s.inside + 1 })
            }
            .Leave(w) => {
                if s.holder != w || s.inside == 0 { return .None }
                .Some(Lock { holder: 0, inside: s.inside - 1 })
            }
        }
    }

    fn check(m: Self, s: Lock, mut broken: Vec<verify.FailureId>) {
        if s.inside > 1 {
            broken.push(verify.FailureId.invariant("mutex", .Custom("two inside")))
        }
    }
}

test "the lock lets one client in at a time" {
    let sp = verify.spec<LockModel, Lock, Act>(LockModel { careless: false })
    let _ = sp.explore(.{ name: "lock", deadlock: false })
}

test "the careless lock is caught" {
    let sp = verify.spec<LockModel, Lock, Act>(LockModel { careless: true })
    let found = sp.try_explore(.{ name: "lock", deadlock: false })
    assert found.verdict is .Violated { .. }
}
```

`explore` visits every reachable state, breadth-first. If an invariant breaks, it fails the test and prints the shortest sequence of actions that breaks it. `try_explore` returns the verdict instead of failing, which is what you want in a test that expects the model to break.

## An airlock

This example comes from blood-lang.org. Each door goes from Shut to Cleared to Open, then back to Shut. A door may leave Shut only while the other door isn't open. That rule isn't enough. Both doors can be cleared at the same time, and then each one opens.

The `interlock` flag adds the missing rule: a cleared door stays put while the other door is open. With `interlock: true`, the test proves the doors are never both open, across all 8 reachable states.

```blood
@derive(Copy, Eq, Ord, Hash)
enum Door { Shut, Cleared, Open }

@derive(Copy, Eq, Ord, Hash)
struct State { inner: Door, outer: Door }

@derive(Copy, Eq, Ord, Hash)
enum Action { Inner, Outer }

@derive(Copy)
struct Airlock { interlock: bool }

fn advance(door: Door, other: Door, interlock: bool) -> Option<Door> {
    match door {
        Door.Shut => if other == Door.Open { .None } else { .Some(Door.Cleared) },
        Door.Cleared => {
            if interlock && other == Door.Open { return .None }
            .Some(Door.Open)
        },
        Door.Open => .Some(Door.Shut),
    }
}

fn next(m: Airlock, s: State, a: Action) -> Option<State> {
    if a == Action.Inner {
        let .Some(d) = advance(s.inner, s.outer, m.interlock) else { return .None }
        return .Some(State { inner: d, outer: s.outer })
    }
    let .Some(d) = advance(s.outer, s.inner, m.interlock) else { return .None }
    .Some(State { inner: s.inner, outer: d })
}

impl verify.Named<Action> for Airlock {
    fn action_name(_m: Self, a: Action) -> str {
        if a == Action.Inner { "inner" } else { "outer" }
    }
}

impl verify.Model<State, Action> for Airlock {
    fn init(_m: Self, mut out: Vec<State>) {
        out.push(State { inner: .Shut, outer: .Shut })
    }
    fn actions(m: Self, s: State, mut out: Vec<Action>) {
        if next(m, s, .Inner) is .Some(_) { out.push(Action.Inner) }
        if next(m, s, .Outer) is .Some(_) { out.push(Action.Outer) }
    }
    fn step(m: Self, s: State, a: Action) -> Option<State> { next(m, s, a) }
    fn check(_m: Self, s: State, mut broken: Vec<verify.FailureId>) {
        if s.inner == Door.Open && s.outer == Door.Open {
            broken.push(verify.FailureId.invariant("airlock", verify.FailureKind.Custom("both open")))
        }
    }
}

test "both doors must never be open together" {
    let lock = Airlock { interlock: true }
    let model = verify.spec<Airlock, State, Action>(lock)
    let report = model.try_explore(.{ name: "airlock" })
    assert report.verdict is verify.Proof.Proved { .. }
}
```

With `interlock: false`, the test fails. The shortest path to both doors open takes four steps:

| Step | Inner | Outer |
|---|---|---|
| start | Shut | Shut |
| inner | Cleared | Shut |
| outer | Cleared | Cleared |
| inner | Open | Cleared |
| outer | Open | **Open** |

A random test could miss this, because it needs four moves in one exact order.

## Verdicts

| Verdict | Means |
|---|---|
| `Proved` | Every reachable state was checked |
| `Bounded` | The search stopped at a state or depth limit, so nothing is proved |
| `Sampled` | Random trials passed, but nothing is proved |
| `Violated` | A counterexample, with a witness trace and a replay token |
| `Unknown` | Nothing was checked, such as when every trial was rejected |

A run that stopped early never reports `Proved`.

## Drivers

| Driver | Checks |
|---|---|
| `explore` | Invariants and deadlocks in every reachable state. `spec.fold()` merges symmetric states. |
| `liveness` | That something eventually happens (`<>P`, `[]<>P`, `<>[]P`, `P ~> Q`), under weak or strong fairness |
| `conform` | That real code (a `Sut`) behaves like the model on every edge of the explored graph |
| `refine` | That real code's observable states map onto the model's, with stuttering |
| `linearizable` | That a recorded concurrent history matches some sequential order |
| `campaign`, `simulate` | Random walks, for models too big to explore fully |
| `breaks` | That a planted bug is caught, so you know the check isn't passing vacuously |

`Spec.format_proof` prints a failure as a step-by-step trace.

`@derive(verify.Statechart)` draws an enum's states as a Mermaid diagram. You describe the diagram by putting `@verify.Statechart(...)` on each variant:

| Argument | Effect |
|---|---|
| `initial`, `terminal` | Mark where the machine starts and stops |
| `to` | The states it can move to, separated by commas |
| `via` | The label on those arrows |
| `label` | Text shown in the box instead of the variant's name |

```blood
@derive(Eq, Hash, Copy, verify.Statechart)
pub enum Door {
    @verify.Statechart(initial: true, to: "Open, Locked", via: "push")
    Closed,
    @verify.Statechart(to: "Closed", via: "shut")
    Open,
    @verify.Statechart(label: "Locked (bolt in)", to: "Closed", via: "unlock")
    Locked,
    @verify.Statechart(terminal: true)
    Broken,
}

test "states, edges and labels" {
    let nodes = verify.Statechart.chart_nodes<Door>()
    assert nodes[0].mark is verify.ChartMark.Initial
    assert nodes[0].targets == ["Open", "Locked"] && nodes[0].via == "push"
    assert nodes[2].label == "Locked (bolt in)"
    assert nodes[3].mark is verify.ChartMark.Terminal
}
```

A struct can derive it too. Its diagram is the one for its field whose type derives `verify.Statechart`; if two fields do, mark the one to draw with `@verify.Statechart(phase: true)`.

`Spec.render_statechart` draws the model as the checker explored it. A state the checker never reached is marked `unreachable` only when the result is `Proved`. If the run hit a limit first, the note says `unvisited within bound`.

## Checking that random runs reach the interesting cases

A random campaign that passes may never have tried the case you care about. `verify.ReachTracker` records named checks across all the trials of a `verify.simulate` run. It then fails the run if a promise about coverage wasn't kept.

`simulate` gives each trial a fresh tape and a fresh tracker. Your closure returns `verify.Check.Pass`, `verify.Check.Reject`, or `verify.Check.fail(op, kind, detail)` for a failure of its own.

| Call | Fails |
|---|---|
| `rt.always(name, cond)` | At once if `cond` is false, and at the end if it never ran |
| `rt.always_or_unreachable(name, cond)` | At once if `cond` is false |
| `rt.sometimes(name, cond)` | At the end if `cond` was never true |
| `rt.reachable(name)` | At the end if no trial got there |
| `rt.unreachable(name)` | At once, when a trial gets there |
| `rt.maximize(name, v)`, `rt.minimize(name, v)` | Never; they keep the highest or lowest value seen |

An immediate failure stops the campaign and shrinks that trial to a `bt1_` token, like a `Check.Fail`. End-of-run failures have no single failing trial, so the detail names the seed and trial count to rerun instead. Observations from rejected trials are dropped.

Use `simulate_with` to pass your own tracker and read it afterwards. `rt.expect(kind, name)` declares a check before any trial runs, so a branch no trial enters still fails at the end instead of passing unnoticed:

```blood
pub fn backoff(attempt: u64) -> u64 {
    if attempt >= 6 { 64 } else { 1u64 << attempt }
}

test "backoff stays under the cap and sometimes reaches it" {
    let rt = verify.ReachTracker.new()
    rt.expect(.Reachable, "gave up")
    let proof = verify.simulate_with("backoff", .{ seed: 1, trials: 64 }, mut rt) { mut t, mut rt =>
        let attempt = t.pick(10)
        let d = backoff(attempt)
        let _ = rt.always("under the cap", d <= 64)
        let _ = rt.sometimes("at the cap", d == 64)
        let _ = rt.maximize("delay", d.to_i64())
        if attempt == 9 { rt.reachable("gave up") }
        verify.Check.Pass
    }
    assert proof is verify.Proof.Sampled { .. }
    assert rt.watermark("delay") is .Some(verify.Watermark { best: 64, .. })
    rt.assert_all()
}

test "a cap no trial reaches fails the run" {
    let proof = verify.simulate("backoff", .{ seed: 1, trials: 64 }) { mut t, mut rt =>
        let _ = rt.sometimes("at the cap", backoff(t.pick(5)) == 64)
        verify.Check.Pass
    }
    assert proof is verify.Proof.Violated { .. }
}
```

The second test only draws attempts 0 to 4, so the delay never reaches 64. Its detail reads `backoff: sometimes 'at the cap' was never true across 64 evaluation(s) (seed=1, 64 trials)`. `rt.assert_all()` fails the test with every broken check, and `rt.summary()` lists each check's hits, like `sometimes at the cap: hits=64 true=30 false=34` for the first test. `rt.merge(other)` adds one tracker's observations to another.

The tracker works with `simulate` and `simulate_with`. `explore` and `Spec.campaign` don't take one.

## Running models with blood test

A model is ordinary Blood code, and `blood test` runs and caches it like any other test. When the model and the code it checks stop agreeing, CI fails.
