---
title: mcp
description: Early. MCP server and stdio. 120 public items.
---

```sh
blood pkg add mcp
```

This page has the README from [pkg/mcp](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/mcp) at v0.0.26, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `mcp` | Early. MCP server and stdio. |
| `mcp.stdio` | Early. MCP server and stdio. |

Pure-Blood, zero-`unsafe`, sans-I/O Model Context Protocol (MCP) server core (`namespace mcp`,
`caps: []`) layered on `pkg/jsonrpc`, paired with a thin newline-delimited JSON-RPC transport
(`pkg/mcp/stdio`, `namespace mcp.stdio`, `caps: [.Stdio]`).

Instead of storing callbacks or erasing effects behind a trait, `mcp.Session` answers protocol
requests (`server/discover`, `initialize`, `ping`, cached `*/list`, `logging/setLevel`) directly
and yields typed `mcp.Event` values to your own loop. Handlers run with arbitrary `needs`, `fails`,
mutable local state, and `std.mem.Arena`.

## Supported protocol surface

- **Versions (dual-era):** `2025-06-18`, `2025-11-25`, and `2026-07-28` (default/latest).
  - *Modern era (`2026-07-28`, `Version.Era.Modern`):* stateless and handshake-free. Every request
    carries `params._meta["io.modelcontextprotocol/protocolVersion"]` and required
    `params._meta["io.modelcontextprotocol/clientCapabilities"]` (plus optional `clientInfo` and
    `logLevel`, surfaced on `RequestMetadata`). Discovery uses `server/discover`; removed methods
    (`initialize`, `ping`, `logging/setLevel`) return `-32601`. Unknown or handshake-era versions
    sent in `_meta` return `ERROR_UNSUPPORTED_PROTOCOL_VERSION` (`-32022`) with
    `data: {"supported":[...],"requested":"..."}` (newest to oldest).
  - *Handshake era (`2025-06-18`, `2025-11-25`, `Version.Era.Handshake`):* legacy `initialize`
    negotiates up to `Version.latest_handshake()` (`2025-11-25`). Clients requesting older,
    unknown, or modern versions (such as `2024-11-05`, `2026-07-28`, or `2099-01-01`) via
    `initialize` negotiate to `2025-11-25`.
- **Lifecycle:** legacy handshake sessions follow `Uninitialized -> Initializing -> Ready`; `ping`
  works in every phase; pipelined requests are accepted in `Initializing` and `Ready`; capabilities
  are snapshotted at `initialize`; unsolicited notifications (`log`, `*/list_changed`) queue only in
  `Ready`. Modern `2026-07-28` requests never require `initialize`, do not mutate `Session.phase()`,
  and compute capabilities live from the current `Catalog` and `Session.Config`.
- **Modern result envelope & caching:** every `2026-07-28` result includes `"resultType":"complete"`
  and `_meta["io.modelcontextprotocol/serverInfo"]`. `CacheableResult` methods (`server/discover`,
  `tools/list`, `resources/list`, `resources/templates/list`, `resources/read`, `prompts/list`)
  also include `ttlMs` and `cacheScope` configured session-wide via `Session.Config.cache`
  (`CachePolicy` and `CachePolicy.Scope`, defaulting to `ttl: .None` / `"ttlMs":0` and `.Private`).
  Negative durations fail `Session.new` with `Error.Kind.InvalidConfig`; sub-millisecond durations
  truncate toward zero. Because this setting covers dynamic `resources/read` contents as well as
  discovery and lists, set `.Public` only when no cacheable response is user-specific (it allows
  shared caches to reuse responses across authorization contexts). `tools/call` and `prompts/get`
  are uncached.
- **Primitives:** tools (`inputSchema`, `outputSchema`, `structuredContent`, `Tool.Annotations`,
  `isError`), resources (static or dynamic), static URI templates, prompts (static or dynamic, with
  `Vec<(str, str)>` arguments to avoid unseeded map HashDoS), and cursor-based `Page<T>`. On modern
  `resources/read` calls, `ERROR_RESOURCE_NOT_FOUND` (`-32002`) is translated automatically to
  `-32602` (`jsonrpc.ERR_INVALID_PARAMS`) per SEP-2164 while preserving `message` and `data`.
- **Notifications & hooks:** inbound `notifications/cancelled` (with bounded FIFO
  recent-cancellation tracking), request `_meta.progressToken` (string or integer `i64`;
  notification `_meta` stays an open JSON object), outbound `notifications/progress` via
  `Session.notify_progress(call, Progress { progress, total, message })` (using the token stored for
  `call` and requiring strictly increasing finite `progress`), legacy `logging/setLevel` +
  `Session.log`, per-request `Session.log_call` (emits `Outbound.Kind.CallNotification(call)`;
  modern calls require `_meta["io.modelcontextprotocol/logLevel"]` and are suppressed when absent),
  automatic `*/list_changed` on `Session.set_catalog`, and manual
  `Session.notify_list_changed(ListKind)` for dynamic lists. `server/discover` omits `listChanged`
  in `2026-07-28` until `subscriptions/listen` is implemented.
- **Out of scope for `2026-07-28`:** `subscriptions/listen`, `input_required` multi-round-trip
  results, `io.modelcontextprotocol/tasks`, and non-object `structuredContent` (and non-object
  `outputSchema`).
- **Framing & safety:** `id: null` and JSON-RPC batches are rejected with `-32600` (malformed
  batches such as `[1, bad` return `-32700`). Invalid UTF-8 and lone UTF-16 surrogates return
  `-32700`. Error responses with an unreadable `id` omit `"id"` once `2025-11-25` is negotiated or
  a modern `_meta["io.modelcontextprotocol/protocolVersion"]` string has been seen (and emit
  `"id":null` otherwise, such as while `Uninitialized` or on `2025-06-18`). `Schema` and
  `JsonObject` are sealed, validated, and compacted with no `\r` or `\n` while preserving exact
  number lexemes. `Schema` validates strict JSON syntax (UTF-8, no lone surrogates) and top-level
  `"type": "object"` only; callers own full JSON Schema dialect validation, input validation, and
  output conformance. `LineFramer` strips a trailing `\r`, skips blank lines, flushes a non-empty
  final line at EOF, and discards overlong lines in O(1) memory until `\n`.
- **Single size limit:** `mcp.stdio.Runner` reads `session.max_message_bytes()` (default 4 MiB)
  as the single source of truth for inbound line length. `mcp.stdio.Config` only sets
  `read_chunk_bytes` (default 64 KiB).

## Broken pipes and stderr

`mcp.stdio.Runner` writes outbound frames through `std.sys.Stdio.write_out_no_sigpipe`, so a closed
stdout pipe yields `StopReason.BrokenPipe` instead of terminating the process with `SIGPIPE` on
POSIX. Callers do not need `std.sys.Process` or `ignore_sigpipe()`. `Runner` never writes to
stderr.

## Minimal stdio example

```blood show
namespace greet

@derive(std.Json)
@std.Json(deny_unknown_fields)
pub struct GreetArgs {
    pub name: str
}

pub fn main() -> u8 needs { std.sys.Stdio } {
    try {
        let schema = mcp.Schema.parse(
            r#"{"type":"object","properties":{"name":{"type":"string"}},"required":["name"]}"#,
        )?
        let catalog = mcp.Catalog.new(
            tools: [mcp.Tool.new("greet", "Say hello.", move schema)],
        )?
        let session = mcp.Session.new(mcp.Session.Config.new("greet", "0.1.0"), move catalog)?
        let runner = mcp.stdio.Runner.new()
        while runner.next(mut session)? is .Some(event) {
            match move event {
                .CallTool(call) => {
                    let out = match try call.decode<GreetArgs>() {
                        .Ok(args) => mcp.Tool.Result.text("Hello, ${args.name}!"),
                        .Err(bad) => mcp.Tool.Result.error(bad.format()),
                    }
                    let _ = session.reply_tool(call.id, move out)
                }
                _ => ()
            }
        }
        0
    } catch {
        mcp.Error { message, .. } => { std.sys.Stdio.eprintln("greet: $message"); 1 }
        mcp.stdio.Error { message, .. } => { std.sys.Stdio.eprintln("greet: $message"); 1 }
    }
}
```

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="mcp-CachePolicy"><a class="ref-name" href="#mcp-CachePolicy">mcp.CachePolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L295" target="_blank" rel="noopener" title="mcp.CachePolicy on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.CachePolicy { ttl: std.Option<std.time.Duration>, scope: mcp.CachePolicy.Scope }
```

Caching hint emitted on `2026-07-28` `CacheableResult` responses (`ttlMs`, `cacheScope`).

Applied session-wide via `Session.Config.cache` to every `CacheableResult`, including dynamic
`resources/read` contents as well as `server/discover` and `*/list` responses. `ttl: .None`
marks responses immediately stale (`"ttlMs":0`). `Session.new` rejects negative `ttl` values
with `Error.Kind.InvalidConfig`; sub-millisecond durations truncate toward zero.

<div class="ref-item" id="mcp-CallId"><a class="ref-name" href="#mcp-CallId">mcp.CallId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L13" target="_blank" rel="noopener" title="mcp.CallId on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub struct mcp.CallId
```

Unforgeable handle identifying one in-flight application request in a `Session`.

<div class="ref-item" id="mcp-Catalog"><a class="ref-name" href="#mcp-Catalog">mcp.Catalog</a><a class="ref-of" href="#of-mcp-Catalog">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/catalog.blood#L49" target="_blank" rel="noopener" title="mcp.Catalog on GitHub">pkg/mcp/catalog.blood ↗</a></div>

