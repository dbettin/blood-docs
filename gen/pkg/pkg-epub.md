---
title: epub
description: Early. EPUB container reading and writing. 16 public items.
---

```sh
blood pkg add epub
```

This page has the README from [pkg/epub](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/epub) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood bounded EPUB container reader and deterministic writer over [`pkg/zip`](pkg-zip) and
[`pkg/xml`](pkg-xml) (`caps: []`, zero FFI, no I/O). HTML parsing, XHTML generation and
document-IR mapping stay in callers.

## Read an EPUB

```blood show
let book = epub.Book.open(data)?
let meta = book.metadata()          // identifier, title, language, creators, publisher, date, description
let manifest = book.manifest()      // id, href, media_type, path, properties
let chapters = book.chapters()      // XHTML spine chapters in spine order

let chapter_count: u64 = chapters.len()
let manifest_count: u64 = manifest.len()
let first_chapter_len: u64 = if chapter_count > 0 {
    chapters[0].bytes.len()
} else {
    0u64
}
let css: Vec<u8> = book.read_resource("OEBPS/Styles/book.css")?
let summary: str = "${meta.title}: ${chapter_count} chapters, ${manifest_count} items, ${css.len()} CSS bytes, ${first_chapter_len} first-chapter bytes"
```

- `Book.open(data)` uses the default `Options {}`; `Book.open(data, opts)` overrides ZIP and
  package limits.
- Reading follows `META-INF/container.xml` to the OPF `rootfile` (preferring
  `application/oebps-package+xml` when several are listed, trimming surrounding whitespace and
  percent-decoding the path), decodes EPUB 2 and EPUB 3 OPF metadata by local element name
  (`dc:identifier`, `dc:title`, `dc:language`, repeated `dc:creator`, `dc:publisher`,
  `dc:date`, `dc:description`, with XML entities and surrounding whitespace trimmed), and
  resolves manifest hrefs relative to the OPF directory. Repeated `dc:creator` values are
  appended in order; each scalar field keeps its first non-empty decoded value (empty or
  whitespace-only elements are ignored), so a subtitle `dc:title` does not replace the main
  title.
- Manifest href resolution strips an unencoded query or fragment suffix, percent-decodes the path
  with `std.enc`, and normalizes it with POSIX `std.path.normalize` rules. Percent-decoding fails
  closed on malformed escapes or invalid UTF-8; decoded paths fail `Error.InvalidPath` when empty,
  absolute, Windows-volume-prefixed, containing NUL or backslash bytes, or when normalization
  yields `.`, `..` or a `../` escape past the container root. Rootfile and manifest paths also
  reject raw percent-encoded input over 196,605 bytes (`65,535 * 3`) before decoding and decoded,
  joined or normalized paths over 65,535 bytes (the ZIP entry-name ceiling).
- `Book.chapters()` contains every linear XHTML spine item (`application/xhtml+xml` or
  `text/html`) in spine order, with its validated uncompressed `bytes`. Non-XHTML and
  `linear="no"` spine entries are skipped; a spine with no linear XHTML chapters is
  `Error.EmptySpine`.
- `Book.read_resource(path)` takes an already-decoded container-root-relative ZIP entry path,
  such as `ManifestItem.path` or `Chapter.path`; it does not percent-decode or strip query or
  fragment suffixes, so literal `%` characters match archive names verbatim. It validates and
  normalizes the path with the same POSIX/absolute/Windows/NUL/backslash/traversal rules and the
  65,535-byte cap, then reads verified bytes for that exact archive path. `Book.manifest()` exposes
  all OPF manifest items (including images/styles/nav) with their resolved `path`, a
  container-root-relative ZIP entry path such as `OEBPS/Styles/book.css`.
- `Metadata {}` supplies deterministic defaults (`identifier` `urn:uuid:00000000-0000-0000-0000-000000000000`,
  `title` `Document`, `language` `en`) when the OPF omits a field or has no non-empty scalar
  value. `Book.metadata()` borrows the decoded metadata as a `view Metadata`, and the OPF path
  is the borrowed `view str` from `Book.package_path()`.

## Encode an EPUB

```blood show
let meta: epub.Metadata = epub.Metadata {
    identifier: "urn:uuid:6f5f6b1c-0f2d-4a8e-9b7a-2d8f3a1c4e5b",
    title: "Field Notes",
    language: "en",
}
let chapters: [epub.Chapter.Input; 1] = [
    epub.Chapter.Input { title: "Introduction", xhtml: intro_xhtml },
]
let bytes = epub.encode(meta, chapters)?
```

