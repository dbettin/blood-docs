---
title: html
description: Early. Entities and escaping. 213 public items.
---

```sh
blood pkg add html
```

This page has the README from [pkg/html](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/html) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

WHATWG HTML character reference decoding, sealed `Html`, `Css`, `Js`, and `Url` types, `Srcset`,
`Css.Value`, `Style`, `Attr` and `Attrs`, context-aware `html"..."` and `html.strict"..."` string
interpolators (`Interpolator`, `Render`, `Json`), `Buffer` and `Tag` builders, small combinators,
attribute-name validation, and context-aware escapers for HTML text, attributes, JavaScript, CSS,
and URLs. Pure Blood (`caps: []`), no FFI, no C, and no I/O.

```blood show
let title = html.decode_entities("Tom &amp; Jerry &notit; &#x20AC; &#128; &#00000065")
let href = html.Url.parse("/search?q=a%20%26%20b&page=2")?
let style = html.Style.new().set("color", html.Css.Value.hex("#1a2b3c")?)
let attrs = html.Attrs.new().class("btn").style(style).url("href", href)
let page = html.strict"""
    <!DOCTYPE html><a $attrs>$title</a>
    """?
let _ = page.as_str()
```

## Character references

- `decode_entities(s)` decodes HTML character references in `DecodeContext.Data`.
- `decode_entities_in(s, context)` decodes in `DecodeContext.Data` or
  `DecodeContext.Attribute` per WHATWG HTML §13.2.5.72-§13.2.5.80.
- `decode_entities_into(src, context, mut out)` appends decoded bytes into `out`,
  preserving surrounding raw bytes (including ill-formed UTF-8) verbatim.
- `named_entity_into(name, mut out)` looks up an exact semicolon-terminated WHATWG name
  (without `&` or `;`), writes `1..=6` UTF-8 bytes into `out`, and returns the byte count
  (`0`, leaving `out` untouched, if unknown or if `out` is too small) with zero heap
  allocations.
- Covers all 2,231 WHATWG `entities.json` entries (2,125 semicolon-terminated names,
  including 93 dual-codepoint entries, plus all 106 semicolon-less names), longest-match
  consumption, decimal and `&#x`/`&#X` hex numeric references (unlimited digits saturating
  at `0x11_0000`, optional `;`), Windows-1252 C1 remapping for `0x80..=0x9F`, and
  `U+FFFD` replacement for `0`, surrogates, and values above `0x10_FFFF`.
- Two entries (`&nGt;` and `&nLt;`) expand from 5 encoded bytes to 6 UTF-8 bytes
  (worst-case output ratio `6/5`); every other entry is `<=` its encoded length.

## Sealed types and errors

`Html`, `Css`, `Js`, and `Url` each store a `priv text: str`, derive `Eq` and `Show`, and expose
`raw_trusted(move s)`, `as_str(v) -> view str`, `into_str(move v) -> str`, and
`is_empty(v) -> bool`. `raw_trusted` is the unchecked escape hatch; pass only program-controlled
or already-escaped values.

- `Html` also provides `Html.empty()` (zero allocations), `Html.concat(parts)`, and `std.Default`.
- `Js` wraps trusted inline script source for `Buffer.script` and `html"..."`.
- `Error` (`@derive(Eq, Show)`) has `UnsafeUrl { value }`, `DisallowedHole { context }`,
  `InvalidTag { tag }`, `InvalidAttr { name }`, `InvalidCss { value }`,
  `InvalidMediaType { value }`, and `MalformedTemplate { at }`.

## URLs and `Srcset`

Unlike `std.url.Url` (a general-purpose structured parser for arbitrary schemes), `html.Url` is a
sealed, scheme-allowlisted URL string for HTML sinks and `Css.Value.url`. Scheme filtering does not
establish origin or resource trust.

- `Url.parse(s)` trims leading/trailing ASCII bytes `<= 0x20`, strips embedded TAB/LF/CR per
  WHATWG URL §4.3, rejects remaining ASCII controls (`< 0x20` or `0x7F`), and allows relative
  references plus `http:`, `https:`, `mailto:`, and `tel:` (sharing `is_safe_url`'s allowlist).
- `Url.parse_local(s)` accepts only same-origin paths starting with a single `/`, rejecting `//`,
  `/\`, leading whitespace, and every ASCII control byte (including NUL/TAB/LF/CR/DEL) without
  stripping.
- `Url.from_data(media_type, bytes)` base64-encodes `bytes` for exact, ASCII case-insensitive,
  parameter-free non-active types: `image/{png,jpeg,webp,gif,avif,x-icon}`, `font/woff2`,
  `application/wasm`, and `audio/{mpeg,ogg,wav}`.
- `Url.from_cid(id)` validates both the raw spelling and single-pass percent-decoded RFC 2392
  content ID via `std.url.decode_segment` (no `cid:` prefix or `<...>`, no raw or encoded
  whitespace, controls, or HTML/URL delimiters; literal `+` and `%25` allowed; at most one
  interior `@`) and emits `cid:<id>`.
- `Url.with_query(move base, query)` appends `[(str, str)]` pairs before any `#fragment` using
  RFC 3986 §2.3 percent-encoding (`std.url.QueryEncoding.Percent`, `%20` not `+`, safe for
  `mailto:`), preserving existing queries and returning `base` unchanged when `query` is empty.
  Insertion is syntactic before the first `#` (opaque schemes are not special-cased).
- `Url.invalid()` returns `about:invalid`.
- `Srcset` (`new`, `width`, `density`, `as_str`, `into_str`, `is_empty`, `std.Default`) skips empty
  URLs, `data:` URLs whose mandatory `,` is missing or trailing, `width_px == 0`, and non-finite or
  `<= 0.0` densities, and percent-encodes ASCII whitespace/controls plus leading and trailing
  commas (keeping interior commas such as in non-empty `data:` URLs) so one `Url` cannot inject
  another candidate.

## CSS values, `Style`, and `Css`

- `Css.Value` (`as_str`, `into_str`, `is_empty`): `hex` (`#rgb`/`#rgba`/`#rrggbb`/`#rrggbbaa`),
  `rgb` and `oklch` (CSS Color 4 space-separated; `l` and `a` clamped to `0..=1` with `NaN` as
  `0`, negative/non-finite `c` and non-finite `h` as `0`), dimensions
  `px`, `rem`, `em`, `percent`, `vw`, `vh`, `ms`, `deg`, `number`, `mm`, `pt`, `in` (non-finite
  floats and `-0.0` become `0`), `list` (space-joined non-empty items), `keyword`
  (`^[a-zA-Z0-9_-]+$`), `str` and `url` (double-quoted via `escape_css_string_into`), and `var_ref`
  (`^--[a-zA-Z0-9_-]+$`).
- `Style` (`new`, `set`, `var`, `merge`, `is_empty`, `std.Default`): zero-allocation when empty.
  Accepts standard properties (`^[a-zA-Z-]+$` with at least one letter, lowercased and matched
  case-insensitively) and custom properties (`^--[a-zA-Z0-9_-]+$`, case-sensitive). Invalid names
  and empty values are ignored without recording an error.
- `Css` (`empty`, `vars`, `layer`, `layer_order`, `join`, `from_style`, `std.Default`): `vars`
  restricts selectors to `:root`, `.ident`, `#ident`, and `[data-<name>="<value>"]`. `layer` and
  `layer_order` accept `.`-separated ASCII CSS identifiers excluding CSS-wide keywords.

## Attributes (`Attr`, `Attrs`, `classes`)

One shared policy governs `attr`, `attr_strict`, `flag`, `Attrs`, `Tag`, and `Buffer`: names must
pass `is_valid_attr_name` (WHATWG HTML §13.1.2.3: non-empty valid UTF-8, no C0/DEL/C1 controls,
space, `"`, `'`, `>`, `/`, `=`, or Unicode noncharacters), and cannot be `on*` handlers,
JS-expression attributes (`data-on-*`, `data-on:*`, `hx-on:*`, `hx-on-*`, `data-hx-on:*`,
`data-hx-on-*`, `x-on:*`, `@*`), or typed-only attributes (`srcdoc`, `srcset`, `imagesrcset`,
`style`), all matched ASCII case-insensitively. For raw string values, URL-bearing local names
(after any `:`, so `xlink:href` is covered): `href`, `src`, `action`, `formaction`, `poster`,
`cite`, `data`, `background`, and `ping` must pass `is_safe_url` (every ASCII-whitespace-separated
token for `ping`). Typed `Url` setters (`Attrs.url`, `Tag.url`) accept sealed `Url` values,
including `data:`, `cid:`, and `about:invalid` (still rejecting `ping` values containing ASCII
whitespace).

- `attr`, `attr_strict`, `attr_if_some`, `attr_if`, `flag`, `Attr.raw_trusted`, `Attr.is_empty`,
  `Attr.error`, and `classes(items)` (splits truthy entries on ASCII whitespace, deduplicates).
- `Attrs` (`new`, `set`, `set_strict`, `set_if_some`, `flag`, `class`, `class_if`, `style`,
  `css_var`, `data`, `aria`, `url`, `srcset`, `srcdoc`, `json`, `raw_trusted`, `merge`, `error`,
  `is_empty`, `std.Default`): zero-allocation when empty, never emits a duplicate attribute name
  (ASCII case-insensitive; ordinary stored attributes preserve caller casing such as `viewBox`,
  while `class` and typed `style` are emitted under canonical lowercase names). `set("class", ...)`
  replaces the class list; `class` and `merge` append and deduplicate; `merge` merges `Style` and
  lets `other` win on duplicate names; `data` blocks `data-on-*`, `data-on:*`, `data-hx-on:*`, and
  `data-hx-on-*`; `srcset` allows only `srcset`/`imagesrcset`; `srcdoc` entity-escapes `Html`;
  `raw_trusted` bypasses policy while still requiring `is_valid_attr_name` and
  HTML-attribute-escaping the value.

## Templates (`html"..."`, `html.strict"..."`, `Render`, `Json`)

`html.begin` (`@interpolator`) backs `html"..."` and `html"""..."""` via `Interpolator` (`lit`,
`val`, `finish`, `finish_strict`, `text`, `html`, `record_error`, `with_buffer`).
`html.strict.begin` in `namespace html.strict` (`strict/lib.blood`) backs `html.strict"..."?` and
`html.strict"""..."""?` via `html.strict.Interpolator`, delegating to `html.begin` and
`Interpolator.finish_strict`.
`html"..."` is infallible and fails closed: rejected URLs become `about:invalid`, disallowed holes
emit nothing (`x-invalid` in tag/attribute names; `""` for an empty unquoted attribute value), and
malformed templates or incomplete tracked constructs return `Html.empty()` (ordinary HTML elements
such as `<p>` do not require matching end tags). `html.strict"..."?` surfaces the first latched
`Error`. Empty templates (`html""`, `html.strict""`) perform zero heap allocations; initial
capacity hints are clamped. Static literals allow normal HTML comments (including MSO conditional
comments), `<!DOCTYPE>`, and inline `<svg>`/`<math>`. Raw NUL (`0x00`) becomes literal `U+FFFD` in
static text (including static unquoted attributes), data, RCDATA, quoted attributes, and raw
blocks; interpolated values emit `&#65533;` in unquoted attributes, `\00fffd ` in CSS strings, and
`\ufffd` in JS strings; dynamic URL attributes keep raw NUL from interpolated text until
`Url.parse` trims leading/trailing or rejects embedded NUL.

- `Render` (`fn render_into(v: Self, mut b: Interpolator)`) is pure and implemented for `()`, `str`,
  `bool`, `u8`..`u64`, `i8`..`i64`, `f32` (shortest decimal without trailing `.0`, sharing
  `push_f32_shortest_compact` with `css.blood`), `f64` (matching `Buffer.f64`), `Html`, `Css`,
  `Css.Value`, `Style`, `Js`, `Url`, `Srcset`, `Attr`, `Attrs`, `Json` (sealed, `@derive(Eq, Show)`,
  encoded from a borrowed `T: std.Json` via `html.json(value)`), `Option<T>`, `Vec<T>`, and `[T]`
  (`T: Render`). For borrowed `view str` values in template holes, pass `slice.to_owned()` (or call
  `Interpolator.text(slice)` inside `render_into`); for fixed-size arrays `[T; N]`, pass a slice
  `arr[0..N]`. Calling `Interpolator.lit` inside `render_into` is refused with
  `DisallowedHole("literal")`. `Vec<T>` and `[T]` dispatch each element through `Interpolator.val`,
  and every `Interpolator.val` and write call runs the same context preflight as an outer hole (so
  nested empty values such as `()` or `Option.None` are also refused in disallowed sub-lexer
  states).
- `Interpolator.with_buffer` runs `body: (mut Buffer) -> ()` in a nested mark scope only in data
  context (inheriting `Buffer`'s subtree guards and closing any unpaired text-only element opened
  via `Buffer.open` with `InvalidTag`). Both `Interpolator.val` and `Interpolator.with_buffer` move
  any prior latched error outside the callback without cloning, so `Buffer.error` inside `body`
  reports only errors recorded during `body`; the prior error is restored on return (except inside
  `Buffer.render` when `Buffer.clear` was called without replacing the builder, including inside a
  failing inner rollback). Calling `Buffer.clear` inside a template marks it malformed, discards
  errors recorded during `body`, restores any error recorded before `with_buffer`, and otherwise
  latches `MalformedTemplate`.
- **Callback replacement guard:** `Buffer` and `Tag` carry a plain `u64` ID (shared by
  `Interpolator` via its owned `Buffer`), initialized to `0` and lazily minted via
  `std.sync.next_unique_id` on `mut` scoped-callback entry (so `Buffer.new` and hole-free templates
  skip the counter; holes and scoped callbacks are runtime-only, unique until 64-bit wraparound).
  On an ID or scope mismatch at exit (when a callback replaces `mut Interpolator`, `mut Buffer`, or
  `mut Tag` with a distinct builder, directly or in a nested callback), each enclosing scope resets
  the builder to empty top-level HTML, rotates its ID, discards swapped-in bytes and errors recorded
  inside that scope, restores the error saved before that scope, and otherwise latches
  `MalformedTemplate` (`at: 0` on `Buffer`, static offset on `Interpolator`, which also marks the
  template malformed so `finish` returns `Html.empty()`). Because `std.Clone` is structural in Blood
  0.0.22, cloning a builder duplicates its ID; this guards against swapping in a distinct builder,
  not adversarial cloning, since callbacks in `pkg/html` are trusted code with `raw_trusted` already
  in scope.

| Context | `str`/num/`bool` | `Html` | `Url`/`Srcset` | CSS types | `Js`/`Json` | `Attr`/`Attrs` |
| --- | --- | --- | --- | --- | --- | --- |
| Data | text-esc | raw (HTML) | text-esc | text-esc | text-esc | no |
| RCDATA/RAWTEXT | text-esc | text-esc | text-esc | text-esc | text-esc | no |
| Attr list (`<div $a>`) | no | no | no | no | no | emit |
| Quoted plain attr | attr-esc | attr-esc | attr-esc | attr-esc | `Json` only | no |
| Unquoted plain attr | unq-esc | no | unq-esc | no | no | no |
| URL attr / `ping` | `Url.parse` | no | `Url` only | no | no | no |
| `srcset` (whole, 1) | no | no | `Srcset` only | no | no | no |
| `srcdoc` (whole) | 2x esc | attr-esc | no | no | no | no |
| `style` attr (code) | no | no | no | attr-esc | no | no |
| `<style>` | quoted str | no | no | code only | no | no |
| `<script>` | quoted str | no | no | no | code only | no |
| JS-expr attr | no | no | no | no | `Js` only | no |
| Name, `on*`, comment, CDATA, end | no | no | no | no | no | no |

Here "CSS types" means `Css`, `Style`, and `Css.Value`; `no` latches `DisallowedHole`; `attr-esc`
(and `Js`/`Url`/`Srcset` in attribute values; `Json` is quoted-only) uses unquoted escaping when
the attribute is unquoted; `raw (HTML)` means unrestricted HTML only; `srcset (whole, 1)` covers
`srcset` and `imagesrcset` and accepts at most one sealed `Srcset` with no static bytes;
`srcdoc (whole)` forbids mixing static bytes with holes; `quoted str` excludes CSS `url(...)` and
pending escapes, and includes JS template text outside `${...}`; and the last row covers tag names,
attribute names, `on*`, comments/declarations, CDATA, and end tags (rejected even for `()` and
`Option.None`).

- **Attributes and trust boundaries:** `Interpolator` shares `attr.blood`'s attribute classification
  and `AttrFilter`. Dynamic URL attributes (and `ping`) decode numeric and syntax-relevant named
  character references (ASCII, Unicode `White_Space` and BOM, semicolon-less names, and names
  shadowing them) via `DecodeContext.Attribute` across the full value and run `Url.parse` (per
  ASCII-whitespace token for `ping`), catching split or entity-encoded schemes; other
  semicolon-terminated `&name;` references with an ASCII-letter-led alphanumeric name of at most
  31 bytes and no semicolon-less prefix (such as `&euro;` or `&zzz;`) remain verbatim in
  serialized URLs and `Error.UnsafeUrl` payloads, while unmatched names with a semicolon-less
  prefix (such as `&notanentity;`), digit-led names, and names over 31 bytes are treated as literal
  and escaped in serialized URLs. A sole sealed `Url` hole passes through (`data:`, `cid:`,
  `about:invalid`; `ping` still rejects ASCII whitespace). `srcset`/`imagesrcset` reject mixing
  static bytes with holes or concatenating multiple `Srcset` holes (clearing the value), and
  `srcdoc` rejects mixing static bytes with holes (clearing the value). `Attr`/`Attrs` spreads
  insert separating spaces only when needed, propagate latched `Attr`/`Attrs` errors, and strip
  `src`, `href`, `xlink:href`, and `type` on `<script>` (latching `InvalidAttr`). By contrast, a
  direct `<script src="$url">` (or `href`/`xlink:href` on foreign `<script>`) is checked only as a
  URL attribute and therefore permits scheme-allowed external origins such as `https:`; origin
  allowlisting (including `<base>`) and `<meta http-equiv="refresh">` content validation are outside
  this attribute matrix. `=` immediately in attribute-list position and static `"`, `'`, `<`, `=`,
  or `` ` `` in unquoted attribute values fail as `MalformedTemplate`.
- **Raw text and sub-lexers:** HTML `<style>`, `<script>`, and `TEXT_ONLY_TAGS` (`buffer.blood`)
  neutralize closing tags (and `<!--` in `<script>`) across hole and chunk edges (`<\2f `, `<\/`,
  `<\!--`, `&lt;`). HTML `<script>` tracks WHATWG script-data escaped/double-escaped states and
  refuses holes inside them (marking the template malformed). Separate conservative sub-lexers live
  in `interpolator/css.blood` and `interpolator/js.blood`. The CSS lexer recognizes `<!--` as a
  standalone CDO token boundary (so `<!--url(...)` still enters `url(...)`), refuses holes in
  comments, pending escapes (including 1-6 digit hex escapes and their optional single whitespace
  terminator), and `url(...)` through its closing `)` (treating `#url`/`@url` as non-function
  tokens), and fails closed on unescaped string newlines, escaped or non-ASCII/NUL function names,
  and non-whitespace tokens between a quoted `url("...")` string and `)`. The JS lexer avoids
  keyword tables and guessed token boundaries: it treats bare `/` as a regex only at script start,
  after a proven division `/`, or after `( [ { , ; : ? = ! ~ & | ^ * % < >`, and as division only on
  the same line after a closed string/template/regex literal, `]`, or plain ASCII decimal digits not
  continuing an identifier or non-ASCII byte. A line terminator invalidates a previously proven
  division goal (turning `Div` into `Ambiguous`, while a `Regex` goal such as after `=` stays
  `Regex`). The lexer stays `Ambiguous` for the rest of the `<script>` on bare `/` after anything
  else (including identifiers and keywords such as `a / b` or `return /.../`, `)`, `}`, `.`, `+`,
  `-`, `#`, `@`, non-ASCII bytes, and a line terminator following a division goal), on `\` or
  static raw NUL in code, `#!`, Annex B `<!--`, line-start `-->`, template `${`,
  nested `[` in regex classes, and unescaped newlines in strings/regexes; it
  also refuses holes in incomplete string/template escapes (`\`, `\r`, `\xHH`, `\uHHHH`, `\u{...}`,
  and `\0`..`\7` digit runs). Inside `<svg>`/`<math>`, `<style>` and `<script>` are parsed in HTML5
  Data state: `Css`/`Js` escape `<`, `>`, `&`, and NUL, literal HTML newlines (`CRLF` and bare `CR`
  to `LF`, WHATWG §13.2.3.5) are normalized across chunk boundaries before decoding numeric and
  syntax-relevant entities for sub-lexing (shared with `style` attributes; unmatched
  semicolon-terminated `&name;` references with an ASCII-letter-led alphanumeric name of at most
  31 bytes and no semicolon-less prefix map to `U+FFFD`, which is exact for every omitted WHATWG
  entity and can conservatively reject otherwise valid holes after such unknown literal `&name;`
  spans; outer holes and nested `Interpolator.val` or write calls inside `render_into` right after
  a trailing literal `CR` are refused and taint the sub-lexer), trailing `<` before a
  hole becomes `&lt;`, open `&[A-Za-z0-9#]*`
  suffixes are tracked incrementally across static segments and refuse following holes, and
  non-closing tag starts fail
  as `MalformedTemplate`. `Json` in `<script>` shares `escape_js_value_into`'s JSON escaper (same
  `__proto__` caveat as below).
- **Foreign and restricted HTML:** the scanner tracks `<svg>`, `<math>`, `<select>`, and
  `<template>` using `buffer.blood`'s constants (`RESTRICTED_HTML_TAGS`, `TEXT_ONLY_TAGS`,
  `FOREIGN_BREAKOUT_TAGS`, `FONT_BREAKOUT_ATTRS`, `FOREIGN_BLOCKED_TAGS`, and `INTEGRATION_*`).
  Unclassified `Html` is refused inside those subtrees with `InvalidTag("html")` (matching
  `Buffer.html`; use `with_buffer` for dynamic `<option>` or SVG children). SVG `<title>`, `<desc>`,
  `<foreignObject>`, MathML text integration points, and HTML-encoded `annotation-xml` (first
  `encoding` wins, including entities, dynamic values, and spread `Attr`/`Attrs`) enforce
  `Buffer`'s integration-point tag subset (via the shared `SVG_HTML_INTEGRATION_TAGS` in
  `buffer.blood`, while `Buffer.element_with` additionally keeps `title` text-only via
  `TEXT_ONLY_TAGS`) and exact top-of-stack end tags; unmatched foreign end
  tags fail as `MalformedTemplate`. `FOREIGN_BREAKOUT_TAGS` pop the enclosing foreign run (`font`
  only with `FONT_BREAKOUT_ATTRS`). `FOREIGN_BLOCKED_TAGS` allow static attributes and refuse all
  dynamic attribute values and spreads. Inside `RESTRICTED_HTML_TAGS`, `svg`/`math` fail with
  `InvalidTag`, `<style>`/`<script>` refuse all holes, and non-closing tag starts inside
  `<style>`/`<script>`/`TEXT_ONLY_TAGS` fail as `MalformedTemplate`. `<plaintext>` fails as
  `MalformedTemplate`, `<frameset>` fails with `InvalidTag`, and incomplete tag syntax (such as
  `<div` or an unclosed attribute), unclosed comments/CDATA, unclosed raw/text-only elements, or
  unclosed tracked subtrees fail as `MalformedTemplate` on finish (ordinary HTML elements such as
  `<p>` are not tracked).