```blood sig
pub struct mcp.Catalog
```

Validated snapshot of the tools, resources, templates, and prompts served by a `Session`.

Server capabilities are derived from `Catalog` and `Session.Config` at `initialize` (or per
request for modern `2026-07-28` calls).

<div class="ref-members" id="of-mcp-Catalog">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Catalog-new" data-of="mcp.Catalog"><a class="ref-name" href="#mcp-Catalog-new">mcp.Catalog.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/catalog.blood#L61" target="_blank" rel="noopener" title="mcp.Catalog.new on GitHub">pkg/mcp/catalog.blood ↗</a></div>

```blood sig
pub fn mcp.Catalog.new(move spec: Catalog.Spec = Catalog.Spec {}) -> Catalog fails { Error }
```

Validates and builds a `Catalog`, pre-encoding compact static list responses.

<div class="ref-item" id="mcp-Catalog-tools" data-of="mcp.Catalog"><a class="ref-name" href="#mcp-Catalog-tools">mcp.Catalog.tools</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/catalog.blood#L109" target="_blank" rel="noopener" title="mcp.Catalog.tools on GitHub">pkg/mcp/catalog.blood ↗</a></div>

```blood sig
pub fn mcp.Catalog.tools(c: Catalog) -> [Tool] from { c }
```

Borrows the validated tool definitions in `c`.

</div>

<div class="ref-item" id="mcp-Catalog-Spec"><a class="ref-name" href="#mcp-Catalog-Spec">mcp.Catalog.Spec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/catalog.blood#L38" target="_blank" rel="noopener" title="mcp.Catalog.Spec on GitHub">pkg/mcp/catalog.blood ↗</a></div>

```blood sig
pub struct mcp.Catalog.Spec { tools: std.Vec<mcp.Tool>, resources: mcp.Resource.Source, resource_templates: std.Vec<mcp.Resource.Template>, prompts: mcp.Prompt.Source }
```

Declarative input to `Catalog.new`.

Callers may pass fields directly as labeled arguments (for example
`Catalog.new(tools: [...])`) or omit them (`Catalog.new()`).

<div class="ref-item" id="mcp-Error"><a class="ref-name" href="#mcp-Error">mcp.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/error.blood#L37" target="_blank" rel="noopener" title="mcp.Error on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub struct mcp.Error { kind: mcp.Error.Kind, message: str }
```

Host-side error raised by `Schema`, `JsonObject`, `Catalog`, `Session`, and `LineFramer`.

<div class="ref-item" id="mcp-Implementation"><a class="ref-name" href="#mcp-Implementation">mcp.Implementation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/version.blood#L84" target="_blank" rel="noopener" title="mcp.Implementation on GitHub">pkg/mcp/version.blood ↗</a></div>

```blood sig
pub struct mcp.Implementation { name: str, version: str, title: std.Option<str> }
```

Client or server identity exchanged during `initialize` or in `2026-07-28` `_meta`.

<div class="ref-item" id="mcp-JsonObject"><a class="ref-name" href="#mcp-JsonObject">mcp.JsonObject</a><a class="ref-of" href="#of-mcp-JsonObject">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/schema.blood#L54" target="_blank" rel="noopener" title="mcp.JsonObject on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub struct mcp.JsonObject
```

A validated, compact RFC 8259 JSON object containing no `\r`, `\n`, or lone surrogates.

<div class="ref-members" id="of-mcp-JsonObject">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-JsonObject-as_bytes" data-of="mcp.JsonObject"><a class="ref-name" href="#mcp-JsonObject-as_bytes">mcp.JsonObject.as_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/schema.blood#L83" target="_blank" rel="noopener" title="mcp.JsonObject.as_bytes on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.JsonObject.as_bytes(o: JsonObject) -> [u8] from { o }
```

Borrows the compact UTF-8 JSON bytes of `o`.

<div class="ref-item" id="mcp-JsonObject-as_str" data-of="mcp.JsonObject"><a class="ref-name" href="#mcp-JsonObject-as_str">mcp.JsonObject.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/schema.blood#L88" target="_blank" rel="noopener" title="mcp.JsonObject.as_str on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.JsonObject.as_str(o: JsonObject) -> view str from { o }
```

Borrows the compact JSON text of `o`.

<div class="ref-item" id="mcp-JsonObject-from_typed" data-of="mcp.JsonObject"><a class="ref-name" href="#mcp-JsonObject-from_typed">mcp.JsonObject.from_typed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/schema.blood#L78" target="_blank" rel="noopener" title="mcp.JsonObject.from_typed on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.JsonObject.from_typed<T: std.Json>(value: T) -> JsonObject fails { Error }
```

Encodes `value` with `std.Json` and validates that it produces a compact JSON object.

<div class="ref-item" id="mcp-JsonObject-from_value" data-of="mcp.JsonObject"><a class="ref-name" href="#mcp-JsonObject-from_value">mcp.JsonObject.from_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/schema.blood#L70" target="_blank" rel="noopener" title="mcp.JsonObject.from_value on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.JsonObject.from_value(value: std.json.Value) -> JsonObject fails { Error }
```

Converts a `std.json.Value` into a validated, compact `JsonObject`.

<div class="ref-item" id="mcp-JsonObject-parse" data-of="mcp.JsonObject"><a class="ref-name" href="#mcp-JsonObject-parse">mcp.JsonObject.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/schema.blood#L59" target="_blank" rel="noopener" title="mcp.JsonObject.parse on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.JsonObject.parse(raw: str) -> JsonObject fails { Error }
```

Parses, validates, and compacts `raw` as a JSON object without altering number lexemes.

</div>

<div class="ref-item" id="mcp-LineFramer"><a class="ref-name" href="#mcp-LineFramer">mcp.LineFramer</a><a class="ref-of" href="#of-mcp-LineFramer">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/frame.blood#L36" target="_blank" rel="noopener" title="mcp.LineFramer on GitHub">pkg/mcp/frame.blood ↗</a></div>

```blood sig
pub struct mcp.LineFramer { buf: std.bytes.Bytes, .. }
```

Bounded `\n`-delimited line framer.

Strips one trailing `\r`, skips blank lines (empty or spaces/tabs only), and discards
lines longer than `max_line_bytes` in O(1) memory until the next `\n` or EOF.

<div class="ref-members" id="of-mcp-LineFramer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-LineFramer-feed" data-of="mcp.LineFramer"><a class="ref-name" href="#mcp-LineFramer-feed">mcp.LineFramer.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/frame.blood#L60" target="_blank" rel="noopener" title="mcp.LineFramer.feed on GitHub">pkg/mcp/frame.blood ↗</a></div>

```blood sig
pub fn mcp.LineFramer.feed(mut f: LineFramer, chunk: [u8], mut out: std.bytes.Bytes) -> LineFramer.Step
```

Feeds `chunk` into `f`, returning on the first completed non-blank or overlong line.

<div class="ref-item" id="mcp-LineFramer-finish_into" data-of="mcp.LineFramer"><a class="ref-name" href="#mcp-LineFramer-finish_into">mcp.LineFramer.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/frame.blood#L133" target="_blank" rel="noopener" title="mcp.LineFramer.finish_into on GitHub">pkg/mcp/frame.blood ↗</a></div>

```blood sig
pub fn mcp.LineFramer.finish_into(mut f: LineFramer, mut out: std.bytes.Bytes) -> LineFramer.End
```

Flushes any buffered trailing line at EOF and resets `f` to `Reading`.

<div class="ref-item" id="mcp-LineFramer-max_line_bytes" data-of="mcp.LineFramer"><a class="ref-name" href="#mcp-LineFramer-max_line_bytes">mcp.LineFramer.max_line_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/frame.blood#L55" target="_blank" rel="noopener" title="mcp.LineFramer.max_line_bytes on GitHub">pkg/mcp/frame.blood ↗</a></div>

```blood sig
pub fn mcp.LineFramer.max_line_bytes(f: LineFramer) -> u64
```

Returns the configured maximum line length in bytes (excluding trailing `\r\n` or `\n`).

<div class="ref-item" id="mcp-LineFramer-new" data-of="mcp.LineFramer"><a class="ref-name" href="#mcp-LineFramer-new">mcp.LineFramer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/frame.blood#L43" target="_blank" rel="noopener" title="mcp.LineFramer.new on GitHub">pkg/mcp/frame.blood ↗</a></div>

```blood sig
pub fn mcp.LineFramer.new(max_line_bytes: u64) -> LineFramer fails { Error }
```

Creates a `LineFramer` rejecting lines longer than `max_line_bytes` (must be greater than 0).

</div>

<div class="ref-item" id="mcp-ListRequest"><a class="ref-name" href="#mcp-ListRequest">mcp.ListRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L67" target="_blank" rel="noopener" title="mcp.ListRequest on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub struct mcp.ListRequest { id: CallId, cursor: std.Option<str>, meta: RequestMetadata }
```

Inbound dynamic `resources/list` or `prompts/list` request yielded by `Session.feed`.

<div class="ref-item" id="mcp-Outbound"><a class="ref-name" href="#mcp-Outbound">mcp.Outbound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L106" target="_blank" rel="noopener" title="mcp.Outbound on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub struct mcp.Outbound { kind: mcp.Outbound.Kind, bytes: std.bytes.Bytes }
```

One complete, compact, newline-free outbound JSON-RPC message.

<div class="ref-item" id="mcp-Page"><a class="ref-name" href="#mcp-Page">mcp.Page</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L201" target="_blank" rel="noopener" title="mcp.Page on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Page<T> { items: std.Vec<T>, next_cursor: std.Option<str> }
```

