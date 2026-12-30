---
title: Closures
description: A closure is a block of code you pass straight into a call. It can read and change the variables around it, and it can't be stored yet.
---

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
| Pipe form, the same closure | `\|x\| x + 1`, `\|move acc, x\| acc + x` |

## Capturing variables

A closure can read the variables around it, and it can change them:

```blood
pub fn scale(xs: Vec<u64>, factor: u64) -> Vec<u64> {
    xs.map { x => x * factor }
}

test "captures" {
    let xs: Vec<u64> = [1, 2]
    assert scale(xs, 3) == [3u64, 6]
    let total: u64 = 0
    xs.for_each { x => total += x }
    assert total == 3
}
```

The closure in `scale` reads `factor`, and the one passed to `for_each` adds to `total`. Inside a closure, `return` ends only that call of the closure ([return inside a closure](early-return#return-inside-a-closure)). `break` and `continue` can't reach a loop outside it ([break inside a closure](break-continue#break-inside-a-closure)).

## Second-class closures

You can pass a closure straight into a call. You can't store one in a variable or a struct field yet. Since it can't be stored, a closure never outlives the call it's passed to, and Blood can check closures without lifetimes.

```blood refused="unsupported closure"
test "stored closure" {
    let add_one = { x: u64 => x + 1 }
    assert add_one(1) == 2
}
```

A closure that captures nothing and can't fail can be stored where a `fn(...)` type is expected. [Function types](function-types) lists the types a parameter can give a closure.

You can't write `fails` on a closure literal. Instead, the function that takes the callback writes `fails E` on the closure type. That passes the closure's failures on to the caller, and `?` works inside the closure. [Callbacks that fail](function-types#callbacks-that-fail) has an example.