`Metadata` carries all seven standard Dublin Core fields: `identifier`, `title`,
`language`, `creators` (ordered `Vec<str>`), `publisher`, `date` and `description`. The
last four default to empty and are emitted in `content.opf` only when non-empty (empty creator
entries are skipped).

Both `Chapter.Input` fields are borrowed views: `title: view str` labels the navigation entry and
`xhtml: [u8]` is emitted verbatim as `OEBPS/chapter1.xhtml`, `OEBPS/chapter2.xhtml`, ... in input
order. The caller owns the title and XHTML backing buffers and keeps them alive for the call
(including every backing entry when a growable vector is used):

```blood show
let count: u64 = ...
let titles: Vec<str> = Vec.with_capacity(count)
let bodies: Vec<str> = Vec.with_capacity(count)
for i in 0..count {
    let title: str = "Chapter ${i + 1u64}"
    titles.push(title)
    bodies.push("<html xmlns=\"http://www.w3.org/1999/xhtml\"><body>...</body></html>")
}
let chapters: Vec<epub.Chapter.Input> = Vec.with_capacity(count)
for i in 0..count {
    let title_view: view str = titles.get_view(i) ?? ""
    let xhtml_view: [u8] = bodies[i]
    chapters.push(epub.Chapter.Input { title: title_view, xhtml: xhtml_view })
}
let bytes = epub.encode(meta, chapters.view_of())?
```

Bind each borrowed field to a local `view str` / `[u8]` before pushing so the loan stays tied to
the backing buffer. `encode` rejects an empty chapter list with `Error.EmptySpine` and more than
`zip.DEFAULT_MAX_ENTRIES - 4` chapters with `Error.TooManySpineItems` (four fixed ZIP entries:
mimetype, container, OPF and navigation).

Output is deterministic: entry order, fixed DOS timestamps, canonical ZIP headers and fixed
`dcterms:modified` (`2000-01-01T00:00:00Z`). Entries are always written in this order:

1. `mimetype` — stored (uncompressed), first, with no extra field: `application/epub+zip`
2. `META-INF/container.xml` — deflated, pointing at `OEBPS/content.opf`
3. `OEBPS/content.opf` — deflated metadata, manifest and spine
4. `OEBPS/nav.xhtml` — deflated EPUB 3 navigation document
5. `OEBPS/chapter1.xhtml`, ... — deflated caller-supplied XHTML

Metadata strings are XML-escaped in the OPF using `pkg/xml`'s escaper; the language attribute
is escaped in the navigation document and chapter titles are escaped as navigation link text.
Invalid XML 1.0 control bytes plus `U+FFFE`/`U+FFFF` are dropped by those escapers.
Multiple chapters produce `nav` plus `chapterN` manifest items and matching spine itemrefs.

## Errors and limits

`Error` has typed variants:

- `Zip(zip.Error)` / `Xml(xml.Error)` wrap underlying failures.
- `InvalidMimetype` — `mimetype` entry is missing, not the first stored entry, or its bytes are
  not exactly `application/epub+zip`.
- `MissingRootfile` — container XML has no usable `rootfile full-path`.
- `InvalidPath` — a percent-encoded rootfile or manifest href is malformed or non-UTF-8 after
  decoding; any rootfile, manifest href or resource path is empty, absolute,
  Windows-volume-prefixed, contains NUL or backslash bytes, traverses past the container root
  (`.`, `..`, `../` after normalization), or exceeds the path byte caps. `read_resource` takes
  already-decoded paths, so literal `%` characters are matched verbatim rather than decoded.
- `DuplicateManifestId`, `MissingManifestItem` — OPF identity/reference validation.
- `DuplicateSpinePath` — two XHTML spine items resolve to the same archive path (for example
  `Text/ch1.xhtml` and `Text/./ch1.xhtml`).
- `EmptySpine` — an EPUB with no linear spine entries or an `encode` call with no chapters.
- `TooManyManifestItems`, `TooManySpineItems`, `SpineTooLarge`, `MetadataTooLarge`,
  `ManifestPathTooLarge` — configurable bounds.
- Missing container, OPF or chapter entries surface as `Error.Zip` (`Missing`).

`Options` defaults match `pkg/zip` defaults, with additional package and spine bounds:

