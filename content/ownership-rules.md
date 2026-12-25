---
title: The ownership rules
description: Look here when the ownership checker refuses code you think is fine.
---

The ownership checker accepts a program only if it follows the sixteen rules here. Rules 1 to 14 and 16 are built, and rule 15 is partly built. Each rule has a program the checker accepts and, where it helps, one it refuses, and both were run through the checker when these docs were built.

## Words

The rules use a few terms in a narrow sense. A place is a local or a path into one, such as `g`, `g.name` or `rows[i].n`. The owner is the one binding that frees a value, and a view is a read-only borrow of a place. A holder is anything that keeps a view: a local, a `view T` field, a `Vec<view T>` or a returned value. The places a view may point into are its origins, and the checker infers them for you.

## 1. A signature says what happens to each argument

A function can only write to a parameter declared `mut`, and only move out of one declared `move`. Writing to a read-only parameter is `cannot_mutate_immutable_borrow`, and moving out of one is `moved_read_param`.

```blood
@derive(Copy)
pub struct Cart { total: u64 }

pub fn add(mut c: Cart, price: u64) { c.total += price }
```

```blood refused=cannot_mutate_immutable_borrow
pub struct Cart { total: u64 }

pub fn add_read(c: Cart, price: u64) { c.total = c.total + price }
```

## 2. A moved value is gone

After `keep(move s)`, reading `s` is refused until you assign it again.

```blood refused=use_after_move
pub fn keep(move s: str) -> u64 { s.len() }

pub fn twice(move s: str) -> u64 { keep(move s) + s.len() }
```

## 3. A loan ends at the holder's last use

```blood
pub fn early(mut v: Vec<str>) -> u64 {
    let w = v[0]
    let n = w.len()
    v.push("x")
    n
}
```

```blood refused=live_view
pub fn late(mut v: Vec<str>) -> u64 {
    let w = v[0]
    v.push("x")
    w.len()
}
```

## 4. A live view locks only its own place

With a view of `g.name` live, you can still write `g.score`:

```blood
pub struct Game { name: str, score: u64 }

pub fn play(mut g: Game) -> u64 {
    let n = g.name
    g.score += 1
    n.len()
}
```

```blood refused=live_view
pub struct Game { name: str, score: u64 }

pub fn play_rename(mut g: Game) -> u64 {
    let n = g.name
    g.name = "x"
    n.len()
}
```

## 5. A mut call conflicts only with what it can change

`advance` changes only `g.score`, so a view of `g.name` survives the call. Rust refuses this, but Blood accepts it because it knows what `advance` changes.

```blood
pub struct Game { name: str, score: u64 }

pub fn advance(mut g: Game) { g.score += 1 }

pub fn play(mut g: Game) -> u64 {
    let n = g.name
    advance(mut g)
    n.len()
}
```

`rename` changes `g.name`, so the same view makes the call a conflict:

```blood refused=live_view
pub struct Game { name: str, score: u64 }

pub fn rename(mut g: Game) { g.name = "x" }

pub fn play_rename(mut g: Game) -> u64 {
    let n = g.name
    rename(mut g)
    n.len()
}
```

## 6. An element is a place

`rows[i].n = ...` writes the element, while `let r = rows[i]` is a view of it. Writing `rows[i].n` while `r` is still used is `live_view`, and assigning `r.n` changes a local copy, not `rows`.

```blood
pub struct Row { n: u64, name: str }

pub fn bump(mut rows: Vec<Row>, i: u64) { rows[i].n = rows[i].n + 1 }

test "write through the element" {
    let rows: Vec<Row> = [Row { n: 1, name: "a" }]
    bump(mut rows, 0)
    assert rows[0].n == 2
}
```

## 7. Arguments finish before the call takes mut

`v.push(v.len())` and `v.push(wipe(mut v))` work because the arguments run left to right before `push` takes `v`. This needs the first argument to be a local, a `mut` parameter or a field of one. An element such as `xs[0]`, or a `mut` argument in a later position, is locked from the start, so the other arguments can't change it.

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

Passing the same place twice, once as `mut`, is refused with `call_aliases` or `aliased_call_arguments`.

## 8. A mut place can be empty for a while

Move a field out and put a new value back, with no `mem::replace`:

```blood
pub struct Pair { a: str, b: str }

pub fn keep(move s: str) -> str { s }

pub fn swap_out(mut p: Pair) -> str {
    let old = keep(move p.a)
    p.a = "new"
    old
}
```

