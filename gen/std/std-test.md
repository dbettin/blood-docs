---
title: std/test
description: Test helpers: TempDir, MemFs, capture layers.
---

`std/test` has 131 public items in blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-sys-MemoryVolume"><a class="ref-name" href="#std-sys-MemoryVolume">std.sys.MemoryVolume</a><a class="ref-of" href="#of-std-sys-MemoryVolume">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L103" target="_blank" rel="noopener" title="std.sys.MemoryVolume on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub linear struct std.sys.MemoryVolume
```

A mountable, in-process file system. Unlike a fresh `provide`, an
exchange preserves open file descriptions, unlinked files, inode
identities and locks, not just the visible directory tree.

<div class="ref-members" id="of-std-sys-MemoryVolume">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-MemoryVolume-close" data-of="std.sys.MemoryVolume"><a class="ref-name" href="#std-sys-MemoryVolume-close">std.sys.MemoryVolume.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L110" target="_blank" rel="noopener" title="std.sys.MemoryVolume.close on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.sys.MemoryVolume.close(move v: std.sys.MemoryVolume)
```

Close the volume after closing its descriptors while mounted.

<div class="ref-item" id="std-sys-MemoryVolume-new" data-of="std.sys.MemoryVolume"><a class="ref-name" href="#std-sys-MemoryVolume-new">std.sys.MemoryVolume.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L105" target="_blank" rel="noopener" title="std.sys.MemoryVolume.new on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.sys.MemoryVolume.new() -> std.sys.MemoryVolume
```

</div>

<div class="ref-item" id="std-test-ClangFile"><a class="ref-name" href="#std-test-ClangFile">std.test.ClangFile</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/host_helpers.blood#L87" target="_blank" rel="noopener" title="std.test.ClangFile on GitHub">std/test/host_helpers.blood ↗</a></div>

```blood sig
pub struct std.test.ClangFile { name: str, text: str }
```

One C source or header file written into a temporary directory before a `clang` syntax check.

<div class="ref-item" id="std-test-MemFs"><a class="ref-name" href="#std-test-MemFs">std.test.MemFs</a><a class="ref-of" href="#of-std-test-MemFs">17 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L8" target="_blank" rel="noopener" title="std.test.MemFs on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub struct std.test.MemFs { tree: std.sim.MemTree }
```

In-memory file system for deterministic tests: files, directories (`/` and `.` exist
initially) and symlinks. A test owns its `MemFs` and mutates it through the `MemFs` methods'
`mut fs` argument; no layer holds it.

<div class="ref-members" id="of-std-test-MemFs">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-test-MemFs-create_dir" data-of="std.test.MemFs"><a class="ref-name" href="#std-test-MemFs-create_dir">std.test.MemFs.create_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L57" target="_blank" rel="noopener" title="std.test.MemFs.create_dir on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.test.MemFs.create_dir(mut fs: MemFs, path: str) fails { std.sys.IoError }
```

<div class="ref-item" id="std-test-MemFs-exchange" data-of="std.test.MemFs"><a class="ref-name" href="#std-test-MemFs-exchange">std.test.MemFs.exchange</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L53" target="_blank" rel="noopener" title="std.test.MemFs.exchange on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.test.MemFs.exchange(mut fs: MemFs, from: str, to: str) fails { std.sys.IoError }
```

<div class="ref-item" id="std-test-MemFs-exists" data-of="std.test.MemFs"><a class="ref-name" href="#std-test-MemFs-exists">std.test.MemFs.exists</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L61" target="_blank" rel="noopener" title="std.test.MemFs.exists on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.test.MemFs.exists(fs: MemFs, path: str) -> bool fails { std.sys.IoError }
```

<div class="ref-item" id="std-test-MemFs-list" data-of="std.test.MemFs"><a class="ref-name" href="#std-test-MemFs-list">std.test.MemFs.list</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L37" target="_blank" rel="noopener" title="std.test.MemFs.list on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.test.MemFs.list(fs: MemFs, dir: str) -> Vec<std.sys.DirEntry> fails { std.sys.IoError }
```

<div class="ref-item" id="std-test-MemFs-make_dir_all" data-of="std.test.MemFs"><a class="ref-name" href="#std-test-MemFs-make_dir_all">std.test.MemFs.make_dir_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L65" target="_blank" rel="noopener" title="std.test.MemFs.make_dir_all on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.test.MemFs.make_dir_all(mut fs: MemFs, path: str) fails { std.sys.IoError }
```

<div class="ref-item" id="std-test-MemFs-new" data-of="std.test.MemFs"><a class="ref-name" href="#std-test-MemFs-new">std.test.MemFs.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L13" target="_blank" rel="noopener" title="std.test.MemFs.new on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.test.MemFs.new() -> MemFs
```

A fresh `MemFs` with `/` and `.` directories and no files.

<div class="ref-item" id="std-test-MemFs-read" data-of="std.test.MemFs"><a class="ref-name" href="#std-test-MemFs-read">std.test.MemFs.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L21" target="_blank" rel="noopener" title="std.test.MemFs.read on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.test.MemFs.read(fs: MemFs, path: str) -> Vec<u8> fails { std.sys.IoError }
```

<div class="ref-item" id="std-test-MemFs-read_into" data-of="std.test.MemFs"><a class="ref-name" href="#std-test-MemFs-read_into">std.test.MemFs.read_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L25" target="_blank" rel="noopener" title="std.test.MemFs.read_into on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.test.MemFs.read_into(fs: MemFs, path: str, mut into: std.bytes.Bytes) fails { std.sys.IoError }
```

<div class="ref-item" id="std-test-MemFs-read_link" data-of="std.test.MemFs"><a class="ref-name" href="#std-test-MemFs-read_link">std.test.MemFs.read_link</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L73" target="_blank" rel="noopener" title="std.test.MemFs.read_link on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.test.MemFs.read_link(fs: MemFs, path: str) -> str fails { std.sys.IoError }
```

<div class="ref-item" id="std-test-MemFs-read_text" data-of="std.test.MemFs"><a class="ref-name" href="#std-test-MemFs-read_text">std.test.MemFs.read_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L29" target="_blank" rel="noopener" title="std.test.MemFs.read_text on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.test.MemFs.read_text(fs: MemFs, path: str) -> str fails { std.sys.IoError, std.Malformed }
```

<div class="ref-item" id="std-test-MemFs-remove" data-of="std.test.MemFs"><a class="ref-name" href="#std-test-MemFs-remove">std.test.MemFs.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L45" target="_blank" rel="noopener" title="std.test.MemFs.remove on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.test.MemFs.remove(mut fs: MemFs, path: str) fails { std.sys.IoError }
```

<div class="ref-item" id="std-test-MemFs-remove_tree" data-of="std.test.MemFs"><a class="ref-name" href="#std-test-MemFs-remove_tree">std.test.MemFs.remove_tree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L69" target="_blank" rel="noopener" title="std.test.MemFs.remove_tree on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.test.MemFs.remove_tree(mut fs: MemFs, path: str) fails { std.sys.IoError }
```

<div class="ref-item" id="std-test-MemFs-rename" data-of="std.test.MemFs"><a class="ref-name" href="#std-test-MemFs-rename">std.test.MemFs.rename</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L49" target="_blank" rel="noopener" title="std.test.MemFs.rename on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.test.MemFs.rename(mut fs: MemFs, from: str, to: str) fails { std.sys.IoError }
```

<div class="ref-item" id="std-test-MemFs-resolve" data-of="std.test.MemFs"><a class="ref-name" href="#std-test-MemFs-resolve">std.test.MemFs.resolve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L77" target="_blank" rel="noopener" title="std.test.MemFs.resolve on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.test.MemFs.resolve(fs: MemFs, path: str) -> str fails { std.sys.IoError }
```

<div class="ref-item" id="std-test-MemFs-stat" data-of="std.test.MemFs"><a class="ref-name" href="#std-test-MemFs-stat">std.test.MemFs.stat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L41" target="_blank" rel="noopener" title="std.test.MemFs.stat on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.test.MemFs.stat(fs: MemFs, path: str) -> std.sys.Stat fails { std.sys.IoError }
```

<div class="ref-item" id="std-test-MemFs-symlink" data-of="std.test.MemFs"><a class="ref-name" href="#std-test-MemFs-symlink">std.test.MemFs.symlink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L17" target="_blank" rel="noopener" title="std.test.MemFs.symlink on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.test.MemFs.symlink(mut fs: MemFs, link_path: str, target: str) fails { std.sys.IoError }
```

