---
title: Property testing
description: blood test can make up inputs for you, then shrink a failing one until it's easy to read.
---

The examples you write by hand, such as "25 rows need one page", only cover the cases you thought of. In a property test you state a rule that should hold for any input, such as "every row fits on some page", and let the runner try inputs against it. When one breaks the rule, Blood keeps looking for a smaller input that also breaks it, since "fails with 1 row" is easier to debug than "fails with 535".

## A test with generated input

Give a test a `seed: u64` and a `mut random: std.Tape`, and `blood test` runs it with input generated from the tape.

```blood
pub fn page_count(rows: u64) -> u64 { (rows + 24) / 25 }

test "all rows fit on the pages" (seed: u64, mut random: std.Tape) {
    let rows = random.pick(1000)
    assert page_count(rows) * 25 >= rows
}
```

By default it runs seeds 0 to 7, and when an assertion fails, Blood shrinks the input. This is what blood 0.0.21 printed for the buggy version `rows / 25`:

```text
probe.all rows fit on the pages (depth 0, Direct) vm
  fail cases=1 seed=0: assertion_failed: 525 < 535
  original: bt1_31_probe.all rows fit on the pages_0_535
  shrink: 14/192 probes
  reduced: bt1_31_probe.all rows fit on the pages_0_1
  rerun: blood test --replay 'bt1_31_probe.all rows fit on the pages_0_1' --engine vm
```

It found the bug with 535 rows, then shrank it to 1 row: `page_count(1)` is 0. The `rerun` line replays exactly that reduced case.

## Drawing values

| Call | Gives |
|---|---|
| `t.pick(n)` | A number below `n` |
| `t.draw<T>()` | Any value of `T`, for numbers and types that derive `std.Draw` |
| `t.bool()` | `true` or `false` |
| `t.uint_span(lo, hi)`, `t.int_span(lo, hi)` | A number in a range |
| `t.bytes(max)`, `t.ascii(max)`, `t.utf8(max)` | Bytes or text up to `max` long |
| `t.vec(max) { mut t => ... }` | A list built from drawn elements |
| `t.assume(cond)` | Throws the case away if `cond` is false |

`@derive(std.Draw)` lets `draw` produce values of your own type:

```blood
@derive(std.Draw, Show)
pub struct Order { qty: u8, price: u16 }

pub fn total(o: Order) -> u64 { o.qty.to_u64() * o.price.to_u64() }

test "halving the quantity never raises the total" (seed: u64, mut t: std.Tape) {
    let o: Order = t.draw<Order>()
    assert total(Order { qty: o.qty / 2, price: o.price }) <= total(o)
}
```

Blood shrinks the tape of recorded draws, so shrinking works for any type you can draw and you don't write a shrinker.

## prop, the short form

`prop` declares the same kind of test without the seed and the tape. List the values you want as parameters, and Blood draws them. It runs 100 cases unless you say otherwise:

```blood
@derive(std.Draw, Show)
pub struct Line { qty: u8, price: u16 }

prop "reversing twice changes nothing" (xs: Vec<u8>) {
    let ys = xs.clone()
    ys.reverse()
    ys.reverse()
    assert ys == xs
}

@trials(500)
prop "a line costs at least its unit price" (l: Line) where l.qty > 0 {
    assert l.qty.to_u64() * l.price.to_u64() >= l.price.to_u64()
}
```

A parameter can be any type you can draw, and `where` skips the cases that don't fit. Keep the filter loose, because a 500-trial `prop` whose filter let through 1 case in 250 failed after 5,000 attempts. `@trials(n)` sets the number of cases, `blood test --trials N` overrides it for one run, and `@seed(n)` fixes the seed. Failures shrink and print a `rerun` line as above. A `prop` runs on the VM and can't use `--engine native`.

Use a `test` with a tape when one draw depends on another, as in the vault below.

## A bank vault

This example also comes from blood-lang.org. A vault takes deposits and withdrawals, and once it's locked its balance must never go down. The test draws up to ten random actions and checks the rule after each one. The version below has the fix, in which `Withdraw` returns early when the vault is locked.

```blood
@derive(Copy, std.Draw)
enum Action { Deposit(u8), Withdraw(u8), Lock }

@derive(Copy)
struct Vault { balance: u64, locked: bool }

fn apply(mut v: Vault, action: Action) {
    match action {
        .Deposit(n) => { if !v.locked { v.balance += n.to_u64() } }
        .Withdraw(n) => {
            if v.locked { return }
            let n = n.to_u64()
            if v.balance >= n { v.balance -= n }
        }
        .Lock => { v.locked = true }
    }
}

test "a locked balance never decreases" (seed: u64, mut random: std.Tape) {
    let v = Vault { balance: 0, locked: false }
    for _ in 0..random.pick(10) {
        let before = v
        apply(mut v, random.draw<Action>())
        if !before.locked { continue }
        assert v.balance >= before.balance
    }
}
```

Delete the `if v.locked { return }` line and `blood test` fails on seed 5. The first failing case had eight actions: deposit 71, withdraw 197 (too large, skipped), deposit 33, lock, deposit 99, lock, deposit 251, withdraw 23. The balance was 104 when locked and 81 at the end. The runner then shrank the tape to a three-action case, deposit 1, lock, withdraw 1, and Blood 0.0.21 printed:

```text
fail cases=6 seed=5: assertion_failed: 81 < 104
original: bt1_41_showcase.a locked balance never decreases_5_8_1_71_2_197_1_33_0_1_99_0_1_251_2_23
shrink: 144/192 probes
reduced: bt1_41_showcase.a locked balance never decreases_5_3_1_1_0_2_1
```

## More seeds, fuzzing and replay

```sh
blood test --seeds 1000            # seeds 0..999
blood test --seeds 5000:100        # seeds 5000..5099
blood test --seed 42               # one seed
blood test --fuzz 30s              # search for 30 seconds
blood test --fuzz 100000           # try 100,000 candidates
blood test --replay 'bt1_...'      # rerun one exact case
blood test --trace 'bt1_...'       # rerun it and print the last 256 events and the frames
```

Tests that take a `std.Tape` run in Blood's interpreter (`--engine vm`), which records every draw so it can shrink and replay. Natively, use `let t = std.tape.fresh(seed)` and replay by seed.

## verify.property

The [`verify`](https://github.com/anomalyco/blood/tree/HEAD/pkg/verify) package runs a property as a closure with a fixed seed and trial count, and it works in any test:

```blood
pub fn zigzag_encode(n: i64) -> u64 { ((n << 1) ^ (n >> 63)).to_u64() }
pub fn zigzag_decode(z: u64) -> i64 { (z >> 1).to_i64() ^ -((z & 1).to_i64()) }

test "zigzag round-trips" {
    verify.property(seed: 494, trials: 200) { mut t =>
        let n = t.draw<i64>()
        zigzag_decode(zigzag_encode(n)) == n
    }
}
```

A failure prints a `replay token`, which you can pass back with `replay:` to rerun it, or `regress:` to keep it as a permanent regression case.

### Differential testing

`verify.compare` runs a fast implementation and a simple reference on the same drawn input and shrinks any disagreement. Blood's own SIMD kernels are tested against their plain versions this way:

```blood show
test "fast max matches the reference" (seed: u64) {
    verify.compare<Vec<u64>, u64>(
        .{ name: "fast_max", seed, trials: 64, shrink_replays: 512 },
        { mut t: std.Tape => t.vec<u64>(16) { mut t => t.draw<u64>() } },
        { xs: Vec<u64> => max_fast(xs) },
        { xs: Vec<u64> => max_reference(xs) },
    )
}
```
