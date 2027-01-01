---
title: The ownership rules
description: What the compiler checks when you borrow, move or change a value, with code it accepts and code it refuses.
---

When the compiler refuses code because of how it borrows, moves or changes a value, find the matching rule here to see why. [Ownership](ownership) explains the ideas behind the rules. Everything here works today except part of rule 15, on closures.

The *owner* of a value is the variable that frees it. A *view* lets you read a value without owning it. A *place* is a variable or something inside one, such as `g`, `g.name` or `rows[i].n`.

## 1. What a function can do with its arguments

Parameters are read-only unless you say otherwise. Declare a parameter `mut` to write to it, or `move` to move out of it. Writing to a read-only parameter is a `cannot_mutate_immutable_borrow` error. If you move out of one, you get `moved_read_param`.

```blood
@derive(Copy)
pub struct Cart { total: u64 }

pub fn add(mut c: Cart, price: u64) { c.total += price }

test "add changes the cart it was given" {
    let c = Cart { total: 0 }
    add(mut c, 30)
    add(mut c, 12)
    assert c.total == 42
}
```

```blood refused=cannot_mutate_immutable_borrow
pub struct Cart { total: u64 }

pub fn add_read(c: Cart, price: u64) { c.total = c.total + price }
```

## 2. Using a value after you move it

After `keep(move s)`, you can't read `s` until you give it a new value.

```blood refused=use_after_move
pub fn keep(move s: str) -> u64 { s.len() }

pub fn twice(move s: str) -> u64 { keep(move s) + s.len() }
```

## 3. Changing a value you have a view of

You can't change `v` while you still need a view into it. Once you've used the view for the last time, `v` is free again, even in the middle of a block. Here `w` isn't used after `w.len()`, so the `push` is allowed:

```blood
pub fn early(mut v: Vec<str>) -> u64 {
    let w = v[0]
    let n = w.len()
    v.push("x")
    n
}

test "the push comes after the last use of w" {
    let v: Vec<str> = ["tetris", "go"]
    assert early(mut v) == 6
    assert v.len() == 3
}
```

If you move the `push` above `w.len()`, the compiler refuses it. `push` may move the elements somewhere else, and then `w` would point at freed memory.

```blood refused=live_view
pub fn late(mut v: Vec<str>) -> u64 {
    let w = v[0]
    v.push("x")
    w.len()
}
```

## 4. A view of one field leaves the others free

`n` is a view of `g.name`. You can still change `g.score`:

```blood
pub struct Game { name: str, score: u64 }

pub fn play(mut g: Game) -> u64 {
    let n = g.name
    g.score += 1
    n.len()
}

test "the score changes while n views the name" {
    let g = Game { name: "tetris", score: 0 }
    assert play(mut g) == 6
    assert g.score == 1
}
```

Changing `g.name` itself has to wait until you're done with `n`:

```blood refused=live_view
pub struct Game { name: str, score: u64 }

pub fn play_rename(mut g: Game) -> u64 {
    let n = g.name
    g.name = "x"
    n.len()
}
```

## 5. Calling a function while you have a view

The compiler tracks which fields each function changes. `advance` only changes `g.score`, so you can call it while you hold a view of `g.name`. (Rust refuses the same code.)

```blood
pub struct Game { name: str, score: u64 }

pub fn advance(mut g: Game) { g.score += 1 }

pub fn play(mut g: Game) -> u64 {
    let n = g.name
    advance(mut g)
    n.len()
}

test "advance changes only the score" {
    let g = Game { name: "tetris", score: 0 }
    assert play(mut g) == 6
    assert g.score == 1
}
```

`rename` changes `g.name` while `n` is still in use, so this call is refused:

```blood refused=live_view
pub struct Game { name: str, score: u64 }

pub fn rename(mut g: Game) { g.name = "x" }

pub fn play_rename(mut g: Game) -> u64 {
    let n = g.name
    rename(mut g)
    n.len()
}
```

## 6. Changing an element of a Vec

To change an element, write to it through the `Vec`, as in `rows[i].n = 2`. `let r = rows[i]` gives you a view for reading. If you assign to `r.n`, you change a local copy and `rows` stays as it was. Writing to `rows[i].n` while you still need `r` is a `live_view` error.