<div class="ref-item" id="std-test-MemFs-write" data-of="std.test.MemFs"><a class="ref-name" href="#std-test-MemFs-write">std.test.MemFs.write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L33" target="_blank" rel="noopener" title="std.test.MemFs.write on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub fn std.test.MemFs.write(mut fs: MemFs, path: str, bytes: Vec<u8>) fails { std.sys.IoError }
```

</div>

<div class="ref-item" id="std-test-TempDir"><a class="ref-name" href="#std-test-TempDir">std.test.TempDir</a><a class="ref-of" href="#of-std-test-TempDir">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/temp_dir.blood#L17" target="_blank" rel="noopener" title="std.test.TempDir on GitHub">std/test/temp_dir.blood ↗</a></div>

```blood sig
pub linear struct std.test.TempDir
```

One temporary directory this process owns: the canonical `path` created and the canonical
`root` it was made under. The handle is `linear` so a caller cannot forget the tree: `close`
removes it, `close_quiet` removes it and drops any failure, and `keep` hands the path back.
Under `blood test`, the runner gives each native `HostEffectful` test a dedicated temporary root
(mode `0700` on POSIX via `TMPDIR`; inherited parent directory ACLs on Windows via
`TEMP`/`TMP`/`TMPDIR`) and removes it when the test finishes, so directories created under
`tmp_root` do not leak even if a failed `assert` or trap skips `defer`.

<div class="ref-members" id="of-std-test-TempDir">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-test-TempDir-close" data-of="std.test.TempDir"><a class="ref-name" href="#std-test-TempDir-close">std.test.TempDir.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/temp_dir.blood#L229" target="_blank" rel="noopener" title="std.test.TempDir.close on GitHub">std/test/temp_dir.blood ↗</a></div>

```blood sig
pub fn std.test.TempDir.close(move t: std.test.TempDir) needs { std.sys.Fs } fails { std.sys.IoError }
```

Removes the directory and everything under it. Before `remove_tree`, the path must be absolute,
not a root, inside `root`, free of NUL, named like a temporary directory (`.` and
`.blood-tmp-`), still a directory under `lstat`, and its own canonical path, so a path or
ancestor swapped for a link fails `Denied` instead of deleting whatever it now reaches. A
directory a test already removed is done, not a failure.

<div class="ref-item" id="std-test-TempDir-close_quiet" data-of="std.test.TempDir"><a class="ref-name" href="#std-test-TempDir-close_quiet">std.test.TempDir.close_quiet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/temp_dir.blood#L258" target="_blank" rel="noopener" title="std.test.TempDir.close_quiet on GitHub">std/test/temp_dir.blood ↗</a></div>

```blood sig
pub fn std.test.TempDir.close_quiet(move t: std.test.TempDir) needs { std.sys.Fs }
```

Removes the directory and drops any failure, the cleanup a scope runs on its way out.

<div class="ref-item" id="std-test-TempDir-join" data-of="std.test.TempDir"><a class="ref-name" href="#std-test-TempDir-join">std.test.TempDir.join</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/temp_dir.blood#L211" target="_blank" rel="noopener" title="std.test.TempDir.join on GitHub">std/test/temp_dir.blood ↗</a></div>

```blood sig
pub fn std.test.TempDir.join(t: std.test.TempDir, rel: str) -> str fails { std.sys.IoError }
```

The path of `rel` inside the directory: `join("a/b")` is `<path>/a/b` (or `<path>\a/b` on
Windows). An empty `rel`, one holding a NUL, an absolute or drive-prefixed one, and one with a
`..` component (separated by `/` or `\`) all fail `Invalid` naming `rel`, so no caller can step
outside the directory it was handed.

<div class="ref-item" id="std-test-TempDir-keep" data-of="std.test.TempDir"><a class="ref-name" href="#std-test-TempDir-keep">std.test.TempDir.keep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/temp_dir.blood#L264" target="_blank" rel="noopener" title="std.test.TempDir.keep on GitHub">std/test/temp_dir.blood ↗</a></div>

```blood sig
pub fn std.test.TempDir.keep(move t: std.test.TempDir) -> str
```

Consumes the handle without removing anything and answers the directory's canonical path, for
a caller that keeps the tree and removes it itself later.

<div class="ref-item" id="std-test-TempDir-new" data-of="std.test.TempDir"><a class="ref-name" href="#std-test-TempDir-new">std.test.TempDir.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/temp_dir.blood#L164" target="_blank" rel="noopener" title="std.test.TempDir.new on GitHub">std/test/temp_dir.blood ↗</a></div>

```blood sig
pub fn std.test.TempDir.new() -> std.test.TempDir needs { std.sys.Env, std.sys.Fs } fails { std.sys.IoError }
```

A fresh temporary directory named `.tmp.blood-tmp-<pid>-<n>` (lowercase base36 `<pid>` and `<n>`) under the resolved temp root,
canonicalized and checked to be an existing directory. `close` removes it.

<div class="ref-item" id="std-test-TempDir-new_in" data-of="std.test.TempDir"><a class="ref-name" href="#std-test-TempDir-new_in">std.test.TempDir.new_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/temp_dir.blood#L178" target="_blank" rel="noopener" title="std.test.TempDir.new_in on GitHub">std/test/temp_dir.blood ↗</a></div>

```blood sig
pub fn std.test.TempDir.new_in(base: str, prefix: str) -> std.test.TempDir needs { std.sys.Fs } fails { std.sys.IoError }
```

A fresh temporary directory named `.<prefix>.blood-tmp-<pid>-<n>` (lowercase base36 `<pid>` and `<n>`) under `base`, which is
resolved first and must be an existing absolute directory. A taken name steps to the next of
64, then fails `Exists`; `close` removes the tree.

<div class="ref-item" id="std-test-TempDir-path" data-of="std.test.TempDir"><a class="ref-name" href="#std-test-TempDir-path">std.test.TempDir.path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/temp_dir.blood#L188" target="_blank" rel="noopener" title="std.test.TempDir.path on GitHub">std/test/temp_dir.blood ↗</a></div>

```blood sig
pub fn std.test.TempDir.path(t: std.test.TempDir) -> str
```

The directory's canonical path, as an owned copy the caller keeps.

<div class="ref-item" id="std-test-TempDir-with_prefix" data-of="std.test.TempDir"><a class="ref-name" href="#std-test-TempDir-with_prefix">std.test.TempDir.with_prefix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/temp_dir.blood#L171" target="_blank" rel="noopener" title="std.test.TempDir.with_prefix on GitHub">std/test/temp_dir.blood ↗</a></div>

```blood sig
pub fn std.test.TempDir.with_prefix(prefix: str) -> std.test.TempDir needs { std.sys.Env, std.sys.Fs } fails { std.sys.IoError }
```

A fresh temporary directory named `.<prefix>.blood-tmp-<pid>-<n>` (lowercase base36 `<pid>` and `<n>`) under the resolved temp root.
`prefix` must be a single leaf name (no `/`, `\`, NUL, `.` or `..`), else fails `Invalid`;
`close` removes the tree.

</div>


## Enums

<div class="ref-item" id="std-test-TrapKind"><a class="ref-name" href="#std-test-TrapKind">std.test.TrapKind</a><a class="ref-of" href="#of-std-test-TrapKind">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood#L9" target="_blank" rel="noopener" title="std.test.TrapKind on GitHub">std/test/trap.blood ↗</a></div>

```blood sig
pub enum std.test.TrapKind { IntegerOverflow, DivisionByZero, ShiftOutOfBounds, BoundsCheck, RequiresViolation, EnsuresViolation, ArenaOutOfMemory, StepBudgetExceeded, AssertionFailed, Utf8Boundary, HeapBudgetExceeded, CallbackOffThread, HostMemoryLimit, HostDepthLimit, BufferCopyBudgetExceeded, HostStepLimit, EmptyRead, UseAfterFree, DoubleFree, ChangeUnderView, Deadlock }
```

Every runtime trap kind, matching `std.rt.TRAP_*` (`1..=21`) and `compiler.TRAPS`.

<div class="ref-members" id="of-std-test-TrapKind">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-test-TrapKind-code" data-of="std.test.TrapKind"><a class="ref-name" href="#std-test-TrapKind-code">std.test.TrapKind.code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood#L34" target="_blank" rel="noopener" title="std.test.TrapKind.code on GitHub">std/test/trap.blood ↗</a></div>

```blood sig
pub fn std.test.TrapKind.code(k: TrapKind) -> u8
```

The 1-based `std.rt.TRAP_*` code for `k`.

<div class="ref-item" id="std-test-TrapKind-label" data-of="std.test.TrapKind"><a class="ref-name" href="#std-test-TrapKind-label">std.test.TrapKind.label</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood#L61" target="_blank" rel="noopener" title="std.test.TrapKind.label on GitHub">std/test/trap.blood ↗</a></div>

```blood sig
pub fn std.test.TrapKind.label(k: TrapKind) -> str
```

The runtime `blood trap:` label for `k`, matching `compiler.TRAPS`.

</div>


## Services

<div class="ref-item" id="std-sys-Clock-TestControl"><a class="ref-name" href="#std-sys-Clock-TestControl">std.sys.Clock.TestControl</a><a class="ref-of" href="#of-std-sys-Clock-TestControl">4 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L749" target="_blank" rel="noopener" title="std.sys.Clock.TestControl on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub shareable service std.sys.Clock.TestControl
```

Internal control service for `std.sys.Clock.Test` (no duplicate `now` op).
Call `std.sys.Clock.Test.{advance, set_step, reset, reading}` rather than its ops directly;
list `std.sys.Clock.TestControl` in `needs { ... }` on helpers that drive the test clock.

<div class="ref-members" id="of-std-sys-Clock-TestControl">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-Clock-TestControl-advance" data-of="std.sys.Clock.TestControl"><a class="ref-name" href="#std-sys-Clock-TestControl-advance">std.sys.Clock.TestControl.advance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L751" target="_blank" rel="noopener" title="std.sys.Clock.TestControl.advance on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Clock.TestControl.advance(d: std.time.Duration)
```

Adds `d` to the reading when `d.ns > 0` (saturating at `std.u64.MAX`).

<div class="ref-item" id="std-sys-Clock-TestControl-reading" data-of="std.sys.Clock.TestControl"><a class="ref-name" href="#std-sys-Clock-TestControl-reading">std.sys.Clock.TestControl.reading</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L757" target="_blank" rel="noopener" title="std.sys.Clock.TestControl.reading on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Clock.TestControl.reading() -> u64
```

The reading the next `now` returns, without stepping.