## `Buffer`, `Tag`, and combinators

`Buffer` builds an HTML document in one doubling buffer with conservative HTML/SVG/MathML context
tracking (not a full HTML5 tree builder) and text-only guards, latches the first refused `Error`,
and seals into `Html` via `finish` (fail-closed; auto-closes an unclosed `open` text-only element)
or `finish_strict` (`fails { Error }`; also fails on an unclosed `open` text-only element) without
copying valid UTF-8 again.

- Lifecycle and inspection: `new`, `with_capacity(capacity)`, `clear` (keeps capacity, invalidates
  prior marks), `len`, `is_empty`, `as_bytes() -> [u8]`, `to_str() -> str` (copies, matching
  `std.text.Builder.to_str` because `std.bytes.Bytes` cannot borrow a `view str`), `error`,
  `mark() -> Buffer.Mark` (opaque `Copy` checkpoint), `rollback(mark) -> bool` (restores byte
  length, text-only guard, and clears errors latched after `mark`; rejects marks from another scope
  or invalidated by `clear`, callback replacement, or an earlier state-changing `rollback` that
  truncated bytes or cleared a latched error in the same scope; `mark` must come from the same
  `Buffer`), and `with_rollback` (nested mark scope; restores length, markup context, text-only
  state, and latched error on failure, or leaves `b` empty in top-level HTML with the saved error
  if `body` called `clear`, or with the saved error else `MalformedTemplate(0)` if `body` replaced
  its `mut Buffer` with a distinct builder).
- Content: `doctype` (unrestricted HTML only), `raw_trusted`, `html` (assumes a balanced HTML
  fragment in unrestricted HTML; text-only escaping takes precedence and escapes `h` without
  latching an error, even inside `svg` -> `title` or other restricted subtrees; otherwise refused
  inside `<svg>`, `<math>`, `<select>`, and `<template>` subtrees with `InvalidTag("html")`),
  `render(value)` (renders any `Render` value straight into `b` in its current data or text-only
  context, preserving latched errors and `Mark`/`with_rollback`, replacing emitted NUL with
  `U+FFFD`), `text`, `u64`, `i64`, `f64(n, decimals = .None)`, `js_string`, `js_value`,
  `css_string`, and
  `comment` (WHATWG §13.1.6: NUL to `U+FFFD`, breaks `<!--`, `-->`, `--!>`, leading `>`/`->`, and
  trailing `-`; refused inside text-only elements).
- Elements and attributes: `open`, `close`, `element`, `void_element`, `element_with`, and
  `void_element_with` accept ASCII-letter-initial `[A-Za-z0-9-]*`, rejecting `script`, `style`,
  `plaintext`, and `frameset` (latching `InvalidTag`). Unpaired `open`/`close` refuse `svg`,
  `math`, `select`, and `template` and are refused anywhere inside their subtrees; keep
  `open`/`close` balanced and use `element_with` there. `element_with` conservatively tracks SVG vs
  MathML namespaces, restricted HTML (`select`/`template`, refusing `svg`/`math` where classic
  `in select` or `template` + `col` can ignore them), non-HTML MathML `annotation-xml` (`svg`
  enters SVG; other children stay in MathML), and integration points (SVG `foreignObject`/`desc`,
  plus `title` which stays restricted to escaped text below; MathML `mi`/`mo`/`mn`/`ms`/`mtext`;
  and MathML `annotation-xml` whose first `encoding` is `text/html` or `application/xhtml+xml`).
  Inside integration points, only a stack-balanced HTML
  subset plus nested `svg`/`math` is accepted so descendants cannot pop enclosing foreign elements:
  flow containers, phrasing-only blocks (restricting descendants to phrasing tags and `svg`/`math`),
  non-formatting phrasing tags, and phrasing void tags (plus `hr` outside phrasing-only blocks)
  only via `void_element` / `void_element_with`; see `INTEGRATION_FLOW_TAGS`,
  `INTEGRATION_PHRASING_BLOCK_TAGS`, `INTEGRATION_PHRASING_TAGS`, and
  `INTEGRATION_VOID_PHRASING_TAGS` in `buffer.blood`. Table, form, `select`, `template`, list/ruby
  auto-closing, scoping, document, text-only, `mglyph`/`malignmark`, and active-formatting tags are
  refused there. Foreign content refuses WHATWG §13.2.6.5 breakout start tags and SVG animation tags
  that can target URL/style attributes (`FOREIGN_BREAKOUT_TAGS` and `FOREIGN_BLOCKED_TAGS` in
  `buffer.blood`). `element_with` runs in a nested mark scope and rolls back its partial bytes,
  context, text-only state, and latched error if `body` fails (same `clear` and callback-replacement
  handling as `with_rollback`; `void_element_with` likewise guards `mut Tag`). Outside integration
  points, HTML void helpers accept only `HTML_VOID_TAGS`
  (WHATWG §13.1.2) plus empty `svg`/`math` roots (outside `select`/`template`); void helpers emit
  `/>` for foreign elements (including empty `svg`/`math` roots) and refuse text-only tags in all
  contexts. Where allowed (including SVG `title`), text-only elements (`TEXT_ONLY_TAGS` in
  `buffer.blood`) restrict writes to escaped text (refusing nested tags, comments, `attr`,
  `attr_url`, `doctype`, `style`, and script helpers, and escaping `html` without latching an
  error; `raw_trusted` stays unchecked).
  `Tag` (`attr`, `flag`, `url`, `attrs`) borrows the buffer's storage via `std.mem.take` for
  zero-allocation valid writes when preallocated (refusals may allocate to clone the latched
  `Error`). Standalone `attr` and `attr_url` (for start tags opened with `raw_trusted` in
  unrestricted HTML) are refused inside text-only elements and
  `<svg>`/`<math>`/`<select>`/`<template>` subtrees, returning `bool` and latching errors on
  refusal.
- Raw-text helpers: `style` (rewrites `</` before `style` + end-tag delimiter/EOF to `<\2f `),
  `script` (rewrites `</` before `script` + end-tag delimiter/EOF to `<\/` and `<!--` to `<\!--`;
  preserves meaning only in ordinary cooked JS string literals and `//` or `/* ... */` comments,
  not bare tokens like `0</script/` or `a<!--b`, regex literals like `/<!--/u`, Annex B HTML-like
  comments `<!-- ...`, or tagged-template raw contents like ``String.raw`</script>` ``),
  `script_src`, and `json_script` (accepts `application/json`, `importmap`, `speculationrules`, and
  `application/<subtype>+json`; uses `escape_js_value_into`). All four are refused inside text-only
  elements and anywhere inside `<svg>`, `<math>`, `<select>`, and `<template>` subtrees (including
  integration points). The three script helpers strip conflicting `src`, `href`, and `xlink:href`
  (plus `type` for `json_script`), latching `InvalidAttr`.
- Combinators: `build`, `each`, `each_indexed`, `join(xs, separator)` (renders `[T]` for
  `T: Render` in data context with an `Html` separator, failing closed like `html"..."`), `when`,
  `format_message` (escapes literal text,
  substitutes `{name}` from `slots`, keeps unknown/empty/unclosed placeholders literal-escaped),
  `comment`, and `format_f64` (delegates to `std.text.fmt_f64_fixed`, clamping `decimals` to 18).

## Context escapers

Every non-`_into` `escape_*` helper returns a `str` (`escape_css_value` also declares
`fails { Error }`); every `*_into` helper appends into a trailing `mut out: std.bytes.Bytes`
(`escape_attr_unquoted_into` has only the `_into` form).

- `escape_text` / `escape_text_into` and `escape_attr` / `escape_attr_into`: escape
  `&`, `<`, `>`, `"`, `'` to `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&#39;`.
- `escape_attr_unquoted_into`: produces a complete unquoted HTML attribute value (not a
  fragment), escaping HTML specials plus `` ` ``, `=`, `+`, ASCII C0 controls/space, and
  DEL (`NUL` becomes `&#65533;`). An empty string emits `""` so `name=` cannot consume a
  following attribute name or leave a missing attribute value before `>`.
- `escape_js_string` / `escape_js_string_into`: escapes the interior of an existing JS
  `'...'`, `"..."`, or `` `...` `` literal (`\`, `\t`, `\n`, `\r`, quotes, `` ` ``, `$`,
  `{`, `}`, `<`, `>`, `&`, `/`, `=`, `+`, remaining C0/DEL, and `U+2028`/`U+2029`).
- `escape_js_value` / `escape_js_value_into`: encodes via `std.json.encode` and escapes
  `<`, `>`, `&`, `U+2028`, and `U+2029` as `\uXXXX`. Object keys such as `"__proto__"` are
  preserved as JSON text; for arbitrary or untrusted keys, embed via `Buffer.json_script` and read
  with `JSON.parse`, or wrap with `escape_js_string` inside `JSON.parse('...')`.
- `escape_css_string` / `escape_css_string_into`: escapes the interior of a quoted CSS
  string using 6-hex-digit CSS escapes plus a space terminator (`\00003c `, `NUL` as `\00fffd `).
  Filter with `escape_url` first for `url('...')`.
- `is_safe_css_value`, `escape_css_value`, `escape_css_value_into`: validate unquoted CSS
  declaration values (safe ASCII identifiers, numbers/percentages/dimensions, and 3/4/6/8-digit
  hex colors separated by spaces or single commas); strict helpers fail with `Error.InvalidCss`.
- `is_safe_url`: allows relative references (no `:` before `/`, `?`, `#`, including `//`)
  and `http`, `https`, `mailto`, or `tel` after skipping leading ASCII bytes `<= 0x20` without
  stripping embedded controls.
- `escape_url` / `escape_url_into`: emits `about:invalid` when `!is_safe_url(s)`, else strips
  leading ASCII bytes `<= 0x20`, preserves valid `%XX` and safe RFC 3986 URL bytes, and
  percent-encodes all other bytes. Wrap with `escape_attr` (or `escape_attr_unquoted_into`) before
  writing into HTML markup so `&colon;` or `&#58;` cannot decode into `:`.

## Tolerant parser and flat-arena DOM

Alongside the sealed builder types, `pkg/html` includes a separate tolerant HTML tokenizer,
bounded flat-arena tree builder, and iterative traversal helpers. It reuses this package's
WHATWG character-reference decoder (`decode_entities_into`, no second entity table) and the
shared HTML tag lists (`HTML_VOID_TAGS`, `RAW_TEXT_TAGS`, `RCDATA_TAGS`), and does no I/O,
FFI, or external entity loading.

```blood show
let tree: html.Tree = html.parse(bytes)?
let arena: [html.Node] = tree.nodes()
let all_text: str = tree.text_content(0)
if tree.find_first(0, "script") is .Some(script_id) {
    let embedded_json: str = tree.text_content(script_id)
}
if tree.find_first(0, "textarea") is .Some(textarea_id) {
    let default_value: str = tree.text_content(textarea_id)
}
```

- `parse(data: [u8], options: ParseOptions = ParseOptions {}) -> Tree fails { ParseError }`
  parses UTF-8 HTML bytes. `ParseOptions` defaults to 16 MiB of input (`max_input_bytes`),
  262,144 total nodes (`max_nodes`), 262,144 total attributes (`max_attrs`), and nesting depth
  128 (`max_depth`).
- `Tree.attr(id, name) -> Option<view str>`, `Tree.has_attr(id, name) -> bool`,
  `Tree.children(id) -> [u64]`, `Tree.find_first(id, tag) -> Option<u64>`,
  `Tree.nodes() -> [Node]`, `Tree.title() -> Option<view str>`,
  `Tree.text_content(id) -> str`, and `Tree.walk(id, visit)`. `Tree.attr()`, `Tree.nodes()`, and
  `Tree.title()` borrow from the tree without cloning. `Tree` is produced only by `parse` as a
  valid acyclic tree; node 0 is the document root. Traversals are iterative. Out-of-range node
  ids are safe: lookups return `.None`/`false`/`[]`/`""` and `Tree.walk` visits nothing.
- `Node { kind, tag, text, attrs, children }` exposes `Node.Kind.Document | Element | Text`;
  attributes are decoded into `Node.Attr { name, value }` with lowercase names. Duplicate
  attribute names (after ASCII lowercasing) are dropped by `parse`, keeping the first occurrence,
  matching `Tree.attr`.
- Character references in text and RCDATA decode with `DecodeContext.Data`; attribute values
  decode with `DecodeContext.Attribute`. Use `decode_entities`/`decode_entities_in` for
  standalone decoding.

### Parsing behavior

- Input is checked against `max_input_bytes`, validated as UTF-8
  (`ParseError.InvalidUtf8 { at }`), and a leading UTF-8 BOM is stripped.
- The parser is tolerant rather than an HTML5 tree-construction algorithm: it accepts
  comments, declarations, CDATA, quoted/unquoted/boolean attributes, void and self-closing tags,
  decodes entities in text and attributes, and implies closing of `p` (button scope), `li`,
  `dt`/`dd`, `option`/`optgroup`, `td`/`th`, `tr`, `thead`/`tbody`/`tfoot`,
  `caption`/`colgroup` before the next table part, and an open `head` on `body`. Implied
  closes stay inside their HTML5 scope boundaries (`li`/`dt`/`dd` stop at special containers,
  table tags stop at their enclosing `table`/`tr`/section boundary), so nested tables stay nested
  and `li` directly inside `menu`/`nav`/`section`/`td` stays nested rather than escaping.
  Per-frame scope masks keep implied closing O(1) when no target is open and amortized O(1) per
  popped frame. Void elements follow the shared WHATWG §13.1.2 `HTML_VOID_TAGS` list.
- `script` and `style` are raw text elements: their element node keeps content in `Node.text`
  without markup parsing or entity decoding.
- `title` and `textarea` are RCDATA elements: their element node keeps content in
  `Node.text`, decoded for character references but not parsed as child markup.
  `Tree.title()` returns the first title element's text in pre-order (including an empty title).
- `template` and `noscript` are preserved as ordinary elements whose contents are parsed into
  child nodes. This keeps their text and markup queryable; it does not implement an HTML5
  template-contents fragment or the scripting-dependent raw-text mode for `noscript`.
- `Tree.text_content(id)` concatenates the node text and every descendant's text, including
  all raw text/RCDATA content and template/noscript children; `<br>` contributes a newline.
- Element nesting depth is bounded by `ParseOptions.max_depth` (default 128; root document node
  is depth 0), including raw text/RCDATA element nodes. Exceeding it fails
  `ParseError.DepthLimit { limit }`. Total nodes (root, elements, and text nodes) are bounded by
  `ParseOptions.max_nodes` (default 262,144) and fail `ParseError.NodeLimit { limit }`. Total
  parsed attributes (duplicates included) are bounded by `ParseOptions.max_attrs` (default
  262,144) and fail `ParseError.AttrLimit { limit }` before duplicate names are dropped.
  Iterative construction and traversal avoid call-stack growth when a caller selects a large
  custom `max_depth`. Closing-tag matching scans the open-element stack, so `max_depth` also
  bounds per-end-tag work.

### Parser errors and limits

`ParseError` has `InputTooLarge { limit }`, `InvalidUtf8 { at }`, `NodeLimit { limit }`,
`AttrLimit { limit }`, and `DepthLimit { limit }`. No other input is rejected; the tokenizer
treats unknown markup as text. Raw/RCDATA end tags are matched case-insensitively at the first
matching `</name` boundary when explicitly closed with `>` (there is no HTML5 script-data
escaping state machine). Tag names end at ASCII whitespace, `/`, or `>`, preserving dots in
custom names such as `<my-el.v2>`. Comments are ignored, including empty `<!---->`, abrupt
`<!-->`/`<!--->`, and `--!>` closes; template/noscript tree shapes are simplified as described
above. The parser is not an HTML sanitizer: attribute values, raw text, and tree shape are
exposed as parsed, not sanitized.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="html-Render"><a class="ref-name" href="#html-Render">html.Render</a><a class="ref-of" href="#of-html-Render">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/render.blood#L17" target="_blank" rel="noopener" title="html.Render on GitHub">pkg/html/render.blood ↗</a></div>

```blood sig
pub trait html.Render
```

Pure, context-aware rendering into an `Interpolator`.

Implementations may call `Interpolator.text`, `Interpolator.html`, `Interpolator.val`,
`Interpolator.with_buffer`, and `Interpolator.record_error`. Calling `Interpolator.lit`
inside `render_into` is refused (latching `Error.DisallowedHole("literal")`) so values cannot
alter the enclosing template's parser context.

Built-in implementations cover `()`, `str`, `bool`, `u8`..`u64`, `i8`..`i64`, `f32`, `f64`,
`Html`, `Css`, `Css.Value`, `Style`, `Js`, `Url`, `Srcset`, `Attr`, `Attrs`,
`Json` (via `json`), `Option<T>`, `Vec<T>`, and `[T]` (`T: Render`). For borrowed
`view str` values in template holes, pass `slice.to_owned()` (or call `Interpolator.text`
directly inside `render_into`); for fixed-size arrays `[T; N]`, pass a slice `arr[0..N]`.

<div class="ref-members" id="of-html-Render">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="html-Render-render_into" data-of="html.Render"><a class="ref-name" href="#html-Render-render_into">html.Render.render_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/render.blood#L18" target="_blank" rel="noopener" title="html.Render.render_into on GitHub">pkg/html/render.blood ↗</a></div>

```blood sig
fn html.Render.render_into(v: Self, mut b: Interpolator)
```

</div>


## Structs

<div class="ref-item" id="html-Attr"><a class="ref-name" href="#html-Attr">html.Attr</a><a class="ref-of" href="#of-html-Attr">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L78" target="_blank" rel="noopener" title="html.Attr on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub struct html.Attr
```

A single sealed HTML attribute, validated on construction.
A refused attribute produced by `attr` (or `Attr.raw_trusted` with an invalid name) is
empty (`Attr.is_empty`) and exposes its reason through `Attr.error`.

<div class="ref-members" id="of-html-Attr">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="html-Attr-error" data-of="html.Attr"><a class="ref-name" href="#html-Attr-error">html.Attr.error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L137" target="_blank" rel="noopener" title="html.Attr.error on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attr.error(a: Attr) -> Option<Error>
```

Returns the validation error when `a` was refused, or `.None` when valid.

