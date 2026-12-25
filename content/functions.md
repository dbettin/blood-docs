---
title: Functions and closures
description: A function's signature says which arguments it changes or keeps, and which errors it can raise.
---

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

The last expression in the body is the result, and `return` leaves early.

## Parameter modes

| Parameter | The function gets | The caller writes |
|---|---|---|
| `x: T` | A read-only borrow | `f(x)` |
| `mut x: T` | A borrow it can change | `f(mut x)` |
| `move x: T` | Ownership | `f(move x)` |

The caller writes `mut` and `move` again at the call, so you can read a call and see what it can change. A method call is the exception, where the receiver's `mut` is implied, as in `v.push(1)`.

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

Plain methods don't go in `impl` blocks, which are only for implementing a [trait](generics-traits).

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

`.{ ... }` is a struct literal whose type comes from the parameter. Many library calls work this way, such as `verify.property(seed: 494, trials: 200)`.

## Closures

To hand a piece of code to a call such as `filter` or `sort_by`, write a closure, which is a block in braces that starts with its parameters:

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

A closure can be passed straight into a call, but it can't be stored in a variable or a struct field yet. Because a closure never outlives the call it's passed to, Blood can check closures without lifetimes.

```blood refused="unsupported closure"
test "stored closure" {
    let add_one = { x: u64 => x + 1 }
    assert add_one(1) == 2
}
```

A closure that captures nothing and can't fail can be stored where a `fn(...)` type is expected.

A closure literal can't declare its own failures. A function that takes a callback can forward them by writing `fails E` on the closure type, and then `?` works inside the closure.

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

`A -> B -> C` means `A -> (B -> C)`. Both `twice` and `apply_all` take a callback as their last parameter, so the test can pass trailing closures:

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