<div class="ref-item" id="std-sys-Clock-TestControl-reset" data-of="std.sys.Clock.TestControl"><a class="ref-name" href="#std-sys-Clock-TestControl-reset">std.sys.Clock.TestControl.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L755" target="_blank" rel="noopener" title="std.sys.Clock.TestControl.reset on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Clock.TestControl.reset()
```

Returns the clock to `0` with no step.

<div class="ref-item" id="std-sys-Clock-TestControl-set_step" data-of="std.sys.Clock.TestControl"><a class="ref-name" href="#std-sys-Clock-TestControl-set_step">std.sys.Clock.TestControl.set_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L753" target="_blank" rel="noopener" title="std.sys.Clock.TestControl.set_step on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Clock.TestControl.set_step(d: std.time.Duration)
```

Makes every later `now` or `wall` add `d` after returning (clamped at `0` for `d.ns <= 0`).

</div>

<div class="ref-item" id="std-sys-Env-TestControl"><a class="ref-name" href="#std-sys-Env-TestControl">std.sys.Env.TestControl</a><a class="ref-of" href="#of-std-sys-Env-TestControl">8 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L547" target="_blank" rel="noopener" title="std.sys.Env.TestControl on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub shareable service std.sys.Env.TestControl
```

Internal control service for `std.sys.Env.Test` (no duplicate `std.sys.Env` ops).
Call `std.sys.Env.Test.{set, set_bytes, unset, push_arg, push_arg_bytes, clear_args,
set_hostname, var_count}` rather than its ops directly; list `std.sys.Env.TestControl` in `needs { ... }` on
helpers that drive the test environment.

<div class="ref-members" id="of-std-sys-Env-TestControl">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-Env-TestControl-clear_args" data-of="std.sys.Env.TestControl"><a class="ref-name" href="#std-sys-Env-TestControl-clear_args">std.sys.Env.TestControl.clear_args</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L560" target="_blank" rel="noopener" title="std.sys.Env.TestControl.clear_args on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Env.TestControl.clear_args()
```

Removes every command-line argument.

<div class="ref-item" id="std-sys-Env-TestControl-push_arg" data-of="std.sys.Env.TestControl"><a class="ref-name" href="#std-sys-Env-TestControl-push_arg">std.sys.Env.TestControl.push_arg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L555" target="_blank" rel="noopener" title="std.sys.Env.TestControl.push_arg on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Env.TestControl.push_arg(a: str)
```

Appends `a` as the next command-line argument.

<div class="ref-item" id="std-sys-Env-TestControl-push_arg_bytes" data-of="std.sys.Env.TestControl"><a class="ref-name" href="#std-sys-Env-TestControl-push_arg_bytes">std.sys.Env.TestControl.push_arg_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L558" target="_blank" rel="noopener" title="std.sys.Env.TestControl.push_arg_bytes on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Env.TestControl.push_arg_bytes(a: [u8])
```

Appends raw OS bytes `a` as the next command-line argument (lossless in `arg_bytes`,
lossy `U+FFFD` in `arg`, matching `SystemEnv`).

<div class="ref-item" id="std-sys-Env-TestControl-set" data-of="std.sys.Env.TestControl"><a class="ref-name" href="#std-sys-Env-TestControl-set">std.sys.Env.TestControl.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L549" target="_blank" rel="noopener" title="std.sys.Env.TestControl.set on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Env.TestControl.set(name: str, value: str)
```

Sets `name` to `value`, replacing any earlier value (invalid names or NUL values are ignored).

<div class="ref-item" id="std-sys-Env-TestControl-set_bytes" data-of="std.sys.Env.TestControl"><a class="ref-name" href="#std-sys-Env-TestControl-set_bytes">std.sys.Env.TestControl.set_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L551" target="_blank" rel="noopener" title="std.sys.Env.TestControl.set_bytes on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Env.TestControl.set_bytes(name: str, value: [u8]) fails { std.Malformed }
```

Sets `name` to raw OS bytes `value`, failing `std.Malformed` on an invalid name or NUL byte.

<div class="ref-item" id="std-sys-Env-TestControl-set_hostname" data-of="std.sys.Env.TestControl"><a class="ref-name" href="#std-sys-Env-TestControl-set_hostname">std.sys.Env.TestControl.set_hostname</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L562" target="_blank" rel="noopener" title="std.sys.Env.TestControl.set_hostname on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Env.TestControl.set_hostname(h: str)
```

Sets the name `hostname` answers.

<div class="ref-item" id="std-sys-Env-TestControl-unset" data-of="std.sys.Env.TestControl"><a class="ref-name" href="#std-sys-Env-TestControl-unset">std.sys.Env.TestControl.unset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L553" target="_blank" rel="noopener" title="std.sys.Env.TestControl.unset on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Env.TestControl.unset(name: str)
```

Removes `name`, as if it were never set.

<div class="ref-item" id="std-sys-Env-TestControl-var_count" data-of="std.sys.Env.TestControl"><a class="ref-name" href="#std-sys-Env-TestControl-var_count">std.sys.Env.TestControl.var_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L564" target="_blank" rel="noopener" title="std.sys.Env.TestControl.var_count on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Env.TestControl.var_count() -> u64
```

How many variables are set.

</div>

<div class="ref-item" id="std-sys-Stdio-CaptureControl"><a class="ref-name" href="#std-sys-Stdio-CaptureControl">std.sys.Stdio.CaptureControl</a><a class="ref-of" href="#of-std-sys-Stdio-CaptureControl">10 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L242" target="_blank" rel="noopener" title="std.sys.Stdio.CaptureControl on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub shareable service std.sys.Stdio.CaptureControl
```

Internal control service for `std.sys.Stdio.Capture` (no duplicate `std.sys.Stdio` ops).
Call `std.sys.Stdio.Capture.{feed, feed_text, set_tty, stdout_bytes, stderr_bytes, stdout_text,
stderr_text, stdin_left, clear_stdout, clear_stderr}` rather than its ops directly; list
`std.sys.Stdio.CaptureControl` in `needs { ... }` on helpers that drive captured stdio.

<div class="ref-members" id="of-std-sys-Stdio-CaptureControl">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-Stdio-CaptureControl-clear_stderr" data-of="std.sys.Stdio.CaptureControl"><a class="ref-name" href="#std-sys-Stdio-CaptureControl-clear_stderr">std.sys.Stdio.CaptureControl.clear_stderr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L262" target="_blank" rel="noopener" title="std.sys.Stdio.CaptureControl.clear_stderr on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.CaptureControl.clear_stderr()
```

Forgets everything written to stderr, keeping the input and stdout.

<div class="ref-item" id="std-sys-Stdio-CaptureControl-clear_stdout" data-of="std.sys.Stdio.CaptureControl"><a class="ref-name" href="#std-sys-Stdio-CaptureControl-clear_stdout">std.sys.Stdio.CaptureControl.clear_stdout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L260" target="_blank" rel="noopener" title="std.sys.Stdio.CaptureControl.clear_stdout on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.CaptureControl.clear_stdout()
```

Forgets everything written to stdout, keeping the input and stderr.

<div class="ref-item" id="std-sys-Stdio-CaptureControl-feed" data-of="std.sys.Stdio.CaptureControl"><a class="ref-name" href="#std-sys-Stdio-CaptureControl-feed">std.sys.Stdio.CaptureControl.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L244" target="_blank" rel="noopener" title="std.sys.Stdio.CaptureControl.feed on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.CaptureControl.feed(bytes: [u8])
```

Appends `bytes` to the input a later `read_in` hands out.

<div class="ref-item" id="std-sys-Stdio-CaptureControl-feed_text" data-of="std.sys.Stdio.CaptureControl"><a class="ref-name" href="#std-sys-Stdio-CaptureControl-feed_text">std.sys.Stdio.CaptureControl.feed_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L246" target="_blank" rel="noopener" title="std.sys.Stdio.CaptureControl.feed_text on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.CaptureControl.feed_text(s: str)
```

Appends `s`'s bytes to the input a later `read_in` hands out.

<div class="ref-item" id="std-sys-Stdio-CaptureControl-set_tty" data-of="std.sys.Stdio.CaptureControl"><a class="ref-name" href="#std-sys-Stdio-CaptureControl-set_tty">std.sys.Stdio.CaptureControl.set_tty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L248" target="_blank" rel="noopener" title="std.sys.Stdio.CaptureControl.set_tty on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.CaptureControl.set_tty(on: bool)
```

Makes `is_tty` answer `on` for every descriptor.

<div class="ref-item" id="std-sys-Stdio-CaptureControl-stderr_bytes" data-of="std.sys.Stdio.CaptureControl"><a class="ref-name" href="#std-sys-Stdio-CaptureControl-stderr_bytes">std.sys.Stdio.CaptureControl.stderr_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L252" target="_blank" rel="noopener" title="std.sys.Stdio.CaptureControl.stderr_bytes on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.CaptureControl.stderr_bytes() -> std.Vec<u8>
```

stderr's bytes so far, as a fresh independent list without draining.

<div class="ref-item" id="std-sys-Stdio-CaptureControl-stderr_text" data-of="std.sys.Stdio.CaptureControl"><a class="ref-name" href="#std-sys-Stdio-CaptureControl-stderr_text">std.sys.Stdio.CaptureControl.stderr_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L256" target="_blank" rel="noopener" title="std.sys.Stdio.CaptureControl.stderr_text on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.CaptureControl.stderr_text() -> str fails { std.Malformed }
```

stderr's bytes as UTF-8 text without draining, or `Malformed` at the first invalid byte.

<div class="ref-item" id="std-sys-Stdio-CaptureControl-stdin_left" data-of="std.sys.Stdio.CaptureControl"><a class="ref-name" href="#std-sys-Stdio-CaptureControl-stdin_left">std.sys.Stdio.CaptureControl.stdin_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L258" target="_blank" rel="noopener" title="std.sys.Stdio.CaptureControl.stdin_left on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.CaptureControl.stdin_left() -> u64
```

