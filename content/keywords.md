---
title: Keywords
description: Blood reserves 29 words, which you can't use as names. Another 39 are keywords only where the grammar expects them.
---

These 29 words are reserved. Apart from `view`, you can't use one as a name unless you write it as `r#word`:

`_` `break` `const` `continue` `else` `ensures` `enum` `false` `fn` `for` `if` `let` `loop` `match` `move` `mut` `namespace` `priv` `recur` `region` `requires` `return` `Self` `self` `struct` `test` `true` `view` `while`

The other 39 words are contextual: a keyword in one position, such as `needs` after a signature or `all` before `{`, and an ordinary name everywhere else. The compiler suggests the escape when you use a reserved word as a name: "`match` is a keyword; use `r#match` to name it".

```blood
test "contextual words are ordinary names" {
    let from: u64 = 1
    let all = from + 1
    let r#match: u64 = all * 2
    assert r#match == 4
}
```

The tables hold all 68 words of the 0.0.30 lexer ([`kinds.blood`](https://github.com/anomalyco/blood/blob/v0.0.30/compiler/syntax/parse/token/kinds.blood)), grouped by what they're for. Symbols such as `??`, `..` and `+=` are on [Operators](operators).

## Declarations

| Word | Kind | What it does |
|---|---|---|
| [`namespace`](basics#files-and-namespaces) | Reserved | Puts the definitions after it in a dotted namespace |
| [`pub`](basics#visibility) | Contextual | Makes an item or field visible to other packages |
| [`priv`](basics#visibility) | Reserved | Keeps an item or field inside its package |
| [`const`](basics#constants) | Reserved | Declares a constant the compiler works out during the build |
| [`let`](basics#variables) | Reserved | Declares a variable, which you can always reassign |
| [`fn`](functions) | Reserved | Declares a function. `fn(u64) -> u64` is a function pointer type |
| [`struct`](types#structs) | Reserved | Declares a type with named fields |
| [`enum`](types#enums) | Reserved | Declares a type that is one of several variants |
| [`type`](refinement-contracts#refinement-types) | Contextual | `type Name = T` names a type |
| [`where`](refinement-contracts#refinement-types) | Contextual | Adds a rule to a `type`, or a condition to a `prop` |
| [`trait`](generics-traits#traits) | Contextual | Declares operations a type has to provide |
| [`impl`](generics-traits#traits) | Contextual | `impl Trait for Type { ... }` implements a trait |
| [`linear`](linear-types#declaring-a-linear-type) | Contextual | `linear struct` makes a value that must be used up exactly once |
| [`test`](testing#writing-a-test) | Reserved | Declares a test, which `blood test` runs |
| [`prop`](property-testing#prop-the-short-form) | Contextual | Declares a test that runs with generated input |

## Control flow

| Word | Kind | What it does |
|---|---|---|
| [`if`](if) | Reserved | Runs a branch when a condition holds, and has that branch's value. Also starts a `match` guard |
| [`else`](if) | Reserved | The other branch of an `if`, the value of a `for` that doesn't break, and `let ... else` |
| [`match`](patterns#match) | Reserved | Runs the first arm whose pattern fits, and has that arm's value |
| [`is`](patterns#is) | Contextual | Tests a value against a pattern. The test is a `bool` |
| [`_`](patterns#wildcards-and-names) | Reserved | A pattern that matches anything and binds nothing |
| [`while`](while) | Reserved | Loops while a condition holds, or while a pattern fits |
| [`loop`](loop) | Reserved | Repeats until a `break` or `return`, and can carry state |
| [`for`](for) | Reserved | Loops over a range, a collection or an iterator. Also in `impl Trait for Type` |
| [`in`](for) | Contextual | Separates a `for` loop's pattern from what it walks |
| [`break`](break-continue) | Reserved | Leaves the innermost loop, with a value if you give one |
| [`continue`](break-continue) | Reserved | Starts the next pass. `continue(a, b)` passes new state to a `loop` |
| [`return`](early-return) | Reserved | Leaves the function, with a value if you give one |
| [`defer`](defer) | Contextual | Runs a statement when the block ends, however it ends |
| [`errdefer`](defer) | Contextual | Runs a statement when the block ends with a failure |

## Errors, effects and contracts

| Word | Kind | What it does |
|---|---|---|
| [`fails`](function-effects#fails) | Contextual | Lists the errors a function can raise |
| [`fail`](errors#declare-what-can-fail) | Contextual | Raises one of those errors |
| [`try`](errors#try-and-catch) | Contextual | `try { ... } catch { ... }` handles failures. `try f()` turns one into a `Result` or `Option` |
| [`catch`](errors#try-and-catch) | Contextual | Has an arm for each error, after `try { ... }` or after a call |
| [`needs`](function-effects#needs) | Contextual | Lists the services a function uses, such as files or the clock |
| [`provide`](effects#swap-a-service-in-a-test) | Contextual | Picks the layers for the services used inside its block |
| [`service`](effects#declaring-your-own-services) | Contextual | Declares a set of operations that layers implement |
| [`layer`](layers) | Contextual | Declares one implementation of a service |
| [`bundle`](effects#declaring-your-own-services) | Contextual | The older spelling of a composite layer, `bundle Name = { A, B }` |
| [`default`](effects#declaring-your-own-services) | Contextual | `service Name default Layer` names the layer `main` gets from its `needs` |
| [`shareable`](layers#services-that-cross-threads) | Contextual | `shareable service` lets worker threads call one layer at once |
| [`extern`](ffi#declaring-c-functions) | Contextual | `extern service` declares C functions |
| [`requires`](function-effects#contracts) | Reserved | A rule the arguments must meet when the function is called |
| [`ensures`](function-effects#contracts) | Reserved | A rule the function's result must meet |
| [`assert`](testing#writing-a-test) | Contextual | Checks a `bool`. A false one fails a test, or traps (stops the program) outside one |

## Values, ownership and types

| Word | Kind | What it does |
|---|---|---|
| [`true`](basics#numbers) | Reserved | The `bool` value |
| [`false`](basics#numbers) | Reserved | The `bool` value |
| [`mut`](parameters#parameter-modes) | Reserved | A borrow the function can change: `mut x: T`, and `f(mut x)` at the call |
| [`move`](parameters#parameter-modes) | Reserved | Passes ownership: `move x: T`, and `f(move x)` at the call |
| [`view`](views) | Reserved | A borrowed reference type, `view T`. The one reserved word that can still be a name |
| [`from`](parameters#returning-a-view) | Contextual | `-> view T from { a }` limits which parameters a result may borrow from |
| [`self`](refinement-contracts#refinement-types) | Reserved | The value a refinement rule checks, as in `where self <= 100` |
| [`Self`](generics-traits#traits) | Reserved | The type a trait or `impl` is for |
| [`buf`](memory) | Contextual | `buf<T>`, the growable storage under `Vec` |
| [`simd`](performance#simd-and-parallel-loops) | Contextual | `simd<u8, 32>`, a vector of 32 lanes, the type of `std.simd.u8x32` values |

## Concurrency

| Word | Kind | What it does |
|---|---|---|
| [`scope`](structured-concurrency#scope-and-fork) | Contextual | A block that waits for every task forked inside it |
| [`fork`](structured-concurrency#scope-and-fork) | Contextual | Starts a task inside a `scope` and returns its handle |
| [`all`](structured-concurrency#all) | Contextual | `all { a, b }` runs both at once and returns both results |
| [`race`](structured-concurrency#race-and-race-ok) | Contextual | Runs its arms at once and keeps the first to finish |
| [`race_ok`](structured-concurrency#race-and-race-ok) | Contextual | Like `race`, but keeps the first arm that succeeds |
| [`with_timeout`](cancellation#with-timeout) | Contextual | Cancels its block if it runs longer than the time given |

## Compile time

| Word | Kind | What it does |
|---|---|---|
| [`quote`](derive#writing-a-deriver) | Contextual | Builds code in a deriver, with `$x` splicing values in |

## Reserved but unused

These words do nothing in 0.0.30. Each belongs to syntax Blood removed or never had. The compiler still knows them so that old code, or code copied from another language, gets an error that names the replacement.

| Word | Kind | Write instead |
|---|---|---|
| `recur` | Reserved | `continue(args)` in a [`loop`](loop#loops-that-carry-state) |
| `region` | Reserved | `provide { std.mem.Arena } { ... }` |
| `as` | Contextual | A conversion method, such as `x.to_u8()` ([No casts](missing-features#no-casts)) |
| `copy` | Contextual | `@derive(Copy)` above the `struct` or `enum` |
| `dyn` | Contextual | An `enum`, a generic `<T: Trait>` or a service ([No trait objects](missing-features#no-trait-objects-or-operator-overloading)) |
| `String` | Contextual | `str` |
| `Substring` | Contextual | `view str`, or a slice of a `str` such as `s[2..]` |

A function signature takes no `where` either: its bounds go on the type parameter, as in `fn f<T: std.Ord>`.

Attributes such as `@derive` and `@inline` aren't keywords. They're names after `@`, listed on [Function attributes](function-attributes) and [Attributes](comptime#attributes).
