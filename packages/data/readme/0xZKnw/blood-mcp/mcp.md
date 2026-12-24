# blood-mcp

A small, reusable **Model Context Protocol (MCP) stdio SDK** for Blood 0.0.19. It provides
the protocol layer a native MCP server needs — newline-delimited JSON-RPC 2.0 parsing,
validation, response builders, tool-call argument extraction and a robust stdin/stdout
loop — without any application, filesystem or vault knowledge.

The repository is a Blood workspace whose only member is the `mcp` library package
(`namespace mcp`). It has no third-party dependencies and needs only `.Stdio`.

## Layout

```
workspace.blood                Workspace { members: ["mcp"] }
mcp/package.blood              Package { name: "mcp", caps: [.Stdio] }
mcp/mcp.blood                  Library implementation
mcp/mcp_tests.blood            Protocol and stdio framing tests
Makefile                       check / test / test-debug / lint / clean
LICENSE                        MIT
```

## Protocol

- JSON-RPC 2.0 over **newline-delimited JSON**: one JSON message per line on stdin/stdout.
- Default MCP revision: `PROTOCOL_VERSION = "2025-06-18"`.
- `initialize` echoes a non-empty string client `params.protocolVersion`, otherwise the
  server's default; the result advertises the `tools` capability (`listChanged: false`)
  and `serverInfo { name, version }`.
- `ping` answers `{}`.
- `tools/list` wraps a caller-supplied JSON array in `{ "tools": [...] }`.
- `tools/call` results are MCP `CallToolResult` objects:
  `{ "content": [{ "type": "text", "text": "..." }], "isError": bool }`.
- Notifications (messages without an `id`) never receive a response.
- Pure protocol helpers need **no capabilities**. Only `serve_stdio` needs
  `std.sys.Stdio` (`mcp` declares `caps: [.Stdio]`).

JSON-RPC error codes are exported as constants:

| Constant | Value | Meaning |
|---|---|---|
| `PARSE_ERROR` | `-32700` | malformed JSON / trailing data |
| `INVALID_REQUEST` | `-32600` | non-object root (including batch arrays), bad `id` type, bad/missing `jsonrpc`, missing/non-string `method` on a request |
| `METHOD_NOT_FOUND` | `-32601` | unknown method (used by callers) |
| `INVALID_PARAMS` | `-32602` | bad tool-call params / unknown tool (used by callers) |
| `INTERNAL_ERROR` | `-32603` | server-side failure (reserved for callers) |

## Public API

### Types

```blood
pub struct Request {
    pub id_raw: str       // exact JSON token of id: 1, "abc", null
    pub method: str
    pub params_json: str  // raw JSON of params, or "null" when absent
}

pub struct ToolCall {
    pub name: str
    pub arguments_json: str // raw JSON object, or "{}" when absent/null
}

pub enum Parsed {
    Request(Request)
    Notification
    Error(str)      // complete JSON-RPC error response line, ready to write
}

pub enum ToolCallParse {
    Ok(ToolCall)
    Invalid(str)    // ready-to-send message; see parse_tool_call
}
```

`id_raw` is never re-encoded, so string and number ids are echoed byte-for-byte.
`Request.params_json` is the raw `params` value (object, array or scalar as sent) or
`"null"` when the request has no `params` member. An explicit `"params": null` is
indistinguishable from an absent member and is also reported as `"null"`.

### Parsing

```blood
pub fn parse_line(line: str) -> Parsed
pub fn parse_tool_call(params_json: str) -> ToolCallParse
pub fn take_lines(mut pending: std.bytes.Bytes) -> Vec<str>
```

`parse_line` validates one trimmed message line and applies the same rules as a strict
JSON-RPC 2.0 endpoint:

- Root must be an object; arrays (batches), scalars and `null` return
  `.Error` with `-32600` `"Invalid Request: expected a JSON object"` and `id: null`.
- Malformed JSON returns `.Error` with `-32700` `"Parse error: invalid JSON"`;
  trailing data after the value returns `-32700` `"Parse error: trailing data after JSON value"`.
- `jsonrpc` is optional, but when present must be the JSON string `"2.0"`; otherwise
  `-32600` `"Invalid Request: jsonrpc must be \"2.0\""` (echoing the request id when one parsed).
- `id`, when present, must be a string, number or `null`; other types return `-32600`
  `"Invalid Request: id must be a string, number, or null"`. An explicit `null` id is a
  request whose response id is `null`; only an **absent** `id` makes a notification.
- A message without `method` or with a non-string `method` is a `.Notification` when no
  `id` is present, and a `-32600` error (`"Invalid Request: missing method"` /
  `"Invalid Request: method must be a string"`) when an `id` is present.
