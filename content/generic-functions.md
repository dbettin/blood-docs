---
title: Generic functions
description: A generic function works for every type that has the operations its bounds name, such as <T: std.Ord>.
---

The `T` in `largest` is a type parameter. Its bound, `std.Ord + std.Copy`, limits `T` to types that can be compared and copied. Each name in a bound is a trait. A trait lists functions a type must have; `std.Ord`, for example, requires one that compares two values.

```blood
pub fn largest<T: std.Ord + std.Copy>(xs: [T]) -> Option<T> {
    if xs.len() == 0 { return .None }
    let best = xs[0]
    for x in xs { if x > best { best = x } }
    .Some(best)
}

test "generic function" {
    let xs: [u64; 3] = [3, 9, 4]
    assert largest(xs) is .Some(9)
    let none: Vec<u64> = []
    assert largest<u64>(none) is .None
}
```

The compiler infers type arguments from the arguments and the expected result. When neither fixes them, write them out, as in `largest<u64>(...)`. The compiler builds a separate copy of generic code for each type you use it with, so nothing is dispatched at run time.

## Bounds go on the type parameter

Write a bound right after the parameter's name, as in `<T: std.Ord + std.Copy>`. A function has no `where` clause, and the compiler refuses one with a message that shows the inline form:

```blood refused=syntax_error
pub fn largest<T>(xs: [T]) -> T where T: std.Ord { xs[0] }
```

A plain `<T>` on a function means `T` can be dropped without being used up. To take [linear](linear-types) values too, write `<T: ?Discard>`, as [Generic code and linear values](generics-traits#generic-code-and-linear-values) shows. Some library functions also want `std.Storable`, and a generic caller has to [repeat that bound](generics-traits#forwarding-a-storable-bound).

[Generics and traits](generics-traits) covers generic types, and the traits you can use as bounds.
