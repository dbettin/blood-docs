---
title: Documenting code
description: Doc comments in Blood, the commands that read them, and how to turn them into a docs site.
---

Blood has doc comments, and the compiler reads them back in the terminal, in JSON and in your editor. It has no docs site generator: `blood doc` doesn't exist in 0.0.21.

## Write `///` above an item

A line that starts with `///` documents the item below it. Fields and enum variants can have their own:

```blood
/// A circle, measured in metres.
///
/// The radius is never negative.
@derive(Copy)
pub struct Circle {
    /// Distance from the centre to the edge.
    pub r: f64
}

/// Why a circle was refused. See [[check]].
@derive(Copy, Eq, Show)
pub enum Bad {
    /// The radius was below zero.
    Negative
}

/// Fails with `Negative` when the radius is below zero.
pub fn check(c: Circle) fails { Bad } {
    if c.r < 0.0 { fail .Negative }
}

test "a negative radius is refused" {
    assert (try { check(Circle { r: -1.0 })?; false } catch { Bad.Negative => true })
}
```

Start with a sentence that makes sense alone, because `blood map` shows only that one. The rest can be Markdown.

Put a name in double brackets to point at another definition, as in `[[std.sys.Fs.read]]`. The standard library does this throughout. The compiler doesn't check these names, so a typo goes unnoticed.

A few places take no docs:

- A `///` on a parameter is refused with `syntax_error: misplaced doc`. Describe parameters in the function's comment.
- A `///` above `namespace` is accepted, but no command shows it. Describe a package in its `README.md`.
- `//!` is an ordinary comment, and `/* */` isn't part of the language.

Code in a doc comment isn't compiled or run. Put examples you want checked in a [test](testing).

Blood's own [style guide](style) asks for a doc comment only where the name and types don't already say it: a contract, a unit, a range, who owns what.

## Read them in the terminal

`blood show --docs` prints the full comment, with fields and variants:

```sh
$ blood show --docs shapes.Circle
pub struct Circle
A circle, measured in metres.

The radius is never negative.
Members:
  r: f64  // Distance from the centre to the edge.
```

`blood map --docs` lists many items with their first sentence. It takes a name pattern or a file:

```sh
blood map --docs --sig                  # the whole package
blood map 'std.text.*' --docs           # part of std
blood map shapes.blood --docs           # one file
```

Both work on your code, on `std` and on every package you depend on, offline. In an editor, `blood lsp` shows the signature and doc comment when you hover over a name.

## Build your own reference

Add `--json` and the same commands print data you can turn into pages:

```sh
blood --json show --docs shapes.Circle
```

Each entry in `items` has a `name`, `file`, `sig`, `doc` and `member_docs`. `blood --json map --sig --docs` lists every item in its `sigs` array, with only the first sentence of each comment. It also leaves out the operations inside a service and the methods inside a trait, so ask `blood show --sig` for those.

The [standard library](std) module pages on this site are made that way. The generator is a small Blood program, [`tools/gen`](https://github.com/dbettin/blood-docs/tree/main/tools/gen).

Each Blood release also ships `api-sigs.tar.gz`, with every public signature, and `api-diff.txt`, with what changed since the last one. They're on the [release page](https://github.com/anomalyco/blood/releases/tag/v0.0.21).
