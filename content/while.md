---
title: while
description: A while loop runs its body as long as its condition holds. It always gives (). To end a loop with a result, use loop.
---

`while` checks its condition before each pass and stops when the condition is false:

```blood
test "while" {
    let n: u64 = 27
    let steps: u64 = 0
    while n != 1 {
        n = if n % 2 == 0 { n / 2 } else { 3 * n + 1 }
        steps += 1
    }
    assert steps == 111
}
```

Inside the body, `break` leaves the loop and `continue` starts the next pass.

## while with a pattern

The condition can test a pattern with `is`, and the loop stops at the first value that doesn't fit. Here `stack.pop()` fails with `NotFound` on an empty stack. `try` turns that into a `Result`, and `.ok()` turns the `Result` into an `Option`:

```blood
test "while is" {
    let stack: Vec<u64> = [1, 2, 3]
    let total: u64 = 0
    while (try stack.pop()).ok() is .Some(x) { total += x }
    assert total == 6
}
```

[while is](patterns#while-is) has more on what the pattern binds.

## while has no value

A `while` loop always gives `()`, so `break` inside one can't carry a value. The compiler refuses `break n` here with `loop_break_type_mismatch`:

```blood refused=loop_break_type_mismatch
test "a value from while" {
    let n: u64 = 0
    let found = while n < 10 {
        n += 1
        if n * n > 20 { break n }
    }
}
```

Write it as a [`loop`](loop) and test the condition yourself, or keep the result in a variable declared before the loop. `while` takes no `else` either. That belongs to [`for`](for#a-value-from-for).
