---
title: Effects
description: A Blood function declares the services it uses in its signature, so that its caller can choose how they're implemented.
---

An effect is anything a function does besides working out its answer, like reading a file or checking the clock. In Blood you can see a function's effects in its signature. In most languages you'd have to read the body, and the body of everything it calls, to find them.

A **service** is a named set of operations, such as the file operations in `std.sys.Fs`. A **layer** is one implementation of a service.

Think of a wall socket: the lamp works the same whether the power behind it comes from the grid or a battery. Because your code only calls the service, a test can put its own layer behind it.

<figure class="ov ov-wire" aria-label="report needs a file system and a clock. main gets the real ones, and a test provides in-memory and fixed ones.">
<div><b>main</b><div class="fn">report()</div><ul><li><code>std.sys.Fs</code><code>SystemFs</code></li><li><code>std.sys.Clock</code><code>Clock.Live</code></li></ul></div>
<div><b>test</b><div class="fn">report()</div><ul><li><code>std.sys.Fs</code><code>MemFs</code></li><li><code>std.sys.Clock</code><code>Clock.Fixed</code></li></ul></div>
<figcaption>The left column is what <code>report</code> lists in <code>needs</code>. The right column is the layer each caller picked. <code>report</code> itself is the same in both.</figcaption>
</figure>

## Declaring needs

```blood show
fn page_size() -> u64 needs { std.sys.Fs }
```

`std.sys.Fs` is the service for files. It has a layer for the real file system and one that keeps files in memory. You pick the layer in `main` or in a test by writing `provide`; every function called inside that block uses it.

A function without `needs` can't read files or check the clock, and neither can anything it calls. In a test you can swap in a fake service instead of setting up temp directories or a mocking library. Swapping costs nothing at run time, because the compiler turns each service call into a direct call to its layer.

## Swap a service in a test

```blood
pub fn page_size() -> u64 needs { std.sys.Fs } {
    let text = std.sys.Fs.read_text("page_size.txt") ?? ""
    std.num.parse_u64(text.trim()) ?? 25
}

test "reads the page size from the file" {
    provide { std.sys.MemFs } {
        std.sys.write_text("page_size.txt", "50\n")?
        assert page_size() == 50
    }
}

test "falls back when the file can't be read" {
    provide { std.sys.Fs.Empty } {
        assert page_size() == 25
    }
}
```

`std.sys.MemFs` keeps files in memory. Each `provide` starts it empty. `std.sys.Fs.Empty` fails every read.

A test can't reach the real disk by accident, because it doesn't compile until it provides the service:

```blood refused=service_wiring
pub fn page_size() -> u64 needs { std.sys.Fs } {
    let text = std.sys.Fs.read_text("page_size.txt") ?? ""
    std.num.parse_u64(text.trim()) ?? 25
}

test "forgot to provide" {
    assert page_size() == 25
}
```

## Calling a function that has needs

A function has to list every service it uses, including the ones used by the functions it calls. Because `report` calls `page_size`, it needs `std.sys.Fs` too:

```blood show
fn report() -> str needs { std.sys.Fs, std.sys.Clock } {
    "page size ${page_size()} at ${std.sys.Clock.now()}"
}
```

Usually only `main` and your tests use `provide` for system services. Every other function lists what it uses in `needs` and leaves the choice to its caller.

