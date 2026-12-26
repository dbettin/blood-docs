---
title: Effects
description: A function lists the services it uses, and its caller picks the implementation.
---

An effect is anything a function does besides working out its answer, such as reading a file, checking the clock or sending a request. In most languages you find out by reading the body and the body of everything it calls, but a Blood function says so on its first line.

Two more terms go with it. A **service** is the list of things you can ask for, such as "read this file", and a **layer** is the code that does the work. A lamp needs a wall socket but doesn't care whether a power station or a battery is behind it, and the same split lets a test plug in a battery.

## Declaring needs

```blood show
fn page_size() -> u64 needs { std.sys.Fs }
```

`std.sys.Fs` is the service for files. One layer behind it is the real file system, and another keeps files in memory. `main` or a test picks the layers with `provide`, and everything it calls uses them.

A function without `needs` can't read files, open sockets or check the clock, and neither can anything it calls. That lets a test swap in fake services without temp directories or a mocking library. The compiler turns each service call into a direct call to its layer, so there's no run-time cost.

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

`std.sys.MemFs` keeps files in memory and starts empty in each `provide`, while `std.sys.Fs.Empty` fails every read.

If a test forgets to provide the service, it doesn't compile, so it can't reach the real disk by accident:

```blood refused=service_wiring
pub fn page_size() -> u64 needs { std.sys.Fs } {
    let text = std.sys.Fs.read_text("page_size.txt") ?? ""
    std.num.parse_u64(text.trim()) ?? 25
}

test "forgot to provide" {
    assert page_size() == 25
}
```

## Needs of callees

A function must list every service it uses, directly or through the functions it calls, so if `report` calls `page_size` it needs `std.sys.Fs` too:

```blood show
fn report() -> str needs { std.sys.Fs, std.sys.Clock } {
    "page size ${page_size()} at ${std.sys.Clock.now()}"
}
```

Only `main` and tests write `provide` for system services, and everything else declares `needs`. `main` gets the real layer for each system service it lists.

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

`std.sys.Host` bundles the stateless system services, and `provide { std.sys.Host }` in `main` counts only the ones the body uses. In a signature, list the narrowest service that works.

### Control a test layer

A test layer with state has operations for changing or reading it:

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

A service declares its operations without bodies, and each layer fills them in:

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

`default Greeter.Plain` lets a `main` that `needs { Greeter }` get that layer without a `provide`, though tests still choose explicitly. The default only works if `main` can build it: the layer must have no parameters and no `let`, `defer` or `errdefer` steps, and it can't fail. For any other layer, `main` leaves the service out of its `needs` and provides the layer in its body, or the checker refuses it with `service_wiring`. The same goes for a service with no default, such as `std.tasks.Tasks`.

A `bundle` names a group of layers so tests can provide them together. Name layers `Service.Kind`, with `.Live` for the real thing, `.Memory` for in-memory, and other names for other behavior.

Layers can also hold state, wrap other layers and clean up after themselves, which [Layers in depth](layers) covers.

## Effects and errors together

`fails` does the same job for errors. The compiler checks both lists, and each must include what the function's callees need or raise:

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

A package's manifest can limit which services it may use, so a dependency you fetch can't open files or sockets unless you grant it, as described in [Capabilities](capabilities).
