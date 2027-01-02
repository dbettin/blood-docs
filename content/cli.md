---
title: The blood command
description: Every Blood tool is a verb of one program called blood.
---

Most daily work needs three verbs: `check`, `test` and `build`. The verbs and flags here are from blood 0.0.30.

- `blood VERB -h` or `blood help VERB` prints the flags for one verb.
- `blood help` lists the everyday verbs.
- `blood --help-all` or `blood help --all` lists every verb with its flags, grouped by task.

## All commands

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
| [`blood rewrite`](#rewrite) | Update older syntax |
| [`blood load`](#load) | Record a checkout in the store |
| [`blood pkg`](#pkg) | Dependencies |
| [`blood cache`](#cache) | Trim cached build results |
| [`blood toolchain`](#toolchain) | Compiler versions |
| [`blood update`](#update) | Install the latest release |
| [`blood lsp`](#lsp) | The language server |
| [`blood guide`](#guide) | Reference cards, offline |
| [Exit status and error codes](#exit-status-and-error-codes) | What a failed command returns |
| [Global flags](#global-flags) | Flags that go with any command |
| [Environment](#environment) | Variables Blood and your programs read |

## The store

The store is where Blood keeps checked results for each checkout. Each function's results are keyed by everything they depend on.

When you edit a file, Blood reads the change from disk and rechecks the functions whose inputs changed. It stops as soon as a result comes out the same as before. [Incremental compilation](incremental) shows this on an example, with timings.

Since 0.0.23 the store is outside your project, in `~/.cache/blood/v1/ws/` (`$XDG_CACHE_HOME/blood` if you set that, or `%LOCALAPPDATA%\blood\cache` on Windows). When the cache passes 10 GiB, Blood deletes the oldest files and the stores of Git worktrees that are gone. You can also delete the `.blood/store*` folders older versions left behind.

| You edit | Blood rechecks | Tests rerun |
|---|---|---|
| A function's body, keeping its signature | That function only. Its callers' type checks are reused | Tests that reach the function |
| A function's signature | The function and its callers | Tests that reach any of them |

A test whose code, dependencies and compiler haven't changed isn't run again. In Blood's own 3.6 million lines, checking a one-line change to a compiler function takes about 0.2 seconds. The [benchmarks](benchmarks#recheck) compare this with Cargo.

`check`, `test` and `build` never change your files. `test --update` and `lint --fix` do change them, and tell you so.

Run every verb in a folder that has a `package.blood` or `workspace.blood`, or below one. Outside a project, `check`, `test` and `build` exit 2 with `no_project`.

## check

```sh
blood check                   # the whole package or workspace
blood check src/parse.blood   # one file
blood check app.parse_row     # one definition
blood --json check            # { "ok": ..., "diagnostics": [...] }
blood check --all-errors      # don't stop at the first error in each function
```

If `package.lock` names a package you haven't downloaded, `check` fetches it first. `test`, `build` and `run` do too. Add `--offline` to get an error instead.

Every diagnostic has a stable code, such as `live_view` or `service_wiring`. [Diagnostics](diagnostics) lists them all, each with its fix.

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

`--list` only plans. It prints each test the run would pick and why, ends with `executed=0`, and runs nothing.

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
| `--trace` | Run one test, seed or `bt1_` token in the VM and print its last 256 events, and its locals if it traps. Add `--seed N` for a seeded test |
| `--timeout SEC`, `--timeout TEST=SEC` | Time limit for all tests, or one |
| `--show-output` | Show what passing tests printed |
| `--update` | Rewrite expected values in the source. This edits your files |
| `--slowest N` | List the N slowest tests |
| `--offline` | Don't download missing packages |

`--release` combines with `--guard` or with one sanitizer. `--fuzz` needs a value, and can't be combined with `--guard`. With `--tsan`, `blood test` turns off the runtime's cache of freed blocks for you.

These environment variables also change how [tests](testing) run:

| Variable | Effect |
|---|---|
| `BLOOD_TEST_TIMEOUT_MS` | The default timeout |
| `BLOOD_NO_VERDICT_CACHE=1` | Ignore cached results |
| `BLOOD_TEST_ALL_REACHING=1` | The same as `--all-reaching` |
| `BLOOD_TEST_VM=1` | Run pure tests in the VM |
| `BLOOD_TEST_CC=clang\|libllvm` | How native tests are compiled |
| `BLOOD_TEST_COHORT=0\|1` | Turn off or on grouping tests into one build |
| `BLOOD_TEST_PROFILE=1` | Print phase timings |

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
| `--emit exe\|cdylib\|staticlib\|dylib\|ir` | A program, a C shared library, a static archive, a [hot-reload image](targets#hot-reload), or LLVM IR with a script that builds it with Clang alone |
| `--export-rt` | A Linux or macOS program that a hot-reload image can plug into. Can't be combined with `--emit` |
| `--opt 0\|1\|2\|3\|s\|z` | Optimization level; `s` and `z` for size |
| `--lto off\|thin\|full` | Link-time optimization |
| `--pgo generate[=DIR]`, `--pgo use=PATH`, `--pgo off` | Profile-guided optimization |
| `--asan`, `--tsan`, `--ubsan` | One sanitizer. `--ubsan` covers C sources; Blood checks its own arithmetic and bounds |
| `--symbols` | Keep symbols. ELF and Mach-O builds include source lines, arguments, locals and struct fields where available, and ELF builds get a build ID. On a Mac, programs and dynamic libraries for Apple systems also get `OUT.dSYM` if `dsymutil` works |
| `--emit-header PATH` | Write a C header for the library's `@export` functions |
| `--rt-prefix NAME` | Rename the runtime's own exported symbols, so two Blood libraries can share a process. Since 0.0.29 a WebAssembly build refuses any name but `blood` |
| `--state-type TYPE` | For `--emit dylib`: the type of the state a hot-reloaded image keeps. It writes `OUT.state-abi.json` beside the image |
| `--target TRIPLE` | Build for another platform. See [Cross-compiling](targets) |
| `--wasm-stack-size BYTES` | For `wasm32` targets, the stack size: a nonzero multiple of 16, 1 MiB by default. New in 0.0.27 |
| `--offline` | Don't download missing packages |

Overflow checks stay on in every mode.

On Linux and macOS, a program built with `--asan` doesn't use the runtime's cache of freed blocks. That lets ASan report a read of a freed block.

You don't need `BLOOD_RT_NOCACHE=1` for it, and `BLOOD_RT_NOCACHE=0` won't turn the cache back on. For a `--tsan` build you run yourself, set `BLOOD_RT_NOCACHE=1`.

`blood build --std-store DIR` builds the standard library into an empty DIR, for trying out a changed `std`. Run that same `blood` in another project with `BLOOD_STD_STORE=DIR` to use it.

## run

```sh
blood run                        # the manifest's entry
blood run tools/gen.blood        # one file with a main
blood run app.main -- --port 80  # arguments after --
```

`run` takes `--dev`, `--release`, `--symbols`, `--target` and `--offline`, like `build`. A program exits 101 when it traps and 1 on an uncaught failure.

## lint

```sh
blood lint                       # everything
blood lint --fix --dry-run       # show the fixes it would make
blood lint --fix                 # make them
blood lint --dead --entry app.main
```

`blood lint` checks for soundness problems, [style](style) and naming. `--dead` lists definitions nothing reaches from the `--entry` names (repeat `--entry` for several).

Each finding is either a `warning` or an `advice`. `blood lint` exits 1 if it found a warning, and 0 if it found only advice. A `blood-lint.json` at the project root configures it:

```json
{ "allow": ["bool_param_flag"], "affine": ["app.Handle"], "lexicon": true }
```

- `allow` turns rules off. If it names a rule that doesn't exist, `blood lint` exits 2.
- `affine` lists types that are made only of copyable values but that you left without `@derive(Copy)` on purpose. `unmarked_copy` skips them.
- `lexicon: true` turns on the naming rules.

### Every lint

These are all the rules in 0.0.30, from `compiler/lint/types.blood`. `--fix` rewrites code for the rules marked "fix":

| Rule | Level | Flags |
|---|---|---|
| `unused_local` | warning | A local that's never read |
| `diverging_binary_operand` | warning | An operator with a side that never returns, such as `fail` |
| `unused_closure_param` | warning | A closure parameter that's never read |
| `shadowed_param` | advice | A local that shadows a parameter |
| `empty_catch_swallow` | warning | A `catch` arm that swallows the failure by returning a fixed value |
| `silent_catch` | warning | A catch-all arm that neither fails again, reports the failure, nor returns an error value |
| `silent_try_discard` | advice | A `try` whose result is thrown away, along with any failure |
| `unused_pure_result` | advice | The ignored result of a call that has no other effect. Write `let _ = ...` to discard it |
| `todo_left_in_prod` | warning | `@todo` left in code that isn't a test |
| `assertless_test` | warning | A test with no `assert`, `fail`, `?` or check call |
| `conditional_assert` | warning | A test whose every check sits in a branch some run skips |
| `sleep_in_test` | warning | A test that really sleeps |
| `blocking_sleep_in_task` | warning | `std.time.sleep` in a concurrent task. Use `std.tasks.sleep` |
| `unwired_export` | warning | A public, tested definition that no production code reaches. Since 0.0.27 it also checks `pkg/`, `docs/` and `std/` folders, so move test-only helpers into `*_tests.blood` or mark them `priv` |
| `duplicate_match_arm` | warning | A `match` arm that repeats an earlier pattern |
| `irrefutable_let_assert` | warning | `let assert` with a pattern that always matches |
| `bare_interp_access` | warning | `"$user.name"` or `"$items[0]"`, which print the whole value and then the text. Write `${user.name}` |
| `unsafe_text_push_byte` | warning | `std.text.push_byte` with a byte not proven to be ASCII |
| `unchecked_hash_mul` | warning | Checked multiplication by a mixing constant in hashing code, which traps on overflow |
| `redundant_self_copy` | warning, fix | A copy of a value that copies anyway |
| `needless_clone` | warning, fix | A copy of a literal |
| `clone_in_loop` | warning | A copy that allocates on every loop iteration |
| `needless_get_cloned` | advice, fix | `get_cloned` used only to match or borrow. Becomes `get_view` |
| `clone_then_clear` | advice | Cloning a collection right before clearing it |
| `loop_transient_buffer` | advice | A heap buffer made fresh on every loop iteration that never leaves it |
| `discarded_allocating_call` | advice | An allocation built and dropped at once, such as an unused interpolated string |
| `remove_front_in_loop` | advice | `Vec.remove(0)` in a loop |
| `eager_front_compact` | advice | `copy_within(0, off, rem)` then `truncate(rem)` on every call |
| `reverse_pop_drain` | advice | `reverse()` followed by popping in a loop to consume in order |
| `while_push_grow` | advice | A `while` loop that grows a `Vec` one `push` at a time without `reserve` |
| `map_double_probe` | advice | `contains` followed by a read of the same key |
| `large_copy_struct` | advice | A `@derive(Copy)` struct over the size limit |
| `checked_arith_in_wrap_helper` | advice | An `@overflow(wrap)` function calling an `@inline` helper that does checked arithmetic |
| `redundant_overflow_wrap` | advice | `@overflow(wrap)` on a function with no arithmetic to wrap |
| `unmarked_copy` | advice | A type made only of copyable values without `@derive(Copy)`. Since 0.0.23 `--fix` leaves it to you, because `Copy` changes who owns the value |
| `dead_provide_arena` | advice, fix | `provide { std.mem.Arena }` around code that never uses the arena |
| `unused_needs` | advice | A `needs` entry nothing in the function uses |
| `unused_fails` | advice | A `fails` entry nothing in the function raises |
| `bool_param_flag` | advice | A function or service operation with several `bool` parameters. Since 0.0.29 it checks private ones too |
| `swappable_str_params` | advice | A function with consecutive `str` parameters that are easy to swap |
| `redundant_is_before_match` | advice | `if x is …` followed at once by `match x` |
| `manual_for_else` | advice | A search loop that sets a variable and breaks. Use `for ... else` |
| `omitted_default_field` | advice | A struct pattern that leaves out a field with a default and has no `..`. New in 0.0.29 |

`"cache_keys": true` in `blood-lint.json` turns on eight more rules, which only check Blood's own compiler. Since 0.0.24, `blood lint` exits 2 if that file has a key it doesn't know.

Since 0.0.27 the naming rules run only with `lexicon: true`, on public items outside the compiler's own `blood` namespace: `banned_knob_name`, `error_other_variant`, `endian_suffix_missing`, `retired_std_alias`, `lex_stutter_error` (warning), `lex_stutter_type`, `lex_banned_suffix`, `lex_of_prefix`, `lex_make_constructor` and `derive_output_concat` (warning).

`banned_knob_name` wants names spelled out. It flags a name ending in `Opts` or `Cfg`, and since 0.0.28 also `Ctx`, `Ctrl` and `Err`.

Since 0.0.28 it checks private types, services and traits as well as public ones. A private `struct RenderCtx` gets this advice:

```text
main.blood:4:1: advice lint[banned_knob_name] (lx.RenderCtx): private struct `lx.RenderCtx` ends with `Ctx`; spell out `Context` | fix: rename `lx.RenderCtx` to end with `Context` instead of `Ctx`
```

Since 0.0.29, `lexicon: true` also turns on seven rules against API bloat, all advice: `forwarding_twin`, `str_to_bytes_forwarder`, `trivial_alias`, `trivial_is_predicate`, `default_boilerplate`, `into_param_order` and `lex_try_parse`. `shared_core_fan_in` flags a private helper that three or more public functions only wrap.

Some rules only check Blood's own repository, and run only with `"blood_repo": true` in `blood-lint.json`: `ambient_libc` (`pkg/http/`, `pkg/ui/`), `feature_other` and `wildcard_enum_match` (`compiler/`), `multi_letter_generic` (`std/`), and since 0.0.29 `multi_namespace_file` and `mixed_namespace_dir`. Since 0.0.29 `blood lint` also downloads locked packages you don't have yet, unless you pass `--offline`.

## map

`map` prints an overview of a codebase, so you don't have to open its files:

```sh
blood map --sig 'std.text.*'     # every public signature in a module
blood map src --docs             # what each item in a folder is for
blood map '*parse*'              # find a name
blood map main.blood --outline   # one file's items
blood map --deps                 # which modules depend on which
blood map --hotspots             # the most-used definitions
```

| Flag | Effect |
|---|---|
| `PATH\|GLOB` | Folders, files or name patterns |
| `'#HASH'` | Definitions with this [content hash](content-addressing), or one that starts with it |
| `--in DIR`, `--file PATH` | Limit to a folder or file. Repeatable |
| `--sig`, `--docs` | Show signatures, doc comments |
| `--deps` | Module dependencies |
| `--hotspots` | Definitions with the most callers |
| `--outline` | Items in file order |
| `--kind fn\|type\|trait\|impl\|test` | Only one kind of item |
| `--names` | Names only |
| `--all` | List every match. With `--sig`, print all of them in full instead of a short index once there are more than 40 |
| `--limit N` | At most N results |

`map` and `show` cover `std`, every workspace member and the packages you've added.

`--smells` is gone since 0.0.29, and so is the `smells` field in `--json`. For code nothing uses, run `blood lint --dead`.

`--deps` prints the 25 module-to-module edges with the most uses, then any dependency cycles. Pass `--limit N` to see more. A path that doesn't exist makes `map` exit 1 with `error: no file or directory named '...'` (`not_found` with `--json`).

## show

```sh
blood show std.text.join                     # source
blood show --sig std.text.join               # signature
blood show --docs std.sys.Fs.write_atomic    # signature and docs
blood show --callers app.parse_row           # who calls it
blood show --callers --all app.parse_row     # and who calls those, all the way up
blood show --callers --kind types app.Row    # where a type is used
blood show --expanded app.Config             # the code its @derive writes
blood show std.Vec std.Map                   # several at once
```

Ask for several names in one call, since each call opens the store again. `--all` only works with `--callers`.

## profile

`blood profile ENTRY` builds a program, runs it, and prints a one-screen diagnosis. The flags choose what it measures. [Performance](performance) groups them by what you want to find:

| Flag | Effect |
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
| `--save TAG`, `--compare TAG` | Keep a run; later, exit 2 if instructions, allocations or copies went up, or 1 if no benchmark matches the saved run |
| `--profdata PATH` | Read a PGO profile: which code ran most (counts, not time) |
| `--bin PATH`, `--cdylib`, `--release` | Profile a prebuilt binary or a library; build optimized |
| `--limit N`, `--target TRIPLE` | Rows to show; another platform |
| `-- ARGS` | Arguments for the program |

Two combinations are refused with exit 2. `--against` doesn't go with `--threads`; to race at a fixed thread count, set `BLOOD_THREADS` instead. `--lines` needs raw addresses, so it doesn't go with `--sampler sigprof`; use `--sampler perf` on Linux, `--sampler sample` or `xctrace` on macOS, or `--sample` without `--lines`.

## bench

`blood bench` runs every public `bench_*` function, written as [Performance](performance#writing-benchmarks) describes.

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

## rewrite

`blood rewrite` brings older code up to date. It prints a diff and writes nothing until you add `--apply`:

```sh
blood rewrite --to 0.0.30 --from 0.0.29           # preview what a release needs
blood rewrite --to 0.0.30 --from 0.0.29 --apply   # make the changes
blood rewrite --pass ffi-links --apply            # move Ffi's OS sections to Ffi.links
blood rewrite --pass explicit-visibility          # preview one kind of change
```

| Flag | What it does |
|---|---|
| `--in DIR` | Limits it to one folder. |
| `--allow-dirty` | Lets it run when Git has uncommitted changes. |
| `--to` | Runs the rules that ship with a release. Only 0.0.24, 0.0.26, 0.0.27, 0.0.28 and 0.0.29 have any so far. The 0.0.28 rules only print notes; the 0.0.29 rules make 103 renames and print 262 notes. The 0.0.30 file has no rules, so `--to 0.0.30` only moves the `toolchain:` pin. |

Run `blood pkg update` before `--to`. [Upgrading to a new release](migrations#upgrading-to-a-new-release) lists what `--to` needs from your checkout.

`blood rewrite --list` names the passes, and [Built-in passes](migrations#built-in-passes) says what each one does. One of them, `explicit-visibility`, marks every unmarked item `pub`. Look afterwards for any you want `priv`.

To apply renames and rewrites you write yourself, put them in a file and run `blood rewrite FILE` ([Migration files](migrations) has the format).

## load

You mostly need `load` for large checkouts and CI, because other verbs read your edits on their own. `blood load DIR` records a checkout in the store and checks all of it.

DIR is the package or workspace root, not a member's folder. `--stage-only` is quicker: it records the files without checking them.

## pkg

```sh
blood pkg add csv                       # one of Blood's own packages
blood pkg add github:owner/repo@v1.0.0  # a Git tag or a full commit hash
blood pkg add ../shared                 # a workspace member
blood pkg remove csv
blood pkg update                        # refresh package.lock
blood pkg lock                          # write package.lock
blood pkg fetch                         # download what's locked
blood pkg why tls                       # which chains pull it in, and what it may do
blood pkg info http                     # source, hash, deps and capabilities
blood pkg search sqlite                 # look through Blood's own packages
blood pkg search --sig parse            # and their signatures
blood pkg show bibtex                   # one package's API, before you add it
blood pkg graph                         # which workspace member needs which
```

Each subcommand and flag is explained in [Using packages](packages#blood-pkg).

`blood pkg update --dry-run` prints what an update would change and writes nothing. Each updated package's line also shows what it may now do that it couldn't before, and what it dropped:

- `+Net` or `-Fs` for capabilities
- `+ffi` for C calls
- `+callback:NAME` for callbacks

With `--offline` or `BLOOD_OFFLINE=1` it works from packages already in the cache, and fails if one is missing.

If the update needs authority you haven't granted, it prints the lines to paste and exits 3, as `add` does.

## cache

`blood cache prune --max-gb N` trims the compiled code all checkouts share, and the parts of this checkout's store that can be rebuilt. `--dry-run` reports what it would remove.

## toolchain

```sh
blood toolchain use {{VERSION}}        # pin this project to a version
blood toolchain install {{VERSION}}    # download a version
blood toolchain default {{VERSION}}    # make it the one ~/.blood/bin/blood runs
blood toolchain list              # * marks the version you're running
```

In a [pinned project](packages#compiler-version), `blood` switches to the pinned version automatically and downloads it if needed. Since 0.0.23, each release refuses a pin older than itself unless you set `BLOOD_TOOLCHAIN`.

To raise the pin, run `blood toolchain use {{VERSION}}`. Downloads and `default` don't work on Windows yet.

## update

`blood update` installs the latest release. `--offline` never touches the network.

`--check` only looks for a new release. It exits with one of these codes:

- 0 when you're up to date
- 1 when an update is available
- 2 on error

Blood never checks for updates on its own, and it sends no usage data.

`blood update` reads the stable release index at `https://anoma.ly/release` (`BLOOD_RELEASE_URL` overrides it). It installs an archive only when its SHA-256 digests match. If it reports that no stable release is published yet, rerun the [install script](getting-started#install-blood).

## lsp

Point your editor's LSP client at `blood lsp`, the language server. It serves diagnostics, hover, go to definition, document and workspace symbols, and folding from the same store `check` uses. [Editor support](getting-started#editor-support) has the setup, and what it can't do yet.

## guide

```sh
blood guide            # one screen: a package, the core rules, the workflow
blood guide list
blood guide effects
```

The topics are `overview`, `std`, `language`, `ownership`, `effects`, `bytes`, `packages`, `concurrency`, `testing`, `ui`, `perf`, `ffi`, `style`, `naming`, `traps` and `upgrading`. They're short and written for [agents](with-agents) as well as people.

## Exit status and error codes

Every verb exits with one of these:

| Status | Means |
|---|---|
| 0 | It worked |
| 1 | The command ran and failed: code was refused, a test failed, `lint` found a warning, `map` found no such path |
| 2 | Blood refused the command itself: a bad flag or operand, no project, a store it can't use, a test filter that matches nothing |
| 3 | `blood pkg` needs capabilities you haven't granted. Nothing was written |

A few verbs say more: `update --check` exits 1 when a release is available, and `profile --compare` exits 2 on a regression. Programs you build have their own codes, listed under [Runtime traps and exit codes](diagnostics#runtime-traps-and-exit-codes).

When a command is refused before it runs, `--json` prints an object with a stable `error` code instead of `diagnostics`:

```sh
$ blood --json show
{"ok":false,"error":"missing_operand","message":"show requires NAME","verb":"show"}
```

| `error` | Cause | Exit |
|---|---|---|
| `missing_command`, `unknown_command`, `retired_command` | No verb, a verb Blood doesn't have, or one it removed (the message names the replacement) | 2 |
| `unknown_flag`, `missing_value` | A flag the verb doesn't take, or one left without its value. The object also has `flag` | 2 |
| `missing_operand`, `extra_operand`, `bad_operand` | An argument missing, one too many, or one of the wrong form | 2 |
| `no_project`, `no_store` | No `package.blood` or `workspace.blood` here or above; no store for a read-only command | 2 |
| `cache_inside_checkout`, `invalid_slot`, `invalid_lock_name`, `not_a_dir`, `unusable_cache`, `cache_io` | The store can't be used: the cache folder is inside the checkout, a slot name is malformed, a path isn't a folder, or the cache can't be written or read | 2 |
| `not_found` | `map` or `show` found no such path or name | 1 for `map`, 2 for `show` |

`blood pkg` uses its own shape: `code` holds the code and `error` the message. A missing grant is `"code":"authority_required"` with exit 3, and a `required` list holding the lines to paste. Any other `pkg` failure is `"code":"error"` with exit 1.

Code that Blood refuses isn't reported this way. It comes back as a list of diagnostics, described in [JSON output](diagnostics#json-output).

## Global flags

You can put these before or after the verb:

| Flag | Effect |
|---|---|
| `--json` | Machine-readable output |
| `--format=tty\|compact\|json` | Output style. Piped output is compact automatically |
| `--color WHEN`, `--no-color` | Colors |
| `--frozen` | Use `package.lock` as it is and stay off the network. Before 0.0.24 this did what `--read-only-store` does now |
| `--read-only-store` | Don't read edits from disk; refuse if a file changed. Since 0.0.28 `test` and `build` still download a package's [prebuilt C archives](package-format#ffi-and-link) |
| `--slot NAME` | Use a separate, named store for this checkout. Can't be combined with `--db` or `BLOOD_DB` |
| `--db DIR` | Deprecated: use `--slot`, or `BLOOD_CACHE_DIR` to move the whole cache. Uses the store in DIR. Since 0.0.26, a store another workspace uses exits 2, except with `blood load`, which rebinds it to this checkout |
| `--store-branch NAME` | The branch name a store belongs to, `main` by default. A store has one, and any other name is refused, so pass a new `--slot NAME` with it. `blood test` doesn't take this flag |
| `--all-errors` | Every error, not just the first in each function |
| `--self-profile`, `--self-profile-json`, `--self-profile-trace FILE` | Time each stage of the command itself |

## Environment

| Variable | Effect |
|---|---|
| `BLOOD_CC` | The Clang to use |
| `BLOOD_LIBLLVM` | The libLLVM to compile with in process. See [LLVM and Clang](llvm#libllvm-or-clang) |
| `BLOOD_RELEASE_CC`, `BLOOD_DEV_CC` | `clang` or `libllvm`, for optimized and `--dev` builds |
| `BLOOD_LLVM_BIN` | The folder to take LLVM tools from, before the usual places |
| `BLOOD_CPU` | The CPU to build for, such as `generic` or `x86-64-v4` |
| `BLOOD_THREADS` | Width of the `PoolTasks` thread pool in your program, `1` to `4096`. Other values fall back to the CPU count |
| `BLOOD_JOBS` | Compiler worker count |
| `BLOOD_OBJ_CACHE=0` | Turn off the object cache |
| `BLOOD_DB` | Deprecated, like `--db`: the store folder |
| `BLOOD_CACHE_DIR` | Another folder for the whole cache: an absolute path outside the checkout. [Using Blood in CI](getting-started#using-blood-in-ci) caches it |
| `BLOOD_CACHE_MAX_GB` | The size limit for the cache, 10 GiB unless you change it. `0`, `off` or `none` turns pruning off |
| `BLOOD_TOOLCHAIN` | Override the pinned compiler; `local` ignores the pin. Also the only way to run a pin older than the compiler |
| `BLOOD_TOOLCHAIN_AUTO=0` | Don't download a pinned compiler automatically |
| `BLOOD_TOOLCHAIN_REPO`, `BLOOD_RELEASE_REPO` | The GitHub repository compilers come from. See [Using packages](packages#environment) |
| `BLOOD_OFFLINE=1` | No network access at all |
| `BLOOD_RELEASE_URL` | Where `blood update` looks for releases |
| `BLOOD_CALLS=1` | Turn on the local command log, `~/.blood/calls.jsonl`. It's off unless you set this |
| `BLOOD_STD_STORE` | Another prebuilt standard library; `0` for none |
| `BLOOD_PKG_CACHE` | Where fetched packages are kept |
| `BLOOD_PKG_OFFICIAL_REPO`, `BLOOD_PKG_ALLOW_LOCAL=1` | Where Blood's own packages come from; let fetched packages use local repositories. See [Using packages](packages#environment) |
| `BLOOD_GIT` | The `git` to run for `blood pkg`, as an absolute path |
| `BLOOD_NO_VERDICT_CACHE=1` | Rerun cached tests |
| `BLOOD_RT_SCRUB=1`, `BLOOD_RT_NOCACHE=1`, `BLOOD_RT_GUARD=1` | Memory debugging in your program. See [Memory](memory#the-allocator) |
| `BLOOD_RT_GUARD_UNDERFLOW=1`, `BLOOD_RT_GUARD_QUARANTINE=N` | With `BLOOD_RT_GUARD=1`: put the guard page before each allocation, and how many freed blocks to hold back before reuse (65536 by default, `0` never reuses) |
| `BLOOD_RT_LOCKDEP=1` | Trap with `deadlock` when your program takes locks in an order that could deadlock |
