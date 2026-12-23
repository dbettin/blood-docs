---
title: std/path
description: Paths: join, normalize, relative, Windows and POSIX flavors. 105 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/path.blood](#std-path-blood) | 46 |
| [std/path/os_path.blood](#std-path-os-path-blood) | 47 |
| [std/path/posix.blood](#std-path-posix-blood) | 12 |

## std/path.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-path-ResolveWalk"><a class="ref-name" href="#std-path-ResolveWalk">std.path.ResolveWalk</a></div>

```blood sig
pub struct ResolveWalk
```

Incremental state for symlink-aware path resolution, shared by `std.sys.SystemFs` and `std.r#test.MemFs` so every filesystem layer resolves `.`, `..` and symbolic links by one rule.

<div class="ref-item" id="std-path-WinPrefix"><a class="ref-name" href="#std-path-WinPrefix">std.path.WinPrefix</a></div>

```blood sig
pub struct WinPrefix
```

Parsed Windows prefix geometry over a byte slice `b`: - `b[0..prefix_end]` is the non-removable volume/prefix (`C:`, `\\server\share`, `\\?\C:`, `\\?\UNC\server\share`, `\\.\COM1`, or empty for `Relative`/`Rooted`).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-path-PathFlavor"><a class="ref-name" href="#std-path-PathFlavor">std.path.PathFlavor</a></div>

```blood sig
pub enum PathFlavor
```

Path syntax rules: POSIX (`'/'` only, no volume prefixes) or Windows (`'/'` and `'\\'`, drive letters, UNC shares, `\\?\` verbatim, and `\\.\` device prefixes).

<div class="ref-item" id="std-path-WinLongPrefix"><a class="ref-name" href="#std-path-WinLongPrefix">std.path.WinLongPrefix</a></div>

```blood sig
pub enum WinLongPrefix
```

The Win32 long-path prefix a path needs: `\\?\` for a drive-absolute path, `\\?\UNC\` for a UNC share, and none for anything else.

<div class="ref-item" id="std-path-WinPrefixKind"><a class="ref-name" href="#std-path-WinPrefixKind">std.path.WinPrefixKind</a></div>

```blood sig
pub enum WinPrefixKind
```

Kind of leading Windows path prefix recognized by [`std.path.parse_win_prefix`](std-path.html#std-path-parse_win_prefix).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-path-MAX_SYMLINKS"><a class="ref-name" href="#std-path-MAX_SYMLINKS">std.path.MAX_SYMLINKS</a></div>

```blood sig
pub const MAX_SYMLINKS: u64
```

Maximum symlink expansions in one `resolve` before failing `ELOOP`.

<div class="ref-item" id="std-path-WIN_TEMP_VARS"><a class="ref-name" href="#std-path-WIN_TEMP_VARS">std.path.WIN_TEMP_VARS</a></div>

```blood sig
pub const WIN_TEMP_VARS: [str; 3]
```

Windows temp directory environment variable lookup order (`TEMP`, `TMP`, `TMPDIR`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-path-extension_in"><a class="ref-name" href="#std-path-extension_in">std.path.extension_in</a></div>

```blood sig
pub fn extension_in(flavor: PathFlavor, p: str) -> str fails { std.NotFound }
```

Owned extension of `p` under `flavor`, or `NotFound`.

<div class="ref-item" id="std-path-extension_view_in"><a class="ref-name" href="#std-path-extension_view_in">std.path.extension_view_in</a></div>

```blood sig
pub fn extension_view_in(flavor: PathFlavor, p: str) -> std.Option<view str>
```

Zero-copy view of `p`'s extension under `flavor` (after the last `'.'` of its leaf, excluding a leading `'.'` on a dotfile), or `None`.

<div class="ref-item" id="std-path-file_name_in"><a class="ref-name" href="#std-path-file_name_in">std.path.file_name_in</a></div>

```blood sig
pub fn file_name_in(flavor: PathFlavor, p: str) -> str fails { std.NotFound }
```

Owned final component of `p` under `flavor`, or `NotFound` when empty, root, `.`, or `..`.

<div class="ref-item" id="std-path-file_name_view_in"><a class="ref-name" href="#std-path-file_name_view_in">std.path.file_name_view_in</a></div>

```blood sig
pub fn file_name_view_in(flavor: PathFlavor, p: str) -> std.Option<view str>
```

Zero-copy view of `p`'s final component under `flavor`, or `None` when empty, root, `.`, or `..`.

<div class="ref-item" id="std-path-has_win_prefix"><a class="ref-name" href="#std-path-has_win_prefix">std.path.has_win_prefix</a></div>

```blood sig
pub fn has_win_prefix(p: str) -> bool
```

Whether `p` carries any Windows volume prefix (drive, UNC, verbatim, or device).

<div class="ref-item" id="std-path-host_flavor"><a class="ref-name" href="#std-path-host_flavor">std.path.host_flavor</a></div>

```blood sig
pub fn host_flavor() -> PathFlavor
```

Native path flavor of the current compilation target (`Windows` on Win32, `Posix` elsewhere).

<div class="ref-item" id="std-path-is_abs_in"><a class="ref-name" href="#std-path-is_abs_in">std.path.is_abs_in</a></div>

```blood sig
pub fn is_abs_in(flavor: PathFlavor, p: str) -> bool
```

Whether `p` is an absolute/rooted path under `flavor`.

<div class="ref-item" id="std-path-is_fully_qualified_win"><a class="ref-name" href="#std-path-is_fully_qualified_win">std.path.is_fully_qualified_win</a></div>

```blood sig
pub fn is_fully_qualified_win(p: str) -> bool
```

Whether `p` is a fully-qualified Windows path independent of the current drive and working directory: drive-absolute (`C:\...`, `C:/...`), UNC with non-empty server and share (`\\srv\share`, `//srv/share/...`), verbatim (`\\?\C:\...`, `\\?\UNC\srv\share`, `\\?\Volume{...}`), or device (`\\.\...`, including DOS device UNC `\\.\UNC\srv\share`, `//./UNC/...`, `\\?/UNC/...`, `//?/UNC/...`).

<div class="ref-item" id="std-path-is_root_in"><a class="ref-name" href="#std-path-is_root_in">std.path.is_root_in</a></div>

```blood sig
pub fn is_root_in(flavor: PathFlavor, p: str) -> bool
```

Whether `p` is a root directory under `flavor` (never safe to remove as a child directory).

<div class="ref-item" id="std-path-is_sep_in"><a class="ref-name" href="#std-path-is_sep_in">std.path.is_sep_in</a></div>

```blood sig
pub fn is_sep_in(flavor: PathFlavor, c: u8) -> bool
```

Whether byte `c` is a path separator under `flavor`.

<div class="ref-item" id="std-path-is_under_in"><a class="ref-name" href="#std-path-is_under_in">std.path.is_under_in</a></div>

```blood sig
pub fn is_under_in(flavor: PathFlavor, path: str, dir: str) -> bool
```

Whether `path` lies strictly inside directory `dir` at any depth under `flavor`.

<div class="ref-item" id="std-path-join_in"><a class="ref-name" href="#std-path-join_in">std.path.join_in</a></div>

```blood sig
pub fn join_in(flavor: PathFlavor, base: str, child: str) -> str
```

Joins `base` and `child` under `flavor`.

<div class="ref-item" id="std-path-normalize"><a class="ref-name" href="#std-path-normalize">std.path.normalize</a></div>

```blood sig
pub fn normalize(p: str) -> str
```

Lexically normalizes POSIX path `p`: collapses repeated `'/'`, drops `.` and trailing slashes, and folds `..` against the preceding component (`"/a/b/../c/"` -> `"/a/c"`, `""` -> `"."`).

<div class="ref-item" id="std-path-normalize_in"><a class="ref-name" href="#std-path-normalize_in">std.path.normalize_in</a></div>

```blood sig
pub fn normalize_in(flavor: PathFlavor, p: str) -> str
```

Lexically normalizes `p` under `flavor`.

<div class="ref-item" id="std-path-parent_in"><a class="ref-name" href="#std-path-parent_in">std.path.parent_in</a></div>

```blood sig
pub fn parent_in(flavor: PathFlavor, p: str) -> str fails { std.NotFound }
```

Owned parent directory of `p` under `flavor`, or `NotFound` when empty or at a root.

<div class="ref-item" id="std-path-parent_view_in"><a class="ref-name" href="#std-path-parent_view_in">std.path.parent_view_in</a></div>

```blood sig
pub fn parent_view_in(flavor: PathFlavor, p: str) -> std.Option<view str>
```

Zero-copy view of `p`'s parent directory under `flavor`, or `None` when empty or at a root.

<div class="ref-item" id="std-path-parse_win_prefix"><a class="ref-name" href="#std-path-parse_win_prefix">std.path.parse_win_prefix</a></div>

```blood sig
pub fn parse_win_prefix(b: [u8]) -> WinPrefix
```

Parses any leading Windows volume/UNC/verbatim/device/root prefix from raw path bytes `b`.

<div class="ref-item" id="std-path-relative"><a class="ref-name" href="#std-path-relative">std.path.relative</a></div>

```blood sig
pub fn relative(base: str, path: str) -> str
```

Relative POSIX path from directory `base` to `path` (`relative("/repo", "/repo/src/a.blood")` is `"src/a.blood"`, `relative("/repo/sub", "/repo/src/a.blood")` is `"../src/a.blood"`, equal paths give `"."`).

<div class="ref-item" id="std-path-relative_in"><a class="ref-name" href="#std-path-relative_in">std.path.relative_in</a></div>

```blood sig
pub fn relative_in(flavor: PathFlavor, base: str, path: str) -> str
```

Relative path from directory `base` to `path` under `flavor`.

<div class="ref-item" id="std-path-resolve"><a class="ref-name" href="#std-path-resolve">std.path.resolve</a></div>

```blood sig
pub fn resolve(path: str) -> str needs { std.sys.Fs } fails { std.sys.IoError }
```

Resolves `path` against the current filesystem (`std.sys.Fs.resolve`), following symbolic links and folding `.` and `..`.

<div class="ref-item" id="std-path-resolve_finish"><a class="ref-name" href="#std-path-resolve_finish">std.path.resolve_finish</a></div>

```blood sig
pub fn resolve_finish(w: ResolveWalk) -> str
```

The resolved path once [`std.path.resolve_next`](std-path.html#std-path-resolve_next) has returned `None`.

<div class="ref-item" id="std-path-resolve_link"><a class="ref-name" href="#std-path-resolve_link">std.path.resolve_link</a></div>

```blood sig
pub fn resolve_link(mut w: ResolveWalk, target: str, raw_path: str) fails { std.sys.IoError }
```

Records that the candidate just returned by [`std.path.resolve_next`](std-path.html#std-path-resolve_next) is a symbolic link to `target`, rewinding that component and prepending `target`'s components to the walk.

<div class="ref-item" id="std-path-resolve_next"><a class="ref-name" href="#std-path-resolve_next">std.path.resolve_next</a></div>

```blood sig
pub fn resolve_next(mut w: ResolveWalk) -> std.Option<str>
```

Advances `w` past `.` and `..` components to the next candidate path whose final component should be tested for a symbolic link, or `None` when the walk is complete.

<div class="ref-item" id="std-path-resolve_start"><a class="ref-name" href="#std-path-resolve_start">std.path.resolve_start</a></div>

```blood sig
pub fn resolve_start(base: str, path: str) -> ResolveWalk
```

Starts a POSIX symlink-aware walk of `path` anchored at `base` (ignored when `base` is empty or `path` is absolute).

<div class="ref-item" id="std-path-resolve_start_in"><a class="ref-name" href="#std-path-resolve_start_in">std.path.resolve_start_in</a></div>

```blood sig
pub fn resolve_start_in(flavor: PathFlavor, base: str, path: str) -> ResolveWalk
```

Starts a symlink-aware walk of `path` anchored at `base` under `flavor` (ignoring `base` when `base` is empty or `path` is absolute/prefixed).

<div class="ref-item" id="std-path-split_paths"><a class="ref-name" href="#std-path-split_paths">std.path.split_paths</a></div>

```blood sig
pub fn split_paths(raw: str) -> std.Vec<str>
```

Splits a `PATH`-style search-list string using the host target's [`std.path.host_flavor`](std-path.html#std-path-host_flavor).

<div class="ref-item" id="std-path-split_paths_in"><a class="ref-name" href="#std-path-split_paths_in">std.path.split_paths_in</a></div>

```blood sig
pub fn split_paths_in(flavor: PathFlavor, raw: str) -> std.Vec<str>
```

<div class="ref-item" id="std-path-temp_base_of_in"><a class="ref-name" href="#std-path-temp_base_of_in">std.path.temp_base_of_in</a></div>

```blood sig
pub fn temp_base_of_in(flavor: PathFlavor, from_env: str) -> str
```

Normalizes a raw env temp directory string under `flavor`: empty falls back to `"/tmp"`, trailing separators are trimmed, and roots (`"/"`, `"\\"`, `"C:\\"`, `"C:/"`, `"\\\\srv\\sh\\"`, `"\\\\?\\C:\\"`) are preserved intact.

<div class="ref-item" id="std-path-trim_dir_in"><a class="ref-name" href="#std-path-trim_dir_in">std.path.trim_dir_in</a></div>

```blood sig
pub fn trim_dir_in(flavor: PathFlavor, p: str) -> str
```

Trims trailing separators from directory path `p` under `flavor` while preserving roots (`"C:\\Temp\\"` -> `"C:\\Temp"`, `"C:\\\\"` -> `"C:\\"`, `"///"` -> `"/"`, `""` -> `""`).

<div class="ref-item" id="std-path-win_has_parent_segment"><a class="ref-name" href="#std-path-win_has_parent_segment">std.path.win_has_parent_segment</a></div>

```blood sig
pub fn win_has_parent_segment(b: [u8], wp: WinPrefix) -> bool
```

Whether non-verbatim Windows path `b` contains a `..` component after `wp.root_end`.

<div class="ref-item" id="std-path-win_is_verbatim_path"><a class="ref-name" href="#std-path-win_is_verbatim_path">std.path.win_is_verbatim_path</a></div>

```blood sig
pub fn win_is_verbatim_path(p: str) -> bool
```

Whether `p` already carries a verbatim (`\\?\`) or device (`\\.\`) prefix, so a caller never prefixes it twice or rewrites the separators Win32 requires verbatim paths to keep.

<div class="ref-item" id="std-path-win_kind_is_verbatim"><a class="ref-name" href="#std-path-win_kind_is_verbatim">std.path.win_kind_is_verbatim</a></div>

```blood sig
pub fn win_kind_is_verbatim(kind: WinPrefixKind) -> bool
```

Whether a path of `kind` is left exactly as written: verbatim (`\\?\`) and device (`\\.\`) paths are never long-path prefixed, and `normalize_in` does not fold their `.` or `..`.

<div class="ref-item" id="std-path-win_kind_seps_literal"><a class="ref-name" href="#std-path-win_kind_seps_literal">std.path.win_kind_seps_literal</a></div>

```blood sig
pub fn win_kind_seps_literal(kind: WinPrefixKind) -> bool
```

Whether `'/'` is a literal name byte (only `'\\'` separates) in a path of `kind`.

<div class="ref-item" id="std-path-win_long_prefix"><a class="ref-name" href="#std-path-win_long_prefix">std.path.win_long_prefix</a></div>

```blood sig
pub fn win_long_prefix(path: str, utf16_len: u64, has_dot: bool) -> WinLongPrefix
```

The long-path prefix Win32 needs for `path`, whose exact UTF-16 length is `utf16_len` and which carries a dot segment when `has_dot`.

<div class="ref-item" id="std-path-win_mkdir_ends"><a class="ref-name" href="#std-path-win_mkdir_ends">std.path.win_mkdir_ends</a></div>

```blood sig
pub fn win_mkdir_ends(b: [u8]) -> Option<std.Vec<u64>>
```

Every directory prefix of `b` that `mkdir` must create, as byte end offsets in ascending order: each `b[0..end]` slice adds exactly one component past the previous one.

<div class="ref-item" id="std-path-win_next_dir_end"><a class="ref-name" href="#std-path-win_next_dir_end">std.path.win_next_dir_end</a></div>

```blood sig
pub fn win_next_dir_end(b: [u8], from: u64, end: u64, verbatim: bool) -> u64
```

Returns the byte end of the next directory component in `b[from..end]` (strictly `> from`), or `0u64` if `b[from..end]` contains only separators or is empty.

<div class="ref-item" id="std-path-win_prefix_is_complete"><a class="ref-name" href="#std-path-win_prefix_is_complete">std.path.win_prefix_is_complete</a></div>

```blood sig
pub fn win_prefix_is_complete(b: [u8], wp: WinPrefix) -> bool
```

Whether raw bytes `b` under parsed prefix `wp` carry enough of a Windows volume, UNC, verbatim, or device prefix to name a stable root: UNC needs a server and a non-empty share, verbatim drive needs its trailing separator (`\\?\C:\`), verbatim UNC needs a server and non-empty share (`\\?\UNC\srv\share`), DOS device UNC prefixes (`\\.\UNC`, `//./UNC`, `\\?/UNC`, `//?/UNC`) also need a non-empty server and share, bare `\\?\` / `\\?\UNC` are incomplete, bare two-separator UNC introducers (`\\`, `//`, `\/`, `/\`) are incomplete, and device needs a name past `\\.\`.

<div class="ref-item" id="std-path-win_trim_end"><a class="ref-name" href="#std-path-win_trim_end">std.path.win_trim_end</a></div>

```blood sig
pub fn win_trim_end(b: [u8], wp: WinPrefix) -> u64
```

Byte offset in `b` after trimming trailing separators down to the parsed prefix's root floor (never stripping bytes below `wp.root_end`, and treating `'/'` as literal in verbatim paths).

<div class="ref-item" id="std-path-with_extension_in"><a class="ref-name" href="#std-path-with_extension_in">std.path.with_extension_in</a></div>

```blood sig
pub fn with_extension_in(flavor: PathFlavor, p: str, ext: str) -> str fails { std.NotFound }
```

Returns `p` with its leaf extension replaced by `ext` under `flavor`, or fails `NotFound` when `p` has no file name (empty, root/prefix, `.`, or `..`, matching `file_name_in`).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for PathFlavor</code> <code>std.Eq for WinLongPrefix</code> <code>std.Eq for WinPrefix</code> <code>std.Eq for WinPrefixKind</code></p>


## std/path/os_path.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-path-OsPath"><a class="ref-name" href="#std-path-OsPath">std.path.OsPath</a></div>

```blood sig
pub struct OsPath
```

Owned, lossless OS path holding raw bytes without requiring UTF-8.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-path-OsPath-display_safe"><a class="ref-name" href="#std-path-OsPath-display_safe">std.path.OsPath.display_safe</a></div>

```blood sig
pub fn OsPath.display_safe(p: OsPath) -> str
```

Formats `p` for diagnostics without ever substituting `U+FFFD` for ill-formed bytes: valid UTF-8 runs (including literal `U+FFFD`) stay verbatim, while each ill-formed byte is escaped as `\xHH` so a non-UTF-8 filename never prints as an existing `U+FFFD` sibling.

<div class="ref-item" id="std-path-OsPath-ends_with_bytes"><a class="ref-name" href="#std-path-OsPath-ends_with_bytes">std.path.OsPath.ends_with_bytes</a></div>

```blood sig
pub fn OsPath.ends_with_bytes(p: OsPath, suffix: [u8]) -> bool
```

Whether `p` ends with raw byte suffix `suffix`.

<div class="ref-item" id="std-path-OsPath-eq_bytes"><a class="ref-name" href="#std-path-OsPath-eq_bytes">std.path.OsPath.eq_bytes</a></div>

```blood sig
pub fn OsPath.eq_bytes(p: OsPath, other: [u8]) -> bool
```

Whether `p`'s raw bytes equal `other` exactly.

<div class="ref-item" id="std-path-OsPath-extension"><a class="ref-name" href="#std-path-OsPath-extension">std.path.OsPath.extension</a></div>

```blood sig
pub fn OsPath.extension(p: OsPath) -> Option<[u8]>
```

Bytes after the last `'.'` of `file_name(p)` (excluding a leading `'.'` on a dotfile), as a zero-copy byte slice, or `.None` when extensionless or without a file name.

<div class="ref-item" id="std-path-OsPath-extension_in"><a class="ref-name" href="#std-path-OsPath-extension_in">std.path.OsPath.extension_in</a></div>

```blood sig
pub fn OsPath.extension_in(p: OsPath, flavor: PathFlavor) -> Option<[u8]>
```

Bytes after the last `'.'` of `file_name_in(p, flavor)` (excluding a leading `'.'` on a dotfile), as a zero-copy byte slice, or `.None` when extensionless or without a file name.

<div class="ref-item" id="std-path-OsPath-file_name"><a class="ref-name" href="#std-path-OsPath-file_name">std.path.OsPath.file_name</a></div>

```blood sig
pub fn OsPath.file_name(p: OsPath) -> Option<[u8]>
```

Final component of `p` without trailing separators as a zero-copy byte slice, or `.None` when `p` is empty, at a root/prefix, or ends in `"."` or `".."`.

<div class="ref-item" id="std-path-OsPath-file_name_in"><a class="ref-name" href="#std-path-OsPath-file_name_in">std.path.OsPath.file_name_in</a></div>

```blood sig
pub fn OsPath.file_name_in(p: OsPath, flavor: PathFlavor) -> Option<[u8]>
```

Final component of `p` without trailing separators under `flavor` as a zero-copy byte slice, or `.None` when `p` is empty, at a root/prefix, or ends in `"."` or `".."`.

<div class="ref-item" id="std-path-OsPath-file_stem"><a class="ref-name" href="#std-path-OsPath-file_stem">std.path.OsPath.file_stem</a></div>

```blood sig
pub fn OsPath.file_stem(p: OsPath) -> Option<[u8]>
```

`file_name(p)` without its trailing `.extension` (keeping leading dots on dotfiles such as `".bashrc"` -> `".bashrc"`, `".env.local"` -> `".env"`), or `.None` where `OsPath.file_name` is `.None`.

<div class="ref-item" id="std-path-OsPath-file_stem_in"><a class="ref-name" href="#std-path-OsPath-file_stem_in">std.path.OsPath.file_stem_in</a></div>

```blood sig
pub fn OsPath.file_stem_in(p: OsPath, flavor: PathFlavor) -> Option<[u8]>
```

`file_name_in(p, flavor)` without its trailing `.extension` (keeping leading dots on dotfiles), or `.None` where `OsPath.file_name_in` is `.None`.

<div class="ref-item" id="std-path-OsPath-from_bytes"><a class="ref-name" href="#std-path-OsPath-from_bytes">std.path.OsPath.from_bytes</a></div>

```blood sig
pub fn OsPath.from_bytes(b: [u8]) -> OsPath
```

Copies raw bytes `b` into an `OsPath`.

<div class="ref-item" id="std-path-OsPath-from_owned_bytes"><a class="ref-name" href="#std-path-OsPath-from_owned_bytes">std.path.OsPath.from_owned_bytes</a></div>

```blood sig
pub fn OsPath.from_owned_bytes(move raw: std.bytes.Bytes) -> OsPath
```

Wraps an owned `std.bytes.Bytes` buffer as an `OsPath` without copying.

<div class="ref-item" id="std-path-OsPath-from_str"><a class="ref-name" href="#std-path-OsPath-from_str">std.path.OsPath.from_str</a></div>

```blood sig
pub fn OsPath.from_str(s: str) -> OsPath
```

Copies UTF-8 text `s` into an `OsPath`.

<div class="ref-item" id="std-path-OsPath-has_nul"><a class="ref-name" href="#std-path-OsPath-has_nul">std.path.OsPath.has_nul</a></div>

```blood sig
pub fn OsPath.has_nul(p: OsPath) -> bool
```

Whether `p` contains an embedded NUL byte (`0u8`), which OS syscalls reject.

<div class="ref-item" id="std-path-OsPath-into_bytes"><a class="ref-name" href="#std-path-OsPath-into_bytes">std.path.OsPath.into_bytes</a></div>

```blood sig
pub fn OsPath.into_bytes(move p: OsPath) -> std.bytes.Bytes
```

Consumes `p` and returns its underlying `std.bytes.Bytes` buffer without copying.

<div class="ref-item" id="std-path-OsPath-is_absolute"><a class="ref-name" href="#std-path-OsPath-is_absolute">std.path.OsPath.is_absolute</a></div>

```blood sig
pub fn OsPath.is_absolute(p: OsPath) -> bool
```

Whether `p` is absolute/rooted using the host OS's path flavor (`'/'` on POSIX; drive-absolute, UNC, verbatim, device, or rooted on Windows).

<div class="ref-item" id="std-path-OsPath-is_absolute_in"><a class="ref-name" href="#std-path-OsPath-is_absolute_in">std.path.OsPath.is_absolute_in</a></div>

```blood sig
pub fn OsPath.is_absolute_in(p: OsPath, flavor: PathFlavor) -> bool
```

Whether `p` is absolute/rooted under `flavor`.

<div class="ref-item" id="std-path-OsPath-is_dash"><a class="ref-name" href="#std-path-OsPath-is_dash">std.path.OsPath.is_dash</a></div>

```blood sig
pub fn OsPath.is_dash(p: OsPath) -> bool
```

Whether `p` is the single ASCII dash `"-"` (stdin/stdout convention when not after `--`).

<div class="ref-item" id="std-path-OsPath-is_empty"><a class="ref-name" href="#std-path-OsPath-is_empty">std.path.OsPath.is_empty</a></div>

```blood sig
pub fn OsPath.is_empty(p: OsPath) -> bool
```

Whether `p` holds zero bytes.

<div class="ref-item" id="std-path-OsPath-is_valid_utf8"><a class="ref-name" href="#std-path-OsPath-is_valid_utf8">std.path.OsPath.is_valid_utf8</a></div>

```blood sig
pub fn OsPath.is_valid_utf8(p: OsPath) -> bool
```

Whether `p`'s bytes are valid UTF-8, without allocating or copying.

<div class="ref-item" id="std-path-OsPath-join"><a class="ref-name" href="#std-path-OsPath-join">std.path.OsPath.join</a></div>

```blood sig
pub fn OsPath.join(p: OsPath, seg: [u8]) -> OsPath
```

Joins `p` and raw segment `seg` using the host OS's path flavor.

<div class="ref-item" id="std-path-OsPath-join_in"><a class="ref-name" href="#std-path-OsPath-join_in">std.path.OsPath.join_in</a></div>

```blood sig
pub fn OsPath.join_in(p: OsPath, flavor: PathFlavor, seg: [u8]) -> OsPath
```

Joins `p` and raw segment `seg` under `flavor`.

<div class="ref-item" id="std-path-OsPath-join_path"><a class="ref-name" href="#std-path-OsPath-join_path">std.path.OsPath.join_path</a></div>

```blood sig
pub fn OsPath.join_path(p: OsPath, other: OsPath) -> OsPath
```

Joins `p` and another `OsPath`, following `OsPath.join` rules.

<div class="ref-item" id="std-path-OsPath-join_str"><a class="ref-name" href="#std-path-OsPath-join_str">std.path.OsPath.join_str</a></div>

```blood sig
pub fn OsPath.join_str(p: OsPath, seg: str) -> OsPath
```

Joins `p` and UTF-8 segment `seg`, following `OsPath.join` rules.

<div class="ref-item" id="std-path-OsPath-join_str_in"><a class="ref-name" href="#std-path-OsPath-join_str_in">std.path.OsPath.join_str_in</a></div>

```blood sig
pub fn OsPath.join_str_in(p: OsPath, flavor: PathFlavor, seg: str) -> OsPath
```

Joins `p` and UTF-8 segment `seg` under `flavor`, following `OsPath.join_in` rules.

<div class="ref-item" id="std-path-OsPath-len"><a class="ref-name" href="#std-path-OsPath-len">std.path.OsPath.len</a></div>

```blood sig
pub fn OsPath.len(p: OsPath) -> u64
```

Byte length of `p`.

<div class="ref-item" id="std-path-OsPath-new"><a class="ref-name" href="#std-path-OsPath-new">std.path.OsPath.new</a></div>

```blood sig
pub fn OsPath.new() -> OsPath
```

Empty `OsPath` (allocates nothing).

<div class="ref-item" id="std-path-OsPath-normalize"><a class="ref-name" href="#std-path-OsPath-normalize">std.path.OsPath.normalize</a></div>

```blood sig
pub fn OsPath.normalize(p: OsPath) -> OsPath
```

Lexically normalizes `p` byte-for-byte using the host OS's path flavor, matching `std.path.normalize_in(std.path.host_flavor(), ...)`.

<div class="ref-item" id="std-path-OsPath-normalize_in"><a class="ref-name" href="#std-path-OsPath-normalize_in">std.path.OsPath.normalize_in</a></div>

```blood sig
pub fn OsPath.normalize_in(p: OsPath, flavor: PathFlavor) -> OsPath
```

Lexically normalizes `p` byte-for-byte under `flavor`, matching [`std.path.normalize_in`](std-path.html#std-path-normalize_in).

<div class="ref-item" id="std-path-OsPath-parent"><a class="ref-name" href="#std-path-OsPath-parent">std.path.OsPath.parent</a></div>

```blood sig
pub fn OsPath.parent(p: OsPath) -> Option<[u8]>
```

`p` without its final component as a zero-copy byte slice (`"/a/b"` -> `"/a"`, `"/a"` -> `"/"`, `"a"` -> `""`), or `.None` when `p` is empty or at a root.

<div class="ref-item" id="std-path-OsPath-parent_in"><a class="ref-name" href="#std-path-OsPath-parent_in">std.path.OsPath.parent_in</a></div>

```blood sig
pub fn OsPath.parent_in(p: OsPath, flavor: PathFlavor) -> Option<[u8]>
```

`p` without its final component under `flavor` as a zero-copy byte slice, or `.None` when `p` is empty or already at a root/prefix.

<div class="ref-item" id="std-path-OsPath-push"><a class="ref-name" href="#std-path-OsPath-push">std.path.OsPath.push</a></div>

```blood sig
pub fn OsPath.push(mut p: OsPath, seg: [u8])
```

Appends raw segment `seg` onto `p` in place using the host OS's path flavor.

<div class="ref-item" id="std-path-OsPath-push_in"><a class="ref-name" href="#std-path-OsPath-push_in">std.path.OsPath.push_in</a></div>

```blood sig
pub fn OsPath.push_in(mut p: OsPath, flavor: PathFlavor, seg: [u8])
```

Appends raw segment `seg` onto `p` in place under `flavor`.

<div class="ref-item" id="std-path-OsPath-push_path"><a class="ref-name" href="#std-path-OsPath-push_path">std.path.OsPath.push_path</a></div>

```blood sig
pub fn OsPath.push_path(mut p: OsPath, other: OsPath)
```

Appends another `OsPath` onto `p` in place, following `OsPath.push` rules.

<div class="ref-item" id="std-path-OsPath-push_str"><a class="ref-name" href="#std-path-OsPath-push_str">std.path.OsPath.push_str</a></div>

```blood sig
pub fn OsPath.push_str(mut p: OsPath, seg: str)
```

Appends UTF-8 segment `seg` onto `p` in place, following `OsPath.push` rules.

<div class="ref-item" id="std-path-OsPath-push_str_in"><a class="ref-name" href="#std-path-OsPath-push_str_in">std.path.OsPath.push_str_in</a></div>

```blood sig
pub fn OsPath.push_str_in(mut p: OsPath, flavor: PathFlavor, seg: str)
```

Appends UTF-8 segment `seg` onto `p` in place under `flavor`, following `OsPath.push_in` rules.

<div class="ref-item" id="std-path-OsPath-starts_with_bytes"><a class="ref-name" href="#std-path-OsPath-starts_with_bytes">std.path.OsPath.starts_with_bytes</a></div>

```blood sig
pub fn OsPath.starts_with_bytes(p: OsPath, prefix: [u8]) -> bool
```

Whether `p` starts with raw byte prefix `prefix`.

<div class="ref-item" id="std-path-OsPath-to_cstr"><a class="ref-name" href="#std-path-OsPath-to_cstr">std.path.OsPath.to_cstr</a></div>

```blood sig
pub fn OsPath.to_cstr(p: OsPath) -> std.bytes.Bytes fails { std.Malformed }
```

Copies `p` into a NUL-terminated `Bytes` buffer for C syscalls, failing `Malformed { at }` at the first embedded NUL byte.

<div class="ref-item" id="std-path-OsPath-to_str"><a class="ref-name" href="#std-path-OsPath-to_str">std.path.OsPath.to_str</a></div>

```blood sig
pub fn OsPath.to_str(p: OsPath) -> str fails { std.Malformed }
```

Validates `p` as UTF-8 and copies it into an owned `str`, failing `Malformed { at }` at the first invalid byte (matching `std.bytes.Bytes.to_str`).

<div class="ref-item" id="std-path-OsPath-to_str_lossy"><a class="ref-name" href="#std-path-OsPath-to_str_lossy">std.path.OsPath.to_str_lossy</a></div>

```blood sig
pub fn OsPath.to_str_lossy(p: OsPath) -> str
```

Decodes `p` as UTF-8, replacing each maximal ill-formed byte subsequence with `U+FFFD` (`\u{fffd}`).

<div class="ref-item" id="std-path-OsPath-to_win32_wide"><a class="ref-name" href="#std-path-OsPath-to_win32_wide">std.path.OsPath.to_win32_wide</a></div>

```blood sig
pub fn OsPath.to_win32_wide(p: OsPath) -> Vec<u16> fails { std.Malformed }
```

Encodes `p` as a NUL-terminated UTF-16 path for Win32 `*W` APIs via [`std.sys.to_win32_wide_path`](std-sys.html#std-sys-to_win32_wide_path), rewriting `'/'` to `'\\'` outside verbatim paths and adding `\\?\` / `\\?\UNC\` for normalized long (>= 248 UTF-16 unit) drive-absolute or UNC paths.

<div class="ref-item" id="std-path-OsPath-view_of"><a class="ref-name" href="#std-path-OsPath-view_of">std.path.OsPath.view_of</a></div>

```blood sig
pub fn OsPath.view_of(p: OsPath) -> [u8]
```

Zero-copy view of `p`'s raw bytes, matching `Bytes.view_of` and `Vec.view_of`.

<div class="ref-item" id="std-path-OsPath-with_capacity"><a class="ref-name" href="#std-path-OsPath-with_capacity">std.path.OsPath.with_capacity</a></div>

```blood sig
pub fn OsPath.with_capacity(cap: u64) -> OsPath
```

Empty `OsPath` with space reserved for `cap` bytes.

<div class="ref-item" id="std-path-OsPath-with_extension"><a class="ref-name" href="#std-path-OsPath-with_extension">std.path.OsPath.with_extension</a></div>

```blood sig
pub fn OsPath.with_extension(p: OsPath, ext: [u8]) -> Option<OsPath>
```

Returns `p` with its leaf extension replaced by raw bytes `ext` under the host flavor (see `OsPath.with_extension_in`).

<div class="ref-item" id="std-path-OsPath-with_extension_in"><a class="ref-name" href="#std-path-OsPath-with_extension_in">std.path.OsPath.with_extension_in</a></div>

```blood sig
pub fn OsPath.with_extension_in(p: OsPath, flavor: PathFlavor, ext: [u8]) -> Option<OsPath>
```

Returns `p` with its leaf extension replaced by raw bytes `ext` under `flavor`, or `.None` where `OsPath.file_name_in` is `.None`.

<div class="ref-item" id="std-path-OsPath-with_extension_str"><a class="ref-name" href="#std-path-OsPath-with_extension_str">std.path.OsPath.with_extension_str</a></div>

```blood sig
pub fn OsPath.with_extension_str(p: OsPath, ext: str) -> Option<OsPath>
```

Returns `p` with its leaf extension replaced by UTF-8 `ext` under the host flavor (see `OsPath.with_extension_in`).

<div class="ref-item" id="std-path-OsPath-with_extension_str_in"><a class="ref-name" href="#std-path-OsPath-with_extension_str_in">std.path.OsPath.with_extension_str_in</a></div>

```blood sig
pub fn OsPath.with_extension_str_in(p: OsPath, flavor: PathFlavor, ext: str) -> Option<OsPath>
```

Returns `p` with its leaf extension replaced by UTF-8 `ext` under `flavor` (see `OsPath.with_extension_in`).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Default for OsPath</code> <code>std.Eq for OsPath</code> <code>std.Hash for OsPath</code> <code>std.Ord for OsPath</code> <code>std.Show for OsPath</code></p>


## std/path/posix.blood

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-path-ROOTS"><a class="ref-name" href="#std-path-ROOTS">std.path.ROOTS</a></div>

```blood sig
pub const ROOTS: [str; 2]
```

The directories every in-memory filesystem answers for: `/` and `.` themselves.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-path-extension"><a class="ref-name" href="#std-path-extension">std.path.extension</a></div>

```blood sig
pub fn extension(p: str) -> str fails { NotFound }
```

The text after the last `'.'` of `file_name(p)` (excluding a leading `'.'` on a dotfile), or `NotFound`.

<div class="ref-item" id="std-path-extension_view"><a class="ref-name" href="#std-path-extension_view">std.path.extension_view</a></div>

```blood sig
pub fn extension_view(p: str) -> Option<view str>
```

Zero-copy view of [`std.path.extension`](std-path.html#std-path-extension), or `None` where it fails `NotFound`.

<div class="ref-item" id="std-path-file_name"><a class="ref-name" href="#std-path-file_name">std.path.file_name</a></div>

```blood sig
pub fn file_name(p: str) -> str fails { NotFound }
```

The owned final component without trailing slashes, or `NotFound` for an empty path, a root, or a final `.` or `..`.

<div class="ref-item" id="std-path-file_name_view"><a class="ref-name" href="#std-path-file_name_view">std.path.file_name_view</a></div>

```blood sig
pub fn file_name_view(p: str) -> Option<view str>
```

Zero-copy view of [`std.path.file_name`](std-path.html#std-path-file_name), or `None` where it fails `NotFound`.

<div class="ref-item" id="std-path-is_abs"><a class="ref-name" href="#std-path-is_abs">std.path.is_abs</a></div>

```blood sig
pub fn is_abs(p: str) -> bool
```

Whether `p` starts with `'/'`.

<div class="ref-item" id="std-path-is_root"><a class="ref-name" href="#std-path-is_root">std.path.is_root</a></div>

```blood sig
pub fn is_root(p: str) -> bool
```

Whether `p` is one of [`std.path.ROOTS`](std-path.html#std-path-ROOTS).

<div class="ref-item" id="std-path-join"><a class="ref-name" href="#std-path-join">std.path.join</a></div>

```blood sig
pub fn join(base: str, child: str) -> str
```

Joins `base` and `child` with `'/'`.

<div class="ref-item" id="std-path-parent"><a class="ref-name" href="#std-path-parent">std.path.parent</a></div>

```blood sig
pub fn parent(p: str) -> str fails { NotFound }
```

The owned parent (`"/a/b"` -> `"/a"`, `"/a"` -> `"/"`, `"a"` -> `""`), or `NotFound` for an empty path or a root.

<div class="ref-item" id="std-path-parent_view"><a class="ref-name" href="#std-path-parent_view">std.path.parent_view</a></div>

```blood sig
pub fn parent_view(p: str) -> Option<view str>
```

Zero-copy view of [`std.path.parent`](std-path.html#std-path-parent), or `None` where it fails `NotFound`.

<div class="ref-item" id="std-path-trim_slashes"><a class="ref-name" href="#std-path-trim_slashes">std.path.trim_slashes</a></div>

```blood sig
pub fn trim_slashes(p: str) -> u64
```

Byte length after stripping all trailing slashes, including the root slash.

<div class="ref-item" id="std-path-with_extension"><a class="ref-name" href="#std-path-with_extension">std.path.with_extension</a></div>

```blood sig
pub fn with_extension(p: str, ext: str) -> str fails { NotFound }
```

Returns `p` with its POSIX leaf extension replaced by `ext`, or fails `NotFound` when `p` has no file name (see [`std.path.with_extension_in`](std-path.html#std-path-with_extension_in) for dotfile, empty-`ext`, and separator rules).

