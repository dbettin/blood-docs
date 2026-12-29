---
title: bloody-mcp
description: Build Model Context Protocol servers and clients in Blood.
---

Build Model Context Protocol servers and clients in Blood.

## Packages

| Package | What it does | Items |
|---|---|---|
| [bloody_mcp](bloody_mcp) | The Model Context Protocol (2026-07-28) for servers and clients: the types, request handling and client that every transport shares. | 188 |
| [bloody_mcp.ext.apps](bloody_mcp-ext-apps) | MCP Apps (unofficial, from a draft SEP that may change). Tools that show an HTML view in the client. | 9 |
| [bloody_mcp.ext.cards](bloody_mcp-ext-cards) | Preview support for Server Cards (SEP-2127, extension `io.modelcontextprotocol/server-card`). It serves a server's card at `&lt;MCP URL>/server-card` and an AI Catalog at `/.well-known/ai-catalog.json`, and fetches both on the client side. The extension may still change; add this package only to opt in. | 43 |
| [bloody_mcp.ext.events](bloody_mcp-ext-events) | The events extension (unofficial, from a draft SEP that may change), with poll, push and webhook delivery for servers and clients. | 63 |
| [bloody_mcp.ext.files](bloody_mcp-ext-files) | Preview support for the file uploads and downloads extension (SEP-3635, `io.modelcontextprotocol/files`): file arguments marked with `x-mcp-file`, files sent inline in the tool call, and download targets a tool lists in its result. Out-of-band uploads are not implemented yet. The extension is a draft that may still change; add this package only to opt in. | 26 |
| [bloody_mcp.ext.interceptors](bloody_mcp-ext-interceptors) | Preview support for the interceptors extension (SEP-2624, `io.modelcontextprotocol/interceptors`): validators, mutators and sinks that an interceptor server offers through `interceptors/list` and `interceptor/invoke`, and the chain an invoker runs them in. The extension is a draft that may still change; add this package only to opt in. | 39 |
| [bloody_mcp.ext.skills](bloody_mcp-ext-skills) | The skills extension (unofficial, from a draft SEP that may change), for servers that offer skills and clients that read them. | 17 |
| [bloody_mcp.ext.tasks](bloody_mcp-ext-tasks) | The tasks extension (unofficial, from a draft SEP that may change). A tool call returns at once and the client polls for its result. | 19 |
| [bloody_mcp.http](bloody_mcp-http) | The MCP Streamable HTTP transport (2026-07-28) over Blood's `http` package. | 92 |
| [bloody_mcp.preview](bloody_mcp-preview) | Preview support for the planned `2027-03-30` protocol revision: unified typed tool results (SEP-3676) and version tags for primitives (SEP-3681). A server answers requests at `2027-03-30` with these drafts and keeps answering `2026-07-28` requests as `bloody_mcp` does. Both SEPs are drafts that may still change; add this package only to opt in. | 63 |
| [bloody_mcp.stdio](bloody_mcp-stdio) | MCP over stdin and stdout, for servers run by a client and clients that run a server as a child process. | 6 |

## README

<p align="center">
  <img src="docs/assets/hemo.png" width="170" alt="Hemo-chan, the blood drop character from Blood's website, waving">
</p>

<h1 align="center">A Bloody MCP SDK</h1>

<p align="center">
  Build <a href="https://modelcontextprotocol.io">Model Context Protocol</a> servers and clients in <a href="https://github.com/anomalyco/blood">Blood</a>.
</p>

<p align="center">
  <a href="https://github.com/dbettin/bloody-mcp/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/dbettin/bloody-mcp/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://modelcontextprotocol.io/specification/2026-07-28"><img alt="MCP 2026-07-28" src="https://img.shields.io/badge/MCP-2026--07--28-b91c1c"></a>
  <a href="https://github.com/anomalyco/blood"><img alt="Blood 0.0.26" src="https://img.shields.io/badge/Blood-0.0.26-7f1d1d"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-444"></a>
</p>

<p align="center">
  <a href="#quick-start">Quick start</a> ·
  <a href="#packages">Packages</a> ·
  <a href="#documentation">Documentation</a> ·
  <a href="#development">Development</a>
</p>