<div class="ref-item" id="html-Attr-is_empty" data-of="html.Attr"><a class="ref-name" href="#html-Attr-is_empty">html.Attr.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L132" target="_blank" rel="noopener" title="html.Attr.is_empty on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attr.is_empty(a: Attr) -> bool
```

Returns true when `a` was refused and holds no attribute.

<div class="ref-item" id="html-Attr-raw_trusted" data-of="html.Attr"><a class="ref-name" href="#html-Attr-raw_trusted">html.Attr.raw_trusted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L124" target="_blank" rel="noopener" title="html.Attr.raw_trusted on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attr.raw_trusted(name: str, value: str) -> Attr
```

Wraps a program-controlled `name="value"` attribute, bypassing the blocked-name and URL-scheme
policy (for example, trusted `style` or framework event attributes).

`name` must still satisfy `is_valid_attr_name` to preserve tag framing (otherwise returns an
omitted `Attr` carrying `Error.InvalidAttr`), and `value` is still HTML-attribute-escaped
when rendered. Never pass untrusted `name` or `value`.

</div>

<div class="ref-item" id="html-Attrs"><a class="ref-name" href="#html-Attrs">html.Attrs</a><a class="ref-of" href="#of-html-Attrs">19 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L164" target="_blank" rel="noopener" title="html.Attrs on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub struct html.Attrs
```

A validated, mergeable bag of HTML attributes with deduplicated `class` tokens, merged
`Style` declarations, and a latched first `Error`.

An empty `Attrs` allocates zero heap bytes. No attribute name is emitted more than once
(matched ASCII case-insensitively). Ordinary stored attributes preserve caller casing (such as
SVG `viewBox`), while `class` and typed `style` are emitted under canonical lowercase names.

<div class="ref-members" id="of-html-Attrs">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="html-Attrs-aria" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-aria">html.Attrs.aria</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L283" target="_blank" rel="noopener" title="html.Attrs.aria on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.aria(move a: Attrs, key: str, value: str) -> Attrs
```

Sets `aria-<key>="value"`. Rejects empty `key` and invalid attribute names, latching
`Error.InvalidAttr`.

<div class="ref-item" id="html-Attrs-class" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-class">html.Attrs.class</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L237" target="_blank" rel="noopener" title="html.Attrs.class on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.class(move a: Attrs, name: str) -> Attrs
```

Splits `name` on ASCII whitespace and appends any class tokens not already present.

<div class="ref-item" id="html-Attrs-class_if" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-class_if">html.Attrs.class_if</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L243" target="_blank" rel="noopener" title="html.Attrs.class_if on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.class_if(move a: Attrs, name: str, on: bool) -> Attrs
```

Calls `Attrs.class` when `on` is true, or returns `a` unchanged when `on` is false.

<div class="ref-item" id="html-Attrs-css_var" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-css_var">html.Attrs.css_var</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L260" target="_blank" rel="noopener" title="html.Attrs.css_var on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.css_var(move a: Attrs, name: str, value: Css.Value) -> Attrs
```

Sets a CSS custom property (`^--[a-zA-Z0-9_-]+$`) on `a`'s inline `style` attribute,
replacing any prior `style` added via `Attrs.raw_trusted`. Latches `Error.InvalidCss` and
leaves `a`'s styles unchanged when `name` is invalid or `value` is empty.

<div class="ref-item" id="html-Attrs-data" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-data">html.Attrs.data</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L277" target="_blank" rel="noopener" title="html.Attrs.data on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.data(move a: Attrs, key: str, value: str) -> Attrs
```

Sets `data-<key>="value"`. Rejects empty `key`, invalid attribute names, and `data-on-*`,
`data-on:*`, `data-hx-on:*`, and `data-hx-on-*` (ASCII case-insensitive), latching
`Error.InvalidAttr`.

<div class="ref-item" id="html-Attrs-error" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-error">html.Attrs.error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L389" target="_blank" rel="noopener" title="html.Attrs.error on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.error(a: Attrs) -> Option<Error>
```

Returns the first validation error latched on `a`, or `.None`.

<div class="ref-item" id="html-Attrs-flag" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-flag">html.Attrs.flag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L226" target="_blank" rel="noopener" title="html.Attrs.flag on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.flag(move a: Attrs, name: str, on: bool = true) -> Attrs
```

Adds a boolean attribute (such as `disabled`) when `on` is true; leaves `a` unchanged when
`on` is false. Rejects blocked/invalid names and `class`, latching `Error.InvalidAttr`.

<div class="ref-item" id="html-Attrs-is_empty" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-is_empty">html.Attrs.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L395" target="_blank" rel="noopener" title="html.Attrs.is_empty on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.is_empty(a: Attrs) -> bool
```

Returns true when `a` has no attributes, classes, or styles to emit.
Does not reflect a latched error; inspect `Attrs.error` separately.

<div class="ref-item" id="html-Attrs-json" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-json">html.Attrs.json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L335" target="_blank" rel="noopener" title="html.Attrs.json on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.json<T: std.Json>(move a: Attrs, name: str, value: T) -> Attrs
```

Encodes `value` with [`std.json.encode`](std-json.html#std-json-encode) into `name`, HTML-attribute-escaped when written.
Rejects blocked/invalid names, URL-bearing names, and `class`, latching `Error.InvalidAttr`.

<div class="ref-item" id="html-Attrs-merge" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-merge">html.Attrs.merge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L368" target="_blank" rel="noopener" title="html.Attrs.merge on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.merge(move base: Attrs, other: Attrs) -> Attrs
```

Merges `other` onto `base`: combines `class` tokens (deduplicated) and typed `style`
declarations, and lets `other` win on duplicate attribute names (ASCII case-insensitive).
Preserves the first latched error (`base`'s if present, else `other`'s).

<div class="ref-item" id="html-Attrs-new" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-new">html.Attrs.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L173" target="_blank" rel="noopener" title="html.Attrs.new on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.new() -> Attrs
```

Returns an empty attribute bag with zero heap allocations.

<div class="ref-item" id="html-Attrs-raw_trusted" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-raw_trusted">html.Attrs.raw_trusted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L349" target="_blank" rel="noopener" title="html.Attrs.raw_trusted on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.raw_trusted(move a: Attrs, name: str, value: str) -> Attrs
```

Sets a program-controlled `name="value"` attribute, bypassing the blocked-name and URL-scheme
policy (see `Attr.raw_trusted`). `name` must still pass `is_valid_attr_name` (otherwise
latches `Error.InvalidAttr`), and `value` is HTML-attribute-escaped when rendered.
`class` replaces the stored class token list; `style` clears any typed `Style` declarations
so neither attribute is duplicated.

<div class="ref-item" id="html-Attrs-set" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-set">html.Attrs.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L188" target="_blank" rel="noopener" title="html.Attrs.set on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.set(move a: Attrs, name: str, value: str) -> Attrs
```

Sets `name="value"` under the `attr` policy, replacing any prior attribute of the same name
(ASCII case-insensitive). Setting `class` (any ASCII case) replaces the stored class token
list (splitting on ASCII whitespace, deduplicating, and emitting canonical `class`). Raw
`style` is blocked; use `Attrs.style` instead.
Refused inputs are skipped and latch the first `Error` on `a`.

<div class="ref-item" id="html-Attrs-set_if_some" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-set_if_some">html.Attrs.set_if_some</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L220" target="_blank" rel="noopener" title="html.Attrs.set_if_some on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.set_if_some(move a: Attrs, name: str, value: Option<str>) -> Attrs
```

Calls `Attrs.set` when `value` is `.Some(v)`, or returns `a` unchanged on `.None`.

<div class="ref-item" id="html-Attrs-set_strict" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-set_strict">html.Attrs.set_strict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L199" target="_blank" rel="noopener" title="html.Attrs.set_strict on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.set_strict(move a: Attrs, name: str, value: str) -> Attrs fails { Error }
```

Strict twin of `Attrs.set`: fails with `Error.InvalidAttr` or `Error.UnsafeUrl` on refused
inputs instead of latching an error.

<div class="ref-item" id="html-Attrs-srcdoc" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-srcdoc">html.Attrs.srcdoc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L328" target="_blank" rel="noopener" title="html.Attrs.srcdoc on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.srcdoc(move a: Attrs, doc: Html) -> Attrs
```

Sets `srcdoc` from sealed `Html`; its markup is entity-escaped when written as `srcdoc="..."`.

<div class="ref-item" id="html-Attrs-srcset" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-srcset">html.Attrs.srcset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L314" target="_blank" rel="noopener" title="html.Attrs.srcset on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.srcset(move a: Attrs, srcset: Srcset, name: str = "srcset") -> Attrs
```

Sets `srcset` or `imagesrcset` (ASCII case-insensitive) from a validated `Srcset`.
Other names latch `Error.InvalidAttr`. An empty `srcset` clears any prior entry for `name`.

<div class="ref-item" id="html-Attrs-style" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-style">html.Attrs.style</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L250" target="_blank" rel="noopener" title="html.Attrs.style on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.style(move a: Attrs, style: Style) -> Attrs
```

Merges `style`'s declarations into `a`'s inline `style` attribute. When `style` is non-empty,
it replaces any prior `style` added via `Attrs.raw_trusted` so `style` is never duplicated.

<div class="ref-item" id="html-Attrs-url" data-of="html.Attrs"><a class="ref-name" href="#html-Attrs-url">html.Attrs.url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L302" target="_blank" rel="noopener" title="html.Attrs.url on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.Attrs.url(move a: Attrs, name: str, url: Url) -> Attrs
```

Sets `name` to a sealed `Url` (including `data:`, `cid:`, and `about:invalid` URLs).
Rejects blocked/invalid names and `class` (`Error.InvalidAttr`), and rejects `ping` values
containing ASCII whitespace (`Error.UnsafeUrl`) so one URL cannot split into two.

</div>

<div class="ref-item" id="html-Buffer"><a class="ref-name" href="#html-Buffer">html.Buffer</a><a class="ref-of" href="#of-html-Buffer">37 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L161" target="_blank" rel="noopener" title="html.Buffer on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub struct html.Buffer
```

A document written into one buffer that doubles as it fills, with conservative HTML/SVG/MathML
context tracking (not a full HTML5 tree builder) and text-only (RCDATA/RAWTEXT) guards, latching
the first refused tag, attribute, URL, CSS, or media type error.

Scoped `mut` callbacks lazily mint a nonzero `u64` ID via [`std.sync.next_unique_id`](std-sync.html#std-sync-next_unique_id) (unique
until 64-bit wraparound; `Buffer.new` and hole-free templates leave it `0`) to detect replacing
a callback's `mut` builder with a distinct builder. Because `std.Clone` is structural in Blood
0.0.22, cloning a builder duplicates its ID; this guards against swapping in a distinct builder,
not adversarial cloning (callbacks are trusted code with `Buffer.raw_trusted` in scope).

<div class="ref-members" id="of-html-Buffer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="html-Buffer-as_bytes" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-as_bytes">html.Buffer.as_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L285" target="_blank" rel="noopener" title="html.Buffer.as_bytes on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.as_bytes(b: Buffer) -> [u8]
```

Borrows the written UTF-8 bytes without copying.

<div class="ref-item" id="html-Buffer-attr" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-attr">html.Buffer.attr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L596" target="_blank" rel="noopener" title="html.Buffer.attr on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.attr(mut b: Buffer, name: str, value: str) -> bool
```

Appends ` name="value"` with `value` escaped via `escape_attr_into` (intended for inside a
start tag opened via `Buffer.raw_trusted` in unrestricted HTML), returning whether it wrote.
Refused inside text-only elements and `<svg>`/`<math>`/`<select>`/`<template>` subtrees (use
`Tag` there). Also refuses any `name` that fails `is_valid_attr_name`, `on*` handlers,
JS-expression attributes (`data-on-*`, `data-on:*`, `hx-on:*`, `hx-on-*`, `data-hx-on:*`,
`data-hx-on-*`, `x-on:*`, `@*`), typed-only attributes (`srcdoc`, `srcset`, `imagesrcset`,
`style`), and URL-bearing local names (`href`, `src`, `action`, `formaction`, `poster`, `cite`,
`data`, `background`, `ping`, including `xlink:href`) whose `value` fails `is_safe_url` (every
ASCII-whitespace-separated token for `ping`), all matched ASCII case-insensitively. On refusal,
leaves written bytes unchanged, latches the first `Error`, and returns `false`.

<div class="ref-item" id="html-Buffer-attr_url" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-attr_url">html.Buffer.attr_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L605" target="_blank" rel="noopener" title="html.Buffer.attr_url on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.attr_url(mut b: Buffer, name: str, value: str) -> bool
```

Appends ` name="value"` with `value` checked by `is_safe_url` regardless of `name` (allowing
relative URLs with no `:` before `/`, `?`, or `#`, plus `http:`, `https:`, `mailto:`, and
`tel:`; every ASCII-whitespace-separated token for `ping`), enforcing the same context and
attribute-name rules as `Buffer.attr`. On refusal, leaves written bytes unchanged, latches
the first `Error`, and returns `false`.

<div class="ref-item" id="html-Buffer-clear" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-clear">html.Buffer.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L265" target="_blank" rel="noopener" title="html.Buffer.clear on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.clear(mut b: Buffer)
```

Clears written bytes, markup context, text-only state, and any latched error while retaining
capacity, and invalidates all previously captured `Buffer.Mark` values.

<div class="ref-item" id="html-Buffer-close" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-close">html.Buffer.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L435" target="_blank" rel="noopener" title="html.Buffer.close on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.close(mut b: Buffer, tag: str)
```

Appends `</tag>` when `tag` is allowed, and writes nothing (latching `Error.InvalidTag`)
otherwise. Refuses `svg`, `math`, `select`, and `template`, and any call inside their subtrees
(matching `Buffer.open`). Inside a text-only element opened via `Buffer.open`, only the
matching closing tag is accepted; inside one opened via `Buffer.element_with`, manual closes
are refused.

<div class="ref-item" id="html-Buffer-comment" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-comment">html.Buffer.comment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L680" target="_blank" rel="noopener" title="html.Buffer.comment on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.comment(mut b: Buffer, text: str)
```

Appends a safe HTML comment `<!--...-->` obeying WHATWG HTML §13.1.6: replaces NUL with
`U+FFFD`, inserts a space to break `<!--`, `-->`, and `--!>`, prefixes a space before leading
`>` or `->`, and suffixes a space after a trailing `-` (which also prevents trailing `<!-`).
Refused inside text-only elements (where `<!--` is not parsed as a comment), writing nothing and
latching `Error.InvalidTag` with the enclosing element name.

<div class="ref-item" id="html-Buffer-css_string" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-css_string">html.Buffer.css_string</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L402" target="_blank" rel="noopener" title="html.Buffer.css_string on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.css_string(mut b: Buffer, s: str)
```

Appends `s` escaped for inside a quoted CSS `'...'` or `"..."` string via
`escape_css_string_into` (does not emit surrounding quotes). Intended for `<style>` content;
for `url('...')`, filter with `escape_url` first, and inside an HTML `style` attribute value,
also HTML-attribute-escape the result with `escape_attr`.

<div class="ref-item" id="html-Buffer-doctype" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-doctype">html.Buffer.doctype</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L359" target="_blank" rel="noopener" title="html.Buffer.doctype on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.doctype(mut b: Buffer)
```

Appends the HTML5 doctype `<!DOCTYPE html>`. Refused inside text-only elements and
`<svg>`/`<math>`/`<select>`/`<template>` subtrees (writes nothing, latches `Error.InvalidTag`).

<div class="ref-item" id="html-Buffer-element" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-element">html.Buffer.element</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L485" target="_blank" rel="noopener" title="html.Buffer.element on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.element(mut b: Buffer, tag: str, attrs: [(str, str)], text: str)
```

Appends `<tag ...>` with `attrs`, `text` escaped by `Buffer.text`, and `</tag>` when `tag` is
allowed in the current context (same tag policy as `Buffer.element_with`, including refusing
void tags inside SVG/MathML integration points); writes nothing and latches `Error.InvalidTag`
otherwise.

<div class="ref-item" id="html-Buffer-element_with" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-element_with">html.Buffer.element_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L545" target="_blank" rel="noopener" title="html.Buffer.element_with on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.element_with(mut b: Buffer, tag: str, head: (mut Tag) -> (), body: (mut Buffer) -> () fails E) fails E
```

Appends `<tag ...>`, runs `body`, and appends `</tag>`, writing attributes through a scoped
`Tag` writer (via [`std.mem.take`](std-mem.html#std-mem-take)).

Preserves camelCase tag names (such as `linearGradient`) and blocks `script`, `style`,
`plaintext`, and `frameset` (writing nothing, skipping `head` and `body`, and latching
`Error.InvalidTag`). Conservatively tracks SVG/MathML namespaces, integration points, and
restricted HTML insertion contexts (not a full HTML5 tree builder): from HTML dispatch
(unrestricted HTML and integration points), `svg`/`math` enter SVG/MathML, while HTML
`<select>`/`<template>` subtrees refuse `svg`/`math` (in foreign content, `svg`, `math`,
`select`, and `template` stay in the enclosing foreign namespace, except `svg` directly inside
non-HTML MathML `annotation-xml`, which enters SVG while other children stay in MathML); foreign
content refuses WHATWG §13.2.6.5 breakout start tags (including `font`) and `animate`/`set`
(since `attributeName` can target `href`/`xlink:href`/`style`).

Inside SVG/MathML integration points (SVG `foreignObject`/`desc`, plus `title` which is further
restricted to escaped text below; MathML `mi`/`mo`/`mn`/`ms`/`mtext`; and MathML
`annotation-xml` whose first `encoding` is `text/html` or `application/xhtml+xml`, ASCII
case-insensitive), only a stack-balanced HTML subset plus nested `svg`/`math` is accepted so
descendants cannot pop enclosing foreign elements (for
example via table insertion modes, `form`, implicit `p`/heading closes, or stray void end tags):
flow containers (`address`, `article`, `aside`, `blockquote`, `details`, `div`, `figcaption`,
`figure`, `footer`, `header`, `hgroup`, `main`, `nav`, `pre`, `section`, `summary`),
phrasing-only blocks (`p`, `h1`..`h6`, whose descendants are limited to phrasing tags and
`svg`/`math`), non-formatting phrasing tags (`abbr`, `bdi`, `bdo`, `cite`, `data`, `del`, `dfn`,
`ins`, `kbd`, `mark`, `q`, `samp`, `span`, `sub`, `sup`, `time`, `var`), and void tags only via
`Buffer.void_element` / `Buffer.void_element_with` (`br`, `img`, `wbr`, plus `hr` outside
`p`/`h1`..`h6`). Table, form, `select`, `template`, list/ruby auto-closing, scoping, document,
text-only, `mglyph`/`malignmark`, and active-formatting tags (such as `a`, `b`, `em`, `strong`,
`code`) are refused there.

Anywhere inside `<svg>`, `<math>`, `<select>`, or `<template>` subtrees (including integration
points), `open`, `close`, `attr`, `attr_url`, `doctype`, `style`, `script`, `script_src`, and
`json_script` are refused. Unclassified `Buffer.html` fragments are also refused there, except
inside text-only elements (such as `svg` -> `title`), where text-only escaping takes precedence
without latching an error.

In all contexts where allowed (including SVG/MathML, such as SVG `title`), text-only elements
(`title`, `textarea`, `iframe`, `noscript`, `noembed`, `noframes`, `xmp`) restrict `body` to
escaped text: nested tags, comments, `attr`, `attr_url`, `doctype`, `style`, and script helpers
are refused, and `Buffer.html` is escaped via `escape_text_into` (RAWTEXT elements do not
decode entities; `Buffer.raw_trusted` remains unchecked).

Runs `body` in a nested mark scope (marks cannot cross into or out of `body`). If `body` fails,
discards this element's partial bytes and restores markup context, text-only state, and latched
error before propagating `E` (if `body` called `Buffer.clear`, `b` is left empty in top-level
HTML context with the saved error, as in `Buffer.with_rollback`). If `body` returns after
calling `Buffer.clear` or leaving a `Buffer.open` text-only element unclosed, the current
state stays active and `</tag>` is omitted (latching `Error.InvalidTag`). Replacing `head`'s
`mut Tag` or `body`'s `mut Buffer` with a distinct builder (directly or in a nested callback)
discards the swapped-in bytes and any error recorded during `element_with`, omits `</tag>`,
leaves `b` empty in top-level HTML context, rotates `b`'s ID, restores any error latched before
`element_with`, and otherwise latches `Error.MalformedTemplate(0)`.

<div class="ref-item" id="html-Buffer-error" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-error">html.Buffer.error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L296" target="_blank" rel="noopener" title="html.Buffer.error on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.error(b: Buffer) -> Option<Error>
```

Returns the first validation error latched on `b`, or `.None`.

<div class="ref-item" id="html-Buffer-f64" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-f64">html.Buffer.f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L664" target="_blank" rel="noopener" title="html.Buffer.f64 on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.f64(mut b: Buffer, n: f64, decimals: Option<u8> = .None)
```

Appends `n` formatted with `decimals` fixed fractional digits (via `format_f64`, clamped to
18) when `.Some`, or shortest compact decimal (via [`std.text.push_f64_shortest_compact`](std-text.html#std-text-push_f64_shortest_compact)) when
`.None`. Non-finite values print `NaN`, `inf`, or `-inf`.

<div class="ref-item" id="html-Buffer-finish" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-finish">html.Buffer.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L774" target="_blank" rel="noopener" title="html.Buffer.finish on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.finish(move b: Buffer) -> Html
```

Ends the document, returning its bytes as one `Html` without copying valid UTF-8 again.
Ignores any latched error (refused inputs were already omitted fail-closed), and appends the
matching closing tag if a text-only element opened via `Buffer.open` was left unclosed so the
returned fragment cannot swallow following markup.

<div class="ref-item" id="html-Buffer-finish_strict" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-finish_strict">html.Buffer.finish_strict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L785" target="_blank" rel="noopener" title="html.Buffer.finish_strict on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.finish_strict(move b: Buffer) -> Html fails { Error }
```

Strict twin of `Buffer.finish`: fails with the first latched `Error` if any write was
refused, or `Error.InvalidTag` if a text-only element opened via `Buffer.open` was left
unclosed; otherwise returns the sealed `Html` without copying valid UTF-8 again.

<div class="ref-item" id="html-Buffer-html" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-html">html.Buffer.html</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L619" target="_blank" rel="noopener" title="html.Buffer.html on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.html(mut b: Buffer, h: Html)
```

Appends `h`'s markup without double-escaping in unrestricted HTML (assuming `h` is a balanced
HTML fragment; `Buffer` does not scan `h`). Text-only escaping takes precedence over
restricted-subtree refusal: inside text-only elements (`title`, `textarea`, `iframe`,
`noscript`, `noembed`, `noframes`, `xmp`), even within `<svg>`, `<math>`, `<select>`, or
`<template>` (such as `svg` -> `title`), `h` is escaped via `escape_text_into` without
latching an error so it cannot close the enclosing element. Otherwise, inside `<svg>`, `<math>`,
`<select>`, and `<template>` subtrees (including integration points), unclassified `Html`
fragments are refused, writing nothing and latching `Error.InvalidTag("html")`, because
HTML-balanced fragments (such as `<script>` or `<style>`) can parse differently or be ignored
in those insertion modes.