```blood
pub struct Row { n: u64, name: str }

pub fn bump(mut rows: Vec<Row>, i: u64) { rows[i].n = rows[i].n + 1 }

test "write through the element" {
    let rows: Vec<Row> = [Row { n: 1, name: "a" }]
    bump(mut rows, 0)
    assert rows[0].n == 2
}
```

## 7. Calls like v.push(v.len())

You can use `v` in the arguments of a call that changes `v`. Blood evaluates the arguments first, left to right. Only then does `push` take `v`.

```blood
pub fn wipe(mut v: Vec<u64>) -> u64 { v.clear(); 1 }
pub fn grow(mut v: Vec<u64>) { v.push(v.len()) }
pub fn grow_wipe(mut v: Vec<u64>) { v.push(wipe(mut v)) }

test "arguments first" {
    let v: Vec<u64> = [7, 8]
    grow(mut v)
    assert v.len() == 3 && v[2] == 2
}
```

This works when the value being changed comes first and is a local, a `mut` parameter or a field of one. If it's an element such as `xs[0]`, or a `mut` argument later in the list, it's locked from the start and the other arguments can't change it.

You also can't pass the same value twice in one call when one of them is `mut`. The errors are `call_aliases` and `aliased_call_arguments`.

A later argument can't point a variable somewhere new while an earlier argument still views it. Here `total` gets a view of `cur`, and the block in the second argument makes `cur` the other slice:

```blood refused=live_view
pub fn total(s: [u64], extra: u64) -> u64 {
    let sum = extra
    for x in s { sum += x }
    sum
}

pub fn pick(a: [u64], b: [u64]) -> u64 {
    let cur = a
    total(cur, { cur = b; 0 })
}
```

Blood 0.0.29 compiled this, and `pick([1, 2], [10])` returned 10, the sum of `b`. Since 0.0.30 it's a `live_view` error. Assign `cur` before or after the call instead.

## 8. Swapping out a field

You can move a field out of a `mut` parameter if you put something back before the function ends. Rust needs `mem::replace` for this.

```blood
pub struct Pair { a: str, b: str }

pub fn keep(move s: str) -> str { s }

pub fn swap_out(mut p: Pair) -> str {
    let old = keep(move p.a)
    p.a = "new"
    old
}

test "swap_out returns the old field and leaves a new one" {
    let p = Pair { a: "old", b: "b" }
    assert swap_out(mut p) == "old"
    assert p.a == "new"
}
```

If you don't put a value back, you get `mut_place_empty`:

```blood refused=mut_place_empty
pub struct Pair { a: str, b: str }

pub fn keep(move s: str) -> str { s }

pub fn take_out(mut p: Pair) -> str { keep(move p.a) }
```

## 9. Reusing a struct after you move it

After you move `p`, you can give it a whole new value. You can't fill in one field, because the rest of the struct would still be missing.

```blood
pub struct Pair { a: str, b: str }

pub fn keep(move p: Pair) -> u64 { p.a.len() }

pub fn reuse() -> u64 {
    let p = Pair { a: "a", b: "b" }
    let n = keep(move p)
    p = Pair { a: "x", b: "y" }
    n + p.a.len()
}

test "p gets a whole new value after the move" {
    assert reuse() == 2
}
```

```blood refused=use_after_move
pub struct Pair { a: str, b: str }

pub fn keep(move p: Pair) -> u64 { p.a.len() }

pub fn reuse_field(move p: Pair) -> u64 {
    let n = keep(move p)
    p.a = "x"
    n
}
```

## 10. Taking an element out of a Vec

Moving `v[0]` would leave a gap in `v`. Clone the element if you only need a copy:

```blood
pub fn keep(move s: str) -> u64 { s.len() }

pub fn first_copy(v: Vec<str>) -> u64 { keep(v[0].clone()) }

test "first_copy leaves v as it was" {
    let v: Vec<str> = ["tetris", "go"]
    assert first_copy(v) == 6
    assert v[0] == "tetris"
}
```

```blood refused=move_from_index
pub fn keep(move s: str) -> u64 { s.len() }

pub fn first_move(mut v: Vec<str>) -> u64 { keep(move v[0]) }
```

When you want the element itself, use `std.Vec.take(mut v, i)`, or `std.Vec.replace(mut v, i, move x)` to put another in its position.

## 11. Returning a view

A function can return a view of something it was given:

