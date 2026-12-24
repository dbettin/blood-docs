# vampiric

The workflow engine from [agentic](https://github.com/jessejamesrich/agentic),
ported line by line to [Blood](https://github.com/anomalyco/blood), the
pre-alpha systems language from Anomaly (toolchain 0.0.19). It is a joke.

**I don't use this.** Nothing depends on it, it is not maintained, and issues
and pull requests will sit. The TypeScript engine is the real one; this exists
because porting a durable workflow engine to a language at version 0.0.19
seemed funny, and the tests passing anyway was funnier.

The engine runs a graph of steps durably: a step's output is saved in the same
write that moves the run on, so a crash, a retry or a duplicate delivery never
loses a finished step's work or runs it again. It supports fans (in order or
all at once, nested), loops (with waits, and ones that keep only their latest
pass), choices, holds for a person, retries with backoff, error steps, and
steps done by a child run.

## How the outside world maps

In TypeScript the runner takes its world as functions in `RunnerOptionsType`.
Here each one is a Blood service that a function names in `needs`, and a
caller supplies it with `provide`:

| TypeScript option | Blood service |
| --- | --- |
| `loadRun`, `saveRun`, `createRun` | `Ledger` (`Ledger.Memory` is the in-memory one) |
| `enqueue` | `Queue` |
| `runStep` | `Handler` |
| `now` | `Clock` (`Clock.Live` reads the wall clock) |
| `onEvent` | `Events`, `Events.Null` by default |

The runner itself (`Runner.new`, `start`, `execute`, `release`, `resume`,
`cancel`, `requeue`) is plain data plus those services, so a test swaps any of
them by providing another layer.

## Layout

- `src/`: the engine, one file per TypeScript module (`graph`, `workflow`,
  `context`, `transitions`, `runner`, `pending`, `passes`, `progress`,
  `ledger_check`, ...), plus `json.blood` and `readable.blood` (see Gaps).
- `tests/harness_tests.blood`: the port of `__unit__/harness.ts`, an in-memory
  queue, clock and event log (`Harness.Memory`) and a handler that notes every
  step it runs (`Handler.Recorded`).
- `tests/*_tests.blood`: one file per TypeScript test file, with the same
  name in snake case and every case in the same order and wording.
- `tests/two_writers_race_on_a_revision_tests.blood`: a pkg/verify model check
  of writers racing on a run's revision. It is new and has no TypeScript
  counterpart.
- `examples/hello/`: a program of its own, a workspace member that depends on
  the library. It runs three steps on the in-memory ledger: one fails once and
  is delivered again, and a duplicate delivery of a finished step is replayed
  from its saved output rather than run again.

## Running it

```sh
blood check
blood test
blood lint

cd examples/hello && blood run hello.main
```

The example prints what the engine did:

```
  event EventType.RunStarted write (attempt 0)
start: run hello-1
  event EventType.StepStarted write (attempt 0)
  ran write, attempt 0
  event EventType.StepFinished write (attempt 0)
  event EventType.StepStarted shout (attempt 0)
  ran shout, attempt 0
  event EventType.StepFailed shout (attempt 0)
  queue: shout failed (Error.Thrown { name: Error, message: the model timed out, code: Option.None }), delivering it again
  event EventType.StepStarted shout (attempt 1)
  ran shout, attempt 1
  event EventType.StepFinished shout (attempt 1)
  event EventType.StepStarted sign (attempt 0)
  ran sign, attempt 0
  event EventType.StepFinished sign (attempt 0)
  event EventType.RunFinished sign (attempt 0)
the queue delivers the first write job a second time:
  event EventType.StepReplayed write (attempt 0)
finished: RunStatus.Succeeded
sign said: hello, blood! (from hello, blood)
```

`blood test` runs 229 tests:

- 226 ported cases from the 32 TypeScript test files, which hold 228 cases;
- 2 TypeScript cases kept as comments, because Blood cannot express them (see Gaps);
- the harness smoke test;
- the two model-check tests.

## Gaps

- **No proxies.** TypeScript hands a step `outputs`, `latest` and `decisions`
  as `Proxy` objects that notice a read of a step the step did not declare.
  Here they are a `Readable` read through `get`, which takes the map `mut` and
  notes the first such read. TypeScript keeps the last one. A branch's own
  outputs are read through `context.branch_output(key)`.
- **Numbers are integers.** `Json.Num` is an `i64`. The engine only counts with
  numbers, and no test needs a fraction.
- **No `Promise.all`.** The TypeScript tests race two deliveries with
  `Promise.all`. Here each race is a wrapping `Ledger` layer that runs the
  competing delivery inside the first writer's save (`Ledger.FjRace`,
  `Ledger.QrReleasesMeet`, `Ledger.BwFailuresMeet`, `Ledger.DrCreatesMeet`, ...).
  Each test then covers one chosen interleaving. The pkg/verify model covers
  every interleaving of three commits to one fan.
- **Closures are second-class.** The TypeScript commit loop takes a function
  that rebuilds a write from a fresher run. Blood closures cannot be stored, so
  each such function became a variant of the `Transition` enum, applied by
  `Transition.build`.
- **A keep the engine does not know cannot be written.** `Keep` is an enum, so
  the case "refuses a keep it does not know" (which casts `"every"` past the
  type checker) is kept as a comment.
- **A ledger cannot hand out an alias.** Blood values are owned, so a loaded
  run can never be the stored one. `check_ledger` keeps that check, but it
  cannot fail, and the case "hands out its own copy" is kept as a comment.
- **`type` is a keyword.** `RunEvent.type` is `RunEvent.kind`.
- **`undefined` and `null` are one `Option`.** Tests that tell the two apart
  check `.None`.
- **Errors are one enum.** The TypeScript error classes are variants of
  `Error`. `instanceof` checks are pattern matches, and a thrown handler error
  is `Error.Thrown { name, message, code }`.
- **The harness clock is fixed.** It starts at `2026-12-22T12:00:00.000Z` and
  moves only when a test calls `Harness.set_now`, which replaces the harness's
  `now` option.
- **`Infinity` saturates.** A retry delay that doubles past what an `i64` holds
  stays at `std.i64.MAX`.
- **Handler state goes through the harness.** A TypeScript test's handler
  closure captures local variables. Here a handler is a layer, so it counts,
  keeps and remembers through `Harness.bump`, `keep` and `remember`.

## License

MIT, like agentic. See [LICENSE](LICENSE).
