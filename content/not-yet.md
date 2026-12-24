---
title: Not here yet
description: What Blood leaves out on purpose, what it doesn't have yet, and the mistakes people coming from Rust, Go or TypeScript make first.
---

## Blood is pre-alpha

Expect breaking changes between releases until 1.0. The ownership checker has known gaps, and nobody has audited the cryptography or TLS. **Don't use it in production yet.**

Each section below names something Blood doesn't have and what to write instead. Each refused example was run through blood 0.0.21 and checked to fail the way the page says.

## No imports

Only a small prelude (`Vec`, `Map`, `Option`, `Result` and a few more) is in scope without a path. Everything else is written in full: `std.text.join`, `std.sys.Fs.read_text`, `cli.Command`. This is deliberate, so that every name shows where it's defined. See [Standard library](std).

## No casts

There's no `as`. Conversions are methods that say what they do:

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

This is what lets Blood check closures without lifetimes. Closures also can't capture a [layer's](layers) state. Write a helper function that takes it instead.

## No trait objects or operator overloading

There's no `dyn Trait`. Use generics with trait bounds, or an `enum` when the set of cases is known. `==` and `!=` use `Eq`, comparisons use `Ord`, and arithmetic operators work only on built-in numbers.

## No iterators on collections

There's no `v.iter()` or `m.iter()`, and no `first()` or `last()`:

| Instead of | Write |
|---|---|
| `v.iter()` | `for x in v`, `for x in mut v`, `v.map`, `v.filter`, `v.fold` |
| `m.iter()` | `m.for_each(...)` |
| `v.first()` | `v.get_view(0)` |
| `v.remove(0)` in a loop | `std.VecDeque`, or reverse once and `pop` |

## No String type

`str` is the owned UTF-8 string, and up to 23 bytes of it live inline. For building large text or binary data, use `std.bytes.Bytes`. There's no `String`, `&str` or `Substring`. A view of part of a string is `view str`. See [Text and bytes](text-bytes).

## Known bugs

Bugs in the current release, with workarounds, are on the [Releases](releases#known-bugs) page.

## Smaller gaps

- There are no block comments. `/* */` is a syntax error, so use `//` and `///`.
- Tail calls aren't guaranteed. For state machines, write `loop` with `continue(...)`.
- Patterns have no positional rest. `.Note { score, .. }` works, but `.Pt(a, ..)` doesn't, so write `.Pt(a, _)`.
- `region` and `recur` are reserved. Write `r#region` to use them as names.
- `try f()` turns a call into a `Result<T, E>` only when the call can fail one way. For more failure types, write `let x: Option<T> = try f()` to drop the failures, or `try { f()? } catch { ... }` with an arm for each.
- A closure with a trailing brace needs parentheses in an `if`, `while`, `for` or `match` header. `if xs.any { x => x > 1 } { ... }` is a syntax error, so write `if (xs.any { x => x > 1 }) { ... }`.
- `Map` isn't safe for hostile keys, so use `std.SecureMap` for them. See [Defaults](defaults#maps).
- Windows support is experimental, and Intel Macs are a cross-compile target only.

## Traps you'll hit early

| You see | Do |
|---|---|
| `untyped_literal` | Annotate the binding, or write `5u64` |
| `unbound_name` on `Some(x)` | Write `.Some(x)` and `.None` with the leading dot |
| `moved_read_param` | The parameter borrows. Take it with `move`, or clone it |
| `service_wiring` | A helper calls a service it didn't list. Add it to `needs`, and `provide` it in `main` or a test |
| `convention_mismatch` | You wrote `move` or `mut` at a call the function only reads, or left it off where it's needed |
| `type_mismatch`: expected `[T0]`, found `view std.Vec<...>` | In 0.0.21, a `view Vec<T>` or `view Bytes` can't go straight to a generic function that takes `[T]`. Pass `v.view_of()` |
| `duplicate_definition` on a test | A test's name matches a function's. Describe the behavior instead |
| Exit status 2 from `blood test` | No test matched, or you're outside a project |

[Diagnostics](diagnostics) lists every code with its fix, and `blood guide traps` prints this page's source offline.
