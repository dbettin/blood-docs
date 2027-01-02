---
title: Views
description: A view reads a value someone else owns, without copying it. Views work for any type, and the compiler makes sure the value outlives every view of it.
---

Making a view costs nothing. The compiler tracks which value each view points into, and while you still use the view, that value can't change, move or go away. You never write a lifetime.

Views work for any type. `view str` is the one you'll write most, and [Strings](strings#views) covers it. Everything here works the same for a `Vec`, a struct or a `Map` value:

```blood
test "views of a Vec" {
    let rows: Vec<Vec<u64>> = [[1, 2], [3, 4, 5]]
    let second = rows[1]
    let tail = second[1..3]
    assert tail.len() == 2
    assert rows.get_view(5) is .None
}
```

`second` is a view of the second row, and `tail` is a view of part of it. Neither copies anything.

## Getting a view

| You write | You get |
|---|---|
| `let w = v[i]` | A view of one element |
| `v[a..b]`, `s[a..b]` | A slice, `[T]`, or a `view str` |
| `v.get_view(i)`, `m.get_view(k)` | `Option<view T>`, `.None` when it isn't there |
| A call to a function that returns `view T` | A view of one of the arguments |
| `std.text.split_views(s, " ")` | A `Vec<view str>` |

A plain parameter, `x: T`, borrows too. The function can read the caller's value but not keep it. [Ownership](ownership#three-ways-to-pass-a-value) compares it with `mut` and `move`.

## Writing view T

Inside one function you rarely write `view`. You spell it out when a view has to leave the line that made it: as a function's result, in a struct field, or in a list.

```blood
pub struct Window { rows: view Vec<u64>, at: u64 }

pub fn longest(xs: Vec<Vec<u64>>) -> view Vec<u64> {
    let best = 0
    for i in 0..xs.len() {
        if xs[i].len() > xs[best].len() { best = i }
    }
    xs[best]
}

pub fn Window.next(mut w: Window) -> Option<u64> {
    if w.at == w.rows.len() { return .None }
    w.at += 1
    .Some(w.rows[w.at - 1])
}

test "a view as a result and in a field" {
    let xs: Vec<Vec<u64>> = [[1], [4, 5, 6], [7]]
    let w = Window { rows: longest(xs), at: 1 }
    assert w.next() == .Some(5)
    assert w.next() == .Some(6)
    assert w.next() is .None
}
```

`Window` gets no lifetime parameter. A `Vec` of views is spelled `Vec<view T>`. Fill one from a function such as `split_views`; pushing a plain parameter into it is refused with `convention_mismatch` ([rule 14](ownership-rules#14-keeping-views-in-a-vec)).

## Views of numbers and bools

A pattern, or `??` and `?` on an `Option` or other enum, copies a view of `()`, a `bool`, an integer or a float into a plain value. The borrow ends right there, so you can change the map in the next line:

```blood
pub fn bump(mut counts: Map<str, u64>, word: str) {
    let n = counts.get_view(word) ?? 0
    counts.insert(word.clone(), n + 1)
}

test "scalar views become values" {
    let counts: Map<str, u64> = Map.new()
    bump(mut counts, "a")
    bump(mut counts, "a")
    assert (counts.get_view("a") ?? 0u64) == 2
}
```

The value stays a view when you ask for one: a `let n: view u64` annotation, an expected type of `view u64`, a binding that is lent on as a view, or `for x in mut xs`. Refined types such as `std.text.Char`, `str`, slices and `@derive(Copy)` structs stay views too.

## While you use a view

You can't change or move a value while a view of it is still in use. The view ends at its last use, not at the end of the block. Here `s` is used after the `push`, so the `push` is refused:

```blood refused=live_view
pub fn grow(mut v: Vec<u64>) -> u64 {
    let s = v[0..1]
    v.push(2)
    s.len()
}
```

Use `s` before the `push`, or copy it first, and the function compiles. The checker follows fields and calls too: a view of `g.name` leaves `g.score` free, even across a call that changes `g.score`. [The ownership rules](ownership-rules#3-changing-a-value-you-have-a-view-of) go through each case.

## Returning a view

A function can return a view of its arguments, but never of its own locals. Returning a view of a local is refused with `view_escapes`, because the local is freed when the function ends.

```blood
pub fn longer(a: str, b: str) -> view str {
    if a.len() >= b.len() { a } else { b }
}

test "returned view" {
    let x = "short"
    let y = "much longer"
    let l = longer(x, y)
    assert l == "much longer"
}
```

The arguments a result may point into are its origins. While the caller uses the result, it treats every argument as borrowed. `from { a }` on the return type limits what the body may return, and the compiler holds the body to it. In 0.0.30 it doesn't free the other arguments at the call site: changing `b` while you still use the result of `first(a, b)` is refused. You must write `from` on a [service](references#lifetimes) operation or a trait method, where callers can't see the body.

## Owned copies

A view can't outlive its value. To keep something, such as in a field or after you change the original, make an owned copy:

| You have | To own it |
|---|---|
| A view from indexing, `let w = v[i]` | `w.clone()` |
| A slice of a `Vec`, `v[a..b]` | `v[a..b].to_vec()` |
| A slice of text, `s[a..b]` | `s[a..b].clone()` |
| A value whose type is `view T`, such as a function's result | `.to_owned()` |

`.clone()` on a value whose type is `view T` copies only the view. Putting it in a field of type `T` is refused with `type_mismatch`, and the message tells you to call `.to_owned()`.

```blood
pub struct Keep { xs: Vec<u64> }

pub fn longest(xs: Vec<Vec<u64>>) -> view Vec<u64> {
    let best = 0
    for i in 0..xs.len() {
        if xs[i].len() > xs[best].len() { best = i }
    }
    xs[best]
}

test "owned copies" {
    let xs: Vec<Vec<u64>> = [[1], [4, 5, 6]]
    let k = Keep { xs: longest(xs).to_owned() }
    let first = xs[0].clone()
    let part = xs[1][0..2].to_vec()
    xs.push([8])
    assert k.xs.len() == 3 && first.len() == 1 && part.len() == 2
}
```

## Compared with Rust

| Rust | Blood |
|---|---|
| `&T` parameter | A plain parameter, `x: T` |
| `&v[0]` | `v[0]` |
| `&[T]`, `&str` | `[T]`, `view str` |
| `-> &'a T` | `-> view T`, or `-> view T from { a }` |
| `struct S<'a> { x: &'a T }` | `struct S { x: view T }` |
| `.to_owned()`, `.clone()` | `.to_owned()` on a `view T`, `.clone()` on a value you own |

[References compared with Rust](references) covers the rest: writable slices, what Blood accepts that Rust refuses, and the other way round.
