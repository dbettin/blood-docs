---
title: for
description: A for loop walks a range, an array, a Vec or an iterator, and borrows each item unless you write mut or move.
---

`for` runs its body once for each item. `0..4` counts from 0 up to 3, and `1..=3` includes the 3:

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

## What for can walk

`for` takes a range, an array, a slice, a `Vec` or any value that implements [`std.Iter`](iterators). Other collections have a method that returns one of those:

| To walk | Write |
|---|---|
| The characters of a `str` | `for c in s.chars()` |
| The pairs of a `Map` | `for (k, v) in m.entries()`, which clones them |
| The keys of a `Map` | `for k in m.keys_view()` |
| A `Set` | `for x in set.items_view()` |
| The bytes of a `str` | `let bs: [u8] = s`, then `for b in bs` |

There's no `enumerate` and no `rev`. Loop over the indexes when you need them, as in `for i in 0..xs.len()`, and read `xs[i]`.

## Patterns in for

The name after `for` can be any pattern that always matches, so you can take a tuple or a struct apart right there:

```blood
test "for takes a pattern" {
    let pairs: Vec<(str, u64)> = [("ada", 9), ("max", 3)]
    let total: u64 = 0
    for (_, score) in pairs { total += score }
    assert total == 12
}
```

A struct comes apart the same way, as in [Patterns in let and for](patterns#patterns-in-let-and-for).

## for else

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

## A value from for

A `for` loop's value is `()` unless it ends with `break value`. Then `value` is the loop's value, and the `else` supplies one for a loop that runs out of items first:

```blood
pub fn first_over(xs: [u64], limit: u64) -> u64 {
    for x in xs { if x > limit { break x } } else { 0 }
}

test "a for loop with a value" {
    let xs: [u64; 3] = [4, 12, 7]
    assert first_over(xs, 10) == 12
    assert first_over(xs, 20) == 0
}
```

Without the `else`, the compiler refuses `break x` with `for_break_value_without_else`, because the loop would have no value when no item is over the limit:

```blood refused=for_break_value_without_else
pub fn first_over(xs: [u64], limit: u64) -> u64 {
    for x in xs { if x > limit { break x } }
}
```

For loops that build a new `Vec`, a [comprehension](comprehensions) is shorter.