- **Servers and clients** over stdio and Streamable HTTP, with OAuth 2.1 on both sides.
- **Tested against the spec.** The [official conformance suite](https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/docs/testing.md#conformance-suite) passes at 2026-07-28, and CI runs it with interop tests against the TypeScript SDK.
- **Fast and small.** 58,724 requests per second on four cores, against 43,105 for Rust's rmcp, in under 10 MB of memory ([benchmarks](https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/docs/benchmarks.md)).
- **Opt-in extensions:** tasks, skills, events, apps and more, plus previews of drafts such as Server Cards, file uploads, interceptors and the 2027-03-30 revision.

Only the 2026-07-28 spec is supported. Clients that open with `initialize` by default, such as the official TypeScript and Rust ones, need [their 2026-07-28 mode](https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/docs/testing.md#against-the-official-sdks).

## Quick start

Add the SDK and its stdio transport to your project:

```sh
blood pkg add github:dbettin/bloody-mcp --branch=main --path=pkg/bloody_mcp --name=bloody_mcp \
  --caps=.Clock --caps=.Random --caps=.Scheduler
blood pkg add jsonrpc
blood pkg add github:dbettin/bloody-mcp --branch=main --path=pkg/bloody_mcp/stdio --name=bloody_mcp.stdio \
  --caps=.Clock --caps=.Process --caps=.Random --caps=.Scheduler --caps=.Stdio
```

For HTTP and the extensions, see [Installation](https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/docs/installation.md).

### Server

Implement `bloody_mcp.Handler` and serve it:

```rust
namespace weather

@derive(std.Json, bloody_mcp.Args)
priv struct ForecastArgs {
    /// The city to forecast.
    city: str
}

priv layer Weather: bloody_mcp.Handler {
    fn info() -> bloody_mcp.ServerInfo {
        bloody_mcp.ServerInfo.new("weather", "1.0.0").with_tools()
    }

    fn list_tools(_cursor: Option<str>, mut _ctx: bloody_mcp.Context) -> bloody_mcp.Tool.Page fails { jsonrpc.RpcError } {
        bloody_mcp.Tool.Page { tools: [bloody_mcp.Tool.from_args<ForecastArgs>("forecast", "Gets the forecast for a city")] }
    }

    fn call_tool(call: bloody_mcp.Tool.Call, mut ctx: bloody_mcp.Context) -> bloody_mcp.Tool.Result fails { jsonrpc.RpcError } {
        match call.name {
            "forecast" => {
                let args = call.input<ForecastArgs>()?
                bloody_mcp.Tool.Result.text("Sunny in ${args.city}")
            },
            _ => fail bloody_mcp.unknown_tool(call.name),
        }
    }
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    provide { std.tasks.PoolTasks, Weather } { bloody_mcp.stdio.serve()? }
}
```

`bloody_mcp.Args` writes the tool's input schema from `ForecastArgs`. To serve the same handler over HTTP, see [Serving](https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/docs/http.md#serving).

### Client

Start a server and call its tool:

```rust
let info = bloody_mcp.Implementation { name: "my-client", version: "1.0.0" }
provide { bloody_mcp.ClientHandler.Refuse } {
    let forecast: str = bloody_mcp.stdio.with_client(std.sys.command("/path/to/server"), info) { c =>
        c.call_tool("forecast", r#"{"city":"Oslo"}"#)?.text_content()
    }?
}
```

## Packages

| Package | What it has |
|---|---|
| [`bloody_mcp`](https://github.com/dbettin/bloody-mcp/tree/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp) | Protocol types, `bloody_mcp.Handler` for servers and `bloody_mcp.Client` for clients |
| [`bloody_mcp.stdio`](https://github.com/dbettin/bloody-mcp/tree/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/stdio) | The stdio transport |
| [`bloody_mcp.http`](https://github.com/dbettin/bloody-mcp/tree/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/http) | Streamable HTTP server and client, OAuth and the authorization extensions |
| [`bloody_mcp.ext.tasks`](https://github.com/dbettin/bloody-mcp/tree/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/tasks) | Tool calls that finish later |
| [`bloody_mcp.ext.skills`](https://github.com/dbettin/bloody-mcp/tree/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/skills) | Skill folders a server offers to the client's model |
| [`bloody_mcp.ext.events`](https://github.com/dbettin/bloody-mcp/tree/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/events) | Events by polling, push stream or webhook |
| [`bloody_mcp.ext.apps`](https://github.com/dbettin/bloody-mcp/tree/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/apps) | Tools with a user interface |
| [`bloody_mcp.ext.cards`](https://github.com/dbettin/bloody-mcp/tree/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/cards) | Server Cards and the AI Catalog, served and discovered |
| [`bloody_mcp.ext.files`](https://github.com/dbettin/bloody-mcp/tree/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/files) | Files sent inline with a tool call, and download targets |
| [`bloody_mcp.ext.interceptors`](https://github.com/dbettin/bloody-mcp/tree/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/ext/interceptors) | Validators, mutators and sinks that check or change messages |
| [`bloody_mcp.preview`](https://github.com/dbettin/bloody-mcp/tree/158002921d22256866fa7e83e1b4c9e9d4b9e457/pkg/bloody_mcp/preview) | The draft 2027-03-30 revision: typed tool results and version tags |

## Documentation

| Guide | What it covers |
|---|---|
| [Installation](https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/docs/installation.md) | Every package, with the capabilities it needs |
| [Servers](https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/docs/servers.md) | Tools, resources, prompts, progress, and asking the client for input |
| [Clients](https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/docs/clients.md) | Calling servers, subscriptions, and answering input requests |
| [HTTP and authorization](https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/docs/http.md) | Serving on every core, allowed hosts and origins, and OAuth |
| [Extensions](https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/docs/extensions.md) | Tasks, skills, events, apps, the authorization extensions and the draft previews |
| [Testing](https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/docs/testing.md) | Unit tests, conformance results and interop |
| [Benchmarks](https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/docs/benchmarks.md) | Speed and memory next to the TypeScript and Rust SDKs |

## Development

With Blood 0.0.26 and Clang 16 or later:

```sh
blood test
blood build demo_server.main -o /tmp/demo-server
/tmp/demo-server --http 8000
```

`node site/build.mjs && node site/serve.mjs` builds and serves the docs as a website. To report a vulnerability, see [SECURITY.md](https://github.com/dbettin/bloody-mcp/blob/158002921d22256866fa7e83e1b4c9e9d4b9e457/SECURITY.md).

## License

[MIT](https://github.com/dbettin/bloody-mcp/tree/158002921d22256866fa7e83e1b4c9e9d4b9e457/LICENSE). This is a community project, not affiliated with the Blood language project. Hemo-chan is from [Blood's website](https://github.com/anomalyco/blood), © 2026 Anomaly, [MIT](https://github.com/dbettin/bloody-mcp/tree/158002921d22256866fa7e83e1b4c9e9d4b9e457/docs/assets/LICENSE).
