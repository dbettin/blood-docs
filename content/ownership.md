---
title: Ownership
description: Every value has one owner, and the compiler refuses code that uses a value after it's gone.
---

Blood has no garbage collector. The compiler tracks which variable owns each value and which code is borrowing it. Think of a book you own. Several friends can read it at once, or one can take it to write notes in, and after you give it away you can't lend it to anyone.

## Owners and borrows

The owner frees the value. Until then other code can borrow it, with either many readers at once or a single writer.

The rules are close to Rust's, but you never write a lifetime. For each function, the checker works out what its result can point into and what it can change, and then checks every caller against that.

> [!RUST]
> There's no `'a`, and no `&` or `&mut` in types. Parameters and call sites say `mut` or `move` instead, and you don't need `mem::replace`. Blood also accepts some code Rust refuses, such as a `mut` call that changes a different field from the one you're viewing (see [the ownership rules](ownership-rules)).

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

The checker refuses a write to a read-only parameter:

```blood refused=cannot_mutate_immutable_borrow
pub fn add(xs: Vec<u64>, x: u64) { xs.push(x) }
```

It also refuses any use of a value after it has moved:

```blood refused=use_after_move
pub fn keep(move s: str) -> u64 { s.len() }

pub fn twice(move s: str) -> u64 { keep(move s) + s.len() }
```

## Views

When you write `let w = v[0]`, `w` is a view of `v[0]`: a read-only borrow kept in a variable, with nothing copied. Slices such as `s[1..4]` are views too.

While a view is alive, the place it points into is locked. The lock lasts until the view's last use, which can come well before the end of the block:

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

If you use the view after the push, the push is refused, because it could move the list's storage and leave `w` pointing at freed memory:

```blood refused=live_view
pub fn first_len(mut v: Vec<str>) -> u64 {
    let w = v[0]
    v.push("x")
    w.len()
}
```

## Where views come from

The places a view may point into are called its origins. A function can return a view of its parameters, and then the caller's arguments stay locked for as long as the result is used:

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

Blood never copies heap memory unless you ask. `.clone()` makes a deep copy:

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

Borrow by default: pass a plain parameter, or keep a view with `v[i]` or `get_view`. If the caller is done with a value, move it. You often don't have to write that, because a local's last use moves it automatically. Copy with `.clone()`, `.to_owned()` or `.to_vec()` only when neither works.

## Copy, affine and linear types

| Kind | Declared with | On assignment |
|---|---|---|
| Copy | `@derive(Copy)` | Copied bit for bit |
| Affine (default) | nothing | Moved; `.clone()` for a second copy |
| Linear | `linear struct` / `linear enum` | Moved, and must be consumed exactly once |

Open files and running tasks are [linear](linear-types), which is how the compiler catches a file you never close or a task you never join.

## What the checker refuses

- Using a value after it was freed or moved, and freeing it twice.
- Writing to data while something else reads it, in one thread or across threads.
- Changing a list while you loop over it: `for x in mut xs` locks `xs` for the loop.

> [!WARNING]
> The ownership checker has [known gaps](https://github.com/anomalyco/blood/blob/HEAD/.github/SECURITY.md#what-blood-does-and-doesnt-protect) while Blood is pre-alpha, and still accepts some unsafe programs. The two gaps the 0.0.20 release notes listed were fixed for 0.0.21: changing a detached-copy `is` binding in place is now refused with `cannot_mutate_immutable_borrow` (#276), and a write-level read is no longer folded into an active storage slot (#61). Where the checker can't decide, the compiler adds run-time checks that trap with `empty_read`, `use_after_free`, `double_free` or `change_under_view`.

Exactly what the checker accepts is set out in [the sixteen rules](ownership-rules).
