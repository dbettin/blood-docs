---
title: git
description: Early. Reads a local Git repository: index, objects, refs, history, diffs and status. 215 public items.
---

```sh
blood pkg add git
```

This page has the README from [pkg/git](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/git) at v0.0.26, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `git` | Early. Reads a local Git repository: index, objects, refs, history, diffs and status. |
| `git.config` | Early. Lexes Git config bytes. |

A modular, read-only local Git library in pure Blood (`caps: [.Env, .Fs]` for `walk` monotonicity; library functions need at most `std.sys.Fs`, no own FFI (`diff` and `walk` declare `ffi` and carry `allow_ffi: true`), zero `unsafe`, zero
shell-outs). Every filesystem operation declares granular `needs { std.sys.Fs }`, pure decoders
require no capabilities, and malformed or oversized inputs fail closed with typed errors.

## Modules

| Namespace | Files | Scope |
|---|---|---|
| `git` | `oid.blood`, `repo.blood` | `Oid` (SHA-1 & SHA-256), `ObjectFormat`, `ObjectKind`, `Error`, `Repo`, `discover`, `open`, `open_bare`, `Repo.object_format` |
| `git.index` | `index/{format,parse,repo}.blood` | Bounded SIMD `.git/index` v2–v4 reader (SHA-1 & SHA-256, v4 prefix compression, optional OID/`mtime_ns`/`TREE` cache-tree capture, zero extra cost when path-only) |
| `git.pack` | `pack.blood` | `.idx` v2 + `.pack` v2/v3 reader (`OBJ_OFS_DELTA`, `OBJ_REF_DELTA`), `apply_delta`, bounded depth/cycle checks, sliding read window for large packs, base cache |
| `git.object` | `object.blood` | Loose + packed `Store`, header probing, blob/tree/commit/tag parsers, abbreviated OID prefix resolution |
| `git.refs` | `refs.blood` | Loose refs, `packed-refs`, symbolic refs (cycle-bounded), worktree-aware per-worktree vs common refs |
| `git.rev` | `rev/lib.blood` | `rev_parse` (`@`, 6-rule ref lookup, OID prefix, `~N`, `^N`, `^{type}`, `rev:path`), `Walk` (`CommitDate`, `Topo`, `--first-parent`, `A..B`, `A...B`), `merge_base` |
| `git.diff` | `diff.blood`, `diff/lfs.blood` | Tree-to-tree (skipping unchanged subtrees), tree-to-index, index-to-worktree (racy-git safe, pure-Blood `filter=lfs` v1 pointer matching), blob diff & unified patch rendering via `pkg/diff` |
| `git.status` | `status.blood` | Staged, unstaged, unmerged conflicts, untracked (`-uall` / `-unormal`), and `.gitignore` / `.git/info/exclude` via `pkg/walk`'s pure `walk.Ignore` |

## Usage

### Tracked files (index-only, zero worktree `stat` / `readdir`)

```blood show
let files: Vec<str> = git.index.tracked_under(cwd, git.index.Options.default())?

// Byte-preserving listing (e.g. `bfd --tracked`)
let (repo, ix): (git.Repo, git.index.Index) = git.index.open_with(cwd, git.index.Options.all())?
let slab: [u8] = ix.path_slab()
for l in ix.list(repo.prefix, git.index.Options.all()) {
    let path: [u8] = l.path_in(slab)
}
```

### Objects, refs, revision traversal, diffs, and status

```blood show
let repo: git.Repo = git.open(".")?
let store: git.object.Store = git.object.Store.open(repo)?

let head: git.Oid = git.rev.rev_parse(repo, mut store, "HEAD")?
let walk: git.rev.Walk = git.rev.Walk.new(git.rev.WalkOptions { max_count: 10u64 })
walk.push(head)
let commits: Vec<git.rev.Entry> = walk.walk(mut store)?

let entries: Vec<git.status.Entry> = git.status.status(repo, git.status.Options.default())?
```

## Limits & non-goals

- Read-only local Git only; no network/transport protocol (a future `pkg/git/transport/package.blood`
  can layer transport independently when needed).
- Index extensions: optional uppercase extensions are skipped (with `TREE` cache-tree decoded on demand when `include_oids: true`); mandatory split-index (`link`) and
  sparse-directory (`sdir`) extensions are refused fail-closed with `git.index.Error.UnsupportedExtension`.
- Pack indexes: `.idx` v2 (32-bit and 64-bit offsets); legacy `.idx` v1 and multi-pack-index
  (`multi-pack-index`) are not yet implemented.
- Ref storage: loose refs and `packed-refs`; `reftable` is not yet implemented.
- Clean filters: repository-aware worktree checks verify `filter=lfs` paths against canonical
  extension-free Git LFS v1 pointer blobs in pure Blood (reading `<common_dir>/info/attributes` and
  worktree `.gitattributes`, matching raw-byte patterns via `walk.glob_at_plain_bytes`, and
  streaming SHA-256 without loading whole files). Smudged LFS streaming is not capped at the 64 MiB
  raw-blob buffer limit (it streams up to SHA-256's `2^61 - 1`-byte limit, failing
  `git.Error.ObjectTooLarge` above it). `FileDiff.new_oid` is `.None` for modified LFS entries whose
  content differs from the pointer (mode-only changes keep `new_oid: old_oid`). Attribute files
  larger than 4 MiB are skipped, and an active ancestor chain whose parsed `filter` rules exceed
  the approximate 16 MiB per-call retention budget fails closed with `git.Error.ObjectTooLarge`.
  Permission-denied errors encountered when reading `.gitattributes` or `info/attributes` during
  lookup for a stat-dirty regular file fail `status`, `diff_index_to_worktree`, and
  `check_worktree_entry` with `std.sys.IoKind.Denied` (other non-ignored I/O errors propagate
  unchanged, while `NotFound`, `NotDir`, `IsDir`, `Invalid`, and `ELOOP` are skipped;
  higher-precedence matches can avoid opening lower-precedence files), even in non-LFS
  repositories. `[filter "lfs"]` config is not checked, arbitrary external `filter.<name>.clean`
  commands are never executed (no `std.sys.Process`), and `[attr]` macros, `core.ignorecase`,
  non-UTF-8 index paths and directory segments (skipped during LFS checks to avoid `U+FFFD`
  aliasing while worktree paths are `str`), global/system config or attribute files, and
  index-only `.gitattributes` are not evaluated.

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="git-config-Section"><a class="ref-name" href="#git-config-Section">git.config.Section</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/config/lex.blood#L8" target="_blank" rel="noopener" title="git.config.Section on GitHub">pkg/git/config/lex.blood ↗</a></div>

```blood sig
pub struct git.config.Section { from: u64, to: u64, has_subsection: bool }
```

One parsed `[section]`, `[section.sub]`, or `[section "sub"]` header.

- `from: u64`: Half-open byte span `data[from..to]` of the base section name (before `.` or `"..."`).

<div class="ref-item" id="git-diff-BlobDiff"><a class="ref-name" href="#git-diff-BlobDiff">git.diff.BlobDiff</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff.blood#L40" target="_blank" rel="noopener" title="git.diff.BlobDiff on GitHub">pkg/git/diff.blood ↗</a></div>

```blood sig
pub struct git.diff.BlobDiff { is_binary: bool, stats: diff.Stats, edits: std.Vec<diff.Edit>, hunks: std.Vec<diff.Hunk> }
```

Line-level diff summary between two blobs, reusing `pkg/diff`.

<div class="ref-item" id="git-diff-FileDiff"><a class="ref-name" href="#git-diff-FileDiff">git.diff.FileDiff</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff.blood#L21" target="_blank" rel="noopener" title="git.diff.FileDiff on GitHub">pkg/git/diff.blood ↗</a></div>

```blood sig
pub struct git.diff.FileDiff { path: str, kind: DeltaKind, old_mode: u32, new_mode: u32, old_oid: std.Option<git.Oid>, new_oid: std.Option<git.Oid> }
```

One changed path between two Git snapshots (trees, index, or worktree).

<div class="ref-item" id="git-diff-TreeDiffOptions"><a class="ref-name" href="#git-diff-TreeDiffOptions">git.diff.TreeDiffOptions</a><a class="ref-of" href="#of-git-diff-TreeDiffOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff.blood#L32" target="_blank" rel="noopener" title="git.diff.TreeDiffOptions on GitHub">pkg/git/diff.blood ↗</a></div>

```blood sig
pub struct git.diff.TreeDiffOptions { prefix: str }
```

Filter options for tree/index/worktree diffs.

- `prefix: str`: Restrict results to paths under `prefix` (empty = whole repository).

<div class="ref-members" id="of-git-diff-TreeDiffOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-diff-TreeDiffOptions-default" data-of="git.diff.TreeDiffOptions"><a class="ref-name" href="#git-diff-TreeDiffOptions-default">git.diff.TreeDiffOptions.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff.blood#L37" target="_blank" rel="noopener" title="git.diff.TreeDiffOptions.default on GitHub">pkg/git/diff.blood ↗</a></div>

```blood sig
pub fn git.diff.TreeDiffOptions.default() -> TreeDiffOptions
```

</div>

<div class="ref-item" id="git-index-CacheTree"><a class="ref-name" href="#git-index-CacheTree">git.index.CacheTree</a><a class="ref-of" href="#of-git-index-CacheTree">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L139" target="_blank" rel="noopener" title="git.index.CacheTree on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub struct git.index.CacheTree
```

Decoded `TREE` cache-tree extension decoded on demand via `Index.cache_tree`.

<div class="ref-members" id="of-git-index-CacheTree">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-index-CacheTree-empty" data-of="git.index.CacheTree"><a class="ref-name" href="#git-index-CacheTree-empty">git.index.CacheTree.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L143" target="_blank" rel="noopener" title="git.index.CacheTree.empty on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.CacheTree.empty() -> CacheTree
```

<div class="ref-item" id="git-index-CacheTree-find" data-of="git.index.CacheTree"><a class="ref-name" href="#git-index-CacheTree-find">git.index.CacheTree.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L156" target="_blank" rel="noopener" title="git.index.CacheTree.find on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.CacheTree.find(ct: CacheTree, dir_path: [u8]) -> Option<(u32, git.Oid)>
```

Looks up a valid (`entry_count >= 0`) `TREE` cache-tree entry for `dir_path` (`""` for root,
`"pkg/git"` for a subdirectory without trailing slash).

<div class="ref-item" id="git-index-CacheTree-root" data-of="git.index.CacheTree"><a class="ref-name" href="#git-index-CacheTree-root">git.index.CacheTree.root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L146" target="_blank" rel="noopener" title="git.index.CacheTree.root on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.CacheTree.root(ct: CacheTree) -> Option<(u32, git.Oid)>
```

Returns `(entry_count, tree_oid)` for the root directory when present and valid (`entry_count >= 0`).

</div>

<div class="ref-item" id="git-index-CacheTreeEntry"><a class="ref-name" href="#git-index-CacheTreeEntry">git.index.CacheTreeEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L129" target="_blank" rel="noopener" title="git.index.CacheTreeEntry on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub struct git.index.CacheTreeEntry { path: str, entry_count: i32, oid: git.Oid }
```

One decoded node from Git's optional `TREE` cache-tree index extension.

- `path: str`: Repo-relative directory path (`""` for the repository root, `"pkg/git"` for a subdir).
- `entry_count: i32`: Valid covered stage-0 entry count (`>= 0`), or `-1` when invalidated.
- `oid: git.Oid`: Cached tree object ID (meaningful only when `entry_count >= 0`).

<div class="ref-item" id="git-index-Entry"><a class="ref-name" href="#git-index-Entry">git.index.Entry</a><a class="ref-of" href="#of-git-index-Entry">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L106" target="_blank" rel="noopener" title="git.index.Entry on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub struct git.index.Entry { mode: u32, mtime_s: u32, size: u32, flags: u16, extended: u16, stage: u8, .. }
```

One decoded index entry; its path is `index.paths[path_off .. path_off + path_len]`.

<div class="ref-members" id="of-git-index-Entry">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-index-Entry-intent_to_add" data-of="git.index.Entry"><a class="ref-name" href="#git-index-Entry-intent_to_add">git.index.Entry.intent_to_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L119" target="_blank" rel="noopener" title="git.index.Entry.intent_to_add on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Entry.intent_to_add(e: Entry) -> bool
```

<div class="ref-item" id="git-index-Entry-path" data-of="git.index.Entry"><a class="ref-name" href="#git-index-Entry-path">git.index.Entry.path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L122" target="_blank" rel="noopener" title="git.index.Entry.path on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Entry.path(e: Entry, ix: Index) -> [u8]
```

The entry's path, borrowed from the index's path slab.

<div class="ref-item" id="git-index-Entry-skip_worktree" data-of="git.index.Entry"><a class="ref-name" href="#git-index-Entry-skip_worktree">git.index.Entry.skip_worktree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L118" target="_blank" rel="noopener" title="git.index.Entry.skip_worktree on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Entry.skip_worktree(e: Entry) -> bool
```

<div class="ref-item" id="git-index-Entry-stage0" data-of="git.index.Entry"><a class="ref-name" href="#git-index-Entry-stage0">git.index.Entry.stage0</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L117" target="_blank" rel="noopener" title="git.index.Entry.stage0 on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Entry.stage0(e: Entry) -> bool
```

</div>

<div class="ref-item" id="git-index-Index"><a class="ref-name" href="#git-index-Index">git.index.Index</a><a class="ref-of" href="#of-git-index-Index">15 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L181" target="_blank" rel="noopener" title="git.index.Index on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub struct git.index.Index { version: u32, declared: u32, object: git.ObjectFormat, .. }
```

A decoded index: entry metadata in index order plus the one path slab they index into, and
optional parallel OID, `mtime_ns`, and raw `TREE` cache-tree bytes when parsed with
`Options { include_oids: true }`.

- `version: u32`: The version the buffer declared; `0` only for `Index.empty` (no index file on disk).
- `declared: u32`: How many entries the file declared, before the options dropped any.
- `object: git.ObjectFormat`: The hash layout the buffer decoded with — never `git.ObjectFormat.Auto`.

<div class="ref-members" id="of-git-index-Index">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-index-Index-cache_tree" data-of="git.index.Index"><a class="ref-name" href="#git-index-Index-cache_tree">git.index.Index.cache_tree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L219" target="_blank" rel="noopener" title="git.index.Index.cache_tree on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Index.cache_tree(ix: Index) -> CacheTree
```

Decodes Git's optional `TREE` cache-tree extension on demand (returns an empty `CacheTree`
if absent, parsed without `include_oids`, or malformed). Keeping decoding on demand ensures
path-only consumers such as `bfd --tracked` never pull cache-tree or `git.Oid` code into
their binaries.

<div class="ref-item" id="git-index-Index-empty" data-of="git.index.Index"><a class="ref-name" href="#git-index-Index-empty">git.index.Index.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L200" target="_blank" rel="noopener" title="git.index.Index.empty on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Index.empty() -> Index
```

The index of a repository whose `git init` has not staged anything: no entries, version `0`.

<div class="ref-item" id="git-index-Index-entry" data-of="git.index.Index"><a class="ref-name" href="#git-index-Index-entry">git.index.Index.entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L229" target="_blank" rel="noopener" title="git.index.Index.entry on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Index.entry(ix: Index, i: u64) -> Option<Entry>
```

The entry at `i`, or `None` outside the list.

<div class="ref-item" id="git-index-Index-entry_mtime_ns" data-of="git.index.Index"><a class="ref-name" href="#git-index-Index-entry_mtime_ns">git.index.Index.entry_mtime_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L245" target="_blank" rel="noopener" title="git.index.Index.entry_mtime_ns on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Index.entry_mtime_ns(ix: Index, i: u64) -> Option<u32>
```

The nanosecond fraction of `mtime` for entry `i`, or `None` when unavailable.

<div class="ref-item" id="git-index-Index-entry_oid" data-of="git.index.Index"><a class="ref-name" href="#git-index-Index-entry_oid">git.index.Index.entry_oid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L235" target="_blank" rel="noopener" title="git.index.Index.entry_oid on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Index.entry_oid(ix: Index, i: u64) -> Option<git.Oid>
```