- All other fields are preserved in `params_json`; the SDK does not interpret them.

`parse_tool_call` expects `params_json` to be an object with a string `name`. `arguments`
may be absent or `null` (giving `"{}"`) or an object (kept byte-for-byte). Invalid input
returns `.Invalid(message)` using this convention:

- Messages starting with `"Invalid params:"` are JSON-RPC errors: send them with
  `rpc_error(req.id_raw, INVALID_PARAMS, message)`. Examples:
  `"Invalid params: missing params"` (for `"null"` params),
  `"Invalid params: expected an object"`, `"Invalid params: missing tool name"`,
  `"Invalid params: tool name must be a string"`, `"Invalid params: malformed params"`.
- The single tool-level case — a present `arguments` value that is not an object —
  returns `"arguments must be a JSON object"`. Return it as a tool result with
  `isError: true` via `tool_result(req.id_raw, message, true)`, not as a JSON-RPC error.

`take_lines` is the framing primitive behind `serve_stdio`: it removes every complete
`\n`-terminated line from `pending` and leaves the partial tail buffered.

### Response builders

All builders are pure (no capabilities) and emit compact JSON with stable key order.

```blood
pub fn rpc_result(id_raw: str, result_json: str) -> str
pub fn rpc_error(id_raw: str, code: i64, message: str) -> str
pub fn tool_result_json(text: str, is_error: bool) -> str
pub fn tool_result(id_raw: str, text: str, is_error: bool) -> str
pub fn text_result(req: Request, text: str, is_error: bool) -> str
pub fn initialize_result(server_name: str, server_version: str, protocol_version: str) -> str
pub fn initialize_response(req: Request, server_name: str, server_version: str, default_protocol: str) -> str
pub fn ping_response(req: Request) -> str
pub fn tools_list_response(req: Request, tools_json: str) -> str
```

- `rpc_result` / `rpc_error` wrap a raw result / build an `error` object; `message` is
  JSON-escaped.
- `tool_result_json` builds `{ "content": [{ "type": "text", "text": ... }], "isError": ... }`.
- `tool_result` / `text_result` wrap that in a JSON-RPC response for an id or `Request`.
- `initialize_result` builds the `initialize` result object; `initialize_response` wraps it
  in a response and chooses the protocol version.
- `ping_response` answers `{ "result": {} }`.
- `tools_list_response` expects `tools_json` to be a JSON **array** of tool descriptors and
  wraps it as `{ "result": { "tools": [...] } }`.

### Transport

```blood
pub fn serve_stdio(handler: str -> str) -> u8 needs { std.sys.Stdio }
```

`serve_stdio` reads chunks from `std.sys.Stdio`, buffers partial lines, splits every
newline-terminated line, trims surrounding whitespace, skips blank lines, and calls
`handler(line)`. When the handler returns a non-empty response, the SDK writes
`response + "\n"` to stdout; an empty response is skipped (used for notifications). A final
unterminated line at EOF is still handled. It returns `0` on clean EOF or a stdout write
failure, and `1` on a stdin read failure (after an stderr diagnostic). Diagnostics go to
stderr only; stdout carries JSON-RPC lines exclusively.

The handler is an inline closure. It may read or borrow surrounding values and may use
capabilities available at the call site (for example `std.sys.Fs`); the SDK itself needs
only `.Stdio`. The handler must return a complete JSON response line without a trailing
newline, and must not write to stdout itself.

## Using the package

