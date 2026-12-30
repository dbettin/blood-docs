---
title: break and continue
description: break leaves the loop it's written in, and can give that loop a value. continue starts the loop's next pass.
---

`break` ends the innermost loop. `continue` skips the rest of the body and starts the next pass:

```blood
test "break and continue" {
    let odd_sum: u64 = 0
    for i in 0..100 {
        if i > 9 { break }
        if i % 2 == 0 { continue }
        odd_sum += i
    }
    assert odd_sum == 25
}
```

Both work in `for`, `while` and `loop`.

## break with a value

`break value` makes the loop give `value`. A bare `break` gives `()`.

| Loop | `break value` |
|---|---|
| `loop` | Gives the loop `value`. See [loop](loop) |
| `for` | Gives the loop `value` when the `for` has an `else`. See [A value from for](for#a-value-from-for) |
| `while` | Refused with `loop_break_type_mismatch`, because a `while` always gives `()` |

## continue with values

In a `loop` that carries state, `continue(a, b)` starts the next pass with new values for the state. It has to pass every value, in order. See [Loops that carry state](loop#loops-that-carry-state).

## Leaving nested loops

Blood has no labeled loops. `break` and `continue` always mean the innermost loop, and a label such as Rust's `'outer:` is a syntax error:

```blood refused=syntax_error
test "a labeled break" {
    'outer: for i in 0..3 {
        for j in 0..3 { if i + j == 3 { break 'outer } }
    }
}
```

To leave several loops at once, put them in a function and `return` from it:

```blood
pub fn find_pair(xs: [u64], target: u64) -> Option<(u64, u64)> {
    for i in 0..xs.len() {
        for j in i + 1..xs.len() {
            if xs[i] + xs[j] == target { return .Some((i, j)) }
        }
    }
    .None
}

test "return from nested loops" {
    let xs: [u64; 4] = [1, 5, 3, 7]
    assert find_pair(xs, 10) == .Some((2, 3))
    assert find_pair(xs, 100) == .None
}
```

## break inside a closure

A closure runs as a function of its own, so `break` and `continue` inside one can't reach a loop around the call. The compiler refuses this with `region_escape_loop_control`:

```blood refused=region_escape_loop_control
test "break from a closure" {
    let ys: Vec<u64> = [1, 2]
    for i in 0..3 {
        ys.for_each { y => if y > 1 { break } }
    }
}
```

Use a `for` loop over `ys` instead. `return` inside a closure leaves only the closure, as [Early return](early-return#return-inside-a-closure) shows.
