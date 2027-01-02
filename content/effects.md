---
title: Services
description: A Blood function lists the services it uses in needs, and its caller picks the layer that implements each one.
---

An effect is anything a function does besides working out its answer, like reading a file or checking the clock. In Blood you can see a function's effects in its signature. In most languages you'd have to read the body, and the body of everything it calls, to find them.

A **service** is a named set of operations, such as the file operations in `std.sys.Fs`. A **layer** is one implementation of a service.

Think of a wall socket: a lamp works the same whether the power behind it comes from the grid or a battery. Because your code only calls the service, a test can put its own layer behind it.

<figure class="ov ov-wire" aria-label="report needs a file system and a clock. main gets the real ones, and a test provides in-memory and fixed ones.">
<div><b>main</b><div class="fn">report()</div><ul><li><code>std.sys.Fs</code><code>SystemFs</code></li><li><code>std.sys.Clock</code><code>Clock.Live</code></li></ul></div>
<div><b>test</b><div class="fn">report()</div><ul><li><code>std.sys.Fs</code><code>MemFs</code></li><li><code>std.sys.Clock</code><code>Clock.Fixed</code></li></ul></div>
<figcaption>The left column is what <code>report</code> lists in <code>needs</code>. The right column is the layer each caller picked. <code>report</code> itself is the same in both.</figcaption>
</figure>

## Declaring needs

```blood show
fn page_size() -> u64 needs { std.sys.Fs }
```

`std.sys.Fs` is the service for files. It has a layer for the real file system and one that keeps files in memory.

A function without `needs` can't read files or check the clock, and neither can anything it calls. Swapping a layer costs nothing at run time: the compiler turns each service call into a direct call to the layer.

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

`std.sys.MemFs` keeps files in memory, and each `provide` starts it empty. `std.sys.Fs.Empty` fails every read. [Testing with fakes](fake-layers) lists the other test layers and shows how to write your own.

## Calling a function that has needs

A function has to list every service it uses, including the ones used by the functions it calls. Because `report` calls `page_size`, it needs `std.sys.Fs` too:

```blood show
fn report() -> str needs { std.sys.Fs, std.sys.Clock } {
    "page size ${page_size()} at ${std.sys.Clock.now()}"
}
```

Usually only `main` and your tests write `provide`. Every other function lists what it uses in `needs` and leaves the choice of layer to its caller. [Providing layers](provide) has the rules for where `provide` may go.

## Declaring your own services

The notes app keeps notes in a service of its own. A service lists its operations without bodies, and each layer supplies the bodies:

```blood
@derive(Show)
pub struct NotFound { id: u64 }

pub service Notes {
    fn add(text: str) -> u64;
    fn get(id: u64) -> str fails { NotFound };
}

pub layer Notes.Memory: Notes {
    let items: Mutex<Vec<str>> = Mutex.new([])
    fn add(text: str) -> u64 { items.with { mut v => v.push(text.clone()); v.len() - 1 } }
    fn get(id: u64) -> str fails { NotFound } {
        items.with { mut v => v.get_cloned(id) } ?? fail NotFound { id }
    }
}

pub fn remember(text: str) -> str needs { Notes } fails { NotFound } {
    let id = Notes.add(text)
    "#$id ${Notes.get(id)?}"
}

test "remember a note" {
    provide { Notes.Memory } {
        assert remember("buy milk")? == "#0 buy milk"
        assert remember("call Ada")? == "#1 call Ada"
        assert (Notes.get(7) ?? "none") == "none"
    }
}
```

`remember` calls `Notes.add` and `Notes.get` the way it would call functions in a module. It can't tell whether the notes live in memory or in a database. The `let` line gives `Notes.Memory` a list that lasts as long as the `provide` block; [Writing layers](layers) explains layer state.

An operation lists its errors with `fails`, like a function. Every caller goes by the service's list, whichever layer it gets.

## Default layers

A service can name the layer that `main` gets when it lists the service in `needs` and doesn't provide one:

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

pub fn main() needs { Greeter, std.sys.Stdio } {
    std.sys.Stdio.eprintln(Greeter.greet("world"))
}

test "a test always picks" {
    provide { Greeter.Loud } { assert Greeter.greet("ada") == "HI ada!" }
}
```

Every `std.sys` service has a default this way. Tests never get a default: they always pick a layer.

`main` can build a default layer only if it's simple enough:

| The default layer | `main` gets it from `needs`? |
|---|---|
| Has only operations | Yes |
| Takes parameters, such as `Tag(name)` | No |
| Has `let`, `defer` or `errdefer` steps | No |
| Can fail while it's built | No |

In the other cases, and for a service with no default such as `std.tasks.Tasks`, leave the service out of `main`'s `needs` and provide a layer in its body. If you don't, the checker refuses the program with `service_wiring`.

## Operations with a default body

An operation can have a body in the service itself. A layer may leave it out and get the service's version, which can call the layer's other operations:

```blood
pub service Greeter {
    fn name() -> str;
    fn greet() -> str { "hi ${Greeter.name()}" }
}

pub layer Greeter.Ada: Greeter {
    fn name() -> str { "ada" }
}

pub layer Greeter.Formal: Greeter {
    fn name() -> str { "Ms. Lovelace" }
    fn greet() -> str { "Good morning, Ms. Lovelace" }
}

test "a default body" {
    provide { Greeter.Ada } { assert Greeter.greet() == "hi ada" }
    provide { Greeter.Formal } { assert Greeter.greet() == "Good morning, Ms. Lovelace" }
}
```

Only the service's own body can call `Greeter.name()` that way. Inside a layer, an operation that calls `Greeter.name()` is refused with `service_wiring`, because the layer doesn't list `Greeter` in `needs`. Share code between a layer's operations with a plain function.

## Designing a service

Make something a service when a caller, usually a test, will want a different implementation of it, and when it reaches outside the program or holds state. A value that only changes per call, such as a page size, is a plain parameter.

| You have | Use |
|---|---|
| A setting that differs per call | A parameter |
| Pure behavior that differs per type, such as `area` of a shape | A [trait](generics-traits) |
| Something a test must replace: storage, the network, time, a mail sender | A service |
| A service from `std` that does almost what you want | A [wrapping layer](wrapping-layers) |

Keep a service's operations few and close to what callers do (`add`, `get`), not to how one layer stores things. Name layers `Service.Kind`: `.Live` is the real implementation, `.Memory` keeps its data in memory, and other layers get a name that says what they do.

A service can also be an `extern service`, whose operations are C functions. [Calling C](ffi#declaring-c-functions) shows how.
