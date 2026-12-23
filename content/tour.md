---
title: A tour of Blood
description: Most of the language on one page. Each section links to the page that covers it in full.
---

## Values and types

`let` makes a variable you can reassign. Types are inferred where the context fixes them. A bare number has no type of its own, so `let count: u64 = 3` names one.

```blood
test "values" {
    let count: u64 = 3
    count += 1
    let name = "Ada"
    let greeting = "hi $name, you have ${count * 2} messages"
    assert greeting == "hi Ada, you have 8 messages"
}
```

`$name` and `${expr}` put values into strings. There's no `+` on strings; build longer text with `push`. More in [Basics](basics).

## Structs and enums

```blood
@derive(Copy, Eq)
pub struct Point { x: i64, y: i64 = 0 }

pub enum Shape {
    Circle { r: u64 }
    Rect { w: u64, h: u64 }
    Empty
}

pub fn area(s: Shape) -> u64 {
    match s {
        .Circle(r) => 3 * r * r
        .Rect { w, h } => w * h
        .Empty => 0
    }
}

test "shapes" {
    let p = Point { x: 2 }
    assert p.y == 0
    assert Point { y: 5, ..p } == Point { x: 2, y: 5 }
    assert area(.Rect { w: 2, h: 3 }) == 6
}
```

Fields can have defaults. `..p` takes the remaining fields from `p`. `@derive` writes the `Copy` and `Eq` code for you. A `match` must cover every case. More in [Types](types) and [Pattern matching](patterns).

## Options and errors

There's no null and there are no exceptions. A value that might be missing is an `Option`. A function that can fail says so with `fails`, and callers deal with it using `?`, `??` or `try`/`catch`.

```blood
@derive(Show)
pub struct TooBig { n: u64 }

pub fn checked(n: u64) -> u64 fails { TooBig } {
    if n > 100 { fail TooBig { n } }
    n * 2
}

pub fn twice_or_zero(n: u64) -> u64 {
    checked(n) ?? 0
}

test "errors" {
    assert twice_or_zero(5) == 10
    assert twice_or_zero(500) == 0
    let reported = try { checked(500)? } catch { TooBig { n } => n }
    assert reported == 500
}
```

More in [Errors](errors).

## Effects

A function lists the services it uses in `needs`. The caller, usually `main` or a test, provides them.

```blood
pub fn stamp(label: str) -> str needs { std.sys.Clock } {
    "$label @ ${std.sys.Clock.now()}"
}

test "a fixed clock" {
    provide { std.sys.Clock.Fixed } {
        assert stamp("build") == "build @ 0"
    }
}
```

In `main` the real clock is used. In this test the clock always reads zero. More in [Effects](effects).

## Ownership

Parameters are read-only borrows unless they say `mut` or `move`, and the call site repeats the word, so you can see at a glance what a call may change.

```blood
pub fn add_tag(mut tags: Vec<str>, tag: str) {
    tags.push(tag.clone())
}

pub fn consume(move tags: Vec<str>) -> u64 {
    tags.len()
}

test "borrow, mutate, move" {
    let tags: Vec<str> = []
    add_tag(mut tags, "new")
    assert tags.len() == 1
    assert consume(move tags) == 1
}
```

After `move tags`, `tags` is gone, and using it again is a compile error. You never write a lifetime. More in [Ownership](ownership).

## Loops

```blood
pub fn sum_to(n: u64) -> u64 {
    loop (i: u64 = 0, acc: u64 = 0) {
        if i > n { break acc }
        continue(i + 1, acc + i)
    }
}

test "loops" {
    let total: u64 = 0
    for x in [1u64, 2, 3] { total += x }
    assert total == 6
    assert sum_to(4) == 10
    let evens = [x * 10 for x in [1u64, 2, 3, 4] if x % 2 == 0]
    assert evens.len() == 2 && evens[1] == 40
}
```

A `loop` can carry its own state: `continue(...)` passes the next values. More in [Control flow](control-flow).

## Closures

Closures are written in braces and passed straight into calls.

```blood
test "closures" {
    let xs: Vec<u64> = [5, 1, 4]
    xs.sort_by { a, b => b.cmp(a) }
    assert xs[0] == 5
    xs.retain { x => x > 1 }
    assert xs.len() == 2
}
```

They can't be stored in variables yet. More in [Functions and closures](functions).

## Concurrency

```blood
test "race two requests" {
    provide { std.tasks.Tasks.Deterministic } {
        let source = race {
            { std.tasks.sleep(std.time.millis(40))?; "primary" },
            { std.tasks.sleep(std.time.millis(10))?; "replica" },
        }
        assert source == "replica"
    }
}
```

`race` returns the first result, cancels the other task and waits for it to stop. The deterministic scheduler makes this test give the same answer every run. More in [Structured concurrency](structured-concurrency).

## Property tests

Give a test a `seed` and a `std.Tape`, and Blood runs it with generated input. When it fails, Blood shrinks the input to a small example.

```blood
pub fn pages(rows: u64) -> u64 { (rows + 24) / 25 }

test "all rows fit on the pages" (seed: u64, mut random: std.Tape) {
    let rows = random.pick(1000)
    assert pages(rows) * 25 >= rows
}
```

More in [Property testing](property-testing).

## Refinement types

```blood
pub type Percent = u64 where self <= 100

pub fn half(p: Percent) -> u64 { p / 2 }

test "refined" {
    assert half(80) == 40
    assert Percent.check(150) is .None
}
```

A literal that breaks the rule doesn't compile. A run-time value is checked where it becomes a `Percent`. More in [Refinement types and contracts](refinement-contracts).

## Code from types

```blood
@derive(std.Json, Eq, Show)
pub struct User { id: i64, name: str }

test "json both ways" {
    let text = std.json.encode(User { id: 1, name: "Ada" })
    assert text == r#"{"id":1,"name":"Ada"}"#
    assert std.json.decode<User>(text)? == User { id: 1, name: "Ada" }
}
```

More in [Derive](derive).

## Where to next

Read the Language pages in order, or jump to what you need: [Effects](effects), [Ownership](ownership), [Concurrency](structured-concurrency), [Testing](testing) or the [standard library](std).
