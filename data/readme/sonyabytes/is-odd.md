# is-odd

Tells you whether an integer is odd. Written in [Blood](https://github.com/anomalyco/blood).

```sh
blood pkg add github:sonyabytes/is-odd@v0.1.0 --name is_odd
```

```rust
is_odd.is_odd(3)  // true
is_odd.is_odd(2)  // false
is_odd.is_odd(-1) // true
```

It takes an `i64`. For other integer types, convert first with `x.to_i64()`. A large `u64` wraps, but its parity doesn't change.

## Dependencies

- [is-even](https://github.com/sonyabytes/is-even), which does the hard part
