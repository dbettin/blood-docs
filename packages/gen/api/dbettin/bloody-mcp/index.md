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
| [bloody_mcp.ext.interceptors](bloody_mcp-ext-interceptors) | Preview support for the interceptors extension (SEP-2624, `io.modelcontextprotocol/interceptors`): validators, mutators and sinks that an interceptor server offers through `interceptors/list` and `interceptor/invoke`, and the chain an invoker runs them in. The extension is a draft that may still change; add this package only to opt in. | 42 |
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
  <a href="docs/installation.md"><img alt="Version 0.1.0" src="https://img.shields.io/badge/version-0.1.0-dc2626"></a>
  <a href="https://modelcontextprotocol.io/specification/2026-07-28"><img alt="MCP 2026-07-28" src="https://img.shields.io/badge/MCP-2026--07--28-b91c1c"></a>
  <a href="https://github.com/anomalyco/blood"><img alt="Blood 0.0.26" src="https://img.shields.io/badge/Blood-0.0.26-7f1d1d"></a>
  <a href="LICENSE"><img alt="MIT license" src="https://img.shields.io/badge/license-MIT-444"></a>
</p>

MCP lets AI apps call tools and read data that your program provides. With this SDK you write that program in Blood and serve it over stdio or HTTP. You can also write the client that calls it. OAuth 2.1 works on both sides.

The SDK passes the [official conformance suite](https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/docs/testing.md#conformance-suite) for the 2026-07-28 spec, and CI runs it on every push along with calls to and from the TypeScript SDK. On four cores the server handled 58,724 requests per second in under 10 MB of memory ([benchmarks](https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/docs/benchmarks.md)).

It supports the 2026-07-28 spec and no older one. Some clients still open with the old `initialize` request by default, including the official TypeScript and Rust ones. Turn on [their 2026-07-28 mode](https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/docs/testing.md#against-the-official-sdks) to connect.

## Install

You need Blood 0.0.26 and Clang 16 or later. In your project, add the core package and the stdio transport:

```sh
blood pkg add github:dbettin/bloody-mcp@v0.1.0 --path=pkg/bloody_mcp --name=bloody_mcp \
  --caps=.Clock --caps=.Random --caps=.Scheduler
blood pkg add jsonrpc
blood pkg add github:dbettin/bloody-mcp@v0.1.0 --path=pkg/bloody_mcp/stdio --name=bloody_mcp.stdio \
  --caps=.Clock --caps=.Process --caps=.Random --caps=.Scheduler --caps=.Stdio
```

Each `--caps` flag names something the package may use, such as the clock, and Blood refuses the rest. [Installation](https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/docs/installation.md) has the commands for HTTP and the extensions.

## Quick start

### Server

A server is a `layer`, Blood's word for an implementation you plug in when the program starts. This one has a single tool:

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

`bloody_mcp.Args` writes the tool's JSON Schema from the struct, and `call.input` checks each call against it. The same `Weather` layer also runs [over HTTP](https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/docs/http.md#serving). To add access checks or logging, [wrap it in another layer](https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/docs/servers.md#wrapping-a-server).

### Client

A client can start that server as a child process and call the tool:

```rust
let info = bloody_mcp.Implementation { name: "my-client", version: "1.0.0" }
provide { bloody_mcp.ClientHandler.Refuse } {
    let forecast: str = bloody_mcp.stdio.with_client(std.sys.command("/path/to/server"), info) { c =>
        c.call_tool("forecast", r#"{"city":"Oslo"}"#)?.text_content()
    }?
}
```

## Packages

You add only the packages you use. The `ext` packages follow MCP extensions that are still drafts, so they may change.

| Package | What it does |
|---|---|
| [`bloody_mcp`](https://github.com/dbettin/bloody-mcp/tree/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp) | Has the protocol types, `Handler` for servers and `Client` for clients |
| [`bloody_mcp.stdio`](https://github.com/dbettin/bloody-mcp/tree/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/stdio) | Runs a server or client over stdin and stdout |
| [`bloody_mcp.http`](https://github.com/dbettin/bloody-mcp/tree/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/http) | Runs them over Streamable HTTP, with OAuth |
| [`bloody_mcp.ext.tasks`](https://github.com/dbettin/bloody-mcp/tree/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/tasks) | Lets a tool call finish later |
| [`bloody_mcp.ext.skills`](https://github.com/dbettin/bloody-mcp/tree/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/skills) | Offers skill folders to the client's model |
| [`bloody_mcp.ext.events`](https://github.com/dbettin/bloody-mcp/tree/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/events) | Sends events by polling, stream or webhook |
| [`bloody_mcp.ext.apps`](https://github.com/dbettin/bloody-mcp/tree/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/apps) | Gives a tool a user interface |
| [`bloody_mcp.ext.cards`](https://github.com/dbettin/bloody-mcp/tree/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/cards) | Publishes and finds Server Cards |
| [`bloody_mcp.ext.files`](https://github.com/dbettin/bloody-mcp/tree/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/files) | Takes files in tool calls and offers downloads |
| [`bloody_mcp.ext.interceptors`](https://github.com/dbettin/bloody-mcp/tree/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/ext/interceptors) | Checks or changes messages on their way through |
| [`bloody_mcp.preview`](https://github.com/dbettin/bloody-mcp/tree/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/pkg/bloody_mcp/preview) | Serves the draft 2027-03-30 revision next to the current one |

## Guides

- [Servers](https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/docs/servers.md): tools, resources, prompts, asking for input, and wrapping layers
- [Clients](https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/docs/clients.md): calls, subscriptions and signing in
- [HTTP and authorization](https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/docs/http.md): deploying a server and checking tokens
- [Extensions](https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/docs/extensions.md): every `ext` package, with examples
- [Testing](https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/docs/testing.md): testing your handler, and how this SDK is tested

## Contributing

Run `blood test` from the repository root. The [demo server](https://github.com/dbettin/bloody-mcp/tree/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/examples/demo-server) shows most features in one program:

```sh
blood build demo_server.main -o /tmp/demo-server
/tmp/demo-server --http 8000
```

Report security problems by email, as described in [SECURITY.md](https://github.com/dbettin/bloody-mcp/blob/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/SECURITY.md). Blood's own TLS and cryptography are pre-alpha and unaudited, so read that page before you put a server on the internet.

## License

[MIT](https://github.com/dbettin/bloody-mcp/tree/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/LICENSE), © 2026 Dave Bettin. This is a community project and isn't affiliated with the Blood language project. Hemo-chan comes from [Blood's website](https://github.com/anomalyco/blood), © 2026 Anomaly, also [MIT](https://github.com/dbettin/bloody-mcp/tree/133dbf54d3cbd421cb2e9d8eedcc2becc9763625/docs/assets/LICENSE).
