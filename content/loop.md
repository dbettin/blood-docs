---
title: loop
description: A loop runs until a break or a return. break value ends it and makes value the loop's value.
---

`loop` repeats its body until a `break` or a `return`. The value after `break` is the value of the whole loop:

```blood
test "loop" {
    let i: u64 = 0
    let first_square = loop {
        i += 1
        if i * i > 50 { break i }
    }
    assert first_square == 8
}
```

A bare `break` makes the loop's value `()`. Every `break` in one loop has to carry the same type, and `continue` starts the next pass.

If a loop has no `break` and no `return`, the compiler can't give it a type. It refuses the loop with `infinite_loop_without_type`:

```blood refused=infinite_loop_without_type
pub fn spin() -> u64 {
    loop { }
}
```

A server that runs until it's stopped still needs a way out, such as `if stop_requested() { break }`.

## Loops that carry state

A `loop` can declare its own state variables in parentheses after the keyword. Each `continue(...)` starts the next pass with new values for them. To end the loop with a result, write `break value`:

```blood
pub fn fib(n: u64) -> u64 {
    loop (i: u64 = 0, a: u64 = 0, b: u64 = 1) {
        if i == n { break a }
        continue(i + 1, b, a + b)
    }
}

test "stateful loop" {
    assert fib(10) == 55
    assert fib(90) == 2880067194370816120
}
```

Every path through a stateful loop must end in `continue(...)` with all the state, or in `break` or `return`. A bare `continue` passes no values, and the compiler refuses it with `loop_arity_mismatch`.

Blood doesn't guarantee tail calls. A function that calls itself once per step uses more stack the longer its input gets, so write deep recursion as a loop like this.
