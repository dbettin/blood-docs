---
title: walk
description: Walks directories, following `.gitignore`. 157 public items.
---

```sh
blood pkg add walk
```

This page has the README from [pkg/walk](https://github.com/anomalyco/blood/tree/v0.0.28/pkg/walk) at v0.0.28, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

The shared directory walk behind `bgrep`, `bfd`, `bdu`, and `blood-loc`, in pure Blood. For
streaming serial walks, a caller pulls one `Entry` at a time without a second walker; for parallel
trees, `par_walk.blood` provides a descriptor-relative work-stealing walker.

## What it does

- **One listing per directory.** `Fs.list` already carries each entry's kind from the kernel's
  `d_type`, so a file, directory or symlink costs no extra `lstat`. Only `-t e` asks for a size.
- **Darwin lists with one `getattrlistbulk(2)`.** `darwin_bulk.blood` asks the kernel for names,
  kinds, sizes, mtimes and modes in the same syscall that lists a directory, so on macOS a size or
  modification-time filter (`bfd -S`, `--changed-*`), `-t e`/`-t x` and the `-t s|p|b|c` bits read
  the listing instead of one `fstatat` per entry. `RawListConfig.want_meta` turns it on, each
  `RawDirItem` then carries a `BulkMeta`, and a volume that cannot answer bulk (some FUSE and
  network mounts) falls back to the `getdirentries64` cursor transparently.
- **Ignore files come out of that same listing.** `.gitignore`, `.ignore`, and `.rgignore` are found
  by name in the entries already read, so a directory without them costs no probe. Walks also discover
  upward ancestor `.git` directories (including worktree/submodule `.git` pointer files), ancestor
  `.gitignore`/`.ignore`/`.rgignore`, `.git/info/exclude`, and optional global gitignore files
  (`resolve_global_ignore`). Ignore files strip leading UTF-8 BOMs and stack in precedence tiers
  (`add_tiered` / `add_bytes_tiered`). `GitIgnorePolicy { RepoOnly, Always, ForceRepo, Never }` decides
  whether `.gitignore` waits for a repository (`RepoOnly` is `rg --require-git`, the default;
  `Always` is `--no-require-git`; `ForceRepo` honors `.gitignore` including ancestor files when no
  `.git` exists while still isolating at real `.git` boundaries); callers also choose whether `.git`
  is entered and whether hidden
  entries are shown.
- **Every ignore source has its own switch.** `IgnoreOptions` carries `no_ignore_dot`
  (`--no-ignore-dot`: no `.ignore`/`.rgignore`/`.fdignore`), `no_ignore_global`
  (`--no-ignore-global`), `no_ignore_exclude` (`--no-ignore-exclude`), `no_ignore_files`
  (`--no-ignore-files`, which drops every `--ignore-file` rule) and
  `ignore_file_case_insensitive` (`--ignore-file-case-insensitive`: rule patterns keep their
  exact bytes and only the `exact`/`ext` bucket keys and Bloom masks are indexed folded, so the
  matchers fold literals and class ranges while matching and `[[:upper:]]` or `[A-_]` keep their
  meaning; queried paths are never rewritten). `Options.one_file_system`
  (`--one-file-system`) records each root's `st_dev` and never descends into a child directory on a
  different one. `Options.ignore` default to today's sources, so a caller that names
  none of them walks exactly as before.
- **`.fdignore` is opt-in and outranks every shared source.** `Options.tool = ToolIgnore.FdIgnore` (bfd) loads
  `.fdignore` from the walked root, every ancestor and every entered directory at `Tier.FdIgnore`,
  above `.rgignore`/ignore/global rules, so its `!` rules re-include (and prune) exactly like the
  shared tiers while a broken `.fdignore` reports through `bad`/`errors` like any ignore file.
- **A whitelist beats the hidden filter, exactly like `rg`.** A dotfile/dotdir is kept when hidden
  entries are requested or an ignore rule re-includes it with `!` (`!.env.example`, `!.gitignore`,
  `!.dir/`); `.git` stays skipped unless `enter_git` is set or a `!` rule names it. `hidden_allowed`
  is the single policy behind `Walk` and bgrep's raw walkers.
- **A forward-only glob matcher.** `*` stays inside one path segment, `**` spans zero or more whole
  segments (`**/x` matches `x` at the root, `a/**/b` matches `a/b`), and a single star is retried
  one byte further on a mismatch, so `*a*a*a*a*b` is linear and never backtracks exponentially.
- **No recursion.** An explicit frame stack, capped at `MAX_DEPTH = 4096`, ends any pathological tree.
- **Nothing ends the walk.** A directory that cannot be listed, and an ignore file that cannot be
  read (or is not valid UTF-8 when `IgnoreOptions.report_non_utf8` or `ToolIgnore.FdIgnore` is active),
  are recorded in `Walk.all_errors` while the walk continues.
- **Parallel work stealing (`par_walk.blood`).** Bounded descriptor-relative traversal up to
  `MAX_WORKERS = 32`, with per-worker FD pin budgeting (`FdPlan`, `compute_fd_plan`,
  `compute_fd_plan_for`), `DirJob` / `ActiveDirJob`, `StealConfig`, `StealShared`, `StealWorker`, and
  `detach_job_pin`. Callers start the workers with `std.tasks.run_workers`.

## API

- `EntryKind { File, Dir }` and `CaseMode { Sensitive, Insensitive }` — explicit enums for
  directory-only matching and ASCII case-folding parameters across glob and ignore queries.
- `Ignore` — `empty`, `set_fold` (taking `CaseMode`), `is_fold`, `add`, `add_tiered`,
  `add_bytes_tiered`, `verdict`, `ignored` (taking `EntryKind`), `mark`, `rewind`, `enter_repo`,
  `peek_repo`, `restore_repo`; a tiered stack of rules, the last match winning.
- `Glob` — `parse`, `matches` (taking `EntryKind`); plus `excluded`, `excluded_bytes`,
  `exclude_verdict_entry`, `allowed`, and `allowed_entry` for `-E` and `--glob` lists.
- `glob_at`, `glob_at_bytes` (taking `CaseMode`), `glob_at_bytes_with` / `GlobOptions`, and
  `glob_at_plain_bytes` / `GlobstarMode`: the matcher itself, with optional ASCII case folding,
  `cross_separator` on `glob_at_bytes_with` so `*`, `?`, and `[...]` may match `/` (with `**`
  collapsing to `*`), and zero-allocation brace-free raw-`[u8]` pattern matching on
  `glob_at_plain_bytes` (with opt-in `GlobstarMode.MultiStar` for whole-segment `***`+ runs).
- `Walk` / `Options` / `Entry` — `GitIgnorePolicy`, `IgnoreOptions`, `Options.new` (`Vec<std.path.OsPath>`),
  `Options.from_strs` (`[str]`), `max_depth: Option<u64>`, `tool`, `one_file_system`, `resolve_global_ignore`,
  `root_stat`, `Walk.new`, `Walk.next` (`std.sys.Fs`), `Walk.next_raw` (raw `DirFd`), `Walk.all_errors`, `dir_dev`, `dir_file_id`.
  `Entry.{path,rel,name}` are `std.path.OsPath`. An explicit non-regular root (`/dev/null`, a FIFO) is yielded
  like `rg --files /dev/null` answers it; do not interleave `next` and `next_raw` on one `Walk`.
- `RootIgnore` / `DirIgnore` — `is_ignored_entry` and `entry_verdict` (taking `EntryKind`; `Some(true)` ignored,
  `Some(false)` re-included, `None` unmatched) so a `!` whitelist can also un-hide a dot-entry.
- `par_walk.blood` — `MAX_WORKERS = 32`, `FdPlan`, `compute_fd_plan`, `compute_fd_plan_for`,
  `DirJob`, `ActiveDirJob`, `StealConfig`, `StealShared`, `StealWorker`, `detach_job_pin`; callers
  start the workers with `std.tasks.run_workers<T>(workers, run_one)`.
- `DigBank` — `DigBank.new`, `DigBank.publish`, `DigBank.take`, `DigBank.release`,
  `DigBank.snapshot`, `DigBank.live_slots`, `publish_dig`, `resolve_dig`, `release_dig`,
  `publish_and_release_dig`, `retain_dig`; the one refcounted per-directory `DirIgnore` snapshot bank
  that `bgrep` and `bfd` both queue jobs through (bgrep's three walkers share `walk.DigBank`).
  Each handle packs a generation beside its slot, so a stale handle from a finished job can never
  free, read or bump the snapshot that later recycled its slot.

Pure Blood: `package.blood` declares `caps: [.Env, .Fs]` and `test_caps: [.Env, .Fs, .Process, .Scheduler]` (authority follows each function's `needs {}`: `std.sys.Fs`, `std.sys.Env`, `std.os.Libc`, and `DarwinBulkSys`), no C sources, no `unsafe`, and one macOS-only FFI symbol (`getattrlistbulk(2)` via `DarwinBulkSys` in `darwin_bulk.blood`).

## API

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="walk-ActiveDirJob"><a class="ref-name" href="#walk-ActiveDirJob">walk.ActiveDirJob</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L168" target="_blank" rel="noopener" title="walk.ActiveDirJob on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub struct walk.ActiveDirJob { job: DirJob, parent_dir: std.Option<std.os.DirFd> }
```

A `DirJob` paired with an optional unpinned parent `DirFd` so relative `openat` runs strictly
after sibling publication and active-path recording.

<div class="ref-item" id="walk-BulkMeta"><a class="ref-name" href="#walk-BulkMeta">walk.BulkMeta</a><a class="ref-of" href="#of-walk-BulkMeta">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L256" target="_blank" rel="noopener" title="walk.BulkMeta on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub struct walk.BulkMeta { present: bool, size: u64, disk: u64, mtime_ns: i64, mode: u16 }
```

What one bulk record's attributes already say about an entry, so a caller that filters on size,
mtime or mode never stats it again. `present` is false wherever the volume left an attribute
out, and every non-Darwin listing leaves it false.

- `size: u64`: `st_size`: the file's data length, or a symlink's target-path length.
- `disk: u64`: Allocated bytes (`st_blocks * 512`), `0` when the volume returned no allocation size.

<div class="ref-members" id="of-walk-BulkMeta">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="walk-BulkMeta-none" data-of="walk.BulkMeta"><a class="ref-name" href="#walk-BulkMeta-none">walk.BulkMeta.none</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L266" target="_blank" rel="noopener" title="walk.BulkMeta.none on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub fn walk.BulkMeta.none() -> BulkMeta
```

</div>

<div class="ref-item" id="walk-DigBank"><a class="ref-name" href="#walk-DigBank">walk.DigBank</a><a class="ref-of" href="#of-walk-DigBank">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L577" target="_blank" rel="noopener" title="walk.DigBank on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub struct walk.DigBank
```

Refcounted per-directory ignore snapshots shared by queued parallel walk jobs: one `DirIgnore`
per unique inherited state instead of a deep clone per pending child. A kernel-scale tree stacks
gitignore rules down thousands of directories, so an accumulated copy in every queued job cost
several MiB of duplicated rule bytes; a job carries an 8-byte snapshot id and a worker clones the
state only when it opens that directory.

An id is the raw word of a [`std.SlotMap.Key`](std-slot_map.html#std-SlotMap-Key), which is never `0`, so `0` can mean "no rules".
Freeing a snapshot ends its id for good: a stale handle from a finished job can never decrement
or read the unrelated snapshot that later reused its slot.

<div class="ref-members" id="of-walk-DigBank">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="walk-DigBank-live_slots" data-of="walk.DigBank"><a class="ref-name" href="#walk-DigBank-live_slots">walk.DigBank.live_slots</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L600" target="_blank" rel="noopener" title="walk.DigBank.live_slots on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.DigBank.live_slots(bank: DigBank) -> u64
```

Snapshots still owned by a live job (`0` means every snapshot was released).

<div class="ref-item" id="walk-DigBank-new" data-of="walk.DigBank"><a class="ref-name" href="#walk-DigBank-new">walk.DigBank.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L582" target="_blank" rel="noopener" title="walk.DigBank.new on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.DigBank.new() -> DigBank
```

<div class="ref-item" id="walk-DigBank-publish" data-of="walk.DigBank"><a class="ref-name" href="#walk-DigBank-publish">walk.DigBank.publish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L653" target="_blank" rel="noopener" title="walk.DigBank.publish on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.DigBank.publish(mut bank: DigBank, move dig: DirIgnore, init_refs: u64) -> u64
```

Stores `dig` as a snapshot owned by `init_refs` jobs (no handle to release first) and answers
its id.

<div class="ref-item" id="walk-DigBank-release" data-of="walk.DigBank"><a class="ref-name" href="#walk-DigBank-release">walk.DigBank.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L647" target="_blank" rel="noopener" title="walk.DigBank.release on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.DigBank.release(mut bank: DigBank, dig_id: u64)
```

One fewer holder of `dig_id` under the caller's own bank handle.

<div class="ref-item" id="walk-DigBank-snapshot" data-of="walk.DigBank"><a class="ref-name" href="#walk-DigBank-snapshot">walk.DigBank.snapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L594" target="_blank" rel="noopener" title="walk.DigBank.snapshot on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.DigBank.snapshot(bank: DigBank, dig_id: u64) -> DirIgnore
```

A copy of `dig_id`'s rules for a worker about to open that directory, or a rule-less state when
the handle is zero, malformed or already freed.

<div class="ref-item" id="walk-DigBank-take" data-of="walk.DigBank"><a class="ref-name" href="#walk-DigBank-take">walk.DigBank.take</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L633" target="_blank" rel="noopener" title="walk.DigBank.take on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.DigBank.take(mut bank: DigBank, dig_id: u64) -> DirIgnore
```

A copy of `dig_id`'s rules for the worker about to open that directory, releasing the job's
own reference in the same step, so one call both reads and gives back the handle.

</div>

<div class="ref-item" id="walk-DirIgnore"><a class="ref-name" href="#walk-DirIgnore">walk.DirIgnore</a><a class="ref-of" href="#of-walk-DirIgnore">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L727" target="_blank" rel="noopener" title="walk.DirIgnore on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub struct walk.DirIgnore { in_repo: bool, hide_root_git: bool, .. }
```

Per-directory inherited nested ignore state below a walked root (`ig_slot` stays empty with
zero heap allocations until a subdirectory introduces its own ignore rules or nested `.git`).

<div class="ref-members" id="of-walk-DirIgnore">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="walk-DirIgnore-checkpoint" data-of="walk.DirIgnore"><a class="ref-name" href="#walk-DirIgnore-checkpoint">walk.DirIgnore.checkpoint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L752" target="_blank" rel="noopener" title="walk.DirIgnore.checkpoint on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.DirIgnore.checkpoint(dig: DirIgnore) -> DirIgnoreMark
```

Records where `DirIgnore.rollback` cuts `dig` back once a directory's subtree is done, so a
depth-first walk extends one stack in place instead of cloning it per queued parallel job.

<div class="ref-item" id="walk-DirIgnore-clone_state" data-of="walk.DirIgnore"><a class="ref-name" href="#walk-DirIgnore-clone_state">walk.DirIgnore.clone_state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L731" target="_blank" rel="noopener" title="walk.DirIgnore.clone_state on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.DirIgnore.clone_state(d: DirIgnore) -> DirIgnore
```

<div class="ref-item" id="walk-DirIgnore-extend_in_dir_options" data-of="walk.DirIgnore"><a class="ref-name" href="#walk-DirIgnore-extend_in_dir_options">walk.DirIgnore.extend_in_dir_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L792" target="_blank" rel="noopener" title="walk.DirIgnore.extend_in_dir_options on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.DirIgnore.extend_in_dir_options(mut dig: DirIgnore, dir: std.os.DirFd, display_dir: [u8], dir_rel: [u8], dots: DirMeta, policy: GitIgnorePolicy, iopts: IgnoreOptions, mut errors: Vec<str>) -> bool needs { std.os.Libc }
```

Extends `dig` from open subdirectory `dir` honoring `iopts`, with `.rgignore` as the tool
file: `extend_dir_ignore_with_tool_options` says how, once.

<div class="ref-item" id="walk-DirIgnore-has_rules" data-of="walk.DirIgnore"><a class="ref-name" href="#walk-DirIgnore-has_rules">walk.DirIgnore.has_rules</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L729" target="_blank" rel="noopener" title="walk.DirIgnore.has_rules on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.DirIgnore.has_rules(d: DirIgnore) -> bool
```

<div class="ref-item" id="walk-DirIgnore-rollback" data-of="walk.DirIgnore"><a class="ref-name" href="#walk-DirIgnore-rollback">walk.DirIgnore.rollback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L768" target="_blank" rel="noopener" title="walk.DirIgnore.rollback on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.DirIgnore.rollback(mut dig: DirIgnore, mark: DirIgnoreMark)
```

Cuts `dig` back to `mark`: a first slot the directory introduced is dropped, rules its own
ignore files appended are rewound, and the repository flags and floor resume as they were.

<div class="ref-item" id="walk-DirIgnore-root" data-of="walk.DirIgnore"><a class="ref-name" href="#walk-DirIgnore-root">walk.DirIgnore.root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L728" target="_blank" rel="noopener" title="walk.DirIgnore.root on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.DirIgnore.root(in_repo: bool) -> DirIgnore
```

</div>

<div class="ref-item" id="walk-DirIgnoreMark"><a class="ref-name" href="#walk-DirIgnoreMark">walk.DirIgnoreMark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L741" target="_blank" rel="noopener" title="walk.DirIgnoreMark on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub struct walk.DirIgnoreMark { has_slot: bool, rule: u64, base: u64, git_floor: u64, in_repo: bool, hide_root_git: bool }
```

A serial walk's cut-back point on a `DirIgnore`: the rule and base marks of its first slot,
that slot's repository floor, and the repository flags, all read before a directory's own
ignore files extend the state for its subtree.

<div class="ref-item" id="walk-DirJob"><a class="ref-name" href="#walk-DirJob">walk.DirJob</a><a class="ref-of" href="#of-walk-DirJob">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L56" target="_blank" rel="noopener" title="walk.DirJob on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub struct walk.DirJob { ticket: u32, parent_ticket: u32, entry_ord: u32, depth: u32, parent_pin: std.Option<std.os.DirPin>, known_dev: u64, pre_own_dsize: u64, path_cstr: std.bytes.Bytes, leaf_off: u32, rel_off: u32, need_own_stat: bool, follow_self: bool, known_ino: u64, ancestors: std.Vec<u64> }
```

Single-allocation directory traversal job: `path_cstr` holds `"<full_path>\0"`, with
`path_cstr[leaf_off..full_len]` (NUL-terminated at `full_len`) giving the zero-copy `openat`
leaf name and `path_cstr[rel_off..full_len]` giving the path relative to the scan root.
`ancestors` rides along with the job, so the worker that ends up running it — the one that
created it or one that stole it — sees the same root-to-parent identity chain.

- `known_ino: u64`: Followed `(dev, ino)` identity when the pre-stat path skips `stat_open_dir` (deref guard).
- `ancestors: std.Vec<u64>`: Root-to-parent `(dev, ino)` pairs, interleaved and cloned into every child job: a directory depth is tiny (typically < 20), so carrying the chain costs a copy of a few words and lets any worker reject an ancestor cycle even for a job it never walked.

<div class="ref-members" id="of-walk-DirJob">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="walk-DirJob-ancestor_has" data-of="walk.DirJob"><a class="ref-name" href="#walk-DirJob-ancestor_has">walk.DirJob.ancestor_has</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L156" target="_blank" rel="noopener" title="walk.DirJob.ancestor_has on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.DirJob.ancestor_has(j: DirJob, dev: u64, ino: u64) -> bool
```

Whether `(dev, ino)` appears on `j`'s root-to-parent chain: a bind mount of any ancestor
inside the tree repeats one of these pairs and is skipped instead of walked twice.

<div class="ref-item" id="walk-DirJob-child" data-of="walk.DirJob"><a class="ref-name" href="#walk-DirJob-child">walk.DirJob.child</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L140" target="_blank" rel="noopener" title="walk.DirJob.child on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.DirJob.child(parent: DirJob, ticket: u32, entry_ord: u32, raw_leaf: [u8], known_dev: u64, pre_own_dsize: u64, need_own_stat: bool) -> DirJob
```

Creates a child `DirJob` under `parent` with ONE `Bytes` allocation using the host OS's path flavor.

<div class="ref-item" id="walk-DirJob-child_in" data-of="walk.DirJob"><a class="ref-name" href="#walk-DirJob-child_in">walk.DirJob.child_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L107" target="_blank" rel="noopener" title="walk.DirJob.child_in on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.DirJob.child_in(flavor: std.path.PathFlavor, parent: DirJob, ticket: u32, entry_ord: u32, raw_leaf: [u8], known_dev: u64, pre_own_dsize: u64, need_own_stat: bool) -> DirJob
```

Creates a child `DirJob` under `parent` with ONE `Bytes` allocation for `"<parent><sep><raw_leaf>\0"`
under `flavor` (`'/'` on POSIX; `'\\'` on Windows, skipping the separator after bare drive-relative `C:`).

<div class="ref-item" id="walk-DirJob-full_len" data-of="walk.DirJob"><a class="ref-name" href="#walk-DirJob-full_len">walk.DirJob.full_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L93" target="_blank" rel="noopener" title="walk.DirJob.full_len on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.DirJob.full_len(j: DirJob) -> u64
```

Byte length of `j.path_cstr` excluding its trailing NUL terminator.

<div class="ref-item" id="walk-DirJob-leaf_len" data-of="walk.DirJob"><a class="ref-name" href="#walk-DirJob-leaf_len">walk.DirJob.leaf_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L99" target="_blank" rel="noopener" title="walk.DirJob.leaf_len on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.DirJob.leaf_len(j: DirJob) -> u64
```

Byte length of `j`'s leaf name (`path_cstr[leaf_off..full_len]`).

<div class="ref-item" id="walk-DirJob-push_ancestor" data-of="walk.DirJob"><a class="ref-name" href="#walk-DirJob-push_ancestor">walk.DirJob.push_ancestor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L149" target="_blank" rel="noopener" title="walk.DirJob.push_ancestor on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.DirJob.push_ancestor(mut j: DirJob, dev: u64, ino: u64)
```

Appends `(dev, ino)` — the parent directory's own identity — to a child job's ancestor chain,
so the child's cycle guard covers the whole root-to-parent lineage.

<div class="ref-item" id="walk-DirJob-root" data-of="walk.DirJob"><a class="ref-name" href="#walk-DirJob-root">walk.DirJob.root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L78" target="_blank" rel="noopener" title="walk.DirJob.root on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.DirJob.root(open_path: str, known_dev: u64, pre_own_dsize: u64, follow_self: bool) -> DirJob
```

Creates the root `DirJob` (`ticket == 0, depth == 0`) with a single NUL-terminated `path_cstr`.

</div>

<div class="ref-item" id="walk-DirMeta"><a class="ref-name" href="#walk-DirMeta">walk.DirMeta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L178" target="_blank" rel="noopener" title="walk.DirMeta on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub struct walk.DirMeta { local_git: std.Option<std.sys.FileKind>, has_gitignore: bool, has_ignore: bool, has_rgignore: bool, has_fdignore: bool }
```

Dot-entries discovered in a single pass over one directory listing (shared by `Walk`,
`Walk.next_raw`, and `bgrep`).

<div class="ref-item" id="walk-Entry"><a class="ref-name" href="#walk-Entry">walk.Entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L190" target="_blank" rel="noopener" title="walk.Entry on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub struct walk.Entry { path: std.path.OsPath, rel: std.path.OsPath, name: std.path.OsPath, kind: std.sys.FileKind, depth: u64 }
```

One entry yielded by `Walk`. `Walk.next_raw` preserves raw OS path bytes without lossy UTF-8
conversion; `Walk.next` yields only the UTF-8 names returned by `std.sys.Fs.list`.
`rel` always uses `/` separators (so on Windows it may differ from `path`'s `\`), and `name`
strips trailing separators on explicit root operands.

<div class="ref-item" id="walk-EntryScratch"><a class="ref-name" href="#walk-EntryScratch">walk.EntryScratch</a><a class="ref-of" href="#of-walk-EntryScratch">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L147" target="_blank" rel="noopener" title="walk.EntryScratch on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub struct walk.EntryScratch { buf: std.bytes.Bytes, .. }
```

Reusable raw-byte scratch buffers for joining `"$parent_rel/$name"` at most once per entry
across exclude, ignore, and allow checks and for joining `"$base/$rel"` for anchored ancestor
rules without allocating per rule match.

<div class="ref-members" id="of-walk-EntryScratch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="walk-EntryScratch-new" data-of="walk.EntryScratch"><a class="ref-name" href="#walk-EntryScratch-new">walk.EntryScratch.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L154" target="_blank" rel="noopener" title="walk.EntryScratch.new on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub fn walk.EntryScratch.new() -> EntryScratch
```

<div class="ref-item" id="walk-EntryScratch-reset" data-of="walk.EntryScratch"><a class="ref-name" href="#walk-EntryScratch-reset">walk.EntryScratch.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L159" target="_blank" rel="noopener" title="walk.EntryScratch.reset on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub fn walk.EntryScratch.reset(mut s: EntryScratch)
```

</div>

<div class="ref-item" id="walk-FdPlan"><a class="ref-name" href="#walk-FdPlan">walk.FdPlan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L13" target="_blank" rel="noopener" title="walk.FdPlan on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub struct walk.FdPlan { workers: u64, pin_budget: u32 }
```

Adaptive worker count and per-worker pinned parent `DirFd` budget derived from `RLIMIT_NOFILE`.

<div class="ref-item" id="walk-Glob"><a class="ref-name" href="#walk-Glob">walk.Glob</a><a class="ref-of" href="#of-walk-Glob">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L43" target="_blank" rel="noopener" title="walk.Glob on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub struct walk.Glob { pattern: str, negated: bool, dir_only: bool, anchored: bool, case_insensitive: bool, brace_pattern: str, brace_variants: std.Vec<str> }
```

One glob: matched against the leaf name, or the whole relative path when anchored (a leading
`/` or an interior `/`). A trailing `/` restricts matches to directories (`dir_only`), and a
leading `!` negates the rule. Brace patterns cache their variants at parse time;
`brace_pattern` and `brace_variants` are an internal parse cache, not part of the glob's
logical identity (ignored by `Eq` and `Show`), and are defaulted so field-wise literals keep
working. `brace_variants` applies only while `brace_pattern == pattern`, so an in-place
`pattern` mutation cannot serve stale variants.

- `brace_pattern: str`: Internal parse cache key: the `pattern` text `brace_variants` was expanded from.
- `brace_variants: std.Vec<str>`: Internal parse cache: brace variants expanded from `brace_pattern` at parse time.

<div class="ref-members" id="of-walk-Glob">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="walk-Glob-matches" data-of="walk.Glob"><a class="ref-name" href="#walk-Glob-matches">walk.Glob.matches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L107" target="_blank" rel="noopener" title="walk.Glob.matches on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub fn walk.Glob.matches(g: Glob, rel: str, kind: EntryKind) -> bool
```

<div class="ref-item" id="walk-Glob-parse" data-of="walk.Glob"><a class="ref-name" href="#walk-Glob-parse">walk.Glob.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L101" target="_blank" rel="noopener" title="walk.Glob.parse on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub fn walk.Glob.parse(text: str) -> Glob
```

<div class="ref-item" id="walk-Glob-parse_case_insensitive" data-of="walk.Glob"><a class="ref-name" href="#walk-Glob-parse_case_insensitive">walk.Glob.parse_case_insensitive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L104" target="_blank" rel="noopener" title="walk.Glob.parse_case_insensitive on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub fn walk.Glob.parse_case_insensitive(text: str) -> Glob
```

Parses a case-insensitive glob (`--iglob`) matching ASCII case-insensitively.

</div>

<div class="ref-item" id="walk-GlobOptions"><a class="ref-name" href="#walk-GlobOptions">walk.GlobOptions</a><a class="ref-of" href="#of-walk-GlobOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L372" target="_blank" rel="noopener" title="walk.GlobOptions on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub struct walk.GlobOptions { case_insensitive: bool, cross_separator: bool }
```

Options for `glob_at_bytes_with`. Defaults match `glob_at_bytes` (`case_insensitive: false`,
`cross_separator: false`): ASCII case-sensitive, with `*`, `?`, and `[...]` restricted to one
`'/'`-separated segment and only `**` spanning zero or more whole segments.

- `case_insensitive: bool`: Fold ASCII case (`A`–`Z` matches `a`–`z`) in literals, ranges, and POSIX classes.
- `cross_separator: bool`: Allow `*`, `?`, and `[...]` classes (including negated `[!...]`/`[^...]` and POSIX `[:name:]` classes) to match `'/'`, like POSIX `fnmatch` without `FNM_PATHNAME`. When `true`, `'/'` is an ordinary literal byte and `**` collapses to `*` (so `a/**/b` requires two `'/'` bytes and does not match `a/b`, and `**/b` requires a `'/'` before `b`); when `false`, `**` spans zero or more whole segments.

<div class="ref-members" id="of-walk-GlobOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="walk-GlobOptions-default" data-of="walk.GlobOptions"><a class="ref-name" href="#walk-GlobOptions-default">walk.GlobOptions.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L384" target="_blank" rel="noopener" title="walk.GlobOptions.default on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub fn walk.GlobOptions.default() -> GlobOptions
```

Default options for `glob_at_bytes_with` (case-sensitive, single-segment `*`, `?`, `[...]`).

</div>

<div class="ref-item" id="walk-Ignore"><a class="ref-name" href="#walk-Ignore">walk.Ignore</a><a class="ref-of" href="#of-walk-Ignore">18 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore.blood#L148" target="_blank" rel="noopener" title="walk.Ignore on GitHub">pkg/walk/ignore.blood ↗</a></div>

```blood sig
pub struct walk.Ignore
```

<div class="ref-members" id="of-walk-Ignore">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="walk-Ignore-add" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-add">walk.Ignore.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore/parse.blood#L20" target="_blank" rel="noopener" title="walk.Ignore.add on GitHub">pkg/walk/ignore/parse.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.add(mut ig: Ignore, base: str, text: str)
```

Adds the rules in `text`, each relative to `base` (`""` at the root). A line that is empty, a
`#` comment, or only a `!`, `/` or `!/` is skipped without reading past its end.

<div class="ref-item" id="walk-Ignore-add_bytes_tiered" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-add_bytes_tiered">walk.Ignore.add_bytes_tiered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore/parse.blood#L158" target="_blank" rel="noopener" title="walk.Ignore.add_bytes_tiered on GitHub">pkg/walk/ignore/parse.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.add_bytes_tiered(mut ig: Ignore, base: str, kind: BaseKind, data: [u8], tier: Tier)
```

Decodes raw ignore-file bytes line-by-line under UTF-8 directory `base`, delegating to
`Ignore.add_bytes_tiered_raw` so valid UTF-8 lines become standard rules and lines containing
invalid UTF-8 sequences are preserved as raw-byte rules instead of dropping the rest of the file.

<div class="ref-item" id="walk-Ignore-add_bytes_tiered_raw" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-add_bytes_tiered_raw">walk.Ignore.add_bytes_tiered_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore/parse.blood#L133" target="_blank" rel="noopener" title="walk.Ignore.add_bytes_tiered_raw on GitHub">pkg/walk/ignore/parse.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.add_bytes_tiered_raw(mut ig: Ignore, base: [u8], kind: BaseKind, data: [u8], tier: Tier)
```

Decodes raw ignore-file bytes line-by-line under raw OS byte directory `base`, stripping an
optional leading UTF-8 BOM on line 1. Valid UTF-8 lines are parsed via `add_line_range` (with
brace expansion); lines containing invalid UTF-8 sequences are stored as raw-byte rules via
`add_raw_line_range` rather than skipped.

<div class="ref-item" id="walk-Ignore-add_tiered" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-add_tiered">walk.Ignore.add_tiered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore/parse.blood#L78" target="_blank" rel="noopener" title="walk.Ignore.add_tiered on GitHub">pkg/walk/ignore/parse.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.add_tiered(mut ig: Ignore, base: str, kind: BaseKind, text: str, tier: Tier)
```

<div class="ref-item" id="walk-Ignore-add_tiered_bytes" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-add_tiered_bytes">walk.Ignore.add_tiered_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore/parse.blood#L63" target="_blank" rel="noopener" title="walk.Ignore.add_tiered_bytes on GitHub">pkg/walk/ignore/parse.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.add_tiered_bytes(mut ig: Ignore, base: [u8], kind: BaseKind, text: str, tier: Tier)
```

Adds `text` rules at explicit `kind` (`UnderRoot` or `Ancestor`) and precedence `tier`,
stripping an optional leading UTF-8 BOM on line 1, an optional trailing `\r`, and unescaped
trailing ASCII spaces (`' '`) per `gitignore(5)` (preserving `\ `-escaped spaces and trailing
`\t`), and pre-expanding `{a,b}` braces once up to `MAX_BRACE_VARIANTS` per line and
`BraceBudget.file` per call.

<div class="ref-item" id="walk-Ignore-empty" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-empty">walk.Ignore.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore.blood#L186" target="_blank" rel="noopener" title="walk.Ignore.empty on GitHub">pkg/walk/ignore.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.empty() -> Ignore
```

<div class="ref-item" id="walk-Ignore-enter_repo" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-enter_repo">walk.Ignore.enter_repo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore.blood#L325" target="_blank" rel="noopener" title="walk.Ignore.enter_repo on GitHub">pkg/walk/ignore.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.enter_repo(mut ig: Ignore) -> u64
```

Sets `git_floor` to the current combined UTF-8 and raw rule count, returning the previous floor
for frame restore.

<div class="ref-item" id="walk-Ignore-has_any_rules" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-has_any_rules">walk.Ignore.has_any_rules</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore.blood#L208" target="_blank" rel="noopener" title="walk.Ignore.has_any_rules on GitHub">pkg/walk/ignore.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.has_any_rules(ig: Ignore) -> bool
```

Whether `ig` holds any UTF-8 or raw-byte ignore rules.

<div class="ref-item" id="walk-Ignore-ignored" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-ignored">walk.Ignore.ignored</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore/eval.blood#L669" target="_blank" rel="noopener" title="walk.Ignore.ignored on GitHub">pkg/walk/ignore/eval.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.ignored(ig: Ignore, rel: str, kind: EntryKind) -> bool
```

Whether `rel` is ignored: every applicable rule is tried by precedence tier, and the last
match in the highest matching tier decides (a `!` rule re-includes).

<div class="ref-item" id="walk-Ignore-ignored_bytes" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-ignored_bytes">walk.Ignore.ignored_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore/eval.blood#L660" target="_blank" rel="noopener" title="walk.Ignore.ignored_bytes on GitHub">pkg/walk/ignore/eval.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.ignored_bytes(ig: Ignore, rel: [u8], kind: EntryKind) -> bool
```

Whether raw byte path `rel` is ignored: every applicable rule is tried by precedence tier,
and the last match in the highest matching tier decides (a `!` rule re-includes).

<div class="ref-item" id="walk-Ignore-is_fold" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-is_fold">walk.Ignore.is_fold</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore.blood#L221" target="_blank" rel="noopener" title="walk.Ignore.is_fold on GitHub">pkg/walk/ignore.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.is_fold(ig: Ignore) -> bool
```

Whether this stack compares ignore rules case-insensitively.

<div class="ref-item" id="walk-Ignore-mark" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-mark">walk.Ignore.mark</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore.blood#L251" target="_blank" rel="noopener" title="walk.Ignore.mark on GitHub">pkg/walk/ignore.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.mark(ig: Ignore) -> (u64, u64)
```

The stack's size, which `rewind` cuts it back to when a directory's walk ends.

<div class="ref-item" id="walk-Ignore-peek_repo" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-peek_repo">walk.Ignore.peek_repo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore.blood#L332" target="_blank" rel="noopener" title="walk.Ignore.peek_repo on GitHub">pkg/walk/ignore.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.peek_repo(ig: Ignore) -> u64
```

<div class="ref-item" id="walk-Ignore-restore_repo" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-restore_repo">walk.Ignore.restore_repo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore.blood#L335" target="_blank" rel="noopener" title="walk.Ignore.restore_repo on GitHub">pkg/walk/ignore.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.restore_repo(mut ig: Ignore, prev: u64)
```

<div class="ref-item" id="walk-Ignore-rewind" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-rewind">walk.Ignore.rewind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore.blood#L254" target="_blank" rel="noopener" title="walk.Ignore.rewind on GitHub">pkg/walk/ignore.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.rewind(mut ig: Ignore, mark: (u64, u64))
```

<div class="ref-item" id="walk-Ignore-set_fold" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-set_fold">walk.Ignore.set_fold</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore.blood#L214" target="_blank" rel="noopener" title="walk.Ignore.set_fold on GitHub">pkg/walk/ignore.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.set_fold(mut ig: Ignore, case_mode: CaseMode)
```

Fixes whether this stack folds ASCII case. Bucket keys and Bloom masks are indexed folded, so
it is only ever set on a stack that has no rules yet (every loader sets it before its first file).

<div class="ref-item" id="walk-Ignore-verdict" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-verdict">walk.Ignore.verdict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore/eval.blood#L585" target="_blank" rel="noopener" title="walk.Ignore.verdict on GitHub">pkg/walk/ignore/eval.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.verdict(ig: Ignore, rel: str, kind: EntryKind) -> Option<bool>
```

The ignore stack's explicit verdict for UTF-8 `rel`: `Some(true)` when ignored, `Some(false)`
when re-included by a `!` rule, or `None` when no rule matched.

<div class="ref-item" id="walk-Ignore-verdict_bytes" data-of="walk.Ignore"><a class="ref-name" href="#walk-Ignore-verdict_bytes">walk.Ignore.verdict_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore/eval.blood#L451" target="_blank" rel="noopener" title="walk.Ignore.verdict_bytes on GitHub">pkg/walk/ignore/eval.blood ↗</a></div>

```blood sig
pub fn walk.Ignore.verdict_bytes(ig: Ignore, rel: [u8], kind: EntryKind) -> Option<bool>
```

The ignore stack's explicit verdict for raw byte path `rel`: `Some(true)` when ignored,
`Some(false)` when re-included by a `!` rule, or `None` when no rule matched. A folded stack
(`--ignore-file-case-insensitive`) folds literal bytes inside the matchers; `rel` itself is
never rewritten, so callers' path bytes keep their exact case.

</div>

<div class="ref-item" id="walk-IgnoreOptions"><a class="ref-name" href="#walk-IgnoreOptions">walk.IgnoreOptions</a><a class="ref-of" href="#of-walk-IgnoreOptions">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L96" target="_blank" rel="noopener" title="walk.IgnoreOptions on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub struct walk.IgnoreOptions { no_ignore_dot: bool, no_ignore_global: bool, no_ignore_exclude: bool, no_ignore_files: bool, ignore_file_case_insensitive: bool, no_ignore_parent: bool, report_non_utf8: bool }
```

Which ignore sources a walk reads and how their rules compare, one setting per
`ripgrep` switch. Every field defaults to today's behavior, so a caller that names none of
them walks exactly as before.

`require_git` is not a field here: `GitIgnorePolicy` already says it once, with
`RepoOnly` as `rg --require-git` (the default) and `Always` as `rg --no-require-git`, so a
later `--require-git` is passing `RepoOnly` again rather than setting a second flag.

- `no_ignore_dot: bool`: `rg --no-ignore-dot`: skip `.ignore`, `.rgignore` and `.fdignore`; `.gitignore` still applies.
- `no_ignore_global: bool`: `rg --no-ignore-global`: skip the global git ignore (`core.excludesFile`, default `$HOME/.config/git/ignore`).
- `no_ignore_exclude: bool`: `rg --no-ignore-exclude`: skip repository-configured excludes (`.git/info/exclude`).
- `no_ignore_files: bool`: `rg --no-ignore-files`: skip every caller-supplied `--ignore-file` rule.
- `ignore_file_case_insensitive: bool`: `rg --ignore-file-case-insensitive`: fold ASCII case in every ignore rule.
- `no_ignore_parent: bool`: `fd --no-ignore-parent`: skip every `.gitignore`/`.ignore`/`.fdignore` and `.git/info/exclude` in a directory above the search root. Repository detection still walks the ancestors (`--require-git` keeps its answer), only their rules are not read.
- `report_non_utf8: bool`: Report invalid UTF-8 in `.gitignore`/`.ignore`/`.rgignore`/`.fdignore`/`.git/info/exclude` as walk errors (always enabled when `tool` is `ToolIgnore.FdIgnore`).

<div class="ref-members" id="of-walk-IgnoreOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="walk-IgnoreOptions-default" data-of="walk.IgnoreOptions"><a class="ref-name" href="#walk-IgnoreOptions-default">walk.IgnoreOptions.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L118" target="_blank" rel="noopener" title="walk.IgnoreOptions.default on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub fn walk.IgnoreOptions.default() -> IgnoreOptions
```

</div>

<div class="ref-item" id="walk-Options"><a class="ref-name" href="#walk-Options">walk.Options</a><a class="ref-of" href="#of-walk-Options">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L199" target="_blank" rel="noopener" title="walk.Options on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub struct walk.Options { roots: std.Vec<std.path.OsPath>, hidden: bool, no_ignore: bool, gitignore: GitIgnorePolicy, max_depth: std.Option<u64>, excludes: std.Vec<Glob>, enter_git: bool, sorted: bool, global_ignore: std.Option<str>, tool: ToolIgnore, ignore: IgnoreOptions, one_file_system: bool }
```

Settings shared by `Walk.next` and `Walk.next_raw`.

- `max_depth: std.Option<u64>`: How deep below a root to descend; `None` is every level up to `MAX_DEPTH`, `Some(0)` skips descending into directory roots.
- `enter_git: bool`: Enter `.git` like any other directory (`bfd -H`); when false it is skipped unless an ignore `!` rule explicitly re-includes it (ripgrep parity).
- `tool: ToolIgnore`: Which tool's private ignore file this walk reads: `.rgignore` for `bgrep`, `.fdignore` for `bfd`. Neither tool reads the other's file, matching `ripgrep` and `fd 10.5.2`.
- `ignore: IgnoreOptions`: Which ignore sources this walk reads (`--no-ignore-dot`, `--no-ignore-global`, ...).
- `one_file_system: bool`: Do not descend into a directory whose device ID differs from the walk root's. `Walk.next_raw` reads `st_dev` from the opened descriptor; `Walk.next` reads `std.sys.Stat.dev` and records an error (skipping descent) when `dev == 0` or `stat` fails.

<div class="ref-members" id="of-walk-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="walk-Options-from_strs" data-of="walk.Options"><a class="ref-name" href="#walk-Options-from_strs">walk.Options.from_strs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L230" target="_blank" rel="noopener" title="walk.Options.from_strs on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub fn walk.Options.from_strs(roots: [str]) -> Options
```

Builds default `Options` from UTF-8 root strings.

<div class="ref-item" id="walk-Options-new" data-of="walk.Options"><a class="ref-name" href="#walk-Options-new">walk.Options.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L225" target="_blank" rel="noopener" title="walk.Options.new on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub fn walk.Options.new(move roots: std.Vec<std.path.OsPath>) -> Options
```

Builds default `Options` taking ownership of `roots`.

</div>

<div class="ref-item" id="walk-RawDirItem"><a class="ref-name" href="#walk-RawDirItem">walk.RawDirItem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L173" target="_blank" rel="noopener" title="walk.RawDirItem on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub struct walk.RawDirItem { off: u32, len: u32, kind: std.sys.FileKind, hidden: bool, ino: u64, meta: BulkMeta }
```

Compact directory-entry descriptor indexing into a raw-byte `names` slab (shared by `Walk`,
`Walk.next_raw`, and `bgrep`). `meta` carries what a Darwin bulk listing already knows
(size, mtime, mode); it is empty on every other backend.

<div class="ref-item" id="walk-RawListConfig"><a class="ref-name" href="#walk-RawListConfig">walk.RawListConfig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L114" target="_blank" rel="noopener" title="walk.RawListConfig on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub struct walk.RawListConfig { scan_ignore_dots: bool, sort_entries: bool, files_and_dirs_only: bool, drop_hidden: bool, drop_hidden_dirs: bool, nul_terminate: bool, filter_files: bool, follow: bool, want_meta: bool }
```

Options controlling `list_dir_raw`'s single-pass scan.

- `want_meta: bool`: Fill each item's `meta` from the kernel's own record. Darwin answers that with `getattrlistbulk(2)`, which returns an entry's size, mtime and mode in the same syscall that lists its directory, so a walk that filters on metadata never stats an entry. Everywhere else, and under `follow`, the field stays empty and the caller stats.

<div class="ref-item" id="walk-RootIgnore"><a class="ref-name" href="#walk-RootIgnore">walk.RootIgnore</a><a class="ref-of" href="#of-walk-RootIgnore">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L698" target="_blank" rel="noopener" title="walk.RootIgnore on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub struct walk.RootIgnore { root: Ignore, global: Ignore, custom: Ignore, in_repo: bool, custom_on: bool, custom_fold: bool }
```

Immutable root ignore state built once per walked root, safely shared read-only across workers.
`custom_on` is `--ignore-files` (true) versus `--no-ignore-files`, which drops every
`--ignore-file` rule even one named after it; `custom_fold` is
`--ignore-file-case-insensitive` for those rules.

<div class="ref-members" id="of-walk-RootIgnore">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="walk-RootIgnore-add_custom_ignore_bytes" data-of="walk.RootIgnore"><a class="ref-name" href="#walk-RootIgnore-add_custom_ignore_bytes">walk.RootIgnore.add_custom_ignore_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L712" target="_blank" rel="noopener" title="walk.RootIgnore.add_custom_ignore_bytes on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.RootIgnore.add_custom_ignore_bytes(mut r: RootIgnore, base: [u8], data: [u8])
```

Appends custom ignore-file bytes (`--ignore-file`) into `r.custom` (evaluated after local
`.gitignore`/`.ignore`/`.rgignore` rules and active even under `--no-ignore`). `base` is the
walked root's path relative to the cwd (empty for `.` or the cwd itself), so a leading `/`
anchors where `ripgrep` anchors it: for `--ignore-file ig sub`, `/sub/x.txt` matches.

<div class="ref-item" id="walk-RootIgnore-empty" data-of="walk.RootIgnore"><a class="ref-name" href="#walk-RootIgnore-empty">walk.RootIgnore.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L706" target="_blank" rel="noopener" title="walk.RootIgnore.empty on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.RootIgnore.empty() -> RootIgnore
```

<div class="ref-item" id="walk-RootIgnore-entry_verdict" data-of="walk.RootIgnore"><a class="ref-name" href="#walk-RootIgnore-entry_verdict">walk.RootIgnore.entry_verdict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L813" target="_blank" rel="noopener" title="walk.RootIgnore.entry_verdict on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.RootIgnore.entry_verdict(root_ig: RootIgnore, dig: DirIgnore, parent_rel: [u8], name: [u8], kind: EntryKind, mut scratch: EntryScratch) -> Option<bool>
```

Three-way ignore verdict for raw dirent `(parent_rel, name)` under `(root_ig, dig)`:
`Some(true)` when ignored, `Some(false)` when a `!` rule re-includes it, `None` when no rule
matched. The whitelist half also un-hides dot-entries, exactly like `ripgrep`.

<div class="ref-item" id="walk-RootIgnore-has_any_rules" data-of="walk.RootIgnore"><a class="ref-name" href="#walk-RootIgnore-has_any_rules">walk.RootIgnore.has_any_rules</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L721" target="_blank" rel="noopener" title="walk.RootIgnore.has_any_rules on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.RootIgnore.has_any_rules(r: RootIgnore) -> bool
```

Whether `r` carries any root, custom, or global ignore rules.

<div class="ref-item" id="walk-RootIgnore-is_ignored_entry" data-of="walk.RootIgnore"><a class="ref-name" href="#walk-RootIgnore-is_ignored_entry">walk.RootIgnore.is_ignored_entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L801" target="_blank" rel="noopener" title="walk.RootIgnore.is_ignored_entry on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.RootIgnore.is_ignored_entry(root_ig: RootIgnore, dig: DirIgnore, parent_rel: [u8], name: [u8], kind: EntryKind, mut scratch: EntryScratch) -> bool
```

Zero-alloc check of whether raw dirent `(parent_rel, name)` is ignored under `(root_ig, dig)`.

</div>

<div class="ref-item" id="walk-StealConfig"><a class="ref-name" href="#walk-StealConfig">walk.StealConfig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L175" target="_blank" rel="noopener" title="walk.StealConfig on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub struct walk.StealConfig { workers: u64, deadline_ns: u64 }
```

Immutable per-wave configuration carried inside the `StealShared` tuple handle.

<div class="ref-item" id="walk-StealShared"><a class="ref-name" href="#walk-StealShared">walk.StealShared</a><a class="ref-of" href="#of-walk-StealShared">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L183" target="_blank" rel="noopener" title="walk.StealShared on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub struct walk.StealShared
```

Shared work-stealing coordinator operations over the `Shareable` tuple handle
`(Channel<DirJob>, Atomic<u64>, Atomic<u32>, Atomic<u32>, StealConfig)`.

<div class="ref-members" id="of-walk-StealShared">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="walk-StealShared-alloc_tickets" data-of="walk.StealShared"><a class="ref-name" href="#walk-StealShared-alloc_tickets">walk.StealShared.alloc_tickets</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L207" target="_blank" rel="noopener" title="walk.StealShared.alloc_tickets on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.StealShared.alloc_tickets(sh: (std.sync.Channel<DirJob>, std.sync.Atomic<u64>, std.sync.Atomic<u32>, std.sync.Atomic<u32>, StealConfig), count: u32) -> u32
```

Atomically reserves `count` contiguous directory ticket IDs, returning the base ticket ID.

<div class="ref-item" id="walk-StealShared-finish" data-of="walk.StealShared"><a class="ref-name" href="#walk-StealShared-finish">walk.StealShared.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L215" target="_blank" rel="noopener" title="walk.StealShared.finish on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.StealShared.finish(move sh: (std.sync.Channel<DirJob>, std.sync.Atomic<u64>, std.sync.Atomic<u32>, std.sync.Atomic<u32>, StealConfig)) -> (u32, Vec<DirJob>)
```

Consumes `sh` after workers join, returning `(final_next_ticket, unconsumed_channel_jobs)`.

<div class="ref-item" id="walk-StealShared-new" data-of="walk.StealShared"><a class="ref-name" href="#walk-StealShared-new">walk.StealShared.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L186" target="_blank" rel="noopener" title="walk.StealShared.new on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.StealShared.new(mut seeds: Vec<DirJob>, initial_next_ticket: u32, workers: u64, deadline_ns: u64) -> (std.sync.Channel<DirJob>, std.sync.Atomic<u64>, std.sync.Atomic<u32>, std.sync.Atomic<u32>, StealConfig)
```

Initializes shared work-stealing state seeded with `seeds`.

</div>

<div class="ref-item" id="walk-StealWorker"><a class="ref-name" href="#walk-StealWorker">walk.StealWorker</a><a class="ref-of" href="#of-walk-StealWorker">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L228" target="_blank" rel="noopener" title="walk.StealWorker on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub struct walk.StealWorker { pins: std.os.DirPinPool, .. }
```

Per-worker LIFO / shallow-half donor handle owning a linear `DirPinPool` and lock-free worker
queues (structurally linear via `pins`, zero mutex overhead on worker-private stack operations).

<div class="ref-members" id="of-walk-StealWorker">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="walk-StealWorker-close" data-of="walk.StealWorker"><a class="ref-name" href="#walk-StealWorker-close">walk.StealWorker.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L442" target="_blank" rel="noopener" title="walk.StealWorker.close on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.StealWorker.close(move w: StealWorker, move cur_active: Option<ActiveDirJob>) -> Vec<DirJob> needs { std.os.Libc }
```

Closes any leftover `cur_active` and `w.pins`, returning unscheduled `leftover` jobs.

<div class="ref-item" id="walk-StealWorker-dispatch_children" data-of="walk.StealWorker"><a class="ref-name" href="#walk-StealWorker-dispatch_children">walk.StealWorker.dispatch_children</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L368" target="_blank" rel="noopener" title="walk.StealWorker.dispatch_children on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.StealWorker.dispatch_children(mut w: StealWorker, sh: (std.sync.Channel<DirJob>, std.sync.Atomic<u64>, std.sync.Atomic<u32>, std.sync.Atomic<u32>, StealConfig), parent_depth: u32, move dir: std.os.DirFd, mut child_jobs: Vec<DirJob>) -> (bool, Option<ActiveDirJob>) needs { std.os.Libc }
```

Dispatches `child_jobs` discovered under open `dir` WITHOUT calling `openat` on the
continuation child: sibling `DirJob`s are published or queued first, and `dir` is handed
forward via `ActiveDirJob.parent_dir` (or pinned in `w.pins` when spare budget exists) so
`self_job` always opens via `openat` and a worker stalling in `openat` never strands siblings.

<div class="ref-item" id="walk-StealWorker-finish_failed_dir" data-of="walk.StealWorker"><a class="ref-name" href="#walk-StealWorker-finish_failed_dir">walk.StealWorker.finish_failed_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L355" target="_blank" rel="noopener" title="walk.StealWorker.finish_failed_dir on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.StealWorker.finish_failed_dir(sh: (std.sync.Channel<DirJob>, std.sync.Atomic<u64>, std.sync.Atomic<u32>, std.sync.Atomic<u32>, StealConfig)) -> bool
```

Marks one failed-open directory job completed; returns `true` when all outstanding work is done.

<div class="ref-item" id="walk-StealWorker-new" data-of="walk.StealWorker"><a class="ref-name" href="#walk-StealWorker-new">walk.StealWorker.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L237" target="_blank" rel="noopener" title="walk.StealWorker.new on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.StealWorker.new(pin_budget: u32) -> StealWorker
```

Creates a `StealWorker` with `pin_budget` parent descriptor slots.

<div class="ref-item" id="walk-StealWorker-next_job" data-of="walk.StealWorker"><a class="ref-name" href="#walk-StealWorker-next_job">walk.StealWorker.next_job</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L300" target="_blank" rel="noopener" title="walk.StealWorker.next_job on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.StealWorker.next_job(mut w: StealWorker, sh: (std.sync.Channel<DirJob>, std.sync.Atomic<u64>, std.sync.Atomic<u32>, std.sync.Atomic<u32>, StealConfig), move cur_active: Option<ActiveDirJob>, before_wait: || -> ()) -> Option<ActiveDirJob> needs { std.os.Libc }
```

Fetches the next `ActiveDirJob`, honoring `sh.4.deadline_ns`, donating the shallow bottom half
of `w.local_stack` when sibling workers are idle, and calling `before_wait` once before blocking
on `sh.0.recv()`.

</div>

<div class="ref-item" id="walk-Walk"><a class="ref-name" href="#walk-Walk">walk.Walk</a><a class="ref-of" href="#of-walk-Walk">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L306" target="_blank" rel="noopener" title="walk.Walk on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub struct walk.Walk { opts: Options, ig: Ignore, root_at: u64, bad: std.Option<str>, errors: std.Vec<str>, repo: bool, .. }
```

<div class="ref-members" id="of-walk-Walk">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="walk-Walk-all_errors" data-of="walk.Walk"><a class="ref-name" href="#walk-Walk-all_errors">walk.Walk.all_errors</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L324" target="_blank" rel="noopener" title="walk.Walk.all_errors on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub fn walk.Walk.all_errors(w: Walk) -> [str]
```

Every path the walk could not read (or truncated at `MAX_DEPTH`), in encounter order.

<div class="ref-item" id="walk-Walk-new" data-of="walk.Walk"><a class="ref-name" href="#walk-Walk-new">walk.Walk.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L316" target="_blank" rel="noopener" title="walk.Walk.new on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub fn walk.Walk.new(move opts: Options) -> Walk
```

<div class="ref-item" id="walk-Walk-next" data-of="walk.Walk"><a class="ref-name" href="#walk-Walk-next">walk.Walk.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L880" target="_blank" rel="noopener" title="walk.Walk.next on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub fn walk.Walk.next(mut w: Walk) -> std.Option<Entry> needs { std.sys.Fs }
```

The next entry in depth-first listing order over `std.sys.Fs`, or `None` when every root is
done. Non-UTF-8 roots are recorded in `errors` and skipped, while `std.sys.Fs.list` omits
non-UTF-8 child names without recording an error; use `Walk.next_raw` for raw POSIX bytes.
Under `one_file_system`, directories whose `stat` fails, reports `Stat.dev == 0`, or is no
longer a directory (for example, replaced by a symlink between calls) are recorded in `errors`
and not entered.
Do not interleave `next` and `next_raw` on the same `Walk`.

<div class="ref-item" id="walk-Walk-next_raw" data-of="walk.Walk"><a class="ref-name" href="#walk-Walk-next_raw">walk.Walk.next_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L666" target="_blank" rel="noopener" title="walk.Walk.next_raw on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.Walk.next_raw(mut w: Walk) -> Option<Entry> needs { std.sys.Fs, std.os.Libc, DarwinBulkSys }
```

The next entry in depth-first order over raw `DirFd`/`DirCursor` (with lossless non-UTF-8 OS
path bytes), or `None` when done. Do not interleave `next` and `next_raw` on the same `Walk`.

</div>


## Enums

<div class="ref-item" id="walk-BaseKind"><a class="ref-name" href="#walk-BaseKind">walk.BaseKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore.blood#L67" target="_blank" rel="noopener" title="walk.BaseKind on GitHub">pkg/walk/ignore.blood ↗</a></div>

```blood sig
pub enum walk.BaseKind { UnderRoot, Ancestor }
```

Whether a rule's base directory lies inside the walked root or strictly above it.

<div class="ref-item" id="walk-BulkFirst"><a class="ref-name" href="#walk-BulkFirst">walk.BulkFirst</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L185" target="_blank" rel="noopener" title="walk.BulkFirst on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub enum walk.BulkFirst { Unsupported, Count (i32) }
```

The first chunk's outcome: a count, or `Unsupported` when this volume cannot answer a bulk
request and the caller should fall back to the `getdirentries64` cursor.

<div class="ref-item" id="walk-BulkRec"><a class="ref-name" href="#walk-BulkRec">walk.BulkRec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L285" target="_blank" rel="noopener" title="walk.BulkRec on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub enum walk.BulkRec { DotSkip { rec_end: u64 }, Malformed { rec_end: u64 }, Truncated, Entry { rec_end: u64, noff: u64, raw_len: u64, entry_err: i32, ret_cmn: u32, has_objtype: bool, objtype: u32, has_fileid: bool, ret_file: u32, dev: u64, ino: u64, nlink: u32, mtime_sec: i64, mtime_ns: i64, st_fl: u32, mnt_status: u32, dsize: u64, asize: u64, mode: u16, has_mode: bool }, Entry.ret_cmn u32 }
```

One decoded record of a bulk chunk.

- `DotSkip { rec_end: u64 }`: `.` or `..`: the listing never yields them.
- `Malformed { rec_end: u64 }`: A record this decoder cannot trust (a missing name, a truncated attribute). The record's own length still bounds it, so a chunk with one bad record keeps every other entry.
- `Truncated`: The record runs past the buffer: the chunk itself is not a whole set of records.
- `Entry.ret_cmn u32`: The record's own returned-attribute bitmaps, so a caller can tell a record that omitted `ATTR_CMN_MODTIME` or `ATTR_FILE_DATALENGTH` from one the volume completed.

<div class="ref-item" id="walk-BulkWant"><a class="ref-name" href="#walk-BulkWant">walk.BulkWant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L75" target="_blank" rel="noopener" title="walk.BulkWant on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub enum walk.BulkWant { Identity, Metadata }
```

What one bulk pass must return beyond every entry's identity: the size and link count always
come back, because a directory scan is the only place they are free, and `Metadata` adds the
mtime and `st_mode` a filter on them needs.

<div class="ref-item" id="walk-CaseMode"><a class="ref-name" href="#walk-CaseMode">walk.CaseMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L86" target="_blank" rel="noopener" title="walk.CaseMode on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub enum walk.CaseMode { Sensitive, Insensitive }
```

ASCII case-comparison mode for glob matching and ignore-file evaluation (`A`–`Z` folds to
`a`–`z`; non-ASCII bytes compare verbatim).

<div class="ref-item" id="walk-EntryKind"><a class="ref-name" href="#walk-EntryKind">walk.EntryKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L81" target="_blank" rel="noopener" title="walk.EntryKind on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub enum walk.EntryKind { File, Dir }
```

Whether a matched path is a directory or a non-directory entry (regular file, symlink, FIFO,
etc.), governing trailing-`/` directory-only glob and ignore rules.

<div class="ref-item" id="walk-GitIgnorePolicy"><a class="ref-name" href="#walk-GitIgnorePolicy">walk.GitIgnorePolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L18" target="_blank" rel="noopener" title="walk.GitIgnorePolicy on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub enum walk.GitIgnorePolicy { RepoOnly, Always, ForceRepo, Never }
```

How `.gitignore`, `.git/info/exclude`, and global gitignore rules apply during a walk.
(`.ignore` and `.rgignore` are always loaded unless `no_ignore` is set.) `ForceRepo` enables
`.gitignore` (including ancestor `.gitignore` files when no `.git` exists) while still isolating
at real `.git` boundaries; `Always` also keeps outer git rules across nested `.git` boundaries.

<div class="ref-item" id="walk-GlobstarMode"><a class="ref-name" href="#walk-GlobstarMode">walk.GlobstarMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L417" target="_blank" rel="noopener" title="walk.GlobstarMode on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub enum walk.GlobstarMode { Double, MultiStar }
```

How whole-segment runs of `'*'` act as recursive globstars in `glob_at_plain_bytes`.

- `Double`: Only an exact `**` segment spans zero or more whole segments; `***` and longer runs stay single-segment, matching `glob_at`, `glob_at_bytes`, and `Ignore`.
- `MultiStar`: Any whole-segment run of two or more unescaped `'*'` bytes (`**`, `***`, ...) spans zero or more whole segments, or one or more segments when immediately followed by an escaped `\/` (which still requires a `'/'` in `text`), matching Git's `wildmatch`.

<div class="ref-item" id="walk-IgnoreRead"><a class="ref-name" href="#walk-IgnoreRead">walk.IgnoreRead</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L587" target="_blank" rel="noopener" title="walk.IgnoreRead on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub enum walk.IgnoreRead { Ok { data: std.bytes.Bytes }, Skipped, Io { kind: std.sys.IoKind } }
```

Outcome of reading an ignore or git-metadata file through `std.sys.Fs`.

- `Skipped`: Non-regular file (FIFO, char/block device like `/dev/zero`, socket) or exceeds `MAX_IGNORE_FILE_BYTES`.

<div class="ref-item" id="walk-Tier"><a class="ref-name" href="#walk-Tier">walk.Tier</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore.blood#L45" target="_blank" rel="noopener" title="walk.Tier on GitHub">pkg/walk/ignore.blood ↗</a></div>

```blood sig
pub enum walk.Tier { Global, Exclude, Gitignore, Ignore, Rgignore, FdIgnore }
```

Precedence tier for an ignore source: higher tiers override lower tiers even from parent
directories, matching `ripgrep 15.2.0`, with fd's `.fdignore` above every shared source.

<div class="ref-item" id="walk-ToolIgnore"><a class="ref-name" href="#walk-ToolIgnore">walk.ToolIgnore</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L53" target="_blank" rel="noopener" title="walk.ToolIgnore on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub enum walk.ToolIgnore { Rgignore, FdIgnore }
```

Which tool's private ignore file a walk reads: ripgrep's `.rgignore` (`bgrep`, default for
`Walk`) or `fd`'s `.fdignore` (`bfd`). Each tool reads only its own: `fd 10.5.2` never reads
`.rgignore`, and ripgrep never reads `.fdignore`.


## Services

<div class="ref-item" id="walk-DarwinBulkSys"><a class="ref-name" href="#walk-DarwinBulkSys">walk.DarwinBulkSys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L64" target="_blank" rel="noopener" title="walk.DarwinBulkSys on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub shareable extern service walk.DarwinBulkSys
```

`getattrlistbulk(2)` itself. One syscall per directory; thread-safe, so whole-tree scanners
may reach it from `fork`/worker threads.


## Functions

<div class="ref-item" id="walk-allowed"><a class="ref-name" href="#walk-allowed">walk.allowed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L342" target="_blank" rel="noopener" title="walk.allowed on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub fn walk.allowed(globs: Vec<Glob>, rel: str, kind: EntryKind) -> bool
```

Whether `globs` allows `rel`: rules run in order with the last match winning (`!G` rejects,
plain `G` allows). When no rule matches, `rel` is allowed only if no positive glob is present.

<div class="ref-item" id="walk-allowed_entry"><a class="ref-name" href="#walk-allowed_entry">walk.allowed_entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L309" target="_blank" rel="noopener" title="walk.allowed_entry on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub fn walk.allowed_entry(globs: [Glob], parent_rel: [u8], name: [u8], kind: EntryKind, mut scratch: EntryScratch) -> bool
```

Zero-alloc raw-byte variant of `allowed` over split `(parent_rel, name)` slices: last matching
rule wins (`!G` rejects, plain `G` allows), defaulting to `!has_positive`.

<div class="ref-item" id="walk-bank_dec_one"><a class="ref-name" href="#walk-bank_dec_one">walk.bank_dec_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L605" target="_blank" rel="noopener" title="walk.bank_dec_one on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.bank_dec_one(mut bank: DigBank, dig_id: u64)
```

One fewer holder of `dig_id`; the last holder frees the rules. A zero, malformed or stale handle
and a second release of the last reference are all ignored, so no handle can double-free or
decrement the snapshot that reused its slot.

<div class="ref-item" id="walk-bank_publish"><a class="ref-name" href="#walk-bank_publish">walk.bank_publish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L688" target="_blank" rel="noopener" title="walk.bank_publish on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.bank_publish(mut bank: DigBank, move dig: DirIgnore, init_refs: u64, old_dig_id: u64) -> u64
```

Publishes `dig` as a snapshot owned by `init_refs` jobs and releases `old_dig_id` in the same
bank step (its slot may be the one this publish recycles). `init_refs == 0` drops `dig`, still
releases `old_dig_id`, and answers `0`: a slot whose refcount nobody can drop would otherwise
leak its rules for the rest of the walk.

<div class="ref-item" id="walk-build_root_ignore_options"><a class="ref-name" href="#walk-build_root_ignore_options">walk.build_root_ignore_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L783" target="_blank" rel="noopener" title="walk.build_root_ignore_options on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.build_root_ignore_options(root_path: [u8], root_dir: std.os.DirFd, dots: DirMeta, policy: GitIgnorePolicy, global_ignore: Option<str>, iopts: IgnoreOptions, mut errors: Vec<str>) -> RootIgnore needs { std.sys.Fs, std.os.Libc }
```

Builds the immutable `RootIgnore` for `root_path` honoring `iopts`, with `.rgignore` as the
tool file.

<div class="ref-item" id="walk-build_root_ignore_with_tool_options"><a class="ref-name" href="#walk-build_root_ignore_with_tool_options">walk.build_root_ignore_with_tool_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L477" target="_blank" rel="noopener" title="walk.build_root_ignore_with_tool_options on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.build_root_ignore_with_tool_options(root_path: [u8], root_dir: std.os.DirFd, dots: DirMeta, policy: GitIgnorePolicy, global_ignore: Option<str>, tool: ToolIgnore, iopts: IgnoreOptions, mut errors: Vec<str>) -> RootIgnore needs { std.sys.Fs, std.os.Libc }
```

Builds the immutable `RootIgnore` for `root_path` honoring `tool` and `iopts`.

<div class="ref-item" id="walk-bulk_decode_rec"><a class="ref-name" href="#walk-bulk_decode_rec">walk.bulk_decode_rec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L322" target="_blank" rel="noopener" title="walk.bulk_decode_rec on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub fn walk.bulk_decode_rec(raw: [u8], rec_at: u64, cur_dev: u64) -> BulkRec
```

Decodes one record starting at `rec_at`: Apple's header is `u32 length` plus five `u32`
returned-attribute bitmaps, then `ATTR_CMN_ERROR` when asked for, then every returned attribute
in ascending bit order, names last as offsets into the record.

<div class="ref-item" id="walk-bulk_read_dir_chunk"><a class="ref-name" href="#walk-bulk_read_dir_chunk">walk.bulk_read_dir_chunk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L157" target="_blank" rel="noopener" title="walk.bulk_read_dir_chunk on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub fn walk.bulk_read_dir_chunk(dir: std.os.DirFd, want: BulkWant, mut buf: std.bytes.Bytes, chunk_bytes: u64) -> i32 needs { std.os.Libc, DarwinBulkSys } fails { std.os.Errno }
```

One `getattrlistbulk(2)` call into `buf`; the record count, or the errno. `EINTR` is retried
here so a signal never turns into a half-read directory. Zero means the directory is done.

<div class="ref-item" id="walk-bulk_try_first_chunk"><a class="ref-name" href="#walk-bulk_try_first_chunk">walk.bulk_try_first_chunk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L192" target="_blank" rel="noopener" title="walk.bulk_try_first_chunk on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub fn walk.bulk_try_first_chunk(dir: std.os.DirFd, want: BulkWant, mut buf: std.bytes.Bytes, chunk_bytes: u64) -> BulkFirst needs { std.os.Libc, DarwinBulkSys } fails { std.os.Errno }
```

The first bulk read of a directory, with "this volume cannot do bulk" folded into the result so
a caller keeps one fallback path.

<div class="ref-item" id="walk-compute_fd_plan"><a class="ref-name" href="#walk-compute_fd_plan">walk.compute_fd_plan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L47" target="_blank" rel="noopener" title="walk.compute_fd_plan on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.compute_fd_plan(requested: u64) -> FdPlan needs { std.os.Libc }
```

Computes `FdPlan` (`reserve = 4`) from the running process's CPU affinity and `getrlimit(RLIMIT_NOFILE)`.

<div class="ref-item" id="walk-compute_fd_plan_for"><a class="ref-name" href="#walk-compute_fd_plan_for">walk.compute_fd_plan_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L37" target="_blank" rel="noopener" title="walk.compute_fd_plan_for on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.compute_fd_plan_for(requested: u64, cpu_count: u64, nofile_soft: u64) -> FdPlan
```

Pure `RLIMIT_NOFILE` descriptor planner (`reserve = 4`, `requested == 0` uses `cpu_count`).
Under `prlimit --nofile=17`, yields `workers <= 6` and `pin_budget == 0` (`3 + 6 * 2 = 15 <= 17`).

<div class="ref-item" id="walk-compute_fd_plan_for_reserved"><a class="ref-name" href="#walk-compute_fd_plan_for_reserved">walk.compute_fd_plan_for_reserved</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L22" target="_blank" rel="noopener" title="walk.compute_fd_plan_for_reserved on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.compute_fd_plan_for_reserved(requested: u64, cpu_count: u64, nofile_soft: u64, reserve: u64) -> FdPlan
```

Pure `RLIMIT_NOFILE` descriptor planner with explicit reserved FD budget (`requested == 0` uses
`cpu_count`). CLI passes `reserve = 4` (`nofile=17` -> `workers <= 6`, `3 + 6 * 2 = 15 <= 17`);
TUI passes `reserve = 7` to cover `terminal.Host`'s 2-FD `SIGWINCH` pipe + 1-FD `kqueue`/`epoll`
(`nofile=17` -> `workers <= 5`, `6 + 5 * 2 = 16 <= 17`).

<div class="ref-item" id="walk-compute_fd_plan_reserved"><a class="ref-name" href="#walk-compute_fd_plan_reserved">walk.compute_fd_plan_reserved</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L42" target="_blank" rel="noopener" title="walk.compute_fd_plan_reserved on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.compute_fd_plan_reserved(requested: u64, reserve: u64) -> FdPlan needs { std.os.Libc }
```

Computes `FdPlan` with explicit `reserve` FDs from CPU affinity and `getrlimit(RLIMIT_NOFILE)`.

<div class="ref-item" id="walk-darwin_objtype_kind"><a class="ref-name" href="#walk-darwin_objtype_kind">walk.darwin_objtype_kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L105" target="_blank" rel="noopener" title="walk.darwin_objtype_kind on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub fn walk.darwin_objtype_kind(objtype: u32) -> std.sys.FileKind
```

A Darwin `objtype` as the kind every walker names: `VREG`, `VDIR`, `VLNK`, anything else
(`VSOCK`, `VBLK`, `VCHR`, `VFIFO`) is `Other`.

<div class="ref-item" id="walk-detach_job_pin"><a class="ref-name" href="#walk-detach_job_pin">walk.detach_job_pin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L248" target="_blank" rel="noopener" title="walk.detach_job_pin on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.detach_job_pin(mut job: DirJob, pins: std.os.DirPinPool) needs { std.os.Libc }
```

Releases any `parent_pin` attached to `job` against `pins`.

<div class="ref-item" id="walk-dir_dev"><a class="ref-name" href="#walk-dir_dev">walk.dir_dev</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L12" target="_blank" rel="noopener" title="walk.dir_dev on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.dir_dev(fd: std.os.DirFd) -> Option<u64> needs { std.os.Libc }
```

The `st_dev` of the directory open as `fd`, or `None` when `fstat` fails.

<div class="ref-item" id="walk-dir_file_id"><a class="ref-name" href="#walk-dir_file_id">walk.dir_file_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L22" target="_blank" rel="noopener" title="walk.dir_file_id on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.dir_file_id(fd: std.os.DirFd) -> Option<std.sys.FileId> needs { std.os.Libc } fails { std.os.Errno }
```

File identity of the directory open as `fd` (including the Windows 128-bit high word), or
`None` when the file number is unavailable (all-zero). Fails with `std.os.Errno` when `fstat`
fails.

<div class="ref-item" id="walk-exclude_verdict_entry"><a class="ref-name" href="#walk-exclude_verdict_entry">walk.exclude_verdict_entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L272" target="_blank" rel="noopener" title="walk.exclude_verdict_entry on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub fn walk.exclude_verdict_entry(globs: [Glob], parent_rel: [u8], name: [u8], kind: EntryKind, mut scratch: EntryScratch) -> Option<bool>
```

Zero-alloc three-way exclude verdict over split raw byte slices `(parent_rel, name)` using the
host OS's path flavor.

<div class="ref-item" id="walk-excluded"><a class="ref-name" href="#walk-excluded">walk.excluded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L130" target="_blank" rel="noopener" title="walk.excluded on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub fn walk.excluded(globs: Vec<Glob>, rel: str, kind: EntryKind) -> bool
```

Whether `globs` shuts `rel` out: rules run in order with the last match winning (`!G`
re-includes what an earlier plain glob excluded).

<div class="ref-item" id="walk-excluded_bytes"><a class="ref-name" href="#walk-excluded_bytes">walk.excluded_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L226" target="_blank" rel="noopener" title="walk.excluded_bytes on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub fn walk.excluded_bytes(globs: Vec<Glob>, parent_rel: [u8], leaf: [u8], kind: EntryKind, mut scratch: std.bytes.Bytes) -> bool
```

Zero-allocation raw-byte exclusion check over split `(parent_rel, leaf)` byte slices using the
host OS's path flavor.

<div class="ref-item" id="walk-extend_dir_ignore_with_tool"><a class="ref-name" href="#walk-extend_dir_ignore_with_tool">walk.extend_dir_ignore_with_tool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L505" target="_blank" rel="noopener" title="walk.extend_dir_ignore_with_tool on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.extend_dir_ignore_with_tool(mut dig: DirIgnore, dir: std.os.DirFd, display_dir: [u8], dir_rel: [u8], dots: DirMeta, policy: GitIgnorePolicy, tool: ToolIgnore, mut errors: Vec<str>) -> bool needs { std.os.Libc }
```

Extends per-directory nested ignore state `dig` from open subdirectory `dir` honoring `tool`
(`.rgignore` vs `.fdignore`) and `rg`'s default ignore sources; returns `true` iff `dig` changed.

<div class="ref-item" id="walk-extend_dir_ignore_with_tool_options"><a class="ref-name" href="#walk-extend_dir_ignore_with_tool_options">walk.extend_dir_ignore_with_tool_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L514" target="_blank" rel="noopener" title="walk.extend_dir_ignore_with_tool_options on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.extend_dir_ignore_with_tool_options(mut dig: DirIgnore, dir: std.os.DirFd, display_dir: [u8], dir_rel: [u8], dots: DirMeta, policy: GitIgnorePolicy, tool: ToolIgnore, iopts: IgnoreOptions, mut errors: Vec<str>) -> bool needs { std.os.Libc }
```

Extends `dig` from open subdirectory `dir` honoring `tool` and `iopts`; returns `true` iff
`dig` changed.

<div class="ref-item" id="walk-git_exclude_path"><a class="ref-name" href="#walk-git_exclude_path">walk.git_exclude_path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L698" target="_blank" rel="noopener" title="walk.git_exclude_path on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub fn walk.git_exclude_path(dir: [u8], kind: std.sys.FileKind) -> std.Option<std.bytes.Bytes> needs { std.sys.Fs }
```

The exclude file the walker reads for `<dir>/.git` of `kind`: `.git/info/exclude` for a
repository directory, or for a linked-worktree pointer file the `info/exclude` under the
`commondir` it names. The one answer `fs_load_git_exclude` and caches that stamp it share.

<div class="ref-item" id="walk-glob_at"><a class="ref-name" href="#walk-glob_at">walk.glob_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L363" target="_blank" rel="noopener" title="walk.glob_at on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub fn walk.glob_at(pat: str, pi: u64, text: str, ti: u64, case_mode: CaseMode) -> bool
```

Whether `text[ti..]` matches `pat[pi..]` under `case_mode`. Supports `*`, `**`,
`?`, `[...]` classes, `\` escapes, and bounded `{a,b,c}` brace expansion.

<div class="ref-item" id="walk-glob_at_bytes"><a class="ref-name" href="#walk-glob_at_bytes">walk.glob_at_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L393" target="_blank" rel="noopener" title="walk.glob_at_bytes on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub fn walk.glob_at_bytes(pat: str, text: [u8], case_mode: CaseMode) -> bool
```

Whether the raw bytes `text` match the whole of `pat` under `case_mode`: the
byte core `glob_at` runs on, for a name (or a whole path) that is not valid UTF-8. Every step
reads bytes, so an ill-formed scalar is scanned like any other run the pattern's atoms name.

`*`, `?`, and `[...]` stay inside one `'/'`-separated path segment and only `**` spans zero or
more whole segments. For flat matching where wildcards may match `'/'`, call
`glob_at_bytes_with` with `GlobOptions { cross_separator: true }`.

<div class="ref-item" id="walk-glob_at_bytes_with"><a class="ref-name" href="#walk-glob_at_bytes_with">walk.glob_at_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L407" target="_blank" rel="noopener" title="walk.glob_at_bytes_with on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub fn walk.glob_at_bytes_with(pat: str, text: [u8], options: GlobOptions) -> bool
```

Whether the raw bytes `text` match the whole of `pat` under `options`: supports `*`, `**`,
`?`, `[...]` classes (including `[!...]`, `[^...]`, and POSIX `[:name:]`), `\` escapes, and
bounded `{a,b,c}` brace expansion over arbitrary (possibly non-UTF-8) byte slices.

When `options.cross_separator` is `false` (default), `*`, `?`, and `[...]` stay inside one
`'/'`-separated segment and `**` spans zero or more whole segments, matching `glob_at_bytes`.
When `options.cross_separator` is `true`, `'/'` is treated as an ordinary literal byte, `*`, `?`,
and `[...]` may match `'/'`, and `**` collapses to `*` (matching POSIX `fnmatch` without
`FNM_PATHNAME`). Matching stays forward-only (single remembered star) and allocates nothing on
the heap unless general brace expansion runs (literal `*.{ext,...}` lists stay zero-alloc).

<div class="ref-item" id="walk-glob_at_plain_bytes"><a class="ref-name" href="#walk-glob_at_plain_bytes">walk.glob_at_plain_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L436" target="_blank" rel="noopener" title="walk.glob_at_plain_bytes on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub fn walk.glob_at_plain_bytes(pat: [u8], text: [u8], case_mode: CaseMode, globstar: GlobstarMode = .Double) -> bool
```

Whether the raw bytes `text` match the whole of the raw-byte pattern `pat` without `{a,b,c}`
brace expansion: `{`, `,`, and `}` are ordinary literal bytes, and both `pat` and `text` may
contain arbitrary non-UTF-8 bytes.

Supports `*`, `?`, `[...]` classes (including `[!...]`, `[^...]`, and POSIX `[:name:]`), `\`
escapes, and whole-segment globstars governed by `globstar` (`.Double` by default, or
`.MultiStar` for any whole-segment run of two or more `'*'` bytes such as `***`). `*`, `?`, and
`[...]` stay inside one `'/'`-separated path segment. Matching is forward-only and never
allocates on the heap.

<div class="ref-item" id="walk-has_positive_glob"><a class="ref-name" href="#walk-has_positive_glob">walk.has_positive_glob</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood#L279" target="_blank" rel="noopener" title="walk.has_positive_glob on GitHub">pkg/walk/glob.blood ↗</a></div>

```blood sig
pub fn walk.has_positive_glob(globs: [Glob]) -> bool
```

Whether `globs` contains at least one positive (non-negated, non-empty) include rule.

<div class="ref-item" id="walk-hidden_allowed"><a class="ref-name" href="#walk-hidden_allowed">walk.hidden_allowed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L492" target="_blank" rel="noopener" title="walk.hidden_allowed on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub fn walk.hidden_allowed(whitelisted: bool, verdict: std.Option<bool>) -> bool
```

Whether a dot-entry the hidden filter would otherwise drop survives: a caller whitelist
(`-g`, `-t`) or an ignore rule's `!` re-inclusion (`verdict == Some(false)`) beats the hidden
filter. This is the single policy shared by `Walk` and `bgrep`'s raw walkers.

<div class="ref-item" id="walk-join_path_bytes"><a class="ref-name" href="#walk-join_path_bytes">walk.join_path_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk/paths.blood#L130" target="_blank" rel="noopener" title="walk.join_path_bytes on GitHub">pkg/walk/walk/paths.blood ↗</a></div>

```blood sig
pub fn walk.join_path_bytes(dir: [u8], name: [u8]) -> std.bytes.Bytes
```

Joins two raw OS path slices with a single separator when needed.

<div class="ref-item" id="walk-join_path_cstr"><a class="ref-name" href="#walk-join_path_cstr">walk.join_path_cstr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L61" target="_blank" rel="noopener" title="walk.join_path_cstr on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.join_path_cstr(parent_cstr: std.bytes.Bytes, leaf: [u8]) -> std.bytes.Bytes
```

Appends raw `leaf` onto a NUL-terminated directory path `parent_cstr`, returning a NUL-terminated buffer.

<div class="ref-item" id="walk-leaf_of_bytes"><a class="ref-name" href="#walk-leaf_of_bytes">walk.leaf_of_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk/paths.blood#L172" target="_blank" rel="noopener" title="walk.leaf_of_bytes on GitHub">pkg/walk/walk/paths.blood ↗</a></div>

```blood sig
pub fn walk.leaf_of_bytes(path: [u8]) -> [u8]
```

Returns the final path component of raw OS path `path`, stripping trailing path separators.

<div class="ref-item" id="walk-list_dir_raw"><a class="ref-name" href="#walk-list_dir_raw">walk.list_dir_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L344" target="_blank" rel="noopener" title="walk.list_dir_raw on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.list_dir_raw(dir: std.os.DirFd, cfg: RawListConfig, keep_file: |[u8]| -> bool, mut dent_buf: std.bytes.Bytes, mut names: std.bytes.Bytes, mut items: Vec<RawDirItem>) -> DirMeta needs { std.os.Libc, DarwinBulkSys } fails { std.os.Errno }
```

Single-pass directory listing into a contiguous raw-byte `names` slab + `items`, recording
`.git`/`.gitignore`/`.ignore`/`.rgignore`, optionally pre-filtering hidden and file entries on
raw `[u8]` bytes, and optionally sorting lexicographically. On Darwin a listing that wants
metadata takes the `getattrlistbulk(2)` pass; every other case, and every volume that cannot
answer bulk, takes the `getdirentries64` cursor exactly as before.

<div class="ref-item" id="walk-new_cstr"><a class="ref-name" href="#walk-new_cstr">walk.new_cstr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L37" target="_blank" rel="noopener" title="walk.new_cstr on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.new_cstr(s: str) -> std.bytes.Bytes
```

Packs `s` into a NUL-terminated raw-byte buffer for zero-copy `openat` calls.

<div class="ref-item" id="walk-open_dir_under"><a class="ref-name" href="#walk-open_dir_under">walk.open_dir_under</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L83" target="_blank" rel="noopener" title="walk.open_dir_under on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.open_dir_under(root_dir: std.os.DirFd, path_cstr: std.bytes.Bytes, rel_off: u32) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Fast `root_dir`-relative open below `PATH_MAX`, falling back to `std.os.DirFd.open_path_bytes`.

<div class="ref-item" id="walk-open_dir_under_opt"><a class="ref-name" href="#walk-open_dir_under_opt">walk.open_dir_under_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L67" target="_blank" rel="noopener" title="walk.open_dir_under_opt on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.open_dir_under_opt(root_dir: std.os.DirFd, path_cstr: std.bytes.Bytes, rel_off: u32, follow: bool) -> std.os.DirFd needs { std.os.Libc } fails { std.os.Errno }
```

Fast `root_dir`-relative open below `PATH_MAX`, falling back to `std.os.DirFd.open_path_bytes`,
following symlinks when `follow` is `true`.

<div class="ref-item" id="walk-publish_and_release_dig"><a class="ref-name" href="#walk-publish_and_release_dig">walk.publish_and_release_dig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L664" target="_blank" rel="noopener" title="walk.publish_and_release_dig on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.publish_and_release_dig(dig_mx: std.sync.Mutex<DigBank>, move dig: DirIgnore, init_refs: u64, old_dig_id: u64) -> u64
```

Publishes `dig` as a snapshot owned by `init_refs` jobs and releases `old_dig_id` in the same
locked step (its slot may be the one this publish recycles).

`init_refs == 0` means no queued job will hold the result: `dig` is dropped, `old_dig_id` is
still released, and the answer stays `0`. Without that guard a publish would park a slot whose
refcount nobody can ever drop, since every entry point requires a nonzero refcount to free it,
leaking that slot and its rules for the rest of the walk.

<div class="ref-item" id="walk-publish_dig"><a class="ref-name" href="#walk-publish_dig">walk.publish_dig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L697" target="_blank" rel="noopener" title="walk.publish_dig on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.publish_dig(dig_mx: std.sync.Mutex<DigBank>, move dig: DirIgnore, init_refs: u64) -> u64
```

Publishes `dig` owned by `init_refs` queued unsorted jobs (`0` when nobody will hold it).

<div class="ref-item" id="walk-raw_root_stat"><a class="ref-name" href="#walk-raw_root_stat">walk.raw_root_stat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L98" target="_blank" rel="noopener" title="walk.raw_root_stat on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.raw_root_stat(root: [u8]) -> std.sys.Stat needs { std.os.Libc } fails { std.sys.IoError }
```

Stats an explicit raw-byte root following symlinks (`stat(2)`), matching `walk.root_stat`.

<div class="ref-item" id="walk-read_ignore_file_fs"><a class="ref-name" href="#walk-read_ignore_file_fs">walk.read_ignore_file_fs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L599" target="_blank" rel="noopener" title="walk.read_ignore_file_fs on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub fn walk.read_ignore_file_fs(path: str) -> IgnoreRead needs { std.sys.Fs }
```

Safely reads an ignore/metadata file over `std.sys.Fs` with an atomic non-blocking open
(`OpenHow.ReadNonBlock`), `stat_fd` regular-file check, and `MAX_IGNORE_FILE_BYTES` cap so a
FIFO never blocks and `/dev/zero` or a multi-GiB sparse file never OOMs. Falls back to
`read_text` / `read_into` on descriptorless test layers (where `open` returns `Invalid`)
without adding any extra `stat` probes.

<div class="ref-item" id="walk-read_ignore_path_bytes"><a class="ref-name" href="#walk-read_ignore_path_bytes">walk.read_ignore_path_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L410" target="_blank" rel="noopener" title="walk.read_ignore_path_bytes on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.read_ignore_path_bytes(path: [u8]) -> Option<std.bytes.Bytes> needs { std.os.Libc } fails { std.os.Errno }
```

Safely reads a raw-byte ignore-file path with `O_RDONLY | O_NONBLOCK` + `fstat` regular-file
check + `MAX_IGNORE_FILE_BYTES` cap. Answers `None` for non-regular files (FIFOs, `/dev/zero`,
sockets) or oversized files, `EISDIR` for directories, and `Errno` for OS failures.

<div class="ref-item" id="walk-release_dig"><a class="ref-name" href="#walk-release_dig">walk.release_dig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L612" target="_blank" rel="noopener" title="walk.release_dig on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.release_dig(dig_mx: std.sync.Mutex<DigBank>, dig_id: u64)
```

One fewer queued job holds `dig_id`, under the bank's own lock.

<div class="ref-item" id="walk-resolve_dig"><a class="ref-name" href="#walk-resolve_dig">walk.resolve_dig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L703" target="_blank" rel="noopener" title="walk.resolve_dig on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.resolve_dig(dig_mx: std.sync.Mutex<DigBank>, dig_id: u64) -> DirIgnore
```

A copy of `dig_id`'s rules for the worker now opening that directory, spending the queued
job's own reference in the same locked step (the job hands the handle over exactly once).

<div class="ref-item" id="walk-resolve_dirent_kind"><a class="ref-name" href="#walk-resolve_dirent_kind">walk.resolve_dirent_kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood#L103" target="_blank" rel="noopener" title="walk.resolve_dirent_kind on GitHub">pkg/walk/raw_walk.blood ↗</a></div>

```blood sig
pub fn walk.resolve_dirent_kind(dir: std.os.DirFd, dent_buf: std.bytes.Bytes, ent: std.os.RawDirent, mut st: std.sys.CStat) -> std.sys.FileKind needs { std.os.Libc }
```

Resolves a kernel `RawDirent`'s `FileKind` without `fstatat` when `d_type` is populated,
falling back to `fstatat(AT_SYMLINK_NOFOLLOW)` with caller-reused `st` on `DT_UNKNOWN`.

<div class="ref-item" id="walk-resolve_global_ignore"><a class="ref-name" href="#walk-resolve_global_ignore">walk.resolve_global_ignore</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L929" target="_blank" rel="noopener" title="walk.resolve_global_ignore on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub fn walk.resolve_global_ignore(home: str, xdg_config_home: str) -> std.Option<str> needs { std.sys.Fs }
```

Resolves the global gitignore file given caller-supplied `HOME` and `XDG_CONFIG_HOME`
(`~/.gitconfig` `[core] excludesFile` -> XDG `git/config` `[core] excludesFile` -> XDG `git/ignore`,
where XDG is `$XDG_CONFIG_HOME` when non-empty, else `$HOME/.config`).
An explicit empty or unexpandable `excludesFile` (such as `~other/...`) returns `.None`
without falling back to lower-precedence XDG config or the default ignore path.

<div class="ref-item" id="walk-resolve_global_ignore_env"><a class="ref-name" href="#walk-resolve_global_ignore_env">walk.resolve_global_ignore_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L951" target="_blank" rel="noopener" title="walk.resolve_global_ignore_env on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub fn walk.resolve_global_ignore_env() -> std.Option<str> needs { std.sys.Fs, std.sys.Env }
```

Resolves the global gitignore file from the environment, falling back from `HOME` to
`USERPROFILE` (for native Windows) before applying `XDG_CONFIG_HOME` and `~/.gitconfig`.

<div class="ref-item" id="walk-retain_dig"><a class="ref-name" href="#walk-retain_dig">walk.retain_dig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L621" target="_blank" rel="noopener" title="walk.retain_dig on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub fn walk.retain_dig(dig_mx: std.sync.Mutex<DigBank>, dig_id: u64, extra_refs: u64)
```

`extra_refs` more queued jobs hold `dig_id`; a stale or freed handle is left alone rather than
resurrected.

<div class="ref-item" id="walk-root_stat"><a class="ref-name" href="#walk-root_stat">walk.root_stat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L1018" target="_blank" rel="noopener" title="walk.root_stat on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub fn walk.root_stat(root: str) -> std.sys.Stat needs { std.sys.Fs } fails { std.sys.IoError }
```

The metadata of an explicit root, following one symlink (macOS `/tmp` is a link).


## Constants

<div class="ref-item" id="walk-DARWIN_ATTR_CMN_ACCESSMASK"><a class="ref-name" href="#walk-DARWIN_ATTR_CMN_ACCESSMASK">walk.DARWIN_ATTR_CMN_ACCESSMASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L31" target="_blank" rel="noopener" title="walk.DARWIN_ATTR_CMN_ACCESSMASK on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub const walk.DARWIN_ATTR_CMN_ACCESSMASK: u32
```

`ATTR_CMN_ACCESSMASK`: the entry's `st_mode` as a `u32`. APFS includes the `S_IFMT` nibble;
a network or FUSE volume may answer only the permission bits, so `darwin_mode_with_ifmt` puts
the kind back from `objtype`.

<div class="ref-item" id="walk-DARWIN_ATTR_CMN_FILEID"><a class="ref-name" href="#walk-DARWIN_ATTR_CMN_FILEID">walk.DARWIN_ATTR_CMN_FILEID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L33" target="_blank" rel="noopener" title="walk.DARWIN_ATTR_CMN_FILEID on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub const walk.DARWIN_ATTR_CMN_FILEID: u32
```

<div class="ref-item" id="walk-DARWIN_ATTR_CMN_MODTIME"><a class="ref-name" href="#walk-DARWIN_ATTR_CMN_MODTIME">walk.DARWIN_ATTR_CMN_MODTIME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L27" target="_blank" rel="noopener" title="walk.DARWIN_ATTR_CMN_MODTIME on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub const walk.DARWIN_ATTR_CMN_MODTIME: u32
```

<div class="ref-item" id="walk-DARWIN_ATTR_CMN_NAME"><a class="ref-name" href="#walk-DARWIN_ATTR_CMN_NAME">walk.DARWIN_ATTR_CMN_NAME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L24" target="_blank" rel="noopener" title="walk.DARWIN_ATTR_CMN_NAME on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub const walk.DARWIN_ATTR_CMN_NAME: u32
```

<div class="ref-item" id="walk-DARWIN_ATTR_CMN_OBJTYPE"><a class="ref-name" href="#walk-DARWIN_ATTR_CMN_OBJTYPE">walk.DARWIN_ATTR_CMN_OBJTYPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L26" target="_blank" rel="noopener" title="walk.DARWIN_ATTR_CMN_OBJTYPE on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub const walk.DARWIN_ATTR_CMN_OBJTYPE: u32
```

<div class="ref-item" id="walk-DARWIN_ATTR_FILE_ALLOCSIZE"><a class="ref-name" href="#walk-DARWIN_ATTR_FILE_ALLOCSIZE">walk.DARWIN_ATTR_FILE_ALLOCSIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L41" target="_blank" rel="noopener" title="walk.DARWIN_ATTR_FILE_ALLOCSIZE on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub const walk.DARWIN_ATTR_FILE_ALLOCSIZE: u32
```

<div class="ref-item" id="walk-DARWIN_ATTR_FILE_DATALENGTH"><a class="ref-name" href="#walk-DARWIN_ATTR_FILE_DATALENGTH">walk.DARWIN_ATTR_FILE_DATALENGTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L42" target="_blank" rel="noopener" title="walk.DARWIN_ATTR_FILE_DATALENGTH on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub const walk.DARWIN_ATTR_FILE_DATALENGTH: u32
```

<div class="ref-item" id="walk-DARWIN_ATTR_FILE_LINKCOUNT"><a class="ref-name" href="#walk-DARWIN_ATTR_FILE_LINKCOUNT">walk.DARWIN_ATTR_FILE_LINKCOUNT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L40" target="_blank" rel="noopener" title="walk.DARWIN_ATTR_FILE_LINKCOUNT on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub const walk.DARWIN_ATTR_FILE_LINKCOUNT: u32
```

<div class="ref-item" id="walk-DARWIN_FILE_ATTRS_REQUIRED"><a class="ref-name" href="#walk-DARWIN_FILE_ATTRS_REQUIRED">walk.DARWIN_FILE_ATTRS_REQUIRED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood#L47" target="_blank" rel="noopener" title="walk.DARWIN_FILE_ATTRS_REQUIRED on GitHub">pkg/walk/darwin_bulk.blood ↗</a></div>

```blood sig
pub const walk.DARWIN_FILE_ATTRS_REQUIRED: u32
```

Every `ATTR_FILE_*` bit a bulk record must carry for a regular file to be fully described
(its `st_size`, allocated size and link count), so a caller can tell an incomplete record from
a complete one and fall back to `fstatat` for the entry it could not trust.

<div class="ref-item" id="walk-MAX_DEPTH"><a class="ref-name" href="#walk-MAX_DEPTH">walk.MAX_DEPTH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood#L11" target="_blank" rel="noopener" title="walk.MAX_DEPTH on GitHub">pkg/walk/walk.blood ↗</a></div>

```blood sig
pub const walk.MAX_DEPTH: u64
```

Hard depth cap, far past any tree a person or a build makes: a raw walk descends through open
descriptors (`openat`), so its depth costs no path length, and this only stops a runaway. A
`std.sys.Fs` walk builds a path string, so its own host `PATH_MAX` bounds it sooner. Directories
truncated here without an explicit `max_depth` are noted in `bad`.

<div class="ref-item" id="walk-MAX_WORKERS"><a class="ref-name" href="#walk-MAX_WORKERS">walk.MAX_WORKERS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood#L9" target="_blank" rel="noopener" title="walk.MAX_WORKERS on GitHub">pkg/walk/par_walk.blood ↗</a></div>

```blood sig
pub const walk.MAX_WORKERS: u64
```

Upper bound on concurrent filesystem traversal workers.


## Trait implementations

<p class="ref-impls"><code id="walk-Eq_for_CaseMode">Eq for walk.CaseMode</code> <code id="walk-Eq_for_DirIgnorePolicy">Eq for walk.DirIgnorePolicy</code> <code id="walk-Eq_for_EntryKind">Eq for walk.EntryKind</code> <code id="walk-Eq_for_FdPlan">std.Eq for walk.FdPlan</code> <code id="walk-Eq_for_GitIgnorePolicy">std.Eq for walk.GitIgnorePolicy</code> <code id="walk-Eq_for_Glob">std.Eq for walk.Glob</code> <code id="walk-Eq_for_GlobOptions">Eq for walk.GlobOptions</code> <code id="walk-Eq_for_GlobstarMode">Eq for walk.GlobstarMode</code> <code id="walk-Eq_for_IgnoreOptions">std.Eq for walk.IgnoreOptions</code> <code id="walk-Eq_for_ToolIgnore">std.Eq for walk.ToolIgnore</code> <code id="walk-Show_for_CaseMode">Show for walk.CaseMode</code> <code id="walk-Show_for_EntryKind">Show for walk.EntryKind</code> <code id="walk-Show_for_FdPlan">std.Show for walk.FdPlan</code> <code id="walk-Show_for_GitIgnorePolicy">std.Show for walk.GitIgnorePolicy</code> <code id="walk-Show_for_Glob">std.Show for walk.Glob</code> <code id="walk-Show_for_GlobOptions">Show for walk.GlobOptions</code> <code id="walk-Show_for_GlobstarMode">Show for walk.GlobstarMode</code> <code id="walk-Show_for_IgnoreOptions">std.Show for walk.IgnoreOptions</code> <code id="walk-Show_for_ToolIgnore">std.Show for walk.ToolIgnore</code></p>


## Files

| File | Items |
|---|---|
| [pkg/walk/darwin_bulk.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/darwin_bulk.blood) | 19 |
| [pkg/walk/glob.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/glob.blood) | 20 |
| [pkg/walk/ignore.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore.blood) | 12 |
| [pkg/walk/ignore/eval.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore/eval.blood) | 4 |
| [pkg/walk/ignore/parse.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/ignore/parse.blood) | 5 |
| [pkg/walk/par_walk.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/par_walk.blood) | 44 |
| [pkg/walk/raw_walk.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/raw_walk.blood) | 27 |
| [pkg/walk/walk.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk.blood) | 24 |
| [pkg/walk/walk/ancestor_cache.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk/ancestor_cache.blood) | 0 |
| [pkg/walk/walk/paths.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/walk/walk/paths.blood) | 2 |
