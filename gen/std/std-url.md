---
title: std/url
description: URL parsing and building. 39 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/url.blood](#std-url-blood) | 3 |
| [std/url/builder.blood](#std-url-builder-blood) | 9 |
| [std/url/codec_query.blood](#std-url-codec-query-blood) | 10 |
| [std/url/idna.blood](#std-url-idna-blood) | 8 |
| [std/url/parse.blood](#std-url-parse-blood) | 5 |
| [std/url/whatwg.blood](#std-url-whatwg-blood) | 4 |

## std/url.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-url-Param"><a class="ref-name" href="#std-url-Param">std.url.Param</a></div>

```blood sig
pub struct std.url.Param
```

<div class="ref-item" id="std-url-Url"><a class="ref-name" href="#std-url-Url">std.url.Url</a></div>

```blood sig
pub struct std.url.Url
```

<div class="ref-item" id="std-url-UrlView"><a class="ref-name" href="#std-url-UrlView">std.url.UrlView</a></div>

```blood sig
pub struct std.url.UrlView
```

Zero-copy borrowed view of a parsed URL whose component slices borrow the input `str`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.url.Param</code> <code>std.Eq for std.url.Url</code> <code>std.Show for std.url.Param</code> <code>std.Show for std.url.Url</code></p>


## std/url/builder.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="std-url-ToPart"><a class="ref-name" href="#std-url-ToPart">std.url.ToPart</a></div>

```blood sig
pub trait std.url.ToPart
```

Formats `Self` into an active [`std.url.Builder`](std-url.html#std-url-Builder) using its current zone rules.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-url-Builder"><a class="ref-name" href="#std-url-Builder">std.url.Builder</a></div>

```blood sig
pub struct std.url.Builder
```

Incremental, context-aware URL builder backing the Tier 1 tagged-string protocol (`std.url.begin` / `lit` / `val` / `finish`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-url-begin"><a class="ref-name" href="#std-url-begin">std.url.begin</a></div>

```blood sig
pub fn std.url.begin(holes: u64, static_bytes: u64) -> std.url.Builder
```

Start building a URL with `holes` interpolated values and `static_bytes` bytes of literal text.

<div class="ref-item" id="std-url-Builder-finish"><a class="ref-name" href="#std-url-Builder-finish">std.url.Builder.finish</a></div>

```blood sig
pub fn std.url.Builder.finish(move b: std.url.Builder) -> str fails { std.Malformed }
```

Consume `b` and return the completed URL string without cloning, failing with the first [`std.Malformed`](std-num.html#std-Malformed) encountered (or if the URL is empty or ends in an incomplete segment/host/port).

<div class="ref-item" id="std-url-Builder-lit"><a class="ref-name" href="#std-url-Builder-lit">std.url.Builder.lit</a></div>

```blood sig
pub fn std.url.Builder.lit(mut b: std.url.Builder, s: str)
```

Append a literal URL chunk `s`, advancing and validating the active URL zone.

<div class="ref-item" id="std-url-Builder-push_i64_part"><a class="ref-name" href="#std-url-Builder-push_i64_part">std.url.Builder.push_i64_part</a></div>

```blood sig
pub fn std.url.Builder.push_i64_part(mut b: std.url.Builder, n: i64)
```

Format signed decimal `n` into a stack buffer and append it under `b`'s current zone rules.

<div class="ref-item" id="std-url-Builder-push_str_part"><a class="ref-name" href="#std-url-Builder-push_str_part">std.url.Builder.push_str_part</a></div>

```blood sig
pub fn std.url.Builder.push_str_part(mut b: std.url.Builder, s: str)
```

Append an interpolated string slice `s` under `b`'s current zone encoding/validation rules.

<div class="ref-item" id="std-url-Builder-push_u64_part"><a class="ref-name" href="#std-url-Builder-push_u64_part">std.url.Builder.push_u64_part</a></div>

```blood sig
pub fn std.url.Builder.push_u64_part(mut b: std.url.Builder, n: u64)
```

Format unsigned decimal `n` into spare heap capacity (or a stack buffer) and append it under `b`'s current zone rules.

<div class="ref-item" id="std-url-Builder-val"><a class="ref-name" href="#std-url-Builder-val">std.url.Builder.val</a></div>

```blood sig
pub fn std.url.Builder.val<T: std.url.ToPart>(mut b: std.url.Builder, v: T)
```

Append one interpolated value `v` by read convention via its [`std.url.ToPart`](std-url.html#std-url-ToPart) impl.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for UrlZone</code> <code>std.url.ToPart for bool</code> <code>std.url.ToPart for i16</code> <code>std.url.ToPart for i32</code> <code>std.url.ToPart for i64</code> <code>std.url.ToPart for i8</code> <code>std.url.ToPart for str</code> <code>std.url.ToPart for u16</code> <code>std.url.ToPart for u32</code> <code>std.url.ToPart for u64</code> <code>std.url.ToPart for u8</code> <code>std.url.ToPart for std.url.Url</code></p>


## std/url/codec_query.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-url-decode_component"><a class="ref-name" href="#std-url-decode_component">std.url.decode_component</a></div>

```blood sig
pub fn std.url.decode_component(s: str, mut text: str) fails { std.Malformed }
```

Appends `s`, decoded, to `text`: every `%XX` escape is its byte and `+` is a space.

<div class="ref-item" id="std-url-decode_segment"><a class="ref-name" href="#std-url-decode_segment">std.url.decode_segment</a></div>

```blood sig
pub fn std.url.decode_segment(s: str, mut text: str) fails { std.Malformed }
```

Appends `s`, decoded, to `text`: every `%XX` escape is its byte, and `+` stays `+`.

<div class="ref-item" id="std-url-encode_component"><a class="ref-name" href="#std-url-encode_component">std.url.encode_component</a></div>

```blood sig
pub fn std.url.encode_component(mut s: str, x: str)
```

Appends `x` encoded for a path segment or a query value: every byte outside the unreserved set (`A`-`Z`, `a`-`z`, `0`-`9`, `-`, `.`, `_`, `~`) is `%XX`, so a space is `%20` and `&`, `=`, `?` and `/` are escaped.

<div class="ref-item" id="std-url-encode_component_bytes"><a class="ref-name" href="#std-url-encode_component_bytes">std.url.encode_component_bytes</a></div>

```blood sig
pub fn std.url.encode_component_bytes(mut s: str, bytes: [u8])
```

Appends `bytes` encoded for a path segment or a query value: every byte outside the RFC 3986 §2.3 unreserved set (`A`-`Z`, `a`-`z`, `0`-`9`, `-`, `.`, `_`, `~`) is `%XX` (uppercase hex), matching [`std.url.encode_component`](std-url.html#std-url-encode_component).

<div class="ref-item" id="std-url-encode_form"><a class="ref-name" href="#std-url-encode_form">std.url.encode_form</a></div>

```blood sig
pub fn std.url.encode_form(mut s: str, x: str)
```

Appends `x` encoded for an HTML form (`application/x-www-form-urlencoded`): a space is `+` and `*` stays, so this is what a form sends.

<div class="ref-item" id="std-url-encode_form_bytes"><a class="ref-name" href="#std-url-encode_form_bytes">std.url.encode_form_bytes</a></div>

```blood sig
pub fn std.url.encode_form_bytes(mut s: str, bytes: [u8])
```

Appends `bytes` encoded for an HTML form (`application/x-www-form-urlencoded`): a space is `+` and `*` stays, matching [`std.url.encode_form`](std-url.html#std-url-encode_form).

<div class="ref-item" id="std-url-next_param"><a class="ref-name" href="#std-url-next_param">std.url.next_param</a></div>

```blood sig
pub fn std.url.next_param(query: str, mut at: u64) -> std.url.Param fails { NotFound, std.Malformed }
```

The next `key=value` field of `query` (the text after a `?` or a form body's bytes), its key and value decoded.

<div class="ref-item" id="std-url-push_query"><a class="ref-name" href="#std-url-push_query">std.url.push_query</a></div>

```blood sig
pub fn std.url.push_query(mut s: str, key: str, value: str)
```

Appends `key=value` to `s` as an HTML form encodes it (`encode_form` on both).

<div class="ref-item" id="std-url-push_with_query"><a class="ref-name" href="#std-url-push_with_query">std.url.push_with_query</a></div>

```blood sig
pub fn std.url.push_with_query(mut s: str, base: str, key: str, value: str)
```

Appends `base` then one query field `key=value` to `s`, with `?` or `&` between them as `base` needs, before `base`'s `#fragment` when it has one: `push_with_query(mut s, "/search", "q", "new year")` is `/search?q=new+year`.

<div class="ref-item" id="std-url-query_param"><a class="ref-name" href="#std-url-query_param">std.url.query_param</a></div>

```blood sig
pub fn std.url.query_param(query: str, key: str) -> str fails { NotFound, std.Malformed }
```

The decoded value of the first field of `query` whose key is `key`.


## std/url/idna.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-url-IdnaOptions"><a class="ref-name" href="#std-url-IdnaOptions">std.url.IdnaOptions</a></div>

```blood sig
pub struct std.url.IdnaOptions
```

Options controlling [`std.url.domain_to_ascii_with`](std-url.html#std-url-domain_to_ascii_with) and [`std.url.domain_to_unicode_with`](std-url.html#std-url-domain_to_unicode_with).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-url-domain_to_ascii"><a class="ref-name" href="#std-url-domain_to_ascii">std.url.domain_to_ascii</a></div>

```blood sig
pub fn std.url.domain_to_ascii(domain: str) -> str fails { std.Malformed }
```

Converts a domain name into its ASCII (Punycode A-label) representation with strict default [`std.url.IdnaOptions`](std-url.html#std-url-IdnaOptions) (`verify_dns_length: true`, `use_std3_ascii_rules: false`, `check_hyphens: true`).

<div class="ref-item" id="std-url-domain_to_ascii_with"><a class="ref-name" href="#std-url-domain_to_ascii_with">std.url.domain_to_ascii_with</a></div>

```blood sig
pub fn std.url.domain_to_ascii_with(domain: str, options: std.url.IdnaOptions) -> str fails { std.Malformed }
```

Converts a domain name into its ASCII (Punycode A-label) representation using `options`.

<div class="ref-item" id="std-url-domain_to_unicode"><a class="ref-name" href="#std-url-domain_to_unicode">std.url.domain_to_unicode</a></div>

```blood sig
pub fn std.url.domain_to_unicode(domain: str) -> str fails { std.Malformed }
```

Converts a domain name into its Unicode (U-label) representation with strict default [`std.url.IdnaOptions`](std-url.html#std-url-IdnaOptions) (`verify_dns_length: true`, `use_std3_ascii_rules: false`, `check_hyphens: true`).

<div class="ref-item" id="std-url-domain_to_unicode_with"><a class="ref-name" href="#std-url-domain_to_unicode_with">std.url.domain_to_unicode_with</a></div>

```blood sig
pub fn std.url.domain_to_unicode_with(domain: str, options: std.url.IdnaOptions) -> str fails { std.Malformed }
```

Converts a domain name into its Unicode (U-label) representation using `options`.

<div class="ref-item" id="std-url-IdnaOptions-default"><a class="ref-name" href="#std-url-IdnaOptions-default">std.url.IdnaOptions.default</a></div>

```blood sig
pub fn std.url.IdnaOptions.default() -> std.url.IdnaOptions
```

Returns the default [`std.url.IdnaOptions`](std-url.html#std-url-IdnaOptions) (`verify_dns_length: true`, `use_std3_ascii_rules: false`, `check_hyphens: true`).

<div class="ref-item" id="std-url-punycode_decode"><a class="ref-name" href="#std-url-punycode_decode">std.url.punycode_decode</a></div>

```blood sig
pub fn std.url.punycode_decode(input: str) -> str fails { std.Malformed }
```

Decodes an RFC 3492 Punycode ASCII string (without any `xn--` prefix) into UTF-8 `str`.

<div class="ref-item" id="std-url-punycode_encode"><a class="ref-name" href="#std-url-punycode_encode">std.url.punycode_encode</a></div>

```blood sig
pub fn std.url.punycode_encode(input: str) -> str fails { std.Malformed }
```

Encodes `input` as an RFC 3492 Punycode ASCII string (without any `xn--` prefix).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.url.IdnaOptions</code> <code>std.Show for std.url.IdnaOptions</code></p>


## std/url/parse.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-url-parse"><a class="ref-name" href="#std-url-parse">std.url.parse</a></div>

```blood sig
pub fn std.url.parse(s: str) -> std.url.Url from {} fails { std.Malformed }
```

Parses `s` according to the WHATWG URL Standard (with no base URL).

<div class="ref-item" id="std-url-parse_bytes"><a class="ref-name" href="#std-url-parse_bytes">std.url.parse_bytes</a></div>

```blood sig
pub fn std.url.parse_bytes(raw: [u8]) -> std.url.Url from {} fails { std.Malformed }
```

Parses `raw` as a UTF-8 WHATWG URL without allocating an intermediate `str` on clean ASCII inputs.

<div class="ref-item" id="std-url-parse_view"><a class="ref-name" href="#std-url-parse_view">std.url.parse_view</a></div>

```blood sig
pub fn std.url.parse_view(s: str) -> std.url.UrlView from { s } fails { std.Malformed }
```

Borrows `s` as a strict RFC 3986 [`std.url.UrlView`](std-url.html#std-url-UrlView) with zero heap allocations.

<div class="ref-item" id="std-url-resolve"><a class="ref-name" href="#std-url-resolve">std.url.resolve</a></div>

```blood sig
pub fn std.url.resolve(base: str, reference: str) -> std.url.Url from {} fails { std.Malformed }
```

Resolves `reference` against `base` according to the WHATWG URL Standard.

<div class="ref-item" id="std-url-Url-resolve"><a class="ref-name" href="#std-url-Url-resolve">std.url.Url.resolve</a></div>

```blood sig
pub fn std.url.Url.resolve(base: std.url.Url, reference: str) -> std.url.Url from {} fails { std.Malformed }
```

Resolves `reference` against the already-parsed URL `base` per the WHATWG URL Standard.


## std/url/whatwg.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-url-Url-href"><a class="ref-name" href="#std-url-Url-href">std.url.Url.href</a></div>

```blood sig
pub fn std.url.Url.href(u: std.url.Url) -> str from {}
```

Returns the canonical WHATWG serialized URL string (`href`).

<div class="ref-item" id="std-url-Url-origin"><a class="ref-name" href="#std-url-Url-origin">std.url.Url.origin</a></div>

```blood sig
pub fn std.url.Url.origin(u: std.url.Url) -> str from {}
```

Returns the serialized WHATWG origin of `u` (`"scheme://host[:port]"` for `ftp`, `http`, `https`, `ws`, `wss`, the inner `http`/`https` origin for `blob:`, or `"null"` otherwise).

<div class="ref-item" id="std-url-Url-password"><a class="ref-name" href="#std-url-Url-password">std.url.Url.password</a></div>

```blood sig
pub fn std.url.Url.password(u: std.url.Url) -> view str from { u }
```

Returns the percent-encoded password component (empty when absent).

<div class="ref-item" id="std-url-Url-username"><a class="ref-name" href="#std-url-Url-username">std.url.Url.username</a></div>

```blood sig
pub fn std.url.Url.username(u: std.url.Url) -> view str from { u }
```

Returns the percent-encoded username component (empty when absent).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for WhatwgState</code></p>

