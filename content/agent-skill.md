---
title: The Blood skill
description: How to install skills/blood/SKILL.md, the agent skill that ships with Blood, and what's in it.
---

## What the skill is

Blood changes between releases, and a model's training data lags behind. The skill teaches a coding agent the current syntax, everyday std signatures, the workflow and the traps. It's a short Markdown file in the Blood repository, [`skills/blood/SKILL.md`](https://github.com/anomalyco/blood/blob/main/skills/blood/SKILL.md), written in the [Agent Skills](https://agentskills.io) format. The `name` and `description` at the top let an agent load it only when a task touches Blood.

```text title="SKILL.md"
---
name: blood
description: Write, test and ship Blood code, or work on the Blood compiler. Use when a task
  touches `.blood` files, a `package.blood` or `workspace.blood`, a Blood store directory,
  `@derive`, the compiler under `compiler/`, or a Blood diagnostic that needs decoding.
---
```

The skill is pinned to a release. Each compiler ships its own copy, in `~/.blood/toolchains/v<version>/share/skill/`, and that copy says which version it matches at the top. The 0.0.21 copy says `The v0.0.21 snapshot matches the syntax below`. The file in the repository at the v0.0.21 tag still says `v0.0.19` there and in its manual install script, but the rest of it is the same as the shipped copy.

## Install it

The quickest way is to let the agent do it. Paste this into Claude Code, Amp, Codex or another coding agent:

```text
Set up Blood from https://github.com/anomalyco/blood and read its skill.
```

To install it by hand, copy the skill folder into the folder your agent reads skills from. The copy that ships with your compiler is complete, so you don't need the repository:

```sh
S=~/.blood/toolchains/v0.0.21/share/skill
mkdir -p .agents/skills && cp -r "$S" .agents/skills/blood        # for this project
mkdir -p ~/.claude/skills && cp -r "$S" ~/.claude/skills/blood    # Claude Code, every project
```

Copy the whole folder, because `SKILL.md` links to the files next to it. The repository's `skills/blood` at the matching tag (`git clone --depth 1 --branch v0.0.21 https://github.com/anomalyco/blood`) works too, but it lacks the generated `std.sig` and `pkg.sig`. The main branch can be ahead of your compiler.

Every project made with `blood new` also gets an `AGENTS.md`, which most agents read on their own:

```text title="AGENTS.md"
This is a Blood package (`package.blood` + `.blood` files).
Run `blood guide` for syntax/laws, `blood guide std` for typed stdlib signatures, and `blood guide list` for all topics.
Run `blood check` and `blood test` after edits (both auto-sync disk).
```

## What's in it

| Part | Covers |
|---|---|
| The loop | Edit, then `blood test`. `check`, `lint` and `build` once at the end |
| Write this, not that | A table of current syntax next to the old or Rust-like form an agent will reach for |
| Everyday std signatures | Text, bytes, `Vec`, `Map`, `Option`, `Result`, files, stdio, JSON and paths, with exact types. The same card as [`blood guide std`](blood-guide#std) |
| Already exists | Blood's own packages by area, so an agent adds a dependency instead of writing a CSV parser |
| A project | Requirements and the smallest manifest |
| Ownership, naming, pitfalls | The rules agents trip on most |
| The CLI | Every verb and its flags |
| Install | The installer, and a checksum-verified manual install |

Next to it:

| File | Covers |
|---|---|
| `references/language.md` | The full syntax reference |
| `references/errors.md` | Every diagnostic code with its fix. Generated from the compiler's code list, and shown on [Diagnostics](diagnostics) |
| `references/traps.md` | Runtime traps, refusals, clone traps and what's missing. See [Not here yet](not-yet) |
| `examples/` | Small programs that are compiled and tested with the skill |
| `std.sig`, `pkg.sig` | Every public std and first-party package definition, one line each, for an agent to search with `rg`. Only in the copy shipped with the compiler |

## Common mistakes

From the skill's own table:

| Write | Not |
|---|---|
| `let i: u64 = 0`, then `i += 1` | `let mut` |
| `.Some(x)`, `.None`, `.Ok(x)` | `Some(x)`, `Option.Some { value: x }` |
| `x.to_u64()` | `x as u64` |
| `"hi $name (${u.age + 1})"` | `+` on strings |
| `f(mut x)`, `f(move x)` at the call | `f(x)` for a `mut` or `move` parameter |
| `fn f(x: T) -> U needs { S } fails { E }` | `needs` and `fails` before `-> U` |
| `xs.filter { x => x.ok }` | `\|x\| x.ok` |
| `provide { std.mem.Arena } { ... }` | `region { ... }` |
| `std.sys.Stdio.write_out(s)?` | `std.os.print`, which needs C access |
| `v.get_view(i)` | `v.get(i)?`, which clones |

## Help from the compiler

- `blood guide`, `blood show --sig` and `blood map --sig` answer lookups offline from the installed version, so an agent can check instead of guessing. See [blood guide](blood-guide).
- Each diagnostic has a stable code and a fix, and `--json` makes them easy to parse. See [Diagnostics](diagnostics).
- `blood test` reruns only what an edit could affect, so an agent can test after every change. See [The blood command](cli).

For the full workflow, see [Working with agents](with-agents).
