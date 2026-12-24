# Blood Playground

A hands-on tutorial for the [Blood](https://blood-lang.org) programming language, written
against [Blood v0.0.22](https://github.com/anomalyco/blood/releases/tag/v0.0.22).
Every lesson is a `.blood` file full of comments and **tests that pass**. Read the
comments, run the tests, then break things and see what the compiler says.

> [!NOTE]
> This is a personal learning project and is not affiliated with the Blood project.
> Blood is [early pre-alpha](https://github.com/anomalyco/blood#readme): its syntax changes
> between releases with no backward compatibility, so some lessons may need updates on newer
> versions. Its cryptography and TLS are unaudited; see Blood's
> [security notes](https://github.com/anomalyco/blood/blob/dev/.github/SECURITY.md).

## Setup

You need macOS 15+ on Apple Silicon, or Linux on x86-64 or arm64. Windows is
[experimental](https://github.com/anomalyco/blood/blob/dev/docs/windows-bootstrap.md).
The full requirements are in Blood's [Get started](https://github.com/anomalyco/blood#get-started) section.

1. Install Blood with the official [installer](https://github.com/anomalyco/blood/blob/dev/tools/install/install.sh):

   ```sh
   curl -fsSLO https://github.com/anomalyco/blood/raw/HEAD/tools/install/install.sh && sh install.sh
   export PATH="$HOME/.blood/bin:$PATH"   # also add this line to ~/.zshrc or ~/.bashrc
   blood --version
   ```

2. Clone this repository and run the tests:

   ```sh
   git clone https://github.com/davidamunga/blood-playground.git
   cd blood-playground
   blood test
   ```

   The first run downloads the `http` package used in lesson 15 and builds a local cache in
   `.blood/`, so it takes a while. Later runs only re-check what changed.

Optional: Blood has [editor support](https://github.com/anomalyco/blood/tree/dev/editors) for
Neovim, Zed, Tree-sitter and TextMate, and the compiler includes a language server (`blood lsp`).

## How to use it

```sh
blood test                                  # run every test
blood test lessons/03_control_flow.blood    # one lesson
blood test -k "closures"                    # tests whose name matches
blood test --show-output -k dbg             # see dbg() output
```

The best way to learn: change an `assert` so it fails, or delete a `mut`, a
`move` or a `.clone()`, and read the error. Blood's messages say how to fix it.

## Lessons (in order)

Each lesson links to the official guide page that covers the same topic in more depth.
You can read the same guides offline with `blood guide <topic>`.

| # | Lesson | What you learn | Official docs |
|---|------|----------------|---------------|
| 01 | [basics](lessons/01_basics.blood) | `let`, integer and float types, conversions (`.to_u64()`), constants, chars, tuples | [language](https://github.com/anomalyco/blood/blob/dev/docs/guide/language.md) |
| 02 | [strings](lessons/02_strings.blood) | `"$x"` and `"${expr}"`, trim, split, join, find, slicing, raw and block strings | [bytes and text](https://github.com/anomalyco/blood/blob/dev/docs/guide/bytes.md) |
| 03 | [control flow](lessons/03_control_flow.blood) | `if` as an expression, `match` with guards, `for`, `while`, stateful `loop`/`continue(...)` | [language](https://github.com/anomalyco/blood/blob/dev/docs/guide/language.md) |
| 04 | [functions](lessons/04_functions.blood) | borrow / `mut` / `move` params, methods (`Type.fn`), generics, `requires`/`ensures`, refined types | [language](https://github.com/anomalyco/blood/blob/dev/docs/guide/language.md) |
| 05 | [structs & enums](lessons/05_structs_enums.blood) | defaults, `..update`, `@derive`, variants with data, `match`, `is`, `let ... else`, `Box` trees | [language](https://github.com/anomalyco/blood/blob/dev/docs/guide/language.md) |
| 06 | [collections](lessons/06_collections.blood) | `Vec` (`[i]` vs `get_cloned` vs `get_view`), filter/map/fold, `Map`, `Set`, arrays and slices | `blood guide std` |
| 07 | [errors](lessons/07_errors.blood) | `Option`, `fails { E }`, `fail`, `?`, `??`, `catch`, `try`, `Result` | [effects](https://github.com/anomalyco/blood/blob/dev/docs/guide/effects.md) |
| 08 | [ownership](lessons/08_ownership.blood) | one owner, `.clone()`, views, `Box`, `std.mem.take`, `linear` types | [ownership](https://github.com/anomalyco/blood/blob/dev/docs/guide/ownership.md) |
| 09 | [traits & closures](lessons/09_traits_closures.blood) | `trait`/`impl`, derived vs hand-written traits, `{ x => ... }` closures, `fn` pointers | [language](https://github.com/anomalyco/blood/blob/dev/docs/guide/language.md) |
| 10 | [services](lessons/10_services.blood) | `needs` / `provide`, `MemFs`, test clock, captured stdout, your own services and wrapping layers | [effects](https://github.com/anomalyco/blood/blob/dev/docs/guide/effects.md) |
| 11 | [defer](lessons/11_defer.blood) | `defer` (reverse order), `errdefer`, closing files safely | [effects](https://github.com/anomalyco/blood/blob/dev/docs/guide/effects.md) |
| 12 | [concurrency](lessons/12_concurrency.blood) | `all`, `race`, `race_ok`, `par_map`, deterministic task tests | [concurrency](https://github.com/anomalyco/blood/blob/dev/docs/guide/concurrency.md) |
| 13 | [testing](lessons/13_testing.blood) | asserts, `dbg`, seeded tests, property tests with `std.Tape` and shrinking | [testing](https://github.com/anomalyco/blood/blob/dev/docs/guide/testing.md), [`verify`](https://github.com/anomalyco/blood/blob/dev/pkg/verify/README.md) |
| 14 | [json](lessons/14_json.blood) | `@derive(std.Json)`, encode/decode, round trips, `Cursor` for single fields | `blood guide std` |
| 15 | [http server](lessons/15_http_server.blood) | adding a dependency and granting its capabilities, hand-written routes, a typed JSON API with `@derive(http.Api)`, shared state with `Mutex`, testing servers without a socket | [`http` package](https://github.com/anomalyco/blood/blob/dev/pkg/http/README.md), [packages](https://github.com/anomalyco/blood/blob/dev/docs/guide/packages.md) |
| 16 | [ui counter](lessons/16_ui_counter.blood) | a native GPU window with the `ui` package: `State` / `Msg` / `draw` / `on`, layout with `col` and `row`, styles, clicking buttons in a headless test window | [ui guide](https://github.com/anomalyco/blood/blob/dev/docs/guide/ui.md), [`ui` package](https://github.com/anomalyco/blood/blob/dev/pkg/ui/README.md) |
| ★ | [main.blood](main.blood) | **Capstone:** a word-frequency CLI that combines most of the above | [examples](https://github.com/anomalyco/blood/tree/dev/examples) |

Run the capstone:

```sh
blood run -- sample.txt
TOP=3 blood run -- sample.txt
echo "a b a c a" | blood run
```

Run the HTTP servers from lesson 15 (Ctrl-C to stop):

```sh
blood run playground.web.hello_server.main   # http://localhost:8787/hello/you
blood run playground.web.notes_server.main   # http://localhost:8788/notes

curl -X POST localhost:8788/notes -H 'Content-Type: application/json' -d '{"text":"milk"}'
curl -X PUT localhost:8788/notes/1 -H 'Content-Type: application/json' -d '{"text":"oat milk"}'
curl localhost:8788/notes
curl -i -X DELETE localhost:8788/notes/1
```

Open the counter window from lesson 16 (macOS needs Xcode Command Line Tools 16.3+;
Linux needs Vulkan and the packages listed in the [`ui` README](https://github.com/anomalyco/blood/blob/dev/pkg/ui/README.md)):

```sh
blood run playground.counter.window.main
```

## Gotchas found while writing this

These are things the compiler actually rejected while I wrote these lessons. Blood's own
[traps guide](https://github.com/anomalyco/blood/blob/dev/docs/guide/traps.md) lists more.

1. **Bare number literals need a type.** `assert 7 / 2 == 3` is refused (`untyped_literal`).
   Annotate one side (`let n: u64 = 7`) or add a suffix (`7u64`).
2. **`$` inside a string is interpolation**, even in what looks like a path. Write `$$` for a literal `$`.
3. **Storing a borrowed value needs `.clone()`.** For example, `map.insert(word.clone(), n)` when `word` is borrowed.
4. **`Option.map` takes its value by `move`:** `o.map { move x => x * 2 }`.
5. **Every `catch` arm must return the same type as the call it guards.** To produce a different type, wrap the call in `try { ... } catch { ... }`.
6. **Don't name a test exactly like a type.** `test "Box" { ... }` was refused, because a title starting with a type name is treated as belonging to that type.
7. **Closures in `if`/`while`/`for` headers need parentheses:** `if (v.any { x => x > 2 }) { ... }`.
8. **There's no `let mut`, no `as`, no `+` on strings, no `/* */`, and no imports.**
9. **Only a `main` (or a test) may provide `std.sys.Host`**, which means full machine access. A helper like `fn serve()` is refused, so each server in lesson 15 gets its own `main`.
10. **Dependencies must be granted capabilities.** `blood pkg add http` won't edit anything until you add the `caps` and `grants` it prints to `package.blood`.
11. **To catch an enum error like `http.RouteConflict`, bind the whole value** (`conflict => ...`). The `{ .. }` pattern only works for structs.
12. **A port may already be taken.** The servers use 8787 and 8788 because 8080 is often in use by something else.
13. **`ui` needs `allow_ffi: true`** in `package.blood`, because it calls native windowing code.

## About `blood lint`

`blood check` is clean. `blood lint` prints many `unwired_export` warnings. That only
means `main` never calls the lesson functions, which is expected in a tutorial and isn't a real problem.
It also prints advice about the downloaded `http` package's own code, which you can ignore.

## References

**Blood**

- [blood-lang.org](https://blood-lang.org): the official website
- [Source code and README](https://github.com/anomalyco/blood) (the default branch is `dev`)
- [Releases](https://github.com/anomalyco/blood/releases): changelogs; this tutorial targets [v0.0.22](https://github.com/anomalyco/blood/releases/tag/v0.0.22)
- [Issues](https://github.com/anomalyco/blood/issues): report Blood bugs there, not here

**Guides** (also available offline with `blood guide <topic>`)

- [Guide index](https://github.com/anomalyco/blood/blob/dev/docs/guide/README.md)
- [Language](https://github.com/anomalyco/blood/blob/dev/docs/guide/language.md) ·
  [Ownership](https://github.com/anomalyco/blood/blob/dev/docs/guide/ownership.md) ·
  [Effects and services](https://github.com/anomalyco/blood/blob/dev/docs/guide/effects.md) ·
  [Concurrency](https://github.com/anomalyco/blood/blob/dev/docs/guide/concurrency.md) ·
  [Testing](https://github.com/anomalyco/blood/blob/dev/docs/guide/testing.md) ·
  [Packages](https://github.com/anomalyco/blood/blob/dev/docs/guide/packages.md) ·
  [Traps](https://github.com/anomalyco/blood/blob/dev/docs/guide/traps.md)
- [Style guide](https://github.com/anomalyco/blood/blob/dev/docs/blood-style.md)
- [Compile targets](https://github.com/anomalyco/blood/blob/dev/docs/targets.md), including WebAssembly

**Examples and packages**

- [Official examples](https://github.com/anomalyco/blood/tree/dev/examples)
- [`http` package](https://github.com/anomalyco/blood/blob/dev/pkg/http/README.md), used in lesson 15
- [`verify` package](https://github.com/anomalyco/blood/blob/dev/pkg/verify/README.md): property tests and model checking
- [`ui` package](https://github.com/anomalyco/blood/blob/dev/pkg/ui/README.md) and [UI guide](https://github.com/anomalyco/blood/blob/dev/docs/guide/ui.md), used in lesson 16

**AI coding agents**

- [Blood's agent skill](https://github.com/anomalyco/blood/blob/dev/skills/blood/SKILL.md). Paste
  `Set up Blood from https://github.com/anomalyco/blood and read its skill.` into a coding agent.
  This playground was written with help from that skill.

**Built-in docs**

- `blood guide`: an overview on one screen
- `blood guide list`: all topics (`language`, `ownership`, `effects`, `concurrency`, `testing`, `ui`, ...)
- `blood guide std`: everyday standard library signatures
- `blood show --docs std.Vec.sort_by`: the docs for any definition
- `blood map --sig 'std.text.*'`: every function in a module