<div class="ref-item" id="html-Buffer-i64" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-i64">html.Buffer.i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L657" target="_blank" rel="noopener" title="html.Buffer.i64 on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.i64(mut b: Buffer, n: i64)
```

Appends `n` in decimal with its sign, straight into the buffer.

<div class="ref-item" id="html-Buffer-is_empty" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-is_empty">html.Buffer.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L280" target="_blank" rel="noopener" title="html.Buffer.is_empty on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.is_empty(b: Buffer) -> bool
```

Returns true when no bytes have been written. Does not reflect a latched `Buffer.error`.

<div class="ref-item" id="html-Buffer-js_string" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-js_string">html.Buffer.js_string</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L379" target="_blank" rel="noopener" title="html.Buffer.js_string on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.js_string(mut b: Buffer, s: str)
```

Appends `s` escaped for inside an existing JS `'...'`, `"..."`, or `` `...` `` literal via
`escape_js_string_into` (does not emit surrounding quotes). Intended for inline `<script>`
content; inside an HTML attribute value, also HTML-attribute-escape the result with
`escape_attr`.

<div class="ref-item" id="html-Buffer-js_value" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-js_value">html.Buffer.js_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L394" target="_blank" rel="noopener" title="html.Buffer.js_value on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.js_value<T: std.Json>(mut b: Buffer, v: T)
```

Appends script-safe JSON text for `v` via `escape_js_value_into`, escaping `<`, `>`, `&`,
`U+2028`, and `U+2029` as `\uXXXX` to prevent `<script>` breakouts and JS line-separator
hazards.

Assumes `T`'s `std.Json` impl produces valid JSON; does not validate arbitrary serializer
output. Object keys such as `"__proto__"` are preserved as JSON text rather than rewritten
for an executable JS object literal (where `"__proto__"` sets the prototype and duplicate
`"__proto__"` keys are a syntax error). For arbitrary or untrusted keys, place the output in
`<script type="application/json">` (see `Buffer.json_script`) and read it with `JSON.parse`,
or escape it with `escape_js_string` inside `JSON.parse('...')`. Wrap with `escape_attr`
when placing the JSON text inside a quoted HTML attribute (such as `data-*`).

<div class="ref-item" id="html-Buffer-json_script" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-json_script">html.Buffer.json_script</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L751" target="_blank" rel="noopener" title="html.Buffer.json_script on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.json_script<T: std.Json>(mut b: Buffer, media_type: str, value: T, attrs: Attrs = Attrs.new())
```

Appends a JSON HTML `<script type="...">...</script>` block encoded via
`escape_js_value_into`.

Refused inside `<svg>`/`<math>`/`<select>`/`<template>` subtrees (including integration points)
and text-only elements, writing nothing and latching `Error.InvalidTag("script")`. `media_type`
(ASCII case-insensitive, no whitespace or parameters) must be `application/json`, `importmap`,
`speculationrules`, or `application/<subtype>+json` where `<subtype>` matches
`[a-zA-Z0-9][a-zA-Z0-9._-]*` (such as `application/ld+json`). Other types (such as
`text/javascript` or `module`) write nothing and latch `Error.InvalidMediaType`. Note that
`importmap` and `speculationrules` are interpreted by the browser, so pass only trusted values
for them. Conflicting `type`, `src`, `href`, and `xlink:href` attributes in `attrs` are
stripped and latch `Error.InvalidAttr`.

<div class="ref-item" id="html-Buffer-len" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-len">html.Buffer.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L275" target="_blank" rel="noopener" title="html.Buffer.len on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.len(b: Buffer) -> u64
```

Returns the number of UTF-8 bytes written so far.

<div class="ref-item" id="html-Buffer-mark" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-mark">html.Buffer.mark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L301" target="_blank" rel="noopener" title="html.Buffer.mark on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.mark(b: Buffer) -> Buffer.Mark
```

Captures a zero-allocation checkpoint for a later `Buffer.rollback` in the same scope.

<div class="ref-item" id="html-Buffer-new" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-new">html.Buffer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L254" target="_blank" rel="noopener" title="html.Buffer.new on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.new() -> Buffer
```

An empty document, with no allocation until the first write.

<div class="ref-item" id="html-Buffer-open" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-open">html.Buffer.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L417" target="_blank" rel="noopener" title="html.Buffer.open on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.open(mut b: Buffer, tag: str, attrs: [(str, str)])
```

Appends `<tag ...>` with `attrs` in unrestricted HTML when `tag` is allowed, and writes nothing
(latching `Error.InvalidTag`) otherwise. `tag` is an ASCII letter followed by letters, digits,
or `-`, never `script`, `style`, `plaintext`, or `frameset` (case-insensitive; use
`Buffer.script` or `Buffer.style`). Each attribute follows the `Buffer.attr` policy.

Unpaired `open` and `close` refuse `svg`, `math`, `select`, and `template`, and are refused
anywhere inside their subtrees (including integration points) so context tracking stays
consistent without allocating an open-element stack; use `Buffer.element_with` there. Keep
`open`/`close` calls balanced. Opening a text-only element (`title`, `textarea`, `iframe`,
`noscript`, `noembed`, `noframes`, `xmp`) restricts subsequent writes to escaped text until the
matching `Buffer.close`.

<div class="ref-item" id="html-Buffer-raw_trusted" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-raw_trusted">html.Buffer.raw_trusted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L365" target="_blank" rel="noopener" title="html.Buffer.raw_trusted on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.raw_trusted(mut b: Buffer, s: str)
```

Appends `s` as markup, unescaped: static tags and fragments, never untrusted input.

<div class="ref-item" id="html-Buffer-render" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-render">html.Buffer.render</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L640" target="_blank" rel="noopener" title="html.Buffer.render on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.render<T: Render>(mut b: Buffer, value: T)
```

Renders `value` straight into `b` via `Render` in `b`'s current context, preserving `b`'s
latched `Error`, text-only guard, and `Buffer.Mark` / `Buffer.with_rollback` semantics.

Inside a text-only element (`TEXT_ONLY_TAGS`), `value` renders in RCDATA/text-only context
(escaping `Html` without latching an error and refusing `Attr`, `Attrs`, and
`Interpolator.with_buffer`). Otherwise `value` renders in data context with `b`'s current
markup context, so `Html` is refused inside `<svg>`, `<math>`, `<select>`, and `<template>`
subtrees (latching `Error.InvalidTag("html")`, matching `Buffer.html`) and
`Interpolator.with_buffer` inherits the same guards in a nested mark scope (with any prior
latched error held outside the callback without cloning and restored on return unless
`Buffer.clear` was called without replacing the builder, including inside a failing inner
rollback). Raw NUL bytes emitted by `value` are replaced with `U+FFFD`.

<div class="ref-item" id="html-Buffer-rollback" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-rollback">html.Buffer.rollback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L321" target="_blank" rel="noopener" title="html.Buffer.rollback on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.rollback(mut b: Buffer, mark: Buffer.Mark) -> bool
```

Rewinds `b` to `mark` without freeing capacity, restoring the saved text-only guard and clearing
any error latched after `mark`, and returns `true`.

Returns `false` and leaves `b` unchanged when `mark` belongs to a different callback scope
(such as an outer scope or a completed `Buffer.element_with` / `Buffer.with_rollback`), was
invalidated by `Buffer.clear`, callback replacement, or an earlier state-changing
`Buffer.rollback` in this scope, or lies past `Buffer.len`. `mark` must come from
`Buffer.mark` on this same `Buffer` (UTF-8 truncation is still clamped to a scalar boundary).
Any rollback that truncates bytes or clears a latched error invalidates marks in the current
scope; use `Buffer.with_rollback` for nested checkpoints.

<div class="ref-item" id="html-Buffer-script" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-script">html.Buffer.script</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L716" target="_blank" rel="noopener" title="html.Buffer.script on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.script(mut b: Buffer, js: Js, attrs: Attrs = Attrs.new())
```

Appends an inline HTML `<script ...>...</script>` for sealed `Js`, rewriting `</` before
ASCII case-insensitive `script` (when followed by ASCII whitespace, `/`, `>`, or end of input)
to `<\/` and `<!--` to `<\!--` so the element cannot close early or enter script-data-escaped
state. Longer names such as `</scripture` stay untouched. These escapes preserve meaning only
inside ordinary cooked JS string literals and `//` or `/* ... */` comments; they do not preserve
bare code tokens (such as `0</script/` or `a<!--b`), regex literals (such as `/<!--/u`),
Annex B HTML-like comments (`<!-- ...`), or tagged-template raw contents (such as
``String.raw`</script>` ``).

Refused inside `<svg>`/`<math>`/`<select>`/`<template>` subtrees (including integration points)
and text-only elements, writing nothing and latching `Error.InvalidTag("script")`. Strips
conflicting `src`, `href`, and `xlink:href` attributes from `attrs` and latches
`Error.InvalidAttr`.

<div class="ref-item" id="html-Buffer-script_src" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-script_src">html.Buffer.script_src</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L731" target="_blank" rel="noopener" title="html.Buffer.script_src on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.script_src(mut b: Buffer, src: Url, attrs: Attrs = Attrs.new())
```

Appends an external HTML `<script src="..."></script>` for a sealed `Url`. Refused inside
`<svg>`/`<math>`/`<select>`/`<template>` subtrees (including integration points; SVG uses
`href`/`xlink:href` rather than `src`) and text-only elements, writing nothing and latching
`Error.InvalidTag("script")`. Strips conflicting `src`, `href`, and `xlink:href` attributes
from `attrs` and latches `Error.InvalidAttr`. `Url` checks only the scheme allowlist, not
origin trust: pass only trusted script URLs.

<div class="ref-item" id="html-Buffer-style" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-style">html.Buffer.style</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L694" target="_blank" rel="noopener" title="html.Buffer.style on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.style(mut b: Buffer, css: Css, attrs: Attrs = Attrs.new())
```

Appends an HTML `<style ...>...</style>` for sealed `Css`, rewriting `</` before ASCII
case-insensitive `style` (when followed by ASCII whitespace, `/`, `>`, or end of input) to
`<\2f ` (preserving the tag letters' case) to prevent closing the element early. Refused inside
text-only elements and `<svg>`/`<math>`/`<select>`/`<template>` subtrees (including integration
points, since `<style>` can parse in data state or be ignored there), writing nothing and
latching `Error.InvalidTag("style")`.

<div class="ref-item" id="html-Buffer-text" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-text">html.Buffer.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L371" target="_blank" rel="noopener" title="html.Buffer.text on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.text(mut b: Buffer, s: str)
```

Appends `s` as text via `escape_text_into`: `& < > " '` become
`&amp; &lt; &gt; &quot; &#39;`, leaving every other byte unchanged.

<div class="ref-item" id="html-Buffer-to_str" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-to_str">html.Buffer.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L291" target="_blank" rel="noopener" title="html.Buffer.to_str on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.to_str(b: Buffer) -> str
```

Copies the written bytes into an owned `str` without consuming `b` (matching
[`std.text.Builder.to_str`](std-text.html#std-text-Builder-to_str); `std.bytes.Bytes` cannot borrow a `view str` without copying).

<div class="ref-item" id="html-Buffer-u64" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-u64">html.Buffer.u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L652" target="_blank" rel="noopener" title="html.Buffer.u64 on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.u64(mut b: Buffer, n: u64)
```

Appends `n` in decimal, straight into the buffer.

<div class="ref-item" id="html-Buffer-void_element" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-void_element">html.Buffer.void_element</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L463" target="_blank" rel="noopener" title="html.Buffer.void_element on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.void_element(mut b: Buffer, tag: str, attrs: [(str, str)])
```

Appends a void element `<tag ...>`, self-closing (`/>`) for foreign elements (inside SVG/MathML
and empty `svg`/`math` roots) so the browser stays in the parent namespace. In HTML outside
integration points, accepts only the 13 WHATWG HTML §13.1.2 void elements (`area`, `base`,
`br`, `col`, `embed`, `hr`, `img`, `input`, `link`, `meta`, `source`, `track`, `wbr`) plus empty
`svg`/`math` roots (outside `select`/`template`). Inside SVG/MathML integration points, accepts
only `br`, `img`, `wbr`, empty `svg`/`math` roots, and (outside `p`/`h1`..`h6`) `hr`. In
foreign content, refuses text-only elements (`title`, `textarea`, `iframe`, `noscript`,
`noembed`, `noframes`, `xmp`), `animate`/`set`, WHATWG §13.2.6.5 breakout tags (including
`font`), and invalid/blocked tags. On refusal, writes nothing and latches `Error.InvalidTag`.
Does not change markup context.

<div class="ref-item" id="html-Buffer-void_element_with" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-void_element_with">html.Buffer.void_element_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L475" target="_blank" rel="noopener" title="html.Buffer.void_element_with on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.void_element_with(mut b: Buffer, tag: str, head: (mut Tag) -> ())
```

Appends a void element whose attributes are written through a scoped `Tag` writer,
following the same self-closing and tag rules as `Buffer.void_element`. Writes nothing, skips
`head`, and latches `Error.InvalidTag` when refused. Replacing `head`'s `mut Tag` with a
distinct builder discards the swapped-in bytes and any forged error, leaves `b` empty in
top-level HTML context, rotates `b`'s ID, restores any prior latched error, and otherwise
latches `Error.MalformedTemplate(0)`.

<div class="ref-item" id="html-Buffer-with_capacity" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-with_capacity">html.Buffer.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L259" target="_blank" rel="noopener" title="html.Buffer.with_capacity on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.with_capacity(capacity: u64) -> Buffer
```

An empty document that starts with room for `capacity` bytes.

<div class="ref-item" id="html-Buffer-with_rollback" data-of="html.Buffer"><a class="ref-name" href="#html-Buffer-with_rollback">html.Buffer.with_rollback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L346" target="_blank" rel="noopener" title="html.Buffer.with_rollback on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Buffer.with_rollback(mut b: Buffer, body: (mut Buffer) -> () fails E) fails E
```

Runs `body` in a nested mark scope; if `body` fails, restores `b`'s byte length, markup context,
text-only state, and latched error before propagating `E`. Outer `Buffer.Mark` values cannot
be rolled back from inside `body`. If `body` calls `Buffer.clear` and then fails, the cleared
prefix cannot be regrown: `b` is left empty in top-level HTML context with the saved error.
Replacing `body`'s `mut Buffer` with a distinct builder (directly or in a nested callback)
discards the swapped-in bytes and any error recorded during `body`, leaves `b` empty in
top-level HTML context, rotates `b`'s ID (invalidating outer marks and notifying enclosing
scopes), restores any error latched before `with_rollback`, and otherwise latches
`Error.MalformedTemplate(0)`.

</div>

<div class="ref-item" id="html-Buffer-Mark"><a class="ref-name" href="#html-Buffer-Mark">html.Buffer.Mark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L126" target="_blank" rel="noopener" title="html.Buffer.Mark on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub struct html.Buffer.Mark
```

An opaque, zero-allocation checkpoint returned by `Buffer.mark` for `Buffer.rollback`.

Valid only on the same `Buffer` (not checked across distinct buffers because `Buffer.mark`
takes a shared borrow without minting an ID), within the same callback scope, and until the next
`Buffer.clear`, callback replacement, or state-changing `Buffer.rollback` (truncating bytes
or clearing a latched error) in that scope. Use `Buffer.with_rollback` for nested checkpoints.

<div class="ref-item" id="html-Css"><a class="ref-name" href="#html-Css">html.Css</a><a class="ref-of" href="#of-html-Css">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L16" target="_blank" rel="noopener" title="html.Css on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub struct html.Css
```

Text trusted as CSS stylesheet or declaration content, consumed by `Buffer.style`.
Build from validated values via `Css.vars`, `Css.layer`, `Css.layer_order`,
`Css.from_style`, and `Css.join`, or wrap program-controlled CSS with `Css.raw_trusted`.

<div class="ref-members" id="of-html-Css">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="html-Css-as_str" data-of="html.Css"><a class="ref-name" href="#html-Css-as_str">html.Css.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L152" target="_blank" rel="noopener" title="html.Css.as_str on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.as_str(v: Css) -> view str
```

Borrows `v`'s underlying CSS text without copying.

<div class="ref-item" id="html-Css-empty" data-of="html.Css"><a class="ref-name" href="#html-Css-empty">html.Css.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L34" target="_blank" rel="noopener" title="html.Css.empty on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.empty() -> Css
```

Returns empty CSS with zero heap allocations.

<div class="ref-item" id="html-Css-from_style" data-of="html.Css"><a class="ref-name" href="#html-Css-from_style">html.Css.from_style</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L138" target="_blank" rel="noopener" title="html.Css.from_style on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.from_style(s: Style) -> Css
```

Serializes `s` as semicolon-separated CSS declarations (`prop: value; prop2: value2`).

<div class="ref-item" id="html-Css-into_str" data-of="html.Css"><a class="ref-name" href="#html-Css-into_str">html.Css.into_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L157" target="_blank" rel="noopener" title="html.Css.into_str on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.into_str(move v: Css) -> str
```

Consumes `v` and returns its underlying CSS text.

<div class="ref-item" id="html-Css-is_empty" data-of="html.Css"><a class="ref-name" href="#html-Css-is_empty">html.Css.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L163" target="_blank" rel="noopener" title="html.Css.is_empty on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.is_empty(v: Css) -> bool
```

Returns true when `v`'s underlying CSS text is empty.

<div class="ref-item" id="html-Css-join" data-of="html.Css"><a class="ref-name" href="#html-Css-join">html.Css.join</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L127" target="_blank" rel="noopener" title="html.Css.join on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.join(parts: [Css]) -> Css
```

Joins non-empty `parts` with a single newline (`\n`).

<div class="ref-item" id="html-Css-layer" data-of="html.Css"><a class="ref-name" href="#html-Css-layer">html.Css.layer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L83" target="_blank" rel="noopener" title="html.Css.layer on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.layer(name: str, css: Css) -> Css fails { Error }
```

Wraps `css` in `@layer <name> { ... }`.

`name` must be one or more `.`-separated ASCII CSS identifiers, none of which is a CSS-wide
keyword (`initial`, `inherit`, `unset`, `revert`, `revert-layer`).

<div class="ref-item" id="html-Css-layer_order" data-of="html.Css"><a class="ref-name" href="#html-Css-layer_order">html.Css.layer_order</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L106" target="_blank" rel="noopener" title="html.Css.layer_order on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.layer_order(names: [str]) -> Css fails { Error }
```

Builds a cascade-layer order statement `@layer a, b, c;`.
Returns `Css.empty` when `names` is empty. Validates each name as `Css.layer` does.

<div class="ref-item" id="html-Css-raw_trusted" data-of="html.Css"><a class="ref-name" href="#html-Css-raw_trusted">html.Css.raw_trusted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L39" target="_blank" rel="noopener" title="html.Css.raw_trusted on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.raw_trusted(move s: str) -> Css
```

Wraps `s` as trusted CSS without validation or escaping.

<div class="ref-item" id="html-Css-vars" data-of="html.Css"><a class="ref-name" href="#html-Css-vars">html.Css.vars</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L50" target="_blank" rel="noopener" title="html.Css.vars on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.vars(selector: str, vars: [(str, Css.Value)]) -> Css fails { Error }
```

