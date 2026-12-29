---
title: About this site
description: Each page is checked against the current Blood release before it goes up.
---

These are unofficial docs for the [Blood programming language](https://blood-lang.org), made by [Dave Bettin](https://github.com/dbettin). They aren't affiliated with or endorsed by the Blood project or Anomaly. The language's own documentation is in the [Blood repository](https://github.com/anomalyco/blood/tree/HEAD/docs/guide).

## Contents

Start with the [introduction](introduction), or take the [tour](tour) if you'd rather run code than read about it. The [standard library](std) pages list every public item in `std` and link each one to its source on GitHub.

The [package search](packages/) covers Blood's own packages and the ones people have put on GitHub. You can read a package's source there and rate it. The [benchmarks](benchmarks) come from the numbers the Blood project publishes.

## How the pages are tested

Every sample marked <span class="badge ok">tested</span> is compiled and its tests are run before the site is published. A job looks for a new Blood release every hour and tests every sample against it. If any fail, the site stays on the old release until they're fixed. The [changelog](changes) shows what each release changed.

Found a mistake? [Open an issue](https://github.com/dbettin/blood-docs/issues).

## The project's own documents

Blood's own documentation lives in its GitHub repository. These pages were checked against it.

- [Language guide](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/guide/language.md)
- [Ownership rules](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/guide/ownership.md)
- [Runtime traps](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/guide/traps.md)
- [Targets](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/targets.md)
- [Naming](https://github.com/anomalyco/blood/blob/v{{VERSION}}/docs/guide/naming.md)
- [std source](https://github.com/anomalyco/blood/tree/v{{VERSION}}/std)

## Community

People talk about Blood on the [official Discord](https://discord.gg/blood-lang), which blood-lang.org links to. Bugs in Blood itself go to [its issue tracker](https://github.com/anomalyco/blood/issues). The Blood project doesn't take outside pull requests.

| Site | What's there |
|---|---|
| [awesome-blood](https://github.com/hashgraph-online/awesome-blood) | About 220 links to Blood libraries, tools, apps, articles and Blood's own guides. HOL keeps it and scans each project's source every night |
| [Blood by Example](https://bloodbyexample.com) | Annotated programs, from Hello World through ownership, effects, concurrency and HTTP |
| [Blood Guide](https://mlgent.dev/blood-guide/) | The `blood guide` cards as a searchable website, rebuilt every day |

None of these sites is part of this one. Their code isn't tested here. The [package search](packages/) reads awesome-blood too, so any package it links can be found there.

## MCP servers

Agents can look things up in the docs and the package index through these two servers:

| Address | What an agent can do |
|---|---|
| `https://blood-docs.exe.xyz/mcp` | Search and read these docs and the tour, look up any std item, and compile and run a program |
| `https://blood-docs.exe.xyz/packages/mcp` | Search the package index and read a package's source |

Neither changes anything on the server. The docs server runs programs in a WebAssembly sandbox with no files or network, for 5 seconds at most. Both speak the 2026-07-28 version of the [MCP specification](https://modelcontextprotocol.io) over Streamable HTTP, so a client that uses an older version can't connect yet. [MCP server](mcp) has the setup.

## How it's built

The programs that build the pages, test the samples and serve the site are all written in Blood. The MCP servers use Dave's [Bloody MCP SDK](https://github.com/dbettin/bloody-mcp). Only the scripts that run in your browser are JavaScript.

The site's [source](https://github.com/dbettin/blood-docs) is under the MIT license. The standard library's reference text, the release notes and Hemo-chan (the drop with a face) come from the Blood project, which also uses MIT.
