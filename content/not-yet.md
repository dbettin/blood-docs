---
title: Not here yet
description: What Blood leaves out on purpose, what it doesn't have yet, and the mistakes people coming from Rust, Go or TypeScript make first.
---

## Blood is pre-alpha

Blood changes a lot between releases, with no backward compatibility before 1.0. The ownership checker has known gaps, and the cryptography and TLS are unaudited. **Don't use it in production yet.**

This page lists what you'll reach for and not find, and what to write instead. Each refused example below was run through blood 0.0.19 and checked to fail the way the page says.

## No imports

Only a small prelude (`Vec`, `Map`, `Option`, `Result` and a few more) is in scope without a path. Everything else is written in full: `std.text.join`, `std.sys.Fs.read_text`, `cli.Command`. That's on purpose: every name says where it lives. See [Standard library](std).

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

This is what lets Blood check closures without lifetimes. Closures also can't capture a [layer's](layers) state; write a helper function that takes it instead.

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

`str` is the owned UTF-8 string, and up to 23 bytes of it live inline. For building large text or binary data, use `std.bytes.Bytes`. There's no `String`, `&str` or `Substring`; a view of part of a string is `view str`. See [Text and bytes](text-bytes).

## Known bugs

Bugs in the current release, with workarounds, are on the [Releases](releases#known-bugs) page.

## Smaller gaps

- **No block comments.** `/* */` is a syntax error; use `//` and `///`.
- **No default arguments.** Use an options struct with defaulted fields and pass `.{ ... }`.
- **No guaranteed tail calls.** Write `loop` with `continue(...)` for state machines.
- **No positional rest in patterns.** `.Note { score, .. }` works, but `Pt(a, ..)` doesn't; write `Pt(a, _)`.
- **`region` and `recur` are reserved.** Write `r#region` to use them as names.
- **`try` catches one failure type.** For more, use an `Option` target or match in `catch`.
- **`Map` isn't safe for hostile keys.** Use `std.SecureMap`. See [Defaults](defaults#maps).
- **Windows support is experimental**, and Intel Macs are a cross-compile target only.

## Traps you'll hit early

| You see | Do |
|---|---|
| `untyped_literal` | Annotate the binding, or write `5u64` |
| `unbound_name` on `Some(x)` | Write `.Some(x)` and `.None` with the leading dot |
| `moved_read_param` | The parameter borrows. Take it with `move`, or clone it |
| `service_wiring` | A helper calls a service it didn't list. Add it to `needs`; `provide` at `main` or in a test |
| `convention_mismatch` | You wrote `move` or `mut` at a call the function only reads, or left it off where it's needed |
| `duplicate_definition` on a test | A test's name matches a function's. Describe the behavior instead |
| Exit status 2 from `blood test` | No test matched, or you're outside a project |

[Diagnostics](diagnostics) lists every code with its fix, and `blood guide traps` prints this page's source offline.
