---
title: std/path
description: Paths: join, normalize, relative, Windows and POSIX flavors.
---

`std/path` has 107 public items in blood 0.0.30. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-path-OsPath"><a class="ref-name" href="#std-path-OsPath">std.path.OsPath</a><a class="ref-of" href="#of-std-path-OsPath">46 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L8" target="_blank" rel="noopener" title="std.path.OsPath on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub struct std.path.OsPath
```

Owned, lossless OS path holding raw bytes without requiring UTF-8.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
// An OsPath holds bytes, so a file name that isn't UTF-8 survives intact.
let p = std.path.OsPath.from_bytes(b"/tmp/caf\xe9.txt")
std.sys.Stdio.write_out("${p.display_safe()}\n")?
std.sys.Stdio.write_out("${p.to_str_lossy()}\n")?
```

<div class="ref-members" id="of-std-path-OsPath">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-path-OsPath-display_safe" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-display_safe">std.path.OsPath.display_safe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L141" target="_blank" rel="noopener" title="std.path.OsPath.display_safe on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.display_safe(p: OsPath) -> str
```

Formats `p` for diagnostics without ever substituting `U+FFFD` for ill-formed bytes:
valid UTF-8 runs (including literal `U+FFFD`) stay verbatim, while each ill-formed byte is
escaped as `\xHH` so a non-UTF-8 filename never prints as an existing `U+FFFD` sibling.

<div class="ref-item" id="std-path-OsPath-ends_with_bytes" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-ends_with_bytes">std.path.OsPath.ends_with_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L493" target="_blank" rel="noopener" title="std.path.OsPath.ends_with_bytes on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.ends_with_bytes(p: OsPath, suffix: [u8]) -> bool
```

Whether `p` ends with raw byte suffix `suffix`.

<div class="ref-item" id="std-path-OsPath-eq_bytes" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-eq_bytes">std.path.OsPath.eq_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L500" target="_blank" rel="noopener" title="std.path.OsPath.eq_bytes on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.eq_bytes(p: OsPath, other: [u8]) -> bool
```

Whether `p`'s raw bytes equal `other` exactly.

<div class="ref-item" id="std-path-OsPath-extension" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-extension">std.path.OsPath.extension</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L424" target="_blank" rel="noopener" title="std.path.OsPath.extension on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.extension(p: OsPath) -> Option<[u8]>
```

Bytes after the last `'.'` of `file_name(p)` (excluding a leading `'.'` on a dotfile),
as a zero-copy byte slice, or `.None` when extensionless or without a file name.

<div class="ref-item" id="std-path-OsPath-extension_in" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-extension_in">std.path.OsPath.extension_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L415" target="_blank" rel="noopener" title="std.path.OsPath.extension_in on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.extension_in(p: OsPath, flavor: PathFlavor) -> Option<[u8]>
```

Bytes after the last `'.'` of `file_name_in(p, flavor)` (excluding a leading `'.'` on a
dotfile), as a zero-copy byte slice, or `.None` when extensionless or without a file name.

<div class="ref-item" id="std-path-OsPath-file_name" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-file_name">std.path.OsPath.file_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L409" target="_blank" rel="noopener" title="std.path.OsPath.file_name on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.file_name(p: OsPath) -> Option<[u8]>
```

Final component of `p` without trailing separators as a zero-copy byte slice, or `.None`
when `p` is empty, at a root/prefix, or ends in `"."` or `".."`.

<div class="ref-item" id="std-path-OsPath-file_name_in" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-file_name_in">std.path.OsPath.file_name_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L396" target="_blank" rel="noopener" title="std.path.OsPath.file_name_in on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.file_name_in(p: OsPath, flavor: PathFlavor) -> Option<[u8]>
```

Final component of `p` without trailing separators under `flavor` as a zero-copy byte slice,
or `.None` when `p` is empty, at a root/prefix, or ends in `"."` or `".."`.

<div class="ref-item" id="std-path-OsPath-file_stem" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-file_stem">std.path.OsPath.file_stem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L446" target="_blank" rel="noopener" title="std.path.OsPath.file_stem on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.file_stem(p: OsPath) -> Option<[u8]>
```

`file_name(p)` without its trailing `.extension` (keeping leading dots on dotfiles
such as `".bashrc"` -> `".bashrc"`, `".env.local"` -> `".env"`), or `.None` where
`OsPath.file_name` is `.None`.

<div class="ref-item" id="std-path-OsPath-file_stem_in" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-file_stem_in">std.path.OsPath.file_stem_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L430" target="_blank" rel="noopener" title="std.path.OsPath.file_stem_in on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.file_stem_in(p: OsPath, flavor: PathFlavor) -> Option<[u8]>
```

`file_name_in(p, flavor)` without its trailing `.extension` (keeping leading dots on dotfiles),
or `.None` where `OsPath.file_name_in` is `.None`.

<div class="ref-item" id="std-path-OsPath-from_bytes" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-from_bytes">std.path.OsPath.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L34" target="_blank" rel="noopener" title="std.path.OsPath.from_bytes on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.from_bytes(b: [u8]) -> OsPath
```

Copies raw bytes `b` into an `OsPath`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
let p = std.path.OsPath.from_bytes(b"data/\xff\xfe.bin")
std.sys.Stdio.write_out("${p.display_safe()}\n")?
// to_str checks the bytes are UTF-8.
let s = try { p.to_str()? } catch { std.Malformed { .. } => "not UTF-8" }
std.sys.Stdio.write_out("$s\n")?
```

<div class="ref-item" id="std-path-OsPath-from_owned_bytes" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-from_owned_bytes">std.path.OsPath.from_owned_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L42" target="_blank" rel="noopener" title="std.path.OsPath.from_owned_bytes on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.from_owned_bytes(move raw: std.bytes.Bytes) -> OsPath
```

Wraps an owned `std.bytes.Bytes` buffer as an `OsPath` without copying.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
let buf = std.bytes.Bytes.new()
buf.push_str("/tmp/")
buf.push_str("cache.db")
// The buffer moves into the path; nothing is copied.
let p = std.path.OsPath.from_owned_bytes(buf)
std.sys.Stdio.write_out("${p.to_str()?}\n")?
```

<div class="ref-item" id="std-path-OsPath-from_str" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-from_str">std.path.OsPath.from_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L26" target="_blank" rel="noopener" title="std.path.OsPath.from_str on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.from_str(s: str) -> OsPath
```

Copies UTF-8 text `s` into an `OsPath`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
let p = std.path.OsPath.from_str("/var/log/app.log")
std.sys.Stdio.write_out("${p.to_str()?}\n")?
if p.file_name() is .Some(name) {
    std.sys.Stdio.write_out("${std.text.from_utf8_lossy(name)}\n")?
}
```

<div class="ref-item" id="std-path-OsPath-has_nul" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-has_nul">std.path.OsPath.has_nul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L88" target="_blank" rel="noopener" title="std.path.OsPath.has_nul on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.has_nul(p: OsPath) -> bool
```

Whether `p` contains an embedded NUL byte (`0u8`), which OS syscalls reject.

<div class="ref-item" id="std-path-OsPath-into_bytes" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-into_bytes">std.path.OsPath.into_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L49" target="_blank" rel="noopener" title="std.path.OsPath.into_bytes on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.into_bytes(move p: OsPath) -> std.bytes.Bytes
```

Consumes `p` and returns its bytes as a `std.bytes.Bytes` via [`std.bytes.Bytes.from_vec`](std-bytes.html#std-bytes-Bytes-from_vec)
without copying.

<div class="ref-item" id="std-path-OsPath-is_absolute" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-is_absolute">std.path.OsPath.is_absolute</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L82" target="_blank" rel="noopener" title="std.path.OsPath.is_absolute on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.is_absolute(p: OsPath) -> bool
```

Whether `p` is absolute/rooted using the host OS's path flavor (`'/'` on POSIX; drive-absolute,
UNC, verbatim, device, or rooted on Windows).

<div class="ref-item" id="std-path-OsPath-is_absolute_in" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-is_absolute_in">std.path.OsPath.is_absolute_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L75" target="_blank" rel="noopener" title="std.path.OsPath.is_absolute_in on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.is_absolute_in(p: OsPath, flavor: PathFlavor) -> bool
```

Whether `p` is absolute/rooted under `flavor`.

<div class="ref-item" id="std-path-OsPath-is_dash" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-is_dash">std.path.OsPath.is_dash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L199" target="_blank" rel="noopener" title="std.path.OsPath.is_dash on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.is_dash(p: OsPath) -> bool
```

Whether `p` is the single ASCII dash `"-"` (stdin/stdout convention when not after `--`).

<div class="ref-item" id="std-path-OsPath-is_empty" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-is_empty">std.path.OsPath.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L69" target="_blank" rel="noopener" title="std.path.OsPath.is_empty on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.is_empty(p: OsPath) -> bool
```

Whether `p` holds zero bytes.

<div class="ref-item" id="std-path-OsPath-is_valid_utf8" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-is_valid_utf8">std.path.OsPath.is_valid_utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L95" target="_blank" rel="noopener" title="std.path.OsPath.is_valid_utf8 on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.is_valid_utf8(p: OsPath) -> bool
```

