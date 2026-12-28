---
title: Effects
description: A Blood function declares the services it uses in its signature, so that its caller can choose how they're implemented.
---

An effect is anything a function does besides working out its answer, like reading a file or checking the clock. In Blood you can see a function's effects in its signature. In most languages you'd have to read the body, and the body of everything it calls, to find them.

A **service** is a named set of operations, such as the file operations in `std.sys.Fs`. A **layer** is one implementation of a service. Think of a wall socket: the lamp works the same whether the power behind it comes from the grid or a battery. Because your code only calls the service, a test can put its own layer behind it.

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

Usually only `main` and your tests use `provide` for system services. Every other function lists what it uses in `needs` and leaves the choice to its caller. When `main` lists a `std.sys` service in its `needs`, it gets the real layer. `std.tasks.Tasks` has no default layer, so `main` has to [provide a pool](structured-concurrency#running-tasks) for it.

## The system services

| Service | Covers | Test layers |
|---|---|---|
| `std.sys.Fs` | Files and folders | `MemFs`, `Fs.Empty` |
| `std.sys.Clock` | Wall and monotonic time | `Clock.Fixed`, `Clock.Test` (you move time) |
| `std.sys.Stdio` | stdin, stdout, stderr | `Stdio.Capture`, `Stdio.Null`, `Stdio.BrokenPipe`, `Stdio.Full` |
| `std.sys.Env` | Environment variables and arguments | `Env.Test` |
| `std.sys.Random` | Random numbers | `Random.Fixed` |
| `std.sys.Net`, `Dns`, `Poll` | Sockets, name lookup, readiness | `std.sim.NetEnv`, `Dns.Memory` |
| `std.sys.Process` | Running other programs (see [Files and processes](files-processes)) | `Process.Test` |
| `std.tasks.Tasks` | Concurrency | `Tasks.Deterministic`, `PoolTasks` |

`std.sys.Host` is a bundle of the stateless system services. Writing `provide { std.sys.Host }` in `main` counts only the ones the body uses. In a signature, list the narrowest service that works.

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

pub bundle Quiet = { std.sys.Clock.Fixed, Greeter.Plain }

test "pick layers" {
    provide { Quiet } { assert welcome("ada") == "hi ada at 0" }
    provide { Greeter.Loud, std.sys.Clock.Fixed } { assert welcome("ada") == "HI ada! at 0" }
}

pub fn main() -> u8 needs { Greeter, std.sys.Stdio } {
    std.sys.Stdio.eprintln(Greeter.greet("world"))
    0
}
```

Because of `default Greeter.Plain`, a `main` that `needs { Greeter }` gets that layer without writing `provide`. Tests still have to pick a layer. The default only works if `main` can build it: the layer must have no parameters and no `let`, `defer` or `errdefer` steps, and it can't fail. To use any other layer, leave the service out of `main`'s `needs` and provide the layer in its body. If you don't, the checker refuses the program with `service_wiring`. The same goes for a service with no default, such as `std.tasks.Tasks`.

A `bundle` gives a group of layers one name, so a test can provide them together. Layer names follow the pattern `Service.Kind`. Use `.Live` for the real implementation and `.Memory` for one that keeps its data in memory; pick another name for anything else.

Layers can also hold state, wrap other layers and clean up after themselves. [Layers in depth](layers) shows how, including how to [change what a library does](layers#changing-what-a-library-does) without editing it.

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

## Package permissions

A package's manifest can limit which services the package may use. A dependency you fetch then can't open files or sockets unless you grant it; see [Capabilities](capabilities).
