---
title: Property testing
description: blood test can make up inputs for you, then shrink a failing one until it's easy to read.
---

An ordinary test, like "25 rows need one page", checks only a case you thought of. In a property test you write a rule that should hold for any input ("every row fits on some page"). The test runner then makes up inputs and checks the rule against each one.

When an input breaks the rule, Blood keeps looking for a smaller one that also breaks it. A failure with 1 row is easier to debug than one with 535.

## A test with generated input

To write one, give a `test` two parameters: `seed: u64` and `mut random: std.Tape`. The tape is where the test draws its random values from.

```blood
pub fn page_count(rows: u64) -> u64 { (rows + 24) / 25 }

test "all rows fit on the pages" (seed: u64, mut random: std.Tape) {
    let rows = random.pick(1000)
    assert page_count(rows) * 25 >= rows
}
```

By default `blood test` runs it with seeds 0 to 7. If an assertion fails, Blood shrinks the input. Here is what blood 0.0.21 printed for a buggy `page_count` that used `rows / 25`:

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
| `t.assume(cond)` | Throws the case away if `cond` is false ([see below](property-testing#throwing-a-case-away)) |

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

When a test fails, Blood reruns it with fewer and smaller random choices until it finds the smallest input that still fails. It works on the recorded choices instead of on your values, which is why it can shrink any type you can draw and you never write a shrinker yourself.

## prop, the short form

`prop` declares the same kind of test without the seed and the tape. You list the values you want as parameters and Blood draws them for you. A `prop` runs 100 cases unless you set another number:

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

A parameter can be any type you can draw. A `where` clause skips the cases that don't fit, but keep it loose: a 500-trial `prop` whose filter let through 1 case in 250 failed after 5,000 attempts.

- `@trials(n)` sets the number of cases. `blood test --trials N` overrides it for one run.
- `@seed(n)` fixes the seed.

Unlike a tape test, a `prop` runs as native code by default. A failing case then prints its seed and a `rerun` line with `--seeds`, but it isn't shrunk. Run it with `--engine vm` to shrink the case and get a `bt1_` token for `--replay`.

When one draw depends on another, use a `test` with a tape instead, as the vault example does.

## Throwing a case away

Each of these calls marks the current case as rejected:

- `t.reject()` always does.
- `t.assume(cond)` does when `cond` is false.
- In a `prop`, `std.Gen.reject()` does it for the tape you can't see.

> [!WARNING]
> None of them stops the test. `blood test` skips a rejected case only when the test then returns cleanly.
>
> If a rejected case goes on to fail an `assert`, return an error or trap, the test fails as usual. Blood reports that case like any other failure, with its replay token.

So return right after you reject:

```blood
pub fn half(n: u64) -> u64 { n / 2 }

test "halving an even number and doubling it gives it back" (seed: u64, mut t: std.Tape) {
    let n = t.pick(1000)
    t.assume(n % 2 == 0)
    if t.rejected { return }
    assert half(n) * 2 == n
}
```

Without the `if t.rejected { return }` line, the first odd `n` fails the test with `assertion_failed`.

`verify.property` is different: a rejected case is counted as rejected even when the closure returns `false`. A failed `assert` or a trap inside the closure still fails the test. If every case is rejected, the result is `Unknown` and the test fails, because nothing was checked.

## A bank vault

This example comes from blood-lang.org. A vault takes deposits and withdrawals. Once it's locked, its balance must never go down.

The test draws up to nine random actions (`random.pick(10)` gives 0 to 9) and checks that rule after each one. This version already has the fix: `Withdraw` returns early when the vault is locked.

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

If you delete the `if v.locked { return }` line, `blood test` fails on seed 5. The first failing case had eight actions: deposit 71, withdraw 197 (too large, skipped), deposit 33, lock, deposit 99, lock, deposit 251, withdraw 23.

The balance was 104 when the vault was locked and 81 at the end. Blood 0.0.21 shrank that to three actions (deposit 1, lock, withdraw 1) and printed:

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

Tests that take a `std.Tape` normally run in Blood's interpreter. It records every draw, and shrinking and replay work from that record.

Since 0.0.26 you can run them as native code too, with `--engine native` or `--release`. `--fuzz`, `--trace` and `--replay` still need the interpreter.

## verify.property

The [`verify`](https://github.com/anomalyco/blood/tree/HEAD/pkg/verify) package has `verify.property`, which takes the property as a closure and runs it with a fixed seed and trial count. You can call it from any test:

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

When it fails, it prints a `replay token`. Pass the token back with `replay:` to rerun that case, or with `regress:` to keep it as a permanent regression case.

### Differential testing

`verify.compare` runs a fast implementation and a simple reference version on the same drawn input. If the two disagree, it shrinks that input. Blood tests its own SIMD kernels against their plain versions this way:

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
