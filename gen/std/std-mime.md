---
title: std/mime
description: MIME types from file extensions.
---

`std/mime` has 5 public items in blood 0.0.22. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

| File | Items |
|---|---|
| [std/mime.blood](#std-mime-blood) | 5 |

## std/mime.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.22/std/mime.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-mime-SniffOptions"><a class="ref-name" href="#std-mime-SniffOptions">std.mime.SniffOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/mime.blood#L175" target="_blank" rel="noopener" aria-label="std.mime.SniffOptions on GitHub">source ↗</a></div>

```blood sig
pub struct SniffOptions { scriptable: bool }
```

Options controlling `sniff_with`.

- `scriptable: bool`: When `true`, also detects `text/html`, `text/xml`, `image/svg+xml`, and `application/postscript`. Defaults to `false` so untrusted uploads cannot promote to scriptable types.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-mime-from_extension"><a class="ref-name" href="#std-mime-from_extension">std.mime.from_extension</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/mime.blood#L120" target="_blank" rel="noopener" aria-label="std.mime.from_extension on GitHub">source ↗</a></div>

```blood sig
pub fn from_extension(ext: str) -> Option<str> from {}
```

Returns the bare `type/subtype` media type for `ext`, matching ASCII case-insensitively.

Accepts at most one optional leading `'.'` (both `"html"` and `".html"` yield
`.Some("text/html")`, while `""`, `"."`, `".."`, `"..html"`, `"a.b"`, non-ASCII text, and
unknown extensions yield `.None`).

<div class="ref-item" id="std-mime-from_path"><a class="ref-name" href="#std-mime-from_path">std.mime.from_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/mime.blood#L139" target="_blank" rel="noopener" aria-label="std.mime.from_path on GitHub">source ↗</a></div>

```blood sig
pub fn from_path(path: str) -> Option<str> from {}
```

Returns the bare `type/subtype` media type for `path`'s final extension, matching ASCII
case-insensitively.

Uses `std.path.PathFlavor.Windows` so both `'/'` and `'\\'` separate components and drive
prefixes and UNC share roots behave the same on every host OS (`"//name.ext"` and
`"//a/b.ext"` parse as UNC roots and yield `.None`, unlike `"//a/b/c.ext"`, and Windows
verbatim paths `"\\\\?\\..."` treat only `'\\'` as a separator). Returns `.None` when `path` is
empty, ends with `'/'` or `'\\'`, has no extension in its final component (such as
`"dir.html/noext"`, `".gitignore"`, or `"/a/.env"`), or has an unknown extension.

<div class="ref-item" id="std-mime-sniff"><a class="ref-name" href="#std-mime-sniff">std.mime.sniff</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/mime.blood#L191" target="_blank" rel="noopener" aria-label="std.mime.sniff on GitHub">source ↗</a></div>

```blood sig
pub fn sniff(bytes: [u8]) -> str from {}
```

Sniffs the bare `type/subtype` media type of `bytes` using at most the first 512 bytes,
with scriptable markup (`text/html`, `text/xml`, `image/svg+xml`, `application/postscript`)
disabled.

Pure (`needs {}`), allocation-free (`@budget(max_heap_allocs: 0)`), and returns static
strings from `from_extension`'s canonical media types (`from {}`), except that `ftyp`
boxes matching `"M4A "` return `video/mp4` rather than `audio/mp4` (see `sniff_with`).

<div class="ref-item" id="std-mime-sniff_with"><a class="ref-name" href="#std-mime-sniff_with">std.mime.sniff_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/mime.blood#L212" target="_blank" rel="noopener" aria-label="std.mime.sniff_with on GitHub">source ↗</a></div>

```blood sig
pub fn sniff_with(bytes: [u8], options: SniffOptions) -> str from {}
```

Sniffs the bare `type/subtype` media type of `bytes` using at most the first 512 bytes.

Inspects magic signatures across images, audio/video, `application/pdf`, archives/binaries,
and fonts; when `options.scriptable` is `true`, also checks WHATWG MIME Sniffing §7.1
HTML, `<?xml` (`text/xml`, matching WHATWG §7.1 rather than `from_extension`'s
`application/xml`), `<svg` (`image/svg+xml`), and `%!PS-Adobe-`
(`application/postscript`) signatures. Falls back to `text/plain` when `bytes` is empty or
the inspected prefix holds no binary data byte (`0x00..=0x08`, `0x0B`, `0x0E..=0x1A`,
`0x1C..=0x1F`, or `0x7F` — the WHATWG §3 set plus ASCII DEL) and is valid UTF-8 (tolerating
at most one incomplete trailing multi-byte UTF-8 sequence when `bytes.len() > 512`), and to
`application/octet-stream` otherwise.

MP4 `ftyp` boxes (including major or compatible brand `"M4A "`) report `video/mp4`, whereas
`from_extension("m4a")` returns `audio/mp4`. MP3 without an ID3 tag checks for a valid
MPEG-1/2/2.5 Layer III frame header and verifies the second frame header when the computed
frame length fits inside the inspected prefix.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="std-mime-Eq_for_SniffOptions">std.Eq for std.mime.SniffOptions</code> <code id="std-mime-Show_for_SniffOptions">std.Show for std.mime.SniffOptions</code></p>

