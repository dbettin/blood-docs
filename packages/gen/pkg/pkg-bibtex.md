---
title: bibtex
description: Early. BibTeX database reader. 6 public items.
---

```sh
blood pkg add bibtex
```

This page has the README from [pkg/bibtex](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/bibtex) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood BibTeX database reader with structured entries and typed errors
(`caps: []`, no FFI, no dependencies).

## API

```blood show
let entries = bibtex.parse(src)?
let entry = entries[0]
let key = entry.key
let kind = entry.kind          // ASCII-lowercased, e.g. "book"
let fields = entry.fields      // Vec<bibtex.Field>, source order
let title = entry.get("title") // Option<view str>; pass the lowercase field name
```

`Entry.get(name)` expects an ASCII-lowercased field name: `entry.get("title")` works,
while `entry.get("Title")` returns `None`. It borrows the first matching field value
from `entry` (`from { entry }`) instead of cloning.

- `bibtex.parse(src: str) -> Vec<bibtex.Entry> fails { bibtex.Error }` parses
  entries in source order. Supported syntax: `@book`, `@article`, and arbitrary
  entry types; `{` or `(` entry delimiters; braced, quoted, and bare values;
  `#` concatenation of value parts; `%` line comments; and
  `@comment`/`@string`/`@preamble` blocks.
- `bibtex.Entry { key, kind, fields }` and `bibtex.Field { name, value }` keep
  raw BibTeX text. Field names and entry kinds are ASCII-lowercased; keys and
  values retain source bytes. Duplicate fields are preserved in `fields`;
  `Entry.get(name)` expects a lowercase name and returns the first match as a
  borrowed view.
- Entry types, field names, and bare tokens accept ASCII letters, digits, `_`,
  `-`, `+`, `:`, `.`, and `/` (so biblatex-style names such as `author+an`
  work); delimiters such as `{`, `}`, `(`, `)`, `,`, `=`, `"`, `#`, `%`, and
  whitespace terminate or reject them, and `%` starts a comment.
- Citation keys keep all source bytes and stop only at ASCII whitespace or
  `{}(),="#%`, so keys such as `O'Brien`, `müller`, `k&b`, and `a+b:c.d/e`
  parse.
- Value rules:
  - A single-part braced or quoted value is returned between its outer
    delimiters, untouched (inner braces, escapes, whitespace, and `%` included);
    a single bare token is returned as-is.
  - `#` concatenations are accepted and returned as the raw source span from
    the first part's first byte through the last part's last byte, including
    delimiters, `#`, and whitespace or comments between parts.
  - Braced values balance `{}` by raw brace depth with no backslash escape, so
    `{foo\}` ends at the first `}`. Inside quoted values, `{...}` groups also
    balance by pure brace depth with no backslash escape (quotes inside braces
    are literal); at depth 0 only `\"` and `\\` are skipped as escapes.
  - `@comment` skips a balanced `{...}`/`(...)` body only after spaces or tabs,
    otherwise it skips to end of line (or EOF); `@string` and `@preamble`
    require `{` or `(`, and their bodies skip `%` comments and quoted/braced
    values with the same scanners.
- `bibtex.Error { kind: bibtex.Error.Kind, at: u64 }` carries a companion
  `bibtex.Error.Kind` and a zero-based byte offset `at`: `MissingEntryType`,
  `MissingEntryBody`, `UnclosedGroup`, `EmptyKey`, `MissingFieldName`,
  `MissingEquals`, `MissingValue`, `UnterminatedValue`, `EmptyValue`, and
  `UnexpectedEnd`.

## Limitations

The reader is intentionally a raw syntax layer: it does not expand `@string`
macros (including inside `#` concatenations), decode LaTeX accents/commands,
parse BibTeX names, sort entries, or render citations. Those normalizations
stay with callers.

## Tests

```sh
blood check pkg/bibtex/
blood test pkg/bibtex/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="bibtex-Entry"><a class="ref-name" href="#bibtex-Entry">bibtex.Entry</a><a class="ref-of" href="#of-bibtex-Entry">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bibtex/bibtex.blood#L24" target="_blank" rel="noopener" title="bibtex.Entry on GitHub">pkg/bibtex/bibtex.blood ↗</a></div>

```blood sig
pub struct bibtex.Entry { key: str, kind: str, fields: std.Vec<Field> }
```

One parsed BibTeX entry in source order. `kind` is the ASCII-lowercased entry
type; `key` keeps source bytes and stops only at ASCII whitespace or
`{}(),="#%`; `fields` preserves source order and duplicate names.