The object ID of entry `i`, or `None` when out of bounds or parsed without `include_oids`.

<div class="ref-item" id="git-index-Index-find" data-of="git.index.Index"><a class="ref-name" href="#git-index-Index-find">git.index.Index.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L288" target="_blank" rel="noopener" title="git.index.Index.find on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Index.find(ix: Index, path: [u8]) -> Option<u64>
```

Finds the first entry index whose path equals `path`, using binary search when sorted.

<div class="ref-item" id="git-index-Index-has_conflicts" data-of="git.index.Index"><a class="ref-name" href="#git-index-Index-has_conflicts">git.index.Index.has_conflicts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L211" target="_blank" rel="noopener" title="git.index.Index.has_conflicts on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Index.has_conflicts(ix: Index) -> bool
```

<div class="ref-item" id="git-index-Index-has_dir_prefix" data-of="git.index.Index"><a class="ref-name" href="#git-index-Index-has_dir_prefix">git.index.Index.has_dir_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L322" target="_blank" rel="noopener" title="git.index.Index.has_dir_prefix on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Index.has_dir_prefix(ix: Index, dir: [u8]) -> bool
```

Whether any entry in `ix` resides under directory `dir` (without trailing slash).

<div class="ref-item" id="git-index-Index-has_gitlinks" data-of="git.index.Index"><a class="ref-name" href="#git-index-Index-has_gitlinks">git.index.Index.has_gitlinks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L213" target="_blank" rel="noopener" title="git.index.Index.has_gitlinks on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Index.has_gitlinks(ix: Index) -> bool
```

<div class="ref-item" id="git-index-Index-has_intent_to_add" data-of="git.index.Index"><a class="ref-name" href="#git-index-Index-has_intent_to_add">git.index.Index.has_intent_to_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L212" target="_blank" rel="noopener" title="git.index.Index.has_intent_to_add on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Index.has_intent_to_add(ix: Index) -> bool
```

<div class="ref-item" id="git-index-Index-is_empty" data-of="git.index.Index"><a class="ref-name" href="#git-index-Index-is_empty">git.index.Index.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L209" target="_blank" rel="noopener" title="git.index.Index.is_empty on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Index.is_empty(ix: Index) -> bool
```

<div class="ref-item" id="git-index-Index-is_sorted" data-of="git.index.Index"><a class="ref-name" href="#git-index-Index-is_sorted">git.index.Index.is_sorted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L210" target="_blank" rel="noopener" title="git.index.Index.is_sorted on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Index.is_sorted(ix: Index) -> bool
```

<div class="ref-item" id="git-index-Index-len" data-of="git.index.Index"><a class="ref-name" href="#git-index-Index-len">git.index.Index.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L208" target="_blank" rel="noopener" title="git.index.Index.len on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Index.len(ix: Index) -> u64
```

<div class="ref-item" id="git-index-Index-list" data-of="git.index.Index"><a class="ref-name" href="#git-index-Index-list">git.index.Index.list</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/repo.blood#L221" target="_blank" rel="noopener" title="git.index.Index.list on GitHub">pkg/git/index/repo.blood ↗</a></div>

```blood sig
pub fn git.index.Index.list(ix: Index, prefix: str, options: Options) -> Vec<Listed>
```

Selects the entries under `prefix` (repo-relative, with or without a trailing `/`, or `""`
for the whole repository) in index order, with each path already stripped of that directory
prefix. A non-empty `prefix` without a trailing `/` matches only at a `/` segment boundary.

<div class="ref-item" id="git-index-Index-path_slab" data-of="git.index.Index"><a class="ref-name" href="#git-index-Index-path_slab">git.index.Index.path_slab</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L226" target="_blank" rel="noopener" title="git.index.Index.path_slab on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Index.path_slab(ix: Index) -> [u8]
```

The raw path slab backing all entries and `Listed` slices.

</div>

<div class="ref-item" id="git-index-Listed"><a class="ref-name" href="#git-index-Listed">git.index.Listed</a><a class="ref-of" href="#of-git-index-Listed">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L340" target="_blank" rel="noopener" title="git.index.Listed on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub struct git.index.Listed
```

One tracked path selected for listing: the entry it came from and the `[off, len)` its path
occupies in `Index.paths`, with the caller's directory prefix already stripped.

<div class="ref-members" id="of-git-index-Listed">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-index-Listed-entry" data-of="git.index.Listed"><a class="ref-name" href="#git-index-Listed-entry">git.index.Listed.entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L366" target="_blank" rel="noopener" title="git.index.Listed.entry on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Listed.entry(l: Listed) -> Entry
```

The underlying index entry.

<div class="ref-item" id="git-index-Listed-mode" data-of="git.index.Listed"><a class="ref-name" href="#git-index-Listed-mode">git.index.Listed.mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L362" target="_blank" rel="noopener" title="git.index.Listed.mode on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Listed.mode(l: Listed) -> u32
```

The entry's POSIX file mode word.

<div class="ref-item" id="git-index-Listed-path" data-of="git.index.Listed"><a class="ref-name" href="#git-index-Listed-path">git.index.Listed.path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L347" target="_blank" rel="noopener" title="git.index.Listed.path on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Listed.path(l: Listed, ix: Index) -> [u8]
```

The listed path, relative to the prefix the list was built with.

<div class="ref-item" id="git-index-Listed-path_in" data-of="git.index.Listed"><a class="ref-name" href="#git-index-Listed-path_in">git.index.Listed.path_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L355" target="_blank" rel="noopener" title="git.index.Listed.path_in on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Listed.path_in(l: Listed, slab: [u8]) -> [u8]
```

The listed path borrowed directly from a pre-fetched `ix.path_slab()`.

</div>

<div class="ref-item" id="git-index-Options"><a class="ref-name" href="#git-index-Options">git.index.Options</a><a class="ref-of" href="#of-git-index-Options">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L72" target="_blank" rel="noopener" title="git.index.Options on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub struct git.index.Options { stages: StagePolicy, include_intent_to_add: bool, include_skip_worktree: bool, object: git.ObjectFormat, include_oids: bool }
```

Per-read knobs: which stages and entry flags survive, which hash layout the buffer uses, and
whether to retain per-entry OIDs and sub-second mtimes (disabled by default so path-only
consumers such as `bfd --tracked` pay zero extra allocation or copy cost).

- `include_intent_to_add: bool`: Keep `git add -N` entries, which name a path with no blob yet (`git ls-files` does).
- `include_skip_worktree: bool`: Keep `--skip-worktree` entries, whose file may be absent from the worktree.
- `object: git.ObjectFormat`: `git.ObjectFormat.Auto` tries a SHA-1 buffer first and a SHA-256 one second, so both object formats read without consulting the repository config.
- `include_oids: bool`: Also capture each kept entry's raw OID bytes and `mtime_ns` into parallel slabs on `Index`.

<div class="ref-members" id="of-git-index-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-index-Options-all" data-of="git.index.Options"><a class="ref-name" href="#git-index-Options-all">git.index.Options.all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L88" target="_blank" rel="noopener" title="git.index.Options.all on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Options.all() -> Options
```

Every entry, conflicts included: the view `git ls-files` prints.

<div class="ref-item" id="git-index-Options-all_with_oids" data-of="git.index.Options"><a class="ref-name" href="#git-index-Options-all_with_oids">git.index.Options.all_with_oids</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L94" target="_blank" rel="noopener" title="git.index.Options.all_with_oids on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Options.all_with_oids() -> Options
```

Every entry including conflicts, with OIDs and `mtime_ns` retained (for `git.status`).

<div class="ref-item" id="git-index-Options-default" data-of="git.index.Options"><a class="ref-name" href="#git-index-Options-default">git.index.Options.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L85" target="_blank" rel="noopener" title="git.index.Options.default on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Options.default() -> Options
```

<div class="ref-item" id="git-index-Options-keeps" data-of="git.index.Options"><a class="ref-name" href="#git-index-Options-keeps">git.index.Options.keeps</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L97" target="_blank" rel="noopener" title="git.index.Options.keeps on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Options.keeps(o: Options, e: Entry) -> bool
```

Whether `e` survives these options' stage and flag filters.

<div class="ref-item" id="git-index-Options-with_oids" data-of="git.index.Options"><a class="ref-name" href="#git-index-Options-with_oids">git.index.Options.with_oids</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L91" target="_blank" rel="noopener" title="git.index.Options.with_oids on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.index.Options.with_oids() -> Options
```

Stage-0 entries with OIDs and `mtime_ns` retained (for tree-to-index and worktree diffs).

</div>

<div class="ref-item" id="git-internal-WorktreeCheck"><a class="ref-name" href="#git-internal-WorktreeCheck">git.internal.WorktreeCheck</a><a class="ref-of" href="#of-git-internal-WorktreeCheck">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff/lfs.blood" target="_blank" rel="noopener" title="git.internal.WorktreeCheck on GitHub">pkg/git/diff/lfs.blood ↗</a></div>

```blood sig
pub struct git.internal.WorktreeCheck
```

Per-call repository state shared by index-to-worktree checks (`core.filemode`, lazy object
store, and lazy `.gitattributes` `filter` rules). Package-internal for `git.diff` and
`git.status`; not public API.

<div class="ref-members" id="of-git-internal-WorktreeCheck">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-internal-WorktreeCheck-new" data-of="git.internal.WorktreeCheck"><a class="ref-name" href="#git-internal-WorktreeCheck-new">git.internal.WorktreeCheck.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff/lfs.blood" target="_blank" rel="noopener" title="git.internal.WorktreeCheck.new on GitHub">pkg/git/diff/lfs.blood ↗</a></div>

```blood sig
pub fn git.internal.WorktreeCheck.new(repo: git.Repo, file_mode: git.internal.FileMode, move store: Option<git.object.Store>) -> git.internal.WorktreeCheck
```

