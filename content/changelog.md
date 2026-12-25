---
title: Tools changelog
description: bgrep, bfd, bdu, bjq and bawk have their own version numbers, separate from the compiler's.
---

These are the release notes for the [tools built in Blood](tools), copied from [blood-lang.org](https://blood-lang.org), and most releases link their SHA-256 checksums. Changes to the compiler itself are in the [Blood repository's history](https://github.com/anomalyco/blood/commits/HEAD).

## bgrep v0.1.7 (2026-12-11) [latest]

Fixed a Windows Unicode crash. Gzip search (-z) runs up to 1.4x faster than rg -z.

- **fixed:** Fixed a Windows crash (`std.text.push_byte`, exit 101) on Unicode paths, `--path-separator` rewrites, non-ASCII `-E` values and ignore rules.
- **faster:** `-z` uses slice-by-8 CRC32, 4-byte refills and fused inflate for gzip (up to 1.4× faster than `rg -z`).

Checksums: https://blood-lang.org/releases/bgrep/v0.1.7/SHA256SUMS.txt

## bgrep v0.1.6 (2026-12-11)

O(1) streaming for -z/--json/--vimgrep, Unicode 16.0 and 4.4-5.0x faster -f searches.

- **faster:** -z streams 64 KiB chunks in O(1) memory and rejects FIFOs.
- **added:** Unicode 16.0.0: 67 binary properties, 124 names and aliases, exact scx extensions.
- **faster:** -f runs 4.4-5.0x faster with 50k patterns. --vimgrep, --null-data and --json use O(1) memory.
- **added:** PCRE2 parity (50k nested parens refused in 3.7 ms, -99, [a&&b], g{name}, -P B), --no-ignore-* scopes, --one-file-system, and --sort created/accessed.

Checksums: https://blood-lang.org/releases/bgrep/v0.1.6/SHA256SUMS.txt

## bfd v0.1.2 (2026-12-11) [latest]

Fixed raw-byte handling in --changed-* and -x/-X. Added parallel -x, -L loop detection and Windows paths beyond MAX_PATH. Tests: 431/431 + 140/140 with poisoning.


Checksums: https://blood-lang.org/releases/bfd/v0.1.2/SHA256SUMS.txt

## bdu v0.1.1 (2026-12-11) [latest]

Parallel stat: 0.92s on 1M files (11.7x faster than dua, 4x faster than dust). Fixed TUI safety, -f /dev/zero, -h and --by-ext (#245/#246/#259/#260).


Checksums: https://blood-lang.org/releases/bdu/v0.1.1/SHA256SUMS.txt

## bdu v0.1.0 (2026-12-11)

Disk usage: 7.16x faster than GNU du and 2.50x faster than dust.

- **faster:** Linux, 373,787 files: 125 ms (7.16x faster than GNU du, 2.50x faster than dust). Peak RSS: 8.94 MiB (12.6x less than dust).
- **added:** TUI, --json, --by-ext, --flat, --tree, --paths-only and ncdu v1 import/export.
- **packaging:** 5 targets (1.36 MB macOS arm64 / 1.51 MB Linux x86_64).

## bjq v0.1.1 (2026-12-11) [latest]

O(n) reduce and lazy streaming. EPIPE exit: 8s -> 7ms. Fixed ? pipes, //, limit, test("a$"), implode surrogate pairs and --slurpfile BOM handling.


Checksums: https://blood-lang.org/releases/bjq/v0.1.1/SHA256SUMS.txt

## bjq v0.1.0 (2026-12-11)

Streaming JSON queries: 13-30x faster than jq on NDJSON.

- **faster:** Vs jq 1.8.2: 13-30x faster on 22.7 MB NDJSON, 3.9x faster group_by, 2.4x faster |=, 108x less RAM on -s length.
- **added:** Added as $x, reduce, foreach, def, = |= +=, del, walk, @csv, @tsv, @base64, @uri, @html, -R, --slurpfile and regex functions (test, match, capture, sub, gsub, scan).
- **packaging:** 5 targets (1.83 MB macOS arm64, 0 unsafe, 0 C).

## bawk v0.1.1 (2026-12-11) [latest]

Fixed stack overflow in nested programs (#255), a -safe escape (#269) and POSIX compatibility bugs (#270).


Checksums: https://blood-lang.org/releases/bawk/v0.1.1/SHA256SUMS.txt

## bawk v0.1.0 (2026-12-11)

POSIX awk: faster than mawk and gawk on 18/18 SHA-verified workloads.

- **faster:** SIMD field scanning. Column sum: 5.9x faster than mawk.
- **added:** POSIX grammar, lazy DFA, associative arrays, --posix and -safe. Passed 246/246 One True AWK tests.
- **packaging:** 5 targets (1.32 MB macOS arm64 / 1.51 MB Linux x86_64, 0 unsafe, 0 C).

## bgrep v0.1.5 (2026-12-10)

Windows support and in-process -z decompression.

- **added:** Windows x86_64 PE32+ (0 MinGW or POSIX DLLs). PowerShell verifies SHA-256.
- **added:** Homebrew: brew install anomalyco/tap/bgrep. curl and PowerShell use /releases/bgrep/latest.
- **faster:** -z reads .gz and .zst in process, 3.26x faster than ripgrep 16.0.0.
- **faster:** Vs ripgrep 16.0.0: 1.15-1.99x faster on repos, 1.35-39.7x faster with -P. Stripped binary: 2.45 MB (1.87x smaller).
- **packaging:** 5 targets: macOS arm64, Linux x86_64 v3 and baseline, Linux arm64, Windows x86_64. Includes SHA256SUMS.txt and latest.json.

Checksums: https://blood-lang.org/releases/bgrep/v0.1.5/SHA256SUMS.txt

## bfd v0.1.0 (2026-12-10)

Parallel fd-compatible search in Blood.

- **faster:** 373,809 files: 1.55-2.40x faster than fd 10.5.2 with under a third of the RAM.
- **added:** Sorted hashes match fd for gitignore, .fdignore, extension, size, mtime and regex filters.
- **packaging:** macOS arm64, Linux x86_64 (v3 + baseline), Linux arm64 and Windows x86_64.
