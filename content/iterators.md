---
title: Iterators
description: for can walk any value with a next method. Vec's map, filter and fold build their results right away, because Blood has no lazy iterator chains yet.
---

`for` walks slices, arrays and `Vec`s directly. Anything else it walks is an iterator: a value that implements `std.Iter<T>`.

An iterator's `next` method returns `.Some(item)` for each step and `.None` when it's done. Ranges such as `0..4` are iterators, and so is `s.chars()`.

## Writing your own iterator

```blood
pub struct Countdown { n: u64 }

impl std.Iter<u64> for Countdown {
    fn next(mut s: Self) -> Option<u64> {
        if s.n == 0 { return .None }
        s.n -= 1
        .Some(s.n + 1)
    }
}

test "for over a custom iterator" {
    let seen: Vec<u64> = []
    for x in (Countdown { n: 3 }) { seen.push(x) }
    let want: Vec<u64> = [3, 2, 1]
    assert seen == want
}
```

A struct literal in a `for` header needs parentheses, as `(Countdown { n: 3 })` has, because the parser would take its `{` for the loop body.

## Map, filter and fold

`Vec` has the usual methods that take a closure. Each one runs right away and walks the whole list:

```blood
test "map, filter and fold" {
    let xs: Vec<u64> = [1, 2, 3, 4]
    assert xs.map { x => x * 10 } == [10u64, 20, 30, 40]
    assert xs.filter { x => x % 2 == 0 } == [2u64, 4]
    assert xs.fold(0u64) { acc, x => acc + x } == 10
    assert xs.any { x => x > 3 } && xs.all { x => x > 0 }
    assert xs.count { x => x > 1 } == 3
    assert (xs.find { x => x > 2 } ?? 0) == 3
}
```

| Method | Returns |
|---|---|
| `map`, `filter` | A new `Vec` |
| `fold(init)` | One value built from every item |
| `any`, `all` | A `bool` |
| `count` | How many items pass |
| `find`, `find_index` | The first item that passes, or its index, as an `Option` |
| `for_each` | `()`, after running the closure on each item |
| `retain` | `()`, after dropping the items that fail from the `Vec` itself |

Each of `map` and `filter` builds a whole new `Vec`. To filter and transform in one pass, use a [comprehension](comprehensions).

## No lazy chains

There are no lazy adapters like `Map` or `Filter`, because a struct can't hold a closure that captures variables yet. A comprehension, a `for` loop or `std.iter.filter_map_fold` does the same job. `filter_map_fold` keeps, transforms and folds a slice without building a `Vec` in between:

```blood
test "filter, map and fold in one pass" {
    let xs: [u64; 5] = [1, 2, 3, 4, 5]
    let sum = std.iter.filter_map_fold(xs, 0, { x => x % 2 == 1 }, { x => x * x }, { move acc, move y => acc + y })
    assert sum == 35
}
```

Rust's `iter()`, `first()` and similar methods don't exist yet. [Missing features](missing-features#no-iterators-on-collections) lists what to write in their place.