Whether `p`'s bytes are valid UTF-8, without allocating or copying.

<div class="ref-item" id="std-path-OsPath-join" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-join">std.path.OsPath.join</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L314" target="_blank" rel="noopener" title="std.path.OsPath.join on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.join(p: OsPath, seg: [u8]) -> OsPath
```

Joins `p` and raw segment `seg` using the host OS's path flavor. An empty `seg` keeps `p`;
an empty `p` or an absolute/prefixed `seg` returns `seg`; a trailing separator avoids doubling.

<div class="ref-item" id="std-path-OsPath-join_in" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-join_in">std.path.OsPath.join_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L304" target="_blank" rel="noopener" title="std.path.OsPath.join_in on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.join_in(p: OsPath, flavor: PathFlavor, seg: [u8]) -> OsPath
```

Joins `p` and raw segment `seg` under `flavor`.

<div class="ref-item" id="std-path-OsPath-join_path" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-join_path">std.path.OsPath.join_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L332" target="_blank" rel="noopener" title="std.path.OsPath.join_path on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.join_path(p: OsPath, other: OsPath) -> OsPath
```

Joins `p` and another `OsPath`, following `OsPath.join` rules.

<div class="ref-item" id="std-path-OsPath-join_str" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-join_str">std.path.OsPath.join_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L326" target="_blank" rel="noopener" title="std.path.OsPath.join_str on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.join_str(p: OsPath, seg: str) -> OsPath
```

Joins `p` and UTF-8 segment `seg`, following `OsPath.join` rules.

<div class="ref-item" id="std-path-OsPath-join_str_in" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-join_str_in">std.path.OsPath.join_str_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L320" target="_blank" rel="noopener" title="std.path.OsPath.join_str_in on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.join_str_in(p: OsPath, flavor: PathFlavor, seg: str) -> OsPath
```

Joins `p` and UTF-8 segment `seg` under `flavor`, following `OsPath.join_in` rules.

<div class="ref-item" id="std-path-OsPath-len" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-len">std.path.OsPath.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L63" target="_blank" rel="noopener" title="std.path.OsPath.len on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.len(p: OsPath) -> u64
```

Byte length of `p`.

<div class="ref-item" id="std-path-OsPath-new" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-new">std.path.OsPath.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L14" target="_blank" rel="noopener" title="std.path.OsPath.new on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.new() -> OsPath
```

Empty `OsPath` (allocates nothing).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
let p = std.path.OsPath.new()
p.push_str("usr")
p.push_str("share")
std.sys.Stdio.write_out("${p.to_str()?}\n")?
```

<div class="ref-item" id="std-path-OsPath-normalize" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-normalize">std.path.OsPath.normalize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L630" target="_blank" rel="noopener" title="std.path.OsPath.normalize on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.normalize(p: OsPath) -> OsPath
```

Lexically normalizes `p` byte-for-byte using the host OS's path flavor, matching
`std.path.normalize_in(std.path.host_flavor(), ...)`.

<div class="ref-item" id="std-path-OsPath-normalize_in" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-normalize_in">std.path.OsPath.normalize_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L613" target="_blank" rel="noopener" title="std.path.OsPath.normalize_in on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.normalize_in(p: OsPath, flavor: PathFlavor) -> OsPath
```

