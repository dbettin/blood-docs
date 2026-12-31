---
title: MCP server
description: An agent connected to this server can find a Blood package, read its page and its source, and look up its API before it adds the package to your project.
---

The server and the SDK it's written with are both on GitHub:

<div class="mcp-source">
<a href="https://github.com/dbettin/blood-docs/tree/main/apps/vials"><b>This server</b><span>dbettin/blood-docs, in apps/vials</span></a>
<a href="https://github.com/dbettin/bloody-mcp"><b>Bloody MCP</b><span>dbettin/bloody-mcp, the SDK</span></a>
</div>

Agents that pick a package from memory pick one that's old, renamed or made up. This server gives them every package Vials lists, with the command that adds it, the access it asks for, its score and its source, read from GitHub on Vials' last scan.

<div class="mcp-endpoint">
<p><b>Endpoint</b> <span>Streamable HTTP · MCP 2026-07-28 · no sign‑in</span></p>

```text
https://vials.blooddocs.dev/mcp
```

</div>

<div class="ed-cards mcp-clients">
<a class="ed-card" href="#opencode"><span class="ed-head"><span class="ed-icon opencode"></span><b>OpenCode</b></span><span class="ed-chip on">One command</span></a>
<a class="ed-card" href="#amp"><span class="ed-head"><span class="ed-icon amp"></span><b>Amp</b></span><span class="ed-chip on">One command</span></a>
<a class="ed-card" href="#claude-code"><span class="ed-head"><span class="ed-icon claude"></span><b>Claude Code</b></span><span class="ed-chip on">One command</span></a>
<a class="ed-card" href="#grok-build"><span class="ed-head"><span class="ed-icon grok"></span><b>Grok Build</b></span><span class="ed-chip on">One click</span></a>
<a class="ed-card" href="#vs-code"><span class="ed-head"><span class="ed-icon vscode"></span><b>VS Code</b></span><span class="ed-chip on">One click</span></a>
<a class="ed-card" href="#codex"><span class="ed-head"><span class="ed-icon codex"></span><b>Codex</b></span><span class="ed-chip">config.toml</span></a>
<a class="ed-card" href="#other-clients"><span class="ed-head"><span class="ed-icon json"></span><b>Other clients</b></span><span class="ed-chip">JSON</span></a>
</div>

## Add it to your agent

### OpenCode

```sh
opencode mcp add blood-packages --global --url https://vials.blooddocs.dev/mcp
```

Leave out `--global` to add it to one project only. Then run `opencode mcp list`, which shows `✓ blood-packages  connected`. Right after you add the server the list can still be empty, so run it again after a few seconds.

You need OpenCode 2, which is the npm package `@opencode/cli`. OpenCode 1 can't connect because it opens a session first.

To add it by hand, put this in `~/.config/opencode/opencode.json`:

```json
{
  "mcp": {
    "servers": {
      "blood-packages": { "type": "remote", "url": "https://vials.blooddocs.dev/mcp" }
    }
  }
}
```

### Amp

```sh
amp mcp add blood-packages https://vials.blooddocs.dev/mcp
```

### Claude Code

```sh
claude mcp add --transport http blood-packages https://vials.blooddocs.dev/mcp
```

Add `--scope user` to have it in every project.

### Grok Build

Cursor was renamed Grok Build in November 2026. In the desktop app, use the install link:

<p class="mcp-install"><a href="cursor://anysphere.cursor-deeplink/mcp/install?name=blood-packages&amp;config=eyJ1cmwiOiJodHRwczovL3ZpYWxzLmJsb29kZG9jcy5kZXYvbWNwIn0%3D">Add to Grok Build</a></p>

The app asks before it adds the server. To add it by hand, put this in `~/.cursor/mcp.json`, the folder it kept from Cursor:

```json
{
  "mcpServers": {
    "blood-packages": { "url": "https://vials.blooddocs.dev/mcp" }
  }
}
```

In the terminal:

```sh
grok mcp add --transport http blood-packages https://vials.blooddocs.dev/mcp
```

### VS Code

<p class="mcp-install"><a href="vscode:mcp/install?%7B%22name%22%3A%22blood-packages%22%2C%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fvials.blooddocs.dev%2Fmcp%22%7D">Add to VS Code</a></p>

For one project only, put this in `.vscode/mcp.json`:

```json
{
  "servers": {
    "blood-packages": { "type": "http", "url": "https://vials.blooddocs.dev/mcp" }
  }
}
```

### Codex

Add this to `~/.codex/config.toml`:

```toml
[mcp_servers.blood-packages]
url = "https://vials.blooddocs.dev/mcp"
```

### Other clients

Most clients read an `mcpServers` block like this one:

```json
{
  "mcpServers": {
    "blood-packages": { "type": "http", "url": "https://vials.blooddocs.dev/mcp" }
  }
}
```

The server speaks MCP 2026-07-28, where every request stands alone. A client that still opens a session with `initialize` gets an error. Agents set up with the old addresses, `https://blooddocs.dev/packages/mcp` and `https://mcp.blooddocs.dev/packages/mcp`, keep working.

To check the setup, give your agent a task that needs the server:

```text
Use the blood-packages MCP server. Find a package that reads CSV,
show me the command that adds it, and read its main source file.
```

## Tools

| Tool | What it does |
|---|---|
| `search_packages` | Finds packages by name or description, with each one's id, its score and the command that adds it |
| `get_package` | Returns a package's page as Markdown: how to add it, the capabilities it asks for, its dependencies, its score and its README |
| `list_source` | Lists the files of a package's source at the commit Vials read |
| `read_source` | Returns one file of a package's source |
| `search_api` | Finds types, functions and other items in the API reference of the community packages that have one |
| `lookup_api` | Returns items by full name, or by the end of one such as `Client.call`: signature, doc comment, fields, methods and example |
| `read_api` | Returns one package's whole API reference |

`get_package`, `list_source` and `read_source` take a package's name, such as `csv`, or its id from `search_packages`. Every package page names its id under For agents.

The API tools cover community packages whose repositories are listed for an API reference. [Publish a package](publish.md#get-an-api-reference) says how to get a repository listed. For Blood's own packages, such as `csv`, `get_package` returns the whole API reference with the page. For std, use the [Blood docs server](https://blooddocs.dev/mcp.html), whose `lookup_std` covers it.

Community packages are strangers' code. Vials read them as text and never ran them, so have your agent read what a package asks for before it adds one.