How many input bytes have not been read yet.

<div class="ref-item" id="std-sys-Stdio-CaptureControl-stdout_bytes" data-of="std.sys.Stdio.CaptureControl"><a class="ref-name" href="#std-sys-Stdio-CaptureControl-stdout_bytes">std.sys.Stdio.CaptureControl.stdout_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L250" target="_blank" rel="noopener" title="std.sys.Stdio.CaptureControl.stdout_bytes on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.CaptureControl.stdout_bytes() -> std.Vec<u8>
```

stdout's bytes so far, as a fresh independent list without draining.

<div class="ref-item" id="std-sys-Stdio-CaptureControl-stdout_text" data-of="std.sys.Stdio.CaptureControl"><a class="ref-name" href="#std-sys-Stdio-CaptureControl-stdout_text">std.sys.Stdio.CaptureControl.stdout_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L254" target="_blank" rel="noopener" title="std.sys.Stdio.CaptureControl.stdout_text on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.Stdio.CaptureControl.stdout_text() -> str fails { std.Malformed }
```

stdout's bytes as UTF-8 text without draining, or `Malformed` at the first invalid byte.

</div>

<div class="ref-item" id="std-sys-TlsRoots-TestControl"><a class="ref-name" href="#std-sys-TlsRoots-TestControl">std.sys.TlsRoots.TestControl</a><a class="ref-of" href="#of-std-sys-TlsRoots-TestControl">3 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L929" target="_blank" rel="noopener" title="std.sys.TlsRoots.TestControl on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub shareable service std.sys.TlsRoots.TestControl
```

Internal control service for `std.sys.TlsRoots.Test` (no duplicate `system_roots` op).
Call `std.sys.TlsRoots.Test.{set_pem, set_der, set_error}` rather than its ops directly;
list `std.sys.TlsRoots.TestControl` in `needs { ... }` on helpers that seed test roots.

<div class="ref-members" id="of-std-sys-TlsRoots-TestControl">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-TlsRoots-TestControl-set_der" data-of="std.sys.TlsRoots.TestControl"><a class="ref-name" href="#std-sys-TlsRoots-TestControl-set_der">std.sys.TlsRoots.TestControl.set_der</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L933" target="_blank" rel="noopener" title="std.sys.TlsRoots.TestControl.set_der on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.TlsRoots.TestControl.set_der(certs: std.Vec<std.Vec<u8>>)
```

Makes `system_roots` return `RootSource.Der` holding a copy of `certs`.

<div class="ref-item" id="std-sys-TlsRoots-TestControl-set_error" data-of="std.sys.TlsRoots.TestControl"><a class="ref-name" href="#std-sys-TlsRoots-TestControl-set_error">std.sys.TlsRoots.TestControl.set_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L935" target="_blank" rel="noopener" title="std.sys.TlsRoots.TestControl.set_error on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.TlsRoots.TestControl.set_error(kind: std.sys.IoKind, path: str)
```

Makes `system_roots` fail with `IoError { kind, path }`.

<div class="ref-item" id="std-sys-TlsRoots-TestControl-set_pem" data-of="std.sys.TlsRoots.TestControl"><a class="ref-name" href="#std-sys-TlsRoots-TestControl-set_pem">std.sys.TlsRoots.TestControl.set_pem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L931" target="_blank" rel="noopener" title="std.sys.TlsRoots.TestControl.set_pem on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
fn std.sys.TlsRoots.TestControl.set_pem(bytes: [u8])
```

Makes `system_roots` return `RootSource.Pem` holding a copy of `bytes`.

</div>

<div class="ref-item" id="std-sys-VolumeSwap"><a class="ref-name" href="#std-sys-VolumeSwap">std.sys.VolumeSwap</a><a class="ref-of" href="#of-std-sys-VolumeSwap">1 operation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L118" target="_blank" rel="noopener" title="std.sys.VolumeSwap on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub service std.sys.VolumeSwap
```

Mount and unmount in matching pairs, in an isolated `MemFs` scope.
Use each descriptor only with its own volume mounted. Like a kernel
file descriptor, its number can mean something else on another mount.

<div class="ref-members" id="of-std-sys-VolumeSwap">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-VolumeSwap-swap" data-of="std.sys.VolumeSwap"><a class="ref-name" href="#std-sys-VolumeSwap-swap">std.sys.VolumeSwap.swap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L119" target="_blank" rel="noopener" title="std.sys.VolumeSwap.swap on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
fn std.sys.VolumeSwap.swap(mut v: MemoryVolume)
```

</div>

<div class="ref-item" id="std-test-TrapChild"><a class="ref-name" href="#std-test-TrapChild">std.test.TrapChild</a><a class="ref-of" href="#of-std-test-TrapChild">5 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood#L120" target="_blank" rel="noopener" title="std.test.TrapChild on GitHub">std/test/trap.blood ↗</a></div>

```blood sig
pub extern service std.test.TrapChild
```

The five libc calls a trap test needs. Each libc call reports failure as `Errno`, `fork`
included, so a caller never reads a negative `pid` as a status. `wait` retries `EINTR`
through `std.os.settle`. The service is POSIX-only: on Windows (target `2`) and WASM (target
`3`) every entry point exits before touching it (`wait_status`, `child_report`, and `run_child`
fail with `std.os.ENOSYS`; the `expect_*` helpers call `std.test.skip`, which fails closed in
compiled WASM where no skip hook is installed), so a target without
`fork` never emits a reachable `@target` call.

<div class="ref-members" id="of-std-test-TrapChild">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-test-TrapChild-alarm" data-of="std.test.TrapChild"><a class="ref-name" href="#std-test-TrapChild-alarm">std.test.TrapChild.alarm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood#L125" target="_blank" rel="noopener" title="std.test.TrapChild.alarm on GitHub">std/test/trap.blood ↗</a></div>

```blood sig
fn std.test.TrapChild.alarm(seconds: u32) -> u32
```

<div class="ref-item" id="std-test-TrapChild-dup2" data-of="std.test.TrapChild"><a class="ref-name" href="#std-test-TrapChild-dup2">std.test.TrapChild.dup2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood#L124" target="_blank" rel="noopener" title="std.test.TrapChild.dup2 on GitHub">std/test/trap.blood ↗</a></div>

```blood sig
fn std.test.TrapChild.dup2(oldfd: i32, newfd: i32) -> i32 fails { std.os.Errno }
```

<div class="ref-item" id="std-test-TrapChild-fork" data-of="std.test.TrapChild"><a class="ref-name" href="#std-test-TrapChild-fork">std.test.TrapChild.fork</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood#L121" target="_blank" rel="noopener" title="std.test.TrapChild.fork on GitHub">std/test/trap.blood ↗</a></div>

```blood sig
fn std.test.TrapChild.fork() -> i32 fails { std.os.Errno }
```

<div class="ref-item" id="std-test-TrapChild-pipe" data-of="std.test.TrapChild"><a class="ref-name" href="#std-test-TrapChild-pipe">std.test.TrapChild.pipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood#L123" target="_blank" rel="noopener" title="std.test.TrapChild.pipe on GitHub">std/test/trap.blood ↗</a></div>

```blood sig
fn std.test.TrapChild.pipe(mut fds: std.sys.PipePair) -> i32 fails { std.os.Errno }
```

<div class="ref-item" id="std-test-TrapChild-wait" data-of="std.test.TrapChild"><a class="ref-name" href="#std-test-TrapChild-wait">std.test.TrapChild.wait</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood#L122" target="_blank" rel="noopener" title="std.test.TrapChild.wait on GitHub">std/test/trap.blood ↗</a></div>

```blood sig
fn std.test.TrapChild.wait(pid: i32, mut status: std.sys.SpawnStatus, options: i32) -> i32 fails { std.os.Errno }
```

</div>


## Layers

<div class="ref-item" id="std-sys-Clock-Fixed"><a class="ref-name" href="#std-sys-Clock-Fixed">std.sys.Clock.Fixed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L733" target="_blank" rel="noopener" title="std.sys.Clock.Fixed on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub layer std.sys.Clock.Fixed: std.sys.Clock
```

A deterministic `Clock` for tests: `now` always returns `0`, `wall` the Unix epoch
(`ns: 0`), `zone_offset` UTC (`0`) at every instant, and every `sleep` returns at once.

<div class="ref-item" id="std-sys-Clock-Test"><a class="ref-name" href="#std-sys-Clock-Test">std.sys.Clock.Test</a><a class="ref-of" href="#of-std-sys-Clock-Test">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L766" target="_blank" rel="noopener" title="std.sys.Clock.Test on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub layer std.sys.Clock.Test: std.sys.Clock, std.sys.Clock.TestControl
```

A `std.sys.Clock` that starts at `0` (the Unix epoch for `wall`) and moves only when driven
or slept: `now` and `wall` share one saturating nanosecond counter (each read adds its step,
with `wall` clamped at `std.i64.MAX`), `sleep` advances it by `d` at once (no-op for a zero or
negative `d`), and the zone is UTC. Provide `std.sys.Clock.Test` alone — each `provide`
creates fresh state shared by `std.sys.Clock` and `std.sys.Clock.TestControl`.
`std.sys.Clock.Fixed` is the stateless zero clock.