```blood
pub fn pick(a: view str, b: view str, first: bool) -> view str {
    if first { a } else { b }
}

test "pick returns one of its arguments" {
    assert pick("tetris", "go", true) == "tetris"
    assert pick("tetris", "go", false) == "go"
}
```

The caller can't change `a` or `b` until it's done with the result. Slicing works the same way. `head` returns a view into `t`, so you can't reassign `t` while you still need `h`:

```blood refused=live_view
pub fn head(s: str) -> str { s[0..1] }

pub fn use_late(mut t: str) -> u64 {
    let h = head(t)
    t = "y"
    h.len() + t.len()
}
```

Return `s[0..1].clone()` if the caller should get its own copy.

You can't return a view of a local variable at all. The local is freed when the function ends:

```blood refused=view_escapes
pub fn made() -> str {
    let s = "ab".concat("c")
    s[0..1]
}
```

## 12. Slices made in an arena

An arena is memory that Blood frees all at once. Everything allocated in it goes away when its `provide` block ends, so use the slice inside the block and return what you worked out from it:

```blood
pub fn total(n: u64) -> u64 {
    provide { Arena } {
        let xs: [u64] = std.slice.new(n, 2)
        xs[0] + xs.len()
    }
}

test "the slice is freed, the number it gave is kept" {
    assert total(5) == 7
}
```

Returning the slice itself is refused:

```blood refused=region_escape_return
pub fn leak(n: u64) -> u64 {
    let xs: [u64] = provide { Arena } { std.slice.new(n, 2) }
    xs.len()
}
```

## 13. Keeping a view in a struct

Give the field the type `view T`. You can't change the original while the struct is still in use, even after you move or clone the struct.

```blood
pub struct Place { root: u32, steps: Vec<u32> }
pub struct Arg { place: view Place }

pub fn hold(p: Place) -> u64 {
    let a = Arg { place: p }
    a.place.steps.len()
}

test "a reads the steps through its view" {
    let p = Place { root: 0, steps: [4, 1, 7] }
    assert hold(p) == 3
}
```

## 14. Keeping views in a Vec

Use `Vec<view str>` for views. A `Vec<str>` only takes text it can own, such as the result of `w.trim()`. If you put `w.trim_view()` in one, you get `type_mismatch`. Putting a borrowed parameter in one gives `convention_mismatch`.

```blood
pub fn count_words(text: str) -> u64 {
    let words: Vec<view str> = std.text.split_views(text, " ")
    words.len()
}

test "split views" { assert count_words("a b c") == 3 }
```

## 15. Storing a closure

A closure that uses variables from around it can only be passed straight to a call for now. You can store one as a `fn(...)` value if it captures nothing and can't fail. Anything else is refused with `unsupported closure`.

The plan is to treat a closure as a struct of the variables it captures. The parameter that receives it would say whether it's called by view, `mut` or `move`.

## 16. Views of a variable whose block has ended

A variable is freed at the end of its block. If a view of it is still needed after that, you get `view_escapes`. It doesn't matter how the view got out: an outer variable, a container, a `mut` parameter, a return value or a closure. A view that nothing reads again is fine.

## Where a view can go

[Views](views) shows how to write each of these.

| Keep it | Allowed | Rule |
|---|---|---|
| In a local | Yes, until you change the original | 3 |
| Across a call that changes something else | Yes | 5 |
| In a returned value | Yes, and the caller can't change the original meanwhile | 11 |
| In a struct field | Yes, as `view T` | 13 |
| In a `Vec` | Yes, as `Vec<view T>` | 14 |
| In a stored closure | Not yet | 15 |

One more thing Blood accepts and Rust refuses is a function that returns a view from one branch and changes the original in the other:

```blood
pub struct Names { vals: Vec<str> }

pub fn Names.first(n: Names) -> Option<view str> {
    if n.vals.len() == 0 { .None } else { .Some(n.vals[0]) }
}

pub fn Names.first_or_add(mut n: Names) -> view str {
    if n.first() is Option.Some(v) { return v }
    n.vals.push("none")
    n.vals[0]
}

test "first_or_add" {
    let n = Names { vals: [] }
    assert n.first_or_add() == "none"
}
```

This stops working if you save the `Option` in a local and read it again after the `push`. Then the `push` is a `live_view` error.
