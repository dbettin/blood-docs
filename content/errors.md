---
title: Errors
description: A function lists the errors it can raise. Each caller has to handle them or list them in its own signature.
---

Blood has two kinds of error. A **failure** is something your program should expect and handle, like a missing file. A **trap** stops the program. An index out of range is a bug, and it traps.

## Declare what can fail

`parse_small` fails with a `ParseError` on an empty or malformed string and with `TooBig` on a number over 100. Its signature names both types in `fails`:

```blood
@derive(Show)
pub struct TooBig { n: u64 }

pub enum ParseError {
    Empty
    BadDigit { at: u64 }
}

pub fn parse_small(s: str) -> u64 fails { ParseError, TooBig } {
    if s.is_empty() { fail .Empty }
    let n: u64 = 0
    for i in 0..s.len() {
        let c = s.byte(i)
        if c < '0' || c > '9' { fail .BadDigit { at: i } }
        n = n * 10 + (c - '0').to_u64()
    }
    if n > 100 { fail TooBig { n } }
    n
}

test "parse_small accepts digits only" {
    assert parse_small("42")? == 42
    assert (parse_small("x") ?? 0) == 0
}
```

In `fail .Empty` you can leave out the type name. The compiler finds it in the `fails` list, because only `ParseError` has a variant called `Empty`. Any struct or enum that can be dropped can be an error type.

If a function raises an error its `fails` list doesn't name, the checker refuses it with `unhandled_failure`:

```blood refused=unhandled_failure
pub struct Oops {}

pub fn quiet() -> u64 {
    fail Oops {}
}
```

A test doesn't need a `fails` list, because the compiler infers one for it.

## Passing failures up with ?

Writing `?` after a call passes any failure from it up to your function's caller. Your function's `fails` list has to include those errors:

```blood
pub fn read_port(text: str) -> u64 fails { std.Malformed, std.Overflow } {
    std.num.parse_u64(text.trim())?
}

test "question mark" {
    assert read_port(" 8080 ")? == 8080
}
```

On an `Option` or `Result` value, `?` returns `.None` or `.Err(e)` early when the function returns the same kind of value.

## Fallbacks with ??

`??` replaces a failure, or a `.None`, with a fallback:

```blood
test "double question mark" {
    assert (std.num.parse_u64("12") ?? 0) == 12
    assert (std.num.parse_u64("twelve") ?? 0) == 0
    let missing: Option<u64> = .None
    assert (missing ?? 7) == 7
}
```

`??` binds loosely and groups to the right: `a ?? b ?? c` is `a ?? (b ?? c)`. Wrap it in parentheses when you compare the result.

## try and catch

```blood
pub enum ParseError {
    Empty
    BadDigit { at: u64 }
}

pub fn digit(s: str) -> u64 fails { ParseError } {
    if s.is_empty() { fail .Empty }
    let c = s.byte(0)
    if c < '0' || c > '9' { fail .BadDigit { at: 0 } }
    (c - '0').to_u64()
}

pub fn describe(s: str) -> str {
    try {
        let d = digit(s)?
        "digit $d"
    } catch {
        ParseError.Empty => "empty"
        ParseError.BadDigit { at } => "bad digit at $at"
    }
}

test "try catch" {
    assert describe("7") == "digit 7"
    assert describe("") == "empty"
    assert describe("x") == "bad digit at 0"
}
```

A `catch` must cover every failure the `try` block can raise. For an enum error, that means naming each variant. You can join patterns with `|`, even across error types. To handle only some of them, end with `_ => ?` to pass the rest on, or with `_ => value` to replace them.

A last arm `e => ...` catches whatever the earlier arms didn't. If what's left is a single type that has `Show`, you can print it with `"$e"`. If several types are left, all you can do with `e` is `fail e` again.

> [!TIP]
> The linter warns when a catch-all throws an error away silently (`SilentCatch`, `EmptyCatchSwallow`). Name the errors you expect and pass the rest on.

### try without catch

`try f()` or `try { ... }` without a `catch` turns a call that fails with one error type into a `Result` value. When the call can fail in several ways and you only care whether it worked, declare the result as an `Option`:

```blood
pub struct Empty {}

pub fn first(xs: [u64]) -> u64 fails { Empty } {
    if xs.len() == 0 { fail Empty {} }
    xs[0]
}

test "try to a value" {
    let none: Vec<u64> = []
    let r = try first(none)
    assert r.is_err()
    let parsed: Option<u64> = try std.num.parse_u64("5")
    assert parsed is .Some(5)
}
```

Because `std.num.parse_u64` can fail with either `std.Malformed` or `std.Overflow`, it can't become a single `Result`. The `Option` form only tells you whether it worked.

## main and exit codes

`main` returns `()` or a `u8` exit status. If a failure reaches the top uncaught, the program prints `blood failure:` and exits with 1. To print your own message instead, catch the failure in `main`:

```blood
@derive(Show)
pub struct ConfigMissing { path: str }

pub fn load() -> str fails { ConfigMissing } {
    fail ConfigMissing { path: "app.toml" }
}

pub fn main() -> u8 needs { std.sys.Stdio } {
    try {
        let _ = load()?
        0
    } catch {
        e => {
            std.sys.Stdio.eprintln("app: $e")
            1
        }
    }
}
```

## Cleanup

A `defer` runs however the block exits, failure included. An `errdefer` runs only on failure.

```blood
pub fn write_line(path: str, line: str) needs { std.sys.Fs } fails { std.sys.IoError } {
    let fd: std.os.Fd = std.sys.Fs.open(path, std.sys.OpenHow.Truncate)?
    defer std.sys.Fs.close_quiet(move fd)
    std.sys.Fs.write_all(fd, line)?
}

test "write a line" {
    provide { std.sys.MemFs } {
        write_line("out.txt", "hello")?
        assert std.sys.Fs.read_text("out.txt")? == "hello"
    }
}
```

`std.os.Fd` is [linear](linear-types), which means the compiler makes you close it exactly once on every path. Here the `defer` does that. If the cleanup itself can fail, write `defer close(move fd)?`. On a normal exit that passes the close failure up; if the block is already failing, the first failure wins.

Code inside a `defer` can't jump out with `?` or `return` (`jump_out_of_defer`).

## Traps

When a trap fires, `blood test` prints `blood trap: <code>` and a built program exits with status 101.

| Trap | Cause |
|---|---|
| `integer_overflow` | `+ - *` went past the type's range |
| `division_by_zero` | `/` or `%` by zero |
| `shift_out_of_bounds` | Shifting by the type's width or more |
| `bounds_check` | `v[i]` with `i` out of range |
| `utf8_boundary` | Slicing text inside a character |
| `requires_violation`, `ensures_violation` | A contract failed |
| `assertion_failed` | An `assert` was false outside a test |
| `step_budget_exceeded`, `heap_budget_exceeded`, `buffer_copy_budget_exceeded` | A `@budget` was broken |
| `empty_read`, `use_after_free`, `double_free`, `change_under_view` | A run-time [ownership](ownership) check failed |

Traps skip `defer`. Anything that can happen when the program is used correctly should be a failure instead.