When `main` lists a `std.sys` service in its `needs`, it gets the real layer. `std.tasks.Tasks` has no default layer, so `main` has to [provide a pool](structured-concurrency#running-tasks) for it.

### Which `main` gets the system services

Only a program root gets layers from its `needs` or may write `provide { std.sys.Host }`. A function is a program root when both of these hold:

- It's a top-level `pub fn main()` with no parameters and no type parameters, such as `app.main` or `app.tools.main`. A method such as `Config.main` and an `@export` function don't count.
- Its package is a root: no other workspace member lists it in `deps`, or the root `package.blood` sets `entry` to it.

Any other function lists what it uses in `needs` and lets a root or a test provide it. A helper that provides `std.sys.Host` itself is refused with `service_wiring`:

```blood refused=service_wiring
pub fn greet() {
    provide { std.sys.Host } { std.sys.Stdio.eprintln("hi") }
}
```

The message reads "`std.sys.Host` is the whole machine, and only a program root grants it". A `main` with parameters and `needs` is refused when you build or run it. Read the command line with `std.os.args()` instead.

Since 0.0.26, a workspace member that another member depends on isn't a root, even if its `entry` names its `main`. Its `main` gets no layers from `needs` and can't provide `std.sys.Host`.

> [!WARNING]
> A `main` there that lists `needs` still passes `blood check`, but `blood run tool.main` and `blood build` refuse it with `service_wiring`: "a non-root package's `main` cannot carry `needs` as a binary entry".

Move the program into its own member that depends on the library, as in [several packages in one project](packages#several-packages-in-one-project).

## The system services

| Service | Covers | Test layers |
|---|---|---|
| `std.sys.Fs` | Files and folders | `MemFs`, `Fs.Empty` |
| `std.sys.Clock` | Wall and monotonic time | `Clock.Fixed` (always 0), `Clock.Test` (you move time) |
| `std.sys.Stdio` | stdin, stdout, stderr | `Stdio.Capture`, `Stdio.Null`, `Stdio.BrokenPipe`, `Stdio.Full` |
| `std.sys.Env` | Environment variables and arguments | `Env.Test`, `Env.Fixed(map)`, `Env.Empty`, `Env.Overlay(patch)` |
| `std.sys.Random` | Random numbers | `Random.Fixed` |
| `std.sys.Net`, `Dns`, `Poll` | Sockets, name lookup, readiness | `std.sim.NetEnv`, `Dns.Memory` |
| `std.sys.Process` | Running other programs (see [Files and processes](files-processes)) | `Process.Test` |
| `std.tasks.Tasks` | Concurrency | `Tasks.Deterministic`, `PoolTasks` |

`std.sys.Host` is a composite layer of the stateless system services. Writing `provide { std.sys.Host }` in `main` counts only the ones the body uses. In a signature, list the narrowest service that works.

### Control a test layer

A test layer that keeps state, like `Clock.Test`, has operations for changing or reading it. `Clock.now()` counts nanoseconds, so 5 ms shows up as `5_000_000`:

```blood
pub fn stamp() -> u64 needs { std.sys.Clock } { std.sys.Clock.now() }

pub fn shout(s: str) needs { std.sys.Stdio } fails { std.sys.IoError } {
    std.sys.Stdio.write_out("$s!\n")?
}

test "move the clock" {
    provide { std.sys.Clock.Test } {
        std.sys.Clock.Test.advance(std.time.millis(5))
        assert stamp() == 5_000_000
    }
}

test "capture stdout" {
    provide { std.sys.Stdio.Capture } {
        shout("hey")?
        assert std.text.from_utf8_lossy(std.sys.Stdio.Capture.stdout_bytes()) == "hey!\n"
    }
}
```

`Env.Fixed` serves the variables in a map you pass it, and `Env.Empty` has none. `Env.Overlay` is a [wrapping layer](layers#wrapping-layers): it changes a few variables and reads the rest from the layer underneath.

```blood
pub fn greeting() -> str needs { std.sys.Env } {
    let name = std.sys.Env.var("USER_NAME") ?? "stranger"
    let lang = std.sys.Env.var("LANG") ?? "none"
    "hello $name ($lang)"
}

test "fixed and overlaid environments" {
    let base = std.sys.EnvMap.from([("USER_NAME", "ada"), ("LANG", "en")])?
    provide { std.sys.Env.Fixed(move base) } {
        assert greeting() == "hello ada (en)"
    }
    let host = std.sys.EnvMap.from([("USER_NAME", "ada"), ("LANG", "en")])?
    let patch = std.sys.EnvPatch.new().set("USER_NAME", "lin")?.unset("LANG")
    provide { std.sys.Env.Fixed(move host), std.sys.Env.Overlay(move patch) } {
        assert greeting() == "hello lin (none)"
    }
    provide { std.sys.Env.Empty } {
        assert greeting() == "hello stranger (none)"
    }
}
```

## Declaring your own services

A service lists its operations without bodies. Each layer supplies the bodies:

```blood
pub service Greeter default Greeter.Plain {
    fn greet(name: str) -> str;
}

pub layer Greeter.Plain: Greeter {
    fn greet(name: str) -> str { "hi $name" }
}

pub layer Greeter.Loud: Greeter {
    fn greet(name: str) -> str { "HI $name!" }
}

pub fn welcome(name: str) -> str needs { Greeter, std.sys.Clock } {
    "${Greeter.greet(name)} at ${std.sys.Clock.now()}"
}

pub layer Quiet = { std.sys.Clock.Fixed, Greeter.Plain }

test "pick layers" {
    provide { Quiet } { assert welcome("ada") == "hi ada at 0" }
    provide { Greeter.Loud, std.sys.Clock.Fixed } { assert welcome("ada") == "HI ada! at 0" }
}

pub fn main() -> u8 needs { Greeter, std.sys.Stdio } {
    std.sys.Stdio.eprintln(Greeter.greet("world"))
    0
}
```

Because of `default Greeter.Plain`, a `main` that `needs { Greeter }` gets that layer without writing `provide`. Every `std.sys` service has a default this way. Tests never get a default and always pick a layer.

`main` can build a default layer only if it's simple enough:

| The default layer | `main` gets it from `needs`? |
|---|---|
| Has only operations | Yes |
| Takes parameters, such as `Tag(name)` | No |
| Has `let`, `defer` or `errdefer` steps | No |
| Can fail while it's built | No |

In the other cases, and for a service with no default such as `std.tasks.Tasks`, leave the service out of `main`'s `needs` and provide the layer in its body. If you don't, the checker refuses the program with `service_wiring`.

A composite layer, written `layer Name = { ... }`, gives a group of layers one name, so a test can provide them together. A signature can list one in `needs` too, which counts as listing every service its layers provide.

Older code and some error messages call this a bundle and write `bundle Name = { ... }`. Both spellings work.

Layer names follow the pattern `Service.Kind`:

- `.Live` is the real implementation.
- `.Memory` is one that keeps its data in memory.
- Anything else gets another name.

Layers can also hold state, wrap other layers and clean up after themselves. [Layers in depth](layers) shows how, including how to [change what a library does](layers#changing-what-a-library-does) without editing it.

## When the checker refuses

| Error | What happened | Fix |
|---|---|---|
| `service_wiring` | A function calls a service it doesn't list in `needs`, or provides a system service it doesn't hold | List the service in `needs`, or provide it in `main` or the test |
| `effect_kind_mismatch` | `needs` names a layer, a value or a function | Name the service: `needs { Greeter }`, not `needs { Greeter.Plain }` |
| `missing_provider` | A layer in a `provide` needs a service nothing provides | Add a layer for that service to the same `provide` |
| `ambiguous_provider` | One `provide` gets the same service twice | Keep one, or pick with `Service = Layer` |
| `provider_cycle` | Layers need each other in a loop | Pass a value as a layer parameter instead of a service |
| `layer_service_mismatch` | A layer is missing an operation, or has one the service doesn't declare | Write the missing operation, or end a wrapper with `..` |

[Layers in depth](layers#how-provide-orders-layers) has examples of the layer errors. This is the `effect_kind_mismatch` case:

```blood refused=effect_kind_mismatch
pub service Greeter { fn greet(name: str) -> str; }
pub layer Greeter.Plain: Greeter { fn greet(name: str) -> str { "hi $name" } }

pub fn welcome() -> str needs { Greeter.Plain } {
    Greeter.greet("ada")
}
```

## Effects and errors together

`fails` lists the errors a function can raise, the way `needs` lists services. The compiler checks that each list covers everything the function's callees need or raise:

```blood show
fn load(path: str) -> Config needs { std.sys.Fs } fails { std.sys.IoError, ParseError }
```

## How it compares

| If you know | Blood's version |
|---|---|
| Dependency injection | `needs` is the constructor parameter list; `provide` is the container. It's resolved at compile time and checked. |
| Mocks | A test layer implements the whole service, so it can't drift from the interface. |
| Algebraic effects (Koka, Effekt) | Services are effects whose operations return normally. There are no resumable continuations. |
| Go interfaces, Rust traits | Like passing a trait object to every function, except that you don't write the argument and there's no dynamic dispatch. |

A service can also be an `extern service`, whose operations are C functions. [Calling C](ffi#declaring-c-functions) shows how.

## Package permissions

A package's manifest can limit which services the package may use. A dependency you fetch then can't open files or sockets unless you grant it; see [Capabilities](capabilities).
