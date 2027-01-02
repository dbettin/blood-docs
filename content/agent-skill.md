---
title: The Blood skill
description: Blood ships a short Markdown file that teaches coding agents its syntax.
---

## What the skill is

Blood changes from one release to the next. A model's training data lags behind. The skill gives a coding agent what it can't get from training:

- the current syntax
- the everyday std signatures
- the workflow
- the traps

It's a short Markdown file in the Blood repository, [`skills/blood/SKILL.md`](https://github.com/anomalyco/blood/blob/HEAD/skills/blood/SKILL.md), written in the [Agent Skills](https://agentskills.io) format. The `name` and `description` at the top let an agent load it only when a task touches Blood.

```text title="SKILL.md"
---
name: blood
description: Write, test and ship Blood code, or work on the Blood compiler. Use when a task
  touches `.blood` files, a `package.blood` or `workspace.blood`, a Blood store directory,
  `@derive`, the compiler under `compiler/`, or a Blood diagnostic that needs decoding.
---
```

The skill is pinned to a release. Each compiler ships its own copy in `~/.blood/toolchains/v<version>/share/skill/`, with the version it matches named near the top; the 0.0.26 copy says `The v0.0.26 snapshot matches the syntax below`.

Don't go by that line in the repository's file. At the v0.0.26 tag it still says `v0.0.25`.

## Install it

To have an agent install it, paste this into Claude Code, Amp or whichever coding agent you use:

```text
Set up Blood from https://github.com/anomalyco/blood and read its skill.
```

To install it yourself, copy the skill folder to wherever your agent reads skills from. You don't need the repository for this, because the copy that ships with your compiler is complete:

```sh
S=~/.blood/toolchains/v{{VERSION}}/share/skill
mkdir -p .agents/skills && cp -r "$S" .agents/skills/blood        # for this project
mkdir -p ~/.claude/skills && cp -r "$S" ~/.claude/skills/blood    # Claude Code, every project
```

Copy the whole folder, because `SKILL.md` links to the files next to it. You can also take `skills/blood` from the repository at the matching tag (`git clone --depth 1 --branch v{{VERSION}} https://github.com/anomalyco/blood`), though that copy lacks the generated `std.sig` and `pkg.sig`.

Use the tag. The main branch can be ahead of your compiler.

`blood new` also writes an `AGENTS.md` into every project. Most agents read that file without being told to:

```text title="AGENTS.md"
This is a Blood package (`package.blood` + `.blood` files).
Run `blood guide` for syntax/laws, `blood guide std` for typed stdlib signatures, and `blood guide list` for all topics.
Run `blood check` and `blood test` after edits (both auto-sync disk).
```

## Contents

| Part | Covers |
|---|---|
| The loop | Edit, then `blood test`. `check`, `lint` and `build` once at the end |
| Write this, not that | A table of current syntax next to the old or Rust-like form agents tend to write |
| Everyday std signatures | Text, bytes, `Vec`, `Map`, `Option`, `Result`, files, stdio, JSON and paths, with exact types. The same card as [`blood guide std`](blood-guide#std) |
| Already exists | Blood's own packages by area, so an agent adds a dependency instead of writing a CSV parser |
| A project | Requirements and the smallest manifest |
| Ownership, naming, pitfalls | The rules agents trip on most |
| The CLI | Every verb and its flags |
| Install | The installer, and a checksum-verified manual install |

`SKILL.md` links to these files in the same folder:

| File | Covers |
|---|---|
| `references/language.md` | The full syntax reference |
| `references/errors.md` | Every diagnostic code with its fix. Generated from the compiler's code list, and shown on [Diagnostics](diagnostics) |
| `references/packages.md` | Blood's own packages, with the capabilities each one needs |
| `references/traps.md` | Runtime traps, refusals, clone traps and what's missing. See [Missing features](missing-features) |
| `examples/` | Small programs that are compiled and tested with the skill |
| `std.sig`, `pkg.sig` | Every public std and first-party package definition, one line each, for an agent to search with `rg`. Only in the copy shipped with the compiler |

## Common mistakes

These rows come from the skill's own table:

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

The compiler gives an agent more help:

- [`blood guide`](blood-guide), `blood show --sig` and `blood map --sig` look up syntax and signatures offline from the installed version.
- Every [diagnostic](diagnostics) has a stable code and a fix. Add `--json` to get them in a form an agent can parse.
- [`blood test`](cli) reruns only what an edit could affect, so an agent can afford to run it after every change.

[Working with agents](with-agents) describes that loop.