Lexically normalizes `p` byte-for-byte under `flavor`, matching [`std.path.normalize_in`](std-path.html#std-path-normalize_in).

<div class="ref-item" id="std-path-OsPath-parent" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-parent">std.path.OsPath.parent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L390" target="_blank" rel="noopener" title="std.path.OsPath.parent on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.parent(p: OsPath) -> Option<[u8]>
```

`p` without its final component as a zero-copy byte slice (`"/a/b"` -> `"/a"`,
`"/a"` -> `"/"`, `"a"` -> `""`), or `.None` when `p` is empty or at a root.

<div class="ref-item" id="std-path-OsPath-parent_in" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-parent_in">std.path.OsPath.parent_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L381" target="_blank" rel="noopener" title="std.path.OsPath.parent_in on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.parent_in(p: OsPath, flavor: PathFlavor) -> Option<[u8]>
```

`p` without its final component under `flavor` as a zero-copy byte slice, or `.None` when `p`
is empty or already at a root/prefix.

<div class="ref-item" id="std-path-OsPath-push" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-push">std.path.OsPath.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L357" target="_blank" rel="noopener" title="std.path.OsPath.push on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.push(mut p: OsPath, seg: [u8])
```

Appends raw segment `seg` onto `p` in place using the host OS's path flavor.

<div class="ref-item" id="std-path-OsPath-push_in" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-push_in">std.path.OsPath.push_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L337" target="_blank" rel="noopener" title="std.path.OsPath.push_in on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.push_in(mut p: OsPath, flavor: PathFlavor, seg: [u8])
```

Appends raw segment `seg` onto `p` in place under `flavor`.

<div class="ref-item" id="std-path-OsPath-push_path" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-push_path">std.path.OsPath.push_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L375" target="_blank" rel="noopener" title="std.path.OsPath.push_path on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.push_path(mut p: OsPath, other: OsPath)
```

Appends another `OsPath` onto `p` in place, following `OsPath.push` rules.

<div class="ref-item" id="std-path-OsPath-push_str" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-push_str">std.path.OsPath.push_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L369" target="_blank" rel="noopener" title="std.path.OsPath.push_str on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.push_str(mut p: OsPath, seg: str)
```

Appends UTF-8 segment `seg` onto `p` in place, following `OsPath.push` rules.

<div class="ref-item" id="std-path-OsPath-push_str_in" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-push_str_in">std.path.OsPath.push_str_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L363" target="_blank" rel="noopener" title="std.path.OsPath.push_str_in on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.push_str_in(mut p: OsPath, flavor: PathFlavor, seg: str)
```

Appends UTF-8 segment `seg` onto `p` in place under `flavor`, following `OsPath.push_in` rules.

<div class="ref-item" id="std-path-OsPath-starts_with_bytes" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-starts_with_bytes">std.path.OsPath.starts_with_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L486" target="_blank" rel="noopener" title="std.path.OsPath.starts_with_bytes on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.starts_with_bytes(p: OsPath, prefix: [u8]) -> bool
```

Whether `p` starts with raw byte prefix `prefix`.

<div class="ref-item" id="std-path-OsPath-to_cstr" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-to_cstr">std.path.OsPath.to_cstr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L221" target="_blank" rel="noopener" title="std.path.OsPath.to_cstr on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.to_cstr(p: OsPath) -> std.bytes.Bytes fails { std.Malformed }
```

Copies `p` into a NUL-terminated `Bytes` buffer for C syscalls, failing `Malformed { at }`
at the first embedded NUL byte.

<div class="ref-item" id="std-path-OsPath-to_str" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-to_str">std.path.OsPath.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L102" target="_blank" rel="noopener" title="std.path.OsPath.to_str on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.to_str(p: OsPath) -> str fails { std.Malformed }
```

Validates `p` as UTF-8 and copies it into an owned `str`, failing `Malformed { at }`
at the first invalid byte (matching `std.bytes.Bytes.to_str`).

<div class="ref-item" id="std-path-OsPath-to_str_lossy" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-to_str_lossy">std.path.OsPath.to_str_lossy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L109" target="_blank" rel="noopener" title="std.path.OsPath.to_str_lossy on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.to_str_lossy(p: OsPath) -> str
```

Decodes `p` as UTF-8, replacing each maximal ill-formed byte subsequence with
`U+FFFD` (`\u{fffd}`). Never panics.

<div class="ref-item" id="std-path-OsPath-to_win32_wide" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-to_win32_wide">std.path.OsPath.to_win32_wide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L209" target="_blank" rel="noopener" title="std.path.OsPath.to_win32_wide on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.to_win32_wide(p: OsPath) -> Vec<u16> fails { std.Malformed }
```

Encodes `p` as a NUL-terminated UTF-16 path for Win32 `*W` APIs via
[`std.sys.to_win32_wide_path`](std-sys.html#std-sys-to_win32_wide_path), rewriting `'/'` to `'\\'` outside verbatim paths and adding
`\\?\` / `\\?\UNC\` for normalized long (>= 248 UTF-16 unit) drive-absolute or UNC paths.
Fails closed with `Malformed { at }` on invalid UTF-8 or embedded NUL bytes (matching
`OsPath.to_cstr`), so ill-formed paths are never silently rewritten to a different filename.

<div class="ref-item" id="std-path-OsPath-view_of" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-view_of">std.path.OsPath.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L57" target="_blank" rel="noopener" title="std.path.OsPath.view_of on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.view_of(p: OsPath) -> [u8]
```

Zero-copy view of `p`'s raw bytes, matching `Bytes.view_of` and `Vec.view_of`.

<div class="ref-item" id="std-path-OsPath-with_capacity" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-with_capacity">std.path.OsPath.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L20" target="_blank" rel="noopener" title="std.path.OsPath.with_capacity on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.with_capacity(cap: u64) -> OsPath
```

Empty `OsPath` with space reserved for `cap` bytes.

<div class="ref-item" id="std-path-OsPath-with_extension" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-with_extension">std.path.OsPath.with_extension</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L466" target="_blank" rel="noopener" title="std.path.OsPath.with_extension on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.with_extension(p: OsPath, ext: [u8]) -> Option<OsPath>
```

Returns `p` with its leaf extension replaced by raw bytes `ext` under the host flavor (see
`OsPath.with_extension_in`).

<div class="ref-item" id="std-path-OsPath-with_extension_in" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-with_extension_in">std.path.OsPath.with_extension_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L455" target="_blank" rel="noopener" title="std.path.OsPath.with_extension_in on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.with_extension_in(p: OsPath, flavor: PathFlavor, ext: [u8]) -> Option<OsPath>
```

Returns `p` with its leaf extension replaced by raw bytes `ext` under `flavor`, or `.None`
where `OsPath.file_name_in` is `.None`. Preserves arbitrary non-UTF-8 bytes, trims trailing
separators, keeps leading dots on dotfiles, strips a single leading `'.'` from `ext`, removes
the extension and `'.'` when `ext` is empty (or `"."`), and appends any remaining bytes
verbatim after `'.'`.

<div class="ref-item" id="std-path-OsPath-with_extension_str" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-with_extension_str">std.path.OsPath.with_extension_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L480" target="_blank" rel="noopener" title="std.path.OsPath.with_extension_str on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.with_extension_str(p: OsPath, ext: str) -> Option<OsPath>
```

Returns `p` with its leaf extension replaced by UTF-8 `ext` under the host flavor (see
`OsPath.with_extension_in`).

<div class="ref-item" id="std-path-OsPath-with_extension_str_in" data-of="std.path.OsPath"><a class="ref-name" href="#std-path-OsPath-with_extension_str_in">std.path.OsPath.with_extension_str_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood#L473" target="_blank" rel="noopener" title="std.path.OsPath.with_extension_str_in on GitHub">std/path/os_path.blood ↗</a></div>

```blood sig
pub fn std.path.OsPath.with_extension_str_in(p: OsPath, flavor: PathFlavor, ext: str) -> Option<OsPath>
```

Returns `p` with its leaf extension replaced by UTF-8 `ext` under `flavor` (see
`OsPath.with_extension_in`).

</div>

<div class="ref-item" id="std-path-ResolveWalk"><a class="ref-name" href="#std-path-ResolveWalk">std.path.ResolveWalk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L2263" target="_blank" rel="noopener" title="std.path.ResolveWalk on GitHub">std/path.blood ↗</a></div>

```blood sig
pub struct std.path.ResolveWalk { flavor: PathFlavor, abs: bool, prefix: str, prefix_has_sep: bool, resolved: std.Vec<str>, queue: std.Vec<str>, hops: u64 }
```

Incremental state for symlink-aware path resolution, shared by `std.sys.SystemFs` and
`std.r#test.MemFs` so every filesystem layer resolves `.`, `..` and symbolic links by one rule.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
let w = std.path.resolve_start_in(.Posix, "", "/a/b/c")
let _ = std.path.resolve_next(mut w)
std.sys.Stdio.write_out("abs ${w.abs}, resolved ${w.resolved.len()}, queued ${w.queue.len()}\n")?
```

<div class="ref-item" id="std-path-WinPrefix"><a class="ref-name" href="#std-path-WinPrefix">std.path.WinPrefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L83" target="_blank" rel="noopener" title="std.path.WinPrefix on GitHub">std/path.blood ↗</a></div>

```blood sig
pub struct std.path.WinPrefix { kind: WinPrefixKind, prefix_end: u64, root_end: u64, drive: u8, has_root: bool }
```

Parsed Windows prefix geometry over a byte slice `b`:
- `b[0..prefix_end]` is the non-removable volume/prefix (`C:`, `\\server\share`, `\\?\C:`,
  `\\?\UNC\server\share`, `\\.\COM1`, or empty for `Relative`/`Rooted`).
- `b[0..root_end]` includes the root separator immediately following the prefix (if any);
  `b[root_end..]` holds the path components.
- `drive` is the ASCII-uppercased drive letter (`'A'..'Z'`) for drive prefixes, or `0u8`.
- `has_root` is true whenever `..` clamps at the prefix/root and the path is rooted/absolute.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
let b: [u8] = "c:\\Users\\ada"
let wp = std.path.parse_win_prefix(b)
std.sys.Stdio.write_out("prefix_end ${wp.prefix_end}, root_end ${wp.root_end}\n")?
std.sys.Stdio.write_out("drive ${std.text.from_utf8_lossy([wp.drive])}, rooted ${wp.has_root}\n")?
```


## Enums

<div class="ref-item" id="std-path-PathFlavor"><a class="ref-name" href="#std-path-PathFlavor">std.path.PathFlavor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L29" target="_blank" rel="noopener" title="std.path.PathFlavor on GitHub">std/path.blood ↗</a></div>

```blood sig
pub enum std.path.PathFlavor { Posix, Windows }
```

Path syntax rules: POSIX (`'/'` only, no volume prefixes) or Windows (`'/'` and `'\\'`,
drive letters, UNC shares, `\\?\` verbatim, and `\\.\` device prefixes).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
for f in [std.path.PathFlavor.Posix, std.path.PathFlavor.Windows] {
    let name = if f is .Posix { "Posix" } else { "Windows" }
    std.sys.Stdio.write_out("$name: ${std.path.normalize_in(f, "a\\b/../c")}\n")?
}
```

<div class="ref-item" id="std-path-WinLongPrefix"><a class="ref-name" href="#std-path-WinLongPrefix">std.path.WinLongPrefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L363" target="_blank" rel="noopener" title="std.path.WinLongPrefix on GitHub">std/path.blood ↗</a></div>

```blood sig
pub enum std.path.WinLongPrefix { None, Drive, Unc }
```

The Win32 long-path prefix a path needs: `\\?\` for a drive-absolute path, `\\?\UNC\` for a
UNC share, and none for anything else.

<div class="ref-item" id="std-path-WinPrefixKind"><a class="ref-name" href="#std-path-WinPrefixKind">std.path.WinPrefixKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L54" target="_blank" rel="noopener" title="std.path.WinPrefixKind on GitHub">std/path.blood ↗</a></div>

```blood sig
pub enum std.path.WinPrefixKind { Relative, Rooted, DriveRel, DriveAbs, Unc, VerbatimDrive, VerbatimUnc, Verbatim, Device }
```

Kind of leading Windows path prefix recognized by [`std.path.parse_win_prefix`](std-path.html#std-path-parse_win_prefix).

- `Relative`: No prefix and not rooted (`foo\bar`, `.`, `""`).
- `Rooted`: Rooted without drive or UNC (`\foo`, `/foo`, `\`, `/`).
- `DriveRel`: Drive-relative (`C:`, `C:foo`).
- `DriveAbs`: Drive-absolute (`C:\foo`, `C:/foo`).
- `Unc`: UNC share (`\\server\share`, `//server/share`, or incomplete `\\server`).
- `VerbatimDrive`: Verbatim drive (`\\?\C:\...` or `\\?\C:`).
- `VerbatimUnc`: Verbatim UNC (`\\?\UNC\server\share\...`).
- `Verbatim`: Other verbatim (`\\?\Volume{...}\...` or `\\?\`).
- `Device`: Device namespace (`\\.\COM1`, `\\.\pipe\name`, `//./...`, non-verbatim `\\?/...` / `//?/...`, bare `\\.` / `\\?`, and DOS device UNC prefixes `\\.\UNC\server\share`, `//./UNC/...`, `\\?/UNC/...`, `//?/UNC/...`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
for p in ["docs\\a", "\\docs", "C:docs", "C:\\docs", "\\\\srv\\sh", "\\\\.\\COM1"] {
    let name = match std.path.parse_win_prefix(p).kind {
        .Relative => "Relative", .Rooted => "Rooted", .DriveRel => "DriveRel",
        .DriveAbs => "DriveAbs", .Unc => "Unc", .Device => "Device", _ => "Verbatim",
    }
    std.sys.Stdio.write_out("$p: $name\n")?
}
```


## Functions

<div class="ref-item" id="std-path-anchor_in"><a class="ref-name" href="#std-path-anchor_in">std.path.anchor_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L1177" target="_blank" rel="noopener" title="std.path.anchor_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.anchor_in(flavor: PathFlavor, base: str, path: str) -> str
```

Anchors `path` against working directory `base` under `flavor`. Matches [`std.path.join_in`](std-path.html#std-path-join_in),
except on Windows a drive-relative `path` (`C:foo`, `C:`) whose drive matches a complete `base`
(`DriveAbs`, `DriveRel`, or `\\?\C:\...`, case-insensitive) appends its remainder literally
without re-parsing prefixes (so `C:a:stream` stays on `C:`), returning `base` when empty.
Verbatim `\\?\C:\...` bases stay verbatim with no `/` rewrite or `.`/`..` folding; callers
needing ordinary Win32 folding should strip clean `\\?\` first. Bare `\\?\C:` and other-drive
paths stay unchanged.

<div class="ref-item" id="std-path-extension"><a class="ref-name" href="#std-path-extension">std.path.extension</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/posix.blood#L82" target="_blank" rel="noopener" title="std.path.extension on GitHub">std/path/posix.blood ↗</a></div>

```blood sig
pub fn std.path.extension(p: str) -> str fails { NotFound }
```

The text after the last `'.'` of `file_name(p)` (excluding a leading `'.'` on a dotfile),
or `NotFound`. An owned copy, like [`std.path.file_name`](std-path.html#std-path-file_name).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.extension("site/archive.tar.gz")?}\n")?
// A dotfile's leading dot doesn't start an extension.
let none = try { std.path.extension(".bashrc")? } catch { std.NotFound => "(none)" }
std.sys.Stdio.write_out(".bashrc: $none\n")?
```

<div class="ref-item" id="std-path-extension_in"><a class="ref-name" href="#std-path-extension_in">std.path.extension_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L1255" target="_blank" rel="noopener" title="std.path.extension_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.extension_in(flavor: PathFlavor, p: str) -> str fails { std.NotFound }
```

Owned extension of `p` under `flavor`, or `NotFound`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.extension_in(.Windows, "C:\\setup\\install.EXE")?}\n")?
// Under Posix the whole string is one name, dots and all.
std.sys.Stdio.write_out("${std.path.extension_in(.Posix, "v1.2\\tool")?}\n")?
```

<div class="ref-item" id="std-path-extension_view"><a class="ref-name" href="#std-path-extension_view">std.path.extension_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/posix.blood#L103" target="_blank" rel="noopener" title="std.path.extension_view on GitHub">std/path/posix.blood ↗</a></div>

```blood sig
pub fn std.path.extension_view(p: str) -> Option<view str>
```

Zero-copy view of [`std.path.extension`](std-path.html#std-path-extension), or `None` where it fails `NotFound`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
for p in ["report.final.pdf", "Makefile"] {
    match std.path.extension_view(p) {
        .Some(e) => std.sys.Stdio.write_out("$p -> $e\n")?,
        .None => std.sys.Stdio.write_out("$p -> none\n")?,
    }
}
```

<div class="ref-item" id="std-path-extension_view_in"><a class="ref-name" href="#std-path-extension_view_in">std.path.extension_view_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L1248" target="_blank" rel="noopener" title="std.path.extension_view_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.extension_view_in(flavor: PathFlavor, p: str) -> std.Option<view str>
```

Zero-copy view of `p`'s extension under `flavor` (after the last `'.'` of its leaf, excluding a
leading `'.'` on a dotfile), or `None`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
for p in ["C:\\music\\song.flac", "C:\\music\\.hidden"] {
    match std.path.extension_view_in(.Windows, p) {
        .Some(e) => std.sys.Stdio.write_out("$p -> $e\n")?,
        .None => std.sys.Stdio.write_out("$p -> none\n")?,
    }
}
```

<div class="ref-item" id="std-path-file_name"><a class="ref-name" href="#std-path-file_name">std.path.file_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/posix.blood#L66" target="_blank" rel="noopener" title="std.path.file_name on GitHub">std/path/posix.blood ↗</a></div>

```blood sig
pub fn std.path.file_name(p: str) -> str fails { NotFound }
```

The owned final POSIX component without trailing `'/'`, or `NotFound` for an empty path,
a `'/'` root, or a final `.` or `..`. Always splits on `'/'` only, even on Windows (so
`"C:\\dir\\file"` returns `"C:\\dir\\file"`); use [`std.path.file_name_in`](std-path.html#std-path-file_name_in) with
[`std.path.host_flavor`](std-path.html#std-path-host_flavor) for host-native Windows paths.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.file_name("/photos/2026/beach.jpg")?}\n")?
std.sys.Stdio.write_out("${std.path.file_name("/photos/2026/")?}\n")?
let dots = try { std.path.file_name("/photos/..")? } catch { std.NotFound => "(none)" }
std.sys.Stdio.write_out("$dots\n")?
```

<div class="ref-item" id="std-path-file_name_in"><a class="ref-name" href="#std-path-file_name_in">std.path.file_name_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L1225" target="_blank" rel="noopener" title="std.path.file_name_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.file_name_in(flavor: PathFlavor, p: str) -> str fails { std.NotFound }
```

Owned final component of `p` under `flavor`, or `NotFound` when empty, root, `.`, or `..`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.file_name_in(.Windows, "C:\\Users\\ada\\notes.txt")?}\n")?
// Under Posix a backslash is an ordinary byte.
std.sys.Stdio.write_out("${std.path.file_name_in(.Posix, "C:\\Users\\ada\\notes.txt")?}\n")?
```

<div class="ref-item" id="std-path-file_name_view"><a class="ref-name" href="#std-path-file_name_view">std.path.file_name_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/posix.blood#L89" target="_blank" rel="noopener" title="std.path.file_name_view on GitHub">std/path/posix.blood ↗</a></div>

```blood sig
pub fn std.path.file_name_view(p: str) -> Option<view str>
```

Zero-copy view of [`std.path.file_name`](std-path.html#std-path-file_name), or `None` where it fails `NotFound`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
// Borrows from the path instead of copying.
for p in ["/var/log/syslog", "/"] {
    match std.path.file_name_view(p) {
        .Some(v) => std.sys.Stdio.write_out("$p -> $v\n")?,
        .None => std.sys.Stdio.write_out("$p -> none\n")?,
    }
}
```

<div class="ref-item" id="std-path-file_name_view_in"><a class="ref-name" href="#std-path-file_name_view_in">std.path.file_name_view_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L1217" target="_blank" rel="noopener" title="std.path.file_name_view_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.file_name_view_in(flavor: PathFlavor, p: str) -> std.Option<view str>
```

Zero-copy view of `p`'s final component under `flavor`, or `None` when empty, root, `.`, or `..`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
for p in ["D:\\games\\save.dat", "D:\\"] {
    match std.path.file_name_view_in(.Windows, p) {
        .Some(v) => std.sys.Stdio.write_out("$p -> $v\n")?,
        .None => std.sys.Stdio.write_out("$p -> none\n")?,
    }
}
```

<div class="ref-item" id="std-path-has_win_prefix"><a class="ref-name" href="#std-path-has_win_prefix">std.path.has_win_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L427" target="_blank" rel="noopener" title="std.path.has_win_prefix on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.has_win_prefix(p: str) -> bool
```

Whether `p` carries any Windows volume prefix (drive, UNC, verbatim, or device).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
for p in ["C:\\x", "\\\\srv\\share", "\\x", "x"] {
    std.sys.Stdio.write_out("$p: ${std.path.has_win_prefix(p)}\n")?
}
```

<div class="ref-item" id="std-path-host_flavor"><a class="ref-name" href="#std-path-host_flavor">std.path.host_flavor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L37" target="_blank" rel="noopener" title="std.path.host_flavor on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.host_flavor() -> PathFlavor
```

Native path flavor of the current compilation target (`Windows` on Win32, `Posix` elsewhere).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
// Posix everywhere but Windows, including the browser's wasm.
let f = std.path.host_flavor()
std.sys.Stdio.write_out("${f is .Posix}\n")?
std.sys.Stdio.write_out("${std.path.join_in(f, "dir", "file")}\n")?
```

<div class="ref-item" id="std-path-is_abs"><a class="ref-name" href="#std-path-is_abs">std.path.is_abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/posix.blood#L16" target="_blank" rel="noopener" title="std.path.is_abs on GitHub">std/path/posix.blood ↗</a></div>

```blood sig
pub fn std.path.is_abs(p: str) -> bool
```

Whether `p` starts with `'/'`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
for p in ["/etc/hosts", "etc/hosts", "./hosts"] {
    std.sys.Stdio.write_out("$p: ${std.path.is_abs(p)}\n")?
}
```

<div class="ref-item" id="std-path-is_abs_in"><a class="ref-name" href="#std-path-is_abs_in">std.path.is_abs_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L811" target="_blank" rel="noopener" title="std.path.is_abs_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.is_abs_in(flavor: PathFlavor, p: str) -> bool
```

Whether `p` is an absolute/rooted path under `flavor`. On Windows, drive-absolute (`C:\...`,
`C:/...`), UNC (`\\server\share`, `//server/share`), verbatim (`\\?\...`), device (`\\.\...`),
and rooted (`\...`, `/...`) paths are true; drive-relative (`C:foo`) and relative paths are false.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
for p in ["C:\\Windows", "C:Windows", "\\\\server\\share", "notes.txt"] {
    std.sys.Stdio.write_out("$p: ${std.path.is_abs_in(.Windows, p)}\n")?
}
```

<div class="ref-item" id="std-path-is_fully_qualified_win"><a class="ref-name" href="#std-path-is_fully_qualified_win">std.path.is_fully_qualified_win</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L922" target="_blank" rel="noopener" title="std.path.is_fully_qualified_win on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.is_fully_qualified_win(p: str) -> bool
```

Whether `p` is a fully-qualified Windows path independent of the current drive and working
directory: drive-absolute (`C:\...`, `C:/...`), UNC with non-empty server and share
(`\\srv\share`, `//srv/share/...`), verbatim (`\\?\C:\...`, `\\?\UNC\srv\share`,
`\\?\Volume{...}`), or device (`\\.\...`, including DOS device UNC `\\.\UNC\srv\share`,
`//./UNC/...`, `\\?/UNC/...`, `//?/UNC/...`). Rejects bare rooted paths (`\foo`, `/foo`),
drive-relative paths (`C:foo`, `C:`), relative paths, and incomplete UNC, verbatim, or device
prefixes (`\\srv`, `\\?\`, `\\?\UNC`, `\\?\C:`, `\\.`, `\\.\UNC`, `\\.\UNC\srv`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
// A rooted path still depends on the current drive.
for p in ["C:\\temp", "\\temp", "C:temp", "\\\\srv\\share"] {
    std.sys.Stdio.write_out("$p: ${std.path.is_fully_qualified_win(p)}\n")?
}
```

<div class="ref-item" id="std-path-is_normalized"><a class="ref-name" href="#std-path-is_normalized">std.path.is_normalized</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/posix.blood#L25" target="_blank" rel="noopener" title="std.path.is_normalized on GitHub">std/path/posix.blood ↗</a></div>

```blood sig
pub fn std.path.is_normalized(p: str) -> bool
```

Whether POSIX path `p` is already lexically normalized (`std.path.normalize(p) == p`):
non-empty, with no repeated `'/'`, no `.` component except `"."`, no trailing `'/'` except
`"/"`, and no `..` except leading relative `..`. Purely lexical and host-independent, like
[`std.path.normalize`](std-path.html#std-path-normalize); does not inspect NUL bytes or the filesystem.

<div class="ref-item" id="std-path-is_root"><a class="ref-name" href="#std-path-is_root">std.path.is_root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/posix.blood#L10" target="_blank" rel="noopener" title="std.path.is_root on GitHub">std/path/posix.blood ↗</a></div>

```blood sig
pub fn std.path.is_root(p: str) -> bool
```

Whether `p` is one of [`std.path.ROOTS`](std-path.html#std-path-ROOTS).

<div class="ref-item" id="std-path-is_root_in"><a class="ref-name" href="#std-path-is_root_in">std.path.is_root_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L818" target="_blank" rel="noopener" title="std.path.is_root_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.is_root_in(flavor: PathFlavor, p: str) -> bool
```

Whether `p` is a root directory under `flavor` (never safe to remove as a child directory).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.is_root_in(.Posix, "/")}\n")?
std.sys.Stdio.write_out("${std.path.is_root_in(.Windows, "C:\\")}\n")?
std.sys.Stdio.write_out("${std.path.is_root_in(.Windows, "C:\\Users")}\n")?
```

<div class="ref-item" id="std-path-is_sep_in"><a class="ref-name" href="#std-path-is_sep_in">std.path.is_sep_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L48" target="_blank" rel="noopener" title="std.path.is_sep_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.is_sep_in(flavor: PathFlavor, c: u8) -> bool
```

Whether byte `c` is a path separator under `flavor`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("posix backslash: ${std.path.is_sep_in(.Posix, '\\')}\n")?
std.sys.Stdio.write_out("windows backslash: ${std.path.is_sep_in(.Windows, '\\')}\n")?
std.sys.Stdio.write_out("windows '/': ${std.path.is_sep_in(.Windows, '/')}\n")?
```

<div class="ref-item" id="std-path-is_under_in"><a class="ref-name" href="#std-path-is_under_in">std.path.is_under_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L1044" target="_blank" rel="noopener" title="std.path.is_under_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.is_under_in(flavor: PathFlavor, path: str, dir: str) -> bool
```

Whether `path` lies strictly inside directory `dir` at any depth under `flavor`.
On Windows, compares volume prefixes via `win_prefixes_match` (refusing either spelling of
the bare current-drive root), allows a bare drive-relative base like `C:` without an
intervening separator, compares directory bytes ASCII case-insensitively, and folds `'/'`
and `'\\'` outside `\\?\` verbatim paths. Compares only the text: it doesn't resolve `..`
or symlinks, so it can't confine a path by itself.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.is_under_in(.Posix, "/srv/www/index.html", "/srv/www")}\n")?
// Only whole components count, and a directory isn't under itself.
std.sys.Stdio.write_out("${std.path.is_under_in(.Posix, "/srv/www2/x", "/srv/www")}\n")?
std.sys.Stdio.write_out("${std.path.is_under_in(.Posix, "/srv/www", "/srv/www")}\n")?
std.sys.Stdio.write_out("${std.path.is_under_in(.Windows, "c:\\SRV\\x", "C:\\srv")}\n")?
```

<div class="ref-item" id="std-path-join"><a class="ref-name" href="#std-path-join">std.path.join</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/posix.blood#L39" target="_blank" rel="noopener" title="std.path.join on GitHub">std/path/posix.blood ↗</a></div>

```blood sig
pub fn std.path.join(base: str, child: str) -> str
```

Joins `base` and `child` with `'/'` under POSIX rules on every host. An empty `child` keeps
`base`; an empty `base` or a `child` starting with `'/'` returns `child`. Backslashes and
Windows volume prefixes are treated as ordinary text, not separators or roots; use
[`std.path.join_in`](std-path.html#std-path-join_in) with [`std.path.host_flavor`](std-path.html#std-path-host_flavor) for host-native Windows paths.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.join("/srv/app", "logs/today.txt")}\n")?
// An absolute child replaces the base; an empty child keeps it.
std.sys.Stdio.write_out("${std.path.join("/srv/app", "/etc/hosts")}\n")?
std.sys.Stdio.write_out("${std.path.join("/srv/app", "")}\n")?
```

<div class="ref-item" id="std-path-join_in"><a class="ref-name" href="#std-path-join_in">std.path.join_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L1120" target="_blank" rel="noopener" title="std.path.join_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.join_in(flavor: PathFlavor, base: str, child: str) -> str
```

Joins `base` and `child` under `flavor`. On POSIX matches [`std.path.join`](std-path.html#std-path-join); on Windows a
child carrying a drive/UNC/verbatim/device prefix replaces `base`, a rooted child (`\foo`,
`/foo`) keeps `base`'s volume prefix if any, `"C:"` joins without an extra separator (`"C:foo"`),
and relative children join with `'\\'` when `base` does not already end in a separator.
See [`std.path.anchor_in`](std-path.html#std-path-anchor_in) to anchor a same-drive Windows `C:foo` against a working directory.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.join_in(.Windows, "C:\\Users", "ada")}\n")?
// A child with its own drive replaces the base.
std.sys.Stdio.write_out("${std.path.join_in(.Windows, "C:\\Users", "D:\\data")}\n")?
std.sys.Stdio.write_out("${std.path.join_in(.Posix, "/usr", "bin")}\n")?
```

<div class="ref-item" id="std-path-normalize"><a class="ref-name" href="#std-path-normalize">std.path.normalize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L2016" target="_blank" rel="noopener" title="std.path.normalize on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.normalize(p: str) -> str
```

Lexically normalizes POSIX path `p`: collapses repeated `'/'`, drops `.` and trailing slashes,
and folds `..` against the preceding component (`"/a/b/../c/"` -> `"/a/c"`, `""` -> `"."`).
Matches the POSIX base operations in `std/path/posix.blood`; use [`std.path.normalize_in`](std-path.html#std-path-normalize_in) with
[`std.path.host_flavor`](std-path.html#std-path-host_flavor) for native Windows path normalization.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.normalize("/a//b/./../c/")}\n")?
std.sys.Stdio.write_out("${std.path.normalize("../x/../y")}\n")?
std.sys.Stdio.write_out("${std.path.normalize("")}\n")?
```

<div class="ref-item" id="std-path-normalize_in"><a class="ref-name" href="#std-path-normalize_in">std.path.normalize_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L1999" target="_blank" rel="noopener" title="std.path.normalize_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.normalize_in(flavor: PathFlavor, p: str) -> str
```

Lexically normalizes `p` under `flavor`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.normalize_in(.Windows, "C:/Users//ada/../bob/")}\n")?
// `..` can't climb above the drive's root.
std.sys.Stdio.write_out("${std.path.normalize_in(.Windows, "C:\\..\\..\\x")}\n")?
```

<div class="ref-item" id="std-path-parent"><a class="ref-name" href="#std-path-parent">std.path.parent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/posix.blood#L75" target="_blank" rel="noopener" title="std.path.parent on GitHub">std/path/posix.blood ↗</a></div>

```blood sig
pub fn std.path.parent(p: str) -> str fails { NotFound }
```

The owned POSIX parent (`"/a/b"` -> `"/a"`, `"/a"` -> `"/"`, `"a"` -> `""`),
or `NotFound` for an empty path or a `'/'` root. `.` and `..` give `""`. Always splits on
`'/'` only, even on Windows (so `"C:\\dir\\file"` gives `""`); use [`std.path.parent_in`](std-path.html#std-path-parent_in)
with [`std.path.host_flavor`](std-path.html#std-path-host_flavor) for host-native Windows paths.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.parent("/home/ada/notes.md")?}\n")?
std.sys.Stdio.write_out("${std.path.parent("/home")?}\n")?
// A root has no parent.
let root = try { std.path.parent("/")? } catch { std.NotFound => "(none)" }
std.sys.Stdio.write_out("/ -> $root\n")?
```

<div class="ref-item" id="std-path-parent_in"><a class="ref-name" href="#std-path-parent_in">std.path.parent_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L1206" target="_blank" rel="noopener" title="std.path.parent_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.parent_in(flavor: PathFlavor, p: str) -> str fails { std.NotFound }
```

Owned parent directory of `p` under `flavor`, or `NotFound` when empty or at a root.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.parent_in(.Windows, "C:\\Users\\ada\\notes.txt")?}\n")?
std.sys.Stdio.write_out("${std.path.parent_in(.Windows, "C:\\Users")?}\n")?
let root = try { std.path.parent_in(.Windows, "C:\\")? } catch { std.NotFound => "(none)" }
std.sys.Stdio.write_out("C:\\ -> $root\n")?
```

<div class="ref-item" id="std-path-parent_view"><a class="ref-name" href="#std-path-parent_view">std.path.parent_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/posix.blood#L96" target="_blank" rel="noopener" title="std.path.parent_view on GitHub">std/path/posix.blood ↗</a></div>

```blood sig
pub fn std.path.parent_view(p: str) -> Option<view str>
```

Zero-copy view of [`std.path.parent`](std-path.html#std-path-parent), or `None` where it fails `NotFound`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
for p in ["/var/log/syslog", "syslog", ""] {
    match std.path.parent_view(p) {
        .Some(v) => std.sys.Stdio.write_out("'$p' -> '$v'\n")?,
        .None => std.sys.Stdio.write_out("'$p' -> none\n")?,
    }
}
```

<div class="ref-item" id="std-path-parent_view_in"><a class="ref-name" href="#std-path-parent_view_in">std.path.parent_view_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L1199" target="_blank" rel="noopener" title="std.path.parent_view_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.parent_view_in(flavor: PathFlavor, p: str) -> std.Option<view str>
```

Zero-copy view of `p`'s parent directory under `flavor`, or `None` when empty or at a root.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
for p in ["D:\\games\\save.dat", "D:\\"] {
    match std.path.parent_view_in(.Windows, p) {
        .Some(v) => std.sys.Stdio.write_out("$p -> $v\n")?,
        .None => std.sys.Stdio.write_out("$p -> none\n")?,
    }
}
```

<div class="ref-item" id="std-path-parse_win_prefix"><a class="ref-name" href="#std-path-parse_win_prefix">std.path.parse_win_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L356" target="_blank" rel="noopener" title="std.path.parse_win_prefix on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.parse_win_prefix(b: [u8]) -> WinPrefix
```

Parses any leading Windows volume/UNC/verbatim/device/root prefix from raw path bytes `b`.
Zero heap allocations; works identically on UTF-8 `str` and raw `OsPath` bytes.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
let b: [u8] = "\\\\server\\share\\docs\\a.txt"
let wp = std.path.parse_win_prefix(b)
std.sys.Stdio.write_out("unc: ${wp.kind is .Unc}\n")?
std.sys.Stdio.write_out("volume: ${std.text.from_utf8_lossy(b[0..wp.prefix_end])}\n")?
std.sys.Stdio.write_out("rest: ${std.text.from_utf8_lossy(b[wp.root_end..b.len()])}\n")?
```

<div class="ref-item" id="std-path-relative"><a class="ref-name" href="#std-path-relative">std.path.relative</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L2257" target="_blank" rel="noopener" title="std.path.relative on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.relative(base: str, path: str) -> str
```

Relative POSIX path from directory `base` to `path` (`relative("/repo", "/repo/src/a.blood")`
is `"src/a.blood"`, `relative("/repo/sub", "/repo/src/a.blood")` is `"../src/a.blood"`, equal
paths give `"."`). For two relative paths, returns `""` when normalized `base` has more
leading `..` components than normalized `path` (e.g. `relative("../b", "c/d")`).
Matches the POSIX base operations in `std/path/posix.blood`; use
[`std.path.relative_in`](std-path.html#std-path-relative_in) with [`std.path.host_flavor`](std-path.html#std-path-host_flavor) for native Windows relative paths.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.relative("/repo", "/repo/src/main.blood")}\n")?
std.sys.Stdio.write_out("${std.path.relative("/repo/docs", "/repo/src/main.blood")}\n")?
std.sys.Stdio.write_out("${std.path.relative("/repo", "/repo")}\n")?
```

<div class="ref-item" id="std-path-relative_in"><a class="ref-name" href="#std-path-relative_in">std.path.relative_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L2213" target="_blank" rel="noopener" title="std.path.relative_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.relative_in(flavor: PathFlavor, base: str, path: str) -> str
```

Relative path from directory `base` to `path` under `flavor`. For two relative paths with
matching prefixes, returns `""` if normalized `base` has more leading `..` components than
normalized `path`: descending again would require a directory name neither path supplies.
On Windows, prefixes and path segments compare ASCII case-insensitively (matching
[`std.path.is_under_in`](std-path.html#std-path-is_under_in)) while preserving target casing, and differing drives return the
normalized target path.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.relative_in(.Windows, "C:\\repo", "c:\\repo\\src\\a.txt")}\n")?
// Different drives have no relative path, so the target comes back.
std.sys.Stdio.write_out("${std.path.relative_in(.Windows, "C:\\repo", "D:\\x")}\n")?
```

<div class="ref-item" id="std-path-resolve"><a class="ref-name" href="#std-path-resolve">std.path.resolve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L2410" target="_blank" rel="noopener" title="std.path.resolve on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.resolve(path: str) -> str needs { std.sys.Fs } fails { std.sys.IoError }
```

Resolves `path` against the current filesystem (`std.sys.Fs.resolve`), following symbolic links
and folding `.` and `..`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
// MemFs is an in-memory file system, so this runs anywhere.
provide { std.sys.MemFs } {
    std.sys.Fs.make_dir_all("/data/v2")?
    std.sys.Fs.symlink("/data/v2", "/data/current")?
    std.sys.Stdio.write_out("${std.path.resolve("/data/current/../v2/./")?}\n")?
    std.sys.Stdio.write_out("${std.path.resolve("/data/current")?}\n")?
}
```

<div class="ref-item" id="std-path-resolve_finish"><a class="ref-name" href="#std-path-resolve_finish">std.path.resolve_finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L2404" target="_blank" rel="noopener" title="std.path.resolve_finish on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.resolve_finish(w: ResolveWalk) -> str
```

The resolved path once [`std.path.resolve_next`](std-path.html#std-path-resolve_next) has returned `None`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
let w = std.path.resolve_start_in(.Posix, "/work", "../x/./y")
while std.path.resolve_next(mut w) is .Some(_) {}
std.sys.Stdio.write_out("${std.path.resolve_finish(w)}\n")?
```

<div class="ref-item" id="std-path-resolve_link"><a class="ref-name" href="#std-path-resolve_link">std.path.resolve_link</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L2357" target="_blank" rel="noopener" title="std.path.resolve_link on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.resolve_link(mut w: ResolveWalk, target: str, raw_path: str) fails { std.sys.IoError }
```

Records that the candidate just returned by [`std.path.resolve_next`](std-path.html#std-path-resolve_next) is a symbolic link to
`target`, rewinding that component and prepending `target`'s components to the walk. Fails
`ELOOP` past [`std.path.MAX_SYMLINKS`](std-path.html#std-path-MAX_SYMLINKS) expansions.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
// Pretend /srv/current is a link to releases/7.
let w = std.path.resolve_start_in(.Posix, "", "/srv/current/app.bin")
while std.path.resolve_next(mut w) is .Some(c) {
    std.sys.Stdio.write_out("check $c\n")?
    if c == "/srv/current" { std.path.resolve_link(mut w, "releases/7", c)? }
}
std.sys.Stdio.write_out("= ${std.path.resolve_finish(w)}\n")?
```

<div class="ref-item" id="std-path-resolve_next"><a class="ref-name" href="#std-path-resolve_next">std.path.resolve_next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L2334" target="_blank" rel="noopener" title="std.path.resolve_next on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.resolve_next(mut w: ResolveWalk) -> std.Option<str>
```

Advances `w` past `.` and `..` components to the next candidate path whose final component
should be tested for a symbolic link, or `None` when the walk is complete.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
let w = std.path.resolve_start_in(.Posix, "", "/a/./b/../c")
// `.` and `..` are folded without a candidate of their own.
while std.path.resolve_next(mut w) is .Some(c) {
    std.sys.Stdio.write_out("$c\n")?
}
```

<div class="ref-item" id="std-path-resolve_start"><a class="ref-name" href="#std-path-resolve_start">std.path.resolve_start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L2328" target="_blank" rel="noopener" title="std.path.resolve_start on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.resolve_start(base: str, path: str) -> ResolveWalk
```

Starts a POSIX symlink-aware walk of `path` anchored at `base` (ignored when `base` is empty
or `path` is absolute). Matches `MemFs` and the POSIX operations in `std/path/posix.blood`; use
[`std.path.resolve_start_in`](std-path.html#std-path-resolve_start_in) with [`std.path.host_flavor`](std-path.html#std-path-host_flavor) for native Windows resolution.

<div class="ref-item" id="std-path-resolve_start_in"><a class="ref-name" href="#std-path-resolve_start_in">std.path.resolve_start_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L2286" target="_blank" rel="noopener" title="std.path.resolve_start_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.resolve_start_in(flavor: PathFlavor, base: str, path: str) -> ResolveWalk
```

Starts a symlink-aware walk of `path` anchored at `base` under `flavor` (ignoring `base` when
`base` is empty or `path` is absolute/prefixed).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
// Each candidate is one more component; a file system would check it for a link.
let w = std.path.resolve_start_in(.Posix, "/home/ada", "src/../docs/a.md")
while std.path.resolve_next(mut w) is .Some(c) {
    std.sys.Stdio.write_out("check $c\n")?
}
std.sys.Stdio.write_out("= ${std.path.resolve_finish(w)}\n")?
```

<div class="ref-item" id="std-path-split_paths"><a class="ref-name" href="#std-path-split_paths">std.path.split_paths</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L1032" target="_blank" rel="noopener" title="std.path.split_paths on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.split_paths(raw: str) -> std.Vec<str>
```

Splits a `PATH`-style search-list string using the host target's [`std.path.host_flavor`](std-path.html#std-path-host_flavor).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
// Splits a PATH value on ':' here, ';' on Windows.
for dir in std.path.split_paths("/usr/local/bin:/usr/bin:/bin") {
    std.sys.Stdio.write_out("$dir\n")?
}
```

<div class="ref-item" id="std-path-split_paths_in"><a class="ref-name" href="#std-path-split_paths_in">std.path.split_paths_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L979" target="_blank" rel="noopener" title="std.path.split_paths_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.split_paths_in(flavor: PathFlavor, raw: str) -> std.Vec<str>
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
for dir in std.path.split_paths_in(.Windows, "C:\\Windows;C:\\Tools;") {
    std.sys.Stdio.write_out("[$dir]\n")?
}
```

<div class="ref-item" id="std-path-temp_base_of_in"><a class="ref-name" href="#std-path-temp_base_of_in">std.path.temp_base_of_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L1107" target="_blank" rel="noopener" title="std.path.temp_base_of_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.temp_base_of_in(flavor: PathFlavor, from_env: str) -> str
```

Normalizes a raw env temp directory string under `flavor`: empty falls back to `"/tmp"`,
trailing separators are trimmed, and roots (`"/"`, `"\\"`, `"C:\\"`, `"C:/"`, `"\\\\srv\\sh\\"`,
`"\\\\?\\C:\\"`) are preserved intact.

<div class="ref-item" id="std-path-trim_dir_in"><a class="ref-name" href="#std-path-trim_dir_in">std.path.trim_dir_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L1088" target="_blank" rel="noopener" title="std.path.trim_dir_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.trim_dir_in(flavor: PathFlavor, p: str) -> str
```

Trims trailing separators from directory path `p` under `flavor` while preserving roots
(`"C:\\Temp\\"` -> `"C:\\Temp"`, `"C:\\\\"` -> `"C:\\"`, `"///"` -> `"/"`, `""` -> `""`).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.trim_dir_in(.Windows, "C:\\Temp\\\\")}\n")?
// Roots stay roots.
std.sys.Stdio.write_out("${std.path.trim_dir_in(.Windows, "C:\\\\")}\n")?
std.sys.Stdio.write_out("${std.path.trim_dir_in(.Posix, "///")}\n")?
```

<div class="ref-item" id="std-path-trim_slashes"><a class="ref-name" href="#std-path-trim_slashes">std.path.trim_slashes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/posix.blood#L31" target="_blank" rel="noopener" title="std.path.trim_slashes on GitHub">std/path/posix.blood ↗</a></div>

```blood sig
pub fn std.path.trim_slashes(p: str) -> u64
```

Byte length after stripping all trailing slashes, including the root slash.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
for p in ["/tmp//", "/", "a/b"] {
    std.sys.Stdio.write_out("'$p' -> ${std.path.trim_slashes(p)}\n")?
}
```

<div class="ref-item" id="std-path-win_has_parent_segment"><a class="ref-name" href="#std-path-win_has_parent_segment">std.path.win_has_parent_segment</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L866" target="_blank" rel="noopener" title="std.path.win_has_parent_segment on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.win_has_parent_segment(b: [u8], wp: WinPrefix) -> bool
```

Whether non-verbatim Windows path `b` contains a `..` component after `wp.root_end`.
Always returns `false` for strict verbatim (`\\?\`) paths where Win32 does not fold `..`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
// Verbatim paths keep `..` as a literal name.
for p in ["C:\\a\\..\\b", "C:\\a..b\\c", "\\\\?\\C:\\a\\..\\b"] {
    let b: [u8] = p
    std.sys.Stdio.write_out("$p: ${std.path.win_has_parent_segment(b, std.path.parse_win_prefix(b))}\n")?
}
```

<div class="ref-item" id="std-path-win_is_verbatim_path"><a class="ref-name" href="#std-path-win_is_verbatim_path">std.path.win_is_verbatim_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L246" target="_blank" rel="noopener" title="std.path.win_is_verbatim_path on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.win_is_verbatim_path(p: str) -> bool
```

Whether `p` already carries a verbatim (`\\?\`) or device (`\\.\`) prefix, so a caller never
prefixes it twice or rewrites the separators Win32 requires verbatim paths to keep.

<div class="ref-item" id="std-path-win_kind_is_verbatim"><a class="ref-name" href="#std-path-win_kind_is_verbatim">std.path.win_kind_is_verbatim</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L196" target="_blank" rel="noopener" title="std.path.win_kind_is_verbatim on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.win_kind_is_verbatim(kind: WinPrefixKind) -> bool
```

Whether a path of `kind` is left exactly as written: verbatim (`\\?\`) and device (`\\.\`)
paths are never long-path prefixed, and `normalize_in` does not fold their `.` or `..`.
Separator rules are `win_kind_seps_literal`'s, not this.

<div class="ref-item" id="std-path-win_kind_seps_literal"><a class="ref-name" href="#std-path-win_kind_seps_literal">std.path.win_kind_seps_literal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L211" target="_blank" rel="noopener" title="std.path.win_kind_seps_literal on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.win_kind_seps_literal(kind: WinPrefixKind) -> bool
```

Whether `'/'` is a literal name byte (only `'\\'` separates) in a path of `kind`. Only the
verbatim `\\?\` kinds: Win32 converts `'/'` to `'\\'` in device (`\\.\`, `//./`) paths
like any other non-verbatim path.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
// In a verbatim \\?\ path, '/' is part of a name.
for p in ["\\\\?\\C:\\a/b", "C:\\a/b"] {
    let kind = std.path.parse_win_prefix(p).kind
    std.sys.Stdio.write_out("$p: ${std.path.win_kind_seps_literal(kind)}\n")?
}
```

<div class="ref-item" id="std-path-win_long_prefix"><a class="ref-name" href="#std-path-win_long_prefix">std.path.win_long_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L375" target="_blank" rel="noopener" title="std.path.win_long_prefix on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.win_long_prefix(path: str, utf16_len: u64, has_dot: bool) -> WinLongPrefix
```

The long-path prefix Win32 needs for `path`, whose exact UTF-16 length is `utf16_len` and which
carries a dot segment when `has_dot`. A path already verbatim (`\\?\`) or device (`\\.\`) prefixed,
shorter than 248 UTF-16 code units, or with a dot segment takes none; otherwise a drive-absolute
path takes `\\?\` and a UNC one `\\?\UNC\`. The Win32 PAL writes exactly the prefix this returns,
so the two never disagree about what needs prefixing.

<div class="ref-item" id="std-path-win_mkdir_ends"><a class="ref-name" href="#std-path-win_mkdir_ends">std.path.win_mkdir_ends</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L897" target="_blank" rel="noopener" title="std.path.win_mkdir_ends on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.win_mkdir_ends(b: [u8]) -> Option<std.Vec<u64>>
```

Every directory prefix of `b` that `mkdir` must create, as byte end offsets in ascending
order: each `b[0..end]` slice adds exactly one component past the previous one. Returns `None`
when `b` is empty or its Windows volume/UNC/verbatim prefix is incomplete (`\\?`, `\\?\C:`,
`\\?\UNC\srv`, `\\.`, `\\server`, ...). Trailing separators are trimmed and the root or
prefix itself is never a step. A verbatim `\\?\` prefix treats `'/'` as a literal name byte,
so `\\?\C:\a/\b` yields `\\?\C:\a/` and `\\?\C:\a/\b`; other Windows paths split on
both `'\\'` and `'/'`. Complete roots yield an empty vector.

<div class="ref-item" id="std-path-win_next_dir_end"><a class="ref-name" href="#std-path-win_next_dir_end">std.path.win_next_dir_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L881" target="_blank" rel="noopener" title="std.path.win_next_dir_end on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.win_next_dir_end(b: [u8], from: u64, end: u64, verbatim: bool) -> u64
```

Returns the byte end of the next directory component in `b[from..end]` (strictly `> from`),
or `0u64` if `b[from..end]` contains only separators or is empty.

<div class="ref-item" id="std-path-win_prefix_is_complete"><a class="ref-name" href="#std-path-win_prefix_is_complete">std.path.win_prefix_is_complete</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L831" target="_blank" rel="noopener" title="std.path.win_prefix_is_complete on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.win_prefix_is_complete(b: [u8], wp: WinPrefix) -> bool
```

Whether raw bytes `b` under parsed prefix `wp` carry enough of a Windows volume, UNC,
verbatim, or device prefix to name a stable root: UNC needs a server and a non-empty share,
verbatim drive needs its trailing separator (`\\?\C:\`), verbatim UNC needs a server and
non-empty share (`\\?\UNC\srv\share`), DOS device UNC prefixes (`\\.\UNC`, `//./UNC`,
`\\?/UNC`, `//?/UNC`) also need a non-empty server and share, bare `\\?\` /
`\\?\UNC` are incomplete, bare two-separator UNC introducers (`\\`, `//`, `\/`, `/\`)
are incomplete, and device needs a name past `\\.\`. Relative and drive paths are always
complete; rooted paths are complete except bare two-separator UNC introducers.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
for p in ["\\\\srv\\share", "\\\\srv", "C:\\x"] {
    let b: [u8] = p
    let ok = std.path.win_prefix_is_complete(b, std.path.parse_win_prefix(b))
    std.sys.Stdio.write_out("$p: $ok\n")?
}
```

<div class="ref-item" id="std-path-win_trim_end"><a class="ref-name" href="#std-path-win_trim_end">std.path.win_trim_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L858" target="_blank" rel="noopener" title="std.path.win_trim_end on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.win_trim_end(b: [u8], wp: WinPrefix) -> u64
```

Byte offset in `b` after trimming trailing separators down to the parsed prefix's root floor
(never stripping bytes below `wp.root_end`, and treating `'/'` as literal in verbatim paths).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
for p in ["C:\\Temp\\\\", "C:\\\\"] {
    let b: [u8] = p
    let end = std.path.win_trim_end(b, std.path.parse_win_prefix(b))
    std.sys.Stdio.write_out("$p -> ${std.text.from_utf8_lossy(b[0..end])}\n")?
}
```

<div class="ref-item" id="std-path-with_extension"><a class="ref-name" href="#std-path-with_extension">std.path.with_extension</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/posix.blood#L110" target="_blank" rel="noopener" title="std.path.with_extension on GitHub">std/path/posix.blood ↗</a></div>

```blood sig
pub fn std.path.with_extension(p: str, ext: str) -> str fails { NotFound }
```

Returns `p` with its POSIX leaf extension replaced by `ext`, or fails `NotFound` when `p` has
no file name (see [`std.path.with_extension_in`](std-path.html#std-path-with_extension_in) for dotfile, empty-`ext`, and separator rules).

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.with_extension("out/page.md", "html")?}\n")?
std.sys.Stdio.write_out("${std.path.with_extension(".bashrc", "bak")?}\n")?
let none = try { std.path.with_extension("/", "txt")? } catch { std.NotFound => "(no file name)" }
std.sys.Stdio.write_out("$none\n")?
```

<div class="ref-item" id="std-path-with_extension_in"><a class="ref-name" href="#std-path-with_extension_in">std.path.with_extension_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L1288" target="_blank" rel="noopener" title="std.path.with_extension_in on GitHub">std/path.blood ↗</a></div>

```blood sig
pub fn std.path.with_extension_in(flavor: PathFlavor, p: str, ext: str) -> str fails { std.NotFound }
```

Returns `p` with its leaf extension replaced by `ext` under `flavor`, or fails `NotFound` when
`p` has no file name (empty, root/prefix, `.`, or `..`, matching `file_name_in`). Trailing
separators are trimmed and dotfiles keep their leading `'.'` (`".bashrc"` -> `".bashrc.bak"`,
`".env.local"` -> `".env.prod"`). A single leading `'.'` on `ext` is stripped (`".md"` and
`"md"` both yield `".md"`); an empty `ext` (or `"."`) removes the existing extension and its
`'.'`, while any remaining bytes are appended verbatim after `'.'`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.with_extension_in(.Windows, "C:\\docs\\a.txt", ".md")?}\n")?
std.sys.Stdio.write_out("${std.path.with_extension_in(.Windows, "C:\\docs\\.env.local", "prod")?}\n")?
// An empty extension removes it.
std.sys.Stdio.write_out("${std.path.with_extension_in(.Windows, "C:\\docs\\a.txt", "")?}\n")?
```


## Constants

<div class="ref-item" id="std-path-MAX_SYMLINKS"><a class="ref-name" href="#std-path-MAX_SYMLINKS">std.path.MAX_SYMLINKS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L7" target="_blank" rel="noopener" title="std.path.MAX_SYMLINKS on GitHub">std/path.blood ↗</a></div>

```blood sig
pub const std.path.MAX_SYMLINKS: u64
```

Maximum symlink expansions in one `resolve` before failing `ELOOP`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.NotFound, std.Malformed }">Example</p>

```blood show
std.sys.Stdio.write_out("${std.path.MAX_SYMLINKS}\n")?
// A link to itself hits the limit and fails with ELOOP.
let w = std.path.resolve_start_in(.Posix, "", "/loop")
let msg = try {
    while std.path.resolve_next(mut w) is .Some(c) { std.path.resolve_link(mut w, "/loop", c)? }
    "resolved"
} catch { std.sys.IoError { .. } => "gave up after ${w.hops} links" }
std.sys.Stdio.write_out("$msg\n")?
```

<div class="ref-item" id="std-path-ROOTS"><a class="ref-name" href="#std-path-ROOTS">std.path.ROOTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path/posix.blood#L6" target="_blank" rel="noopener" title="std.path.ROOTS on GitHub">std/path/posix.blood ↗</a></div>

```blood sig
pub const std.path.ROOTS: [str; 2]
```

The directories every in-memory filesystem answers for: `/` and `.` themselves.

<div class="ref-item" id="std-path-WIN_TEMP_VARS"><a class="ref-name" href="#std-path-WIN_TEMP_VARS">std.path.WIN_TEMP_VARS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood#L10" target="_blank" rel="noopener" title="std.path.WIN_TEMP_VARS on GitHub">std/path.blood ↗</a></div>

```blood sig
pub const std.path.WIN_TEMP_VARS: [str; 3]
```

Windows temp directory environment variable lookup order (`TEMP`, `TMP`, `TMPDIR`).


## Trait implementations

<p class="ref-impls"><code id="std-path-Default_for_OsPath">std.Default for std.path.OsPath</code> <code id="std-path-Eq_for_OsPath">std.Eq for std.path.OsPath</code> <code id="std-path-Eq_for_PathFlavor">std.Eq for std.path.PathFlavor</code> <code id="std-path-Eq_for_WinLongPrefix">std.Eq for std.path.WinLongPrefix</code> <code id="std-path-Eq_for_WinPrefix">std.Eq for std.path.WinPrefix</code> <code id="std-path-Eq_for_WinPrefixKind">std.Eq for std.path.WinPrefixKind</code> <code id="std-path-Hash_for_OsPath">std.Hash for std.path.OsPath</code> <code id="std-path-Ord_for_OsPath">std.Ord for std.path.OsPath</code> <code id="std-path-Show_for_OsPath">std.Show for std.path.OsPath</code></p>


## Files

| File | Items |
|---|---|
| [std/path.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/path.blood) | 47 |
| [std/path/os_path.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/path/os_path.blood) | 47 |
| [std/path/posix.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/path/posix.blood) | 13 |
