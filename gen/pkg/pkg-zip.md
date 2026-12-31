---
title: zip
description: ZIP archives. 28 public items.
---

```sh
blood pkg add zip
```

This page has the README from [pkg/zip](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/zip) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood bounded ZIP container reader and deterministic writer (`caps: []`). It uses
`std.compress.deflate` for raw DEFLATE (method 8), `std.compress.deflate.deflate` for writing,
and `std.hash.crc32` for integrity. OPC relationships, content types and app editing policy stay
outside this package.

## API

```blood show
let opts = zip.Options.default()
let archive = zip.Archive.from_bytes_with(raw, opts)?
let xml = archive.bytes("word/document.xml", opts)?

let out = zip.Archive.new()
out.put("docProps/core.xml", plain, .Deflated)?
out.put("word/media/image1.png", png, .Stored)?
let wire = zip.Archive.to_bytes(out)
```

- `Archive.from_bytes(data)` parses with `Options.default()`.
- `Archive.from_bytes_with(data, opts)` validates every header and bounds eagerly. Entry payloads
  are not inflated or checked until `bytes` / `bytes_at` decodes them, except when resolving an
  ambiguous classic fallback behind a `PK\x06\x07` signature against an earlier empty EOCD, which
  verifies only the covering entry payload(s) within the caller's `opts` budgets.
