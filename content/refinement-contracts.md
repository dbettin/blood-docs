---
title: Refinement types and contracts
description: Put a rule on a type or a function, and let the compiler check it where it can and remove checks it can prove.
---

## Refinement types

A refinement type is a base type plus a rule:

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

`half_if_valid` passes a plain `u64` to `half`. That's allowed because the `if` guards the call, so the checker can prove `n <= 100` on that path.

### When the checker can't prove it

If you pass a value the checker knows nothing about, the call is refused:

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

`requires` states what must hold when a function is called. `ensures` states what holds for its result.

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

A broken `requires` traps with `requires_violation` and blames the caller, naming the call site. A broken `ensures` traps with `ensures_violation` and blames the function. An `ensures` isn't checked when the function fails.

Here `bad3(b)` calls `ceil_div(1, b)`, and `main` calls `bad3(0)`. The program exits with status 101 and prints, before a backtrace:

```text
blood blame: caller probe:probe.bad3#75d5457e370b (expr 0)
blood trap: requires_violation in probe:probe.ceil_div at main.blood:3
```

When a call breaks a `requires` with constant arguments, such as `ceil_div(1, 0)`, the checker refuses it at compile time with `contract_violation_static`.

Contract clauses must be pure `bool` expressions. They work on free functions, but not yet on trait methods, service operations or layers.

## Fewer run-time checks

Blood checks array bounds and integer overflow by default. When refinements, contracts or `if` guards let the compiler prove a check can never fail, it removes the check.

`blood profile ENTRY --static` lists the traps left in a build, and `--prove` counts the checks the compiler proved before code generation. See [Performance](performance).

## Contracts aren't proofs

Refinements and contracts catch mistakes at compile time where the checker can see them, and at run time everywhere else. They aren't a general theorem prover. For properties over many inputs, use [property tests](property-testing). For properties over every state of a system, use [model checking](model-checking).