One cursor-paginated page of resources or prompts.

<div class="ref-item" id="mcp-Progress"><a class="ref-name" href="#mcp-Progress">mcp.Progress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L263" target="_blank" rel="noopener" title="mcp.Progress on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Progress { progress: f64, total: std.Option<f64>, message: std.Option<str> }
```

Payload for an outbound `notifications/progress` message.

The correlation token is taken from the pending request's stored `_meta.progressToken`.

<div class="ref-item" id="mcp-Prompt"><a class="ref-name" href="#mcp-Prompt">mcp.Prompt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L175" target="_blank" rel="noopener" title="mcp.Prompt on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Prompt { name: str, title: std.Option<str>, description: std.Option<str>, arguments: std.Vec<mcp.Prompt.Argument> }
```

Metadata for a named MCP prompt template.

<div class="ref-item" id="mcp-Prompt-Argument"><a class="ref-name" href="#mcp-Prompt-Argument">mcp.Prompt.Argument</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L165" target="_blank" rel="noopener" title="mcp.Prompt.Argument on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Prompt.Argument { name: str, description: std.Option<str>, required: std.Option<bool> }
```

One declared argument of a `Prompt`.

<div class="ref-item" id="mcp-Prompt-Get"><a class="ref-name" href="#mcp-Prompt-Get">mcp.Prompt.Get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L77" target="_blank" rel="noopener" title="mcp.Prompt.Get on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub struct mcp.Prompt.Get { id: mcp.CallId, name: str, arguments: std.Vec<(str, str)>, meta: mcp.RequestMetadata }
```

Inbound `prompts/get` request yielded by `Session.feed`.

Arguments are stored as `Vec<(str, str)>` rather than an unseeded `std.Map` to avoid
hash-collision DoS on untrusted client keys without requiring `Random`.

<div class="ref-item" id="mcp-Prompt-Message"><a class="ref-name" href="#mcp-Prompt-Message">mcp.Prompt.Message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L187" target="_blank" rel="noopener" title="mcp.Prompt.Message on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Prompt.Message { role: mcp.Role, content: mcp.Content }
```

One message returned by `prompts/get`.

<div class="ref-item" id="mcp-Prompt-Result"><a class="ref-name" href="#mcp-Prompt-Result">mcp.Prompt.Result</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L194" target="_blank" rel="noopener" title="mcp.Prompt.Result on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Prompt.Result { description: std.Option<str>, messages: std.Vec<Message> }
```

Result returned by `prompts/get`.

<div class="ref-item" id="mcp-RequestMetadata"><a class="ref-name" href="#mcp-RequestMetadata">mcp.RequestMetadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L302" target="_blank" rel="noopener" title="mcp.RequestMetadata on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.RequestMetadata { progress_token: std.Option<mcp.Progress.Token>, protocol_version: std.Option<Version>, client_info: std.Option<Implementation>, log_level: std.Option<LogLevel> }
```

Request-level `_meta` fields extracted by `Session`.

<div class="ref-item" id="mcp-Resource"><a class="ref-name" href="#mcp-Resource">mcp.Resource</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L121" target="_blank" rel="noopener" title="mcp.Resource on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Resource { uri: str, name: str, title: std.Option<str>, description: std.Option<str>, mime_type: std.Option<str>, size: std.Option<u64> }
```

Metadata for a readable MCP resource.

<div class="ref-item" id="mcp-Resource-Read"><a class="ref-name" href="#mcp-Resource-Read">mcp.Resource.Read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L60" target="_blank" rel="noopener" title="mcp.Resource.Read on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub struct mcp.Resource.Read { id: mcp.CallId, uri: str, meta: mcp.RequestMetadata }
```

Inbound `resources/read` request yielded by `Session.feed`.

<div class="ref-item" id="mcp-Resource-Template"><a class="ref-name" href="#mcp-Resource-Template">mcp.Resource.Template</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L137" target="_blank" rel="noopener" title="mcp.Resource.Template on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Resource.Template { uri_template: str, name: str, title: std.Option<str>, description: std.Option<str>, mime_type: std.Option<str> }
```

URI template describing a family of readable MCP resources.

<div class="ref-item" id="mcp-Schema"><a class="ref-name" href="#mcp-Schema">mcp.Schema</a><a class="ref-of" href="#of-mcp-Schema">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/schema.blood#L97" target="_blank" rel="noopener" title="mcp.Schema on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub struct mcp.Schema
```

A validated, compact JSON Schema object whose top-level `"type"` is `"object"`.

Validates strict JSON syntax (UTF-8, no lone surrogates) and top-level `"type": "object"` only.
Callers own full JSON Schema dialect validation, input validation, and output conformance.

<div class="ref-members" id="of-mcp-Schema">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Schema-as_bytes" data-of="mcp.Schema"><a class="ref-name" href="#mcp-Schema-as_bytes">mcp.Schema.as_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/schema.blood#L143" target="_blank" rel="noopener" title="mcp.Schema.as_bytes on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.Schema.as_bytes(s: Schema) -> [u8] from { s }
```

Borrows the compact UTF-8 JSON bytes of `s`.

<div class="ref-item" id="mcp-Schema-as_str" data-of="mcp.Schema"><a class="ref-name" href="#mcp-Schema-as_str">mcp.Schema.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/schema.blood#L148" target="_blank" rel="noopener" title="mcp.Schema.as_str on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.Schema.as_str(s: Schema) -> view str from { s }
```

Borrows the compact JSON text of `s`.

<div class="ref-item" id="mcp-Schema-empty_object" data-of="mcp.Schema"><a class="ref-name" href="#mcp-Schema-empty_object">mcp.Schema.empty_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/schema.blood#L102" target="_blank" rel="noopener" title="mcp.Schema.empty_object on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.Schema.empty_object() -> Schema
```

Returns the minimal object schema `{"type":"object"}`.

<div class="ref-item" id="mcp-Schema-from_value" data-of="mcp.Schema"><a class="ref-name" href="#mcp-Schema-from_value">mcp.Schema.from_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/schema.blood#L125" target="_blank" rel="noopener" title="mcp.Schema.from_value on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.Schema.from_value(value: std.json.Value) -> Schema fails { Error }
```

Converts a `std.json.Value` into a validated, compact object `Schema`.

<div class="ref-item" id="mcp-Schema-parse" data-of="mcp.Schema"><a class="ref-name" href="#mcp-Schema-parse">mcp.Schema.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/schema.blood#L108" target="_blank" rel="noopener" title="mcp.Schema.parse on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.Schema.parse(raw: str) -> Schema fails { Error }
```

Parses, validates, and compacts `raw` as a JSON Schema with top-level `"type": "object"`,
preserving exact number lexemes.

</div>

<div class="ref-item" id="mcp-Session"><a class="ref-name" href="#mcp-Session">mcp.Session</a><a class="ref-of" href="#of-mcp-Session">20 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L190" target="_blank" rel="noopener" title="mcp.Session on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub struct mcp.Session
```

Pure, sans-I/O MCP server session.

Answers protocol-level requests (`server/discover`, `initialize`, `ping`, cached `*/list`,
`logging/setLevel`) directly into its outbound queue and yields typed `Event` values for
application handlers.

<div class="ref-members" id="of-mcp-Session">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Session-feed" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-feed">mcp.Session.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L264" target="_blank" rel="noopener" title="mcp.Session.feed on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.feed(mut s: Session, message: [u8]) -> Option<Event>
```

Feeds one complete inbound JSON-RPC message (without framing delimiters) into `s`.

<div class="ref-item" id="mcp-Session-has_outbound" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-has_outbound">mcp.Session.has_outbound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L592" target="_blank" rel="noopener" title="mcp.Session.has_outbound on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.has_outbound(s: Session) -> bool
```

Reports whether `s` has queued outbound messages waiting to be drained.

<div class="ref-item" id="mcp-Session-in_flight_len" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-in_flight_len">mcp.Session.in_flight_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L254" target="_blank" rel="noopener" title="mcp.Session.in_flight_len on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.in_flight_len(s: Session) -> u64
```

Returns the number of currently pending, unreplied application requests.

<div class="ref-item" id="mcp-Session-log" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-log">mcp.Session.log</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L507" target="_blank" rel="noopener" title="mcp.Session.log on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.log<T: std.Json>(mut s: Session, level: LogLevel, logger: Option<str>, data: T) -> bool
```

Queues `notifications/message` when `s` is `Ready`, logging is enabled, and `level` meets the
active threshold. Returns `false` when suppressed or when `data` fails strict JSON compaction.

<div class="ref-item" id="mcp-Session-log_call" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-log_call">mcp.Session.log_call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L532" target="_blank" rel="noopener" title="mcp.Session.log_call on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.log_call<T: std.Json>(mut s: Session, call: CallId, level: LogLevel, logger: Option<str>, data: T) -> bool
```

Queues `notifications/message` scoped to an active in-flight `call`.

For modern (`2026-07-28`) calls, logging must be enabled in `Session.Config` and the request
must include `_meta["io.modelcontextprotocol/logLevel"]`; `s.phase()` is not checked. For legacy
handshake calls, `s` must be `Ready` with logging negotiated at `initialize`, using the
session's active `log_level`. Returns `false` when suppressed, when `call` is not in flight, or
when `data` fails strict JSON compaction.

