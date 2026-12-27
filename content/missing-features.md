---
title: Missing features
description: If you know Rust, Go or TypeScript, you'll reach for some things Blood doesn't have.
---

Some of these were left out on purpose and others aren't built yet. Each has something you can use today:

| Blood doesn't have | Use instead |
|---|---|
| [Imports](#no-imports) | The full path, such as `std.text.join` |
| [Casts with `as`](#no-casts) | A conversion method, such as `x.to_u64()` |
| [Untyped number literals](#no-untyped-number-literals) | A type on the variable, or a suffix such as `5u64` |
| [Closures in variables or fields](#closures-are-second-class) | A closure written at the call, or a `fn(...)` type if it captures nothing |
| [Trait objects](#no-trait-objects-or-operator-overloading) | Generics, or an `enum` |
| [Operator overloading](#no-trait-objects-or-operator-overloading) | A method, such as `a.add(b)` |
| [Iterators on collections](#no-iterators-on-collections) | `for x in v`, or `map`, `filter` and `fold` |
| [`String` and `&str`](#no-string-type) | `str` and `view str` |
| [Block comments](#smaller-gaps) | `//` on each line |
| [Guaranteed tail calls](#smaller-gaps) | `loop` with `continue(...)` |
| [A docs generator](documenting#build-your-own-reference) | The JSON from `blood show --docs` |

## Blood is pre-alpha

Expect breaking changes between releases until 1.0. The ownership checker has known gaps and nobody has audited the cryptography or TLS, so don't use Blood in production yet. For TLS in production, put a proxy such as Caddy or nginx in front of your server, as [Known bugs and upgrading](releases) explains.

The examples marked as refused were run through blood {{VERSION}}, and each one fails the way the text around it says.

## No imports

Only a small prelude (`Vec`, `Map`, `Option`, `Result` and a few more) is in scope without a path, and the [standard library](std) page lists all of it. Everything else is written in full, such as `std.text.join`, `std.sys.Fs.read_text` or `cli.Command`, so that every name shows where it's defined.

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

Write `let n: u64 = 5` or `5u64`, or use it where a type is already fixed, such as an argument or a return value.

## Closures are second-class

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

Keeping closures out of locals and fields is what lets Blood check them without lifetimes. A closure that captures nothing and can't fail is the exception: you can store it where a [`fn(...)` type](functions#function-types) is expected. A closure also can't capture a [layer's](layers) state, so write a helper function that takes the state as an argument.

## No trait objects or operator overloading

There's no `dyn Trait`. Use generics with trait bounds, or an `enum` when you know every case.

Arithmetic operators work only on built-in numbers, so give your own types a method. `==` and `!=` do work once a type has `Eq`, and `<` and the other comparisons work with `Ord`.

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

## No String type

There's no `String`, `&str` or `Substring`. [`str`](text-bytes) is the owned UTF-8 string and keeps up to 23 bytes inline, a view of part of a string is `view str`, and large text or binary data is built in a `std.bytes.Bytes`.

## Known bugs

Bugs in the current release, with workarounds, are under [Known bugs](releases#known-bugs).

## Smaller gaps

- There are no block comments. `/* */` is a syntax error, so use `//` and `///`.
- Tail calls aren't guaranteed. For state machines, write `loop` with `continue(...)`.
- Patterns have no positional rest. `.Note { score, .. }` works, but `.Pt(a, ..)` doesn't, so write `.Pt(a, _)`.
- `region` and `recur` are reserved. Write `r#region` to use them as names.
- `try f()` turns a call into a `Result<T, E>` only when the call can fail one way. For more failure types, write `let x: Option<T> = try f()` to drop the failures, or `try { f()? } catch { ... }` with an arm for each.
- A closure with a trailing brace needs parentheses in an `if`, `while`, `for` or `match` header. `if xs.any { x => x > 1 } { ... }` is a syntax error, so write `if (xs.any { x => x > 1 }) { ... }`.
- `Map` isn't [safe for hostile keys](types#securemap), so use `std.SecureMap` for them.
- Windows support is experimental, and Intel Macs are a cross-compile target only. You can [cross-compile](targets) for both from Linux or an Apple silicon Mac.

## Traps you'll hit early

| You see | Do |
|---|---|
| `untyped_literal` | Annotate the binding, or write `5u64` |
| `unbound_name` on `Some(x)` | Write `.Some(x)` and `.None` with the leading dot |
| `moved_read_param` | The parameter borrows. Take it with `move`, or clone it |
| `service_wiring` | A helper calls a service it didn't list. Add it to `needs`, and `provide` it in `main` or a test |
| `convention_mismatch` | You wrote `move` or `mut` at a call the function only reads, or left it off where it's needed |
| `type_mismatch`: expected `[T0]`, found `view std.Vec<...>` | In 0.0.24, a `view Vec<T>` or `view Bytes` can't go straight to a generic function that takes `[T]`. Pass `v.view_of()` |
| `duplicate_definition` on a test | A test's name matches a function's. Describe the behavior instead |
| Exit status 2 from `blood test` | No test matched, or you're outside a project |

[Diagnostics](diagnostics) lists every code with its fix, and `blood guide traps` prints a similar list offline.
