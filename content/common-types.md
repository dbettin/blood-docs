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
| A nullable SQL column | An `Option` field in your [`sql.Row`](http-sql) |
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
