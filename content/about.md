---
title: About this site
description: Each page is checked against the current Blood release before it goes up.
---

<div class="about-me">
<div>
<p class="about-kicker">Made by</p>
<p class="about-name">Dave Bettin</p>
<p>Dave makes these docs and the Bloody MCP SDK they run on with his little agents. He also writes MCP Bits, a weekly newsletter on MCP.</p>
<div class="about-links"><a class="on" href="https://x.com/dbettin" target="_blank" rel="noopener">@dbettin on X</a><a href="https://github.com/dbettin" target="_blank" rel="noopener">GitHub</a><a href="https://github.com/dbettin/blood-docs/issues" target="_blank" rel="noopener">Report a mistake</a></div>
</div>
</div>

These are unofficial docs for the [Blood programming language](https://blood-lang.org). They aren't affiliated with or endorsed by the Blood project or Anomaly. The language's own documentation is in the [Blood repository](https://github.com/anomalyco/blood/tree/HEAD/docs/guide).

## Contents

<div class="ed-cards next-cards">
<a class="ed-card" href="introduction.html"><b>Introduction</b><p>Start here to read what Blood is.</p></a>
<a class="ed-card" href="tour.html"><b>Tour</b><p>Take the tour if you'd rather run code than read about it.</p></a>
<a class="ed-card" href="https://video.blooddocs.dev/"><b>One-minute video</b><p>The video at video.blooddocs.dev shows the Blood Docs suite at work.</p></a>
<a class="ed-card" href="std.html"><b>Standard library</b><p>Every public item in <code>std</code>, each linked to its source on GitHub.</p></a>
</div>

[Vials](https://vials.blooddocs.dev/), the Blood package browser, covers Blood's own packages and the ones people have put on GitHub. You can read a package's source there and rate it. The [benchmarks](benchmarks) come from the numbers the Blood project publishes.

## The Blood sites

- [blooddocs.dev](https://blooddocs.dev) has the docs for the language and the standard library. Every example is tested against the current Blood release.
- [lab.blooddocs.dev](https://lab.blooddocs.dev) is the Lab, where you write and run Blood in the browser.
- [tour.blooddocs.dev](https://tour.blooddocs.dev) is the tour: 26 short lessons and 28 deep dives, each with a program you can run.
- [vials.blooddocs.dev](https://vials.blooddocs.dev) is Vials, the Blood package browser. It searches Blood packages and shows each one's API docs and source.
- [mcp.blooddocs.dev](https://mcp.blooddocs.dev) has the docs for Bloody MCP, an SDK for MCP servers and clients in Blood. Its `/mcp` is the docs MCP server.
- [vials.blooddocs.dev/docs](https://vials.blooddocs.dev/docs/) is Vials Docs, which builds API docs for any Blood project.

## How the pages are tested

Every sample marked <span class="badge ok">tested</span> is compiled and its tests are run before the site is published.

A job looks for a new Blood release every hour and tests every sample against it. If any fail, the site stays on the old release until they're fixed. The [changelog](changes) shows what each release changed.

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

None of these sites is part of this one. Their code isn't tested here. [Vials](https://vials.blooddocs.dev/) reads awesome-blood too, so most packages it links are listed there.

## MCP servers

Agents can look things up in the docs and in Vials through these two servers:

| Address | What an agent can do |
|---|---|
| `https://mcp.blooddocs.dev/mcp` | Search and read these docs and the tour, look up any std item, and compile and run a program |
| `https://vials.blooddocs.dev/mcp` | Search Vials and read a package's source |

Neither changes anything on the server. The docs server runs programs in a WebAssembly sandbox with no files or network, for 5 seconds at most.

Both speak the 2026-07-28 version of the [MCP specification](https://modelcontextprotocol.io) over Streamable HTTP. A client that uses an older version can't connect yet. [MCP server](mcp) has the setup.

## Dave's MCP projects

<div class="about-cards">
<a class="code" href="https://mcp.blooddocs.dev" target="_blank" rel="noopener"><b>Bloody MCP</b><span>An SDK for MCP servers and clients in Blood, on the 2026-07-28 spec. This site's MCP servers use it.</span><small>mcp.blooddocs.dev</small></a>
<a class="mail" href="https://mcpbits.substack.com" target="_blank" rel="noopener"><b>MCP Bits</b><span>A weekly newsletter on accepted SEPs, SDK releases and security fixes.</span><small>mcpbits.substack.com</small></a>
<a class="board" href="https://mcpspecyet.org" target="_blank" rel="noopener"><b>MCP spec yet?</b><span>Every MCP feature by stage, from open SEP to core spec, and the official SDKs that support it.</span><small>mcpspecyet.org</small></a>
<a class="book" href="https://vials.blooddocs.dev/docs/" target="_blank" rel="noopener"><b>Vials Docs</b><span>API docs for any Blood project, like <code>cargo doc</code>. This site's std and package pages come from it. <code>vials-docs mcp</code> serves them to an agent.</span><small>vials.blooddocs.dev/docs</small></a>
</div>

## How it's built

The programs that build the pages, test the samples and serve the site are all written in Blood. The MCP servers use Dave's [Bloody MCP SDK](https://mcp.blooddocs.dev). Only the scripts that run in your browser are JavaScript.

The site's [source](https://github.com/dbettin/blood-docs) is under the MIT license. The standard library's reference text, the release notes and Hemo-chan (the drop with a face) come from the Blood project, which also uses MIT.
