# bliggity

`bliggity` is an unofficial fork and rewrite of [simoarpe/ziggity](https://github.com/simoarpe/ziggity) in [Blood](https://github.com/anomalyco/blood) `0.0.20`. It uses two Blood projects from [maria-rcks](https://github.com/maria-rcks?tab=repositories):

- [maria-rcks/bit](https://github.com/maria-rcks/bit) (`vendor/bit/lib/`) runs Git reads in-process. It handles repository discovery, the object store, packed and loose refs, the index, status diffs, rename detection, commit history, ahead and behind counts, and `xdiff` line diffing with 0 `git` subprocess forks on load or while idle.
- [maria-rcks/bh](https://github.com/maria-rcks/bh) (`vendor/bh/json.blood`) parses GitHub pull request JSON output in pure Blood.

Both Blood and `bliggity` are pre-1.0 software. `bliggity` still spawns `git` for mutating commands, network operations, the full-screen `ctrl+l` graph viewer (`git log --graph`), and `W`-marked branch comparisons (`git diff A...B`).

> `bliggity` is an independent unofficial fork. It is not affiliated with, endorsed by, or sponsored by Simone Arpe (`ziggity`), `maria-rcks`, or the Blood maintainers.

[![License: GPL-2.0-only](https://img.shields.io/badge/License-GPL--2.0--only-blue.svg)](LICENSE)

## When to use bliggity or upstream ziggity

Use upstream [ziggity](https://github.com/simoarpe/ziggity) if you want interactive rebase execution, AI commit generation, mouse drag-to-copy, per-block conflict editing, custom keybinding remaps, background auto-fetch, or Windows, macOS, and Android releases.

Use `bliggity` if you want a smaller static Linux `x86_64` binary with lower idle memory and zero `git` subprocesses on load or while idle, or if you want a working example of `maria-rcks/bit`, `maria-rcks/bh`, and Blood's `pkg/tui` together.

## Benchmark comparison against upstream ziggity

Every number below comes from running upstream `ziggity`'s `docs/bench/bench.py` (`--reps 3 --window 10`) on the `ziggity` repository at commit `e0d7f269`. It compares the static musl `dist/bliggity` (`0.1.0`) binary against a local build of `ziggity` (`0.77.0-dev`, built with `zig build -Doptimize=ReleaseSafe`). The sanitized per-run data and binary SHA-256 hashes live in [docs/bench/results.json](docs/bench/results.json).

Lower is better on every row.

| Metric | `bliggity 0.1.0` | `ziggity 0.77.0-dev` | Difference |
| --- | ---: | ---: | --- |
| Binary size | 1.9 MiB (`1,982,704 B`) | 2.4 MiB (`2,464,360 B`) | 20% smaller static binary |
| Dynamic libraries linked | 0 (static musl) | 0 (static) | Both ship no dynamic libraries |
| Process startup (median of 30) | 0.130 ms | 0.189 ms | 1.45x faster `--version` run |
| Git subprocesses to load repository | 0 | 20 | Reads run in-process through `maria-rcks/bit` |
| Peak git processes in parallel | 0 | 6 | No startup fork burst |
| Network during load | none | none | Neither waits on the network |
| Resident memory once settled (median) | 3.14 MiB | 13.18 MiB | 4.2x lower idle RSS |
| Peak resident memory (median of per-run peaks) | 4.88 MiB | 15.12 MiB | 3.1x lower (runs: 3.98 to 8.44 versus 13.23 to 16.90 MiB) |
| Git subprocesses over 10 seconds idle | 0 | 38 | No idle polling forks |
| Own CPU time over 10 seconds | 0 ms | 0 ms | Both fall below `ps`'s 10 ms granularity |
| Total CPU including git children | 0 ms | 195.1 ms | No child `git` CPU used while idle |

### Notes on these numbers

- `maria-rcks/bit` reads refs, status, commits, remotes, stashes, and diffs directly from `.git/` in-process.
- `main()` handles `--help` and `--version` before opening the repository or creating the TUI runtime, and `build.sh` drops `@llvm.global_ctors` (the same trick used in `maria-rcks/bit/build.sh`).
- Binary extension filtering, `stat`-based `512 KiB` caps on disk previews, and immediate `lib.Store` closing keep settled RSS at `3.14 MiB` on the benchmarked `ziggity` checkout.
- During the 10-second idle window, upstream `ziggity` runs a background `git fetch --all` about 3 seconds after startup and polls refs every 2 seconds. That background work accounts for part of its idle subprocess and child CPU totals. See [docs/comparison.md](docs/comparison.md) for details.

## Install

Linux `x86_64` packages are built for Arch, Debian/Ubuntu, and RPM distributions. Windows and macOS packages are not available yet.

### Arch Linux (`.pkg.tar.zst`)

```sh
sudo pacman -U bliggity-0.1.0-1-x86_64.pkg.tar.zst
```

### Debian and Ubuntu (`.deb`)

```sh
sudo apt install ./bliggity_0.1.0-1_amd64.deb
```

### Fedora, RHEL, and openSUSE (`.rpm`)

```sh
sudo dnf install ./bliggity-0.1.0-1.x86_64.rpm
```

### Portable tarball or local install

```sh
./scripts/install.sh
```

`scripts/install.sh` builds `dist/bliggity` if missing and installs the binary, man page (`man bliggity`), docs, and license files under `~/.local`. Pass `--prefix /usr/local` for a system-wide install, or `--from-release v0.1.0` to download and SHA-256-verify the release tarball.

### Build from source and package

Install these tools first:

- Blood `0.0.20` (selected automatically by `toolchain: "0.0.20"` in `package.blood`)
- Clang `16` or later and `lld`
- `musl` (`/usr/lib/x86_64-linux-musl`) or `zig` (for its bundled `x86_64-linux-musl` libc)
- `git` on `PATH` (for mutating commands, network commands, `ctrl+l` graph, `W` diff, and tests)

Build, verify, package, and run inside any Git repository:

```sh
git clone https://github.com/Den1zzDev/bliggity.git
cd bliggity
./scripts/verify.sh
./scripts/build-packages.sh
./dist/bliggity
```

`scripts/build-packages.sh` writes `bliggity-0.1.0-linux-x86_64.tar.gz`, `bliggity_0.1.0-1_amd64.deb`, `bliggity-0.1.0-1.x86_64.rpm`, `bliggity-0.1.0-1-x86_64.pkg.tar.zst`, and `SHA256SUMS.txt` into `dist/packages/`. It uses `dpkg-deb`, `rpmbuild`, and `makepkg` when present, and falls back to pure-Python `.deb` and RPM v4 writers when `dpkg-deb` or `rpmbuild` are absent. Release assets on GitHub are built natively on Ubuntu, Fedora, and Arch containers by `.github/workflows/release.yml`.

Press `?` inside the app for the searchable keybindings overlay. Press `@` for the command log, which starts at `0 git subprocesses spawned!`. Press `q` to quit.

## Essential keybindings

| Key | Action |
| --- | --- |
| `1` through `5` | Focus Status (with the rotating ASCII donut), Files, Branches, Commits, or Stash |
| `j` / `k` / arrows | Move selection or scroll |
| `h` / `l` | Cycle side panels |
| `tab` | Toggle focus between the side panel and Diff |
| `z` / `\|` | Maximize Diff or open the side-by-side diff view with word highlights |
| `space` | Stage file, checkout branch, or apply stash |
| `a` / `c` / `A` / `d` | Stage all, open commit dialog (50 and 72 column counts), amend, or discard |
| `enter` | Open the line and hunk staging view (`space` stages, `d` discards, `\` switches side, `J`/`K` jumps hunks) |
| `/` / `` ` `` | Live file filter or toggle flat and tree view |
| `i` / `g` / `t` / `ctrl+l` | Rebase plan preview, reset menu, revert, or commit graph viewer |
| `f` / `p` / `P` | Fetch, pull, or push (offers `--force-with-lease` on rejection) |
| `s` / `W` / `m` / `ctrl+z` / `ctrl+r` | Sort or stash menu, mark branch diff, conflict menu, undo, or recent repositories |
| `y` / `@` / `?` / `R` / `q` | OSC 52 yank, command log, help, refresh through `bit`, or quit |

See [docs/keybindings.md](docs/keybindings.md) for the full table, including modal keys and mouse wheel scrolling.

## What works today and what is missing

`bliggity 0.1.0` handles daily Git inspection, staging, committing, branching, stashing, and diffing. Several parts of upstream `ziggity` are still missing:

- The rebase plan (`i`) is preview-only. You can assign `pick`, `reword`, `edit`, `squash`, `fixup`, or `drop` to commits, but executing `git rebase -i` is not wired yet.
- AI commit and pull request generation are not wired yet. `config.blood` parses `ai.command` and `ai.commit.*` only.
- Custom keybinding remaps and `command.<key>` execution are not wired yet.
- Background auto-fetch and a reflog undo picker are not implemented. `ctrl+z` runs `git reset --soft HEAD@{1}`, and `f` runs fetch manually.
- Mouse click-to-focus and drag-to-copy are not implemented. Mouse wheel scrolling works in lists, staging, the graph viewer, and all menus and modals. `y` copies the active item via OSC 52.
- Directory collapse in tree view is not wired yet. `` ` `` switches between flat and indented tree display.
- Text input in modals and filters accepts printable ASCII bytes (`32` through `126`) only. Bracketed paste (`Event.Paste`) is not handled yet.
- Index paths are decoded with `from_utf8_lossy` when passed to `git` commands, so non-UTF-8 filenames may fail.
- Pull request status badges are not fetched on startup. `parse_pr_list_json` and `find_pr_for_branch` are unit-tested with `bh.parse_json`, and `load_pr_statuses` is not called automatically yet.
- Only Linux `x86_64` has been tested.

See [docs/features.md](docs/features.md) for the panel-by-panel status.

## Go deeper

- [Architecture](docs/ARCHITECTURE.md) covers the module layout, `maria-rcks/bit` and `maria-rcks/bh` integration, the custom `pkg/tui` host loop, and the static musl build pipeline.
- [Comparison with upstream ziggity](docs/comparison.md) compares speed, memory, architecture, and missing functionality.
- [Features](docs/features.md) lists each panel and marks what works, what is partial, and what is missing.
- [Keybindings](docs/keybindings.md) lists every active binding across panels, modals, and mouse wheel events.
- [Configuration](docs/configuration.md) documents every INI setting that `src/config.blood` parses today.
- [Benchmarks](docs/bench/README.md) explains how to reproduce the benchmark run with upstream `ziggity`'s script.
- [Changelog](CHANGELOG.md) records release history in Keep a Changelog format.
- [Contributing](CONTRIBUTING.md) explains local setup, `./scripts/verify.sh`, repository rules, and pull requests.
- [Security](SECURITY.md) covers vulnerability reporting, config trust rules, and known gaps.
- [Origins](ORIGINS.md) and [Third-party licenses](THIRD_PARTY_LICENSES.md) record exact upstream commits and license texts.
- [Agent guide](AGENTS.md) maps the repository and lists enforced rules.
- [Code of conduct](CODE_OF_CONDUCT.md) contains Contributor Covenant v2.1.

## Transparency and license

Most of the initial code and documentation came from AI coding agents working under maintainer direction. Contributions written by hand, assisted by AI, or generated by coding agents are all accepted. State which tool or model you used in each pull request per [CONTRIBUTING.md](CONTRIBUTING.md).

`bliggity` uses GPL-2.0-only because it vendors library code from `maria-rcks/bit` (GPL-2.0-only). Upstream `ziggity` (MIT), `bh` (MIT), and `bit`'s transitive licenses (LGPL-2.1-or-later, MIT, and Unicode) are stored under `vendor/`. See [LICENSE](LICENSE), [NOTICE](NOTICE), and [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).
