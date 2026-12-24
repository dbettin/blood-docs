---
title: Ownership
description: Who frees a value, who may read or change it, and what the compiler refuses.
---

## The short version

Every value has one **owner**, which frees it. Other code can **borrow** it: many readers at once, or one writer. The compiler checks this, so Blood needs no garbage collector.

The rules are close to Rust's, but **you never write a lifetime**. For each function, the checker works out what its result can point into and what it can change, then checks every caller against that.

> [!RUST]
> There's no `'a`, and no `&` or `&mut` in types. Parameters and call sites say `mut` or `move` instead, and you don't need `mem::replace`. Blood accepts some code Rust refuses, such as a `mut` call that changes a different field from the one you're viewing. See [The ownership rules](ownership-rules).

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

A view **locks** the place it points into until the view's last use, which can come before the end of the block:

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

If you use the view after the push, the push is refused. It could move the list's storage and leave `w` pointing at freed memory:

```blood refused=live_view
pub fn first_len(mut v: Vec<str>) -> u64 {
    let w = v[0]
    v.push("x")
    w.len()
}
```

## Where views come from

A view's **origins** are the places it may point into. When a function returns a view of its parameters, the caller's arguments stay locked while the result is used:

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

To choose how to pass a value, stop at the first of these that works:

1. **Borrow.** Pass it as a plain parameter, or keep a view with `v[i]` or `get_view`.
2. **Move** it, if the caller is done with it.
3. **Copy** it with `.clone()`, `.to_owned()` or `.to_vec()`.

A local's last use moves it automatically, so step 2 is often done for you.

## Types decide how they're passed

| Kind | Declared with | On assignment |
|---|---|---|
| Copy | `@derive(Copy)` | Copied bit for bit |
| Affine (default) | nothing | Moved; `.clone()` for a second copy |
| Linear | `linear struct` / `linear enum` | Moved, and must be consumed exactly once |

Blood uses [linear types](linear-types) to make sure files get closed and tasks get joined.

## What the checker refuses

- Using a value after it was freed or moved, and freeing it twice.
- Writing to data while something else reads it, in one thread or across threads.
- Changing a list while you loop over it: `for x in mut xs` locks `xs` for the loop.

> [!WARNING]
> The ownership checker has [known gaps](https://github.com/anomalyco/blood/blob/main/.github/SECURITY.md#what-blood-does-and-doesnt-protect) while Blood is pre-alpha, and still accepts some unsafe programs. The two gaps the 0.0.20 release notes listed were fixed for 0.0.21: changing a detached-copy `is` binding in place is now refused with `cannot_mutate_immutable_borrow` (#276), and a write-level read is no longer folded into an active storage slot (#61). Where the checker can't decide, the compiler adds run-time checks that trap with `empty_read`, `use_after_free`, `double_free` or `change_under_view`.

For exactly what the checker accepts, see [the sixteen rules](ownership-rules).
