---
title: Incremental compilation
description: After an edit, Blood rechecks the function you changed and reuses the rest, so a check on a million lines takes well under a tenth of a second.
---

Most compilers recheck a whole file, or a whole package and everything that depends on it. Blood saves its results per function. When you change one, it checks that one, and goes further only if the change can affect other code.

On a generated project of 1,045,000 lines, `blood check` took 20 seconds the first time. After a one-line edit it took 65 ms:

| Lines of code | First check | Nothing changed | After a one-line edit |
|---:|---:|---:|---:|
| 206 | 0.2 s | 6 ms | 30 ms |
| 35,661 | 0.9 s | 9 ms | 34 ms |
| 1,044,881 | 20.4 s | 22 ms | 65 ms |

These are from Blood 0.0.24 on a cloud VM with 4 cores, using the project generator from [blood-benchmarks](https://github.com/anomalyco/blood-benchmarks/tree/main/benches/compile-scale). The last column is the median of six edits to a function body in the middle of the project. In the largest one, the first edit after the full check took 2.4 seconds, and the five after it took about 65 ms each. For the same kind of edit in Cargo, see the [benchmarks](benchmarks#recheck).

## What an edit rechecks

Here `subtotal` and `price_tag` call `price`, and `receipt` calls `subtotal`:

```blood
fn price(qty: u64) -> u64 { if qty >= 10 { 20 } else { 25 } }

fn subtotal(qty: u64) -> u64 { price(qty) * qty }

fn receipt(qty: u64) -> str { "total: ${subtotal(qty)} USD" }

fn price_tag(qty: u64) -> str { "${price(qty)} USD each" }

test "a receipt has a total" { assert receipt(2) == "total: 50 USD" }

test "a tag shows the price" { assert price_tag(1) == "25 USD each" }
```

| You edit | Functions rechecked | Tests rerun |
|---|---|---|
| A `//` comment or blank lines | None | None |
| The `///` comment on `price` | `price` | None |
| The body of `price` | `price` | Both |
| The signature of `price` | `price`, `subtotal` and `price_tag` | Both |
| The body of `price_tag` | `price_tag` | "a tag shows the price" |
| Add a new function | The new one | None |

A new body for `price` doesn't recheck `subtotal`, because `subtotal` only relied on `price` taking a `u64` and returning one. The tests do run again, because a different body can give a different answer.

Changing the signature of `price` rechecks its two direct callers. `receipt` is left alone, because the signature of `subtotal` is still the same.

## Why it can stop so early

Every function in Blood, private ones included, writes down its parameters, its return type, the [services it needs](effects) and the [errors it can fail with](errors). If a body starts printing and its signature has no `needs { std.sys.Stdio }`, that function gets the error. The change can't spread to its callers unnoticed, so the compiler doesn't have to look at them.

For each result, Blood also records what it read to get there: this function's code, that function's signature. After an edit it follows those records from the changed code. When a recheck gives the same result as before, everything that read it is still good, and Blood stops there.

Results are stored under a [hash of the code](content-addressing), so moving a function down the file or changing its spacing doesn't count as a change.

## Your binary is reused per function too

`blood build` keeps compiled machine code per function. In a small program that prints a receipt, 503 functions end up in the build, nearly all from the standard library. After an edit to `price`, `blood build --dev` reused 502 of them, compiled the other one and linked again, in about a quarter of a second. `--release` took about as long and compiled two.

The standard library also comes already checked and compiled with each Blood release, so the first build of a new project doesn't have to process it.

## Where it's still slow

A build after an edit takes much longer than a check in a large project. In Blood's published test on 1,045,000 lines, `blood check` took 81 ms after an edit in the middle of the project, and `blood build --dev` took 11.3 seconds. Cargo built the same edit in 7.4 seconds. Those figures are for 0.0.17, and [Blood vs Rust](blood-vs-rust#compile-times) has the rest.

The first check has nothing to reuse. That also applies in CI unless you save the store between runs, in a folder you pick with [`BLOOD_DB`](cli#environment), and after a Blood upgrade that changes the cache format.

## See it on your own code

Add `--self-profile` to any command to see where the time went:

```sh
blood check --self-profile
```

After an edit, look for the line that starts with `query wave`. Here Blood checked one function:

```text
4.056 ms  check  query wave  (1/1 roots, 0 failed, 1 checks, 3 producers, 6 retries, 0 rebuilds)
```

For what `check`, `test` and `build` store, and where, see [the store](cli#the-store).