<div class="ref-item" id="mcp-Session-log_level" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-log_level">mcp.Session.log_level</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L259" target="_blank" rel="noopener" title="mcp.Session.log_level on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.log_level(s: Session) -> Option<LogLevel>
```

Returns the active minimum log level, or `.None` when logging is disabled.

<div class="ref-item" id="mcp-Session-max_message_bytes" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-max_message_bytes">mcp.Session.max_message_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L244" target="_blank" rel="noopener" title="mcp.Session.max_message_bytes on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.max_message_bytes(s: Session) -> u64
```

Returns the maximum accepted inbound JSON-RPC message length in bytes.

<div class="ref-item" id="mcp-Session-new" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-new">mcp.Session.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L204" target="_blank" rel="noopener" title="mcp.Session.new on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.new(move config: Session.Config, move catalog: Catalog) -> Session fails { Error }
```

Validates `config` and constructs a new `Session` in `Phase.Uninitialized`.

<div class="ref-item" id="mcp-Session-notify_list_changed" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-notify_list_changed">mcp.Session.notify_list_changed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L316" target="_blank" rel="noopener" title="mcp.Session.notify_list_changed on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.notify_list_changed(mut s: Session, kind: ListKind) -> bool
```

Queues `notifications/{tools,resources,prompts}/list_changed` for `kind`.

Returns `true` only when `s` is in `Phase.Ready`, the capability was negotiated at
`initialize`, and its `ChangePolicy` is `.Notify`.

<div class="ref-item" id="mcp-Session-notify_progress" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-notify_progress">mcp.Session.notify_progress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L476" target="_blank" rel="noopener" title="mcp.Session.notify_progress on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.notify_progress(mut s: Session, call: CallId, progress: Progress) -> bool
```

Queues `notifications/progress` for an active in-flight `call` using its stored
`_meta.progressToken`.

Returns `false` when `call` is no longer in flight, has no progress token, has a non-finite
numeric field, or does not strictly increase past the previous `progress` value.

<div class="ref-item" id="mcp-Session-phase" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-phase">mcp.Session.phase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L249" target="_blank" rel="noopener" title="mcp.Session.phase on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.phase(s: Session) -> view Phase from { s }
```

Borrows the current lifecycle phase of `s`.

<div class="ref-item" id="mcp-Session-reject_oversized" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-reject_oversized">mcp.Session.reject_oversized</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L304" target="_blank" rel="noopener" title="mcp.Session.reject_oversized on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.reject_oversized(mut s: Session)
```

Queues a `-32600` reply for a message rejected by the transport as oversized.

Omits `"id"` once `2025-11-25` is negotiated or a modern request has been seen; otherwise emits
`"id":null`.

<div class="ref-item" id="mcp-Session-reply_error" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-reply_error">mcp.Session.reply_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L442" target="_blank" rel="noopener" title="mcp.Session.reply_error on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.reply_error(mut s: Session, id: CallId, move error: jsonrpc.RpcError) -> ReplyStatus
```

Queues a JSON-RPC error response for any pending request, compacting `error.data`.

For modern (`2026-07-28`) `resources/read` calls, translates `ERROR_RESOURCE_NOT_FOUND`
(`-32002`) to `jsonrpc.ERR_INVALID_PARAMS` (`-32602`) per SEP-2164 while preserving `message`
and compacted `data`.

<div class="ref-item" id="mcp-Session-reply_prompt" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-reply_prompt">mcp.Session.reply_prompt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L424" target="_blank" rel="noopener" title="mcp.Session.reply_prompt on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.reply_prompt(mut s: Session, id: CallId, move result: Prompt.Result) -> ReplyStatus
```

Queues the response for a pending `Event.GetPrompt`.

<div class="ref-item" id="mcp-Session-reply_prompts" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-reply_prompts">mcp.Session.reply_prompts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L410" target="_blank" rel="noopener" title="mcp.Session.reply_prompts on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.reply_prompts(mut s: Session, id: CallId, move page: Page<Prompt>) -> ReplyStatus
```

Queues the response for a pending `Event.ListPrompts`.

<div class="ref-item" id="mcp-Session-reply_resource_contents" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-reply_resource_contents">mcp.Session.reply_resource_contents</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L392" target="_blank" rel="noopener" title="mcp.Session.reply_resource_contents on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.reply_resource_contents(mut s: Session, id: CallId, move contents: Vec<Resource.Contents>) -> ReplyStatus
```

Queues the response for a pending `Event.ReadResource`.

<div class="ref-item" id="mcp-Session-reply_resources" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-reply_resources">mcp.Session.reply_resources</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L374" target="_blank" rel="noopener" title="mcp.Session.reply_resources on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.reply_resources(mut s: Session, id: CallId, move page: Page<Resource>) -> ReplyStatus
```

Queues the response for a pending `Event.ListResources`.

<div class="ref-item" id="mcp-Session-reply_tool" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-reply_tool">mcp.Session.reply_tool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L360" target="_blank" rel="noopener" title="mcp.Session.reply_tool on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.reply_tool(mut s: Session, id: CallId, move result: Tool.Result) -> ReplyStatus
```

Queues the response for a pending `Event.CallTool`.

<div class="ref-item" id="mcp-Session-set_catalog" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-set_catalog">mcp.Session.set_catalog</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L349" target="_blank" rel="noopener" title="mcp.Session.set_catalog on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.set_catalog(mut s: Session, move catalog: Catalog)
```

Atomically replaces the active `Catalog` without altering capabilities negotiated at
`initialize`.

Queues `notifications/{tools,resources,prompts}/list_changed` via `Session.notify_list_changed`
for each section that changed.

<div class="ref-item" id="mcp-Session-take_outbound" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-take_outbound">mcp.Session.take_outbound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L597" target="_blank" rel="noopener" title="mcp.Session.take_outbound on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.take_outbound(mut s: Session) -> Vec<Outbound>
```

Drains and returns all queued outbound messages in FIFO order.

</div>

<div class="ref-item" id="mcp-Session-Config"><a class="ref-name" href="#mcp-Session-Config">mcp.Session.Config</a><a class="ref-of" href="#of-mcp-Session-Config">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L26" target="_blank" rel="noopener" title="mcp.Session.Config on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub struct mcp.Session.Config { server: mcp.Implementation, instructions: std.Option<str>, max_message_bytes: u64, max_in_flight: u64, tool_changes: mcp.ChangePolicy, resource_changes: mcp.ChangePolicy, prompt_changes: mcp.ChangePolicy, logging: mcp.LoggingPolicy, cache: mcp.CachePolicy }
```

Long-lived configuration for a `Session`.

<div class="ref-members" id="of-mcp-Session-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Session-Config-new" data-of="mcp.Session.Config"><a class="ref-name" href="#mcp-Session-Config-new">mcp.Session.Config.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L39" target="_blank" rel="noopener" title="mcp.Session.Config.new on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.Config.new(move name: str, move version: str) -> Session.Config
```

Creates a `Session.Config` with default limits and disabled optional notifications.

</div>

<div class="ref-item" id="mcp-stdio-Config"><a class="ref-name" href="#mcp-stdio-Config">mcp.stdio.Config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/stdio/runner.blood#L12" target="_blank" rel="noopener" title="mcp.stdio.Config on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub struct mcp.stdio.Config { read_chunk_bytes: u64 }
```

Configuration for `Runner`.

The maximum inbound line length is read from `session.max_message_bytes()` so framing and
protocol validation share one source of truth.

- `read_chunk_bytes: u64`: Maximum bytes requested per stdin read; must be greater than 0 (checked by `Runner.next`).

<div class="ref-item" id="mcp-stdio-Error"><a class="ref-name" href="#mcp-stdio-Error">mcp.stdio.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/stdio/runner.blood#L27" target="_blank" rel="noopener" title="mcp.stdio.Error on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub struct mcp.stdio.Error { kind: mcp.stdio.Error.Kind, message: str }
```

Transport error raised by `Runner.next` or `Runner.flush`.

<div class="ref-item" id="mcp-stdio-Runner"><a class="ref-name" href="#mcp-stdio-Runner">mcp.stdio.Runner</a><a class="ref-of" href="#of-mcp-stdio-Runner">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/stdio/runner.blood#L50" target="_blank" rel="noopener" title="mcp.stdio.Runner on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub struct mcp.stdio.Runner
```

Drives an `mcp.Session` over `std.sys.Stdio` using newline-delimited JSON-RPC.

Never writes to stderr. Writes frames through `std.sys.Stdio.write_out_no_sigpipe` so a closed
stdout pipe yields `StopReason.BrokenPipe` without terminating the process on `SIGPIPE`.

