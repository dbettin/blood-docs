---
title: Tools changelog
description: bgrep, bfd, bdu, bjq and bawk have their own version numbers, separate from the compiler's.
---

These are the main changes in each release of the [tools built in Blood](tools). The older notes are copied from blood-lang.org because that site no longer publishes them. Compiler changes are on the [changelog](changes).

The newest notes are shortened from each tool's own changelog:

<div class="ed-cards next-cards">
<a class="ed-card off-site" href="https://github.com/anomalyco/blood/blob/v{{VERSION}}/apps/bgrep/CHANGELOG.md"><b>bgrep</b><p>The full changelog of the ripgrep replacement.</p></a>
<a class="ed-card off-site" href="https://github.com/anomalyco/blood/blob/v{{VERSION}}/apps/bfd/CHANGELOG.md"><b>bfd</b><p>The full changelog of the fd replacement.</p></a>
<a class="ed-card off-site" href="https://github.com/anomalyco/blood/blob/v{{VERSION}}/apps/bdu/CHANGELOG.md"><b>bdu</b><p>The full changelog of the du replacement.</p></a>
<a class="ed-card off-site" href="https://github.com/anomalyco/blood/blob/v{{VERSION}}/apps/bjq/CHANGELOG.md"><b>bjq</b><p>The full changelog of the jq replacement.</p></a>
<a class="ed-card off-site" href="https://github.com/anomalyco/blood/blob/v{{VERSION}}/apps/bawk2/CHANGELOG.md"><b>bawk</b><p>The full changelog of the awk replacement, kept in <code>apps/bawk2</code>.</p></a>
</div>

## bgrep v0.1.9 (2026-12-15)

- bgrep no longer hangs on ignore files that are named pipes or endless devices like `/dev/zero`. It skips them.
- When its output pipe closes, it exits quietly like GNU grep. If `SIGPIPE` is ignored, it reports the write error instead.
- Searches for plain text are faster, and so is sorted output.

## bfd v0.1.5 (2026-12-15)

- bfd skips ignore files that are named pipes or endless devices.
- `--owner` finds local macOS accounts that aren't in `/etc/passwd`.
- `-j 0` uses at most 8 workers on macOS.

## bdu v0.1.3 (2026-12-15)

- bdu behaves more like GNU du: `--si` works with `-s`, a negative `-t` works, and `-s` with `-d` is refused.
- Scanning several paths at once no longer counts a file twice.
- A missing path or a failed write exits 1. Only a bad command line exits 2.

## bawk v0.1.3 (2026-12-15)

- When a signal killed the command, `system()` and closing a pipe return 256 plus the signal number.
- Loops and field access are faster. So is `gsub` with character classes.

## bfd v0.1.3 (2026-12-11)

This release adds the rest of fd 10.5.2's options, including `--search-path`, `--format`, `--owner`, `--ignore-file`, `--batch-size` and `--hyperlink`. A broken `--exclude` pattern now exits 2.

## bgrep v0.1.7 (2026-12-11)

- bgrep no longer crashes on Windows (`std.text.push_byte`, exit 101) on Unicode paths, `--path-separator` rewrites, non-ASCII `-E` values and ignore rules.
- For gzip, `-z` uses slice-by-8 CRC32, 4-byte refills and fused inflate. It's up to 1.4× faster than `rg -z`.

## bgrep v0.1.6 (2026-12-11)

- -z streams 64 KiB chunks in O(1) memory and rejects FIFOs. --vimgrep, --null-data and --json also use O(1) memory.
- Unicode support is now 16.0.0, with 67 binary properties, 124 names and aliases, and exact scx extensions.
- With 50k patterns, -f runs 4.4-5.0x faster.
- bgrep adds PCRE2 parity (50k nested parens refused in 3.7 ms, -99, [a&&b], g{name}, -P B), --no-ignore-* scopes, --one-file-system, and --sort created/accessed.

## bfd v0.1.2 (2026-12-11)

Raw-byte handling in --changed-* and -x/-X is fixed. bfd adds parallel -x, -L loop detection and Windows paths beyond MAX_PATH. Tests pass 431/431, and 140/140 with poisoning.

## bdu v0.1.1 (2026-12-11)

stat now runs in parallel: 0.92s on 1M files (11.7x faster than dua, 4x faster than dust). Fixes cover TUI safety, -f /dev/zero, -h and --by-ext (#245/#246/#259/#260).

## bdu v0.1.0 (2026-12-11)

bdu measures disk usage 7.16x faster than GNU du and 2.50x faster than dust.

- On Linux with 373,787 files it takes 125 ms (7.16x faster than GNU du, 2.50x faster than dust). Peak RSS is 8.94 MiB, 12.6x less than dust.
- It has a TUI, --json, --by-ext, --flat, --tree, --paths-only and ncdu v1 import/export.
- It ships for 5 targets (1.36 MB macOS arm64 / 1.51 MB Linux x86_64).

## bjq v0.1.1 (2026-12-11)

reduce is now O(n) and streaming is lazy. Exiting on EPIPE dropped from 8s to 7ms. This release also fixes ? pipes, //, limit, test("a$"), implode surrogate pairs and --slurpfile BOM handling.

## bjq v0.1.0 (2026-12-11)

bjq runs streaming JSON queries 13-30x faster than jq on NDJSON.

- Against jq 1.8.2 it's 13-30x faster on 22.7 MB NDJSON, 3.9x faster on group_by and 2.4x faster on |=. It uses 108x less RAM on -s length.
- It supports as $x, reduce, foreach, def, = |= +=, del, walk, @csv, @tsv, @base64, @uri, @html, -R, --slurpfile and regex functions (test, match, capture, sub, gsub, scan).
- It ships for 5 targets (1.83 MB macOS arm64, 0 unsafe, 0 C).

## bawk v0.1.1 (2026-12-11)

This release fixes a stack overflow in nested programs (#255), a -safe escape (#269) and POSIX compatibility bugs (#270).

## bawk v0.1.0 (2026-12-11)

bawk is a POSIX awk. It's faster than mawk and gawk on 18/18 SHA-verified workloads.

- Field scanning uses SIMD. A column sum runs 5.9x faster than mawk.
- It has a POSIX grammar, a lazy DFA, associative arrays, --posix and -safe, and it passed 246/246 One True AWK tests.
- It ships for 5 targets (1.32 MB macOS arm64 / 1.51 MB Linux x86_64, 0 unsafe, 0 C).

## bgrep v0.1.5 (2026-12-10)

bgrep now runs on Windows and decompresses -z input in process.

- The Windows x86_64 build is PE32+ and needs no MinGW or POSIX DLLs. PowerShell verifies SHA-256.
- Install with Homebrew: brew install anomalyco/tap/bgrep. curl and PowerShell use /releases/bgrep/latest.
- -z reads .gz and .zst in process, 3.26x faster than ripgrep 16.0.0.
- Against ripgrep 16.0.0 it's 1.15-1.99x faster on repos and 1.35-39.7x faster with -P. The stripped binary is 2.45 MB (1.87x smaller).
- It ships for 5 targets (macOS arm64, Linux x86_64 v3 and baseline, Linux arm64, Windows x86_64) with SHA256SUMS.txt and latest.json.

## bfd v0.1.0 (2026-12-10)

bfd is a parallel, fd-compatible search tool written in Blood.

- On 373,809 files it's 1.55-2.40x faster than fd 10.5.2, with under a third of the RAM.
- Its sorted hashes match fd for gitignore, .fdignore, extension, size, mtime and regex filters.
- It ships for macOS arm64, Linux x86_64 (v3 + baseline), Linux arm64 and Windows x86_64.
