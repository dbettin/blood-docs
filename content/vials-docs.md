---
title: Vials Docs
description: Vials Docs writes API docs for any Blood package or workspace, the way cargo doc does for Rust.
---

`vials-docs` writes API docs for any Blood package or workspace, the way `cargo doc` does for Rust. Point it at a project and it writes a page per package with every public type and function. Each one shows its signature, its `///` comment, its example and a link to its line on GitHub.

Its docs are at **[vials.blooddocs.dev/docs](https://vials.blooddocs.dev/docs/)**, a site `vials-docs` builds for itself.

It writes:

- the pages as HTML to open in a browser
- the pages as Markdown
- a search index
- an `llms.txt`
- an MCP page that tells readers how to connect an agent to the docs

Every site it makes comes with an MCP server, so an agent can search the docs and read their pages and items. `vials-docs serve` hosts the server with the pages at `/docs/mcp`, and `vials-docs mcp` runs it on the reader's machine.

The unofficial Blood docs use it for std, for Blood's own packages and for community packages on [Vials](https://vials.blooddocs.dev/), the Blood package browser. It isn't affiliated with the Blood language project.

![std/time on the docs site](assets/vials-docs.png)

| Guide | What it covers |
|---|---|
| [Document a project](https://vials.blooddocs.dev/docs/document.html) | Build the command, run it on a project, and every flag |
| [Add your guides](https://vials.blooddocs.dev/docs/guides.html) | Turn a project's guides and README into its whole docs site |
| [Serve the docs to an agent](https://vials.blooddocs.dev/docs/agents.html) | The MCP server, hosted with `vials-docs serve` or run with `vials-docs mcp` |
| [Use the layout on your own pages](https://vials.blooddocs.dev/docs/layout.html) | The `vials_docs` package's cards and index, in a site of your own |
| [Examples](https://vials.blooddocs.dev/docs/examples.html) | Examples that compile, with Run buttons |
| [Show the badge](https://vials.blooddocs.dev/docs/badge.html) | The Made with Vials Docs badge |

Two sites show what it makes: [mcp.blooddocs.dev](https://mcp.blooddocs.dev), the Bloody MCP SDK's docs, and [vials.blooddocs.dev/docs](https://vials.blooddocs.dev/docs/) itself. Each has its own MCP server at `/docs/mcp`.