<div class="ref-members" id="of-bibtex-Entry">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bibtex-Entry-get" data-of="bibtex.Entry"><a class="ref-name" href="#bibtex-Entry-get">bibtex.Entry.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bibtex/bibtex.blood#L69" target="_blank" rel="noopener" title="bibtex.Entry.get on GitHub">pkg/bibtex/bibtex.blood ↗</a></div>

```blood sig
pub fn bibtex.Entry.get(entry: Entry, name: str) -> Option<view str> from { entry }
```

Borrow the first field named `name` from `entry`, or `None`. Lookups expect
the ASCII-lowercased field name produced by `parse`; the returned view
borrows from `entry`.

</div>

<div class="ref-item" id="bibtex-Error"><a class="ref-name" href="#bibtex-Error">bibtex.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bibtex/bibtex.blood#L48" target="_blank" rel="noopener" title="bibtex.Error on GitHub">pkg/bibtex/bibtex.blood ↗</a></div>

```blood sig
pub struct bibtex.Error { kind: bibtex.Error.Kind, at: u64 }
```

A typed parse failure. `at` is the zero-based byte offset where the
malformed construct starts (or the end of input for `UnexpectedEnd`).

<div class="ref-item" id="bibtex-Field"><a class="ref-name" href="#bibtex-Field">bibtex.Field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bibtex/bibtex.blood#L15" target="_blank" rel="noopener" title="bibtex.Field on GitHub">pkg/bibtex/bibtex.blood ↗</a></div>

```blood sig
pub struct bibtex.Field { name: str, value: str }
```

One raw `name = value` field. `name` is ASCII-lowercased.

A single-part braced or quoted value keeps the source text between its
outer delimiters untouched (inner braces, escapes, whitespace, and comments
included); a single bare token keeps its raw token text. A `#` concatenation
keeps the raw source span from the first part's first byte through the last
part's last byte, including delimiters, `#`, and whitespace or comments
between parts.


## Enums

<div class="ref-item" id="bibtex-Error-Kind"><a class="ref-name" href="#bibtex-Error-Kind">bibtex.Error.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bibtex/bibtex.blood#L32" target="_blank" rel="noopener" title="bibtex.Error.Kind on GitHub">pkg/bibtex/bibtex.blood ↗</a></div>

```blood sig
pub enum bibtex.Error.Kind { MissingEntryType, MissingEntryBody, UnclosedGroup, EmptyKey, MissingFieldName, MissingEquals, MissingValue, UnterminatedValue, EmptyValue, UnexpectedEnd }
```

Why `parse` rejected its input.


## Functions

<div class="ref-item" id="bibtex-parse"><a class="ref-name" href="#bibtex-parse">bibtex.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bibtex/bibtex.blood#L260" target="_blank" rel="noopener" title="bibtex.parse on GitHub">pkg/bibtex/bibtex.blood ↗</a></div>

```blood sig
pub fn bibtex.parse(src: str) -> Vec<Entry> fails { Error }
```

Parse a BibTeX database into entries in source order. Supports `@book`,
`@article`, and any other entry type, `{` or `(` entry delimiters, braced,
quoted, and bare values, `#` concatenation of value parts, `%` line
comments, and `@comment`/`@string`/`@preamble` skipping.

Braced values balance `{}` by brace depth alone (a backslash is not an
escape); inside quoted values, `{...}` groups also balance by pure brace
depth with no backslash escape, while at depth 0 only `\"` and `\\` are
skipped as escapes. `@string` macros are not expanded: single-part values
strip outer delimiters, while `#` joins keep the raw source span.


## Trait implementations

<p class="ref-impls"><code id="bibtex-Eq_for_Entry">Eq for bibtex.Entry</code> <code id="bibtex-Eq_for_Error">Eq for bibtex.Error</code> <code id="bibtex-Eq_for_Field">Eq for bibtex.Field</code> <code id="bibtex-Error-Eq_for_Kind">Eq for bibtex.Error.Kind</code> <code id="bibtex-Error-Show_for_Kind">Show for bibtex.Error.Kind</code> <code id="bibtex-Show_for_Entry">Show for bibtex.Entry</code> <code id="bibtex-Show_for_Error">Show for bibtex.Error</code> <code id="bibtex-Show_for_Field">Show for bibtex.Field</code></p>


## Files

| File | Items |
|---|---|
| [pkg/bibtex/bibtex.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/bibtex/bibtex.blood) | 6 |
