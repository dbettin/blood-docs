---
title: Tools built in Blood
description: bgrep, bjq and the others stand in for tools you already use, such as ripgrep and jq.
---

The Blood team releases five command-line tools written in Blood. None of them uses `unsafe` code or C dependencies. Their source is in the repository's [`apps/`](https://github.com/anomalyco/blood/tree/HEAD/apps) folder (`bawk` is built from `apps/bawk2`).

[blood-lang.org](https://blood-lang.org) published the benchmark numbers and feature lists on this page for earlier versions (bgrep 0.1.7, bfd 0.1.2, and 0.1.1 of the others). Those tool pages and the one-line install scripts no longer load.

The numbers haven't been measured again for the current versions. Release notes are on the [changelog](changelog).

Each tool installs with Homebrew, from the AUR on Arch Linux, or as an archive from Anomaly Releases. Archives exist for these targets:

- `linux-x64` (needs AVX2)
- `linux-x64-baseline` (any x86-64 CPU)
- `linux-arm64`
- `macos-arm64`
- `windows-x64`

Linux builds need glibc 2.34 or newer. To install bgrep, run one of these:

```sh
brew install anomalyco/tap/bgrep
yay -S bgrep-bin
curl -fsSL https://anoma.ly/release/bgrep/cli/stable/linux-x64 | tar -xz
```

For the other tools, put their names in place of `bgrep`. On Windows, download `https://anoma.ly/release/<tool>/cli/stable/windows-x64`, a zip file. `https://anoma.ly/release/<tool>/cli/stable.json` lists the current version and every archive.

| Tool | Replaces | Version |
|---|---|---|
| [`bgrep`](#bgrep) | ripgrep | v0.1.9 |
| [`bfd`](#bfd) | fd | v0.1.5 |
| [`bdu`](#bdu) | du, dust, dua | v0.1.3 |
| [`bjq`](#bjq) | jq | v0.1.2 |
| [`bawk`](#bawk) | awk, mawk, gawk | v0.1.3 |

## bgrep

`bgrep` (`v0.1.9`) is a drop-in replacement for `ripgrep`. Its `-P` regex engine is written in Blood, so it doesn't need PCRE2.

### Install

```sh
brew install anomalyco/tap/bgrep
yay -S bgrep-bin
```

### Benchmarks

These are medians over 2,530 files on an Apple M5 Max, with a warm cache and stdout piped (`bgrep` vs `ripgrep 16.0.0`, unsorted):

| Search | bgrep | ripgrep | Result |
|---|---|---|---|
| literal `fn ` | 21.50 ms | 24.81 ms | 1.15× faster |
| `-l fn` | 19.63 ms | 35.19 ms | 1.79× faster |
| `-c fn` | 20.14 ms | 36.21 ms | 1.80× faster |
| 3-way alternation | 19.14 ms | 24.00 ms | 1.25× faster |
| `--files` | 3.98 ms | 7.91 ms | 1.99× faster |

On the same tree, `-P` against `rg -P` (PCRE2 JIT) was 1.56× faster on a lookbehind, 1.35× faster on a lookahead and 39.7× faster on a backreference. `-z` over `.gz`/`.zst` decompresses in-process and runs 3.26× faster than `rg -z`. The stripped macOS arm64 binary is 2.45 MB, against 4.57 MB for ripgrep.

### Verify

```sh
bgrep --sort path 'fn [a-z_]+\(' . | shasum -a 256
rg    --sort path 'fn [a-z_]+\(' . | shasum -a 256
hyperfine --warmup 3 --shell=default 'bgrep "fn " . | wc -c' 'rg "fn " . | wc -c'
```

### Limits

- `-z` reads `.gz` and `.zst` in pure Blood. It doesn't support `.bz2`, `.xz` or `.lz4` yet.
- Supported encodings are UTF-8, UTF-16, Latin-1/CP1252, ASCII and Unicode 16.0. Legacy CJK codepages aren't supported.
- `-P` has no PCRE2 recursion/subroutines, conditionals or verbs. `--pre`, `--generate` and `--debug`/`--trace` aren't implemented yet.
- Linux builds need glibc 2.34+. There are no builds for musl/Alpine or Intel macOS.

## bfd

`bfd` (`v0.1.5`) is a drop-in replacement for `fd`.

### Install

```sh
brew install anomalyco/tap/bfd
yay -S bfd-bin
```

### Benchmarks

- On 8 cores and 373,809 files, `bfd` was 1.55 to 2.40× faster than `fd 10.5.2` (62.27 ms vs 149.71 ms with default options) and used under a third of its memory.
- Single-threaded (`bfd -j 1` vs `fd -j 1` on 296,111 files, with SHA-256 identical sorted output), it was 1.52 to 2.10× faster: 260 ms vs 546 ms by default, 251 ms vs 510 ms with `-u`, 239 ms vs 382 ms with `-e jpg` and 240 ms vs 366 ms with `-t l`.
- The stripped binary is 1.44 MiB on macOS arm64 and 1.66 MiB on Linux x86_64. `fd 10.5.2`'s is 3.99 MiB, 2.40× bigger.

### Verify

```sh
bfd -H -I '' . | LC_ALL=C sort | shasum -a 256
fd  -H -I '' . | LC_ALL=C sort | shasum -a 256
hyperfine --warmup 3 'bfd "" . > /dev/null' 'fd "" . > /dev/null'
```

### Features & Limits

- It supports all 9 `-t` types (`f`, `d`, `l`, `x`, `e`, `s`, `p`, `b`, `c`), `-e`, `-d`/`--min-depth`/`--exact-depth`, `.fdignore`/`.ignore`/`.gitignore`, `--tracked`, `-S`, `--changed-within`/`--changed-before`, `-x`/`-X`, `-p`, `-F`, `-g`, `-0`, `-a`.
- It has no `-o`/`--owner` filter, and `-i`/smart case folds ASCII only.
- `-x` runs child commands one after another with piped output.
- `-c` highlights matched substrings instead of using `LS_COLORS`.
- Paths deeper than 256 levels warn and stop. Linux needs glibc 2.34+.

## bdu

`bdu` (`v0.1.3`) shows what's using your disk space.

### Install

```sh
brew install anomalyco/tap/bdu
yay -S bdu-bin
```

### Benchmarks

- On Linux (373,787 files, warm cache), `bdu` took 125.3 ms, 7.16× faster than GNU `du` (897.3 ms) and 2.50× faster than `dust` (313.6 ms). `bdu` used 8.94 MiB RSS, 12.6× less RAM than `dust`'s 113.11 MiB.
- On macOS (141,620 files, warm cache) it took 167 ms, 3.7× faster than `/usr/bin/du`, with byte-exact totals.
- The stripped binary is 1.43 MB on macOS arm64 and 1.60 MB on Linux x86_64.

### Verify

```sh
bdu --json . | jq .total_bytes
du -sk . | awk '{print $1 * 1024}'
hyperfine --warmup 3 'bdu --no-tui . > /dev/null' 'du -sk . > /dev/null'
```

### Features & Limits

- On a TTY it opens an interactive streaming TUI. For scripts it has `--top`, `--json`, `--by-ext`, `--flat`, `--tree`, `-d`, `--min-bytes`, `-a`/`--apparent`, `--paths-only`, `-0`, `-E`, `--exclude-caches`, `--exclude-kernfs`, `-x`, `ncdu` v1 `-o`/`-f`.
- It counts hard links with order-independent LCA (lowest common ancestor) deduplication, so totals match `du` to the byte. Linux needs glibc 2.34+.

## bjq

`bjq` (`v0.1.2`) is a streaming JSON query tool.

### Install

```sh
brew install anomalyco/tap/bjq
yay -S bjq-bin
```

### Benchmarks

- On a 22.7 MB NDJSON file with 150k records, `bjq` was 13 to 30× faster than `jq 1.8.2`. It ran `group_by` 3.9× faster and `|=` 2.4× faster. On `-s length` it used 108× less RAM (2.67 MiB vs 284 to 293 MiB).
- The binary is self-contained safe Blood, regex engine included (also pure Blood). Stripped, it's 2.07 MB on macOS arm64.

### Verify

```sh
bjq -c 'select(.status >= 400) | {id: .user.id, path, ms}' access.ndjson | shasum -a 256
jq  -c 'select(.status >= 400) | {id: .user.id, path, ms}' access.ndjson | shasum -a 256
```

### Features & Limits

- It supports `as $x`, `reduce`, `foreach`, `def`, `= |= += -= *= /= //=`, `del`, `walk`, `@csv/@tsv/@json/@text/@base64/@uri/@html`, pure-Blood regex (`test`, `match`, `capture`, `sub`, `gsub`, `scan`), `group_by`, `sort_by`, `unique_by`, `transpose`, `combinations`, `-c -r --raw-output0 -j -S -s -R -n -e -M --unbuffered -f --arg --argjson --slurpfile --rawfile --args --jsonargs`.
- It has no `paths`/`leaf_paths`/`getpath`/`setpath`, `input`/`inputs`, `env`/`$ENV`, `label`/`break` or `builtins`, and no `--stream`, `--seq`, `--tab`, `--indent`, `-a` or `-C`.
- Input must be strict RFC 8259 UTF-8. Queries nest to 64 levels and 512 containers. Linux needs glibc 2.34+.

## bawk

`bawk` (`v0.1.3`) is a POSIX `awk`, built from [`apps/bawk2`](https://github.com/anomalyco/blood/tree/HEAD/apps/bawk2). It compiles awk programs to typed register bytecode and matches extended regular expressions (EREs) with `pkg/regex`.

### Install

```sh
brew install anomalyco/tap/bawk
yay -S bawk-bin
```

### Benchmarks

- It was fastest on all 18 SHA-verified workloads against `mawk` and `gawk`. On `sum column` over a 269.7 MB log it was 5.9× faster than `mawk`, and on `gsub` it was up to 87× faster than One True AWK.
- The binary is self-contained pure Blood with a built-in lazy DFA regex engine. It's 1.36 MB on macOS arm64 and 1.60 MB on Linux x86_64, and uses about 3.51 MiB RSS on sum column (a 1 MiB initial slab plus large streaming I/O buffers).

### Verify

```sh
bawk -F, '{ s += $3 } END { print s }' data.csv | shasum -a 256
mawk -F, '{ s += $3 } END { print s }' data.csv | shasum -a 256
```

### Features & Limits

- It has the full POSIX awk grammar: `-F`, `-v`, `-f`, `--posix`, `-safe`, `BEGIN`/`END`, ranges, user functions, associative arrays, `getline`, `printf`, regex `RS`/`FS`, `match`/`sub`/`gsub`.
- It has no `--csv` and none of the GNU-only extensions (`RT`, `PROCINFO`, `asort`, `gensub`, `FPAT`, `BEGINFILE`/`ENDFILE`).
- It runs on one thread, and field indices stop at 1,048,576.
- `-safe` blocks writes/pipes/`system()` but doesn't sandbox reads. Linux needs glibc 2.34+.

## More apps in the repository

The repository's [`apps/`](https://github.com/anomalyco/blood/tree/HEAD/apps) folder holds 19 more apps besides the five above. Six of them are released like the five, with Homebrew formulas and archives: `bcsv`, `bdiff`, `blood-tools`, `bpm` (no Windows build), `bsort` and `btoml`. To build one of the others, clone the repository and run `blood build <entry> -o <name>`, with the entry point from the app's `package.blood`.

| App | What it is |
|---|---|
| [`bbat`](https://github.com/anomalyco/blood/tree/HEAD/apps/bbat) | Syntax-highlighting `cat` clone with git change marks |
| [`bbench`](https://github.com/anomalyco/blood/tree/HEAD/apps/bbench) | CLI and systems benchmarking tool |
| [`bcsv`](https://github.com/anomalyco/blood/tree/HEAD/apps/bcsv) | RFC 4180 CSV/TSV counter, filter, selector, stats, and converter |
| [`bdev`](https://github.com/anomalyco/blood/tree/HEAD/apps/bdev) | Repository developer utility (self-hosting verification and checks) |
| [`bdiff`](https://github.com/anomalyco/blood/tree/HEAD/apps/bdiff) | Diff and unified-patch tool (normal, unified, context, side-by-side, `--apply`) |
| [`bfzf`](https://github.com/anomalyco/blood/tree/HEAD/apps/bfzf) | Non-interactive stdin-to-stdout fuzzy filter |
| [`bhash`](https://github.com/anomalyco/blood/tree/HEAD/apps/bhash) | Streaming BLAKE3 and SHA-256 checksum printer and verifier |
| [`blood-loc`](https://github.com/anomalyco/blood/tree/HEAD/apps/blood-loc) | Code line counter with language breakdown and JSON output |
| [`blood-sd`](https://github.com/anomalyco/blood/tree/HEAD/apps/blood-sd) | Find-and-replace CLI over stdin or files (atomic in-place rename) |
| [`blood-tools`](https://github.com/anomalyco/blood/tree/HEAD/apps/blood-tools) | Installs shims so `rg`, `fd`, `du` and the other standard names run the Blood tools |
| [`bmd`](https://github.com/anomalyco/blood/tree/HEAD/apps/bmd) | Markdown renderer for terminal ANSI or semantic HTML5 |
| [`bpm`](https://github.com/anomalyco/blood/tree/HEAD/apps/bpm) | Process list viewer |
| [`bproto`](https://github.com/anomalyco/blood/tree/HEAD/apps/bproto) | Protobuf v3 schema binding generator (`.pb.blood`) |
| [`bsed`](https://github.com/anomalyco/blood/tree/HEAD/apps/bsed) | POSIX and GNU `sed` stream editor |
| [`bsort`](https://github.com/anomalyco/blood/tree/HEAD/apps/bsort) | C-locale text and binary record sorter |
| [`bsqlite`](https://github.com/anomalyco/blood/tree/HEAD/apps/bsqlite) | SQL script runner for SQLite `.db` files (with `-wal`) |
| [`bterm`](https://github.com/anomalyco/blood/tree/HEAD/apps/bterm) | Standalone interactive terminal application built on `pkg/ui/terminal` |
| [`btoml`](https://github.com/anomalyco/blood/tree/HEAD/apps/btoml) | Comment-preserving TOML 1.1/1.0 query, edit, and formatter |
| [`bwc`](https://github.com/anomalyco/blood/tree/HEAD/apps/bwc) | Streaming `wc` (lines, words, bytes, UTF-8 chars, max line length) |

## Smaller tools in the repository

These have no releases, so build them from a checkout of the Blood repository.

| Tool | What it does |
|---|---|
| [`blood-swift`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/tools/blood-swift) | Generates a Swift 6 package from a Blood package's C exports |

## Larger examples

These are complete programs, each with its own README and build steps.

| Example | What it shows |
|---|---|
| [`examples/c-library`](https://github.com/anomalyco/blood/tree/HEAD/examples/c-library) | Calling a small C library, with a callback from C into Blood |
| [`examples/c-host`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/examples/c-host) | The other direction: a C program that links a Blood static library and calls it from four threads, with a callback and a trap check |
| [`examples/easyracer`](https://github.com/anomalyco/blood/tree/HEAD/examples/easyracer) | All 15 [EasyRacer](https://github.com/jamesward/easyracer) structured-concurrency scenarios |
| [`examples/llm-gateway`](https://github.com/anomalyco/blood/tree/HEAD/examples/llm-gateway) | A streaming LLM reverse proxy on `pkg/http`, with a 1,024-stream self-test |
| [`bench/everyday/todobackend`](https://github.com/anomalyco/blood/tree/HEAD/bench/everyday/todobackend) | A Todo-Backend REST API with HTMX fragments, on `http.App` and SQLite |
| [`bench/everyday/etl`](https://github.com/anomalyco/blood/tree/HEAD/bench/everyday/etl) | Paginated HTTP fetch with retries, streaming CSV, a SQLite load and atomic outputs |
| [`bench/everyday/webhook-hub`](https://github.com/anomalyco/blood/tree/HEAD/bench/everyday/webhook-hub) | HMAC-signed webhook intake, an idempotent SQLite queue and signed delivery |