Builds a rule assigning CSS custom properties (`--[a-zA-Z0-9_-]+`) under a simple `selector`.

`selector` must be `:root`, `.ident`, `#ident` (ASCII CSS identifier), or
`[data-<name>="<value>"]` where `<name>` matches `[a-zA-Z0-9_-]+` and `<value>` matches
`[a-zA-Z0-9_.-]+`. Fails with `Error.InvalidCss` on any other selector, any invalid custom
property name, or an empty `Css.Value`. Returns `Css.empty` when `vars` is empty (after
validating `selector`).

</div>

<div class="ref-item" id="html-Css-Value"><a class="ref-name" href="#html-Css-Value">html.Css.Value</a><a class="ref-of" href="#of-html-Css-Value">23 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L22" target="_blank" rel="noopener" title="html.Css.Value on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub struct html.Css.Value
```

A single validated CSS declaration value for `Style` and `Css.vars`.

<div class="ref-members" id="of-html-Css-Value">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="html-Css-Value-as_str" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-as_str">html.Css.Value.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L306" target="_blank" rel="noopener" title="html.Css.Value.as_str on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.as_str(v: Css.Value) -> view str
```

Borrows `v`'s underlying CSS value text without copying.

<div class="ref-item" id="html-Css-Value-deg" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-deg">html.Css.Value.deg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L237" target="_blank" rel="noopener" title="html.Css.Value.deg on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.deg(n: f32) -> Css.Value
```

Formats a `deg` angle; non-finite values and `-0.0` become `0deg`.

<div class="ref-item" id="html-Css-Value-em" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-em">html.Css.Value.em</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L222" target="_blank" rel="noopener" title="html.Css.Value.em on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.em(n: f32) -> Css.Value
```

Formats an `em` length; non-finite values and `-0.0` become `0em`.

<div class="ref-item" id="html-Css-Value-hex" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-hex">html.Css.Value.hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L174" target="_blank" rel="noopener" title="html.Css.Value.hex on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.hex(s: str) -> Css.Value fails { Error }
```

Validates a `#rgb`, `#rgba`, `#rrggbb`, or `#rrggbbaa` hex color.

<div class="ref-item" id="html-Css-Value-in" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-in">html.Css.Value.in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L249" target="_blank" rel="noopener" title="html.Css.Value.in on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.in(n: f32) -> Css.Value
```

Formats an `in` length; non-finite values and `-0.0` become `0in`.

<div class="ref-item" id="html-Css-Value-into_str" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-into_str">html.Css.Value.into_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L311" target="_blank" rel="noopener" title="html.Css.Value.into_str on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.into_str(move v: Css.Value) -> str
```

Consumes `v` and returns its underlying CSS value text.

<div class="ref-item" id="html-Css-Value-is_empty" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-is_empty">html.Css.Value.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L317" target="_blank" rel="noopener" title="html.Css.Value.is_empty on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.is_empty(v: Css.Value) -> bool
```

Returns true when `v`'s underlying CSS value text is empty.

<div class="ref-item" id="html-Css-Value-keyword" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-keyword">html.Css.Value.keyword</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L263" target="_blank" rel="noopener" title="html.Css.Value.keyword on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.keyword(s: str) -> Css.Value fails { Error }
```

Validates a bare CSS keyword or simple token matching `^[a-zA-Z0-9_-]+$`.

<div class="ref-item" id="html-Css-Value-list" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-list">html.Css.Value.list</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L252" target="_blank" rel="noopener" title="html.Css.Value.list on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.list(items: [Css.Value]) -> Css.Value
```

Joins non-empty `items` with a single ASCII space for shorthands such as `1px solid #ddd`.

<div class="ref-item" id="html-Css-Value-mm" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-mm">html.Css.Value.mm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L243" target="_blank" rel="noopener" title="html.Css.Value.mm on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.mm(n: f32) -> Css.Value
```

Formats an `mm` length; non-finite values and `-0.0` become `0mm`.

<div class="ref-item" id="html-Css-Value-ms" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-ms">html.Css.Value.ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L234" target="_blank" rel="noopener" title="html.Css.Value.ms on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.ms(n: f32) -> Css.Value
```

Formats an `ms` duration; non-finite values and `-0.0` become `0ms`.

<div class="ref-item" id="html-Css-Value-number" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-number">html.Css.Value.number</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L240" target="_blank" rel="noopener" title="html.Css.Value.number on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.number(n: f32) -> Css.Value
```

Formats a unitless CSS number; non-finite values and `-0.0` become `0`.

<div class="ref-item" id="html-Css-Value-oklch" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-oklch">html.Css.Value.oklch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L200" target="_blank" rel="noopener" title="html.Css.Value.oklch on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.oklch(l: f32, c: f32, h: f32, a: f32 = 1.0) -> Css.Value
```

Formats a CSS Color 4 `oklch(l c h)` or `oklch(l c h / a)` value.
Clamps `l` and `a` to `0.0..=1.0` (`NaN` becomes `0.0`), normalizes negative or non-finite `c`
to `0`, and normalizes non-finite `h` to `0`. Omits `/ a` when the clamped alpha is `1.0`.

<div class="ref-item" id="html-Css-Value-percent" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-percent">html.Css.Value.percent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L225" target="_blank" rel="noopener" title="html.Css.Value.percent on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.percent(n: f32) -> Css.Value
```

Formats a percentage (`%`); non-finite values and `-0.0` become `0%`.

<div class="ref-item" id="html-Css-Value-pt" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-pt">html.Css.Value.pt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L246" target="_blank" rel="noopener" title="html.Css.Value.pt on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.pt(n: f32) -> Css.Value
```

Formats a `pt` length; non-finite values and `-0.0` become `0pt`.

<div class="ref-item" id="html-Css-Value-px" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-px">html.Css.Value.px</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L216" target="_blank" rel="noopener" title="html.Css.Value.px on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.px(n: f32) -> Css.Value
```

Formats a `px` length; non-finite values and `-0.0` become `0px`.

<div class="ref-item" id="html-Css-Value-rem" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-rem">html.Css.Value.rem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L219" target="_blank" rel="noopener" title="html.Css.Value.rem on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.rem(n: f32) -> Css.Value
```

Formats a `rem` length; non-finite values and `-0.0` become `0rem`.

<div class="ref-item" id="html-Css-Value-rgb" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-rgb">html.Css.Value.rgb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L184" target="_blank" rel="noopener" title="html.Css.Value.rgb on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.rgb(r: u8, g: u8, b: u8, a: f32 = 1.0) -> Css.Value
```

Formats a CSS Color 4 `rgb(r g b)` or `rgb(r g b / a)` value.
Clamps `a` to `0.0..=1.0` (`NaN` becomes `0.0`); omits `/ a` when the clamped alpha is `1.0`.

<div class="ref-item" id="html-Css-Value-str" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-str">html.Css.Value.str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L272" target="_blank" rel="noopener" title="html.Css.Value.str on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.str(s: str) -> Css.Value
```

Formats `s` as a double-quoted CSS string literal escaped via `escape_css_string_into`.

<div class="ref-item" id="html-Css-Value-url" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-url">html.Css.Value.url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L296" target="_blank" rel="noopener" title="html.Css.Value.url on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.url(url: Url) -> Css.Value
```

Formats a quoted CSS `url("...")` from a sealed `Url`, escaping the interior via
`escape_css_string_into`.

<div class="ref-item" id="html-Css-Value-var_ref" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-var_ref">html.Css.Value.var_ref</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L282" target="_blank" rel="noopener" title="html.Css.Value.var_ref on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.var_ref(name: str) -> Css.Value fails { Error }
```

Formats a custom-property reference `var(--...)` after validating `name` against
`^--[a-zA-Z0-9_-]+$`.

<div class="ref-item" id="html-Css-Value-vh" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-vh">html.Css.Value.vh</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L231" target="_blank" rel="noopener" title="html.Css.Value.vh on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.vh(n: f32) -> Css.Value
```

Formats a `vh` length; non-finite values and `-0.0` become `0vh`.

<div class="ref-item" id="html-Css-Value-vw" data-of="html.Css.Value"><a class="ref-name" href="#html-Css-Value-vw">html.Css.Value.vw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L228" target="_blank" rel="noopener" title="html.Css.Value.vw on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Css.Value.vw(n: f32) -> Css.Value
```

Formats a `vw` length; non-finite values and `-0.0` become `0vw`.

</div>

<div class="ref-item" id="html-Html"><a class="ref-name" href="#html-Html">html.Html</a><a class="ref-of" href="#of-html-Html">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/types.blood#L30" target="_blank" rel="noopener" title="html.Html on GitHub">pkg/html/types.blood ↗</a></div>

```blood sig
pub struct html.Html
```

Text trusted as raw HTML markup.
Construct via `html"..."`, `html.strict"..."`, `Buffer`, the combinators, or
`Html.raw_trusted` for program-controlled or already-escaped markup.

<div class="ref-members" id="of-html-Html">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="html-Html-as_str" data-of="html.Html"><a class="ref-name" href="#html-Html-as_str">html.Html.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/types.blood#L61" target="_blank" rel="noopener" title="html.Html.as_str on GitHub">pkg/html/types.blood ↗</a></div>

```blood sig
pub fn html.Html.as_str(v: Html) -> view str
```

Borrows `v`'s underlying text without copying.

<div class="ref-item" id="html-Html-concat" data-of="html.Html"><a class="ref-name" href="#html-Html-concat">html.Html.concat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/types.blood#L45" target="_blank" rel="noopener" title="html.Html.concat on GitHub">pkg/html/types.blood ↗</a></div>

```blood sig
pub fn html.Html.concat(parts: [Html]) -> Html
```

Concatenates `parts` in order without escaping.

<div class="ref-item" id="html-Html-empty" data-of="html.Html"><a class="ref-name" href="#html-Html-empty">html.Html.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/types.blood#L35" target="_blank" rel="noopener" title="html.Html.empty on GitHub">pkg/html/types.blood ↗</a></div>

```blood sig
pub fn html.Html.empty() -> Html
```

Returns empty HTML markup with zero heap allocations.

<div class="ref-item" id="html-Html-into_str" data-of="html.Html"><a class="ref-name" href="#html-Html-into_str">html.Html.into_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/types.blood#L66" target="_blank" rel="noopener" title="html.Html.into_str on GitHub">pkg/html/types.blood ↗</a></div>

```blood sig
pub fn html.Html.into_str(move v: Html) -> str
```

Consumes `v` and returns its underlying text.

<div class="ref-item" id="html-Html-is_empty" data-of="html.Html"><a class="ref-name" href="#html-Html-is_empty">html.Html.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/types.blood#L72" target="_blank" rel="noopener" title="html.Html.is_empty on GitHub">pkg/html/types.blood ↗</a></div>

```blood sig
pub fn html.Html.is_empty(v: Html) -> bool
```

Returns true when `v`'s underlying text is empty.

<div class="ref-item" id="html-Html-raw_trusted" data-of="html.Html"><a class="ref-name" href="#html-Html-raw_trusted">html.Html.raw_trusted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/types.blood#L40" target="_blank" rel="noopener" title="html.Html.raw_trusted on GitHub">pkg/html/types.blood ↗</a></div>

```blood sig
pub fn html.Html.raw_trusted(move s: str) -> Html
```

Wraps `s` as trusted HTML without escaping.

</div>

<div class="ref-item" id="html-Interpolator"><a class="ref-name" href="#html-Interpolator">html.Interpolator</a><a class="ref-of" href="#of-html-Interpolator">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/interpolator.blood#L195" target="_blank" rel="noopener" title="html.Interpolator on GitHub">pkg/html/interpolator.blood ↗</a></div>

```blood sig
pub struct html.Interpolator
```

Context-aware HTML template builder backing `html"..."` and `html"""..."""`.

Tracks HTML5 tokenizer context plus a conservative SVG/MathML/restricted-HTML element stack
(sharing `Buffer`'s and `Attr`'s policy tables). `Interpolator.finish` is infallible and
fails closed: rejected URLs become `about:invalid`, disallowed holes write nothing (or
`x-invalid` in tag/attribute names, and `""` when an unquoted attribute value would otherwise
be empty), and malformed templates or incomplete tracked constructs return `Html.empty`
(ordinary HTML elements such as `<p>` are not tracked for matching end tags). Use
`html.strict"..."?` or `Interpolator.finish_strict` to surface the first latched `Error`.

<div class="ref-members" id="of-html-Interpolator">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="html-Interpolator-finish" data-of="html.Interpolator"><a class="ref-name" href="#html-Interpolator-finish">html.Interpolator.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/interpolator.blood#L318" target="_blank" rel="noopener" title="html.Interpolator.finish on GitHub">pkg/html/interpolator.blood ↗</a></div>

```blood sig
pub fn html.Interpolator.finish(move b: Interpolator) -> Html
```

Finishes the template infallibly, returning `Html.empty` if the template was malformed or
ended inside incomplete tag syntax (such as `<div` or an unclosed attribute), a comment, a
CDATA section, or an unclosed text-only element, `<style>`, `<script>`, `<svg>`, `<math>`,
`<select>`, or `<template>`. Ordinary HTML elements such as `<p>` do not require end tags.

<div class="ref-item" id="html-Interpolator-finish_strict" data-of="html.Interpolator"><a class="ref-name" href="#html-Interpolator-finish_strict">html.Interpolator.finish_strict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/interpolator.blood#L327" target="_blank" rel="noopener" title="html.Interpolator.finish_strict on GitHub">pkg/html/interpolator.blood ↗</a></div>

```blood sig
pub fn html.Interpolator.finish_strict(move b: Interpolator) -> Html fails { Error }
```

Strict twin of `Interpolator.finish`: fails with the first latched `Error`, including
`Error.MalformedTemplate` when the template ended inside an unclosed construct.

<div class="ref-item" id="html-Interpolator-html" data-of="html.Interpolator"><a class="ref-name" href="#html-Interpolator-html">html.Interpolator.html</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/interpolator.blood#L282" target="_blank" rel="noopener" title="html.Interpolator.html on GitHub">pkg/html/interpolator.blood ↗</a></div>

```blood sig
pub fn html.Interpolator.html(mut b: Interpolator, h: Html)
```

Appends sealed `h` under the active context: verbatim in unrestricted HTML data context
(refused inside `<svg>`, `<math>`, `<select>`, and `<template>` subtrees with
`Error.InvalidTag("html")`, matching `Buffer.html`), text-escaped in RCDATA/RAWTEXT,
attribute-escaped in quoted plain attributes and whole-value `srcdoc`, and disallowed
elsewhere. Raw NUL bytes become `U+FFFD`.

<div class="ref-item" id="html-Interpolator-lit" data-of="html.Interpolator"><a class="ref-name" href="#html-Interpolator-lit">html.Interpolator.lit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/interpolator.blood#L247" target="_blank" rel="noopener" title="html.Interpolator.lit on GitHub">pkg/html/interpolator.blood ↗</a></div>

```blood sig
pub fn html.Interpolator.lit(mut b: Interpolator, chunk: str)
```

Appends and scans one trusted static literal template chunk. Empty chunks are accepted as a
no-op (matching `@interpolator` lowering). Refused when called from inside
`Render.render_into` (latching `Error.DisallowedHole("literal")`).

<div class="ref-item" id="html-Interpolator-record_error" data-of="html.Interpolator"><a class="ref-name" href="#html-Interpolator-record_error">html.Interpolator.record_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/interpolator.blood#L287" target="_blank" rel="noopener" title="html.Interpolator.record_error on GitHub">pkg/html/interpolator.blood ↗</a></div>

```blood sig
pub fn html.Interpolator.record_error(mut b: Interpolator, move err: Error)
```

Records `err` as the first latched `Error` on `b` if none has been recorded yet.

<div class="ref-item" id="html-Interpolator-text" data-of="html.Interpolator"><a class="ref-name" href="#html-Interpolator-text">html.Interpolator.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/interpolator.blood#L273" target="_blank" rel="noopener" title="html.Interpolator.text on GitHub">pkg/html/interpolator.blood ↗</a></div>

```blood sig
pub fn html.Interpolator.text(mut b: Interpolator, s: str)
```

Appends `s` as an interpolated plain-text value under the active context (same rules as
interpolating a `str`, including `Url.parse` validation in URL attributes, JS/CSS string
escaping inside quoted `<script>`/`<style>` strings, and NUL to `U+FFFD` replacement).

<div class="ref-item" id="html-Interpolator-val" data-of="html.Interpolator"><a class="ref-name" href="#html-Interpolator-val">html.Interpolator.val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/interpolator.blood#L257" target="_blank" rel="noopener" title="html.Interpolator.val on GitHub">pkg/html/interpolator.blood ↗</a></div>

```blood sig
pub fn html.Interpolator.val<T: Render>(mut b: Interpolator, value: T)
```

Appends one interpolated `value` via its `Render` implementation under the active context.
Runs the same context preflight as an outer template hole (including for nested calls and empty
values such as `()` or `Option.None`). Replacing `b` (or its `Buffer` inside
`Interpolator.with_buffer`) with a distinct builder discards the swapped-in output and any
error recorded during `render_into`, restores any error recorded before `val`, and marks `b`
malformed (`Error.MalformedTemplate`).

<div class="ref-item" id="html-Interpolator-with_buffer" data-of="html.Interpolator"><a class="ref-name" href="#html-Interpolator-with_buffer">html.Interpolator.with_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/interpolator.blood#L310" target="_blank" rel="noopener" title="html.Interpolator.with_buffer on GitHub">pkg/html/interpolator.blood ↗</a></div>

```blood sig
pub fn html.Interpolator.with_buffer(mut b: Interpolator, body: (mut Buffer) -> ())
```

Runs `body` directly against `b`'s underlying `Buffer` in a nested mark scope when `b` is in
HTML/foreign/restricted data context, preserving `Buffer`'s current subtree guards.

Outside data context (including RCDATA/RAWTEXT, attributes, `<style>`, `<script>`, and
comments), skips `body` and latches `Error.DisallowedHole`. Any error recorded before
`with_buffer` is held outside `body` without cloning, so `Buffer.error` inside `body` reports
only errors recorded during `body`; the prior error is restored on return (except inside
`Buffer.render` when `Buffer.clear` was called without replacing the builder, including
inside a failing inner rollback). Any unpaired text-only element left open by `Buffer.open` is
closed and latches `Error.InvalidTag`. Calling `Buffer.clear` inside a template marks it
malformed, discards errors recorded during `body`, restores any error recorded before
`with_buffer`, and otherwise latches `Error.MalformedTemplate`. Replacing `body`'s `mut Buffer`
(or a nested `mut Buffer` / `mut Tag`) with a distinct builder resets the buffer to empty
top-level HTML, rotates its ID (so enclosing scopes also observe the mismatch), discards
swapped-in bytes and errors recorded during `body`, restores any error recorded before
`with_buffer`, and marks `b` malformed (`Error.MalformedTemplate`). Raw NUL bytes written by
`body` are replaced with `U+FFFD`.

</div>

<div class="ref-item" id="html-Js"><a class="ref-name" href="#html-Js">html.Js</a><a class="ref-of" href="#of-html-Js">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/types.blood#L85" target="_blank" rel="noopener" title="html.Js on GitHub">pkg/html/types.blood ↗</a></div>

```blood sig
pub struct html.Js
```

Text trusted as inline JavaScript source, consumed by `Buffer.script` and `html"..."`.
Construct via `Js.raw_trusted` only for program-controlled script code, never untrusted input.

<div class="ref-members" id="of-html-Js">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="html-Js-as_str" data-of="html.Js"><a class="ref-name" href="#html-Js-as_str">html.Js.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/types.blood#L95" target="_blank" rel="noopener" title="html.Js.as_str on GitHub">pkg/html/types.blood ↗</a></div>

```blood sig
pub fn html.Js.as_str(v: Js) -> view str
```

Borrows `v`'s underlying text without copying.

<div class="ref-item" id="html-Js-into_str" data-of="html.Js"><a class="ref-name" href="#html-Js-into_str">html.Js.into_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/types.blood#L100" target="_blank" rel="noopener" title="html.Js.into_str on GitHub">pkg/html/types.blood ↗</a></div>

```blood sig
pub fn html.Js.into_str(move v: Js) -> str
```

Consumes `v` and returns its underlying text.

<div class="ref-item" id="html-Js-is_empty" data-of="html.Js"><a class="ref-name" href="#html-Js-is_empty">html.Js.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/types.blood#L106" target="_blank" rel="noopener" title="html.Js.is_empty on GitHub">pkg/html/types.blood ↗</a></div>

```blood sig
pub fn html.Js.is_empty(v: Js) -> bool
```

Returns true when `v`'s underlying text is empty.

<div class="ref-item" id="html-Js-raw_trusted" data-of="html.Js"><a class="ref-name" href="#html-Js-raw_trusted">html.Js.raw_trusted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/types.blood#L90" target="_blank" rel="noopener" title="html.Js.raw_trusted on GitHub">pkg/html/types.blood ↗</a></div>

