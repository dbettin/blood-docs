---
title: Comprehensions
description: A comprehension builds a Vec or a Set from a loop and a filter, in one expression.
---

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

## Filtering with patterns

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

## Patterns, nesting and sets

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

## One for per comprehension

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

