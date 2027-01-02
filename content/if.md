---
title: if and else
description: An if has the value of the branch that runs. Blood has no ternary operator, and if does its job.
---

The value of an `if` is the last expression of the branch that runs:

```blood
pub fn sign(x: i64) -> str {
    if x < 0 { "negative" } else if x == 0 { "zero" } else { "positive" }
}

test "if" {
    assert sign(-3) == "negative"
    let n: i64 = 7
    let label = if n % 2 == 0 { "even" } else { "odd" }
    assert label == "odd" && sign(n) == "positive"
}
```

The braces are required, and parentheses around the condition are optional. Blood has no `cond ? a : b`. The compiler refuses it and suggests `if cond { a } else { b }`.

The condition has to be a `bool`. `if n { ... }` with a number is refused with `type_mismatch`. Compare it instead: `if n != 0`.

## Testing a pattern

To test a value against a pattern, write [`is`](patterns#is) in the condition. The names the pattern binds exist inside the branch:

```blood
pub fn double_or_zero(x: Option<u64>) -> u64 {
    if x is .Some(v) && v < 1000 { v * 2 } else { 0 }
}

test "if is" {
    assert double_or_zero(.Some(4)) == 8
    assert double_or_zero(.None) == 0
}
```

Rust's `if let .Some(v) = x` is a syntax error, and the message tells you to write `is`.

## Branches must agree

Every branch of an `if` or `match` has to have the same type. An `if` without `else` has the type `()`, so it can't be the last line of a function that returns a number. The compiler refuses this with `type_mismatch`:

```blood refused=type_mismatch
pub fn bonus(score: u64) -> u64 {
    if score > 90 { 10 }
}
```

Add `else { 0 }`, or `return 10` from inside the branch and give the function a last line of its own.

An `if` without `else` is fine as a statement, where nothing uses its value:

```blood
test "if as a statement" {
    let total: u64 = 5
    if total > 3 { total = 3 }
    assert total == 3
}
```

When a closure call sits in the condition, wrap it in parentheses: `if (xs.any { x => x > 0 }) { ... }`. Without them, the parser takes the closure's `{` for the start of the branch ([closures in conditions](control-flow#closures-in-conditions)).
