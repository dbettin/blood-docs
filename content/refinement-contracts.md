---
title: Refinement types and contracts
description: You can attach a rule like "at most 100" to a type. Where the compiler can prove the rule holds, it leaves the check out.
---

A refinement type is an ordinary type with a rule attached. A value is checked once, at the point where it becomes that type, like the height check at the entrance to a ride. The functions that receive it don't check it again.

A contract puts the same kind of rule on a function. Its `requires` clause states what must be true before the call. An `ensures` clause states what the function promises about its result.

## Refinement types

Write the base type, then `where`, then the rule, with `self` standing for the value:

```blood
pub type Percent = u64 where self <= 100

pub fn half(p: Percent) -> u64 { p / 2 }

pub fn half_if_valid(n: u64) -> u64 {
    if n <= 100 { half(n) } else { 0 }
}

test "percent" {
    assert half(80) == 40
    assert half_if_valid(50) == 25
    assert half_if_valid(500) == 0
}
```

At run time a `Percent` is a plain `u64` with no wrapper. Inside `half`, the compiler knows `p <= 100` and can use that to remove checks.

`half_if_valid` can pass a plain `u64` to `half` because the call sits inside `if n <= 100`. On that path the checker can prove the rule holds.

### When the checker can't prove it

If the checker knows nothing about the value you pass, it refuses the call:

```blood refused=type_mismatch
pub type Percent = u64 where self <= 100

pub fn half(p: Percent) -> u64 { p / 2 }

pub fn unchecked(n: u64) -> u64 { half(n) }
```

The error message lists your options. You can guard the value with an `if`, or convert it with `Percent(n)` (this traps if the rule fails). To handle the failure yourself, call `Percent.check(n)`, which returns an `Option`:

```blood
pub type Percent = u64 where self <= 100

pub fn parse_percent(text: str) -> Option<Percent> {
    let n = std.num.parse_u64(text) ?? 1000
    Percent.check(n)
}

test "check at the boundary" {
    assert parse_percent("42") is .Some(42)
    assert parse_percent("420") is .None
}
```

A literal that breaks the rule is a compile error:

```blood refused=contract_violation_static
pub type Percent = u64 where self <= 100

pub fn half(p: Percent) -> u64 { p / 2 }

test "too big" { assert half(150) == 75 }
```

### Supported rules

The rule is a `bool` expression over `self`. For unsigned integers, the checker can reason about comparisons. A rule on any other type is checked when you build the value. For `type AbsPath = str where self.starts_with("/")`, that happens in `AbsPath(s)`.

> [!NOTE]
> A refined `str` has no `.check()` yet. You also can't reach the `str` methods through the refined type. Build values with `T(s)`.

### Matching on a refined value

A `match` on a refinement type has to cover only the values its rule allows. A `Stars` is 1 to 5, so these arms cover every case and need no `_`:

```blood
pub type Stars = u8 where self >= 1 && self <= 5

pub fn label(s: Stars) -> str {
    match s {
        1 | 2 => "poor"
        3 => "fine"
        4 | 5 => "good"
    }
}

test "every rating has a label" {
    assert label(1) == "poor"
    assert label(3) == "fine"
    assert label(5) == "good"
}
```

Leave out a value the rule allows and the checker refuses the `match`:

```blood refused=non_exhaustive_match
pub type Stars = u8 where self >= 1 && self <= 5

pub fn label(s: Stars) -> str {
    match s {
        1 | 2 => "poor"
        3 => "fine"
        4 => "good"
    }
}
```

This works only on unsigned integers. A `match` on `i64 where self >= -1 && self <= 1` still needs a `_` arm. An arm with an `if` guard doesn't count toward the values it covers, and Blood has no range patterns such as `4..=5`, so list each value with `|`.

## Contracts on functions

Both clauses go between the signature and the body. In `ensures`, the closure's parameter is the result:

```blood
pub fn ceil_div(a: u64, b: u64) -> u64 requires b > 0 {
    (a + b - 1) / b
}

pub fn abs_diff(a: u64, b: u64) -> u64 ensures { r => r <= a || r <= b } {
    if a > b { a - b } else { b - a }
}

test "contracts" {
    assert ceil_div(7, 2) == 4
    assert abs_diff(3, 10) == 7
}
```

When a `requires` doesn't hold, the program traps with `requires_violation` and blames the caller by naming the call site. A false `ensures` traps with `ensures_violation` instead and blames the function itself. If the function fails, its `ensures` isn't checked.

Here `bad3(b)` calls `ceil_div(1, b)`, and `main` calls `bad3(0)`. The program exits with status 101 and prints, before a backtrace:

```text
blood blame: caller probe:probe.bad3#75d5457e370b (expr 0)
blood trap: requires_violation in probe:probe.ceil_div at main.blood:3
```

When a call breaks a `requires` with constant arguments, such as `ceil_div(1, 0)`, the checker refuses it at compile time with `contract_violation_static`.

Contract clauses must be pure `bool` expressions. They work on free functions, but not yet on trait methods, service operations or layers.

## Fewer run-time checks

Blood checks array bounds and integer overflow by default. When refinements, contracts or `if` guards let the compiler prove a check can never fail, it removes the check.

To see which traps are left in a build, run `blood profile ENTRY --static`. Its `--prove` flag counts the checks the compiler proved before code generation (see [Performance](performance)).

## Limits of contracts

Refinements and contracts catch a mistake at compile time when the checker can see it. Everywhere else they catch it at run time. They aren't a general theorem prover, though. Use [property tests](property-testing) for properties over many inputs and [model checking](model-checking) for properties over every state of a system.
