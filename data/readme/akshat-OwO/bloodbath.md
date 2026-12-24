<p align="center">
  <img src="assets/icon.png" width="128" height="128" alt="bloodbath">
</p>

<h1 align="center">bloodbath</h1>

<p align="center">
  Small, interactive, compiler-verified exercises to get you reading and writing <a href="https://blood-lang.org/">Blood</a> code — inspired by <a href="https://github.com/rust-lang/rustlings">Rustlings</a>, written 100% in pure Blood.
</p>

---

## Quick Start

### 1. Install the Blood toolchain

Make sure `blood` (`0.0.20`) is installed and on your `PATH` (or at `~/.blood/bin/blood`):

```sh
curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh && sh install.sh
export PATH="$HOME/.blood/bin:$PATH"
blood --version
```

### 2. Build and launch `bloodbath`

No Rust, Node, or external dependencies required — `bloodbath` compiles natively with `blood` in under a second:

```sh
git clone https://github.com/akshat-OwO/bloodbath.git
cd bloodbath
blood build -o bloodbath
./bloodbath
```

Or run directly without a separate build step:

```sh
blood run
```

`bloodbath` opens in interactive watch mode on the current exercise (`exercises/00_intro/intro1.blood`), checks your edits automatically every time you save, and lets you advance with `n` once all compiler checks and inline `test` blocks pass.

---

## Interactive Watch Controls

When running `./bloodbath` (or `./bloodbath watch [slug]`):

| Key | Action |
|---|---|
| `n` | Advance to the next exercise once the current one passes |
| `h` | Reveal the next progressive hint (plus the matching `blood guide` topic) |
| `s` | Show the reference solution (`solutions/...`) |
| `d` | Show a line-by-line diff against the reference solution |
| `l` | Print the full chapter progress list |
| `r` | Reset the current exercise to its original starter (backing up your work to `.bloodbath/backups/`) |
| `c` | Force an immediate re-run |
| `x` | Toggle strict `blood lint` mode |
| `q` | Quit watch mode |

---

## CLI Commands

```sh
./bloodbath                         # Start interactive watch mode (default)
./bloodbath watch [id]              # Jump to and watch a specific exercise
./bloodbath run [id] [--lint]       # Verify an exercise once (exit 0/1)
./bloodbath list [--chapter <sub>]  # Show chapter-grouped progress
./bloodbath hint [id] [--all]       # Show next progressive hint (or all hints)
./bloodbath next                    # Advance after passing the current exercise
./bloodbath reset [id | --all]      # Restore original starter(s)
./bloodbath solution [id] [--diff]  # View or diff the reference solution
./bloodbath verify [--no-cache]     # Verify every exercise in the workspace
./bloodbath doctor [--clean-cache]  # Check compiler & sandbox health
./bloodbath dev check               # Contributor gate: validate all 46 starters & lint-clean solutions
```

Global flags: `--no-color` (also respects `NO_COLOR`), `--blood-bin <path>`.

---

## Curriculum (46 Exercises · 12 Chapters + 3 Quizzes)

Designed around Blood's actual mental model — lexical views with **no lifetime syntax**, mutable-by-default `let`, call-site `mut`/`move`, `linear` types, typed `fails`/`defer`/`errdefer`, explicit `needs`/`provide` capabilities, zero-copy `Bytes`, seeded `std.Tape` property testing, structured concurrency (`Tasks`), and `blood lint`.

| Chapter | Topic | Exercises |
|---|---|---|
| [`00_intro`](exercises/00_intro/README.md) | Introduction | `intro1`, `intro2` |
| [`01_basics`](exercises/01_basics/README.md) | Basics & Control Flow | `variables`, `arithmetic`, `functions_if`, `loops` |
| [`02_data`](exercises/02_data/README.md) | Modeling Data | `structs`, `enums_match`, `options`, `refinements` |
| [`03_collections`](exercises/03_collections/README.md) | Collections & Text | `vecs`, `comprehensions`, `maps`, `strings` |
| [`quizzes`](exercises/quizzes/README.md) | Checkpoint Quiz 1 | `quiz1` |
| [`04_ownership`](exercises/04_ownership/README.md) | Ownership, Views & Linearity | `read_borrow`, `call_site_mut`, `move_transfer`, `views`, `linear_types` |
| [`05_errors`](exercises/05_errors/README.md) | Typed Failures & Cleanup | `fails_propagation`, `try_catch`, `defer_cleanup`, `errdefer_rollback` |
| [`06_effects`](exercises/06_effects/README.md) | Capabilities & Effects | `custom_service`, `service_wiring`, `memfs_clock`, `host_cli` |
| [`quizzes`](exercises/quizzes/README.md) | Checkpoint Quiz 2 | `quiz2` |
| [`07_bytes`](exercises/07_bytes/README.md) | Bytes, Slices & Framing | `bytes_buf`, `zero_copy_scan`, `binary_framing` |
| [`08_generics_traits`](exercises/08_generics_traits/README.md) | Generics, Traits & Closures | `derives_json`, `traits_generics`, `linear_generics`, `closures_hof` |
| [`09_testing`](exercises/09_testing/README.md) | Testing & Properties | `write_tests`, `seeded_tape`, `isolated_harness` |
| [`10_concurrency`](exercises/10_concurrency/README.md) | Structured Concurrency | `scoped_tasks`, `all_race`, `channels`, `shared_parallel` |
| [`11_lint_idioms`](exercises/11_lint_idioms/README.md) | Lints & Idiomatic Blood | `lint_clinic`, `ownership_idioms` |
| [`quizzes`](exercises/quizzes/README.md) | Final Capstone | `quiz3` |

---

## How `bloodbath` Works

- **Pure-`std` Blood runner** (`src/*.blood`) with zero external dependencies.
- **Persistent isolated sandbox** (`.bloodbath/sandbox/` + `.bloodbath/db`): each exercise stays a clean, flat `.blood` file in `exercises/`, while `bloodbath` stages only the active exercise so syntax errors in unsolved exercises never contaminate other files and compiler caches stay warm.
- **Compiler-backed verification**: every run executes full `blood check` followed by `BLOOD_TEST_VM=1 blood test` (automatically falling back to native for host/parallel tests), `blood run` (for CLI exercises), mutation verification (for `write_tests`), and `blood lint`.
- **Self-verifying curriculum**: run `./bloodbath dev check` to verify that every single starter fails for its declared pedagogical reason and every single reference solution passes `check`, `test`/`run`, and `blood lint` with zero findings.

## Contributing & Testing

```sh
blood check
BLOOD_TEST_VM=1 blood test
blood lint
blood build -o bloodbath
./bloodbath dev check
```

## License

MIT — see [LICENSE](LICENSE).
