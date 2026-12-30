---
title: Missing features
description: Blood is missing some features that Rust, Go and TypeScript programmers are used to.
---

Some of these were left out on purpose and others aren't built yet.

| Blood doesn't have | Use instead |
|---|---|
| [Imports](#no-imports) | The full path, such as `std.text.join` |
| [Casts with `as`](#no-casts) | A conversion method, such as `x.to_u64()` |
| [Untyped number literals](#no-untyped-number-literals) | A type on the variable, or a suffix such as `5u64` |
| [Closures in variables or fields](#storing-closures) | A closure written at the call, or a `fn(...)` type if it captures nothing |
| [Trait objects](#no-trait-objects-or-operator-overloading) | Generics, or an `enum` |
| [Operator overloading](#no-trait-objects-or-operator-overloading) | A method, such as `a.add(b)` |
| [Iterators on collections](#no-iterators-on-collections) | `for x in v`, or `map`, `filter` and `fold` |
| [`String` and `&str`](#no-string-type) | `str` and `view str` |
| [Block comments](#smaller-gaps) | `//` on each line |
| [Guaranteed tail calls](#smaller-gaps) | `loop` with `continue(...)` |
| [An async runtime](#no-async-runtime) | `http.serve` for a web server, or `std.sys.Poll` for other programs with many sockets |
| [Feature flags](#no-feature-flags) | A separate package for the optional code |
| [A docs generator](documenting#build-your-own-reference) | The JSON from `blood show --docs` |

## Blood is pre-alpha

Expect breaking changes between releases until 1.0. Don't use Blood in production yet: the ownership checker has known gaps, and nobody has audited the cryptography or TLS. If you do need TLS in production, put a proxy like Caddy or nginx in front of your server, as [Known bugs and upgrading](releases) explains.

Every example marked as refused was run through blood {{VERSION}} and fails the way the text around it says.

## No imports

You can use a small prelude without a path: `Vec`, `Map`, `Option`, `Result` and a few more, all listed on the [standard library](std) page. Everything else you write in full, like `std.text.join` or `cli.Command`, so that every name in your code shows where it's defined.

## No casts

There's no `as`. You convert with a method whose name says what it does:

```blood refused=syntax_error
fn widen(x: u8) -> u64 { x as u64 }
```

```blood
fn widen(x: u8) -> u64 { x.to_u64() }

test "widening is a method" {
    assert widen(200) == 200
}
```

## No untyped number literals

A bare `5` needs a type from its context:

```blood refused=untyped_literal
fn count() -> u64 {
    let n = 5
    let m = n + 1
    0
}
```

Fix it with `let n: u64 = 5` or `5u64`. A bare `5` is fine where the type is already fixed, like an argument or a return value.

## Storing closures

A closure can be passed straight to a call, but not kept in a local or a field:

```blood refused="unsupported closure"
fn twice(xs: Vec<u64>) -> Vec<u64> {
    let f = { x: u64 => x * 2 }
    xs.map(f)
}
```

```blood
fn twice(xs: Vec<u64>) -> Vec<u64> {
    xs.map { x => x * 2 }
}

test "pass the closure where it's used" {
    let xs: Vec<u64> = [1, 2]
    assert twice(xs)[1] == 4
}
```

This rule is what lets Blood check closures without lifetimes. The one exception is a closure that captures nothing and can't fail. You can store that kind wherever a [`fn(...)` type](function-types#function-pointers) is expected.

A closure also can't capture the state of a [layer](layers), the implementation of a service that you pick with `provide`. Write a helper function that takes the state as an argument instead.

## No trait objects or operator overloading

There's no `dyn Trait`. Use generics with trait bounds, or an `enum` when you know every case.

Arithmetic operators like `+` work only on built-in numbers. For your own types, write a method. Comparisons do work on your types: `==` and `!=` once the type has `Eq`, and `<` and the rest once it has `Ord`.

```blood
@derive(Copy, Eq, Show)
pub struct Vec2 { x: f64, y: f64 }

pub fn Vec2.add(a: Vec2, b: Vec2) -> Vec2 { Vec2 { x: a.x + b.x, y: a.y + b.y } }

test "add two vectors with a method" {
    let a = Vec2 { x: 1.0, y: 2.0 }
    let b = Vec2 { x: 0.5, y: 0.5 }
    assert a.add(b) == Vec2 { x: 1.5, y: 2.5 }
}
```

## No iterators on collections

There's no `v.iter()` or `m.iter()`, and no `first()` or `last()`:

| Instead of | Write |
|---|---|
| `v.iter()` | `for x in v`, `for x in mut v`, `v.map`, `v.filter`, `v.fold` |
| `m.iter()` | `m.for_each(...)` |
| `v.first()` | `v.get_view(0)` |
| `v.remove(0)` in a loop | `std.VecDeque`, or reverse once and `pop` |

## No lazy iterator chains

There's no `.iter().map().filter()` chain that runs lazily. A struct can't hold a capturing closure yet, so `std.Iter` has no `Map` or `Filter` adapters. Use a comprehension `[f(x) for x in xs if keep(x)]`, a `for` loop, or `std.iter.filter_map_fold` to filter, transform and fold in one pass without an intermediate `Vec`. You can still [write your own iterator](iterators#writing-your-own-iterator) and walk it with `for`.

## No String type

There's no `String`, `&str` or `Substring`. [`str`](text-bytes) is the owned UTF-8 string, and it stores up to 23 bytes inline without allocating. When you want to look at part of a string, use a `view str`. Build large text or binary data in a `std.bytes.Bytes`.

## No async runtime

Blood has no `async` or `await`, and nothing like Go's goroutines. While a task waits, for a timer or a reply from another server, it keeps a whole OS thread to itself.

The [task pool](structured-concurrency#running-tasks) has a limited number of those threads. With 1 to 16 CPUs there are normally 254, and `main` uses one of them. In a test on a 4-CPU machine with Blood 0.0.26, 1,000 tasks were forked that all waited on one channel, and only 253 of them started. The rest have to queue until one of those finishes. If the 253 are waiting for something a queued task was going to send, the program hangs.

A web server doesn't need a task for each connection. `http.serve` looks after all of them from one thread and keeps up to 10,000 open by default. Your handlers run on that same thread. In another test, one handler that slept for three seconds held up every other request until it finished. `http.serve` has no way to move a slow route to another thread. A server built on `http.Exchange` can, by sending the route to an `http.WorkerPool`. Blood's [LLM gateway example](https://github.com/anomalyco/blood/tree/v{{VERSION}}/examples/llm-gateway) works this way, and its test keeps 1,024 streams open with four workers.

If you're not using HTTP, one thread can watch many sockets with [`std.sys.Poll`](files-processes#sockets).

The Blood team hasn't announced an async runtime. [Issue #1881](https://github.com/anomalyco/blood/issues/1881) is the open request to stop waiting tasks from holding a thread. Nathan Flurry's [Myaku](https://github.com/NathanFlurry/myaku) is a fork that adds an async runtime to Blood 0.0.19. Its README calls it experimental and not maintained.

## No feature flags

Cargo's `[features]` has no counterpart in Blood. `package.blood` has no `features` field, a dependency can't be marked optional, and `blood build` takes no `--features` or `--cfg`.

Put the optional code in a package of its own. Only programs that depend on that package get its code. Blood's `sql` package works this way: its PostgreSQL support is a second package, `sql.pg`.

To build a small and a full version of one program, make a package for each in the same [workspace](packages#several-packages-in-one-project). Only the full one depends on the extra code:

```blood show title="full/package.blood"
Package {
    name: "full"
    entry: "full.main"
    deps: [Dep { name: "extra" }]
}
```

`blood build lite.main` then leaves `extra` out, and `blood build full.main` includes it.

Code for one operating system doesn't need its own package. Mark it with [`@target(os: "linux")`](comptime#target-specific-code), which accepts only `linux`, `macos`, `windows` and `wasm`.

For a debugging switch, `const TRACE: bool = false` and `if TRACE { ... }` are enough. You edit the source to turn it on. A `--release` build drops the code while it's off, but a dev build keeps it in the binary.

## Known bugs

Bugs in the current release, with workarounds, are under [Known bugs](releases#known-bugs).

## Smaller gaps

- There are no block comments, and `/* */` is a syntax error. Use `//` and `///`.
- Tail calls aren't guaranteed. For state machines, write `loop` with `continue(...)`.
- Patterns have no positional rest. `.Note { score, .. }` works, but `.Pt(a, ..)` has to be written `.Pt(a, _)`.
- `region`, `recur` and `test` are reserved. Write `r#region` to use one as a name.
- `try f()` turns a call into a `Result<T, E>` only when the call can fail one way. For more failure types, write `let x: Option<T> = try f()` to drop the failures, or `try { f()? } catch { ... }` with an arm for each.
- A closure with a trailing brace needs parentheses in an `if`, `while`, `for` or `match` header. Write `if (xs.any { x => x > 1 }) { ... }`, because `if xs.any { x => x > 1 } { ... }` is a syntax error.
- `Map` isn't [safe for hostile keys](types#securemap). Use `std.SecureMap` for them.
- Windows support is experimental, and Intel Macs are a cross-compile target only. You can [cross-compile](targets) for both from Linux or an Apple silicon Mac.

## Common early errors

| You see | Do |
|---|---|
| `untyped_literal` | Annotate the binding, or write `5u64` |
| `unbound_name` on `Some(x)` | Write `.Some(x)` and `.None` with the leading dot |
| `moved_read_param` | The parameter borrows. Take it with `move`, or clone it |
| `service_wiring` | A helper calls a service it didn't list. Add it to `needs`, and `provide` it in `main` or a test |
| `convention_mismatch` | You wrote `move` or `mut` at a call the function only reads, or left it off where it's needed |
| `type_mismatch`: expected `[T0]`, found `view std.Vec<...>` | In 0.0.26, a `view Vec<T>` or `view Bytes` can't go straight to a function that takes `[T]`. Pass `v.view_of()` |
| `duplicate_definition` on a test | A test's name matches a function's. Describe the behavior instead |
| Exit status 2 from `blood test` | No test matched, or you're outside a project |

[Diagnostics](diagnostics) lists every code with its fix, and `blood guide traps` prints a similar list offline.
