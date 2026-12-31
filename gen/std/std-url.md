---
title: std/url
description: URL parsing and building.
---

`std/url` has 55 public items in blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="std-url-ToPart"><a class="ref-name" href="#std-url-ToPart">std.url.ToPart</a><a class="ref-of" href="#of-std-url-ToPart">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/builder.blood#L69" target="_blank" rel="noopener" title="std.url.ToPart on GitHub">std/url/builder.blood ↗</a></div>

```blood sig
pub trait std.url.ToPart
```

Formats `Self` into an active [`std.url.Builder`](std-url.html#std-url-Builder) using its current zone rules.

Implemented for `str`, `bool`, `u8`–`u64`, `i8`–`i64`, and [`std.url.Url`](std-url.html#std-url-Url). `Option<T>` is
intentionally omitted because a hole cannot rewrite surrounding delimiters such as `&k=`.
[`std.url.Builder.val`](std-url.html#std-url-Builder-val) prepares the active hole once before invoking `write_url_part`,
while direct calls through `write_url_part` or `push_*_part` prepare the hole when standalone.

<div class="ref-members" id="of-std-url-ToPart">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-url-ToPart-write_url_part" data-of="std.url.ToPart"><a class="ref-name" href="#std-url-ToPart-write_url_part">std.url.ToPart.write_url_part</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/builder.blood#L70" target="_blank" rel="noopener" title="std.url.ToPart.write_url_part on GitHub">std/url/builder.blood ↗</a></div>

```blood sig
fn std.url.ToPart.write_url_part(v: Self, mut b: Builder)
```

</div>


## Structs

<div class="ref-item" id="std-url-Builder"><a class="ref-name" href="#std-url-Builder">std.url.Builder</a><a class="ref-of" href="#of-std-url-Builder">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/builder.blood#L54" target="_blank" rel="noopener" title="std.url.Builder on GitHub">std/url/builder.blood ↗</a></div>

```blood sig
pub struct std.url.Builder
```

Incremental, context-aware URL builder backing the Tier 1 tagged-string protocol
(`std.url.begin` / `lit` / `val` / `finish`).

Tracks the active RFC 3986 zone across static `lit` chunks so interpolated `val` holes are
validated or encoded for their exact position (host/IPv6 validation in the authority, decimal
`0..=65535` validation in the port, `encode_component` in paths and fragments, `encode_form` in
query keys and values, and rejection before the authority/path begins). Static userinfo with a
password (`user:password@host`) is rejected because `:` in the authority enters `Port`. The
first [`std.Malformed`](std-num.html#std-Malformed) error is latched on the builder so subsequent `lit` and `val` calls
become no-ops, and `finish` consumes the builder to return the finished `str` or that error.

<div class="ref-members" id="of-std-url-Builder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-url-Builder-finish" data-of="std.url.Builder"><a class="ref-name" href="#std-url-Builder-finish">std.url.Builder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/builder.blood#L750" target="_blank" rel="noopener" title="std.url.Builder.finish on GitHub">std/url/builder.blood ↗</a></div>

```blood sig
pub fn std.url.Builder.finish(move b: std.url.Builder) -> str fails { std.Malformed }
```

Consume `b` and return the completed URL string without cloning, failing with the first
[`std.Malformed`](std-num.html#std-Malformed) encountered (or if the URL is empty or ends in an incomplete segment/host/port).

<div class="ref-item" id="std-url-Builder-lit" data-of="std.url.Builder"><a class="ref-name" href="#std-url-Builder-lit">std.url.Builder.lit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/builder.blood#L686" target="_blank" rel="noopener" title="std.url.Builder.lit on GitHub">std/url/builder.blood ↗</a></div>

```blood sig
pub fn std.url.Builder.lit(mut b: std.url.Builder, s: str)
```

Append a literal URL chunk `s`, advancing and validating the active URL zone.
Empty chunks are accepted as a no-op; once an error is latched, subsequent calls are ignored.

<div class="ref-item" id="std-url-Builder-push_i64_part" data-of="std.url.Builder"><a class="ref-name" href="#std-url-Builder-push_i64_part">std.url.Builder.push_i64_part</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/builder.blood#L738" target="_blank" rel="noopener" title="std.url.Builder.push_i64_part on GitHub">std/url/builder.blood ↗</a></div>

```blood sig
pub fn std.url.Builder.push_i64_part(mut b: std.url.Builder, n: i64)
```

Format signed decimal `n` into a stack buffer and append it under `b`'s current zone rules.

<div class="ref-item" id="std-url-Builder-push_str_part" data-of="std.url.Builder"><a class="ref-name" href="#std-url-Builder-push_str_part">std.url.Builder.push_str_part</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/builder.blood#L714" target="_blank" rel="noopener" title="std.url.Builder.push_str_part on GitHub">std/url/builder.blood ↗</a></div>

```blood sig
pub fn std.url.Builder.push_str_part(mut b: std.url.Builder, s: str)
```

Append an interpolated string slice `s` under `b`'s current zone encoding/validation rules.

<div class="ref-item" id="std-url-Builder-push_u64_part" data-of="std.url.Builder"><a class="ref-name" href="#std-url-Builder-push_u64_part">std.url.Builder.push_u64_part</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/builder.blood#L721" target="_blank" rel="noopener" title="std.url.Builder.push_u64_part on GitHub">std/url/builder.blood ↗</a></div>

```blood sig
pub fn std.url.Builder.push_u64_part(mut b: std.url.Builder, n: u64)
```

Format unsigned decimal `n` into spare heap capacity (or a stack buffer) and append it under `b`'s current zone rules.

<div class="ref-item" id="std-url-Builder-val" data-of="std.url.Builder"><a class="ref-name" href="#std-url-Builder-val">std.url.Builder.val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/builder.blood#L700" target="_blank" rel="noopener" title="std.url.Builder.val on GitHub">std/url/builder.blood ↗</a></div>

```blood sig
pub fn std.url.Builder.val<T: std.url.ToPart>(mut b: std.url.Builder, v: T)
```

Append one interpolated value `v` by read convention via its [`std.url.ToPart`](std-url.html#std-url-ToPart) impl.
Validates and records the hole before dispatching so zero-chunk impls preserve zone and
empty-value guards. Ignored once an error is latched on `b`.

</div>

<div class="ref-item" id="std-url-IdnaOptions"><a class="ref-name" href="#std-url-IdnaOptions">std.url.IdnaOptions</a><a class="ref-of" href="#of-std-url-IdnaOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/idna.blood#L25" target="_blank" rel="noopener" title="std.url.IdnaOptions on GitHub">std/url/idna.blood ↗</a></div>

```blood sig
pub struct std.url.IdnaOptions { verify_dns_length: bool, use_std3_ascii_rules: bool, check_hyphens: bool }
```

Options controlling [`std.url.domain_to_ascii_with`](std-url.html#std-url-domain_to_ascii_with) and [`std.url.domain_to_unicode_with`](std-url.html#std-url-domain_to_unicode_with).

The defaults match strict DNS label length and hyphen checks with WHATWG non-STD3 ASCII
filtering (`verify_dns_length: true`, `use_std3_ascii_rules: false`, `check_hyphens: true`).

- `verify_dns_length: bool`: Enforce RFC 1034 / UTS #46 `VerifyDnsLength`: each label is `1..=63` ASCII bytes (in its A-label form) and the total ASCII domain excluding a single trailing `.` is `1..=253` bytes (at most `254` bytes with one trailing `.`). Rejects empty labels and `""` / `"."`.
- `use_std3_ascii_rules: bool`: Enforce UTS #46 `UseSTD3ASCIIRules`: restrict ASCII bytes inside labels to ASCII letters, digits, and `-` (LDH). When `false`, ASCII controls (`0x00..=0x1F`, `0x7F`), space (`0x20`), and WHATWG forbidden domain characters (`# % / : < > ? @ [ \ ] ^ |`) are still rejected; C1 controls (`U+0080..=U+009F`) and `U+FFFD` are rejected in both modes.
- `check_hyphens: bool`: Enforce UTS #46 `CheckHyphens`: reject labels starting or ending with `-`, and labels (other than valid `xn--` A-labels, whose decoded U-label is still checked) containing `--` at scalar indices 2 and 3.

<div class="ref-members" id="of-std-url-IdnaOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-url-IdnaOptions-default" data-of="std.url.IdnaOptions"><a class="ref-name" href="#std-url-IdnaOptions-default">std.url.IdnaOptions.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/idna.blood#L43" target="_blank" rel="noopener" title="std.url.IdnaOptions.default on GitHub">std/url/idna.blood ↗</a></div>

```blood sig
pub fn std.url.IdnaOptions.default() -> std.url.IdnaOptions
```

Returns the default [`std.url.IdnaOptions`](std-url.html#std-url-IdnaOptions) (`verify_dns_length: true`,
`use_std3_ascii_rules: false`, `check_hyphens: true`).

</div>

<div class="ref-item" id="std-url-Param"><a class="ref-name" href="#std-url-Param">std.url.Param</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url.blood#L30" target="_blank" rel="noopener" title="std.url.Param on GitHub">std/url.blood ↗</a></div>

```blood sig
pub struct std.url.Param { key: str, value: str }
```

- `key: str`: Decoded, with `+` read as a space.
- `value: str`: Decoded, with `+` read as a space. Empty when the field had no `=`.

<div class="ref-item" id="std-url-QueryParams"><a class="ref-name" href="#std-url-QueryParams">std.url.QueryParams</a><a class="ref-of" href="#of-std-url-QueryParams">13 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/query_params.blood#L9" target="_blank" rel="noopener" title="std.url.QueryParams on GitHub">std/url/query_params.blood ↗</a></div>

```blood sig
pub struct std.url.QueryParams
```

Ordered, multi-value collection of decoded URL query parameters.

Preserves insertion order and duplicate keys. Keys are compared for exact, case-sensitive
equality, and [`std.Eq`](std-num.html#std-Eq) compares both entries and their order.

<div class="ref-members" id="of-std-url-QueryParams">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-url-QueryParams-append" data-of="std.url.QueryParams"><a class="ref-name" href="#std-url-QueryParams-append">std.url.QueryParams.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/query_params.blood#L81" target="_blank" rel="noopener" title="std.url.QueryParams.append on GitHub">std/url/query_params.blood ↗</a></div>

```blood sig
pub fn std.url.QueryParams.append(mut p: std.url.QueryParams, key: str, value: str)
```

Appends `(key, value)` to the end, keeping any earlier entries with the same key.

<div class="ref-item" id="std-url-QueryParams-clear" data-of="std.url.QueryParams"><a class="ref-name" href="#std-url-QueryParams-clear">std.url.QueryParams.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/query_params.blood#L117" target="_blank" rel="noopener" title="std.url.QueryParams.clear on GitHub">std/url/query_params.blood ↗</a></div>

```blood sig
pub fn std.url.QueryParams.clear(mut p: std.url.QueryParams)
```

Removes all entries while keeping allocated capacity for reuse.

<div class="ref-item" id="std-url-QueryParams-contains" data-of="std.url.QueryParams"><a class="ref-name" href="#std-url-QueryParams-contains">std.url.QueryParams.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/query_params.blood#L53" target="_blank" rel="noopener" title="std.url.QueryParams.contains on GitHub">std/url/query_params.blood ↗</a></div>

```blood sig
pub fn std.url.QueryParams.contains(p: std.url.QueryParams, key: str) -> bool
```

Whether `p` contains at least one entry whose key equals `key`.

<div class="ref-item" id="std-url-QueryParams-entries" data-of="std.url.QueryParams"><a class="ref-name" href="#std-url-QueryParams-entries">std.url.QueryParams.entries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/query_params.blood#L123" target="_blank" rel="noopener" title="std.url.QueryParams.entries on GitHub">std/url/query_params.blood ↗</a></div>

```blood sig
pub fn std.url.QueryParams.entries(p: std.url.QueryParams) -> [std.url.Param] from { p }
```

Read-only slice of all entries in insertion order, borrowing `p`.

<div class="ref-item" id="std-url-QueryParams-get" data-of="std.url.QueryParams"><a class="ref-name" href="#std-url-QueryParams-get">std.url.QueryParams.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/query_params.blood#L60" target="_blank" rel="noopener" title="std.url.QueryParams.get on GitHub">std/url/query_params.blood ↗</a></div>

```blood sig
pub fn std.url.QueryParams.get(p: std.url.QueryParams, key: str) -> Option<view str> from { p }
```

The first value for `key`, borrowing `p` without allocating, or `.None` when absent.

An entry with an empty value returns `.Some("")`, distinct from `.None` for a missing key.

<div class="ref-item" id="std-url-QueryParams-get_all" data-of="std.url.QueryParams"><a class="ref-name" href="#std-url-QueryParams-get_all">std.url.QueryParams.get_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/query_params.blood#L70" target="_blank" rel="noopener" title="std.url.QueryParams.get_all on GitHub">std/url/query_params.blood ↗</a></div>

```blood sig
pub fn std.url.QueryParams.get_all(p: std.url.QueryParams, key: str) -> Vec<str>
```

All values for `key` in insertion order, or an empty list when absent.

<div class="ref-item" id="std-url-QueryParams-is_empty" data-of="std.url.QueryParams"><a class="ref-name" href="#std-url-QueryParams-is_empty">std.url.QueryParams.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/query_params.blood#L48" target="_blank" rel="noopener" title="std.url.QueryParams.is_empty on GitHub">std/url/query_params.blood ↗</a></div>

```blood sig
pub fn std.url.QueryParams.is_empty(p: std.url.QueryParams) -> bool
```

Whether `p` contains no entries.

<div class="ref-item" id="std-url-QueryParams-len" data-of="std.url.QueryParams"><a class="ref-name" href="#std-url-QueryParams-len">std.url.QueryParams.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/query_params.blood#L42" target="_blank" rel="noopener" title="std.url.QueryParams.len on GitHub">std/url/query_params.blood ↗</a></div>

```blood sig
pub fn std.url.QueryParams.len(p: std.url.QueryParams) -> u64
```

Number of entries, counting duplicate keys separately.

<div class="ref-item" id="std-url-QueryParams-new" data-of="std.url.QueryParams"><a class="ref-name" href="#std-url-QueryParams-new">std.url.QueryParams.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/query_params.blood#L15" target="_blank" rel="noopener" title="std.url.QueryParams.new on GitHub">std/url/query_params.blood ↗</a></div>

```blood sig
pub fn std.url.QueryParams.new() -> std.url.QueryParams
```

An empty query parameter list that allocates nothing until an entry is added.

<div class="ref-item" id="std-url-QueryParams-parse" data-of="std.url.QueryParams"><a class="ref-name" href="#std-url-QueryParams-parse">std.url.QueryParams.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/query_params.blood#L27" target="_blank" rel="noopener" title="std.url.QueryParams.parse on GitHub">std/url/query_params.blood ↗</a></div>

```blood sig
pub fn std.url.QueryParams.parse(query: str) -> std.url.QueryParams fails { std.Malformed }
```

Parses `query` into decoded entries in order using [`std.url.next_param`](std-url.html#std-url-next_param).

Unlike [`std.url.next_param`](std-url.html#std-url-next_param), strips at most one leading `'?'` (so `""` and `"?"` yield an
empty list, and `"??a=1"` yields key `"?a"` with value `"1"`). Does not strip a `#fragment`,
and always decodes `'+'` as a space. Empty `'&'`-separated fields are skipped, a field without
`'='` gets an empty value, and `"=v"` gets an empty key. Fails with [`std.Malformed`](std-num.html#std-Malformed) on an
invalid `%XX` escape or invalid UTF-8 in any key or value, with `at` as a byte offset into
`query` (including any leading `'?'`).

<div class="ref-item" id="std-url-QueryParams-remove" data-of="std.url.QueryParams"><a class="ref-name" href="#std-url-QueryParams-remove">std.url.QueryParams.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/query_params.blood#L111" target="_blank" rel="noopener" title="std.url.QueryParams.remove on GitHub">std/url/query_params.blood ↗</a></div>

```blood sig
pub fn std.url.QueryParams.remove(mut p: std.url.QueryParams, key: str)
```

Removes every entry whose key equals `key`, preserving the relative order of remaining entries.

<div class="ref-item" id="std-url-QueryParams-set" data-of="std.url.QueryParams"><a class="ref-name" href="#std-url-QueryParams-set">std.url.QueryParams.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/query_params.blood#L89" target="_blank" rel="noopener" title="std.url.QueryParams.set on GitHub">std/url/query_params.blood ↗</a></div>

```blood sig
pub fn std.url.QueryParams.set(mut p: std.url.QueryParams, key: str, value: str)
```

Sets `key` to `value`, matching WHATWG `URLSearchParams.set`.

Replaces the first matching entry's value in place and removes all later duplicates of `key`,
preserving the relative order of all other entries. Appends `(key, value)` when `key` is absent.

<div class="ref-item" id="std-url-QueryParams-to_str" data-of="std.url.QueryParams"><a class="ref-name" href="#std-url-QueryParams-to_str">std.url.QueryParams.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/query_params.blood#L134" target="_blank" rel="noopener" title="std.url.QueryParams.to_str on GitHub">std/url/query_params.blood ↗</a></div>

```blood sig
pub fn std.url.QueryParams.to_str(p: std.url.QueryParams, encoding: std.url.QueryEncoding = .Form) -> str
```

Encodes all entries in insertion order as `k1=v1&k2=v2` with no leading `'?'`, or `""` when
empty.

Defaults to `std.url.QueryEncoding.Form`, which emits `'+'` for space, `%2B` for `'+'`,
keeps `'*'` literal, and encodes `'~'` as `%7E`. Pass `.Percent` for RFC 3986 component
encoding, which emits `%20` for space and `%2B` for `'+'`, encodes `'*'` as `%2A`, and keeps
`'~'` literal, so `parse(q.to_str(.Percent))` and `parse(q.to_str(.Form))` both round-trip.

</div>

<div class="ref-item" id="std-url-Url"><a class="ref-name" href="#std-url-Url">std.url.Url</a><a class="ref-of" href="#of-std-url-Url">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url.blood#L38" target="_blank" rel="noopener" title="std.url.Url on GitHub">std/url.blood ↗</a></div>

```blood sig
pub struct std.url.Url { text: str, scheme: str, userinfo: str, host: str, port: std.Option<u16>, path: str, query: std.Option<str>, fragment: std.Option<str> }
```

- `text: str`: Canonical serialized WHATWG URL (`href`).
- `scheme: str`: Lowercased ASCII scheme without `:`.
- `userinfo: str`: Encoded userinfo (`""`, `"user"`, `":pass"`, or `"user:pass"`). `:` inside password is `%3A`.
- `host: str`: Serialized host (lowercased/Punycode domain, dotted-decimal IPv4, `[...]` IPv6, or opaque host; `""` for a null or empty host).
- `port: std.Option<u16>`: Non-default port (`None` when absent, empty `:`, or equal to a special scheme's default port); `Some(0)` for an explicit `:0`.
- `path: str`: Serialized path (`/`-prefixed for list paths, raw string for opaque paths, `""` for empty opaque or empty non-special list paths).
- `query: std.Option<str>`: Without its `?`; `None` when there is no `?`, `Some("")` for a bare `?`. Encoded per the WHATWG query (or special-query) percent-encode set.
- `fragment: std.Option<str>`: Without its `#`; `None` when there is no `#`, `Some("")` for a bare `#`. Encoded per the WHATWG fragment percent-encode set.

<div class="ref-members" id="of-std-url-Url">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-url-Url-href" data-of="std.url.Url"><a class="ref-name" href="#std-url-Url-href">std.url.Url.href</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/whatwg.blood#L745" target="_blank" rel="noopener" title="std.url.Url.href on GitHub">std/url/whatwg.blood ↗</a></div>

```blood sig
pub fn std.url.Url.href(u: std.url.Url) -> str
```

Returns the canonical WHATWG serialized URL string (`href`).

<div class="ref-item" id="std-url-Url-origin" data-of="std.url.Url"><a class="ref-name" href="#std-url-Url-origin">std.url.Url.origin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/whatwg.blood#L765" target="_blank" rel="noopener" title="std.url.Url.origin on GitHub">std/url/whatwg.blood ↗</a></div>

```blood sig
pub fn std.url.Url.origin(u: std.url.Url) -> str
```

Returns the serialized WHATWG origin of `u` (`"scheme://host[:port]"` for `ftp`, `http`,
`https`, `ws`, `wss`, the inner `http`/`https` origin for `blob:`, or `"null"` otherwise).

<div class="ref-item" id="std-url-Url-password" data-of="std.url.Url"><a class="ref-name" href="#std-url-Url-password">std.url.Url.password</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/whatwg.blood#L757" target="_blank" rel="noopener" title="std.url.Url.password on GitHub">std/url/whatwg.blood ↗</a></div>

```blood sig
pub fn std.url.Url.password(u: std.url.Url) -> view str from { u }
```

Returns the percent-encoded password component (empty when absent).

<div class="ref-item" id="std-url-Url-resolve" data-of="std.url.Url"><a class="ref-name" href="#std-url-Url-resolve">std.url.Url.resolve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/parse.blood#L1007" target="_blank" rel="noopener" title="std.url.Url.resolve on GitHub">std/url/parse.blood ↗</a></div>

```blood sig
pub fn std.url.Url.resolve(base: std.url.Url, reference: str) -> std.url.Url fails { std.Malformed }
```

Resolves `reference` against the already-parsed URL `base` per the WHATWG URL Standard.

<div class="ref-item" id="std-url-Url-username" data-of="std.url.Url"><a class="ref-name" href="#std-url-Url-username">std.url.Url.username</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/whatwg.blood#L750" target="_blank" rel="noopener" title="std.url.Url.username on GitHub">std/url/whatwg.blood ↗</a></div>

```blood sig
pub fn std.url.Url.username(u: std.url.Url) -> view str from { u }
```

Returns the percent-encoded username component (empty when absent).

</div>

<div class="ref-item" id="std-url-View"><a class="ref-name" href="#std-url-View">std.url.View</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url.blood#L67" target="_blank" rel="noopener" title="std.url.View on GitHub">std/url.blood ↗</a></div>

```blood sig
pub struct std.url.View { text: view str, scheme: view str, userinfo: view str, host: view str, port: std.Option<u16>, path: view str, query: std.Option<view str>, fragment: std.Option<view str> }
```

Zero-copy borrowed view of a parsed URL whose component slices borrow the input `str`.

Unlike [`std.url.Url`](std-url.html#std-url-Url), `scheme` and `host` stay as written (not lowercased) so
[`std.url.parse_view`](std-url.html#std-url-parse_view) allocates nothing; compare ASCII schemes with
`std.text.eq_ignore_ascii_case`, or call [`std.url.parse`](std-url.html#std-url-parse) for normalized owned fields.

- `text: view str`: The URL as written.
- `scheme: view str`: As written (not lowercased).
- `userinfo: view str`: Before the `@` of the authority; empty when there is none. Still encoded.
- `host: view str`: As written (not lowercased). `[a:b:c]` for IPv6, and empty for a scheme with no authority (`mailto:`).
- `port: std.Option<u16>`: `None` when the URL names no port (or an empty `:` delimiter); `Some(0)` for an explicit `:0`.
- `path: view str`: `/` when an authority is followed by nothing. Still encoded.
- `query: std.Option<view str>`: Without its `?`; `None` when there is no `?`, `Some("")` for a bare `?`. Still encoded.
- `fragment: std.Option<view str>`: Without its `#`; `None` when there is no `#`, `Some("")` for a bare `#`. Still encoded.


## Enums

<div class="ref-item" id="std-url-QueryEncoding"><a class="ref-name" href="#std-url-QueryEncoding">std.url.QueryEncoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/codec_query.blood#L388" target="_blank" rel="noopener" title="std.url.QueryEncoding on GitHub">std/url/codec_query.blood ↗</a></div>

```blood sig
pub enum std.url.QueryEncoding { Form, Percent }
```

Encoding applied to query keys and values by [`std.url.push_query`](std-url.html#std-url-push_query) and
[`std.url.push_with_query`](std-url.html#std-url-push_with_query).

- `Form`: HTML form encoding (`application/x-www-form-urlencoded`, matching [`std.url.encode_form`](std-url.html#std-url-encode_form)): space becomes `+` and `*` stays literal.
- `Percent`: RFC 3986 §2.3 component encoding (matching [`std.url.encode_component`](std-url.html#std-url-encode_component)): space becomes `%20` and every byte outside `A`-`Z`, `a`-`z`, `0`-`9`, `-`, `.`, `_`, `~` (including `*`) is `%XX`.


## Functions

<div class="ref-item" id="std-url-begin"><a class="ref-name" href="#std-url-begin">std.url.begin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/builder.blood#L653" target="_blank" rel="noopener" title="std.url.begin on GitHub">std/url/builder.blood ↗</a></div>

```blood sig
pub fn std.url.begin(holes: u64, static_bytes: u64) -> std.url.Builder
```

Start building a URL with `holes` interpolated values and `static_bytes` bytes of literal text.

Starts inline (`""`) when `static_bytes <= 23` so short URLs stay stack-resident with zero heap
allocations. Larger hints reserve a single `buf<u8>` buffer using clamped, checked
arithmetic, preserving `TestTier.Pure` and growing in place when dynamic values exceed the hint.
Marked `@interpolator` so callers can write tagged strings directly (for example
`std.url"https://example.com/users/$id"?` or a multiline `std.url"""..."""`).

<div class="ref-item" id="std-url-decode_component"><a class="ref-name" href="#std-url-decode_component">std.url.decode_component</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/codec_query.blood#L7" target="_blank" rel="noopener" title="std.url.decode_component on GitHub">std/url/codec_query.blood ↗</a></div>

```blood sig
pub fn std.url.decode_component(s: str, mut text: str) fails { std.Malformed }
```

Appends `s`, decoded, to `text`: every `%XX` escape is its byte and `+` is a space. This is
the reading of a query value or an HTML form field; use `decode_segment` for a path segment.

<div class="ref-item" id="std-url-decode_segment"><a class="ref-name" href="#std-url-decode_segment">std.url.decode_segment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/codec_query.blood#L13" target="_blank" rel="noopener" title="std.url.decode_segment on GitHub">std/url/codec_query.blood ↗</a></div>

```blood sig
pub fn std.url.decode_segment(s: str, mut text: str) fails { std.Malformed }
```

Appends `s`, decoded, to `text`: every `%XX` escape is its byte, and `+` stays `+`.

<div class="ref-item" id="std-url-domain_to_ascii"><a class="ref-name" href="#std-url-domain_to_ascii">std.url.domain_to_ascii</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/idna.blood#L834" target="_blank" rel="noopener" title="std.url.domain_to_ascii on GitHub">std/url/idna.blood ↗</a></div>

```blood sig
pub fn std.url.domain_to_ascii(domain: str) -> str fails { std.Malformed }
```

Converts a domain name into its ASCII (Punycode A-label) representation with strict default
[`std.url.IdnaOptions`](std-url.html#std-url-IdnaOptions) (`verify_dns_length: true`, `use_std3_ascii_rules: false`,
`check_hyphens: true`).

Splits labels on `.` as well as UTS #46 label separators `U+3002` (`。`), `U+FF0E` (`．`), and
`U+FF61` (`｡`), applies Unicode 18.0 nontransitional UTS #46 mapping and NFC, and encodes non-ASCII
labels as `xn--` plus RFC 3492 Punycode. Existing `xn--` A-labels must round-trip through
decoding and re-encoding, contain a non-ASCII scalar, have no `xn--` prefix or embedded
separator after decoding, and pass the same character and hyphen checks.

Rejects disallowed scalars, labels starting with a combining mark, and A-labels
whose decoded form would change under mapping or NFC. Bidi and ContextJ/O
checks remain outside the scope of this conversion.

<div class="ref-item" id="std-url-domain_to_ascii_with"><a class="ref-name" href="#std-url-domain_to_ascii_with">std.url.domain_to_ascii_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/idna.blood#L840" target="_blank" rel="noopener" title="std.url.domain_to_ascii_with on GitHub">std/url/idna.blood ↗</a></div>

```blood sig
pub fn std.url.domain_to_ascii_with(domain: str, options: std.url.IdnaOptions) -> str fails { std.Malformed }
```

Converts a domain name into its ASCII (Punycode A-label) representation using `options`.
See [`std.url.domain_to_ascii`](std-url.html#std-url-domain_to_ascii) for label-validation rules and Unicode-mapping scope.

<div class="ref-item" id="std-url-domain_to_unicode"><a class="ref-name" href="#std-url-domain_to_unicode">std.url.domain_to_unicode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/idna.blood#L851" target="_blank" rel="noopener" title="std.url.domain_to_unicode on GitHub">std/url/idna.blood ↗</a></div>

```blood sig
pub fn std.url.domain_to_unicode(domain: str) -> str fails { std.Malformed }
```

Converts a domain name into its Unicode (U-label) representation with strict default
[`std.url.IdnaOptions`](std-url.html#std-url-IdnaOptions) (`verify_dns_length: true`, `use_std3_ascii_rules: false`,
`check_hyphens: true`).

Applies the same label splitting (emitting `.`), mapping and NFC, `xn--` A-label round-trip
validation, hyphen rules, and A-label DNS length limits (measured in ASCII wire octets, not
UTF-8 bytes) as [`std.url.domain_to_ascii`](std-url.html#std-url-domain_to_ascii), with the same limitations.

<div class="ref-item" id="std-url-domain_to_unicode_with"><a class="ref-name" href="#std-url-domain_to_unicode_with">std.url.domain_to_unicode_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/idna.blood#L857" target="_blank" rel="noopener" title="std.url.domain_to_unicode_with on GitHub">std/url/idna.blood ↗</a></div>

```blood sig
pub fn std.url.domain_to_unicode_with(domain: str, options: std.url.IdnaOptions) -> str fails { std.Malformed }
```

Converts a domain name into its Unicode (U-label) representation using `options`.
See [`std.url.domain_to_unicode`](std-url.html#std-url-domain_to_unicode) for label-validation rules and Unicode-mapping scope.

<div class="ref-item" id="std-url-encode_component"><a class="ref-name" href="#std-url-encode_component">std.url.encode_component</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/codec_query.blood#L22" target="_blank" rel="noopener" title="std.url.encode_component on GitHub">std/url/codec_query.blood ↗</a></div>

```blood sig
pub fn std.url.encode_component(mut s: str, x: str)
```

Appends `x` encoded for a path segment or a query value: every byte outside the unreserved set
(`A`-`Z`, `a`-`z`, `0`-`9`, `-`, `.`, `_`, `~`) is `%XX`, so a space is `%20` and `&`, `=`,
`?` and `/` are escaped. Follows the RFC 3986 §2.3 unreserved set: unlike JavaScript's
`encodeURIComponent`, `!`, `'`, `(`, `)`, and `*` are also `%XX`-encoded (e.g. `*` -> `%2A`).

<div class="ref-item" id="std-url-encode_component_bytes"><a class="ref-name" href="#std-url-encode_component_bytes">std.url.encode_component_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/codec_query.blood#L31" target="_blank" rel="noopener" title="std.url.encode_component_bytes on GitHub">std/url/codec_query.blood ↗</a></div>

```blood sig
pub fn std.url.encode_component_bytes(mut s: str, bytes: [u8])
```

Appends `bytes` encoded for a path segment or a query value: every byte outside the RFC 3986
§2.3 unreserved set (`A`-`Z`, `a`-`z`, `0`-`9`, `-`, `.`, `_`, `~`) is `%XX` (uppercase
hex), matching [`std.url.encode_component`](std-url.html#std-url-encode_component). Accepts arbitrary bytes, including non-UTF-8
sequences (every byte `>= 0x80` is escaped, so an all-kept slice is strictly 7-bit ASCII).

<div class="ref-item" id="std-url-encode_form"><a class="ref-name" href="#std-url-encode_form">std.url.encode_form</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/codec_query.blood#L38" target="_blank" rel="noopener" title="std.url.encode_form on GitHub">std/url/codec_query.blood ↗</a></div>

```blood sig
pub fn std.url.encode_form(mut s: str, x: str)
```

Appends `x` encoded for an HTML form (`application/x-www-form-urlencoded`): a space is `+` and
`*` stays, so this is what a form sends.

<div class="ref-item" id="std-url-encode_form_bytes"><a class="ref-name" href="#std-url-encode_form_bytes">std.url.encode_form_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/codec_query.blood#L46" target="_blank" rel="noopener" title="std.url.encode_form_bytes on GitHub">std/url/codec_query.blood ↗</a></div>

```blood sig
pub fn std.url.encode_form_bytes(mut s: str, bytes: [u8])
```

Appends `bytes` encoded for an HTML form (`application/x-www-form-urlencoded`): a space is `+`
and `*` stays, matching [`std.url.encode_form`](std-url.html#std-url-encode_form). Accepts arbitrary bytes, including non-UTF-8
sequences (every byte `>= 0x80` is escaped, so an all-kept slice is strictly 7-bit ASCII).

<div class="ref-item" id="std-url-next_param"><a class="ref-name" href="#std-url-next_param">std.url.next_param</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/codec_query.blood#L109" target="_blank" rel="noopener" title="std.url.next_param on GitHub">std/url/codec_query.blood ↗</a></div>

```blood sig
pub fn std.url.next_param(query: str, mut at: u64) -> std.url.Param fails { NotFound, std.Malformed }
```

The next `key=value` field of `query` (the text after a `?` or a form body's bytes), its key
and value decoded. `at` starts at `0` and moves past each field; fails `NotFound` once the
fields are out, `Malformed` at a bad escape or invalid UTF-8 (with `Malformed.at` as a byte
offset into `query`). Empty fields are skipped. Traps `utf8_boundary` when `at < query.len()`
is not on a UTF-8 character boundary, matching `query[at..]`.

<div class="ref-item" id="std-url-parse"><a class="ref-name" href="#std-url-parse">std.url.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/parse.blood#L935" target="_blank" rel="noopener" title="std.url.parse on GitHub">std/url/parse.blood ↗</a></div>

```blood sig
pub fn std.url.parse(s: str) -> std.url.Url fails { std.Malformed }
```

Parses `s` according to the WHATWG URL Standard (with no base URL).

Strips leading/trailing C0 controls and space (`<= 0x20`), removes ASCII tab/LF/CR anywhere in
`s`, normalizes special schemes (`http`, `https`, `ws`, `wss`, `ftp`, `file`), strips default
ports, treats `\` as `/` in special schemes, parses shorthand/hex/octal IPv4 and compressed
RFC 5952 IPv6 literals, returns ASCII domains ASCII-lowercased directly per WHATWG §3.3
(`beStrict = false`, so ASCII `xn--` labels pass without Punycode validation, followed by empty
and forbidden domain code point checks), and delegates non-ASCII domain hosts to internal
`idna_to_ascii_whatwg` (non-strict [`std.url.domain_to_ascii_with`](std-url.html#std-url-domain_to_ascii_with) options; bare `xn--` labels
are rejected there, with nontransitional UTS #46 mapping and NFC but no Bidi or ContextJ/O checks),
resolves dot-segments
(including `%2e`), and percent-encodes components per their WHATWG sets. `Url.text` stores the
canonical serialized URL (`href`). Fails `Malformed` when `s` is not a valid absolute URL.

<div class="ref-item" id="std-url-parse_bytes"><a class="ref-name" href="#std-url-parse_bytes">std.url.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/parse.blood#L945" target="_blank" rel="noopener" title="std.url.parse_bytes on GitHub">std/url/parse.blood ↗</a></div>

```blood sig
pub fn std.url.parse_bytes(raw: [u8]) -> std.url.Url fails { std.Malformed }
```

Parses `raw` as a UTF-8 WHATWG URL without allocating an intermediate `str` on clean ASCII
inputs. Equivalent to `std.url.parse(std.bytes.to_str(raw)?)`.

<div class="ref-item" id="std-url-parse_view"><a class="ref-name" href="#std-url-parse_view">std.url.parse_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/parse.blood#L963" target="_blank" rel="noopener" title="std.url.parse_view on GitHub">std/url/parse.blood ↗</a></div>

```blood sig
pub fn std.url.parse_view(s: str) -> std.url.View from { s } fails { std.Malformed }
```

Borrows `s` as a strict RFC 3986 [`std.url.View`](std-url.html#std-url-View) with zero heap allocations.

Unlike [`std.url.parse`](std-url.html#std-url-parse), `parse_view` does not strip whitespace/controls, rewrite backslashes,
accept multiple `@` signs, collapse dot-segments, normalize shorthand/hex/octal IPv4, strip
default ports, Punycode-encode domains, or lowercase `scheme`/`host`. It still accepts RFC 3986
empty hosts (such as `http:///x`), `IPvFuture` literals, and digit/dot reg-names (such as
`127.1`). Callers that validate URLs in place (such as HTTP/WebSocket clients, trust-scope
checks, and `open_url`) should use `parse_view` to reject raw unencoded or control bytes without
parser-vs-consumer drift, and enforce required-host, empty-host, IPv4, scheme, and port policies
separately.

<div class="ref-item" id="std-url-punycode_decode"><a class="ref-name" href="#std-url-punycode_decode">std.url.punycode_decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/idna.blood#L519" target="_blank" rel="noopener" title="std.url.punycode_decode on GitHub">std/url/idna.blood ↗</a></div>

```blood sig
pub fn std.url.punycode_decode(input: str) -> str fails { std.Malformed }
```

Decodes an RFC 3492 Punycode ASCII string (without any `xn--` prefix) into UTF-8 `str`.

Digit decoding is ASCII case-insensitive (`a`–`z`/`A`–`Z` and `0`–`9`), while the basic ASCII
prefix before the last `-` delimiter keeps its original case. Fails `std.Malformed { at }` on
non-ASCII bytes, invalid digits, truncated variable-length integers, RFC 3492 32-bit arithmetic
overflow, decoded surrogates (`U+D800..=U+DFFF`) or values above `U+10FFFF`, or outputs larger
than 65,536 Unicode scalars.

<div class="ref-item" id="std-url-punycode_encode"><a class="ref-name" href="#std-url-punycode_encode">std.url.punycode_encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/idna.blood#L508" target="_blank" rel="noopener" title="std.url.punycode_encode on GitHub">std/url/idna.blood ↗</a></div>

```blood sig
pub fn std.url.punycode_encode(input: str) -> str fails { std.Malformed }
```

Encodes `input` as an RFC 3492 Punycode ASCII string (without any `xn--` prefix).

Preserves the exact case of basic ASCII (`0x00..=0x7F`) bytes and emits lowercase delta digits
(`a`–`z`, `0`–`9`). Per RFC 3492 §6.3, a trailing `-` delimiter is emitted whenever `input`
contains at least one basic ASCII byte (so `""` encodes to `""` and `"abc"` encodes to
`"abc-"`). Fails `std.Malformed` if the RFC 3492 32-bit unsigned state would overflow or if a
input exceeds 65,536 Unicode scalars.

<div class="ref-item" id="std-url-push_query"><a class="ref-name" href="#std-url-push_query">std.url.push_query</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/codec_query.blood#L400" target="_blank" rel="noopener" title="std.url.push_query on GitHub">std/url/codec_query.blood ↗</a></div>

```blood sig
pub fn std.url.push_query(mut s: str, key: str, value: str, encoding: std.url.QueryEncoding = .Form)
```

Appends `key=value` to `s` using `encoding` (defaults to `std.url.QueryEncoding.Form`,
matching [`std.url.encode_form`](std-url.html#std-url-encode_form); pass `.Percent` to match [`std.url.encode_component`](std-url.html#std-url-encode_component)).

<div class="ref-item" id="std-url-push_with_query"><a class="ref-name" href="#std-url-push_with_query">std.url.push_with_query</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/codec_query.blood#L415" target="_blank" rel="noopener" title="std.url.push_with_query on GitHub">std/url/codec_query.blood ↗</a></div>

```blood sig
pub fn std.url.push_with_query(mut s: str, base: str, key: str, value: str, encoding: std.url.QueryEncoding = .Form)
```

Appends `base` then one query field `key=value` to `s`, with `?` or `&` between them as
`base` needs, before `base`'s `#fragment` when it has one:
`push_with_query(mut s, "/search", "q", "new year")` is `/search?q=new+year`, and passing
`.Percent` yields `/search?q=new%20year`. Call it again with the same result as `base` to add
another field.

<div class="ref-item" id="std-url-query_param"><a class="ref-name" href="#std-url-query_param">std.url.query_param</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/codec_query.blood#L183" target="_blank" rel="noopener" title="std.url.query_param on GitHub">std/url/codec_query.blood ↗</a></div>

```blood sig
pub fn std.url.query_param(query: str, key: str) -> str fails { NotFound, std.Malformed }
```

The decoded value of the first field of `query` whose key is `key`. Fields are read in order up
to the match, and a bad escape or invalid UTF-8 in any of them fails `Malformed` (with
`Malformed.at` as a byte offset into `query`).

<div class="ref-item" id="std-url-resolve"><a class="ref-name" href="#std-url-resolve">std.url.resolve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/url/parse.blood#L1000" target="_blank" rel="noopener" title="std.url.resolve on GitHub">std/url/parse.blood ↗</a></div>

```blood sig
pub fn std.url.resolve(base: str, reference: str) -> std.url.Url fails { std.Malformed }
```

Resolves `reference` against `base` according to the WHATWG URL Standard.

Fails `Malformed` if `base` cannot be parsed as an absolute URL or if `reference` cannot be
resolved against `base` (for example, a non-`#` relative reference against an opaque-path base).


## Trait implementations

<p class="ref-impls"><code id="std-Eq_for_UrlSchemeKind">std.Eq for std.UrlSchemeKind</code> <code id="std-Eq_for_UrlZone">Eq for std.UrlZone</code> <code id="std-Eq_for_WhatwgState">std.Eq for std.WhatwgState</code> <code id="std-url_ToPart_for_bool">std.url.ToPart for bool</code> <code id="std-url_ToPart_for_i16">std.url.ToPart for i16</code> <code id="std-url_ToPart_for_i32">std.url.ToPart for i32</code> <code id="std-url_ToPart_for_i64">std.url.ToPart for i64</code> <code id="std-url_ToPart_for_i8">std.url.ToPart for i8</code> <code id="std-url_ToPart_for_str">std.url.ToPart for str</code> <code id="std-url_ToPart_for_u16">std.url.ToPart for u16</code> <code id="std-url_ToPart_for_u32">std.url.ToPart for u32</code> <code id="std-url_ToPart_for_u64">std.url.ToPart for u64</code> <code id="std-url_ToPart_for_u8">std.url.ToPart for u8</code> <code id="std-url_ToPart_for_url_Url">std.url.ToPart for std.url.Url</code> <code id="std-url-Default_for_QueryParams">std.Default for std.url.QueryParams</code> <code id="std-url-Eq_for_IdnaOptions">std.Eq for std.url.IdnaOptions</code> <code id="std-url-Eq_for_Param">std.Eq for std.url.Param</code> <code id="std-url-Eq_for_QueryEncoding">Eq for std.url.QueryEncoding</code> <code id="std-url-Eq_for_QueryParams">std.Eq for std.url.QueryParams</code> <code id="std-url-Eq_for_Url">std.Eq for std.url.Url</code> <code id="std-url-Hash_for_QueryEncoding">Hash for std.url.QueryEncoding</code> <code id="std-url-Show_for_IdnaOptions">std.Show for std.url.IdnaOptions</code> <code id="std-url-Show_for_Param">std.Show for std.url.Param</code> <code id="std-url-Show_for_QueryEncoding">Show for std.url.QueryEncoding</code> <code id="std-url-Show_for_QueryParams">std.Show for std.url.QueryParams</code> <code id="std-url-Show_for_Url">std.Show for std.url.Url</code></p>


## Files

| File | Items |
|---|---|
| [std/url.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/url.blood) | 3 |
| [std/url/builder.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/url/builder.blood) | 10 |
| [std/url/codec_query.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/url/codec_query.blood) | 11 |
| [std/url/host.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/url/host.blood) | 0 |
| [std/url/idna.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/url/idna.blood) | 8 |
| [std/url/parse.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/url/parse.blood) | 5 |
| [std/url/query_params.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/url/query_params.blood) | 14 |
| [std/url/whatwg.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/url/whatwg.blood) | 4 |