```blood sig
pub fn html.Js.raw_trusted(move s: str) -> Js
```

Wraps `s` as trusted JavaScript source without escaping.

</div>

<div class="ref-item" id="html-Json"><a class="ref-name" href="#html-Json">html.Json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/render.blood#L34" target="_blank" rel="noopener" title="html.Json on GitHub">pkg/html/render.blood ↗</a></div>

```blood sig
pub struct html.Json
```

Sealed, already-encoded JSON text for context-aware rendering in `html"..."` and
`html.strict"..."`.

Allowed in unquoted `<script>` code (sharing `escape_js_value_into`'s escaping of `<`, `>`,
`&`, `U+2028`, and `U+2029` as `\uXXXX`), quoted plain attributes (HTML-attribute-escaped), and
data/RCDATA text (HTML-text-escaped). Disallowed in quoted JS strings, unquoted attributes,
URL/srcset/srcdoc/style/JS-expression/event attributes, `<style>`, attribute lists, tag names,
and comments.

Assumes the producing `std.Json` impl emits valid JSON (not re-validated). See
`escape_js_value_into` for the `JSON.parse` / `"__proto__"` contract when embedding into
executable `<script>` blocks.

<div class="ref-item" id="html-Node"><a class="ref-name" href="#html-Node">html.Node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/dom.blood#L51" target="_blank" rel="noopener" title="html.Node on GitHub">pkg/html/dom.blood ↗</a></div>

```blood sig
pub struct html.Node { kind: html.Node.Kind, tag: str, text: str, attrs: std.Vec<html.Node.Attr>, children: std.Vec<u64> }
```

One node in a `Tree`. Element nodes carry a lowercase tag, decoded attributes, and child
ids; text nodes carry decoded character data; the document root is index 0. Raw text elements
(`script`, `style`) keep verbatim content and RCDATA elements (`title`, `textarea`) keep
decoded content in `text` without child markup nodes; `template` and `noscript` are
ordinary elements with parsed children. `Tree.text_content` includes node text and every
descendant.

<div class="ref-item" id="html-Node-Attr"><a class="ref-name" href="#html-Node-Attr">html.Node.Attr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/dom.blood#L40" target="_blank" rel="noopener" title="html.Node.Attr on GitHub">pkg/html/dom.blood ↗</a></div>

```blood sig
pub struct html.Node.Attr { name: str, value: str }
```

One decoded HTML attribute; `name` is ASCII-lowercased and `value` has character references
decoded (empty for a boolean attribute). Duplicate names (after ASCII lowercasing) are dropped
by `parse`, keeping the first occurrence in source order.

<div class="ref-item" id="html-ParseOptions"><a class="ref-name" href="#html-ParseOptions">html.ParseOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/dom.blood#L10" target="_blank" rel="noopener" title="html.ParseOptions on GitHub">pkg/html/dom.blood ↗</a></div>

```blood sig
pub struct html.ParseOptions { max_input_bytes: u64, max_nodes: u64, max_attrs: u64, max_depth: u64 }
```

Parser limits. Defaults are 16 MiB of input, 262,144 total nodes, 262,144 total attributes,
and nesting depth 128. Depth counts from the document root (depth 0), so an element directly
under the root has depth 1. Total nodes count the document root and every element and text
node. Total attributes count every parsed attribute (duplicates included) before duplicate
names are dropped. Raising `max_depth` increases per-end-tag stack scanning cost.

<div class="ref-item" id="html-Srcset"><a class="ref-name" href="#html-Srcset">html.Srcset</a><a class="ref-of" href="#of-html-Srcset">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L204" target="_blank" rel="noopener" title="html.Srcset on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub struct html.Srcset
```

A validated responsive-image candidate list for `srcset` and `imagesrcset` attributes.

Candidate URLs have ASCII whitespace and control bytes plus leading and trailing commas
percent-encoded so one `Url` cannot split into multiple candidates under WHATWG HTML
§4.8.4.2.1; interior commas (such as in `data:` URLs) are kept intact.

<div class="ref-members" id="of-html-Srcset">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="html-Srcset-as_str" data-of="html.Srcset"><a class="ref-name" href="#html-Srcset-as_str">html.Srcset.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L237" target="_blank" rel="noopener" title="html.Srcset.as_str on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub fn html.Srcset.as_str(s: Srcset) -> view str
```

Borrows `s`'s serialized `srcset` text without copying.

<div class="ref-item" id="html-Srcset-density" data-of="html.Srcset"><a class="ref-name" href="#html-Srcset-density">html.Srcset.density</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L227" target="_blank" rel="noopener" title="html.Srcset.density on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub fn html.Srcset.density(move s: Srcset, url: Url, density: f32) -> Srcset
```

Appends `url` with a pixel-density descriptor (`<density>x`, such as `1x`, `1.5x`, `2x`).
Ignores the entry when `density` is non-finite or `<= 0.0`, `url` is empty, or `url` is a
`data:` URL whose mandatory `,` delimiter is missing or trailing.

<div class="ref-item" id="html-Srcset-into_str" data-of="html.Srcset"><a class="ref-name" href="#html-Srcset-into_str">html.Srcset.into_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L242" target="_blank" rel="noopener" title="html.Srcset.into_str on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub fn html.Srcset.into_str(move s: Srcset) -> str
```

Consumes `s` and returns its serialized `srcset` text.

<div class="ref-item" id="html-Srcset-is_empty" data-of="html.Srcset"><a class="ref-name" href="#html-Srcset-is_empty">html.Srcset.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L248" target="_blank" rel="noopener" title="html.Srcset.is_empty on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub fn html.Srcset.is_empty(s: Srcset) -> bool
```

Returns true when `s` contains no candidates.

<div class="ref-item" id="html-Srcset-new" data-of="html.Srcset"><a class="ref-name" href="#html-Srcset-new">html.Srcset.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L209" target="_blank" rel="noopener" title="html.Srcset.new on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub fn html.Srcset.new() -> Srcset
```

Returns an empty candidate list with zero heap allocations.

<div class="ref-item" id="html-Srcset-width" data-of="html.Srcset"><a class="ref-name" href="#html-Srcset-width">html.Srcset.width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L216" target="_blank" rel="noopener" title="html.Srcset.width on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub fn html.Srcset.width(move s: Srcset, url: Url, width_px: u32) -> Srcset
```

Appends `url` with a width descriptor (`<width_px>w`).
Ignores the entry when `width_px == 0`, `url` is empty, or `url` is a `data:` URL whose
mandatory `,` delimiter is missing or trailing (which `srcset` cannot preserve literally).

</div>

<div class="ref-item" id="html-strict-Interpolator"><a class="ref-name" href="#html-strict-Interpolator">html.strict.Interpolator</a><a class="ref-of" href="#of-html-strict-Interpolator">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/strict/lib.blood#L6" target="_blank" rel="noopener" title="html.strict.Interpolator on GitHub">pkg/html/strict/lib.blood ↗</a></div>

```blood sig
pub struct html.strict.Interpolator
```

Context-aware HTML template builder that surfaces the first latched [`html.Error`](pkg-html.html#html-Error) in
`Interpolator.finish` instead of returning fail-closed output.

<div class="ref-members" id="of-html-strict-Interpolator">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="html-strict-Interpolator-finish" data-of="html.strict.Interpolator"><a class="ref-name" href="#html-strict-Interpolator-finish">html.strict.Interpolator.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/strict/lib.blood#L34" target="_blank" rel="noopener" title="html.strict.Interpolator.finish on GitHub">pkg/html/strict/lib.blood ↗</a></div>

```blood sig
pub fn html.strict.Interpolator.finish(move b: Interpolator) -> html.Html fails { html.Error }
```

Finishes the template, failing with the first latched [`html.Error`](pkg-html.html#html-Error) (including
`Error.MalformedTemplate` for incomplete tracked constructs or ambiguous markup).

<div class="ref-item" id="html-strict-Interpolator-lit" data-of="html.strict.Interpolator"><a class="ref-name" href="#html-strict-Interpolator-lit">html.strict.Interpolator.lit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/strict/lib.blood#L21" target="_blank" rel="noopener" title="html.strict.Interpolator.lit on GitHub">pkg/html/strict/lib.blood ↗</a></div>

```blood sig
pub fn html.strict.Interpolator.lit(mut b: Interpolator, chunk: str)
```

Appends and scans one static literal template chunk via [`html.Interpolator.lit`](pkg-html.html#html-Interpolator-lit).

<div class="ref-item" id="html-strict-Interpolator-val" data-of="html.strict.Interpolator"><a class="ref-name" href="#html-strict-Interpolator-val">html.strict.Interpolator.val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/strict/lib.blood#L27" target="_blank" rel="noopener" title="html.strict.Interpolator.val on GitHub">pkg/html/strict/lib.blood ↗</a></div>

```blood sig
pub fn html.strict.Interpolator.val<T: html.Render>(mut b: Interpolator, value: T)
```

Appends one interpolated value via [`html.Interpolator.val`](pkg-html.html#html-Interpolator-val).

</div>

<div class="ref-item" id="html-Style"><a class="ref-name" href="#html-Style">html.Style</a><a class="ref-of" href="#of-html-Style">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L29" target="_blank" rel="noopener" title="html.Style on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub struct html.Style
```

An ordered, deduplicated list of inline CSS declarations (`property: value`).
An empty `Style` allocates zero heap bytes.

<div class="ref-members" id="of-html-Style">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="html-Style-is_empty" data-of="html.Style"><a class="ref-name" href="#html-Style-is_empty">html.Style.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L360" target="_blank" rel="noopener" title="html.Style.is_empty on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Style.is_empty(s: Style) -> bool
```

Returns true when `s` holds no declarations.

<div class="ref-item" id="html-Style-merge" data-of="html.Style"><a class="ref-name" href="#html-Style-merge">html.Style.merge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L352" target="_blank" rel="noopener" title="html.Style.merge on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Style.merge(move s: Style, other: Style) -> Style
```

Merges `other`'s declarations into `s`; `other` overrides matching properties in place.

<div class="ref-item" id="html-Style-new" data-of="html.Style"><a class="ref-name" href="#html-Style-new">html.Style.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L322" target="_blank" rel="noopener" title="html.Style.new on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Style.new() -> Style
```

Returns an empty declaration list with zero heap allocations.

<div class="ref-item" id="html-Style-set" data-of="html.Style"><a class="ref-name" href="#html-Style-set">html.Style.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L332" target="_blank" rel="noopener" title="html.Style.set on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Style.set(move s: Style, property: str, value: Css.Value) -> Style
```

Sets `property` to `value`, replacing any earlier declaration for the same property in place.

Accepts standard properties matching `^[a-zA-Z-]+$` (with at least one ASCII letter, normalized
to ASCII lowercase and matched case-insensitively) and custom properties matching
`^--[a-zA-Z0-9_-]+$` (matched case-sensitively). Invalid property names and empty `value`s are
ignored without recording an error, leaving `s` unchanged.

<div class="ref-item" id="html-Style-var" data-of="html.Style"><a class="ref-name" href="#html-Style-var">html.Style.var</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood#L345" target="_blank" rel="noopener" title="html.Style.var on GitHub">pkg/html/css.blood ↗</a></div>

```blood sig
pub fn html.Style.var(move s: Style, name: str, value: Css.Value) -> Style
```

Sets a CSS custom property `name` (must match `^--[a-zA-Z0-9_-]+$`, including the leading `--`)
to `value`. Invalid names and empty `value`s are ignored without recording an error.

</div>

<div class="ref-item" id="html-Tag"><a class="ref-name" href="#html-Tag">html.Tag</a><a class="ref-of" href="#of-html-Tag">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L176" target="_blank" rel="noopener" title="html.Tag on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub struct html.Tag
```

A scoped start-tag attribute writer passed to `Buffer.element_with` and
`Buffer.void_element_with`. Writes straight into the parent `Buffer`'s backing storage with
zero heap allocations on valid writes when the buffer already has capacity, even for strings
longer than 23 B (a refused write may allocate to clone the latched `Error`).

<div class="ref-members" id="of-html-Tag">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="html-Tag-attr" data-of="html.Tag"><a class="ref-name" href="#html-Tag-attr">html.Tag.attr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L185" target="_blank" rel="noopener" title="html.Tag.attr on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Tag.attr(mut t: Tag, name: str, value: str)
```

Appends ` name="value"` under the same policy as `Buffer.attr`, latching the first `Error`
on refusal and writing nothing.

<div class="ref-item" id="html-Tag-attrs" data-of="html.Tag"><a class="ref-name" href="#html-Tag-attrs">html.Tag.attrs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L213" target="_blank" rel="noopener" title="html.Tag.attrs on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Tag.attrs(mut t: Tag, attrs: Attrs)
```

Appends all attributes in `attrs` and propagates any latched error from `attrs`.

<div class="ref-item" id="html-Tag-flag" data-of="html.Tag"><a class="ref-name" href="#html-Tag-flag">html.Tag.flag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L193" target="_blank" rel="noopener" title="html.Tag.flag on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Tag.flag(mut t: Tag, name: str, on: bool = true)
```

Appends a boolean attribute ` name` when `on` is true and `name` passes the attribute-name
policy; latches `Error.InvalidAttr` on refusal.

<div class="ref-item" id="html-Tag-url" data-of="html.Tag"><a class="ref-name" href="#html-Tag-url">html.Tag.url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood#L206" target="_blank" rel="noopener" title="html.Tag.url on GitHub">pkg/html/buffer.blood ↗</a></div>

```blood sig
pub fn html.Tag.url(mut t: Tag, name: str, url: Url)
```

Appends ` name="url"` from a sealed `Url` (including `data:`, `cid:`, and `about:invalid`).
Rejects blocked/invalid names (`Error.InvalidAttr`) and `ping` URLs containing ASCII whitespace
(`Error.UnsafeUrl`).

</div>

<div class="ref-item" id="html-Tree"><a class="ref-name" href="#html-Tree">html.Tree</a><a class="ref-of" href="#of-html-Tree">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/dom.blood#L62" target="_blank" rel="noopener" title="html.Tree on GitHub">pkg/html/dom.blood ↗</a></div>

```blood sig
pub struct html.Tree
```

Parsed HTML document as a flat node arena; node 0 is the `Node.Kind.Document` root. Produced
only by `parse` as a valid acyclic tree with one parent per node; `Tree.nodes` borrows the
arena.

<div class="ref-members" id="of-html-Tree">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="html-Tree-attr" data-of="html.Tree"><a class="ref-name" href="#html-Tree-attr">html.Tree.attr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/tree.blood#L13" target="_blank" rel="noopener" title="html.Tree.attr on GitHub">pkg/html/tree.blood ↗</a></div>

```blood sig
pub fn html.Tree.attr(tree: Tree, id: u64, name: str) -> Option<view str> from { tree }
```

First attribute named `name` (exact, ASCII-lowercased as stored) on node `id`, borrowed
without cloning, or `.None` when the node or attribute is absent.

<div class="ref-item" id="html-Tree-children" data-of="html.Tree"><a class="ref-name" href="#html-Tree-children">html.Tree.children</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/tree.blood#L35" target="_blank" rel="noopener" title="html.Tree.children on GitHub">pkg/html/tree.blood ↗</a></div>

```blood sig
pub fn html.Tree.children(tree: Tree, id: u64) -> [u64] from { tree }
```

Direct child node ids of `id` in document order, borrowed from `tree`; empty when `id` is
out of range.

<div class="ref-item" id="html-Tree-find_first" data-of="html.Tree"><a class="ref-name" href="#html-Tree-find_first">html.Tree.find_first</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/tree.blood#L52" target="_blank" rel="noopener" title="html.Tree.find_first on GitHub">pkg/html/tree.blood ↗</a></div>

```blood sig
pub fn html.Tree.find_first(tree: Tree, id: u64, tag: str) -> Option<u64>
```

Iterative pre-order search for the first element named `tag` at or under node `id`, or
`.None` when `id` is out of range or no match exists.

<div class="ref-item" id="html-Tree-has_attr" data-of="html.Tree"><a class="ref-name" href="#html-Tree-has_attr">html.Tree.has_attr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/tree.blood#L25" target="_blank" rel="noopener" title="html.Tree.has_attr on GitHub">pkg/html/tree.blood ↗</a></div>

```blood sig
pub fn html.Tree.has_attr(tree: Tree, id: u64, name: str) -> bool
```

Whether node `id` has an attribute named `name` (including a valueless attribute); `false`
when the node is out of range.

<div class="ref-item" id="html-Tree-nodes" data-of="html.Tree"><a class="ref-name" href="#html-Tree-nodes">html.Tree.nodes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/tree.blood#L7" target="_blank" rel="noopener" title="html.Tree.nodes on GitHub">pkg/html/tree.blood ↗</a></div>

```blood sig
pub fn html.Tree.nodes(tree: Tree) -> [Node] from { tree }
```

Borrows all nodes in arena order without copying; node 0 is the `Node.Kind.Document` root.
`Tree` is produced only by `parse`, which builds a valid acyclic tree.

<div class="ref-item" id="html-Tree-text_content" data-of="html.Tree"><a class="ref-name" href="#html-Tree-text_content">html.Tree.text_content</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/tree.blood#L105" target="_blank" rel="noopener" title="html.Tree.text_content on GitHub">pkg/html/tree.blood ↗</a></div>

```blood sig
pub fn html.Tree.text_content(tree: Tree, id: u64) -> str
```

Concatenate the node text and all descendant text under `id`, including raw text/RCDATA
content and template/noscript children. `<br>` becomes a newline. Iterative so a tree built
with a large custom `max_depth` cannot overflow the call stack. Returns `""` when `id` is out
of range.

<div class="ref-item" id="html-Tree-title" data-of="html.Tree"><a class="ref-name" href="#html-Tree-title">html.Tree.title</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/tree.blood#L72" target="_blank" rel="noopener" title="html.Tree.title on GitHub">pkg/html/tree.blood ↗</a></div>

```blood sig
pub fn html.Tree.title(tree: Tree) -> Option<view str> from { tree }
```

Text of the first `<title>` element in pre-order under the root, decoded but otherwise
verbatim, borrowed from `tree`; `.Some("")` for an empty title, `.None` when no title
exists or the tree has no nodes.

<div class="ref-item" id="html-Tree-walk" data-of="html.Tree"><a class="ref-name" href="#html-Tree-walk">html.Tree.walk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/tree.blood#L113" target="_blank" rel="noopener" title="html.Tree.walk on GitHub">pkg/html/tree.blood ↗</a></div>

```blood sig
pub fn html.Tree.walk(tree: Tree, id: u64, visit: u64 -> ())
```

Iterative pre-order traversal from `id`, calling `visit` for each node id. Does nothing when
`id` is out of range; out-of-range stored child ids are skipped.

</div>

<div class="ref-item" id="html-Url"><a class="ref-name" href="#html-Url">html.Url</a><a class="ref-of" href="#of-html-Url">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L28" target="_blank" rel="noopener" title="html.Url on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub struct html.Url
```

A sealed URL reference safe for HTML URL-bearing sinks (including relative references,
`http:`, `https:`, `mailto:`, `tel:`, allowlisted `data:` URLs, `cid:` URLs, and
`about:invalid`).

Unlike [`std.url.Url`](std-url.html#std-url-Url), which is a general-purpose structured URL parser accepting arbitrary
schemes such as `javascript:` or `file:`, `html.Url` holds a scheme-allowlisted string ready
for HTML attributes and `Css.Value.url`. Scheme filtering does not establish resource trust or
same-origin policy: use `Url.parse_local` for same-origin redirects, and pass only trusted
origins to `Buffer.script_src`.

<div class="ref-members" id="of-html-Url">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="html-Url-as_str" data-of="html.Url"><a class="ref-name" href="#html-Url-as_str">html.Url.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L183" target="_blank" rel="noopener" title="html.Url.as_str on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub fn html.Url.as_str(v: Url) -> view str
```

Borrows `v`'s underlying URL text without copying.

<div class="ref-item" id="html-Url-from_cid" data-of="html.Url"><a class="ref-name" href="#html-Url-from_cid">html.Url.from_cid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L142" target="_blank" rel="noopener" title="html.Url.from_cid on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub fn html.Url.from_cid(id: str) -> Url fails { Error }
```

Builds a `cid:` URL (RFC 2392) from a bare MIME content ID (without `cid:` or `<...>`).

Validates both the URL spelling and the single-pass percent-decoded identifier (via
[`std.url.decode_segment`](std-url.html#std-url-decode_segment), keeping literal `+`). Allows non-empty ASCII identifiers whose
decoded bytes are letters, digits, `- . _ ~ ! $ * + =`, literal `%` (written `%25`), and at
most one interior `@`. Rejects malformed `%` escapes, whitespace, controls, non-ASCII bytes,
`<`, `>`, `"`, `'`, `:`, `/`, `?`, `#`, and other delimiters (raw or percent-encoded) with
`Error.UnsafeUrl`.

