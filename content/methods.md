---
title: Methods
description: A method is a plain function named after its type, such as Temp.to_f, whose first parameter is that type.
---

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

You don't put plain methods in an `impl` block. Those blocks are only for implementing a [trait](generics-traits#traits).

The first parameter is an ordinary parameter and takes the same [modes](parameters#parameter-modes). `t.warm(5.0)` changes `t` without a `mut` at the call, because a method call adds it for the receiver. The parameter can have any name except `self`, which is a keyword. `fn Temp.f(self: Temp)` is a syntax error.

## Constructors

Blood has no `new` keyword and no special constructor syntax. A constructor is a function named after the type whose first parameter isn't that type, and you call it on the type itself. Write one when making a value needs more than a struct literal, such as a default you'd otherwise repeat or a setting derived from an argument:

```blood
pub struct Counter { n: u64, step: u64 }

pub fn Counter.new() -> Counter { Counter { n: 0, step: 1 } }
pub fn Counter.by(step: u64) -> Counter { Counter { n: 0, step } }
pub fn Counter.tick(mut c: Counter) { c.n += c.step }

test "constructors" {
    let c = Counter.by(5)
    c.tick()
    c.tick()
    assert c.n == 10 && Counter.new().step == 1
}
```

std names its constructors the same way every time, and your own types can follow it. `T.new()` makes an empty value, and `T.with_capacity(n)` reserves room up front. `T.from_*` builds one from another type. `T.open` acquires a resource you have to close later. A constructor that can refuse its input says so with `fails`, like any other function.

## Methods on generic types

A method on a generic type takes the type parameter after its name, as `Pair.swap<T>` does in [Generic types](generics-traits#generic-types). [Generic functions](generic-functions) covers the bounds.