<div class="ref-members" id="of-mcp-stdio-Runner">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-stdio-Runner-flush" data-of="mcp.stdio.Runner"><a class="ref-name" href="#mcp-stdio-Runner-flush">mcp.stdio.Runner.flush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/stdio/runner.blood#L100" target="_blank" rel="noopener" title="mcp.stdio.Runner.flush on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.Runner.flush(mut r: Runner, mut session: mcp.Session) -> bool needs { std.sys.Stdio } fails { Error }
```

Flushes all queued outbound frames from `Runner` and `session` to stdout, each terminated by
`\n`.

Each drained frame is scanned once for `\r` or `\n` before writing; any match fails with
`Error.Kind.EmbeddedNewline`. On `EmbeddedNewline`, all unwritten frames in `Runner` (including
earlier valid frames in the same batch or retained from a prior `Io` error) stay queued, and
every later `flush` or `next` fails immediately with `EmbeddedNewline` without draining
`session` while `stop_reason()` stays unchanged. On `Io`, already-written frames are removed
and the failing frame plus any later drained frames stay queued in FIFO order ahead of future
`session` output.

Because `std.sys.Stdio.write_out_no_sigpipe` reports only whole writes, a failed write keeps the
failing frame intact rather than tracking a partial byte offset; retrying after a mid-frame
failure replays that frame from byte 0.

Returns `false`, releases pending frames, and records `StopReason.BrokenPipe` when stdout
reports a broken pipe.

<div class="ref-item" id="mcp-stdio-Runner-new" data-of="mcp.stdio.Runner"><a class="ref-name" href="#mcp-stdio-Runner-new">mcp.stdio.Runner.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/stdio/runner.blood#L64" target="_blank" rel="noopener" title="mcp.stdio.Runner.new on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.Runner.new(config: Config = Config {}) -> Runner
```

Creates a `Runner` with `config` (defaults to `Config {}`).

<div class="ref-item" id="mcp-stdio-Runner-next" data-of="mcp.stdio.Runner"><a class="ref-name" href="#mcp-stdio-Runner-next">mcp.stdio.Runner.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/stdio/runner.blood#L127" target="_blank" rel="noopener" title="mcp.stdio.Runner.next on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.Runner.next(mut r: Runner, mut session: mcp.Session) -> Option<mcp.Event> needs { std.sys.Stdio } fails { Error }
```

Flushes queued outbound frames, then reads and feeds stdin until the next application `Event`,
EOF, or broken pipe.

<div class="ref-item" id="mcp-stdio-Runner-stop_reason" data-of="mcp.stdio.Runner"><a class="ref-name" href="#mcp-stdio-Runner-stop_reason">mcp.stdio.Runner.stop_reason</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/stdio/runner.blood#L79" target="_blank" rel="noopener" title="mcp.stdio.Runner.stop_reason on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.Runner.stop_reason(r: Runner) -> StopReason
```

Returns why the runner stopped, or `StopReason.Running` while active.

</div>

<div class="ref-item" id="mcp-Tool"><a class="ref-name" href="#mcp-Tool">mcp.Tool</a><a class="ref-of" href="#of-mcp-Tool">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L22" target="_blank" rel="noopener" title="mcp.Tool on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Tool { name: str, title: std.Option<str>, description: std.Option<str>, input_schema: Schema, output_schema: std.Option<Schema>, annotations: std.Option<mcp.Tool.Annotations> }
```

Definition of a callable MCP tool.

<div class="ref-members" id="of-mcp-Tool">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Tool-new" data-of="mcp.Tool"><a class="ref-name" href="#mcp-Tool-new">mcp.Tool.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L32" target="_blank" rel="noopener" title="mcp.Tool.new on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.new(move name: str, move description: str, move input_schema: Schema) -> Tool
```

Creates a `Tool` with a name, description, and validated input schema.

<div class="ref-item" id="mcp-Tool-with_annotations" data-of="mcp.Tool"><a class="ref-name" href="#mcp-Tool-with_annotations">mcp.Tool.with_annotations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L46" target="_blank" rel="noopener" title="mcp.Tool.with_annotations on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.with_annotations(move t: Tool, move annotations: Tool.Annotations) -> Tool
```

Returns `t` with `annotations` set.

<div class="ref-item" id="mcp-Tool-with_output_schema" data-of="mcp.Tool"><a class="ref-name" href="#mcp-Tool-with_output_schema">mcp.Tool.with_output_schema</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L41" target="_blank" rel="noopener" title="mcp.Tool.with_output_schema on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.with_output_schema(move t: Tool, move schema: Schema) -> Tool
```

Returns `t` with `output_schema` set.

<div class="ref-item" id="mcp-Tool-with_title" data-of="mcp.Tool"><a class="ref-name" href="#mcp-Tool-with_title">mcp.Tool.with_title</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L51" target="_blank" rel="noopener" title="mcp.Tool.with_title on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.with_title(move t: Tool, move title: str) -> Tool
```

Returns `t` with `title` set.

</div>

<div class="ref-item" id="mcp-Tool-Annotations"><a class="ref-name" href="#mcp-Tool-Annotations">mcp.Tool.Annotations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L7" target="_blank" rel="noopener" title="mcp.Tool.Annotations on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Tool.Annotations { title: std.Option<str>, read_only_hint: std.Option<bool>, destructive_hint: std.Option<bool>, idempotent_hint: std.Option<bool>, open_world_hint: std.Option<bool> }
```

Optional behavioral hints attached to a `Tool`.

<div class="ref-item" id="mcp-Tool-Call"><a class="ref-name" href="#mcp-Tool-Call">mcp.Tool.Call</a><a class="ref-of" href="#of-mcp-Tool-Call">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L46" target="_blank" rel="noopener" title="mcp.Tool.Call on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub struct mcp.Tool.Call { id: mcp.CallId, name: str, arguments_raw: str, meta: mcp.RequestMetadata }
```

Inbound `tools/call` request yielded by `Session.feed`.

- `arguments_raw: str`: Validated, compact JSON object string (`"{}"` when `arguments` was omitted).

<div class="ref-members" id="of-mcp-Tool-Call">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Tool-Call-decode" data-of="mcp.Tool.Call"><a class="ref-name" href="#mcp-Tool-Call-decode">mcp.Tool.Call.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L55" target="_blank" rel="noopener" title="mcp.Tool.Call.decode on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.Call.decode<T: std.Json>(call: Tool.Call) -> T fails { std.json.Bad }
```

Decodes `call.arguments_raw` into `T`, preserving `std.json.Bad` for diagnostics.

</div>

<div class="ref-item" id="mcp-Tool-Result"><a class="ref-name" href="#mcp-Tool-Result">mcp.Tool.Result</a><a class="ref-of" href="#of-mcp-Tool-Result">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L86" target="_blank" rel="noopener" title="mcp.Tool.Result on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Tool.Result { content: std.Vec<mcp.Content>, structured: std.Option<mcp.JsonObject>, status: Status }
```

Result returned from a `tools/call` invocation.

<div class="ref-members" id="of-mcp-Tool-Result">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Tool-Result-error" data-of="mcp.Tool.Result"><a class="ref-name" href="#mcp-Tool-Result-error">mcp.Tool.Result.error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L98" target="_blank" rel="noopener" title="mcp.Tool.Result.error on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.Result.error(move message: str) -> Tool.Result
```

Builds an error `Tool.Result` (`isError: true`) containing one text block.

<div class="ref-item" id="mcp-Tool-Result-is_error" data-of="mcp.Tool.Result"><a class="ref-name" href="#mcp-Tool-Result-is_error">mcp.Tool.Result.is_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L114" target="_blank" rel="noopener" title="mcp.Tool.Result.is_error on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.Result.is_error(r: Tool.Result) -> bool
```

Reports whether `r` represents a tool-level error (`isError: true`).

<div class="ref-item" id="mcp-Tool-Result-structured" data-of="mcp.Tool.Result"><a class="ref-name" href="#mcp-Tool-Result-structured">mcp.Tool.Result.structured</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L103" target="_blank" rel="noopener" title="mcp.Tool.Result.structured on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.Result.structured<T: std.Json>(value: T) -> Tool.Result fails { Error }
```

Builds a successful `Tool.Result` with `structuredContent` and a compact JSON text fallback.

<div class="ref-item" id="mcp-Tool-Result-text" data-of="mcp.Tool.Result"><a class="ref-name" href="#mcp-Tool-Result-text">mcp.Tool.Result.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L93" target="_blank" rel="noopener" title="mcp.Tool.Result.text on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.Result.text(move text: str) -> Tool.Result
```

Builds a successful `Tool.Result` containing one text block.

</div>


## Enums

<div class="ref-item" id="mcp-CachePolicy-Scope"><a class="ref-name" href="#mcp-CachePolicy-Scope">mcp.CachePolicy.Scope</a><a class="ref-of" href="#of-mcp-CachePolicy-Scope">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L275" target="_blank" rel="noopener" title="mcp.CachePolicy.Scope on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub enum mcp.CachePolicy.Scope { Private, Public }
```

Caching scope for `2026-07-28` `CacheableResult` responses (`cacheScope`).

`Private` restricts reuse to the same authorization context. `Public` authorizes any client or
shared intermediary (such as a gateway or caching proxy) to reuse responses across authorization
contexts; use it only when no cacheable response contains user-specific data.

<div class="ref-members" id="of-mcp-CachePolicy-Scope">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-CachePolicy-Scope-to_str" data-of="mcp.CachePolicy.Scope"><a class="ref-name" href="#mcp-CachePolicy-Scope-to_str">mcp.CachePolicy.Scope.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L281" target="_blank" rel="noopener" title="mcp.CachePolicy.Scope.to_str on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.CachePolicy.Scope.to_str(scope: CachePolicy.Scope) -> str
```

Returns the wire string for `scope` (`"private"` or `"public"`).

</div>

<div class="ref-item" id="mcp-ChangePolicy"><a class="ref-name" href="#mcp-ChangePolicy">mcp.ChangePolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/catalog.blood#L6" target="_blank" rel="noopener" title="mcp.ChangePolicy on GitHub">pkg/mcp/catalog.blood ↗</a></div>

```blood sig
pub enum mcp.ChangePolicy { Fixed, Notify }
```

Whether a server advertises and emits `*/list_changed` notifications.

<div class="ref-item" id="mcp-Content"><a class="ref-name" href="#mcp-Content">mcp.Content</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L64" target="_blank" rel="noopener" title="mcp.Content on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub enum mcp.Content { Text { text: str }, Image { data_base64: str, mime_type: str }, Audio { data_base64: str, mime_type: str }, Resource { resource: mcp.Resource.Contents }, ResourceLink { uri: str, name: str, description: std.Option<str>, mime_type: std.Option<str> } }
```

