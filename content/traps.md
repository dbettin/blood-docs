---
title: Traps
description: A trap stops the program at a bug. Use a failure for anything that can happen when the program is used correctly.
---

An index past the end of a list traps, and so does `u8` arithmetic that goes past 255. The program stops where it happened and prints why. No caller can catch a trap, and it doesn't appear in any signature.

## Failure or trap

A [failure](errors) is for something that can happen when the program is used correctly: a missing file, a bad line of input, a server that's down. A trap is for something that can't happen unless the code is wrong.

| Situation | Use |
|---|---|
| A user typed a date that doesn't parse | A failure: `fail BadDate { .. }` |
| A config file or a network connection is missing | A failure |
| A function got an argument its contract rules out | A trap, from `requires` |
| An index that your own code computed is out of range | A trap, from the bounds check |

If you find yourself wanting to catch a trap, the condition should have been a failure. Check it first and `fail`, or use a method that returns an `Option`, such as `v.get_cloned(i)`.

## What a trap prints

When a trap fires, `blood test` prints `blood trap: <code>` and a built program exits with status 101.

| Trap | Cause |
|---|---|
| `integer_overflow` | `+ - *` went past the type's range |
| `division_by_zero` | `/` or `%` by zero |
| `shift_out_of_bounds` | Shifting by the type's width or more |
| `bounds_check` | `v[i]` with `i` out of range |
| `utf8_boundary` | Slicing text inside a character |
| `requires_violation`, `ensures_violation` | A [contract](refinement-contracts#contracts-on-functions) failed |
| `assertion_failed` | An `assert` was false outside a test |
| `step_budget_exceeded`, `heap_budget_exceeded`, `buffer_copy_budget_exceeded` | A [`@budget`](testing#budgets-in-tests) was broken |
| `use_after_free`, `double_free` | A run-time [ownership](ownership) check failed |

Traps skip `defer` and `errdefer`, because the program is already in a state nobody planned for. Cleanup that must happen, such as flushing a file, belongs on the failure path.

## Contracts trap

`requires` and `ensures` on a function state what its arguments and result must be. A broken contract traps, and the message names the function and the caller:

```blood
pub fn percent(part: u64, whole: u64) -> u64 requires whole > 0 {
    part * 100 / whole
}

test "a contract holds" {
    assert percent(1, 4) == 25
}
```

Calling `percent(1, 0)` would trap with `requires_violation` before the division runs. [Refinements](refinement-contracts#contracts-on-functions) has the full rules.

## Testing that code traps

`std.test.expect_trap_kind` runs a closure in a child process and passes when that process traps with the kind you name. `expect_trap_msg` checks for text in the trap's message instead, and `expect_trap` accepts any trap:

```blood local
pub fn nth(xs: [u64], i: u64) -> u64 { xs[i] }

test "an index out of range traps" {
    provide { std.test.TrapChild } {
        std.test.expect_trap_kind(.BoundsCheck) { let _ = nth([1, 2, 3], 5) }
        std.test.expect_trap_msg("bounds_check") { let _ = nth([1, 2, 3], 5) }
    }
}
```

`std.test.TrapChild` is the set of C calls (`fork`, `waitpid` and three others) that start the child process. Your package has to list them, or the `provide` is refused with `service_wiring`:

```blood show title="package.blood"
Package {
    name: "app"
    ffi: Ffi { symbols: ["fork", "waitpid", "pipe", "dup2", "alarm"] }
}
```

This works only on Linux and macOS. On Windows the test is skipped. Built for WebAssembly it fails, so the Lab can't run it.
