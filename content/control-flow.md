---
title: Control flow
description: if and loop return values that you can assign to a variable.
---

## if

The value of an `if` is the last expression of the branch that runs:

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

## Writing your own iterator

`for` walks slices, arrays and `Vec`s directly. For anything else, write a value that implements `std.Iter<T>`: its `next` returns `.Some(item)` for each step and `.None` when it's done. Ranges like `0..4` work this way, and so does your own type:

```blood
pub struct Countdown { n: u64 }

impl std.Iter<u64> for Countdown {
    fn next(mut s: Self) -> Option<u64> {
        if s.n == 0 { return .None }
        s.n -= 1
        .Some(s.n + 1)
    }
}

test "for over a custom iterator" {
    let seen: Vec<u64> = []
    for x in (Countdown { n: 3 }) { seen.push(x) }
    let want: Vec<u64> = [3, 2, 1]
    assert seen == want
}
```

There are no lazy adapters like `Map` or `Filter`, because a struct can't hold a closure that captures variables yet. To filter and transform in one pass, use a [comprehension](#comprehensions), a `for` loop, or `std.iter.filter_map_fold`, which keeps, transforms and folds a slice without building a `Vec` in between:

```blood
test "filter, map and fold in one pass" {
    let xs: [u64; 5] = [1, 2, 3, 4, 5]
    let sum = std.iter.filter_map_fold(xs, 0, { x => x % 2 == 1 }, { x => x * x }, { move acc, move y => acc + y })
    assert sum == 35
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

A `loop` can declare its own state variables in parentheses after the keyword. Each `continue(...)` starts the next pass with new values for them. To end the loop with a result, write `break value`:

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

A comprehension builds a new `Vec` in one expression: `[item for x in source if keep]`. It takes the same sources as `for`, and the `if` part is optional:

```blood
pub struct Entry { name: str, ok: bool }

test "comprehension" {
    let entries = [Entry { name: "a", ok: true }, Entry { name: "b", ok: false }]
    let names = [e.name.clone() for e in entries if e.ok]
    assert names.len() == 1 && names[0] == "a"

    let squares = [i * i for i in 0..5]
    assert squares == [0u64, 1, 4, 9, 16]
    let evens = [i for i in 0..=10 if i % 2 == 0]
    assert evens.len() == 6
}
```

`e.name` needs `.clone()` because the new list owns its own copy of each name. Write `for x in move xs` to move the items out of `xs` instead.

### Filtering with patterns

The filter can be an [`is` test](patterns#is), and the item can use the names it binds. `&&` chains a second pattern onto the first:

```blood
pub enum Event {
    Login { user: str }
    Post { user: str, body: str }
}

pub enum Cmd { Join(str), Say(str) }

pub fn parse_cmd(body: str) -> Cmd {
    if body.starts_with("/join ") { .Join(body[6..].clone()) } else { .Say(body.clone()) }
}

test "filter with patterns" {
    let events: Vec<Event> = [
        .Login { user: "max" },
        .Post { user: "ada", body: "hey!" },
        .Post { user: "sam", body: "/join dev" },
    ]
    let chat = [
        "$user: $body"
        for e in events
        if e is .Post { user, body }
    ]
    assert chat == ["ada: hey!", "sam: /join dev"]

    let joins = [
        "$user → #$room"
        for e in events
        if e is .Post { user, body }
        && parse_cmd(body) is .Join(room)
    ]
    assert joins == ["sam → #dev"]
}
```

The `.Login` event fails the first pattern and `"hey!"` fails the second, so neither reaches the item.

### Patterns, nesting and sets

After `for` comes a pattern, as in a `for` loop, so `for (name, score) in pairs` takes each tuple apart. The item can be any expression, including an `if`, a `match` or another comprehension. Give the result a `Set` type and the comprehension fills a set instead:

```blood
test "patterns, nesting and sets" {
    let pairs: Vec<(str, u64)> = [("ada", 9), ("max", 3)]
    let passed = [name.clone() for (name, score) in pairs if score > 5]
    assert passed == ["ada"]

    let labels = [if s > 5 { "pass" } else { "fail" } for (_, s) in pairs]
    assert labels == ["pass", "fail"]

    let table = [[x * y for x in 1..=3] for y in 1..=2]
    assert table[1] == [2u64, 4, 6]

    let xs: Vec<u64> = [1, 1, 2]
    let unique: Set<u64> = [x for x in xs]
    assert unique.len() == 2
}
```

### One for per comprehension

A comprehension has one `for`. Python's `[x + y for x in xs for y in ys]` is a syntax error. To flatten, nest the comprehension inside a loop and append each result:

```blood refused=syntax_error
test "two for clauses" {
    let xs: Vec<u64> = [1, 2]
    let sums = [x + y for x in xs for y in xs]
}
```

```blood
test "flatten with a loop" {
    let rows: Vec<Vec<u64>> = [[1, 2], [3]]
    let flat: Vec<u64> = []
    for r in rows { flat.append_move([x * 10 for x in r]) }
    assert flat == [10u64, 20, 30]
}
```

## break, continue, return

A bare `break` or `return` gives `()`. Blood has no labeled breaks. To leave several nested loops at once, put them in a helper function and `return` from it.

## defer and errdefer

`defer` runs a cleanup when the block exits, however it exits: falling off the end, `return`, `?`, `fail`, `break` or `continue`. If a block has more than one, they run in reverse order.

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

`errdefer` runs only when the block fails, and the cleanup you give it can't fail. A trap stops the program on the spot, so neither `defer` nor `errdefer` runs after one. [Errors](errors#cleanup) has an example that closes a file with `defer`. For values the compiler makes you use up, see [Linear types](linear-types).