<div class="ref-item" id="html-Url-from_data" data-of="html.Url"><a class="ref-name" href="#html-Url-from_data">html.Url.from_data</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L120" target="_blank" rel="noopener" title="html.Url.from_data on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub fn html.Url.from_data(media_type: str, bytes: [u8]) -> Url fails { Error }
```

Builds a base64-encoded `data:` URL for an allowlisted non-active media type.

Accepts (ASCII case-insensitive, exact match with no whitespace or parameters):
`image/png`, `image/jpeg`, `image/webp`, `image/gif`, `image/avif`, `image/x-icon`,
`font/woff2`, `application/wasm`, `audio/mpeg`, `audio/ogg`, and `audio/wav`.
Rejects active or parameterized types such as `text/html` and `image/svg+xml` with
`Error.InvalidMediaType`. Emits the canonical lowercase media type.

<div class="ref-item" id="html-Url-into_str" data-of="html.Url"><a class="ref-name" href="#html-Url-into_str">html.Url.into_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L188" target="_blank" rel="noopener" title="html.Url.into_str on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub fn html.Url.into_str(move v: Url) -> str
```

Consumes `v` and returns its underlying URL text.

<div class="ref-item" id="html-Url-invalid" data-of="html.Url"><a class="ref-name" href="#html-Url-invalid">html.Url.invalid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L38" target="_blank" rel="noopener" title="html.Url.invalid on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub fn html.Url.invalid() -> Url
```

Returns the inert fallback URL `about:invalid` with zero heap allocations.

<div class="ref-item" id="html-Url-is_empty" data-of="html.Url"><a class="ref-name" href="#html-Url-is_empty">html.Url.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L194" target="_blank" rel="noopener" title="html.Url.is_empty on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub fn html.Url.is_empty(v: Url) -> bool
```

Returns true when `v`'s underlying URL text is empty.

<div class="ref-item" id="html-Url-parse" data-of="html.Url"><a class="ref-name" href="#html-Url-parse">html.Url.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L49" target="_blank" rel="noopener" title="html.Url.parse on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub fn html.Url.parse(s: str) -> Url fails { Error }
```

Parses and normalizes a URL reference for HTML sinks.

Trims leading and trailing ASCII C0 controls and space (`<= 0x20`) and strips embedded TAB,
LF, and CR per WHATWG URL §4.3. Rejects any remaining ASCII control byte (`< 0x20` or `0x7F`).
Allows relative references (no `:` before `/`, `?`, or `#`, including `//` and `""`) plus the
shared `is_safe_url` schemes (`http:`, `https:`, `mailto:`, and `tel:`, ASCII
case-insensitive). Fails with `Error.UnsafeUrl` otherwise.

<div class="ref-item" id="html-Url-parse_local" data-of="html.Url"><a class="ref-name" href="#html-Url-parse_local">html.Url.parse_local</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L96" target="_blank" rel="noopener" title="html.Url.parse_local on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub fn html.Url.parse_local(s: str) -> Url fails { Error }
```

Validates a same-origin path-absolute URL reference to prevent open redirects.

Requires `s` to start with a single `/` (rejecting `//`, `/\`, and leading whitespace) and
rejects every ASCII control byte (`< 0x20`, including NUL, TAB, LF, and CR, plus `0x7F` DEL)
anywhere in `s` without stripping them first.

<div class="ref-item" id="html-Url-raw_trusted" data-of="html.Url"><a class="ref-name" href="#html-Url-raw_trusted">html.Url.raw_trusted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L33" target="_blank" rel="noopener" title="html.Url.raw_trusted on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub fn html.Url.raw_trusted(move s: str) -> Url
```

Wraps `s` as a trusted URL without scheme or character validation.

<div class="ref-item" id="html-Url-with_query" data-of="html.Url"><a class="ref-name" href="#html-Url-with_query">html.Url.with_query</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood#L162" target="_blank" rel="noopener" title="html.Url.with_query on GitHub">pkg/html/url.blood ↗</a></div>

```blood sig
pub fn html.Url.with_query(move base: Url, query: [(str, str)]) -> Url
```

Appends `query` as RFC 3986 §2.3 percent-encoded `key=value` pairs before any `#fragment`,
preserving any existing query string and returning `base` unchanged when `query` is empty.

Uses `std.url.QueryEncoding.Percent` (`%20` for spaces and `%2A` for `*`, not `+`) via
[`std.url.push_with_query`](std-url.html#std-url-push_with_query) and [`std.url.push_query`](std-url.html#std-url-push_query), so it is safe for `mailto:` as well as
`http:`, `https:`, and relative references, and cannot introduce a scheme, `//` authority,
whitespace, or ASCII control byte. Insertion is syntactic before the first `#`: opaque schemes
such as `data:`, `cid:`, and `about:invalid` are not special-cased (their scheme and `data:`
media type stay fixed before `?`).

</div>


## Enums

<div class="ref-item" id="html-DecodeContext"><a class="ref-name" href="#html-DecodeContext">html.DecodeContext</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/entity.blood#L18" target="_blank" rel="noopener" title="html.DecodeContext on GitHub">pkg/html/entity.blood ↗</a></div>

```blood sig
pub enum html.DecodeContext { Data, Attribute }
```

Context in which HTML character references are decoded (WHATWG HTML §13.2.5.73).
In `Attribute`, a semicolon-less named reference immediately followed by `=` or an
ASCII alphanumeric character is left literal.

<div class="ref-item" id="html-Error"><a class="ref-name" href="#html-Error">html.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/types.blood#L8" target="_blank" rel="noopener" title="html.Error on GitHub">pkg/html/types.blood ↗</a></div>

```blood sig
pub enum html.Error { UnsafeUrl { value: str }, DisallowedHole { context: str }, InvalidTag { tag: str }, InvalidAttr { name: str }, InvalidCss { value: str }, InvalidMediaType { value: str }, MalformedTemplate { at: u64 } }
```

Failure returned by strict `html` constructors, validators, and builders.

- `UnsafeUrl { value: str }`: A URL used a disallowed scheme, control byte, or invalid local path or content ID.
- `DisallowedHole { context: str }`: An interpolated value was disallowed in the named template context.
- `InvalidTag { tag: str }`: An element or markup node was invalid, reserved, or disallowed in the current context.
- `InvalidAttr { name: str }`: An attribute name was invalid, blocked by policy, or conflicted with a fixed parameter.
- `InvalidCss { value: str }`: A CSS value, custom property, selector, or layer name fell outside the safe allowlist.
- `InvalidMediaType { value: str }`: A media type fell outside the allowlist for a `data:` URL or JSON `<script>` block.
- `MalformedTemplate { at: u64 }`: A template ended mid-construct or contained ambiguous markup at static byte offset `at`, or a scoped callback replaced its `mut` builder (`at` is `0` outside a template).

<div class="ref-item" id="html-Node-Kind"><a class="ref-name" href="#html-Node-Kind">html.Node.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/dom.blood#L31" target="_blank" rel="noopener" title="html.Node.Kind on GitHub">pkg/html/dom.blood ↗</a></div>

```blood sig
pub enum html.Node.Kind { Document, Element, Text }
```

What a tree node represents.

<div class="ref-item" id="html-ParseError"><a class="ref-name" href="#html-ParseError">html.ParseError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/dom.blood#L21" target="_blank" rel="noopener" title="html.ParseError on GitHub">pkg/html/dom.blood ↗</a></div>

```blood sig
pub enum html.ParseError { InputTooLarge { limit: u64 }, InvalidUtf8 { at: u64 }, NodeLimit { limit: u64 }, AttrLimit { limit: u64 }, DepthLimit { limit: u64 } }
```

Typed parser failure: input larger than `max_input_bytes`, invalid UTF-8 at zero-based byte
offset `at`, more nodes than `max_nodes`, more attributes than `max_attrs`, or a deeper
element than `max_depth`.


## Functions

<div class="ref-item" id="html-attr"><a class="ref-name" href="#html-attr">html.attr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L91" target="_blank" rel="noopener" title="html.attr on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.attr(name: str, value: str) -> Attr
```

Constructs a validated `name="value"` attribute, failing closed to an omitted `Attr` when
`name` is invalid or blocked, or when `name` is URL-bearing and `value` is rejected.

Enforces `is_valid_attr_name`, blocks `on*` event handlers, JS-expression attributes
(`data-on-*`, `data-on:*`, `hx-on:*`, `hx-on-*`, `data-hx-on:*`, `data-hx-on-*`, `x-on:*`,
`@*`), and typed-only attributes (`srcdoc`, `srcset`, `imagesrcset`, `style`), and checks
URL-bearing local names (`href`, `src`, `action`, `formaction`, `poster`, `cite`, `data`,
`background`, `ping`, including prefixed names such as `xlink:href`) against `is_safe_url`
(every ASCII-whitespace-separated token for `ping`).

<div class="ref-item" id="html-attr_if"><a class="ref-name" href="#html-attr_if">html.attr_if</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L107" target="_blank" rel="noopener" title="html.attr_if on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.attr_if(name: str, value: str, on: bool) -> Option<Attr>
```

Returns `.Some(attr(name, value))` when `on` is true, or `.None` otherwise.

<div class="ref-item" id="html-attr_if_some"><a class="ref-name" href="#html-attr_if_some">html.attr_if_some</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L102" target="_blank" rel="noopener" title="html.attr_if_some on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.attr_if_some(name: str, value: Option<str>) -> Option<Attr>
```

Returns `.Some(attr(name, v))` when `value` is `.Some(v)`, or `.None` otherwise.

<div class="ref-item" id="html-attr_strict"><a class="ref-name" href="#html-attr_strict">html.attr_strict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L97" target="_blank" rel="noopener" title="html.attr_strict on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.attr_strict(name: str, value: str) -> Attr fails { Error }
```

Strict twin of `attr`: fails with `Error.InvalidAttr` or `Error.UnsafeUrl` instead of
returning an omitted `Attr`.

<div class="ref-item" id="html-begin"><a class="ref-name" href="#html-begin">html.begin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/interpolator.blood#L231" target="_blank" rel="noopener" title="html.begin on GitHub">pkg/html/interpolator.blood ↗</a></div>

```blood sig
pub fn html.begin(holes: u64, static_bytes: u64) -> Interpolator
```

Starts an HTML template for `holes` interpolated values and `static_bytes` UTF-8 bytes of
static literal text. Initial capacity hints are clamped and skipped when both are zero; the
buffer still grows as needed.

Marked `@interpolator` so `html"..."` and `html"""..."""` lower directly to `html.begin`,
`Interpolator.lit`, `Interpolator.val`, and `Interpolator.finish`.

<div class="ref-item" id="html-build"><a class="ref-name" href="#html-build">html.build</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/combinators.blood#L5" target="_blank" rel="noopener" title="html.build on GitHub">pkg/html/combinators.blood ↗</a></div>

```blood sig
pub fn html.build(body: (mut Buffer) -> () fails E) -> Html fails E
```

Runs `body` with a fresh `Buffer` and seals the result via `Buffer.finish`.

<div class="ref-item" id="html-classes"><a class="ref-name" href="#html-classes">html.classes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L146" target="_blank" rel="noopener" title="html.classes on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.classes(items: [(str, bool)]) -> str
```

Joins ASCII-whitespace-separated class tokens from truthy entries, deduplicated in first-seen
order (case-sensitive).

<div class="ref-item" id="html-comment"><a class="ref-name" href="#html-comment">html.comment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/combinators.blood#L90" target="_blank" rel="noopener" title="html.comment on GitHub">pkg/html/combinators.blood ↗</a></div>

```blood sig
pub fn html.comment(text: str) -> Html
```

Returns a safe HTML comment `<!--...-->` following `Buffer.comment`.

<div class="ref-item" id="html-decode_entities"><a class="ref-name" href="#html-decode_entities">html.decode_entities</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/entity.blood#L392" target="_blank" rel="noopener" title="html.decode_entities on GitHub">pkg/html/entity.blood ↗</a></div>

```blood sig
pub fn html.decode_entities(s: str) -> str
```

Decodes WHATWG HTML character references in `s` in `DecodeContext.Data`.

<div class="ref-item" id="html-decode_entities_in"><a class="ref-name" href="#html-decode_entities_in">html.decode_entities_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/entity.blood#L380" target="_blank" rel="noopener" title="html.decode_entities_in on GitHub">pkg/html/entity.blood ↗</a></div>

```blood sig
pub fn html.decode_entities_in(s: str, context: DecodeContext) -> str
```

Decodes WHATWG HTML character references in `s` under `context`.

<div class="ref-item" id="html-decode_entities_into"><a class="ref-name" href="#html-decode_entities_into">html.decode_entities_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/entity.blood#L375" target="_blank" rel="noopener" title="html.decode_entities_into on GitHub">pkg/html/entity.blood ↗</a></div>

```blood sig
pub fn html.decode_entities_into(src: [u8], context: DecodeContext, mut out: std.bytes.Bytes)
```

Appends `src` to `out` with WHATWG HTML character references decoded under `context`.
Surrounding raw bytes (including ill-formed UTF-8) are preserved verbatim.

<div class="ref-item" id="html-each"><a class="ref-name" href="#html-each">html.each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/combinators.blood#L12" target="_blank" rel="noopener" title="html.each on GitHub">pkg/html/combinators.blood ↗</a></div>

```blood sig
pub fn html.each<T>(xs: [T], f: T -> Html fails E) -> Html fails E
```

Renders each element of `xs` with `f` and concatenates the resulting `Html` fragments.

<div class="ref-item" id="html-each_indexed"><a class="ref-name" href="#html-each_indexed">html.each_indexed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/combinators.blood#L23" target="_blank" rel="noopener" title="html.each_indexed on GitHub">pkg/html/combinators.blood ↗</a></div>

```blood sig
pub fn html.each_indexed<T>(xs: [T], f: (T, u64) -> Html fails E) -> Html fails E
```

Renders each element of `xs` with its zero-based index and concatenates the fragments.

<div class="ref-item" id="html-escape_attr"><a class="ref-name" href="#html-escape_attr">html.escape_attr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood#L141" target="_blank" rel="noopener" title="html.escape_attr on GitHub">pkg/html/escape.blood ↗</a></div>

```blood sig
pub fn html.escape_attr(s: str) -> str
```

Returns `s` escaped for single- or double-quoted HTML attribute values.

<div class="ref-item" id="html-escape_attr_into"><a class="ref-name" href="#html-escape_attr_into">html.escape_attr_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood#L136" target="_blank" rel="noopener" title="html.escape_attr_into on GitHub">pkg/html/escape.blood ↗</a></div>

```blood sig
pub fn html.escape_attr_into(s: str, mut out: std.bytes.Bytes)
```

Appends `s` escaped for single- or double-quoted HTML attribute values.
Matches `escape_text_into` byte-for-byte.

<div class="ref-item" id="html-escape_attr_unquoted_into"><a class="ref-name" href="#html-escape_attr_unquoted_into">html.escape_attr_unquoted_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood#L155" target="_blank" rel="noopener" title="html.escape_attr_unquoted_into on GitHub">pkg/html/escape.blood ↗</a></div>

```blood sig
pub fn html.escape_attr_unquoted_into(s: str, mut out: std.bytes.Bytes)
```

Appends `s` as a complete unquoted HTML attribute value (not a fragment): escapes
`&`, `<`, `>`, `"`, `'`, `` ` ``, `=`, `+`, ASCII whitespace/C0 controls, and DEL (`NUL`
becomes `&#65533;`). An empty string emits `""` so an unquoted `name=` cannot consume a
following attribute name or leave a missing attribute value before `>` (WHATWG §13.2.5.35).

<div class="ref-item" id="html-escape_css_string"><a class="ref-name" href="#html-escape_css_string">html.escape_css_string</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood#L376" target="_blank" rel="noopener" title="html.escape_css_string on GitHub">pkg/html/escape.blood ↗</a></div>

```blood sig
pub fn html.escape_css_string(s: str) -> str
```

Returns `s` escaped for inside a quoted CSS string (`'...'` or `"..."`).
For `url('...')`, filter with `escape_url` first (see `escape_css_string_into`).

<div class="ref-item" id="html-escape_css_string_into"><a class="ref-name" href="#html-escape_css_string_into">html.escape_css_string_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood#L370" target="_blank" rel="noopener" title="html.escape_css_string_into on GitHub">pkg/html/escape.blood ↗</a></div>

```blood sig
pub fn html.escape_css_string_into(s: str, mut out: std.bytes.Bytes)
```

Appends `s` escaped for inside a quoted CSS string (`'...'` or `"..."`).
Uses 6-hex-digit CSS escapes followed by a single space terminator (`\00003c `) per
CSS Syntax Level 3 §4.3.7 so neither following hex digits nor whitespace are altered.
`NUL` is emitted as `\00fffd `. For `url('...')`, filter with `escape_url` first because
CSS unescapes the string before interpreting it as a URL.

<div class="ref-item" id="html-escape_css_value"><a class="ref-name" href="#html-escape_css_value">html.escape_css_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood#L491" target="_blank" rel="noopener" title="html.escape_css_value on GitHub">pkg/html/escape.blood ↗</a></div>

```blood sig
pub fn html.escape_css_value(s: str) -> str fails { Error }
```

Validates an unquoted CSS declaration value for use inside `<style>` or a quoted `style`
attribute; returns a copy of `s` when `is_safe_css_value(s)` holds, or fails with
`Error.InvalidCss { value }` otherwise.

<div class="ref-item" id="html-escape_css_value_into"><a class="ref-name" href="#html-escape_css_value_into">html.escape_css_value_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood#L481" target="_blank" rel="noopener" title="html.escape_css_value_into on GitHub">pkg/html/escape.blood ↗</a></div>

```blood sig
pub fn html.escape_css_value_into(s: str, mut out: std.bytes.Bytes) fails { Error }
```

Validates and appends an unquoted CSS declaration value for use inside `<style>` or a
quoted `style` attribute (not a `url(...)` argument or quoted CSS string).
Fails with `Error.InvalidCss { value }` and writes zero bytes to `out` when
`!is_safe_css_value(s)`.

<div class="ref-item" id="html-escape_js_string"><a class="ref-name" href="#html-escape_js_string">html.escape_js_string</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood#L252" target="_blank" rel="noopener" title="html.escape_js_string on GitHub">pkg/html/escape.blood ↗</a></div>

```blood sig
pub fn html.escape_js_string(s: str) -> str
```

Returns `s` escaped for inside an existing JS `'...'`, `"..."`, or `` `...` `` literal.

<div class="ref-item" id="html-escape_js_string_into"><a class="ref-name" href="#html-escape_js_string_into">html.escape_js_string_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood#L247" target="_blank" rel="noopener" title="html.escape_js_string_into on GitHub">pkg/html/escape.blood ↗</a></div>

```blood sig
pub fn html.escape_js_string_into(s: str, mut out: std.bytes.Bytes)
```

Appends `s` escaped for inside an existing JS `'...'`, `"..."`, or `` `...` `` literal.
Escapes `\`, `\t`, `\n`, `\r`, quotes, `` ` ``, `$`, `{`, `}`, `<`, `>`, `&`, `/`, `=`, `+`,
remaining C0 controls (including NUL as `\u0000`), DEL, `U+2028`, and `U+2029`.
Escaping `{` as `\u007b` prevents forming `${...}` after a literal `$` in a template literal.

<div class="ref-item" id="html-escape_js_value"><a class="ref-name" href="#html-escape_js_value">html.escape_js_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood#L305" target="_blank" rel="noopener" title="html.escape_js_value on GitHub">pkg/html/escape.blood ↗</a></div>

```blood sig
pub fn html.escape_js_value<T: std.Json>(v: T) -> str
```

Returns script-safe JSON text for `v` via `std.json.encode`, with `<`, `>`, `&`, `U+2028`,
and `U+2029` escaped as `\uXXXX` (see `escape_js_value_into` for the `JSON.parse` /
`"__proto__"` contract).

<div class="ref-item" id="html-escape_js_value_into"><a class="ref-name" href="#html-escape_js_value_into">html.escape_js_value_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood#L292" target="_blank" rel="noopener" title="html.escape_js_value_into on GitHub">pkg/html/escape.blood ↗</a></div>

```blood sig
pub fn html.escape_js_value_into<T: std.Json>(v: T, mut out: std.bytes.Bytes)
```

Emits script-safe JSON text for `v` via `std.json.encode`, escaping `<`, `>`, `&`,
`U+2028`, and `U+2029` as `\uXXXX` to prevent HTML `<script>` breakouts and JS
line-separator hazards.

Assumes `T`'s `std.Json` impl produces valid JSON. This does not make arbitrary JSON
equivalent to an executable JavaScript expression or object literal: object keys such as
`"__proto__"` are preserved as JSON text (in a JS literal, `"__proto__"` sets the prototype
instead of creating an own data property, and duplicate `"__proto__"` keys are a syntax
error). For arbitrary or untrusted keys, place the output in a non-executable
`<script type="application/json">` block and read it with `JSON.parse`, or escape it with
`escape_js_string` inside `JSON.parse('...')`. Wrap with `escape_attr` when placing the
JSON text inside a quoted HTML attribute (such as `data-*`).

