---
title: Content addressing
description: Blood hashes every function and type. When a hash hasn't changed, Blood can skip the work it already did for it.
---

The hash is worked out from the code itself. Two functions with the same code get the same hash, whatever they're called. It's what Git does with files, applied to single definitions.

The compiler can also read [a call pinned to a function's hash](#pinning-a-call-to-a-hash). That part is unfinished, and no guide mentions it.

## See a definition's hash

Take these two functions:

```blood
namespace shop

pub fn total(price: u64, count: u64) -> u64 { price * count }

pub fn receipt(price: u64) -> u64 { total(price, 3) + 5 }

test "a receipt is three items plus 5 for shipping" {
    assert receipt(10) == 35
}
```

`blood --json show shop.total` prints the hash next to the source. It's 64 digits long. The table shows only the first eight:

| Edit to `total` | Hash of `total` |
|---|---|
| None | `1aba2260…` |
| Add a comment, or reformat it | `1aba2260…` |
| Rename `price` to `each` | `1aba2260…` |
| Rename `total` itself to `sum` | `1aba2260…` |
| Write `count * price` instead | `34c57e55…` |
| Change it back | `1aba2260…` |

`count * price` counts as a change even though the answer is the same, because Blood compares the code as written. A type's name does count: two structs with the same fields but different names get different hashes.

A function's hash doesn't include the functions it calls. When `total` changed, the hash of `receipt` stayed the same, because the text of its call to `total` didn't change. One hash can't tell you that everything a function calls is unchanged.

## Find code by its hash

`blood map` takes a hash, or the start of one, after a `#`. Quote it, or your shell may read it as a comment:

```sh
blood map '#1aba2260'
```

Use it to find a function after someone has renamed it, or to find copies of one. If the project also has an `area(width, height)` that multiplies its two arguments, the command lists both:

```text
pub fn area(width: u64, height: u64) -> u64
pub fn total(price: u64, count: u64) -> u64
```

`blood show`, `blood check` and `blood test` don't accept a hash.

## Why tests get skipped

`blood test` saves each result under a key made from everything the test uses, including the functions it calls. We ran it after each edit in a project with one test for `receipt` and one for `area`:

| Edit | Tests run | From the cache |
|---|---|---|
| First run | 2 | 0 |
| Rename a parameter of `total` and add a doc comment | 0 | 2 |
| Write `count * price` in `total` | 1 | 1 |
| Change it back | 0 | 2 |

As the last row shows, the old results are still there when you go back to old code. The same happens when you switch Git branches.

Compiled code is cached the same way. For packages, `package.lock` records a [BLAKE3 hash of the contents](package-format). Blood refuses a package whose contents don't match it.

Each checkout has its own store of test results, so a second Git worktree starts without them. Sharing compiled code between worktrees is still an open request ([#4090](https://github.com/anomalyco/blood/issues/4090)).

## Pinning a call to a hash

A pin is a name followed by `@#` and a hash. This call is meant to compile only while `total` is exactly the code you pinned:

```blood refused=not_built_yet
pub fn total(price: u64, count: u64) -> u64 { price * count }

pub fn receipt(price: u64) -> u64 { total@#1aba2260(price, 3) + 5 }
```

**This doesn't work in 0.0.26.** The compiler refuses the pin even though the hash is the right one for `total`:

```text
[load] rejected not_built_yet: construct: malformed
```

The compiler compares the pin with an internal id instead of the hash it prints. For `total` that id is `c3b1d8bb`, which you can find by trying digits one at a time.

A call pinned to it still compiles after the body of `total` changes. Don't use pins, because even one that compiles protects nothing.

A pin also has to follow a bare name. `shop.total@#…` is a syntax error, and so is a pin on a type.

Pins appear only in the compiler's source and tests and in the editor grammar. Blood's documentation doesn't mention them, so they could change or disappear.

## Snapshots and merging

Cached results live in the [store](cli#the-store). The store's source code also defines snapshots that record their parents.

It also has a three-way merge that works on whole definitions. With it, a rename on one branch and an edit to the same function's body on another can combine cleanly.

No command in 0.0.26 lets you browse those snapshots or merge them, so keep using Git. The `--store-branch` flag sounds related, but it only [names a store](cli#global-flags).
