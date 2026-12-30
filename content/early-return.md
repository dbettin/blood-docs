---
title: Early return
description: A function returns its last expression. return, fail, ? and let else leave it sooner.
---

A function gives back its last expression, so `return` is only for leaving early:

```blood
pub fn grade(score: u64) -> str {
    if score > 100 { return "invalid" }
    if score >= 90 { "A" } else { "B or lower" }
}

test "return early" {
    assert grade(120) == "invalid"
    assert grade(95) == "A"
}
```

A bare `return` gives `()`, for a function with no return type.

| You write | It leaves the function | Used for |
|---|---|---|
| `return v` | With `v` | Any early exit |
| `fail E { .. }` | With the failure `E`, which the caller has to handle | [Errors](errors#declare-what-can-fail) |
| `f()?` | With `f`'s failure, if it failed | [Passing failures up](errors#passing-failures-up-with) |
| `let .Some(v) = o else { return 0 }` | Through the `else`, when the pattern doesn't fit | [let else](patterns#let-else) |

## Exits inside expressions

`return`, `fail`, `break` and `continue` can stand where a value goes, because they leave before anything needs the value:

```blood
pub fn double(o: Option<u64>) -> u64 {
    let n = o ?? return 0
    n * 2
}

pub fn first_word(text: str) -> str fails { NotFound } {
    let words = text.split(" ")
    let word = match words.get_cloned(0) {
        .Some(w) if w != "" => w
        _ => fail NotFound {}
    }
    word
}

test "exits inside expressions" {
    assert double(.None) == 0 && double(.Some(4)) == 8
    assert (first_word("hi there") ?? "") == "hi"
    assert (first_word("") ?? "none") == "none"
}
```

## let else

`let else` binds a name for the rest of the block, or leaves when the pattern doesn't fit. It keeps the main path of a function at one indent:

```blood
pub fn value_of(line: str) -> str {
    let .Some(eq) = (try line.find("=")).ok() else { return "" }
    line[eq + 1..].clone()
}

test "let else" {
    assert value_of("name=ada") == "ada"
    assert value_of("junk") == ""
}
```

The `else` block has to leave with `return`, `break`, `continue` or `fail`.

## return inside a closure

A closure is a function of its own. `return` inside one ends that call of the closure, and the function around it keeps going. Here the closure skips the 5, and `for_each` goes on to the next item:

```blood
pub fn sum_small(xs: Vec<u64>) -> u64 {
    let total: u64 = 0
    xs.for_each { x =>
        if x > 3 { return }
        total += x
    }
    total
}

test "return inside a closure" {
    let xs: Vec<u64> = [1, 5, 2]
    assert sum_small(xs) == 3
}
```

To leave the outer function from inside a loop, use a `for` loop instead of `for_each`.

Cleanup that has to run however the function leaves goes in a [`defer`](defer).