One content block in a tool result or prompt message.

<div class="ref-item" id="mcp-Error-Kind"><a class="ref-name" href="#mcp-Error-Kind">mcp.Error.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/error.blood#L24" target="_blank" rel="noopener" title="mcp.Error.Kind on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub enum mcp.Error.Kind { InvalidSchema, InvalidJsonObject, EmptyName, DuplicateTool, DuplicateResource, DuplicateTemplate, DuplicatePrompt, InvalidConfig }
```

Category of a host-side `mcp.Error` raised during construction or validation.

<div class="ref-item" id="mcp-Event"><a class="ref-name" href="#mcp-Event">mcp.Event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L85" target="_blank" rel="noopener" title="mcp.Event on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub enum mcp.Event { Initialized { version: Version, client: Implementation }, CallTool { call: mcp.Tool.Call }, ListResources { request: ListRequest }, ReadResource { request: mcp.Resource.Read }, ListPrompts { request: ListRequest }, GetPrompt { request: mcp.Prompt.Get }, Cancelled { call: std.Option<CallId>, request_id: jsonrpc.Id, reason: std.Option<str> }, LogLevelChanged { level: LogLevel } }
```

Application-level event yielded by `Session.feed`.

<div class="ref-item" id="mcp-LineFramer-End"><a class="ref-name" href="#mcp-LineFramer-End">mcp.LineFramer.End</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/frame.blood#L17" target="_blank" rel="noopener" title="mcp.LineFramer.End on GitHub">pkg/mcp/frame.blood ↗</a></div>

```blood sig
pub enum mcp.LineFramer.End { Line, TooLong, Empty }
```

Result of finishing the stream with `LineFramer.finish_into` at EOF.

- `Line`: A final non-blank line without a trailing `\n` was written to `out`.
- `TooLong`: A final overlong line without a trailing `\n` was discarded.
- `Empty`: No non-blank bytes remained.

<div class="ref-item" id="mcp-LineFramer-Step"><a class="ref-name" href="#mcp-LineFramer-Step">mcp.LineFramer.Step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/frame.blood#L6" target="_blank" rel="noopener" title="mcp.LineFramer.Step on GitHub">pkg/mcp/frame.blood ↗</a></div>

```blood sig
pub enum mcp.LineFramer.Step { Line { consumed: u64 }, TooLong { consumed: u64 }, NeedMore }
```

Result of feeding one byte chunk into `LineFramer.feed`.

- `Line { consumed: u64 }`: One non-blank line was written to `out`; `consumed` bytes of `chunk` were read.
- `TooLong { consumed: u64 }`: One overlong line ended at `\n` and was discarded; `consumed` bytes of `chunk` were read.
- `NeedMore`: The entire `chunk` was consumed without completing a non-blank or overlong line.

