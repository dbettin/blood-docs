---
title: Ownership
description: Every value has one owner, and the compiler refuses code that uses a value after it's gone.
---

Blood has no garbage collector. Instead, the compiler tracks which variable owns each value and which code is borrowing it. It works like a book you own: several friends can read it at the same time, or one friend can borrow it to write notes in. Once you give it away, you can't lend it to anyone.

## Owners and borrows

The owner frees the value. Until then, other code can borrow it. You can have many readers at once or a single writer.

The rules are close to Rust's, but you never write a lifetime. Instead, the checker works out for each function what its result can point into and what the function can change. Then it checks every call against that.

> [!RUST]
> There's no `'a`, and no `&` or `&mut` in types. Parameters and call sites say `mut` or `move` instead, and you don't need `mem::replace`. Blood also accepts some code Rust refuses, such as a `mut` call that changes a different field from the one you're viewing (see [the ownership rules](ownership-rules)). [References compared with Rust](references) goes through every difference.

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

When you write `let w = v[0]`, `w` is a view of `v[0]`: a read-only borrow that you keep in a variable. Nothing is copied. Slices such as `s[1..4]` are views too. [Views](views) covers every way to get one and keep one.

You can't change something while you still need a view of it. Once you've used the view for the last time you can, even if the block hasn't ended:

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

If you use `w` after the push, the compiler refuses the push. Adding an element can move the whole list to new memory, which would leave `w` pointing at freed memory:

```blood refused=live_view
pub fn first_len(mut v: Vec<str>) -> u64 {
    let w = v[0]
    v.push("x")
    w.len()
}
```

### Views of numbers and bools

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

## Where views come from

The values a view may point into are called its origins. A function can return a view of its parameters. The caller's arguments then stay borrowed for as long as it uses the result:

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

To limit which parameters a result may borrow from, write `from { a, b }` on the return type. You can never return a view of a local variable; the compiler reports `view_escapes`.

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

To get an owner from a view, use `.to_owned()` for a `view T`, or `.to_vec()` for a slice. A view of a number or `bool` that comes out of a pattern, `??` or `?` is already a plain value ([views of numbers and bools](ownership#views-of-numbers-and-bools)).

Most of the time you borrow: pass a plain parameter, or keep a view with `v[i]` or `get_view`. If the caller is done with a value, move it. You often don't have to write `move`, because the last use of a local moves it automatically. Copy with `.clone()`, `.to_owned()` or `.to_vec()` only when neither works.

## Copy, affine and linear types

| Kind | Declared with | On assignment |
|---|---|---|
| Copy | `@derive(Copy)` | Copied bit for bit |
| Affine (default) | nothing | Moved, or a [view](references#assigning-doesnt-always-move) if you only read the new name; `.clone()` for a second copy |
| Linear | `linear struct` / `linear enum` | Moved, and must be consumed exactly once |

Open files and running tasks are [linear](linear-types): the compiler makes you use up each one exactly once, and refuses code with a file you never close or a task you never join.

## What the checker refuses

- Using a value after it was freed or moved, and freeing it twice.
- Writing to data while something else reads it, in one thread or across threads.
- Changing a list while you loop over it: `for x in mut xs` locks `xs` for the loop.

> [!WARNING]
> The ownership checker has [known gaps](https://github.com/anomalyco/blood/blob/HEAD/.github/SECURITY.md#what-blood-does-and-doesnt-protect) while Blood is pre-alpha, and still accepts some unsafe programs. The two gaps the 0.0.20 release notes listed were fixed for 0.0.21: changing a detached-copy `is` binding in place is now refused with `cannot_mutate_immutable_borrow` (#276), and a write-level read is no longer folded into an active storage slot (#61). Nothing about borrows is checked while the program runs. The allocator and a few library types catch some bad frees at run time and stop the program with a `double_free` or `use_after_free` trap.

[The ownership rules](ownership-rules) go through each check with examples.
