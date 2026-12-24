<div align="center">

<img src="assets/bloodlings.png" alt="A deadpan red blood drop, spattered with blood, reading a book" width="200">

# Bloodlings

</div>

Bloodlings teaches you to read and write [Blood](https://github.com/anomalyco/blood) by fixing small broken programs.
It follows the model of [Ziglings](https://codeberg.org/ziglings/exercises) and [Rustlings](https://github.com/rust-lang/rustlings).

Each exercise teaches one idea, and the last section has six projects to build. Comments at the top of the file explain the idea and tell you what to fix.
An exercise does not compile, or its `test` block fails. You fix the code until `blood test` passes.

> [!WARNING]
> Blood is pre-alpha and changes a lot. This course pins Blood 0.0.19.
> Syntax that you learn here can change in a later Blood version.

## Before you start

You need:

- macOS 15 or later on Apple silicon, or Linux on x86-64 or arm64.
- Clang 16 or later. On macOS, the Xcode Command Line Tools supply it.
- Git.

Blood does not support Windows well yet. See the [Blood README](https://github.com/anomalyco/blood#get-started) for the full list of platforms.

## Install Blood

Do these steps one time. The commands work in Zsh and in Bash.

1. Download the installer:

   ```zsh
   curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh
   ```

2. Run the installer:

   ```zsh
   sh install.sh
   ```

3. Add Blood to your `PATH` in this terminal:

   ```zsh
   export PATH="$HOME/.blood/bin:$PATH"
   ```

4. Add the same line to `~/.zshrc` (or `~/.bashrc`) so that new terminals find Blood.

5. Check the installation:

   ```zsh
   blood --version
   ```

   The command prints a version, for example `blood 0.0.19`.

You do not need to install the pinned version yourself.
`package.blood` pins the compiler, and `blood` downloads that version when it first runs here.

## Start the course

1. Get the course:

   ```zsh
   git clone https://github.com/mcncl/bloodlings
   ```

2. Go into the folder:

   ```zsh
   cd bloodlings
   ```

3. Start the runner:

   ```zsh
   ./bloodlings watch
   ```

   The runner checks the exercises in order and stops at the first one that fails.
   It shows the compiler output and your progress.
   The first run downloads the packages that the course uses, so it needs an internet connection.

4. Open the exercise that the runner names, for example `exercises/01_hello.blood`.

5. Read the comments at the top of the file.

6. Fix the code and save the file.

   The runner checks the exercises again each time you save.
   When an exercise passes, the runner goes to the next one.

## Runner commands

| Command | What it does |
| --- | --- |
| `./bloodlings` | Check the exercises in order. Stop at the first one that fails. |
| `./bloodlings watch` | Do the same, then check again each time you save an exercise. Press Ctrl-C to stop. |
| `./bloodlings hint` | Show the hint for the current exercise. |
| `./bloodlings hint 07` | Show the hint for exercise 07. |
| `./bloodlings run 07` | Check exercise 07 only. |
| `./bloodlings list` | Show which exercises pass. |
| `./bloodlings check` | Check that each exercise fails, its solution passes, it has a hint, and the curriculum lists it. CI runs this. |

If you do not have Clang, run the tests on Blood's interpreter:

```zsh
BLOODLINGS_ENGINE=vm ./bloodlings watch
```

The interpreter cannot run exercises 35, 37, 40, 43, 46, 53, 56, 61, 62, 65 and 66. These exercises need Clang.

To start an exercise again, restore it from Git:

```zsh
git restore exercises/07_interpolation.blood
```

## Where to look when you are stuck

1. Read the compiler output. Blood errors often name the fix.
2. Run `./bloodlings hint`.
3. Run `blood guide language`, or another topic from `blood guide list`. The guide works offline.
4. Compare your code with the file in `solutions/`. Try the hint first.

## Curriculum

The course has 66 exercises in ten sections.

### 1. Basics

| # | Exercise | You learn |
| --- | --- | --- |
| 01 | `hello` | `namespace`, `fn`, `test` and `assert` |
| 02 | `variables` | `let` is mutable; Blood has no `let mut` |
| 03 | `integer_types` | Integer types and `untyped_literal` |
| 04 | `conversions` | `.to_u64()` instead of `as` |
| 05 | `overflow` | Checked arithmetic and the `integer_overflow` trap |
| 06 | `if_expressions` | `if` gives a value and needs `else` |
| 07 | `interpolation` | `"$name"` and `"${expr}"` |
| 08 | `building_strings` | No `+` on `str`; `push` on your own copy |
| 09 | `for_loops` | `for`, `0..n` and `1..=n` |
| 10 | `loop_state` | `loop (..)`, `continue(..)` and `break value` |
| 11 | `vectors` | `Vec`, `push`, `len()` and the `bounds_check` trap |

### 2. Structs, enums and match

| # | Exercise | You learn |
| --- | --- | --- |
| 12 | `structs` | Fields and default values |
| 13 | `methods` | `fn Type.name(..)` methods and constructors |
| 14 | `enums_and_match` | Variants with data and exhaustive `match` |
| 15 | `options` | `.Some`, `.None`, `if x is` and `??` |
| 16 | `let_else` | `let .Some(v) = x else { .. }` |
| 17 | `match_guards` | `x if cond =>` arms and arm order |
| 18 | `tuples` | `(A, B)`, `.0` and `.1` |
| 19 | `closures` | Inline closures such as `xs.filter { x => .. }` |

### 3. Errors

| # | Exercise | You learn |
| --- | --- | --- |
| 20 | `fails` | `fails { E }` in a signature and `fail .Variant` |
| 21 | `question_mark` | `?` passes a failure to the caller |
| 22 | `fallback` | `??` gives a value when a call fails |
| 23 | `try_catch` | `try { .. } catch { E { .. } => .. }` |
| 24 | `results` | `try f()` keeps a failure as a `Result<T, E>` |
| 25 | `defer` | `defer` runs cleanup on every exit |
| 26 | `errdefer` | `errdefer` runs cleanup only on failure |

### 4. Ownership

| # | Exercise | You learn |
| --- | --- | --- |
| 27 | `borrows` | Parameters are read borrows |
| 28 | `mut_arguments` | `mut x: T` and `f(mut x)` at the call |
| 29 | `move_arguments` | `move x: T` keeps a value without a copy |
| 30 | `use_after_move` | A moved variable is empty until you assign it again |
| 31 | `clone` | `.clone()` makes a second owner |
| 32 | `views` | A live view blocks changes to its source |
| 33 | `copy_types` | `@derive(Copy)` for small values |
| 34 | `linear_types` | A `linear` value must be used exactly once |

### 5. Effects and services

| # | Exercise | You learn |
| --- | --- | --- |
| 35 | `needs` | `needs { S }` names the services that a function uses |
| 36 | `provide` | `provide { L } { .. }` chooses a layer, such as `std.sys.Clock.Fixed` |
| 37 | `mem_fs` | Test file code with `std.sys.MemFs` |
| 38 | `own_service` | Declare a `service` and write a `layer` |
| 39 | `wrapping_layers` | A layer that calls the layer below it |
| 40 | `capture_output` | `std.sys.Stdio.Capture` in tests |

### 6. Testing

| # | Exercise | You learn |
| --- | --- | --- |
| 41 | `debugging` | `dbg(..)` shows a value and gives it back |
| 42 | `seeded_tests` | `(seed: u64, mut random: std.Tape)` and shrinking |
| 43 | `property_tests` | `verify.property` from the `verify` package |
| 44 | `contracts` | `requires` and `ensures` |
| 45 | `refined_types` | `type Percent = u64 where self <= 100` |
| 46 | `model_checking` | A `verify` model that checks every reachable state |

### 7. Concurrency

| # | Exercise | You learn |
| --- | --- | --- |
| 47 | `scoped_tasks` | `scope`, `fork` and `Task.join_ok` |
| 48 | `all` | `all { .. }` runs tasks at the same time and waits for each result |
| 49 | `race` | `race { .. }` keeps the first result and cancels the rest |
| 50 | `timeouts` | `with_timeout(..)` and `std.tasks.Timeout` |
| 51 | `channels` | `std.sync.Channel` between tasks |
| 52 | `atomics` | `std.sync.Atomic` for a shared counter |
| 53 | `parallel_map` | `std.tasks.par_map` with `std.tasks.PoolTasks` |

### 8. @derive

| # | Exercise | You learn |
| --- | --- | --- |
| 54 | `derive_eq_show` | `@derive(Eq, Show)` for `==` and `"${x}"` |
| 55 | `derive_json` | `@derive(std.Json)` and `@std.Json(rename: ..)` |
| 56 | `derive_cli` | `@derive(cli.Command)` for a command-line parser |

### 9. Bytes

| # | Exercise | You learn |
| --- | --- | --- |
| 57 | `bytes_buffer` | `std.bytes.Bytes`: decimal text and raw bytes |
| 58 | `byte_slices` | `[u8]` views, `d[a..b]` and `find_byte` |
| 59 | `utf8` | `from_utf8_slice` and `from_utf8_lossy` |
| 60 | `reader` | `std.bytes.Reader`, big-endian and little-endian |

### 10. Projects

Each project is a whole program in one file. When its tests pass, run it with `blood run`.
The comments at the top of the file show the command.

| # | Exercise | You build |
| --- | --- | --- |
| 61 | `search` | A command-line tool that finds text in files and folders |
| 62 | `todo` | A to-do list that saves to a JSON file |
| 63 | `life` | The Game of Life, animated in your terminal |
| 64 | `calculator` | A calculator that reads sums, with brackets |
| 65 | `web_server` | A web server that answers your browser |
| 66 | `blood_trail` | A game in your terminal, where you leave a trail of blood |

## Build next

When you finish the course, build one of these. They use Blood's own packages, and each one teaches something new.

| Build | You learn | Packages |
| --- | --- | --- |
| A file browser in your terminal | Folders, lists and keyboard focus | `tui` |
| A GitHub star counter | Web requests, and tests that need no network | `http` |
| A link shortener | Routes, SQL and stored data | `http`, `bsqlite` |
| A blog generator | Markdown, HTML and many files | `md` |
| A drum machine | Sound waves, rhythm and WAV files | `audio` |

Start a project outside this folder, then add a package:

```zsh
blood new browser
cd browser
blood pkg add tui
```

Some packages need permissions, for example to use the network. Then `blood pkg add` changes nothing and prints the lines to add to `package.blood`.
Add them, then run `blood pkg lock`. A `tui` project also needs the line `ffi: Ffi {}`, which the command does not print. The course's own `package.blood` shows all of them.
`blood guide packages` lists every package.

## How the repository works

| Path | Contents |
| --- | --- |
| `exercises/` | The broken exercises. The number at the start of a name sets the order. |
| `solutions/` | One working version of each exercise. |
| `hints/` | One hint for each exercise. |
| `bloodlings` | A short launcher. It runs `blood run runner/main.blood`. |
| `runner/` | The runner, written in Blood, with its own `package.blood` and tests. |
| `site/` | The [bloodlings.dev](https://bloodlings.dev) site generator, written in Blood. Its lesson editor is Blood compiled to WebAssembly. |
| `assets/` | The Bloodlings mascot, and the drop that falls from him on the home page. |
| `package.blood` | The package manifest. It pins the Blood version and adds the `tui` and `verify` packages. |
| `package.lock` | The exact versions of the packages. |
| `wrangler.jsonc` | The Cloudflare Workers settings for the site. |

The runner copies one exercise at a time into `.bloodlings/current/`, then runs `blood test`.
`blood run` checks the runner's build each time, so each command takes about 2 seconds to start.
The package loads only that folder, because a syntax error in any loaded file stops the whole package.
Do not run `blood test` in the repository root yourself. It tests only the last exercise that the runner copied.

## Add an exercise

1. Write the broken exercise in `exercises/NN_name.blood`. Give it a new `namespace`.
2. Put a short explanation and the task in comments at the top of the file.
3. Write the working version in `solutions/NN_name.blood`. Change only the lines that the learner must fix.
4. Write the hint in `hints/NN_name.txt`.
5. Add the exercise to the curriculum above.
6. Run the check:

   ```zsh
   ./bloodlings check
   ```

   The check prints `All exercises fail as shipped and pass with their solutions.`

Use `blood guide` and the [guide cards](https://github.com/anomalyco/blood/tree/HEAD/docs/guide) as the source of truth for syntax.
Do not assume that Rust syntax works. Test every exercise with the real compiler.
Write comments, hints and documentation in [ASD-STE100](https://www.asd-ste100.org/) Simplified Technical English, with UK spelling.

## Change the Blood version

1. Change `toolchain` in `package.blood`.
2. Make the same change in `runner/package.blood` and `site/package.blood`.
3. Run `./bloodlings check`.
4. Fix each exercise or solution that the check reports.

CI runs the same check on each push and pull request.
Each week, CI also runs the check on the latest Blood release, so that a new release that breaks an exercise shows quickly.

## Build the site

The site at [bloodlings.dev](https://bloodlings.dev) comes from this repository.
A Blood program in `site/` turns the README, the exercises and the hints into HTML.
It also runs each exercise and shows the failure on the lesson page, so a build takes more than a minute.
The lesson editor is `site/web.blood`, compiled to WebAssembly. It highlights the learner's code and shows the learner's changes.
The same file holds `site/drip.blood`, which moves the blood that drips from the mascot on the home page.
It also holds `site/poke.blood`, which bends the mascot when a visitor pokes him.

The editor build needs Clang 19 or later and `wasm-ld`. On Debian and Ubuntu, install the `clang-19` and `lld-19` packages, and put `/usr/lib/llvm-19/bin` first on your `PATH`.

```zsh
cd site
blood pkg fetch
blood run
```

`blood pkg fetch` gets the packages that the site uses. `blood run` writes the site to `site/dist/`.
Each push to `main` builds the site and deploys it to Cloudflare Workers.
The deploy needs the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` repository secrets.
`wrangler.jsonc` holds the Cloudflare settings.

## Licence

Bloodlings uses the [MIT licence](LICENSE).