Leaving it empty at the end is refused:

```blood refused=mut_place_empty
pub struct Pair { a: str, b: str }

pub fn keep(move s: str) -> str { s }

pub fn take_out(mut p: Pair) -> str { keep(move p.a) }
```

## 9. A moved struct is gone as a whole

After `move p` you can assign all of `p` again, but not one field.

```blood
pub struct Pair { a: str, b: str }

pub fn keep(move p: Pair) -> u64 { p.a.len() }

pub fn reuse() -> u64 {
    let p = Pair { a: "a", b: "b" }
    let n = keep(move p)
    p = Pair { a: "x", b: "y" }
    n + p.a.len()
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

## 10. Copy out of an element; don't move out of one

Moving `v[0]` would leave a hole in `v`.

```blood
pub fn keep(move s: str) -> u64 { s.len() }

pub fn first_copy(v: Vec<str>) -> u64 { keep(v[0].clone()) }
```

```blood refused=move_from_index
pub fn keep(move s: str) -> u64 { s.len() }

pub fn first_move(mut v: Vec<str>) -> u64 { keep(move v[0]) }
```

To take an element, use `std.Vec.take(mut v, i)` or `std.Vec.replace(mut v, i, move x)`.

## 11. A returned view stays tied to its source

```blood
pub fn pick(a: view str, b: view str, first: bool) -> view str {
    if first { a } else { b }
}
```

The caller can't change `a` or `b` while it uses the result. A slice of a borrowed parameter is a view too, so the caller's source stays locked:

```blood refused=live_view
pub fn head(s: str) -> str { s[0..1] }

pub fn use_late(mut t: str) -> u64 {
    let h = head(t)
    t = "y"
    h.len() + t.len()
}
```

Return `s[0..1].clone()` for an owned result. A view of a local can't be returned at all:

```blood refused=view_escapes
pub fn made() -> str {
    let s = "ab".concat("c")
    s[0..1]
}
```

## 12. An arena slice stays inside its block

```blood
pub fn total(n: u64) -> u64 {
    provide { Arena } {
        let xs: [u64] = std.slice.new(n, 2)
        xs[0] + xs.len()
    }
}
```

```blood refused=region_escape_return
pub fn leak(n: u64) -> u64 {
    let xs: [u64] = provide { Arena } { std.slice.new(n, 2) }
    xs.len()
}
```

## 13. A field can keep a view

Spell the field's type `view T`, and the source stays locked while the struct is used, even after you move or clone the struct.

```blood
pub struct Place { root: u32, steps: Vec<u32> }
pub struct Arg { place: view Place }

pub fn hold(p: Place) -> u64 {
    let a = Arg { place: p }
    a.place.steps.len()
}
```

## 14. A Vec of views says so

`Vec<view str>` holds views, and `Vec<str>` holds only owned text. `w.trim()` returns owned text, so it can go in a `Vec<str>`, but `w.trim_view()` there is `type_mismatch` and a borrowed parameter is `convention_mismatch`.

```blood
pub fn count_words(text: str) -> u64 {
    let words: Vec<view str> = std.text.split_views(text, " ")
    words.len()
}

test "split views" { assert count_words("a b c") == 3 }
```

## 15. A capturing closure can't be kept yet

For now, pass a capturing closure straight to a call. Only a closure that captures nothing and can't fail can be stored where a `fn(...)` type is expected, and storing any other closure is refused with `unsupported closure`. The planned design treats a closure as a struct of what it captures, with the receiving parameter saying whether it's called by view, `mut` or `move`.

## 16. A view can't outlive the block that owns its source

A `let` ends with its block. A view of it that's still used afterwards, through an outer variable, a container, a `mut` parameter, a result or a capture, is `view_escapes`. If nothing reads the view again, it's allowed.

## Where a view can go

| Keep it | Allowed | Rule |
|---|---|---|
| In a local | Until its last use | 3 |
| Across a call that changes something else | Yes | 5 |
| In a returned value | Yes, and the caller's source stays locked | 11 |
| In a struct field | Yes, as `view T` | 13 |
| In a `Vec` | Yes, as `Vec<view T>` | 14 |
| In a stored closure | Not yet | 15 |

Blood also accepts a pattern Rust refuses, where one branch returns a view and the other changes the source:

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

If you keep the `Option` in a local and look at it again after the `push`, the `push` is `live_view`.
