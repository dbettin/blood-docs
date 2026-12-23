---
title: Working with agents
description: Blood was built to be written by coding agents as well as people. Point an agent at these docs, its skill and the compiler's machine-readable output.
---

## Start an agent on Blood

Paste this into Claude Code, Amp, Codex or any coding agent:

```text
Set up Blood from https://github.com/anomalyco/blood and read its skill.
```

The agent installs the compiler and reads [`skills/blood/SKILL.md`](https://github.com/anomalyco/blood/blob/main/skills/blood/SKILL.md), a short file covering current syntax, everyday standard library signatures, common mistakes and the command-line workflow. [The Blood skill](agent-skill) covers installing it by hand and what's in it. `blood new` also writes an `AGENTS.md` into each new project that points at the same guides.

## Give an agent these docs

Every page on this site is also plain Markdown:

| URL | What it is |
|---|---|
| [`/llms.txt`](llms.txt) | An index of every page with a one-line summary, in the [llms.txt](https://llmstxt.org) format |
| [`/llms-full.txt`](llms-full.txt) | All guide pages in one Markdown file, about 340 KB. The std reference is left out; fetch its pages one at a time |
| [`/std-reference.md`](std-reference.md) | The [std reference](std-reference): every public std item with its signature and docs, one page per area |
| `/<page>.md` | One page as Markdown, such as [`/effects.md`](effects.md) |

Each page also has a **Copy for agent** button that copies the page as Markdown, and a **Copy prompt** button that copies a short prompt pointing an agent at it. A request with `Accept: text/markdown` gets the Markdown instead of HTML.

Every Blood block in the Markdown is code that compiled when the site was built. Agents copy examples, so wrong examples spread; here, they're tested.

## The loop that works

Agents do best with a tight loop and exact errors. Blood's is:

1. Edit.
2. `blood test`. It rechecks only what changed and runs only the tests that could be affected, usually in well under a second.
3. Once at the end, `blood check` and `blood lint` over everything, and `blood build` for binaries.

Piped output is compact. `--json` gives machine-readable results for `check`, `test` and `lint`:

```sh
blood --json check     # { "ok": false, "diagnostics": ["[check] rejected live_view: ..."] }
blood --format=compact test
```

## Errors that say how to fix them

Diagnostics name a stable code and usually the fix. This is what `blood check` prints when a refined type can't be proved:

```text
[check] rejected type_mismatch: expected `probe.Percent`, found `u64`; the checker cannot
prove this value is in 0..=100 on this path: guard it first (`if v <= 100 { .. }`, with `v`
the value) or construct it with `probe.Percent(x)`, which checks the rule and traps, or
`probe.Percent.check(x)`, which answers an `Option`
```

The [diagnostics reference](diagnostics) lists the codes.

## Typed holes

Write `?1: Type` where you don't know the code yet. `blood check` refuses it and reports the type it needs and every local in scope:

```blood refused=typed_hole
pub fn area(w: u64, h: u64) -> u64 { ?1: u64 }
```

```text
[check] rejected typed_hole: $h0 : u64
  borrow w : u64
  borrow h : u64 (probe.hole.area) at hole.blood:2:38
```

An agent can fill holes one at a time with the compiler's help, instead of guessing.

## Look things up instead of guessing

```sh
blood guide std                          # everyday std signatures on one screen
blood guide effects                      # one topic, offline
blood show --sig std.text.join           # pub fn std.text.join(parts: Vec<str>, sep: str) -> str
blood show --docs std.sys.Fs.write_atomic
blood map --sig 'std.text.*'             # every public signature in a module
blood map --sig 'csv.*'                  # a package you've added
```

These work offline and match the installed compiler exactly, which matters while the language is changing quickly. The [blood guide](blood-guide) page shows every card as 0.0.19 prints it.

## Why effects help agents

A signature says what a function can touch. An agent asked to change pure parsing code can see from `needs` that it can't reach the network or the disk, and a test can swap any service for an in-memory one without the agent building mocks. Package [capabilities](capabilities) mean a dependency an agent adds can't do more than the manifest grants.

## Build agent tools in Blood

[`blood-mcp`](https://github.com/dbettin/blood-mcp) is a [Model Context Protocol](https://modelcontextprotocol.io) SDK written in Blood, with servers and clients over stdio and Streamable HTTP. A server implements the `mcp.Handler` service in a layer, so its tools can declare `needs` like any Blood function, and tests can provide fakes.
