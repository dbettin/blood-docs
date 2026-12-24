# Todo

A native macOS todo app written in [Blood](https://github.com/anomalyco/blood),
built to try out Blood's native `ui` library. One window, one file: type a todo,
hit **Add**, toggle switches to complete, ✕ to delete.

> **Pre-alpha warning.** Blood is early pre-alpha with **no backward
> compatibility before 1.0**, and it changes frequently — sometimes daily.
> The compiler is pinned here (`mise.toml`: `0.0.19`), and the `ui` package
> fetches at the matching version, so this project builds as-is. But the
> "Gotchas" section below, the API shapes, and even the guide syntax were all
> true of 0.0.19 and may be stale within days. **When something breaks or a
> guide contradicts the code, check the upstream repo
> ([anomalyco/blood](https://github.com/anomalyco/blood)) for a related or
> already-fixed issue before trusting any of this document at face value** —
> including the gotchas we wrote down ourselves.

## Requirements

- macOS 15+ on Apple Silicon
- Xcode Command Line Tools (the `ui` package compiles Objective-C/Metal host code)
- [mise](https://mise.jdx.dev) — the repo root pins the Blood compiler via
  `mise.toml` (`github:anomalyco/blood = "0.0.19"`), so every command below runs
  through `mise x --`

## The blood skill

`mise.toml` declares Blood's agent skill (`skills/blood` from the upstream
repo, pinned to the `v0.0.19` tag and locked in `mise.lock`) and links it into
`.agents/skills/blood` — the directory most coding agents read. `mise install`
fetches it; `mise skills ls` lists it; `mise skills sync` re-links it.

The links under `.agents/skills/` are symlinks into each machine's mise data
directory, so they are **not committed** — mise records them in
`.git/info/exclude`. What *is* committed is `mise.toml` (the declaration) and
`mise.lock` (the pinned commit + checksum), so everyone gets the same skill
files. Bump the skill by moving `ref` (and running `mise skills upgrade`).

The skill is the single best reference for Blood syntax, the standard library,
and the CLI — worth reading before working on this app, and it ships with
`std.sig`/`pkg.sig` signature dumps for the pinned version.

## Running

```sh
mise x -- blood run            # check, build, launch (incremental)
mise x -- blood run --dev      # -O0, faster compiles while iterating
mise x -- blood run --release  # -O3
```

`blood run` is the dev loop: it re-checks, rebuilds only what changed, and execs
the app. Close the window (or Cmd-Q) to quit.

## Building a binary

```sh
mise x -- blood build todo.main -o todo-app   # or dist/todo-app, /tmp, anywhere
./todo-app
```

`blood build -o` writes wherever you point it — there is no `dist/` convention.
The `.gitignore` covers `.blood/`, object files, and the built binary.

## Testing and checking

```sh
mise x -- blood check          # types, ownership, lints (fast, incremental)
mise x -- blood lint main.blood
mise x -- blood test           # runs sibling *_tests.blood + reachable tests
```

The inner loop is edit → `blood test` (it skips untested code like `main()`);
`blood check` + `blood lint` are the finish gate.

## The app

`main.blood` follows the standard Blood UI shape — a `Msg` enum, a `State`
struct, a `draw` function, and an `on` update handler:

```blood
enum Msg { Add, Toggle(u64), Remove(u64), Draft(str) }

struct Item { text: str, done: bool = false }
struct State { items: Vec<Item>, draft: str = "" }

fn draw(s: State, mut v: ui.View<Msg>) { ... }   // declarative tree
fn on(mut s: State, move msg: Msg, move cmds: ui.Cmds<Msg>) -> ui.Cmds<Msg> { ... }

pub fn main() -> u8 {
    provide { ui.WindowHost } {
        ui.run("Todos", 420.0, 520.0, State { items: [] }, draw, on)
    }
}
```

- `ui.run` (in `ui` itself) drives one dark standard window. `on` takes the
  commands sink by `move` and returns it. The newer multi-window runner is
  `ui.app.run` in the separate `ui.app` package — `on` there takes `mut cmds`
  and returns `()`.
- `provide { ui.WindowHost }` belongs in `main`'s **body**, not its `needs`
  row — `service_wiring` rejects it in `needs`.
- Text input: `v.field(key, label, value, spec, { move text => Msg.Draft(text) })`
  emits on every change; the engine keeps caret/selection/undo state per key.
- Switches and buttons come from `ui.kit`; styles are interned with
  `v.style(ui.Style { ... })`.

## Project layout

```
.
├── main.blood       # the whole app
├── package.blood    # one dep: ui (allow_ffi, allow_callbacks)
├── package.lock     # pins dep contents
├── AGENTS.md        # blood's scaffold notes (for coding agents)
├── mise.toml        # pins the blood compiler + declares its agent skill
├── mise.lock        # pins the skill commit and checksums
├── .gitignore
├── .agents/skills/blood  # symlink to the skill (per-machine, git-excluded)
└── .blood/          # generated: fetched packages + build store
```

`package.blood` needs no `ffi:` section of its own — `Dep { allow_ffi: true }`
lets `main` provide `ui.WindowHost`, and the `ui` package's own C/Metal sources
link once. **Do not add a local `ffi:` block copying the ui sources** — they get
compiled a second time and `ld` fails with ~175 duplicate ObjC symbols.

## Gotchas (learned the hard way, on 0.0.19)

> These were true when written. Re-verify against upstream before working
> around one — several may be fixed bugs rather than language rules.
> Upstream status checked 2026-12-23 against the issue tracker (the project
> was getting a burst of reports the day this was written; expect churn).

- **`provide { ui.WindowHost }` in `main`'s body, not its `needs` row.** The
  `blood guide ui` example uses `needs`, but `service_wiring` rejects it there
  (the `.Unsafe` hint is a red herring; `caps: [.Unsafe]` isn't a valid
  manifest field). **Partly reported upstream:** [#357](https://github.com/anomalyco/blood/issues/357)
  covers the misleading `.Unsafe` hint when `main` needs its own extern service
  (status: In review, fix pending), and
  [#539](https://github.com/anomalyco/blood/issues/539) covers the same
  refusal for workspace members that gain a dependent (closed, fix landed on
  `dev` after 0.0.19). The exact "guide's own example uses `needs`" form may
  not be filed yet — worth checking #357/#539 and the tracker before working
  around it on the next release.
- **A local `ffi:` section in your own `package.blood` breaks the link** — your
  C sources get compiled *and* the `ui` dep's identical sources get compiled
  again → 175 duplicate ObjC symbols. No `ffi:` field at all is correct.
  *Not reported upstream as of 2026-12-23* (nearest relative:
  [#229](https://github.com/anomalyco/blood/issues/229), `ui` failing to build
  as an external `.Blood` dep on Linux — open, assigned). Candidate issue.
- **`ui.examples` is broken for external projects.** Its example files declare
  namespaces (`ui.checklist`, `ui.smoke`, …) that don't match the package name,
  so any external project depending on it gets 42 load rejections.
  *Not reported upstream as of 2026-12-23.* Candidate issue.
- **`ui.app.run` needs the `ui.app` dep.** `ui.run` lives in `ui` itself; if
  `ui.app` is missing from `deps`, `ui.app.run` is an unbound name.
- **`Msg` enums with `str` payloads can't be `@derive(Copy)`** — plain `enum`
  (as in `simple_field_tests.blood` in `pkg/ui`).
- **`Vec.get`/`remove` fail** with `std.NotFound`; use `view_of()[i]` for reads
  and `?? default` or `try/catch` for `remove`.
- **`bg` lives on `ui.Style`**, not `ui.Box` (Box is layout-only; `pad` on a
  Box overrides `Style.pad`).
- **A build that fails oddly?** `.blood/store-main/k2-objects/` is the object
  cache; `rm -rf` it to force a cold rebuild.

## Updating the compiler

```sh
# bump the pin in mise.toml (e.g. "github:anomalyco/blood" = "0.0.20")
# and move the skill ref to the matching tag in the same edit
mise install                  # fetches the skill, re-links it, warns on drift
mise x -- blood pkg update    # refetch Blood packages at the new version
mise x -- blood check && mise x -- blood test
```

Blood's own packages are locked to the compiler's version, so always run
`blood pkg update` after a bump, and expect `package.lock` churn.

A `postinstall` hook in `mise.toml` guards the skill/compiler pairing: it
reads both versions from the config after every install and warns when they
disagree (`blood 0.0.19 but blood skill ref v0.0.20 — run: mise skills
upgrade blood`). It's a warning, not a wall — a bad ref also fails the skill
fetch outright, since a missing tag is a hard error.

## Upstream references

- Repo: https://github.com/anomalyco/blood — the `ui` library lives in `pkg/ui`,
  examples in `pkg/ui/examples/` (`checklist.blood` is the closest relative)
- Issues: https://github.com/anomalyco/blood/issues — check here before
  believing anything in this README (see the pre-alpha warning above)
- `blood guide ui` — the native UI guide (widgets, layout, motion, text fields)
- `blood guide std` — standard library signatures
- `blood guide packages` / `blood guide ffi` — manifests, capabilities, FFI
- The skill file at `skills/blood/SKILL.md` (shipped with the compiler under
  `share/skill/`) is written for coding agents and is the best single reference.