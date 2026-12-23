---
title: The blood command
description: Every blood verb and flag, from check and test to profile, pkg, toolchain and the language server.
---

One binary does everything: checks, tests, builds, lints, benchmarks, profiles, looks up code, manages packages and compiler versions, and runs the language server. This page covers every verb and flag in blood 0.0.19. `blood VERB -h` prints the same list for one verb.

## All the verbs

| Command | Does |
|---|---|
| [`blood check`](#check) | Type, ownership and effect checks |
| [`blood test`](#test) | Run the tests your change could affect |
| [`blood build`](#build) | A program, library, WebAssembly module or LLVM IR |
| [`blood run`](#run) | Build and run |
| [`blood lint`](#lint) | Soundness, style and dead-code lints |
| [`blood map`](#map) | The structure and signatures of a codebase |
| [`blood show`](#show) | One definition's source, signature, docs or callers |
| [`blood profile`](#profile) | Where a program spends its time and memory |
| [`blood bench`](#bench) | Statistical benchmarks with a regression gate |
| [`blood new`](#new) | Start a package, library or workspace |
| [`blood load`](#load) | Record a checkout in the store |
| [`blood pkg`](#pkg) | Dependencies |
| [`blood cache`](#cache) | Trim cached build results |
| [`blood toolchain`](#toolchain) | Compiler versions |
| [`blood update`](#update) | Install the latest release |
| [`blood daemon`](#daemon) | A resident process that keeps the store warm |
| [`blood lsp`](#lsp) | The language server |
| [`blood guide`](#guide) | Reference cards, offline |

## How it stays fast

Blood keeps a **store** of checked results in `.blood/` next to your code. Each function's results are keyed by everything they depend on. When you edit a file, Blood reads the change from disk, rechecks the functions whose inputs changed, and stops as soon as a result comes out the same as before.

What gets rechecked depends on what you changed:

| You edit | Blood rechecks | Tests rerun |
|---|---|---|
| A function's body, keeping its signature | That function only. Its callers' type checks are reused | Tests that reach the function |
| A function's signature | The function and its callers | Tests that reach any of them |

Tests work the same way: a test whose code, dependencies and compiler haven't changed isn't run again. In Blood's own 3.6 million lines, checking a one-line change to a compiler function takes about 0.2 seconds. The [benchmarks](benchmarks#recheck) compare this with Cargo.

`check`, `test` and `build` never change your files. `test --update` and `lint --fix` do, and say so. Run every verb at or below a `package.blood` or `workspace.blood`; outside a project, `check`, `test` and `build` exit 2 with `no_project`.

## check

```sh
blood check                   # the whole package or workspace
blood check src/parse.blood   # one file
blood check app.parse_row     # one definition
blood --json check            # { "ok": ..., "diagnostics": [...] }
blood check --all-errors      # don't stop at the first error in each function
```

Diagnostics carry stable codes such as `live_view` or `service_wiring`. [Diagnostics](diagnostics) lists every one with its fix.

## test

```sh
blood test                       # tests affected by what changed
blood test main.blood            # one file's tests, and its callers'
blood test -k parse              # names containing "parse"
blood test --failed              # rerun the last failures
blood test --seeds 0:1000        # property tests over 1000 seeds
blood test --fuzz 30s            # search for a failing input for 30 seconds
blood test --replay bt1_...      # repeat one failure exactly
```

Naming a file runs the tests in its sibling `*_tests.blood` file plus the tests of functions one call away. A run that matches no test exits 2.

| Flag | Effect |
|---|---|
| `TARGET...` | Files, folders or test names to run |
| `-k TEXT` | Names containing TEXT, ignoring case. Repeat it to match any of several |
| `--exact` | Make `-k` an exact, case-sensitive match |
| `--tag TAG`, `--skip-tag TAG` | Only tests with a tag, or without it |
| `-x`, `--fail-fast` | Stop at the first failure |
| `--all-reaching` | Allow a target that selects more than 500 tests |
| `--list` | List the tests without running them |
| `--last` | Print the last report again |
| `--failed` | Rerun the tests that failed last time |
| `--dev`, `--release` | Unoptimized (the default) or `-O3` |
| `--guard`, `--guard=underflow` | Put allocations next to guard pages, to catch out-of-bounds memory access |
| `--asan`, `--tsan`, `--ubsan` | Build with one sanitizer |
| `--seed N` | Run a seeded test with one seed |
| `--seeds N`, `--seeds START:COUNT` | Run a range of seeds |
| `--fuzz N`, `--fuzz Ns` | Search N candidates, or for N seconds, for a failing input |
| `--replay TOKEN` | Replay a printed `bt1_` failure token |
| `--trials N`, `--shrink-probes N` | How many inputs a property tries, and how hard it shrinks a failure |
| `--engine vm\|native` | Blood's interpreter, or native code. The VM needs no Clang |
| `--trace` | Run one case in the VM and print its last 256 events, and its locals if it traps |
| `--timeout SEC`, `--timeout TEST=SEC` | Time limit for all tests, or one |
| `--show-output` | Show what passing tests printed |
| `--update` | Rewrite expected values in the source. This edits your files |
| `--slowest N` | List the N slowest tests |

Environment: `BLOOD_TEST_TIMEOUT_MS` sets the default timeout, `BLOOD_NO_VERDICT_CACHE=1` ignores cached results, and `BLOOD_TEST_ALL_REACHING=1` is the same as `--all-reaching`. More in [Testing](testing).

## build

```sh
blood build                                  # the manifest's entry, optimized
blood build app.main -o ./app --dev          # unoptimized, faster to build
blood build --lto thin --opt 3
blood build --pgo generate                   # run it, then:
blood build --pgo use=merged.profdata
blood build --target wasm32-wasip1 -o app.wasm
blood build mylib --emit cdylib --emit-header mylib.h -o libmylib.so
```

| Flag | Effect |
|---|---|
| `ENTRY` | The function to start from, such as `app.main`. Defaults to the manifest's `entry` |
| `-o OUT` | Output path |
| `--dev`, `--release` | Unoptimized, or optimized (the default) |
| `--emit exe\|cdylib\|staticlib\|dylib\|ir` | A program, a C shared library, a static archive, a hot-reload image, or LLVM IR with a script that builds it with Clang alone |
| `--opt 0\|1\|2\|3\|s\|z` | Optimization level; `s` and `z` for size |
| `--lto off\|thin\|full` | Link-time optimization |
| `--pgo generate[=DIR]`, `--pgo use=PATH` | Profile-guided optimization |
| `--asan`, `--tsan`, `--ubsan` | One sanitizer. `--ubsan` covers C sources; Blood checks its own arithmetic and bounds |
| `--symbols` | Keep symbols and line tables (and a `.dSYM` on a Mac) |
| `--emit-header PATH` | Write a C header for the library's `@export` functions |
| `--rt-prefix NAME` | Rename the runtime's own exported symbols, so two Blood libraries can share a process |
| `--state-type TYPE` | For `--emit dylib`: the type of the state a hot-reloaded image keeps |
| `--target TRIPLE` | Build for another platform. See [Targets](targets) |

Overflow checks stay on in every mode. `blood build --std-store DIR` builds the standard library into DIR, for trying out a changed `std`.

## run

```sh
blood run                        # the manifest's entry
blood run tools/gen.blood        # one file with a main
blood run app.main -- --port 80  # arguments after --
```

`run` takes `--dev`, `--release`, `--symbols` and `--target`, like `build`. A program exits 101 when it traps and 1 on an uncaught failure.

## lint

```sh
blood lint                       # everything
blood lint --fix --dry-run       # show the fixes it would make
blood lint --fix                 # make them
blood lint --dead --entry app.main
```

`blood lint` checks for soundness problems, [style](style) and naming. `--dead` lists definitions nothing reaches from the `--entry` names (repeat `--entry` for several). A `blood-lint.json` with `{"lexicon": true}` turns on the naming lexicon.

## map

`map` gives an overview of a codebase without opening files:

```sh
blood map --sig 'std.text.*'     # every public signature in a module
blood map src --docs             # what each item in a folder is for
blood map '*parse*'              # find a name
blood map main.blood --outline   # one file's items
blood map --deps                 # which modules depend on which
blood map --hotspots             # the most-used definitions
blood map --smells               # size, depth and fan-out per folder
```

| Flag | Effect |
|---|---|
| `PATH\|GLOB` | Folders, files or name patterns |
| `--in DIR`, `--file PATH` | Limit to a folder or file. Repeatable |
| `--sig`, `--docs` | Show signatures, doc comments |
| `--deps` | Module dependencies |
| `--hotspots` | Definitions with the most callers |
| `--smells` | Per-folder size, nesting depth, wrappers, test-only code and fan-in/fan-out |
| `--outline` | Items in file order |
| `--kind fn\|type\|trait\|impl\|test` | Only one kind of item |
| `--names` | Names only |
| `--all` | Include private items |
| `--limit N` | At most N results |

`map` and `show` cover `std`, every workspace member and the packages you've added.

## show

```sh
blood show std.text.join                     # source
blood show --sig std.text.join               # signature
blood show --docs std.sys.Fs.write_atomic    # signature and docs
blood show --callers app.parse_row           # who calls it
blood show --callers --kind types app.Row    # where a type is used
blood show --expanded app.Config             # the code its @derive writes
blood show std.Vec std.Map                   # several at once
```

Ask for several names in one call: each call opens the store again. `--all` includes private items.

## profile

`blood profile ENTRY` builds a program, runs it, and prints a one-screen diagnosis. The flags pick the question:

| Flag | Answers |
|---|---|
| `--lines`, `--sample` | Which lines take the time, from a sampling profiler |
| `--callers SUBSTR` | Who calls a hot function |
| `--sampler MODE`, `--folded PATH`, `--samply` | Pick the sampler, write folded stacks for a flame graph, or open the run in samply |
| `--fn SUBSTR --asm` | A function's assembly, without running anything |
| `--diff-asm PATH[:SYM]`, `--mca` | Compare it with another build's assembly; estimate throughput with `llvm-mca` |
| `--alloc`, `--heap-live` | What allocates, and what's still allocated at exit |
| `--static`, `--prove` | Which traps and spills remain; how many checks the compiler proved away |
| `--against CMD` | Race another program in alternating pairs (`--runs` even, 6 or more) |
| `--threads LIST` | Rerun at several thread counts, such as `1,2,4,8` |
| `--runs N`, `--warmup N` | Timed runs and warmup runs |
| `--bytes N` | Input size, to report throughput |
| `--allow-exit CODES` | Exit codes that don't count as failure |
| `--no-checksum`, `--sums TSV` | Skip comparing outputs, or check them against pinned checksums |
| `--save TAG`, `--compare TAG` | Keep a run; later, exit 2 if instructions, allocations or copies went up |
| `--profdata PATH` | Read a PGO profile: which code ran most (counts, not time) |
| `--bin PATH`, `--cdylib`, `--release` | Profile a prebuilt binary or a library; build optimized |
| `--limit N`, `--target TRIPLE` | Rows to show; another platform |
| `-- ARGS` | Arguments for the program |

More in [Performance](performance).

## bench

`blood bench` runs every public `bench_*` function (see [Performance](performance#benchmarks-are-functions)).

| Flag | Effect |
|---|---|
| `-k SUBSTR`, `FILE\|DIR\|NAME` | Which benchmarks |
| `--samples N` | Samples per benchmark |
| `--warmup-ms MS`, `--min-ms MS` | Warmup time; minimum time per sample |
| `--hw` | Read hardware counters (instructions, cache misses) where the OS allows |
| `--save NAME`, `--compare REF` | Keep a run; compare a later one and fail on a regression |
| `--sums TSV` | Check each benchmark's result against pinned values |
| `--twin NAME` | Time a twin binary of the same benchmarks alongside, for a head-to-head |

## new

```sh
blood new hello              # a program: package.blood and main.blood
blood new mylib --lib        # a library
blood new mono --workspace   # a workspace
blood new . --name tools     # in the current folder, with a package name
```

## load

`blood load DIR` records a checkout in the store and checks all of it. `--stage-only` records the files without checking, which is quick. Other verbs read your edits on their own, so you rarely need `load` outside a large checkout or CI.

## pkg

```sh
blood pkg add csv                       # one of Blood's own packages
blood pkg add github:owner/repo@v1.0.0  # a Git tag or a 40-hex commit
blood pkg add ../shared                 # a workspace member
blood pkg remove csv
blood pkg update                        # refresh package.lock
blood pkg lock                          # write package.lock
blood pkg fetch                         # download what's locked
blood pkg why tls                       # which chains pull it in, and what it may do
blood pkg info http                     # source, hash, deps and capabilities
```

Each subcommand and flag is explained in [Packages](packages#blood-pkg).

## cache

`blood cache prune --max-gb N` trims the shared package and build cache, and the parts of this store that can be rebuilt. `--dry-run` reports what it would remove.

## toolchain

```sh
blood toolchain use 0.0.19        # pin this project to a version
blood toolchain install 0.0.19    # download a version
blood toolchain default 0.0.19    # make it the one ~/.blood/bin/blood runs
blood toolchain list              # * marks the version you're running
```

A pinned project switches to its version automatically, downloading it if needed. See [Packages](packages#compiler-version).

## update

`blood update` installs the latest release. `--check` only checks: it exits 0 when you're current, 1 when an update is available, and 2 on error. `--offline` never touches the network. Blood checks for updates only when you run this; it sends no usage data.

## daemon

`blood daemon start|stop|status` manages a resident process that keeps the store in memory between commands. `BLOOD_DAEMON=1` makes `check` and `build` use it. `blood daemon serve --stdio` speaks to one client over standard I/O.

## lsp

`blood lsp` is the language server: diagnostics, hover, go to definition, document and workspace symbols, and folding, from the same store `check` uses. Point your editor's LSP client at it.

## guide

```sh
blood guide            # one screen: a package, the core rules, the workflow
blood guide list
blood guide effects
```

Topics: `overview`, `std`, `language`, `ownership`, `effects`, `bytes`, `packages`, `concurrency`, `testing`, `ui`, `perf`, `ffi`, `style`, `naming` and `traps`. They're short and written for agents as much as people; see [With agents](with-agents).

## Global flags

These go before or after the verb:

| Flag | Effect |
|---|---|
| `--json` | Machine-readable output |
| `--format=tty\|compact\|json` | Output style. Piped output is compact automatically |
| `--color WHEN`, `--no-color` | Colors |
| `--frozen` | Don't read edits from disk; refuse if a file changed |
| `--db DIR` | Use another store |
| `--store-branch NAME` | A separate line of results in the same store, such as one per Git branch |
| `--all-errors` | Every error, not just the first in each function |
| `--self-profile`, `--self-profile-json`, `--self-profile-trace FILE` | Time each stage of the command itself |

## Environment

| Variable | Effect |
|---|---|
| `BLOOD_CC` | The Clang to use |
| `BLOOD_CPU` | The CPU to build for, such as `generic` or `x86-64-v4` |
| `BLOOD_THREADS` | Width of the `PoolTasks` thread pool in your program |
| `BLOOD_JOBS` | Compiler worker count |
| `BLOOD_OBJ_CACHE=0` | Turn off the object cache |
| `BLOOD_DAEMON=1` | Use the resident daemon for `check` and `build` |
| `BLOOD_TOOLCHAIN` | Override the pinned compiler; `local` ignores the pin |
| `BLOOD_TOOLCHAIN_AUTO=0` | Don't download a pinned compiler automatically |
| `BLOOD_OFFLINE=1` | No network access at all |
| `BLOOD_STD_STORE` | Another prebuilt standard library; `0` for none |
| `BLOOD_PKG_CACHE` | Where fetched packages are kept |
| `BLOOD_NO_VERDICT_CACHE=1` | Rerun cached tests |
| `BLOOD_RT_SCRUB=1`, `BLOOD_RT_NOCACHE=1`, `BLOOD_RT_GUARD=1` | Memory debugging in your program. See [Defaults](defaults#memory) |