Builds a repository-aware [`git.internal.WorktreeCheck`](pkg-git.html#git-internal-WorktreeCheck), reusing `store` when provided or
opening it lazily on the first stat-dirty `filter=lfs` file. Package-internal; not public API.

<div class="ref-item" id="git-internal-WorktreeCheck-standalone" data-of="git.internal.WorktreeCheck"><a class="ref-name" href="#git-internal-WorktreeCheck-standalone">git.internal.WorktreeCheck.standalone</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff/lfs.blood" target="_blank" rel="noopener" title="git.internal.WorktreeCheck.standalone on GitHub">pkg/git/diff/lfs.blood ↗</a></div>

```blood sig
pub fn git.internal.WorktreeCheck.standalone() -> git.internal.WorktreeCheck
```

Builds a repo-less [`git.internal.WorktreeCheck`](pkg-git.html#git-internal-WorktreeCheck) for `check_worktree_entry_at`.
Package-internal; not public API.

</div>

<div class="ref-item" id="git-object-Commit"><a class="ref-name" href="#git-object-Commit">git.object.Commit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L63" target="_blank" rel="noopener" title="git.object.Commit on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub struct git.object.Commit { tree: git.Oid, parents: std.Vec<git.Oid>, author: Signature, committer: Signature, message: str, summary: str }
```

A parsed Git commit object.

<div class="ref-item" id="git-object-Header"><a class="ref-name" href="#git-object-Header">git.object.Header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L19" target="_blank" rel="noopener" title="git.object.Header on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub struct git.object.Header { kind: git.ObjectKind, size: u64 }
```

An object's type and uncompressed byte length.

<div class="ref-item" id="git-object-Object"><a class="ref-name" href="#git-object-Object">git.object.Object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L12" target="_blank" rel="noopener" title="git.object.Object on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub struct git.object.Object { kind: git.ObjectKind, data: std.Vec<u8> }
```

A raw decoded Git object (`kind` + uncompressed payload bytes).

<div class="ref-item" id="git-object-Signature"><a class="ref-name" href="#git-object-Signature">git.object.Signature</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L55" target="_blank" rel="noopener" title="git.object.Signature on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub struct git.object.Signature { name: str, email: str, timestamp: i64, tz_offset_min: i32 }
```

Author, committer, or tagger identity + Unix timestamp + timezone offset in minutes.

<div class="ref-item" id="git-object-Store"><a class="ref-name" href="#git-object-Store">git.object.Store</a><a class="ref-of" href="#of-git-object-Store">15 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L376" target="_blank" rel="noopener" title="git.object.Store on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub struct git.object.Store { format: git.ObjectFormat, objects_dir: str, max_object_bytes: u64, .. }
```

Unified read-only object database covering loose objects under `objects/xx/yyyy...` and all
`.idx`/`.pack` pairs under `objects/pack/`, plus 1-level `objects/info/alternates`.

<div class="ref-members" id="of-git-object-Store">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-object-Store-exists" data-of="git.object.Store"><a class="ref-name" href="#git-object-Store-exists">git.object.Store.exists</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L587" target="_blank" rel="noopener" title="git.object.Store.exists on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.Store.exists(store: Store, oid: git.Oid) -> bool needs { std.sys.Fs }
```

Checks whether `oid` exists in packs or loose storage without decompressing it.

<div class="ref-item" id="git-object-Store-is_shallow" data-of="git.object.Store"><a class="ref-name" href="#git-object-Store-is_shallow">git.object.Store.is_shallow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L462" target="_blank" rel="noopener" title="git.object.Store.is_shallow on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.Store.is_shallow(store: Store, oid: git.Oid) -> bool
```

Whether `oid` is listed in `<common_dir>/shallow` (a grafted root whose parents are absent).

<div class="ref-item" id="git-object-Store-open" data-of="git.object.Store"><a class="ref-name" href="#git-object-Store-open">git.object.Store.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L424" target="_blank" rel="noopener" title="git.object.Store.open on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.Store.open(repo: git.Repo) -> Store needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Opens the object database for `repo` (auto-detecting SHA-1 vs SHA-256 from repo config).
A filesystem without directory IDs uses resolved paths and allows up to 256 unidentified
object directories and 256 unidentified pack directories; exceeding either fails `IoKind.Invalid`.

<div class="ref-item" id="git-object-Store-open_dir" data-of="git.object.Store"><a class="ref-name" href="#git-object-Store-open_dir">git.object.Store.open_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L448" target="_blank" rel="noopener" title="git.object.Store.open_dir on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.Store.open_dir(objects_dir: str, fmt: git.ObjectFormat) -> Store needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Opens an object database directly at `objects_dir` with explicit `fmt`.

<div class="ref-item" id="git-object-Store-peel_non_tag" data-of="git.object.Store"><a class="ref-name" href="#git-object-Store-peel_non_tag">git.object.Store.peel_non_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L629" target="_blank" rel="noopener" title="git.object.Store.peel_non_tag on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.Store.peel_non_tag(mut store: Store, oid: git.Oid) -> (git.Oid, git.ObjectKind) needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Peels annotated tags until reaching a non-tag object (returning its OID and kind).

<div class="ref-item" id="git-object-Store-peel_to_commit" data-of="git.object.Store"><a class="ref-name" href="#git-object-Store-peel_to_commit">git.object.Store.peel_to_commit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L644" target="_blank" rel="noopener" title="git.object.Store.peel_to_commit on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.Store.peel_to_commit(mut store: Store, oid: git.Oid) -> (git.Oid, Commit) needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Peels annotated tags to a commit, returning `(commit_oid, Commit)`.

<div class="ref-item" id="git-object-Store-peel_to_tree" data-of="git.object.Store"><a class="ref-name" href="#git-object-Store-peel_to_tree">git.object.Store.peel_to_tree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L661" target="_blank" rel="noopener" title="git.object.Store.peel_to_tree on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.Store.peel_to_tree(mut store: Store, oid: git.Oid) -> git.Oid needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Peels annotated tags / commits to a tree OID.

<div class="ref-item" id="git-object-Store-read" data-of="git.object.Store"><a class="ref-name" href="#git-object-Store-read">git.object.Store.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L550" target="_blank" rel="noopener" title="git.object.Store.read on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.Store.read(mut store: Store, oid: git.Oid) -> Object needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Reads an object by `oid` (checks loaded packs first, then loose object storage).

<div class="ref-item" id="git-object-Store-read_blob" data-of="git.object.Store"><a class="ref-name" href="#git-object-Store-read_blob">git.object.Store.read_blob</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L601" target="_blank" rel="noopener" title="git.object.Store.read_blob on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.Store.read_blob(mut store: Store, oid: git.Oid) -> Vec<u8> needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Reads a blob payload by `oid`, failing `BadObject` if the object is not a blob.

<div class="ref-item" id="git-object-Store-read_commit" data-of="git.object.Store"><a class="ref-name" href="#git-object-Store-read_commit">git.object.Store.read_commit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L615" target="_blank" rel="noopener" title="git.object.Store.read_commit on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.Store.read_commit(mut store: Store, oid: git.Oid) -> Commit needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Reads and parses a commit by `oid`.

<div class="ref-item" id="git-object-Store-read_header" data-of="git.object.Store"><a class="ref-name" href="#git-object-Store-read_header">git.object.Store.read_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L568" target="_blank" rel="noopener" title="git.object.Store.read_header on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.Store.read_header(mut store: Store, oid: git.Oid) -> Header needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Reads an object's `(kind, size)` header.

<div class="ref-item" id="git-object-Store-read_tag" data-of="git.object.Store"><a class="ref-name" href="#git-object-Store-read_tag">git.object.Store.read_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L622" target="_blank" rel="noopener" title="git.object.Store.read_tag on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.Store.read_tag(mut store: Store, oid: git.Oid) -> Tag needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Reads and parses an annotated tag by `oid`.

<div class="ref-item" id="git-object-Store-read_tree" data-of="git.object.Store"><a class="ref-name" href="#git-object-Store-read_tree">git.object.Store.read_tree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L608" target="_blank" rel="noopener" title="git.object.Store.read_tree on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.Store.read_tree(mut store: Store, oid: git.Oid) -> Tree needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Reads and parses a tree by `oid`.

<div class="ref-item" id="git-object-Store-read_tree_path" data-of="git.object.Store"><a class="ref-name" href="#git-object-Store-read_tree_path">git.object.Store.read_tree_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L676" target="_blank" rel="noopener" title="git.object.Store.read_tree_path on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.Store.read_tree_path(mut store: Store, tree_oid: git.Oid, rel_path: str) -> TreeEntry needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Resolves a `/`-separated relative path inside `tree_oid`, returning its `TreeEntry`.

<div class="ref-item" id="git-object-Store-resolve_prefix" data-of="git.object.Store"><a class="ref-name" href="#git-object-Store-resolve_prefix">git.object.Store.resolve_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L697" target="_blank" rel="noopener" title="git.object.Store.resolve_prefix on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.Store.resolve_prefix(store: Store, hex_prefix: str) -> git.Oid needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Resolves an abbreviated or full hex object prefix (minimum 4 hex characters) across loaded packs
and loose object fanout directories. Fails `AmbiguousPrefix` if more than one distinct OID matches.

</div>

<div class="ref-item" id="git-object-Tag"><a class="ref-name" href="#git-object-Tag">git.object.Tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L73" target="_blank" rel="noopener" title="git.object.Tag on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub struct git.object.Tag { target: git.Oid, target_kind: git.ObjectKind, name: str, tagger: std.Option<Signature>, message: str }
```

A parsed annotated Git tag object.

<div class="ref-item" id="git-object-Tree"><a class="ref-name" href="#git-object-Tree">git.object.Tree</a><a class="ref-of" href="#of-git-object-Tree">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L39" target="_blank" rel="noopener" title="git.object.Tree on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub struct git.object.Tree { entries: std.Vec<TreeEntry> }
```

A parsed Git tree object.

<div class="ref-members" id="of-git-object-Tree">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-object-Tree-find" data-of="git.object.Tree"><a class="ref-name" href="#git-object-Tree-find">git.object.Tree.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L44" target="_blank" rel="noopener" title="git.object.Tree.find on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.Tree.find(t: Tree, name: str) -> Option<TreeEntry>
```

Looks up an immediate child by exact `name`.

</div>

<div class="ref-item" id="git-object-TreeEntry"><a class="ref-name" href="#git-object-TreeEntry">git.object.TreeEntry</a><a class="ref-of" href="#of-git-object-TreeEntry">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L26" target="_blank" rel="noopener" title="git.object.TreeEntry on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub struct git.object.TreeEntry { mode: u32, name: str, oid: git.Oid }
```

One entry inside a Git tree object.

<div class="ref-members" id="of-git-object-TreeEntry">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-object-TreeEntry-is_dir" data-of="git.object.TreeEntry"><a class="ref-name" href="#git-object-TreeEntry-is_dir">git.object.TreeEntry.is_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L32" target="_blank" rel="noopener" title="git.object.TreeEntry.is_dir on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.TreeEntry.is_dir(e: TreeEntry) -> bool
```

<div class="ref-item" id="git-object-TreeEntry-is_executable" data-of="git.object.TreeEntry"><a class="ref-name" href="#git-object-TreeEntry-is_executable">git.object.TreeEntry.is_executable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L34" target="_blank" rel="noopener" title="git.object.TreeEntry.is_executable on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.TreeEntry.is_executable(e: TreeEntry) -> bool
```

<div class="ref-item" id="git-object-TreeEntry-is_file" data-of="git.object.TreeEntry"><a class="ref-name" href="#git-object-TreeEntry-is_file">git.object.TreeEntry.is_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L33" target="_blank" rel="noopener" title="git.object.TreeEntry.is_file on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.TreeEntry.is_file(e: TreeEntry) -> bool
```

<div class="ref-item" id="git-object-TreeEntry-is_gitlink" data-of="git.object.TreeEntry"><a class="ref-name" href="#git-object-TreeEntry-is_gitlink">git.object.TreeEntry.is_gitlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L36" target="_blank" rel="noopener" title="git.object.TreeEntry.is_gitlink on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.TreeEntry.is_gitlink(e: TreeEntry) -> bool
```

<div class="ref-item" id="git-object-TreeEntry-is_symlink" data-of="git.object.TreeEntry"><a class="ref-name" href="#git-object-TreeEntry-is_symlink">git.object.TreeEntry.is_symlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L35" target="_blank" rel="noopener" title="git.object.TreeEntry.is_symlink on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.TreeEntry.is_symlink(e: TreeEntry) -> bool
```

</div>

<div class="ref-item" id="git-Oid"><a class="ref-name" href="#git-Oid">git.Oid</a><a class="ref-of" href="#of-git-Oid">17 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L122" target="_blank" rel="noopener" title="git.Oid on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub struct git.Oid
```

A canonical Git object identifier (20-byte SHA-1 or 32-byte SHA-256).
Unused trailing bytes (`20..32` for SHA-1) are always zero so derived `Eq` and `Hash` are exact.

<div class="ref-members" id="of-git-Oid">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-Oid-byte" data-of="git.Oid"><a class="ref-name" href="#git-Oid-byte">git.Oid.byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L208" target="_blank" rel="noopener" title="git.Oid.byte on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.Oid.byte(id: Oid, i: u64) -> u8 requires i < 32u64
```

Returns raw byte `i` (`0 <= i < raw_len()`).

<div class="ref-item" id="git-Oid-cmp" data-of="git.Oid"><a class="ref-name" href="#git-Oid-cmp">git.Oid.cmp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L234" target="_blank" rel="noopener" title="git.Oid.cmp on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.Oid.cmp(a: Oid, b: Oid) -> std.Ordering
```

Lexicographic unsigned byte ordering over raw OID bytes.

<div class="ref-item" id="git-Oid-format" data-of="git.Oid"><a class="ref-name" href="#git-Oid-format">git.Oid.format</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L200" target="_blank" rel="noopener" title="git.Oid.format on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.Oid.format(id: Oid) -> ObjectFormat
```

The concrete object format of this OID (`Sha1` or `Sha256`).

<div class="ref-item" id="git-Oid-from_bytes" data-of="git.Oid"><a class="ref-name" href="#git-Oid-from_bytes">git.Oid.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L163" target="_blank" rel="noopener" title="git.Oid.from_bytes on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.Oid.from_bytes(fmt: ObjectFormat, raw: [u8]) -> Oid fails { Error }
```

Constructs an OID from raw bytes of the exact width required by `fmt` (20 for SHA-1, 32 for SHA-256).

<div class="ref-item" id="git-Oid-from_hex" data-of="git.Oid"><a class="ref-name" href="#git-Oid-from_hex">git.Oid.from_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L188" target="_blank" rel="noopener" title="git.Oid.from_hex on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.Oid.from_hex(hex: [u8]) -> Oid fails { Error }
```

Parses a full hexadecimal OID (40 hex chars -> SHA-1, 64 hex chars -> SHA-256).

<div class="ref-item" id="git-Oid-from_sha1" data-of="git.Oid"><a class="ref-name" href="#git-Oid-from_sha1">git.Oid.from_sha1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L141" target="_blank" rel="noopener" title="git.Oid.from_sha1 on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.Oid.from_sha1(raw: [u8; 20]) -> Oid
```

Constructs a SHA-1 OID from its 20 raw digest bytes.

<div class="ref-item" id="git-Oid-from_sha256" data-of="git.Oid"><a class="ref-name" href="#git-Oid-from_sha256">git.Oid.from_sha256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L148" target="_blank" rel="noopener" title="git.Oid.from_sha256 on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.Oid.from_sha256(raw: [u8; 32]) -> Oid
```

Constructs a SHA-256 OID from its 32 raw digest bytes.

<div class="ref-item" id="git-Oid-hash_object" data-of="git.Oid"><a class="ref-name" href="#git-Oid-hash_object">git.Oid.hash_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L268" target="_blank" rel="noopener" title="git.Oid.hash_object on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.Oid.hash_object(fmt: ObjectFormat, kind: ObjectKind, payload: [u8]) -> Oid
```

Computes the Git object ID for `(kind, payload)` without copying `payload`:
`hash("<kind> <payload.len>\0" || payload)` under SHA-1 or SHA-256.

<div class="ref-item" id="git-Oid-is_zero" data-of="git.Oid"><a class="ref-name" href="#git-Oid-is_zero">git.Oid.is_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L211" target="_blank" rel="noopener" title="git.Oid.is_zero on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.Oid.is_zero(id: Oid) -> bool
```

Whether every byte of `id` is zero.

<div class="ref-item" id="git-Oid-matches_prefix" data-of="git.Oid"><a class="ref-name" href="#git-Oid-matches_prefix">git.Oid.matches_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L252" target="_blank" rel="noopener" title="git.Oid.matches_prefix on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.Oid.matches_prefix(id: Oid, hex_prefix: [u8]) -> bool
```

Whether `id`'s hex representation starts with `hex_prefix` (ASCII hex, case-insensitive).

<div class="ref-item" id="git-Oid-parse" data-of="git.Oid"><a class="ref-name" href="#git-Oid-parse">git.Oid.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L194" target="_blank" rel="noopener" title="git.Oid.parse on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.Oid.parse(text: str) -> Oid fails { Error }
```

Parses a full hexadecimal OID from a string.

<div class="ref-item" id="git-Oid-raw_len" data-of="git.Oid"><a class="ref-name" href="#git-Oid-raw_len">git.Oid.raw_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L204" target="_blank" rel="noopener" title="git.Oid.raw_len on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.Oid.raw_len(id: Oid) -> u64
```

Raw byte length (`20` or `32`).

<div class="ref-item" id="git-Oid-short_hex" data-of="git.Oid"><a class="ref-name" href="#git-Oid-short_hex">git.Oid.short_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L227" target="_blank" rel="noopener" title="git.Oid.short_hex on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.Oid.short_hex(id: Oid, len: u64) -> str
```

Lowercase abbreviated hex prefix of length `min(len, hex_len)`.

<div class="ref-item" id="git-Oid-to_hex" data-of="git.Oid"><a class="ref-name" href="#git-Oid-to_hex">git.Oid.to_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L220" target="_blank" rel="noopener" title="git.Oid.to_hex on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.Oid.to_hex(id: Oid) -> str
```

Lowercase hex string (40 or 64 chars).

<div class="ref-item" id="git-Oid-try_from_bytes" data-of="git.Oid"><a class="ref-name" href="#git-Oid-try_from_bytes">git.Oid.try_from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L153" target="_blank" rel="noopener" title="git.Oid.try_from_bytes on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.Oid.try_from_bytes(fmt: ObjectFormat, raw: [u8]) -> Option<Oid>
```

Constructs an OID from raw bytes of the exact width required by `fmt`, or `None` on length mismatch.

<div class="ref-item" id="git-Oid-try_from_hex" data-of="git.Oid"><a class="ref-name" href="#git-Oid-try_from_hex">git.Oid.try_from_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L169" target="_blank" rel="noopener" title="git.Oid.try_from_hex on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.Oid.try_from_hex(hex: [u8]) -> Option<Oid>
```

Parses a full hexadecimal OID (40 or 64 hex chars), returning `None` on invalid input.

<div class="ref-item" id="git-Oid-zero" data-of="git.Oid"><a class="ref-name" href="#git-Oid-zero">git.Oid.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L135" target="_blank" rel="noopener" title="git.Oid.zero on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.Oid.zero(fmt: ObjectFormat) -> Oid
```

The all-zero null OID for `fmt` (never `Auto`; `Auto` normalizes to `Sha1`).

</div>

<div class="ref-item" id="git-pack-Index"><a class="ref-name" href="#git-pack-Index">git.pack.Index</a><a class="ref-of" href="#of-git-pack-Index">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L51" target="_blank" rel="noopener" title="git.pack.Index on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub struct git.pack.Index { format: git.ObjectFormat, count: u32, .. }
```

A parsed Git pack index (`.idx` v2), keeping the raw `.idx` bytes so OID binary search
allocates zero per-object heap structs.

<div class="ref-members" id="of-git-pack-Index">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-pack-Index-find" data-of="git.pack.Index"><a class="ref-name" href="#git-pack-Index-find">git.pack.Index.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L179" target="_blank" rel="noopener" title="git.pack.Index.find on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub fn git.pack.Index.find(ix: Index, oid: git.Oid) -> Option<u64>
```

Looks up `oid` in this `.idx` via fanout + binary search, returning its byte offset in `.pack`.

<div class="ref-item" id="git-pack-Index-find_prefix" data-of="git.pack.Index"><a class="ref-name" href="#git-pack-Index-find_prefix">git.pack.Index.find_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L198" target="_blank" rel="noopener" title="git.pack.Index.find_prefix on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub fn git.pack.Index.find_prefix(ix: Index, hex_prefix: [u8], limit: u64, mut out: Vec<git.Oid>)
```

Appends distinct OIDs matching lowercase/uppercase ASCII `hex_prefix` (`len >= 2`) until
`out` contains `limit` entries.

<div class="ref-item" id="git-pack-Index-len" data-of="git.pack.Index"><a class="ref-name" href="#git-pack-Index-len">git.pack.Index.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L164" target="_blank" rel="noopener" title="git.pack.Index.len on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub fn git.pack.Index.len(ix: Index) -> u64
```

Number of objects indexed.

<div class="ref-item" id="git-pack-Index-oid_at" data-of="git.pack.Index"><a class="ref-name" href="#git-pack-Index-oid_at">git.pack.Index.oid_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L155" target="_blank" rel="noopener" title="git.pack.Index.oid_at on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub fn git.pack.Index.oid_at(ix: Index, idx: u64) -> Option<git.Oid>
```

Returns the `Oid` at sorted position `idx`.

</div>

<div class="ref-item" id="git-pack-Set"><a class="ref-name" href="#git-pack-Set">git.pack.Set</a><a class="ref-of" href="#of-git-pack-Set">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L495" target="_blank" rel="noopener" title="git.pack.Set on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub struct git.pack.Set { format: git.ObjectFormat, max_object_bytes: u64, max_delta_depth: u64, .. }
```

A collection of packfiles with shared zlib inflate scratch, a sliding read window for large
packs, and a bounded 256-slot delta base cache.

<div class="ref-members" id="of-git-pack-Set">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-pack-Set-add_memory" data-of="git.pack.Set"><a class="ref-name" href="#git-pack-Set-add_memory">git.pack.Set.add_memory</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L539" target="_blank" rel="noopener" title="git.pack.Set.add_memory on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub fn git.pack.Set.add_memory(mut ps: Set, idx_bytes: [u8], pack_bytes: [u8]) fails { git.Error }
```

Adds an in-memory `(.idx, .pack)` pair (useful for unit tests and fuzzing without disk I/O).

<div class="ref-item" id="git-pack-Set-append_dir" data-of="git.pack.Set"><a class="ref-name" href="#git-pack-Set-append_dir">git.pack.Set.append_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L570" target="_blank" rel="noopener" title="git.pack.Set.append_dir on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub fn git.pack.Set.append_dir(mut ps: Set, packs_dir: str) needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Appends new `*.idx` + matching `*.pack` pairs in `packs_dir`; missing directories are ignored.
Reuses physical indexes and pack data independently while length, modification time, and
change time match. A changed version is appended, retaining first-match lookup order.
Reopen to discard stale entries after GC or to observe metadata-indistinguishable rewrites.
There is no snapshot during concurrent mutation. Without file IDs, retains at most
256 MiB total bytes of indexes to bound alias amplification.

<div class="ref-item" id="git-pack-Set-empty" data-of="git.pack.Set"><a class="ref-name" href="#git-pack-Set-empty">git.pack.Set.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L516" target="_blank" rel="noopener" title="git.pack.Set.empty on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub fn git.pack.Set.empty(fmt: git.ObjectFormat) -> Set
```

Creates an empty `Set` for `fmt`.

<div class="ref-item" id="git-pack-Set-find_prefix" data-of="git.pack.Set"><a class="ref-name" href="#git-pack-Set-find_prefix">git.pack.Set.find_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L667" target="_blank" rel="noopener" title="git.pack.Set.find_prefix on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub fn git.pack.Set.find_prefix(ps: Set, hex_prefix: [u8], limit: u64, mut out: Vec<git.Oid>)
```

Appends OIDs matching `hex_prefix` across all loaded packs (up to `limit`).

<div class="ref-item" id="git-pack-Set-locate" data-of="git.pack.Set"><a class="ref-name" href="#git-pack-Set-locate">git.pack.Set.locate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L652" target="_blank" rel="noopener" title="git.pack.Set.locate on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub fn git.pack.Set.locate(ps: Set, oid: git.Oid) -> Option<(u64, u64)>
```

Looks up `oid` across all loaded packs, returning `(pack_index, pack_offset)`.

<div class="ref-item" id="git-pack-Set-open_dir" data-of="git.pack.Set"><a class="ref-name" href="#git-pack-Set-open_dir">git.pack.Set.open_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L558" target="_blank" rel="noopener" title="git.pack.Set.open_dir on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub fn git.pack.Set.open_dir(fmt: git.ObjectFormat, packs_dir: str) -> Set needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Discovers and opens every `*.idx` + matching `*.pack` in `packs_dir` (e.g. `<common_dir>/objects/pack`).
Missing `packs_dir` returns an empty `Set`.

<div class="ref-item" id="git-pack-Set-pack_count" data-of="git.pack.Set"><a class="ref-name" href="#git-pack-Set-pack_count">git.pack.Set.pack_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L649" target="_blank" rel="noopener" title="git.pack.Set.pack_count on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub fn git.pack.Set.pack_count(ps: Set) -> u64
```

Number of distinct index/pack pairs.

<div class="ref-item" id="git-pack-Set-read" data-of="git.pack.Set"><a class="ref-name" href="#git-pack-Set-read">git.pack.Set.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L927" target="_blank" rel="noopener" title="git.pack.Set.read on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub fn git.pack.Set.read(mut ps: Set, oid: git.Oid) -> git.object.Object needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Reads an object by `oid` from the loaded packs, or fails `git.Error.ObjectNotFound`.

<div class="ref-item" id="git-pack-Set-read_header" data-of="git.pack.Set"><a class="ref-name" href="#git-pack-Set-read_header">git.pack.Set.read_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L935" target="_blank" rel="noopener" title="git.pack.Set.read_header on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub fn git.pack.Set.read_header(mut ps: Set, oid: git.Oid) -> (git.ObjectKind, u64) needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Reads the `(kind, uncompressed_size)` header of a packed object without inflating its full
payload when it is a non-delta object; for delta objects, reads the target size from the delta
header or resolves the base kind.

</div>

<div class="ref-item" id="git-refs-Ref"><a class="ref-name" href="#git-refs-Ref">git.refs.Ref</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood#L20" target="_blank" rel="noopener" title="git.refs.Ref on GitHub">pkg/git/refs.blood ↗</a></div>

```blood sig
pub struct git.refs.Ref { name: str, target: RefTarget, peeled: std.Option<git.Oid> }
```

One Git reference with its full name, target, and optional peeled OID from `packed-refs`.

<div class="ref-item" id="git-Repo"><a class="ref-name" href="#git-Repo">git.Repo</a><a class="ref-of" href="#of-git-Repo">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/repo.blood#L33" target="_blank" rel="noopener" title="git.Repo on GitHub">pkg/git/repo.blood ↗</a></div>

```blood sig
pub struct git.Repo { root: str, git_dir: str, common_dir: str, prefix: str, bare: bool }
```

One resolved Git repository location.

- `root: str`: The worktree root directory (empty string `""` for a bare repository).
- `git_dir: str`: The per-worktree git directory holding `HEAD` and `index`: `.git`, `.git/worktrees/<name>`, or the bare repository root itself.
- `common_dir: str`: The shared git directory holding `objects/`, `refs/`, `packed-refs`, and `config`; equal to `git_dir` outside a linked worktree.
- `prefix: str`: Caller's start directory relative to `root`, ending in `/`; `""` at the root or for a bare repo.
- `bare: bool`: `true` when opened as a bare repository with no working tree.

<div class="ref-members" id="of-git-Repo">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-Repo-index_path" data-of="git.Repo"><a class="ref-name" href="#git-Repo-index_path">git.Repo.index_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/repo.blood#L65" target="_blank" rel="noopener" title="git.Repo.index_path on GitHub">pkg/git/repo.blood ↗</a></div>

```blood sig
pub fn git.Repo.index_path(repo: Repo) -> str
```

Path to `<git_dir>/index`.

<div class="ref-item" id="git-Repo-object_format" data-of="git.Repo"><a class="ref-name" href="#git-Repo-object_format">git.Repo.object_format</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/repo.blood#L108" target="_blank" rel="noopener" title="git.Repo.object_format on GitHub">pkg/git/repo.blood ↗</a></div>

```blood sig
pub fn git.Repo.object_format(repo: Repo) -> ObjectFormat needs { std.sys.Fs } fails { Error, std.sys.IoError }
```

Reads `<common_dir>/config` (bounded to 1 MiB) and returns the repository object format.
A missing `config` file returns `Sha1`. Parsing skips a single leading UTF-8 BOM and
supports inline assignments after `[section]` headers, backslash line continuations (`\` +
LF or CRLF), quoted segments and escapes (`\\`, `\"`, `\n`, `\t`, `\b`), inline
`#`/`;` comments outside quotes on assigned values and standalone comment lines, and
bare keys (implicit `true`, with no trailing inline comment). Lexing follows Git's config
syntax except for fail-closed policies: NUL bytes are rejected anywhere instead of truncating,
empty section base names before quoted subsections (such as `[ "x"]`) are rejected,
`repositoryformatversion` accepts only ASCII digits, and `[include]` / `[includeIf]` are not
followed. Malformed syntax (unclosed `[` or `"`, invalid escapes, NUL bytes, trailing
comments on bare keys, or invalid
section/key names) and empty, valueless, or non-ASCII-digit `core.repositoryformatversion`
values fail `Error.BadGitFile`; decimal overflow past `std.u64.MAX` fails
`Error.UnsupportedFormat` immediately. Absent or `0` ignores `[extensions]` and returns `Sha1` (in-range
`u64` versions are last-wins). Version `1` accepts `extensions.objectformat` (`sha1` or
`sha256`, ASCII case-insensitive, last-wins), `extensions.noop`, and
`extensions.relativeworktrees` (bare implicit `true`, or ASCII case-insensitive
`true`/`yes`/`on`, `""`/`false`/`no`/`off`, or signed 32-bit integer with optional `k`/`m`/`g`
suffix, matching `core.filemode`; any invalid assigned value fails `Error.BadGitFile`, even if
overridden later); any other `extensions.*` key (including inside `[extensions "sub"]` or
`[extensions.sub]`) or unsupported format value fails `Error.UnsupportedFormat`. Final version
`>= 2` fails `Error.UnsupportedFormat`, and `Error.UnsupportedFormat` takes precedence over
`Error.BadGitFile` when paired with an invalid `extensions.relativeworktrees` value.

<div class="ref-item" id="git-Repo-objects_dir" data-of="git.Repo"><a class="ref-name" href="#git-Repo-objects_dir">git.Repo.objects_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/repo.blood#L49" target="_blank" rel="noopener" title="git.Repo.objects_dir on GitHub">pkg/git/repo.blood ↗</a></div>

```blood sig
pub fn git.Repo.objects_dir(repo: Repo) -> str
```

Path to `<common_dir>/objects`.

<div class="ref-item" id="git-Repo-packs_dir" data-of="git.Repo"><a class="ref-name" href="#git-Repo-packs_dir">git.Repo.packs_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/repo.blood#L54" target="_blank" rel="noopener" title="git.Repo.packs_dir on GitHub">pkg/git/repo.blood ↗</a></div>

```blood sig
pub fn git.Repo.packs_dir(repo: Repo) -> str
```

Path to `<common_dir>/objects/pack`.

</div>

<div class="ref-item" id="git-rev-Entry"><a class="ref-name" href="#git-rev-Entry">git.rev.Entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/rev/lib.blood#L37" target="_blank" rel="noopener" title="git.rev.Entry on GitHub">pkg/git/rev/lib.blood ↗</a></div>

```blood sig
pub struct git.rev.Entry { oid: git.Oid, commit: git.object.Commit }
```

One commit yielded by `Walk.walk`.

<div class="ref-item" id="git-rev-Walk"><a class="ref-name" href="#git-rev-Walk">git.rev.Walk</a><a class="ref-of" href="#of-git-rev-Walk">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/rev/lib.blood#L405" target="_blank" rel="noopener" title="git.rev.Walk on GitHub">pkg/git/rev/lib.blood ↗</a></div>

```blood sig
pub struct git.rev.Walk { options: WalkOptions, .. }
```

Stateful commit graph walker supporting `push`, `hide`, `A..B` / `A...B` ranges,
`CommitDate` and `Topo` ordering, and `--first-parent`.

<div class="ref-members" id="of-git-rev-Walk">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-rev-Walk-hide" data-of="git.rev.Walk"><a class="ref-name" href="#git-rev-Walk-hide">git.rev.Walk.hide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/rev/lib.blood#L421" target="_blank" rel="noopener" title="git.rev.Walk.hide on GitHub">pkg/git/rev/lib.blood ↗</a></div>

```blood sig
pub fn git.rev.Walk.hide(mut w: Walk, oid: git.Oid)
```

Marks a commit and all its ancestors as excluded (`^oid`).

<div class="ref-item" id="git-rev-Walk-new" data-of="git.rev.Walk"><a class="ref-name" href="#git-rev-Walk-new">git.rev.Walk.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/rev/lib.blood#L411" target="_blank" rel="noopener" title="git.rev.Walk.new on GitHub">pkg/git/rev/lib.blood ↗</a></div>

```blood sig
pub fn git.rev.Walk.new(options: WalkOptions) -> Walk
```

<div class="ref-item" id="git-rev-Walk-push" data-of="git.rev.Walk"><a class="ref-name" href="#git-rev-Walk-push">git.rev.Walk.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/rev/lib.blood#L416" target="_blank" rel="noopener" title="git.rev.Walk.push on GitHub">pkg/git/rev/lib.blood ↗</a></div>

```blood sig
pub fn git.rev.Walk.push(mut w: Walk, oid: git.Oid)
```

Adds a starting commit (or tag peeling to commit) to include.

<div class="ref-item" id="git-rev-Walk-push_range" data-of="git.rev.Walk"><a class="ref-name" href="#git-rev-Walk-push_range">git.rev.Walk.push_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/rev/lib.blood#L426" target="_blank" rel="noopener" title="git.rev.Walk.push_range on GitHub">pkg/git/rev/lib.blood ↗</a></div>

```blood sig
pub fn git.rev.Walk.push_range(mut w: Walk, repo: git.Repo, mut store: git.object.Store, expr: str) needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Parses a single rev, `^rev`, `A..B`, or `A...B` expression and updates `w`.

<div class="ref-item" id="git-rev-Walk-walk" data-of="git.rev.Walk"><a class="ref-name" href="#git-rev-Walk-walk">git.rev.Walk.walk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/rev/lib.blood#L694" target="_blank" rel="noopener" title="git.rev.Walk.walk on GitHub">pkg/git/rev/lib.blood ↗</a></div>

```blood sig
pub fn git.rev.Walk.walk(w: Walk, mut store: git.object.Store) -> Vec<Entry> needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Executes the configured commit traversal and returns the commits in the requested order.

With no exclusions this is the direct committer-timestamp max-heap traversal. With
exclusions, reachability from include and exclude roots is tracked separately and each OID is
queued at most once at a time (a previously emitted OID can be re-queued to propagate
exclusion). Pure-exclude frontiers remain active while commits are collected, so skewed
exclude-only chains are drained rather than truncated at `WALK_STALE_SLOP`, scanning deeper
than `git rev-list` without commit-graph generation numbers on disjoint or ancient excluded
branches. Once no non-stale frontier remains, the global `WALK_STALE_SLOP` allowance is
consumed only by stale pops strictly below `min_collected_ts` and resets to
`WALK_STALE_SLOP` whenever `top_ts >= min_collected_ts`, so it expires only after
`WALK_STALE_SLOP` consecutive stale pops strictly below `min_collected_ts`. Before
filtering `kept`, `close_cached_exclusions` propagates exclusions across cached edges from
remaining queued excluded commits without reading disk. Excluded commits are filtered out
before ordering and `max_count` are applied, bounded by `max_visited`.

</div>

<div class="ref-item" id="git-rev-WalkOptions"><a class="ref-name" href="#git-rev-WalkOptions">git.rev.WalkOptions</a><a class="ref-of" href="#of-git-rev-WalkOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/rev/lib.blood#L24" target="_blank" rel="noopener" title="git.rev.WalkOptions on GitHub">pkg/git/rev/lib.blood ↗</a></div>

```blood sig
pub struct git.rev.WalkOptions { order: SortOrder, first_parent: bool, max_count: u64, max_visited: u64 }
```

Configuration for a `Walk`.

- `first_parent: bool`: Follow only the first parent of merge commits (`git log --first-parent`).
- `max_count: u64`: Maximum number of commits to return (`0` = unlimited).
- `max_visited: u64`: Safety ceiling on total commits inspected during traversal.

<div class="ref-members" id="of-git-rev-WalkOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-rev-WalkOptions-default" data-of="git.rev.WalkOptions"><a class="ref-name" href="#git-rev-WalkOptions-default">git.rev.WalkOptions.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/rev/lib.blood#L34" target="_blank" rel="noopener" title="git.rev.WalkOptions.default on GitHub">pkg/git/rev/lib.blood ↗</a></div>

```blood sig
pub fn git.rev.WalkOptions.default() -> WalkOptions
```

</div>

<div class="ref-item" id="git-status-Entry"><a class="ref-name" href="#git-status-Entry">git.status.Entry</a><a class="ref-of" href="#of-git-status-Entry">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/status.blood#L61" target="_blank" rel="noopener" title="git.status.Entry on GitHub">pkg/git/status.blood ↗</a></div>

```blood sig
pub struct git.status.Entry { path: str, index: IndexState, worktree: WorktreeState, conflict: ConflictState }
```

One status entry in `git status --porcelain=v1` form.

Tracked paths combine staged (`index`) and unstaged (`worktree`) changes into one entry.
A staged deletion whose file still exists on disk as untracked or ignored emits two entries
for the same path (`D  <path>` and `?? <path>` or `!! <path>`), matching Git.

<div class="ref-members" id="of-git-status-Entry">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-status-Entry-xy" data-of="git.status.Entry"><a class="ref-name" href="#git-status-Entry-xy">git.status.Entry.xy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/status.blood#L69" target="_blank" rel="noopener" title="git.status.Entry.xy on GitHub">pkg/git/status.blood ↗</a></div>

```blood sig
pub fn git.status.Entry.xy(e: Entry) -> str
```

Formats the exact two-character `git status --porcelain=v1` status code (`XY`).

</div>

<div class="ref-item" id="git-status-Options"><a class="ref-name" href="#git-status-Options">git.status.Options</a><a class="ref-of" href="#of-git-status-Options">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/status.blood#L103" target="_blank" rel="noopener" title="git.status.Options on GitHub">pkg/git/status.blood ↗</a></div>

```blood sig
pub struct git.status.Options { include_untracked: bool, include_ignored: bool, respect_ignore: bool, recurse_untracked_dirs: bool }
```

Configuration for `status`.

- `include_untracked: bool`: Scan the worktree for untracked files (`true` by default).
- `include_ignored: bool`: Also include ignored files (`!!`, matching `git status --ignored`).
- `respect_ignore: bool`: Evaluate `.git/info/exclude` and `.gitignore` rules via `walk.Ignore` (`true` by default).
- `recurse_untracked_dirs: bool`: List every file inside untracked directories (`-uall`) and, when combined with `include_ignored`, inside ignored directories (`-uall --ignored`), vs collapsing whole directories to `"dir/"` (`-unormal`).

<div class="ref-members" id="of-git-status-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-status-Options-default" data-of="git.status.Options"><a class="ref-name" href="#git-status-Options-default">git.status.Options.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/status.blood#L116" target="_blank" rel="noopener" title="git.status.Options.default on GitHub">pkg/git/status.blood ↗</a></div>

```blood sig
pub fn git.status.Options.default() -> Options
```

</div>


## Enums

<div class="ref-item" id="git-config-Item"><a class="ref-name" href="#git-config-Item">git.config.Item</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/config/lex.blood#L17" target="_blank" rel="noopener" title="git.config.Item on GitHub">pkg/git/config/lex.blood ↗</a></div>

```blood sig
pub enum git.config.Item { Section (Section), BareKey { from: u64, to: u64 }, Key { from: u64, to: u64 } }
```

One top-level token returned by `next_item`.

- `BareKey { r#from: u64, to: u64 }`: Bare key with no `=` (implicit boolean `true`); `data[from..to]`.
- `Key { r#from: u64, to: u64 }`: Key followed by `=`; `at` stops right after `=` for `scan_value_into` or `skip_value`.

<div class="ref-item" id="git-diff-DeltaKind"><a class="ref-name" href="#git-diff-DeltaKind">git.diff.DeltaKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff.blood#L12" target="_blank" rel="noopener" title="git.diff.DeltaKind on GitHub">pkg/git/diff.blood ↗</a></div>

```blood sig
pub enum git.diff.DeltaKind { Added, Deleted, Modified, TypeChanged }
```

Kind of change for one file path between two snapshots.

<div class="ref-item" id="git-Error"><a class="ref-name" href="#git-Error">git.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L74" target="_blank" rel="noopener" title="git.Error on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub enum git.Error { NotARepo, BadGitFile, InvalidOid, ObjectNotFound, AmbiguousPrefix, BadObject { at: u64 }, BadPack { at: u64 }, BadPackIndex { at: u64 }, BadDelta { at: u64 }, DeltaDepthExceeded, DeltaCycle, ObjectTooLarge { size: u64 }, ChecksumMismatch, DecompressFailed, RefNotFound, BadRef, RefLoop, BadRevSpec, PathNotFound, UnsupportedFormat, Index { error: git.index.Error } }
```

Fail-closed error enum for local Git operations (`git.object`, `git.pack`, `git.refs`,
`git.rev`, `git.diff`, `git.status`, and `git.open`).

- `NotARepo`: No Git repository found at or above the start path.
- `BadGitFile`: A `.git` pointer file or `commondir` file is malformed or names no directory.
- `InvalidOid`: An object ID has invalid length, non-hex characters, or mismatched format.
- `ObjectNotFound`: The requested object does not exist in loose storage or any loaded pack.
- `AmbiguousPrefix`: An abbreviated hex prefix matched more than one distinct object ID.
- `BadObject { at: u64 }`: A loose object, tree, commit, or tag buffer is malformed at byte offset `at`.
- `BadPack { at: u64 }`: A `.pack` file or entry is malformed or truncated at byte offset `at`.
- `BadPackIndex { at: u64 }`: A `.idx` pack index is malformed, truncated, or unsorted at byte offset `at`.
- `BadDelta { at: u64 }`: A pack delta stream is malformed or its base/result length mismatches at byte offset `at`.
- `DeltaDepthExceeded`: Resolving a delta chain exceeded the configured depth ceiling.
- `DeltaCycle`: Resolving a delta chain encountered a cycle.
- `ObjectTooLarge { size: u64 }`: An object's declared or inflated size exceeds the configured bound.
- `ChecksumMismatch`: A verified SHA-1/SHA-256 checksum did not match.
- `DecompressFailed`: Zlib decompression failed (corrupt, truncated, or Adler-32 mismatch).
- `RefNotFound`: A requested ref does not exist.
- `BadRef`: A ref name, loose ref file, or `packed-refs` line is invalid or unsafe.
- `RefLoop`: Symbolic ref resolution exceeded the maximum hop count (cycle).
- `BadRevSpec`: A revision specifier could not be parsed or peeled to the expected type.
- `PathNotFound`: A requested path was not found in a tree.
- `UnsupportedFormat`: An unsupported repository, pack, or index version/format.
- `Index { error: git.index.Error }`: An index parse or resolution error surfaced from `git.index`.

<div class="ref-item" id="git-index-Error"><a class="ref-name" href="#git-index-Error">git.index.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L33" target="_blank" rel="noopener" title="git.index.Error on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub enum git.index.Error { TooShort { at: u64 }, BadMagic, UnsupportedVersion { version: u32 }, Truncated { at: u64 }, BadEntry { at: u64 }, BadPath { at: u64 }, BadExtension { at: u64 }, BadChecksum { at: u64 }, UnsupportedExtension { code: u32 }, NotARepo, BadGitFile }
```

Why an index buffer or a repository location cannot be used. Parsing is fail-closed: each of
these is returned, never a trap and never a silently short list.

- `TooShort { at: u64 }`: The buffer is smaller than its header and trailing checksum require.
- `BadMagic`: The first four bytes are not `DIRC`.
- `UnsupportedVersion { version: u32 }`: The declared on-disk version is outside 2..=4.
- `Truncated { at: u64 }`: A record, path or extension ran past the buffer's end.
- `BadEntry { at: u64 }`: A record's fields contradict its version's layout (an extended bit in v2, or a reserved extended flag bit in v3+). Padding bytes are skipped unchecked, as git does.
- `BadPath { at: u64 }`: A path is empty, longer than `MAX_PATH`, or contradicts its length hint.
- `BadExtension { at: u64 }`: The extension area does not decompose into `(signature, size)` blocks up to the checksum.
- `BadChecksum { at: u64 }`: The trailing hash does not match the bytes before it.
- `UnsupportedExtension { code: u32 }`: The index needs a mandatory extension this reader does not implement (a split index or a sparse-directory index), so listing it would silently lose entries. `code` is the 4-byte signature read big-endian.
- `NotARepo`: No ancestor of the start directory holds a `.git`.
- `BadGitFile`: A `.git` file or a `commondir` file does not hold a usable path.

<div class="ref-item" id="git-index-StagePolicy"><a class="ref-name" href="#git-index-StagePolicy">git.index.StagePolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L66" target="_blank" rel="noopener" title="git.index.StagePolicy on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub enum git.index.StagePolicy { Stage0, All }
```

Which conflict stages a read keeps. The index holds up to three stages for an unmerged path;
`StagePolicy.Stage0` (the default) drops those copies, so a conflict contributes no tracked
path until it is resolved, while `StagePolicy.All` keeps them, which is what
`git ls-files` prints.

<div class="ref-item" id="git-internal-FileMode"><a class="ref-name" href="#git-internal-FileMode">git.internal.FileMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/repo.blood" target="_blank" rel="noopener" title="git.internal.FileMode on GitHub">pkg/git/repo.blood ↗</a></div>

```blood sig
pub enum git.internal.FileMode { Track, Ignore }
```

How working-tree comparisons handle the regular-file executable bit (`0o100755` vs
`0o100644`). Package-internal across `git`, `git.diff`, and `git.status`; not public API.

<div class="ref-item" id="git-ObjectFormat"><a class="ref-name" href="#git-ObjectFormat">git.ObjectFormat</a><a class="ref-of" href="#of-git-ObjectFormat">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L10" target="_blank" rel="noopener" title="git.ObjectFormat on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub enum git.ObjectFormat { Auto, Sha1, Sha256 }
```

Which object hash layout a repository or index uses: SHA-1 (20-byte OIDs, 40 hex chars) in a
standard repository, or SHA-256 (32-byte OIDs, 64 hex chars) under
`extensions.objectFormat = sha256`. `Auto` is a request for index auto-detection, never a
concrete object format.

<div class="ref-members" id="of-git-ObjectFormat">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-ObjectFormat-checksum" data-of="git.ObjectFormat"><a class="ref-name" href="#git-ObjectFormat-checksum">git.ObjectFormat.checksum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L33" target="_blank" rel="noopener" title="git.ObjectFormat.checksum on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.ObjectFormat.checksum(f: ObjectFormat) -> u64
```

Trailing checksum width of an index or packfile: `20` under SHA-1, `32` under SHA-256.

<div class="ref-item" id="git-ObjectFormat-entry_header" data-of="git.ObjectFormat"><a class="ref-name" href="#git-ObjectFormat-entry_header">git.ObjectFormat.entry_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L27" target="_blank" rel="noopener" title="git.ObjectFormat.entry_header on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.ObjectFormat.entry_header(f: ObjectFormat) -> u64
```

Bytes before an index entry's path: ten 32-bit stat words, one object name, and the 16-bit
flags word — `62` under SHA-1 and `74` under SHA-256.

<div class="ref-item" id="git-ObjectFormat-hash_len" data-of="git.ObjectFormat"><a class="ref-name" href="#git-ObjectFormat-hash_len">git.ObjectFormat.hash_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L14" target="_blank" rel="noopener" title="git.ObjectFormat.hash_len on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.ObjectFormat.hash_len(f: ObjectFormat) -> u64
```

Raw digest width in bytes: `20` for SHA-1 (and `Auto` fallback), `32` for SHA-256.

<div class="ref-item" id="git-ObjectFormat-hex_len" data-of="git.ObjectFormat"><a class="ref-name" href="#git-ObjectFormat-hex_len">git.ObjectFormat.hex_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L20" target="_blank" rel="noopener" title="git.ObjectFormat.hex_len on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.ObjectFormat.hex_len(f: ObjectFormat) -> u64
```

Hex digest length in ASCII characters: `40` for SHA-1, `64` for SHA-256.

</div>

<div class="ref-item" id="git-ObjectKind"><a class="ref-name" href="#git-ObjectKind">git.ObjectKind</a><a class="ref-of" href="#of-git-ObjectKind">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L39" target="_blank" rel="noopener" title="git.ObjectKind on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub enum git.ObjectKind { Blob, Tree, Commit, Tag }
```

The four Git object types.

<div class="ref-members" id="of-git-ObjectKind">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="git-ObjectKind-from_name" data-of="git.ObjectKind"><a class="ref-name" href="#git-ObjectKind-from_name">git.ObjectKind.from_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L52" target="_blank" rel="noopener" title="git.ObjectKind.from_name on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.ObjectKind.from_name(raw: [u8]) -> Option<ObjectKind>
```

Parses a Git object header type token (`"blob"`, `"tree"`, `"commit"`, `"tag"`).

<div class="ref-item" id="git-ObjectKind-from_pack_type" data-of="git.ObjectKind"><a class="ref-name" href="#git-ObjectKind-from_pack_type">git.ObjectKind.from_pack_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L61" target="_blank" rel="noopener" title="git.ObjectKind.from_pack_type on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.ObjectKind.from_pack_type(code: u8) -> Option<ObjectKind>
```

Packfile 3-bit object type number (1=commit, 2=tree, 3=blob, 4=tag).

<div class="ref-item" id="git-ObjectKind-name" data-of="git.ObjectKind"><a class="ref-name" href="#git-ObjectKind-name">git.ObjectKind.name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood#L42" target="_blank" rel="noopener" title="git.ObjectKind.name on GitHub">pkg/git/oid.blood ↗</a></div>

```blood sig
pub fn git.ObjectKind.name(kind: ObjectKind) -> str
```

Canonical lowercase Git header name for `kind`.

</div>

<div class="ref-item" id="git-refs-RefTarget"><a class="ref-name" href="#git-refs-RefTarget">git.refs.RefTarget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood#L13" target="_blank" rel="noopener" title="git.refs.RefTarget on GitHub">pkg/git/refs.blood ↗</a></div>

```blood sig
pub enum git.refs.RefTarget { Direct { oid: git.Oid }, Symbolic { target: str } }
```

What a Git ref points to: a concrete object ID or another ref name (`ref: ...`).

<div class="ref-item" id="git-rev-SortOrder"><a class="ref-name" href="#git-rev-SortOrder">git.rev.SortOrder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/rev/lib.blood#L13" target="_blank" rel="noopener" title="git.rev.SortOrder on GitHub">pkg/git/rev/lib.blood ↗</a></div>

```blood sig
pub enum git.rev.SortOrder { CommitDate, Topo }
```

Ordering of commits returned by `Walk.walk`.

- `CommitDate`: Descending committer timestamp (default `git log` / `git rev-list` order).
- `Topo`: Topological order (`git rev-list --topo-order`): every child appears before all of its parents, expanding newly ready parents in LIFO order to avoid interleaving separate lines of history, with initial tips ordered by committer timestamp descending.

<div class="ref-item" id="git-status-ConflictState"><a class="ref-name" href="#git-status-ConflictState">git.status.ConflictState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/status.blood#L37" target="_blank" rel="noopener" title="git.status.ConflictState on GitHub">pkg/git/status.blood ↗</a></div>

```blood sig
pub enum git.status.ConflictState { None, BothDeleted, AddedByUs, DeletedByThem, AddedByThem, DeletedByUs, BothAdded, BothModified }
```

Unmerged conflict state (stages 1, 2, 3 in the index), matching Git's `wt-status.c`.

- `BothDeleted`: Both deleted (`DD`, stage 1 only).
- `AddedByUs`: Added by us (`AU`, stage 2 only).
- `DeletedByThem`: Deleted by them (`UD`, stages 1 + 2).
- `AddedByThem`: Added by them (`UA`, stage 3 only).
- `DeletedByUs`: Deleted by us (`DU`, stages 1 + 3).
- `BothAdded`: Both added (`AA`, stages 2 + 3).
- `BothModified`: Both modified (`UU`, stages 1 + 2 + 3).

<div class="ref-item" id="git-status-IndexState"><a class="ref-name" href="#git-status-IndexState">git.status.IndexState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/status.blood#L14" target="_blank" rel="noopener" title="git.status.IndexState on GitHub">pkg/git/status.blood ↗</a></div>

```blood sig
pub enum git.status.IndexState { Unchanged, Added, Modified, Deleted, TypeChanged }
```

Staged state (`HEAD` vs index).

<div class="ref-item" id="git-status-WorktreeState"><a class="ref-name" href="#git-status-WorktreeState">git.status.WorktreeState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/status.blood#L24" target="_blank" rel="noopener" title="git.status.WorktreeState on GitHub">pkg/git/status.blood ↗</a></div>

```blood sig
pub enum git.status.WorktreeState { Unchanged, Added, Modified, Deleted, TypeChanged, Untracked, Ignored }
```

Unstaged / worktree state (index vs working tree).

- `Added`: Intent-to-add (`git add -N`) present on disk (`" A"` in porcelain-v1).


## Functions

<div class="ref-item" id="git-config-next_item"><a class="ref-name" href="#git-config-next_item">git.config.next_item</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/config/lex.blood#L100" target="_blank" rel="noopener" title="git.config.next_item on GitHub">pkg/git/config/lex.blood ↗</a></div>

```blood sig
pub fn git.config.next_item(data: [u8], mut at: u64) -> Option<Item> fails { std.Malformed }
```

Scans the next section header, bare key, or assigned key starting at `at`, returning `.None`
at EOF. Skips a single leading UTF-8 BOM only when `at == 0`, plus spaces, tabs, CR, LF, and
standalone `#`/`;` comments. Inline headers and assignments after `]` are yielded on
subsequent calls. Bare keys reject trailing inline comments; `[include]` and `[includeIf]` are
not followed. Fails with `std.Malformed` at the first invalid byte (or `data.len()` on
truncated input), including any NUL byte or empty section header.

<div class="ref-item" id="git-config-scan_value_into"><a class="ref-name" href="#git-config-scan_value_into">git.config.scan_value_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/config/lex.blood#L222" target="_blank" rel="noopener" title="git.config.scan_value_into on GitHub">pkg/git/config/lex.blood ↗</a></div>

```blood sig
pub fn git.config.scan_value_into(data: [u8], mut at: u64, mut out: Vec<u8>) fails { std.Malformed }
```

Decodes one Git config value starting at `at` (right after `=`), clearing and replacing `out`
and advancing `at` past the terminating line break or to `data.len()`. Handles quoted
segments, `\\`, `\"`, `\n`, `\t`, and `\b` escapes, `\\\n` and `\\\r\n` continuations, bare
CR, inline `#`/`;` comments, and outer unquoted whitespace trimming. Fails with
`std.Malformed` at the offending byte (or `data.len()` at EOF) on NUL bytes, unterminated
quotes, or invalid escapes; `out` is cleared before scanning and may hold a partial prefix on
failure.

<div class="ref-item" id="git-config-skip_value"><a class="ref-name" href="#git-config-skip_value">git.config.skip_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/config/lex.blood#L229" target="_blank" rel="noopener" title="git.config.skip_value on GitHub">pkg/git/config/lex.blood ↗</a></div>

```blood sig
pub fn git.config.skip_value(data: [u8], mut at: u64) fails { std.Malformed }
```

Validates and skips one Git config value starting at `at` (right after `=`) without
allocating, advancing `at` past the terminating line break or to `data.len()`. Applies the
same syntax and `std.Malformed` rules as `scan_value_into`.

<div class="ref-item" id="git-diff-check_worktree_entry"><a class="ref-name" href="#git-diff-check_worktree_entry">git.diff.check_worktree_entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff.blood#L1031" target="_blank" rel="noopener" title="git.diff.check_worktree_entry on GitHub">pkg/git/diff.blood ↗</a></div>

```blood sig
pub fn git.diff.check_worktree_entry(repo: git.Repo, ix: git.index.Index, idx: u64, index_mtime_s: i64) -> Option<FileDiff> needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Compares one stage-0 index entry against the working tree, honoring `repo`'s `core.filemode`
(defaulting to ignored on Windows, tracked on POSIX) and `filter=lfs` canonical Git LFS v1
pointers, using the stat-cache fast path with racy-git protection (`index_mtime_s`). For a
modified LFS file whose content differs from its pointer, `new_oid` is `.None` (mode-only
changes keep `new_oid: old_oid`). Reads `<common_dir>/config` per call; prefer
`diff_index_to_worktree` when checking multiple entries. Returns `None` when clean or bare.

<div class="ref-item" id="git-diff-check_worktree_entry_at"><a class="ref-name" href="#git-diff-check_worktree_entry_at">git.diff.check_worktree_entry_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff.blood#L855" target="_blank" rel="noopener" title="git.diff.check_worktree_entry_at on GitHub">pkg/git/diff.blood ↗</a></div>

```blood sig
pub fn git.diff.check_worktree_entry_at(abs_path: str, ix: git.index.Index, idx: u64, index_mtime_s: i64) -> Option<FileDiff> needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Compares one stage-0 index entry at an already-constructed `abs_path` against the working tree,
using stat-cache fast-path with racy-git protection (`index_mtime_s`). Because this entry point
takes no `Repo`, it does not read repository `config`, `.gitattributes`, or objects, so it
applies the host default `core.filemode` policy (ignored on Windows, tracked on POSIX) and
compares raw blob hashes without Git LFS pointer matching; call `check_worktree_entry` or
`diff_index_to_worktree` to honor them. Allocates no relative path string when the entry is
clean.

<div class="ref-item" id="git-diff-diff_blobs"><a class="ref-name" href="#git-diff-diff_blobs">git.diff.diff_blobs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff.blood#L49" target="_blank" rel="noopener" title="git.diff.diff_blobs on GitHub">pkg/git/diff.blood ↗</a></div>

```blood sig
pub fn git.diff.diff_blobs(a: [u8], b: [u8], context: u64) -> BlobDiff
```

Compares two raw blob payloads using `pkg/diff` (`diff.is_binary`, `diff.diff_lines`,
`diff.stats`, `diff.group_hunks`).

<div class="ref-item" id="git-diff-diff_index_to_worktree"><a class="ref-name" href="#git-diff-diff_index_to_worktree">git.diff.diff_index_to_worktree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff.blood#L1054" target="_blank" rel="noopener" title="git.diff.diff_index_to_worktree on GitHub">pkg/git/diff.blood ↗</a></div>

```blood sig
pub fn git.diff.diff_index_to_worktree(repo: git.Repo, ix: git.index.Index, options: TreeDiffOptions) -> Vec<FileDiff> needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Diffs stage-0 entries in `ix` (parsed with `include_oids: true`) against the working tree,
honoring `repo`'s `core.filemode` (defaulting to ignored on Windows, tracked on POSIX) and
`filter=lfs` canonical Git LFS v1 pointers (reporting `new_oid: .None` when LFS content
differs, and `new_oid: old_oid` on mode-only changes).

<div class="ref-item" id="git-diff-diff_tree_to_index"><a class="ref-name" href="#git-diff-diff_tree_to_index">git.diff.diff_tree_to_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff.blood#L679" target="_blank" rel="noopener" title="git.diff.diff_tree_to_index on GitHub">pkg/git/diff.blood ↗</a></div>

```blood sig
pub fn git.diff.diff_tree_to_index(mut store: git.object.Store, tree: Option<git.Oid>, ix: git.index.Index, options: TreeDiffOptions) -> Vec<FileDiff> needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Diffs a tree (e.g. `HEAD^{tree}`, or `None` for unborn HEAD) against an index parsed with
`git.index.Options { include_oids: true }`. Only stage-0, non-intent-to-add entries are staged.

<div class="ref-item" id="git-diff-diff_trees"><a class="ref-name" href="#git-diff-diff_trees">git.diff.diff_trees</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff.blood#L315" target="_blank" rel="noopener" title="git.diff.diff_trees on GitHub">pkg/git/diff.blood ↗</a></div>

```blood sig
pub fn git.diff.diff_trees(mut store: git.object.Store, old_tree: Option<git.Oid>, new_tree: Option<git.Oid>, options: TreeDiffOptions) -> Vec<FileDiff> needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Diffs two tree OIDs (`None` represents the empty tree), returning changed files sorted by path.

<div class="ref-item" id="git-diff-format_file_patch"><a class="ref-name" href="#git-diff-format_file_patch">git.diff.format_file_patch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff.blood#L66" target="_blank" rel="noopener" title="git.diff.format_file_patch on GitHub">pkg/git/diff.blood ↗</a></div>

```blood sig
pub fn git.diff.format_file_patch(path: str, old_mode: u32, new_mode: u32, old_oid: Option<git.Oid>, new_oid: Option<git.Oid>, old_data: [u8], new_data: [u8], context: u64) -> std.bytes.Bytes
```

Formats one file diff in standard `diff --git a/<path> b/<path>` unified patch format, reusing
`diff.format_unified_raw` for text hunks.

<div class="ref-item" id="git-diff-format_octal_mode"><a class="ref-name" href="#git-diff-format_octal_mode">git.diff.format_octal_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff.blood#L108" target="_blank" rel="noopener" title="git.diff.format_octal_mode on GitHub">pkg/git/diff.blood ↗</a></div>

```blood sig
pub fn git.diff.format_octal_mode(mode: u32) -> str
```

Formats a Git mode (e.g. `0o100644` -> `"100644"`).

<div class="ref-item" id="git-discover"><a class="ref-name" href="#git-discover">git.discover</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/repo.blood#L421" target="_blank" rel="noopener" title="git.discover on GitHub">pkg/git/repo.blood ↗</a></div>

```blood sig
pub fn git.discover(start: str) -> Repo needs { std.sys.Fs } fails { Error, std.sys.IoError }
```

Discovers the working-tree Git repository containing `start` (a directory), walking up until an
ancestor holds a `.git` directory, file, or symlink.

<div class="ref-item" id="git-index-open_with"><a class="ref-name" href="#git-index-open_with">git.index.open_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/repo.blood#L82" target="_blank" rel="noopener" title="git.index.open_with on GitHub">pkg/git/index/repo.blood ↗</a></div>

```blood sig
pub fn git.index.open_with(start: str, options: Options) -> (git.Repo, Index) needs { std.sys.Fs } fails { Error, std.sys.IoError }
```

Resolves and reads in one call.

<div class="ref-item" id="git-index-parse"><a class="ref-name" href="#git-index-parse">git.index.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/parse.blood#L6" target="_blank" rel="noopener" title="git.index.parse on GitHub">pkg/git/index/parse.blood ↗</a></div>

```blood sig
pub fn git.index.parse(bytes: [u8]) -> Index fails { Error }
```

Decodes one `.git/index` buffer with the default `Options`.

<div class="ref-item" id="git-index-parse_with"><a class="ref-name" href="#git-index-parse_with">git.index.parse_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/parse.blood#L13" target="_blank" rel="noopener" title="git.index.parse_with on GitHub">pkg/git/index/parse.blood ↗</a></div>

```blood sig
pub fn git.index.parse_with(bytes: [u8], options: Options) -> Index fails { Error }
```

Decodes one `.git/index` buffer. The count in the header bounds the entry loop, the buffer's
own length bounds every read, and the extension area must decompose exactly up to the checksum;
a buffer that fails any of those becomes one typed `Error`.

<div class="ref-item" id="git-index-read_with"><a class="ref-name" href="#git-index-read_with">git.index.read_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/repo.blood#L189" target="_blank" rel="noopener" title="git.index.read_with on GitHub">pkg/git/index/repo.blood ↗</a></div>

```blood sig
pub fn git.index.read_with(git_dir: str, options: Options) -> Index needs { std.sys.Fs } fails { Error, std.sys.IoError }
```

Reads `<git_dir>/index` (bounded to `MAX_INDEX_BYTES`); a repository that has never staged
anything has no index and answers an empty `Index` (matching `opts.object` when not `Auto`).

<div class="ref-item" id="git-index-resolve"><a class="ref-name" href="#git-index-resolve">git.index.resolve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/repo.blood#L76" target="_blank" rel="noopener" title="git.index.resolve on GitHub">pkg/git/index/repo.blood ↗</a></div>

```blood sig
pub fn git.index.resolve(start: str) -> git.Repo needs { std.sys.Fs } fails { Error, std.sys.IoError }
```

Resolves the repository that contains `start` (a directory), walking up until an ancestor holds
a `.git` directory or a `.git` file, and reads its `gitdir` and `commondir` pointers.

<div class="ref-item" id="git-index-tracked_under"><a class="ref-name" href="#git-index-tracked_under">git.index.tracked_under</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/repo.blood#L205" target="_blank" rel="noopener" title="git.index.tracked_under on GitHub">pkg/git/index/repo.blood ↗</a></div>

```blood sig
pub fn git.index.tracked_under(start: str, options: Options) -> Vec<str> needs { std.sys.Fs } fails { Error, std.sys.IoError, std.Malformed }
```

Lists every tracked path under `start`, relative to `start`, as `git ls-files` prints them.
Paths that are not valid UTF-8 fail [`std.Malformed`](std-num.html#std-Malformed); a byte-level consumer such as
`bfd --tracked` uses `open_with` and `Index.list` instead.

<div class="ref-item" id="git-internal-check_worktree_entry_at"><a class="ref-name" href="#git-internal-check_worktree_entry_at">git.internal.check_worktree_entry_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff.blood" target="_blank" rel="noopener" title="git.internal.check_worktree_entry_at on GitHub">pkg/git/diff.blood ↗</a></div>

```blood sig
pub fn git.internal.check_worktree_entry_at(abs_path: str, ix: git.index.Index, idx: u64, index_mtime_s: i64, mut check: git.internal.WorktreeCheck) -> Option<FileDiff> needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Compares one stage-0 index entry at `abs_path` against the working tree under `check`.
Package-internal for `git.diff` and `git.status`; not public API.

<div class="ref-item" id="git-internal-default_file_mode"><a class="ref-name" href="#git-internal-default_file_mode">git.internal.default_file_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/repo.blood" target="_blank" rel="noopener" title="git.internal.default_file_mode on GitHub">pkg/git/repo.blood ↗</a></div>

```blood sig
pub fn git.internal.default_file_mode() -> git.internal.FileMode
```

Default `core.filemode` policy when absent from config (`Ignore` on Windows, `Track` on
POSIX and other targets). Unlike upstream Git (which sets `trust_executable_bit = 1` and writes
`core.filemode = false` during `git init`/`clone` on Windows), `pkg/git` defaults to `Ignore`
on Windows when unset because `Fs.lstat` exposes no POSIX executable bit there and callers may
open repositories without a config file. Package-internal; not public API.

<div class="ref-item" id="git-internal-index_stat_matches"><a class="ref-name" href="#git-internal-index_stat_matches">git.internal.index_stat_matches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood" target="_blank" rel="noopener" title="git.internal.index_stat_matches on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub fn git.internal.index_stat_matches(ix: Index, i: u64, st: std.sys.Stat) -> bool
```

Whether entry `i`'s cached `mtime_ns`, `ino`, and (on POSIX) `ctime` match `st`.
Returns `false` when `i` is out of bounds. Missing metadata (parsed without `include_oids`)
and unavailable zero sentinels (`ino == 0`, `ctime == (0, 0)`, or `st.changed.ns == 0`) are
skipped so callers fall back to hashing only on an observed mismatch; negative or
`> u32.MAX`-second `st.changed` returns `false` conservatively.
Package-internal; not public API.

<div class="ref-item" id="git-internal-repo_file_mode"><a class="ref-name" href="#git-internal-repo_file_mode">git.internal.repo_file_mode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/repo.blood" target="_blank" rel="noopener" title="git.internal.repo_file_mode on GitHub">pkg/git/repo.blood ↗</a></div>

```blood sig
pub fn git.internal.repo_file_mode(repo: Repo) -> git.internal.FileMode needs { std.sys.Fs } fails { Error, std.sys.IoError }
```

Reads `core.filemode` from `<common_dir>/config` (bounded to 1 MiB), falling back to
[`git.internal.default_file_mode`](pkg-git.html#git-internal-default_file_mode) when the file or key is absent. Does not read
`extensions.worktreeConfig`, `[include]` / `[includeIf]`, or global/system configs (matching
`Repo.object_format`). Malformed syntax or invalid `core.filemode` values fail
`Error.BadGitFile`. Package-internal; not public API.

<div class="ref-item" id="git-object-parse_commit"><a class="ref-name" href="#git-object-parse_commit">git.object.parse_commit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L261" target="_blank" rel="noopener" title="git.object.parse_commit on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.parse_commit(fmt: git.ObjectFormat, data: [u8]) -> Commit fails { git.Error }
```

Parses raw Git commit payload bytes.

<div class="ref-item" id="git-object-parse_header_bytes"><a class="ref-name" href="#git-object-parse_header_bytes">git.object.parse_header_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L87" target="_blank" rel="noopener" title="git.object.parse_header_bytes on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.parse_header_bytes(buf: [u8]) -> (Header, u64) fails { git.Error }
```

Parses `"<type> <decimal-size>\0"` at the start of an inflated loose object buffer, returning
`(Header, payload_start)`.

<div class="ref-item" id="git-object-parse_loose"><a class="ref-name" href="#git-object-parse_loose">git.object.parse_loose</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L115" target="_blank" rel="noopener" title="git.object.parse_loose on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.parse_loose(raw_zlib: [u8], max_bytes: u64) -> Object fails { git.Error }
```

Decompresses and parses a loose Git object buffer, enforcing `max_bytes` on the payload.

<div class="ref-item" id="git-object-parse_loose_header"><a class="ref-name" href="#git-object-parse_loose_header">git.object.parse_loose_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L143" target="_blank" rel="noopener" title="git.object.parse_loose_header on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.parse_loose_header(raw_zlib: [u8]) -> Header fails { git.Error }
```

Decompresses only the leading 64 bytes of a loose object to read its `(kind, size)` header.

<div class="ref-item" id="git-object-parse_loose_with_scratch"><a class="ref-name" href="#git-object-parse_loose_with_scratch">git.object.parse_loose_with_scratch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L121" target="_blank" rel="noopener" title="git.object.parse_loose_with_scratch on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.parse_loose_with_scratch(raw_zlib: [u8], max_bytes: u64, mut scratch: std.compress.deflate.InflateScratch) -> Object fails { git.Error }
```

Decompresses and parses a loose Git object buffer using a reusable inflate scratch.

<div class="ref-item" id="git-object-parse_signature"><a class="ref-name" href="#git-object-parse_signature">git.object.parse_signature</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L197" target="_blank" rel="noopener" title="git.object.parse_signature on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.parse_signature(raw: [u8]) -> Signature fails { git.Error }
```

Parses a Git `"Name <email> <unix_ts> <+HHMM|-HHMM>"` signature line.

<div class="ref-item" id="git-object-parse_tag"><a class="ref-name" href="#git-object-parse_tag">git.object.parse_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L323" target="_blank" rel="noopener" title="git.object.parse_tag on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.parse_tag(fmt: git.ObjectFormat, data: [u8]) -> Tag fails { git.Error }
```

Parses raw Git annotated tag payload bytes.

<div class="ref-item" id="git-object-parse_tree"><a class="ref-name" href="#git-object-parse_tree">git.object.parse_tree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood#L156" target="_blank" rel="noopener" title="git.object.parse_tree on GitHub">pkg/git/object.blood ↗</a></div>

```blood sig
pub fn git.object.parse_tree(fmt: git.ObjectFormat, data: [u8]) -> Tree fails { git.Error }
```

Parses raw Git tree payload bytes (`"<octal-mode> <name>\0<raw-oid>"*`).

<div class="ref-item" id="git-open"><a class="ref-name" href="#git-open">git.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/repo.blood#L490" target="_blank" rel="noopener" title="git.open on GitHub">pkg/git/repo.blood ↗</a></div>

```blood sig
pub fn git.open(start: str) -> Repo needs { std.sys.Fs } fails { Error, std.sys.IoError }
```

Opens a Git repository starting from `start`: discovers a working tree first, falling back to a
bare repository at `start`.

<div class="ref-item" id="git-open_bare"><a class="ref-name" href="#git-open_bare">git.open_bare</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/repo.blood#L442" target="_blank" rel="noopener" title="git.open_bare on GitHub">pkg/git/repo.blood ↗</a></div>

```blood sig
pub fn git.open_bare(path: str) -> Repo needs { std.sys.Fs } fails { Error, std.sys.IoError }
```

Opens a bare repository rooted directly at `path` (requiring a `HEAD` file and an `objects`
directory).

<div class="ref-item" id="git-pack-apply_delta"><a class="ref-name" href="#git-pack-apply_delta">git.pack.apply_delta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L260" target="_blank" rel="noopener" title="git.pack.apply_delta on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub fn git.pack.apply_delta(base: [u8], delta: [u8], max_out: u64) -> Vec<u8> fails { git.Error }
```

Applies a Git pack delta instruction stream to `base`, enforcing `max_out` and bounding
initial reservation before decoding.

<div class="ref-item" id="git-pack-parse_idx"><a class="ref-name" href="#git-pack-parse_idx">git.pack.parse_idx</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L64" target="_blank" rel="noopener" title="git.pack.parse_idx on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub fn git.pack.parse_idx(fmt: git.ObjectFormat, bytes: [u8]) -> Index fails { git.Error }
```

Parses a `.idx` v2 buffer for `fmt` (`Sha1` or `Sha256`), validating header magic, version,
monotonic fanout table, exact section framing, and trailing checksum.

<div class="ref-item" id="git-pack-parse_idx_options"><a class="ref-name" href="#git-pack-parse_idx_options">git.pack.parse_idx_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L69" target="_blank" rel="noopener" title="git.pack.parse_idx_options on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub fn git.pack.parse_idx_options(fmt: git.ObjectFormat, bytes: [u8], verify_checksum: bool) -> Index fails { git.Error }
```

Parses a `.idx` v2 buffer, optionally verifying the trailing SHA-1/SHA-256 checksum.

<div class="ref-item" id="git-pack-validate_pack_header"><a class="ref-name" href="#git-pack-validate_pack_header">git.pack.validate_pack_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L329" target="_blank" rel="noopener" title="git.pack.validate_pack_header on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub fn git.pack.validate_pack_header(fmt: git.ObjectFormat, header: [u8], file_size: u64) -> u32 fails { git.Error }
```

Validates the 12-byte `PACK` header (`"PACK"`, version 2 or 3) and minimum packfile length.

<div class="ref-item" id="git-refs-head_branch"><a class="ref-name" href="#git-refs-head_branch">git.refs.head_branch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood#L421" target="_blank" rel="noopener" title="git.refs.head_branch on GitHub">pkg/git/refs.blood ↗</a></div>

```blood sig
pub fn git.refs.head_branch(repo: git.Repo) -> Option<str> needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Returns the short branch name when `HEAD` points to `refs/heads/<name>`, or `.None` if detached.

<div class="ref-item" id="git-refs-is_safe_ref_name"><a class="ref-name" href="#git-refs-is_safe_ref_name">git.refs.is_safe_ref_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood#L27" target="_blank" rel="noopener" title="git.refs.is_safe_ref_name on GitHub">pkg/git/refs.blood ↗</a></div>

```blood sig
pub fn git.refs.is_safe_ref_name(name: str) -> bool
```

Validates a Git ref name against path traversal and control bytes (fail-closed).

<div class="ref-item" id="git-refs-is_worktree_ref"><a class="ref-name" href="#git-refs-is_worktree_ref">git.refs.is_worktree_ref</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood#L84" target="_blank" rel="noopener" title="git.refs.is_worktree_ref on GitHub">pkg/git/refs.blood ↗</a></div>

```blood sig
pub fn git.refs.is_worktree_ref(name: str) -> bool
```

Whether `name` is a per-worktree ref (per `git-worktree(1)`), never read from `packed-refs`.
Unprefixed refs live under `repo.git_dir`; `main-worktree/<ref>` reads `<ref>` under
`repo.common_dir`.

<div class="ref-item" id="git-refs-list_branches"><a class="ref-name" href="#git-refs-list_branches">git.refs.list_branches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood#L532" target="_blank" rel="noopener" title="git.refs.list_branches on GitHub">pkg/git/refs.blood ↗</a></div>

```blood sig
pub fn git.refs.list_branches(repo: git.Repo) -> Vec<Ref> needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Lists local branches (`refs/heads/*`).

<div class="ref-item" id="git-refs-list_refs"><a class="ref-name" href="#git-refs-list_refs">git.refs.list_refs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood#L497" target="_blank" rel="noopener" title="git.refs.list_refs on GitHub">pkg/git/refs.blood ↗</a></div>

```blood sig
pub fn git.refs.list_refs(repo: git.Repo, prefix: str) -> Vec<Ref> needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Lists all refs whose full name starts with `prefix` (pass `""` or `"refs/"` for all refs),
merging loose refs over `packed-refs` and returning them sorted by ref name.

<div class="ref-item" id="git-refs-list_tags"><a class="ref-name" href="#git-refs-list_tags">git.refs.list_tags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood#L537" target="_blank" rel="noopener" title="git.refs.list_tags on GitHub">pkg/git/refs.blood ↗</a></div>

```blood sig
pub fn git.refs.list_tags(repo: git.Repo) -> Vec<Ref> needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Lists tags (`refs/tags/*`).

<div class="ref-item" id="git-refs-parse_loose_ref"><a class="ref-name" href="#git-refs-parse_loose_ref">git.refs.parse_loose_ref</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood#L111" target="_blank" rel="noopener" title="git.refs.parse_loose_ref on GitHub">pkg/git/refs.blood ↗</a></div>

```blood sig
pub fn git.refs.parse_loose_ref(fmt: git.ObjectFormat, raw: [u8]) -> RefTarget fails { git.Error }
```

Parses a loose ref file body (`"ref: <target>\n"` or `"<hex-oid>\n"`).

<div class="ref-item" id="git-refs-parse_packed_refs"><a class="ref-name" href="#git-refs-parse_packed_refs">git.refs.parse_packed_refs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood#L154" target="_blank" rel="noopener" title="git.refs.parse_packed_refs on GitHub">pkg/git/refs.blood ↗</a></div>

```blood sig
pub fn git.refs.parse_packed_refs(fmt: git.ObjectFormat, data: [u8]) -> Vec<Ref> fails { git.Error }
```

Parses a `packed-refs` buffer, attaching `^<peeled-oid>` lines to the preceding ref.

<div class="ref-item" id="git-refs-read_head"><a class="ref-name" href="#git-refs-read_head">git.refs.read_head</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood#L377" target="_blank" rel="noopener" title="git.refs.read_head on GitHub">pkg/git/refs.blood ↗</a></div>

```blood sig
pub fn git.refs.read_head(repo: git.Repo) -> Ref needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Reads `HEAD` directly (may be symbolic or detached direct OID).

<div class="ref-item" id="git-refs-read_ref"><a class="ref-name" href="#git-refs-read_ref">git.refs.read_ref</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood#L359" target="_blank" rel="noopener" title="git.refs.read_ref on GitHub">pkg/git/refs.blood ↗</a></div>

```blood sig
pub fn git.refs.read_ref(repo: git.Repo, name: str) -> Ref needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Reads one ref by exact name (loose first, then `packed-refs`).

<div class="ref-item" id="git-refs-read_ref_fmt"><a class="ref-name" href="#git-refs-read_ref_fmt">git.refs.read_ref_fmt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood#L365" target="_blank" rel="noopener" title="git.refs.read_ref_fmt on GitHub">pkg/git/refs.blood ↗</a></div>

```blood sig
pub fn git.refs.read_ref_fmt(repo: git.Repo, fmt: git.ObjectFormat, name: str) -> Ref needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Reads one ref by exact name using an already-detected `ObjectFormat`.

<div class="ref-item" id="git-refs-resolve_head"><a class="ref-name" href="#git-refs-resolve_head">git.refs.resolve_head</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood#L401" target="_blank" rel="noopener" title="git.refs.resolve_head on GitHub">pkg/git/refs.blood ↗</a></div>

```blood sig
pub fn git.refs.resolve_head(repo: git.Repo) -> Option<git.Oid> needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Resolves `HEAD` to `.Some(oid)`, or `.None` on an unborn branch (e.g. fresh `git init`).

<div class="ref-item" id="git-refs-resolve_head_fmt"><a class="ref-name" href="#git-refs-resolve_head_fmt">git.refs.resolve_head_fmt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood#L407" target="_blank" rel="noopener" title="git.refs.resolve_head_fmt on GitHub">pkg/git/refs.blood ↗</a></div>

```blood sig
pub fn git.refs.resolve_head_fmt(repo: git.Repo, fmt: git.ObjectFormat) -> Option<git.Oid> needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Resolves `HEAD` using an already-detected `ObjectFormat`.

<div class="ref-item" id="git-refs-resolve_ref"><a class="ref-name" href="#git-refs-resolve_ref">git.refs.resolve_ref</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood#L382" target="_blank" rel="noopener" title="git.refs.resolve_ref on GitHub">pkg/git/refs.blood ↗</a></div>

```blood sig
pub fn git.refs.resolve_ref(repo: git.Repo, name: str) -> git.Oid needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Resolves `name` through symbolic refs (up to 16 hops) to its target OID.

<div class="ref-item" id="git-refs-resolve_ref_fmt"><a class="ref-name" href="#git-refs-resolve_ref_fmt">git.refs.resolve_ref_fmt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood#L388" target="_blank" rel="noopener" title="git.refs.resolve_ref_fmt on GitHub">pkg/git/refs.blood ↗</a></div>

```blood sig
pub fn git.refs.resolve_ref_fmt(repo: git.Repo, fmt: git.ObjectFormat, name: str) -> git.Oid needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Resolves `name` using an already-detected `ObjectFormat`.

<div class="ref-item" id="git-resolve_object_path"><a class="ref-name" href="#git-resolve_object_path">git.resolve_object_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/repo.blood#L60" target="_blank" rel="noopener" title="git.resolve_object_path on GitHub">pkg/git/repo.blood ↗</a></div>

```blood sig
pub fn git.resolve_object_path(path: str) -> str needs { std.sys.Fs }
```

Resolves an object-store path through symlinks, preserving the original path if resolution
fails so the filesystem still interprets components such as a symlink followed by `..`.

<div class="ref-item" id="git-rev-merge_base"><a class="ref-name" href="#git-rev-merge_base">git.rev.merge_base</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/rev/lib.blood#L1076" target="_blank" rel="noopener" title="git.rev.merge_base on GitHub">pkg/git/rev/lib.blood ↗</a></div>

```blood sig
pub fn git.rev.merge_base(mut store: git.object.Store, a: git.Oid, b: git.Oid) -> Option<git.Oid> needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Returns the primary merge base of commits `a` and `b`, or `.None` for disjoint histories.

<div class="ref-item" id="git-rev-merge_bases"><a class="ref-name" href="#git-rev-merge_bases">git.rev.merge_bases</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/rev/lib.blood#L1003" target="_blank" rel="noopener" title="git.rev.merge_bases on GitHub">pkg/git/rev/lib.blood ↗</a></div>

```blood sig
pub fn git.rev.merge_bases(mut store: git.object.Store, a_raw: git.Oid, b_raw: git.Oid) -> Vec<git.Oid> needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Computes the lowest common ancestor(s) (merge bases) of commits `a` and `b`, matching
`git merge-base --all a b`.

Tracks each OID's A/B/stale marks and at most one queued heap entry per OID at a time,
keeping `active_non_stale` equal to the exact count of queued non-stale frontiers. When a
common candidate (`MB_BOTH`) pops as the last active non-stale entry (`active_non_stale`
drops to `0` on that pop; a stale pop does not decrement `active_non_stale`), the loop breaks
before reading its parents on that pop. In the simple fork `p <- x <- a, b` (both tips at
least as new as `x`, no other active branch), `p` is not read. If another active branch
remains (for example `A(100) -> [X, R]` with `R(60)`) or under timestamp skew where `X` pops
single-sided earlier, `X`'s parents are still read. When multiple common ancestors are found,
`prune_redundant_bases` removes any candidate that is an ancestor of another, bounded by
`DEFAULT_MAX_VISITED`.

<div class="ref-item" id="git-rev-rev_parse"><a class="ref-name" href="#git-rev-rev_parse">git.rev.rev_parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/rev/lib.blood#L66" target="_blank" rel="noopener" title="git.rev.rev_parse on GitHub">pkg/git/rev/lib.blood ↗</a></div>

```blood sig
pub fn git.rev.rev_parse(repo: git.Repo, mut store: git.object.Store, spec: str) -> git.Oid needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Resolves a Git revision specifier to its target OID:
- `@` (alias for `HEAD`)
- Full or abbreviated ref names (Git's 6-rule lookup: `<r>`, `refs/<r>`, `refs/tags/<r>`,
  `refs/heads/<r>`, `refs/remotes/<r>`, `refs/remotes/<r>/HEAD`)
- Full or abbreviated hex OID (>= 4 hex chars)
- Chained ancestry & peel suffixes: `~`, `~N`, `^`, `^N`, `^{commit}`, `^{tree}`, `^{tag}`,
  `^{blob}`, `^{}`
- Tree path lookups: `<rev>:<path>` (including `<rev>:` for the root tree, a trailing `/` for
  trees, and `./` or `../` paths resolved relative to `repo.prefix` in non-bare repos)

Each `~N` / `^N` integer is bounded to `DEFAULT_MAX_VISITED` (1_000_000), and total parent
hops across chained `~N` and `^N` (`N > 0`) suffixes are bounded by `DEFAULT_MAX_VISITED`
(failing `git.Error.BadRevSpec`). Budget checks run before object peeling so over-budget
suffixes fail without an extra read. Parent traversal stops at shallow boundaries
(`store.is_shallow`, failing `git.Error.BadRevSpec`, while `~0` / `^0` still resolve to the
commit itself), and every non-identity OID edge (tag dereference including intermediate tags,
parent hop, and commit-to-tree peel such as `^{tree}` and `:<path>`) is checked against the
visited ordered `BTreeSet`, failing `git.Error.BadRevSpec` when any previously seen OID is
revisited. The set stays unpopulated until the first tag dereference, parent hop, or
commit-to-tree peel and provides `O(log n)` worst-case lookup.

<div class="ref-item" id="git-status-status"><a class="ref-name" href="#git-status-status">git.status.status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/status.blood#L182" target="_blank" rel="noopener" title="git.status.status on GitHub">pkg/git/status.blood ↗</a></div>

```blood sig
pub fn git.status.status(repo: git.Repo, options: Options) -> Vec<Entry> needs { std.sys.Fs } fails { git.Error, std.sys.IoError }
```

Computes the full working-tree status for `repo` (staged, unstaged, unmerged conflicts,
untracked, and optionally ignored), sorted in `git status --porcelain=v1` order.


## Constants

<div class="ref-item" id="git-index-EXT_INTENT_TO_ADD"><a class="ref-name" href="#git-index-EXT_INTENT_TO_ADD">git.index.EXT_INTENT_TO_ADD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L25" target="_blank" rel="noopener" title="git.index.EXT_INTENT_TO_ADD on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub const git.index.EXT_INTENT_TO_ADD: u16
```

Extended bit 13: added with `git add -N`, so no blob exists yet.

<div class="ref-item" id="git-index-EXT_SKIP_WORKTREE"><a class="ref-name" href="#git-index-EXT_SKIP_WORKTREE">git.index.EXT_SKIP_WORKTREE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L23" target="_blank" rel="noopener" title="git.index.EXT_SKIP_WORKTREE on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub const git.index.EXT_SKIP_WORKTREE: u16
```

Extended bit 14: the worktree copy is deliberately absent (sparse checkout).

<div class="ref-item" id="git-index-FLAG_EXTENDED"><a class="ref-name" href="#git-index-FLAG_EXTENDED">git.index.FLAG_EXTENDED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L15" target="_blank" rel="noopener" title="git.index.FLAG_EXTENDED on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub const git.index.FLAG_EXTENDED: u16
```

`flags` bit 14: a version 3+ entry carries a second 16-bit flags word.

<div class="ref-item" id="git-index-FLAG_NAME_MASK"><a class="ref-name" href="#git-index-FLAG_NAME_MASK">git.index.FLAG_NAME_MASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L19" target="_blank" rel="noopener" title="git.index.FLAG_NAME_MASK on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub const git.index.FLAG_NAME_MASK: u16
```

The 12-bit name-length hint, saturated at `0xFFF` for a longer path.

<div class="ref-item" id="git-index-FLAG_STAGE_SHIFT"><a class="ref-name" href="#git-index-FLAG_STAGE_SHIFT">git.index.FLAG_STAGE_SHIFT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L17" target="_blank" rel="noopener" title="git.index.FLAG_STAGE_SHIFT on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub const git.index.FLAG_STAGE_SHIFT: u16
```

The 2-bit conflict stage, bits 12-13 of `flags`.

<div class="ref-item" id="git-index-MAX_PATH"><a class="ref-name" href="#git-index-MAX_PATH">git.index.MAX_PATH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L12" target="_blank" rel="noopener" title="git.index.MAX_PATH on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub const git.index.MAX_PATH: u64
```

The longest tracked path this reader accepts, the `PATH_MAX` every host can hold.

<div class="ref-item" id="git-index-MAX_VERSION"><a class="ref-name" href="#git-index-MAX_VERSION">git.index.MAX_VERSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L9" target="_blank" rel="noopener" title="git.index.MAX_VERSION on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub const git.index.MAX_VERSION: u32
```

<div class="ref-item" id="git-index-MIN_VERSION"><a class="ref-name" href="#git-index-MIN_VERSION">git.index.MIN_VERSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L8" target="_blank" rel="noopener" title="git.index.MIN_VERSION on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub const git.index.MIN_VERSION: u32
```

The index versions this reader accepts. A buffer declaring anything outside 2..=4 (a v5, or a
pre-2 index) is refused rather than guessed at.

<div class="ref-item" id="git-index-MODE_GITLINK"><a class="ref-name" href="#git-index-MODE_GITLINK">git.index.MODE_GITLINK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L28" target="_blank" rel="noopener" title="git.index.MODE_GITLINK on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub const git.index.MODE_GITLINK: u32
```

`S_IFGITLINK`: the entry names a submodule commit, not a file in this worktree.

<div class="ref-item" id="git-index-NAME_SATURATED"><a class="ref-name" href="#git-index-NAME_SATURATED">git.index.NAME_SATURATED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood#L20" target="_blank" rel="noopener" title="git.index.NAME_SATURATED on GitHub">pkg/git/index/format.blood ↗</a></div>

```blood sig
pub const git.index.NAME_SATURATED: u64
```

<div class="ref-item" id="git-pack-DEFAULT_MAX_DELTA_DEPTH"><a class="ref-name" href="#git-pack-DEFAULT_MAX_DELTA_DEPTH">git.pack.DEFAULT_MAX_DELTA_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L21" target="_blank" rel="noopener" title="git.pack.DEFAULT_MAX_DELTA_DEPTH on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub const git.pack.DEFAULT_MAX_DELTA_DEPTH: u64
```

Default maximum delta chain depth (matches Git's typical 50-depth packs with headroom).

<div class="ref-item" id="git-pack-DEFAULT_MAX_OBJECT_BYTES"><a class="ref-name" href="#git-pack-DEFAULT_MAX_OBJECT_BYTES">git.pack.DEFAULT_MAX_OBJECT_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood#L18" target="_blank" rel="noopener" title="git.pack.DEFAULT_MAX_OBJECT_BYTES on GitHub">pkg/git/pack.blood ↗</a></div>

```blood sig
pub const git.pack.DEFAULT_MAX_OBJECT_BYTES: u64
```

Default upper bound on one inflated object or delta result (64 MiB).

<div class="ref-item" id="git-rev-DEFAULT_MAX_VISITED"><a class="ref-name" href="#git-rev-DEFAULT_MAX_VISITED">git.rev.DEFAULT_MAX_VISITED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/rev/lib.blood#L6" target="_blank" rel="noopener" title="git.rev.DEFAULT_MAX_VISITED on GitHub">pkg/git/rev/lib.blood ↗</a></div>

```blood sig
pub const git.rev.DEFAULT_MAX_VISITED: u64
```

Maximum commits visited in a single traversal or merge-base search by default.


## Trait implementations

<p class="ref-impls"><code id="git-config-Eq_for_Item">Eq for git.config.Item</code> <code id="git-config-Eq_for_Section">Eq for git.config.Section</code> <code id="git-config-Show_for_Item">Show for git.config.Item</code> <code id="git-config-Show_for_Section">Show for git.config.Section</code> <code id="git-diff-Eq_for_DeltaKind">Eq for git.diff.DeltaKind</code> <code id="git-diff-Eq_for_FileDiff">Eq for git.diff.FileDiff</code> <code id="git-diff-Eq_for_TreeDiffOptions">Eq for git.diff.TreeDiffOptions</code> <code id="git-diff-Show_for_DeltaKind">Show for git.diff.DeltaKind</code> <code id="git-diff-Show_for_FileDiff">Show for git.diff.FileDiff</code> <code id="git-diff-Show_for_TreeDiffOptions">Show for git.diff.TreeDiffOptions</code> <code id="git-Eq_for_Error">Eq for git.Error</code> <code id="git-Eq_for_ObjectFormat">Eq for git.ObjectFormat</code> <code id="git-Eq_for_ObjectKind">Eq for git.ObjectKind</code> <code id="git-Eq_for_Oid">Eq for git.Oid</code> <code id="git-Hash_for_ObjectFormat">Hash for git.ObjectFormat</code> <code id="git-Hash_for_ObjectKind">Hash for git.ObjectKind</code> <code id="git-Hash_for_Oid">Hash for git.Oid</code> <code id="git-index-Eq_for_Entry">Eq for git.index.Entry</code> <code id="git-index-Eq_for_Error">Eq for git.index.Error</code> <code id="git-index-Eq_for_Options">Eq for git.index.Options</code> <code id="git-index-Eq_for_StagePolicy">Eq for git.index.StagePolicy</code> <code id="git-index-Show_for_Entry">Show for git.index.Entry</code> <code id="git-index-Show_for_Error">Show for git.index.Error</code> <code id="git-index-Show_for_Options">Show for git.index.Options</code> <code id="git-index-Show_for_StagePolicy">Show for git.index.StagePolicy</code> <code id="git-internal-Eq_for_FileMode">Eq for git.internal.FileMode</code> <code id="git-internal-Show_for_FileMode">Show for git.internal.FileMode</code> <code id="git-object-Eq_for_Header">Eq for git.object.Header</code> <code id="git-object-Eq_for_Signature">Eq for git.object.Signature</code> <code id="git-object-Eq_for_TreeEntry">Eq for git.object.TreeEntry</code> <code id="git-object-Show_for_Header">Show for git.object.Header</code> <code id="git-object-Show_for_Signature">Show for git.object.Signature</code> <code id="git-object-Show_for_TreeEntry">Show for git.object.TreeEntry</code> <code id="git-Ord_for_Oid">std.Ord for git.Oid</code> <code id="git-pack-Ord_for_DiskKey">Ord for git.pack.DiskKey</code> <code id="git-refs-Eq_for_Ref">Eq for git.refs.Ref</code> <code id="git-refs-Eq_for_RefTarget">Eq for git.refs.RefTarget</code> <code id="git-refs-Show_for_Ref">Show for git.refs.Ref</code> <code id="git-refs-Show_for_RefTarget">Show for git.refs.RefTarget</code> <code id="git-rev-Eq_for_SeenOid">Eq for git.rev.SeenOid</code> <code id="git-rev-Eq_for_SortOrder">Eq for git.rev.SortOrder</code> <code id="git-rev-Eq_for_WalkOptions">Eq for git.rev.WalkOptions</code> <code id="git-rev-Ord_for_SeenOid">std.Ord for git.rev.SeenOid</code> <code id="git-rev-Show_for_SortOrder">Show for git.rev.SortOrder</code> <code id="git-rev-Show_for_WalkOptions">Show for git.rev.WalkOptions</code> <code id="git-Show_for_Error">Show for git.Error</code> <code id="git-Show_for_ObjectFormat">Show for git.ObjectFormat</code> <code id="git-Show_for_ObjectKind">Show for git.ObjectKind</code> <code id="git-Show_for_Oid">std.Show for git.Oid</code> <code id="git-status-Eq_for_ConflictState">Eq for git.status.ConflictState</code> <code id="git-status-Eq_for_DirContent">Eq for git.status.DirContent</code> <code id="git-status-Eq_for_DirVisibility">Eq for git.status.DirVisibility</code> <code id="git-status-Eq_for_Entry">Eq for git.status.Entry</code> <code id="git-status-Eq_for_IndexState">Eq for git.status.IndexState</code> <code id="git-status-Eq_for_Options">Eq for git.status.Options</code> <code id="git-status-Eq_for_WorktreeState">Eq for git.status.WorktreeState</code> <code id="git-status-Show_for_ConflictState">Show for git.status.ConflictState</code> <code id="git-status-Show_for_Entry">Show for git.status.Entry</code> <code id="git-status-Show_for_IndexState">Show for git.status.IndexState</code> <code id="git-status-Show_for_Options">Show for git.status.Options</code> <code id="git-status-Show_for_WorktreeState">Show for git.status.WorktreeState</code></p>


## Files

| File | Items |
|---|---|
| [pkg/git/config/lex.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/config/lex.blood) | 5 |
| [pkg/git/diff.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff.blood) | 14 |
| [pkg/git/diff/lfs.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/diff/lfs.blood) | 3 |
| [pkg/git/index/format.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/format.blood) | 49 |
| [pkg/git/index/parse.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/parse.blood) | 2 |
| [pkg/git/index/repo.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/index/repo.blood) | 5 |
| [pkg/git/object.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/object.blood) | 37 |
| [pkg/git/oid.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/oid.blood) | 28 |
| [pkg/git/pack.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/pack.blood) | 21 |
| [pkg/git/refs.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/refs.blood) | 17 |
| [pkg/git/repo.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/repo.blood) | 12 |
| [pkg/git/rev/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/rev/lib.blood) | 14 |
| [pkg/git/status.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/git/status.blood) | 8 |
