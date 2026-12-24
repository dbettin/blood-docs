# blood-cov

Code coverage for [Blood](https://github.com/anomalyco/blood) projects. It runs your tests and programs, then lists every function and branch they never reached.

Take these three functions from [`fixture/src/toy.blood`](fixture/src/toy.blood), where every test passes:

```
20  pub fn small_or_zero(n: u64) -> u64 { small(n) ?? 0 }

26  pub fn both(a: bool, b: bool) -> bool { a && b }

30  pub fn evens(xs: Vec<u64>) -> u64 {
31      let n: u64 = 0
32      for x in xs {
33          if x % 2 == 0 { n += 1 }
34      }
35      n
36  }
```

```
$ blood-cov test
ok listed=0 picked=8 executed=8 passed=8 failed=0 skipped=0 refused=0
 66.6%  src/toy.blood  (22/33)
        src/toy.blood:20  small_or_zero: ?? fallback
        src/toy.blood:26  both: right side of &&
        src/toy.blood:33  evens: if branch
        ...

66.6% of regions ran (22 of 33)
```

No test makes `small` fail, passes `true` as the first argument of `both`, or gives `evens` an even number. Line coverage would call all three functions fully covered.

## Install

You need Blood 0.0.21 or 0.0.22, and clang. blood-cov itself builds with 0.0.22 (`blood toolchain install 0.0.22`).

```sh
git clone https://github.com/jah2488/blood-cov.git
cd blood-cov
blood build --release -o ~/.local/bin/blood-cov
```

Any folder on your `PATH` will do. It has only been tested on macOS.

## Usage

Run it anywhere inside a Blood package or workspace. There is nothing to configure and nothing to add to your code.

| Command | What it does |
| --- | --- |
| `blood-cov test [ARGS]` | Clears the count, runs `blood test ARGS`, prints the report |
| `blood-cov run [ARGS]` | Runs `blood run ARGS`, adds to the count, prints the report |
| `blood-cov build [ARGS]` | Runs `blood build ARGS`. What it builds adds to the count every time it runs |
| `blood-cov report` | Prints the report again |

Options go before the command. Everything after the command goes to `blood`.

| Option | What it does |
| --- | --- |
| `--fail-under PERCENT` | Exits 1 if less than this share of regions ran |
| `--lcov FILE` | Also writes an LCOV tracefile |
| `--json` | Prints JSON. Blood's own output moves to stderr |
| `--blood BIN` | Uses this `blood`. The default is the one on your `PATH`, then `~/.blood/bin/blood` |

### In CI

```sh
blood-cov --fail-under 80 --lcov coverage.lcov test
```

If the tests fail, you get Blood's exit code. If they pass with too little covered, you get 1. If blood-cov itself couldn't do its job, you get 2.

### Counting real use as well as tests

Tests often can't reach the code that opens windows, reads input or draws. Build the program with coverage and use it:

```sh
blood-cov test                  # start from the tests
blood-cov build -o out/app      # build with counters in
out/app                         # use it for a while, as often as you like
blood-cov report                # tests and use together
```

On one game, the unit tests ran 37.6% of regions. One scripted play session on top of them brought it to 67.5%.

Libraries count too, including ones a running program loads (`blood-cov build game --emit cdylib -o game.dylib`). Counts survive a crash or a kill, because each one is written to a shared file as it happens.

If your project has scripts that read the compiler's path from a variable, point that at blood-cov: `BLOOD=blood-cov bin/dev`. This works for scripts that only call `blood build`, `run` or `test`, inside the project.

### Narrowing it down

Every line starts with a file name, so `grep` is the filter:

```sh
blood-cov report | grep src/parser
```

## Reading the report

A **region** is a stretch of code that runs or doesn't as a whole. The report gives each file's share of regions that ran, then the ones that didn't:

| It says | What never happened |
| --- | --- |
| `never ran` | The function was never called |
| `if branch`, `else branch` | That side was never taken |
| `if never false` | An `if` without an `else` was true every time |
| `match arm`, `catch arm` | That case never came up |
| `loop body`, `loop else` | The loop never went round, or never ran out |
| `closure` | It was made but never called |
| `?? fallback`, `let else` | The value was always there |
| `right side of &&`, `right side of \|\|` | The left side always settled the answer |
| `code after an early exit` | A `?`, `return`, `break` or `fail` above it always left first |

Only the outermost gap is listed. If a function was never called, its branches aren't repeated under it.

The report says whether a region ran, never how many times. In LCOV every count is 0 or 1.

### JSON

```json
{"regions":33,"run":25,"percent":"75.7",
 "files":[{"path":"src/toy.blood","regions":33,"run":25,
           "gaps":[{"line":11,"end_line":11,"kind":"match arm","function":"size"}]}],
 "unmeasured":[]}
```

## What it doesn't measure

Test files are left out of the numbers: `tests.blood`, `*_tests.blood` and `*_spec.blood`. So are packages your workspace doesn't list in `members`.

Two things are listed at the end of the report under "Not measured":

- **Functions Blood refuses once they are marked.** This is rare: one function in an 11,645-region project. A bare `0.0` as a whole `if` branch can lose its type when a mark sits beside it, for example. Rewriting the function gives it another chance.
- **Files blood-cov can't parse**, usually because they use syntax newer than its parser.

These are left out silently:

- Expressions inside `"${...}"`.
- The right side of `&&` when it tests a pattern with `is`.
- Contracts, `const` values, and functions that take a `std.meta` type.
- Anything that runs in Blood's interpreter: `prop` tests, `--fuzz`, `--replay` and `--engine vm`. A `test` that takes a `std.Tape` does count. It runs natively on the first 8 inputs.

A call that always panics isn't seen as an early exit, so the code after it counts as run.

## Things to know

- **Tests and programs run in a copy of your project.** With `blood-cov test` and `run`, files saved by a relative path land in that copy and get cleaned up later. Update snapshots with plain `blood test --update`. To keep what a program saves, use `blood-cov build` and start it yourself.
- **Editing Blood source starts the count over**, since the old counts no longer match the lines. Rebuild your programs too. One built before the edit would count against the wrong lines.
- **`.blood-cov/` gets big.** It holds its own build caches, and reached 2.4 GB on a 13-package project after a dozen runs. You can delete it at any time. It ignores itself in git.
- **"Nothing was counted"** after your tests ran means this version of Blood compiles the marks in a way blood-cov doesn't recognise. Please open an issue with your `blood --version`.

## Speed

Measured on an M4 Max. These are one to three runs each, so read them as rough:

| | Plain | With coverage |
| --- | --- | --- |
| 38 tests, 1,756 regions, first run | 4.1 s | 5.3 s |
| 318 tests, 11,645 regions, nothing changed | 10.5 s | 10.4 s |
| Release build of a loop that only branches | 0.47 s | 0.60 s |

The plain runs have Blood's cache of test results switched off, because coverage has to run every test. A normal `blood test` with nothing changed is faster than either.

## How it works

1. **Copy.** blood-cov mirrors the project into `.blood-cov/work`, writing only files that changed so that Blood's caches stay warm.
2. **Mark.** It parses each file and writes `std.u64.black_box(NUMBER)` at the start of every region. It never adds a line, so Blood's error messages still point at the right place. `a && b` becomes `a && (mark != 0 && (b))`, and an `if` without an `else` gains one.
3. **Build.** It runs your `blood` on the copy with `BLOOD_CC` set to blood-cov itself. Blood compiles each mark to one fixed line of LLVM IR. On its way to clang, blood-cov turns that line into a call that sets one byte in `.blood-cov/hits`, a file every running program maps into memory.
4. **Report.** Each byte's position is a region's number, so the report is a lookup.

Blood still does the building, testing and caching. Your source, your `.blood/` folder and Blood's shared object cache are left alone.

The parser in `syntax/` is Blood's own, copied from its source. A package can't depend on the compiler, because the name `blood` is reserved.

## Working on it

| File | What's in it |
| --- | --- |
| `src/regions.blood` | Finds the regions in a file and decides where the marks go |
| `src/marks.blood` | What a mark looks like, and the counter it turns into |
| `src/project.blood` | The marked copy on disk |
| `src/report.blood` | Text, JSON and LCOV |
| `src/main.blood` | The commands, and standing in for clang |

```sh
bin/check           # unit tests, then the fixture on Blood 0.0.21 and 0.0.22
bin/check 0.0.23    # the same on another version you have installed
```

`bin/check` measures the project in `fixture/` and compares the report exactly, so it fails if a Blood release compiles marks differently. The fix for that is `BLACK_BOX` in `src/marks.blood`.

When Blood gains new syntax, `bin/vendor-syntax PATH-TO-BLOOD-SOURCE` updates the parser.

## License

MIT, see [LICENSE](LICENSE). The parser in `syntax/vendored/` is Copyright (c) 2026 Anomaly, also [MIT](syntax/LICENSE).
