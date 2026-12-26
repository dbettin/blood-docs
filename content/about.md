---
title: About this site
description: Each page is checked against the current Blood release before it goes up.
---

These are unofficial docs for the [Blood programming language](https://blood-lang.org), made by [Dave Bettin](https://github.com/dbettin). They aren't affiliated with or endorsed by the Blood project or Anomaly. The language's own documentation is in the [Blood repository](https://github.com/anomalyco/blood/tree/HEAD/docs/guide).

## What's here

Start with the [introduction](introduction), or take the [tour](tour) if you'd rather run code than read about it. The [standard library](std) pages list every public item in `std` and link each one to its source on GitHub.

The [package search](packages/) covers Blood's own packages and the ones people have put on GitHub. You can read a package's source there and rate it. The [benchmarks](benchmarks) come from the numbers the Blood project publishes.

There's also a [horror paperback](book/) of the docs, with pages you turn. Typing `horror` on any page opens it.

## How it stays correct

Every sample marked <span class="badge ok">tested</span> is compiled and its tests are run before the site is published. A job looks for a new Blood release every hour. When one comes out, it tests every sample again, and if any fail, the site stays on the old release until they're fixed. The [changelog](changes) shows what each release changed.

Found a mistake? [Open an issue](https://github.com/dbettin/blood-docs/issues).

## The project's own documents

Blood keeps its documentation in its GitHub repository, and these pages were checked against it.

- [Language guide](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/guide/language.md)
- [Ownership rules](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/guide/ownership.md)
- [Runtime traps](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/guide/traps.md)
- [Targets](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/targets.md)
- [Naming](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/guide/naming.md)
- [std source](https://github.com/anomalyco/blood/tree/v{{VERSION}}/std)

## MCP servers

Connect an agent to either of these and it can look things up instead of guessing:

| Address | What an agent can do |
|---|---|
| `https://blood-docs.exe.xyz/mcp` | Search and read these docs, and look up any std item |
| `https://blood-docs.exe.xyz/packages/mcp` | Search the package index and read a package's source |

Both follow the 2026-07-28 version of the [MCP specification](https://modelcontextprotocol.io), over Streamable HTTP, and can only read. Clients that use an older version can't connect yet. [Working with agents](with-agents#connect-over-mcp) has the setup.

## How it's built

The programs that build the pages, test the samples and serve the site are all written in Blood. The MCP servers use the [Bloody MCP SDK](https://github.com/dbettin/bloody-mcp), which Dave also makes. Only the scripts that run in your browser are JavaScript.

The [source](https://github.com/dbettin/blood-docs) is under the MIT license. The standard library's reference text, the release notes and Hemo-chan, the drop with a face, come from the Blood project, also under MIT.
