---
title: Common types
description: These types turn up in almost every Blood program. You don't need to import any of them.
---

<div class="glance">

| Type | Looks like | What it's for |
|---|---|---|
| [`bool`](basics#variables) | `true` | Yes or no |
| [`u64`, `i64`](basics#numbers) | `42`, `-7` | Whole numbers. `u` types can't go below zero, and the number is the size in bits |
| [`f64`](basics#numbers) | `3.14` | Numbers with a fraction |
| [`str`](text-bytes) | `"hi"` | Text, always valid UTF-8 |
| [`(A, B)`](types) | `("ada", 36)` | Two or more values together, without naming a struct |
| [`Option<T>`](#option) | `.Some(3)`, `.None` | A value that may not be there |
| [`Result<T, E>`](#result) | `.Ok(3)`, `.Err(e)` | A value, or the error you got in its place |
| [`Vec<T>`](#vec-and-slices) | `[1, 2, 3]` | A list that can grow |
| [`[T]`](#vec-and-slices) | `xs[1..3]` | Part of a list, borrowed without copying it |
| [`Map<K, V>`](#map-and-set) | `Map.new()` | Values you look up by key |
| [`Set<T>`](#map-and-set) | `Set.new()` | Values with no repeats |
| [`std.BTreeMap<K, V>`](#other-collections) | `std.BTreeMap.new()` | A map kept in key order |
| [`Box<T>`](#box) | `Box.new(x)` | One value kept on the heap |
| [`Ordering`](#ordering) | `.Less` | Which of two values comes first |

</div>

## Option

Blood has no null. A value that might be missing has the type `Option<T>`. Before you can use the value inside, the compiler makes you say what happens when there isn't one.

```blood
pub fn nickname(name: str) -> Option<str> {
    if name == "Elizabeth" { .Some("Liz") } else { .None }
}

test "three ways to open an Option" {
    // A fallback
    assert (nickname("Bo") ?? "no nickname") == "no nickname"

    // Only when there is one
    if nickname("Elizabeth") is .Some(n) { assert n == "Liz" }

    // Both cases
    let text = match nickname("Bo") {
        .Some(n) => "call me $n"
        .None => "just Bo"
    }
    assert text == "just Bo"
}
```

| Write | To get |
|---|---|
| `o ?? x` | The value, or `x` when there is none |
| `o?` | The value. If there is none, the function returns `.None` |
| `o.is_some()`, `o.is_none()` | A `bool` |
| `o.map(f)` | `f` applied to the value, if there is one |
| `o.ok_or(e)` | A `Result`, with `e` as the error when it's empty |

### No null

A `str` always holds text and a `u64` always holds a number. Neither can be missing, so you never check for that before you use one. If a value can be missing, its type is `Option`, and you can't pass it where a plain value is expected:

```blood refused=type_mismatch
pub fn shout(name: str) -> str { "$name!" }

pub fn greet(name: Option<str>) -> str { shout(name) }
```

This works the other way round too. A function that returns `Option<u64>` has to return `.Some(3)`, because a bare `3` is refused. If you write `null` out of habit, the compiler's error tells you to use `.None`.

A struct field without a default must be set, even when it's an `Option`. Give it `= .None` if people should be able to leave it out:

```blood
pub struct Contact {
    name: str
    email: Option<str> = .None
}

pub fn label(c: Contact) -> str {
    match c.email {
        .Some(e) => "${c.name} <$e>"
        .None => c.name.clone()
    }
}

test "a contact without an email" {
    assert label(Contact { name: "Ada" }) == "Ada"
    assert label(Contact { name: "Bo", email: .Some("bo@x.org") }) == "Bo <bo@x.org>"
}
```

JSON does have null. An `Option` field reads both `null` and a missing key as `.None`. A field of any other type refuses `null` with `std.json.Bad`:

```blood
@derive(std.Json)
pub struct User { name: str, email: Option<str> }

test "null in JSON" {
    let a = std.json.decode<User>(r#"{"name":"Ada","email":null}"#)?
    assert a.email is .None
    let b = std.json.decode<User>(r#"{"name":"Ada"}"#)?
    assert b.email is .None
    assert (try std.json.decode<User>(r#"{"name":null}"#)).is_err()
}
```

| In another language | In Blood |
|---|---|
| `string \| null`, `String?` | `Option<str>` |
| `x ?? y`, `x ?: y` | `x ?? y` |
| `x!`, `x!!` | `x.get()?`, which fails with `NotFound` when there is no value |
| A nullable SQL column | An `Option` field in your [`sql.Row`](sql) |
| A C pointer that may be `NULL` | An `Option` in the [`extern service`](ffi#null) |

## Result

Blood functions don't usually return a `Result`. They list their errors in [`fails`](errors). When you want to keep the outcome of a call in a variable, put `try` in front of the call. That gives you a `Result<T, E>`:

```blood
@derive(Show)
pub struct TooYoung { by: u64 }

pub fn check_age(age: u64) -> u64 fails { TooYoung } {
    if age < 18 { fail TooYoung { by: 18 - age } }
    age
}

test "keep the outcome" {
    let r = try check_age(15)
    match r {
        .Ok(age) => assert age >= 18
        .Err(e) => assert e.by == 3
    }
    assert (try check_age(20)).is_ok()
}
```

| Write | To get |
|---|---|
| `r ?? x` | The value, or `x` if it failed |
| `r.is_ok()`, `r.is_err()` | A `bool` |
| `r.ok()` | An `Option` with the value, dropping the error |
| `r.err()` | An `Option` with the error, dropping the value |
| `r.map_err(f)` | The same result with its error changed by `f` |

> [!TIP]
> Use `Option` when a missing value needs no explanation, such as a search that finds nothing. Use `fails` when the caller will want the reason.

## Vec and slices

A `Vec` owns its items and can grow. If a function only reads a list, have it take a slice, `[T]`. Callers can then pass a `Vec`, an array or part of either.

```blood
pub fn sum(xs: [u64]) -> u64 {
    let t: u64 = 0
    for x in xs { t += x }
    t
}

test "a list and part of it" {
    let xs: Vec<u64> = [1, 2, 3]
    xs.push(4)
    assert sum(xs) == 10
    assert sum(xs[1..3]) == 5
    assert xs.get_view(9) is .None
}
```

`xs[9]` on that list would stop the program. When an index might be out of range, use `get_view`, which returns an `Option`.

`get_view` lends you the item in place, as an `Option<view T>`, without copying it. When you need to keep the value after the list changes or goes away, call `cloned()` on the result. It turns the `Option<view T>` into an `Option<T>` that you own. `Map.get_view` works the same way. `Map.lookup` already returns a copy, so it doesn't need `cloned()`.

```blood
test "keep a copy of what you looked at" {
    let names: Vec<str> = ["ada", "bo"]
    let first: Option<str> = names.get_view(0).cloned()
    assert first == .Some("ada")
    assert names.get_view(5).cloned() is .None

    let ages: Map<str, u64> = Map.new()
    ages.insert("ada", 36)
    assert ages.get_view("ada").cloned() == .Some(36)
}
```

Since 0.0.29, `std.slice` has the helpers you'd otherwise write as a loop. Each takes a slice, so a `Vec` works too. `std.slice.first`, `std.slice.last`, `get`, `find`, `std.slice.min_by_key` and `max_by_key` lend the item as an `Option<view T>`, like `get_view`. `Vec.sorted_by_key` sorts a list it takes over, and `Option.view_of` lends what an `Option` holds without moving it:

```blood
test "slice helpers" {
    let xs: [u64] = [3, 1, 4, 1, 5]
    assert std.slice.count(xs, { x => x == 1 }) == 2
    assert std.slice.find(xs, { x => x > 3 }) == .Some(4)
    assert std.slice.first(xs) == .Some(3) && std.slice.get(xs, 9) == .None
    assert std.slice.fold(xs, 0, { total, x => total + x }) == 14
    assert std.slice.map(xs, { x => x * 2 }) == [6, 2, 8, 2, 10]
    assert std.slice.max_by_key(xs, { x => x }) == .Some(5)

    let words: Vec<str> = ["pear", "fig", "apple"]
    assert words.sorted_by_key({ w => w.len() }) == ["fig", "pear", "apple"]
}
```

### A list that is never empty

A `std.NonEmptyVec<T>` always holds at least one item. Take one when an empty list makes no sense, such as the readings of a sensor that has reported at least once. `first` and `last` then return the item itself, not an `Option`.

You build one with `one(x)`, or `filled(n, x)` for `n` copies of `x`, where `n` is a `std.NonZeroU64`. `from_vec` converts a `Vec` without copying it. If the `Vec` is empty, you get `.Err` with the same `Vec` back. `pop` returns `.None` instead of removing the last item.

```blood
pub fn latest(readings: std.NonEmptyVec<u64>) -> u64 { readings.last() }

test "a list that is never empty" {
    let xs = std.NonEmptyVec.one(3u64)
    xs.push(9)
    assert xs.first() == 3 && latest(xs) == 9
    assert xs.pop() == .Some(9)
    assert xs.pop() is .None
    assert xs.len() == 1

    let empty: Vec<u64> = []
    assert std.NonEmptyVec.from_vec(move empty) is .Err(_)
    let full: Vec<u64> = [4, 5]
    if std.NonEmptyVec.from_vec(move full) is .Ok(v) { assert latest(v) == 5 }
}
```

`get_masked(i)` and `set_masked(i, x)` never fail either. They use the index `i & (len - 1)`, which is always in range. That equals `i % len` only when the length is a power of two, so use them for a ring buffer of 4, 8 or 16 slots:

```blood
test "a ring buffer of four slots" {
    let ring = std.NonEmptyVec.filled(std.NonZeroU64.new(4) ?? 1, 0u64)
    for tick in 0..6u64 { ring.set_masked(tick, tick * 10) }
    assert ring.get_masked(4) == 40
    assert ring.get_masked(1) == 50
    assert ring.get_masked(2) == 20
}
```

On a list of 3, `get_masked(1)` and `get_masked(0)` both read slot 0. For an index that may be out of range, use `get`, which returns an `Option`, or `set`, which fails with `NotFound`.

## Map and Set

```blood
test "look up and collect" {
    let ages: Map<str, u64> = Map.new()
    ages.insert("ada", 36)
    assert (ages.lookup("ada") ?? 0) == 36
    assert ages.lookup("bo") is .None

    let seen: Set<str> = Set.new()
    assert seen.insert("tea")
    assert !seen.insert("tea")
}
```

`Set.insert` returns `true` only if the value wasn't in the set yet. If an attacker could choose the keys, as in a web server, use [`std.SecureMap`](types#securemap).

## Other collections

`Map` and `Set` don't sort their keys. When you want items in sorted order, or the largest one first, use one of these. Write them with the `std.` prefix.

`std.BTreeMap<K, V>` and `std.BTreeSet<T>` keep their keys sorted by `std.Ord`. Lookups, inserts and removes take time proportional to log n. Use them to read keys in order, to take the smallest or largest, or to ask for a range with `std.Bound` (`.Included(x)`, `.Excluded(x)` or `.Unbounded`):

```blood
test "keys in order" {
    let scores: std.BTreeMap<str, u64> = std.BTreeMap.new()
    scores.insert("cy", 7)
    scores.insert("ada", 9)
    scores.insert("bo", 3)
    assert scores.keys_cloned() == ["ada", "bo", "cy"]
    assert scores.first_key_value_cloned() == .Some(("ada", 9))
    assert scores.get_view("bo").cloned() == .Some(3)

    let days: std.BTreeSet<u64> = std.BTreeSet.new()
    days.insert(30)
    days.insert(2)
    days.insert(14)
    assert days.range_cloned(.Included(2), .Excluded(30)) == [2, 14]
}
```

Since 0.0.29 a `BTreeMap`'s values may be linear, so it can hold file handles or other values that must be closed. `BTreeMap.into_values` takes the map apart and returns its values in key order, for you to consume one by one.

`std.BinaryHeap<T>` is a priority queue. `pop` always returns the largest item. To get the smallest first, store each item in a `std.Reverse`:

```blood
test "the biggest job first" {
    let jobs: std.BinaryHeap<u64> = std.BinaryHeap.new()
    jobs.push(2)
    jobs.push(9)
    jobs.push(5)
    assert jobs.pop() == .Some(9)
    assert jobs.pop() == .Some(5)

    let soonest: std.BinaryHeap<std.Reverse<u64>> = std.BinaryHeap.new()
    soonest.push(std.Reverse.new(30))
    soonest.push(std.Reverse.new(10))
    assert soonest.pop() is .Some(r) && r.value == 10
}
```

### Combining maps

These functions build a new `Map` from others. They take the maps by `move` and reuse their keys and values without cloning them. Clone a map yourself first if you still need it.

| Write | To get |
|---|---|
| `Map.union_with(move a, move b, f)` | Every key from both. For a key in both, `f` combines the two values |
| `Map.intersection_with(move a, move b, f)` | Only the keys in both, with `f` combining the values |
| `Map.difference(move a, b)` | The keys of `a` that aren't in `b`. `b` is only read |
| `m.filter(f)` | The entries for which `f(key, value)` is `true` |
| `m.map_values(f)` | The same keys, with `f` applied to each value |

```blood
test "combine two days of orders" {
    let mon: Map<str, u64> = Map.new()
    mon.insert("tea", 2)
    mon.insert("cake", 1)
    let tue: Map<str, u64> = Map.new()
    tue.insert("tea", 3)
    tue.insert("soup", 4)

    let both = Map.union_with(move mon, move tue) { move a, move b => a + b }
    assert both.lookup("tea") == .Some(5) && both.len() == 3

    let big = both.filter { _, n => n >= 4 }
    let doubled = big.map_values { move n => n * 2 }
    assert doubled.lookup("soup") == .Some(8) && doubled.len() == 2
}

test "prices for what was ordered" {
    let price: Map<str, u64> = Map.new()
    price.insert("tea", 3)
    price.insert("cake", 4)
    let qty: Map<str, u64> = Map.new()
    qty.insert("tea", 2)

    let unsold = Map.difference(price.clone(), qty)
    assert unsold.lookup("cake") == .Some(4) && unsold.len() == 1
    let cost = Map.intersection_with(move price, move qty) { move p, move q => p * q }
    assert cost.lookup("tea") == .Some(6) && cost.len() == 1
}
```

The closures for `union_with`, `intersection_with` and `map_values` take their values by `move`, so you write `move` before each parameter. Without it the closure is refused with `convention_mismatch`. `Set` has the same operations without a closure: `Set.union`, `Set.intersection` and `Set.difference`.

## Box

A `Box` is a pointer that owns one value on the heap. You need one for a type that contains itself, like this linked list. A struct can't hold a whole copy of its own type, but it can hold a `Box` that points to one.

```blood
pub struct Node { n: u64, next: Option<Box<Node>> = .None }

test "a list of two nodes" {
    let last = Node { n: 2 }
    let first = Node { n: 1, next: .Some(Box.new(move last)) }
    assert first.n == 1 && first.next.is_some()
}
```

## Ordering

`cmp` compares two values and returns `.Less`, `.Equal` or `.Greater`. To sort by your own rule, return one from the closure:

```blood
test "longest first" {
    let words: Vec<str> = ["fig", "banana", "plum"]
    words.sort_by { a, b => b.len().cmp(a.len()) }
    assert words[0] == "banana" && words[2] == "fig"
}
```

## Common error types

Many `fails` lists include one of these from the standard library:

| Error | Means |
|---|---|
| `NotFound` | The key, text or item isn't there |
| `Malformed` | The input isn't in the expected form. `at` says where |
| `std.Overflow` | The number doesn't fit the type |
| `std.sys.IoError` | A file or stream operation went wrong. It has the kind of problem and the path |
| `std.tasks.Cancelled` | The task was told to stop |
| `std.tasks.Timeout` | Time ran out |

Your own error types are ordinary structs or enums. [Errors](errors#declare-what-can-fail) shows how to declare one.
