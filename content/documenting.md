---
title: Documenting code
description: Comments that start with /// show up in your editor and in blood show --docs.
---

Blood has no command that makes a docs site: `blood doc` doesn't exist in 0.0.24. You can [build one](#build-your-own-reference) from the JSON it prints, which is how this site's std pages are made.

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

To point at another definition, put its name in double brackets, as in `[[std.sys.Fs.read]]`, which the standard library does throughout. The compiler doesn't check these names, so a typo goes unnoticed.

A few places take no docs. A `///` on a parameter is refused with `syntax_error: misplaced doc`, so describe parameters in the function's comment. A `///` above `namespace` is accepted but no command shows it, so describe a package in its `README.md` instead. `//!` is an ordinary comment, and `/* */` isn't part of the language.

Code in a doc comment isn't compiled or run, so put examples you want checked in a [test](testing).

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

For many items at once, `blood map --docs` lists each with its first sentence. Give it a name pattern or a file:

```sh
blood map --docs --sig                  # the whole package
blood map 'std.text.*' --docs           # part of std
blood map shapes.blood --docs           # one file
```

Both work on your code, on `std` and on every package you depend on, offline. In an [editor that runs it](editors), `blood lsp` shows the signature and doc comment when you hover over a name.

## Build your own reference

Add `--json` and the same commands print data you can turn into pages:

```sh
blood --json show --docs shapes.Circle
```

Each entry in `items` has a `name`, `file`, `sig`, `doc` and `member_docs`. `blood --json map --sig --docs` lists every item in its `sigs` array, but with only the first sentence of each comment, and it leaves out the operations inside a service and the methods inside a trait, so ask `blood show --sig` for those.

[`docsgen`](https://github.com/dbettin/blood-docs/tree/main/apps/docsgen), the program behind the [std](std) pages here, does exactly this.

Each Blood release also ships `api-sigs.tar.gz`, with every public signature, and `api-diff.txt`, with what changed since the last one. They're on the [release page](https://github.com/anomalyco/blood/releases/tag/v{{VERSION}}).
