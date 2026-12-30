---
title: semver
description: Early. Semantic versions and version requirements. 49 public items.
---

```sh
blood pkg add semver
```

This page has the README from [pkg/semver](https://github.com/anomalyco/blood/tree/v0.0.28/pkg/semver) at v0.0.28, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Strict SemVer 2.0.0 parsing, ordering, formatting, and Cargo-dialect version requirements. Pure Blood: `caps: []`, no FFI, no `unsafe`, no dependencies beyond `std`.

## Example

```blood show
let req = semver.VersionReq.parse(">=1.2.3, <1.8.0")?
let pre = semver.Version.parse("1.2.3-alpha.1")?
let rel = semver.Version.parse("1.3.0+sha.5114f85")?
assert !req.matches(pre)
assert req.matches(rel)
assert pre.cmp_precedence(rel) == .Less
```

## API

- `Version` (`major`, `minor`, `patch`, `pre`, `build`): `Eq`, `Ord`, `Hash`, `Default`, `Show`.
- `Prerelease` (no leading `-`) and `BuildMetadata` (no leading `+`): `Eq`, `Ord`, `Hash`, `Default`, `Show`.
- `Op`: `Exact`, `Greater`, `GreaterEq`, `Less`, `LessEq`, `Tilde`, `Caret`, `Wildcard`; `Copy`, `Eq`, `Hash`, `Show`.
- `Comparator`: single partial comparator; `Eq`, `Hash`, `Show`.
- `VersionReq`: AND of `0..=32` comparators; `Eq`, `Hash`, `Default`, `Show`.
- `Error` (`kind: ErrorKind`, `position: Position`, `at: u64`): `Copy`, `Eq`, `Hash`, `Show`.

- **Parse:** `.parse`/`.parse_bytes` on `Version`, `Prerelease`, `BuildMetadata`, `Comparator`, `VersionReq`.
- **Order:** `Version.cmp_precedence(a, b)` / `Version.eq_precedence(a, b)` use SemVer 2.0.0 §11 precedence, ignoring `build`; numeric pre-release identifiers compare numerically at arbitrary length without `u64` overflow. `std.Eq`/`Ord`/`Hash` include `build`, keeping `Map`, `Set`, sorted slices consistent.
- **Format:** `Version.to_str`, `push_to`, `formatted_len`, `format_into` (caller buffer); `Comparator.to_str`/`push_to`; `VersionReq.to_str`/`push_to`; `std.Show` for all public types.
- **Match:** `VersionReq.matches(ver)`, `Comparator.matches(ver)`.

## SemVer 2.0.0

`Version.parse` requires unsigned decimal `MAJOR.MINOR.PATCH` in `0..=u64.MAX`, no leading zeros except `0`, no signs/`v`/`V` prefix/surrounding whitespace. `-PRERELEASE` is dot-separated `[0-9A-Za-z-]+`; numeric identifiers have no leading zeros and compare numerically at arbitrary length. `+BUILD` is dot-separated `[0-9A-Za-z-]+`; leading zeros allowed.

## Requirement Dialect

- `*`/`x`/`X` → `VersionReq.STAR`: matches any non-prerelease version; must be the sole comparator.
- `=`/`>`/`>=`/`<`/`<=` + `M[.m[.p[-pre]]]` → `Op.Exact`/`Greater`/`GreaterEq`/`Less`/`LessEq`: exact on listed components (and pre if `p` present); `>`/`<` strict to partial (`>1` means `major > 1`, `<2` means `major < 2`); `>=`/`<=` include equality.
- `~M`, `~M.m`, `~M.m.p[-pre]` → `Op.Tilde`: `~1.2.3` = `>=1.2.3, <1.3.0`; `~1.2` = `>=1.2.0, <1.3.0`; `~1` = `>=1.0.0, <2.0.0`.
- `^M`, `^M.m`, `^M.m.p[-pre]`, bare `M.m.p` → `Op.Caret` (default): left-most non-zero SemVer-compatible updates (`^1.2.3` → `<2.0.0`; `^0.2.3` → `<0.3.0`; `^0.0.3` → `=0.0.3`; `^0.2` → `0.2.x`; `^0` → `0.x.y`).
- `M.*`, `M.m.*`, `M.*.*` (`*`/`x`/`X`) → `Op.Wildcard`: wildcard on omitted minor/patch when no explicit operator (`=1.*` keeps `Op.Exact` with `minor = None`).

**Rules:** conjunction only, comma-separated `1..=32` comparators (`MAX_COMPARATORS`); a 33rd fails with `ErrorKind.ExcessiveComparators`. Only ASCII space around operators, commas, and requirement ends; tabs/newlines rejected. Pre-release opt-in: non-empty `pre` matches only if every comparator matches and one specifies the same `major.minor.patch` with non-empty `pre`. Comparator build metadata is allowed only with `patch`, validated, and ignored for matching/formatting. Not supported: `||`, hyphen ranges (`1.0.0 - 2.0.0`), `v`, `!=`/`==`, comma-less comparator lists.

## Allocation & Limitations

Empty `Prerelease`/`BuildMetadata` tags have no runtime construction/drop; non-empty tags up to 23 bytes stay inline in SSO `str`; `VersionReq` stores 0/1/2 compact comparators inline, spilling to `Vec` at `3..=32` and caching `has_pre: bool` for O(1) pre-release rejection. Zero heap allocation is tested for plain/SSO `Version.parse`, `Version.cmp_precedence`, `Version.format_into`, short `Version.to_str`, 0/1/2-comparator `VersionReq.parse`, and `VersionReq.matches`.

- `major`/`minor`/`patch` are `u64`; overflow fails with `ErrorKind.Overflow`; numeric pre-release identifiers are unbounded.
- Only the Cargo dialect is supported (no npm `||`/hyphen ranges or PEP 440).
- `Version` is 72 bytes (`3 * u64` + two 24-byte `Option<str>`), trading wider cache stride on dense numeric comparison/sort arrays for zero-allocation 8–23 byte pre-release/build tags and zero `unsafe`.

## API

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="semver-BuildMetadata"><a class="ref-name" href="#semver-BuildMetadata">semver.BuildMetadata</a><a class="ref-of" href="#of-semver-BuildMetadata">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/ident.blood#L50" target="_blank" rel="noopener" title="semver.BuildMetadata on GitHub">pkg/semver/ident.blood ↗</a></div>

```blood sig
pub struct semver.BuildMetadata
```

Validated SemVer 2.0.0 build metadata tag (the part after `+`, without the leading `+`).

Empty when absent (`BuildMetadata.EMPTY`). Non-empty values consist of one or more
dot-separated `[0-9A-Za-z-]+` identifiers; leading zeros are permitted.
Stored as payload-niche `Option<str>` (24 bytes): `.None` constructs and drops with zero
runtime calls, and non-empty tags up to 23 bytes stay inline in `str` SSO with zero heap
allocations.

<div class="ref-members" id="of-semver-BuildMetadata">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="semver-BuildMetadata-as_str" data-of="semver.BuildMetadata"><a class="ref-name" href="#semver-BuildMetadata-as_str">semver.BuildMetadata.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/ident.blood#L174" target="_blank" rel="noopener" title="semver.BuildMetadata.as_str on GitHub">pkg/semver/ident.blood ↗</a></div>

```blood sig
pub fn semver.BuildMetadata.as_str(b: BuildMetadata) -> view str
```

Returns the validated build metadata text without any leading `+` (`""` when empty).

<div class="ref-item" id="semver-BuildMetadata-is_empty" data-of="semver.BuildMetadata"><a class="ref-name" href="#semver-BuildMetadata-is_empty">semver.BuildMetadata.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/ident.blood#L183" target="_blank" rel="noopener" title="semver.BuildMetadata.is_empty on GitHub">pkg/semver/ident.blood ↗</a></div>

```blood sig
pub fn semver.BuildMetadata.is_empty(b: BuildMetadata) -> bool
```

Whether this build metadata tag is empty.

<div class="ref-item" id="semver-BuildMetadata-len" data-of="semver.BuildMetadata"><a class="ref-name" href="#semver-BuildMetadata-len">semver.BuildMetadata.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/ident.blood#L187" target="_blank" rel="noopener" title="semver.BuildMetadata.len on GitHub">pkg/semver/ident.blood ↗</a></div>

```blood sig
pub fn semver.BuildMetadata.len(b: BuildMetadata) -> u64
```

Byte length of the build metadata tag (0 when empty).

<div class="ref-item" id="semver-BuildMetadata-parse" data-of="semver.BuildMetadata"><a class="ref-name" href="#semver-BuildMetadata-parse">semver.BuildMetadata.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/ident.blood#L127" target="_blank" rel="noopener" title="semver.BuildMetadata.parse on GitHub">pkg/semver/ident.blood ↗</a></div>

```blood sig
pub fn semver.BuildMetadata.parse(input: str) -> BuildMetadata fails { Error }
```

Parses a `BuildMetadata` from `input`. An empty string returns `BuildMetadata.EMPTY`.

<div class="ref-item" id="semver-BuildMetadata-parse_bytes" data-of="semver.BuildMetadata"><a class="ref-name" href="#semver-BuildMetadata-parse_bytes">semver.BuildMetadata.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/ident.blood#L138" target="_blank" rel="noopener" title="semver.BuildMetadata.parse_bytes on GitHub">pkg/semver/ident.blood ↗</a></div>

```blood sig
pub fn semver.BuildMetadata.parse_bytes(bytes: [u8]) -> BuildMetadata fails { Error }
```

Parses a `BuildMetadata` from raw ASCII bytes. An empty slice returns `BuildMetadata.EMPTY`.

</div>

<div class="ref-item" id="semver-Comparator"><a class="ref-name" href="#semver-Comparator">semver.Comparator</a><a class="ref-of" href="#of-semver-Comparator">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L36" target="_blank" rel="noopener" title="semver.Comparator on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub struct semver.Comparator { op: Op, major: u64, minor: std.Option<u64>, patch: std.Option<u64>, pre: Prerelease }
```

One comparator inside a `VersionReq`, such as `>=1.2.3`, `^1.2`, `~0.4.0`, or `1.2.*`.

<div class="ref-members" id="of-semver-Comparator">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="semver-Comparator-matches" data-of="semver.Comparator"><a class="ref-name" href="#semver-Comparator-matches">semver.Comparator.matches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L551" target="_blank" rel="noopener" title="semver.Comparator.matches on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub fn semver.Comparator.matches(cmp: Comparator, ver: Version) -> bool
```

Evaluates whether `ver` satisfies this single `Comparator`, enforcing the Cargo pre-release
opt-in rule with zero clones and zero heap allocations.

<div class="ref-item" id="semver-Comparator-parse" data-of="semver.Comparator"><a class="ref-name" href="#semver-Comparator-parse">semver.Comparator.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L251" target="_blank" rel="noopener" title="semver.Comparator.parse on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub fn semver.Comparator.parse(input: str) -> Comparator fails { Error }
```

Parses a single `Comparator` from `input`.

<div class="ref-item" id="semver-Comparator-parse_bytes" data-of="semver.Comparator"><a class="ref-name" href="#semver-Comparator-parse_bytes">semver.Comparator.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L262" target="_blank" rel="noopener" title="semver.Comparator.parse_bytes on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub fn semver.Comparator.parse_bytes(bytes: [u8]) -> Comparator fails { Error }
```

Parses a single `Comparator` from raw ASCII bytes.

<div class="ref-item" id="semver-Comparator-push_to" data-of="semver.Comparator"><a class="ref-name" href="#semver-Comparator-push_to">semver.Comparator.push_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L622" target="_blank" rel="noopener" title="semver.Comparator.push_to on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub fn semver.Comparator.push_to(cmp: Comparator, mut s: str)
```

Appends the canonical textual form of `cmp` onto `s`.

<div class="ref-item" id="semver-Comparator-to_str" data-of="semver.Comparator"><a class="ref-name" href="#semver-Comparator-to_str">semver.Comparator.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L627" target="_blank" rel="noopener" title="semver.Comparator.to_str on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub fn semver.Comparator.to_str(cmp: Comparator) -> str
```

Formats `cmp` into an owned `str`.

</div>

<div class="ref-item" id="semver-Error"><a class="ref-name" href="#semver-Error">semver.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/error.blood#L35" target="_blank" rel="noopener" title="semver.Error on GitHub">pkg/semver/error.blood ↗</a></div>

```blood sig
pub struct semver.Error { kind: ErrorKind, position: Position, at: u64 }
```

Error returned when parsing a `Version`, `Prerelease`, `BuildMetadata`, `Comparator`,
or `VersionReq` fails. `at` is the 0-based byte offset in the input where failure occurred.

<div class="ref-item" id="semver-Prerelease"><a class="ref-name" href="#semver-Prerelease">semver.Prerelease</a><a class="ref-of" href="#of-semver-Prerelease">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/ident.blood#L36" target="_blank" rel="noopener" title="semver.Prerelease on GitHub">pkg/semver/ident.blood ↗</a></div>

```blood sig
pub struct semver.Prerelease
```

Validated SemVer 2.0.0 pre-release tag (the part after `-`, without the leading `-`).

Empty for a normal release (`Prerelease.EMPTY`). Non-empty values consist of one or more
dot-separated `[0-9A-Za-z-]+` identifiers where purely numeric identifiers have no leading zero.
Stored as payload-niche `Option<str>` (24 bytes): `.None` constructs and drops with zero
runtime calls, and non-empty tags up to 23 bytes stay inline in `str` SSO with zero heap
allocations.

<div class="ref-members" id="of-semver-Prerelease">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="semver-Prerelease-as_str" data-of="semver.Prerelease"><a class="ref-name" href="#semver-Prerelease-as_str">semver.Prerelease.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/ident.blood#L152" target="_blank" rel="noopener" title="semver.Prerelease.as_str on GitHub">pkg/semver/ident.blood ↗</a></div>

```blood sig
pub fn semver.Prerelease.as_str(p: Prerelease) -> view str
```

Returns the validated pre-release text without any leading `-` (`""` when empty).

<div class="ref-item" id="semver-Prerelease-is_empty" data-of="semver.Prerelease"><a class="ref-name" href="#semver-Prerelease-is_empty">semver.Prerelease.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/ident.blood#L161" target="_blank" rel="noopener" title="semver.Prerelease.is_empty on GitHub">pkg/semver/ident.blood ↗</a></div>

```blood sig
pub fn semver.Prerelease.is_empty(p: Prerelease) -> bool
```

Whether this pre-release tag is empty (normal release).

<div class="ref-item" id="semver-Prerelease-len" data-of="semver.Prerelease"><a class="ref-name" href="#semver-Prerelease-len">semver.Prerelease.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/ident.blood#L165" target="_blank" rel="noopener" title="semver.Prerelease.len on GitHub">pkg/semver/ident.blood ↗</a></div>

```blood sig
pub fn semver.Prerelease.len(p: Prerelease) -> u64
```

Byte length of the pre-release tag (0 when empty).

<div class="ref-item" id="semver-Prerelease-parse" data-of="semver.Prerelease"><a class="ref-name" href="#semver-Prerelease-parse">semver.Prerelease.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/ident.blood#L103" target="_blank" rel="noopener" title="semver.Prerelease.parse on GitHub">pkg/semver/ident.blood ↗</a></div>

```blood sig
pub fn semver.Prerelease.parse(input: str) -> Prerelease fails { Error }
```

Parses a `Prerelease` from `input`. An empty string returns `Prerelease.EMPTY`.

<div class="ref-item" id="semver-Prerelease-parse_bytes" data-of="semver.Prerelease"><a class="ref-name" href="#semver-Prerelease-parse_bytes">semver.Prerelease.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/ident.blood#L114" target="_blank" rel="noopener" title="semver.Prerelease.parse_bytes on GitHub">pkg/semver/ident.blood ↗</a></div>

```blood sig
pub fn semver.Prerelease.parse_bytes(bytes: [u8]) -> Prerelease fails { Error }
```

Parses a `Prerelease` from raw ASCII bytes. An empty slice returns `Prerelease.EMPTY`.

</div>

<div class="ref-item" id="semver-Version"><a class="ref-name" href="#semver-Version">semver.Version</a><a class="ref-of" href="#of-semver-Version">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/version.blood#L13" target="_blank" rel="noopener" title="semver.Version on GitHub">pkg/semver/version.blood ↗</a></div>

```blood sig
pub struct semver.Version { major: u64, minor: u64, patch: u64, pre: Prerelease, build: BuildMetadata }
```

A strict Semantic Versioning 2.0.0 version (`major.minor.patch[-pre][+build]`).

Every possible `Version` value is valid: `major`, `minor`, and `patch` span `0..=u64.MAX`,
while `pre` (`Prerelease`) and `build` (`BuildMetadata`) enforce their own syntax invariants.

- `Version.cmp_precedence` / `Version.eq_precedence` implement SemVer 2.0.0 §11 precedence,
  ignoring `build`.
- `std.Eq`, `std.Ord`, and `std.Hash` include `build` so equality, total ordering, and hashing
  remain mutually consistent in `Map`, `Set`, and sorted collections (matching Rust `semver`).

<div class="ref-members" id="of-semver-Version">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="semver-Version-cmp_precedence" data-of="semver.Version"><a class="ref-name" href="#semver-Version-cmp_precedence">semver.Version.cmp_precedence</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/version.blood#L219" target="_blank" rel="noopener" title="semver.Version.cmp_precedence on GitHub">pkg/semver/version.blood ↗</a></div>

```blood sig
pub fn semver.Version.cmp_precedence(a: Version, b: Version) -> Ordering
```

Compares `a` and `b` according to SemVer 2.0.0 §11 precedence, ignoring `build` metadata.

<div class="ref-item" id="semver-Version-eq_precedence" data-of="semver.Version"><a class="ref-name" href="#semver-Version-eq_precedence">semver.Version.eq_precedence</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/version.blood#L240" target="_blank" rel="noopener" title="semver.Version.eq_precedence on GitHub">pkg/semver/version.blood ↗</a></div>

```blood sig
pub fn semver.Version.eq_precedence(a: Version, b: Version) -> bool
```

Whether `a` and `b` have identical SemVer 2.0.0 §11 precedence (ignoring `build` metadata).

<div class="ref-item" id="semver-Version-format_into" data-of="semver.Version"><a class="ref-name" href="#semver-Version-format_into">semver.Version.format_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/version.blood#L264" target="_blank" rel="noopener" title="semver.Version.format_into on GitHub">pkg/semver/version.blood ↗</a></div>

```blood sig
pub fn semver.Version.format_into(v: Version, mut buf: [u8]) -> u64 fails { std.Overflow }
```

Formats `v` into `buf` with zero heap allocations, returning the number of bytes written.
Fails with `std.Overflow` if `buf.len() < v.formatted_len()`.

<div class="ref-item" id="semver-Version-formatted_len" data-of="semver.Version"><a class="ref-name" href="#semver-Version-formatted_len">semver.Version.formatted_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/version.blood#L247" target="_blank" rel="noopener" title="semver.Version.formatted_len on GitHub">pkg/semver/version.blood ↗</a></div>

```blood sig
pub fn semver.Version.formatted_len(v: Version) -> u64
```

Exact formatted byte length of `v` in canonical `major.minor.patch[-pre][+build]` form.

<div class="ref-item" id="semver-Version-has_build" data-of="semver.Version"><a class="ref-name" href="#semver-Version-has_build">semver.Version.has_build</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/version.blood#L215" target="_blank" rel="noopener" title="semver.Version.has_build on GitHub">pkg/semver/version.blood ↗</a></div>

```blood sig
pub fn semver.Version.has_build(v: Version) -> bool
```

Whether `v` carries non-empty build metadata.

<div class="ref-item" id="semver-Version-is_prerelease" data-of="semver.Version"><a class="ref-name" href="#semver-Version-is_prerelease">semver.Version.is_prerelease</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/version.blood#L211" target="_blank" rel="noopener" title="semver.Version.is_prerelease on GitHub">pkg/semver/version.blood ↗</a></div>

```blood sig
pub fn semver.Version.is_prerelease(v: Version) -> bool
```

Whether `v` carries a non-empty pre-release tag.

<div class="ref-item" id="semver-Version-new" data-of="semver.Version"><a class="ref-name" href="#semver-Version-new">semver.Version.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/version.blood#L23" target="_blank" rel="noopener" title="semver.Version.new on GitHub">pkg/semver/version.blood ↗</a></div>

```blood sig
pub fn semver.Version.new(major: u64, minor: u64, patch: u64) -> Version
```

Creates a normal release version `major.minor.patch` with empty pre-release and build metadata.

<div class="ref-item" id="semver-Version-parse" data-of="semver.Version"><a class="ref-name" href="#semver-Version-parse">semver.Version.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/version.blood#L198" target="_blank" rel="noopener" title="semver.Version.parse on GitHub">pkg/semver/version.blood ↗</a></div>

```blood sig
pub fn semver.Version.parse(input: str) -> Version fails { Error }
```

Parses a strict SemVer 2.0.0 version from `input`.

Rejects leading/trailing whitespace, `v`/`V` prefixes, missing minor/patch, leading zeros in
numeric identifiers, overflows past `u64.MAX`, empty dot-separated segments, and non-ASCII bytes.

<div class="ref-item" id="semver-Version-parse_bytes" data-of="semver.Version"><a class="ref-name" href="#semver-Version-parse_bytes">semver.Version.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/version.blood#L205" target="_blank" rel="noopener" title="semver.Version.parse_bytes on GitHub">pkg/semver/version.blood ↗</a></div>

```blood sig
pub fn semver.Version.parse_bytes(bytes: [u8]) -> Version fails { Error }
```

Parses a strict SemVer 2.0.0 version from raw ASCII bytes.

<div class="ref-item" id="semver-Version-push_to" data-of="semver.Version"><a class="ref-name" href="#semver-Version-push_to">semver.Version.push_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/version.blood#L293" target="_blank" rel="noopener" title="semver.Version.push_to on GitHub">pkg/semver/version.blood ↗</a></div>

```blood sig
pub fn semver.Version.push_to(v: Version, mut s: str)
```

Appends the canonical SemVer 2.0.0 string representation of `v` onto `s`.

<div class="ref-item" id="semver-Version-to_str" data-of="semver.Version"><a class="ref-name" href="#semver-Version-to_str">semver.Version.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/version.blood#L314" target="_blank" rel="noopener" title="semver.Version.to_str on GitHub">pkg/semver/version.blood ↗</a></div>

```blood sig
pub fn semver.Version.to_str(v: Version) -> str
```

Formats `v` into an owned `str` (inline SSO with zero heap allocations when `<= 23` bytes).

</div>

<div class="ref-item" id="semver-VersionReq"><a class="ref-name" href="#semver-VersionReq">semver.VersionReq</a><a class="ref-of" href="#of-semver-VersionReq">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L64" target="_blank" rel="noopener" title="semver.VersionReq on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub struct semver.VersionReq
```

A parsed SemVer version requirement (logical AND of 0..=32 comparators).

<div class="ref-members" id="of-semver-VersionReq">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="semver-VersionReq-comparator_cloned" data-of="semver.VersionReq"><a class="ref-name" href="#semver-VersionReq-comparator_cloned">semver.VersionReq.comparator_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L416" target="_blank" rel="noopener" title="semver.VersionReq.comparator_cloned on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub fn semver.VersionReq.comparator_cloned(req: VersionReq, index: u64) -> Option<Comparator>
```

Returns a clone of the `index`-th comparator, or `.None` if out of bounds.

<div class="ref-item" id="semver-VersionReq-comparators" data-of="semver.VersionReq"><a class="ref-name" href="#semver-VersionReq-comparators">semver.VersionReq.comparators</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L430" target="_blank" rel="noopener" title="semver.VersionReq.comparators on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub fn semver.VersionReq.comparators(req: VersionReq) -> Vec<Comparator>
```

Returns all comparators as an owned `Vec<Comparator>`.

<div class="ref-item" id="semver-VersionReq-from_comparators" data-of="semver.VersionReq"><a class="ref-name" href="#semver-VersionReq-from_comparators">semver.VersionReq.from_comparators</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L370" target="_blank" rel="noopener" title="semver.VersionReq.from_comparators on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub fn semver.VersionReq.from_comparators(move comparators: Vec<Comparator>) -> VersionReq
```

Builds a `VersionReq` from a list of comparators (empty list produces `VersionReq.STAR`).

<div class="ref-item" id="semver-VersionReq-is_any" data-of="semver.VersionReq"><a class="ref-name" href="#semver-VersionReq-is_any">semver.VersionReq.is_any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L400" target="_blank" rel="noopener" title="semver.VersionReq.is_any on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub fn semver.VersionReq.is_any(req: VersionReq) -> bool
```

Whether `req` is the empty/wildcard requirement `*`.

<div class="ref-item" id="semver-VersionReq-len" data-of="semver.VersionReq"><a class="ref-name" href="#semver-VersionReq-len">semver.VersionReq.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L406" target="_blank" rel="noopener" title="semver.VersionReq.len on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub fn semver.VersionReq.len(req: VersionReq) -> u64
```

Number of comparators in `req` (`0` for `*`).

<div class="ref-item" id="semver-VersionReq-matches" data-of="semver.VersionReq"><a class="ref-name" href="#semver-VersionReq-matches">semver.VersionReq.matches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L561" target="_blank" rel="noopener" title="semver.VersionReq.matches on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub fn semver.VersionReq.matches(req: VersionReq, ver: Version) -> bool
```

Evaluates whether `ver` satisfies `req` under Cargo-dialect SemVer semantics.

<div class="ref-item" id="semver-VersionReq-parse" data-of="semver.VersionReq"><a class="ref-name" href="#semver-VersionReq-parse">semver.VersionReq.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L359" target="_blank" rel="noopener" title="semver.VersionReq.parse on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub fn semver.VersionReq.parse(input: str) -> VersionReq fails { Error }
```

Parses a Cargo-dialect `VersionReq` from `input`.

<div class="ref-item" id="semver-VersionReq-parse_bytes" data-of="semver.VersionReq"><a class="ref-name" href="#semver-VersionReq-parse_bytes">semver.VersionReq.parse_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L365" target="_blank" rel="noopener" title="semver.VersionReq.parse_bytes on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub fn semver.VersionReq.parse_bytes(bytes: [u8]) -> VersionReq fails { Error }
```

Parses a Cargo-dialect `VersionReq` from raw ASCII bytes.

<div class="ref-item" id="semver-VersionReq-push_to" data-of="semver.VersionReq"><a class="ref-name" href="#semver-VersionReq-push_to">semver.VersionReq.push_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L634" target="_blank" rel="noopener" title="semver.VersionReq.push_to on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub fn semver.VersionReq.push_to(req: VersionReq, mut s: str)
```

Appends the canonical textual form of `req` onto `s` (`"*"` when empty).

<div class="ref-item" id="semver-VersionReq-to_str" data-of="semver.VersionReq"><a class="ref-name" href="#semver-VersionReq-to_str">semver.VersionReq.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L653" target="_blank" rel="noopener" title="semver.VersionReq.to_str on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub fn semver.VersionReq.to_str(req: VersionReq) -> str
```

Formats `req` into an owned `str`.

</div>


## Enums

<div class="ref-item" id="semver-ErrorKind"><a class="ref-name" href="#semver-ErrorKind">semver.ErrorKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/error.blood#L18" target="_blank" rel="noopener" title="semver.ErrorKind on GitHub">pkg/semver/error.blood ↗</a></div>

```blood sig
pub enum semver.ErrorKind { Empty, UnexpectedEnd, UnexpectedChar, LeadingZero, Overflow, EmptySegment, IllegalCharacter, ExpectedComma, WildcardNotAlone, UnexpectedAfterWildcard, ExcessiveComparators }
```

Classification of a SemVer 2.0.0 or Cargo-dialect requirement parse error.

<div class="ref-item" id="semver-Op"><a class="ref-name" href="#semver-Op">semver.Op</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L24" target="_blank" rel="noopener" title="semver.Op on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub enum semver.Op { Exact, Greater, GreaterEq, Less, LessEq, Tilde, Caret, Wildcard }
```

Version requirement comparison operator.

<div class="ref-item" id="semver-Position"><a class="ref-name" href="#semver-Position">semver.Position</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/error.blood#L6" target="_blank" rel="noopener" title="semver.Position on GitHub">pkg/semver/error.blood ↗</a></div>

```blood sig
pub enum semver.Position { Major, Minor, Patch, Pre, Build, Op, Req }
```

Position within a version or requirement string where parsing failed.


## Constants

<div class="ref-item" id="semver-BuildMetadata-EMPTY"><a class="ref-name" href="#semver-BuildMetadata-EMPTY">semver.BuildMetadata.EMPTY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/ident.blood#L55" target="_blank" rel="noopener" title="semver.BuildMetadata.EMPTY on GitHub">pkg/semver/ident.blood ↗</a></div>

```blood sig
pub const semver.BuildMetadata.EMPTY: BuildMetadata
```

The empty build metadata tag.

<div class="ref-item" id="semver-MAX_COMPARATORS"><a class="ref-name" href="#semver-MAX_COMPARATORS">semver.MAX_COMPARATORS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L16" target="_blank" rel="noopener" title="semver.MAX_COMPARATORS on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub const semver.MAX_COMPARATORS: u64
```

Maximum number of comma-separated comparators accepted by `VersionReq.parse`.

<div class="ref-item" id="semver-Prerelease-EMPTY"><a class="ref-name" href="#semver-Prerelease-EMPTY">semver.Prerelease.EMPTY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/ident.blood#L41" target="_blank" rel="noopener" title="semver.Prerelease.EMPTY on GitHub">pkg/semver/ident.blood ↗</a></div>

```blood sig
pub const semver.Prerelease.EMPTY: Prerelease
```

The empty pre-release tag representing a normal (non-prerelease) version.

<div class="ref-item" id="semver-VersionReq-STAR"><a class="ref-name" href="#semver-VersionReq-STAR">semver.VersionReq.STAR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood#L70" target="_blank" rel="noopener" title="semver.VersionReq.STAR on GitHub">pkg/semver/req.blood ↗</a></div>

```blood sig
pub const semver.VersionReq.STAR: VersionReq
```

The wildcard requirement `*` matching any non-prerelease version.


## Trait implementations

<p class="ref-impls"><code id="semver-Default_for_BuildMetadata">std.Default for semver.BuildMetadata</code> <code id="semver-Default_for_Prerelease">std.Default for semver.Prerelease</code> <code id="semver-Default_for_Version">std.Default for semver.Version</code> <code id="semver-Default_for_VersionReq">std.Default for semver.VersionReq</code> <code id="semver-Eq_for_BuildMetadata">std.Eq for semver.BuildMetadata</code> <code id="semver-Eq_for_Comparator">std.Eq for semver.Comparator</code> <code id="semver-Eq_for_Error">Eq for semver.Error</code> <code id="semver-Eq_for_ErrorKind">Eq for semver.ErrorKind</code> <code id="semver-Eq_for_Op">Eq for semver.Op</code> <code id="semver-Eq_for_Position">Eq for semver.Position</code> <code id="semver-Eq_for_Prerelease">std.Eq for semver.Prerelease</code> <code id="semver-Eq_for_Version">std.Eq for semver.Version</code> <code id="semver-Eq_for_VersionReq">std.Eq for semver.VersionReq</code> <code id="semver-Hash_for_BuildMetadata">std.Hash for semver.BuildMetadata</code> <code id="semver-Hash_for_Comparator">std.Hash for semver.Comparator</code> <code id="semver-Hash_for_Error">Hash for semver.Error</code> <code id="semver-Hash_for_ErrorKind">Hash for semver.ErrorKind</code> <code id="semver-Hash_for_Op">Hash for semver.Op</code> <code id="semver-Hash_for_Position">Hash for semver.Position</code> <code id="semver-Hash_for_Prerelease">std.Hash for semver.Prerelease</code> <code id="semver-Hash_for_Version">std.Hash for semver.Version</code> <code id="semver-Hash_for_VersionReq">std.Hash for semver.VersionReq</code> <code id="semver-Ord_for_BuildMetadata">std.Ord for semver.BuildMetadata</code> <code id="semver-Ord_for_Prerelease">std.Ord for semver.Prerelease</code> <code id="semver-Ord_for_Version">std.Ord for semver.Version</code> <code id="semver-Show_for_BuildMetadata">std.Show for semver.BuildMetadata</code> <code id="semver-Show_for_Comparator">std.Show for semver.Comparator</code> <code id="semver-Show_for_Error">std.Show for semver.Error</code> <code id="semver-Show_for_ErrorKind">std.Show for semver.ErrorKind</code> <code id="semver-Show_for_Op">std.Show for semver.Op</code> <code id="semver-Show_for_Position">std.Show for semver.Position</code> <code id="semver-Show_for_Prerelease">std.Show for semver.Prerelease</code> <code id="semver-Show_for_Version">std.Show for semver.Version</code> <code id="semver-Show_for_VersionReq">std.Show for semver.VersionReq</code></p>


## Files

| File | Items |
|---|---|
| [pkg/semver/error.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/error.blood) | 3 |
| [pkg/semver/ident.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/ident.blood) | 14 |
| [pkg/semver/req.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/req.blood) | 20 |
| [pkg/semver/version.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/semver/version.blood) | 12 |
