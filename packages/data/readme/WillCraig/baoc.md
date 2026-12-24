<p align="center">
  <img src="assets/wordmark.svg" alt="baoc — a blood drop with a terminal prompt glyph next to the baoc wordmark" width="440">
</p>

<h1 align="center">baoc</h1>

<p align="center">
  A clean-room reimplementation of the Advent of Code CLI (<a href="https://github.com/scarvalhojr/aoc-cli"><code>aoc-cli</code></a>) in <a href="https://github.com/anomalyco/blood">Blood</a>.
</p>

<p align="center">
  <a href="https://github.com/WillCraig/baoc/releases/latest"><img src="https://img.shields.io/github/v/release/WillCraig/baoc?label=release" alt="latest release"></a>
  <a href="https://blood-lang.org"><img src="https://img.shields.io/badge/Blood-0.0.19-E03131" alt="built with Blood 0.0.19"></a>
  <a href="https://github.com/WillCraig/baoc/issues"><img src="https://img.shields.io/github/issues/WillCraig/baoc" alt="open issues"></a>
</p>

<p align="center">
  <strong>Status: in development</strong> — Blood 0.0.19 released; Phase 1 skeleton + <code>baoc calendar</code> implemented and tested · <a href="https://github.com/WillCraig/baoc/issues/1">issue #1</a>
</p>

<hr>

A clean-room reimplementation of [`scarvalhojr/aoc-cli`](https://github.com/scarvalhojr/aoc-cli)
(the Rust `aoc` tool: read puzzle descriptions, download puzzle input, submit
answers, show calendar/stars from the terminal) — reimplemented from scratch in
[Blood](https://github.com/anomalyco/blood), the language by Kit Langton /
Anomaly.

## Naming

Follows the Blood tools naming pattern (`bgrep`, `bfd`, `bdu`, `bjq`, `bawk`)
— so `baoc`: **b**lood **a**dvent **o**f **c**ode.

## Status: in development

Blood has been released ([blood-lang.org](https://blood-lang.org),
[`anomalyco/blood`](https://github.com/anomalyco/blood)). The unblock
criteria in [`SPEC.md`](SPEC.md#unblock-criteria) are met: Blood 0.0.19
installs cleanly, the `bgrep`/`bfd`-style first-party apps confirm the
toolchain shape, and
`pkg/http` covers the HTTPS client `baoc` needs (TLS is pre-alpha/unaudited
upstream — fine for a personal AoC tool, flagged in `SPEC.md`).

All commands are implemented (Phases 1–5 of
[`docs/ROADMAP.md`](docs/ROADMAP.md)):

- `baoc read` (default command) — prints today's puzzle: local
  `puzzle.md` when present, else the public puzzle page fetched once and
  converted to markdown/terminal text (headings, emphasis, code, link
  footnotes), wrapped to `--width`/terminal.
- `baoc download` — saves `puzzle.md` + `input` for a day/year,
  fetch-once: existing files are kept without any network request unless
  `--overwrite`. `--input-only`/`--puzzle-only`, `-i`/`-p` paths.
- `baoc submit <1|2> <answer>` — one POST, prints AoC's verdict.
- `baoc calendar [--year Y]` — live calendar page, per-day stars + totals.
  Without a session it hides stars (the public page marks every unlocked
  day complete) and says so.
- `baoc private-leaderboard <id>` — score-sorted table from AoC's JSON.
- Command prefixes abbreviate like `aoc-cli` (`baoc cal`, `baoc re`, …);
  locked puzzles are refused before any fetch; defaults infer the last
  unlocked day and the current/last event year.

## Building

Requires the Blood toolchain (0.0.19 verified) and Clang 16+ on `PATH`
(or `BLOOD_CC=/path/to/clang`) for native builds:

```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh &&
  sh install.sh
export PATH="$HOME/.blood/bin:$PATH"

blood test                 # 52 tests (native; fetch tests need native)
blood check                # type/ownership check
blood build -o baoc        # native binary
./baoc calendar --year 2024
./baoc --help
```

> Verified on this dev box with system Clang 23.1.5 + LLD (`pacman -S
> clang lld` on Arch). Earlier builds, before Clang was installed, used a
> local Zig `zig cc` shim translating Blood's Clang flags; not committed.

## Clean-room rule

Implement from `aoc-cli`'s documented and observed behavior and its README.
Do **not** copy its Rust source code.

See [`SPEC.md`](SPEC.md) for the full clean-room spec and unblock criteria.

## Advent of Code etiquette

- Fetch each puzzle / input **once** and cache it — never hammer
  `adventofcode.com`.
- Include a proper `User-Agent` with contact info on every request.
- Never commit a session cookie (see `.gitignore`).

## Command surface

Mirroring `aoc-cli`:

- `baoc read` — print the puzzle description for a day/year
- `baoc download` — download the puzzle input for a day/year
- `baoc submit` — submit an answer for a day/year/part
- `baoc calendar` — show the Advent calendar and stars earned

With `--year` / `--day` options, puzzle input caching, and session auth via
`~/.adventofcode.session` file or the `ADVENT_OF_CODE_SESSION` environment
variable.

## Roadmap

See [`docs/ROADMAP.md`](docs/ROADMAP.md).