<div class="ref-item" id="mcp-ListKind"><a class="ref-name" href="#mcp-ListKind">mcp.ListKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L121" target="_blank" rel="noopener" title="mcp.ListKind on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub enum mcp.ListKind { Tools, Resources, Prompts }
```

Catalog list section that can emit a `notifications/*/list_changed` notification.

<div class="ref-item" id="mcp-LoggingPolicy"><a class="ref-name" href="#mcp-LoggingPolicy">mcp.LoggingPolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/catalog.blood#L13" target="_blank" rel="noopener" title="mcp.LoggingPolicy on GitHub">pkg/mcp/catalog.blood ↗</a></div>

```blood sig
pub enum mcp.LoggingPolicy { Disabled, Enabled { initial: LogLevel } }
```

Whether a server exposes `logging/setLevel` and `notifications/message`.

<div class="ref-item" id="mcp-LogLevel"><a class="ref-name" href="#mcp-LogLevel">mcp.LogLevel</a><a class="ref-of" href="#of-mcp-LogLevel">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L208" target="_blank" rel="noopener" title="mcp.LogLevel on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub enum mcp.LogLevel { Debug, Info, Notice, Warning, Error, Critical, Alert, Emergency }
```

RFC 5424 syslog severity levels used by MCP logging, ordered lowest to highest.

<div class="ref-members" id="of-mcp-LogLevel">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-LogLevel-parse" data-of="mcp.LogLevel"><a class="ref-name" href="#mcp-LogLevel-parse">mcp.LogLevel.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L249" target="_blank" rel="noopener" title="mcp.LogLevel.parse on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.LogLevel.parse(raw: str) -> Option<LogLevel>
```

Parses a wire severity name into a `LogLevel`, or `.None` if unknown.

<div class="ref-item" id="mcp-LogLevel-to_str" data-of="mcp.LogLevel"><a class="ref-name" href="#mcp-LogLevel-to_str">mcp.LogLevel.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L238" target="_blank" rel="noopener" title="mcp.LogLevel.to_str on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.LogLevel.to_str(level: LogLevel) -> str
```

Returns the wire severity name for `level` (for example `"warning"`).

</div>

<div class="ref-item" id="mcp-Outbound-Kind"><a class="ref-name" href="#mcp-Outbound-Kind">mcp.Outbound.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L98" target="_blank" rel="noopener" title="mcp.Outbound.Kind on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub enum mcp.Outbound.Kind { ImmediateReply, Reply { call: mcp.CallId }, CallNotification { call: mcp.CallId }, Notification }
```

Routing class of an outbound JSON-RPC message produced by `Session`.

<div class="ref-item" id="mcp-Phase"><a class="ref-name" href="#mcp-Phase">mcp.Phase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L19" target="_blank" rel="noopener" title="mcp.Phase on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub enum mcp.Phase { Uninitialized, Initializing { version: Version, client: Implementation }, Ready { version: Version, client: Implementation } }
```

Lifecycle phase of an MCP `Session`.

<div class="ref-item" id="mcp-Progress-Token"><a class="ref-name" href="#mcp-Progress-Token">mcp.Progress.Token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L221" target="_blank" rel="noopener" title="mcp.Progress.Token on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub enum mcp.Progress.Token { Int { value: i64 }, Str { value: str } }
```

Opaque token correlating `notifications/progress` with an in-flight request.

<div class="ref-item" id="mcp-Prompt-Source"><a class="ref-name" href="#mcp-Prompt-Source">mcp.Prompt.Source</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/catalog.blood#L28" target="_blank" rel="noopener" title="mcp.Prompt.Source on GitHub">pkg/mcp/catalog.blood ↗</a></div>

```blood sig
pub enum mcp.Prompt.Source { Disabled, Static { items: std.Vec<mcp.Prompt> }, Dynamic }
```

Source of items returned by `prompts/list`.

<div class="ref-item" id="mcp-ReplyStatus"><a class="ref-name" href="#mcp-ReplyStatus">mcp.ReplyStatus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood#L113" target="_blank" rel="noopener" title="mcp.ReplyStatus on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub enum mcp.ReplyStatus { Queued, Cancelled, Unknown }
```

Outcome of calling `Session.reply_*` for a `CallId`.

<div class="ref-item" id="mcp-Resource-Contents"><a class="ref-name" href="#mcp-Resource-Contents">mcp.Resource.Contents</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L57" target="_blank" rel="noopener" title="mcp.Resource.Contents on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub enum mcp.Resource.Contents { Text { uri: str, mime_type: std.Option<str>, text: str }, Blob { uri: str, mime_type: std.Option<str>, blob_base64: str } }
```

Contents returned by `resources/read` or embedded in `Content.Resource`.

<div class="ref-item" id="mcp-Resource-Source"><a class="ref-name" href="#mcp-Resource-Source">mcp.Resource.Source</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/catalog.blood#L20" target="_blank" rel="noopener" title="mcp.Resource.Source on GitHub">pkg/mcp/catalog.blood ↗</a></div>

```blood sig
pub enum mcp.Resource.Source { Disabled, Static { items: std.Vec<mcp.Resource> }, Dynamic }
```

Source of items returned by `resources/list`.

<div class="ref-item" id="mcp-Role"><a class="ref-name" href="#mcp-Role">mcp.Role</a><a class="ref-of" href="#of-mcp-Role">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L150" target="_blank" rel="noopener" title="mcp.Role on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub enum mcp.Role { User, Assistant }
```

Speaker role for a `Prompt.Message`.

<div class="ref-members" id="of-mcp-Role">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Role-to_str" data-of="mcp.Role"><a class="ref-name" href="#mcp-Role-to_str">mcp.Role.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L156" target="_blank" rel="noopener" title="mcp.Role.to_str on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Role.to_str(role: Role) -> str
```

Returns the wire string for `role` (`"user"` or `"assistant"`).

</div>

<div class="ref-item" id="mcp-stdio-Error-Kind"><a class="ref-name" href="#mcp-stdio-Error-Kind">mcp.stdio.Error.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/stdio/runner.blood#L19" target="_blank" rel="noopener" title="mcp.stdio.Error.Kind on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub enum mcp.stdio.Error.Kind { Io, EmbeddedNewline, InvalidConfig }
```

Category of a `mcp.stdio.Error`.

<div class="ref-item" id="mcp-stdio-StopReason"><a class="ref-name" href="#mcp-stdio-StopReason">mcp.stdio.StopReason</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/stdio/runner.blood#L34" target="_blank" rel="noopener" title="mcp.stdio.StopReason on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub enum mcp.stdio.StopReason { Running, Eof, BrokenPipe }
```

Current lifecycle state of a `Runner`.

<div class="ref-item" id="mcp-Tool-Status"><a class="ref-name" href="#mcp-Tool-Status">mcp.Tool.Status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood#L79" target="_blank" rel="noopener" title="mcp.Tool.Status on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub enum mcp.Tool.Status { Ok, Error }
```

Outcome status of a `Tool.Result` (`Error` sets `isError: true` on the wire).

<div class="ref-item" id="mcp-Version"><a class="ref-name" href="#mcp-Version">mcp.Version</a><a class="ref-of" href="#of-mcp-Version">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/version.blood#L6" target="_blank" rel="noopener" title="mcp.Version on GitHub">pkg/mcp/version.blood ↗</a></div>

```blood sig
pub enum mcp.Version { V2025_06_18, V2025_11_25, V2026_07_28 }
```

Supported MCP protocol revision.

<div class="ref-members" id="of-mcp-Version">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Version-era" data-of="mcp.Version"><a class="ref-name" href="#mcp-Version-era">mcp.Version.era</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/version.blood#L50" target="_blank" rel="noopener" title="mcp.Version.era on GitHub">pkg/mcp/version.blood ↗</a></div>

```blood sig
pub fn mcp.Version.era(v: Version) -> Version.Era
```

Returns the lifecycle era for `v`.

<div class="ref-item" id="mcp-Version-latest" data-of="mcp.Version"><a class="ref-name" href="#mcp-Version-latest">mcp.Version.latest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/version.blood#L55" target="_blank" rel="noopener" title="mcp.Version.latest on GitHub">pkg/mcp/version.blood ↗</a></div>

```blood sig
pub fn mcp.Version.latest() -> Version
```

Returns the newest supported protocol revision (`2026-07-28`).

<div class="ref-item" id="mcp-Version-latest_handshake" data-of="mcp.Version"><a class="ref-name" href="#mcp-Version-latest_handshake">mcp.Version.latest_handshake</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/version.blood#L60" target="_blank" rel="noopener" title="mcp.Version.latest_handshake on GitHub">pkg/mcp/version.blood ↗</a></div>

```blood sig
pub fn mcp.Version.latest_handshake() -> Version
```

Returns the newest supported handshake-era protocol revision (`2025-11-25`).

<div class="ref-item" id="mcp-Version-parse" data-of="mcp.Version"><a class="ref-name" href="#mcp-Version-parse">mcp.Version.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/version.blood#L39" target="_blank" rel="noopener" title="mcp.Version.parse on GitHub">pkg/mcp/version.blood ↗</a></div>

```blood sig
pub fn mcp.Version.parse(raw: str) -> Option<Version>
```

Parses a wire date string into a supported `Version`, or `.None` if unsupported.

<div class="ref-item" id="mcp-Version-to_str" data-of="mcp.Version"><a class="ref-name" href="#mcp-Version-to_str">mcp.Version.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/version.blood#L34" target="_blank" rel="noopener" title="mcp.Version.to_str on GitHub">pkg/mcp/version.blood ↗</a></div>

```blood sig
pub fn mcp.Version.to_str(v: Version) -> str
```

Returns the wire date string for `v` (for example `"2026-07-28"`).

</div>

<div class="ref-item" id="mcp-Version-Era"><a class="ref-name" href="#mcp-Version-Era">mcp.Version.Era</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/version.blood#L14" target="_blank" rel="noopener" title="mcp.Version.Era on GitHub">pkg/mcp/version.blood ↗</a></div>

```blood sig
pub enum mcp.Version.Era { Handshake, Modern }
```

Lifecycle era of a supported MCP protocol revision.


## Functions

<div class="ref-item" id="mcp-resource_not_found"><a class="ref-name" href="#mcp-resource_not_found">mcp.resource_not_found</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/error.blood#L47" target="_blank" rel="noopener" title="mcp.resource_not_found on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub fn mcp.resource_not_found(uri: str) -> jsonrpc.RpcError
```

Builds an MCP `-32002` `Resource not found` JSON-RPC error carrying `data: {"uri": ...}`.

On modern (`2026-07-28`) `resources/read` calls, `Session.reply_error` translates
`ERROR_RESOURCE_NOT_FOUND` to `-32602` (`jsonrpc.ERR_INVALID_PARAMS`) per SEP-2164 while
preserving `message` and `data`.

<div class="ref-item" id="mcp-unsupported_protocol_version"><a class="ref-name" href="#mcp-unsupported_protocol_version">mcp.unsupported_protocol_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/error.blood#L62" target="_blank" rel="noopener" title="mcp.unsupported_protocol_version on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub fn mcp.unsupported_protocol_version(requested: str) -> jsonrpc.RpcError
```

Builds an MCP `-32022` `Unsupported protocol version` JSON-RPC error carrying
`data: {"supported":[...],"requested":"..."}` (supported versions ordered newest to oldest).


## Constants

<div class="ref-item" id="mcp-DEFAULT_MAX_IN_FLIGHT"><a class="ref-name" href="#mcp-DEFAULT_MAX_IN_FLIGHT">mcp.DEFAULT_MAX_IN_FLIGHT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/error.blood#L20" target="_blank" rel="noopener" title="mcp.DEFAULT_MAX_IN_FLIGHT on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub const mcp.DEFAULT_MAX_IN_FLIGHT: u64
```

Default maximum number of concurrent in-flight requests tracked by `Session`.

<div class="ref-item" id="mcp-DEFAULT_MAX_MESSAGE_BYTES"><a class="ref-name" href="#mcp-DEFAULT_MAX_MESSAGE_BYTES">mcp.DEFAULT_MAX_MESSAGE_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/error.blood#L17" target="_blank" rel="noopener" title="mcp.DEFAULT_MAX_MESSAGE_BYTES on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub const mcp.DEFAULT_MAX_MESSAGE_BYTES: u64
```

Default maximum inbound JSON-RPC message size in bytes (4 MiB).

<div class="ref-item" id="mcp-ERROR_RESOURCE_NOT_FOUND"><a class="ref-name" href="#mcp-ERROR_RESOURCE_NOT_FOUND">mcp.ERROR_RESOURCE_NOT_FOUND</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/error.blood#L11" target="_blank" rel="noopener" title="mcp.ERROR_RESOURCE_NOT_FOUND on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub const mcp.ERROR_RESOURCE_NOT_FOUND: i32
```

JSON-RPC error code reserved by MCP for a missing resource (`resources/read`) in handshake-era
revisions (`2025-06-18` and `2025-11-25`).

In `2026-07-28` (SEP-2164), resource-not-found changed to `-32602`
(`jsonrpc.ERR_INVALID_PARAMS`). `Session.reply_error` translates `ERROR_RESOURCE_NOT_FOUND` to
`-32602` automatically for modern (`2026-07-28`) `resources/read` calls while preserving
`message` and `data`.

<div class="ref-item" id="mcp-ERROR_UNSUPPORTED_PROTOCOL_VERSION"><a class="ref-name" href="#mcp-ERROR_UNSUPPORTED_PROTOCOL_VERSION">mcp.ERROR_UNSUPPORTED_PROTOCOL_VERSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/error.blood#L14" target="_blank" rel="noopener" title="mcp.ERROR_UNSUPPORTED_PROTOCOL_VERSION on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub const mcp.ERROR_UNSUPPORTED_PROTOCOL_VERSION: i32
```

JSON-RPC error code reserved by MCP `2026-07-28` for an unsupported protocol version.

<div class="ref-item" id="mcp-stdio-DEFAULT_READ_CHUNK_BYTES"><a class="ref-name" href="#mcp-stdio-DEFAULT_READ_CHUNK_BYTES">mcp.stdio.DEFAULT_READ_CHUNK_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/stdio/runner.blood#L5" target="_blank" rel="noopener" title="mcp.stdio.DEFAULT_READ_CHUNK_BYTES on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub const mcp.stdio.DEFAULT_READ_CHUNK_BYTES: u64
```

Default maximum byte count requested per `std.sys.Stdio.read_in_max` call (64 KiB).


## Trait implementations

<p class="ref-impls"><code id="mcp-CachePolicy-Eq_for_Scope">Eq for mcp.CachePolicy.Scope</code> <code id="mcp-CachePolicy-Show_for_Scope">Show for mcp.CachePolicy.Scope</code> <code id="mcp-Eq_for_CachePolicy">Eq for mcp.CachePolicy</code> <code id="mcp-Eq_for_CallId">Eq for mcp.CallId</code> <code id="mcp-Eq_for_CancelledCall">Eq for mcp.CancelledCall</code> <code id="mcp-Eq_for_Capabilities">Eq for mcp.Capabilities</code> <code id="mcp-Eq_for_ChangePolicy">Eq for mcp.ChangePolicy</code> <code id="mcp-Eq_for_Content">Eq for mcp.Content</code> <code id="mcp-Eq_for_Error">Eq for mcp.Error</code> <code id="mcp-Eq_for_Implementation">Eq for mcp.Implementation</code> <code id="mcp-Eq_for_JsonObject">Eq for mcp.JsonObject</code> <code id="mcp-Eq_for_ListKind">Eq for mcp.ListKind</code> <code id="mcp-Eq_for_LoggingPolicy">Eq for mcp.LoggingPolicy</code> <code id="mcp-Eq_for_LogLevel">Eq for mcp.LogLevel</code> <code id="mcp-Eq_for_Page">impl&lt;T> Eq for mcp.Page&lt;T></code> <code id="mcp-Eq_for_Phase">Eq for mcp.Phase</code> <code id="mcp-Eq_for_Progress">Eq for mcp.Progress</code> <code id="mcp-Eq_for_Prompt">Eq for mcp.Prompt</code> <code id="mcp-Eq_for_ReplyStatus">Eq for mcp.ReplyStatus</code> <code id="mcp-Eq_for_RequestMetadata">Eq for mcp.RequestMetadata</code> <code id="mcp-Eq_for_Resource">Eq for mcp.Resource</code> <code id="mcp-Eq_for_ResultCaching">Eq for mcp.ResultCaching</code> <code id="mcp-Eq_for_Role">Eq for mcp.Role</code> <code id="mcp-Eq_for_Schema">Eq for mcp.Schema</code> <code id="mcp-Eq_for_Tool">Eq for mcp.Tool</code> <code id="mcp-Eq_for_Version">Eq for mcp.Version</code> <code id="mcp-Error-Eq_for_Kind">Eq for mcp.Error.Kind</code> <code id="mcp-Error-Show_for_Kind">Show for mcp.Error.Kind</code> <code id="mcp-Hash_for_CallId">Hash for mcp.CallId</code> <code id="mcp-Hash_for_Version">Hash for mcp.Version</code> <code id="mcp-Json_for_Implementation">std.Json for mcp.Implementation</code> <code id="mcp-Json_for_Prompt">std.Json for mcp.Prompt</code> <code id="mcp-Json_for_Resource">std.Json for mcp.Resource</code> <code id="mcp-LineFramer-Eq_for_End">Eq for mcp.LineFramer.End</code> <code id="mcp-LineFramer-Eq_for_Phase">Eq for mcp.LineFramer.Phase</code> <code id="mcp-LineFramer-Eq_for_Step">Eq for mcp.LineFramer.Step</code> <code id="mcp-LineFramer-Show_for_End">Show for mcp.LineFramer.End</code> <code id="mcp-LineFramer-Show_for_Phase">Show for mcp.LineFramer.Phase</code> <code id="mcp-LineFramer-Show_for_Step">Show for mcp.LineFramer.Step</code> <code id="mcp-Ord_for_LogLevel">Ord for mcp.LogLevel</code> <code id="mcp-Ord_for_Version">Ord for mcp.Version</code> <code id="mcp-Outbound-Eq_for_Kind">Eq for mcp.Outbound.Kind</code> <code id="mcp-Outbound-Show_for_Kind">Show for mcp.Outbound.Kind</code> <code id="mcp-PendingCall-Eq_for_Kind">Eq for mcp.PendingCall.Kind</code> <code id="mcp-PendingCall-Show_for_Kind">Show for mcp.PendingCall.Kind</code> <code id="mcp-Progress-Eq_for_Token">Eq for mcp.Progress.Token</code> <code id="mcp-Progress-Hash_for_Token">Hash for mcp.Progress.Token</code> <code id="mcp-Progress-Show_for_Token">Show for mcp.Progress.Token</code> <code id="mcp-Prompt-Eq_for_Argument">Eq for mcp.Prompt.Argument</code> <code id="mcp-Prompt-Eq_for_Message">Eq for mcp.Prompt.Message</code> <code id="mcp-Prompt-Eq_for_Result">Eq for mcp.Prompt.Result</code> <code id="mcp-Prompt-Eq_for_Source">Eq for mcp.Prompt.Source</code> <code id="mcp-Prompt-Json_for_Argument">std.Json for mcp.Prompt.Argument</code> <code id="mcp-Prompt-Show_for_Argument">Show for mcp.Prompt.Argument</code> <code id="mcp-Prompt-Show_for_Message">Show for mcp.Prompt.Message</code> <code id="mcp-Prompt-Show_for_Result">Show for mcp.Prompt.Result</code> <code id="mcp-Prompt-Show_for_Source">Show for mcp.Prompt.Source</code> <code id="mcp-Resource-Eq_for_Contents">Eq for mcp.Resource.Contents</code> <code id="mcp-Resource-Eq_for_Source">Eq for mcp.Resource.Source</code> <code id="mcp-Resource-Eq_for_Template">Eq for mcp.Resource.Template</code> <code id="mcp-Resource-Json_for_Template">std.Json for mcp.Resource.Template</code> <code id="mcp-Resource-Show_for_Contents">Show for mcp.Resource.Contents</code> <code id="mcp-Resource-Show_for_Source">Show for mcp.Resource.Source</code> <code id="mcp-Resource-Show_for_Template">Show for mcp.Resource.Template</code> <code id="mcp-Show_for_CachePolicy">Show for mcp.CachePolicy</code> <code id="mcp-Show_for_CallId">Show for mcp.CallId</code> <code id="mcp-Show_for_CancelledCall">Show for mcp.CancelledCall</code> <code id="mcp-Show_for_Capabilities">Show for mcp.Capabilities</code> <code id="mcp-Show_for_ChangePolicy">Show for mcp.ChangePolicy</code> <code id="mcp-Show_for_Content">Show for mcp.Content</code> <code id="mcp-Show_for_Error">Show for mcp.Error</code> <code id="mcp-Show_for_Implementation">Show for mcp.Implementation</code> <code id="mcp-Show_for_JsonObject">Show for mcp.JsonObject</code> <code id="mcp-Show_for_ListKind">Show for mcp.ListKind</code> <code id="mcp-Show_for_LoggingPolicy">Show for mcp.LoggingPolicy</code> <code id="mcp-Show_for_LogLevel">Show for mcp.LogLevel</code> <code id="mcp-Show_for_Page">impl&lt;T> Show for mcp.Page&lt;T></code> <code id="mcp-Show_for_Phase">Show for mcp.Phase</code> <code id="mcp-Show_for_Progress">Show for mcp.Progress</code> <code id="mcp-Show_for_Prompt">Show for mcp.Prompt</code> <code id="mcp-Show_for_ReplyStatus">Show for mcp.ReplyStatus</code> <code id="mcp-Show_for_RequestMetadata">Show for mcp.RequestMetadata</code> <code id="mcp-Show_for_Resource">Show for mcp.Resource</code> <code id="mcp-Show_for_ResultCaching">Show for mcp.ResultCaching</code> <code id="mcp-Show_for_Role">Show for mcp.Role</code> <code id="mcp-Show_for_Schema">Show for mcp.Schema</code> <code id="mcp-Show_for_Tool">Show for mcp.Tool</code> <code id="mcp-Show_for_Version">Show for mcp.Version</code> <code id="mcp-stdio-Eq_for_Config">Eq for mcp.stdio.Config</code> <code id="mcp-stdio-Eq_for_Error">Eq for mcp.stdio.Error</code> <code id="mcp-stdio-Eq_for_PendingState">Eq for mcp.stdio.PendingState</code> <code id="mcp-stdio-Eq_for_StopReason">Eq for mcp.stdio.StopReason</code> <code id="mcp-stdio-Error-Eq_for_Kind">Eq for mcp.stdio.Error.Kind</code> <code id="mcp-stdio-Error-Show_for_Kind">Show for mcp.stdio.Error.Kind</code> <code id="mcp-stdio-Show_for_Config">Show for mcp.stdio.Config</code> <code id="mcp-stdio-Show_for_Error">Show for mcp.stdio.Error</code> <code id="mcp-stdio-Show_for_StopReason">Show for mcp.stdio.StopReason</code> <code id="mcp-Tool-Eq_for_Annotations">Eq for mcp.Tool.Annotations</code> <code id="mcp-Tool-Eq_for_Result">Eq for mcp.Tool.Result</code> <code id="mcp-Tool-Eq_for_Status">Eq for mcp.Tool.Status</code> <code id="mcp-Tool-Json_for_Annotations">std.Json for mcp.Tool.Annotations</code> <code id="mcp-Tool-Show_for_Annotations">Show for mcp.Tool.Annotations</code> <code id="mcp-Tool-Show_for_Result">Show for mcp.Tool.Result</code> <code id="mcp-Tool-Show_for_Status">Show for mcp.Tool.Status</code> <code id="mcp-Version-Eq_for_Era">Eq for mcp.Version.Era</code> <code id="mcp-Version-Show_for_Era">Show for mcp.Version.Era</code></p>


## Files

| File | Items |
|---|---|
| [pkg/mcp/catalog.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/catalog.blood) | 8 |
| [pkg/mcp/error.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/error.blood) | 8 |
| [pkg/mcp/frame.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/frame.blood) | 7 |
| [pkg/mcp/schema.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/schema.blood) | 12 |
| [pkg/mcp/session.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/session.blood) | 35 |
| [pkg/mcp/stdio/runner.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/stdio/runner.blood) | 10 |
| [pkg/mcp/types.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/types.blood) | 32 |
| [pkg/mcp/version.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/mcp/version.blood) | 8 |
