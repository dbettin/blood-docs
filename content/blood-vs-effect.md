---
title: Blood vs Effect-TS
description: Blood's compiler does the effect and error tracking that Effect adds to TypeScript as a library.
---

Effect's main type, `Effect<A, E, R>`, records what a computation returns, how it can fail and which services it needs. In a Blood signature those are the return type, `fails` and `needs`.

Because Effect is a library, it runs anywhere JavaScript does. It only sees code written as an `Effect`, though.

Blood checks every function and compiles to native code. Blood is also pre-alpha, while Effect 4 is stable.

The Effect examples use Effect 4.2.2 and TypeScript 7.1 with `@effect/vitest`. The Blood examples use blood {{VERSION}}.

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
| Retries | [`pkg/schedule`](https://github.com/anomalyco/blood/tree/HEAD/pkg/schedule), see [Retries and cron](retries) | `Schedule` |
| Code style | Plain function bodies with `?` | `Effect.gen` with `yield*`, or `pipe` |
| Packages | About 90 in the Blood repository, added with `blood pkg add` | npm, plus Effect's own schema, HTTP, SQL, RPC and tracing modules |

</div>

## When to pick Effect

If your code is TypeScript, pick Effect. It's stable and runs in the browser and on any server that runs JavaScript. TypeScript also infers the error and service lists for you.

Effect's library is also much bigger than Blood's standard library. It has schema validation, an HTTP client and server, SQL, RPC and OpenTelemetry tracing. It even has software transactional memory.

Blood is worth a look if you want the same guarantees without a library in every signature. Function bodies are plain code instead of generators.

Tasks run on every core. The checks also cover functions that never touch the effect system. [Missing features](missing-features) lists what Blood doesn't have.

</div>

<div class="pane" data-tab="Effects">

## Services and layers

In Blood a `service` is an interface that functions list in `needs`, a `layer` is one implementation of it, and a `provide` block picks the layer that the code inside it uses. That matches Effect almost one to one: `service` corresponds to `Context.Service`, `layer` to `Layer` and `provide` to `Effect.provide`.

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

TypeScript infers that `welcome` needs `Greeter`. In Blood you write `needs { Greeter }` yourself.

The bigger difference is when the wiring happens. Effect keeps services in a map that travels with the fiber. It looks `Greeter` up when the code runs.

Because of that, you can build a layer from config at startup, or swap one for a single request.

Blood does the wiring while compiling: each service call becomes a direct call to its layer. Nothing is looked up at run time, but the layers in a `provide` are fixed in the source.

## Side effects missing from the type

This effect reads a file with Node's `readFileSync`. Its type still says it needs nothing, because `R` only lists services that the code gets through Effect. TypeScript doesn't track any other side effect.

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

If you read the file through Effect's `FileSystem` service, it does show up in `R`. Nothing makes you use that service, though.

In Blood the only way to reach files, clocks, sockets and processes is through services. A function that uses one without listing it in `needs` doesn't compile. The same lists let you [limit what a package may do](capabilities).

</div>

<div class="pane" data-tab="Errors">

## Typed errors

Both keep errors apart from the result and pass them up without extra code. Effect infers the union `Missing | BadPort`. In Blood you write the list after `fails` yourself, except in tests.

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

`Effect.catchTags` handles the tags you name and leaves the rest in `E`. A Blood `catch` is stricter. It has to cover every error the block can raise, or end with `_ => ?` to pass the rest on.

## Defects and traps

Effect calls an unexpected error a defect. You get one from an exception thrown inside `Effect.sync`, or by calling `Effect.die`.

Defects stay out of `E`. Finalizers still run when one happens, and you can catch it with `Effect.catchCause` or `Effect.catchDefect`.

A Blood [trap](errors#traps) stops the program. An index out of range traps, for example, and so does an integer overflow.

A trap can't be caught, and it skips `defer`. For anything a correct program can run into, use a failure instead.

</div>

<div class="pane" data-tab="Concurrency">

## Running and racing calls

`Effect.all` runs its effects one after another unless you pass `concurrency`. Blood's `all` always runs its arms at once.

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
    fetch("replica", 10),
    fetch("primary", 40),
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
            fetch("replica", 10)?,
            fetch("primary", 40)?,
        }
        assert first == "replica"
    }
}
```

</div>

`Effect.race` returns the first effect to succeed, like Blood's `race_ok`. Blood's `race` returns the first arm to finish, even if that arm failed; in Effect that's `Effect.raceFirst`. Both cancel the losers and wait for them to stop.

The Effect test runs the program in a forked fiber. It has to, because `TestClock` stands still until the test calls `TestClock.adjust`.

`Tasks.Deterministic` sleeps for real, in the same order on every run. If you don't want the test to wait, add `std.tasks.SimClock`.

## Fibers and tasks

A fiber started with `Effect.forkChild` belongs to its parent and is interrupted when the parent finishes. Effect's `forkDetach` starts a fiber with no parent, and Blood has nothing like it.

A Blood `scope` waits for its tasks instead. You also have to join or cancel each one. The handle `fork` returns is [linear](linear-types), which means the compiler won't let you drop it without using it.

Effect's fibers take turns on one JavaScript thread. They overlap while waiting but not while computing, unless you move the work to a worker.

Blood's `PoolTasks` runs tasks on a pool of OS threads. For CPU work, [`par_map`](parallelism) splits it across cores.

## Interruption

Effect can interrupt a fiber between any two steps of an effect, and the fiber's code doesn't have to check for it. A long synchronous function inside one step still runs to the end.

Blood's cancellation is cooperative: a task stops at its next `sleep`, wait or `is_cancelled` check. A loop with none of those runs to the end.

</div>

<div class="pane" data-tab="Resources">

## Releasing resources

`acquireRelease` pairs opening with closing. It adds `Scope` to the effect's requirements, and `Effect.scoped` closes the scope at the end.

In Blood you make the connection a [linear](linear-types) type instead. The compiler then checks that the value from `Conn.open` reaches `Conn.close` exactly once. Writing `defer c.close()` makes that happen on every way out of the function.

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

Forgetting the cleanup is a compile error in both. An effect without `Effect.scoped` still needs `Scope`, and `Effect.runPromise` won't accept it. Blood refuses `query` with `linear_not_consumed` if the `defer` is missing.

Only Blood catches a connection used after it's closed; the error is `use_after_move`. TypeScript doesn't track the value itself, which is why `Effect.scoped(conn)` compiles even though the connection it returns has already been closed.

## Resources in layers

A `Layer` built with `Layer.effect` can acquire a resource, such as a database pool. It releases the resource when the program or test that provided it ends.

In a Blood layer you write `let` and `defer` steps. The `let` steps run when the layer's `provide` block starts, and the `defer` steps run when it ends. [Layers in depth](layers#parameters-setup-and-cleanup) has an example.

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