| Field | Default | Bound |
|---|---|---|
| `max_entries` | 16,384 | ZIP central-directory entries |
| `max_archive_bytes` | 256 MiB | input archive size |
| `max_entry_bytes` | 64 MiB | one declared entry size |
| `max_inflated_bytes` | 128 MiB | declared aggregate entry size |
| `max_inflate_bytes` | 64 MiB | one entry's decoded output |
| `max_manifest_items` | 16,384 | OPF manifest item count |
| `max_spine_items` | 16,384 | linear OPF spine item count |
| `max_spine_bytes` | 128 MiB | aggregate decoded XHTML spine bytes |
| `max_metadata_bytes` | 1 MiB | cumulative decoded metadata text |
| `max_manifest_path_bytes` | 4 MiB | cumulative manifest path resolution work |

Every ZIP entry decode still verifies declared size and CRC-32. XML scanning is bounded by
`pkg/xml`'s scanner limits and the archive entry limits.

## Limitations

- Reads EPUB 2/3 container structure and spine XHTML bytes only; it does not parse HTML/DOM,
  CSS, media types beyond XHTML media filtering, encryption/DRM, signatures, fixed-layout
  metadata, NCX navigation, media overlays or encryption.xml obfuscation.
- OPF metadata exposes the seven standard Dublin Core fields above; `dc:contributor`,
  `dc:subject`, `dc:rights`, `dc:type`, `dc:format`, `dc:source`, `dc:relation`,
  `dc:coverage`, manifest `properties` beyond its text, and EPUB 2 `meta`/`guide` fields are
  not interpreted.
- The writer always produces a fresh minimal EPUB 3 package with `OEBPS/` layout, one nav
  document and sequential `chapterN.xhtml` names; it does not preserve existing container
  layout, styles, cover images, fonts or media.
- Archive paths are matched exactly as ZIP names, as OCF 3.3 requires case-sensitive file names;
  percent-decoding of rootfile and manifest href paths is performed (`read_resource` takes an
  already-decoded path), and case folding is not.
- If `container.xml` is missing, malformed or has no usable rootfile, reading fails instead of
  scanning the archive for another `.opf` entry.

## Verification

`pkg/epub/epub_tests.blood` covers deterministic single-chapter output, multi-chapter escaping
and roundtrip with all Dublin Core fields, container rootfile selection, EPUB 2/3 OPF metadata,
percent-decoded hrefs and binary resource reads, decoded-path `read_resource` without re-decoding
(`%25`, `%2520`, literal `%2e%2e`), POSIX path normalization, 65,535/196,605 path length caps,
traversal/NUL/backslash/Windows-prefix/invalid-escape rejection, BOM and prefixed package tags,
spine ordering and path resolution, shared spine references, non-XHTML-only spines,
malformed/missing container and OPF cases, error variants and configurable limits. Run
`blood test pkg/epub/epub_tests.blood`.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="epub-Book"><a class="ref-name" href="#epub-Book">epub.Book</a><a class="ref-of" href="#of-epub-Book">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/epub/epub.blood#L105" target="_blank" rel="noopener" title="epub.Book on GitHub">pkg/epub/epub.blood ↗</a></div>

```blood sig
pub struct epub.Book
```

A parsed EPUB container. Owns the ZIP archive, decoded package description and validated
spine chapter bytes; construct with `Book.open`.

<div class="ref-members" id="of-epub-Book">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="epub-Book-chapters" data-of="epub.Book"><a class="ref-name" href="#epub-Book-chapters">epub.Book.chapters</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/epub/epub.blood#L171" target="_blank" rel="noopener" title="epub.Book.chapters on GitHub">pkg/epub/epub.blood ↗</a></div>

```blood sig
pub fn epub.Book.chapters(book: Book) -> [Chapter] from { book }
```

XHTML spine chapters in spine order, each carrying its validated bytes.

<div class="ref-item" id="epub-Book-manifest" data-of="epub.Book"><a class="ref-name" href="#epub-Book-manifest">epub.Book.manifest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/epub/epub.blood#L168" target="_blank" rel="noopener" title="epub.Book.manifest on GitHub">pkg/epub/epub.blood ↗</a></div>

```blood sig
pub fn epub.Book.manifest(book: Book) -> [ManifestItem] from { book }
```

Manifest items in OPF document order.

<div class="ref-item" id="epub-Book-metadata" data-of="epub.Book"><a class="ref-name" href="#epub-Book-metadata">epub.Book.metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/epub/epub.blood#L165" target="_blank" rel="noopener" title="epub.Book.metadata on GitHub">pkg/epub/epub.blood ↗</a></div>

