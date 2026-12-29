---
title: Pattern matching
description: The compiler refuses a match that misses a case.
---

## match

`match` tries its arms from the top and runs the first one whose pattern fits. Every possible value needs an arm. A `_` arm catches whatever the earlier arms leave.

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

`match` is an expression: you can return its value or bind it with `let`. In a pattern, `{ w, h }` binds fields by name; `{ a, .. }` binds `a` and skips the other fields.

That holds even if a constant has the same name. `{ LIMIT }` makes a new local called `LIMIT` and matches anything. To compare the field with the constant, write `{ LIMIT: LIMIT }`. Before 0.0.26 the short form compared, and nothing warns you about the change.

A guard is the `if ...` after a pattern, and it can only read. If a guard assigns, moves, fails or calls a function that has `needs`, the compiler refuses it with `invalid_pattern_guard`.

Patterns can be variants, literals, constants, tuples, nested patterns and alternatives joined with `|`. Blood has no range or slice patterns. Use a guard for those, as in `.Circle(r) if r == 0`.

## is

`x is pattern` tests one pattern and returns a `bool`. When it's true, the names the pattern binds are in scope:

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

Put `is` on the left of `&&` if you want to use its bindings on the right side, as `v < 1000` does. After `!(x is .Some(v)) ||` you can use `v` too, because the right side runs only when the pattern matched. Prefer `if x is ...` to a two-arm `match` that returns a `bool`.

`while` takes a pattern too. On an empty stack, `stack.pop()` fails with `NotFound`. `try` turns that failure into a `Result`, and `.ok()` turns the `Result` into an `Option`:

```blood
test "while is" {
    let stack: Vec<u64> = [1, 2, 3]
    let total: u64 = 0
    while (try stack.pop()).ok() is .Some(x) { total += x }
    assert total == 6
}
```

A pattern that binds a view of a number, `bool` or `()` binds a plain copy instead, so the borrow ends at the match ([views of numbers and bools](ownership#views-of-numbers-and-bools)):

```blood
pub fn bump(mut counts: Map<str, u64>, word: str) {
    if counts.get_view(word) is .Some(n) {
        counts.insert(word.clone(), n + 1)
    } else {
        counts.insert(word.clone(), 1)
    }
}

test "is copies a scalar" {
    let counts: Map<str, u64> = Map.new()
    bump(mut counts, "a")
    bump(mut counts, "a")
    assert (counts.get_view("a") ?? 0u64) == 2
}
```

## let else

`let ... else` binds a pattern for the rest of the block. If the pattern doesn't fit, the `else` block runs instead. It has to leave with `return`, `break`, `continue` or `fail`:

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

## Matching owned values

A plain `match x` only borrows `x`. When the arms need to own the payloads, write `match move x`. If an `Option` holds a [linear](linear-types) value (one the compiler makes you consume exactly once), `if move x is .Some(v)` consumes it.

## Popping a recursive enum

An enum can hold itself directly, as `next: List` does here. But `match move` on such an enum copies the whole tail it moves out, so walking a list of N nodes this way makes about N²/2 allocations:

```blood
pub enum List { Empty, Node { value: u64, next: List } }

pub fn sum(move list: List) -> u64 {
    let total: u64 = 0
    let cur: List = move list
    loop {
        match move cur {
            .Node { value, next } => { total += value; cur = move next }
            .Empty => break
        }
    }
    total
}
#>
#> fn build(n: u64) -> List {
#>     let l: List = .Empty
#>     for i in 0u64..n { l = .Node { value: i, next: move l } }
#>     l
#> }
#>
#> fn allocs_to_sum(n: u64) -> u64 {
#>     let l = build(n)
#>     let before = std.perf.heap_allocs()
#>     assert sum(move l) == n * (n - 1) / 2
#>     std.perf.heap_allocs() - before
#> }

test "each step copies the rest of the list" {
    assert allocs_to_sum(100) == 4950
    assert allocs_to_sum(200) == 19900
}
```

To pop or move large tails, put the recursive field in a [`Box`](common-types#box) and take the value out with `.take()`. The same walk then allocates nothing:

```blood
pub enum List { Empty, Node { value: u64, next: Box<List> } }

pub fn sum(move list: List) -> u64 {
    let total: u64 = 0
    let cur: List = move list
    loop {
        match move cur {
            .Node { value, next } => { total += value; cur = next.take() }
            .Empty => break
        }
    }
    total
}
#>
#> fn build(n: u64) -> List {
#>     let l: List = .Empty
#>     for i in 0u64..n { l = .Node { value: i, next: Box.new(move l) } }
#>     l
#> }

test "a boxed tail moves without copying" {
    let l = build(200)
    let before = std.perf.heap_allocs()
    assert sum(move l) == 19900
    assert std.perf.heap_allocs() == before
}
```

A `Vec` of nodes that refer to each other by index also avoids the copies.

## Cloning out of a generic view

In a generic function, you can't clone a value you reached through `get_view`. The checker refuses `p.1.clone()` here with `view_escapes` and `moved_read_param`, even though the same code compiles for a concrete type such as `str`:

```blood refused=view_escapes,moved_read_param
pub fn second<T: std.Clone>(pairs: Vec<(u64, T)>, i: u64) -> Option<T> {
    match pairs.get_view(i) {
        .Some(p) => .Some(p.1.clone())
        .None => .None
    }
}
```

Call `get_cloned` instead. It returns an owned copy of the element, or `None` past the end, and you take it apart with a pattern. Indexing after a bounds check works too:

```blood
pub fn second<T: std.Clone>(pairs: Vec<(u64, T)>, i: u64) -> Option<T> {
    match pairs.get_cloned(i) {
        .Some((_, v)) => .Some(v)
        .None => .None
    }
}

pub fn second_at<T: std.Clone>(pairs: Vec<(u64, T)>, i: u64) -> Option<T> {
    if i < pairs.len() { .Some(pairs[i].1.clone()) } else { .None }
}

test "owned copies from a generic Vec" {
    let pairs: Vec<(u64, str)> = [(1, "a"), (2, "b")]
    assert second(pairs, 1) == .Some("b")
    assert second(pairs, 5) == .None
    assert second_at(pairs, 0) == .Some("a")
}
```

## Derive instead of matching by hand

Two `match` statements you write yourself over the same enum can drift apart. Comparison, hashing, printing and encoding are mechanical, so [`@derive`](derive) them instead.
