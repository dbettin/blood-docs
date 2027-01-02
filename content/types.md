---
title: Types
description: Most Blood code is built from a dozen types that are always in scope. When none of them fits, you declare your own with struct or enum.
---

You never import the types in this table.

<div class="glance">

| Type | Looks like | What it's for |
|---|---|---|
| [`bool`](basics#variables) | `true` | Yes or no |
| [`u64`, `i64`](basics#numbers) | `42`, `-7` | Whole numbers. `u` types can't go below zero, and the number is the size in bits |
| [`f64`](basics#numbers) | `3.14` | Numbers with a fraction |
| [`str`](strings) | `"hi"` | Text, always valid UTF-8 |
| [`struct`](#structs) | `Row { name: "a" }` | A type of your own, with named fields |
| [`enum`](#enums) | `.Tick(3)` | A value that is one of several variants |
| [`(A, B)`](#tuples) | `("ada", 36)` | Two or more values, without naming a struct |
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

## Structs

A struct gives a name to a group of values that travel together, such as a row from a file or the settings for a server. A field can have a default after `=`:

```blood
pub struct Row {
    name: str
    n: u64 = 0
    tag: str = "none"
}

test "building structs" {
    let a = Row { name: "first" }
    assert a.n == 0 && a.tag == "none"

    let b = Row { n: 6, ..a }
    assert b.name == "first" && b.n == 6

    let name = "short"
    let c = Row { name, n: 1 }
    assert c.name == "short"
}
```

A literal can leave out any field that has a default. `..a` fills in the rest from `a`, and moves out the fields that aren't `Copy`. `Row { name }` is short for `Row { name: name }`. Separate fields with newlines or commas. When building a value takes more than filling in fields, write a [constructor](methods#constructors) such as `Row.new(name)`.

A struct can't contain itself. Put the inner one in a `Vec` or a [`Box`](#box). An `Option<Row>` field doesn't help, because it still holds a whole `Row`.

## Enums

Use an enum when a value is exactly one of a few cases, such as a parsed command or the state of a connection. Each variant can carry its own data, in a tuple or in named fields, or none:

```blood
pub enum Event {
    Tick(u64)
    Key { code: u32, shift: bool }
    Quit
}

pub fn describe(e: Event) -> str {
    match e {
        .Tick(n) => "tick $n"
        .Key { code, shift } => if shift { "KEY $code" } else { "key $code" }
        .Quit => "quit"
    }
}

test "enums" {
    assert describe(.Tick(3)) == "tick 3"
    assert describe(Event.Key { code: 65, shift: true }) == "KEY 65"
    assert describe(.Quit) == "quit"
}
```

Write `Event.Tick(3)`, or `.Tick(3)` where the type is already known. Bare `Some(x)` and `Ok(x)` aren't values: write `.Some(x)` or `Option.Some(x)`. In patterns both work.

An enum can hold itself. Each nested value has one owner, and `.clone()` copies the whole tree without using the stack:

```blood
pub enum Expr {
    Num(i64)
    Add { a: Expr, b: Expr }
}

pub fn eval(e: Expr) -> i64 {
    match e {
        .Num(n) => n
        .Add { a, b } => eval(a) + eval(b)
    }
}

test "recursive enum" {
    let e = Expr.Add { a: .Num(2), b: .Add { a: .Num(3), b: .Num(4) } }
    assert eval(e) == 9
}
```

### Use an enum for exclusive states

With two `bool` fields, a door can be open and locked at once:

```blood show
@derive(Copy) pub struct Door { pub open: bool, pub locked: bool }
```

An enum is one variant at a time. That state can't exist:

```blood show
@derive(Copy) pub enum Door { Open, Closed, Locked }
```

## Tuples

A tuple holds a few values without a type name. It's handy for returning two results from a function. Once the values need names, make a struct.

```blood
pub fn min_max(a: u64, b: u64) -> (u64, u64) {
    if a < b { (a, b) } else { (b, a) }
}

test "tuples" {
    let p = min_max(9, 2)
    assert p.0 == 2 && p.1 == 9
    let (lo, hi) = min_max(1, 5)
    assert lo + hi == 6
}
```

## Option

Blood has no null. A value that might be missing has the type `Option<T>`. Before you use what's inside, the compiler makes you say what happens when there's nothing:

```blood
pub fn nickname(name: str) -> Option<str> {
    if name == "Elizabeth" { .Some("Liz") } else { .None }
}

test "three ways to open an Option" {
    assert (nickname("Bo") ?? "no nickname") == "no nickname"

    if nickname("Elizabeth") is .Some(n) { assert n == "Liz" }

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

A `str` always holds text and a `u64` always holds a number. You can't pass an `Option` where a plain value is expected:

```blood refused=type_mismatch
pub fn shout(name: str) -> str { "$name!" }

pub fn greet(name: Option<str>) -> str { shout(name) }
```

The other way round, a function that returns `Option<u64>` has to return `.Some(3)`, not `3`. If you write `null` out of habit, the error tells you to use `.None`.

A field without a default must be set, even an `Option`. Give it `= .None` so callers can leave it out:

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

JSON does have null. An `Option` field reads `null` and a missing key as `.None`. Any other field refuses `null` with `std.json.Bad`:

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

Blood functions list their errors in [`fails`](errors) instead of returning a `Result`. You meet `Result` when you want to keep a call's outcome in a variable and look at it later. Put `try` in front of the call:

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
| `r.ok()`, `r.err()` | An `Option` with the value, or with the error |
| `r.map_err(f)` | The same result with its error changed by `f` |

A function can also return a `Result` itself, when the error is a plain value you'd rather not declare as an error type. Build one with `.Ok` and `.Err`. Inside a function that returns the same `Result`, `?` unwraps an `.Ok` and returns an `.Err` straight to the caller:

```blood
pub fn half(n: u64) -> Result<u64, str> {
    if n % 2 == 1 { return .Err("odd") }
    .Ok(n / 2)
}

pub fn quarter(n: u64) -> Result<u64, str> {
    let h = half(n)?
    half(h)
}

test "return a Result" {
    assert quarter(8) == .Ok(2)
    assert quarter(6) == .Err("odd")
}
```

Use `Option` when a missing value needs no explanation, such as a search that finds nothing. Use `fails` when the caller will want the reason.

## Vec and slices

| Type | What it is |
|---|---|
| `[T; N]` | A fixed-size array stored inline |
| `Vec<T>` | A list that owns its items and can grow |
| `[T]` | A slice: part of an array or `Vec`, borrowed without copying |

An array has a length fixed in its type. `[0; 5]` fills one with five zeros, and arrays nest for a grid. `to_vec()` copies one into a `Vec`:

```blood
test "fixed-size arrays" {
    let a: [i64; 5] = [0; 5]
    a[4] = 100
    let grid: [[i64; 3]; 2] = [[1, 2, 3], [4, 5, 6]]
    grid[1][2] = 60
    assert grid[1][2] == 60 && a.len() == 5
    let v: Vec<i64> = a.to_vec()
    assert "$v" == "[0, 0, 0, 0, 100]"
}
```

If a function only reads a list, give it a `[T]` parameter. Callers can pass an array, a `Vec` or part of either:

```blood
pub fn sum(xs: [u64]) -> u64 {
    let t: u64 = 0
    for x in xs { t += x }
    t
}

test "a list and part of it" {
    let fixed: [u64; 3] = [1, 2, 3]
    let xs: Vec<u64> = [1, 2, 3]
    xs.push(4)
    assert sum(fixed) == 6
    assert sum(xs) == 10
    assert sum(xs[1..3]) == 5
    assert xs.get_view(9) is .None
}
```

An index past the end, such as `xs[9]` on a short list, stops the program. `get_view` returns `.None` instead. It lends the item in place as an `Option<view T>`. Call `cloned()` on it to get an `Option<T>` you can keep after the list changes. `Map.get_view` works the same way, and `Map.lookup` returns a copy. `[]` is an empty `Vec`, `Map` or `Set`, whichever the type says.

```blood
test "keep a copy of what you looked at" {
    let names: Vec<str> = ["ada", "bo"]
    let first: Option<str> = names.get_view(0).cloned()
    assert first == .Some("ada")
    assert names.get_view(5).cloned() is .None
}
```

A value whose type is `view Vec<T>`, such as the `v` in `vs.get_view(0) is .Some(v)`, doesn't pass to a `[T]` parameter. The call is refused with `type_mismatch`. Pass `v.view_of()`.

`std.slice` has the helpers you'd otherwise write as a loop. `first`, `last`, `get`, `find`, `min_by_key` and `max_by_key` lend the item as an `Option<view T>`:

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

A `std.NonEmptyVec<T>` always holds at least one item. Its `first` and `last` return the item itself, with no `Option` to unwrap. Build one with `one(x)`, `filled(n, x)`, or `from_vec`, which gives the `Vec` back in `.Err` when it's empty. `pop` returns `.None` rather than remove the last item:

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

`get_masked(i)` and `set_masked(i, x)` use the index `i & (len - 1)`, which is always in range. That equals `i % len` only when the length is a power of two. Use them for a ring buffer of 4, 8 or 16 slots:

```blood
test "a ring buffer of four slots" {
    let ring = std.NonEmptyVec.filled(std.NonZeroU64.new(4) ?? 1, 0u64)
    for tick in 0..6u64 { ring.set_masked(tick, tick * 10) }
    assert ring.get_masked(4) == 40
    assert ring.get_masked(1) == 50
    assert ring.get_masked(2) == 20
}
```

## Map and Set

A `Map` finds a value by its key, such as a user by name or a count by word. A `Set` is the keys alone, for asking whether you've seen something before.

```blood
test "look up and collect" {
    let ages: Map<str, u64> = Map.new()
    ages.insert("ada", 36)
    ages.insert("alan", 41)
    assert ages.len() == 2
    assert (ages.lookup("ada") ?? 0) == 36
    assert ages.lookup("grace") is .None

    let seen: Set<str> = Set.new()
    assert seen.insert("tea")
    assert !seen.insert("tea")
}
```

Blood has no map literal. `[]` is an empty `Map`, but a literal with entries is refused with `syntax_error`. Start from `Map.new()` and call `insert`:

```blood refused=syntax_error
test "no map literal" {
    let m: Map<str, u64> = ["a": 1]
}
```

`Set.insert` returns `true` only when the value is new. `Map` keeps insertion order until you remove a key. For an order that survives removals, use `std.OrderedMap`.

> [!WARNING]
> `Map` and `Set` hash without a random seed. They're fast and their order repeats from run to run. Someone who chooses the keys can still make lookups slow. For keys from users or the network, use [`std.SecureMap`](#securemap).

### SecureMap

`std.SecureMap<K, V>` hashes with SipHash-1-3 and a random key of its own. An attacker who doesn't know the key can't pick colliding keys. `std.SecureMap.new()` needs `std.sys.Random`. In tests and compile-time code, `with_key(key)` takes a fixed key.

```blood
test "secure map for untrusted keys" {
    provide { std.sys.Random.Fixed } {
        let m: std.SecureMap<str, u64> = std.SecureMap.new()?
        m.insert("x-forwarded-for", 1)
        assert m.get_view_str("x-forwarded-for") is .Some(_)
    }
}
```

The `http` package doesn't put request headers in a map. It scans them in order, and accepts at most 32 on HTTP/1.1 unless you raise `http.ConnLimits.max_headers`.

### Combining maps

These build a new `Map` from others. They take the maps by `move` and reuse their keys and values. Clone a map first if you still need the original.

| Write | To get |
|---|---|
| `Map.union_with(move a, move b, f)` | Every key from both. For a key in both, `f` combines the values |
| `Map.intersection_with(move a, move b, f)` | Only the keys in both, with `f` combining the values |
| `Map.difference(move a, b)` | The keys of `a` that aren't in `b` |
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

Each closure parameter needs `move`. Without it the closure is refused with `convention_mismatch`. `Set` has `Set.union`, `Set.intersection` and `Set.difference`, with no closure.

## Other collections

`std.BTreeMap<K, V>` and `std.BTreeSet<T>` keep their keys sorted by `Ord`. Reach for them when you read keys in order, want the smallest or largest key, or need a range with `std.Bound`:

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

A `BTreeMap`'s values may be [linear](linear-types), such as open files. `into_values` takes the map apart and returns them in key order.

`std.BinaryHeap<T>` is a priority queue whose `pop` returns the largest item. Wrap items in `std.Reverse` to get the smallest first:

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

## Box

A `Box<T>` owns one value on the heap. The box itself is an 8-byte handle on 64-bit targets. You need one when a struct contains its own type, as in this linked list:

```blood
pub struct Node { n: u64, next: Option<Box<Node>> = .None }

test "a list of two nodes" {
    let last = Node { n: 2 }
    let first = Node { n: 1, next: .Some(Box.new(move last)) }
    assert first.n == 1 && first.next.is_some()
}
```

| Call | What it does |
|---|---|
| `Box.new(x)` | Makes a box |
| `.view()` | Reads the value |
| `.set(x)` | Replaces the value |
| `.take()` | Moves the value out |
| `.view_of()`, `.view_of_mut()` | Lends the box as a slice of one element |

## Ordering

`cmp` compares two values and returns `.Less`, `.Equal` or `.Greater`. You'll mostly use it to sort by your own rule, returning an `Ordering` from the closure:

```blood
test "longest first" {
    let words: Vec<str> = ["fig", "banana", "plum"]
    words.sort_by { a, b => b.len().cmp(a.len()) }
    assert words[0] == "banana" && words[2] == "fig"
}
```

[Generics and traits](generics-traits#ord) shows how to give your own type an order.

## Copy, affine and linear

Every type is one of three kinds. You pick the kind where you declare the type, and it decides what `let b = a` does:

| Kind | Declared with | On assignment |
|---|---|---|
| Copy | `@derive(Copy)` | Copied bit for bit, like a number |
| Affine | nothing, the default | Moved. `.clone()` makes a second copy |
| Linear | `linear struct` or `linear enum` | Moved, and must be used up exactly once |

`.clone()` is built in for every type whose fields can be cloned. [Linear types](linear-types) covers the third kind, and [Conversions](conversions) covers turning one type into another.

## Layout

You rarely need to think about layout. `std.mem.size_of<T>()` and `std.mem.align_of<T>()` report it. `@repr(C)` gives a struct C's layout for [FFI](ffi). `@align(N)` raises its alignment, and `@derive(std.SoA)` stores each field in a column of its own for [faster loops](performance).

## Common error types

You'll see these in the `fails` lists of std functions:

| Error | Means |
|---|---|
| `NotFound` | The key, text or item isn't there |
| `Malformed` | The input isn't in the expected form. `at` says where |
| `std.Overflow` | The number doesn't fit the type |
| `std.sys.IoError` | A file or stream operation went wrong. It has the kind of problem and the path |
| `std.tasks.Cancelled` | The task was told to stop |
| `std.tasks.Timeout` | Time ran out |

Your own error types are ordinary structs or enums. [Errors](errors#declare-what-can-fail) shows how to declare one.
