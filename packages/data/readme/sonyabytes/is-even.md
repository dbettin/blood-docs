# is-even

Tells you whether an integer is even. Written in [Blood](https://github.com/anomalyco/blood).

```sh
blood pkg add github:sonyabytes/is-even@v0.1.0 --name is_even
```

```rust
is_even.is_even(2)  // true
is_even.is_even(3)  // false
is_even.is_even(-4) // true
```

It takes an `i64`. For other integer types, convert first with `x.to_i64()`. A large `u64` wraps, but its parity doesn't change.

Need to know if a number is odd? That's out of scope. Use [is-odd](https://github.com/sonyabytes/is-odd).
