---
title: Tools built in Blood
description: bgrep, bfd, bdu, bjq and bawk, the command-line tools the Blood team ships, with install commands, benchmarks and known limits.
---

The Blood team ships five everyday command-line tools written in Blood. Each is a drop-in replacement for a tool you probably use, and each is built with no `unsafe` code and no C dependencies. They are the best evidence of what the language can do today on real workloads.

The text and numbers below come from [blood-lang.org](https://blood-lang.org), where each tool has its own page. Every tool installs with Homebrew or a one-line script. Release notes are on the [changelog](changelog.html).

| Tool | Replaces | Version |
|---|---|---|
| [`bgrep`](#bgrep) | ripgrep | v0.1.7 |
| [`bfd`](#bfd) | fd | v0.1.2 |
| [`bdu`](#bdu) | du, dust, dua | v0.1.1 |
| [`bjq`](#bjq) | jq | v0.1.1 |
| [`bawk`](#bawk) | awk, mawk, gawk | v0.1.1 |

## bgrep

`bgrep` (`v0.1.7`) is a drop-in `ripgrep` replacement written end to end in safe Blood: zero `unsafe`, zero C dependencies, zero PCRE2.

### Install

```sh
brew install anomalyco/tap/bgrep
curl -fsSL https://blood-lang.org/install-bgrep.sh | sh
```

Windows (PowerShell): `irm https://blood-lang.org/install-bgrep.ps1 | iex`

### Benchmarks

Apple M5 Max, warm cache, stdout piped, medians over 2,530 files (`bgrep` vs `ripgrep 16.0.0`, unsorted):

| Search | bgrep | ripgrep | Result |
|---|---|---|---|
| literal `fn ` | 21.50 ms | 24.81 ms | 1.15× faster |
| `-l fn` | 19.63 ms | 35.19 ms | 1.79× faster |
| `-c fn` | 20.14 ms | 36.21 ms | 1.80× faster |
| 3-way alternation | 19.14 ms | 24.00 ms | 1.25× faster |
| `--files` | 3.98 ms | 7.91 ms | 1.99× faster |

`-P` on the same tree against `rg -P` (PCRE2 JIT): lookbehind 1.56× faster, lookahead 1.35× faster, backreference 39.7× faster. In-process `-z` over `.gz`/`.zst` runs 3.26× faster than `rg -z`. Stripped macOS arm64 binary is 2.45 MB vs ripgrep's 4.57 MB.

### Verify

```sh
bgrep --sort path 'fn [a-z_]+\(' . | shasum -a 256
rg    --sort path 'fn [a-z_]+\(' . | shasum -a 256
hyperfine --warmup 3 --shell=default 'bgrep "fn " . | wc -c' 'rg "fn " . | wc -c'
```

### Limits

- `-z` covers `.gz` and `.zst` in pure Blood; `.bz2`, `.xz`, and `.lz4` are not supported yet.
- Encodings cover UTF-8, UTF-16, Latin-1/CP1252, ASCII, and Unicode 16.0 (omits legacy CJK codepages).
- `-P` omits PCRE2 recursion/subroutines, conditionals, and verbs; `--pre`, `--generate`, and `--debug`/`--trace` are not implemented yet.
- Linux builds need glibc 2.34+; musl/Alpine and Intel macOS are not supported yet.

## bfd

`bfd` (`v0.1.2`) is a drop-in `fd` replacement written end to end in safe Blood: zero `unsafe`, zero C.

### Install

```sh
brew install anomalyco/tap/bfd
curl -fsSL https://blood-lang.org/install-bfd.sh | sh
```

Windows (PowerShell): `irm https://blood-lang.org/install-bfd.ps1 | iex`

### Benchmarks

- Parallel (8 cores, 373,809 files): **1.55–2.40× faster** than `fd 10.5.2` (62.27 ms vs 149.71 ms default) in under a third of its memory.
- Single-threaded (`bfd -j 1` vs `fd -j 1`, 296,111 files, SHA-256 identical sorted): **1.52–2.10× faster** (260 ms vs 546 ms default, 251 ms vs 510 ms `-u`, 239 ms vs 382 ms `-e jpg`, 240 ms vs 366 ms `-t l`).
- Stripped binary: 1.44 MiB macOS arm64 / 1.66 MiB Linux x86_64 (2.40× smaller than `fd 10.5.2`'s 3.99 MiB).

### Verify

```sh
bfd -H -I '' . | LC_ALL=C sort | shasum -a 256
fd  -H -I '' . | LC_ALL=C sort | shasum -a 256
hyperfine --warmup 3 'bfd "" . > /dev/null' 'fd "" . > /dev/null'
```

### Features & Limits

- Supports all 9 `-t` types (`f`, `d`, `l`, `x`, `e`, `s`, `p`, `b`, `c`), `-e`, `-d`/`--min-depth`/`--exact-depth`, `.fdignore`/`.ignore`/`.gitignore`, `--tracked`, `-S`, `--changed-within`/`--changed-before`, `-x`/`-X`, `-p`, `-F`, `-g`, `-0`, `-a`.
- Limits: no `-o`/`--owner` filter; `-i`/smart case folds ASCII only; `-x` runs child commands sequentially with piped output; `-c` highlights matched substrings rather than `LS_COLORS`; paths deeper than 256 levels warn and stop; Linux needs glibc 2.34+.

## bdu

`bdu` (`v0.1.1`) is a fast disk usage analyzer written in safe Blood: zero `unsafe`, zero C.

### Install

```sh
brew install anomalyco/tap/bdu
curl -fsSL https://blood-lang.org/install-bdu.sh | sh
```

Windows (PowerShell): `irm https://blood-lang.org/install-bdu.ps1 | iex`

### Benchmarks

- Linux (373,787 files, warm): **125.3 ms** vs GNU `du` 897.3 ms (**7.16× faster**) and `dust` 313.6 ms (**2.50× faster**), using **8.94 MiB** RSS (**12.6× less RAM** than `dust`'s 113.11 MiB).
- macOS (141,620 files, warm): **167 ms** (**3.7× faster** than `/usr/bin/du`), byte-exact totals.
- Stripped binary: 1.43 MB macOS arm64 / 1.60 MB Linux x86_64.

### Verify

```sh
bdu --json . | jq .total_bytes
du -sk . | awk '{print $1 * 1024}'
hyperfine --warmup 3 'bdu --no-tui . > /dev/null' 'du -sk . > /dev/null'
```

### Features & Limits

- Interactive streaming TUI on a TTY plus scriptable `--top`, `--json`, `--by-ext`, `--flat`, `--tree`, `-d`, `--min-bytes`, `-a`/`--apparent`, `--paths-only`, `-0`, `-E`, `--exclude-caches`, `--exclude-kernfs`, `-x`, `ncdu` v1 `-o`/`-f`.
- Hardlink accounting uses order-independent LCA deduplication so totals match `du` to the byte; Linux needs glibc 2.34+.

## bjq

`bjq` (`v0.1.1`) is a streaming JSON query tool written in safe Blood: zero `unsafe`, zero C.

### Install

```sh
brew install anomalyco/tap/bjq
curl -fsSL https://blood-lang.org/install-bjq.sh | sh
```

Windows (PowerShell): `irm https://blood-lang.org/install-bjq.ps1 | iex`

### Benchmarks

- 22.7 MB / 150k-record NDJSON: **13–30× faster** than `jq 1.8.2`, **3.9× faster** `group_by`, **2.4× faster** `|=`, and **108× less RAM** on `-s length` (2.67 MiB vs 284–293 MiB).
- Self-contained safe-Blood binary with built-in pure-Blood regex: 2.07 MB stripped on macOS arm64.

### Verify

```sh
bjq -c 'select(.status >= 400) | {id: .user.id, path, ms}' access.ndjson | shasum -a 256
jq  -c 'select(.status >= 400) | {id: .user.id, path, ms}' access.ndjson | shasum -a 256
```

### Features & Limits

- Supports `as $x`, `reduce`, `foreach`, `def`, `= |= += -= *= /= //=`, `del`, `walk`, `@csv/@tsv/@json/@text/@base64/@uri/@html`, pure-Blood regex (`test`, `match`, `capture`, `sub`, `gsub`, `scan`), `group_by`, `sort_by`, `unique_by`, `transpose`, `combinations`, `-c -r --raw-output0 -j -S -s -R -n -e -M --unbuffered -f --arg --argjson --slurpfile --rawfile --args --jsonargs`.
- Limits: no `paths`/`leaf_paths`/`getpath`/`setpath`, `input`/`inputs`, `env`/`$ENV`, `label`/`break`, or `builtins`; no `--stream`, `--seq`, `--tab`, `--indent`, `-a`, or `-C`; strict RFC 8259 UTF-8 input; queries nest to 64 levels and 512 containers; Linux needs glibc 2.34+.

## bawk

`bawk` (`v0.1.1`) is a POSIX `awk` written in safe Blood: zero `unsafe`, zero C.

### Install

```sh
brew install anomalyco/tap/bawk
curl -fsSL https://blood-lang.org/install-bawk.sh | sh
```

Windows (PowerShell): `irm https://blood-lang.org/install-bawk.ps1 | iex`

### Benchmarks

- **Fastest on 18/18 SHA-verified workloads** vs `mawk` and `gawk` (5.9× faster than `mawk` on `sum column` over 269.7 MB log, up to 87× faster than One True AWK on `gsub`).
- Self-contained pure-Blood binary with built-in lazy DFA regex: 1.36 MB macOS arm64 / 1.60 MB Linux x86_64; ~3.51 MiB RSS on sum column (1 MiB initial slab + large streaming I/O buffers).

### Verify

```sh
bawk -F, '{ s += $3 } END { print s }' data.csv | shasum -a 256
mawk -F, '{ s += $3 } END { print s }' data.csv | shasum -a 256
```

### Features & Limits

- Full POSIX awk grammar, `-F`, `-v`, `-f`, `--posix`, `-safe`, `BEGIN`/`END`, ranges, user functions, associative arrays, `getline`, `printf`, regex `RS`/`FS`, `match`/`sub`/`gsub`.
- Limits: no `--csv` or GNU-only extensions (`RT`, `PROCINFO`, `asort`, `gensub`, `FPAT`, `BEGINFILE`/`ENDFILE`); single-threaded; field indices cap at 1,048,576; `-safe` blocks writes/pipes/`system()` but does not sandbox reads; Linux needs glibc 2.34+.

## More apps in the repository

Four of the tools above are built from the repository's [`apps/`](https://github.com/anomalyco/blood/tree/main/apps) folder. It holds 20 more, without prebuilt downloads. Build one from a clone of the repository with `blood build <entry> -o <name>`; each app's `package.blood` names its entry point.

| App | What it is |
|---|---|
| [`bawk2`](https://github.com/anomalyco/blood/tree/main/apps/bawk2) | POSIX awk interpreter with typed register bytecode and `pkg/regex` ERE matching |
| [`bbat`](https://github.com/anomalyco/blood/tree/main/apps/bbat) | Syntax-highlighting `cat` clone with git change marks |
| [`bbench`](https://github.com/anomalyco/blood/tree/main/apps/bbench) | CLI and systems benchmarking tool |
| [`bcsv`](https://github.com/anomalyco/blood/tree/main/apps/bcsv) | RFC 4180 CSV/TSV counter, filter, selector, stats, and converter |
| [`bdev`](https://github.com/anomalyco/blood/tree/main/apps/bdev) | Repository developer utility (self-hosting verification and checks) |
| [`bdiff`](https://github.com/anomalyco/blood/tree/main/apps/bdiff) | Diff and unified-patch tool (normal, unified, context, side-by-side, `--apply`) |
| [`bfzf`](https://github.com/anomalyco/blood/tree/main/apps/bfzf) | Non-interactive stdin-to-stdout fuzzy filter |
| [`bhash`](https://github.com/anomalyco/blood/tree/main/apps/bhash) | Streaming BLAKE3 and SHA-256 checksum printer and verifier |
| [`blood-loc`](https://github.com/anomalyco/blood/tree/main/apps/blood-loc) | Code line counter with language breakdown and JSON output |
| [`blood-sd`](https://github.com/anomalyco/blood/tree/main/apps/blood-sd) | Find-and-replace CLI over stdin or files (atomic in-place rename) |
| [`blood-tools`](https://github.com/anomalyco/blood/tree/main/apps/blood-tools) | Adoption switcher for the Blood CLI suite |
| [`bmd`](https://github.com/anomalyco/blood/tree/main/apps/bmd) | Markdown renderer for terminal ANSI or semantic HTML5 |
| [`bpm`](https://github.com/anomalyco/blood/tree/main/apps/bpm) | Process list viewer |
| [`bproto`](https://github.com/anomalyco/blood/tree/main/apps/bproto) | Protobuf v3 schema binding generator (`.pb.blood`) |
| [`bsed`](https://github.com/anomalyco/blood/tree/main/apps/bsed) | POSIX and GNU `sed` stream editor |
| [`bsort`](https://github.com/anomalyco/blood/tree/main/apps/bsort) | C-locale text and binary record sorter |
| [`bsqlite`](https://github.com/anomalyco/blood/tree/main/apps/bsqlite) | SQL script runner for SQLite `.db` files (with `-wal`) |
| [`bterm`](https://github.com/anomalyco/blood/tree/main/apps/bterm) | Standalone interactive terminal application built on `pkg/ui/terminal` |
| [`btoml`](https://github.com/anomalyco/blood/tree/main/apps/btoml) | Comment-preserving TOML 1.1/1.0 query, edit, and formatter |
| [`bwc`](https://github.com/anomalyco/blood/tree/main/apps/bwc) | Streaming `wc` (lines, words, bytes, UTF-8 chars, max line length) |

## Larger examples

These show how whole programs fit together. Each has its own README with build steps.

| Example | What it shows |
|---|---|
| [`examples/c-library`](https://github.com/anomalyco/blood/tree/main/examples/c-library) | Calling a small C library, with a callback from C into Blood |
| [`examples/easyracer`](https://github.com/anomalyco/blood/tree/main/examples/easyracer) | All 15 [EasyRacer](https://github.com/jamesward/easyracer) structured-concurrency scenarios |
| [`examples/llm-gateway`](https://github.com/anomalyco/blood/tree/main/examples/llm-gateway) | A streaming LLM reverse proxy on `pkg/http`, with a 1,024-stream self-test |
| [`bench/everyday/todobackend`](https://github.com/anomalyco/blood/tree/main/bench/everyday/todobackend) | A Todo-Backend REST API with HTMX fragments, on `http.App` and SQLite |
| [`bench/everyday/etl`](https://github.com/anomalyco/blood/tree/main/bench/everyday/etl) | Paginated HTTP fetch with retries, streaming CSV, a SQLite load and atomic outputs |
| [`bench/everyday/webhook-hub`](https://github.com/anomalyco/blood/tree/main/bench/everyday/webhook-hub) | HMAC-signed webhook intake, an idempotent SQLite queue and signed delivery |
