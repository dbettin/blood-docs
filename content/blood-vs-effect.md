---
title: Blood vs Effect-TS
description: Effect brings typed effects, errors and structured concurrency to TypeScript as a library, and Blood builds the same ideas into its compiler.
---

Effect is a TypeScript library whose main type, `Effect<A, E, R>`, records what a computation returns, how it can fail and which services it needs. A Blood signature records the same three things as its return type, `fails` and `needs`. The ideas line up closely, so most differences come from where they live. Effect runs anywhere JavaScript does and only sees code written as an `Effect`, while Blood compiles to native code and checks every function. Effect 4 is stable, and Blood is pre-alpha.

The Effect examples use Effect 4.2.2 and TypeScript 7.1 with `@effect/vitest`, and the Blood examples {{VERSION}}.

<div class="pane" data-tab="Overview">

## Side by side

<div class="cmp effect">

| | Blood | Effect-TS |
|---|---|---|
| Stability | Pre-alpha. Any release can break your code | Effect 4 is stable, with fixes promised until at least September 2029 |
| Runs on | Native code and WebAssembly | Any JavaScript runtime, browsers included |
| Effects | `needs { ... }` in the signature | `R` in `Effect<A, E, R>` |
| What's checked | Every function | Code written as an `Effect`; plain TypeScript inside one can still reach anything |
| Writing the lists | By hand, except in tests | Inferred |
| Services | `service` and `layer`, wired while compiling | `Context.Service` and `Layer`, looked up while running |
| Errors | `fails { A, B }` | `E`, a union of error types |
| Bugs | Traps stop the program | Defects, which `Effect.catchCause` can still catch |
| Concurrency | Tasks on a pool of threads, across every core | Fibers taking turns on one JavaScript thread |
| Cancelling | At the task's next sleep, wait or check | Between any two steps of an effect |
| Resources | Linear types and `defer` | `acquireRelease` and `Scope` |
| Retries | [`pkg/schedule`](https://github.com/anomalyco/blood/tree/HEAD/pkg/schedule) | `Schedule` |
| Code style | Plain function bodies with `?` | `Effect.gen` with `yield*`, or `pipe` |
| Packages | About 90 in the Blood repository, added with `blood pkg add` | npm, plus Effect's own schema, HTTP, SQL, RPC and tracing modules |

</div>

## When to pick Effect

If your code is TypeScript, pick Effect. It's stable, it runs in the browser and on any server that runs JavaScript, and it comes with far more than Blood's standard library: schema validation, an HTTP client and server, SQL, RPC, OpenTelemetry tracing and software transactional memory. TypeScript also infers the error and service lists for you.

Blood is worth a look if you want the same guarantees without a library in every signature. You write plain code instead of generators, the compiler checks every function, including ones that never touch the effect system, and tasks run on every core. Read [Missing features](missing-features) before you start.

</div>

<div class="pane" data-tab="Effects">

## Services and layers

The two models match almost one to one. A Blood `service` is a `Context.Service`, a `layer` is a `Layer`, and `provide` is `Effect.provide`.

<div class="vs">

```ts title="effect-ts"
class Greeter extends Context.Service<Greeter, {
  readonly greet: (name: string) => string
}>()("Greeter") {}

const plain = Layer.succeed(Greeter, {
  greet: (name) => `hi ${name}`,
})

const loud = Layer.succeed(Greeter, {
  greet: (name) => `HI ${name}!`,
})

// Effect<string, never, Greeter>
const welcome = (name: string) =>
  Greeter.useSync((g) => g.greet(name))

it.effect("pick a layer", () =>
  Effect.gen(function* () {
    const ada = welcome("ada")
    const a = yield* Effect.provide(ada, plain)
    const b = yield* Effect.provide(ada, loud)
    assert.strictEqual(a, "hi ada")
    assert.strictEqual(b, "HI ada!")
  }))
```

```blood
pub service Greeter {
    fn greet(name: str) -> str;
}

pub layer Greeter.Plain: Greeter {
    fn greet(name: str) -> str { "hi $name" }
}

pub layer Greeter.Loud: Greeter {
    fn greet(name: str) -> str { "HI $name!" }
}

pub fn welcome(name: str) -> str needs { Greeter } {
    Greeter.greet(name)
}

test "pick a layer" {
    provide { Greeter.Plain } {
        assert welcome("ada") == "hi ada"
    }
    provide { Greeter.Loud } {
        assert welcome("ada") == "HI ada!"
    }
}
```

</div>

TypeScript works out that `welcome` needs `Greeter`, where Blood has you write `needs { Greeter }`. The bigger difference is when the wiring happens. Effect keeps services in a map that travels with the fiber and looks `Greeter` up when the code runs, so you can build a layer from config at startup or swap one for a single request. Blood turns each service call into a direct call to its layer while compiling, which costs nothing at run time, but the layers in a `provide` are fixed in the source.

## What the type can't see

This effect reads a file with Node's `readFileSync`, and its type still says it needs nothing. `R` lists the services an effect asks Effect for, and TypeScript can't see anything else the code does.

<div class="vs">

```ts title="effect-ts · compiles, R is never"
// Effect<number, never, never>
const pageSize = Effect.sync(() => {
  try {
    const t = readFileSync("size.txt", "utf8")
    return Number.parseInt(t.trim(), 10) || 25
  } catch {
    return 25
  }
})
```

```blood refused=service_wiring
pub fn page_size() -> u64 {
    let text = std.sys.Fs.read_text("size.txt") ?? ""
    std.num.parse_u64(text.trim()) ?? 25
}
```

</div>

The Effect way is to go through its `FileSystem` service, which then shows up in `R`, but nothing makes you. Blood has no other way in: files, clocks, sockets and processes are all services, so a function that reaches one without `needs` doesn't compile. The same lists let you [limit what a package may do](capabilities).

</div>

<div class="pane" data-tab="Errors">

## Typed errors

Both keep errors apart from the result and pass them up without extra code. Effect infers the union `Missing | BadPort` from the code, and Blood wants it written after `fails`, except in tests.

<div class="vs">

```ts title="effect-ts"
class Missing extends Data.TaggedError("Missing")<{
  readonly path: string
}> {}

class BadPort extends Data.TaggedError("BadPort")<{
  readonly text: string
}> {}

const read = (path: string) =>
  path === "app.conf"
    ? Effect.succeed("8080")
    : Effect.fail(new Missing({ path }))

const parse = (text: string) => {
  const n = Number(text)
  return Number.isInteger(n) && n >= 0
    ? Effect.succeed(n)
    : Effect.fail(new BadPort({ text }))
}

// Effect<number, Missing | BadPort>
const load = (path: string) =>
  read(path).pipe(Effect.flatMap(parse))

it.effect("both errors reach the caller", () =>
  Effect.gen(function* () {
    assert.strictEqual(yield* load("app.conf"), 8080)
    const path = yield* load("x").pipe(
      Effect.map(String),
      Effect.catchTags({
        Missing: (e) => Effect.succeed(e.path),
        BadPort: (e) => Effect.succeed(e.text),
      }),
    )
    assert.strictEqual(path, "x")
  }))
```

```blood
pub struct Missing { path: str }
pub struct BadPort { text: str }

fn read(path: str) -> str fails { Missing } {
    if path != "app.conf" {
        fail Missing { path: path.clone() }
    }
    "8080"
}

fn parse(text: str) -> u64 fails { BadPort } {
    try { std.num.parse_u64(text)? } catch {
        _ => fail BadPort { text: text.clone() }
    }
}

fn load(p: str) -> u64 fails { Missing, BadPort } {
    parse(read(p)?)?
}

test "both errors reach the caller" {
    assert load("app.conf")? == 8080
    let path = try { "${load("x")?}" } catch {
        Missing { path } => path
        BadPort { text } => text
    }
    assert path == "x"
}
```

</div>

`Effect.catchTags` handles the tags you name and leaves the rest in `E`. A Blood `catch` has to cover every error the block can raise, or end with `_ => ?` to pass the rest on.

## Defects and traps

Effect calls an error nobody planned for a defect. An exception thrown inside `Effect.sync` becomes one, and so does `Effect.die`. Defects stay out of `E`, but finalizers still run, and `Effect.catchCause` or `Effect.catchDefect` can still catch them. Blood's [traps](errors#traps), such as an index out of range or an integer overflow, stop the program. They can't be caught and they skip `defer`, so anything a correct program can run into should be a failure instead.

</div>

<div class="pane" data-tab="Concurrency">

## Two at once, then a race

Both run two calls at once and then race two more. `Effect.all` runs its effects one after another unless you pass `concurrency`, while Blood's `all` always runs its arms at once.

<div class="vs">

```ts title="effect-ts"
const fetch = (name: string, ms: number) =>
  Effect.sleep(ms).pipe(Effect.as(name))

const program = Effect.gen(function* () {
  const [users, orders] = yield* Effect.all(
    [fetch("users", 30), fetch("orders", 10)],
    { concurrency: "unbounded" },
  )
  const first = yield* Effect.race(
    fetch("primary", 40),
    fetch("replica", 10),
  )
  return [users, orders, first]
})

it.effect("two at once, then a race", () =>
  Effect.gen(function* () {
    const fiber = yield* Effect.forkChild(program)
    yield* TestClock.adjust(100)
    const got = yield* Fiber.join(fiber)
    assert.deepStrictEqual(
      got, ["users", "orders", "replica"],
    )
  }))
```

```blood
pub fn fetch(name: str, ms: i64) -> str
    needs { std.tasks.Tasks }
    fails { std.tasks.Cancelled } {
    std.tasks.sleep(std.time.millis(ms))?
    name.clone()
}

test "two at once, then a race" {
    provide { std.tasks.Tasks.Deterministic } {
        let (users, orders) = all {
            fetch("users", 30)?,
            fetch("orders", 10)?,
        }
        assert users == "users" && orders == "orders"
        let first = race {
            fetch("primary", 40)?,
            fetch("replica", 10)?,
        }
        assert first == "replica"
    }
}
```

</div>

`Effect.race` returns the first effect to succeed, like Blood's `race_ok`. Blood's `race` returns the first arm to finish even if it failed, which is `Effect.raceFirst`. Both cancel the losers and wait for them to stop.

The tests handle time differently. Effect's `TestClock` stands still until the test calls `TestClock.adjust`, so the work has to run in a forked fiber. `Tasks.Deterministic` sleeps for real, in the same order every run, and adding `std.tasks.SimClock` skips the waiting.

## Fibers and tasks

A fiber started with `Effect.forkChild` belongs to its parent, and when the parent finishes, the fiber is interrupted. A Blood `scope` waits for its tasks instead, and the handle `fork` returns is [linear](linear-types), so the compiler makes you join or cancel it. Effect also has `forkDetach` for a fiber with no parent, and Blood has nothing like it.

Effect's fibers take turns on one JavaScript thread, so they overlap while waiting but not while computing, unless you move the work to a worker. Blood's `PoolTasks` runs tasks on a pool of OS threads, and [`par_map`](parallelism) splits CPU work across cores.

## Interruption

Effect can interrupt a fiber between any two steps of an effect, without the fiber's code checking for it. A long synchronous function inside one step still runs to the end. Blood's cancellation is cooperative: a task stops at its next `sleep`, wait or `is_cancelled` check, so a loop that never waits or checks runs to the end too.

</div>

<div class="pane" data-tab="Resources">

## Closing what you open

`acquireRelease` pairs opening with closing and adds `Scope` to the effect's requirements, and `Effect.scoped` closes it at the end. Blood gets the same guarantee from a [linear](linear-types) type: `Conn.open` returns a value that has to reach `Conn.close` exactly once, and `defer` does that on every way out.

<div class="vs">

```ts title="effect-ts"
const log: Array<string> = []

const conn = Effect.acquireRelease(
  Effect.sync(() => {
    log.push("open")
    return { id: 7 }
  }),
  () => Effect.sync(() => log.push("close")),
)

const query = Effect.scoped(Effect.gen(function* () {
  const c = yield* conn
  return c.id
}))

it.effect("closed when the scope ends", () =>
  Effect.gen(function* () {
    assert.strictEqual(yield* query, 7)
    assert.deepStrictEqual(log, ["open", "close"])
  }))
```

```blood
pub linear struct Conn { id: u64 }

pub fn Conn.open() -> Conn { Conn { id: 7 } }

pub fn Conn.close(move c: Conn) {
    let Conn { id: _ } = move c
}

pub fn query() -> u64 {
    let c = Conn.open()
    defer c.close()
    c.id
}

test "closed when the block ends" {
    assert query() == 7
}
```

</div>

Both catch the obvious mistake. Without `Effect.scoped`, the effect still needs `Scope`, and `Effect.runPromise` won't accept it. Without the `defer`, Blood refuses `query` with `linear_not_consumed`.

They differ once the resource is closed. `Effect.scoped(conn)` compiles and hands back a connection that has already been closed, because TypeScript doesn't track the value itself. A closed Blood value is gone, and using it again is a compile error, `use_after_move`.

## Layers that open and close

A `Layer` built with `Layer.effect` can acquire a resource, such as a database pool, and release it when the program or test that provided it ends. A Blood layer does the same with `let` and `defer` steps that run when its `provide` block starts and ends. [Layers in depth](layers#state-in-a-layer) has an example.

</div>

<div class="pane" data-tab="Syntax">

## Effect to Blood

<div class="cmp-dict">

| Effect-TS | Blood |
|---|---|
| `Effect.gen(function* () { ... })` | A plain function body |
| `yield* effect` | `f()?`, or `f()` when it can't fail |
| `Effect.succeed(x)` | `x` |
| `Effect.fail(new E({ ... }))` | `fail E { ... }` |
| `Data.TaggedError("E")<{ ... }>` | `pub struct E { ... }` |
| `Effect.catchTags({ ... })` | `try { ... } catch { ... }` |
| `Effect.orElseSucceed(() => x)` | `?? x` |
| `Effect<A, E, R>` | `-> A needs { R } fails { E }` |
| `Context.Service<S, { ... }>()("S")` | `pub service S { ... }` |
| `Layer.succeed(S, { ... })` | `pub layer S.Name: S { ... }` |
| `Effect.provide(layer)` | `provide { S.Name } { ... }` |
| `Effect.all([a, b], { concurrency })` | `all { a, b }` |
| `Effect.raceFirst(a, b)` | `race { a, b }` |
| `Effect.race(a, b)` | `race_ok { a, b }` |
| `Effect.timeout(d)` | `with_timeout(d) { ... }` |
| `Effect.forkChild(e)` | `fork { ... }` inside a `scope` |
| `Effect.acquireRelease(open, close)` | A linear type, and `defer` |
| `Effect.sleep("10 millis")` | `std.tasks.sleep(std.time.millis(10))?` |
| `Effect.runPromise(main)` | `pub fn main()` |
| `it.effect`, `TestClock` | `test`, `std.tasks.SimClock` |

</div>

</div>
