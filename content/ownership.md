---
title: Ownership
description: One writer or many readers, checked at compile time, with no lifetime annotations and no garbage collector.
---

## The short version

Every value has one **owner**, which frees it. Other code can **borrow** it: many readers at once, or one writer. The checker enforces this at compile time, so there's no garbage collector and no use-after-free.

If you know Rust, the rules will feel familiar. The difference is that **you never write a lifetime**. For each function, the checker works out which places its result can point into and which places it can change, and checks every caller against that summary.

> [!RUST]
> No `'a`, no `&` or `&mut` in types, no `mem::replace` dance. Parameters say `mut` or `move` instead, and so do call sites. Several patterns Rust refuses are accepted, such as a `mut` call that changes a different field from the one you're viewing. See [The ownership rules](ownership-rules).

## Three ways to pass a value

| Parameter | Meaning | Call |
|---|---|---|
| `x: T` | Read-only borrow | `f(x)` |
| `mut x: T` | Exclusive borrow; the function may change it | `f(mut x)` |
| `move x: T` | Ownership moves to the function | `f(move x)` |

```blood
pub fn total(xs: Vec<u64>) -> u64 {
    let t: u64 = 0
    for x in xs { t += x }
    t
}

pub fn add(mut xs: Vec<u64>, x: u64) { xs.push(x) }

pub fn into_count(move xs: Vec<u64>) -> u64 { xs.len() }

test "three modes" {
    let xs: Vec<u64> = [1, 2]
    add(mut xs, 3)
    assert total(xs) == 6
    assert into_count(move xs) == 3
}
```

Writing to a read-only parameter is refused:

```blood refused=cannot_mutate_immutable_borrow
pub fn add(xs: Vec<u64>, x: u64) { xs.push(x) }
```

Using a value after moving it is refused:

```blood refused=use_after_move
pub fn keep(move s: str) -> u64 { s.len() }

pub fn twice(move s: str) -> u64 { keep(move s) + s.len() }
```

## Views

A **view** is a read-only borrow kept in a variable. `let w = v[0]` makes `w` a view of `v[0]`, not a copy. Slices such as `s[1..4]` are views too.

A view **locks** the place it points into for as long as the view is still used. The loan ends at the view's last use, not at the end of the block:

```blood
pub fn first_len(mut v: Vec<str>) -> u64 {
    let w = v[0]
    let n = w.len()
    v.push("x")          // fine: w is never used again
    n
}

test "loan ends at last use" {
    let v: Vec<str> = ["abc"]
    assert first_len(mut v) == 3
}
```

Use the view after the push, and the push is refused, because a push can move the list's storage and leave `w` pointing at freed memory:

```blood refused=live_view
pub fn first_len(mut v: Vec<str>) -> u64 {
    let w = v[0]
    v.push("x")
    w.len()
}
```

## Where views come from

The checker tracks each view's **origins**: the places it may point into. A function can return a view of its parameters, and the caller's arguments stay locked while the result is used:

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

You can say which parameters a result may borrow from with `from { a, b }` on the return type. A view of a local variable can never be returned (`view_escapes`).

## Copies are explicit

Blood never copies heap memory behind your back. `.clone()` makes a deep copy, and you can see each one in the code:

```blood
pub struct User { name: str, tags: Vec<str> }

test "clone is visible" {
    let a = User { name: "ada", tags: ["admin"] }
    let b = a.clone()
    b.tags.push("ops")
    assert a.tags.len() == 1 && b.tags.len() == 2
}
```

To get an owner from a view, use `.to_owned()` for a `view T`, or `.to_vec()` for a slice.

When you're deciding how to pass something, go down this ladder and stop at the first step that works:

1. **Borrow.** Pass it as a plain parameter, or keep a view with `v[i]` or `get_view`.
2. **Move** it, if the caller is done with it.
3. **Copy** it with `.clone()`, `.to_owned()` or `.to_vec()`.

A local's last use moves it for free, so you rarely need to think about step 2.

## Types decide how they're passed

| Kind | Declared with | On assignment |
|---|---|---|
| Copy | `@derive(Copy)` | Copied bit for bit |
| Affine (default) | nothing | Moved; `.clone()` for a second copy |
| Linear | `linear struct` / `linear enum` | Moved, and must be consumed exactly once |

[Linear types](linear-types) are how Blood makes sure files get closed and tasks get joined.

## What the checker gives you

- No use after free, no double free, no use after move.
- No writing to data while something else reads it, within a thread and across threads.
- No iterator invalidation: `for x in mut xs` locks `xs` for the loop.

> [!WARNING]
> The ownership checker has [known gaps](https://github.com/anomalyco/blood/blob/main/.github/SECURITY.md#what-blood-does-and-doesnt-protect) while Blood is pre-alpha. The compiler also inserts run-time checks that trap with `use_after_free`, `double_free` or `change_under_view` where the static checker can't decide.

Next: [the sixteen rules](ownership-rules) that say exactly what the checker accepts.