<div class="ref-item" id="html-escape_text"><a class="ref-name" href="#html-escape_text">html.escape_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood#L126" target="_blank" rel="noopener" title="html.escape_text on GitHub">pkg/html/escape.blood ↗</a></div>

```blood sig
pub fn html.escape_text(s: str) -> str
```

Returns `s` escaped for HTML text content.

<div class="ref-item" id="html-escape_text_into"><a class="ref-name" href="#html-escape_text_into">html.escape_text_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood#L121" target="_blank" rel="noopener" title="html.escape_text_into on GitHub">pkg/html/escape.blood ↗</a></div>

```blood sig
pub fn html.escape_text_into(s: str, mut out: std.bytes.Bytes)
```

Appends `s` escaped for HTML text or quoted attribute content:
`&`, `<`, `>`, `"`, and `'` become `&amp;`, `&lt;`, `&gt;`, `&quot;`, and `&#39;`.

<div class="ref-item" id="html-escape_url"><a class="ref-name" href="#html-escape_url">html.escape_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood#L596" target="_blank" rel="noopener" title="html.escape_url on GitHub">pkg/html/escape.blood ↗</a></div>

```blood sig
pub fn html.escape_url(s: str) -> str
```

Returns `about:invalid` when `!is_safe_url(s)`, else the normalized and
percent-encoded URL (see `escape_url_into`). Wrap with `escape_attr` (or
`escape_attr_unquoted_into`) before writing into HTML markup.

<div class="ref-item" id="html-escape_url_into"><a class="ref-name" href="#html-escape_url_into">html.escape_url_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood#L582" target="_blank" rel="noopener" title="html.escape_url_into on GitHub">pkg/html/escape.blood ↗</a></div>

```blood sig
pub fn html.escape_url_into(s: str, mut out: std.bytes.Bytes)
```

Appends `about:invalid` when `!is_safe_url(s)`. Otherwise skips leading ASCII
bytes `<= 0x20`, preserves valid `%XX` escapes and safe RFC 3986 URL bytes (including
`?`, `=`, `&`, `/`, `#`, `:`), and percent-encodes all other bytes (including `'`, `(`,
`)`, `\`, quotes, angle brackets, embedded or trailing spaces and controls such as
TAB/LF/CR, bare `%`, and non-ASCII bytes). Because `&`, `#`, and `;` are preserved, this
is a URL-level escaper, not an HTML serializer: compose `escape_attr(escape_url(u))` (or
`escape_attr_unquoted_into`) when inserting into HTML attributes so `&colon;` / `&#58;`
cannot decode to `:`.

<div class="ref-item" id="html-flag"><a class="ref-name" href="#html-flag">html.flag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L113" target="_blank" rel="noopener" title="html.flag on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.flag(name: str, on: bool = true) -> Option<Attr>
```

Returns a boolean attribute (such as `disabled`) when `on` is true and `name` passes the
attribute-name policy, or `.None` otherwise.

<div class="ref-item" id="html-format_f64"><a class="ref-name" href="#html-format_f64">html.format_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/combinators.blood#L98" target="_blank" rel="noopener" title="html.format_f64 on GitHub">pkg/html/combinators.blood ↗</a></div>

```blood sig
pub fn html.format_f64(n: f64, decimals: u8) -> str
```

Formats `n` with `decimals` fixed fractional digits (half away from zero, `decimals > 18`
clamped to 18) via [`std.text.fmt_f64_fixed`](std-text.html#std-text-fmt_f64_fixed). Non-finite values return `NaN`, `inf`, or `-inf`.

<div class="ref-item" id="html-format_message"><a class="ref-name" href="#html-format_message">html.format_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/combinators.blood#L55" target="_blank" rel="noopener" title="html.format_message on GitHub">pkg/html/combinators.blood ↗</a></div>

```blood sig
pub fn html.format_message(pattern: str, slots: [(str, Html)]) -> Html
```

Formats a localized message `pattern`, escaping literal text via `escape_text_into` and
substituting `{name}` placeholders with the first matching `Html` in `slots` without
double-escaping. Unknown, empty (`{}`), and unclosed placeholders stay literal and escaped.

<div class="ref-item" id="html-is_safe_css_value"><a class="ref-name" href="#html-is_safe_css_value">html.is_safe_css_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood#L454" target="_blank" rel="noopener" title="html.is_safe_css_value on GitHub">pkg/html/escape.blood ↗</a></div>

```blood sig
pub fn html.is_safe_css_value(s: str) -> bool
```

Returns true when `s` consists solely of one or more safe unquoted CSS tokens
(ASCII identifiers with at most one leading `-`, numbers/percentages/dimensions with
optional leading `-`, unsigned or negative exponent, and ASCII-letter-initial unit, or
3/4/6/8-digit hex colors) separated by ASCII spaces
or single commas, with no leading or trailing separators.

<div class="ref-item" id="html-is_safe_url"><a class="ref-name" href="#html-is_safe_url">html.is_safe_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood#L526" target="_blank" rel="noopener" title="html.is_safe_url on GitHub">pkg/html/escape.blood ↗</a></div>

```blood sig
pub fn html.is_safe_url(s: str) -> bool
```

Allows relative URL references (no `:` before `/`, `?`, or `#`, including protocol-relative
`//`) and `http`, `https`, `mailto`, or `tel` schemes (ASCII case-insensitive) after skipping
leading ASCII bytes `<= 0x20` (C0 controls including TAB/LF/CR, and space). Embedded
controls are never stripped, so inputs such as `java\tscript:` and `ht\ttp:` return `false`.
Trailing whitespace does not affect the scheme check. Scheme filtering does not establish
resource trust or same-origin policy (for example, an `https:` URL is not automatically
safe for `<script src>`).

<div class="ref-item" id="html-is_valid_attr_name"><a class="ref-name" href="#html-is_valid_attr_name">html.is_valid_attr_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood#L413" target="_blank" rel="noopener" title="html.is_valid_attr_name on GitHub">pkg/html/attr.blood ↗</a></div>

```blood sig
pub fn html.is_valid_attr_name(name: str) -> bool
```

Returns whether `name` is a valid WHATWG HTML §13.1.2.3 attribute name.

Requires non-empty, valid UTF-8 with no controls (C0 `U+0000..=U+001F`, DEL `U+007F`,
C1 `U+0080..=U+009F`), `U+0020` SPACE, `"`, `'`, `>`, `/`, `=`, or Unicode noncharacters
(`U+FDD0..=U+FDEF` and `U+xxFFFE`/`U+xxFFFF`). Checks syntax only; `attr`, `Attrs.set`,
`Tag.attr`, and `Buffer.attr` additionally reject `on*`, JS-expression attributes
(`data-on-*`, `data-on:*`, `hx-on:*`, `hx-on-*`, `data-hx-on:*`, `data-hx-on-*`, `x-on:*`,
`@*`), `srcdoc`, `srcset`, `imagesrcset`, `style`, and disallowed URL values.

<div class="ref-item" id="html-join"><a class="ref-name" href="#html-join">html.join</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/combinators.blood#L36" target="_blank" rel="noopener" title="html.join on GitHub">pkg/html/combinators.blood ↗</a></div>

```blood sig
pub fn html.join<T: Render>(xs: [T], separator: Html) -> Html
```

Renders each element of `xs` in HTML data context via `Render`, inserting `separator` between
adjacent elements. Returns `Html.empty` when `xs` is empty. Fails closed like `html"..."`
(disallowed values such as `Attr` emit nothing, and raw NUL bytes become `U+FFFD`).

<div class="ref-item" id="html-json"><a class="ref-name" href="#html-json">html.json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/render.blood#L43" target="_blank" rel="noopener" title="html.json on GitHub">pkg/html/render.blood ↗</a></div>

```blood sig
pub fn html.json<T: std.Json>(value: T) -> Json
```

Encodes `value` via [`std.json.encode`](std-json.html#std-json-encode) (borrowing `value`) for context-aware JSON
interpolation via `Render`. Assumes `T`'s `std.Json` impl emits valid JSON (not
re-validated); see `escape_js_value_into` for the `JSON.parse` / `"__proto__"` contract in
executable `<script>` blocks.

<div class="ref-item" id="html-named_entity_into"><a class="ref-name" href="#html-named_entity_into">html.named_entity_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/entity.blood#L145" target="_blank" rel="noopener" title="html.named_entity_into on GitHub">pkg/html/entity.blood ↗</a></div>

```blood sig
pub fn html.named_entity_into(name: [u8], mut out: [u8]) -> u64
```

Looks up an exact semicolon-terminated WHATWG name (without `&` or `;`), writes `1..=6`
UTF-8 bytes into `out`, and returns the count written, or returns `0` (leaving `out`
untouched) when unknown or when `out` is shorter than the decoded value.
Performs zero heap allocations.

<div class="ref-item" id="html-parse"><a class="ref-name" href="#html-parse">html.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/parse.blood#L11" target="_blank" rel="noopener" title="html.parse on GitHub">pkg/html/parse.blood ↗</a></div>

```blood sig
pub fn html.parse(data: [u8], options: ParseOptions = ParseOptions {}) -> Tree fails { ParseError }
```

Parses UTF-8 HTML bytes with optional limits, stripping a leading UTF-8 BOM. Defaults come
from `ParseOptions`: 16 MiB input, 262,144 nodes, 262,144 attributes, and depth 128. Fails
`ParseError.InputTooLarge`, `ParseError.InvalidUtf8`, `ParseError.NodeLimit`,
`ParseError.AttrLimit`, or `ParseError.DepthLimit`.

<div class="ref-item" id="html-strict-begin"><a class="ref-name" href="#html-strict-begin">html.strict.begin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/strict/lib.blood#L15" target="_blank" rel="noopener" title="html.strict.begin on GitHub">pkg/html/strict/lib.blood ↗</a></div>

```blood sig
pub fn html.strict.begin(holes: u64, static_bytes: u64) -> Interpolator
```

Starts a strict HTML template for `holes` interpolated values and `static_bytes` UTF-8 bytes
of static literal text. Marked `@interpolator` so `html.strict"..."?` lowers directly to
`html.strict.begin`, `Interpolator.lit`, `Interpolator.val`, and `Interpolator.finish`.

<div class="ref-item" id="html-when"><a class="ref-name" href="#html-when">html.when</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/combinators.blood#L48" target="_blank" rel="noopener" title="html.when on GitHub">pkg/html/combinators.blood ↗</a></div>

```blood sig
pub fn html.when(condition: bool, f: () -> Html fails E) -> Html fails E
```

Evaluates `f` when `condition` is true, or returns `Html.empty` without calling `f`.


## Constants

<div class="ref-item" id="html-MAX_ENTITY_NAME_LEN"><a class="ref-name" href="#html-MAX_ENTITY_NAME_LEN">html.MAX_ENTITY_NAME_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/entity.blood#L8" target="_blank" rel="noopener" title="html.MAX_ENTITY_NAME_LEN on GitHub">pkg/html/entity.blood ↗</a></div>

```blood sig
pub const html.MAX_ENTITY_NAME_LEN: u64
```

Length in bytes of the longest WHATWG named character reference
(`CounterClockwiseContourIntegral`), excluding `&` and `;`.

<div class="ref-item" id="html-MAX_ENTITY_UTF8_LEN"><a class="ref-name" href="#html-MAX_ENTITY_UTF8_LEN">html.MAX_ENTITY_UTF8_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/entity.blood#L12" target="_blank" rel="noopener" title="html.MAX_ENTITY_UTF8_LEN on GitHub">pkg/html/entity.blood ↗</a></div>

```blood sig
pub const html.MAX_ENTITY_UTF8_LEN: u64
```

Maximum UTF-8 byte length produced by any single WHATWG named character reference
(for dual-codepoint entries such as `NotSubset` and `nGt`).


## Trait implementations

<p class="ref-impls"><code id="html-Attr-Eq_for_Entry">Eq for html.Attr.Entry</code> <code id="html-Attr-Show_for_Entry">Show for html.Attr.Entry</code> <code id="html-Buffer-Eq_for_Mark">Eq for html.Buffer.Mark</code> <code id="html-Buffer-Eq_for_ScopeExit">Eq for html.Buffer.ScopeExit</code> <code id="html-Buffer-Show_for_Mark">Show for html.Buffer.Mark</code> <code id="html-Css-Eq_for_Value">Eq for html.Css.Value</code> <code id="html-Css-Show_for_Value">Show for html.Css.Value</code> <code id="html-Default_for_Attrs">std.Default for html.Attrs</code> <code id="html-Default_for_Css">std.Default for html.Css</code> <code id="html-Default_for_Html">std.Default for html.Html</code> <code id="html-Default_for_Srcset">std.Default for html.Srcset</code> <code id="html-Default_for_Style">std.Default for html.Style</code> <code id="html-EntityTable_for_FullEntityTable">EntityTable for html.FullEntityTable</code> <code id="html-EntityTable_for_SyntaxEntityTable">EntityTable for html.SyntaxEntityTable</code> <code id="html-Eq_for_AmpersandKind">Eq for html.AmpersandKind</code> <code id="html-Eq_for_Attr">Eq for html.Attr</code> <code id="html-Eq_for_AttrKind">Eq for html.AttrKind</code> <code id="html-Eq_for_Attrs">Eq for html.Attrs</code> <code id="html-Eq_for_AttrValueState">Eq for html.AttrValueState</code> <code id="html-Eq_for_CdataState">Eq for html.CdataState</code> <code id="html-Eq_for_CommentState">Eq for html.CommentState</code> <code id="html-Eq_for_Css">Eq for html.Css</code> <code id="html-Eq_for_CssEscape">Eq for html.CssEscape</code> <code id="html-Eq_for_CssFunctionKind">Eq for html.CssFunctionKind</code> <code id="html-Eq_for_CssIdent">Eq for html.CssIdent</code> <code id="html-Eq_for_CssLex">Eq for html.CssLex</code> <code id="html-Eq_for_CssScope">Eq for html.CssScope</code> <code id="html-Eq_for_CssState">Eq for html.CssState</code> <code id="html-Eq_for_CssStringRole">Eq for html.CssStringRole</code> <code id="html-Eq_for_DeclState">Eq for html.DeclState</code> <code id="html-Eq_for_DecodeContext">Eq for html.DecodeContext</code> <code id="html-Eq_for_EdgeKind">Eq for html.EdgeKind</code> <code id="html-Eq_for_EncodingAttr">Eq for html.EncodingAttr</code> <code id="html-Eq_for_Error">Eq for html.Error</code> <code id="html-Eq_for_Html">Eq for html.Html</code> <code id="html-Eq_for_Js">Eq for html.Js</code> <code id="html-Eq_for_JsEscape">Eq for html.JsEscape</code> <code id="html-Eq_for_JsLex">Eq for html.JsLex</code> <code id="html-Eq_for_Json">Eq for html.Json</code> <code id="html-Eq_for_JsState">Eq for html.JsState</code> <code id="html-Eq_for_MarkupContext">Eq for html.MarkupContext</code> <code id="html-Eq_for_NamedEntityMatch">Eq for html.NamedEntityMatch</code> <code id="html-Eq_for_NodeNamespace">Eq for html.NodeNamespace</code> <code id="html-Eq_for_NulEscape">Eq for html.NulEscape</code> <code id="html-Eq_for_Origin">Eq for html.Origin</code> <code id="html-Eq_for_ParseError">Eq for html.ParseError</code> <code id="html-Eq_for_ParseOptions">Eq for html.ParseOptions</code> <code id="html-Eq_for_Quote">Eq for html.Quote</code> <code id="html-Eq_for_RawHost">Eq for html.RawHost</code> <code id="html-Eq_for_RawKind">Eq for html.RawKind</code> <code id="html-Eq_for_RcdataHost">Eq for html.RcdataHost</code> <code id="html-Eq_for_ScriptEscape">Eq for html.ScriptEscape</code> <code id="html-Eq_for_SlashKind">Eq for html.SlashKind</code> <code id="html-Eq_for_Srcset">Eq for html.Srcset</code> <code id="html-Eq_for_StringQuote">Eq for html.StringQuote</code> <code id="html-Eq_for_Style">Eq for html.Style</code> <code id="html-Eq_for_TagClose">Eq for html.TagClose</code> <code id="html-Eq_for_TagKind">Eq for html.TagKind</code> <code id="html-Eq_for_TagRole">Eq for html.TagRole</code> <code id="html-Eq_for_TextOnly">Eq for html.TextOnly</code> <code id="html-Eq_for_TokenizerState">Eq for html.TokenizerState</code> <code id="html-Eq_for_UnknownEntity">Eq for html.UnknownEntity</code> <code id="html-Eq_for_UnknownEntityMode">Eq for html.UnknownEntityMode</code> <code id="html-Eq_for_Url">Eq for html.Url</code> <code id="html-Escaper_for_CssStringEscape">Escaper for html.CssStringEscape</code> <code id="html-Escaper_for_HtmlEscape">Escaper for html.HtmlEscape</code> <code id="html-Escaper_for_JsJsonEscape">Escaper for html.JsJsonEscape</code> <code id="html-Escaper_for_JsStringEscape">Escaper for html.JsStringEscape</code> <code id="html-Escaper_for_UrlEscape">Escaper for html.UrlEscape</code> <code id="html-Node-Eq_for_Kind">Eq for html.Node.Kind</code> <code id="html-Node-Show_for_Kind">Show for html.Node.Kind</code> <code id="html-Render_for_Attr">Render for html.Attr</code> <code id="html-Render_for_Attrs">Render for html.Attrs</code> <code id="html-Render_for_bool">Render for bool</code> <code id="html-Render_for_Css">Render for html.Css</code> <code id="html-Render_for_Css_Value">Render for html.Css.Value</code> <code id="html-Render_for_f32">Render for f32</code> <code id="html-Render_for_f64">Render for f64</code> <code id="html-Render_for_Html">Render for html.Html</code> <code id="html-Render_for_i16">Render for i16</code> <code id="html-Render_for_i32">Render for i32</code> <code id="html-Render_for_i64">Render for i64</code> <code id="html-Render_for_i8">Render for i8</code> <code id="html-Render_for_Js">Render for html.Js</code> <code id="html-Render_for_Json">Render for html.Json</code> <code id="html-Render_for_Option">impl&lt;T: Render> Render for std.Option&lt;T></code> <code id="html-Render_for_slice_T">impl&lt;T: Render> Render for [T]</code> <code id="html-Render_for_Srcset">Render for html.Srcset</code> <code id="html-Render_for_str">Render for str</code> <code id="html-Render_for_Style">Render for html.Style</code> <code id="html-Render_for_u16">Render for u16</code> <code id="html-Render_for_u32">Render for u32</code> <code id="html-Render_for_u64">Render for u64</code> <code id="html-Render_for_u8">Render for u8</code> <code id="html-Render_for_unit">Render for ()</code> <code id="html-Render_for_Url">Render for html.Url</code> <code id="html-Render_for_Vec">impl&lt;T: Render> Render for std.Vec&lt;T></code> <code id="html-Show_for_Attr">Show for html.Attr</code> <code id="html-Show_for_Attrs">Show for html.Attrs</code> <code id="html-Show_for_Css">Show for html.Css</code> <code id="html-Show_for_DecodeContext">Show for html.DecodeContext</code> <code id="html-Show_for_Error">Show for html.Error</code> <code id="html-Show_for_Html">Show for html.Html</code> <code id="html-Show_for_Js">Show for html.Js</code> <code id="html-Show_for_Json">Show for html.Json</code> <code id="html-Show_for_ParseError">Show for html.ParseError</code> <code id="html-Show_for_ParseOptions">Show for html.ParseOptions</code> <code id="html-Show_for_Srcset">Show for html.Srcset</code> <code id="html-Show_for_Style">Show for html.Style</code> <code id="html-Show_for_TextOnly">Show for html.TextOnly</code> <code id="html-Show_for_Url">Show for html.Url</code></p>


## Files

| File | Items |
|---|---|
| [pkg/html/attr.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/attr.blood) | 31 |
| [pkg/html/buffer.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/buffer.blood) | 44 |
| [pkg/html/combinators.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/combinators.blood) | 8 |
| [pkg/html/css.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/css.blood) | 41 |
| [pkg/html/dom.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/dom.blood) | 6 |
| [pkg/html/entity.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/entity.blood) | 7 |
| [pkg/html/entity/syntax.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/entity/syntax.blood) | 0 |
| [pkg/html/entity/table.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/entity/table.blood) | 0 |
| [pkg/html/escape.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/escape.blood) | 17 |
| [pkg/html/interpolator.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/interpolator.blood) | 10 |
| [pkg/html/interpolator/css.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/interpolator/css.blood) | 0 |
| [pkg/html/interpolator/js.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/interpolator/js.blood) | 0 |
| [pkg/html/parse.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/parse.blood) | 1 |
| [pkg/html/render.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/render.blood) | 4 |
| [pkg/html/strict/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/strict/lib.blood) | 5 |
| [pkg/html/tree.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/tree.blood) | 8 |
| [pkg/html/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/types.blood) | 13 |
| [pkg/html/url.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/html/url.blood) | 18 |
