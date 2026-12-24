# blood-mcp

**A [Model Context Protocol](https://modelcontextprotocol.io) server library for Blood, written from the specification.** Tools, resources, prompts, completions, subscriptions and progress. You write what the server offers; it speaks the protocol. It runs no other program and links no C library. No dependencies.

MCP defines two ways for a client to reach a server, and both are written here:

- **stdio**: the client starts your program and they talk through its standard input and output.
- **Streamable HTTP**: the library reads the requests and builds the answers. The one part it leaves
  to you is the socket, so it fits in any HTTP server.

Requires Blood 0.0.19. Blood is pre-alpha, so expect this library to change with it.

## Install

In your `package.blood`:

```blood
deps: [
    Dep { name: "mcp", source: .Git { url: "https://github.com/msalexms/blood-mcp", tag: "v0.4.2" }, caps: [.Stdio] }
]
```

Then run `blood pkg lock`.

## Use

```blood
layer Mine(): mcp.Tools {
    fn list() -> Vec<mcp.Tool> {
        [mcp.Tool { name: "hello", description: "Greets", input_schema: "{\"type\":\"object\"}" }]
    }
    fn call(_name: str, _arguments: str) -> str fails { mcp.ToolError } {
        "hello"
    }
}

pub fn main() -> u8 {
    provide { std.sys.Host, Mine() } {
        try { mcp.serve("mine", "1.0.0")? } catch { std.sys.IoError { .. } => return 1 }
    }
    0
}
```

Arguments arrive as JSON text; read them with `std.json`.

## Beyond text tools

`serve` is the short way. For the rest, provide these services and call `serve_all(about)`:

| Service | What you write | If you don't offer it |
| --- | --- | --- |
| `Toolbox` | tools that answer with images, audio, files or data, or ask the client for input | `Toolbox.None()` |
| `Resources` | a list, templates and `read` | `Resources.None()` |
| `Prompts` | a list and `get` | `Prompts.None()` |
| `Completions` | values for an argument being typed | `Completions.None()` |
| `Session` | nothing: use `Session.Stdio()` | |

With your own `layer MyTools(): mcp.Toolbox` and `layer MyResources(): mcp.Resources`:

```blood
let about = mcp.About { name: "mine", version: "1.0.0", resources: true, changes: true }
provide { std.sys.Host, mcp.Session.Stdio(), MyTools(), MyResources(), mcp.Prompts.None(), mcp.Completions.None() } {
    try { mcp.serve_all(about)? } catch { std.sys.IoError { .. } => return 1 }
}
```

- `progress(ask, done, total, message)` tells the client how far a call has got.
- `changed(mcp.Change.Tools)` tells the clients that subscribed.
- `fail mcp.InputNeeded { requests, state }` asks the user or the model something; the client calls
  again with the answer in `ask.responses`.

## HTTP

`http_answer(request, about, origins)` is the Streamable HTTP transport without the sockets: it takes
the request your HTTP server read and gives the status, headers and body to send back. Listen on
127.0.0.1 unless you check who the client is.

`client_config(client, name, command)` gives the settings that make Claude Code, OpenCode or Cursor
start your server.

## Standards

| Document | What is covered |
| --- | --- |
| [MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28) | all a server does, over stdio and Streamable HTTP, but for what is below |
| MCP 2024-11-05, 2025-03-26, 2025-06-18, 2025-11-25 | the same after an `initialize` handshake, `ping`, `resources/subscribe` and batches |
| [JSON-RPC 2.0](https://www.jsonrpc.org/specification) | requests, notifications, batches and error codes |

Not covered:

- Logging, which 2026-07-28 deprecates and tells new servers not to adopt; authorization, which is
  for your HTTP server; and the optional extensions.
- For older clients, asking for input, and over HTTP sessions and the `GET` stream, which are optional.
- Requests are answered one at a time, so by the time a cancellation is read there is nothing to
  cancel but subscriptions.
- `inputSchema` and `outputSchema` are sent, not checked: a tool gets the arguments as they came, and
  should fail with a `ToolError` that says what is wrong with them.

## Develop

```sh
blood test
```

## License

MIT, see [LICENSE](LICENSE).
