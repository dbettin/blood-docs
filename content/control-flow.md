---
title: Control flow
description: In Blood, if, match and loop are expressions. You can put any of them on the right of let.
---

In Blood, `if`, `match`, `loop` and `try ... catch` are expressions, so you can put any of them on the right of `let`. A plain `{ }` block is one too, and its value is its last expression. A function body is a block, which is why most functions end without `return`:

```blood
pub fn size(n: u64) -> str {
    let label = match n {
        0 => "none"
        1 | 2 => "few"
        _ => "many"
    }
    label
}

test "everything gives a value" {
    let area = {
        let w: u64 = 3
        let h: u64 = 4
        w * h
    }
    assert area == 12

    let parity = if area % 2 == 0 { "even" } else { "odd" }
    assert parity == "even" && size(2) == "few"

    let i: u64 = 0
    let first_square = loop {
        i += 1
        if i * i > 50 { break i }
    }
    assert first_square == 8

    let empty: Vec<u64> = []
    let top = try { empty.pop()? } catch { NotFound { .. } => 0 }
    assert top == 0
}
```

`break i` ends the loop and makes `i` its value. A bare `break` makes it `()`, and a `while` loop or an assignment is always `()`. A `;` after the last expression changes nothing: `{ 5u64; }` is still a `u64`.

## What each form gives

| Form | Its value | More |
|---|---|---|
| `{ a; b }` | `b`, the last expression | |
| `if c { a } else { b }` | `a` or `b`, whichever branch runs | [if and else](if) |
| `if c { a }` | `()` | [if and else](if) |
| `match x { p => a, ... }` | The arm that runs | [match and patterns](patterns) |
| `x is .Some(v)` | A `bool` | [is](patterns#is) |
| `while c { ... }` | `()` | [while](while) |
| `loop { ... break v ... }` | `v` | [loop](loop) |
| `for x in xs { ... }` | `()` | [for](for) |
| `for x in xs { ... break v ... } else { d }` | `v`, or `d` when the loop ends without `break` | [for](for#a-value-from-for) |
| `[e for x in xs if c]` | A new `Vec`, or a `Set` if you ask for one | [Comprehensions](comprehensions) |
| `try { ... } catch { ... }` | The body's value, or the value of the arm that handles the failure | [Errors](errors#try-and-catch) |
| `a ?? b` | `a`, or `b` when `a` fails or is `.None` | [Errors](errors#fallbacks-with) |
| `all { a, b }` | Both results, as a tuple | [Tasks](structured-concurrency#all) |
| `return`, `fail`, `break`, `continue` | None. They leave before anything needs a value | [Early return](early-return) |

[`defer` and `errdefer`](defer) run cleanup code when a block ends.

## Closures in conditions

When a closure call sits in an `if`, `while`, `for` or `match` header, wrap it in parentheses. Otherwise the parser takes the closure's `{` for the start of the body:

```blood
test "a closure in an if" {
    let xs: Vec<i64> = [-2, 5]
    let has_positive = if (xs.any { x => x > 0 }) { "yes" } else { "no" }
    assert has_positive == "yes"
}
```

Blood has no `goto`, no labeled loops and no `do ... while`. To leave two loops at once, [put them in a function and `return`](break-continue#leaving-nested-loops).
