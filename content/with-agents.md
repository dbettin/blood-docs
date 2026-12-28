---
title: Working with agents
description: Coding agents guess at Blood's syntax unless you give them something to read.
---

Before a coding agent writes any Blood, point it at the skill file or at these docs.

## Start an agent on Blood

Paste this into Claude Code, Amp, Codex or any coding agent:

```text
Set up Blood from https://github.com/anomalyco/blood and read its skill.
```

The agent installs the compiler and then reads [`skills/blood/SKILL.md`](https://github.com/anomalyco/blood/blob/HEAD/skills/blood/SKILL.md). That short file has the current syntax, everyday standard library signatures, common mistakes and the command-line workflow. To install the skill by hand, or to see what's in it, read [The Blood skill](agent-skill). Each project made with `blood new` also gets an `AGENTS.md` that points at the same guides.

## Give an agent these docs

Every page on this site is also available as Markdown:

| URL | What it is |
|---|---|
| [`/llms.txt`](llms.txt) | An index of every page with a one-line summary, in the [llms.txt](https://llmstxt.org) format |
| [`/llms-full.txt`](llms-full.txt) | All guide pages in one Markdown file, about 400 KB. The standard library's module pages are left out; fetch them one at a time |
| [`/std.md`](std.md) | The [standard library](std): the everyday calls, then a link to each module's page with every public item |
| `/<page>.md` | One page as Markdown, such as [`/effects.md`](effects.md) |

The **Copy for agent** menu on each page copies the page as Markdown, copies a short prompt that points an agent at the page, or opens the Markdown file. If you fetch a page with `Accept: text/markdown`, you get the Markdown instead of HTML. Every Blood block in that Markdown compiled and was tested when the site was built.

## Connect over MCP

Agents can also search and read these docs through the [MCP](https://modelcontextprotocol.io) server at `/mcp` on this site. It's written in Blood with the [Bloody MCP SDK](https://github.com/dbettin/bloody-mcp), a community project that's also unaffiliated with the Blood team. Agents get four read-only tools:

| Tool | What it does |
|---|---|
| `search_docs` | Searches every page and section heading, best matches first |
| `read_page` | Returns one page as Markdown, by slug, such as `effects` |
| `list_pages` | Lists every page by section, with a one-line summary |
| `lookup_std` | Finds a std item, such as `std.Vec.push`, and returns its signature and docs |

Each page is also an MCP resource named `blood-docs://<slug>`. The index is `blood-docs://llms.txt`. Add the server to your client's config, using this site's address:

```json
{
  "mcpServers": {
    "blood-docs": { "type": "http", "url": "https://<this site>/mcp" }
  }
}
```

The [package index](packages/) has its own server at `/packages/mcp`, with `search_packages`, `get_package`, `list_source` and `read_source`. Add it the same way.

The server implements MCP 2026-07-28. Older versions of the protocol opened a session with `initialize`, and the server refuses clients that still do. To run it locally instead, clone the [site's repository](https://github.com/dbettin/blood-docs), run `blood build docsmcp.main -o docsmcp` at its root, then run `docsmcp stdio dist` as a stdio server.

## Edit, test, check

After each edit, have the agent run `blood test`. It rechecks only what changed and runs only the tests the change could affect. That usually takes well under a second. When the work is done, have it run `blood check` and `blood lint` over everything, plus `blood build` if you need binaries.

When output goes to a pipe, Blood switches to its compact format. For `check`, `test` and `lint`, `--json` prints machine-readable results:

```sh
blood --json check     # { "ok": false, "diagnostics": ["[check] rejected live_view: ..."] }
blood --format=compact test
```

## Diagnostics

Each diagnostic has a stable code that you can look up in the [diagnostics reference](diagnostics). Most also tell you how to fix the problem. Here `blood check` can't prove that a `u64` fits `probe.Percent`, a refined type whose values must be in 0..=100:

```text
[check] rejected type_mismatch: expected `probe.Percent`, found `u64`; the checker cannot
prove this value is in 0..=100 on this path: guard it first (`if v <= 100 { .. }`, with `v`
the value) or construct it with `probe.Percent(x)`, which checks the rule and traps, or
`probe.Percent.check(x)`, which answers an `Option`
```

## Typed holes

Where you don't know the code yet, write `?1: Type`. `blood check` refuses it but reports the type it needs and every local in scope:

```blood refused=typed_hole
pub fn area(w: u64, h: u64) -> u64 { ?1: u64 }
```

```text
[check] rejected typed_hole: $h0 : u64
  borrow w : u64
  borrow h : u64 (probe.hole.area) at hole.blood:2:38
```

An agent can fill holes one at a time and check each one with the compiler.

## Looking up signatures

```sh
blood guide std                          # everyday std signatures on one screen
blood guide effects                      # one topic, offline
blood show --sig std.text.join           # pub fn std.text.join(parts: Vec<str>, sep: str) -> str
blood show --docs std.sys.Fs.write_atomic
blood map --sig 'std.text.*'             # every public signature in a module
blood map --sig 'csv.*'                  # a package you've added
```

These commands work offline and always match the installed compiler. The [blood guide](blood-guide) page shows every reference card as {{VERSION}} prints it.

## Effects and capabilities

A function without a `needs` list can't reach the network or the disk, and an agent editing pure parsing code can see that from the signature. A test can swap any service in that list for an in-memory one with `provide`; the agent never builds mocks. Package [capabilities](capabilities) limit each dependency to what your manifest grants, including any dependency an agent adds.

## Build agent tools in Blood

[`bloody-mcp`](https://github.com/dbettin/bloody-mcp) is a community [Model Context Protocol](https://modelcontextprotocol.io) SDK written in Blood, with servers and clients over stdio and Streamable HTTP. You write a server by implementing the `bloody_mcp.Handler` service in a layer, the piece of code that `provide` installs. Its tools then declare `needs` like any other Blood function, which lets a test provide fakes.
