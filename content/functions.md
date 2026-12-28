---
title: Functions and closures
description: You can tell from a function's signature which arguments it may change or take, and which errors it can raise.
---

A Blood function declares in its first line which services it uses and which errors it can raise, so a caller can see both without reading the body.

## Signatures

```blood show
fn name<T>(param: Type, mut other: T) -> Result needs { Services } fails { Errors } requires cond ensures { r => cond }
```

Everything after the parameters is optional. The order is fixed: return type, then `needs`, then `fails`, then contracts.

| Part | Says |
|---|---|
| `-> R` | The return type. Leave it out for `()`. |
| `needs { ... }` | The [services](effects) the function uses |
| `fails { ... }` | The [errors](errors) it can raise |
| `requires`, `ensures` | [Checked contracts](refinement-contracts) |

The value of the last expression in the body is what the function returns. Use `return` to leave early.

## Parameter modes

| Parameter | The function gets | The caller writes |
|---|---|---|
| `x: T` | A read-only borrow | `f(x)` |
| `mut x: T` | A borrow it can change | `f(mut x)` |
| `move x: T` | Ownership | `f(move x)` |

The caller writes `mut` and `move` too, so you can tell from the call alone what it may change or take. Method calls are the exception: `v.push(1)` changes `v` without a `mut` in front of it.

```blood
pub fn bump(mut n: u64) { n += 1 }

test "mut parameter" {
    let n: u64 = 1
    bump(mut n)
    assert n == 2
}
```

## Methods

A function named `Type.name` whose first parameter is that type can be called with a dot:

```blood
pub struct Temp { c: f64 }

pub fn Temp.to_f(t: Temp) -> f64 { t.c * 9.0 / 5.0 + 32.0 }
pub fn Temp.warm(mut t: Temp, by: f64) { t.c += by }

test "methods" {
    let t = Temp { c: 20.0 }
    t.warm(5.0)
    assert t.to_f() == 77.0
}
```

You don't put plain methods in an `impl` block. Those blocks are only for implementing a [trait](generics-traits).

## Default arguments and options structs

A parameter can have a default value, and the caller can leave it out:

```blood
pub fn add(a: u64, b: u64 = 10) -> u64 { a + b }

test "default argument" {
    assert add(1) == 11
    assert add(1, 2) == 3
}
```

For several optional settings, take a struct whose fields have defaults. The caller can then write the fields as labeled arguments, and Blood builds the struct:

```blood
pub struct Opts { retries: u64 = 3, verbose: bool = false }

pub fn run(name: str, o: Opts) -> u64 { name.len() + o.retries }

test "options struct" {
    assert run("ab", retries: 5) == 7
    assert run("ab", .{ verbose: true }) == 5
    assert run("ab", Opts {}) == 5
}
```

`.{ ... }` is a struct literal that takes its type from the parameter. Many library functions take their options this way; `verify.property(seed: 494, trials: 200)` is one.

## Closures

To pass a piece of code to a function such as `filter` or `sort_by`, write a closure. A closure is a block in braces that starts with its parameters:

```blood
pub struct Row { n: u64, ok: bool }

test "closures" {
    let rows: Vec<Row> = [Row { n: 3, ok: true }, Row { n: 9, ok: false }, Row { n: 5, ok: true }]
    let good = rows.filter { r => r.ok }
    assert good.len() == 2
    let total = rows.fold(0u64) { acc, r => acc + r.n }
    assert total == 17
    rows.sort_by { a, b => b.n.cmp(a.n) }
    assert rows[0].n == 9
}
```

When the closure is the last argument, it can follow the call, as above. Otherwise pass it inside the parentheses: `xs.filter({ x => x.ok })`.

| Form | Example |
|---|---|
| One parameter | `{ x => x + 1 }` |
| Several | `{ a, b => a + b }` |
| Typed, with a return type | `{ (a: Row, b: Row) -> Ordering => b.n.cmp(a.n) }` |
| No parameters, trailing | `retry() { refresh() }` |
| No parameters, as an argument | `schedule({ => refresh() })` |
| Takes ownership | `{ move x => ... }` |

### Second-class closures

You can pass a closure straight into a call. You can't store one in a variable or a struct field yet. Since it can't be stored, a closure never outlives the call it's passed to, and Blood can check closures without lifetimes.

```blood refused="unsupported closure"
test "stored closure" {
    let add_one = { x: u64 => x + 1 }
    assert add_one(1) == 2
}
```

A closure that captures nothing and can't fail can be stored where a `fn(...)` type is expected.

You can't write `fails` on a closure literal. Instead, the function that takes the callback writes `fails E` on the closure type. That passes the closure's failures on to the caller, and `?` works inside the closure.

## Function types

| Type | Meaning |
|---|---|
| `A -> B` | A closure taking a read-only `A` |
| `(A, B) -> R` | Two parameters |
| `() -> R` | No parameters |
| `(mut T) -> R`, `(move T) -> R` | Other parameter modes |
| `A -> B fails E` | The closure may fail with the caller's `E` |
| `A -> B from { x }` | The result may borrow from `x` |
| `fn(A) -> B` | A plain function pointer |

`A -> B -> C` means `A -> (B -> C)`. When the callback is the last parameter, as it is here, the caller can pass a trailing closure:

```blood
pub fn twice<T>(x: T, f: T -> T from { f }) -> T { f(f(x)) }

pub fn apply_all(xs: [u64], f: u64 -> u64) -> u64 {
    let total: u64 = 0
    for x in xs { total += f(x) }
    total
}

test "callbacks" {
    assert twice(3u64) { x => x * 2 } == 12
    let xs: [u64; 3] = [1, 2, 3]
    assert apply_all(xs) { x => x * x } == 14
}
```

A callback parameter can be passed on to another function that takes the same type.

## Inlining hints

`@inline` suggests inlining, `@inline(always)` forces it and `@inline(never)` prevents it. `@cold` marks a rarely taken path. [Performance](performance) has more on tuning.