<div class="ref-members" id="of-std-sys-Clock-Test">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Clock-Test-advance" data-of="std.sys.Clock.Test"><a class="ref-name" href="#std-sys-Clock-Test-advance">std.sys.Clock.Test.advance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L797" target="_blank" rel="noopener" title="std.sys.Clock.Test.advance on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Clock.Test.advance(d: std.time.Duration) needs { std.sys.Clock.TestControl }
```

Adds `d` to the active `std.sys.Clock.Test` reading when `d.ns > 0` (saturating at `std.u64.MAX`).

<div class="ref-item" id="std-sys-Clock-Test-reading" data-of="std.sys.Clock.Test"><a class="ref-name" href="#std-sys-Clock-Test-reading">std.sys.Clock.Test.reading</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L816" target="_blank" rel="noopener" title="std.sys.Clock.Test.reading on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Clock.Test.reading() -> u64 needs { std.sys.Clock.TestControl }
```

Returns the active `std.sys.Clock.Test` reading without applying its per-read step.

<div class="ref-item" id="std-sys-Clock-Test-reset" data-of="std.sys.Clock.Test"><a class="ref-name" href="#std-sys-Clock-Test-reset">std.sys.Clock.Test.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L810" target="_blank" rel="noopener" title="std.sys.Clock.Test.reset on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Clock.Test.reset() needs { std.sys.Clock.TestControl }
```

Resets the active `std.sys.Clock.Test` to `0` with no per-read step.

<div class="ref-item" id="std-sys-Clock-Test-set_step" data-of="std.sys.Clock.Test"><a class="ref-name" href="#std-sys-Clock-Test-set_step">std.sys.Clock.Test.set_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L804" target="_blank" rel="noopener" title="std.sys.Clock.Test.set_step on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Clock.Test.set_step(d: std.time.Duration) needs { std.sys.Clock.TestControl }
```

Makes every later `now` or `wall` on the active `std.sys.Clock.Test` add `d` after returning
(clamped at `0` for `d.ns <= 0`).

</div>

<div class="ref-item" id="std-sys-Env-Test"><a class="ref-name" href="#std-sys-Env-Test">std.sys.Env.Test</a><a class="ref-of" href="#of-std-sys-Env-Test">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L571" target="_blank" rel="noopener" title="std.sys.Env.Test on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub layer std.sys.Env.Test: std.sys.Env, std.sys.Env.TestControl
```

A `std.sys.Env` answered from memory: a test seeds variables, arguments and a host name via
`std.sys.Env.Test.*`, and every read is a pure table lookup. Provide `std.sys.Env.Test` alone —
each `provide` creates fresh empty state with host name `"test-host"` shared by `std.sys.Env`
and `std.sys.Env.TestControl`.

<div class="ref-members" id="of-std-sys-Env-Test">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Env-Test-clear_args" data-of="std.sys.Env.Test"><a class="ref-name" href="#std-sys-Env-Test-clear_args">std.sys.Env.Test.clear_args</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L656" target="_blank" rel="noopener" title="std.sys.Env.Test.clear_args on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Env.Test.clear_args() needs { std.sys.Env.TestControl }
```

Removes every command-line argument on the active `std.sys.Env.Test`.

<div class="ref-item" id="std-sys-Env-Test-push_arg" data-of="std.sys.Env.Test"><a class="ref-name" href="#std-sys-Env-Test-push_arg">std.sys.Env.Test.push_arg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L644" target="_blank" rel="noopener" title="std.sys.Env.Test.push_arg on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Env.Test.push_arg(a: str) needs { std.sys.Env.TestControl }
```

Appends `a` as the next command-line argument on the active `std.sys.Env.Test`.

<div class="ref-item" id="std-sys-Env-Test-push_arg_bytes" data-of="std.sys.Env.Test"><a class="ref-name" href="#std-sys-Env-Test-push_arg_bytes">std.sys.Env.Test.push_arg_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L650" target="_blank" rel="noopener" title="std.sys.Env.Test.push_arg_bytes on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Env.Test.push_arg_bytes(a: [u8]) needs { std.sys.Env.TestControl }
```

Appends raw OS bytes `a` as the next command-line argument on the active `std.sys.Env.Test`.

<div class="ref-item" id="std-sys-Env-Test-set" data-of="std.sys.Env.Test"><a class="ref-name" href="#std-sys-Env-Test-set">std.sys.Env.Test.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L622" target="_blank" rel="noopener" title="std.sys.Env.Test.set on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Env.Test.set(name: str, value: str) needs { std.sys.Env.TestControl }
```

Sets `name` to `value` on the active `std.sys.Env.Test`, replacing any earlier value. Invalid
names (empty, `=`, NUL) or values containing NUL are ignored without modifying existing entries;
use [`std.sys.Env.Test.set_bytes`](std-test.html#std-sys-Env-Test-set_bytes) to receive `std.Malformed`.

<div class="ref-item" id="std-sys-Env-Test-set_bytes" data-of="std.sys.Env.Test"><a class="ref-name" href="#std-sys-Env-Test-set_bytes">std.sys.Env.Test.set_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L629" target="_blank" rel="noopener" title="std.sys.Env.Test.set_bytes on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Env.Test.set_bytes(name: str, value: [u8]) needs { std.sys.Env.TestControl } fails { std.Malformed }
```

Sets `name` to raw OS bytes `value` on the active `std.sys.Env.Test`, failing
`std.Malformed` when `name` is invalid (empty, `=`, NUL) or `value` holds a NUL byte.

<div class="ref-item" id="std-sys-Env-Test-set_hostname" data-of="std.sys.Env.Test"><a class="ref-name" href="#std-sys-Env-Test-set_hostname">std.sys.Env.Test.set_hostname</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L662" target="_blank" rel="noopener" title="std.sys.Env.Test.set_hostname on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Env.Test.set_hostname(h: str) needs { std.sys.Env.TestControl }
```

Sets the host name answered by the active `std.sys.Env.Test`.

<div class="ref-item" id="std-sys-Env-Test-unset" data-of="std.sys.Env.Test"><a class="ref-name" href="#std-sys-Env-Test-unset">std.sys.Env.Test.unset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L638" target="_blank" rel="noopener" title="std.sys.Env.Test.unset on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Env.Test.unset(name: str) needs { std.sys.Env.TestControl }
```

Removes `name` from the active `std.sys.Env.Test`, as if it were never set.

<div class="ref-item" id="std-sys-Env-Test-var_count" data-of="std.sys.Env.Test"><a class="ref-name" href="#std-sys-Env-Test-var_count">std.sys.Env.Test.var_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L668" target="_blank" rel="noopener" title="std.sys.Env.Test.var_count on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Env.Test.var_count() -> u64 needs { std.sys.Env.TestControl }
```

Returns how many environment variables are set on the active `std.sys.Env.Test`.

</div>

<div class="ref-item" id="std-sys-Fs-Empty"><a class="ref-name" href="#std-sys-Fs-Empty">std.sys.Fs.Empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test.blood#L6" target="_blank" rel="noopener" title="std.sys.Fs.Empty on GitHub">std/test.blood ↗</a></div>

```blood sig
pub layer std.sys.Fs.Empty: std.sys.Fs
```

A deterministic read-only empty `Fs` for tests: `"/"` and `"."` are empty directories, every
other read fails `NotFound`, and every write or mutation fails `Denied`.

<div class="ref-item" id="std-sys-MemFs"><a class="ref-name" href="#std-sys-MemFs">std.sys.MemFs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood#L151" target="_blank" rel="noopener" title="std.sys.MemFs on GitHub">std/test/memfs.blood ↗</a></div>

```blood sig
pub layer std.sys.MemFs(): std.sys.Fs, std.sys.VolumeSwap
```

`std.sys.Fs` answered from memory: each `provide` holds one fresh `MemFsBox` in a
`Shared<Mutex<MemFsBox>>` and releases it when the provide ends, so std, store and user tests
read, write, and `open`/`read_at`/`size`/`close` virtual descriptors with no system call.
Relative paths start at `.` and absolute paths at `/`. Each is its own parent.

<div class="ref-item" id="std-sys-Stdio-BrokenPipe"><a class="ref-name" href="#std-sys-Stdio-BrokenPipe">std.sys.Stdio.BrokenPipe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L41" target="_blank" rel="noopener" title="std.sys.Stdio.BrokenPipe on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub layer std.sys.Stdio.BrokenPipe: std.sys.Stdio
```

A `std.sys.Stdio` whose writes fail `BrokenPipe` (`EPIPE`), the answer a real stdout
gives once the reader closed it: the layer that proves a caller handles SIGPIPE and EPIPE
without ending the process. Reads are end of input and no descriptor is a terminal.

<div class="ref-item" id="std-sys-Stdio-Capture"><a class="ref-name" href="#std-sys-Stdio-Capture">std.sys.Stdio.Capture</a><a class="ref-of" href="#of-std-sys-Stdio-Capture">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L272" target="_blank" rel="noopener" title="std.sys.Stdio.Capture on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub layer std.sys.Stdio.Capture: std.sys.Stdio, std.sys.Stdio.CaptureControl
```

A `std.sys.Stdio` kept in memory: `std.sys.Stdio.Capture.feed` seeds standard input,
`Stdio.write_out` and `Stdio.eprintln` append to stdout and stderr, and
`std.sys.Stdio.Capture.stdout_text` reads the bytes a test checks. Provide
`std.sys.Stdio.Capture` alone — each `provide` creates fresh state shared by `std.sys.Stdio`
and `std.sys.Stdio.CaptureControl` behind one mutex, so a worker may write while the test reads.
For custom readers or fault injection, provide `std.sys.Stdio.Capture` on the outside and a
narrower `std.sys.Stdio` wrapper forwarding `needs { std.sys.Stdio }` inside it.

<div class="ref-members" id="of-std-sys-Stdio-Capture">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-Stdio-Capture-clear_stderr" data-of="std.sys.Stdio.Capture"><a class="ref-name" href="#std-sys-Stdio-Capture-clear_stderr">std.sys.Stdio.Capture.clear_stderr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L383" target="_blank" rel="noopener" title="std.sys.Stdio.Capture.clear_stderr on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Stdio.Capture.clear_stderr() needs { std.sys.Stdio.CaptureControl }
```

