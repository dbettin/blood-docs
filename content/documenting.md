---
title: Documenting code
description: Comments that start with /// show up in your editor and in blood show --docs.
---

There's no `blood doc` in 0.0.26, or any other command that makes a docs site. You can [build one](#build-your-own-reference) from the JSON that Blood prints.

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

To link to another definition, put its name in double brackets: `[[std.sys.Fs.read]]`. The standard library does this throughout. Check the spelling yourself, because the compiler doesn't check these names and won't report a typo.

Describe parameters in the function's comment, because a `///` on a parameter is refused with `syntax_error: misplaced doc`. A `///` above `namespace` is accepted but no command shows it. Describe a package in its `README.md` instead. `//!` is read as an ordinary comment. Blood has no `/* */` comments at all.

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

For many items at once, `blood map --docs` lists each with its first sentence. Give it a name pattern or a file:

```sh
blood map --docs --sig                  # the whole package
blood map 'std.text.*' --docs           # part of std
blood map shapes.blood --docs           # one file
```

Both commands work offline, and they cover `std` and your dependencies as well as your own code. In an [editor that runs it](getting-started#editor-support), `blood lsp` shows the signature and doc comment when you hover over a name.

## Build your own reference

Add `--json` and the same commands print data you can turn into pages:

```sh
blood --json show --docs shapes.Circle
```

Each entry in `items` has a `name`, `file`, `sig`, `doc` and `member_docs`. `blood --json map --sig --docs` lists every item in its `sigs` array. It keeps only the first sentence of each comment, though. It also skips the operations inside a service and the methods inside a trait; get those from `blood show --sig`.

[`extract`](https://github.com/dbettin/blood-docs/tree/main/apps/extract) builds the [std](std) pages here this way.

Each Blood release also ships `api-sigs.tar.gz`, with every public signature, and `api-diff.txt`, with what changed since the last one. They're on the [release page](https://github.com/anomalyco/blood/releases/tag/v{{VERSION}}).

## Run your code from a README

A Blood Lab badge opens a program in the [Lab](playground) and runs it there. Readers see what it prints without installing Blood. This one prints three greetings:

[![Lab results](assets/lab-badge.svg)](https://lab.blooddocs.dev/#z=VY0_C8IwFMT3foojOLRQ8gHEP5ODc8FFRdLmFQPpe5KkiJR8d2l10BtuOH539xhb9IzBOC4rMJGNmBCT1fEVdZOsE2T0xvnf_CiHECQgYyoAwFMCm4HiGifqNjGFHbY4K2ONqqFamb0zg7oueC8BDMefzndj1t-vfgaX6CZjKtWdvJcaK76wqvYLn4tcvAE&n=Hello&run)

To make one, paste your program into the Lab and press Share, then Copy badge. You get Markdown to put in your README:

```markdown
[![Lab results](https://blooddocs.dev/assets/lab-badge.svg)](https://lab.blooddocs.dev/#z=VY0_C8Iw…&n=Hello&run)
```

The link holds the whole program, compressed, after `#z=`. `&n=` is the name the Lab shows. `&run` runs it as the page opens; without it, the Lab waits for the reader to press Run.

A program can also add up to four packages with `&deps=`, separated by commas. It can name:

- Blood's own packages that need no capabilities, such as `csv` or `toml`
- community packages from [Vials](https://vials.blooddocs.dev/) that the Lab builds, such as `bloody_mcp`

Add `&deps=bloody_mcp` before `&run` yourself. Share keeps it on a program you opened from such a link.

Lab programs can only write to stdout, and they stop after 5 seconds. A server that reads stdin or the network would wait until then and print nothing.

Give the badge a `main` that calls your code and prints what it returns. [Bloody MCP's README](https://github.com/dbettin/bloody-mcp#quick-start) does this with its weather server: `main` passes two tool calls to `bloody_mcp.handle` and prints the JSON-RPC results.
