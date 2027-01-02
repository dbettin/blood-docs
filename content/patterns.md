---
title: Pattern matching
description: Patterns test a value and take it apart in match, is, let else, let and for. The compiler refuses a match that misses a case.
---

A pattern describes the shape of a value. Blood checks a value against it and pulls out the parts it names. The compiler makes sure a `match` covers every case.

## Where patterns go

You can use a pattern in any of these places. [Kinds of pattern](#kinds-of-pattern) says which ones each place takes.

| Where | Looks like | Can it miss? |
|---|---|---|
| [`match`](#match) | `match s { .Dot => 0, .Circle(r) => r }` | Yes, but the arms together must cover every value |
| [`is`](#is) | `if o is .Some(v) { v } else { 0 }` | Yes, then it's `false` |
| [`while`](#while-is) | `while (try stack.pop()).ok() is .Some(x) { .. }` | Yes, the loop stops |
| [`let else`](#let-else) | `let .Some(v) = o else { return 0 }` | Yes, the `else` runs |
| [`let assert`](#let-assert) | `let assert .Some(v) = o` | Yes, the program stops |
| [`let` and `for`](#patterns-in-let-and-for) | `let (a, b) = pair`, `for (k, v) in pairs` | No |
| [Comprehensions](comprehensions) | `[v for o in xs if o is .Some(v)]` | The `if` can, the `for` pattern can't |
| [`catch`](errors#try-and-catch) | `catch { NotFound { .. } => 0 }` | Yes, but the arms must cover every failure |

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

`match` is an expression: you can return its value or bind it with `let`, the same as [`if`, `loop` and `try ... catch`](control-flow#what-each-form-gives).

## Kinds of pattern

A pattern can test the value, take it apart into names, or both. Not every place takes every kind:

- `match` and `let else` take every kind below.
- `is` and `while` take all but a tuple or a struct. Those still work inside a variant, as in `o is .Some((1, _))`.
- A plain `let` or `for` takes only patterns that can't miss.

### Wildcards and names

`_` matches anything and binds nothing. A plain name such as `n` also matches anything, and binds the value to `n` for the arm. Write `_` for a part you don't use.

### Literals

Integers, negative numbers included, character literals, `true` and `false`, and `str` literals all work as patterns. Floats don't: `1.0 =>` is refused with `unsupported_pattern`. Compare a float in a guard instead.

```blood
pub fn kind(c: u8) -> str {
    match c {
        ',' | ';' => "separator"
        '0' => "zero"
        _ => "other"
    }
}

pub fn sign_word(n: i64) -> str {
    match n {
        -1 => "minus one"
        0 => "zero"
        _ => "other"
    }
}

pub fn answer(word: str) -> bool {
    match word {
        "y" | "yes" => true
        _ => false
    }
}

test "literal patterns" {
    assert kind(';') == "separator" && kind('0') == "zero"
    assert sign_word(-1) == "minus one"
    assert answer("yes") && !answer("no")
}
```

### Constants

A `const` name in a pattern compares against the constant's value, as `LIMIT =>` does here. Inside braces, a short field name binds instead of comparing ([Struct and variant fields](#struct-and-variant-fields)).

```blood
pub const LIMIT: u64 = 10

pub fn at_limit(n: u64) -> bool {
    match n {
        LIMIT => true
        _ => false
    }
}

test "const patterns" { assert at_limit(10) && !at_limit(9) }
```

### Variants

`.Empty` matches a variant with no data. The leading dot means "a variant of the type being matched", and the full path `Shape.Empty` works too.

A variant with data takes a pattern for each part. You can write them by position, `.Circle(r)`, even when the variant names its fields, or by name, `.Rect { w, h }`.

### Struct and variant fields

Inside braces, each field takes one of these:

| Pattern | What it does |
|---|---|
| `w` | Binds the field `w` to a name `w` |
| `w: width` | Binds the field `w` to `width` instead |
| `w: 2` | Matches only when the field is 2 |
| `..` | Skips the fields you don't name |

A struct takes the same patterns in `match` and `let`, written with its type name, as in `Size { w, .. }`.

```blood
pub enum Shape {
    Circle { r: u64 }
    Rect { w: u64, h: u64 }
    Empty
}

pub struct Size { w: u64, h: u64 }

pub fn describe(s: Shape) -> str {
    match s {
        .Rect { w: 0, .. } => "flat"
        .Rect { w: width, h } => "${width}x$h"
        .Circle(r) => "r=$r"
        Shape.Empty => "empty"
    }
}

pub fn is_square(s: Size) -> bool {
    let Size { w, h } = s
    w == h
}

test "field patterns" {
    assert describe(.Rect { w: 0, h: 5 }) == "flat"
    assert describe(.Rect { w: 3, h: 4 }) == "3x4"
    assert describe(.Circle { r: 2 }) == "r=2"
    assert is_square(Size { w: 2, h: 2 })
}
```

A short field name binds even if a constant has the same name. `{ LIMIT }` makes a new local called `LIMIT` and matches anything. To compare the field with the constant, write `{ LIMIT: LIMIT }`.

Before 0.0.26 the short form compared, and nothing warns you about the change. If older code writes `{ LIMIT }` to mean a comparison, change it to `{ LIMIT: LIMIT }`.

### Tuples

`(a, b)` takes a tuple apart, and `_` skips a slot. A tuple pattern has to list every slot: `(a, ..)` is a syntax error. To match on two values at once, put them in a tuple, as in `match (a, b) { (.Some(x), .Some(y)) => x + y, _ => 0 }`.

### Nested patterns

Any pattern can sit inside another. `.Some(.Some(3))` checks both `Option`s and the number inside, and `Outer { inner: Size { w, h } }` reaches two structs down.

### Alternatives

`|` joins patterns, and the arm runs if any of them fits. When the alternatives bind names, each one must bind the same names with the same types, as in `.Circle(n) | .Square(n)`.

### Guards

A guard is the `if ...` after a pattern in a `match` arm, as in `.Rect { w, h } if w == h`. The arm runs only if the pattern fits and the guard is true.

A guard can only read. If it assigns, moves, fails or calls a function that has `needs`, the compiler refuses it with `invalid_pattern_guard`.

### Missing patterns

| You might write | Instead |
|---|---|
| A range, `1..=5 =>` | A guard: `n if n >= 1 && n <= 5 =>` |
| A slice, `[first, ..rest]` | Check `len()` and index |
| A binding with `@`, `x @ .Some(_)` | Match the parts and rebuild, or keep the original name |
| A float literal, `1.0 =>` | A guard: `x if x == 1.0 =>` |
| A pattern as a function parameter, `fn f((a, b): (u64, u64))` | Take the tuple and use `let (a, b) = pair` |

The compiler refuses all five. For a range, a slice or a float, the message also tells you what to write instead:

```blood refused=syntax_error
pub fn small(n: u64) -> bool {
    match n {
        1..=5 => true
        _ => false
    }
}
```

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

### while is

`while` takes a pattern too. On an empty stack, `stack.pop()` fails with `NotFound`. `try` turns that failure into a `Result`, and `.ok()` turns the `Result` into an `Option`:

```blood
test "while is" {
    let stack: Vec<u64> = [1, 2, 3]
    let total: u64 = 0
    while (try stack.pop()).ok() is .Some(x) { total += x }
    assert total == 6
}
```

`get_view` returns a view: a read-only look into the map that copies nothing, and while you use it the map can't change. A pattern that would bind a view of a number, a `bool` or `()` binds a plain copy instead ([views of numbers and bools](views#views-of-numbers-and-bools)). That's why `bump` can call `counts.insert` inside the `if`:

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

### Chaining patterns

The right side of `&&` can be another `is` that takes apart a name the left side bound. Here the first pattern pulls `body` out of a post, and the second one reads a command out of `body`:

```blood
pub enum Event {
    Login { user: str }
    Post { user: str, body: str }
}

pub enum Cmd { Join(str), Say(str) }

pub fn parse_cmd(body: str) -> Cmd {
    if body.starts_with("/join ") { .Join(body[6..].clone()) } else { .Say(body.clone()) }
}

pub fn announce(event: Event) -> str {
    if event is .Post { user, body } && parse_cmd(body) is .Join(room) {
        return "$user → #$room"
    }
    ""
}

test "is chains" {
    assert announce(.Post { user: "sam", body: "/join dev" }) == "sam → #dev"
    assert announce(.Post { user: "ada", body: "hey!" }) == ""
    assert announce(.Login { user: "max" }) == ""
}
```

Rust writes the same test as `if let Post { user, body } = event && let Join(room) = parse_cmd(body)`. In Blood the value comes first and the pattern after it, in the order the line runs. The same chain works as the filter of a [comprehension](comprehensions).

Names bound by `is` exist only where the pattern is known to have matched. The `else` branch and the right side of `||` can't use them, and neither can the code after `if !(x is .Some(v)) { return }`. The compiler refuses each with `unbound_name`:

```blood refused=unbound_name
pub fn first_or_one(o: Option<u64>) -> u64 {
    if o is .Some(v) { v } else { v + 1 }
}
```

To keep a name for the rest of the block, use [`let else`](#let-else).

### What is can test

| Pattern | Example |
|---|---|
| A variant, with or without names | `o is .Some(v)`, `d is .Left` |
| Alternatives, which must all bind the same names | `d is .Left \| .Right`, `s is .Circle(n) \| .Square(n)` |
| A nested pattern | `o is .Some(.Some(3))` |
| A number, a `str` literal or a `const` | `n is 3`, `word is "stop"`, `n is LIMIT` |

```blood
pub enum Shape { Circle(u64), Square(u64), Empty }

pub const LIMIT: u64 = 3

test "what is can test" {
    let s: Shape = .Square(4)
    assert s is .Circle(n) | .Square(n) && n == 4
    let nested: Option<Option<u64>> = .Some(.Some(3))
    assert nested is .Some(.Some(3))
    let n: u64 = 3
    assert n is LIMIT && !(n is 4)
    assert "stop" is "stop"
}
```

`is` doesn't take a tuple or a struct. `(a, b) is (.Some(_), .Some(_))` is refused with `invalid_operator`. Put the tuple in a `match` instead: `match (a, b) { (.Some(x), .Some(y)) => x + y, _ => 0 }`.

`is` binds tighter than `&&`, `||` and `??`, and looser than `==`.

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

## let assert

`let assert` binds a pattern you're sure fits. If it doesn't, the program traps with `assertion_failed`, the same as a false `assert`. A trap is how Blood stops on a bug: the program prints the reason and the line, then ends.

```blood
pub fn port_of(addr: str) -> u64 {
    let assert .Some(colon) = (try addr.find(":")).ok()
    std.num.parse_u64(addr[colon + 1..]) ?? 0
}

test "let assert" {
    assert port_of("localhost:8080") == 8080
}
```

Use it where a miss means a bug in your program. For input that can be wrong, use `let else` and handle the miss. A `let assert` whose pattern can't miss, such as a tuple, gets the warning `irrefutable_let_assert`.

## Patterns in let and for

A plain `let` and a `for` take a pattern too, as long as it can't miss. A tuple or a struct always matches, so you can take it apart where you bind it:

```blood
@derive(Copy)
pub struct Point { x: i64, y: i64 }

test "let and for take patterns" {
    let (n, word) = (2u64, "two")
    assert n == 2 && word == "two"

    let Point { x, y } = Point { x: 1, y: 2 }
    assert x + y == 3

    let points: Vec<Point> = [Point { x: 1, y: 2 }, Point { x: 3, y: 4 }]
    let total: i64 = 0
    for Point { x, y } in points { total += x * y }
    assert total == 14
}
```

A variant can miss, and `let .Some(v) = o` is refused with `refutable_let`. Add an `else` or use `match`:

```blood refused=refutable_let
pub fn unwrap(o: Option<u64>) -> u64 {
    let .Some(v) = o
    v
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

To pop or move large tails, put the recursive field in a [`Box`](types#box) and take the value out with `.take()`. The same walk then allocates nothing:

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

Comparison, hashing, printing and encoding are mechanical code over every field and variant. Two `match` statements you write by hand over the same enum can drift apart. [`@derive(Eq, Hash, Show)`](derive) generates that code from the type instead.