Clears captured stderr on the active `std.sys.Stdio.Capture`, keeping stdin and stdout.

<div class="ref-item" id="std-sys-Stdio-Capture-clear_stdout" data-of="std.sys.Stdio.Capture"><a class="ref-name" href="#std-sys-Stdio-Capture-clear_stdout">std.sys.Stdio.Capture.clear_stdout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L377" target="_blank" rel="noopener" title="std.sys.Stdio.Capture.clear_stdout on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Stdio.Capture.clear_stdout() needs { std.sys.Stdio.CaptureControl }
```

Clears captured stdout on the active `std.sys.Stdio.Capture`, keeping stdin and stderr.

<div class="ref-item" id="std-sys-Stdio-Capture-feed" data-of="std.sys.Stdio.Capture"><a class="ref-name" href="#std-sys-Stdio-Capture-feed">std.sys.Stdio.Capture.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L329" target="_blank" rel="noopener" title="std.sys.Stdio.Capture.feed on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Stdio.Capture.feed(bytes: [u8]) needs { std.sys.Stdio.CaptureControl }
```

Appends `bytes` to the active `std.sys.Stdio.Capture` stdin buffer.

<div class="ref-item" id="std-sys-Stdio-Capture-feed_text" data-of="std.sys.Stdio.Capture"><a class="ref-name" href="#std-sys-Stdio-Capture-feed_text">std.sys.Stdio.Capture.feed_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L335" target="_blank" rel="noopener" title="std.sys.Stdio.Capture.feed_text on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Stdio.Capture.feed_text(s: str) needs { std.sys.Stdio.CaptureControl }
```

Appends `s`'s bytes to the active `std.sys.Stdio.Capture` stdin buffer.

<div class="ref-item" id="std-sys-Stdio-Capture-set_tty" data-of="std.sys.Stdio.Capture"><a class="ref-name" href="#std-sys-Stdio-Capture-set_tty">std.sys.Stdio.Capture.set_tty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L341" target="_blank" rel="noopener" title="std.sys.Stdio.Capture.set_tty on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Stdio.Capture.set_tty(on: bool) needs { std.sys.Stdio.CaptureControl }
```

Makes `is_tty` on the active `std.sys.Stdio.Capture` answer `on` for every descriptor.

<div class="ref-item" id="std-sys-Stdio-Capture-stderr_bytes" data-of="std.sys.Stdio.Capture"><a class="ref-name" href="#std-sys-Stdio-Capture-stderr_bytes">std.sys.Stdio.Capture.stderr_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L353" target="_blank" rel="noopener" title="std.sys.Stdio.Capture.stderr_bytes on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Stdio.Capture.stderr_bytes() -> Vec<u8> needs { std.sys.Stdio.CaptureControl }
```

Returns the active `std.sys.Stdio.Capture` stderr bytes as a fresh list without draining.

<div class="ref-item" id="std-sys-Stdio-Capture-stderr_text" data-of="std.sys.Stdio.Capture"><a class="ref-name" href="#std-sys-Stdio-Capture-stderr_text">std.sys.Stdio.Capture.stderr_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L365" target="_blank" rel="noopener" title="std.sys.Stdio.Capture.stderr_text on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Stdio.Capture.stderr_text() -> str needs { std.sys.Stdio.CaptureControl } fails { std.Malformed }
```

Returns the active `std.sys.Stdio.Capture` stderr bytes as UTF-8 text without draining.

<div class="ref-item" id="std-sys-Stdio-Capture-stdin_left" data-of="std.sys.Stdio.Capture"><a class="ref-name" href="#std-sys-Stdio-Capture-stdin_left">std.sys.Stdio.Capture.stdin_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L371" target="_blank" rel="noopener" title="std.sys.Stdio.Capture.stdin_left on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Stdio.Capture.stdin_left() -> u64 needs { std.sys.Stdio.CaptureControl }
```

Returns how many stdin bytes have not yet been read from the active `std.sys.Stdio.Capture`.

<div class="ref-item" id="std-sys-Stdio-Capture-stdout_bytes" data-of="std.sys.Stdio.Capture"><a class="ref-name" href="#std-sys-Stdio-Capture-stdout_bytes">std.sys.Stdio.Capture.stdout_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L347" target="_blank" rel="noopener" title="std.sys.Stdio.Capture.stdout_bytes on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Stdio.Capture.stdout_bytes() -> Vec<u8> needs { std.sys.Stdio.CaptureControl }
```

Returns the active `std.sys.Stdio.Capture` stdout bytes as a fresh list without draining.

<div class="ref-item" id="std-sys-Stdio-Capture-stdout_text" data-of="std.sys.Stdio.Capture"><a class="ref-name" href="#std-sys-Stdio-Capture-stdout_text">std.sys.Stdio.Capture.stdout_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L359" target="_blank" rel="noopener" title="std.sys.Stdio.Capture.stdout_text on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.Stdio.Capture.stdout_text() -> str needs { std.sys.Stdio.CaptureControl } fails { std.Malformed }
```

Returns the active `std.sys.Stdio.Capture` stdout bytes as UTF-8 text without draining.

</div>

<div class="ref-item" id="std-sys-Stdio-Full"><a class="ref-name" href="#std-sys-Stdio-Full">std.sys.Stdio.Full</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L71" target="_blank" rel="noopener" title="std.sys.Stdio.Full on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub layer std.sys.Stdio.Full: std.sys.Stdio
```

A `std.sys.Stdio` whose stdout writes fail with the disk-full errno (`ENOSPC`, reported as
`IoKind.Other { code: 28 }`) while standard error still works: the layer that proves a
caller reports a full output instead of retrying or crashing. Reads are end of input and no
descriptor is a terminal.

<div class="ref-item" id="std-sys-Stdio-Null"><a class="ref-name" href="#std-sys-Stdio-Null">std.sys.Stdio.Null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L12" target="_blank" rel="noopener" title="std.sys.Stdio.Null on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub layer std.sys.Stdio.Null: std.sys.Stdio
```

The `std.sys.Stdio` a command sees when its output is not what a test checks: every read is
end of input, every write is discarded, and no descriptor is a terminal.

<div class="ref-item" id="std-sys-TlsRoots-Empty"><a class="ref-name" href="#std-sys-TlsRoots-Empty">std.sys.TlsRoots.Empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L920" target="_blank" rel="noopener" title="std.sys.TlsRoots.Empty on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub layer std.sys.TlsRoots.Empty: std.sys.TlsRoots
```

A `std.sys.TlsRoots` that answers with zero trust anchors (`RootSource.Der { certs: [] }`):
pure, zero-state, deterministic, and identical on every OS.

<div class="ref-item" id="std-sys-TlsRoots-Test"><a class="ref-name" href="#std-sys-TlsRoots-Test">std.sys.TlsRoots.Test</a><a class="ref-of" href="#of-std-sys-TlsRoots-Test">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L943" target="_blank" rel="noopener" title="std.sys.TlsRoots.Test on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub layer std.sys.TlsRoots.Test: std.sys.TlsRoots, std.sys.TlsRoots.TestControl
```

A `std.sys.TlsRoots` answered from memory: seed PEM bytes, DER certificates, or an `IoError`
via `std.sys.TlsRoots.Test.{set_pem, set_der, set_error}`. Provide `std.sys.TlsRoots.Test`
alone — each `provide` creates fresh empty state (`Der { certs: [] }`) shared by
`std.sys.TlsRoots` and `std.sys.TlsRoots.TestControl`. `std.sys.TlsRoots.Empty` is the
stateless empty root store.

<div class="ref-members" id="of-std-sys-TlsRoots-Test">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-sys-TlsRoots-Test-set_der" data-of="std.sys.TlsRoots.Test"><a class="ref-name" href="#std-sys-TlsRoots-Test-set_der">std.sys.TlsRoots.Test.set_der</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L968" target="_blank" rel="noopener" title="std.sys.TlsRoots.Test.set_der on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.TlsRoots.Test.set_der(certs: Vec<Vec<u8>>) needs { std.sys.TlsRoots.TestControl }
```

Makes the active `std.sys.TlsRoots.Test` return `RootSource.Der` holding a copy of `certs`.

<div class="ref-item" id="std-sys-TlsRoots-Test-set_error" data-of="std.sys.TlsRoots.Test"><a class="ref-name" href="#std-sys-TlsRoots-Test-set_error">std.sys.TlsRoots.Test.set_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L974" target="_blank" rel="noopener" title="std.sys.TlsRoots.Test.set_error on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.TlsRoots.Test.set_error(kind: std.sys.IoKind, path: str) needs { std.sys.TlsRoots.TestControl }
```

Makes the active `std.sys.TlsRoots.Test` fail with `IoError { kind, path }`.

<div class="ref-item" id="std-sys-TlsRoots-Test-set_pem" data-of="std.sys.TlsRoots.Test"><a class="ref-name" href="#std-sys-TlsRoots-Test-set_pem">std.sys.TlsRoots.Test.set_pem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L962" target="_blank" rel="noopener" title="std.sys.TlsRoots.Test.set_pem on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.sys.TlsRoots.Test.set_pem(bytes: [u8]) needs { std.sys.TlsRoots.TestControl }
```

Makes the active `std.sys.TlsRoots.Test` return `RootSource.Pem` holding a copy of `bytes`.

</div>


## Functions

