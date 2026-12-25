---
title: Pattern matching
description: The compiler refuses a match that misses a case.
---

## match

`match` tries its arms from the top and runs the first one whose pattern fits. Every possible value needs an arm somewhere, and `_` catches whatever the earlier arms leave.

```blood
pub enum Shape {
    Circle { r: u64 }
    Rect { w: u64, h: u64 }
    Empty
}

pub fn label(s: Shape) -> str {
    match s {
        .Circle(r) if r == 0 => "dot"
        .Circle(_) => "circle"
        .Rect { w, h } if w == h => "square"
        .Rect { .. } => "rectangle"
        .Empty => "nothing"
    }
}

test "match" {
    assert label(.Circle(0)) == "dot"
    assert label(.Rect { w: 2, h: 2 }) == "square"
    assert label(.Rect { w: 2, h: 3 }) == "rectangle"
}
```

`match` is an expression, so its value can be returned or bound. `{ w, h }` binds fields by name, and `{ a, .. }` skips the rest.

A guard (`if ...` after the pattern) can only read. Assigning, moving, calling a function that `needs` a service or failing in a guard is refused with `invalid_pattern_guard`.

Patterns can be variants, literals, constants, tuples, nested patterns and alternatives joined with `|`. There are no range or slice patterns, so use a guard for those.

## is

`is` tests one pattern and gives a `bool`. When it's true, its bindings are in scope:

```blood
pub fn double_or_zero(x: Option<u64>) -> u64 {
    if x is .Some(v) && v < 1000 { v * 2 } else { 0 }
}

pub enum Dir { Left, Right, Up, Down }

pub fn horizontal(d: Dir) -> bool { d is .Left | .Right }

test "is" {
    assert double_or_zero(.Some(4)) == 8
    assert double_or_zero(.Some(4000)) == 0
    assert horizontal(.Left) && !horizontal(.Up)
}
```

Keep `is` on the left of `&&` so its bindings reach the right side. Prefer `if x is ...` to a two-arm `match` that returns a `bool`.

`while` takes a pattern too. Here `try stack.pop()` turns the `NotFound` failure of an empty stack into a `Result`, and `.ok()` makes that an `Option`:

```blood
test "while is" {
    let stack: Vec<u64> = [1, 2, 3]
    let total: u64 = 0
    while (try stack.pop()).ok() is .Some(x) { total += x }
    assert total == 6
}
```

## let else

When the code can only go on if a pattern fits, `let ... else` binds it and makes the other case leave:

```blood
pub fn port(text: str) -> u64 {
    let .Some(colon) = (try text.find(":")).ok() else { return 80 }
    std.num.parse_u64(text[colon + 1..]) ?? 80
}

test "let else" {
    assert port("example.com:8080") == 8080
    assert port("example.com") == 80
}
```

The `else` block must leave with `return`, `break`, `continue` or `fail`.

## Matching owned values

A plain `match x` only borrows `x`, so write `match move x` when the arms need to take ownership of the payloads. For an `Option` holding a [linear](linear-types) value, `if move x is .Some(v)` consumes it.

## Derive instead of matching by hand

Two `match` statements written by hand over the same enum can drift apart. When the code is mechanical, such as comparison, hashing, printing or encoding, [`@derive`](derive) it instead.