```blood sig
pub fn epub.Book.metadata(book: Book) -> view Metadata from { book }
```

Package metadata borrowed from the book.

<div class="ref-item" id="epub-Book-open" data-of="epub.Book"><a class="ref-name" href="#epub-Book-open">epub.Book.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/epub/epub.blood#L117" target="_blank" rel="noopener" title="epub.Book.open on GitHub">pkg/epub/epub.blood ↗</a></div>

```blood sig
pub fn epub.Book.open(data: [u8], options: Options = Options {}) -> Book fails { Error }
```

Open an EPUB archive with optional limits (defaults from `Options`). Validates the
container mimetype, rootfile, OPF metadata/manifest/spine and every linear XHTML spine
chapter in spine order.

<div class="ref-item" id="epub-Book-package_path" data-of="epub.Book"><a class="ref-name" href="#epub-Book-package_path">epub.Book.package_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/epub/epub.blood#L174" target="_blank" rel="noopener" title="epub.Book.package_path on GitHub">pkg/epub/epub.blood ↗</a></div>

```blood sig
pub fn epub.Book.package_path(book: Book) -> view str from { book }
```

The archive path of the OPF package document, borrowed from the book.

<div class="ref-item" id="epub-Book-read_resource" data-of="epub.Book"><a class="ref-name" href="#epub-Book-read_resource">epub.Book.read_resource</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/epub/epub.blood#L182" target="_blank" rel="noopener" title="epub.Book.read_resource on GitHub">pkg/epub/epub.blood ↗</a></div>

```blood sig
pub fn epub.Book.read_resource(book: Book, path: str) -> Vec<u8> fails { Error }
```

Read verified uncompressed bytes for an already-decoded container-root-relative archive path
under the book's limits. Pass `ManifestItem.path` or `Chapter.path` directly: the path is
normalized with POSIX rules but not percent-decoded or query/fragment-stripped. Empty,
absolute, Windows-volume-prefixed, backslash- or NUL-containing, traversal and overlong
(> 65,535 byte) paths fail `Error.InvalidPath`; missing entries surface as `Error.Zip`
(`zip.Error.Missing`).

</div>

<div class="ref-item" id="epub-Chapter"><a class="ref-name" href="#epub-Chapter">epub.Chapter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/epub/epub.blood#L95" target="_blank" rel="noopener" title="epub.Chapter on GitHub">pkg/epub/epub.blood ↗</a></div>

```blood sig
pub struct epub.Chapter { id: str, href: str, media_type: str, path: str, bytes: std.Vec<u8> }
```

One XHTML spine chapter in spine order with its validated uncompressed bytes. `path` is the
resolved container-root-relative ZIP entry path from the manifest item.

<div class="ref-item" id="epub-Chapter-Input"><a class="ref-name" href="#epub-Chapter-Input">epub.Chapter.Input</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/epub/epub.blood#L196" target="_blank" rel="noopener" title="epub.Chapter.Input on GitHub">pkg/epub/epub.blood ↗</a></div>

```blood sig
pub struct epub.Chapter.Input { title: view str, xhtml: [u8] }
```

Caller-supplied borrowed XHTML chapter for `encode`. `title` labels the navigation entry;
`xhtml` is emitted verbatim as `OEBPS/chapterN.xhtml`. Both fields are borrowed views: keep
the title and XHTML backing buffers alive for the duration of `encode`, and bind views to
locals before pushing into a growable `Vec<Chapter.Input>`.

<div class="ref-item" id="epub-ManifestItem"><a class="ref-name" href="#epub-ManifestItem">epub.ManifestItem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/epub/epub.blood#L85" target="_blank" rel="noopener" title="epub.ManifestItem on GitHub">pkg/epub/epub.blood ↗</a></div>

```blood sig
pub struct epub.ManifestItem { id: str, href: str, media_type: str, path: str, properties: str }
```

One OPF manifest item. `href` keeps the raw attribute value (including any unencoded query or
fragment); `path` is the percent-decoded href (query/fragment stripped, resolved against the
OPF package directory and normalized) as a container-root-relative ZIP entry path, for example
`OEBPS/Text/ch1.xhtml`.

<div class="ref-item" id="epub-Metadata"><a class="ref-name" href="#epub-Metadata">epub.Metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/epub/epub.blood#L71" target="_blank" rel="noopener" title="epub.Metadata on GitHub">pkg/epub/epub.blood ↗</a></div>