<div class="ref-item" id="std-test-assert_clang_c11"><a class="ref-name" href="#std-test-assert_clang_c11">std.test.assert_clang_c11</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/host_helpers.blood#L92" target="_blank" rel="noopener" title="std.test.assert_clang_c11 on GitHub">std/test/host_helpers.blood ↗</a></div>

```blood sig
pub fn std.test.assert_clang_c11(prefix: str, files: [ClangFile], checks: [str], extra_flags: [str]) needs { std.sys.Fs, std.sys.Env, std.sys.Process } fails { std.sys.IoError, std.sys.Nonzero }
```

Write `files` into a fresh temp directory and assert `clang` accepts every entry in `checks`
under `-std=c11 -Wall -Wextra -Werror -fsyntax-only` plus `extra_flags` (adding `-x c` for `.h`
inputs and `-I <dir>` so consumer `.c` files can include sibling headers).

<div class="ref-item" id="std-test-child_report"><a class="ref-name" href="#std-test-child_report">std.test.child_report</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood#L176" target="_blank" rel="noopener" title="std.test.child_report on GitHub">std/test/trap.blood ↗</a></div>

```blood sig
pub fn std.test.child_report(run: || -> ()) -> (i32, str) needs { std.os.Libc, std.test.TrapChild } fails { std.os.Errno }
```

Runs `run` in a forked child whose stderr is captured on a pipe, then answers the child's wait
status and the text it wrote there. A destructive probe is confined to that child, and a trap
inside it reaches the parent only as `_exit(101)` and its report on stderr.
Fails with `std.os.ENOSYS` without running `run` on non-POSIX targets (Windows and WASM).

<div class="ref-item" id="std-test-expect_clean"><a class="ref-name" href="#std-test-expect_clean">std.test.expect_clean</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood#L300" target="_blank" rel="noopener" title="std.test.expect_clean on GitHub">std/test/trap.blood ↗</a></div>

```blood sig
pub fn std.test.expect_clean(run: || -> ()) needs { std.test.TrapChild, std.test.Asserts }
```

`run` must finish on its own: exit `0` with no trap report.
Supplies `std.os.Libc` internally for the stderr pipe and reports harness `std.os.Errno` via
`std.test.fail_msg` instead of propagating. Calls `std.test.skip` on non-POSIX targets
(Windows and WASM; compiled WASM has no skip hook and fails closed) instead of passing without
running `run`.

<div class="ref-item" id="std-test-expect_exit"><a class="ref-name" href="#std-test-expect_exit">std.test.expect_exit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood#L289" target="_blank" rel="noopener" title="std.test.expect_exit on GitHub">std/test/trap.blood ↗</a></div>

```blood sig
pub fn std.test.expect_exit(want: i32, run: || -> ()) needs { std.test.TrapChild, std.test.Asserts }
```

`run` must exit with `want`, whatever it printed.
Supplies `std.os.Libc` internally for the stderr pipe and reports harness `std.os.Errno` via
`std.test.fail_msg` instead of propagating. Calls `std.test.skip` on non-POSIX targets
(Windows and WASM; compiled WASM has no skip hook and fails closed) instead of passing without
running `run`.

<div class="ref-item" id="std-test-expect_trap"><a class="ref-name" href="#std-test-expect_trap">std.test.expect_trap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood#L252" target="_blank" rel="noopener" title="std.test.expect_trap on GitHub">std/test/trap.blood ↗</a></div>

```blood sig
pub fn std.test.expect_trap(run: || -> ()) needs { std.test.TrapChild, std.test.Asserts }
```

`run` must die through a runtime trap: exit `101` with the runtime's `blood trap:` report.
Supplies `std.os.Libc` internally for the stderr pipe and reports harness `std.os.Errno` via
`std.test.fail_msg` instead of propagating. Calls `std.test.skip` on non-POSIX targets
(Windows and WASM; compiled WASM has no skip hook and fails closed) instead of passing without
running `run`.

<div class="ref-item" id="std-test-expect_trap_kind"><a class="ref-name" href="#std-test-expect_trap_kind">std.test.expect_trap_kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood#L276" target="_blank" rel="noopener" title="std.test.expect_trap_kind on GitHub">std/test/trap.blood ↗</a></div>

```blood sig
pub fn std.test.expect_trap_kind(kind: TrapKind, run: || -> ()) needs { std.test.TrapChild, std.test.Asserts }
```

`run` must die through a runtime trap of `kind`: exit `101` with a `blood trap: <label>` report.
Supplies `std.os.Libc` internally for the stderr pipe and reports harness `std.os.Errno` via
`std.test.fail_msg` instead of propagating. Calls `std.test.skip` on non-POSIX targets
(Windows and WASM; compiled WASM has no skip hook and fails closed) instead of passing without
running `run`.

<div class="ref-item" id="std-test-expect_trap_msg"><a class="ref-name" href="#std-test-expect_trap_msg">std.test.expect_trap_msg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood#L264" target="_blank" rel="noopener" title="std.test.expect_trap_msg on GitHub">std/test/trap.blood ↗</a></div>

```blood sig
pub fn std.test.expect_trap_msg(needle: str, run: || -> ()) needs { std.test.TrapChild, std.test.Asserts }
```

`run` must die through a runtime trap whose report names `needle`.
Supplies `std.os.Libc` internally for the stderr pipe and reports harness `std.os.Errno` via
`std.test.fail_msg` instead of propagating. Calls `std.test.skip` on non-POSIX targets
(Windows and WASM; compiled WASM has no skip hook and fails closed) instead of passing without
running `run`.

<div class="ref-item" id="std-test-find_clang"><a class="ref-name" href="#std-test-find_clang">std.test.find_clang</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/host_helpers.blood#L82" target="_blank" rel="noopener" title="std.test.find_clang on GitHub">std/test/host_helpers.blood ↗</a></div>

```blood sig
pub fn std.test.find_clang() -> str needs { std.sys.Env, std.sys.Fs }
```

Locates `clang` on the current host: `BLOOD_CC` -> `clang` on `PATH` -> standard Windows LLVM &
Visual Studio `VC\Tools\Llvm\{x64,ARM64}\bin\clang.exe` -> `"clang"`/`"clang.exe"`.

<div class="ref-item" id="std-test-find_clang_in"><a class="ref-name" href="#std-test-find_clang_in">std.test.find_clang_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/host_helpers.blood#L49" target="_blank" rel="noopener" title="std.test.find_clang_in on GitHub">std/test/host_helpers.blood ↗</a></div>

```blood sig
pub fn std.test.find_clang_in(flavor: std.path.PathFlavor) -> str needs { std.sys.Env, std.sys.Fs }
```

Resolves `clang` under `flavor`: `BLOOD_CC` -> `std.sys.which_for(flavor, "clang", .BinaryOnly)`
-> standard Windows LLVM & Visual Studio `VC\Tools\Llvm\{x64,ARM64}\bin\clang.exe` ->
`"clang"`/`"clang.exe"`.

<div class="ref-item" id="std-test-make_dir_link"><a class="ref-name" href="#std-test-make_dir_link">std.test.make_dir_link</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/host_helpers.blood#L217" target="_blank" rel="noopener" title="std.test.make_dir_link on GitHub">std/test/host_helpers.blood ↗</a></div>

```blood sig
pub fn std.test.make_dir_link(link_path: str, target: str) needs { std.sys.Env, std.sys.Process } fails { std.sys.IoError }
```

Creates a directory link at `link_path` pointing to `target` (`ln -s` on POSIX, unprivileged
`cmd.exe /d /s /c mklink /J` NTFS junction on Windows).

<div class="ref-item" id="std-test-make_dir_link_in"><a class="ref-name" href="#std-test-make_dir_link_in">std.test.make_dir_link_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/host_helpers.blood#L207" target="_blank" rel="noopener" title="std.test.make_dir_link_in on GitHub">std/test/host_helpers.blood ↗</a></div>

```blood sig
pub fn std.test.make_dir_link_in(flavor: std.path.PathFlavor, link_path: str, target: str) needs { std.sys.Env, std.sys.Process } fails { std.sys.IoError }
```

Creates a directory link at `link_path` pointing to `target` using `flavor` (`ln -s` on POSIX,
unprivileged NTFS junction `cmd.exe /d /s /c mklink /J` on Windows).

<div class="ref-item" id="std-test-run_child"><a class="ref-name" href="#std-test-run_child">std.test.run_child</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood#L310" target="_blank" rel="noopener" title="std.test.run_child on GitHub">std/test/trap.blood ↗</a></div>

```blood sig
pub fn std.test.run_child(run: || -> ()) -> i32 needs { std.test.TrapChild } fails { std.os.Errno }
```

Runs `run` in a forked child with a five-second alarm and answers its raw wait status, without
capturing stderr: a page-fault check reads the signal bits itself.
Fails with `std.os.ENOSYS` without running `run` on non-POSIX targets (Windows and WASM).

<div class="ref-item" id="std-test-tmp_base_in"><a class="ref-name" href="#std-test-tmp_base_in">std.test.tmp_base_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/temp_dir.blood#L58" target="_blank" rel="noopener" title="std.test.tmp_base_in on GitHub">std/test/temp_dir.blood ↗</a></div>

```blood sig
pub fn std.test.tmp_base_in(flavor: std.path.PathFlavor) -> str needs { std.sys.Env }
```

Reads the preferred temp directory environment variable under `flavor`, delegating to
[`std.sys.temp_dir_for`](std-sys.html#std-sys-temp_dir_for): `TMPDIR` -> `"/tmp"` on POSIX; [`std.path.WIN_TEMP_VARS`](std-path.html#std-path-WIN_TEMP_VARS) (`TEMP`,
`TMP`, `TMPDIR`) -> `%SystemRoot%\Temp` (defaulting `SystemRoot` to `"C:\\Windows"`) on Windows,
skipping unset or empty values and trimming trailing non-root separators.

