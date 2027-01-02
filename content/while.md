---
title: while
description: A while loop runs its body as long as its condition holds. Its value is always (), so use loop when you need a result.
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

The condition can test a pattern with [`is`](patterns#while-is). The loop stops at the first value that doesn't fit.

Here `stack.pop()` fails with `NotFound` once the stack is empty. `(try stack.pop()).ok()` turns that failure into `.None`, which ends the loop:

```blood
test "while is" {
    let stack: Vec<u64> = [1, 2, 3]
    let total: u64 = 0
    while (try stack.pop()).ok() is .Some(x) { total += x }
    assert total == 6
}
```

## while has no value

A `while` loop's value is always `()`, so `break` inside one can't carry a value. The compiler refuses `break n` here with `loop_break_type_mismatch`:

```blood refused=loop_break_type_mismatch
test "a value from while" {
    let n: u64 = 0
    let found = while n < 10 {
        n += 1
        if n * n > 20 { break n }
    }
}
```

Write it as a [`loop`](loop) and test the condition yourself, or keep the result in a variable declared before the loop. `while` can't take an `else` either. Only [`for`](for#a-value-from-for) has one.