- `Archive.bytes(archive, path, opts)` and `Archive.bytes_at(archive, index, opts)` return
  verified uncompressed bytes (length and CRC-32 checked). Names are stored, returned, and matched
  verbatim; `Options.validate_paths` (default `true`) rejects unsafe paths and Unix symlinks on
  read, while case fold and slash normalization remain caller policy (see
  [Supported and refused forms](#supported-and-refused-forms)).
- `Archive.entries(archive)` returns borrowed entry metadata in central-directory order, including
  `version_made_by`, `external_attrs` and `raw_compressed` (the exact stored/deflated payload bytes)
  for lossless rewriting.
- `Archive.into_entries(move archive)` consumes the archive and moves its entries out as an owned
  `Vec<Entry>` in central-directory order without cloning names or compressed payloads; the
  lookup index is dropped.
- `Archive.put(mut archive, path, plain, method)` adds or replaces an entry deterministically;
  `Archive.put_entry(mut archive, move entry)` inserts or replaces caller-supplied precompressed
  data from an owned `Entry` (explicit method, CRC-32, uncompressed size and `raw_compressed`) without
  inflating or copying the payload. The caller guarantees those fields describe the same plain
  bytes; insertion validates only the name (non-empty, NUL-free, at most 65,535 bytes) in
  O(path length) and O(1) shape (stored payload length equals declared size, exact DEFLATE ratio
  bound), never scans the compressed payload, and trusts the caller-supplied metadata. Extraction
  still verifies size and CRC-32.
  `Archive.remove(mut archive, path)` removes by exact name. `Archive.find` looks up an exact name.
- `Archive.to_bytes(archive)` writes a deterministic archive: entry order, fixed UTF-8 flag,
  fixed DOS timestamp, canonical headers, preserved `version_made_by` (leaving it at `0` writes
  the entry's version-needed, `20` or `45` for ZIP64) and `external_attrs`, untouched compressed
  bytes for existing entries, and ZIP64 records when count, central-directory size or offset
  requires them.

## Limits

All five limits are fields of [Options](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood) and can be lowered (or raised deliberately) per
call:

| Field | Default | Bounds |
|---|---|---|
| `max_entries` | 16,384 | central-directory entry count before any entry is read (ambiguous empty-EOCD vs classic fallback resolution still checks the bounded `< 65,535`-entry directory before failing) |
| `max_archive_bytes` | 256 MiB | input archive byte length before scanning for EOCD |
| `max_entry_bytes` | 64 MiB | one entry's declared uncompressed size |
| `max_inflated_bytes` | 128 MiB | sum of declared uncompressed sizes across all entries |
| `max_inflate_bytes` | 64 MiB | actual output cap for one entry decode |
| `validate_paths` | `true` | rejects `..` segments, leading `/`, `\`, `X:` drive prefixes on any segment, and Unix/Darwin `S_IFLNK` entries on read |

One entry decode is capped at `max_inflate_bytes` (and for DEFLATE, the smaller of the entry's
declared size and `max_inflate_bytes`), so an entry whose output exceeds either is refused with
`InflatedTooLarge`. A declaration impossible for
the compressed byte length (ratio past 1032:1) is refused before inflating. Because every decoded
entry must match its declared size, the aggregate declaration also bounds actual total output.

## Supported and refused forms

Supported: stored (0) and raw DEFLATE (8); single-disk archives; ZIP64 end/locator records and
central/local ZIP64 extra fields; data descriptors (bit 3 must match in both local and central
headers per APPNOTE 4.4.4; the local header's CRC-32 and sizes are zero or repeat the central
directory values, with Zip64 sentinels resolved from the local extra
field); archive comments; trailing zero (`0x00`) padding after the archive comment (such as piped
`tar --format=zip` output, still counted toward `max_archive_bytes`); unknown extra fields
(ignored unless central fields require ZIP64); UTF-8 entry names without NUL bytes. When an input
ends in `0x00`, exact-EOF primary EOCD candidates (exact, non-empty ZIP64 fallback, and
coincidental-locator classic fallback) resolve first under the usual same-EOF precedence, so
unpadded archives (including `comment_len == 0` and NUL-terminated comments) keep their result.
Only when none ends at exact EOF does the reader fall back to primary candidates ending strictly
before EOF in the trailing-zero region, resolving a single shared end offset with the same
precedence (so a padded primary candidate such as a padded exact EOCD beats an exact-EOF empty
fallback or split-archive EOCD); with no primary candidate anywhere, exact-EOF split and
empty-fallback candidates resolve before padded ones.

Refused explicitly instead of being misparsed:

- Encryption flags (bit 0, strong encryption bit 6, central-directory encryption bit 13):
  `Unsupported { feature: Encrypted }`.
- Enhanced DEFLATE (bit 4), compressed patched data (bit 5) and any unknown flag bit:
  `Unsupported { feature: EnhancedDeflate | PatchedData | UnsupportedFlags { bits } }`.
- Split or multi-disk archives and non-zero disk numbers: `Unsupported { feature: SplitArchive }`.
- Compression methods other than 0 and 8: `Unsupported { feature: CompressionMethod { method } }`.
- Names that are empty, contain a NUL byte, are longer than 65,535 bytes, or not valid UTF-8
  (raw CP437 names are not decoded): `InvalidName`; duplicate names on read: `DuplicateEntry`.
  With `Options.validate_paths = true` (the default), `..` segments, leading `/` (absolute paths),
  backslashes, and Windows `X:` drive prefixes on any segment (including `./C:/...`) are also
  refused with `InvalidName`, and Unix/Darwin symlink entries (`version_made_by` host OS 3 or 19,
  `S_IFLNK`) are refused with
  `Unsupported { feature: Symlink }`. Pass `Options { validate_paths: false }` for raw inspection
  or lossless rewriting; callers extracting to a filesystem should still confine paths to the
  destination directory.
- Overlapping local-header/payload regions: `Overlap`; inconsistent headers (including a local
  header CRC-32 or size that disagrees with the central directory), a gap between the central
  directory and EOCD, trailing directory bytes, non-zero trailing bytes after the EOCD comment,
  competing padded primary EOCD candidates (exact, non-empty ZIP64 fallback, or coincidental-locator
  classic fallback) at distinct end offsets in the trailing-zero region when no primary candidate
  ends at exact EOF, trailing compressed bytes inside a deflated stream, or missing EOCD:
  `Malformed`; buffers too short for the EOCD: `Truncated`.
- Payload length or CRC-32 mismatch on access: `SizeMismatch`, `CrcMismatch`.

Foreign local/central metadata (timestamps, internal attributes, extra fields, comments) is not
preserved by `to_bytes`; entry order, names, methods, CRC-32, declared sizes, `version_made_by`,
`external_attrs` and exact compressed payload bytes are preserved, so rewriting an unchanged archive
read back from `to_bytes` is byte-identical (with `version_made_by == 0` serialized as version-needed
`20` or `45`). Header comments, archive comments and data-descriptor records are removed on
rewrite.

## Verification

`pkg/zip/zip_tests.blood` covers deterministic stored/deflated roundtrips, untouched compressed
bytes, consuming `into_entries` and precompressed `put_entry` insertion/replacement (including
shape refusal and CRC verification on access), a ZIP64 + data-descriptor +
archive-comment fixture, malformed/truncated/local header/overlap cases, unsupported
flags/methods/split archives, every configurable budget, and a real Office-like archive produced
by Info-ZIP 3.0 (`pkg/zip/testdata/office-like.zip`) whose contents, methods, CRCs, raw compressed
bytes and deterministic rewrite are always checked built-in. When `unzip` is found on `PATH` via
`std.sys.which("unzip", BinaryOnly)`, the original and rewritten fixtures, the precompressed
`put_entry` output and the 65,535-entry ZIP64 archive are also checked by `unzip -t`; hosts
without `unzip` skip only that external subprocess, and a present but failing `unzip` fails the
test.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="zip-Archive"><a class="ref-name" href="#zip-Archive">zip.Archive</a><a class="ref-of" href="#of-zip-Archive">14 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L140" target="_blank" rel="noopener" title="zip.Archive on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub struct zip.Archive
```

A parsed or constructed ZIP archive in central-directory order.

<div class="ref-members" id="of-zip-Archive">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="zip-Archive-bytes" data-of="zip.Archive"><a class="ref-name" href="#zip-Archive-bytes">zip.Archive.bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L379" target="_blank" rel="noopener" title="zip.Archive.bytes on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub fn zip.Archive.bytes(archive: Archive, path: str, opts: Options) -> Vec<u8> fails { Error }
```

Decode the exact-name entry `path` into its verified uncompressed bytes.

<div class="ref-item" id="zip-Archive-bytes_at" data-of="zip.Archive"><a class="ref-name" href="#zip-Archive-bytes_at">zip.Archive.bytes_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L373" target="_blank" rel="noopener" title="zip.Archive.bytes_at on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub fn zip.Archive.bytes_at(archive: Archive, index: u64, opts: Options) -> Vec<u8> fails { Error }
```

Decode entry `index` into its verified uncompressed bytes.

<div class="ref-item" id="zip-Archive-bytes_at_into" data-of="zip.Archive"><a class="ref-name" href="#zip-Archive-bytes_at_into">zip.Archive.bytes_at_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L386" target="_blank" rel="noopener" title="zip.Archive.bytes_at_into on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub fn zip.Archive.bytes_at_into(archive: Archive, index: u64, options: Options, mut scratch: DecodeScratch, mut out: Vec<u8>) -> u64 fails { Error }
```

Decode entry `index` onto the end of `out`, reusing `scratch` and `out`'s allocation, and
return the bytes appended. On failure `out` is truncated back to its prior length.

<div class="ref-item" id="zip-Archive-bytes_into" data-of="zip.Archive"><a class="ref-name" href="#zip-Archive-bytes_into">zip.Archive.bytes_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L393" target="_blank" rel="noopener" title="zip.Archive.bytes_into on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub fn zip.Archive.bytes_into(archive: Archive, path: str, options: Options, mut scratch: DecodeScratch, mut out: Vec<u8>) -> u64 fails { Error }
```

Decode the exact-name entry `path` onto the end of `out`, reusing `scratch` and `out`'s
allocation, and return the bytes appended. On failure `out` is truncated back to its prior length.

<div class="ref-item" id="zip-Archive-entries" data-of="zip.Archive"><a class="ref-name" href="#zip-Archive-entries">zip.Archive.entries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L158" target="_blank" rel="noopener" title="zip.Archive.entries on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub fn zip.Archive.entries(archive: Archive) -> [Entry]
```

Entry metadata and raw compressed bytes in central-directory order.

<div class="ref-item" id="zip-Archive-find" data-of="zip.Archive"><a class="ref-name" href="#zip-Archive-find">zip.Archive.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L172" target="_blank" rel="noopener" title="zip.Archive.find on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub fn zip.Archive.find(archive: Archive, path: str) -> Option<u64>
```

The entry index with this exact name, or `.None`. Name normalization (case folding and
separator rewriting) belongs to callers such as OPC.

<div class="ref-item" id="zip-Archive-from_bytes" data-of="zip.Archive"><a class="ref-name" href="#zip-Archive-from_bytes">zip.Archive.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L181" target="_blank" rel="noopener" title="zip.Archive.from_bytes on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub fn zip.Archive.from_bytes(data: [u8]) -> Archive fails { Error }
```

Parse one complete ZIP archive with the default `Options`.

<div class="ref-item" id="zip-Archive-from_bytes_with" data-of="zip.Archive"><a class="ref-name" href="#zip-Archive-from_bytes_with">zip.Archive.from_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L190" target="_blank" rel="noopener" title="zip.Archive.from_bytes_with on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub fn zip.Archive.from_bytes_with(data: [u8], opts: Options) -> Archive fails { Error }
```

Parse one complete single-disk ZIP archive. Every header and bounds check runs before any
payload is decoded; payload checksums and sizes are verified by `Archive.bytes_at`,
except when resolving an ambiguous classic ZIP64-locator fallback against an earlier empty
EOCD, which verifies only the covering entry payload(s) within `opts` budgets.

<div class="ref-item" id="zip-Archive-into_entries" data-of="zip.Archive"><a class="ref-name" href="#zip-Archive-into_entries">zip.Archive.into_entries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L164" target="_blank" rel="noopener" title="zip.Archive.into_entries on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub fn zip.Archive.into_entries(move archive: Archive) -> Vec<Entry>
```

Consume the archive and move its entries out in central-directory order without cloning names
or compressed payloads. The lookup index is dropped.

<div class="ref-item" id="zip-Archive-new" data-of="zip.Archive"><a class="ref-name" href="#zip-Archive-new">zip.Archive.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L148" target="_blank" rel="noopener" title="zip.Archive.new on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub fn zip.Archive.new() -> Archive
```

An empty archive with no entries.

<div class="ref-item" id="zip-Archive-put" data-of="zip.Archive"><a class="ref-name" href="#zip-Archive-put">zip.Archive.put</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L468" target="_blank" rel="noopener" title="zip.Archive.put on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub fn zip.Archive.put(mut archive: Archive, path: str, plain: [u8], method: Method) -> () fails { Error }
```

Add or replace `path` from plain bytes. Existing unrelated entries keep their exact compressed
payloads; replacing or adding an entry uses `method` deterministically.

<div class="ref-item" id="zip-Archive-put_entry" data-of="zip.Archive"><a class="ref-name" href="#zip-Archive-put_entry">zip.Archive.put_entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L461" target="_blank" rel="noopener" title="zip.Archive.put_entry on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub fn zip.Archive.put_entry(mut archive: Archive, move entry: Entry) -> () fails { Error }
```

Add or replace an entry from caller-supplied precompressed bytes. `entry.path` selects the
exact name: a replacement keeps its central-directory position and untouched entries keep their
raw payloads, while a new name appends. The caller guarantees `crc32`, `uncompressed_size` and
`raw_compressed` describe the same plain data for `method`; insertion validates only the name in
O(path length) and O(1) shape (stored length equality, exact DEFLATE ratio bound), never scans
`raw_compressed`, and trusts the caller-supplied metadata. `Archive.bytes` /
`Archive.bytes_at` still verify size and CRC-32 on access.

<div class="ref-item" id="zip-Archive-remove" data-of="zip.Archive"><a class="ref-name" href="#zip-Archive-remove">zip.Archive.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L496" target="_blank" rel="noopener" title="zip.Archive.remove on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub fn zip.Archive.remove(mut archive: Archive, path: str) -> bool
```

Remove the exact-name entry `path`, keeping remaining entries in order.

<div class="ref-item" id="zip-Archive-to_bytes" data-of="zip.Archive"><a class="ref-name" href="#zip-Archive-to_bytes">zip.Archive.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L626" target="_blank" rel="noopener" title="zip.Archive.to_bytes on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub fn zip.Archive.to_bytes(archive: Archive) -> Vec<u8>
```

Serialize the archive deterministically: fixed UTF-8 flag, fixed DOS timestamp, central-
directory order, preserved `version_made_by` (`0` emits version-needed) and `external_attrs`,
and exact stored raw compressed payloads. ZIP64 records are emitted when the count,
central-directory size or offset needs them.

</div>

<div class="ref-item" id="zip-DecodeScratch"><a class="ref-name" href="#zip-DecodeScratch">zip.DecodeScratch</a><a class="ref-of" href="#of-zip-DecodeScratch">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L130" target="_blank" rel="noopener" title="zip.DecodeScratch on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub struct zip.DecodeScratch
```

Reusable decode tables for `Archive.bytes_into` and `Archive.bytes_at_into`.
Allocates lazily on the first inflated entry and keeps its backing storage across calls.

<div class="ref-members" id="of-zip-DecodeScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="zip-DecodeScratch-new" data-of="zip.DecodeScratch"><a class="ref-name" href="#zip-DecodeScratch-new">zip.DecodeScratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L135" target="_blank" rel="noopener" title="zip.DecodeScratch.new on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub fn zip.DecodeScratch.new() -> DecodeScratch
```

Create an empty reusable decode scratch workspace.

</div>

<div class="ref-item" id="zip-Entry"><a class="ref-name" href="#zip-Entry">zip.Entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L109" target="_blank" rel="noopener" title="zip.Entry on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub struct zip.Entry { path: str, method: Method, crc32: u32, uncompressed_size: u64, raw_compressed: std.Vec<u8>, version_made_by: u16, external_attrs: u32 }
```

One central-directory entry, including its exact compressed payload and creator/attribute
fields for lossless rewriting. Leaving `version_made_by` at `0` tells `Archive.to_bytes` to
emit the entry's version-needed (`20`, or `45` when ZIP64 is used).

<div class="ref-item" id="zip-Options"><a class="ref-name" href="#zip-Options">zip.Options</a><a class="ref-of" href="#of-zip-Options">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L91" target="_blank" rel="noopener" title="zip.Options on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub struct zip.Options { max_entries: u64, max_archive_bytes: u64, max_entry_bytes: u64, max_inflated_bytes: u64, max_inflate_bytes: u64, validate_paths: bool }
```

Per-call reader policy. `max_entries` and `max_archive_bytes` bound the directory walk;
`max_entry_bytes` bounds one declared entry; `max_inflated_bytes` bounds the declared
aggregate across the archive; `max_inflate_bytes` bounds the actual output of one decode.

- `validate_paths: bool`: Rejects `..` segments, leading `/`, backslashes, Windows drive prefixes (`X:`) on any segment, and Unix/Darwin symlink entries (`version_made_by` host OS 3 or 19, `S_IFLNK`) when reading an archive. Set to `false` for raw inspection or lossless rewriting of archives containing those entries.

<div class="ref-members" id="of-zip-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="zip-Options-default" data-of="zip.Options"><a class="ref-name" href="#zip-Options-default">zip.Options.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L104" target="_blank" rel="noopener" title="zip.Options.default on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub fn zip.Options.default() -> Options
```

</div>


## Enums

<div class="ref-item" id="zip-Error"><a class="ref-name" href="#zip-Error">zip.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L59" target="_blank" rel="noopener" title="zip.Error on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub enum zip.Error { Truncated, Malformed, InvalidName { len: u64 }, DuplicateEntry, Overlap, Unsupported { feature: Feature }, TooManyEntries { count: u64, limit: u64 }, ArchiveTooLarge { size: u64, limit: u64 }, EntryTooLarge { size: u64, limit: u64 }, AggregateTooLarge { used: u64, size: u64, limit: u64 }, InflatedTooLarge { limit: u64 }, SizeMismatch, CrcMismatch, Missing }
```

Why an archive, entry or operation was refused.

<div class="ref-item" id="zip-Feature"><a class="ref-name" href="#zip-Feature">zip.Feature</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L47" target="_blank" rel="noopener" title="zip.Feature on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub enum zip.Feature { Encrypted, EnhancedDeflate, PatchedData, UnsupportedFlags { bits: u16 }, SplitArchive, CompressionMethod { method: u16 }, Symlink }
```

An unsupported ZIP feature named by `Error.Unsupported`.

<div class="ref-item" id="zip-Method"><a class="ref-name" href="#zip-Method">zip.Method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L40" target="_blank" rel="noopener" title="zip.Method on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub enum zip.Method { Stored, Deflated }
```

Compression method for one entry.


## Constants

<div class="ref-item" id="zip-DEFAULT_MAX_ARCHIVE_BYTES"><a class="ref-name" href="#zip-DEFAULT_MAX_ARCHIVE_BYTES">zip.DEFAULT_MAX_ARCHIVE_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L79" target="_blank" rel="noopener" title="zip.DEFAULT_MAX_ARCHIVE_BYTES on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub const zip.DEFAULT_MAX_ARCHIVE_BYTES: u64
```

Default ceiling on the input archive byte length.

<div class="ref-item" id="zip-DEFAULT_MAX_ENTRIES"><a class="ref-name" href="#zip-DEFAULT_MAX_ENTRIES">zip.DEFAULT_MAX_ENTRIES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L77" target="_blank" rel="noopener" title="zip.DEFAULT_MAX_ENTRIES on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub const zip.DEFAULT_MAX_ENTRIES: u64
```

Default ceiling on central-directory entries.

<div class="ref-item" id="zip-DEFAULT_MAX_ENTRY_BYTES"><a class="ref-name" href="#zip-DEFAULT_MAX_ENTRY_BYTES">zip.DEFAULT_MAX_ENTRY_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L81" target="_blank" rel="noopener" title="zip.DEFAULT_MAX_ENTRY_BYTES on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub const zip.DEFAULT_MAX_ENTRY_BYTES: u64
```

Default ceiling on one entry's declared uncompressed size.

<div class="ref-item" id="zip-DEFAULT_MAX_INFLATE_BYTES"><a class="ref-name" href="#zip-DEFAULT_MAX_INFLATE_BYTES">zip.DEFAULT_MAX_INFLATE_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L85" target="_blank" rel="noopener" title="zip.DEFAULT_MAX_INFLATE_BYTES on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub const zip.DEFAULT_MAX_INFLATE_BYTES: u64
```

Default cap on the actual output bytes of one entry decode.

<div class="ref-item" id="zip-DEFAULT_MAX_INFLATED_BYTES"><a class="ref-name" href="#zip-DEFAULT_MAX_INFLATED_BYTES">zip.DEFAULT_MAX_INFLATED_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood#L83" target="_blank" rel="noopener" title="zip.DEFAULT_MAX_INFLATED_BYTES on GitHub">pkg/zip/zip.blood ↗</a></div>

```blood sig
pub const zip.DEFAULT_MAX_INFLATED_BYTES: u64
```

Default ceiling on the sum of declared uncompressed sizes across all entries.


## Trait implementations

<p class="ref-impls"><code id="zip-Eq_for_Error">Eq for zip.Error</code> <code id="zip-Eq_for_Feature">Eq for zip.Feature</code> <code id="zip-Eq_for_Method">Eq for zip.Method</code> <code id="zip-Eq_for_Options">Eq for zip.Options</code> <code id="zip-Show_for_Error">Show for zip.Error</code> <code id="zip-Show_for_Feature">Show for zip.Feature</code> <code id="zip-Show_for_Method">Show for zip.Method</code> <code id="zip-Show_for_Options">Show for zip.Options</code></p>


## Files

| File | Items |
|---|---|
| [pkg/zip/zip.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/zip/zip.blood) | 28 |
