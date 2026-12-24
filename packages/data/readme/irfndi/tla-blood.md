# tla-blood

A TLA+ model checker written in [Blood](https://blood-lang.org).

`tla-blood` reads plain `.tla` modules and TLC `.cfg` files, explores every reachable state
breadth-first with a distinct-state table, and reports invariant violations with a TLC-style
behaviour trace and exit code `12`. Its inspiration is
[everystate](https://github.com/mattzcarey/everystate) (fast TLA+ checking in Rust) and
[tla-ts](https://github.com/aidenybai/tla-ts) (a transpiler with a built-in checker).
The long-term vision is **"for Blood, any language"**: the checker models systems from the
language they are written in, starting with the language-independent TLA+ surface.

This repository holds the first vertical slice: lexer, parser, evaluator, breadth-first state
explorer, invariant checker, TLC-style text/JSON reports, and a CLI.

## Build and run

Install the Blood toolchain (v0.0.21 at the time of writing):

```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh && sh install.sh
export PATH="$HOME/.blood/bin:$PATH"
```

Then, from the repository root:

```sh
blood check
blood test
blood build tla_blood.main -o ./tla-blood
```

### Examples

`examples/Counter.tla` counts `n` from 0 to 5; `examples/Counter.cfg` checks `TypeOK`:

```sh
$ ./tla-blood examples/Counter.tla
Model checking completed. No error has been found.
6 states generated, 6 distinct states found, 0 states left on queue.
```

`examples/Store.tla` models two concurrent `load`/`save` requests (`"a"` and `"b"`) that
overlap and lose an update. `examples/Store.cfg` checks `NoLostUpdates`:

```sh
$ ./tla-blood examples/Store.tla
Error: Invariant NoLostUpdates is violated.
The behavior up to this point is:
State 1: <Initial predicate>
/\ memory = 0
/\ read = ["a" |-> 0, "b" |-> 0]
/\ pc = ["a" |-> "load", "b" |-> "load"]

State 2:
/\ memory = 0
/\ read = ["a" |-> 0, "b" |-> 0]
/\ pc = ["a" |-> "save", "b" |-> "load"]

State 3:
/\ memory = 0
/\ read = ["a" |-> 0, "b" |-> 0]
/\ pc = ["a" |-> "save", "b" |-> "save"]

State 4:
/\ memory = 1
/\ read = ["a" |-> 0, "b" |-> 0]
/\ pc = ["a" |-> "done", "b" |-> "save"]

State 5:
/\ memory = 1
/\ read = ["a" |-> 0, "b" |-> 0]
/\ pc = ["a" |-> "done", "b" |-> "done"]

13 states generated, 12 distinct states found, 4 states left on queue.
$ echo $?
12
```

The same check as JSON:

```sh
$ ./tla-blood examples/Store.tla -json
{"status":"invariant","name":"NoLostUpdates","message":"Invariant violation","generated":13,"distinct":12,"queue":4,"depth":5,"vars":["memory","read","pc"],"trace":[{"action":null,"state":{"memory":"0","read":"[\"a\" |-> 0, \"b\" |-> 0]","pc":"[\"a\" |-> \"load\", \"b\" |-> \"load\"]"}}, ...]}
```

`Counter.tla` also defines `NeverFour`, which is not in its `.cfg`; pass it on the command line
to see a violation with a five-state trace:

```sh
$ ./tla-blood examples/Counter.tla --invariant NeverFour
Error: Invariant NeverFour is violated.
The behavior up to this point is:
State 1: <Initial predicate>
/\ n = 0
...
State 5:
/\ n = 4

5 states generated, 5 distinct states found, 1 states left on queue.
$ echo $?
12
```

## CLI

```
tla-blood <spec.tla> [--cfg file] [-json] [--invariant NAME] [--max-states N]
```

- `--cfg FILE` selects the `.cfg` file. When omitted, `SPEC.cfg` (replacing a `.tla` suffix) is
  used if it exists.
- The `.cfg` is read for `SPECIFICATION`, `INIT`, `NEXT` and one or more `INVARIANT` entries.
  When only `SPECIFICATION Spec` is present, `Spec == Init /\ [][Next]_v` is unpacked to find
  `Init` and `Next`.
- `--invariant NAME` adds an invariant (repeatable) on top of those in the `.cfg`.
- `--max-states N` stops after `N` distinct states and reports status `incomplete`.
- `-json` emits one JSON object with `status`, `name` (violated invariant), `message`, the
  `generated` / `distinct` / `queue` / `depth` counts, `vars` and the `trace` (each entry has
  `action` and a `state` map of variable name to rendered value), matching everystate's shape.

Exit codes: `0` success, `12` safety/invariant violation, `2` CLI usage error, `75` evaluation
error, `150` parse error, `151` configuration error.

## Supported TLA+ subset

- Structure: `---- MODULE Name ----` ... `====`, `EXTENDS` (ignored), `VARIABLES` / `VARIABLE`,
  zero-argument operator definitions (`Calls == ...`), parameterised operators (`Load(c) == ...`).
- Expressions: integer, boolean and string literals; variables and primed variables (`x'`);
  operator application `Op(a, b)`; function application `f[x]`; record field access `r.a`;
  records `[a |-> 1, b |-> 2]`; tuples `<<a, b>>` and `(a, b)`; sequences; sets `{a, b}`,
  set filters `{x \in S : p}`, set maps `{e : x \in S}`; function constructors
  `[x \in S |-> e]`; function/record updates `[f EXCEPT ![k] = v, !.a = v]`.
- Operators: `/\`, `\/`, `=>`, `<=>`, `~`, `=`, `/=`, `<`, `<=`, `>`, `>=`, `\in`, `\notin`,
  `\subseteq`, `\cup` / `\union`, `\cap` / `\intersect`, `..`, `+`, `-`, `*`, `/` / `\div`,
  `%` / `\bmod`, `IF ... THEN ... ELSE ...`, `\E x \in S : p`, `\A x \in S : p`,
  `UNCHANGED x`, and the temporal wrappers `[A]_v` / `[]` (parsed only, for `SPECIFICATION`).
- Multi-line bulleted conjunctions/disjunctions (`/\` or `\/` at the start of a line), `\*`
  line comments and `(* ... *)` block comments.
- Values: ints, booleans, strings, sets (canonical order and dedupe), sequences, tuples,
  records, and functions; each has a canonical string key used for state deduplication.

### State exploration semantics

- `Init` is evaluated with unbound state variables; `x = e` and `x \in S` bind `x`, so an
  `Init` can describe several initial states.
- `Next` is evaluated in the current state; `x' = e` and `x' \in S` bind the next value of `x`.
  A variable not assigned in a step keeps its current value (TLA+ stuttering).
- Breadth-first search keeps a `Map<str, u64>` from canonical state key to node, tracks parent
  links for traces, and checks invariants as each new state is discovered.
- Traces start at the initial state and end at the violating state.

## Layout

```
package.blood              Blood package manifest
src/lexer.blood            TLA+ tokenizer
src/ast.blood              Syntax tree
src/parser.blood           Recursive-descent parser
src/value.blood            Value model, canonical keys, rendering
src/eval.blood             Evaluator (values, predicates, actions)
src/checker.blood          BFS exploration, invariant checking, traces
src/cfg.blood              .cfg reader
src/report.blood           TLC-style text report and JSON output
src/main.blood             CLI
src/tla_blood_tests.blood  Unit and end-to-end tests
examples/Counter.tla/.cfg  Counting example
examples/Store.tla/.cfg    Lost-update race example
docs/blood-notes.md        Notes on the Blood language from building this
```

## Out of scope for this slice

Liveness and fairness, PlusCal, parallel workers, a SQLite state store, `SYMMETRY` / `VIEW` /
`ALIAS`, and transpiling code from other languages. See `docs/blood-notes.md` for Blood language
findings and rough edges encountered while building this.
