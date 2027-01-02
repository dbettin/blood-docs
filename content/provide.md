---
title: Providing layers
description: A provide block picks the layer for each service that the code inside it uses. Only program roots and tests may provide the system's services.
---

`provide { Layers } { body }` runs the body with the layers you list. Every call to a service inside the block, however deep, goes to the layer the block picked. When the block ends, its layers are dropped.

## provide blocks

The notes app from [Services](effects#declaring-your-own-services) provides `Notes.Memory` in `main`. Its test provides the same layer with a clock that always reads 0:

```blood
#> @derive(Show)
#> pub struct NotFound { id: u64 }
#>
#> pub service Notes {
#>     fn add(text: str) -> u64;
#>     fn get(id: u64) -> str fails { NotFound };
#> }
#>
#> pub layer Notes.Memory: Notes {
#>     let items: Mutex<Vec<str>> = Mutex.new([])
#>     fn add(text: str) -> u64 { items.with { mut v => v.push(text.clone()); v.len() - 1 } }
#>     fn get(id: u64) -> str fails { NotFound } {
#>         items.with { mut v => v.get_cloned(id) } ?? fail NotFound { id }
#>     }
#> }
#>
pub fn add_stamped(text: str) -> u64 needs { Notes, std.sys.Clock } {
    Notes.add("${std.sys.Clock.now()} $text")
}

pub fn main() needs { std.sys.Stdio } fails { NotFound } {
    let first = provide { Notes.Memory } {
        let id = Notes.add("buy milk")
        Notes.get(id)?
    }
    std.sys.Stdio.eprintln(first)
}

test "a fixed clock and notes in memory" {
    let got = provide { std.sys.Clock.Fixed, Notes.Memory } {
        let _ = add_stamped("buy milk")
        Notes.get(0)?
    }
    assert got == "0 buy milk"
}
```

A `provide` block has a value: the value of its last line, here `Notes.get(id)?`. The layers in one list can be for different services, in any order. Each `provide` builds its layers fresh, so a second `provide { Notes.Memory }` would start with no notes.

An inner `provide` for a service overrides an outer one, for the inner block only:

```blood
pub service Greeter { fn greet() -> str; }
pub layer Greeter.Plain: Greeter { fn greet() -> str { "hi" } }
pub layer Greeter.Loud: Greeter { fn greet() -> str { "HI!" } }

test "the nearest provide wins" {
    provide { Greeter.Plain } {
        let inner = provide { Greeter.Loud } { Greeter.greet() }
        assert inner == "HI!"
        assert Greeter.greet() == "hi"
    }
}
```

## Composite layers

A composite layer, written `layer Name = { ... }`, gives a group of layers one name. A test can then provide them together:

```blood
pub service Greeter { fn greet(name: str) -> str; }
pub layer Greeter.Plain: Greeter { fn greet(name: str) -> str { "hi $name" } }

pub fn welcome(name: str) -> str needs { Greeter, std.sys.Clock } {
    "${Greeter.greet(name)} at ${std.sys.Clock.now()}"
}

pub layer Quiet = { std.sys.Clock.Fixed, Greeter.Plain }

test "a composite layer" {
    provide { Quiet } { assert welcome("ada") == "hi ada at 0" }
}
```

A signature can list a composite layer in `needs` too. That counts as listing every service its layers provide.

Older code and some error messages call this a bundle and write `bundle Name = { ... }`. Both spellings work.

## One layer for several services

A layer can implement more than one service. `Both` below provides `AB` and `C`. To take only some of them, write `Service = Layer`. Here `AB` comes from `Both` and `C` from `C.Ten`:

```blood
pub service AB { fn a() -> u64; fn b() -> u64; }
pub service C { fn c() -> u64; }

pub layer Both: AB, C {
    fn a() -> u64 { 1 }
    fn b() -> u64 { 2 }
    fn c() -> u64 { 3 }
}

pub layer C.Ten: C { fn c() -> u64 { 10 } }

test "pick a service from a layer" {
    provide { Both } { assert AB.a() + C.c() == 4 }
    provide { AB = Both, C.Ten } { assert AB.a() + C.c() == 11 }
}
```

Writing `provide { Both, C.Ten }` would give `C` twice, which is refused with `ambiguous_provider`.

## How provide orders layers

Within one `provide`, you can list layers for different services in any order. Blood builds a layer after the layers it needs, and drops it before them. When it can't sort them, you get one of these errors:

| Problem | Error |
|---|---|
| A layer needs a service that nothing provides | `missing_provider` |
| Two layers for the same service don't wrap each other | `ambiguous_provider` |
| Layers need each other in a cycle | `provider_cycle` |
| A recursive function wraps the service again on every call | `provider_cycle` |

The last row catches a stack that would grow without limit. Each call to `count` below would add another `Io.Add` on top of the last one:

```blood refused=provider_cycle
pub service Io { fn put(x: u64) -> u64; }
pub layer Io.Live: Io { fn put(x: u64) -> u64 { x } }
pub layer Io.Add(n: u64): Io needs { Io } { fn put(x: u64) -> u64 { Io.put(x + n) } }

fn count(n: u64) -> u64 needs { Io } {
    if n == 0 { return Io.put(0) }
    provide { Io.Add(n) } { count(n - 1) }
}

test "wrap on every call" {
    provide { Io.Live } { assert count(3) == 6 }
}
```

Pass the running total as a parameter instead. [Writing layers](layers#parameters-setup-and-cleanup) shows the order in which layers open and close.

## Which main gets the system services

When `main` lists a `std.sys` service in its `needs`, it gets the service's real layer. `std.tasks.Tasks` has no default layer, so `main` has to [provide a pool](structured-concurrency#running-tasks) for it.

Only a program root gets layers from its `needs`. A program root and a test are the only places that may write `provide { std.sys.Host }`. A function is a program root when both of these hold:

- It's a top-level `pub fn main()` with no parameters and no type parameters, such as `app.main` or `app.tools.main`. A method such as `Config.main` and an `@export` function don't count.
- Its package is a root: no other workspace member lists it in `deps`, or the root `package.blood` sets `entry` to it.

A helper that provides `std.sys.Host` itself is refused with `service_wiring`:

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

## Where provide is allowed

Only `main` and tests provide the system's services, such as the file system and the network. Any other function can provide one only if that service is already in its own `needs`. Otherwise the checker refuses it with `service_wiring`.

Without this rule, a function could provide the file system to itself and use the disk without listing it in `needs`.

Your own services have no such limit. Any function may provide `Notes.Memory`, and any function may write `provide { std.mem.Arena }`, because an [arena](memory#arenas) only hands out memory.

| Where | What it may provide |
|---|---|
| A program root's `main`, or a test | Anything, including `std.sys.Host` |
| Any other function | Your own services, an arena, and system services it already lists in `needs` |
