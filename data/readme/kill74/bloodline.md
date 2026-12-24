# bloodline

**Watch a codebase grow up.** `bloodline` replays a Git repository's history
as a timelapse — files, lines of code, and directory/language share evolving
commit by commit — in a fast terminal player, with headless `--stats` /
`--export` modes for scripting.

Written in [Blood](https://github.com/anomalyco/blood) on top of its
pure-Blood read-only `pkg/git` library: no shelling out to `git`, no network,
never writes to the repository you point it at.

![bloodline replaying a bundled sample history in the terminal](docs/assets/demo.gif)

*`bloodline --demo` — a bundled sample history; point it at any clone for
the real thing.*

## Quick start

```sh
# Replay this repository (or any local clone):
bloodline /path/to/repo

# No clone? Explore the bundled sample:
bloodline --demo
```

In the player: `space` play/pause, `n`/`p` (or `l`/`h`) step, buttons
tab-focusable, `q` quits. Piped stdout prints the summary instead.

## CLI

```
bloodline [OPTIONS] [PATH]...

Arguments:
  [PATH]...  Repository path (default: current directory)

Options:
      --rev <REV>                  Revision or range A..B to replay [default: HEAD]
  -n, --max-commits <N>            Replay only the newest N commits (0 = all) [default: 0]
      --stride <N>                 Emit one frame every N commits (state stays exact) [default: 1]
      --all-parents                Walk the full commit graph instead of first-parent only
      --stats                      Print a summary table instead of the player
      --export <FILE>              Export the timeline as JSON to FILE, or - for stdout
      --snapshot <REV>             Print the frame at REV and exit
      --demo                       Replay a bundled sample history (no repository needed)
```

### Headless examples

```sh
# Summary table: span, peaks, top directories/extensions/authors
bloodline --stats .

# JSON timeline for your own scripts or web page
bloodline --export timeline.json .

# Replay just the last month's commits
bloodline --rev "HEAD@{2024-01-01}..HEAD" --stride 4 .

# One frame, for CI or diffing
bloodline --snapshot HEAD .
```

`--export` is compact JSON: every frame carries cumulative files/LOC, that
commit's churn, and LOC/files broken down by directory, extension, and
author — sorted by current LOC.

## Install

Requires **Linux x86-64**, glibc 2.27+, and Clang 16+ to build from source.
The Blood toolchain is pinned to `0.0.22` in `package.blood` and fetched
automatically:

```sh
# Install Blood (the toolchain) if you don't have it:
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh
sh install.sh --version 0.0.22
export PATH="$HOME/.blood/bin:$PATH"

# Build bloodline:
git clone https://github.com/kill74/bloodline.git
cd bloodline
blood build -o bloodline .
./bloodline --demo
```

Prebuilt Linux binaries (plus `.sha256` checksums) are attached to
[GitHub releases](https://github.com/kill74/bloodline/releases) for each tag.

## Notes

- **Local and read-only.** Repositories are read through `pkg/git`
  (loose + v2 packs, SHA-1 and SHA-256); unsupported formats (reftable,
  multi-pack-index) are refused with an error rather than silently skipped.
- **Pre-alpha.** Blood itself is pre-alpha with no backward-compatibility
  guarantee before 1.0; `bloodline` pins its toolchain and locks its
  dependencies in `package.lock`.
- **Fast on real repos.** A 250-commit, 4.4-million-LOC snapshot of the
  Blood repository itself parses and aggregates in under a second.

## Develop

```sh
blood test     # inner loop while editing
blood check    # finish gate
blood lint
```

See [CONTRIBUTING.md](CONTRIBUTING.md),
[docs/architecture.md](docs/architecture.md), and
[docs/spike-pkg-git.md](docs/spike-pkg-git.md) (the `pkg/git` API findings
the core is built on).

## License

MIT — see [LICENSE](LICENSE).
