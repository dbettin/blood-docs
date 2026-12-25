---
title: Control flow
description: if and loop return values, so you rarely declare a variable just to fill it in later.
---

## if

`if` is an expression, so the branch that runs gives its value:

```blood
pub fn sign(x: i64) -> str {
    if x < 0 { "negative" } else if x == 0 { "zero" } else { "positive" }
}

test "if" { assert sign(-3) == "negative" }
```

When a closure call sits in an `if`, `while`, `for` or `match` header, wrap it in parentheses: `if (xs.any { x => x > 0 }) { ... }`. Otherwise the parser can't tell the closure from the body.

## for

```blood
test "for loops" {
    let total: u64 = 0
    for i in 0..4 { total += i }        // 0, 1, 2, 3
    for i in 1..=3 { total += i }       // 1, 2, 3
    assert total == 12

    let names: Vec<str> = ["ada", "alan"]
    let letters: u64 = 0
    for n in names { letters += n.len() }   // borrows each item
    assert letters == 7

    let scores: Vec<u64> = [1, 2, 3]
    for s in mut scores { s *= 10 }         // edits each item in place
    assert scores[2] == 30
}
```

| Loop | Each item is |
|---|---|
| `for x in xs` | Borrowed |
| `for x in mut xs` | Borrowed mutably, so you edit `xs` in place |
| `for x in move xs` | Moved out, and `xs` is used up |

While `for x in mut xs` runs, the loop body can't touch `xs` through another path.

A `for` can have an `else`, which runs when the loop finishes without `break`:

```blood
pub fn find_first_even(xs: [u64]) -> Option<u64> {
    for x in xs {
        if x % 2 == 0 { return .Some(x) }
    } else {
        return .None
    }
    .None
}

test "for else" {
    let odd: [u64; 3] = [1, 3, 5]
    let mixed: [u64; 3] = [1, 4, 5]
    assert find_first_even(odd) is .None
    assert find_first_even(mixed) is .Some(4)
}
```

## while

```blood
test "while" {
    let n: u64 = 27
    let steps: u64 = 0
    while n != 1 {
        n = if n % 2 == 0 { n / 2 } else { 3 * n + 1 }
        steps += 1
    }
    assert steps == 111
}
```

## Loops that carry state

A `loop` can declare its own state, which `continue(...)` replaces with new values for the next pass. `break value` ends the loop with a result:

```blood
pub fn fib(n: u64) -> u64 {
    loop (i: u64 = 0, a: u64 = 0, b: u64 = 1) {
        if i == n { break a }
        continue(i + 1, b, a + b)
    }
}

test "stateful loop" {
    assert fib(10) == 55
    assert fib(90) == 2880067194370816120
}
```

Every path through a stateful loop must end in `continue(...)` with all the state, or in `break` or `return`. Blood doesn't guarantee tail calls, so write deep recursion as a loop like this.

A loop with no `break` and no `return` is refused as `infinite_loop_without_type`.

## Comprehensions

```blood
pub struct Entry { name: str, ok: bool }

test "comprehension" {
    let entries = [Entry { name: "a", ok: true }, Entry { name: "b", ok: false }]
    let names = [e.name.clone() for e in entries if e.ok]
    assert names.len() == 1 && names[0] == "a"
}
```

Each name needs `.clone()` because it belongs to the new list.

## break, continue, return

`break` and `return` on their own give `()`, and `break value` makes the value the loop's result. There are no labeled breaks, so to leave several loops at once, put them in a helper function and return from it.

## defer and errdefer

`defer` runs a cleanup when the block exits, however it exits: falling off the end, `return`, `?`, `fail`, `break` or `continue`. Deferred actions run in reverse order.

```blood
pub fn log_line(mut log: Vec<str>, s: str) { log.push(s.clone()) }

pub fn work(mut log: Vec<str>, fail_it: bool) -> u64 fails { NotFound } {
    log_line(mut log, "open")
    defer log_line(mut log, "close")
    errdefer log_line(mut log, "rollback")
    if fail_it { fail NotFound {} }
    7
}

test "defer and errdefer" {
    let log: Vec<str> = []
    assert (work(mut log, false) ?? 0) == 7
    assert log.len() == 2 && log[1] == "close"

    let log2: Vec<str> = []
    assert (work(mut log2, true) ?? 0) == 0
    assert log2[1] == "rollback" && log2[2] == "close"
}
```

`errdefer` runs only when the block fails, and it can't fail itself. A trap stops the program, so deferred actions don't run at all in that case. Cleanup comes up again in [Errors](errors#cleanup), and [Linear types](linear-types) covers values that must be consumed.