```blood sig
pub struct epub.Metadata { identifier: str, title: str, language: str, creators: std.Vec<str>, publisher: str, date: str, description: str }
```

Dublin Core metadata exposed by the package. `Metadata {}` supplies deterministic defaults
for the required fields (`identifier`, `title`, `language`) and empty optional fields.
Repeated `dc:creator` values are appended in document order; each remaining scalar field
keeps its first non-empty decoded value (empty or whitespace-only elements are ignored), so a
main `dc:title` is not replaced by a later subtitle.

<div class="ref-item" id="epub-Options"><a class="ref-name" href="#epub-Options">epub.Options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/epub/epub.blood#L34" target="_blank" rel="noopener" title="epub.Options on GitHub">pkg/epub/epub.blood ↗</a></div>

```blood sig
pub struct epub.Options { max_entries: u64, max_archive_bytes: u64, max_entry_bytes: u64, max_inflated_bytes: u64, max_inflate_bytes: u64, max_manifest_items: u64, max_spine_items: u64, max_spine_bytes: u64, max_metadata_bytes: u64, max_manifest_path_bytes: u64 }
```

Reader policy. ZIP fields bound the underlying archive/entry work; the remaining fields
bound OPF package structure, cumulative decoded metadata text, cumulative manifest path
resolution work, and the aggregate bytes of XHTML spine chapters. Defaults match `pkg/zip`'s
defaults, with additional package and spine bounds.


## Enums

<div class="ref-item" id="epub-Error"><a class="ref-name" href="#epub-Error">epub.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/epub/epub.blood#L49" target="_blank" rel="noopener" title="epub.Error on GitHub">pkg/epub/epub.blood ↗</a></div>

```blood sig
pub enum epub.Error { Zip (zip.Error), Xml (xml.Error), InvalidMimetype, MissingRootfile, InvalidPath, DuplicateManifestId, TooManyManifestItems, TooManySpineItems, EmptySpine, MissingManifestItem, DuplicateSpinePath, SpineTooLarge, MetadataTooLarge, ManifestPathTooLarge }
```

Why an EPUB container or package was refused.


## Functions

<div class="ref-item" id="epub-encode"><a class="ref-name" href="#epub-encode">epub.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/epub/epub.blood#L207" target="_blank" rel="noopener" title="epub.encode on GitHub">pkg/epub/epub.blood ↗</a></div>

```blood sig
pub fn epub.encode(metadata: Metadata, chapters: [Chapter.Input]) -> Vec<u8> fails { Error }
```

Write a deterministic EPUB 3 archive from metadata and ordered borrowed XHTML chapters.
Emits `mimetype` first (stored), then `META-INF/container.xml`, `OEBPS/content.opf`,
`OEBPS/nav.xhtml` and `OEBPS/chapter1.xhtml` .. (deflated), in that order. Non-empty creator,
publisher, date and description fields are emitted as XML-escaped `dc:*` metadata. The four
fixed entries reserve room under `zip.DEFAULT_MAX_ENTRIES`, so at most that many minus four
chapters are accepted.


## Constants

<div class="ref-item" id="epub-CONTAINER_PATH"><a class="ref-name" href="#epub-CONTAINER_PATH">epub.CONTAINER_PATH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/epub/epub.blood#L17" target="_blank" rel="noopener" title="epub.CONTAINER_PATH on GitHub">pkg/epub/epub.blood ↗</a></div>

```blood sig
pub const epub.CONTAINER_PATH: str
```

Standard EPUB container manifest path.

<div class="ref-item" id="epub-MIMETYPE"><a class="ref-name" href="#epub-MIMETYPE">epub.MIMETYPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/epub/epub.blood#L15" target="_blank" rel="noopener" title="epub.MIMETYPE on GitHub">pkg/epub/epub.blood ↗</a></div>

```blood sig
pub const epub.MIMETYPE: str
```

Required EPUB container media type.


## Trait implementations

<p class="ref-impls"><code id="epub-Eq_for_Error">Eq for epub.Error</code> <code id="epub-Eq_for_MetaField">Eq for epub.MetaField</code> <code id="epub-Eq_for_Options">Eq for epub.Options</code> <code id="epub-Show_for_Error">Show for epub.Error</code> <code id="epub-Show_for_Options">Show for epub.Options</code></p>


## Files

| File | Items |
|---|---|
| [pkg/epub/epub.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/epub/epub.blood) | 16 |
