---
title: MCP server
description: An agent connected to this server can look things up in these docs and compile and run Blood before it shows you any code.
---

The server and the SDK it's written with are both on GitHub. The SDK also has its own docs site, with guides and its API reference:

<div class="mcp-source">
<a href="https://github.com/dbettin/blood-docs/tree/main/apps/server"><b>This server</b><span>dbettin/blood-docs, in apps/server</span></a>
<a href="https://github.com/dbettin/bloody-mcp"><b>Bloody MCP</b><span>dbettin/bloody-mcp, the SDK</span></a>
<a href="https://mcp.blooddocs.dev"><b>Bloody MCP docs</b><span>mcp.blooddocs.dev, guides and API</span></a>
</div>

Agents that write Blood from memory get it wrong, because the language changes with every release. This server gives them the docs and the compiler of the same release, Blood {{VERSION}}. An agent can look up a signature, read a lesson of the tour, then run its program to see whether it compiles.

<div class="mcp-endpoint">
<p><b>Endpoint</b> <span>Streamable HTTP · MCP 2026-07-28 · no sign‑in</span></p>

```text
https://mcp.blooddocs.dev/mcp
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
opencode mcp add blood-docs --global --url https://mcp.blooddocs.dev/mcp
```

Leave out `--global` to add it to one project only. Then run `opencode mcp list`, which shows `✓ blood-docs  connected`. Right after you add the server the list can still be empty, so run it again after a few seconds.

You need OpenCode 2, which is the npm package `@opencode/cli`. OpenCode 1 can't connect because it opens a session first.

To add it by hand, put this in `~/.config/opencode/opencode.json`:

```json
{
  "mcp": {
    "servers": {
      "blood-docs": { "type": "remote", "url": "https://mcp.blooddocs.dev/mcp" }
    }
  }
}
```

### Amp

```sh
amp mcp add blood-docs https://mcp.blooddocs.dev/mcp
```

### Claude Code

```sh
claude mcp add --transport http blood-docs https://mcp.blooddocs.dev/mcp
```

Add `--scope user` to have it in every project.

### Grok Build

Cursor was renamed Grok Build in November 2026. In the desktop app, use the install link:

<p class="mcp-install"><a href="cursor://anysphere.cursor-deeplink/mcp/install?name=blood-docs&amp;config=eyJ1cmwiOiJodHRwczovL21jcC5ibG9vZGRvY3MuZGV2L21jcCJ9">Add to Grok Build</a></p>

The app asks before it adds the server. To add it by hand, put this in `~/.cursor/mcp.json`, the folder it kept from Cursor:

```json
{
  "mcpServers": {
    "blood-docs": { "url": "https://mcp.blooddocs.dev/mcp" }
  }
}
```

In the terminal:

```sh
grok mcp add --transport http blood-docs https://mcp.blooddocs.dev/mcp
```

### VS Code

<p class="mcp-install"><a href="vscode:mcp/install?%7B%22name%22%3A%22blood-docs%22%2C%22type%22%3A%22http%22%2C%22url%22%3A%22https%3A%2F%2Fmcp.blooddocs.dev%2Fmcp%22%7D">Add to VS Code</a></p>

For one project only, put this in `.vscode/mcp.json`:

```json
{
  "servers": {
    "blood-docs": { "type": "http", "url": "https://mcp.blooddocs.dev/mcp" }
  }
}
```

### Codex

Add this to `~/.codex/config.toml`:

```toml
[mcp_servers.blood-docs]
url = "https://mcp.blooddocs.dev/mcp"
```

### Other clients

Most clients read an `mcpServers` block like this one:

```json
{
  "mcpServers": {
    "blood-docs": { "type": "http", "url": "https://mcp.blooddocs.dev/mcp" }
  }
}
```

