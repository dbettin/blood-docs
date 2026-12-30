---
title: xml
description: Scans XML 1.0 a chunk at a time. 39 public items.
---

```sh
blood pkg add xml
```

This page has the README from [pkg/xml](https://github.com/anomalyco/blood/tree/v0.0.27/pkg/xml) at v0.0.27, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

A bounded, incremental XML 1.0 token scanner with qualified-name attributes, entity decoding and
escaping. Pure Blood (`caps: []`), no FFI, no I/O, and no external entity loading.

```blood show
let s = xml.Scanner.new()
s.push(part)
s.finish()
loop {
    match s.next()? {
        .Token { token } => {
            if token.kind is .StartTag && token.named(s.buffer(), "sheet") {
                if token.attr(s.buffer(), "name") is .Some(attr) {
                    let name = attr.value(s.buffer())
                    let _ = name
                }
            }
        },
        .NeedMore | .Eof => break,
    }
}
```

## Scanning chunks

- `Scanner.new()` uses `Options.standard()`: at most 16 MiB per pending token, 65,536 attributes
  per tag, `max_buffer_bytes = 0` (effective `2 * max_token_bytes`, saturating at
  `std.u64.MAX`, i.e. 32 MiB by default), and `reject_duplicate_attrs = true`.
  `Scanner.with_options(opts)` overrides any of these fields.
- `push(chunk)` appends bytes and compacts already-consumed bytes without checking
  `max_buffer_bytes` (for callers that already bound chunk sizes, such as streaming protocol frontends). `try_push(chunk)` enforces the effective `max_buffer_bytes` cap on unread
  bytes plus `chunk.len` before compacting or allocating, failing `Error.TooLarge` without
  mutating the buffer or poisoning the scanner so callers can drain `next()` or retry a smaller
  slice. `finish()` marks physical end of input. Call `next()` until `NeedMore`, feed another
  chunk (or `finish()`), then drain again. Every successful `push` or `try_push` invalidates
  earlier token offsets.
- `Step` is `.Token { token }`, `.NeedMore` (feed more or call `finish()`), or `.Eof` after
  `finish()` at a token boundary. `offset()` is the absolute byte offset of the next unconsumed
  byte; `buffered_bytes()` is the unread carry size; `buffer()` is the slice token spans index.
- Scanning resumes from carried incremental state across `push` calls, so fragmented long text,
  tags, attributes, comments, CDATA, PIs and declarations only examine new bytes (plus a constant
  delimiter overlap) instead of rescanning the pending token. `examined_bytes()` reports that
  deterministic scanning-work counter; tokens still return on their closing or delimiter byte
  before `finish()`.
- `Token` carries stable byte spans and `TokenKind`: `Text`, `StartTag`, `EndTag`,
  `EmptyTag`, `Comment`, `Cdata`, `Pi`, `Declaration`. `content()` slices the inner payload:
  raw text, comment or CDATA body, PI data after its target, declaration bytes after `<!`, or
  tag bytes after the qualified name.
- Comments, CDATA, PIs, declarations (`DOCTYPE` and friends) and text are tokens; CDATA content is
  literal and not entity-decoded. A `>` inside a quoted attribute value stays in the value.
  Scanned tokens validate UTF-8 and XML 1.0 `Char` scalars (refusing NUL, disallowed C0 controls,
  surrogates, overlongs and `U+FFFE`/`U+FFFF`) as well as XML 1.0 `NameStartChar` / `NameChar`
  names; `--` inside a comment, literal `]]>` inside text, missing whitespace between attributes,
  a duplicate qualified attribute (unless `reject_duplicate_attrs` is `false`), a stray `]` at
  declaration bracket depth 0, a reserved `xml` PI target in any ASCII case (except lowercase
  `<?xml` followed by XML whitespace at offset 0 or right after a leading UTF-8 BOM), a missing
  quote or equals, or a malformed name fails closed across arbitrary chunk splits.

## Names and attributes

Qualified names are preserved in full. `Token.qualified(buf)` returns `prefix:local`,
`prefix(buf)` the part before the last colon (empty when unprefixed), and `local(buf)` the part
after it. `named(buf, name)` and `attr(buf, local_name)` match the local name. Iterate a tag's
attributes in document order with `Token.attrs(buf)` and `Attributes.next(buf)` to see each
`Attribute`; `attr_qualified(buf, "r:id")` matches the exact qualified name. Each attribute keeps
its original quote byte and exposes `qualified`, `prefix`, `local`, `raw_value` and decoded
`value`. Attribute spans live in the same buffer as their token.

## Entities and escaping

- `decode(src)` and `decode_into(src, mut out)` decode the five predefined XML entities
  (`amp`, `lt`, `gt`, `quot`, `apos`) and valid decimal or lowercase-hex (`&#x...`, per XML 1.0
  `[66]`; uppercase `&#X...` stays verbatim) numeric references. Unknown names, malformed
  references and invalid XML scalars (zero, controls outside tab/LF/CR, surrogates, past
  U+10FFFF) stay verbatim. No DTD or external entity is ever loaded; a `<!DOCTYPE>` token is
  returned as scanned bytes and `&xxe;` stays literal. `decode` returns UTF-8 text, replacing
  ill-formed bytes deterministically with U+FFFD; `decode_into` preserves raw bytes.
- `escape_text(mut out, s)` escapes `& < >` and CR as numeric entities, keeps quotes literal,
  and drops invalid XML 1.0 control bytes as well as `U+FFFE` and `U+FFFF` so escaped output
  round-trips through `Scanner`. `escape_attr(mut out, s)` also escapes `" '`, tab and LF. Both
  leave other valid UTF-8 unchanged.

## Errors and limits

`Error` has `Malformed { at, fault }`, `Truncated { at }`, `TooLarge { at, cap }`,
`TooManyAttributes { at, cap }` and `WrongState { at }`. Offsets are absolute byte offsets in
the fed stream. A malformed or truncated construct fails the same way regardless of chunk splits:
`Truncated` points at the start of an unfinished token when `finish()` arrives first; a pending
token over `max_token_bytes` fails `TooLarge` before growing without bound. The first scan error
poisons the scanner, so later calls answer `WrongState` instead of resynchronising; pushing after
`finish()` is refused the same way (while `try_push` rejects
`TooLarge` before touching the buffer or poisoning the scanner).

The scanner does not build a tree, match start and end tags, resolve namespace bindings, validate
a single root, interpret DTD/entity declarations, perform XML 1.0 §2.11 CRLF line-ending
normalization or §3.3.3 attribute-value whitespace normalization, or strip a leading UTF-8 BOM
(which is emitted as a `Text` token). Those are consumer decisions. With `try_push`, unread bytes
stay bounded by `max_buffer_bytes`; with `push`, the caller controls chunk size so the carry holds
at most one chunk plus one pending token bounded by `max_token_bytes`.

Run `blood test pkg/xml/xml_tests.blood` for the focused suite, including real OOXML parts,
qualified names, quoted `>`, comments, CDATA, numeric entities, escaping, chunk splits,
truncation prefixes and bounds.

## API

Generated with `blood map` and `blood show` from blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="xml-Attribute"><a class="ref-name" href="#xml-Attribute">xml.Attribute</a><a class="ref-of" href="#of-xml-Attribute">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L40" target="_blank" rel="noopener" title="xml.Attribute on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub struct xml.Attribute { name_start: u64, name_end: u64, prefix_end: u64, local_start: u64, value_start: u64, value_end: u64, quote: u8 }
```

One attribute of a tag, with offsets into the same buffer as its `Token`. Names keep their
namespace prefix; `quote` is the original `"` or `'` delimiter byte.

<div class="ref-members" id="of-xml-Attribute">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="xml-Attribute-local" data-of="xml.Attribute"><a class="ref-name" href="#xml-Attribute-local">xml.Attribute.local</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L668" target="_blank" rel="noopener" title="xml.Attribute.local on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub fn xml.Attribute.local(a: Attribute, buf: [u8]) -> [u8]
```

The attribute name after its last colon, or the whole name when unprefixed.

<div class="ref-item" id="xml-Attribute-named" data-of="xml.Attribute"><a class="ref-name" href="#xml-Attribute-named">xml.Attribute.named</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L680" target="_blank" rel="noopener" title="xml.Attribute.named on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub fn xml.Attribute.named(a: Attribute, buf: [u8], name: str) -> bool
```

Whether the attribute's local name equals `name` byte for byte.

<div class="ref-item" id="xml-Attribute-prefix" data-of="xml.Attribute"><a class="ref-name" href="#xml-Attribute-prefix">xml.Attribute.prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L674" target="_blank" rel="noopener" title="xml.Attribute.prefix on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub fn xml.Attribute.prefix(a: Attribute, buf: [u8]) -> [u8]
```

The attribute name before its last colon, or empty when unprefixed.

<div class="ref-item" id="xml-Attribute-qualified" data-of="xml.Attribute"><a class="ref-name" href="#xml-Attribute-qualified">xml.Attribute.qualified</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L662" target="_blank" rel="noopener" title="xml.Attribute.qualified on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub fn xml.Attribute.qualified(a: Attribute, buf: [u8]) -> [u8]
```

The attribute's qualified name bytes.

<div class="ref-item" id="xml-Attribute-raw_value" data-of="xml.Attribute"><a class="ref-name" href="#xml-Attribute-raw_value">xml.Attribute.raw_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L686" target="_blank" rel="noopener" title="xml.Attribute.raw_value on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub fn xml.Attribute.raw_value(a: Attribute, buf: [u8]) -> [u8]
```

The attribute value bytes as written, with entities still encoded.

<div class="ref-item" id="xml-Attribute-value" data-of="xml.Attribute"><a class="ref-name" href="#xml-Attribute-value">xml.Attribute.value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L691" target="_blank" rel="noopener" title="xml.Attribute.value on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub fn xml.Attribute.value(a: Attribute, buf: [u8]) -> str
```

The attribute value with XML entities decoded.

</div>

<div class="ref-item" id="xml-Attributes"><a class="ref-name" href="#xml-Attributes">xml.Attributes</a><a class="ref-of" href="#of-xml-Attributes">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L52" target="_blank" rel="noopener" title="xml.Attributes on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub struct xml.Attributes
```

Attribute iterator over a start or empty tag, in document order.

<div class="ref-members" id="of-xml-Attributes">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="xml-Attributes-next" data-of="xml.Attributes"><a class="ref-name" href="#xml-Attributes-next">xml.Attributes.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L478" target="_blank" rel="noopener" title="xml.Attributes.next on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub fn xml.Attributes.next(mut a: Attributes, buf: [u8]) -> Option<Attribute>
```

Parse the next attribute from a validated tag. Returns `None` at the tag terminator.

</div>

<div class="ref-item" id="xml-Options"><a class="ref-name" href="#xml-Options">xml.Options</a><a class="ref-of" href="#of-xml-Options">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L71" target="_blank" rel="noopener" title="xml.Options on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub struct xml.Options { max_token_bytes: u64, max_attributes: u64, max_buffer_bytes: u64, reject_duplicate_attrs: bool }
```

Scanner limits and attribute checks. A single pending token (including text and markup) may
not exceed `max_token_bytes`, one tag may not hold more than `max_attributes` attributes, and
`Scanner.try_push` rejects chunks that would push unread bytes past `max_buffer_bytes` (`0`
defaults to `2 * max_token_bytes`, saturating at `std.u64.MAX`). When `reject_duplicate_attrs`
is `true`, a tag repeating a qualified attribute name fails `Error.Malformed` with
`Fault.BadAttribute` (XML 1.0 §3.1 WFC: Unique Att Spec).

<div class="ref-members" id="of-xml-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="xml-Options-standard" data-of="xml.Options"><a class="ref-name" href="#xml-Options-standard">xml.Options.standard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L80" target="_blank" rel="noopener" title="xml.Options.standard on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub fn xml.Options.standard() -> Options
```

Default options: 16 MiB per pending token, 65,536 attributes per tag, `max_buffer_bytes = 0`
(effective 32 MiB via `try_push`), and duplicate qualified attributes rejected.

</div>

<div class="ref-item" id="xml-Scanner"><a class="ref-name" href="#xml-Scanner">xml.Scanner</a><a class="ref-of" href="#of-xml-Scanner">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/scanner.blood#L43" target="_blank" rel="noopener" title="xml.Scanner on GitHub">pkg/xml/scanner.blood ↗</a></div>

```blood sig
pub struct xml.Scanner { buf: std.Vec<u8>, .. }
```

A pull scanner over XML bytes fed in arbitrary chunks. Offsets in a `Token` index
`Scanner.buffer()` until the next `Scanner.push`; absolute progress is `Scanner.offset()`.
The scanner holds only the unread suffix of the last pending token, bounded by
`Options.max_token_bytes`; scanning resumes from carried state across chunks so a long
text run or markup token is walked linearly, not rescanned from its start on every push.

<div class="ref-members" id="of-xml-Scanner">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="xml-Scanner-buffer" data-of="xml.Scanner"><a class="ref-name" href="#xml-Scanner-buffer">xml.Scanner.buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/scanner.blood#L132" target="_blank" rel="noopener" title="xml.Scanner.buffer on GitHub">pkg/xml/scanner.blood ↗</a></div>

```blood sig
pub fn xml.Scanner.buffer(s: Scanner) -> [u8]
```

The current bytes; token offsets index this view until the next `push`.

<div class="ref-item" id="xml-Scanner-buffered_bytes" data-of="xml.Scanner"><a class="ref-name" href="#xml-Scanner-buffered_bytes">xml.Scanner.buffered_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/scanner.blood#L144" target="_blank" rel="noopener" title="xml.Scanner.buffered_bytes on GitHub">pkg/xml/scanner.blood ↗</a></div>

```blood sig
pub fn xml.Scanner.buffered_bytes(s: Scanner) -> u64
```

Unread bytes held in the carry buffer.

<div class="ref-item" id="xml-Scanner-examined_bytes" data-of="xml.Scanner"><a class="ref-name" href="#xml-Scanner-examined_bytes">xml.Scanner.examined_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/scanner.blood#L152" target="_blank" rel="noopener" title="xml.Scanner.examined_bytes on GitHub">pkg/xml/scanner.blood ↗</a></div>

```blood sig
pub fn xml.Scanner.examined_bytes(s: Scanner) -> u64
```

Bytes examined by scanning work so far. Deterministic diagnostic counter used to prove that
resuming across chunks scales linearly with input and chunk count.

<div class="ref-item" id="xml-Scanner-finish" data-of="xml.Scanner"><a class="ref-name" href="#xml-Scanner-finish">xml.Scanner.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/scanner.blood#L126" target="_blank" rel="noopener" title="xml.Scanner.finish on GitHub">pkg/xml/scanner.blood ↗</a></div>

```blood sig
pub fn xml.Scanner.finish(mut s: Scanner)
```

Mark physical end of input. An incomplete token then fails `Error.Truncated`.

<div class="ref-item" id="xml-Scanner-new" data-of="xml.Scanner"><a class="ref-name" href="#xml-Scanner-new">xml.Scanner.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/scanner.blood#L56" target="_blank" rel="noopener" title="xml.Scanner.new on GitHub">pkg/xml/scanner.blood ↗</a></div>

```blood sig
pub fn xml.Scanner.new() -> Scanner
```

A scanner with `Options.standard()`.

<div class="ref-item" id="xml-Scanner-next" data-of="xml.Scanner"><a class="ref-name" href="#xml-Scanner-next">xml.Scanner.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/scanner.blood#L259" target="_blank" rel="noopener" title="xml.Scanner.next on GitHub">pkg/xml/scanner.blood ↗</a></div>

```blood sig
pub fn xml.Scanner.next(mut s: Scanner) -> Step fails { Error }
```

Pull the next token, `NeedMore`, or `Eof`. Errors are terminal: the scanner is poisoned and
later calls fail `Error.WrongState`.

<div class="ref-item" id="xml-Scanner-offset" data-of="xml.Scanner"><a class="ref-name" href="#xml-Scanner-offset">xml.Scanner.offset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/scanner.blood#L138" target="_blank" rel="noopener" title="xml.Scanner.offset on GitHub">pkg/xml/scanner.blood ↗</a></div>

```blood sig
pub fn xml.Scanner.offset(s: Scanner) -> u64
```

Absolute byte offset of the next unconsumed byte.

<div class="ref-item" id="xml-Scanner-push" data-of="xml.Scanner"><a class="ref-name" href="#xml-Scanner-push">xml.Scanner.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/scanner.blood#L84" target="_blank" rel="noopener" title="xml.Scanner.push on GitHub">pkg/xml/scanner.blood ↗</a></div>

```blood sig
pub fn xml.Scanner.push(mut s: Scanner, chunk: [u8])
```

Append a chunk, compacting consumed bytes first. Does not enforce `Options.max_buffer_bytes`;
use `Scanner.try_push` when chunk sizes or draining cadence are untrusted. A push after
`finish` or an earlier failure poisons the scanner; the next `next` answers `Error.WrongState`.

<div class="ref-item" id="xml-Scanner-try_push" data-of="xml.Scanner"><a class="ref-name" href="#xml-Scanner-try_push">xml.Scanner.try_push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/scanner.blood#L104" target="_blank" rel="noopener" title="xml.Scanner.try_push on GitHub">pkg/xml/scanner.blood ↗</a></div>

```blood sig
pub fn xml.Scanner.try_push(mut s: Scanner, chunk: [u8]) fails { Error }
```

Append a chunk after compacting consumed bytes, checking `Options.max_buffer_bytes` (`0` means
`2 * max_token_bytes`, saturating at `std.u64.MAX`) before compacting or allocating. If unread
bytes plus `chunk.len` exceed the cap, fails `Error.TooLarge` without mutating the buffer or
poisoning the scanner so callers can drain `next` or retry with a smaller slice. Calling on a
poisoned scanner or after `finish` fails `Error.WrongState` (and pushing after `finish`
poisons the scanner).

<div class="ref-item" id="xml-Scanner-with_options" data-of="xml.Scanner"><a class="ref-name" href="#xml-Scanner-with_options">xml.Scanner.with_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/scanner.blood#L61" target="_blank" rel="noopener" title="xml.Scanner.with_options on GitHub">pkg/xml/scanner.blood ↗</a></div>

```blood sig
pub fn xml.Scanner.with_options(opts: Options) -> Scanner
```

A scanner with explicit token and attribute bounds.

</div>

<div class="ref-item" id="xml-Token"><a class="ref-name" href="#xml-Token">xml.Token</a><a class="ref-of" href="#of-xml-Token">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L24" target="_blank" rel="noopener" title="xml.Token on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub struct xml.Token { kind: TokenKind, start: u64, end: u64, name_start: u64, name_end: u64, prefix_end: u64, local_start: u64, body_start: u64, body_end: u64, attr_count: u64 }
```

One token with byte offsets into `Scanner.buffer()`. The offsets stay valid until the next
`Scanner.push`, which compacts consumed bytes. `name` is the qualified tag name or PI target
(and the keyword of a declaration) and empty for text, comments and CDATA. `prefix_end` marks
the colon before `local_start`; both equal `name_start` for an unprefixed name. `body` is the
inner payload: raw text, comment/CDATA content, PI data after its target, declaration bytes
after `<!`, or for tags the bytes after the qualified name through the closing delimiter.

<div class="ref-members" id="of-xml-Token">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="xml-Token-attr" data-of="xml.Token"><a class="ref-name" href="#xml-Token-attr">xml.Token.attr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L650" target="_blank" rel="noopener" title="xml.Token.attr on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub fn xml.Token.attr(t: Token, buf: [u8], name: str) -> Option<Attribute>
```

The first attribute of `t` whose local name equals `name`.

<div class="ref-item" id="xml-Token-attr_qualified" data-of="xml.Token"><a class="ref-name" href="#xml-Token-attr_qualified">xml.Token.attr_qualified</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L656" target="_blank" rel="noopener" title="xml.Token.attr_qualified on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub fn xml.Token.attr_qualified(t: Token, buf: [u8], qualified: str) -> Option<Attribute>
```

The first attribute of `t` whose qualified name equals `qualified`.

<div class="ref-item" id="xml-Token-attrs" data-of="xml.Token"><a class="ref-name" href="#xml-Token-attrs">xml.Token.attrs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L376" target="_blank" rel="noopener" title="xml.Token.attrs on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub fn xml.Token.attrs(t: Token, buf: [u8]) -> Attributes
```

Iterate the attributes of a start or empty tag; other kinds answer an empty iterator.

<div class="ref-item" id="xml-Token-content" data-of="xml.Token"><a class="ref-name" href="#xml-Token-content">xml.Token.content</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L370" target="_blank" rel="noopener" title="xml.Token.content on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub fn xml.Token.content(t: Token, buf: [u8]) -> [u8]
```

The token's inner payload bytes; see `Token.body_start`.

<div class="ref-item" id="xml-Token-local" data-of="xml.Token"><a class="ref-name" href="#xml-Token-local">xml.Token.local</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L352" target="_blank" rel="noopener" title="xml.Token.local on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub fn xml.Token.local(t: Token, buf: [u8]) -> [u8]
```

The token name after its last colon, or the whole name when unprefixed.

<div class="ref-item" id="xml-Token-named" data-of="xml.Token"><a class="ref-name" href="#xml-Token-named">xml.Token.named</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L364" target="_blank" rel="noopener" title="xml.Token.named on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub fn xml.Token.named(t: Token, buf: [u8], name: str) -> bool
```

Whether the token's local name equals `name` byte for byte.

<div class="ref-item" id="xml-Token-prefix" data-of="xml.Token"><a class="ref-name" href="#xml-Token-prefix">xml.Token.prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L358" target="_blank" rel="noopener" title="xml.Token.prefix on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub fn xml.Token.prefix(t: Token, buf: [u8]) -> [u8]
```

The token name before its last colon, or empty when unprefixed.

<div class="ref-item" id="xml-Token-qualified" data-of="xml.Token"><a class="ref-name" href="#xml-Token-qualified">xml.Token.qualified</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L346" target="_blank" rel="noopener" title="xml.Token.qualified on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub fn xml.Token.qualified(t: Token, buf: [u8]) -> [u8]
```

The token's qualified name bytes (tag name, PI target or declaration keyword), or empty.

</div>


## Enums

<div class="ref-item" id="xml-Error"><a class="ref-name" href="#xml-Error">xml.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L103" target="_blank" rel="noopener" title="xml.Error on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub enum xml.Error { Malformed { at: u64, fault: Fault }, Truncated { at: u64 }, TooLarge { at: u64, cap: u64 }, TooManyAttributes { at: u64, cap: u64 }, WrongState { at: u64 } }
```

A deterministic scanner failure. Offsets are absolute byte offsets in the fed stream.
`Truncated` points at the start of the unfinished token; `TooLarge` and
`TooManyAttributes` point at the token or offending attribute; `WrongState` is returned
after an earlier failure or after pushing bytes past `finish`.

<div class="ref-item" id="xml-Fault"><a class="ref-name" href="#xml-Fault">xml.Fault</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L84" target="_blank" rel="noopener" title="xml.Fault on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub enum xml.Fault { MissingName, BadName, MissingEquals, MissingQuote, BadAttribute, BadMarkup, InvalidComment, InvalidPi, UnexpectedCdataEnd, InvalidUtf8, InvalidChar }
```

The syntax fault behind `Error.Malformed`.

<div class="ref-item" id="xml-Step"><a class="ref-name" href="#xml-Step">xml.Step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L114" target="_blank" rel="noopener" title="xml.Step on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub enum xml.Step { Token { token: Token }, NeedMore, Eof }
```

One pull from `Scanner.next`. `NeedMore` asks for another `push` or `finish`; `Eof` is the
clean end after `finish` at a token boundary.

<div class="ref-item" id="xml-TokenKind"><a class="ref-name" href="#xml-TokenKind">xml.TokenKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood#L6" target="_blank" rel="noopener" title="xml.TokenKind on GitHub">pkg/xml/types.blood ↗</a></div>

```blood sig
pub enum xml.TokenKind { Text, StartTag, EndTag, EmptyTag, Comment, Cdata, Pi, Declaration }
```

What a scanned token is.


## Functions

<div class="ref-item" id="xml-decode"><a class="ref-name" href="#xml-decode">xml.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/entities.blood#L133" target="_blank" rel="noopener" title="xml.decode on GitHub">pkg/xml/entities.blood ↗</a></div>

```blood sig
pub fn xml.decode(src: [u8]) -> str
```

`src` decoded to an owned UTF-8 string. Valid UTF-8 is exact; invalid UTF-8 becomes U+FFFD
deterministically (one replacement per maximal ill-formed subsequence).

<div class="ref-item" id="xml-decode_into"><a class="ref-name" href="#xml-decode_into">xml.decode_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/entities.blood#L120" target="_blank" rel="noopener" title="xml.decode_into on GitHub">pkg/xml/entities.blood ↗</a></div>

```blood sig
pub fn xml.decode_into(src: [u8], mut out: std.bytes.Bytes)
```

Append `src` with XML predefined entities and valid numeric character references decoded.
Unknown names, malformed references and invalid numeric scalars stay verbatim; no external
entity is ever loaded. Invalid UTF-8 is preserved in `out`.

<div class="ref-item" id="xml-escape_attr"><a class="ref-name" href="#xml-escape_attr">xml.escape_attr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/entities.blood#L324" target="_blank" rel="noopener" title="xml.escape_attr on GitHub">pkg/xml/entities.blood ↗</a></div>

```blood sig
pub fn xml.escape_attr(mut out: std.bytes.Bytes, s: str)
```

Append `s` escaped for a quoted XML attribute value: `& < > \" '`, CR, tab and LF; invalid
XML 1.0 control bytes plus `U+FFFE`/`U+FFFF` are dropped.

<div class="ref-item" id="xml-escape_text"><a class="ref-name" href="#xml-escape_text">xml.escape_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/entities.blood#L320" target="_blank" rel="noopener" title="xml.escape_text on GitHub">pkg/xml/entities.blood ↗</a></div>

```blood sig
pub fn xml.escape_text(mut out: std.bytes.Bytes, s: str)
```

Append `s` escaped for XML text: `& < >` and CR only; quotes stay literal, and invalid
XML 1.0 control bytes plus `U+FFFE`/`U+FFFF` are dropped.


## Trait implementations

<p class="ref-impls"><code id="xml-Eq_for_Attribute">Eq for xml.Attribute</code> <code id="xml-Eq_for_Error">Eq for xml.Error</code> <code id="xml-Eq_for_Fault">Eq for xml.Fault</code> <code id="xml-Eq_for_Options">Eq for xml.Options</code> <code id="xml-Eq_for_Step">Eq for xml.Step</code> <code id="xml-Eq_for_Token">Eq for xml.Token</code> <code id="xml-Eq_for_TokenKind">Eq for xml.TokenKind</code> <code id="xml-Eq_for_Utf8Step">Eq for xml.Utf8Step</code> <code id="xml-Show_for_Attribute">Show for xml.Attribute</code> <code id="xml-Show_for_Error">Show for xml.Error</code> <code id="xml-Show_for_Fault">Show for xml.Fault</code> <code id="xml-Show_for_Options">Show for xml.Options</code> <code id="xml-Show_for_Step">Show for xml.Step</code> <code id="xml-Show_for_Token">Show for xml.Token</code> <code id="xml-Show_for_TokenKind">Show for xml.TokenKind</code> <code id="xml-Show_for_Utf8Step">Show for xml.Utf8Step</code></p>


## Files

| File | Items |
|---|---|
| [pkg/xml/entities.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/entities.blood) | 4 |
| [pkg/xml/scanner.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/scanner.blood) | 11 |
| [pkg/xml/types.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/xml/types.blood) | 24 |
