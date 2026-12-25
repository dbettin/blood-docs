---
title: Refinement types and contracts
description: You can write a rule such as "at most 100" into a type, and the compiler removes the check where it can prove the rule holds.
---

A refinement type is an ordinary type with a rule attached, such as "a number, but never more than 100". A value is checked once, where it enters the type, much like the height sign at a fairground ride, and the functions that receive it don't check it again.

A contract puts the same kind of rule on a function. `requires` is what the caller has to get right before calling, and `ensures` is what the function promises about its answer.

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

`half_if_valid` is allowed to pass a plain `u64` to `half` because the `if` guards the call, so the checker can prove `n <= 100` on that path.

### When the checker can't prove it

Passing a value the checker knows nothing about gets the call refused:

```blood refused=type_mismatch
pub type Percent = u64 where self <= 100

pub fn half(p: Percent) -> u64 { p / 2 }

pub fn unchecked(n: u64) -> u64 { half(n) }
```

The error message names three fixes. You can guard the value with an `if`, convert with `Percent(n)`, which traps if the rule fails, or call `Percent.check(n)`, which returns an `Option`:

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

### What rules can say

The rule is a `bool` expression over `self`. Over unsigned integers the checker reasons about comparisons. Rules on other types, such as `type AbsPath = str where self.starts_with("/")`, are checked where the value is built with `AbsPath(s)`.

> [!NOTE]
> A refined `str` has no `.check()` yet, and its methods aren't reachable through the refined type. Build it with `T(s)`.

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

A broken `requires` traps with `requires_violation` and blames the caller, naming the call site, while a broken `ensures` traps with `ensures_violation` and blames the function. An `ensures` isn't checked when the function fails.

Here `bad3(b)` calls `ceil_div(1, b)`, and `main` calls `bad3(0)`. The program exits with status 101 and prints, before a backtrace:

```text
blood blame: caller probe:probe.bad3#75d5457e370b (expr 0)
blood trap: requires_violation in probe:probe.ceil_div at main.blood:3
```

When a call breaks a `requires` with constant arguments, such as `ceil_div(1, 0)`, the checker refuses it at compile time with `contract_violation_static`.

Contract clauses must be pure `bool` expressions. They work on free functions, but not yet on trait methods, service operations or layers.

## Fewer run-time checks

Blood checks array bounds and integer overflow by default. When refinements, contracts or `if` guards let the compiler prove a check can never fail, it removes the check.

`blood profile ENTRY --static` lists the traps left in a build, and `--prove` counts the checks the compiler proved before code generation (see [Performance](performance)).

## Limits of contracts

Refinements and contracts catch mistakes at compile time where the checker can see them and at run time everywhere else, but they aren't a general theorem prover. Use [property tests](property-testing) for properties over many inputs and [model checking](model-checking) for properties over every state of a system.