The server speaks MCP 2026-07-28, where every request stands alone. A client that still opens a session with `initialize` gets an error. To run the server on your own machine, clone the [site's repository](https://github.com/dbettin/blood-docs), build the site, then start `server stdio dist` as a stdio server. It runs programs too if `wasmtime` is on your `PATH`.

To check the setup, give your agent a task that needs the server:

```text
Use the blood-docs MCP server. Look up std.text.join, then write
a Blood program that joins three words with commas and run it.
```

## Tools

| Tool | What it does |
|---|---|
| `search_docs` | Searches the guides, the language pages and every std item. Each result names the page and section to read, with an excerpt around the match |
| `read_page` | Returns a page, or one section of it, as Markdown. A std module page too big to send whole comes back as an outline of its sections |
| `list_pages` | Lists every page by section, with a one-line summary |
| `lookup_std` | Returns the exact signature and doc comment of a std item, such as `std.sys.Fs.read_text` or just `read_text` |
| `run_code` | Compiles a program and runs it. Returns stdout, stderr, the exit code, or the compiler's errors with line numbers in the agent's own code |
| `list_lessons` | Lists the lessons of the [tour](https://tour.blooddocs.dev/) in order |
| `read_lesson` | Returns one lesson, by id or number: its text, its program and what the program prints |
| `run_lesson` | Runs a lesson's program, or the agent's changed version of it, and says whether the output matches the lesson's |
| `view_source` | Lists the files of this site's repository that make a page and returns the text of any one of them. `{"page": "mcp"}` lists this server's own code |

Every page is also a resource named `blood-docs://<slug>`, such as `blood-docs://effects`. Each lesson is `blood-docs://tour/<id>`, and `blood-docs://llms.txt` lists every page. The lessons come from the same file as the tour, so the server has each new lesson as soon as the site is rebuilt.

## Running code

`run_code` builds programs the same way the [Lab](https://lab.blooddocs.dev/) does, with the same compiler and the same rules. The Lab runs the result in your browser. The server runs it in [wasmtime](https://wasmtime.dev), a WebAssembly runtime, that gives the program nothing but its output.

| Limit | Value |
|---|---|
| Time | 5 seconds of running, after a compile of up to 20 seconds |
| Memory | 128 MB |
| Output | 64 KB each of stdout and stderr |
| Program | 32 KB of source |
| What it can use | `std.sys.Stdio` only: no files, network, clock, threads or C code |
| Packages | Up to 4 of Blood's own packages that ask for no capabilities, such as `csv`, `toml` or `regex`, or community packages [Vials](https://vials.blooddocs.dev/publish.html#get-an-api-reference) offers for running, such as `bloody` |

A program can have a `pub fn main()`, or `test` blocks, which run in order. Programs that use `@budget` or `@deriver` are refused, as in the Lab.

Builds take turns, so a run can wait a few seconds while someone else's compiles. If four are already ahead of it, `run_code` returns a message that the compiler is busy. The agent has to try again.

## View source

Every page of the site has a View source button, the `</>` beside the theme button. `.` opens it from the keyboard.

It lists the files that make the page, from its Markdown to the Blood code that turns it into HTML. It shows each one highlighted with a link to it on GitHub.

The first file depends on the page:

| Page | First file |
|---|---|
| The Lab and the tour | The program in the editor. |
| A package page | The package's own source. |
| A std module page | The std files its items come from. |
| The HTTP, SQL and gRPC guides | Their package. |

Those files come from the [source browser in Vials](https://vials.blooddocs.dev/src/std/), which has Blood's standard library next to every package.

`view_source` gives an agent the same lists. `{"page": "mcp"}` names the files of this server, and `{"path": "apps/server/sdk.blood"}` returns the one that defines its tools. Without MCP, each file is at `/source/PATH.txt`, such as [source/apps/server/sdk.blood.txt](source/apps/server/sdk.blood.txt), and [source/index.json](source/index.json) lists the files of every page.

## Vials

[Vials](https://vials.blooddocs.dev/), the Blood package browser, has its own server at `https://vials.blooddocs.dev/mcp`, set up the same way. Use it to find a package and read its code before you add it:

| Tool | What it does |
|---|---|
| `search_packages` | Finds packages by name or description, with each one's score and the command that adds it |
| `get_package` | Returns a package's page: how to add it, the capabilities it asks for, its score and its README |
| `list_source` | Lists the files of a package's source at the commit Vials read |
| `read_source` | Returns one file of a package's source |
| `search_api` | Finds types, functions and other items in the API reference of the community packages that have one |
| `lookup_api` | Returns items by full name, or by the end of one such as `Client.call`: signature, doc comment, fields, methods and example |
| `read_api` | Returns one package's whole API reference |

The API tools cover community packages whose repositories are listed for an API reference. [Publish a package](https://vials.blooddocs.dev/publish.html#get-an-api-reference) says how to get a repository listed.

```sh
claude mcp add --transport http blood-packages https://vials.blooddocs.dev/mcp
```

Agents set up with the old address, `https://mcp.blooddocs.dev/packages/mcp`, keep working.

## Docs sites made with Vials Docs

Each docs site [Vials Docs](vials-docs.md) makes here has its own server at `/docs/mcp`, with tools that search that project's guides and API and read its pages and items. Each site's MCP page says how to add it:

| Site | Server |
|---|---|
| [Bloody MCP](https://mcp.blooddocs.dev/mcp.html) | `https://mcp.blooddocs.dev/docs/mcp` |
| [Vials Docs](https://vials.blooddocs.dev/docs/mcp.html) | `https://vials.blooddocs.dev/docs/mcp` |

## Build your own server

Both servers are written in Blood with [Bloody MCP](https://mcp.blooddocs.dev), an MIT-licensed SDK for MCP servers and clients. It's a community project, unaffiliated with the Blood team. It passes the official conformance suite for MCP 2026-07-28 and serves over stdio or Streamable HTTP, with OAuth 2.1 on both sides.

Add the SDK and its stdio transport to a project:

```sh
blood pkg add github:dbettin/bloody-mcp@v0.3.2 --path=pkg/bloody --name=bloody \
  --caps=.Clock --caps=.Random --caps=.Scheduler
blood pkg add jsonrpc
blood pkg add github:dbettin/bloody-mcp@v0.3.2 --path=pkg/bloody/stdio --name=bloody.stdio \
  --caps=.Clock --caps=.Process --caps=.Random --caps=.Scheduler --caps=.Stdio
```

A server is a layer that implements `bloody.Handler`. This one has a single tool, and `bloody.Args` writes the tool's input schema from `ForecastArgs`:

```blood show title="weather.blood"
namespace weather

@derive(std.Json, bloody.Args)
priv struct ForecastArgs {
    /// The city to forecast.
    city: str
}

priv layer Weather: bloody.Handler {
    fn info() -> bloody.ServerInfo {
        bloody.ServerInfo.new("weather", "1.0.0").with_tools()
    }

    fn list_tools(_cursor: Option<str>, mut _ctx: bloody.Context) -> bloody.Tool.Page fails { jsonrpc.RpcError } {
        bloody.Tool.Page { tools: [bloody.Tool.from_args<ForecastArgs>("forecast", "Gets the forecast for a city")] }
    }

    fn call_tool(call: bloody.Tool.Call, mut ctx: bloody.Context) -> bloody.Tool.Result fails { jsonrpc.RpcError } {
        match call.name {
            "forecast" => {
                let args = call.input<ForecastArgs>()?
                bloody.Tool.Result.text("Sunny in ${args.city}")
            },
            _ => fail bloody.unknown_tool(call.name),
        }
    }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    provide { std.tasks.PoolTasks, Weather } { bloody.stdio.serve()? }
}
```

To check or change every request, wrap the server in another layer. [Wrapping a server](https://mcp.blooddocs.dev/servers.html#wrapping-a-server) shows an access check and a layer that hides an API key.

The other packages add what a bigger server needs. Their install commands are in the SDK's [installation guide](https://mcp.blooddocs.dev/installation.html).

| Package | What it has |
|---|---|
| [`bloody`](https://mcp.blooddocs.dev/bloody.html) | The protocol types, `Handler` for servers and `Client` for clients |
| [`bloody.stdio`](https://mcp.blooddocs.dev/bloody-stdio.html) | The stdio transport |
| [`bloody.http`](https://mcp.blooddocs.dev/bloody-http.html) | The Streamable HTTP server and client, with OAuth |
| [`bloody.ext.tasks`](https://mcp.blooddocs.dev/bloody-ext-tasks.html) | Tool calls that finish later |
| [`bloody.ext.skills`](https://mcp.blooddocs.dev/bloody-ext-skills.html) | Skill folders a server offers to the client's model |
| [`bloody.ext.events`](https://mcp.blooddocs.dev/bloody-ext-events.html) | Events by polling, push stream or webhook |
| [`bloody.ext.apps`](https://mcp.blooddocs.dev/bloody-ext-apps.html) | Tools with a user interface |
| [`bloody.ext.cards`](https://mcp.blooddocs.dev/bloody-ext-cards.html) | Server Cards and the AI Catalog, served and discovered |
| [`bloody.ext.files`](https://mcp.blooddocs.dev/bloody-ext-files.html) | Files sent inline with a tool call, and download targets |
| [`bloody.ext.interceptors`](https://mcp.blooddocs.dev/bloody-ext-interceptors.html) | Validators, mutators and sinks that check or change messages |
| [`bloody.preview`](https://mcp.blooddocs.dev/bloody-preview.html) | The draft 2027-03-30 revision |
