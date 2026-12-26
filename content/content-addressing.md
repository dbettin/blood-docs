---
title: Content addressing
description: Blood names code by a hash of what it says, which is how it knows what it can skip.
---

Blood keeps a hash for every function and type in your project, worked out from the code itself. If two functions say the same thing, they get the same hash, whatever they're called. Git does this with files, and Blood does it with single definitions.

The compiler already relies on this to skip work. There's also an unfinished part that no guide mentions: [calling a function by its hash](#pinning-a-call-to-a-hash).

## See a definition's hash

Take these two functions:

```blood
namespace shop

pub fn total(price: u64, count: u64) -> u64 { price * count }

pub fn receipt(price: u64) -> u64 { total(price, 3) + 5 }
```

`blood --json show shop.total` prints the hash next to the source. It's 64 digits long, and the start is enough to recognize it:

| Edit to `total` | Hash of `total` |
|---|---|
| None | `1aba2260…` |
| Add a comment, or reformat it | `1aba2260…` |
| Rename `price` to `each` | `1aba2260…` |
| Rename `total` itself to `sum` | `1aba2260…` |
| Write `count * price` instead | `34c57e55…` |
| Change it back | `1aba2260…` |

Blood compares the code as written, so `count * price` counts as a change even though the answer is the same. Types also keep their identity: two structs with the same fields but different names get different hashes.

It doesn't cover the functions being called. When `total` changed, the hash of `receipt` stayed the same, because `receipt` still says "call `total`". Don't use one hash to check that everything underneath a function is unchanged.

## Find code by its hash

`blood map` takes a hash, or the start of one, after a `#`. Quote it, or your shell may read it as a comment:

```sh
blood map '#1aba2260'
```

This finds a function after someone has renamed it. It also finds copies. With an `area(width, height)` in the same project that multiplies its two arguments, the command lists both:

```text
pub fn area(width: u64, height: u64) -> u64
pub fn total(price: u64, count: u64) -> u64
```

`blood show`, `blood check` and `blood test` don't accept a hash.

## Why tests get skipped

`blood test` saves each result under a key made from everything the test uses, including the functions it calls. Here's a project with one test for `receipt` and one for `area`, run after each edit:

| Edit | Tests run | From the cache |
|---|---|---|
| First run | 2 | 0 |
| Rename a parameter of `total` and add a doc comment | 0 | 2 |
| Write `count * price` in `total` | 1 | 1 |
| Change it back | 0 | 2 |

The last row is the useful one. Going back to old code, such as when you switch Git branches, brings back the old results too.

Compiled code is cached the same way. For packages, `package.lock` records a [BLAKE3 hash of the contents](package-format), and Blood refuses a package that doesn't match.

Each checkout has its own store of test results, so a second Git worktree starts without them. Sharing compiled code between worktrees is still an open request ([#4090](https://github.com/anomalyco/blood/issues/4090)).

## Pinning a call to a hash

The compiler can read a name followed by `@#` and a hash. The idea is that the call only compiles while `total` is exactly the code you pinned:

```blood refused=not_built_yet
pub fn total(price: u64, count: u64) -> u64 { price * count }

pub fn receipt(price: u64) -> u64 { total@#1aba2260(price, 3) + 5 }
```

**It doesn't work in 0.0.22.** That's the right hash for `total`, and the compiler refuses it:

```text
[load] rejected not_built_yet: construct: malformed
```

The compiler compares the pin with an internal id instead of the hash it prints. Trying digits one at a time turns up the id it wants for `total`, `c3b1d8bb`, and a call pinned to that still compiles after the body of `total` changes. So even a pin that compiles protects nothing, and you shouldn't use one.

A pin also has to follow a bare name. `shop.total@#…` is a syntax error, and so is a pin on a type.

Pins appear only in the compiler's source and tests and in the editor grammar. Blood's documentation doesn't mention them, so they could change or disappear.

## History is stored but has no commands

The project store, in `.blood/` up to Blood 0.0.22, is built for more than caching. Its source code has snapshots that remember their parents, and a three-way merge that works on definitions, so renaming a function on one side and editing its body on the other can combine cleanly.

No command in 0.0.22 lets you browse those snapshots or merge them, so keep using Git. The `--store-branch` flag sounds related, but it only [names a store](cli#global-flags).