<div class="ref-item" id="std-test-tmp_root"><a class="ref-name" href="#std-test-tmp_root">std.test.tmp_root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/temp_dir.blood#L86" target="_blank" rel="noopener" title="std.test.tmp_root on GitHub">std/test/temp_dir.blood ↗</a></div>

```blood sig
pub fn std.test.tmp_root() -> str needs { std.sys.Env, std.sys.Fs } fails { std.sys.IoError }
```

The directory `TMPDIR` (POSIX) or `TEMP`/`TMP`/`TMPDIR`/`%SystemRoot%\Temp` (Windows) names, canonical and checked
to be an existing directory. A test provides `std.sys.Env.Test` to keep it in memory.

<div class="ref-item" id="std-test-try_make_file_link"><a class="ref-name" href="#std-test-try_make_file_link">std.test.try_make_file_link</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/host_helpers.blood#L238" target="_blank" rel="noopener" title="std.test.try_make_file_link on GitHub">std/test/host_helpers.blood ↗</a></div>

```blood sig
pub fn std.test.try_make_file_link(link_path: str, target: str) -> bool needs { std.sys.Env, std.sys.Process } fails { std.sys.IoError }
```

Creates a file symlink at `link_path` pointing to `target` (`ln -s` on POSIX, `mklink` on
Windows). Returns `true` when created, or `false` cleanly on Windows if `ERROR_PRIVILEGE_NOT_HELD`.

<div class="ref-item" id="std-test-try_make_file_link_in"><a class="ref-name" href="#std-test-try_make_file_link_in">std.test.try_make_file_link_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/host_helpers.blood#L224" target="_blank" rel="noopener" title="std.test.try_make_file_link_in on GitHub">std/test/host_helpers.blood ↗</a></div>

```blood sig
pub fn std.test.try_make_file_link_in(flavor: std.path.PathFlavor, link_path: str, target: str) -> bool needs { std.sys.Env, std.sys.Process } fails { std.sys.IoError }
```

Creates a file symlink at `link_path` pointing to `target` using `flavor`. Returns `true` when
created, `false` on Windows when `mklink` fails with `ERROR_PRIVILEGE_NOT_HELD`, and fails
`IoError` on any other error.

<div class="ref-item" id="std-test-verify_copy_contract"><a class="ref-name" href="#std-test-verify_copy_contract">std.test.verify_copy_contract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/fs_contract.blood#L55" target="_blank" rel="noopener" title="std.test.verify_copy_contract on GitHub">std/test/fs_contract.blood ↗</a></div>

```blood sig
pub fn std.test.verify_copy_contract(root: str) needs { std.sys.Fs, std.test.Asserts } fails { std.sys.IoError, std.Malformed }
```

`Fs.copy_file` copies empty and multi-chunk files, replaces by default, refuses
`FailIfExists`, a directory at either end, a missing source and a copy onto itself, and leaves
no extra entry behind.

<div class="ref-item" id="std-test-verify_range_lock_contract"><a class="ref-name" href="#std-test-verify_range_lock_contract">std.test.verify_range_lock_contract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/fs_contract.blood#L240" target="_blank" rel="noopener" title="std.test.verify_range_lock_contract on GitHub">std/test/fs_contract.blood ↗</a></div>

```blood sig
pub fn std.test.verify_range_lock_contract(root: str) needs { std.sys.Fs, std.test.Asserts } fails { std.sys.IoError }
```

`Fs.lock` answers `EBADF` for a read-only descriptor's exclusive range, `Invalid` for an empty
or past-`MAX_FILE_LEN` range, keeps a whole-file flock through a range unlock, splits a
partial unlock, and releases a range when its descriptor closes.

<div class="ref-item" id="std-test-verify_write_at_contract"><a class="ref-name" href="#std-test-verify_write_at_contract">std.test.verify_write_at_contract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/fs_contract.blood#L118" target="_blank" rel="noopener" title="std.test.verify_write_at_contract on GitHub">std/test/fs_contract.blood ↗</a></div>

```blood sig
pub fn std.test.verify_write_at_contract(root: str) needs { std.sys.Fs, std.test.Asserts } fails { std.sys.IoError }
```

`Fs.write_at` writes at an offset without moving the cursor, does not extend a file for a
zero-byte write, and rejects a read-only descriptor (`EBADF`), an append descriptor
(`Invalid`) and an offset at or past `MAX_FILE_LEN` (`Invalid`). An empty `Fs.write_all`
likewise preserves file size and cursor when the cursor sits past EOF after `truncate`.

<div class="ref-item" id="std-test-verify_write_atomic_contract"><a class="ref-name" href="#std-test-verify_write_atomic_contract">std.test.verify_write_atomic_contract</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/fs_contract.blood#L102" target="_blank" rel="noopener" title="std.test.verify_write_atomic_contract on GitHub">std/test/fs_contract.blood ↗</a></div>

```blood sig
pub fn std.test.verify_write_atomic_contract(root: str) needs { std.sys.Fs, std.test.Asserts } fails { std.sys.IoError, std.Malformed }
```

`Fs.write_atomic` creates a file, replaces it with shorter and empty contents, and leaves one
entry behind.

<div class="ref-item" id="std-test-wait_status"><a class="ref-name" href="#std-test-wait_status">std.test.wait_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood#L133" target="_blank" rel="noopener" title="std.test.wait_status on GitHub">std/test/trap.blood ↗</a></div>

```blood sig
pub fn std.test.wait_status(pid: i32) -> i32 needs { std.test.TrapChild } fails { std.os.Errno }
```

Waits for `pid` and answers its raw wait status, retrying an interrupted wait.
Fails with `std.os.ENOSYS` on non-POSIX targets (Windows and WASM).

<div class="ref-item" id="std-test-wait_until"><a class="ref-name" href="#std-test-wait_until">std.test.wait_until</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood#L829" target="_blank" rel="noopener" title="std.test.wait_until on GitHub">std/test/layers.blood ↗</a></div>

```blood sig
pub fn std.test.wait_until(timeout: std.time.Duration, poll: std.time.Duration = std.time.millis(1), cond: () -> bool fails E) -> bool needs { std.sys.Clock } fails E
```

Polls `cond` until it returns `true` or `timeout` elapses on `std.sys.Clock`, sleeping up to
`poll` between attempts (default 1 ms).

When `timeout.ns <= 0`, calls `cond` once without sleeping and returns its result. Otherwise
computes a saturating deadline from `std.sys.Clock.now`, clamps a non-positive `poll` to 1 ms,
caps each sleep to the remaining time so it never oversleeps, and re-checks `cond` after the
final sleep before returning `false`. Requires a clock that advances on `sleep`, such as
`std.sys.Clock.Live` or `std.sys.Clock.Test`; a non-advancing clock such as
`std.sys.Clock.Fixed` will not terminate while `cond` stays `false`.

<div class="ref-item" id="std-test-with_temp_dir"><a class="ref-name" href="#std-test-with_temp_dir">std.test.with_temp_dir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/temp_dir.blood#L276" target="_blank" rel="noopener" title="std.test.with_temp_dir on GitHub">std/test/temp_dir.blood ↗</a></div>

```blood sig
pub fn std.test.with_temp_dir<T>(prefix: str, body: |str| -> T from { body } fails E) -> T needs { std.sys.Env, std.sys.Fs } fails { std.sys.IoError, E }
```

Runs `body` on a fresh temporary directory under the resolved temp root, removing it
immediately via `TempDir.close_quiet` on return or `fail` (ignoring cleanup errors), and
returns `body`'s result or forwards `E`. Under `blood test`, the runner's per-test temporary
root (`0700` on POSIX; inherited parent directory ACLs on Windows) also reclaims the directory
if `body` aborts via a failed `assert` or trap.

<div class="ref-item" id="std-test-with_temp_dir_in"><a class="ref-name" href="#std-test-with_temp_dir_in">std.test.with_temp_dir_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/test/temp_dir.blood#L289" target="_blank" rel="noopener" title="std.test.with_temp_dir_in on GitHub">std/test/temp_dir.blood ↗</a></div>

```blood sig
pub fn std.test.with_temp_dir_in<T>(base: str, prefix: str, body: |str| -> T from { body } fails E) -> T needs { std.sys.Fs } fails { std.sys.IoError, E }
```

Runs `body` on a fresh temporary directory under `base`, removing it immediately via
`TempDir.close_quiet` on return or `fail` (ignoring cleanup errors), and returns `body`'s
result or forwards `E`. `base` must already exist; a test provides `std.sys.MemFs` to keep it
in memory. Because a failed `assert` or runtime trap bypasses `defer`, a directory under a
custom `base` outside the test runner's temporary root (`tmp_root`) is only removed on
structured return or `fail`.


## Trait implementations

<p class="ref-impls"><code id="std-test-Eq_for_TrapKind">Eq for std.test.TrapKind</code> <code id="std-test-Show_for_TrapKind">Show for std.test.TrapKind</code></p>


## Files

| File | Items |
|---|---|
| [std/test.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/test.blood) | 1 |
| [std/test/fs_contract.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/test/fs_contract.blood) | 4 |
| [std/test/host_helpers.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/test/host_helpers.blood) | 8 |
| [std/test/layers.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/test/layers.blood) | 64 |
| [std/test/memfs.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/test/memfs.blood) | 24 |
| [std/test/temp_dir.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/test/temp_dir.blood) | 13 |
| [std/test/trap.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/test/trap.blood) | 17 |
