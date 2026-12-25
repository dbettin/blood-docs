---
title: Errors
description: A function lists the errors it can raise, and the compiler makes every caller deal with them.
---

Some problems a program should expect and handle, such as a missing file, and Blood calls those **failures**. Others are bugs, such as an index out of range, and those are **traps**, which stop the program.

## Declare what can fail

`parse_small` can fail on an empty or malformed string and on a number over 100, so its signature names both error types in `fails`:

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

`fail .Empty` finds the type from the `fails` list, because only `ParseError` has a variant called `Empty`. An error type is any struct or enum that can be dropped.

If a function raises an error its `fails` list doesn't name, the checker refuses it with `unhandled_failure`:

```blood refused=unhandled_failure
pub struct Oops {}

pub fn quiet() -> u64 {
    fail Oops {}
}
```

A test doesn't need a `fails` list, because the compiler infers one for it.

## Passing failures up with ?

`?` after a call passes any failure up to the caller, whose `fails` list must include it:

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

A `catch` must cover every failure the `try` block can raise, which for an enum error means naming each variant. You can join patterns with `|`, even across error types, and end with `_ => ?` to pass the rest on or `_ => value` to replace it.

A last arm `e => ...` catches whatever the earlier arms didn't. When that leaves a single type that has `Show`, you can print it with `"$e"`, but when it leaves several you can only `fail e` again.

> [!TIP]
> The linter warns when a catch-all throws an error away silently (`SilentCatch`, `EmptyCatchSwallow`). Name the errors you expect and pass the rest on.

### try without catch

`try f()` or `try { ... }` without a `catch` turns a call that fails with one error type into a `Result` value. When it can fail in several ways and you only care whether it worked, ask for an `Option`:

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

`std.num.parse_u64` can fail with `std.Malformed` or `std.Overflow`, so it can't become a single `Result`, and the `Option` form drops which one it was.

## main and exit codes

`main` returns `()` or a `u8` exit status. If a failure reaches the top uncaught, the program prints `blood failure:` and exits with 1, so catch it when you want your own message:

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

`defer` runs when the block exits by any route, including a failure, and `errdefer` runs only on failure.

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

`std.os.Fd` is [linear](linear-types), so the program must close it exactly once on every path, and `defer` makes sure it does. When the cleanup itself can fail, `defer close(move fd)?` passes that failure up on a normal exit, but if the block is already failing the first failure wins.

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

Traps skip `defer`, so if a situation can happen when the program is used correctly, make it a failure instead.
