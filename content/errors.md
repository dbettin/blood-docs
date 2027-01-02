---
title: Errors
description: A function lists the errors it can raise. Each caller has to handle them or list them in its own signature.
---

Blood has two kinds of error. A **failure** is something your program should expect and handle, like a missing file.

A **trap** stops the program. An index out of range is a bug, and it traps.

A failure is an ordinary value, a struct or an enum, that a function raises with `fail`. Its signature lists the types it can raise in `fails`, and the compiler checks that every caller deals with them:

<figure class="ov" aria-label="A failure is raised with fail, passed up with a question mark, and handled with catch. If nobody catches it, the program exits with status 1.">
<ol class="ov-steps"><li><b>Raise</b><code>fail .Empty</code><span><code>digit</code> stops and returns the error</span></li><li><b>Pass up</b><code>digit(s)?</code><span>Each caller passes it on, or handles it</span></li><li><b>Handle</b><code>.Empty =&gt; "empty"</code><span>A <code>catch</code> arm turns it into a value</span></li><li class="end"><b>Or exit</b><span>If it reaches the top, the program prints it and exits with 1</span></li></ol>
</figure>

| You write | What happens to a failure | Use it when |
|---|---|---|
| `f()?` | Passed up to your caller | Your caller should decide |
| `f() ?? fallback` | Replaced by `fallback` | Any failure means "use the default" |
| `try { .. } catch { .. }` | Handled per error type or variant | Each error needs its own answer |
| `f() catch { .. }` | The same, for one call | One call, short arms |
| `try f()` | Turned into a `Result` or `Option` value | You want to store or return the outcome |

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

`?` also works on a `Result` value:

- In a function that returns a `Result` with the same error type, it returns the `.Err(e)` early.
- In a function with a `fails` list, it raises `e` as a failure.

On an `Option`, `?` only works in a function that returns an `Option`, and it returns `.None`.

```blood
pub struct Bad {}

pub fn half(r: Result<u64, Bad>) -> u64 fails { Bad } { r? / 2 }

pub fn twice(r: Result<u64, Bad>) -> Result<u64, Bad> { .Ok(r? * 2) }

test "question mark on a Result" {
    assert half(.Ok(8))? == 4
    assert (half(.Err(Bad {})) ?? 0) == 0
    assert twice(.Ok(3)) is .Ok(6)
}
```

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

A `catch` must cover every failure the `try` block can raise. For an enum error, that means naming each variant. You can join patterns with `|`, even across error types.

To handle only some of them, end with `_ => ?` to pass the rest on, or with `_ => value` to replace them.

An arm can have a guard, `if` followed by a condition. The guard must only read values. It can't assign, `move`, fail or call a function with `needs` (`invalid_pattern_guard`):

```blood
pub enum ParseError {
    Empty
    Bad(u8)
}

pub fn digit(s: str) -> u64 fails { ParseError } {
    if s.is_empty() { fail .Empty }
    let c = s.byte(0)
    if c < '0' || c > '9' { fail .Bad(c) }
    (c - '0').to_u64()
}

pub fn kind(s: str) -> str {
    try { "digit ${digit(s)?}" } catch {
        ParseError.Bad(c) if c >= 'a' && c <= 'z' => "lowercase"
        ParseError.Bad(_) => "other"
        ParseError.Empty => "empty"
    }
}

test "catch with a guard" {
    assert kind("7") == "digit 7"
    assert kind("q") == "lowercase"
    assert kind("Q") == "other"
}
```

A last arm `e => ...` catches whatever the earlier arms didn't. If what's left is a single type that has `Show`, you can print it with `"$e"`. If several types are left, all you can do with `e` is `fail e` again.

> [!TIP]
> The linter warns when a catch-all throws an error away silently (`SilentCatch`, `EmptyCatchSwallow`). Name the errors you expect and pass the rest on.

### catch after one call

For a single call, write `catch` straight after it. Separate short arms with commas. The `catch` has to start on the same line as the call, or Blood reads it as a new statement:

```blood
pub enum ParseError {
    Empty
    Bad(u8)
}

pub fn digit(s: str) -> u64 fails { ParseError } {
    if s.is_empty() { fail .Empty }
    let c = s.byte(0)
    if c < '0' || c > '9' { fail .Bad(c) }
    (c - '0').to_u64()
}

pub fn digit_or(s: str) -> u64 {
    digit(s) catch { ParseError.Empty => 0, ParseError.Bad(_) => 99 }
}

test "postfix catch" {
    assert digit_or("4") == 4
    assert digit_or("") == 0
    assert digit_or("x") == 99
}
```

A postfix `catch` covers its whole operand, arguments included. In `small(digit(s)?) catch { ... }`, a failure of `digit(s)?` lands in the same `catch` as a failure of `small`. To catch only the outer call, bind the arguments first:

```blood
#> pub enum ParseError {
#>     Empty
#>     Bad(u8)
#> }
#>
#> pub fn digit(s: str) -> u64 fails { ParseError } {
#>     if s.is_empty() { fail .Empty }
#>     let c = s.byte(0)
#>     if c < '0' || c > '9' { fail .Bad(c) }
#>     (c - '0').to_u64()
#> }
pub struct TooBig {}

pub fn small(n: u64) -> u64 fails { TooBig } {
    if n > 5 { fail TooBig {} }
    n
}

pub fn both(s: str) -> u64 {
    small(digit(s)?) catch { _ => 0 }       // catches TooBig and ParseError
}

pub fn outer_only(s: str) -> u64 fails { ParseError } {
    let d = digit(s)?                       // ParseError goes to the caller
    small(d) catch { TooBig {} => 5 }
}

test "catch covers the arguments" {
    assert both("8") == 0
    assert both("x") == 0
    assert outer_only("8")? == 5
    assert (try outer_only("x")).is_err()
}
```

For the same reason, `small(digit(s)?) catch { TooBig {} => 5 }` is refused with `non_exhaustive_match`, because the `catch` must also handle `ParseError`, or pass it on with `_ => ?`.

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

`std.os.Fd` is [linear](linear-types), which means the compiler makes you close it exactly once on every path. Here the `defer` does that.

If the cleanup itself can fail, write `defer close(move fd)?`. On a normal exit that passes the close failure up. If the block is already failing, the first failure wins.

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
| `use_after_free`, `double_free` | A run-time [ownership](ownership) check failed |

Traps skip `defer`. Anything that can happen when the program is used correctly should be a failure instead.

## When the checker refuses

| Error | What happened | Fix |
|---|---|---|
| `unhandled_failure` | A call can fail, and the function neither handles it nor lists it in `fails` | Add `?` and the type to `fails`, or handle it with `??` or `catch` |
| `invalid_error_type` | `fails` names something that isn't a struct or enum, such as `str` | Declare a struct or enum for the error |
| `unreachable_catch_arm` | An arm can never match, often a `_ =>` after arms that cover everything | Delete the arm |
| `invalid_pattern_guard` | A guard changes something or calls a function with `needs` | Move that work into the arm's body |
| `jump_out_of_defer` | A `defer` uses `?` or `return` | Handle the failure inside the `defer` |

Coming from a language that throws strings, you might write this:

```blood refused=invalid_error_type
pub fn port(s: str) -> u64 fails { str } {
    fail "not a port"
}
```