Add the package as a dependency. Because `mcp` declares `caps: [.Stdio]`, grant `.Stdio`
in the `Dep` (and keep the consuming package's own `caps` able to cover it, or omit the
consuming package's `caps` as shown). Then run `blood pkg lock`.

```blood
// workspace.blood
Workspace {
    members: ["app"]
}
```

```blood
// app/package.blood
Package {
    name: "app"
    version: "0.1.0"
    entry: "app.main"
    deps: [
        Dep {
            name: "mcp"
            source: .Git {
                url: "https://github.com/0xZKnw/blood-mcp"
                tag: "v0.1.0"
                path: "mcp"
            }
            caps: [.Stdio]
        }
    ]
}
```

## Handler pattern

A minimal MCP server: parse each line with `parse_line`, route methods, use SDK builders,
and hand `handle_line` to `serve_stdio` from `main`.

```blood
namespace demo

const PROTOCOL_VERSION: str = "2025-06-18"
const TOOLS: str = r#"[{"name":"echo","description":"Echo text.","inputSchema":{"type":"object","properties":{"text":{"type":"string"}},"required":["text"]}}]"#

fn handle_line(line: str) -> str {
    match mcp.parse_line(line) {
        .Notification => ""
        .Error(response) => response
        .Request(req) => {
            if req.method == "initialize" {
                return mcp.initialize_response(req, "demo", "0.1.0", PROTOCOL_VERSION)
            }
            if req.method == "ping" {
                return mcp.ping_response(req)
            }
            if req.method == "tools/list" {
                return mcp.tools_list_response(req, TOOLS)
            }
            if req.method == "tools/call" {
                match mcp.parse_tool_call(req.params_json) {
                    .Invalid(message) => {
                        if message.starts_with("Invalid params:") {
                            mcp.rpc_error(req.id_raw, mcp.INVALID_PARAMS, message)
                        } else {
                            mcp.tool_result(req.id_raw, message, true)
                        }
                    }
                    .Ok(tc) => {
                        if tc.name != "echo" {
                            mcp.rpc_error(req.id_raw, mcp.INVALID_PARAMS, "Unknown tool: ${tc.name}")
                        } else {
                            mcp.tool_result(req.id_raw, "echo", false)
                        }
                    }
                }
            } else {
                mcp.rpc_error(req.id_raw, mcp.METHOD_NOT_FOUND, "Method not found: ${req.method}")
            }
        }
    }
}

pub fn main() -> u8 needs { std.sys.Host } {
    mcp.serve_stdio({ line => handle_line(line) })
}
```

Applications with their own state (vault, config, filesystem access) keep it in
`handle_line` and capture a borrow in the closure, e.g.
`mcp.serve_stdio({ line => handle_line(vault, line) })`, with `handle_line` declaring
`needs { std.sys.Fs }` as required. Stderr (`std.sys.Stdio.eprintln`) is the place for logs.

## Framing and error semantics

- Input is split on `\n` only; a trailing `\r` is removed by trimming whitespace.
- Blank/whitespace-only lines are ignored. Multiple messages in one read and one message
  split across reads are both handled through the pending buffer.
- A non-UTF-8 line decodes as `"!"`, which `parse_line` turns into a `-32700` parse error.
- Notifications return `.Notification`; the handler returns `""` and nothing is written.
- Invalid JSON, invalid requests and bad ids produce `.Error(response)`; the handler
  returns that string unchanged.
- `initialize_response` falls back to `default_protocol` when `params` is not an object,
  lacks `protocolVersion`, or has an empty/non-string `protocolVersion`.
- No response is written for a handler that returns `""`, regardless of request type.

## Tests

Requirements: Blood 0.0.19 at `~/.blood/bin/blood` (override with `make BLOOD=/path/to/blood ...`).

```sh
make check       # blood check
make test        # blood test --release (9 tests)
make test-debug  # blood test (debug engine)
make lint        # blood lint
make clean       # remove build/test caches
```

`mcp/mcp_tests.blood` covers `parse_line` (request/notification classification, raw id and
params preservation, every parse/invalid-request error and message), `rpc_result` /
`rpc_error` / `tool_result_json` / `tool_result` / `text_result` exact JSON and escaping,
`initialize_result` / `initialize_response` protocol-version fallbacks, `ping_response`,
`tools_list_response`, `parse_tool_call` happy paths and every invalid case, and stdio
framing via `take_lines` plus `serve_stdio` under the in-memory `std.sys.Stdio.Capture`
layer (multiple lines, blank lines, notifications, invalid JSON, and a final
unterminated line at EOF).

## Limits and caveats

- **Newline-delimited JSON-RPC only.** No `Content-Length` LSP-style framing, no HTTP,
  SSE, WebSocket or streamable-HTTP transports, and no client-side SDK.
- **No batch arrays.** A JSON array root is rejected with `-32600` (not a batch response).
- **Protocol helpers only.** There are no helpers for resources, prompts, sampling, roots,
  logging, progress notifications, cancellation, pagination or session negotiation, and no
  tool-schema builder or tool registry — the caller supplies and validates those.
- **`initialize_response` echoes** any non-empty string `protocolVersion`; it does not
  check that the version is supported. Servers that require negotiation should inspect the
  request themselves and pass an appropriate default or respond with `initialize_result`.
- **No line size limit** and no request timeouts; a single line is buffered in memory until
  `\n` or EOF.
- **Single-threaded loop.** `serve_stdio` processes lines sequentially and stops on the
  first stdout write failure (returning `0`).
- **Trust `id_raw`.** Builders splice `id_raw` verbatim into output JSON; pass ids from
  `Request`, not arbitrary strings.
- **Explicit `params: null` is treated as absent** because `Request` stores only the raw
  params value; `parse_tool_call` reports `"Invalid params: missing params"` for both.
- **`tools_json` is not validated.** `tools_list_response` embeds the supplied array
  verbatim; passing invalid JSON produces invalid output.
- **Pre-alpha Blood.** This library targets Blood 0.0.19 and is not independently
  security-audited.
