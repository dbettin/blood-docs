---
title: Incremental compilation
description: After an edit, Blood rechecks the function you changed and reuses its results for the rest. On a million lines, that takes well under a tenth of a second.
---

Most compilers recheck a whole file, or a whole package and everything that depends on it. Blood saves its results for each function. It looks past the one you edited only when the change can affect other code.

This is how long `blood check` took on generated projects:

| Lines of code | First check | Nothing changed | After a one-line edit |
|---:|---:|---:|---:|
| 206 | 0.2 s | 6 ms | 30 ms |
| 35,661 | 0.9 s | 9 ms | 34 ms |
| 1,044,881 | 20.4 s | 22 ms | 65 ms |

We measured with Blood 0.0.24 on a cloud VM with 4 cores, on projects made by the generator in [blood-benchmarks](https://github.com/anomalyco/blood-benchmarks/tree/main/benches/compile-scale). The last column is the median of six edits to a function body in the middle of the project.

In the largest project, the first edit after the full check took 2.4 seconds. The five after it took about 65 ms each. For the same kind of edit in Cargo, see the [benchmarks](benchmarks#recheck).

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

A new body for `price` doesn't recheck `subtotal`, because `subtotal` only relied on `price` taking a `u64` and returning one. Both tests run again because a different body can give a different answer.

Changing the signature of `price` rechecks its direct callers. It doesn't recheck `receipt`, because `receipt` depends only on the signature of `subtotal`, which is the same as before.

## Tests that rerun every time

`blood test` [caches a test's result](testing) only when the test is deterministic. A test that reaches the host, such as one that provides `std.sys.Host` to read a file, is `HostEffectful`: it runs every time, even when nothing changed.

`str.clear()` puts a test in that group too. It empties the string in place with low-level runtime operations that Blood can't prove deterministic, so any test that reaches it stops being cached. In code that should stay cacheable, start a fresh string instead, or use `std.bytes.Bytes`, whose `clear()` only sets its length to zero:

```blood
pub fn joined_clear(words: Vec<str>) -> u64 {
    let buf: str = "start"
    buf.clear()
    for w in words { buf.push(w) }
    buf.len()
}

pub fn joined_fresh(words: Vec<str>) -> u64 {
    let buf: str = ""
    for w in words { buf.push(w) }
    buf.len()
}

pub fn joined_bytes(words: Vec<str>) -> u64 {
    let buf = std.bytes.Bytes.new()
    buf.push_str("start")
    buf.clear()
    for w in words { buf.push_str(w) }
    buf.len()
}

test "clear" { assert joined_clear(["ab", "c"]) == 3 }

test "fresh" { assert joined_fresh(["ab", "c"]) == 3 }

test "bytes" { assert joined_bytes(["ab", "c"]) == 3 }
```

Run `blood test` twice and the second run reports `cached=2`: only the `clear` test ran again. `blood --json test` gives each test a `tier`, here `HostEffectful` for `clear` and `Pure` for the other two, with `cached` true or false.

## How Blood knows when to stop

In Blood the signature of every function, private ones included, has:

- its parameters
- its return type
- the [services it needs](effects)
- the [errors it can fail with](errors)

If you add a print to a function that doesn't declare `needs { std.sys.Stdio }`, the compiler reports the error in that function. The compiler doesn't have to look at the callers. The change can't reach them until the signature changes too.

For each result, Blood also records what it read to produce it (the code of one function, say, and the signature of another). After an edit, it follows those records outward from the changed code. Wherever a recheck gives the same result as before, it stops: everything that read that result is still valid.

Moving a function down the file or changing its spacing doesn't count as a change, because results are stored under a [hash of the code](content-addressing).

## Reusing compiled code

`blood build` keeps compiled machine code per function. A small program that prints a receipt has 503 functions in its build, nearly all from the standard library.

After an edit to `price`, `blood build --dev` took about a quarter of a second. It reused 502 of those functions, compiled the remaining one and linked the program again. With `--release` the build took about as long and compiled two.

Each Blood release ships the standard library already checked and compiled, so even the first build of a new project skips it.

## Large builds and first checks

In a large project, a build after an edit takes much longer than a check. In Blood's published test on 1,045,000 lines, `blood check` took 81 ms after an edit in the middle of the project, and `blood build --dev` took 11.3 seconds. Cargo built the same edit in 7.4 seconds.

Those figures are from 0.0.17. [Blood vs Rust](blood-vs-rust#compile-times) has the rest.

The first check has nothing to reuse. A CI run starts with nothing too, unless you keep the store (the folder of saved results) between runs.

Pick its folder with [`BLOOD_DB`](cli#environment). The first check after a Blood upgrade that changes the cache format also starts from nothing.

## Timing your own project

Add `--self-profile` to any command to see where the time went:

```sh
blood check --self-profile
```

After an edit, look for the line that starts with `query wave`. Here Blood checked one function:

```text
4.056 ms  check  query wave  (1/1 roots, 0 failed, 1 checks, 3 producers, 6 retries, 0 rebuilds)
```

[The store](cli#the-store) describes what `check`, `test` and `build` save, and where.
