---
title: mcp
description: Early. MCP server, client and extensions. 681 public items.
---

```sh
blood pkg add mcp
```

This page has the README from [pkg/mcp](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/mcp) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `mcp` | Early. MCP server, client and extensions. |
| `mcp.client` | Early. MCP server, client and extensions. |
| `mcp.events` | Early. MCP server, client and extensions. |
| `mcp.http` | Early. MCP server, client and extensions. |
| `mcp.oauth` | Early. MCP server, client and extensions. |
| `mcp.process` | Early. MCP server, client and extensions. |
| `mcp.skills` | Early. MCP server, client and extensions. |
| `mcp.stdio` | Early. MCP server, client and extensions. |
| `mcp.tasks` | Early. MCP server, client and extensions. |
| `mcp.testing` | Early. MCP server, client and extensions. |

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
    `logLevel`, surfaced on `RequestMetadata` alongside `client_capabilities` and verbatim compact
    `raw`). Discovery uses `server/discover`; removed methods (`initialize`, `ping`,
    `logging/setLevel`, `resources/subscribe`, `resources/unsubscribe`) return `-32601`. Unknown or
    handshake-era versions
    sent in `_meta` return `ERROR_UNSUPPORTED_PROTOCOL_VERSION` (`-32022`) with
    `data: {"supported":[...],"requested":"..."}` (supported modern-era versions, newest to oldest;
    `server/discover`'s `supportedVersions` lists the same modern-era versions).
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
  (`CachePolicy` and `CachePolicy.Scope`, defaulting to `ttl: .None` / `"ttlMs":0` and `.Private`),
  or overridden for one `resources/read` reply via `Session.reply_resource_contents`'s optional
  `cache` parameter. Negative durations fail `Session.new` and `Session.reply_resource_contents`
  with `Error.Kind.InvalidConfig` (leaving the call pending on reply); sub-millisecond durations
  truncate toward zero. Because this setting covers dynamic `resources/read` contents as well as
  discovery and lists, set `.Public` only when no cacheable response is user-specific (it allows
  shared caches to reuse responses across authorization contexts). `tools/call` and `prompts/get`
  are uncached.
- **Primitives:** tools (`inputSchema`, `outputSchema`, `structuredContent`, `Tool.Annotations`,
  `isError`, `_meta` on `Tool` and `Tool.Result`, `Tool.Visibility` for unlisted callable tools,
  and optional `Catalog.Spec.tools_page_size` pagination), resources (static or dynamic, with
  per-item
  `_meta` on `Resource.Contents` including embedded `Content.Resource`), static URI templates,
  prompts (static or dynamic, with `Vec<(str, str)>` arguments to avoid unseeded map HashDoS), and
  cursor-based `Page<T>` (static `*/list` requests reject any `cursor` with `-32602`). On modern
  `resources/read` calls, `ERROR_RESOURCE_NOT_FOUND` (`-32002`) is translated automatically to
  `-32602` (`jsonrpc.ERR_INVALID_PARAMS`) per SEP-2164 while preserving `message` and `data`.
- **Notifications & hooks:** inbound `notifications/cancelled` (with bounded FIFO
  recent-cancellation tracking), request `_meta.progressToken` (string or integer `i64`;
  notification `_meta` stays an open JSON object), outbound `notifications/progress` via
  `Session.notify_progress(call, Progress { progress, total, message })` (using the token stored for
  `call` and requiring strictly increasing finite `progress`), legacy `logging/setLevel` +
  `Session.log`, per-request `Session.log_call` (emits `Outbound.Kind.CallNotification(call)`;
  modern calls require `_meta["io.modelcontextprotocol/logLevel"]` and are suppressed when absent),
  automatic `*/list_changed` on `Session.set_catalog`, manual
  `Session.notify_list_changed(ListKind)` for dynamic lists, and handshake-era
  `Session.notify_resource_updated(uri)` for `notifications/resources/updated`.
- **Subscriptions (`2026-07-28` `subscriptions/listen`):** opt-in, sans-I/O helpers layered on
  `UnhandledRequestPolicy.Forward` + `Event.Request`: `parse_listen_request`, `SubscriptionFilter`
  (typed `toolsListChanged`, `promptsListChanged`, `resourcesListChanged`, `resourceSubscriptions`,
  plus open `extra` JSON object fields for extensions such as `taskIds`),
  `Session.ack_subscription`,
  `Session.notify_subscription`, `Session.notify_subscription_list_changed`,
  `Session.notify_subscription_resource_updated`, `Session.close_subscription` (graceful closure
  with `resultType: "complete"` and `_meta["io.modelcontextprotocol/subscriptionId"]`), and
  `extract_subscription_id`. `pkg/mcp/client` adds `Client.listen_subscriptions`,
  `decode_subscription_ack`, `decode_subscription_result`, `decode_resource_updated`, and
  `subscription_id_matches_call`. `server/discover` omits `listChanged` and `resources.subscribe`
  on `2026-07-28` by default; set `Session.Config.modern_subscriptions = true` (to advertise
  `listChanged: true` for `.Notify` domains) and `Session.Config.resource_subscriptions = true`
  (to advertise `resources.subscribe: true` in both `initialize` and `server/discover`) when
  handling forwarded `resources/subscribe` / `resources/unsubscribe` (handshake era) and
  `subscriptions/listen` (modern era) requests.
- **Multi-round-trip requests (`input_required`, SEP-2322):** `2026-07-28` `tools/call`,
  `prompts/get`, and `resources/read` support single-shot `input_required` replies via
  `encode_input_required` and `Session.reply_input_required` (delegating to `Session.reply_raw`),
  with typed form and URL `elicitation/create` (`InputRequest.ElicitForm`, `InputRequest.ElicitUrl`)
  plus open `InputRequest.Other` / `InputResponse.Other` for other methods. `Session` forwards
  top-level `params.inputResponses` and opaque `params.requestState` on `Tool.Call.input`,
  `Resource.Read.input`, and `Prompt.Get.input` (rejecting non-object `inputResponses` and
  non-string `requestState` with `-32602`). `elicitation_support`, `elicitation_capability`, and
  `missing_client_capability` (`ERROR_MISSING_CLIENT_CAPABILITY`, `-32021`) cover capability
  checks. There is no hidden retry loop (callers drive each round with a fresh request ID so human
  wait is never charged to network timers) and no runtime JSON Schema validator (`requestedSchema`
  is checked only for top-level `"type": "object"` and an object `"properties"` field). URL-mode
  targets allow `https://` or loopback `http://` only, rejecting userinfo, spaces, and control
  characters; `requestState` is bounded by `InputLimits` and never echoed in error messages.
- **Extensions in sibling packages:** `io.modelcontextprotocol/tasks` (`pkg/mcp/tasks`),
  `io.modelcontextprotocol/events` (`pkg/mcp/events`), and `io.modelcontextprotocol/skills`
  (`pkg/mcp/skills`).
- **Framing & safety:** `id: null` and JSON-RPC batches are rejected with `-32600` (malformed
  batches such as `[1, bad` return `-32700`). Invalid UTF-8 and lone UTF-16 surrogates return
  `-32700`. Error responses with an unreadable `id` omit `"id"` once `2025-11-25` is negotiated or
  any `_meta["io.modelcontextprotocol/protocolVersion"]` string has been seen (and emit
  `"id":null` otherwise, such as while `Uninitialized` or on `2025-06-18`). `Schema`, `JsonObject`,
  and `JsonValue` are sealed, validated, and compacted with no `\r` or `\n` while preserving exact
  number lexemes. `Schema` (used for `Tool.input_schema`) validates strict JSON syntax and
  top-level `"type": "object"`; `Tool.output_schema` accepts any `JsonObject` and
  `Tool.Result.structured` accepts any `JsonValue` (SEP-2106, passed through as-is across eras;
  handshake-era `2025-*` clients expect objects). Callers own full JSON Schema dialect validation,
  input validation, and output conformance. `LineFramer` strips a trailing `\r`, skips blank lines,
  flushes a non-empty
  final line at EOF, and discards overlong lines in O(1) memory until `\n`.
- **Limits & outbound backpressure:** `mcp.stdio.Runner` reads `session.max_message_bytes()`
  (default 16 MiB, matching `jsonrpc.DEFAULT_MAX_PAYLOAD_BYTES`) as the single source of truth for
  inbound line length; `mcp.stdio.Config` only sets `read_chunk_bytes` (default 64 KiB).
  `Session.Config` also bounds `max_id_bytes` (1 KiB), `max_progress_token_bytes` (1 KiB),
  `max_cursor_bytes` (64 KiB), `max_outbound_messages` (256), and `max_outbound_bytes` (16 MiB);
  `0` fails `Session.new` with `InvalidConfig`. When the outbound queue is full, `log`, `log_call`,
  `notify_progress`, and `notify_resource_updated` drop and return `false`, `list_changed` coalesces
  to one pending frame per
  `ListKind`, and replies are never dropped (bounded by `max_in_flight`, default 64).

## Broken pipes and stderr

`mcp.stdio.Runner` writes outbound frames through `std.sys.Stdio.write_out_no_sigpipe`, so a closed
stdout pipe yields `StopReason.BrokenPipe` instead of terminating the process with `SIGPIPE` on
POSIX. Callers do not need `std.sys.Process` or `ignore_sigpipe()`. `Runner` never writes to
stderr.

To send unsolicited notifications while waiting for stdin without widening `caps: [.Stdio]`, create
a bounded `mcp.stdio.Inbox`, bind `let sink = inbox.sink()`, move `sink` into a caller-spawned
thread that calls `mcp.stdio.pump_stdin(sink)` and then `std.sync.Sink.release(move sink)`, drive
`runner.next_from(mut session, inbox)`, and call `Waker.wake()` from notifier threads (wakes
coalesce and are not dropped when the inbox is full). Note that `read_in_max` blocks and retries
`EINTR` and `std.sys.Thread` has no `detach`, so joining the reader thread waits for stdin EOF if
the client keeps stdin open.

## Design decisions and trade-offs

- **Sans-I/O, event-yielding core (`caps: []`):** `Session` returns typed `Event` values instead of
  taking trait callbacks, so handlers keep arbitrary `needs`, `fails`, and mutable state, and can
  answer or cancel calls asynchronously. The trade-off is that callers drive flushing (or use
  `mcp.stdio.Runner`).
- **Dual-era, no deprecated transports or features:** supports `2025-06-18`, `2025-11-25`, and
  `2026-07-28`. Excludes deprecated HTTP+SSE, JSON-RPC batching, `2025-11-25` experimental core
  tasks, `sampling`, and `roots` (deprecated in `2026-07-28`, SEP-2577).
- **Extension-agnostic core:** extensions (such as Events, Tasks, Skills, and Apps) live outside
  `pkg/mcp` and compose over `Session.Config.extensions`, `UnhandledRequestPolicy.Forward` +
  `Event.Request`, `Session.reply_raw` (with open `result_type`), `Session.notify_call`, and
  lossless `_meta` / `client_capabilities`.
- **Duplicate JSON keys:** follows `std.json` (last-key-wins for `DocNode.get`, `Value.get_view`,
  and `prompts/get` `arguments`), while `pkg/jsonrpc` rejects duplicate envelope fields and
  `@derive(std.Json)` rejects duplicate struct fields. Raw `JsonObject`/`JsonValue`/`Schema` bytes
  are not rewritten on the hot path.
- **JSON nesting depth (128):** follows `std.json.MAX_DEPTH` (128) without adding a separate
  MCP-level wrapper headroom limit; `Schema`, `JsonObject`, and `JsonValue` validate standalone, and
  `pkg/jsonrpc` fails closed with `-32603` if a wrapped result exceeds 128 levels.
- **No JSON Schema validator in core:** `Schema` checks strict JSON syntax and top-level
  `"type": "object"` only; callers own dialect validation and input/output conformance.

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

## mcp.client

Pure-Blood, zero-unsafe, sans-I/O dual-era Model Context Protocol (MCP) client core
(`namespace mcp.client`, `caps: []`), layered directly on `pkg/mcp` and `pkg/jsonrpc`.

`Client` mirrors `mcp.Session`: callers queue requests, drain encoded `Outbound` frames with
`take_outbound()`, write them over a transport (stdio, Streamable HTTP, or `mcp.testing.Pair`), and
pass each inbound JSON-RPC message to `feed()` in arrival order to receive typed `Event` values.

### Supported protocol revisions

- **Modern (`2026-07-28`):** stamps `_meta["io.modelcontextprotocol/protocolVersion"]`,
  `io.modelcontextprotocol/clientCapabilities` (with per-request override via
  `RequestOptions.capabilities`), and optional `io.modelcontextprotocol/clientInfo`. Supports
  `server/discover`, `CacheHint` (`ttlMs`, `cacheScope`), open `resultType` (`complete`,
  `input_required`, and `Other`), and optional `Prior` hints.
- **Legacy handshake (`2025-11-25` offered):** accepts `2024-11-05`, `2025-03-26`, `2025-06-18`,
  and `2025-11-25` in `initialize` replies, stores the negotiated wire version string, and emits
  `notifications/initialized`.
- **Auto (default):** probes with `server/discover` first, falling back to legacy `initialize` on
  JSON-RPC `-32601`, `-32602`, or `-32600`, or when the caller calls `Client.probe_timed_out()`.
  Use `classify_http_probe(status, body)` for HTTP-level probe responses.

### Design decisions and trade-offs

- **Sans-I/O core (`caps: []`):** `Client` owns no sockets, child processes, clocks, or timers.
  `CallTimeout` and `RetryPolicy` are plain data structs consumed by transport runners. This keeps
  the state machine deterministic and directly testable against `mcp.Session` via
  `mcp.testing.Pair`.
- **Dual-era without JSON-RPC batching or HTTP+SSE:** supports both handshake-era (`2024-11-05`
  through `2025-11-25`) and `2026-07-28` servers. Never sends JSON-RPC batches and rejects inbound
  batches with `Event.InvalidMessage`.
- **No `sampling`, `roots`, or client-side `logging`:** all three are deprecated in MCP
  `2026-07-28` (SEP-2577). On handshake-era sessions, `Client` answers server-initiated `ping` with
  `{}` and rejects other server-initiated requests (such as `sampling/createMessage`) with
  `-32601`. On `2026-07-28`, inbound server-initiated requests are dropped without replying, per
  the spec.
- **Strict receive-order dispatch:** `feed()` processes exactly one JSON-RPC message per call. A
  `notifications/progress` arriving immediately before the final response in the same read batch is
  always yielded before the response settles.
- **Pre-send `CallId` and open routing metadata:** every request method returns its `CallId`
  (exposing a monotonic `i64` wire ID starting at `1`) synchronously before `take_outbound()`.
  `SendContext` carries `mcp_name` (caller-overridable for any method, not a closed table) and
  `headers`. `validate_mcp_headers` and `extract_mcp_headers` validate RFC 9110 `1*tchar`
  `x-mcp-header` annotations and project `Mcp-Param-*` headers without forcing a schema scan on
  stdio transports.
- **`Execution { NotStarted, MayHaveRun }` and no hidden retries:** `take_outbound()` marks drained
  requests as sent. `close()` marks drained calls `MayHaveRun` and unsent calls `NotStarted`,
  failing each pending call once. `stream_ended()` immediately fails a call with `ReplyLost` and
  `MayHaveRun`. `Error.is_transient()` classifies retryable errors (`408`, `429`, `5xx` except
  `501`, and `Transport` when `NotStarted`), leaving retry policy to the runner.
- **`401`/`403` and `408`/`429` are never legacy:** `classify_http_probe` returns `.Auth` for
  `401`/`403` and `.Transient { allow_legacy_fallback: false }` for `408`/`429` so auth failures,
  timeouts, and rate limits are never misclassified as handshake-era servers. For `5xx`, it sets
  `allow_legacy_fallback: true` so a runner may try legacy on a fresh transport without caching it.
- **No hidden cache or relist:** `Client` surfaces `Option<CacheHint>` and `Event.ListChanged`
  directly and never caches responses or issues a hidden `tools/list` before `tools/call`. Requests
  for unadvertised capabilities are still sent; callers may inspect `Client.capabilities()`.
- **Tolerant, lossless decoding and no client-side JSON Schema validation:** `tools/list` decodes
  each tool independently, recording malformed entries in `ToolPage.skipped` instead of failing the
  page. `output_schema` is a loose `Option<mcp.JsonObject>` and `structuredContent` accepts any
  `mcp.JsonValue` (SEP-2106). `tools/call` forwards `arguments` verbatim without validation or
  coercion, and `Content.Unknown` / `CallOutcome.Other` preserve unknown wire extensions.
- **Cancellation:** `Client.cancel(id, reason)` removes `id` from the pending table, drops its
  frame if still unsent, and otherwise queues `notifications/cancelled` (never for `initialize`).
- **Direct `pkg/jsonrpc` framing:** `Client` calls `pkg/jsonrpc` parse/encode helpers directly and
  tracks pending calls in `std.BTreeMap<i64, PendingRequest>` rather than wrapping
  `jsonrpc.Client`.

## mcp.events

Pure-Blood, zero-unsafe, sans-I/O implementation of the **MCP Events** extension
(`io.modelcontextprotocol/events`, `namespace mcp.events`, `caps: []`), layered strictly on the
public APIs of `pkg/crypto`, `pkg/mcp`, `pkg/mcp/client`, and `pkg/jsonrpc`.

> **Status: Beta (SEP-3415).** Requires MCP protocol revision `2026-07-28` or later (relies on
> `server/discover`, per-request client capabilities, and `subscriptions/listen`). Webhook HMAC
> helpers require `needs { crypto.Crypto }` (`crypto.hmac.sha256`); callers provide a backend layer at the root.

### What is included

- **Capabilities and constants:** `EXTENSION_ID`, `MIN_PROTOCOL_VERSION`, `META_SUBSCRIPTION_ID`,
  method/notification/header constants, SEP-3415 error codes (`-32023` through `-32027`),
  `is_stream_rejected`, `server_capability`, `client_capability`, `server_supports`, and
  `name_header_mappings`.
- **Client helpers (`client.blood`, `codec.blood`):** `list_page`, `poll`, `open_stream`,
  `subscribe`, `unsubscribe`, plus `decode_list`, `decode_poll`, `decode_subscribe`, and
  `decode_notification`. For `x-mcp-header` annotations on `EventType.input_schema`, call
  `mcp.client.validate_mcp_headers` and `mcp.client.extract_mcp_headers` directly; per SEP-3415,
  Streamable HTTP clients MUST exclude event types whose `input_schema` fails
  `validate_mcp_headers` (non-HTTP transports may ignore the annotation).
- **Server helpers (`server.blood`):** `Catalog` (validated with `std.BTreeSet<str>`),
  `parse_request` (returns `.None` for non-`events/*` methods for chaining), `reply_list`,
  `reply_poll`, `reply_subscribe`, `reply_unsubscribe`, `reply_stream_end`, and `emit_stream`
  (delegates to `mcp.Session.notify_call` so `Session.Config` outbound bounds apply automatically).
- **Liveness and policy (`policy.blood`):** `StreamPolicy`, `HeartbeatTracker`,
  `clamp_poll_interval`, and bounded FIFO `EventDeduper`.
- **Webhooks (`webhook.blood`):** `validate_webhook_secret`, `is_valid_webhook_id`, `sign_webhook`,
  `WebhookHeaders`, `verify_webhook` (Standard Webhooks `v1,` HMAC-SHA256 with built-in timestamp
  freshness check before hashing, single-pass HMAC, at most 16 space-delimited tokens, and `v1a,`
  tolerance), `verify_webhook_timestamp`, `verify_challenge`,
  `decode_webhook_body`, and `encode_webhook_body`.

### Design decisions and trade-offs

- **All three delivery modes, open `DeliveryMode`:** supports `poll` (`events/poll`), `push`
  (`events/stream`), and `webhook` (`events/subscribe` / `events/unsubscribe`).
  `DeliveryMode.Other { name }` preserves unknown future modes instead of dropping them.
- **No `Clock` capability (`caps: []`):** `HeartbeatTracker` takes caller-supplied monotonic
  `now_ns: u64` timestamps and `verify_webhook_timestamp` takes `now_secs: i64`. All deadline math
  uses `saturating_mul` / `saturating_add`, and `is_dead` compares elapsed time so a deadline
  saturated at `std.u64.MAX` does not report dead early.
- **`3 x heartbeat` liveness (`90s` ungranted):** `StreamPolicy` defaults to
  `missed_heartbeats: 3` and `ungranted_heartbeat: 30s`, matching SEP-3415's three-interval
  liveness rule and `30s` recommended default before `notifications/events/active` arrives.
- **`3s` poll interval floor:** `clamp_poll_interval` raises a server's `nextPollMs` to
  `StreamPolicy.poll_interval_floor` (default `3s`, stricter than the spec's `1s` suggested
  default) so a misbehaving server cannot induce a tight poll loop when `hasMore` is `false`.
- **Events are untrusted and grant no authority:** `Occurrence.data` is untrusted external input.
  Receiving an event never grants authorization to execute a tool; callers must still apply normal
  MCP authorization and policy checks at action time. Webhook receivers must verify signatures over
  the exact raw HTTP body bytes before calling `decode_webhook_body`, and servers remain
  responsible for authentication, delivery-time SSRF IP checks, no-redirect POSTs, and endpoint
  verification.
- **Strict composition over public `mcp` / `mcp.client` APIs:** `pkg/mcp` and `pkg/mcp/client` are
  left untouched. Two `pkg/mcp` boundaries follow from that:
  - `mcp.RawRequest` does not yet expose the inbound JSON-RPC wire `id`, so server callers pass
    `SubscriptionId` explicitly in `StreamMessage` and `reply_stream_end` (captured from the raw
    JSON-RPC frame before `Session.feed`).
  - `mcp.Session` counts forwarded `events/stream` calls against `Session.Config.max_in_flight`;
    hosts serving many concurrent push streams should size `max_in_flight` accordingly until
    `pkg/mcp` supports exempting long-lived stream requests.
- **Tolerant `events/list`, strict wire types:** `decode_list` skips malformed entries into
  `EventTypePage.skipped` (matching `mcp.client.ToolPage`) and preserves the full entry in
  `EventType.raw`. `reply_list` emits `ListEventsResult` (`PaginatedResult`, without
  `CacheableResult` fields) to match the SEP-3415 Beta schema. `Occurrence.data` is
  `mcp.JsonObject` per SEP-3415, and absent or `null` cursors both decode to `.None`.
  `WebhookDelivery` implements `std.Show` manually to redact `secret` as `"<redacted>"`.

## mcp.http

> [!WARNING]
> **The Blood TLS and cryptography used by `pkg/http` are early pre-alpha and unaudited. Do not use
> them in production. Their APIs will change.**

Pure-Blood, zero-`unsafe` Model Context Protocol (MCP) Streamable HTTP package
(`namespace mcp.http`), layered on `pkg/mcp`, `pkg/mcp/client`, `pkg/jsonrpc`, and `pkg/http`:

- **Sans-I/O server and SSE framing core** (`Server`, `Request`, `Response`, `SseDecoder`,
  `format_sse_message`, `format_sse_keepalive`): zero `needs` (no sockets, clock, or randomness).
- **Live Streamable HTTP client** (`Client`, `Client.Config`, `Client.Error`): drives
  `mcp.client.Client` over a caller-provided `http.Client` and `std.sys.Clock` (following the
  `pkg/otel/http` pattern). Never opens sockets directly.
- **Live `pkg/http` server adapter** (`Server.handle_http`, `Server.finish_http_response`,
  `Server.http_config`, `from_http_request`, `to_http_response`, `to_http_response_head`,
  `mint_session_id`, `register_routes`): bridges `http.Request` / `http.Response` /
  `http.ResponseHead` and `mcp.http.Server`.

`pkg/mcp/http` declares `caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler]` to match its
`pkg/http` dependency, and has no `provide` sites of its own.

### TLS providers (`http.Tls`, `http.tls`, `tls.awslc`)

`mcp.http.Client` depends only on the `http.Client` service. Callers choose the transport and TLS
layer in `provide { ... }`:

- `http.ClientFetch` / `http.Client.Live` / `http.Client.Reactor` require `tls.Tls` (for example
  `tls.Unaudited` from `pkg/tls` for non-production use, or `pkg/tls/awslc` where the AWS-LC
  backend is provided).
- Lower-level `http.HttpStream` callers use `http.Tls` (`http.tls.Live` or `http.TlsNone`).
- `Client.Config.client_fetch_config()` enables `allow_http` and `allow_private_ips` only for a
  valid cleartext IPv4 loopback literal (`http://127.0.0.1[:port]...`, without userinfo or
  fragment); all other endpoints keep `http.ClientFetchConfig.default()` (HTTPS-only, global IPs).
  Because `ClientFetchConfig` applies scope-wide to its `http.ClientFetch` layer, keep it dedicated
  to the MCP client.

### Live client (`mcp.http.Client`)

- **Dual-era Streamable HTTP:** `2026-07-28` and legacy `2025-03-26` / `2025-06-18` / `2025-11-25`.
  Sends `Content-Type: application/json`, `Accept: application/json, text/event-stream`,
  `MCP-Protocol-Version` (omitted only on `initialize`), `Mcp-Session-Id` (legacy, captured from
  `initialize`, committed only once `initialize` settles as ready, rejecting duplicates),
  `Mcp-Method` and `Mcp-Name` (`2026-07-28` SEP-2243, from `SendContext.mcp_name`), and
  caller/`x-mcp-header` (`RequestOptions.headers`) entries. Rejects framing headers (`Host`,
  `Content-Length`, `Transfer-Encoding`), CR/LF/control characters in header values, and spaces or
  non-ASCII bytes in bearer tokens.
- **Responses:** handles `200 application/json`, `200 text/event-stream` (incremental SSE framing in
  strict receive order; empty-data priming events are skipped, and notifications/progress are
  buffered for `Client.take_events` up to `max_buffered_events` (default `1_024`) and
  `max_buffered_event_bytes` (default `16_777_216`, 16 MiB), dropping newest non-reply events when
  either cap is reached without ever dropping the call's reply; total wire bytes per SSE response
  are capped by `max_sse_response_bytes`, default `67_108_864`, 64 MiB), and `202 Accepted` for
  notifications. If an SSE stream ends before the request's reply arrives, the
  call fails immediately with `mcp.client.Error.Kind.ReplyLost`.
- **`Auto` probe:** probes `server/discover` with `min(5s, startup_timeout / 3)` (or `5s` when
  `startup_timeout` is `.None`). **Never** treats `408` or `429` as legacy. Falls back to legacy
  `initialize` on `400`/`404`/`405` or legacy JSON-RPC errors (`-32601`/`-32602`/`-32600`), and on
  probe timeout or `5xx`. Timeout and `5xx` fallbacks leave `Client.cacheable_prior()` as `.None` so
  silence and `5xx` are never cached as legacy, and preserve the original probe error in
  `Client.Error.inner` (with the legacy failure in `fallback_error`) if fallback also fails.
- **Safe-on retries:** reuses `mcp.client.RetryPolicy` (default 2 retries: `250 ms`, `1 s`; opt out
  with `mcp.client.RetryPolicy.disabled()`). Retries connect and idempotent read calls on `408`,
  `429`, `5xx` (except `501`), and transient transport errors, honoring `Retry-After` (via
  `http.parse_retry_after_ns`) bounded by the remaining deadline and `max_retry_delay` (default
  `60s`; a larger `Retry-After` stops retrying immediately and returns the error with `retry_after`
  preserved). **Never** retries a `MayHaveRun`
  `tools/call` (or non-idempotent `Client.request`).
- **Timeouts (`Option<Duration>`):** `30s` `startup_timeout`, `15s` `read_timeout`, `30s`
  `list_all_timeout`, `call_timeout` (`idle: 5m`, `total: .None`), and `1s` `delete_timeout` for
  best-effort legacy session `DELETE` on `Client.close` (reuses the last `Authorization` header and
  never triggers token refresh).
- **Auth and session expiry:** `401` and `403` fail with `Execution.NotStarted` and preserve
  `WWW-Authenticate` on `Client.Error.www_authenticate` (multiple headers joined with `", "`) for
  `pkg/mcp/oauth`. Legacy `404` (and uninitialized `400`) session expiry clears `session_id` and
  returns `HttpKind.SessionExpired`.
- **Secret redaction:** `Show` on `Client.Config` redacts `bearer` and `Authorization`,
  `Proxy-Authorization`, and `Cookie` header values; `Show` on `Client` prints only `has_auth`.

### Live server adapter (`pkg/http`)

- `Server.http_config()` returns an `http.Config` matching `max_message_bytes`, `max_header_bytes`,
  and `max_headers` (replacing `pkg/http`'s 1 MiB / 32-header defaults).
- `from_http_request` copies every header line in wire order (preserving duplicates so `Server`
  rejects duplicate `Origin`, `Host`, `Content-Type`, `MCP-Protocol-Version`, `Mcp-Session-Id`,
  `Mcp-Method`, `Mcp-Name`, and `Mcp-Param-*`) and rejects bodies above `max_body_bytes` with
  `Error.Kind.BodyTooLarge` before copying.
- `Server.handle_http` enforces `max_headers` (`431`), `max_message_bytes` (`413`), and UTF-8 header
  decoding (`400`), supplies `std.sys.Clock.now()`, and calls `mint_session_id()` (128 bits from
  `std.sys.Random`, 32 lowercase hex chars) only when a legacy `initialize` arrives.
- Synchronous `http.App` handlers call `Server.finish_http_response` (returning
  `application/json` via `take_json_reply` with `2026-07-28` error-status mapping when no call
  notifications were emitted, or `200 text/event-stream` via `take_stream_frames` otherwise).
  Streaming `http.Exchange` handlers
  (including incremental `POST` SSE and legacy `GET` SSE listen streams) use `to_http_response_head`
  with `http.Outcome.Pull` / `http.Outcome.Sse`, `Server.take_stream_frames`, and
  `Server.disconnect`.
- **Session and extension bridge (`Server.with_session`, `Server.request_id`):** call
  `Server.with_session(stream_id) { sess, call => ... }` to invoke `mcp.Session` helpers that are
  not wrapped directly on `Server`, including `subscriptions/listen` (`ack_subscription`,
  `notify_subscription*`, `close_subscription`), `Session.log_call`, and extension packages
  (`mcp.tasks`, `mcp.skills`, `mcp.events`). Outbound frames are drained and routed into the stream
  on both normal return and failure, marking the stream finished when a reply is queued.
  `Server.request_id(stream_id)` returns the opening JSON-RPC wire `id` for an active call stream.

### Supported server protocol surface

- **Dual-era Streamable HTTP:** `2025-06-18`, `2025-11-25`, and `2026-07-28` (set
  `Server.Config.era = .ModernOnly` to disable legacy sessions and return `405` with `Allow: POST`
  on `GET` and `DELETE`). Deprecated HTTP+SSE (`2024-11-05`), JSON-RPC batching, and `Last-Event-ID`
  resumption (removed in `2026-07-28`, SEP-2575) are intentionally excluded.
- **Stateless `2026-07-28` isolation (SEP-2567):** every `2026-07-28` `POST` runs against its own
  fresh `mcp.Session` keyed by a monotonic `stream_id: u64`. Concurrent clients sending identical
  JSON-RPC IDs never collide, `saw_modern` never leaks across requests, and `Mcp-Session-Id` is
  never minted or required.
- **Legacy `Mcp-Session-Id` sessions (`2025-06-18`, `2025-11-25`):** stored in a `std.BTreeMap`,
  bounded by `max_sessions` (default `1_024`, `503` when full after eviction) and `session_ttl_ns`
  (default 30 minutes). `DELETE` removes the session, closes its active streams, and returns `204`.
  `Server.disconnect` cancels unfinished legacy calls directly via `mcp.Session.cancel` to free
  their in-flight slot.
- **DNS rebinding protection:** `OriginPolicy` defaults to `.LoopbackOnly` (`localhost`,
  `127.0.0.1`, `[::1]`, ports `1..=65535`). Missing `Origin` is allowed for non-browser clients.
  Duplicate or CTL-bearing `Host` headers are rejected (`403`), as are requests without a `Host`
  header under `.LoopbackOnly` (even when `allowed_hosts` is empty).
- **HTTP and SEP-2243 header validation:** enforces `max_headers` (`128`), `max_header_bytes`
  (`65_536`), `max_streams` (`1_024`), `max_listen_streams_per_session` (`4`),
  `max_stream_buffer_bytes` (16 MiB; drops notifications when full, never final replies),
  `max_message_bytes` (16 MiB, `413`), `Content-Type: application/json` (`415`), `Accept` (`406`),
  `MCP-Protocol-Version`, `Mcp-Method`, `Mcp-Name`, and `Mcp-Param-*` (`x-mcp-header`,
  last-key-wins).

### Design decisions and trade-offs

- **One package (`pkg/otel/http` pattern):** `pkg/mcp/http` wires directly onto `pkg/http` instead
  of splitting out a separate `mcp.http.io` package, while keeping `Server` and `SseDecoder` free of
  I/O effects (`needs`).
- **Why `SseDecoder` and `format_sse_message` stay here:** `pkg/http`'s `http.SseParser` hardcodes
  `SSE_LINE_MAX` at 1 MiB and `SSE_DATA_MAX` at 4 MiB (below MCP's configurable 16 MiB default
  `max_message_bytes`), and both `http.SseParser` and `http.SseWriter` expose `std.bytes.Bytes` in
  their public API. Keeping `mcp.http.SseDecoder` preserves configurable per-event bounds,
  `Vec<u8>`/`[u8]` public signatures, and strict rejection of embedded CR/LF with no `id:` field.
- **No `std.bytes.Bytes` in `pub` signatures:** request/response bodies and SSE frames use
  `Vec<u8>` and `[u8]`.
- **Single-value header discipline:** duplicate `Origin`, `Host`, `Content-Type`,
  `MCP-Protocol-Version`, `Mcp-Session-Id`, `Mcp-Method`, `Mcp-Name`, or recognized `Mcp-Param-*`
  headers are rejected rather than picking the first or last value.
- **Per-request `Catalog` clone on `2026-07-28`:** each stateless request constructs a fresh
  `mcp.Session` from `Server`'s stored `Session.Config` and `Catalog` snapshot for strict isolation.
- **Honest `pkg/http` limitations:**
  - `http.ClientFetch` buffers the entire response body inside `http.Client.open` (capped by
    `max_response_bytes`, set to `max_message_bytes`), so SSE events are delivered after the server
    finishes the response rather than chunk-by-chunk, and a long SSE stream's total wire size is
    capped at `max_message_bytes` plus SSE framing headroom. Provide `http.Client.Reactor` for
    incremental chunk streaming and keep-alive pooling; note that `http.Client.Live` and
    `http.Client.Reactor` do not enforce `ClientRequest.max_response_bytes` on `open`, so
    `mcp.http.Client` enforces `max_sse_response_bytes` and `max_buffered_event_bytes` itself (and
    every non-empty SSE chunk, including comments, refreshes the idle timer).
  - `http.Client.open` enforces `ClientTimeout` (`connect_ms`, `headers_ms`, `idle_ms`, `total_ms`)
    at millisecond granularity (`0` disables a phase). Per-chunk idle resets are enforced by the
    underlying `http.Client` layer's `idle_ms` plus `Client`'s loop check on each returned chunk;
    `http.Client.read_body` does not accept a separate per-call deadline argument.
  - `http.ClientFetch` is single-hop (no automatic redirects); neither
    `http://localhost` nor `http://[::1]` is enabled by `client_fetch_config()`.
  - `mcp.http.Client` does not open a background legacy `GET` SSE listen stream for unsolicited
    server-initiated notifications; `POST` SSE responses are handled directly.

## mcp.oauth

> [!WARNING]
> **Blood's cryptography and TLS are early pre-alpha and unaudited. Do not use them in
> production.** APIs will change.
>
> PKCE `S256` uses `std.crypto.sha256` and callback `state` comparison uses `std.crypto.ct_eq`.
> When pairing this package with HTTPS transport, note that `pkg/tls` is also early pre-alpha and
> unaudited. See the [security policy](https://github.com/anomalyco/blood/blob/v0.0.29/.github/SECURITY.md).

Pure-Blood, zero-unsafe, sans-I/O **MCP Authorization (OAuth 2.1)** helpers targeting MCP protocol
revision `2026-07-28` (`namespace mcp.oauth`, `caps: []`). Depends only on `std`.

### What is included

- **Challenges (`challenge.blood`):** `parse_www_authenticate` (RFC 9110 / RFC 6750 / RFC 9728,
  multiple challenges, quoted-string escapes, case-insensitive scheme and parameter names, 16 KiB
  bound, control-character rejection) and `classify_auth_response`.
- **Discovery and metadata (`discovery.blood`):** `canonical_resource_uri` (RFC 8707),
  `MetadataCandidate`, `protected_resource_metadata_candidates`, `protected_resource_metadata_urls`
  (RFC 9728), `auth_server_metadata_urls` (RFC 8414 and OIDC Discovery 1.0 fallback order),
  `parse_protected_resource_metadata`, and `parse_auth_server_metadata` (exact `issuer` match,
  requires PKCE `S256`).
- **Client identity (`registration.blood`):** `select_client_registration`, `validate_cimd_url`,
  `encode_cimd_document` (CIMD `draft-03`), `encode_dcr_request`, and `parse_dcr_response`
  (RFC 7591).
- **Authorization flow (`flow.blood`):** `Pkce.from_entropy` (RFC 7636 `S256`), `select_scope`,
  `merge_scopes`, `build_authorization_url`, and `validate_callback` (constant-time `state` check,
  RFC 9207 `iss` validation, duplicate-parameter rejection).
- **Tokens and lifecycle (`token.blood`):** `encode_basic_auth_header`,
  `encode_code_exchange_form`, `encode_refresh_form`, `parse_token_response`, `TokenKey`,
  `TokenPolicy`, and `token_action`.

Every secret-bearing type (`ClientCredentials`, `DcrResponse`, `Pkce`, `AuthorizationRequest`,
`CallbackResponse`, `CodeExchangeRequest`, `RefreshRequest`, `TokenSet`) implements `std.Show`
manually to redact secrets (`client_secret`, `verifier`, `code_verifier`, `state`, `code`,
`access_token`, `refresh_token`) as `"<redacted>"`.

### Design decisions and trade-offs

- **Sans-I/O with `caps: []`:** callers pass `now_secs: i64` and 32-byte random `[u8; 32]` entropy
  directly, so the package needs no `Clock`, `Random`, `Net`, or `Fs` capabilities and is
  deterministic to test.
- **CIMD primary, DCR fallback:** `select_client_registration` follows MCP `2026-07-28` priority:
  pre-registered credentials, then Client ID Metadata Documents when
  `client_id_metadata_document_supported` is `true`, then RFC 7591 Dynamic Client Registration
  when `registration_endpoint` is present (retained for interoperability with servers that do not
  yet support CIMD). `encode_dcr_request` always emits `application_type`. An invalid configured
  `cimd_url` fails instead of silently falling back to DCR. `validate_cimd_url` rejects
  percent-encoded `.` and `/`, malformed `%` escapes, dot segments, and slash-only paths; it allows
  query components because CIMD `draft-03` says `SHOULD NOT` rather than `MUST NOT`.
- **Strict duplicate-key and loopback boundaries:** metadata, DCR, and token JSON parsers reject
  duplicate top-level keys (matching `pkg/mcp/skills`) to avoid parser differentials on security
  fields. Remote `https://` PRM and AS metadata may not point to loopback `http://` authorization
  servers or endpoints; loopback `http://` is permitted only when the parent `expected_resource` or
  `expected_issuer` host is loopback (`redirect_uri` always permits loopback `http://`).
  `parse_www_authenticate` validates `resource_metadata` and `error_uri` as `https://` or loopback
  `http://`; callers should also check loopback-vs-remote on `resource_metadata` against the MCP
  server's origin before fetching it.
- **Exact RFC 9728 Section 3.3 PRM `resource` matching:** `parse_protected_resource_metadata` always
  requires an exact canonical match against `expected_resource`. For well-known discovery, use
  `protected_resource_metadata_candidates` and pass each `candidate.expected_resource`: the
  path-inserted candidate (`/.well-known/oauth-protected-resource/<path>`) expects
  `<origin>/<path>`, while the root fallback (`/.well-known/oauth-protected-resource`) expects the
  canonical `<origin>` (no path or trailing slash). For a URL returned via `WWW-Authenticate`
  `resource_metadata`, pass the requested MCP server URL. Forward the validated `prm.resource` as
  the RFC 8707 `resource` parameter.
- **No `prompt=consent` injection:** `build_authorization_url` never adds `prompt=consent`,
  avoiding unnecessary re-consent prompts and errors on authorization servers that reject it.
- **`403` triggers auth only on `insufficient_scope`:** `classify_auth_response` always triggers on
  `401`, and triggers on `403` only when a valid `Bearer` challenge carries
  `error="insufficient_scope"`. Generic `403` responses (such as policy denials) return `.None`.
- **Strict RFC 9207 `iss` and `state` ordering:** `validate_callback` checks duplicate parameters,
  `state` (via `std.crypto.ct_eq`), and `iss` (exact string comparison without URL normalization)
  before returning either `Authorized` or `Denied`, so a mismatched callback never surfaces
  attacker-controlled `error` fields.
- **Issuer-keyed `TokenKey`:** `TokenKey { issuer, resource }` binds cached tokens to both the
  authorization server issuer and target resource, preventing cross-issuer token leakage when a
  server's authorization server changes.
- **`30s` refresh-ahead, never refresh on close:** `TokenPolicy` defaults to
  `refresh_ahead: std.time.seconds(30)` (validated `>= 0`). When `closing` is `true`,
  `token_action` never returns `.Refresh`; shutdown requests such as session `DELETE` reuse the
  last token and return `.Reauthorize` only when no token is present.

## mcp.process

Local subprocess stdio runner for `mcp.client.Client` (`namespace mcp.process`,
`caps: [.Clock, .Process]`), built on `std.sys.IoChild` and `mcp.LineFramer`.

`Child` spawns a caller-supplied `std.sys.Command` with piped stdin, stdout, and stderr, flushes
newline-delimited JSON-RPC frames from `Client.take_outbound()`, feeds inbound lines to
`Client.feed()` in strict arrival order, and captures a bounded, UTF-8-safe tail of child stderr.
`connect` wraps spawning and protocol negotiation (including `ProtocolMode.Auto` probing and
single-restart legacy fallback) under one `startup_timeout` deadline (with `close_grace` teardown
running in addition to `startup_timeout` on failure or restart).

### Design decisions and trade-offs

- **Separate from `pkg/mcp/stdio`:** `pkg/mcp/stdio` is the server-side runner and stays at
  `caps: [.Stdio]`. Putting the subprocess client runner in `pkg/mcp/process` avoids forcing
  `.Process` or `.Clock` onto MCP servers and keeps the flat two-segment package layout (`mcp`,
  `mcp.client`, `mcp.process`, `mcp.stdio`, `mcp.testing`).
- **Caller passes `std.sys.Command` directly (no `std.sys.Env`):** `Child.spawn` and `connect` take
  `std.sys.Command` instead of introducing a duplicate `program`/`args`/`cwd`/`env` struct, and
  never require `std.sys.Env`. `cmd.env: .None` inherits the parent environment, `.Some([])` runs
  with a strictly empty environment, and `.Some([...])` replaces it. `cmd.timeout_ns` must be `0`
  (rejected with `Error.Kind.InvalidConfig`); once a `Command`-level timeout expires, `IoChild`
  returns `TimedOut` immediately on every read, so callers use `Config.startup_timeout`,
  `Config.read_timeout`, or `Child.next`'s `timeout` instead.
- **Linear `Child` handle, `close_grace`, and `abort`:** `Child` wraps `std.sys.IoChild`, so it is
  structurally linear and must be consumed by `Child.close` or `Child.abort`. `Child.close` closes
  stdin, waits up to `close_grace` (default 2s), drains remaining stderr, and calls `IoChild.abort`
  to terminate any lingering process group (and release pipes and the scoped `SIGPIPE` guard).
- **`Auto` probe and restart-once-in-legacy:** `connect` caps the `server/discover` probe at
  `min(probe_timeout, startup_timeout / 3)`. On probe timeout, it calls `Client.probe_timed_out()`
  to fall back to legacy `initialize` on the same child. If the child exits during the `Auto` probe
  (common for handshake-era servers that exit on an unknown `server/discover`), `connect` restarts
  `cmd` once with `ProtocolMode.Legacy` using the remaining `startup_timeout` budget. It never
  runs a sibling probe, never restarts on `LimitExceeded` or `VersionMismatch`, and never returns an
  already-closed `(child, client)` when a server closes right after replying to the handshake.
- **Single framing limit and fail-closed overflow:** `Child` reads the maximum inbound line length
  from `client.max_message_bytes()` via `mcp.LineFramer`. On an overlong line (`.TooLong`, or
  `LineFramer.is_discarding()` when a line exceeds the limit without a `\n`), `Child` immediately
  aborts the subprocess instead of continuing to read a corrupt or oversized stream, closes
  `client`, and rewrites pending call failures to `Error.Kind.LimitExceeded` while preserving each
  call's `Execution` (`NotStarted` or `MayHaveRun`). When no call is pending, it emits
  `Event.InvalidMessage` with `LimitExceeded`.
- **Bounded, UTF-8-safe `stderr_tail` and sliced polling:** `Child.next` polls stdout in slices of
  at most `read_slice` (default 50ms) and drains stderr non-blockingly on every step (capped at 64
  reads per step) so a chatty server cannot fill the pipe or grow `IoChild`'s internal stderr buffer
  up to `std.sys.MAX_CAPTURE_BYTES`. Only the last `max_stderr_bytes` (default 4,096; `0` disables
  capture) are kept in an O(1) `std.VecDeque<u8>` ring buffer, skipping up to 3 leading UTF-8
  continuation bytes after a cut so multi-byte scalars are never split. The tail is attached to
  `Client.close` on EOF, broken pipe, write error, or `Child.close`. `Child` never writes to the
  host process's stdout or stderr.
- **Outbound newline guard, partial writes, and stalled stdin:** `Child.flush` scans every drained
  frame for embedded `\r` or `\n` and fails with `Error.Kind.InvalidMessage` without writing to the
  pipe. On any `write_all` failure, `Child` closes the stream instead of replaying a potentially
  partial frame from byte 0, and marks queued frames not yet passed to `write_all` as
  `Execution.NotStarted`. Because `std.sys.IoChild` provides no timed write, writing a frame larger
  than the OS pipe buffer (typically ~64 KiB) to a child that stops reading `stdin` can block;
  `timeout` and `startup_timeout` do not bound a stalled `stdin` write.

## mcp.skills

Pure-Blood, zero-unsafe, sans-I/O implementation of the MCP Skills extension
(`io.modelcontextprotocol/skills`, **beta**, SEP-2640) for MCP `2026-07-28` and later
(`namespace mcp.skills`, `caps: []`).

> **Status: beta.** This package tracks the beta `io.modelcontextprotocol/skills` specification
> (`skills/list`, `skills/get`, and optional `resources/directory/read`). Wire shapes and APIs may
> change as the upstream extension evolves.

### Overview

- **Capabilities:** `EXTENSION_ID`, `Capability`, `server_capability`, `server_extensions`,
  `client_capability`, `server_supports`, and `name_header_mappings`.
- **Types & validation:** `Skill`, `SkillResource`, `SkillResources` (`.Manifest` or `.Dynamic`),
  `SkillOrigin`, `SkillPage`, `SkippedSkill`, `SkillResult`, `DirectoryPage`, `VerifyLimits`,
  `validate_skill`, `digest_sha256`, `is_valid_digest`, `skill_root_uri`, `skill_name_from_uri`,
  and `is_directory`.
- **Client helpers (over `mcp.client.Client`):** `list_page`, `get`, `read_directory`,
  `decode_list`, `decode_get`, and `decode_directory`.
- **Read-time verification:** `verify_file` and `verify_resource_contents` (handles `.Text` UTF-8
  and `.Blob` standard base64 via `std.enc`, SHA-256 via `std.crypto.sha256` with constant-time
  `std.crypto.ct_eq`, and YAML 1.2.2 Core Schema frontmatter comparison via `pkg/yaml`).
- **Server helpers (over `mcp.Session` + `mcp.RawRequest`):** `Registry`, `Registry.Config`, and
  `handle_request` (returns `false` for unrelated methods so callers can chain other extensions).

### Design decisions and trade-offs

- **Strictly layered on public APIs (`caps: []`):** `mcp.skills` composes solely over the public
  surfaces of `pkg/mcp` (`Session.Config.extensions`, `Event.Request`, `Session.reply_raw`,
  `Session.reply_error`), `pkg/mcp/client` (`Client.request`, `RequestOptions`, `CacheHint`),
  `pkg/jsonrpc`, and `pkg/yaml`. It requires no private hooks, sockets, filesystem access, or
  capabilities.
- **Base `resources` capability required:** `server_supports` returns `.None` unless the server
  declares both `capabilities.resources` (as a JSON object) and an inline
  `capabilities.extensions["io.modelcontextprotocol/skills"]` object, per the beta specification.
- **Lazy retrieval only:** `list_page`, `get`, and `read_directory` never prefetch `SKILL.md` or
  supporting files. Hosts fetch individual files on demand with `Client.read_resource` and verify
  each payload with `verify_resource_contents` or `verify_file`.
- **Explicit provenance (`SkillOrigin`):** a skill URI is scoped to the server that serves it.
  `SkillOrigin { server, uri }` pairs a host-assigned server label (never the server's
  self-reported `serverInfo.name`) with the skill URI and derives `Eq`, `Ord`, and `Hash` so hosts
  can key registries, approvals, and caches in `std.BTreeMap` without letting one server shadow
  another.
- **No automatic copying or execution:** this package never writes skill files into local
  filesystem-skill directories, never activates a skill on `resources/read`, and never grants
  `allowed-tools` or runs bundled scripts. Digests prove consistency with the server's own entry,
  not trustworthiness; hosts remain responsible for user approval and content-bound approval
  revocation when a manifest changes.
- **Strict duplicate-key rejection in frontmatter:** unlike general MCP JSON objects (which follow
  last-key-wins), `validate_skill` and `verify_file` reject duplicate decoded JSON keys anywhere
  inside `skill.frontmatter` (including nested objects) and disable duplicate YAML keys. Because
  frontmatter comparison is a trust and approval boundary, rejecting duplicates prevents parser
  differentials such as `{"allowed-tools":"Read","allowed-tools":"Bash"}`.
- **URI normalization, empty authorities, and case sensitivity:** URIs must be printable ASCII with
  no raw spaces, backslashes, `?`, or `#`, and a non-empty first segment after `://` (empty
  authorities such as `skill:///SKILL.md` are rejected). Path segments are strictly percent-decoded
  via `std.enc.percent_decode_bytes`, rejecting malformed escapes, decoded control/separator bytes,
  `.`/`..`, and double-encoded traversal/separator/control escapes. Manifest deduplication,
  file-vs-directory collision checks, and `SKILL.md` identity checks run on decoded segments.
  Deduplication is case-sensitive per URI semantics; hosts materializing skill files onto
  case-insensitive filesystems (such as macOS or Windows) must guard against case-only collisions
  (for example `a.md` and `A.md`) themselves.
- **External Agent Skills `name` charset:** `validate_skill` checks that `frontmatter.name` is
  non-empty and equals the decoded final `<skill-path>` segment, without hardcoding the external
  Agent Skills `name` character-set regex, because `skills.mdx` delegates skill format rules and
  future revisions to the Agent Skills specification.
- **Tolerant listing, strict `skills/get`:** `decode_list` skips invalid or over-limit entries and
  records them in `SkillPage.skipped` (matching `mcp.client.ToolPage`) so one malformed skill does
  not block the rest of a catalog, while never handing an invalid entry to the host. `decode_get`
  fails strictly and returns `SkillResult` to preserve `CacheHint` (`ttlMs`, `cacheScope`) and
  `_meta`.
- **No invented `Mcp-Name` mapping:** the beta specification defines no `Mcp-Name` header mapping
  for `skills/get` or `resources/directory/read`, so `name_header_mappings()` returns `[]` and
  `get` / `read_directory` leave `options.mcp_name` untouched to avoid `-32020` header-mismatch
  rejections on strict servers.
- **Deterministic, DoS-safe containers and YAML bounds:** `Registry` and all validation checks use
  `std.BTreeMap` and `std.BTreeSet` (never `std.Map`). Both JSON and YAML frontmatter enforce
  `max_frontmatter_bytes` and `max_frontmatter_depth`. YAML comparison rejects non-string map keys
  (including untagged plain scalars), mismatched or non-JSON tags, and non-finite floats, compares
  integers and floats symmetrically without rounding outside `[-2^53, 2^53]`, and bounds both alias
  expansions and total visited nodes.
- **Disabled `resources/directory/read`:** when `Registry.Config.directory_read` is `false`,
  `handle_request` answers `resources/directory/read` with `-32601` (Method not found) and returns
  `true`, since the method name is owned by this extension.

## mcp.tasks

Pure-Blood, zero-`unsafe`, sans-I/O implementation of the Model Context Protocol (MCP) Tasks
extension (`io.modelcontextprotocol/tasks`, `namespace mcp.tasks`, `caps: []`), layered strictly on
the public APIs of `pkg/mcp`, `pkg/mcp/client`, and `pkg/jsonrpc`.

> **Status (Beta to Core, SEP-2663):** This package targets the `2026-07-28` `ext-tasks`
> specification only. The superseded `2025-11-25` experimental core tasks surface (including
> `tasks/list`, blocking `tasks/result`, nested `task` envelopes, and the renamed `ttl` /
> `pollInterval` fields) is intentionally excluded; `parse_request` rejects unknown `tasks/*`
> methods with `-32601`.

### Surface

- **Capabilities and routing:** `EXTENSION_ID`, `server_capability`, `client_capability`,
  `server_supports`, `client_supports`, and `name_header_mappings` (`tasks/get`, `tasks/update`,
  and `tasks/cancel` all map `Mcp-Name` to `taskId`).
- **Types and state machine:** `Status` (`working`, `input_required`, `completed`, `failed`,
  `cancelled`) with `Status.is_terminal` and `Status.can_transition`; `Task` (flat
  `CreateTaskResult` metadata using `ttlMs` and `pollIntervalMs`); `DetailedTask` and `Task.State`
  (pairing `input_required` with `inputRequests`, `completed` with `result`, and `failed` with
  `error`); `PollPolicy` with `PollPolicy.clamp_poll_interval`.
- **Client helpers (over `mcp.client.Client`):** `get`, `update`, and `cancel` (each sets
  `RequestOptions.mcp_name` to `task_id`), plus `decode_call_outcome`, `decode_get`,
  `decode_update`, `decode_cancel`, and `decode_notification`.
- **Server helpers (over `mcp.Session`):** `parse_request` (returns `.None` for non-`tasks/*`
  methods so extension parsers chain; enforces per-request `io.modelcontextprotocol/tasks`
  capability with `-32021`), `reply_task`, `reply_ack`, `encode_task_created`,
  `encode_detailed_task`, `notify_status`,
  `missing_capability_error`, `task_not_found_error`, `task_expired_error`, and the bounded
  in-memory `Store`.

### Design decisions and trade-offs

- **Paired `Task.State` instead of loose optional fields:** `DetailedTask` stores status-specific
  payloads inside `Task.State` so a `completed` task without `result`, a `failed` task without
  `error`, or an `input_required` task without `inputRequests` cannot be constructed. Base `Task`
  stays separate because `CreateTaskResult` carries only base metadata.
- **`2026-07-28` revision gate:** `get`, `update`, and `cancel` reject handshake-era clients with
  `mcp.client.Error.Kind.VersionMismatch`, and `parse_request` rejects non-modern requests with
  `-32601` before checking client capabilities. Note that `mcp.Session.Config.extensions` is
  advertised in both `initialize` and `server/discover`.
- **Strict `ttlMs` and `pollIntervalMs` validation:** matching the official MCP conformance
  `wire-fields.ts` checks (stricter than `schema.json`'s `@format int`), `ttlMs` is required on the
  wire as either `null` (`.None`) or a positive integer, and `pollIntervalMs` is optional and must
  be a positive integer when present. Zero, negative, and non-integer values are rejected; legacy
  `ttl` and `pollInterval` keys are never emitted.
- **Bounded, non-echoed `taskId`:** `taskId` is capped at `1_024` bytes (matching
  `mcp.Session.Config.max_id_bytes`; configurable in `Store.Config.max_task_id_bytes`). Error
  messages never echo `taskId`, unknown method names, or untrusted `resultType` / `status` strings.
- **`subscriptions/listen` `taskIds`:** `with_task_ids` and `task_ids` attach and extract bounded,
  deduplicated `notifications.taskIds` (up to 1,024 IDs of at most 1,024 bytes each) on
  `mcp.SubscriptionFilter` for requests and acknowledgements (omitting the key when empty).
  `parse_listen_task_ids` enforces `io.modelcontextprotocol/tasks` with `-32021`
  (`missing_capability_error()`) whenever `taskIds` is present on a `mcp.ListenRequest`, and
  returns `.None` when absent. `notify_status` sends `notifications/tasks` via
  `mcp.Session.notify_subscription` so every frame carries
  `_meta["io.modelcontextprotocol/subscriptionId"]`.
- **No `mcp.http` dependency:** `name_header_mappings()` returns `Vec<(str, str)>` so callers
  using `pkg/mcp/http` can convert entries into `mcp.http.NameMapping` without pulling HTTP/SSE
  code into stdio-only consumers.
- **Caller-supplied clock and task IDs in `Store`:** `Store` uses `std.BTreeMap` (bounded by
  `max_tasks`, default `1_024`) with caller-supplied monotonic `now_ns` and `task_id` so the
  package remains `caps: []`. Because task IDs may act as bearer tokens, servers must generate
  them with a cryptographically secure random source and enforce authorization per request.
- **Task-augmented `tools/call` on `mcp.Session`:** `encode_task_created` returns
  `(body, "task")` (with `"resultType":"task"` also included in `body` for standalone framing).
  Pass `(body, result_type)` to `mcp.Session.reply_raw(call.id, move body, result_type)`, which
  accepts pending `Event.CallTool` as well as `Event.Request` calls on `2026-07-28`.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="mcp-CachePolicy"><a class="ref-name" href="#mcp-CachePolicy">mcp.CachePolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L337" target="_blank" rel="noopener" title="mcp.CachePolicy on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.CachePolicy { ttl: std.Option<std.time.Duration>, scope: mcp.CachePolicy.Scope }
```

Caching hint emitted on `2026-07-28` `CacheableResult` responses (`ttlMs`, `cacheScope`).

Applied session-wide via `Session.Config.cache` to every `CacheableResult`, and overridable per
`resources/read` reply via `Session.reply_resource_contents`. `ttl: .None` marks responses
immediately stale (`"ttlMs":0`). `Session.new` and `Session.reply_resource_contents` reject
negative `ttl` values with `Error.Kind.InvalidConfig`; sub-millisecond durations truncate
toward zero.

<div class="ref-item" id="mcp-CallId"><a class="ref-name" href="#mcp-CallId">mcp.CallId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L13" target="_blank" rel="noopener" title="mcp.CallId on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub struct mcp.CallId
```

Unforgeable handle identifying one in-flight application request in a `Session`.

<div class="ref-item" id="mcp-Catalog"><a class="ref-name" href="#mcp-Catalog">mcp.Catalog</a><a class="ref-of" href="#of-mcp-Catalog">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/catalog.blood#L52" target="_blank" rel="noopener" title="mcp.Catalog on GitHub">pkg/mcp/catalog.blood ↗</a></div>

```blood sig
pub struct mcp.Catalog
```

Validated snapshot of the tools, resources, templates, and prompts served by a `Session`.

Server capabilities are derived from `Catalog` and `Session.Config` at `initialize` (or per
request for modern `2026-07-28` calls).

<div class="ref-members" id="of-mcp-Catalog">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Catalog-new" data-of="mcp.Catalog"><a class="ref-name" href="#mcp-Catalog-new">mcp.Catalog.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/catalog.blood#L66" target="_blank" rel="noopener" title="mcp.Catalog.new on GitHub">pkg/mcp/catalog.blood ↗</a></div>

```blood sig
pub fn mcp.Catalog.new(move spec: Catalog.Spec = Catalog.Spec {}) -> Catalog fails { Error }
```

Validates and builds a `Catalog`, pre-encoding compact static list responses.

<div class="ref-item" id="mcp-Catalog-tools" data-of="mcp.Catalog"><a class="ref-name" href="#mcp-Catalog-tools">mcp.Catalog.tools</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/catalog.blood#L125" target="_blank" rel="noopener" title="mcp.Catalog.tools on GitHub">pkg/mcp/catalog.blood ↗</a></div>

```blood sig
pub fn mcp.Catalog.tools(c: Catalog) -> [Tool] from { c }
```

Borrows the validated tool definitions in `c`.

</div>

<div class="ref-item" id="mcp-Catalog-Spec"><a class="ref-name" href="#mcp-Catalog-Spec">mcp.Catalog.Spec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/catalog.blood#L38" target="_blank" rel="noopener" title="mcp.Catalog.Spec on GitHub">pkg/mcp/catalog.blood ↗</a></div>

```blood sig
pub struct mcp.Catalog.Spec { tools: std.Vec<mcp.Tool>, tools_page_size: std.Option<u64>, resources: mcp.Resource.Source, resource_templates: std.Vec<mcp.Resource.Template>, prompts: mcp.Prompt.Source }
```

Declarative input to `Catalog.new`.

Callers may pass fields directly as labeled arguments (for example
`Catalog.new(tools: [...])`) or omit them (`Catalog.new()`).

- `tools_page_size: std.Option<u64>`: Optional maximum number of `.Listed` tools returned per `tools/list` page. `.Some(0)` fails `Catalog.new` with `Error.Kind.InvalidConfig`. All tools remain callable on every page.

<div class="ref-item" id="mcp-client-CacheHint"><a class="ref-name" href="#mcp-client-CacheHint">mcp.client.CacheHint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L99" target="_blank" rel="noopener" title="mcp.client.CacheHint on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.CacheHint { ttl_ms: u64, scope: mcp.CachePolicy.Scope }
```

Caching hint decoded from a `2026-07-28` `CacheableResult` (`ttlMs`, `cacheScope`).

<div class="ref-item" id="mcp-client-CallId"><a class="ref-name" href="#mcp-client-CallId">mcp.client.CallId</a><a class="ref-of" href="#of-mcp-client-CallId">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L45" target="_blank" rel="noopener" title="mcp.client.CallId on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.CallId
```

Opaque handle for an outbound client request, returned synchronously before draining outbound
bytes.

<div class="ref-members" id="of-mcp-client-CallId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-client-CallId-wire_id" data-of="mcp.client.CallId"><a class="ref-name" href="#mcp-client-CallId-wire_id">mcp.client.CallId.wire_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L50" target="_blank" rel="noopener" title="mcp.client.CallId.wire_id on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub fn mcp.client.CallId.wire_id(id: CallId) -> i64
```

Returns the monotonic JSON-RPC `i64` wire ID for `id`.

</div>

<div class="ref-item" id="mcp-client-CallTimeout"><a class="ref-name" href="#mcp-client-CallTimeout">mcp.client.CallTimeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/error.blood#L98" target="_blank" rel="noopener" title="mcp.client.CallTimeout on GitHub">pkg/mcp/client/error.blood ↗</a></div>

```blood sig
pub struct mcp.client.CallTimeout { idle: std.Option<std.time.Duration>, total: std.Option<std.time.Duration> }
```

Timeout budget consumed by transport runners. `Client` is sans-I/O and holds no clock.

- `idle: std.Option<std.time.Duration>`: Resets when progress or other activity arrives for the call.
- `total: std.Option<std.time.Duration>`: Hard wall-clock ceiling for the whole call, when set.

<div class="ref-item" id="mcp-client-Client"><a class="ref-name" href="#mcp-client-Client">mcp.client.Client</a><a class="ref-of" href="#of-mcp-client-Client">28 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L75" target="_blank" rel="noopener" title="mcp.client.Client on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub struct mcp.client.Client
```

Pure, sans-I/O, dual-era MCP client.

Tracks pending requests with monotonic `i64` IDs starting at `1`, yields `Event` values in
strict receive order (one JSON-RPC message per `feed` call; batches are rejected), and performs
no I/O, timers, hidden retries, hidden caching, or hidden `tools/list` calls.

<div class="ref-members" id="of-mcp-client-Client">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-client-Client-call_tool" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-call_tool">mcp.client.Client.call_tool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L317" target="_blank" rel="noopener" title="mcp.client.Client.call_tool on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.call_tool(mut c: Client, name: str, arguments: Option<mcp.JsonObject> = .None, move options: RequestOptions = RequestOptions {}) -> CallId fails { Error }
```

Queues a `tools/call` request, forwarding `arguments` verbatim without client-side JSON Schema
validation or coercion, and returns its `CallId`.

<div class="ref-item" id="mcp-client-Client-cancel" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-cancel">mcp.client.Client.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L447" target="_blank" rel="noopener" title="mcp.client.Client.cancel on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.cancel(mut c: Client, id: CallId, reason: Option<str> = .None) -> bool
```

Cancels a pending request.

Removes `id` from the pending table and resets `Phase` to `.Idle` if `id` was the active probe
or `initialize` request. Drops an unsent frame without sending `notifications/cancelled`, and
never sends `notifications/cancelled` for `initialize` (per the MCP spec). Returns `true` if
`id` was pending.

<div class="ref-item" id="mcp-client-Client-capabilities" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-capabilities">mcp.client.Client.capabilities</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L231" target="_blank" rel="noopener" title="mcp.client.Client.capabilities on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.capabilities(c: Client) -> Option<mcp.JsonObject>
```

Returns the server's advertised `capabilities` JSON object when known.

`Client` never blocks requests for unadvertised capabilities; callers may inspect this directly.

<div class="ref-item" id="mcp-client-Client-close" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-close">mcp.client.Client.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L513" target="_blank" rel="noopener" title="mcp.client.Client.close on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.close(mut c: Client, reason: str, stderr_tail: Option<str> = .None) -> Vec<Event>
```

Closes the client and fails every pending call once in ascending `CallId` order.

Calls already drained via `take_outbound` are marked `Execution.MayHaveRun`; unsent calls still
in the outbound queue are dropped and marked `Execution.NotStarted`. Calling `close` again
returns an empty `Vec`.

<div class="ref-item" id="mcp-client-Client-discover" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-discover">mcp.client.Client.discover</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L298" target="_blank" rel="noopener" title="mcp.client.Client.discover on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.discover(mut c: Client, move options: RequestOptions = RequestOptions {}) -> CallId fails { Error }
```

Queues a `server/discover` request (`2026-07-28`) and returns its `CallId`.

<div class="ref-item" id="mcp-client-Client-era" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-era">mcp.client.Client.era</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L216" target="_blank" rel="noopener" title="mcp.client.Client.era on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.era(c: Client) -> Option<mcp.Version.Era>
```

Returns the active lifecycle era when ready, or `.None` otherwise.

<div class="ref-item" id="mcp-client-Client-fail_call" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-fail_call">mcp.client.Client.fail_call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L486" target="_blank" rel="noopener" title="mcp.client.Client.fail_call on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.fail_call(mut c: Client, id: CallId, move err: Error) -> Option<Event>
```

Immediately fails a pending call with `err`, returning `Event.Failed` if `id` was pending.

<div class="ref-item" id="mcp-client-Client-feed" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-feed">mcp.client.Client.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L548" target="_blank" rel="noopener" title="mcp.client.Client.feed on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.feed(mut c: Client, message: [u8]) -> Option<Event>
```

Feeds one inbound JSON-RPC message (without framing newline) and returns at most one `Event`.

Callers pass messages in exact arrival order; a `notifications/progress` arriving immediately
before a response in the same read batch is always yielded before the response settles.
JSON-RPC batches are rejected with `Event.InvalidMessage`. Inbound `Event.InvalidMessage`
errors report `Execution.MayHaveRun`. Returns `.None` once closed. Callers should drain
`take_outbound()` after `feed()` so handshake-era replies to server-initiated requests are
flushed.

<div class="ref-item" id="mcp-client-Client-get_prompt" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-get_prompt">mcp.client.Client.get_prompt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L401" target="_blank" rel="noopener" title="mcp.client.Client.get_prompt on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.get_prompt(mut c: Client, name: str, arguments: [(str, str)] = [], move options: RequestOptions = RequestOptions {}) -> CallId fails { Error }
```

Queues a `prompts/get` request and returns its `CallId`.

<div class="ref-item" id="mcp-client-Client-has_outbound" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-has_outbound">mcp.client.Client.has_outbound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L251" target="_blank" rel="noopener" title="mcp.client.Client.has_outbound on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.has_outbound(c: Client) -> bool
```

Reports whether any encoded outbound messages are waiting to be drained.

<div class="ref-item" id="mcp-client-Client-in_flight_len" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-in_flight_len">mcp.client.Client.in_flight_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L246" target="_blank" rel="noopener" title="mcp.client.Client.in_flight_len on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.in_flight_len(c: Client) -> u64
```

Returns the number of currently pending in-flight requests.

<div class="ref-item" id="mcp-client-Client-instructions" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-instructions">mcp.client.Client.instructions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L236" target="_blank" rel="noopener" title="mcp.client.Client.instructions on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.instructions(c: Client) -> Option<str>
```

Returns the server's optional `instructions` string when known.

<div class="ref-item" id="mcp-client-Client-list_prompts_page" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-list_prompts_page">mcp.client.Client.list_prompts_page</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L391" target="_blank" rel="noopener" title="mcp.client.Client.list_prompts_page on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.list_prompts_page(mut c: Client, cursor: Option<str> = .None, move options: RequestOptions = RequestOptions {}) -> CallId fails { Error }
```

Queues one `prompts/list` page request and returns its `CallId`.

<div class="ref-item" id="mcp-client-Client-list_resource_templates_page" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-list_resource_templates_page">mcp.client.Client.list_resource_templates_page</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L353" target="_blank" rel="noopener" title="mcp.client.Client.list_resource_templates_page on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.list_resource_templates_page(mut c: Client, cursor: Option<str> = .None, move options: RequestOptions = RequestOptions {}) -> CallId fails { Error }
```

Queues one `resources/templates/list` page request and returns its `CallId`.

<div class="ref-item" id="mcp-client-Client-list_resources_page" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-list_resources_page">mcp.client.Client.list_resources_page</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L343" target="_blank" rel="noopener" title="mcp.client.Client.list_resources_page on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.list_resources_page(mut c: Client, cursor: Option<str> = .None, move options: RequestOptions = RequestOptions {}) -> CallId fails { Error }
```

Queues one `resources/list` page request and returns its `CallId`.

<div class="ref-item" id="mcp-client-Client-list_tools_page" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-list_tools_page">mcp.client.Client.list_tools_page</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L306" target="_blank" rel="noopener" title="mcp.client.Client.list_tools_page on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.list_tools_page(mut c: Client, cursor: Option<str> = .None, move options: RequestOptions = RequestOptions {}) -> CallId fails { Error }
```

Queues one `tools/list` page request and returns its `CallId`.

<div class="ref-item" id="mcp-client-Client-listen_subscriptions" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-listen_subscriptions">mcp.client.Client.listen_subscriptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/subscriptions.blood#L31" target="_blank" rel="noopener" title="mcp.client.Client.listen_subscriptions on GitHub">pkg/mcp/client/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.listen_subscriptions(mut c: Client, notifications: mcp.SubscriptionFilter, move options: RequestOptions = RequestOptions {}) -> CallId fails { Error }
```

Queues a `2026-07-28` `subscriptions/listen` request and returns its `CallId`.

Rejects handshake-era clients with `Error.Kind.VersionMismatch`. Clears `options.mcp_name`
(`subscriptions/listen` has no target name header in `2026-07-28`). Graceful server closure
arrives as `Event.Response { call, response: .Raw { value } }` and decodes with
`decode_subscription_result`.

<div class="ref-item" id="mcp-client-Client-max_message_bytes" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-max_message_bytes">mcp.client.Client.max_message_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L241" target="_blank" rel="noopener" title="mcp.client.Client.max_message_bytes on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.max_message_bytes(c: Client) -> u64
```

Returns the configured maximum inbound message size in bytes.

<div class="ref-item" id="mcp-client-Client-new" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-new">mcp.client.Client.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L92" target="_blank" rel="noopener" title="mcp.client.Client.new on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.new(move config: Client.Config) -> Client fails { Error }
```

Validates `config` and constructs a new `Client`.

In `ProtocolMode.Modern` (or when `config.prior` is `.Some(.Modern { .. })` in `.Auto`), the
client starts directly in `Phase.Ready` for `2026-07-28`. Otherwise call `Client.start` to queue
the initial `server/discover` probe or `initialize` request.

<div class="ref-item" id="mcp-client-Client-phase" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-phase">mcp.client.Client.phase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L203" target="_blank" rel="noopener" title="mcp.client.Client.phase on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.phase(c: Client) -> view Phase from { c }
```

Borrows the current lifecycle `Phase`.

<div class="ref-item" id="mcp-client-Client-probe_timed_out" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-probe_timed_out">mcp.client.Client.probe_timed_out</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L193" target="_blank" rel="noopener" title="mcp.client.Client.probe_timed_out on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.probe_timed_out(mut c: Client) -> Option<CallId> fails { Error }
```

Handles a timeout of an in-flight `Auto` `server/discover` probe by falling back to legacy
`initialize`.

On stdio, callers invoke this on the same `Client`; any late reply to the old probe ID is
ignored because IDs are strictly monotonic and never reused. On HTTP, callers should decide
whether to retry legacy on a fresh transport and must never cache silence as `Prior.Legacy`.
Returns `.Some(init_call_id)` if a probe was active and `initialize` was queued, else `.None`.

<div class="ref-item" id="mcp-client-Client-protocol_version" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-protocol_version">mcp.client.Client.protocol_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L208" target="_blank" rel="noopener" title="mcp.client.Client.protocol_version on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.protocol_version(c: Client) -> Option<str>
```

Returns the negotiated wire protocol version string when ready, or `.None` otherwise.

<div class="ref-item" id="mcp-client-Client-read_resource" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-read_resource">mcp.client.Client.read_resource</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L370" target="_blank" rel="noopener" title="mcp.client.Client.read_resource on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.read_resource(mut c: Client, uri: str, move options: RequestOptions = RequestOptions {}) -> CallId fails { Error }
```

Queues a `resources/read` request and returns its `CallId`.

<div class="ref-item" id="mcp-client-Client-request" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-request">mcp.client.Client.request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L285" target="_blank" rel="noopener" title="mcp.client.Client.request on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.request(mut c: Client, method: str, params: Option<mcp.JsonObject> = .None, move options: RequestOptions = RequestOptions {}) -> CallId fails { Error }
```

Queues a custom JSON-RPC request and returns its `CallId` synchronously before sending.

<div class="ref-item" id="mcp-client-Client-server_info" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-server_info">mcp.client.Client.server_info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L224" target="_blank" rel="noopener" title="mcp.client.Client.server_info on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.server_info(c: Client) -> Option<mcp.Implementation>
```

Returns the server's `Implementation` metadata when known.

<div class="ref-item" id="mcp-client-Client-start" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-start">mcp.client.Client.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L150" target="_blank" rel="noopener" title="mcp.client.Client.start on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.start(mut c: Client) -> Option<CallId> fails { Error }
```

Starts protocol negotiation when in `Phase.Idle`.

Returns `.Some(call_id)` when a `server/discover` probe (`.Auto` without a legacy `prior`) or
`initialize` request (`.Legacy` or `.Auto` with `Prior.Legacy`) was queued, or `.None` when
already ready (such as `.Modern`).

<div class="ref-item" id="mcp-client-Client-stream_ended" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-stream_ended">mcp.client.Client.stream_ended</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L496" target="_blank" rel="noopener" title="mcp.client.Client.stream_ended on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.stream_ended(mut c: Client, id: CallId) -> Option<Event>
```

Immediately fails a pending call with `Error.Kind.ReplyLost` when its HTTP or SSE response
stream ends before delivering a JSON-RPC reply. Sets `Execution.MayHaveRun` if the request was
already drained via `take_outbound`, or `Execution.NotStarted` if it was still unsent.

<div class="ref-item" id="mcp-client-Client-take_outbound" data-of="mcp.client.Client"><a class="ref-name" href="#mcp-client-Client-take_outbound">mcp.client.Client.take_outbound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L259" target="_blank" rel="noopener" title="mcp.client.Client.take_outbound on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.take_outbound(mut c: Client) -> Vec<Outbound>
```

Drains all queued outbound messages in FIFO order.

Every pending request whose frame is drained here is marked as sent so a subsequent `close`
reports `Execution.MayHaveRun` rather than `Execution.NotStarted`.

</div>

<div class="ref-item" id="mcp-client-Client-Config"><a class="ref-name" href="#mcp-client-Client-Config">mcp.client.Client.Config</a><a class="ref-of" href="#of-mcp-client-Client-Config">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L25" target="_blank" rel="noopener" title="mcp.client.Client.Config on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub struct mcp.client.Client.Config { client: mcp.Implementation, mode: mcp.client.ProtocolMode, prior: std.Option<mcp.client.Prior>, capabilities: std.Option<mcp.JsonObject>, send_client_info: bool, max_message_bytes: u64, max_in_flight: u64, max_outbound_messages: u64 }
```

Configuration for `Client.new`.

- `prior: std.Option<mcp.client.Prior>`: Optional cached era hint to skip the `Auto` `server/discover` probe.
- `capabilities: std.Option<mcp.JsonObject>`: Default client capabilities object sent in `initialize` and `2026-07-28` `_meta["io.modelcontextprotocol/clientCapabilities"]` (`{}` when `.None`).
- `send_client_info: bool`: Whether to attach `_meta["io.modelcontextprotocol/clientInfo"]` on `2026-07-28` requests.
- `max_message_bytes: u64`: Maximum accepted inbound JSON-RPC message size in bytes (default 16 MiB).
- `max_in_flight: u64`: Maximum concurrent in-flight requests tracked by `Client` (default 64).
- `max_outbound_messages: u64`: Maximum queued outbound frames before automatic replies to handshake-era server-initiated requests are dropped (default 256). Drain `take_outbound()` after `feed()`.

<div class="ref-members" id="of-mcp-client-Client-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-client-Client-Config-new" data-of="mcp.client.Client.Config"><a class="ref-name" href="#mcp-client-Client-Config-new">mcp.client.Client.Config.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood#L45" target="_blank" rel="noopener" title="mcp.client.Client.Config.new on GitHub">pkg/mcp/client/client.blood ↗</a></div>

```blood sig
pub fn mcp.client.Client.Config.new(move name: str, move version: str) -> Client.Config
```

Creates a `Client.Config` with default limits and `ProtocolMode.Auto`.

</div>

<div class="ref-item" id="mcp-client-DiscoverResult"><a class="ref-name" href="#mcp-client-DiscoverResult">mcp.client.DiscoverResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L106" target="_blank" rel="noopener" title="mcp.client.DiscoverResult on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.DiscoverResult { supported_versions: std.Vec<str>, capabilities: mcp.JsonObject, server_info: std.Option<mcp.Implementation>, instructions: std.Option<str>, cache: std.Option<CacheHint>, meta: std.Option<mcp.JsonObject>, raw: mcp.JsonObject }
```

Decoded `server/discover` result (`2026-07-28`).

<div class="ref-item" id="mcp-client-Error"><a class="ref-name" href="#mcp-client-Error">mcp.client.Error</a><a class="ref-of" href="#of-mcp-client-Error">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/error.blood#L53" target="_blank" rel="noopener" title="mcp.client.Error on GitHub">pkg/mcp/client/error.blood ↗</a></div>

```blood sig
pub struct mcp.client.Error { kind: mcp.client.Error.Kind, execution: Execution, message: str, retry_after: std.Option<std.time.Duration> }
```

Error returned by `Client` operations, failed calls, and pure classification helpers.

<div class="ref-members" id="of-mcp-client-Error">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-client-Error-is_transient" data-of="mcp.client.Error"><a class="ref-name" href="#mcp-client-Error-is_transient">mcp.client.Error.is_transient</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/error.blood#L65" target="_blank" rel="noopener" title="mcp.client.Error.is_transient on GitHub">pkg/mcp/client/error.blood ↗</a></div>

```blood sig
pub fn mcp.client.Error.is_transient(e: Error) -> bool
```

Reports whether `e` is a transient failure eligible for retry by a transport runner.

Returns `true` for HTTP `408`, `429`, and `5xx` except `501`, and for `Transport` errors whose
`execution` is `.NotStarted`. Callers must still avoid retrying non-idempotent `tools/call`
requests when `e.execution` is `.MayHaveRun`.

</div>

<div class="ref-item" id="mcp-client-HeaderParam"><a class="ref-name" href="#mcp-client-HeaderParam">mcp.client.HeaderParam</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L396" target="_blank" rel="noopener" title="mcp.client.HeaderParam on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.HeaderParam { property: str, token: str, header: str, kind: HeaderType, path: std.Vec<str> }
```

One validated `x-mcp-header` binding declared on a tool's `inputSchema` property.

- `property: str`: Leaf property name in `inputSchema` (the last segment of `path`).
- `token: str`: Validated RFC 9110 `tchar` token from `x-mcp-header`.
- `header: str`: Full HTTP header name (`Mcp-Param-<token>`).
- `kind: HeaderType`: Declared primitive type enforced by `extract_mcp_headers`.
- `path: std.Vec<str>`: Property path from the `inputSchema` root through nested `properties` keys.

<div class="ref-item" id="mcp-client-InputRequired"><a class="ref-name" href="#mcp-client-InputRequired">mcp.client.InputRequired</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L180" target="_blank" rel="noopener" title="mcp.client.InputRequired on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.InputRequired { call: CallId, request_state: std.Option<str>, input_requests: std.Vec<(str, mcp.InputRequest)>, meta: std.Option<mcp.JsonObject>, raw: mcp.JsonObject }
```

Multi-round-trip `input_required` result from `tools/call`, `prompts/get`, or `resources/read`
(MCP `2026-07-28`).

- `call: CallId`: Originating `CallId` so pooled callers always know which invocation requested input.

<div class="ref-item" id="mcp-client-Outbound"><a class="ref-name" href="#mcp-client-Outbound">mcp.client.Outbound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L68" target="_blank" rel="noopener" title="mcp.client.Outbound on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.Outbound { bytes: std.Vec<u8>, context: SendContext }
```

One encoded JSON-RPC message waiting to be written by the transport (no trailing newline).

<div class="ref-item" id="mcp-client-PageCursorTracker"><a class="ref-name" href="#mcp-client-PageCursorTracker">mcp.client.PageCursorTracker</a><a class="ref-of" href="#of-mcp-client-PageCursorTracker">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L257" target="_blank" rel="noopener" title="mcp.client.PageCursorTracker on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.PageCursorTracker
```

Stateful guard against cursor cycles, oversized cursors, and runaway pagination.

<div class="ref-members" id="of-mcp-client-PageCursorTracker">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-client-PageCursorTracker-items" data-of="mcp.client.PageCursorTracker"><a class="ref-name" href="#mcp-client-PageCursorTracker-items">mcp.client.PageCursorTracker.items</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L334" target="_blank" rel="noopener" title="mcp.client.PageCursorTracker.items on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub fn mcp.client.PageCursorTracker.items(t: PageCursorTracker) -> u64
```

Returns the cumulative number of items recorded so far.

<div class="ref-item" id="mcp-client-PageCursorTracker-new" data-of="mcp.client.PageCursorTracker"><a class="ref-name" href="#mcp-client-PageCursorTracker-new">mcp.client.PageCursorTracker.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L265" target="_blank" rel="noopener" title="mcp.client.PageCursorTracker.new on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub fn mcp.client.PageCursorTracker.new(limits: PageLimits = PageLimits {}) -> PageCursorTracker fails { Error }
```

Creates a new `PageCursorTracker` with `limits`.

<div class="ref-item" id="mcp-client-PageCursorTracker-pages" data-of="mcp.client.PageCursorTracker"><a class="ref-name" href="#mcp-client-PageCursorTracker-pages">mcp.client.PageCursorTracker.pages</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L329" target="_blank" rel="noopener" title="mcp.client.PageCursorTracker.pages on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub fn mcp.client.PageCursorTracker.pages(t: PageCursorTracker) -> u64
```

Returns the number of pages recorded so far.

<div class="ref-item" id="mcp-client-PageCursorTracker-record" data-of="mcp.client.PageCursorTracker"><a class="ref-name" href="#mcp-client-PageCursorTracker-record">mcp.client.PageCursorTracker.record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L290" target="_blank" rel="noopener" title="mcp.client.PageCursorTracker.record on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub fn mcp.client.PageCursorTracker.record(mut t: PageCursorTracker, item_count: u64, next_cursor: Option<str>) -> Option<str> fails { Error }
```

Records one received page of `item_count` items and validates `next_cursor`.

Returns `.Some(cursor)` when the caller should fetch the next page, or `.None` when pagination
is complete. Fails with `Error.Kind.LimitExceeded` on page, item, or cursor-size overflow, and
with `Error.Kind.InvalidMessage` on a repeated or empty cursor.

</div>

<div class="ref-item" id="mcp-client-PageLimits"><a class="ref-name" href="#mcp-client-PageLimits">mcp.client.PageLimits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L250" target="_blank" rel="noopener" title="mcp.client.PageLimits on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.PageLimits { max_pages: u64, max_items: u64, max_cursor_bytes: u64 }
```

Bounds enforced by `PageCursorTracker` when walking cursor-paginated MCP endpoints.

<div class="ref-item" id="mcp-client-PromptMessage"><a class="ref-name" href="#mcp-client-PromptMessage">mcp.client.PromptMessage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L234" target="_blank" rel="noopener" title="mcp.client.PromptMessage on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.PromptMessage { role: mcp.Role, content: Content }
```

One message in a `prompts/get` result, using open `Content`.

<div class="ref-item" id="mcp-client-PromptPage"><a class="ref-name" href="#mcp-client-PromptPage">mcp.client.PromptPage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L225" target="_blank" rel="noopener" title="mcp.client.PromptPage on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.PromptPage { prompts: std.Vec<mcp.Prompt>, next_cursor: std.Option<str>, cache: std.Option<CacheHint>, meta: std.Option<mcp.JsonObject> }
```

One page returned by `prompts/list`.

<div class="ref-item" id="mcp-client-PromptResult"><a class="ref-name" href="#mcp-client-PromptResult">mcp.client.PromptResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L241" target="_blank" rel="noopener" title="mcp.client.PromptResult on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.PromptResult { description: std.Option<str>, messages: std.Vec<PromptMessage>, cache: std.Option<CacheHint>, meta: std.Option<mcp.JsonObject> }
```

Result returned by `prompts/get`.

<div class="ref-item" id="mcp-client-RequestOptions"><a class="ref-name" href="#mcp-client-RequestOptions">mcp.client.RequestOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L75" target="_blank" rel="noopener" title="mcp.client.RequestOptions on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.RequestOptions { meta: std.Option<mcp.JsonObject>, capabilities: std.Option<mcp.JsonObject>, progress_token: std.Option<mcp.Progress.Token>, mcp_name: std.Option<str>, headers: std.Vec<(str, str)>, input: std.Option<mcp.InputContinuation> }
```

Optional per-request metadata, capability overrides, and HTTP routing hints.

- `meta: std.Option<mcp.JsonObject>`: Extra fields merged into `params._meta`.  On `2026-07-28`, client-owned keys (`io.modelcontextprotocol/protocolVersion`, `io.modelcontextprotocol/clientCapabilities`, and `io.modelcontextprotocol/clientInfo` when `Client.Config.send_client_info` is `true`) take precedence over entries here.
- `capabilities: std.Option<mcp.JsonObject>`: Per-request override for `io.modelcontextprotocol/clientCapabilities` on `2026-07-28`.
- `progress_token: std.Option<mcp.Progress.Token>`: Optional `progressToken` placed in `params._meta` and matched on inbound `notifications/progress`.
- `mcp_name: std.Option<str>`: Optional override for `SendContext.mcp_name` (open to any method, not a closed table).
- `headers: std.Vec<(str, str)>`: Optional extra HTTP headers forwarded into `SendContext.headers`.
- `input: std.Option<mcp.InputContinuation>`: Optional `2026-07-28` multi-round-trip `inputResponses` and opaque `requestState` attached to top-level `params` (see `with_input`). Rejected on handshake-era connections with `Error.Kind.VersionMismatch`.

<div class="ref-item" id="mcp-client-ResourcePage"><a class="ref-name" href="#mcp-client-ResourcePage">mcp.client.ResourcePage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L199" target="_blank" rel="noopener" title="mcp.client.ResourcePage on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.ResourcePage { resources: std.Vec<mcp.Resource>, next_cursor: std.Option<str>, cache: std.Option<CacheHint>, meta: std.Option<mcp.JsonObject> }
```

One page returned by `resources/list`.

<div class="ref-item" id="mcp-client-ResourceRead"><a class="ref-name" href="#mcp-client-ResourceRead">mcp.client.ResourceRead</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L217" target="_blank" rel="noopener" title="mcp.client.ResourceRead on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.ResourceRead { contents: std.Vec<mcp.Resource.Contents>, cache: std.Option<CacheHint>, meta: std.Option<mcp.JsonObject> }
```

Result returned by `resources/read`.

<div class="ref-item" id="mcp-client-ResourceUpdated"><a class="ref-name" href="#mcp-client-ResourceUpdated">mcp.client.ResourceUpdated</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/subscriptions.blood#L13" target="_blank" rel="noopener" title="mcp.client.ResourceUpdated on GitHub">pkg/mcp/client/subscriptions.blood ↗</a></div>

```blood sig
pub struct mcp.client.ResourceUpdated { uri: str, subscription_id: std.Option<jsonrpc.Id> }
```

Decoded `notifications/resources/updated` payload.

- `uri: str`: URI of the updated resource (may be a sub-resource of the subscribed URI).
- `subscription_id: std.Option<jsonrpc.Id>`: `io.modelcontextprotocol/subscriptionId` from `params._meta`, when present.

<div class="ref-item" id="mcp-client-RetryPolicy"><a class="ref-name" href="#mcp-client-RetryPolicy">mcp.client.RetryPolicy</a><a class="ref-of" href="#of-mcp-client-RetryPolicy">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/error.blood#L85" target="_blank" rel="noopener" title="mcp.client.RetryPolicy on GitHub">pkg/mcp/client/error.blood ↗</a></div>

```blood sig
pub struct mcp.client.RetryPolicy { max_retries: u64, initial_backoff: std.time.Duration, factor: u64 }
```

Retry parameters consumed by transport runners. `Client` itself never performs hidden retries.

<div class="ref-members" id="of-mcp-client-RetryPolicy">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-client-RetryPolicy-disabled" data-of="mcp.client.RetryPolicy"><a class="ref-name" href="#mcp-client-RetryPolicy-disabled">mcp.client.RetryPolicy.disabled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/error.blood#L92" target="_blank" rel="noopener" title="mcp.client.RetryPolicy.disabled on GitHub">pkg/mcp/client/error.blood ↗</a></div>

```blood sig
pub fn mcp.client.RetryPolicy.disabled() -> RetryPolicy
```

Returns a `RetryPolicy` that disables retries (`max_retries: 0`).

</div>

<div class="ref-item" id="mcp-client-RoundPolicy"><a class="ref-name" href="#mcp-client-RoundPolicy">mcp.client.RoundPolicy</a><a class="ref-of" href="#of-mcp-client-RoundPolicy">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/input.blood#L8" target="_blank" rel="noopener" title="mcp.client.RoundPolicy on GitHub">pkg/mcp/client/input.blood ↗</a></div>

```blood sig
pub struct mcp.client.RoundPolicy { max_rounds: u64 }
```

Bound on sequential `input_required` round trips for a caller-driven retry loop.

<div class="ref-members" id="of-mcp-client-RoundPolicy">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-client-RoundPolicy-check" data-of="mcp.client.RoundPolicy"><a class="ref-name" href="#mcp-client-RoundPolicy-check">mcp.client.RoundPolicy.check</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/input.blood#L16" target="_blank" rel="noopener" title="mcp.client.RoundPolicy.check on GitHub">pkg/mcp/client/input.blood ↗</a></div>

```blood sig
pub fn mcp.client.RoundPolicy.check(policy: RoundPolicy, completed_rounds: u64) fails { Error }
```

Checks whether another `input_required` retry round is permitted after `completed_rounds`.

Fails with `Error.Kind.InvalidConfig` when `max_rounds` is `0`, and `Error.Kind.LimitExceeded`
when `completed_rounds >= max_rounds`.

</div>

<div class="ref-item" id="mcp-client-SendContext"><a class="ref-name" href="#mcp-client-SendContext">mcp.client.SendContext</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L56" target="_blank" rel="noopener" title="mcp.client.SendContext on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.SendContext { call: std.Option<CallId>, method: std.Option<str>, mcp_name: std.Option<str>, protocol_version: std.Option<str>, headers: std.Vec<(str, str)> }
```

Transport metadata attached to every queued `Outbound` message.

- `mcp_name: std.Option<str>`: Optional `Mcp-Name` routing value (caller-overridable via `RequestOptions.mcp_name`).
- `headers: std.Vec<(str, str)>`: Extra per-request HTTP headers (for example `Mcp-Param-*` from `extract_mcp_headers`).

<div class="ref-item" id="mcp-client-SkippedTool"><a class="ref-name" href="#mcp-client-SkippedTool">mcp.client.SkippedTool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L134" target="_blank" rel="noopener" title="mcp.client.SkippedTool on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.SkippedTool { index: u64, reason: str }
```

Record of one malformed entry skipped while decoding `tools/list`.

<div class="ref-item" id="mcp-client-TemplatePage"><a class="ref-name" href="#mcp-client-TemplatePage">mcp.client.TemplatePage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L208" target="_blank" rel="noopener" title="mcp.client.TemplatePage on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.TemplatePage { templates: std.Vec<mcp.Resource.Template>, next_cursor: std.Option<str>, cache: std.Option<CacheHint>, meta: std.Option<mcp.JsonObject> }
```

One page returned by `resources/templates/list`.

<div class="ref-item" id="mcp-client-Tool"><a class="ref-name" href="#mcp-client-Tool">mcp.client.Tool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L118" target="_blank" rel="noopener" title="mcp.client.Tool on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.Tool { name: str, title: std.Option<str>, description: std.Option<str>, input_schema: mcp.JsonObject, output_schema: std.Option<mcp.JsonObject>, annotations: std.Option<mcp.Tool.Annotations>, meta: std.Option<mcp.JsonObject>, raw: mcp.JsonObject }
```

Decoded tool definition from `tools/list`, preserving unknown fields and `_meta` losslessly.

- `input_schema: mcp.JsonObject`: Validated compact JSON Schema object as received (no client-side dialect rejection).
- `output_schema: std.Option<mcp.JsonObject>`: Optional loose JSON Schema object (does not require top-level `"type": "object"`, SEP-2106).
- `raw: mcp.JsonObject`: Full compact JSON object for this tool entry, including any unknown/extension fields.

<div class="ref-item" id="mcp-client-ToolPage"><a class="ref-name" href="#mcp-client-ToolPage">mcp.client.ToolPage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L141" target="_blank" rel="noopener" title="mcp.client.ToolPage on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.ToolPage { tools: std.Vec<Tool>, skipped: std.Vec<SkippedTool>, next_cursor: std.Option<str>, cache: std.Option<CacheHint>, meta: std.Option<mcp.JsonObject> }
```

One page returned by `tools/list`.

<div class="ref-item" id="mcp-client-ToolResult"><a class="ref-name" href="#mcp-client-ToolResult">mcp.client.ToolResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L168" target="_blank" rel="noopener" title="mcp.client.ToolResult on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub struct mcp.client.ToolResult { content: std.Vec<Content>, structured: std.Option<mcp.JsonValue>, is_error: bool, meta: std.Option<mcp.JsonObject>, raw: mcp.JsonObject }
```

Completed `tools/call` result.

- `structured: std.Option<mcp.JsonValue>`: Any valid JSON value from `structuredContent` (SEP-2106), when present.

<div class="ref-item" id="mcp-ElicitationSupport"><a class="ref-name" href="#mcp-ElicitationSupport">mcp.ElicitationSupport</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L20" target="_blank" rel="noopener" title="mcp.ElicitationSupport on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub struct mcp.ElicitationSupport { form: bool, url: bool }
```

Elicitation modes declared by a client in `io.modelcontextprotocol/clientCapabilities`.

<div class="ref-item" id="mcp-Error"><a class="ref-name" href="#mcp-Error">mcp.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/error.blood#L44" target="_blank" rel="noopener" title="mcp.Error on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub struct mcp.Error { kind: mcp.Error.Kind, message: str }
```

Host-side error raised by `Schema`, `JsonObject`, `JsonValue`, `Catalog`, `Session`, and
`LineFramer`.

<div class="ref-item" id="mcp-events-Capability"><a class="ref-name" href="#mcp-events-Capability">mcp.events.Capability</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L135" target="_blank" rel="noopener" title="mcp.events.Capability on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub struct mcp.events.Capability { list_changed: bool }
```

Server-advertised settings for `io.modelcontextprotocol/events`.

- `list_changed: bool`: Whether the server emits `notifications/events/list_changed` on `subscriptions/listen`.

<div class="ref-item" id="mcp-events-Catalog"><a class="ref-name" href="#mcp-events-Catalog">mcp.events.Catalog</a><a class="ref-of" href="#of-mcp-events-Catalog">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/server.blood#L14" target="_blank" rel="noopener" title="mcp.events.Catalog on GitHub">pkg/mcp/events/server.blood ↗</a></div>

```blood sig
pub struct mcp.events.Catalog
```

Validated, immutable registry of `EventType` descriptors served by `reply_list`.

<div class="ref-members" id="of-mcp-events-Catalog">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-events-Catalog-get_cloned" data-of="mcp.events.Catalog"><a class="ref-name" href="#mcp-events-Catalog-get_cloned">mcp.events.Catalog.get_cloned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/server.blood#L74" target="_blank" rel="noopener" title="mcp.events.Catalog.get_cloned on GitHub">pkg/mcp/events/server.blood ↗</a></div>

```blood sig
pub fn mcp.events.Catalog.get_cloned(c: Catalog, name: str) -> Option<EventType>
```

Returns a cloned `EventType` matching `name`, or `.None` when absent.

<div class="ref-item" id="mcp-events-Catalog-is_empty" data-of="mcp.events.Catalog"><a class="ref-name" href="#mcp-events-Catalog-is_empty">mcp.events.Catalog.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/server.blood#L69" target="_blank" rel="noopener" title="mcp.events.Catalog.is_empty on GitHub">pkg/mcp/events/server.blood ↗</a></div>

```blood sig
pub fn mcp.events.Catalog.is_empty(c: Catalog) -> bool
```

Reports whether `c` contains no event types.

<div class="ref-item" id="mcp-events-Catalog-len" data-of="mcp.events.Catalog"><a class="ref-name" href="#mcp-events-Catalog-len">mcp.events.Catalog.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/server.blood#L64" target="_blank" rel="noopener" title="mcp.events.Catalog.len on GitHub">pkg/mcp/events/server.blood ↗</a></div>

```blood sig
pub fn mcp.events.Catalog.len(c: Catalog) -> u64
```

Returns the number of registered event types in `c`.

<div class="ref-item" id="mcp-events-Catalog-new" data-of="mcp.events.Catalog"><a class="ref-name" href="#mcp-events-Catalog-new">mcp.events.Catalog.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/server.blood#L23" target="_blank" rel="noopener" title="mcp.events.Catalog.new on GitHub">pkg/mcp/events/server.blood ↗</a></div>

```blood sig
pub fn mcp.events.Catalog.new(move spec: Catalog.Spec = Catalog.Spec {}) -> Catalog fails { Error }
```

Validates and constructs an event `Catalog`.

Rejects `page_size: .Some(0)`, empty or duplicate event names, empty `delivery` lists (or empty
`DeliveryMode.Other` names), and `input_schema` objects lacking top-level `"type": "object"`.

</div>

<div class="ref-item" id="mcp-events-Catalog-Spec"><a class="ref-name" href="#mcp-events-Catalog-Spec">mcp.events.Catalog.Spec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/server.blood#L6" target="_blank" rel="noopener" title="mcp.events.Catalog.Spec on GitHub">pkg/mcp/events/server.blood ↗</a></div>

```blood sig
pub struct mcp.events.Catalog.Spec { events: std.Vec<mcp.events.EventType>, page_size: std.Option<u64> }
```

Declarative input to `Catalog.new`.

- `page_size: std.Option<u64>`: Optional maximum number of event types returned per `events/list` page. `.Some(0)` fails `Catalog.new` with `Error.Kind.InvalidConfig`.

<div class="ref-item" id="mcp-events-DeliveryStatus"><a class="ref-name" href="#mcp-events-DeliveryStatus">mcp.events.DeliveryStatus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L453" target="_blank" rel="noopener" title="mcp.events.DeliveryStatus on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub struct mcp.events.DeliveryStatus { active: bool, last_delivery_at: std.Option<str>, last_error: std.Option<WebhookErrorCategory>, failed_since: std.Option<str>, throttled: std.Option<bool>, retry_after_ms: std.Option<u64> }
```

Webhook delivery health optionally returned when refreshing a subscription.

<div class="ref-item" id="mcp-events-Error"><a class="ref-name" href="#mcp-events-Error">mcp.events.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L116" target="_blank" rel="noopener" title="mcp.events.Error on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub struct mcp.events.Error { kind: mcp.events.Error.Kind, message: str }
```

Error raised by `mcp.events` validation, decoding, encoding, and webhook helpers.

<div class="ref-item" id="mcp-events-EventDeduper"><a class="ref-name" href="#mcp-events-EventDeduper">mcp.events.EventDeduper</a><a class="ref-of" href="#of-mcp-events-EventDeduper">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood#L139" target="_blank" rel="noopener" title="mcp.events.EventDeduper on GitHub">pkg/mcp/events/policy.blood ↗</a></div>

```blood sig
pub struct mcp.events.EventDeduper
```

Bounded FIFO set for deduplicating `eventId` (or `webhook-id`) values within one subscription
across reconnects and at-least-once retries.

<div class="ref-members" id="of-mcp-events-EventDeduper">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-events-EventDeduper-clear" data-of="mcp.events.EventDeduper"><a class="ref-name" href="#mcp-events-EventDeduper-clear">mcp.events.EventDeduper.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood#L190" target="_blank" rel="noopener" title="mcp.events.EventDeduper.clear on GitHub">pkg/mcp/events/policy.blood ↗</a></div>

```blood sig
pub fn mcp.events.EventDeduper.clear(mut d: EventDeduper)
```

Removes all retained IDs.

<div class="ref-item" id="mcp-events-EventDeduper-contains" data-of="mcp.events.EventDeduper"><a class="ref-name" href="#mcp-events-EventDeduper-contains">mcp.events.EventDeduper.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood#L175" target="_blank" rel="noopener" title="mcp.events.EventDeduper.contains on GitHub">pkg/mcp/events/policy.blood ↗</a></div>

```blood sig
pub fn mcp.events.EventDeduper.contains(d: EventDeduper, event_id: str) -> bool
```

Reports whether `event_id` is currently retained.

<div class="ref-item" id="mcp-events-EventDeduper-is_empty" data-of="mcp.events.EventDeduper"><a class="ref-name" href="#mcp-events-EventDeduper-is_empty">mcp.events.EventDeduper.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood#L185" target="_blank" rel="noopener" title="mcp.events.EventDeduper.is_empty on GitHub">pkg/mcp/events/policy.blood ↗</a></div>

```blood sig
pub fn mcp.events.EventDeduper.is_empty(d: EventDeduper) -> bool
```

Reports whether no IDs are currently retained.

<div class="ref-item" id="mcp-events-EventDeduper-len" data-of="mcp.events.EventDeduper"><a class="ref-name" href="#mcp-events-EventDeduper-len">mcp.events.EventDeduper.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood#L180" target="_blank" rel="noopener" title="mcp.events.EventDeduper.len on GitHub">pkg/mcp/events/policy.blood ↗</a></div>

```blood sig
pub fn mcp.events.EventDeduper.len(d: EventDeduper) -> u64
```

Returns the number of currently retained IDs.

<div class="ref-item" id="mcp-events-EventDeduper-new" data-of="mcp.events.EventDeduper"><a class="ref-name" href="#mcp-events-EventDeduper-new">mcp.events.EventDeduper.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood#L147" target="_blank" rel="noopener" title="mcp.events.EventDeduper.new on GitHub">pkg/mcp/events/policy.blood ↗</a></div>

```blood sig
pub fn mcp.events.EventDeduper.new(capacity: u64 = 1_024) -> EventDeduper fails { Error }
```

Creates an `EventDeduper` retaining at most `capacity` distinct IDs (default `1_024`).
Fails with `Error.Kind.InvalidConfig` when `capacity == 0`.

<div class="ref-item" id="mcp-events-EventDeduper-record" data-of="mcp.events.EventDeduper"><a class="ref-name" href="#mcp-events-EventDeduper-record">mcp.events.EventDeduper.record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood#L160" target="_blank" rel="noopener" title="mcp.events.EventDeduper.record on GitHub">pkg/mcp/events/policy.blood ↗</a></div>

```blood sig
pub fn mcp.events.EventDeduper.record(mut d: EventDeduper, event_id: str) -> bool
```

Records `event_id`. Returns `true` when `event_id` was not currently retained (and is now
inserted, evicting the oldest entry if full), or `false` when it is a duplicate.

</div>

<div class="ref-item" id="mcp-events-EventType"><a class="ref-name" href="#mcp-events-EventType">mcp.events.EventType</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L211" target="_blank" rel="noopener" title="mcp.events.EventType on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub struct mcp.events.EventType { name: str, title: std.Option<str>, description: str, delivery: std.Vec<DeliveryMode>, input_schema: mcp.JsonObject, payload_schema: mcp.JsonObject, meta: std.Option<mcp.JsonObject>, raw: std.Option<mcp.JsonObject> }
```

Descriptor for one event type returned by `events/list` or registered in `Catalog`.

- `delivery: std.Vec<DeliveryMode>`: Non-empty list of supported delivery modes.
- `input_schema: mcp.JsonObject`: JSON Schema object for subscription `arguments` (top-level `"type": "object"`). Pass directly to `mcp.client.validate_mcp_headers` / `mcp.client.extract_mcp_headers`.
- `payload_schema: mcp.JsonObject`: JSON Schema object for `data` in delivered `Occurrence` values.
- `raw: std.Option<mcp.JsonObject>`: Full compact JSON object as received by `decode_list`, preserving unknown fields.

<div class="ref-item" id="mcp-events-EventTypePage"><a class="ref-name" href="#mcp-events-EventTypePage">mcp.events.EventTypePage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L236" target="_blank" rel="noopener" title="mcp.events.EventTypePage on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub struct mcp.events.EventTypePage { events: std.Vec<EventType>, skipped: std.Vec<SkippedEventType>, next_cursor: std.Option<str>, cache: std.Option<mcp.client.CacheHint>, meta: std.Option<mcp.JsonObject> }
```

One page returned by `events/list`.

<div class="ref-item" id="mcp-events-HeartbeatTracker"><a class="ref-name" href="#mcp-events-HeartbeatTracker">mcp.events.HeartbeatTracker</a><a class="ref-of" href="#of-mcp-events-HeartbeatTracker">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood#L45" target="_blank" rel="noopener" title="mcp.events.HeartbeatTracker on GitHub">pkg/mcp/events/policy.blood ↗</a></div>

```blood sig
pub struct mcp.events.HeartbeatTracker
```

Overflow-safe liveness tracker for one `events/stream` push subscription.

<div class="ref-members" id="of-mcp-events-HeartbeatTracker">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-events-HeartbeatTracker-deadline_ns" data-of="mcp.events.HeartbeatTracker"><a class="ref-name" href="#mcp-events-HeartbeatTracker-deadline_ns">mcp.events.HeartbeatTracker.deadline_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood#L106" target="_blank" rel="noopener" title="mcp.events.HeartbeatTracker.deadline_ns on GitHub">pkg/mcp/events/policy.blood ↗</a></div>

```blood sig
pub fn mcp.events.HeartbeatTracker.deadline_ns(t: HeartbeatTracker) -> u64
```

Returns the monotonic nanosecond deadline at which the stream is considered dead, saturating at
`std.u64.MAX` on overflow.

<div class="ref-item" id="mcp-events-HeartbeatTracker-is_dead" data-of="mcp.events.HeartbeatTracker"><a class="ref-name" href="#mcp-events-HeartbeatTracker-is_dead">mcp.events.HeartbeatTracker.is_dead</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood#L114" target="_blank" rel="noopener" title="mcp.events.HeartbeatTracker.is_dead on GitHub">pkg/mcp/events/policy.blood ↗</a></div>

```blood sig
pub fn mcp.events.HeartbeatTracker.is_dead(t: HeartbeatTracker, now_ns: u64) -> bool
```

Reports whether at least `missed_heartbeats * interval` nanoseconds have elapsed since the last
activity at `now_ns`. Returns `false` when the timeout window overflows `u64` or when
`deadline_ns()` saturates at `std.u64.MAX` before the full window has elapsed.

<div class="ref-item" id="mcp-events-HeartbeatTracker-is_granted" data-of="mcp.events.HeartbeatTracker"><a class="ref-name" href="#mcp-events-HeartbeatTracker-is_granted">mcp.events.HeartbeatTracker.is_granted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood#L100" target="_blank" rel="noopener" title="mcp.events.HeartbeatTracker.is_granted on GitHub">pkg/mcp/events/policy.blood ↗</a></div>

```blood sig
pub fn mcp.events.HeartbeatTracker.is_granted(t: HeartbeatTracker) -> bool
```

Reports whether a server `notifications/events/active` grant has been applied.

<div class="ref-item" id="mcp-events-HeartbeatTracker-new" data-of="mcp.events.HeartbeatTracker"><a class="ref-name" href="#mcp-events-HeartbeatTracker-new">mcp.events.HeartbeatTracker.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood#L54" target="_blank" rel="noopener" title="mcp.events.HeartbeatTracker.new on GitHub">pkg/mcp/events/policy.blood ↗</a></div>

```blood sig
pub fn mcp.events.HeartbeatTracker.new(started_ns: u64, policy: StreamPolicy = StreamPolicy {}) -> HeartbeatTracker fails { Error }
```

Creates a `HeartbeatTracker` starting at monotonic timestamp `started_ns`.

<div class="ref-item" id="mcp-events-HeartbeatTracker-on_activity" data-of="mcp.events.HeartbeatTracker"><a class="ref-name" href="#mcp-events-HeartbeatTracker-on_activity">mcp.events.HeartbeatTracker.on_activity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood#L95" target="_blank" rel="noopener" title="mcp.events.HeartbeatTracker.on_activity on GitHub">pkg/mcp/events/policy.blood ↗</a></div>

```blood sig
pub fn mcp.events.HeartbeatTracker.on_activity(mut t: HeartbeatTracker, now_ns: u64)
```

Records any inbound message on the stream, advancing `last_activity_ns` monotonically so a
backward timestamp never rewinds the silence timer.

<div class="ref-item" id="mcp-events-HeartbeatTracker-on_grant" data-of="mcp.events.HeartbeatTracker"><a class="ref-name" href="#mcp-events-HeartbeatTracker-on_grant">mcp.events.HeartbeatTracker.on_grant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood#L71" target="_blank" rel="noopener" title="mcp.events.HeartbeatTracker.on_grant on GitHub">pkg/mcp/events/policy.blood ↗</a></div>

```blood sig
pub fn mcp.events.HeartbeatTracker.on_grant(mut t: HeartbeatTracker, interval_ms: u64, now_ns: u64) fails { Error }
```

Records the authoritative `heartbeatMs` grant from `notifications/events/active` and advances
the silence timer monotonically to `max(last_activity_ns, now_ns)`. Fails with
`Error.Kind.InvalidConfig` when `interval_ms == 0`.

</div>

<div class="ref-item" id="mcp-events-Occurrence"><a class="ref-name" href="#mcp-events-Occurrence">mcp.events.Occurrence</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L249" target="_blank" rel="noopener" title="mcp.events.Occurrence on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub struct mcp.events.Occurrence { event_id: str, name: str, timestamp: str, data: mcp.JsonObject, cursor: std.Option<str>, meta: std.Option<mcp.JsonObject> }
```

One delivered event occurrence (`EventOccurrence`).

`data` is untrusted external input and receipt of an occurrence never grants authorization to
execute a tool.

- `event_id: str`: Stable upstream identifier for deduplication within a single subscription.
- `timestamp: str`: ISO 8601 timestamp of when the event occurred.
- `data: mcp.JsonObject`: JSON object payload conforming to the event type's `payloadSchema`.
- `cursor: std.Option<str>`: Subscription position after this event (push and webhook; `.None` when absent or `null`).

<div class="ref-item" id="mcp-events-PollParams"><a class="ref-name" href="#mcp-events-PollParams">mcp.events.PollParams</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L264" target="_blank" rel="noopener" title="mcp.events.PollParams on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub struct mcp.events.PollParams { name: str, arguments: std.Option<mcp.JsonObject>, cursor: std.Option<str>, max_age_ms: std.Option<u64>, max_events: std.Option<u64> }
```

Parameters for `events/poll`.

- `cursor: std.Option<str>`: `.None` means start from now (equivalent to omitted or `null` on the wire).
- `max_events: std.Option<u64>`: Optional cap on returned events (`>= 1` when set).

<div class="ref-item" id="mcp-events-PollResult"><a class="ref-name" href="#mcp-events-PollResult">mcp.events.PollResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L276" target="_blank" rel="noopener" title="mcp.events.PollResult on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub struct mcp.events.PollResult { events: std.Vec<Occurrence>, cursor: std.Option<str>, truncated: bool, has_more: bool, next_poll_ms: u64, meta: std.Option<mcp.JsonObject> }
```

Result returned by `events/poll`.

<div class="ref-item" id="mcp-events-SkippedEventType"><a class="ref-name" href="#mcp-events-SkippedEventType">mcp.events.SkippedEventType</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L229" target="_blank" rel="noopener" title="mcp.events.SkippedEventType on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub struct mcp.events.SkippedEventType { index: u64, reason: str }
```

Record of one malformed entry skipped while decoding `events/list`.

<div class="ref-item" id="mcp-events-StreamParams"><a class="ref-name" href="#mcp-events-StreamParams">mcp.events.StreamParams</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L316" target="_blank" rel="noopener" title="mcp.events.StreamParams on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub struct mcp.events.StreamParams { name: str, arguments: std.Option<mcp.JsonObject>, cursor: std.Option<str>, max_age_ms: std.Option<u64>, heartbeat_ms: std.Option<u64> }
```

Parameters for `events/stream`.

- `heartbeat_ms: std.Option<u64>`: Suggested heartbeat interval in milliseconds (`>= 1` when set).

<div class="ref-item" id="mcp-events-StreamPolicy"><a class="ref-name" href="#mcp-events-StreamPolicy">mcp.events.StreamPolicy</a><a class="ref-of" href="#of-mcp-events-StreamPolicy">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood#L10" target="_blank" rel="noopener" title="mcp.events.StreamPolicy on GitHub">pkg/mcp/events/policy.blood ↗</a></div>

```blood sig
pub struct mcp.events.StreamPolicy { missed_heartbeats: u64, ungranted_heartbeat: std.time.Duration, poll_interval_floor: std.time.Duration, max_replay_age: std.time.Duration, max_list_pages: u64 }
```

Policy bounds for event streaming, polling, replay, and listing.

No `Clock` capability is required; callers pass monotonic `now_ns: u64` readings directly.

- `missed_heartbeats: u64`: Consecutive missed heartbeat intervals before a push stream is considered dead.
- `ungranted_heartbeat: std.time.Duration`: Assumed heartbeat interval before the first `notifications/events/active` grant arrives (default `30s`, giving `90s` of ungranted silence with `missed_heartbeats = 3`).
- `poll_interval_floor: std.time.Duration`: Minimum wait between polls when `hasMore` is `false`, clamping a server's `nextPollMs` up.
- `max_replay_age: std.time.Duration`: Maximum replay age applied by callers when resuming from a persisted cursor.
- `max_list_pages: u64`: Maximum `events/list` pages a caller should walk in one discovery pass.

<div class="ref-members" id="of-mcp-events-StreamPolicy">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-events-StreamPolicy-validate" data-of="mcp.events.StreamPolicy"><a class="ref-name" href="#mcp-events-StreamPolicy-validate">mcp.events.StreamPolicy.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood#L25" target="_blank" rel="noopener" title="mcp.events.StreamPolicy.validate on GitHub">pkg/mcp/events/policy.blood ↗</a></div>

```blood sig
pub fn mcp.events.StreamPolicy.validate(p: StreamPolicy) fails { Error }
```

Validates that all counts and durations in `p` are strictly positive.

</div>

<div class="ref-item" id="mcp-events-SubscribeParams"><a class="ref-name" href="#mcp-events-SubscribeParams">mcp.events.SubscribeParams</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L406" target="_blank" rel="noopener" title="mcp.events.SubscribeParams on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub struct mcp.events.SubscribeParams { name: str, arguments: std.Option<mcp.JsonObject>, delivery: WebhookDelivery, cursor: std.Option<str>, max_age_ms: std.Option<u64>, ttl: TtlRequest }
```

Parameters for `events/subscribe` (webhook mode only).

<div class="ref-item" id="mcp-events-SubscribeResult"><a class="ref-name" href="#mcp-events-SubscribeResult">mcp.events.SubscribeResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L464" target="_blank" rel="noopener" title="mcp.events.SubscribeResult on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub struct mcp.events.SubscribeResult { id: str, refresh_before: std.Option<str>, cursor: std.Option<str>, truncated: bool, delivery_status: std.Option<DeliveryStatus>, meta: std.Option<mcp.JsonObject> }
```

Result returned by `events/subscribe`.

- `id: str`: Server-derived routing handle, stable for `(principal, url, name, arguments)`.
- `refresh_before: std.Option<str>`: ISO 8601 expiry timestamp, or `.None` (`null` on the wire) for no expiry.
- `cursor: std.Option<str>`: Safe-to-persist watermark cursor, or `.None` when replay is unsupported.

<div class="ref-item" id="mcp-events-UnsubscribeParams"><a class="ref-name" href="#mcp-events-UnsubscribeParams">mcp.events.UnsubscribeParams</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L478" target="_blank" rel="noopener" title="mcp.events.UnsubscribeParams on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub struct mcp.events.UnsubscribeParams { name: str, arguments: std.Option<mcp.JsonObject>, url: str }
```

Parameters for `events/unsubscribe` (webhook mode only).

- `url: str`: Callback URL previously registered with `events/subscribe`.

<div class="ref-item" id="mcp-events-WebhookDelivery"><a class="ref-name" href="#mcp-events-WebhookDelivery">mcp.events.WebhookDelivery</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L389" target="_blank" rel="noopener" title="mcp.events.WebhookDelivery on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub struct mcp.events.WebhookDelivery { url: str, secret: str }
```

Webhook callback configuration for `events/subscribe`.

`std.Show` redacts `secret` as `"<redacted>"` so formatting `WebhookDelivery`,
`SubscribeParams`, or `ServerRequest.Subscribe` never prints the signing key.

- `url: str`: Callback URL; must use `https://` with a non-empty host and no userinfo.
- `secret: str`: Standard Webhooks signing secret: `whsec_` followed by base64 of 24 to 64 random bytes.

<div class="ref-item" id="mcp-events-WebhookHeaders"><a class="ref-name" href="#mcp-events-WebhookHeaders">mcp.events.WebhookHeaders</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/webhook.blood#L141" target="_blank" rel="noopener" title="mcp.events.WebhookHeaders on GitHub">pkg/mcp/events/webhook.blood ↗</a></div>

```blood sig
pub struct mcp.events.WebhookHeaders { id: str, timestamp: str, signature: str }
```

Standard Webhooks request headers passed to `verify_webhook`.

- `id: str`: Value of the `webhook-id` header.
- `timestamp: str`: Value of the `webhook-timestamp` header (Unix seconds as decimal text).
- `signature: str`: Value of the `webhook-signature` header (one or more space-delimited `v1,<base64>` items).

<div class="ref-item" id="mcp-http-Client"><a class="ref-name" href="#mcp-http-Client">mcp.http.Client</a><a class="ref-of" href="#of-mcp-http-Client">23 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L169" target="_blank" rel="noopener" title="mcp.http.Client on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub struct mcp.http.Client
```

Live dual-era MCP Streamable HTTP client (`2026-07-28` and legacy `2025-03-26` / `2025-06-18` /
`2025-11-25`) over a caller-provided `http.Client`.

`Show` never prints `Authorization`, bearer tokens, or header values.

<div class="ref-members" id="of-mcp-http-Client">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-http-Client-cacheable_prior" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-cacheable_prior">mcp.http.Client.cacheable_prior</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L297" target="_blank" rel="noopener" title="mcp.http.Client.cacheable_prior on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.cacheable_prior(c: Client) -> Option<mcp.client.Prior>
```

Returns a `Prior` safe to cache for future connections, or `.None` when not yet negotiated or
when legacy mode was reached via an `Auto` probe timeout or `5xx` fallback.

<div class="ref-item" id="mcp-http-Client-call_tool" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-call_tool">mcp.http.Client.call_tool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L362" target="_blank" rel="noopener" title="mcp.http.Client.call_tool on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.call_tool(mut c: Client, name: str, arguments: Option<mcp.JsonObject> = .None, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}, timeout: Option<mcp.client.CallTimeout> = .None) -> mcp.client.CallOutcome needs { http.Client, std.sys.Clock } fails { Client.Error }
```

Invokes `tools/call` (non-idempotent: never retried once `Execution.MayHaveRun`).

Any `notifications/progress` or other SSE notifications arriving before the reply are buffered
in strict receive order (drain with `Client.take_events`) and reset the `idle` timeout.

<div class="ref-item" id="mcp-http-Client-capabilities" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-capabilities">mcp.http.Client.capabilities</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L286" target="_blank" rel="noopener" title="mcp.http.Client.capabilities on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.capabilities(c: Client) -> Option<mcp.JsonObject>
```

Returns the server's advertised capabilities object, if received.

<div class="ref-item" id="mcp-http-Client-close" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-close">mcp.http.Client.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L503" target="_blank" rel="noopener" title="mcp.http.Client.close on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.close(mut c: Client) needs { http.Client, std.sys.Clock }
```

Closes the client and, when a legacy `Mcp-Session-Id` is active, sends a best-effort `DELETE`
bounded by `config.delete_timeout` (default 1 s).

Reuses the last `Authorization` header value directly and never triggers token refresh. Calling
`close` more than once is a no-op.

<div class="ref-item" id="mcp-http-Client-connect" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-connect">mcp.http.Client.connect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L218" target="_blank" rel="noopener" title="mcp.http.Client.connect on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.connect(move config: Client.Config) -> Client needs { http.Client, std.sys.Clock } fails { Client.Error }
```

Validates `config`, constructs a `Client`, and runs protocol negotiation (`Client.start`).

<div class="ref-item" id="mcp-http-Client-discover" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-discover">mcp.http.Client.discover</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L308" target="_blank" rel="noopener" title="mcp.http.Client.discover on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.discover(mut c: Client, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}) -> mcp.client.DiscoverResult needs { http.Client, std.sys.Clock } fails { Client.Error }
```

Sends a `server/discover` request (`2026-07-28`, idempotent).

<div class="ref-item" id="mcp-http-Client-era" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-era">mcp.http.Client.era</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L276" target="_blank" rel="noopener" title="mcp.http.Client.era on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.era(c: Client) -> Option<mcp.Version.Era>
```

Returns the negotiated MCP lifecycle era, if ready.

<div class="ref-item" id="mcp-http-Client-get_prompt" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-get_prompt">mcp.http.Client.get_prompt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L456" target="_blank" rel="noopener" title="mcp.http.Client.get_prompt on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.get_prompt(mut c: Client, name: str, arguments: [(str, str)] = [], move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}) -> mcp.client.PromptResult needs { http.Client, std.sys.Clock } fails { Client.Error }
```

Fetches a prompt via `prompts/get` (idempotent).

<div class="ref-item" id="mcp-http-Client-instructions" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-instructions">mcp.http.Client.instructions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L291" target="_blank" rel="noopener" title="mcp.http.Client.instructions on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.instructions(c: Client) -> Option<str>
```

Returns the server's instructions string, if received.

<div class="ref-item" id="mcp-http-Client-list_prompts_page" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-list_prompts_page">mcp.http.Client.list_prompts_page</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L439" target="_blank" rel="noopener" title="mcp.http.Client.list_prompts_page on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.list_prompts_page(mut c: Client, cursor: Option<str> = .None, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}) -> mcp.client.PromptPage needs { http.Client, std.sys.Clock } fails { Client.Error }
```

Fetches one `prompts/list` page (idempotent).

<div class="ref-item" id="mcp-http-Client-list_resource_templates_page" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-list_resource_templates_page">mcp.http.Client.list_resource_templates_page</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L402" target="_blank" rel="noopener" title="mcp.http.Client.list_resource_templates_page on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.list_resource_templates_page(mut c: Client, cursor: Option<str> = .None, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}) -> mcp.client.TemplatePage needs { http.Client, std.sys.Clock } fails { Client.Error }
```

Fetches one `resources/templates/list` page (idempotent).

<div class="ref-item" id="mcp-http-Client-list_resources_page" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-list_resources_page">mcp.http.Client.list_resources_page</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L385" target="_blank" rel="noopener" title="mcp.http.Client.list_resources_page on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.list_resources_page(mut c: Client, cursor: Option<str> = .None, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}) -> mcp.client.ResourcePage needs { http.Client, std.sys.Clock } fails { Client.Error }
```

Fetches one `resources/list` page (idempotent).

<div class="ref-item" id="mcp-http-Client-list_tools" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-list_tools">mcp.http.Client.list_tools</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L333" target="_blank" rel="noopener" title="mcp.http.Client.list_tools on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.list_tools(mut c: Client, limits: mcp.client.PageLimits = mcp.client.PageLimits {}) -> Vec<mcp.client.Tool> needs { http.Client, std.sys.Clock } fails { Client.Error }
```

Walks all `tools/list` pages within `config.list_all_timeout` and `limits` (idempotent).

<div class="ref-item" id="mcp-http-Client-list_tools_page" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-list_tools_page">mcp.http.Client.list_tools_page</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L324" target="_blank" rel="noopener" title="mcp.http.Client.list_tools_page on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.list_tools_page(mut c: Client, cursor: Option<str> = .None, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}) -> mcp.client.ToolPage needs { http.Client, std.sys.Clock } fails { Client.Error }
```

Fetches one `tools/list` page (idempotent).

<div class="ref-item" id="mcp-http-Client-new" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-new">mcp.http.Client.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L198" target="_blank" rel="noopener" title="mcp.http.Client.new on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.new(move config: Client.Config) -> Client fails { Client.Error }
```

Validates `config` and constructs an unconnected `Client` without performing I/O.

<div class="ref-item" id="mcp-http-Client-protocol_version" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-protocol_version">mcp.http.Client.protocol_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L271" target="_blank" rel="noopener" title="mcp.http.Client.protocol_version on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.protocol_version(c: Client) -> Option<str>
```

Returns the negotiated MCP protocol version, if ready.

<div class="ref-item" id="mcp-http-Client-read_resource" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-read_resource">mcp.http.Client.read_resource</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L422" target="_blank" rel="noopener" title="mcp.http.Client.read_resource on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.read_resource(mut c: Client, uri: str, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}) -> mcp.client.ResourceRead needs { http.Client, std.sys.Clock } fails { Client.Error }
```

Reads a resource via `resources/read` (idempotent).

<div class="ref-item" id="mcp-http-Client-request" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-request">mcp.http.Client.request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L475" target="_blank" rel="noopener" title="mcp.http.Client.request on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.request(mut c: Client, method: str, params: Option<mcp.JsonObject> = .None, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}, idempotent: bool = false) -> mcp.JsonValue needs { http.Client, std.sys.Clock } fails { Client.Error }
```

Sends a custom JSON-RPC request. Set `idempotent: true` only for read-only methods safe to
retry after `Execution.MayHaveRun`.

<div class="ref-item" id="mcp-http-Client-server_info" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-server_info">mcp.http.Client.server_info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L281" target="_blank" rel="noopener" title="mcp.http.Client.server_info on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.server_info(c: Client) -> Option<mcp.Implementation>
```

Returns the server's `Implementation` metadata, if received.

<div class="ref-item" id="mcp-http-Client-session_id" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-session_id">mcp.http.Client.session_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L266" target="_blank" rel="noopener" title="mcp.http.Client.session_id on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.session_id(c: Client) -> Option<str>
```

Returns the active legacy `Mcp-Session-Id`, if any.

<div class="ref-item" id="mcp-http-Client-set_bearer" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-set_bearer">mcp.http.Client.set_bearer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L257" target="_blank" rel="noopener" title="mcp.http.Client.set_bearer on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.set_bearer(mut c: Client, move token: Option<str>) fails { Client.Error }
```

Replaces or clears the bearer token used for subsequent requests.

Rejects empty tokens or tokens containing CR, LF, or control characters. When set to `.Some`,
also updates the cached authorization header reused by `Client.close`'s best-effort `DELETE`.

<div class="ref-item" id="mcp-http-Client-start" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-start">mcp.http.Client.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L233" target="_blank" rel="noopener" title="mcp.http.Client.start on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.start(mut c: Client) needs { http.Client, std.sys.Clock } fails { Client.Error }
```

Runs protocol negotiation according to `config.client.mode` (`.Auto`, `.Legacy`, or `.Modern`).

In `.Auto` mode, probes `server/discover` with `min(5s, startup_budget / 3)`. Never treats `408`
or `429` as legacy. Falls back to legacy `initialize` on `400`/`404`/`405` (or legacy JSON-RPC
errors such as `-32601`), and on probe timeout or `5xx` without setting `cacheable_prior` (so
silence and `5xx` are never cached as legacy), preserving the original probe error if fallback
also fails.

<div class="ref-item" id="mcp-http-Client-take_events" data-of="mcp.http.Client"><a class="ref-name" href="#mcp-http-Client-take_events">mcp.http.Client.take_events</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L302" target="_blank" rel="noopener" title="mcp.http.Client.take_events on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.take_events(mut c: Client) -> Vec<mcp.client.Event>
```

Drains inbound notifications and progress events buffered in strict receive order.

</div>

<div class="ref-item" id="mcp-http-Client-Config"><a class="ref-name" href="#mcp-http-Client-Config">mcp.http.Client.Config</a><a class="ref-of" href="#of-mcp-http-Client-Config">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L44" target="_blank" rel="noopener" title="mcp.http.Client.Config on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub struct mcp.http.Client.Config { endpoint: str, client: mcp.client.Client.Config, headers: std.Vec<mcp.http.Header>, bearer: std.Option<str>, retry: mcp.client.RetryPolicy, startup_timeout: std.Option<std.time.Duration>, read_timeout: std.Option<std.time.Duration>, list_all_timeout: std.Option<std.time.Duration>, call_timeout: mcp.client.CallTimeout, delete_timeout: std.Option<std.time.Duration>, max_retry_delay: std.time.Duration, max_buffered_events: u64, max_buffered_event_bytes: u64, max_sse_response_bytes: u64 }
```

Configuration for a live Streamable HTTP `Client`.

`Show` redacts `bearer` and any `Authorization`, `Proxy-Authorization`, or `Cookie` header
values.

- `endpoint: str`: MCP Streamable HTTP endpoint URL (`http://` or `https://`, no userinfo or fragment).
- `client: mcp.client.Client.Config`: Underlying sans-I/O `mcp.client.Client` configuration (also owns `max_message_bytes`).
- `headers: std.Vec<mcp.http.Header>`: Optional static headers sent on every request (and on best-effort `DELETE` during `close`). Framing headers (`Host`, `Content-Length`, `Transfer-Encoding`) are rejected; reserved headers (`Content-Type`, `Accept`, `Connection`, `MCP-Protocol-Version`, `Mcp-Session-Id`, `Mcp-Method`, `Mcp-Name`) are ignored in favor of protocol values.
- `bearer: std.Option<str>`: Optional bearer token sent as `Authorization: Bearer <token>`, overriding any static `Authorization` entry in `headers`.
- `retry: mcp.client.RetryPolicy`: Retry policy for connect, idempotent read calls, and pre-send (`NotStarted`) failures. Defaults to 2 retries (250 ms, 1 s). Use `mcp.client.RetryPolicy.disabled()` to opt out.
- `startup_timeout: std.Option<std.time.Duration>`: Total budget for `connect` / `start` (probe + optional handshake-era `initialize`).
- `read_timeout: std.Option<std.time.Duration>`: Per-request budget for catalog and read calls (including retries).
- `list_all_timeout: std.Option<std.time.Duration>`: Total budget for all-pages catalog walks such as `Client.list_tools`.
- `call_timeout: mcp.client.CallTimeout`: Default timeout for `tools/call` (`idle: 5m` on SSE/body activity, `total: .None`).
- `delete_timeout: std.Option<std.time.Duration>`: Budget for the best-effort legacy session `DELETE` sent by `Client.close`.
- `max_retry_delay: std.time.Duration`: Upper bound on any single retry sleep (including `Retry-After` when no deadline is set). A `Retry-After` longer than this stops retrying immediately and returns the HTTP error with `retry_after` preserved. Must be greater than 0.
- `max_buffered_events: u64`: Maximum queued non-reply events retained for `Client.take_events`. Newest non-reply events are dropped when full; the active call's own reply is never dropped. Must be greater than 0.
- `max_buffered_event_bytes: u64`: Maximum total decoded payload bytes of queued non-reply events retained for `Client.take_events` (default 16 MiB, matching `Server.Config.max_stream_buffer_bytes`). Newest non-reply events that would exceed this cap are dropped; the active call's own reply is never dropped. Must be greater than 0.
- `max_sse_response_bytes: u64`: Maximum total wire bytes read from a single `text/event-stream` response before failing with `mcp.client.Error.Kind.LimitExceeded` and `Execution.MayHaveRun` (default 64 MiB). Must be greater than 0.

<div class="ref-members" id="of-mcp-http-Client-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-http-Client-Config-client_fetch_config" data-of="mcp.http.Client.Config"><a class="ref-name" href="#mcp-http-Client-Config-client_fetch_config">mcp.http.Client.Config.client_fetch_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L156" target="_blank" rel="noopener" title="mcp.http.Client.Config.client_fetch_config on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.Config.client_fetch_config(config: Client.Config) -> http.ClientFetchConfig
```

Returns an `http.ClientFetchConfig` for `config.endpoint`.

Only a valid cleartext IPv4 loopback literal `http://127.0.0.1[:port]...` (without userinfo or
fragment) enables `allow_http` and `allow_private_ips`; every other endpoint keeps the
fail-closed default policy. Note that `ClientFetchConfig` applies scope-wide to its
`http.ClientFetch` layer, so keep it dedicated to the MCP client.

<div class="ref-item" id="mcp-http-Client-Config-effective_probe_timeout" data-of="mcp.http.Client.Config"><a class="ref-name" href="#mcp-http-Client-Config-effective_probe_timeout">mcp.http.Client.Config.effective_probe_timeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L137" target="_blank" rel="noopener" title="mcp.http.Client.Config.effective_probe_timeout on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub fn mcp.http.Client.Config.effective_probe_timeout(config: Client.Config) -> std.time.Duration
```

Computes the `Auto`-mode `server/discover` probe timeout: `min(5s, startup_timeout / 3)`, or
`5s` when `startup_timeout` is `.None`.

</div>

<div class="ref-item" id="mcp-http-Client-Error"><a class="ref-name" href="#mcp-http-Client-Error">mcp.http.Client.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood#L34" target="_blank" rel="noopener" title="mcp.http.Client.Error on GitHub">pkg/mcp/http/client.blood ↗</a></div>

```blood sig
pub struct mcp.http.Client.Error { inner: mcp.client.Error, www_authenticate: std.Option<str>, fallback_error: std.Option<mcp.client.Error> }
```

Error raised by live `mcp.http.Client` operations.

Wraps `mcp.client.Error` and preserves the server's `WWW-Authenticate` header on `401` and
`403` responses (multiple header lines joined with `", "` per RFC 9110) so callers can pass it
directly to `pkg/mcp/oauth`. When an `Auto` probe falls back to legacy `initialize` after a
timeout or `5xx` and the fallback also fails, `inner` preserves the original probe error and
`fallback_error` holds the legacy failure.

<div class="ref-item" id="mcp-http-Error"><a class="ref-name" href="#mcp-http-Error">mcp.http.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L22" target="_blank" rel="noopener" title="mcp.http.Error on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub struct mcp.http.Error { kind: mcp.http.Error.Kind, message: str }
```

Host-side error raised by `mcp.http` constructors, encoders, decoders, and `Server.handle`.

<div class="ref-item" id="mcp-http-Header"><a class="ref-name" href="#mcp-http-Header">mcp.http.Header</a><a class="ref-of" href="#of-mcp-http-Header">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L48" target="_blank" rel="noopener" title="mcp.http.Header on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub struct mcp.http.Header { name: str, value: str }
```

One HTTP header field name and value.

<div class="ref-members" id="of-mcp-http-Header">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-http-Header-encode_line" data-of="mcp.http.Header"><a class="ref-name" href="#mcp-http-Header-encode_line">mcp.http.Header.encode_line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L61" target="_blank" rel="noopener" title="mcp.http.Header.encode_line on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub fn mcp.http.Header.encode_line(h: Header) -> Vec<u8> fails { Error }
```

Encodes `h` as `name: value\r\n`, rejecting empty or non-token names and CR, LF, or NUL bytes.

<div class="ref-item" id="mcp-http-Header-new" data-of="mcp.http.Header"><a class="ref-name" href="#mcp-http-Header-new">mcp.http.Header.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L55" target="_blank" rel="noopener" title="mcp.http.Header.new on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub fn mcp.http.Header.new(move name: str, move value: str) -> Header fails { Error }
```

Validates and constructs a `Header`, rejecting empty or non-token names and CR, LF, or NUL
bytes in either `name` or `value`.

</div>

<div class="ref-item" id="mcp-http-NameMapping"><a class="ref-name" href="#mcp-http-NameMapping">mcp.http.NameMapping</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L133" target="_blank" rel="noopener" title="mcp.http.NameMapping on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub struct mcp.http.NameMapping { method: str, param_key: str }
```

Extra `Mcp-Name` mapping from a JSON-RPC `method` to a string key inside `params`.

<div class="ref-item" id="mcp-http-Outcome"><a class="ref-name" href="#mcp-http-Outcome">mcp.http.Outcome</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L5" target="_blank" rel="noopener" title="mcp.http.Outcome on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub struct mcp.http.Outcome { response: Response, event: std.Option<mcp.Event>, stream_id: std.Option<u64>, session_id: std.Option<str>, closed_streams: std.Vec<u64> }
```

Result of feeding one HTTP `Request` into `Server.handle`.

- `response: Response`: HTTP response to send (or begin streaming when `response.body` is `.Sse`).
- `event: std.Option<mcp.Event>`: Application-level MCP event yielded by the request, if any.
- `stream_id: std.Option<u64>`: Stream ID opened for a pending call or legacy `GET` stream, if any.
- `session_id: std.Option<str>`: Legacy `Mcp-Session-Id` associated with this outcome, if any.
- `closed_streams: std.Vec<u64>`: Active stream IDs closed by `DELETE` or lazy session expiration during this call.

<div class="ref-item" id="mcp-http-Request"><a class="ref-name" href="#mcp-http-Request">mcp.http.Request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L84" target="_blank" rel="noopener" title="mcp.http.Request on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub struct mcp.http.Request { method: Method, headers: std.Vec<Header>, body: std.Vec<u8> }
```

Inbound HTTP request passed to `Server.handle`.

<div class="ref-item" id="mcp-http-Response"><a class="ref-name" href="#mcp-http-Response">mcp.http.Response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L100" target="_blank" rel="noopener" title="mcp.http.Response on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub struct mcp.http.Response { status: u16, headers: std.Vec<Header>, body: ResponseBody }
```

Outbound HTTP response produced by `Server.handle`.

<div class="ref-item" id="mcp-http-Server"><a class="ref-name" href="#mcp-http-Server">mcp.http.Server</a><a class="ref-of" href="#of-mcp-http-Server">26 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L84" target="_blank" rel="noopener" title="mcp.http.Server on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub struct mcp.http.Server
```

Dual-era, sans-I/O MCP Streamable HTTP server.

- **Modern (`2026-07-28`):** every `POST` runs against its own fresh `mcp.Session` so concurrent
  clients sharing JSON-RPC IDs never collide and `saw_modern` never leaks across requests.
  `Mcp-Session-Id` is never minted or required.
- **Legacy (`2025-06-18`, `2025-11-25`):** sessions are keyed by caller-minted `Mcp-Session-Id`
  in a `std.BTreeMap`, bounded by `max_sessions` and `session_ttl_ns`.

Because `Server` is sans-I/O (no `needs`), callers supply monotonic `now_ns` timestamps and
CSPRNG-generated `new_session_id` values (for example, 128+ bits from `std.sys.Random`).

<div class="ref-members" id="of-mcp-http-Server">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-http-Server-close_session" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-close_session">mcp.http.Server.close_session</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L175" target="_blank" rel="noopener" title="mcp.http.Server.close_session on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.close_session(mut s: Server, session_id: str) -> Vec<u64>
```

Closes the legacy session `session_id` if present, removing it and returning the IDs of any
streams closed as a result. Returns an empty `Vec` when `session_id` is unknown or already
closed.

<div class="ref-item" id="mcp-http-Server-disconnect" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-disconnect">mcp.http.Server.disconnect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L234" target="_blank" rel="noopener" title="mcp.http.Server.disconnect on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.disconnect(mut s: Server, stream_id: u64) -> Option<mcp.CallId>
```

Removes an active stream on client disconnect and returns the cancelled `mcp.CallId` when the
stream represented an in-flight, unreplied request.

On `2026-07-28`, closing the SSE response stream is the cancellation signal. On legacy sessions,
an unfinished call is also cancelled inside the underlying `mcp.Session` to free its in-flight
slot.

<div class="ref-item" id="mcp-http-Server-evict_expired" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-evict_expired">mcp.http.Server.evict_expired</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L155" target="_blank" rel="noopener" title="mcp.http.Server.evict_expired on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.evict_expired(mut s: Server, now_ns: u64) -> Vec<u64>
```

Evicts all legacy sessions whose idle time at `now_ns` is at least `session_ttl_ns`, returning
the IDs of any streams closed as a result.

<div class="ref-item" id="mcp-http-Server-finish_http_response" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-finish_http_response">mcp.http.Server.finish_http_response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/adapter.blood#L186" target="_blank" rel="noopener" title="mcp.http.Server.finish_http_response on GitHub">pkg/mcp/http/adapter.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.finish_http_response(mut s: Server, move resp: Response) -> http.Response
```

Finalizes a `mcp.http.Response` into a buffered `http.Response` for synchronous `http.App`
handlers after handling `outcome.event`.

When `resp.body` is `.Sse { stream_id, .. }`:
- If the handler replied without emitting any call notifications, returns `application/json`
  using `Server.take_json_reply`, mapping modern (`2026-07-28`) JSON-RPC error codes to their
  HTTP status (`-32601` -> `404`; `-32022`, `-32021`, `-32020`, `-32600`, `-32700` -> `400`;
  everything else, and all legacy replies, `200`).
- Otherwise drains queued SSE frames with `Server.take_stream_frames` and returns
  `200 text/event-stream` (keeping `Cache-Control: no-cache` and `X-Accel-Buffering: no`).
  Any still-unfinished stream (such as a legacy `GET` listen stream or unreplied `POST`) is
  closed via `Server.finish_stream` so it cannot leak `max_streams` or `max_in_flight`.

<div class="ref-item" id="mcp-http-Server-finish_stream" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-finish_stream">mcp.http.Server.finish_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L251" target="_blank" rel="noopener" title="mcp.http.Server.finish_stream on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.finish_stream(mut s: Server, stream_id: u64) -> bool
```

Removes `stream_id` without reporting cancellation (cancelling any unfinished legacy call in
its `mcp.Session` so its in-flight slot is freed). Returns `true` if the stream existed.

<div class="ref-item" id="mcp-http-Server-handle" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-handle">mcp.http.Server.handle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L189" target="_blank" rel="noopener" title="mcp.http.Server.handle on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.handle(mut s: Server, req: Request, now_ns: u64 = 0, new_session_id: Option<str> = .None) -> Outcome fails { Error }
```

Handles one inbound HTTP request at monotonic timestamp `now_ns`.

When a legacy `initialize` request arrives, `new_session_id` must be `.Some` containing a
CSPRNG-generated visible-ASCII string (`0x21..=0x7E`, length `1..=256`) that does not collide
with a live session; otherwise `Server.handle` fails with `Error.Kind.InvalidSessionId`.
Ignored for all other requests (including `2026-07-28` requests).

<div class="ref-item" id="mcp-http-Server-handle_http" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-handle_http">mcp.http.Server.handle_http</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/adapter.blood#L115" target="_blank" rel="noopener" title="mcp.http.Server.handle_http on GitHub">pkg/mcp/http/adapter.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.handle_http(mut s: Server, req: http.Request) -> Outcome needs { std.sys.Clock, std.sys.Random } fails { Error, std.os.Errno }
```

Feeds an `http.Request` into `s` using `std.sys.Clock.now()` and, only when a legacy
`initialize` request arrives, a freshly minted 128-bit CSPRNG `Mcp-Session-Id` from
`std.sys.Random`.

Enforces `max_message_bytes` (`413`), `max_headers` (`431`), and UTF-8 header decoding (`400`)
before copying the request body.

<div class="ref-item" id="mcp-http-Server-http_config" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-http_config">mcp.http.Server.http_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/adapter.blood#L15" target="_blank" rel="noopener" title="mcp.http.Server.http_config on GitHub">pkg/mcp/http/adapter.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.http_config(s: Server) -> http.Config
```

Builds an `http.Config` whose body and header limits match `s`'s `Server.Config`.

`pkg/http`'s default `http.Config` caps bodies at 1 MiB and headers at 32 lines; pass this
config to `http.ServerConfig` or `http.ServeOptions` so `max_message_bytes`, `max_headers`, and
`max_header_bytes` are enforced before buffering.

<div class="ref-item" id="mcp-http-Server-max_message_bytes" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-max_message_bytes">mcp.http.Server.max_message_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/adapter.blood#L24" target="_blank" rel="noopener" title="mcp.http.Server.max_message_bytes on GitHub">pkg/mcp/http/adapter.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.max_message_bytes(s: Server) -> u64
```

Returns the configured maximum accepted `POST` body size in bytes.

<div class="ref-item" id="mcp-http-Server-new" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-new">mcp.http.Server.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L99" target="_blank" rel="noopener" title="mcp.http.Server.new on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.new(move config: Server.Config, move catalog: mcp.Catalog) -> Server fails { Error }
```

Validates `config` and constructs a new `Server`.

<div class="ref-item" id="mcp-http-Server-notify_call" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-notify_call">mcp.http.Server.notify_call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L381" target="_blank" rel="noopener" title="mcp.http.Server.notify_call on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.notify_call(mut s: Server, stream_id: u64, method: str, params: Option<mcp.JsonObject> = .None) -> bool
```

Queues a custom JSON-RPC notification scoped to the active call on `stream_id`. Returns `false`
when rejected by `mcp.Session` or dropped because `max_stream_buffer_bytes` would be exceeded.

<div class="ref-item" id="mcp-http-Server-notify_progress" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-notify_progress">mcp.http.Server.notify_progress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L375" target="_blank" rel="noopener" title="mcp.http.Server.notify_progress on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.notify_progress(mut s: Server, stream_id: u64, progress: mcp.Progress) -> bool
```

Queues `notifications/progress` for the active call on `stream_id`. Returns `false` when
rejected by `mcp.Session` or dropped because `max_stream_buffer_bytes` would be exceeded.

<div class="ref-item" id="mcp-http-Server-reply_error" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-reply_error">mcp.http.Server.reply_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L365" target="_blank" rel="noopener" title="mcp.http.Server.reply_error on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.reply_error(mut s: Server, stream_id: u64, move error: jsonrpc.RpcError) -> mcp.ReplyStatus
```

Queues a JSON-RPC error response for any pending request on `stream_id`.

<div class="ref-item" id="mcp-http-Server-reply_prompt" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-reply_prompt">mcp.http.Server.reply_prompt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L346" target="_blank" rel="noopener" title="mcp.http.Server.reply_prompt on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.reply_prompt(mut s: Server, stream_id: u64, move result: mcp.Prompt.Result) -> mcp.ReplyStatus
```

Queues the response for a pending `mcp.Event.GetPrompt` on `stream_id`.

<div class="ref-item" id="mcp-http-Server-reply_prompts" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-reply_prompts">mcp.http.Server.reply_prompts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L337" target="_blank" rel="noopener" title="mcp.http.Server.reply_prompts on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.reply_prompts(mut s: Server, stream_id: u64, move page: mcp.Page<mcp.Prompt>) -> mcp.ReplyStatus
```

Queues the response for a pending `mcp.Event.ListPrompts` on `stream_id`.

<div class="ref-item" id="mcp-http-Server-reply_raw" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-reply_raw">mcp.http.Server.reply_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L355" target="_blank" rel="noopener" title="mcp.http.Server.reply_raw on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.reply_raw(mut s: Server, stream_id: u64, move result: mcp.JsonObject, result_type: str = "complete") -> mcp.ReplyStatus
```

Queues the response for a pending `mcp.Event.Request` on `stream_id`.

<div class="ref-item" id="mcp-http-Server-reply_resource_contents" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-reply_resource_contents">mcp.http.Server.reply_resource_contents</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L324" target="_blank" rel="noopener" title="mcp.http.Server.reply_resource_contents on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.reply_resource_contents(mut s: Server, stream_id: u64, move contents: Vec<mcp.Resource.Contents>, cache: Option<mcp.CachePolicy> = .None) -> mcp.ReplyStatus fails { mcp.Error }
```

Queues the response for a pending `mcp.Event.ReadResource` on `stream_id`.

<div class="ref-item" id="mcp-http-Server-reply_resources" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-reply_resources">mcp.http.Server.reply_resources</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L315" target="_blank" rel="noopener" title="mcp.http.Server.reply_resources on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.reply_resources(mut s: Server, stream_id: u64, move page: mcp.Page<mcp.Resource>) -> mcp.ReplyStatus
```

Queues the response for a pending `mcp.Event.ListResources` on `stream_id`.

<div class="ref-item" id="mcp-http-Server-reply_tool" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-reply_tool">mcp.http.Server.reply_tool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L306" target="_blank" rel="noopener" title="mcp.http.Server.reply_tool on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.reply_tool(mut s: Server, stream_id: u64, move result: mcp.Tool.Result) -> mcp.ReplyStatus
```

Queues the response for a pending `mcp.Event.CallTool` on `stream_id`.

<div class="ref-item" id="mcp-http-Server-request_id" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-request_id">mcp.http.Server.request_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L392" target="_blank" rel="noopener" title="mcp.http.Server.request_id on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.request_id(s: Server, stream_id: u64) -> Option<jsonrpc.Id>
```

Returns the opening JSON-RPC wire `id` for an active, unfinished call stream, or `.None` when
`stream_id` is unknown, already finished, or a legacy `GET` listen stream.

<div class="ref-item" id="mcp-http-Server-session_count" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-session_count">mcp.http.Server.session_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L127" target="_blank" rel="noopener" title="mcp.http.Server.session_count on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.session_count(s: Server) -> u64
```

Returns the number of currently stored legacy sessions (including any not yet evicted).

<div class="ref-item" id="mcp-http-Server-set_catalog" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-set_catalog">mcp.http.Server.set_catalog</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L138" target="_blank" rel="noopener" title="mcp.http.Server.set_catalog on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.set_catalog(mut s: Server, move catalog: mcp.Catalog)
```

Replaces the `Catalog` used for future requests and existing legacy sessions, routing any
emitted `*/list_changed` notifications to one open legacy `GET` stream per session.

<div class="ref-item" id="mcp-http-Server-stream_count" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-stream_count">mcp.http.Server.stream_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L132" target="_blank" rel="noopener" title="mcp.http.Server.stream_count on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.stream_count(s: Server) -> u64
```

Returns the number of currently open SSE streams.

<div class="ref-item" id="mcp-http-Server-take_json_reply" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-take_json_reply">mcp.http.Server.take_json_reply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L293" target="_blank" rel="noopener" title="mcp.http.Server.take_json_reply on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.take_json_reply(mut s: Server, stream_id: u64) -> Option<Vec<u8>>
```

Takes the raw JSON-RPC response bytes for a finished call stream that never emitted any
`CallNotification`s, removing the stream so the caller may send `200 application/json` instead
of opening an SSE stream. Returns `.None` (leaving the stream intact) if the stream is still
pending, unknown, or already emitted notifications.

<div class="ref-item" id="mcp-http-Server-take_stream_frames" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-take_stream_frames">mcp.http.Server.take_stream_frames</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L263" target="_blank" rel="noopener" title="mcp.http.Server.take_stream_frames on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.take_stream_frames(mut s: Server, stream_id: u64) -> StreamFrames
```

Drains queued SSE-formatted bytes for `stream_id`, lazily formatting the final JSON-RPC reply
when present. Removes the stream once `finished` is `true`.

<div class="ref-item" id="mcp-http-Server-with_session" data-of="mcp.http.Server"><a class="ref-name" href="#mcp-http-Server-with_session">mcp.http.Server.with_session</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L413" target="_blank" rel="noopener" title="mcp.http.Server.with_session on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub fn mcp.http.Server.with_session<R>(mut s: Server, stream_id: u64, f: (mut mcp.Session, mcp.CallId) -> R fails E) -> Option<R> fails E
```

Runs `f` against the underlying `mcp.Session` and `mcp.CallId` for an active, unfinished call
stream, then drains and routes any emitted outbound frames (marking the stream finished when a
reply for the call was queued) before returning or propagating `f`'s failure.

Returns `.None` without calling `f` when `stream_id` is unknown, already finished, or a legacy
`GET` listen stream (or when its legacy session is no longer present).

</div>

<div class="ref-item" id="mcp-http-Server-Config"><a class="ref-name" href="#mcp-http-Server-Config">mcp.http.Server.Config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L178" target="_blank" rel="noopener" title="mcp.http.Server.Config on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub struct mcp.http.Server.Config { session: mcp.Session.Config, origin: mcp.http.OriginPolicy, allowed_hosts: std.Vec<str>, require_standard_headers: mcp.http.HeaderPolicy, era: mcp.http.EraPolicy, extra_name_mappings: std.Vec<mcp.http.NameMapping>, max_message_bytes: u64, max_headers: u64, max_header_bytes: u64, max_sessions: u64, session_ttl_ns: u64, max_streams: u64, max_listen_streams_per_session: u64, max_stream_buffer_bytes: u64 }
```

Long-lived configuration for `Server`.

- `allowed_hosts: std.Vec<str>`: Optional case-insensitive `Host` allowlist. When empty, duplicate or CTL-bearing `Host` headers are still rejected, and under `OriginPolicy.LoopbackOnly` a `Host` header is required and must be a loopback host (`localhost`, `127.0.0.1`, `[::1]`, optional port `1..=65535`). Missing `Host` is permitted only when `allowed_hosts` is empty and `origin` is not `OriginPolicy.LoopbackOnly`.
- `extra_name_mappings: std.Vec<mcp.http.NameMapping>`: Additional `(method, param_key)` mappings for `Mcp-Name` validation (for example extension methods such as `events/*` or `tasks/*`). Checked before built-in mappings.
- `max_message_bytes: u64`: Maximum accepted `POST` body size in bytes (default 16 MiB). Must be greater than 0.
- `max_headers: u64`: Maximum number of inbound HTTP headers per request (returns `431`). Must be greater than 0.
- `max_header_bytes: u64`: Maximum total inbound header name + value bytes per request (returns `431`). Must be > 0.
- `max_sessions: u64`: Maximum concurrent legacy `Mcp-Session-Id` sessions. Must be greater than 0.
- `session_ttl_ns: u64`: Idle TTL for legacy sessions in monotonic nanoseconds (default 30 minutes). Must be > 0.
- `max_streams: u64`: Maximum concurrent open SSE streams (stateless calls, legacy calls, and legacy GET). Must be greater than 0.
- `max_listen_streams_per_session: u64`: Maximum concurrent legacy `GET` SSE listen streams per session (returns `429`). Must be > 0.
- `max_stream_buffer_bytes: u64`: Maximum buffered SSE notification bytes per open stream (default 16 MiB). Notifications that would exceed this cap are dropped; final JSON-RPC replies are never dropped. Must be > 0.

<div class="ref-item" id="mcp-http-SessionId"><a class="ref-name" href="#mcp-http-SessionId">mcp.http.SessionId</a><a class="ref-of" href="#of-mcp-http-SessionId">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L143" target="_blank" rel="noopener" title="mcp.http.SessionId on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub struct mcp.http.SessionId
```

Validated legacy `Mcp-Session-Id` value (visible ASCII `0x21..=0x7E`, length `1..=256`).

Callers MUST generate new session IDs from a cryptographically secure random source (for
example, at least 128 bits from `std.sys.Random`).

<div class="ref-members" id="of-mcp-http-SessionId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-http-SessionId-as_str" data-of="mcp.http.SessionId"><a class="ref-name" href="#mcp-http-SessionId-as_str">mcp.http.SessionId.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L173" target="_blank" rel="noopener" title="mcp.http.SessionId.as_str on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub fn mcp.http.SessionId.as_str(id: SessionId) -> view str from { id }
```

Borrows the validated session ID text.

<div class="ref-item" id="mcp-http-SessionId-parse" data-of="mcp.http.SessionId"><a class="ref-name" href="#mcp-http-SessionId-parse">mcp.http.SessionId.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L162" target="_blank" rel="noopener" title="mcp.http.SessionId.parse on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub fn mcp.http.SessionId.parse(raw: str) -> SessionId fails { Error }
```

Validates and wraps `raw` as a `SessionId`.

</div>

<div class="ref-item" id="mcp-http-SseDecoder"><a class="ref-name" href="#mcp-http-SseDecoder">mcp.http.SseDecoder</a><a class="ref-of" href="#of-mcp-http-SseDecoder">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/sse.blood#L51" target="_blank" rel="noopener" title="mcp.http.SseDecoder on GitHub">pkg/mcp/http/sse.blood ↗</a></div>

```blood sig
pub struct mcp.http.SseDecoder
```

Bounded, linear-time SSE stream decoder for HTTP clients and tests.

Strips a single leading UTF-8 BOM (`0xEF 0xBB 0xBF`) at stream start, handles `\n`, `\r\n`
(including across chunk boundaries), and bare `\r` line endings, ignores `:` comment lines and
unknown fields, and joins multiple `data:` lines with `\n`. `data:` framing prefixes and the
`event:` field do not count against `max_event_bytes` (so a `max_event_bytes` payload formatted
by `format_sse_message` round-trips cleanly), while raw buffered lines remain capped at
`max_event_bytes + 64`.

<div class="ref-members" id="of-mcp-http-SseDecoder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-http-SseDecoder-feed" data-of="mcp.http.SseDecoder"><a class="ref-name" href="#mcp-http-SseDecoder-feed">mcp.http.SseDecoder.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/sse.blood#L96" target="_blank" rel="noopener" title="mcp.http.SseDecoder.feed on GitHub">pkg/mcp/http/sse.blood ↗</a></div>

```blood sig
pub fn mcp.http.SseDecoder.feed(mut d: SseDecoder, chunk: [u8]) -> Vec<SseEvent> fails { Error }
```

Feeds `chunk` into `d` and returns every complete SSE event delimited by a blank line.

On `EventTooLarge` or `InvalidUtf8`, buffered state for the failing event is cleared.

<div class="ref-item" id="mcp-http-SseDecoder-new" data-of="mcp.http.SseDecoder"><a class="ref-name" href="#mcp-http-SseDecoder-new">mcp.http.SseDecoder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/sse.blood#L64" target="_blank" rel="noopener" title="mcp.http.SseDecoder.new on GitHub">pkg/mcp/http/sse.blood ↗</a></div>

```blood sig
pub fn mcp.http.SseDecoder.new(max_event_bytes: u64 = 16_777_216) -> SseDecoder fails { Error }
```

Creates a new `SseDecoder` capped at `max_event_bytes` of decoded `data` per event
(default 16 MiB).

<div class="ref-item" id="mcp-http-SseDecoder-reset" data-of="mcp.http.SseDecoder"><a class="ref-name" href="#mcp-http-SseDecoder-reset">mcp.http.SseDecoder.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/sse.blood#L84" target="_blank" rel="noopener" title="mcp.http.SseDecoder.reset on GitHub">pkg/mcp/http/sse.blood ↗</a></div>

```blood sig
pub fn mcp.http.SseDecoder.reset(mut d: SseDecoder)
```

Clears any partially buffered line or event and resets stream-start BOM handling while keeping
`max_event_bytes`.

</div>

<div class="ref-item" id="mcp-http-SseEvent"><a class="ref-name" href="#mcp-http-SseEvent">mcp.http.SseEvent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/sse.blood#L36" target="_blank" rel="noopener" title="mcp.http.SseEvent on GitHub">pkg/mcp/http/sse.blood ↗</a></div>

```blood sig
pub struct mcp.http.SseEvent { event: str, data: str }
```

One decoded SSE event emitted by `SseDecoder`.

- `event: str`: Event type (`"message"` when no `event:` field was present).
- `data: str`: Joined `data:` payload lines separated by `"\n"`.

<div class="ref-item" id="mcp-http-StreamFrames"><a class="ref-name" href="#mcp-http-StreamFrames">mcp.http.StreamFrames</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood#L20" target="_blank" rel="noopener" title="mcp.http.StreamFrames on GitHub">pkg/mcp/http/server.blood ↗</a></div>

```blood sig
pub struct mcp.http.StreamFrames { bytes: std.Vec<u8>, finished: bool }
```

Drained SSE bytes for one active stream.

- `bytes: std.Vec<u8>`: SSE-formatted bytes ready to write to the response body (may be empty).
- `finished: bool`: `true` once the final JSON-RPC response for a call stream has been drained (or the stream no longer exists). When `true`, the stream has been removed from `Server`.

<div class="ref-item" id="mcp-Implementation"><a class="ref-name" href="#mcp-Implementation">mcp.Implementation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/version.blood#L87" target="_blank" rel="noopener" title="mcp.Implementation on GitHub">pkg/mcp/version.blood ↗</a></div>

```blood sig
pub struct mcp.Implementation { name: str, version: str, title: std.Option<str> }
```

Client or server identity exchanged during `initialize` or in `2026-07-28` `_meta`.

<div class="ref-item" id="mcp-InputContinuation"><a class="ref-name" href="#mcp-InputContinuation">mcp.InputContinuation</a><a class="ref-of" href="#of-mcp-InputContinuation">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L70" target="_blank" rel="noopener" title="mcp.InputContinuation on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub struct mcp.InputContinuation { input_responses: std.Option<JsonObject>, request_state: std.Option<str> }
```

Raw multi-round-trip continuation fields carried on top-level `params` of a `2026-07-28`
`tools/call`, `prompts/get`, or `resources/read` request.

<div class="ref-members" id="of-mcp-InputContinuation">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-InputContinuation-decode" data-of="mcp.InputContinuation"><a class="ref-name" href="#mcp-InputContinuation-decode">mcp.InputContinuation.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L640" target="_blank" rel="noopener" title="mcp.InputContinuation.decode on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub fn mcp.InputContinuation.decode(c: InputContinuation, limits: InputLimits = InputLimits {}) -> (Vec<(str, InputResponse)>, Option<str>) fails { Error }
```

Decodes `c.input_responses` (if present) and validates `c.request_state` against `limits`
without echoing `request_state` in any error message.

</div>

<div class="ref-item" id="mcp-InputLimits"><a class="ref-name" href="#mcp-InputLimits">mcp.InputLimits</a><a class="ref-of" href="#of-mcp-InputLimits">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L11" target="_blank" rel="noopener" title="mcp.InputLimits on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub struct mcp.InputLimits { max_requests: u64, max_key_bytes: u64, max_request_state_bytes: u64, max_url_bytes: u64 }
```

Bounds enforced when encoding and decoding `2026-07-28` `input_required` payloads.

Every field must be greater than `0`; `0` fails with `Error.Kind.InvalidConfig`.

<div class="ref-members" id="of-mcp-InputLimits">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-InputLimits-validate" data-of="mcp.InputLimits"><a class="ref-name" href="#mcp-InputLimits-validate">mcp.InputLimits.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L84" target="_blank" rel="noopener" title="mcp.InputLimits.validate on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub fn mcp.InputLimits.validate(limits: InputLimits) fails { Error }
```

Validates that every bound in `limits` is greater than `0`.

</div>

<div class="ref-item" id="mcp-InputRequired"><a class="ref-name" href="#mcp-InputRequired">mcp.InputRequired</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L61" target="_blank" rel="noopener" title="mcp.InputRequired on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub struct mcp.InputRequired { input_requests: std.Vec<(str, InputRequest)>, request_state: std.Option<str>, meta: std.Option<JsonObject> }
```

Typed `2026-07-28` `InputRequiredResult` payload (`resultType: "input_required"`).

At least one of a non-empty `input_requests` or `request_state` must be present.
`request_state` is opaque and never echoed in error messages.

<div class="ref-item" id="mcp-JsonObject"><a class="ref-name" href="#mcp-JsonObject">mcp.JsonObject</a><a class="ref-of" href="#of-mcp-JsonObject">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L54" target="_blank" rel="noopener" title="mcp.JsonObject on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub struct mcp.JsonObject
```

A validated, compact RFC 8259 JSON object containing no `\r`, `\n`, or lone surrogates.

<div class="ref-members" id="of-mcp-JsonObject">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-JsonObject-as_bytes" data-of="mcp.JsonObject"><a class="ref-name" href="#mcp-JsonObject-as_bytes">mcp.JsonObject.as_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L101" target="_blank" rel="noopener" title="mcp.JsonObject.as_bytes on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.JsonObject.as_bytes(o: JsonObject) -> [u8] from { o }
```

Borrows the compact UTF-8 JSON bytes of `o`.

<div class="ref-item" id="mcp-JsonObject-as_str" data-of="mcp.JsonObject"><a class="ref-name" href="#mcp-JsonObject-as_str">mcp.JsonObject.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L106" target="_blank" rel="noopener" title="mcp.JsonObject.as_str on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.JsonObject.as_str(o: JsonObject) -> view str from { o }
```

Borrows the compact JSON text of `o`.

<div class="ref-item" id="mcp-JsonObject-from_typed" data-of="mcp.JsonObject"><a class="ref-name" href="#mcp-JsonObject-from_typed">mcp.JsonObject.from_typed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L96" target="_blank" rel="noopener" title="mcp.JsonObject.from_typed on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.JsonObject.from_typed<T: std.Json>(value: T) -> JsonObject fails { Error }
```

Encodes `value` with `std.Json` and validates that it produces a compact JSON object.

<div class="ref-item" id="mcp-JsonObject-from_value" data-of="mcp.JsonObject"><a class="ref-name" href="#mcp-JsonObject-from_value">mcp.JsonObject.from_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L88" target="_blank" rel="noopener" title="mcp.JsonObject.from_value on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.JsonObject.from_value(value: std.json.Value) -> JsonObject fails { Error }
```

Converts a `std.json.Value` into a validated, compact `JsonObject`.

<div class="ref-item" id="mcp-JsonObject-into_value" data-of="mcp.JsonObject"><a class="ref-name" href="#mcp-JsonObject-into_value">mcp.JsonObject.into_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L111" target="_blank" rel="noopener" title="mcp.JsonObject.into_value on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.JsonObject.into_value(move o: JsonObject) -> JsonValue
```

Widens `o` into a `JsonValue` without re-validating or copying.

<div class="ref-item" id="mcp-JsonObject-parse" data-of="mcp.JsonObject"><a class="ref-name" href="#mcp-JsonObject-parse">mcp.JsonObject.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L81" target="_blank" rel="noopener" title="mcp.JsonObject.parse on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.JsonObject.parse(raw: str) -> JsonObject fails { Error }
```

Parses, validates, and compacts `raw` as a JSON object without altering number lexemes.

</div>

<div class="ref-item" id="mcp-JsonValue"><a class="ref-name" href="#mcp-JsonValue">mcp.JsonValue</a><a class="ref-of" href="#of-mcp-JsonValue">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L118" target="_blank" rel="noopener" title="mcp.JsonValue on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub struct mcp.JsonValue
```

A validated, compact RFC 8259 JSON value containing no `\r`, `\n`, or lone surrogates.

<div class="ref-members" id="of-mcp-JsonValue">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-JsonValue-as_bytes" data-of="mcp.JsonValue"><a class="ref-name" href="#mcp-JsonValue-as_bytes">mcp.JsonValue.as_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L141" target="_blank" rel="noopener" title="mcp.JsonValue.as_bytes on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.JsonValue.as_bytes(v: JsonValue) -> [u8] from { v }
```

Borrows the compact UTF-8 JSON bytes of `v`.

<div class="ref-item" id="mcp-JsonValue-as_str" data-of="mcp.JsonValue"><a class="ref-name" href="#mcp-JsonValue-as_str">mcp.JsonValue.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L146" target="_blank" rel="noopener" title="mcp.JsonValue.as_str on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.JsonValue.as_str(v: JsonValue) -> view str from { v }
```

Borrows the compact JSON text of `v`.

<div class="ref-item" id="mcp-JsonValue-from_typed" data-of="mcp.JsonValue"><a class="ref-name" href="#mcp-JsonValue-from_typed">mcp.JsonValue.from_typed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L136" target="_blank" rel="noopener" title="mcp.JsonValue.from_typed on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.JsonValue.from_typed<T: std.Json>(value: T) -> JsonValue fails { Error }
```

Encodes `value` with `std.Json` and validates that it produces a compact JSON value.

<div class="ref-item" id="mcp-JsonValue-from_value" data-of="mcp.JsonValue"><a class="ref-name" href="#mcp-JsonValue-from_value">mcp.JsonValue.from_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L131" target="_blank" rel="noopener" title="mcp.JsonValue.from_value on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.JsonValue.from_value(value: std.json.Value) -> JsonValue fails { Error }
```

Converts a `std.json.Value` into a validated, compact `JsonValue`.

<div class="ref-item" id="mcp-JsonValue-parse" data-of="mcp.JsonValue"><a class="ref-name" href="#mcp-JsonValue-parse">mcp.JsonValue.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L123" target="_blank" rel="noopener" title="mcp.JsonValue.parse on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.JsonValue.parse(raw: str) -> JsonValue fails { Error }
```

Parses, validates, and compacts `raw` as any JSON value without altering number lexemes.

</div>

<div class="ref-item" id="mcp-LineFramer"><a class="ref-name" href="#mcp-LineFramer">mcp.LineFramer</a><a class="ref-of" href="#of-mcp-LineFramer">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/frame.blood#L36" target="_blank" rel="noopener" title="mcp.LineFramer on GitHub">pkg/mcp/frame.blood ↗</a></div>

```blood sig
pub struct mcp.LineFramer { buf: std.bytes.Bytes, .. }
```

Bounded `\n`-delimited line framer.

Strips one trailing `\r`, skips blank lines (empty or spaces/tabs only), and discards
lines longer than `max_line_bytes` in O(1) memory until the next `\n` or EOF.

<div class="ref-members" id="of-mcp-LineFramer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-LineFramer-feed" data-of="mcp.LineFramer"><a class="ref-name" href="#mcp-LineFramer-feed">mcp.LineFramer.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/frame.blood#L65" target="_blank" rel="noopener" title="mcp.LineFramer.feed on GitHub">pkg/mcp/frame.blood ↗</a></div>

```blood sig
pub fn mcp.LineFramer.feed(mut f: LineFramer, chunk: [u8], mut out: std.bytes.Bytes) -> LineFramer.Step
```

Feeds `chunk` into `f`, returning on the first completed non-blank or overlong line.

<div class="ref-item" id="mcp-LineFramer-finish_into" data-of="mcp.LineFramer"><a class="ref-name" href="#mcp-LineFramer-finish_into">mcp.LineFramer.finish_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/frame.blood#L138" target="_blank" rel="noopener" title="mcp.LineFramer.finish_into on GitHub">pkg/mcp/frame.blood ↗</a></div>

```blood sig
pub fn mcp.LineFramer.finish_into(mut f: LineFramer, mut out: std.bytes.Bytes) -> LineFramer.End
```

Flushes any buffered trailing line at EOF and resets `f` to `Reading`.

<div class="ref-item" id="mcp-LineFramer-is_discarding" data-of="mcp.LineFramer"><a class="ref-name" href="#mcp-LineFramer-is_discarding">mcp.LineFramer.is_discarding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/frame.blood#L60" target="_blank" rel="noopener" title="mcp.LineFramer.is_discarding on GitHub">pkg/mcp/frame.blood ↗</a></div>

```blood sig
pub fn mcp.LineFramer.is_discarding(f: LineFramer) -> bool
```

Reports whether `f` is currently discarding an overlong line while waiting for `\n` or EOF.

<div class="ref-item" id="mcp-LineFramer-max_line_bytes" data-of="mcp.LineFramer"><a class="ref-name" href="#mcp-LineFramer-max_line_bytes">mcp.LineFramer.max_line_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/frame.blood#L55" target="_blank" rel="noopener" title="mcp.LineFramer.max_line_bytes on GitHub">pkg/mcp/frame.blood ↗</a></div>

```blood sig
pub fn mcp.LineFramer.max_line_bytes(f: LineFramer) -> u64
```

Returns the configured maximum line length in bytes (excluding trailing `\r\n` or `\n`).

<div class="ref-item" id="mcp-LineFramer-new" data-of="mcp.LineFramer"><a class="ref-name" href="#mcp-LineFramer-new">mcp.LineFramer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/frame.blood#L43" target="_blank" rel="noopener" title="mcp.LineFramer.new on GitHub">pkg/mcp/frame.blood ↗</a></div>

```blood sig
pub fn mcp.LineFramer.new(max_line_bytes: u64) -> LineFramer fails { Error }
```

Creates a `LineFramer` rejecting lines longer than `max_line_bytes` (must be greater than 0).

</div>

<div class="ref-item" id="mcp-ListenRequest"><a class="ref-name" href="#mcp-ListenRequest">mcp.ListenRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L53" target="_blank" rel="noopener" title="mcp.ListenRequest on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub struct mcp.ListenRequest { id: CallId, notifications: SubscriptionFilter, meta: RequestMetadata }
```

Parsed `2026-07-28` `subscriptions/listen` request yielded from `parse_listen_request`.

<div class="ref-item" id="mcp-ListRequest"><a class="ref-name" href="#mcp-ListRequest">mcp.ListRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L107" target="_blank" rel="noopener" title="mcp.ListRequest on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub struct mcp.ListRequest { id: CallId, cursor: std.Option<str>, meta: RequestMetadata }
```

Inbound dynamic `resources/list` or `prompts/list` request yielded by `Session.feed`.

<div class="ref-item" id="mcp-oauth-AuthChallenge"><a class="ref-name" href="#mcp-oauth-AuthChallenge">mcp.oauth.AuthChallenge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/challenge.blood#L31" target="_blank" rel="noopener" title="mcp.oauth.AuthChallenge on GitHub">pkg/mcp/oauth/challenge.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.AuthChallenge { kind: mcp.oauth.AuthChallenge.Kind, bearer: std.Option<BearerChallenge> }
```

Classified MCP authorization challenge extracted from an HTTP response.

<div class="ref-item" id="mcp-oauth-AuthorizationRequest"><a class="ref-name" href="#mcp-oauth-AuthorizationRequest">mcp.oauth.AuthorizationRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/flow.blood#L88" target="_blank" rel="noopener" title="mcp.oauth.AuthorizationRequest on GitHub">pkg/mcp/oauth/flow.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.AuthorizationRequest { authorization_endpoint: str, client_id: str, redirect_uri: str, code_challenge: str, state: str, resource: str, scope: std.Option<str> }
```

Parameters for `build_authorization_url`. `std.Show` redacts `state`.

<div class="ref-item" id="mcp-oauth-AuthServerMetadata"><a class="ref-name" href="#mcp-oauth-AuthServerMetadata">mcp.oauth.AuthServerMetadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/discovery.blood#L15" target="_blank" rel="noopener" title="mcp.oauth.AuthServerMetadata on GitHub">pkg/mcp/oauth/discovery.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.AuthServerMetadata { issuer: str, authorization_endpoint: str, token_endpoint: str, registration_endpoint: std.Option<str>, code_challenge_methods_supported: std.Vec<str>, client_id_metadata_document_supported: bool, authorization_response_iss_parameter_supported: bool, scopes_supported: std.Option<std.Vec<str>>, token_endpoint_auth_methods_supported: std.Option<std.Vec<str>> }
```

Validated OAuth 2.0 Authorization Server Metadata (RFC 8414 / OIDC Discovery 1.0).

<div class="ref-item" id="mcp-oauth-BearerChallenge"><a class="ref-name" href="#mcp-oauth-BearerChallenge">mcp.oauth.BearerChallenge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/challenge.blood#L11" target="_blank" rel="noopener" title="mcp.oauth.BearerChallenge on GitHub">pkg/mcp/oauth/challenge.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.BearerChallenge { realm: std.Option<str>, resource_metadata: std.Option<str>, scope: std.Option<str>, error: std.Option<str>, error_description: std.Option<str>, error_uri: std.Option<str> }
```

Parsed parameters of one `WWW-Authenticate: Bearer ...` challenge.

<div class="ref-item" id="mcp-oauth-CallbackError"><a class="ref-name" href="#mcp-oauth-CallbackError">mcp.oauth.CallbackError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/flow.blood#L167" target="_blank" rel="noopener" title="mcp.oauth.CallbackError on GitHub">pkg/mcp/oauth/flow.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.CallbackError { error: str, error_description: std.Option<str>, error_uri: std.Option<str> }
```

OAuth 2.1 authorization error parameters returned on a verified callback.

<div class="ref-item" id="mcp-oauth-CimdDocument"><a class="ref-name" href="#mcp-oauth-CimdDocument">mcp.oauth.CimdDocument</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/registration.blood#L206" target="_blank" rel="noopener" title="mcp.oauth.CimdDocument on GitHub">pkg/mcp/oauth/registration.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.CimdDocument { client_id: str, client_name: str, redirect_uris: std.Vec<str>, client_uri: std.Option<str>, logo_uri: std.Option<str>, scope: std.Option<str>, application_type: ApplicationType, grant_types: std.Vec<str>, response_types: std.Vec<str>, token_endpoint_auth_method: str, jwks_uri: std.Option<str> }
```

Client ID Metadata Document fields (CIMD `draft-03` / MCP `2026-07-28`).

<div class="ref-item" id="mcp-oauth-ClientConfig"><a class="ref-name" href="#mcp-oauth-ClientConfig">mcp.oauth.ClientConfig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/registration.blood#L73" target="_blank" rel="noopener" title="mcp.oauth.ClientConfig on GitHub">pkg/mcp/oauth/registration.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.ClientConfig { pre_registered: std.Option<ClientCredentials>, cimd_url: std.Option<str>, allow_dcr: bool }
```

Caller-supplied client registration options for `select_client_registration`.

<div class="ref-item" id="mcp-oauth-ClientCredentials"><a class="ref-name" href="#mcp-oauth-ClientCredentials">mcp.oauth.ClientCredentials</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/registration.blood#L53" target="_blank" rel="noopener" title="mcp.oauth.ClientCredentials on GitHub">pkg/mcp/oauth/registration.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.ClientCredentials { client_id: str, client_secret: std.Option<str>, auth_method: TokenAuthMethod }
```

Client identifier and optional secret. `std.Show` redacts `client_secret`.

<div class="ref-item" id="mcp-oauth-CodeExchangeRequest"><a class="ref-name" href="#mcp-oauth-CodeExchangeRequest">mcp.oauth.CodeExchangeRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/token.blood#L10" target="_blank" rel="noopener" title="mcp.oauth.CodeExchangeRequest on GitHub">pkg/mcp/oauth/token.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.CodeExchangeRequest { code: str, redirect_uri: str, code_verifier: str, resource: str, client: ClientCredentials }
```

Authorization-code exchange request parameters. `std.Show` redacts `code`, `code_verifier`,
and `client.client_secret`.

<div class="ref-item" id="mcp-oauth-DcrRequest"><a class="ref-name" href="#mcp-oauth-DcrRequest">mcp.oauth.DcrRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/registration.blood#L276" target="_blank" rel="noopener" title="mcp.oauth.DcrRequest on GitHub">pkg/mcp/oauth/registration.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.DcrRequest { client_name: str, redirect_uris: std.Vec<str>, application_type: ApplicationType, grant_types: std.Vec<str>, response_types: std.Vec<str>, token_endpoint_auth_method: TokenAuthMethod, scope: std.Option<str>, client_uri: std.Option<str> }
```

RFC 7591 Dynamic Client Registration request metadata.

<div class="ref-item" id="mcp-oauth-DcrResponse"><a class="ref-name" href="#mcp-oauth-DcrResponse">mcp.oauth.DcrResponse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/registration.blood#L319" target="_blank" rel="noopener" title="mcp.oauth.DcrResponse on GitHub">pkg/mcp/oauth/registration.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.DcrResponse { client_id: str, client_secret: std.Option<str>, client_id_issued_at: std.Option<i64>, client_secret_expires_at: std.Option<i64>, token_endpoint_auth_method: std.Option<str>, redirect_uris: std.Option<std.Vec<str>> }
```

Parsed RFC 7591 Dynamic Client Registration response. `std.Show` redacts `client_secret`.

<div class="ref-item" id="mcp-oauth-Error"><a class="ref-name" href="#mcp-oauth-Error">mcp.oauth.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/error.blood#L27" target="_blank" rel="noopener" title="mcp.oauth.Error on GitHub">pkg/mcp/oauth/error.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.Error { kind: mcp.oauth.Error.Kind, message: str }
```

Error raised by `mcp.oauth` parsing, validation, and encoding helpers.

<div class="ref-item" id="mcp-oauth-MetadataCandidate"><a class="ref-name" href="#mcp-oauth-MetadataCandidate">mcp.oauth.MetadataCandidate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/discovery.blood#L62" target="_blank" rel="noopener" title="mcp.oauth.MetadataCandidate on GitHub">pkg/mcp/oauth/discovery.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.MetadataCandidate { url: str, expected_resource: str }
```

One RFC 9728 Protected Resource Metadata discovery URL paired with the `resource` identifier it
must match under RFC 9728 Section 3.3.

- `url: str`: Well-known metadata URL to fetch.
- `expected_resource: str`: Canonical `resource` URI to pass as `expected_resource` to `parse_protected_resource_metadata`.

<div class="ref-item" id="mcp-oauth-Pkce"><a class="ref-name" href="#mcp-oauth-Pkce">mcp.oauth.Pkce</a><a class="ref-of" href="#of-mcp-oauth-Pkce">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/flow.blood#L7" target="_blank" rel="noopener" title="mcp.oauth.Pkce on GitHub">pkg/mcp/oauth/flow.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.Pkce { verifier: str, challenge: str, method: str }
```

PKCE `S256` verifier and challenge pair. `std.Show` redacts `verifier`.

<div class="ref-members" id="of-mcp-oauth-Pkce">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-oauth-Pkce-from_entropy" data-of="mcp.oauth.Pkce"><a class="ref-name" href="#mcp-oauth-Pkce-from_entropy">mcp.oauth.Pkce.from_entropy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/flow.blood#L25" target="_blank" rel="noopener" title="mcp.oauth.Pkce.from_entropy on GitHub">pkg/mcp/oauth/flow.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.Pkce.from_entropy(entropy: [u8; 32]) -> Pkce
```

Derives a 43-character base64url-no-pad PKCE `verifier` and its `S256` `challenge` from 32
caller-supplied random bytes (RFC 7636).

</div>

<div class="ref-item" id="mcp-oauth-ProtectedResourceMetadata"><a class="ref-name" href="#mcp-oauth-ProtectedResourceMetadata">mcp.oauth.ProtectedResourceMetadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/discovery.blood#L7" target="_blank" rel="noopener" title="mcp.oauth.ProtectedResourceMetadata on GitHub">pkg/mcp/oauth/discovery.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.ProtectedResourceMetadata { resource: str, authorization_servers: std.Vec<str>, scopes_supported: std.Option<std.Vec<str>> }
```

Validated OAuth 2.0 Protected Resource Metadata (RFC 9728).

<div class="ref-item" id="mcp-oauth-RefreshRequest"><a class="ref-name" href="#mcp-oauth-RefreshRequest">mcp.oauth.RefreshRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/token.blood#L33" target="_blank" rel="noopener" title="mcp.oauth.RefreshRequest on GitHub">pkg/mcp/oauth/token.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.RefreshRequest { refresh_token: str, resource: str, client: ClientCredentials, scope: std.Option<str> }
```

Refresh-token grant request parameters. `std.Show` redacts `refresh_token` and
`client.client_secret`.

<div class="ref-item" id="mcp-oauth-TokenKey"><a class="ref-name" href="#mcp-oauth-TokenKey">mcp.oauth.TokenKey</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/token.blood#L78" target="_blank" rel="noopener" title="mcp.oauth.TokenKey on GitHub">pkg/mcp/oauth/token.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.TokenKey { issuer: str, resource: str }
```

Issuer-keyed token storage key preventing cross-issuer token reuse.

<div class="ref-item" id="mcp-oauth-TokenPolicy"><a class="ref-name" href="#mcp-oauth-TokenPolicy">mcp.oauth.TokenPolicy</a><a class="ref-of" href="#of-mcp-oauth-TokenPolicy">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/token.blood#L85" target="_blank" rel="noopener" title="mcp.oauth.TokenPolicy on GitHub">pkg/mcp/oauth/token.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.TokenPolicy { refresh_ahead: std.time.Duration }
```

Token freshness policy for `token_action`.

- `refresh_ahead: std.time.Duration`: Lead time before `expires_at_secs` at which a token with a `refresh_token` is refreshed.

<div class="ref-members" id="of-mcp-oauth-TokenPolicy">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-oauth-TokenPolicy-validate" data-of="mcp.oauth.TokenPolicy"><a class="ref-name" href="#mcp-oauth-TokenPolicy-validate">mcp.oauth.TokenPolicy.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/token.blood#L91" target="_blank" rel="noopener" title="mcp.oauth.TokenPolicy.validate on GitHub">pkg/mcp/oauth/token.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.TokenPolicy.validate(p: TokenPolicy) fails { Error }
```

Validates that `refresh_ahead` is non-negative.

</div>

<div class="ref-item" id="mcp-oauth-TokenSet"><a class="ref-name" href="#mcp-oauth-TokenSet">mcp.oauth.TokenSet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/token.blood#L54" target="_blank" rel="noopener" title="mcp.oauth.TokenSet on GitHub">pkg/mcp/oauth/token.blood ↗</a></div>

```blood sig
pub struct mcp.oauth.TokenSet { access_token: str, token_type: str, expires_at_secs: std.Option<i64>, refresh_token: std.Option<str>, scope: std.Option<str> }
```

Parsed OAuth 2.1 Bearer token response. `std.Show` redacts `access_token` and `refresh_token`.

<div class="ref-item" id="mcp-Outbound"><a class="ref-name" href="#mcp-Outbound">mcp.Outbound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L162" target="_blank" rel="noopener" title="mcp.Outbound on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub struct mcp.Outbound { kind: mcp.Outbound.Kind, bytes: std.bytes.Bytes }
```

One complete, compact, newline-free outbound JSON-RPC message.

<div class="ref-item" id="mcp-Page"><a class="ref-name" href="#mcp-Page">mcp.Page</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L242" target="_blank" rel="noopener" title="mcp.Page on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Page<T> { items: std.Vec<T>, next_cursor: std.Option<str> }
```

One cursor-paginated page of resources or prompts.

<div class="ref-item" id="mcp-process-Child"><a class="ref-name" href="#mcp-process-Child">mcp.process.Child</a><a class="ref-of" href="#of-mcp-process-Child">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/process/process.blood#L145" target="_blank" rel="noopener" title="mcp.process.Child on GitHub">pkg/mcp/process/process.blood ↗</a></div>

```blood sig
pub struct mcp.process.Child
```

Drives an `mcp.client.Client` against a spawned subprocess over newline-delimited JSON-RPC.

Structurally linear via the wrapped `std.sys.IoChild`: every `Child` must be consumed by
`Child.close` or `Child.abort` so no pipes, `SIGPIPE` guards, or child processes leak. Never
writes to the host process's stdout or stderr.

<div class="ref-members" id="of-mcp-process-Child">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-process-Child-abort" data-of="mcp.process.Child"><a class="ref-name" href="#mcp-process-Child-abort">mcp.process.Child.abort</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/process/process.blood#L376" target="_blank" rel="noopener" title="mcp.process.Child.abort on GitHub">pkg/mcp/process/process.blood ↗</a></div>

```blood sig
pub fn mcp.process.Child.abort(move c: Child) needs { std.sys.Process }
```

Immediately closes all pipes, terminates the child's process group, and reaps it without
touching a `Client`.

<div class="ref-item" id="mcp-process-Child-close" data-of="mcp.process.Child"><a class="ref-name" href="#mcp-process-Child-close">mcp.process.Child.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/process/process.blood#L327" target="_blank" rel="noopener" title="mcp.process.Child.close on GitHub">pkg/mcp/process/process.blood ↗</a></div>

```blood sig
pub fn mcp.process.Child.close(move c: Child, mut client: mcp.client.Client) -> Vec<mcp.client.Event> needs { std.sys.Process }
```

Closes child stdin, waits up to `config.close_grace` for exit, drains remaining stderr, aborts
the process group if still running (or cleans up the reaped handle), closes `client`, and
returns any buffered and newly failed-call events in order.

<div class="ref-item" id="mcp-process-Child-flush" data-of="mcp.process.Child"><a class="ref-name" href="#mcp-process-Child-flush">mcp.process.Child.flush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/process/process.blood#L224" target="_blank" rel="noopener" title="mcp.process.Child.flush on GitHub">pkg/mcp/process/process.blood ↗</a></div>

```blood sig
pub fn mcp.process.Child.flush(mut c: Child, mut client: mcp.client.Client) -> bool needs { std.sys.Process } fails { mcp.client.Error }
```

Flushes all queued outbound frames from `client` to the child's stdin, each terminated by `\n`.

Scans every drained frame for embedded `\r` or `\n` before writing; any match fails with
`mcp.client.Error.Kind.InvalidMessage` without writing to the pipe. On a broken pipe or other
write error, closes `client` with the exit reason and captured `stderr_tail` (never replaying a
potentially partial frame from byte 0), marks frames not yet passed to `write_all` as
`Execution.NotStarted`, and buffers the resulting failed-call events for `Child.next` (or
`Child.close`). Returns `false` on broken pipe and fails on other write errors.

Writing a frame larger than the OS pipe buffer (typically ~64 KiB) to a child that stops reading
`stdin` can block because `std.sys.IoChild` provides no timed write.

<div class="ref-item" id="mcp-process-Child-next" data-of="mcp.process.Child"><a class="ref-name" href="#mcp-process-Child-next">mcp.process.Child.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/process/process.blood#L291" target="_blank" rel="noopener" title="mcp.process.Child.next on GitHub">pkg/mcp/process/process.blood ↗</a></div>

```blood sig
pub fn mcp.process.Child.next(mut c: Child, mut client: mcp.client.Client, timeout: Option<std.time.Duration> = .None) -> Step needs { std.sys.Process, std.sys.Clock } fails { mcp.client.Error }
```

Flushes queued outbound frames, then reads and feeds child stdout until the next
`mcp.client.Event`, timeout, EOF, or observed leader exit (after one non-blocking tail poll).

Uses `config.read_timeout` when `timeout` is `.None`. Drains stderr non-blockingly on every
`config.read_slice` step so a chatty server cannot grow `IoChild`'s internal stderr buffer up to
`std.sys.MAX_CAPTURE_BYTES`. An inbound line longer than `client.max_message_bytes()` (even
before a trailing `\n`) immediately aborts the child and fails all pending calls with
`mcp.client.Error.Kind.LimitExceeded`. Completed timed-out `read_slice` waits are also debited
against the deadline so idle children still return `Step.Timeout` under `Clock.Fixed` or
`Clock.Test`; provide `std.sys.Clock.Live` for accurate deadlines when a child continuously
emits bytes without timing out a slice.

`timeout` bounds stdout reads, not a stalled `stdin` write: writing a frame larger than the OS
pipe buffer (typically ~64 KiB) to a child that stops reading `stdin` can block because
`std.sys.IoChild` provides no timed write.

<div class="ref-item" id="mcp-process-Child-pid" data-of="mcp.process.Child"><a class="ref-name" href="#mcp-process-Child-pid">mcp.process.Child.pid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/process/process.blood#L201" target="_blank" rel="noopener" title="mcp.process.Child.pid on GitHub">pkg/mcp/process/process.blood ↗</a></div>

```blood sig
pub fn mcp.process.Child.pid(c: Child) -> u32
```

Returns the OS process ID of the child while running, or `0` once reaped or aborted.

<div class="ref-item" id="mcp-process-Child-spawn" data-of="mcp.process.Child"><a class="ref-name" href="#mcp-process-Child-spawn">mcp.process.Child.spawn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/process/process.blood#L173" target="_blank" rel="noopener" title="mcp.process.Child.spawn on GitHub">pkg/mcp/process/process.blood ↗</a></div>

```blood sig
pub fn mcp.process.Child.spawn(cmd: std.sys.Command, config: Config = Config {}) -> Child needs { std.sys.Process } fails { mcp.client.Error }
```

Spawns `cmd` with piped stdin, stdout, and stderr using `std.sys.SpawnOptions.piped()`.

`cmd.env` is passed straight through to `std.sys.spawn_io`: `.None` inherits the parent
environment, `.Some([])` runs with an empty environment, and `.Some([...])` replaces it.
Validates `config` and rejects empty `cmd.program` or `cmd.timeout_ns != 0` with
`Error.Kind.InvalidConfig` before spawning; use `Config.startup_timeout`, `Config.read_timeout`,
or `Child.next`'s `timeout` instead, because `std.sys.IoChild` returns immediate `TimedOut` once
`cmd.timeout_ns` expires. `IoKind.Invalid` from `std.sys.spawn_io` (such as embedded NULs or
malformed `cmd.env` entries) also maps to non-transient `Error.Kind.InvalidConfig`; other spawn
I/O errors (including `.NotFound` and `.Denied`) map to `Error.Kind.Transport` with
`Execution.NotStarted`.

<div class="ref-item" id="mcp-process-Child-stderr_tail" data-of="mcp.process.Child"><a class="ref-name" href="#mcp-process-Child-stderr_tail">mcp.process.Child.stderr_tail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/process/process.blood#L209" target="_blank" rel="noopener" title="mcp.process.Child.stderr_tail on GitHub">pkg/mcp/process/process.blood ↗</a></div>

```blood sig
pub fn mcp.process.Child.stderr_tail(c: Child) -> Option<str>
```

Returns the bounded, UTF-8-safe tail of captured child stderr, or `.None` when empty.

</div>

<div class="ref-item" id="mcp-process-Config"><a class="ref-name" href="#mcp-process-Config">mcp.process.Config</a><a class="ref-of" href="#of-mcp-process-Config">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/process/process.blood#L9" target="_blank" rel="noopener" title="mcp.process.Config on GitHub">pkg/mcp/process/process.blood ↗</a></div>

```blood sig
pub struct mcp.process.Config { startup_timeout: std.time.Duration, probe_timeout: std.time.Duration, read_timeout: std.time.Duration, close_grace: std.time.Duration, max_stderr_bytes: u64, read_slice: std.time.Duration }
```

Configuration for `Child` and `connect`.

The maximum inbound line length is read from `client.max_message_bytes()` so framing and
protocol validation share one source of truth.

- `startup_timeout: std.time.Duration`: Total deadline for `connect`, including at most one legacy restart after an `Auto` probe. Must be greater than 0.
- `probe_timeout: std.time.Duration`: Maximum wait for an `Auto` `server/discover` probe before falling back to legacy `initialize`. Capped at `startup_timeout / 3` by `Config.effective_probe_timeout`.
- `read_timeout: std.time.Duration`: Default timeout used by `Child.next` when `timeout` is `.None`.
- `close_grace: std.time.Duration`: Grace period after closing child stdin before `Child.close` aborts the process group.
- `max_stderr_bytes: u64`: Maximum bytes kept in the rolling UTF-8-safe stderr tail (`0` disables capture).
- `read_slice: std.time.Duration`: Maximum single stdout poll slice before draining stderr into the bounded tail. Must be greater than 0.

<div class="ref-members" id="of-mcp-process-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-process-Config-effective_probe_timeout" data-of="mcp.process.Config"><a class="ref-name" href="#mcp-process-Config-effective_probe_timeout">mcp.process.Config.effective_probe_timeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/process/process.blood#L49" target="_blank" rel="noopener" title="mcp.process.Config.effective_probe_timeout on GitHub">pkg/mcp/process/process.blood ↗</a></div>

```blood sig
pub fn mcp.process.Config.effective_probe_timeout(c: Config) -> std.time.Duration
```

Returns the effective `Auto` probe timeout: `min(probe_timeout, startup_timeout / 3)`, clamped
at zero if either duration is negative.

<div class="ref-item" id="mcp-process-Config-validate" data-of="mcp.process.Config"><a class="ref-name" href="#mcp-process-Config-validate">mcp.process.Config.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/process/process.blood#L29" target="_blank" rel="noopener" title="mcp.process.Config.validate on GitHub">pkg/mcp/process/process.blood ↗</a></div>

```blood sig
pub fn mcp.process.Config.validate(c: Config) fails { mcp.client.Error }
```

Validates `c`, failing with `mcp.client.Error.Kind.InvalidConfig` on negative durations or a
non-positive `startup_timeout` or `read_slice`.

</div>

<div class="ref-item" id="mcp-Progress"><a class="ref-name" href="#mcp-Progress">mcp.Progress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L304" target="_blank" rel="noopener" title="mcp.Progress on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Progress { progress: f64, total: std.Option<f64>, message: std.Option<str> }
```

Payload for an outbound `notifications/progress` message.

The correlation token is taken from the pending request's stored `_meta.progressToken`.

<div class="ref-item" id="mcp-Prompt"><a class="ref-name" href="#mcp-Prompt">mcp.Prompt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L216" target="_blank" rel="noopener" title="mcp.Prompt on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Prompt { name: str, title: std.Option<str>, description: std.Option<str>, arguments: std.Vec<mcp.Prompt.Argument> }
```

Metadata for a named MCP prompt template.

<div class="ref-item" id="mcp-Prompt-Argument"><a class="ref-name" href="#mcp-Prompt-Argument">mcp.Prompt.Argument</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L206" target="_blank" rel="noopener" title="mcp.Prompt.Argument on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Prompt.Argument { name: str, description: std.Option<str>, required: std.Option<bool> }
```

One declared argument of a `Prompt`.

<div class="ref-item" id="mcp-Prompt-Get"><a class="ref-name" href="#mcp-Prompt-Get">mcp.Prompt.Get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L119" target="_blank" rel="noopener" title="mcp.Prompt.Get on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub struct mcp.Prompt.Get { id: mcp.CallId, name: str, arguments: std.Vec<(str, str)>, meta: mcp.RequestMetadata, input: std.Option<mcp.InputContinuation> }
```

Inbound `prompts/get` request yielded by `Session.feed`.

Arguments are stored as `Vec<(str, str)>` rather than an unseeded `std.Map` to avoid
hash-collision DoS on untrusted client keys without requiring `Random`. Duplicate keys
(including escaped equivalents) keep the last value in first-seen key order, matching
`std.json.DocNode.get` and `std.json.Value.get_view`.

- `input: std.Option<mcp.InputContinuation>`: Optional `2026-07-28` multi-round-trip `inputResponses` / `requestState` from `params`.

<div class="ref-item" id="mcp-Prompt-Message"><a class="ref-name" href="#mcp-Prompt-Message">mcp.Prompt.Message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L228" target="_blank" rel="noopener" title="mcp.Prompt.Message on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Prompt.Message { role: mcp.Role, content: mcp.Content }
```

One message returned by `prompts/get`.

<div class="ref-item" id="mcp-Prompt-Result"><a class="ref-name" href="#mcp-Prompt-Result">mcp.Prompt.Result</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L235" target="_blank" rel="noopener" title="mcp.Prompt.Result on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Prompt.Result { description: std.Option<str>, messages: std.Vec<Message> }
```

Result returned by `prompts/get`.

<div class="ref-item" id="mcp-RawRequest"><a class="ref-name" href="#mcp-RawRequest">mcp.RawRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L131" target="_blank" rel="noopener" title="mcp.RawRequest on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub struct mcp.RawRequest { id: CallId, method: str, params: std.Option<JsonObject>, meta: RequestMetadata }
```

Inbound request with no built-in `Session` handler, yielded when
`Session.Config.unhandled_requests` is `.Forward`. Answer with `Session.reply_raw` or
`Session.reply_error`.

- `params: std.Option<JsonObject>`: Compact `params` object when present on the request.

<div class="ref-item" id="mcp-RequestMetadata"><a class="ref-name" href="#mcp-RequestMetadata">mcp.RequestMetadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L344" target="_blank" rel="noopener" title="mcp.RequestMetadata on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.RequestMetadata { progress_token: std.Option<mcp.Progress.Token>, protocol_version: std.Option<Version>, client_info: std.Option<Implementation>, log_level: std.Option<LogLevel>, client_capabilities: std.Option<JsonObject>, raw: std.Option<JsonObject> }
```

Request-level `_meta` fields extracted by `Session`.

- `client_capabilities: std.Option<JsonObject>`: Compact `params._meta["io.modelcontextprotocol/clientCapabilities"]` on `2026-07-28` requests; `.None` on handshake-era requests.
- `raw: std.Option<JsonObject>`: Verbatim compact `params._meta` object when present on the request (both eras).

<div class="ref-item" id="mcp-Resource"><a class="ref-name" href="#mcp-Resource">mcp.Resource</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L162" target="_blank" rel="noopener" title="mcp.Resource on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Resource { uri: str, name: str, title: std.Option<str>, description: std.Option<str>, mime_type: std.Option<str>, size: std.Option<u64> }
```

Metadata for a readable MCP resource.

<div class="ref-item" id="mcp-Resource-Read"><a class="ref-name" href="#mcp-Resource-Read">mcp.Resource.Read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L98" target="_blank" rel="noopener" title="mcp.Resource.Read on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub struct mcp.Resource.Read { id: mcp.CallId, uri: str, meta: mcp.RequestMetadata, input: std.Option<mcp.InputContinuation> }
```

Inbound `resources/read` request yielded by `Session.feed`.

- `input: std.Option<mcp.InputContinuation>`: Optional `2026-07-28` multi-round-trip `inputResponses` / `requestState` from `params`.

<div class="ref-item" id="mcp-Resource-Template"><a class="ref-name" href="#mcp-Resource-Template">mcp.Resource.Template</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L178" target="_blank" rel="noopener" title="mcp.Resource.Template on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Resource.Template { uri_template: str, name: str, title: std.Option<str>, description: std.Option<str>, mime_type: std.Option<str> }
```

URI template describing a family of readable MCP resources.

<div class="ref-item" id="mcp-Schema"><a class="ref-name" href="#mcp-Schema">mcp.Schema</a><a class="ref-of" href="#of-mcp-Schema">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L155" target="_blank" rel="noopener" title="mcp.Schema on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub struct mcp.Schema
```

A validated, compact JSON Schema object whose top-level `"type"` is `"object"`.

Validates strict JSON syntax (UTF-8, no lone surrogates) and top-level `"type": "object"` only.
Callers own full JSON Schema dialect validation, input validation, and output conformance.

<div class="ref-members" id="of-mcp-Schema">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Schema-as_bytes" data-of="mcp.Schema"><a class="ref-name" href="#mcp-Schema-as_bytes">mcp.Schema.as_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L196" target="_blank" rel="noopener" title="mcp.Schema.as_bytes on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.Schema.as_bytes(s: Schema) -> [u8] from { s }
```

Borrows the compact UTF-8 JSON bytes of `s`.

<div class="ref-item" id="mcp-Schema-as_str" data-of="mcp.Schema"><a class="ref-name" href="#mcp-Schema-as_str">mcp.Schema.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L201" target="_blank" rel="noopener" title="mcp.Schema.as_str on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.Schema.as_str(s: Schema) -> view str from { s }
```

Borrows the compact JSON text of `s`.

<div class="ref-item" id="mcp-Schema-empty_object" data-of="mcp.Schema"><a class="ref-name" href="#mcp-Schema-empty_object">mcp.Schema.empty_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L160" target="_blank" rel="noopener" title="mcp.Schema.empty_object on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.Schema.empty_object() -> Schema
```

Returns the minimal object schema `{"type":"object"}`.

<div class="ref-item" id="mcp-Schema-from_value" data-of="mcp.Schema"><a class="ref-name" href="#mcp-Schema-from_value">mcp.Schema.from_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L178" target="_blank" rel="noopener" title="mcp.Schema.from_value on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.Schema.from_value(value: std.json.Value) -> Schema fails { Error }
```

Converts a `std.json.Value` into a validated, compact object `Schema`.

<div class="ref-item" id="mcp-Schema-into_object" data-of="mcp.Schema"><a class="ref-name" href="#mcp-Schema-into_object">mcp.Schema.into_object</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L206" target="_blank" rel="noopener" title="mcp.Schema.into_object on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.Schema.into_object(move s: Schema) -> JsonObject
```

Widens `s` into a `JsonObject` without re-validating or copying.

<div class="ref-item" id="mcp-Schema-parse" data-of="mcp.Schema"><a class="ref-name" href="#mcp-Schema-parse">mcp.Schema.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood#L166" target="_blank" rel="noopener" title="mcp.Schema.parse on GitHub">pkg/mcp/schema.blood ↗</a></div>

```blood sig
pub fn mcp.Schema.parse(raw: str) -> Schema fails { Error }
```

Parses, validates, and compacts `raw` as a JSON Schema with top-level `"type": "object"`,
preserving exact number lexemes.

</div>

<div class="ref-item" id="mcp-Session"><a class="ref-name" href="#mcp-Session">mcp.Session</a><a class="ref-of" href="#of-mcp-Session">31 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L247" target="_blank" rel="noopener" title="mcp.Session on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub struct mcp.Session
```

Pure, sans-I/O MCP server session.

Answers protocol-level requests (`server/discover`, `initialize`, `ping`, cached `*/list`,
`logging/setLevel`) directly into its outbound queue and yields typed `Event` values for
application handlers.

<div class="ref-members" id="of-mcp-Session">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Session-ack_subscription" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-ack_subscription">mcp.Session.ack_subscription</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L587" target="_blank" rel="noopener" title="mcp.Session.ack_subscription on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.Session.ack_subscription(mut s: Session, call: CallId, honored: SubscriptionFilter) -> bool fails { Error }
```

Queues the initial `notifications/subscriptions/acknowledged` notification on an active
`subscriptions/listen` `call` with the `honored` subset of the client's filter.

Per `2026-07-28`, servers must send this before any other notification on the same subscription.

<div class="ref-item" id="mcp-Session-cancel" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-cancel">mcp.Session.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L590" target="_blank" rel="noopener" title="mcp.Session.cancel on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.cancel(mut s: Session, id: CallId) -> bool
```

Cancels an active in-flight call locally (for example when a transport stream disconnects),
freeing its `max_in_flight` slot and recording it so a later `reply_*` returns `.Cancelled`.
Returns `true` if `id` was still in flight.

<div class="ref-item" id="mcp-Session-close_subscription" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-close_subscription">mcp.Session.close_subscription</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L637" target="_blank" rel="noopener" title="mcp.Session.close_subscription on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.Session.close_subscription(mut s: Session, call: CallId) -> ReplyStatus
```

Gracefully closes an active `subscriptions/listen` `call` by replying with
`SubscriptionsListenResult` (`resultType: "complete"` and
`_meta["io.modelcontextprotocol/subscriptionId"]` set to `call`'s opening JSON-RPC request ID,
merged with `Session`'s `io.modelcontextprotocol/serverInfo`).

<div class="ref-item" id="mcp-Session-feed" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-feed">mcp.Session.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L329" target="_blank" rel="noopener" title="mcp.Session.feed on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.feed(mut s: Session, message: [u8]) -> Option<Event>
```

Feeds one complete inbound JSON-RPC message (without framing delimiters) into `s`.

<div class="ref-item" id="mcp-Session-has_outbound" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-has_outbound">mcp.Session.has_outbound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L814" target="_blank" rel="noopener" title="mcp.Session.has_outbound on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.has_outbound(s: Session) -> bool
```

Reports whether `s` has queued outbound messages waiting to be drained.

<div class="ref-item" id="mcp-Session-in_flight_len" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-in_flight_len">mcp.Session.in_flight_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L319" target="_blank" rel="noopener" title="mcp.Session.in_flight_len on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.in_flight_len(s: Session) -> u64
```

Returns the number of currently pending, unreplied application requests.

<div class="ref-item" id="mcp-Session-log" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-log">mcp.Session.log</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L731" target="_blank" rel="noopener" title="mcp.Session.log on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.log<T: std.Json>(mut s: Session, level: LogLevel, logger: Option<str>, data: T) -> bool
```

Queues `notifications/message` when `s` is `Ready`, logging is enabled, and `level` meets the
active threshold. Returns `false` when suppressed or when `data` fails strict JSON compaction.

<div class="ref-item" id="mcp-Session-log_call" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-log_call">mcp.Session.log_call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L755" target="_blank" rel="noopener" title="mcp.Session.log_call on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.log_call<T: std.Json>(mut s: Session, call: CallId, level: LogLevel, logger: Option<str>, data: T) -> bool
```

Queues `notifications/message` scoped to an active in-flight `call`.

For modern (`2026-07-28`) calls, logging must be enabled in `Session.Config` and the request
must include `_meta["io.modelcontextprotocol/logLevel"]`; `s.phase()` is not checked. For legacy
handshake calls, `s` must be `Ready` with logging negotiated at `initialize`, using the
session's active `log_level`. Returns `false` when suppressed, when `call` is not in flight, or
when `data` fails strict JSON compaction.

<div class="ref-item" id="mcp-Session-log_level" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-log_level">mcp.Session.log_level</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L324" target="_blank" rel="noopener" title="mcp.Session.log_level on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.log_level(s: Session) -> Option<LogLevel>
```

Returns the active minimum log level, or `.None` when logging is disabled.

<div class="ref-item" id="mcp-Session-max_message_bytes" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-max_message_bytes">mcp.Session.max_message_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L309" target="_blank" rel="noopener" title="mcp.Session.max_message_bytes on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.max_message_bytes(s: Session) -> u64
```

Returns the maximum accepted inbound JSON-RPC message length in bytes.

<div class="ref-item" id="mcp-Session-new" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-new">mcp.Session.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L270" target="_blank" rel="noopener" title="mcp.Session.new on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.new(move config: Session.Config, move catalog: Catalog) -> Session fails { Error }
```

Validates `config` and constructs a new `Session` in `Phase.Uninitialized`.

<div class="ref-item" id="mcp-Session-notify_call" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-notify_call">mcp.Session.notify_call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L608" target="_blank" rel="noopener" title="mcp.Session.notify_call on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.notify_call(mut s: Session, call: CallId, method: str, params: Option<JsonObject> = .None) -> bool
```

Queues a custom JSON-RPC notification scoped to an active in-flight `call`
(`Outbound.Kind.CallNotification(call)`), such as `subscriptions/listen` or extension stream
events. Returns `false` when `call` is not in flight, `method` is empty, or encoding fails.

<div class="ref-item" id="mcp-Session-notify_list_changed" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-notify_list_changed">mcp.Session.notify_list_changed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L381" target="_blank" rel="noopener" title="mcp.Session.notify_list_changed on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.notify_list_changed(mut s: Session, kind: ListKind) -> bool
```

Queues `notifications/{tools,resources,prompts}/list_changed` for `kind`.

Returns `true` only when `s` is in `Phase.Ready`, the capability was negotiated at
`initialize`, and its `ChangePolicy` is `.Notify`.

<div class="ref-item" id="mcp-Session-notify_progress" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-notify_progress">mcp.Session.notify_progress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L698" target="_blank" rel="noopener" title="mcp.Session.notify_progress on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.notify_progress(mut s: Session, call: CallId, progress: Progress) -> bool
```

Queues `notifications/progress` for an active in-flight `call` using its stored
`_meta.progressToken`.

Returns `false` when `call` is no longer in flight, has no progress token, has a non-finite
numeric field, or does not strictly increase past the previous `progress` value.

<div class="ref-item" id="mcp-Session-notify_resource_updated" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-notify_resource_updated">mcp.Session.notify_resource_updated</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L426" target="_blank" rel="noopener" title="mcp.Session.notify_resource_updated on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.notify_resource_updated(mut s: Session, uri: str) -> bool fails { Error }
```

Queues `notifications/resources/updated` with `params: {"uri": uri}` on a handshake-era
(`2025-06-18`, `2025-11-25`) session.

Fails with `Error.Kind.InvalidConfig` when `uri` is empty, exceeds 8,192 UTF-8 bytes, or
contains ASCII control bytes. Returns `false` without queueing unless `s` is in `Phase.Ready`,
the `resources` capability was negotiated at `initialize`, and `resource_subscriptions` is
`true`, or when the outbound queue drops the notification. Modern (`2026-07-28`) callers use
`Session.notify_subscription_resource_updated` instead.

<div class="ref-item" id="mcp-Session-notify_subscription" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-notify_subscription">mcp.Session.notify_subscription</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L571" target="_blank" rel="noopener" title="mcp.Session.notify_subscription on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.Session.notify_subscription(mut s: Session, call: CallId, method: str, params: Option<JsonObject> = .None) -> bool
```

Queues a JSON-RPC notification on an active `subscriptions/listen` `call`, tagging
`params._meta["io.modelcontextprotocol/subscriptionId"]` with `call`'s opening JSON-RPC request
ID (server-owned; any prior `META_SUBSCRIPTION_ID` in `params._meta` is replaced while other
`_meta` and `params` fields are preserved).

Returns `false` when `call` is no longer in flight, `method` is empty, or the outbound queue
drops the notification.

<div class="ref-item" id="mcp-Session-notify_subscription_list_changed" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-notify_subscription_list_changed">mcp.Session.notify_subscription_list_changed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L603" target="_blank" rel="noopener" title="mcp.Session.notify_subscription_list_changed on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.Session.notify_subscription_list_changed(mut s: Session, call: CallId, kind: ListKind) -> bool
```

Queues `notifications/{tools,resources,prompts}/list_changed` tagged with `META_SUBSCRIPTION_ID`
on an active `subscriptions/listen` `call`.

<div class="ref-item" id="mcp-Session-notify_subscription_resource_updated" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-notify_subscription_resource_updated">mcp.Session.notify_subscription_resource_updated</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L619" target="_blank" rel="noopener" title="mcp.Session.notify_subscription_resource_updated on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.Session.notify_subscription_resource_updated(mut s: Session, call: CallId, uri: str) -> bool fails { Error }
```

Queues `notifications/resources/updated` for `uri`, tagged with `META_SUBSCRIPTION_ID`, on an
active `subscriptions/listen` `call`. Fails with `Error.Kind.InvalidConfig` when `uri` is empty,
exceeds 8,192 UTF-8 bytes, or contains ASCII control bytes.

<div class="ref-item" id="mcp-Session-phase" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-phase">mcp.Session.phase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L314" target="_blank" rel="noopener" title="mcp.Session.phase on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.phase(s: Session) -> view Phase from { s }
```

Borrows the current lifecycle phase of `s`.

<div class="ref-item" id="mcp-Session-reject_oversized" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-reject_oversized">mcp.Session.reject_oversized</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L369" target="_blank" rel="noopener" title="mcp.Session.reject_oversized on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.reject_oversized(mut s: Session)
```

Queues a `-32600` reply for a message rejected by the transport as oversized.

Omits `"id"` once `2025-11-25` is negotiated or a modern request has been seen; otherwise emits
`"id":null`.

<div class="ref-item" id="mcp-Session-reply_error" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-reply_error">mcp.Session.reply_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L664" target="_blank" rel="noopener" title="mcp.Session.reply_error on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.reply_error(mut s: Session, id: CallId, move error: jsonrpc.RpcError) -> ReplyStatus
```

Queues a JSON-RPC error response for any pending request, compacting `error.data` (invalid JSON
in `error.data` is replaced with `"null"`).

For modern (`2026-07-28`) `resources/read` calls, translates `ERROR_RESOURCE_NOT_FOUND`
(`-32002`) to `jsonrpc.ERR_INVALID_PARAMS` (`-32602`) per SEP-2164 while preserving `message`
and compacted `data`.

<div class="ref-item" id="mcp-Session-reply_input_required" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-reply_input_required">mcp.Session.reply_input_required</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L734" target="_blank" rel="noopener" title="mcp.Session.reply_input_required on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub fn mcp.Session.reply_input_required(mut s: Session, id: CallId, required: InputRequired, limits: InputLimits = InputLimits {}) -> ReplyStatus fails { Error }
```

Validates `required` and queues a `2026-07-28` `resultType: "input_required"` reply for `id`,
delegating to `Session.reply_raw`.

Validates `required`, the pending call's protocol era (must be `2026-07-28`), and its method
(must be `tools/call`, `prompts/get`, or `resources/read`) before consuming `id`.

<div class="ref-item" id="mcp-Session-reply_prompt" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-reply_prompt">mcp.Session.reply_prompt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L541" target="_blank" rel="noopener" title="mcp.Session.reply_prompt on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.reply_prompt(mut s: Session, id: CallId, move result: Prompt.Result) -> ReplyStatus
```

Queues the response for a pending `Event.GetPrompt`.

<div class="ref-item" id="mcp-Session-reply_prompts" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-reply_prompts">mcp.Session.reply_prompts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L527" target="_blank" rel="noopener" title="mcp.Session.reply_prompts on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.reply_prompts(mut s: Session, id: CallId, move page: Page<Prompt>) -> ReplyStatus
```

Queues the response for a pending `Event.ListPrompts`.

<div class="ref-item" id="mcp-Session-reply_raw" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-reply_raw">mcp.Session.reply_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L562" target="_blank" rel="noopener" title="mcp.Session.reply_raw on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.reply_raw(mut s: Session, id: CallId, move result: JsonObject, result_type: str = "complete") -> ReplyStatus
```

Queues a raw JSON-object response for any pending request (such as `Event.Request`, or a
`2026-07-28` `Event.CallTool` returning `result_type: "task"` or `"input_required"`).

On handshake-era calls, `result` is emitted as-is. On `2026-07-28`, `Session` writes
`"resultType"` from `result_type` (default `"complete"`; empty falls back to `"complete"`),
strips any caller-supplied top-level `resultType` and `_meta` keys (including escaped or
duplicate keys), and merges the last object-valued `_meta` with the server-owned
`io.modelcontextprotocol/serverInfo` (server-owned wins). Does not inject `ttlMs`/`cacheScope`.

<div class="ref-item" id="mcp-Session-reply_resource_contents" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-reply_resource_contents">mcp.Session.reply_resource_contents</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L505" target="_blank" rel="noopener" title="mcp.Session.reply_resource_contents on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.reply_resource_contents(mut s: Session, id: CallId, move contents: Vec<Resource.Contents>, cache: Option<CachePolicy> = .None) -> ReplyStatus fails { Error }
```

Queues the response for a pending `Event.ReadResource`.

When `cache` is `.Some`, it overrides `Session.Config.cache` for this single `2026-07-28` reply
(handshake-era replies omit cache fields, though `cache` is still validated). Fails with
`Error.Kind.InvalidConfig` if `cache` has a negative `ttl`, leaving `id` pending so the caller
may retry with a valid policy.

<div class="ref-item" id="mcp-Session-reply_resources" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-reply_resources">mcp.Session.reply_resources</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L482" target="_blank" rel="noopener" title="mcp.Session.reply_resources on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.reply_resources(mut s: Session, id: CallId, move page: Page<Resource>) -> ReplyStatus
```

Queues the response for a pending `Event.ListResources`.

<div class="ref-item" id="mcp-Session-reply_tool" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-reply_tool">mcp.Session.reply_tool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L463" target="_blank" rel="noopener" title="mcp.Session.reply_tool on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.reply_tool(mut s: Session, id: CallId, move result: Tool.Result) -> ReplyStatus
```

Queues the response for a pending `Event.CallTool`.

<div class="ref-item" id="mcp-Session-request_id" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-request_id">mcp.Session.request_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L600" target="_blank" rel="noopener" title="mcp.Session.request_id on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.request_id(s: Session, id: CallId) -> Option<jsonrpc.Id>
```

Returns the wire JSON-RPC request `id` for an active in-flight `call`, or `.None` if it is no
longer in flight (useful for extensions such as `events/stream` that correlate notifications by
the opening request's wire ID).

<div class="ref-item" id="mcp-Session-set_catalog" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-set_catalog">mcp.Session.set_catalog</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L451" target="_blank" rel="noopener" title="mcp.Session.set_catalog on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.set_catalog(mut s: Session, move catalog: Catalog)
```

Atomically replaces the active `Catalog` without altering capabilities negotiated at
`initialize`.

Queues `notifications/{tools,resources,prompts}/list_changed` via `Session.notify_list_changed`
for each section that changed.

<div class="ref-item" id="mcp-Session-take_outbound" data-of="mcp.Session"><a class="ref-name" href="#mcp-Session-take_outbound">mcp.Session.take_outbound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L819" target="_blank" rel="noopener" title="mcp.Session.take_outbound on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.take_outbound(mut s: Session) -> Vec<Outbound>
```

Drains and returns all queued outbound messages in FIFO order.

</div>

<div class="ref-item" id="mcp-Session-Config"><a class="ref-name" href="#mcp-Session-Config">mcp.Session.Config</a><a class="ref-of" href="#of-mcp-Session-Config">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L33" target="_blank" rel="noopener" title="mcp.Session.Config on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub struct mcp.Session.Config { server: mcp.Implementation, instructions: std.Option<str>, max_message_bytes: u64, max_in_flight: u64, max_outbound_messages: u64, max_outbound_bytes: u64, max_id_bytes: u64, max_progress_token_bytes: u64, max_cursor_bytes: u64, tool_changes: mcp.ChangePolicy, resource_changes: mcp.ChangePolicy, prompt_changes: mcp.ChangePolicy, modern_subscriptions: bool, resource_subscriptions: bool, logging: mcp.LoggingPolicy, cache: mcp.CachePolicy, unhandled_requests: mcp.UnhandledRequestPolicy, extensions: std.Option<mcp.JsonObject> }
```

Long-lived configuration for a `Session`.

- `max_outbound_messages: u64`: Soft cap on queued outbound messages before `log`, `log_call`, `notify_progress`, and `notify_resource_updated` drop and return `false`. Replies are never dropped; `list_changed` coalesces per `ListKind`.
- `max_outbound_bytes: u64`: Soft cap on queued outbound payload bytes before `log`, `log_call`, `notify_progress`, and `notify_resource_updated` drop and return `false`. Replies are never dropped; `list_changed` coalesces per `ListKind`.
- `max_id_bytes: u64`: Maximum UTF-8 byte length of an inbound string JSON-RPC request `id`.
- `max_progress_token_bytes: u64`: Maximum UTF-8 byte length of an inbound string `_meta.progressToken`.
- `max_cursor_bytes: u64`: Maximum UTF-8 byte length of an inbound `*/list` `cursor`.
- `modern_subscriptions: bool`: Whether `2026-07-28` `server/discover` advertises `listChanged: true` for domains set to `ChangePolicy.Notify`. Enable only when handling forwarded `subscriptions/listen` requests.
- `resource_subscriptions: bool`: Whether `initialize` (`2025-06-18`, `2025-11-25`) and `server/discover` (`2026-07-28`) advertise `capabilities.resources.subscribe: true` when the `resources` capability is present. Enable only when handling forwarded `resources/subscribe` and `resources/unsubscribe` requests (handshake era) and `resourceSubscriptions` on forwarded `subscriptions/listen` requests (modern era).
- `unhandled_requests: mcp.UnhandledRequestPolicy`: How `Session` handles request methods it has no built-in handler for (such as `resources/subscribe`, `subscriptions/listen`, or extension methods). Disabled built-ins and legacy-only methods on `2026-07-28` always return `-32601`.
- `extensions: std.Option<mcp.JsonObject>`: Optional `capabilities.extensions` map advertised in `initialize` and `server/discover`.

<div class="ref-members" id="of-mcp-Session-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Session-Config-new" data-of="mcp.Session.Config"><a class="ref-name" href="#mcp-Session-Config-new">mcp.Session.Config.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L75" target="_blank" rel="noopener" title="mcp.Session.Config.new on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Session.Config.new(move name: str, move version: str) -> Session.Config
```

Creates a `Session.Config` with default limits and disabled optional notifications.

</div>

<div class="ref-item" id="mcp-skills-Capability"><a class="ref-name" href="#mcp-skills-Capability">mcp.skills.Capability</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L32" target="_blank" rel="noopener" title="mcp.skills.Capability on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub struct mcp.skills.Capability { directory_read: bool }
```

Server-declared settings for `io.modelcontextprotocol/skills`.

- `directory_read: bool`: Whether the server implements `resources/directory/read`.

<div class="ref-item" id="mcp-skills-DirectoryPage"><a class="ref-name" href="#mcp-skills-DirectoryPage">mcp.skills.DirectoryPage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L153" target="_blank" rel="noopener" title="mcp.skills.DirectoryPage on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub struct mcp.skills.DirectoryPage { resources: std.Vec<mcp.Resource>, next_cursor: std.Option<str>, cache: std.Option<mcp.client.CacheHint>, meta: std.Option<mcp.JsonObject> }
```

One decoded page of `resources/directory/read`.

<div class="ref-item" id="mcp-skills-Error"><a class="ref-name" href="#mcp-skills-Error">mcp.skills.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L62" target="_blank" rel="noopener" title="mcp.skills.Error on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub struct mcp.skills.Error { kind: mcp.skills.Error.Kind, message: str }
```

Error raised by `mcp.skills` validation, decoding, verification, and registry operations.

<div class="ref-item" id="mcp-skills-Registry"><a class="ref-name" href="#mcp-skills-Registry">mcp.skills.Registry</a><a class="ref-of" href="#of-mcp-skills-Registry">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/server.blood#L18" target="_blank" rel="noopener" title="mcp.skills.Registry on GitHub">pkg/mcp/skills/server.blood ↗</a></div>

```blood sig
pub struct mcp.skills.Registry
```

Validated, deterministically ordered catalog of MCP skills and directory resources.

Backed exclusively by `std.BTreeMap` and `std.BTreeSet` (no `std.Map`).

<div class="ref-members" id="of-mcp-skills-Registry">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-skills-Registry-capability" data-of="mcp.skills.Registry"><a class="ref-name" href="#mcp-skills-Registry-capability">mcp.skills.Registry.capability</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/server.blood#L40" target="_blank" rel="noopener" title="mcp.skills.Registry.capability on GitHub">pkg/mcp/skills/server.blood ↗</a></div>

```blood sig
pub fn mcp.skills.Registry.capability(r: Registry) -> mcp.JsonObject fails { Error }
```

Returns the inline server capability settings object matching this registry's configuration.

<div class="ref-item" id="mcp-skills-Registry-extensions" data-of="mcp.skills.Registry"><a class="ref-name" href="#mcp-skills-Registry-extensions">mcp.skills.Registry.extensions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/server.blood#L45" target="_blank" rel="noopener" title="mcp.skills.Registry.extensions on GitHub">pkg/mcp/skills/server.blood ↗</a></div>

```blood sig
pub fn mcp.skills.Registry.extensions(r: Registry) -> mcp.JsonObject fails { Error }
```

Returns a `capabilities.extensions` map containing this registry's capability declaration.

<div class="ref-item" id="mcp-skills-Registry-get" data-of="mcp.skills.Registry"><a class="ref-name" href="#mcp-skills-Registry-get">mcp.skills.Registry.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/server.blood#L60" target="_blank" rel="noopener" title="mcp.skills.Registry.get on GitHub">pkg/mcp/skills/server.blood ↗</a></div>

```blood sig
pub fn mcp.skills.Registry.get(r: Registry, uri: str) -> Option<Skill>
```

Returns a cloned copy of the skill registered at `uri`, if any.

<div class="ref-item" id="mcp-skills-Registry-insert" data-of="mcp.skills.Registry"><a class="ref-name" href="#mcp-skills-Registry-insert">mcp.skills.Registry.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/server.blood#L144" target="_blank" rel="noopener" title="mcp.skills.Registry.insert on GitHub">pkg/mcp/skills/server.blood ↗</a></div>

```blood sig
pub fn mcp.skills.Registry.insert(mut r: Registry, move skill: Skill, listed: bool = true) fails { Error }
```

Validates and registers `skill`.

When `listed` is `false`, the skill is omitted from `skills/list` but remains retrievable via
`skills/get`. Manifest-backed skills automatically populate directory entries for their root
and every intermediate subdirectory (without overwriting entries added via `insert_directory`).

<div class="ref-item" id="mcp-skills-Registry-insert_directory" data-of="mcp.skills.Registry"><a class="ref-name" href="#mcp-skills-Registry-insert_directory">mcp.skills.Registry.insert_directory</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/server.blood#L168" target="_blank" rel="noopener" title="mcp.skills.Registry.insert_directory on GitHub">pkg/mcp/skills/server.blood ↗</a></div>

```blood sig
pub fn mcp.skills.Registry.insert_directory(mut r: Registry, uri: str, move children: Vec<mcp.Resource> = []) fails { Error }
```

Registers or updates a directory resource (without a trailing slash) and its direct children.

Useful for empty directories, `.Dynamic` skills, non-skill directory trees, or attaching
explicit `mime_type` / `description` metadata to manifest files.

<div class="ref-item" id="mcp-skills-Registry-is_empty" data-of="mcp.skills.Registry"><a class="ref-name" href="#mcp-skills-Registry-is_empty">mcp.skills.Registry.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/server.blood#L55" target="_blank" rel="noopener" title="mcp.skills.Registry.is_empty on GitHub">pkg/mcp/skills/server.blood ↗</a></div>

```blood sig
pub fn mcp.skills.Registry.is_empty(r: Registry) -> bool
```

Reports whether the registry contains no skills.

<div class="ref-item" id="mcp-skills-Registry-len" data-of="mcp.skills.Registry"><a class="ref-name" href="#mcp-skills-Registry-len">mcp.skills.Registry.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/server.blood#L50" target="_blank" rel="noopener" title="mcp.skills.Registry.len on GitHub">pkg/mcp/skills/server.blood ↗</a></div>

```blood sig
pub fn mcp.skills.Registry.len(r: Registry) -> u64
```

Returns the total number of registered skills (listed and unlisted).

<div class="ref-item" id="mcp-skills-Registry-new" data-of="mcp.skills.Registry"><a class="ref-name" href="#mcp-skills-Registry-new">mcp.skills.Registry.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/server.blood#L26" target="_blank" rel="noopener" title="mcp.skills.Registry.new on GitHub">pkg/mcp/skills/server.blood ↗</a></div>

```blood sig
pub fn mcp.skills.Registry.new(config: Registry.Config = Registry.Config {}) -> Registry fails { Error }
```

Validates `config` and constructs an empty `Registry`.

</div>

<div class="ref-item" id="mcp-skills-Registry-Config"><a class="ref-name" href="#mcp-skills-Registry-Config">mcp.skills.Registry.Config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/server.blood#L6" target="_blank" rel="noopener" title="mcp.skills.Registry.Config on GitHub">pkg/mcp/skills/server.blood ↗</a></div>

```blood sig
pub struct mcp.skills.Registry.Config { directory_read: bool, page_size: std.Option<u64>, limits: mcp.skills.VerifyLimits }
```

Configuration for a server-side `Registry`.

- `directory_read: bool`: Whether `resources/directory/read` is served (otherwise answered with `-32601`).
- `page_size: std.Option<u64>`: Optional page size for `skills/list` and `resources/directory/read` (`.None` returns all).
- `limits: mcp.skills.VerifyLimits`: Validation limits enforced when inserting skills.

<div class="ref-item" id="mcp-skills-Skill"><a class="ref-name" href="#mcp-skills-Skill">mcp.skills.Skill</a><a class="ref-of" href="#of-mcp-skills-Skill">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L114" target="_blank" rel="noopener" title="mcp.skills.Skill on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub struct mcp.skills.Skill { uri: str, frontmatter: mcp.JsonObject, resources: SkillResources, meta: std.Option<mcp.JsonObject> }
```

A single skill entry returned by `skills/list` and `skills/get`.

- `uri: str`: Full resource URI of the skill's `SKILL.md`.
- `frontmatter: mcp.JsonObject`: Verbatim `SKILL.md` YAML frontmatter rendered as a JSON object (`name` and `description` required; duplicate keys are rejected at validation and verification time).
- `resources: SkillResources`: Complete file manifest (including `SKILL.md`) or `.Dynamic`.
- `meta: std.Option<mcp.JsonObject>`: Optional `_meta` object carried on the entry.

<div class="ref-members" id="of-mcp-skills-Skill">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-skills-Skill-description" data-of="mcp.skills.Skill"><a class="ref-name" href="#mcp-skills-Skill-description">mcp.skills.Skill.description</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L550" target="_blank" rel="noopener" title="mcp.skills.Skill.description on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub fn mcp.skills.Skill.description(s: Skill) -> Option<str>
```

Returns `frontmatter.description` if present as a string.

<div class="ref-item" id="mcp-skills-Skill-name" data-of="mcp.skills.Skill"><a class="ref-name" href="#mcp-skills-Skill-name">mcp.skills.Skill.name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L539" target="_blank" rel="noopener" title="mcp.skills.Skill.name on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub fn mcp.skills.Skill.name(s: Skill) -> Option<str>
```

Returns `frontmatter.name` if present as a string.

</div>

<div class="ref-item" id="mcp-skills-SkillOrigin"><a class="ref-name" href="#mcp-skills-SkillOrigin">mcp.skills.SkillOrigin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L90" target="_blank" rel="noopener" title="mcp.skills.SkillOrigin on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub struct mcp.skills.SkillOrigin { server: str, uri: str }
```

Origin-scoped identity of an MCP-served skill.

`server` is a host-assigned label (never the server's self-reported `serverInfo.name`) so that
identical URIs from different servers never collide or shadow one another.

<div class="ref-item" id="mcp-skills-SkillPage"><a class="ref-name" href="#mcp-skills-SkillPage">mcp.skills.SkillPage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L135" target="_blank" rel="noopener" title="mcp.skills.SkillPage on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub struct mcp.skills.SkillPage { skills: std.Vec<Skill>, skipped: std.Vec<SkippedSkill>, next_cursor: std.Option<str>, cache: std.Option<mcp.client.CacheHint>, meta: std.Option<mcp.JsonObject> }
```

One decoded page of `skills/list`.

<div class="ref-item" id="mcp-skills-SkillResource"><a class="ref-name" href="#mcp-skills-SkillResource">mcp.skills.SkillResource</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L97" target="_blank" rel="noopener" title="mcp.skills.SkillResource on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub struct mcp.skills.SkillResource { uri: str, digest: str, size: u64 }
```

One file belonging to a skill manifest, with the SHA-256 digest and raw byte length.

- `digest: str`: Formatted as `sha256:{hex}` with exactly 64 lowercase hexadecimal characters.
- `size: u64`: Raw byte length covered by `digest`.

<div class="ref-item" id="mcp-skills-SkillResult"><a class="ref-name" href="#mcp-skills-SkillResult">mcp.skills.SkillResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L145" target="_blank" rel="noopener" title="mcp.skills.SkillResult on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub struct mcp.skills.SkillResult { skill: Skill, cache: std.Option<mcp.client.CacheHint>, meta: std.Option<mcp.JsonObject> }
```

Decoded `skills/get` response.

<div class="ref-item" id="mcp-skills-SkippedSkill"><a class="ref-name" href="#mcp-skills-SkippedSkill">mcp.skills.SkippedSkill</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L128" target="_blank" rel="noopener" title="mcp.skills.SkippedSkill on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub struct mcp.skills.SkippedSkill { index: u64, reason: str }
```

One invalid entry skipped during tolerant `decode_list`.

<div class="ref-item" id="mcp-skills-VerifyLimits"><a class="ref-name" href="#mcp-skills-VerifyLimits">mcp.skills.VerifyLimits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L72" target="_blank" rel="noopener" title="mcp.skills.VerifyLimits on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub struct mcp.skills.VerifyLimits { max_file_bytes: u64, max_total_bytes: u64, max_manifest_files: u64, max_frontmatter_bytes: u64, max_frontmatter_depth: u64 }
```

Bounds enforced when validating skill manifests and verifying retrieved skill files.

Defaults match the per-skill limits fixed by the MCP Skills beta specification (512 manifest
entries and 16 MiB total size). Every field must be greater than `0`.

- `max_file_bytes: u64`: Maximum raw byte length of a single skill file (16 MiB).
- `max_total_bytes: u64`: Maximum sum of `size` across a skill's `resources` manifest (16 MiB).
- `max_manifest_files: u64`: Maximum number of entries in a skill's `resources` manifest.
- `max_frontmatter_bytes: u64`: Maximum raw byte length of JSON and YAML frontmatter (64 KiB).
- `max_frontmatter_depth: u64`: Maximum nesting depth when parsing and comparing JSON and YAML frontmatter.

<div class="ref-item" id="mcp-stdio-Config"><a class="ref-name" href="#mcp-stdio-Config">mcp.stdio.Config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/runner.blood#L12" target="_blank" rel="noopener" title="mcp.stdio.Config on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub struct mcp.stdio.Config { read_chunk_bytes: u64 }
```

Configuration for `Runner`.

The maximum inbound line length is read from `session.max_message_bytes()` so framing and
protocol validation share one source of truth.

- `read_chunk_bytes: u64`: Maximum bytes requested per stdin read; must be greater than 0 (checked by `Runner.next`).

<div class="ref-item" id="mcp-stdio-Error"><a class="ref-name" href="#mcp-stdio-Error">mcp.stdio.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/runner.blood#L27" target="_blank" rel="noopener" title="mcp.stdio.Error on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub struct mcp.stdio.Error { kind: mcp.stdio.Error.Kind, message: str }
```

Transport error raised by `Runner.next` or `Runner.flush`.

<div class="ref-item" id="mcp-stdio-Inbox"><a class="ref-name" href="#mcp-stdio-Inbox">mcp.stdio.Inbox</a><a class="ref-of" href="#of-mcp-stdio-Inbox">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/inbox.blood#L36" target="_blank" rel="noopener" title="mcp.stdio.Inbox on GitHub">pkg/mcp/stdio/inbox.blood ↗</a></div>

```blood sig
pub linear struct mcp.stdio.Inbox
```

Bounded queue of `Input` items paired with a coalesced atomic wake flag.

`Waker.wake` and `Inbox.wake` latch the flag before a non-blocking `Input.Wake` push, and
`Runner.next_from` checks it before draining buffered or queued input so a full queue cannot
drop or starve a wake. `Waker` handles do not count as channel `Sink` senders, so releasing a
`Waker` never closes the inbox and holding a live `Waker` never suppresses EOF when the last
`Sink` is released. Call `Inbox.release` when done.

<div class="ref-members" id="of-mcp-stdio-Inbox">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-stdio-Inbox-close" data-of="mcp.stdio.Inbox"><a class="ref-name" href="#mcp-stdio-Inbox-close">mcp.stdio.Inbox.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/inbox.blood#L72" target="_blank" rel="noopener" title="mcp.stdio.Inbox.close on GitHub">pkg/mcp/stdio/inbox.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.Inbox.close(inbox: Inbox)
```

Closes the channel so blocked producers unblock; queued items stay readable, then act as EOF.

<div class="ref-item" id="mcp-stdio-Inbox-new" data-of="mcp.stdio.Inbox"><a class="ref-name" href="#mcp-stdio-Inbox-new">mcp.stdio.Inbox.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/inbox.blood#L49" target="_blank" rel="noopener" title="mcp.stdio.Inbox.new on GitHub">pkg/mcp/stdio/inbox.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.Inbox.new(capacity: u64 = 8) -> Inbox fails { Error }
```

Creates a bounded `Inbox` holding at most `capacity` items (default 8; 0 fails `InvalidConfig`).

<div class="ref-item" id="mcp-stdio-Inbox-release" data-of="mcp.stdio.Inbox"><a class="ref-name" href="#mcp-stdio-Inbox-release">mcp.stdio.Inbox.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/inbox.blood#L75" target="_blank" rel="noopener" title="mcp.stdio.Inbox.release on GitHub">pkg/mcp/stdio/inbox.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.Inbox.release(move inbox: Inbox)
```

Closes and drains `inbox`, then releases its shared-state reference.

<div class="ref-item" id="mcp-stdio-Inbox-sink" data-of="mcp.stdio.Inbox"><a class="ref-name" href="#mcp-stdio-Inbox-sink">mcp.stdio.Inbox.sink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/inbox.blood#L61" target="_blank" rel="noopener" title="mcp.stdio.Inbox.sink on GitHub">pkg/mcp/stdio/inbox.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.Inbox.sink(inbox: Inbox) -> std.sync.Sink<Input>
```

Mints a producer handle for `pump_stdin` or a custom reader thread; caller must release it.

<div class="ref-item" id="mcp-stdio-Inbox-wake" data-of="mcp.stdio.Inbox"><a class="ref-name" href="#mcp-stdio-Inbox-wake">mcp.stdio.Inbox.wake</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/inbox.blood#L69" target="_blank" rel="noopener" title="mcp.stdio.Inbox.wake on GitHub">pkg/mcp/stdio/inbox.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.Inbox.wake(inbox: Inbox)
```

Latches a coalesced wake on `inbox` without blocking, even when the queue is full.

<div class="ref-item" id="mcp-stdio-Inbox-waker" data-of="mcp.stdio.Inbox"><a class="ref-name" href="#mcp-stdio-Inbox-waker">mcp.stdio.Inbox.waker</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/inbox.blood#L66" target="_blank" rel="noopener" title="mcp.stdio.Inbox.waker on GitHub">pkg/mcp/stdio/inbox.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.Inbox.waker(inbox: Inbox) -> Waker
```

Mints a `Waker` that can be shared or moved to another thread to interrupt `Runner.next_from`.

</div>

<div class="ref-item" id="mcp-stdio-Runner"><a class="ref-name" href="#mcp-stdio-Runner">mcp.stdio.Runner</a><a class="ref-of" href="#of-mcp-stdio-Runner">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/runner.blood#L50" target="_blank" rel="noopener" title="mcp.stdio.Runner on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub struct mcp.stdio.Runner
```

Drives an `mcp.Session` over `std.sys.Stdio` using newline-delimited JSON-RPC.

Never writes to stderr. Writes frames through `std.sys.Stdio.write_out_no_sigpipe` so a closed
stdout pipe yields `StopReason.BrokenPipe` without terminating the process on `SIGPIPE`.

<div class="ref-members" id="of-mcp-stdio-Runner">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-stdio-Runner-flush" data-of="mcp.stdio.Runner"><a class="ref-name" href="#mcp-stdio-Runner-flush">mcp.stdio.Runner.flush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/runner.blood#L102" target="_blank" rel="noopener" title="mcp.stdio.Runner.flush on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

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

Returns `false`, releases pending frames and any retained event, and records
`StopReason.BrokenPipe` when stdout reports a broken pipe.

<div class="ref-item" id="mcp-stdio-Runner-new" data-of="mcp.stdio.Runner"><a class="ref-name" href="#mcp-stdio-Runner-new">mcp.stdio.Runner.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/runner.blood#L65" target="_blank" rel="noopener" title="mcp.stdio.Runner.new on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.Runner.new(config: Config = Config {}) -> Runner
```

Creates a `Runner` with `config` (defaults to `Config {}`).

<div class="ref-item" id="mcp-stdio-Runner-next" data-of="mcp.stdio.Runner"><a class="ref-name" href="#mcp-stdio-Runner-next">mcp.stdio.Runner.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/runner.blood#L135" target="_blank" rel="noopener" title="mcp.stdio.Runner.next on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.Runner.next(mut r: Runner, mut session: mcp.Session) -> Option<mcp.Event> needs { std.sys.Stdio } fails { Error }
```

Flushes queued outbound frames, then reads and feeds stdin until the next application `Event`,
EOF, or broken pipe.

If flushing the immediate reply queued alongside a yielded `Event` fails, the event is retained
and returned by the next `next` call whose flush succeeds (or cleared on `BrokenPipe`). On a
final line at EOF without a trailing newline, `stop_reason()` is already `StopReason.Eof`, so
callers recovering from a flush error should retry `next` rather than stopping on `stop_reason`.

<div class="ref-item" id="mcp-stdio-Runner-next_from" data-of="mcp.stdio.Runner"><a class="ref-name" href="#mcp-stdio-Runner-next_from">mcp.stdio.Runner.next_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/runner.blood#L167" target="_blank" rel="noopener" title="mcp.stdio.Runner.next_from on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.Runner.next_from(mut r: Runner, mut session: mcp.Session, inbox: Inbox) -> Step needs { std.sys.Stdio } fails { Error }
```

Flushes queued outbound frames, then consumes `inbox` until the next application `Event`, a
`Waker` wake, EOF, or broken pipe.

Pair with a caller-spawned thread running `pump_stdin` so other threads can call `Waker.wake`
while the client is idle; on `Step.Woken`, queue notifications on `session` and call `next_from`
(or `flush`) again. A wake arriving before `recv` on a non-full inbox can leave a `.Wake` token
behind and yield one extra spurious `Step.Woken` on a later call, so callers should check their
own work queue before sending. Pending wakes are checked before draining buffered or queued
chunks so a full inbox cannot starve notifications (a continuous waker therefore takes priority
over buffered input). If the calling task scope is cancelled while `inbox` is still open,
`next_from` returns `Step.Cancelled` (distinct from `Step.Event(.Cancelled { .. })`), leaving
`stop_reason()` as `StopReason.Running` and buffered/partial input intact; callers should exit
the loop rather than retrying inside the cancelled scope.

Retains a yielded `Event` across a failed flush identically to `Runner.next`. `Runner`'s
`Config.read_chunk_bytes` is not used here; pass `Config` to `pump_stdin` instead.

<div class="ref-item" id="mcp-stdio-Runner-stop_reason" data-of="mcp.stdio.Runner"><a class="ref-name" href="#mcp-stdio-Runner-stop_reason">mcp.stdio.Runner.stop_reason</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/runner.blood#L81" target="_blank" rel="noopener" title="mcp.stdio.Runner.stop_reason on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.Runner.stop_reason(r: Runner) -> StopReason
```

Returns why the runner stopped, or `StopReason.Running` while active.

</div>

<div class="ref-item" id="mcp-stdio-Waker"><a class="ref-name" href="#mcp-stdio-Waker">mcp.stdio.Waker</a><a class="ref-of" href="#of-mcp-stdio-Waker">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/inbox.blood#L44" target="_blank" rel="noopener" title="mcp.stdio.Waker on GitHub">pkg/mcp/stdio/inbox.blood ↗</a></div>

```blood sig
pub struct mcp.stdio.Waker
```

Shareable handle that wakes a `Runner.next_from` call waiting on its `Inbox`.

Multiple wakes before `Runner.next_from` observes them coalesce. Non-discardable and move-only;
call `Waker.release` on every handle when done.

<div class="ref-members" id="of-mcp-stdio-Waker">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-stdio-Waker-release" data-of="mcp.stdio.Waker"><a class="ref-name" href="#mcp-stdio-Waker-release">mcp.stdio.Waker.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/inbox.blood#L92" target="_blank" rel="noopener" title="mcp.stdio.Waker.release on GitHub">pkg/mcp/stdio/inbox.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.Waker.release(move w: Waker)
```

Releases this `Waker` handle.

<div class="ref-item" id="mcp-stdio-Waker-share" data-of="mcp.stdio.Waker"><a class="ref-name" href="#mcp-stdio-Waker-share">mcp.stdio.Waker.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/inbox.blood#L86" target="_blank" rel="noopener" title="mcp.stdio.Waker.share on GitHub">pkg/mcp/stdio/inbox.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.Waker.share(w: Waker) -> Waker
```

Mints another `Waker` targeting the same `Inbox`.

<div class="ref-item" id="mcp-stdio-Waker-wake" data-of="mcp.stdio.Waker"><a class="ref-name" href="#mcp-stdio-Waker-wake">mcp.stdio.Waker.wake</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/inbox.blood#L89" target="_blank" rel="noopener" title="mcp.stdio.Waker.wake on GitHub">pkg/mcp/stdio/inbox.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.Waker.wake(w: Waker)
```

Latches a coalesced wake on the target `Inbox` without blocking, even when the queue is full.

</div>

<div class="ref-item" id="mcp-SubscriptionAck"><a class="ref-name" href="#mcp-SubscriptionAck">mcp.SubscriptionAck</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L61" target="_blank" rel="noopener" title="mcp.SubscriptionAck on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub struct mcp.SubscriptionAck { subscription_id: jsonrpc.Id, notifications: SubscriptionFilter, meta: JsonObject }
```

Decoded `notifications/subscriptions/acknowledged` payload.

- `subscription_id: jsonrpc.Id`: Non-null JSON-RPC request ID of the opening `subscriptions/listen` request.
- `notifications: SubscriptionFilter`: Subset of requested notifications the server agreed to honor.
- `meta: JsonObject`: Full `params._meta` object (always contains `META_SUBSCRIPTION_ID`).

<div class="ref-item" id="mcp-SubscriptionFilter"><a class="ref-name" href="#mcp-SubscriptionFilter">mcp.SubscriptionFilter</a><a class="ref-of" href="#of-mcp-SubscriptionFilter">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L34" target="_blank" rel="noopener" title="mcp.SubscriptionFilter on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub struct mcp.SubscriptionFilter { tools_list_changed: bool, prompts_list_changed: bool, resources_list_changed: bool, resource_subscriptions: std.Vec<str>, extra: std.Option<JsonObject> }
```

Opt-in notification filter carried in `subscriptions/listen` (`params.notifications`) and
`notifications/subscriptions/acknowledged` (`params.notifications`).

Each field is opt-in; servers must not send notification types the client did not request.
Unknown extension fields (such as `taskIds` from `io.modelcontextprotocol/tasks`) are preserved
in `extra` as a compact JSON object (up to 64 unique fields and 2 MiB total, deduplicated by
decoded key with last-key-wins in first-seen order). `resource_subscriptions` is capped at
1,024 entries of at most 8,192 UTF-8 bytes each (no ASCII control bytes) and deduplicated in
first-seen order on encode and decode.

- `tools_list_changed: bool`: Receive `notifications/tools/list_changed`.
- `prompts_list_changed: bool`: Receive `notifications/prompts/list_changed`.
- `resources_list_changed: bool`: Receive `notifications/resources/list_changed`.
- `resource_subscriptions: std.Vec<str>`: Resource URIs subscribed to `notifications/resources/updated`.
- `extra: std.Option<JsonObject>`: Additional extension-defined filter fields (for example `{"taskIds":["t1"]}`).  Core filter keys (`toolsListChanged`, `promptsListChanged`, `resourcesListChanged`, `resourceSubscriptions`) inside `extra` are ignored on encode so the typed fields remain authoritative.

<div class="ref-members" id="of-mcp-SubscriptionFilter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-SubscriptionFilter-decode" data-of="mcp.SubscriptionFilter"><a class="ref-name" href="#mcp-SubscriptionFilter-decode">mcp.SubscriptionFilter.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L383" target="_blank" rel="noopener" title="mcp.SubscriptionFilter.decode on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.SubscriptionFilter.decode(obj: JsonObject) -> SubscriptionFilter fails { Error }
```

Decodes and validates a `SubscriptionFilter` JSON object, preserving non-core extension fields
in `extra` and deduplicating `resourceSubscriptions` in first-seen order.

Error messages never echo untrusted URIs or field names.

<div class="ref-item" id="mcp-SubscriptionFilter-encode" data-of="mcp.SubscriptionFilter"><a class="ref-name" href="#mcp-SubscriptionFilter-encode">mcp.SubscriptionFilter.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L331" target="_blank" rel="noopener" title="mcp.SubscriptionFilter.encode on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.SubscriptionFilter.encode(f: SubscriptionFilter) -> JsonObject fails { Error }
```

Encodes `f` into a compact `SubscriptionFilter` JSON object, omitting `false` flags and empty
`resource_subscriptions`, deduplicating URIs in first-seen order, and preserving non-core
`extra` fields.

<div class="ref-item" id="mcp-SubscriptionFilter-is_empty" data-of="mcp.SubscriptionFilter"><a class="ref-name" href="#mcp-SubscriptionFilter-is_empty">mcp.SubscriptionFilter.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L253" target="_blank" rel="noopener" title="mcp.SubscriptionFilter.is_empty on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.SubscriptionFilter.is_empty(f: SubscriptionFilter) -> bool
```

Reports whether `f` requests no core notifications and carries no non-core `extra` fields.

<div class="ref-item" id="mcp-SubscriptionFilter-wants_list_changed" data-of="mcp.SubscriptionFilter"><a class="ref-name" href="#mcp-SubscriptionFilter-wants_list_changed">mcp.SubscriptionFilter.wants_list_changed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L272" target="_blank" rel="noopener" title="mcp.SubscriptionFilter.wants_list_changed on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.SubscriptionFilter.wants_list_changed(f: SubscriptionFilter, kind: ListKind) -> bool
```

Reports whether `f` opts in to `notifications/*/list_changed` for `kind`.

<div class="ref-item" id="mcp-SubscriptionFilter-wants_resource" data-of="mcp.SubscriptionFilter"><a class="ref-name" href="#mcp-SubscriptionFilter-wants_resource">mcp.SubscriptionFilter.wants_resource</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L281" target="_blank" rel="noopener" title="mcp.SubscriptionFilter.wants_resource on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.SubscriptionFilter.wants_resource(f: SubscriptionFilter, uri: str) -> bool
```

Reports whether `f` opts in to `notifications/resources/updated` for the exact `uri`.

<div class="ref-item" id="mcp-SubscriptionFilter-with_extra_field" data-of="mcp.SubscriptionFilter"><a class="ref-name" href="#mcp-SubscriptionFilter-with_extra_field">mcp.SubscriptionFilter.with_extra_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L294" target="_blank" rel="noopener" title="mcp.SubscriptionFilter.with_extra_field on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.SubscriptionFilter.with_extra_field(move f: SubscriptionFilter, key: str, value: JsonValue) -> SubscriptionFilter fails { Error }
```

Returns `f` with extension field `key` set to `value` inside `extra`, replacing any prior entry
with the same decoded key and deduplicating existing entries (last-key-wins). Fails with
`Error.Kind.InvalidConfig` if `key` is empty, names a core filter field, or would exceed 64
unique extension fields or 2 MiB of encoded extension JSON.

</div>

<div class="ref-item" id="mcp-SubscriptionResult"><a class="ref-name" href="#mcp-SubscriptionResult">mcp.SubscriptionResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L72" target="_blank" rel="noopener" title="mcp.SubscriptionResult on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub struct mcp.SubscriptionResult { subscription_id: jsonrpc.Id, meta: JsonObject }
```

Decoded graceful-closure `subscriptions/listen` result (`SubscriptionsListenResult`).

- `subscription_id: jsonrpc.Id`: Non-null JSON-RPC request ID of the closed `subscriptions/listen` request.
- `meta: JsonObject`: Full `result._meta` object (always contains `META_SUBSCRIPTION_ID`).

<div class="ref-item" id="mcp-tasks-DetailedTask"><a class="ref-name" href="#mcp-tasks-DetailedTask">mcp.tasks.DetailedTask</a><a class="ref-of" href="#of-mcp-tasks-DetailedTask">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L151" target="_blank" rel="noopener" title="mcp.tasks.DetailedTask on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub struct mcp.tasks.DetailedTask { task_id: str, state: mcp.tasks.Task.State, status_message: std.Option<str>, created_at: str, last_updated_at: str, ttl_ms: std.Option<u64>, poll_interval_ms: std.Option<u64> }
```

Full task snapshot carried by `tasks/get` responses and `notifications/tasks` notifications.

- `ttl_ms: std.Option<u64>`: Time-to-live from creation in positive integer milliseconds, or `.None` for `null` (unlimited).
- `poll_interval_ms: std.Option<u64>`: Suggested polling interval in positive integer milliseconds (omitted on the wire when `.None`).

<div class="ref-members" id="of-mcp-tasks-DetailedTask">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-tasks-DetailedTask-status" data-of="mcp.tasks.DetailedTask"><a class="ref-name" href="#mcp-tasks-DetailedTask-status">mcp.tasks.DetailedTask.status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L166" target="_blank" rel="noopener" title="mcp.tasks.DetailedTask.status on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.DetailedTask.status(t: DetailedTask) -> Status
```

Returns the `Status` of `t`.

<div class="ref-item" id="mcp-tasks-DetailedTask-to_task" data-of="mcp.tasks.DetailedTask"><a class="ref-name" href="#mcp-tasks-DetailedTask-to_task">mcp.tasks.DetailedTask.to_task</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L171" target="_blank" rel="noopener" title="mcp.tasks.DetailedTask.to_task on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.DetailedTask.to_task(t: DetailedTask) -> Task
```

Projects `t` to its base `Task` handle (dropping status-specific payload fields).

</div>

<div class="ref-item" id="mcp-tasks-Error"><a class="ref-name" href="#mcp-tasks-Error">mcp.tasks.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L43" target="_blank" rel="noopener" title="mcp.tasks.Error on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub struct mcp.tasks.Error { kind: mcp.tasks.Error.Kind, message: str }
```

Error returned by `mcp.tasks` codecs, policy checks, and `Store` operations.

<div class="ref-item" id="mcp-tasks-PollPolicy"><a class="ref-name" href="#mcp-tasks-PollPolicy">mcp.tasks.PollPolicy</a><a class="ref-of" href="#of-mcp-tasks-PollPolicy">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L200" target="_blank" rel="noopener" title="mcp.tasks.PollPolicy on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub struct mcp.tasks.PollPolicy { poll_interval_floor: std.time.Duration, max_poll_interval: std.time.Duration, fallback_interval: std.time.Duration }
```

Bounds used by a caller's polling loop to clamp server-supplied `pollIntervalMs` hints.

<div class="ref-members" id="of-mcp-tasks-PollPolicy">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-tasks-PollPolicy-clamp_poll_interval" data-of="mcp.tasks.PollPolicy"><a class="ref-name" href="#mcp-tasks-PollPolicy-clamp_poll_interval">mcp.tasks.PollPolicy.clamp_poll_interval</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L229" target="_blank" rel="noopener" title="mcp.tasks.PollPolicy.clamp_poll_interval on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.PollPolicy.clamp_poll_interval(p: PollPolicy, server_ms: Option<u64>) -> std.time.Duration fails { Error }
```

Clamps an optional server-supplied `pollIntervalMs` (or `p.fallback_interval` when `.None`) into
`[p.poll_interval_floor, p.max_poll_interval]`.

Fails with `Error.Kind.InvalidConfig` if `p` is invalid or `server_ms` is `.Some(0)`.

<div class="ref-item" id="mcp-tasks-PollPolicy-validate" data-of="mcp.tasks.PollPolicy"><a class="ref-name" href="#mcp-tasks-PollPolicy-validate">mcp.tasks.PollPolicy.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L210" target="_blank" rel="noopener" title="mcp.tasks.PollPolicy.validate on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.PollPolicy.validate(p: PollPolicy) fails { Error }
```

Validates that all `PollPolicy` durations are strictly positive and
`poll_interval_floor <= max_poll_interval`.

</div>

<div class="ref-item" id="mcp-tasks-Store"><a class="ref-name" href="#mcp-tasks-Store">mcp.tasks.Store</a><a class="ref-of" href="#of-mcp-tasks-Store">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood#L148" target="_blank" rel="noopener" title="mcp.tasks.Store on GitHub">pkg/mcp/tasks/server.blood ↗</a></div>

```blood sig
pub struct mcp.tasks.Store
```

Bounded, sans-I/O in-memory task store backed by `std.BTreeMap`.

Callers supply unguessable `task_id` values (for example from a CSPRNG) and monotonic `now_ns`
timestamps so `mcp.tasks` needs neither `Clock` nor `Random` capabilities.

<div class="ref-members" id="of-mcp-tasks-Store">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-tasks-Store-evict_expired" data-of="mcp.tasks.Store"><a class="ref-name" href="#mcp-tasks-Store-evict_expired">mcp.tasks.Store.evict_expired</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood#L183" target="_blank" rel="noopener" title="mcp.tasks.Store.evict_expired on GitHub">pkg/mcp/tasks/server.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.Store.evict_expired(mut s: Store, now_ns: u64) -> u64
```

Evicts all tasks whose `ttl_ms` from creation has elapsed at `now_ns`, returning the count
removed.

<div class="ref-item" id="mcp-tasks-Store-get" data-of="mcp.tasks.Store"><a class="ref-name" href="#mcp-tasks-Store-get">mcp.tasks.Store.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood#L236" target="_blank" rel="noopener" title="mcp.tasks.Store.get on GitHub">pkg/mcp/tasks/server.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.Store.get(mut s: Store, task_id: str, now_ns: u64) -> Option<DetailedTask>
```

Looks up `task_id` at `now_ns`, lazily evicting it and returning `.None` if its TTL elapsed.

<div class="ref-item" id="mcp-tasks-Store-insert" data-of="mcp.tasks.Store"><a class="ref-name" href="#mcp-tasks-Store-insert">mcp.tasks.Store.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood#L205" target="_blank" rel="noopener" title="mcp.tasks.Store.insert on GitHub">pkg/mcp/tasks/server.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.Store.insert(mut s: Store, move task: DetailedTask, now_ns: u64) fails { Error }
```

Inserts a new `task` created at `now_ns`.

Evicts an expired entry with the same `task_id` (and all expired entries when at capacity).
Fails with `InvalidConfig` for invalid fields or a duplicate live `task_id`, and with
`LimitExceeded` when `max_tasks` live entries are already stored.

<div class="ref-item" id="mcp-tasks-Store-len" data-of="mcp.tasks.Store"><a class="ref-name" href="#mcp-tasks-Store-len">mcp.tasks.Store.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood#L171" target="_blank" rel="noopener" title="mcp.tasks.Store.len on GitHub">pkg/mcp/tasks/server.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.Store.len(s: Store) -> u64
```

Returns the number of entries currently stored (including any not-yet-evicted expired entries).

<div class="ref-item" id="mcp-tasks-Store-new" data-of="mcp.tasks.Store"><a class="ref-name" href="#mcp-tasks-Store-new">mcp.tasks.Store.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood#L156" target="_blank" rel="noopener" title="mcp.tasks.Store.new on GitHub">pkg/mcp/tasks/server.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.Store.new(config: Store.Config = Store.Config {}) -> Store fails { Error }
```

Creates a new `Store` with `config`. Fails with `Error.Kind.InvalidConfig` if `max_tasks == 0`
or `max_task_id_bytes == 0`.

<div class="ref-item" id="mcp-tasks-Store-remove" data-of="mcp.tasks.Store"><a class="ref-name" href="#mcp-tasks-Store-remove">mcp.tasks.Store.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood#L281" target="_blank" rel="noopener" title="mcp.tasks.Store.remove on GitHub">pkg/mcp/tasks/server.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.Store.remove(mut s: Store, task_id: str) -> Option<DetailedTask>
```

Removes `task_id` from the store, returning its last stored `DetailedTask` if present.

<div class="ref-item" id="mcp-tasks-Store-transition" data-of="mcp.tasks.Store"><a class="ref-name" href="#mcp-tasks-Store-transition">mcp.tasks.Store.transition</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood#L251" target="_blank" rel="noopener" title="mcp.tasks.Store.transition on GitHub">pkg/mcp/tasks/server.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.Store.transition(mut s: Store, move next: DetailedTask, now_ns: u64) fails { Error }
```

Replaces an existing live task with `next`, enforcing `Status.can_transition` and preserving
the original creation timestamp used for `ttl_ms` eviction.

Fails with `NotFound` if missing or expired at `now_ns`, and with `InvalidTransition` (leaving
the stored task unchanged) when transitioning out of a terminal status.

</div>

<div class="ref-item" id="mcp-tasks-Store-Config"><a class="ref-name" href="#mcp-tasks-Store-Config">mcp.tasks.Store.Config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood#L132" target="_blank" rel="noopener" title="mcp.tasks.Store.Config on GitHub">pkg/mcp/tasks/server.blood ↗</a></div>

```blood sig
pub struct mcp.tasks.Store.Config { max_tasks: u64, max_task_id_bytes: u64 }
```

Configuration for the bounded in-memory `Store`.

- `max_tasks: u64`: Maximum number of retained tasks. Must be greater than 0.
- `max_task_id_bytes: u64`: Maximum accepted `task_id` length in bytes. Must be greater than 0.

<div class="ref-item" id="mcp-tasks-Task"><a class="ref-name" href="#mcp-tasks-Task">mcp.tasks.Task</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L114" target="_blank" rel="noopener" title="mcp.tasks.Task on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub struct mcp.tasks.Task { task_id: str, status: Status, status_message: std.Option<str>, created_at: str, last_updated_at: str, ttl_ms: std.Option<u64>, poll_interval_ms: std.Option<u64> }
```

Base task metadata returned by `CreateTaskResult` (`resultType: "task"`).

- `ttl_ms: std.Option<u64>`: Time-to-live from creation in positive integer milliseconds, or `.None` for `null` (unlimited).
- `poll_interval_ms: std.Option<u64>`: Suggested polling interval in positive integer milliseconds (omitted on the wire when `.None`).

<div class="ref-item" id="mcp-tasks-UpdateParams"><a class="ref-name" href="#mcp-tasks-UpdateParams">mcp.tasks.UpdateParams</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L185" target="_blank" rel="noopener" title="mcp.tasks.UpdateParams on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub struct mcp.tasks.UpdateParams { task_id: str, input_responses: mcp.JsonObject }
```

Decoded parameters of a `tasks/update` request.

<div class="ref-item" id="mcp-testing-Pair"><a class="ref-name" href="#mcp-testing-Pair">mcp.testing.Pair</a><a class="ref-of" href="#of-mcp-testing-Pair">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/testing/testing.blood#L12" target="_blank" rel="noopener" title="mcp.testing.Pair on GitHub">pkg/mcp/testing/testing.blood ↗</a></div>

```blood sig
pub struct mcp.testing.Pair { client: mcp.client.Client, server: mcp.Session }
```

Deterministic, in-memory duplex harness connecting a `mcp.client.Client` and a `mcp.Session`
without sockets, pipes, or timers.

<div class="ref-members" id="of-mcp-testing-Pair">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-testing-Pair-new" data-of="mcp.testing.Pair"><a class="ref-name" href="#mcp-testing-Pair-new">mcp.testing.Pair.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/testing/testing.blood#L18" target="_blank" rel="noopener" title="mcp.testing.Pair.new on GitHub">pkg/mcp/testing/testing.blood ↗</a></div>

```blood sig
pub fn mcp.testing.Pair.new(move client: mcp.client.Client, move server: mcp.Session) -> Pair
```

Wraps `client` and `server` in a new in-memory `Pair`.

<div class="ref-item" id="mcp-testing-Pair-pump" data-of="mcp.testing.Pair"><a class="ref-name" href="#mcp-testing-Pair-pump">mcp.testing.Pair.pump</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/testing/testing.blood#L48" target="_blank" rel="noopener" title="mcp.testing.Pair.pump on GitHub">pkg/mcp/testing/testing.blood ↗</a></div>

```blood sig
pub fn mcp.testing.Pair.pump(mut p: Pair, max_rounds: u64 = 32) -> PumpResult
```

Alternates `pump_client_to_server` and `pump_server_to_client` until neither side has queued
outbound frames or `max_rounds` rounds complete.

<div class="ref-item" id="mcp-testing-Pair-pump_client_to_server" data-of="mcp.testing.Pair"><a class="ref-name" href="#mcp-testing-Pair-pump_client_to_server">mcp.testing.Pair.pump_client_to_server</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/testing/testing.blood#L23" target="_blank" rel="noopener" title="mcp.testing.Pair.pump_client_to_server on GitHub">pkg/mcp/testing/testing.blood ↗</a></div>

```blood sig
pub fn mcp.testing.Pair.pump_client_to_server(mut p: Pair) -> Vec<mcp.Event>
```

Drains all queued outbound frames from `p.client` and feeds them to `p.server` in FIFO order.

<div class="ref-item" id="mcp-testing-Pair-pump_server_to_client" data-of="mcp.testing.Pair"><a class="ref-name" href="#mcp-testing-Pair-pump_server_to_client">mcp.testing.Pair.pump_server_to_client</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/testing/testing.blood#L35" target="_blank" rel="noopener" title="mcp.testing.Pair.pump_server_to_client on GitHub">pkg/mcp/testing/testing.blood ↗</a></div>

```blood sig
pub fn mcp.testing.Pair.pump_server_to_client(mut p: Pair) -> Vec<mcp.client.Event>
```

Drains all queued outbound frames from `p.server` and feeds them to `p.client` in FIFO order.

</div>

<div class="ref-item" id="mcp-testing-PumpResult"><a class="ref-name" href="#mcp-testing-PumpResult">mcp.testing.PumpResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/testing/testing.blood#L5" target="_blank" rel="noopener" title="mcp.testing.PumpResult on GitHub">pkg/mcp/testing/testing.blood ↗</a></div>

```blood sig
pub struct mcp.testing.PumpResult { server_events: std.Vec<mcp.Event>, client_events: std.Vec<mcp.client.Event> }
```

Events collected by `Pair.pump` in deterministic delivery order.

<div class="ref-item" id="mcp-Tool"><a class="ref-name" href="#mcp-Tool">mcp.Tool</a><a class="ref-of" href="#of-mcp-Tool">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L31" target="_blank" rel="noopener" title="mcp.Tool on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Tool { name: str, title: std.Option<str>, description: std.Option<str>, input_schema: Schema, output_schema: std.Option<JsonObject>, annotations: std.Option<mcp.Tool.Annotations>, meta: std.Option<JsonObject>, visibility: mcp.Tool.Visibility }
```

Definition of a callable MCP tool.

- `output_schema: std.Option<JsonObject>`: Optional JSON Schema object describing `structuredContent` (SEP-2106 allows any JSON Schema 2020-12 object on `2026-07-28`; passed through as-is, so use top-level `"type": "object"` when serving handshake-era `2025-*` clients). Does not apply when `isError` is `true`.
- `meta: std.Option<JsonObject>`: Optional `_meta` object emitted on `tools/list`.
- `visibility: mcp.Tool.Visibility`: Whether this tool appears in `tools/list` (`.Unlisted` tools remain callable).

<div class="ref-members" id="of-mcp-Tool">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Tool-new" data-of="mcp.Tool"><a class="ref-name" href="#mcp-Tool-new">mcp.Tool.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L48" target="_blank" rel="noopener" title="mcp.Tool.new on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.new(move name: str, move description: str, move input_schema: Schema) -> Tool
```

Creates a `Tool` with a name, description, and validated input schema.

<div class="ref-item" id="mcp-Tool-with_annotations" data-of="mcp.Tool"><a class="ref-name" href="#mcp-Tool-with_annotations">mcp.Tool.with_annotations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L62" target="_blank" rel="noopener" title="mcp.Tool.with_annotations on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.with_annotations(move t: Tool, move annotations: Tool.Annotations) -> Tool
```

Returns `t` with `annotations` set.

<div class="ref-item" id="mcp-Tool-with_meta" data-of="mcp.Tool"><a class="ref-name" href="#mcp-Tool-with_meta">mcp.Tool.with_meta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L72" target="_blank" rel="noopener" title="mcp.Tool.with_meta on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.with_meta(move t: Tool, move meta: JsonObject) -> Tool
```

Returns `t` with `meta` (`_meta`) set.

<div class="ref-item" id="mcp-Tool-with_output_schema" data-of="mcp.Tool"><a class="ref-name" href="#mcp-Tool-with_output_schema">mcp.Tool.with_output_schema</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L57" target="_blank" rel="noopener" title="mcp.Tool.with_output_schema on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.with_output_schema(move t: Tool, move schema: JsonObject) -> Tool
```

Returns `t` with `output_schema` set.

<div class="ref-item" id="mcp-Tool-with_title" data-of="mcp.Tool"><a class="ref-name" href="#mcp-Tool-with_title">mcp.Tool.with_title</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L67" target="_blank" rel="noopener" title="mcp.Tool.with_title on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.with_title(move t: Tool, move title: str) -> Tool
```

Returns `t` with `title` set.

<div class="ref-item" id="mcp-Tool-with_visibility" data-of="mcp.Tool"><a class="ref-name" href="#mcp-Tool-with_visibility">mcp.Tool.with_visibility</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L77" target="_blank" rel="noopener" title="mcp.Tool.with_visibility on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.with_visibility(move t: Tool, visibility: Tool.Visibility) -> Tool
```

Returns `t` with `visibility` set.

</div>

<div class="ref-item" id="mcp-Tool-Annotations"><a class="ref-name" href="#mcp-Tool-Annotations">mcp.Tool.Annotations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L7" target="_blank" rel="noopener" title="mcp.Tool.Annotations on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Tool.Annotations { title: std.Option<str>, read_only_hint: std.Option<bool>, destructive_hint: std.Option<bool>, idempotent_hint: std.Option<bool>, open_world_hint: std.Option<bool> }
```

Optional behavioral hints attached to a `Tool`.

<div class="ref-item" id="mcp-Tool-Call"><a class="ref-name" href="#mcp-Tool-Call">mcp.Tool.Call</a><a class="ref-of" href="#of-mcp-Tool-Call">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L82" target="_blank" rel="noopener" title="mcp.Tool.Call on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub struct mcp.Tool.Call { id: mcp.CallId, name: str, arguments_raw: str, meta: mcp.RequestMetadata, input: std.Option<mcp.InputContinuation> }
```

Inbound `tools/call` request yielded by `Session.feed`.

- `arguments_raw: str`: Validated, compact JSON object string (`"{}"` when `arguments` was omitted).
- `input: std.Option<mcp.InputContinuation>`: Optional `2026-07-28` multi-round-trip `inputResponses` / `requestState` from `params`.

<div class="ref-members" id="of-mcp-Tool-Call">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Tool-Call-decode" data-of="mcp.Tool.Call"><a class="ref-name" href="#mcp-Tool-Call-decode">mcp.Tool.Call.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L93" target="_blank" rel="noopener" title="mcp.Tool.Call.decode on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.Call.decode<T: std.Json>(call: Tool.Call) -> T fails { std.json.Bad }
```

Decodes `call.arguments_raw` into `T`, preserving `std.json.Bad` for diagnostics.

</div>

<div class="ref-item" id="mcp-Tool-Result"><a class="ref-name" href="#mcp-Tool-Result">mcp.Tool.Result</a><a class="ref-of" href="#of-mcp-Tool-Result">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L120" target="_blank" rel="noopener" title="mcp.Tool.Result on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub struct mcp.Tool.Result { content: std.Vec<mcp.Content>, structured: std.Option<mcp.JsonValue>, status: Status, meta: std.Option<mcp.JsonObject> }
```

Result returned from a `tools/call` invocation.

- `structured: std.Option<mcp.JsonValue>`: Optional `structuredContent` JSON value. `.Some(null)` emits `"structuredContent":null`, while `.None` omits the field. Passed through as-is across eras; handshake-era `2025-*` clients expect a JSON object, while `2026-07-28` (SEP-2106) allows any JSON value.
- `meta: std.Option<mcp.JsonObject>`: Optional `_meta` object emitted on the `tools/call` result. On `2026-07-28`, entries are merged with the server-owned `io.modelcontextprotocol/serverInfo` (any caller-supplied `io.modelcontextprotocol/serverInfo` entry is stripped).

<div class="ref-members" id="of-mcp-Tool-Result">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Tool-Result-error" data-of="mcp.Tool.Result"><a class="ref-name" href="#mcp-Tool-Result-error">mcp.Tool.Result.error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L139" target="_blank" rel="noopener" title="mcp.Tool.Result.error on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.Result.error(move message: str) -> Tool.Result
```

Builds an error `Tool.Result` (`isError: true`) containing one text block.

<div class="ref-item" id="mcp-Tool-Result-is_error" data-of="mcp.Tool.Result"><a class="ref-name" href="#mcp-Tool-Result-is_error">mcp.Tool.Result.is_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L155" target="_blank" rel="noopener" title="mcp.Tool.Result.is_error on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.Result.is_error(r: Tool.Result) -> bool
```

Reports whether `r` represents a tool-level error (`isError: true`).

<div class="ref-item" id="mcp-Tool-Result-structured" data-of="mcp.Tool.Result"><a class="ref-name" href="#mcp-Tool-Result-structured">mcp.Tool.Result.structured</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L144" target="_blank" rel="noopener" title="mcp.Tool.Result.structured on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.Result.structured<T: std.Json>(value: T) -> Tool.Result fails { Error }
```

Builds a successful `Tool.Result` with `structuredContent` and a compact JSON text fallback.

<div class="ref-item" id="mcp-Tool-Result-text" data-of="mcp.Tool.Result"><a class="ref-name" href="#mcp-Tool-Result-text">mcp.Tool.Result.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L134" target="_blank" rel="noopener" title="mcp.Tool.Result.text on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Tool.Result.text(move text: str) -> Tool.Result
```

Builds a successful `Tool.Result` containing one text block.

</div>


## Enums

<div class="ref-item" id="mcp-CachePolicy-Scope"><a class="ref-name" href="#mcp-CachePolicy-Scope">mcp.CachePolicy.Scope</a><a class="ref-of" href="#of-mcp-CachePolicy-Scope">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L316" target="_blank" rel="noopener" title="mcp.CachePolicy.Scope on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub enum mcp.CachePolicy.Scope { Private, Public }
```

Caching scope for `2026-07-28` `CacheableResult` responses (`cacheScope`).

`Private` restricts reuse to the same authorization context. `Public` authorizes any client or
shared intermediary (such as a gateway or caching proxy) to reuse responses across authorization
contexts; use it only when no cacheable response contains user-specific data.

<div class="ref-members" id="of-mcp-CachePolicy-Scope">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-CachePolicy-Scope-to_str" data-of="mcp.CachePolicy.Scope"><a class="ref-name" href="#mcp-CachePolicy-Scope-to_str">mcp.CachePolicy.Scope.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L322" target="_blank" rel="noopener" title="mcp.CachePolicy.Scope.to_str on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.CachePolicy.Scope.to_str(scope: CachePolicy.Scope) -> str
```

Returns the wire string for `scope` (`"private"` or `"public"`).

</div>

<div class="ref-item" id="mcp-ChangePolicy"><a class="ref-name" href="#mcp-ChangePolicy">mcp.ChangePolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/catalog.blood#L6" target="_blank" rel="noopener" title="mcp.ChangePolicy on GitHub">pkg/mcp/catalog.blood ↗</a></div>

```blood sig
pub enum mcp.ChangePolicy { Fixed, Notify }
```

Whether a server advertises and emits `*/list_changed` notifications.

<div class="ref-item" id="mcp-client-CallOutcome"><a class="ref-name" href="#mcp-client-CallOutcome">mcp.client.CallOutcome</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L191" target="_blank" rel="noopener" title="mcp.client.CallOutcome on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub enum mcp.client.CallOutcome { Complete { result: ToolResult }, InputRequired { required: InputRequired }, Other { result_type: str, raw: mcp.JsonObject } }
```

Open outcome of a `tools/call` response, preserving future `resultType` values.

<div class="ref-item" id="mcp-client-Content"><a class="ref-name" href="#mcp-client-Content">mcp.client.Content</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L151" target="_blank" rel="noopener" title="mcp.client.Content on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub enum mcp.client.Content { Text { text: str }, Image { data_base64: str, mime_type: str }, Audio { data_base64: str, mime_type: str }, Resource { resource: mcp.Resource.Contents }, ResourceLink { uri: str, name: str, description: std.Option<str>, mime_type: std.Option<str> }, Unknown { kind: str, raw: mcp.JsonObject } }
```

Open content block in a tool result or prompt message.

- `Unknown { kind: str, raw: mcp.JsonObject }`: Any content block whose `type` is unrecognized, preserved verbatim.

<div class="ref-item" id="mcp-client-Error-Kind"><a class="ref-name" href="#mcp-client-Error-Kind">mcp.client.Error.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/error.blood#L37" target="_blank" rel="noopener" title="mcp.client.Error.Kind on GitHub">pkg/mcp/client/error.blood ↗</a></div>

```blood sig
pub enum mcp.client.Error.Kind { Protocol { code: i32, data: std.Option<str> }, Http { status: u16, kind: mcp.client.HttpKind }, Transport, Closed { stderr_tail: std.Option<str> }, ReplyLost, Interrupted, VersionMismatch { supported: std.Vec<str> }, InvalidMessage, LimitExceeded, InvalidConfig, OAuth }
```

Category of a client-side `Error`.

<div class="ref-item" id="mcp-client-Event"><a class="ref-name" href="#mcp-client-Event">mcp.client.Event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L367" target="_blank" rel="noopener" title="mcp.client.Event on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub enum mcp.client.Event { Ready { version: str, era: mcp.Version.Era, discover: std.Option<DiscoverResult> }, ProbeFallback { call: CallId, reason: str }, Response { call: CallId, response: Response }, Failed { call: CallId, error: Error }, Progress { call: std.Option<CallId>, token: mcp.Progress.Token, progress: mcp.Progress }, ListChanged { kind: mcp.ListKind }, Notification { method: str, params: std.Option<mcp.JsonValue> }, InvalidMessage { error: Error } }
```

Event yielded by `Client.feed`, `Client.fail_call`, `Client.stream_ended`, and `Client.close`.

- `Ready { version: str, era: mcp.Version.Era, discover: std.Option<DiscoverResult> }`: Negotiation finished and the client is ready to send requests.
- `ProbeFallback { call: CallId, reason: str }`: `Auto` probe received a legacy-indicating JSON-RPC error and queued `initialize`.
- `Response { call: CallId, response: Response }`: A pending request completed with a decoded result.
- `Failed { call: CallId, error: Error }`: A pending request failed (protocol error, decode error, `ReplyLost`, or `Closed`).
- `Progress { call: std.Option<CallId>, token: mcp.Progress.Token, progress: mcp.Progress }`: Inbound `notifications/progress`, yielded in strict arrival order before any later reply.
- `ListChanged { kind: mcp.ListKind }`: Inbound `notifications/*/list_changed`.
- `Notification { method: str, params: std.Option<mcp.JsonValue> }`: Any other inbound JSON-RPC notification, preserved verbatim.
- `InvalidMessage { error: Error }`: An inbound frame could not be parsed (including JSON-RPC batches or oversized messages).

<div class="ref-item" id="mcp-client-Execution"><a class="ref-name" href="#mcp-client-Execution">mcp.client.Execution</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/error.blood#L19" target="_blank" rel="noopener" title="mcp.client.Execution on GitHub">pkg/mcp/client/error.blood ↗</a></div>

```blood sig
pub enum mcp.client.Execution { NotStarted, MayHaveRun }
```

Whether a failed request may have started executing on the server.

- `NotStarted`: The request never left the client (or was rejected before execution could begin).
- `MayHaveRun`: The request was handed to the transport; do not blindly retry non-idempotent calls.

<div class="ref-item" id="mcp-client-HeaderType"><a class="ref-name" href="#mcp-client-HeaderType">mcp.client.HeaderType</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L388" target="_blank" rel="noopener" title="mcp.client.HeaderType on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub enum mcp.client.HeaderType { String, Integer, Boolean }
```

Primitive JSON Schema type permitted on an `x-mcp-header` property (MCP `2026-07-28`).

<div class="ref-item" id="mcp-client-HttpKind"><a class="ref-name" href="#mcp-client-HttpKind">mcp.client.HttpKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/error.blood#L28" target="_blank" rel="noopener" title="mcp.client.HttpKind on GitHub">pkg/mcp/client/error.blood ↗</a></div>

```blood sig
pub enum mcp.client.HttpKind { Auth, Forbidden, SessionExpired, Other }
```

Sub-category of an HTTP-level `Error.Kind.Http`.

<div class="ref-item" id="mcp-client-Phase"><a class="ref-name" href="#mcp-client-Phase">mcp.client.Phase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L340" target="_blank" rel="noopener" title="mcp.client.Phase on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub enum mcp.client.Phase { Idle, Probing { call: CallId }, Initializing { call: CallId }, Ready { version: str, era: mcp.Version.Era }, Closed { reason: str } }
```

Lifecycle phase of a `Client`.

<div class="ref-item" id="mcp-client-Prior"><a class="ref-name" href="#mcp-client-Prior">mcp.client.Prior</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L34" target="_blank" rel="noopener" title="mcp.client.Prior on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub enum mcp.client.Prior { Legacy, Modern { discover: std.Option<DiscoverResult> } }
```

Optional cached era hint supplied by a caller to skip the `Auto` probe.

- `Legacy`: Server was previously confirmed to be handshake-era.
- `Modern { discover: std.Option<DiscoverResult> }`: Server was previously confirmed to speak `2026-07-28`, with an optional cached `server/discover` result.

<div class="ref-item" id="mcp-client-ProbeVerdict"><a class="ref-name" href="#mcp-client-ProbeVerdict">mcp.client.ProbeVerdict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/error.blood#L107" target="_blank" rel="noopener" title="mcp.client.ProbeVerdict on GitHub">pkg/mcp/client/error.blood ↗</a></div>

```blood sig
pub enum mcp.client.ProbeVerdict { Modern, Legacy, VersionMismatch { supported: std.Vec<str> }, Auth { status: u16, kind: HttpKind }, Transient { status: u16, allow_legacy_fallback: bool }, Failed { error: Error } }
```

Outcome of classifying an HTTP response to an `Auto`-mode `server/discover` probe.

- `Modern`: Server responded as a modern (`2026-07-28`) endpoint; feed the JSON-RPC body into `Client`.
- `Legacy`: Server rejected `server/discover` in a way that indicates a handshake-era server.
- `VersionMismatch { supported: std.Vec<str> }`: Server returned JSON-RPC `-32022` with its supported modern protocol versions.
- `Auth { status: u16, kind: HttpKind }`: Authentication or authorization error (`401` or `403`); never treat as legacy.
- `Transient { status: u16, allow_legacy_fallback: bool }`: Transient or server error (`408`, `429`, or `5xx`); never cache as legacy.  `allow_legacy_fallback` is `false` for `408` and `429` (never fall back to legacy) and `true` for `>= 500` (a runner may try a fresh-transport handshake attempt, uncached).
- `Failed { error: Error }`: Any other unexpected HTTP status or JSON-RPC error.

<div class="ref-item" id="mcp-client-ProtocolMode"><a class="ref-name" href="#mcp-client-ProtocolMode">mcp.client.ProtocolMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L21" target="_blank" rel="noopener" title="mcp.client.ProtocolMode on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub enum mcp.client.ProtocolMode { Auto, Legacy, Modern }
```

Protocol negotiation mode for `Client`.

- `Auto`: Probe with `server/discover` (`2026-07-28`) and fall back to legacy `initialize` on `-32601` / `-32602` / `-32600` or `Client.probe_timed_out`.
- `Legacy`: Send handshake-era `initialize` offering `2025-11-25` and accept `2024-11-05`, `2025-03-26`, `2025-06-18`, or `2025-11-25`.
- `Modern`: Speak `2026-07-28` directly without probing or sending `initialize`.

<div class="ref-item" id="mcp-client-Response"><a class="ref-name" href="#mcp-client-Response">mcp.client.Response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L350" target="_blank" rel="noopener" title="mcp.client.Response on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub enum mcp.client.Response { Discover { result: DiscoverResult }, Tools { page: ToolPage }, CallTool { outcome: CallOutcome }, Resources { page: ResourcePage }, ResourceTemplates { page: TemplatePage }, ReadResource { result: ResourceRead }, Prompts { page: PromptPage }, GetPrompt { result: PromptResult }, InputRequired { required: InputRequired }, Raw { value: mcp.JsonValue } }
```

Typed payload of a completed request yielded in `Event.Response`.

- `InputRequired { required: InputRequired }`: `2026-07-28` `input_required` result returned by `resources/read` or `prompts/get` (`tools/call` delivers it via `CallTool { outcome: .InputRequired { .. } }`).

<div class="ref-item" id="mcp-Content"><a class="ref-name" href="#mcp-Content">mcp.Content</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L98" target="_blank" rel="noopener" title="mcp.Content on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub enum mcp.Content { Text { text: str }, Image { data_base64: str, mime_type: str }, Audio { data_base64: str, mime_type: str }, Resource { resource: mcp.Resource.Contents }, ResourceLink { uri: str, name: str, description: std.Option<str>, mime_type: std.Option<str> } }
```

One content block in a tool result or prompt message.

<div class="ref-item" id="mcp-Error-Kind"><a class="ref-name" href="#mcp-Error-Kind">mcp.Error.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/error.blood#L29" target="_blank" rel="noopener" title="mcp.Error.Kind on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub enum mcp.Error.Kind { InvalidSchema, InvalidJsonObject, InvalidJsonValue, EmptyName, DuplicateTool, DuplicateResource, DuplicateTemplate, DuplicatePrompt, InvalidConfig }
```

Category of a host-side `mcp.Error` raised during construction or validation.

<div class="ref-item" id="mcp-Event"><a class="ref-name" href="#mcp-Event">mcp.Event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L140" target="_blank" rel="noopener" title="mcp.Event on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub enum mcp.Event { Initialized { version: Version, client: Implementation }, CallTool { call: mcp.Tool.Call }, ListResources { request: ListRequest }, ReadResource { request: mcp.Resource.Read }, ListPrompts { request: ListRequest }, GetPrompt { request: mcp.Prompt.Get }, Request { request: RawRequest }, Cancelled { call: std.Option<CallId>, request_id: jsonrpc.Id, reason: std.Option<str> }, LogLevelChanged { level: LogLevel } }
```

Application-level event yielded by `Session.feed`.

<div class="ref-item" id="mcp-events-DeliveryMode"><a class="ref-name" href="#mcp-events-DeliveryMode">mcp.events.DeliveryMode</a><a class="ref-of" href="#of-mcp-events-DeliveryMode">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L182" target="_blank" rel="noopener" title="mcp.events.DeliveryMode on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub enum mcp.events.DeliveryMode { Poll, Push, Webhook, Other { name: str } }
```

Delivery mode supported by an `EventType`. Open to future modes via `Other`.

<div class="ref-members" id="of-mcp-events-DeliveryMode">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-events-DeliveryMode-parse" data-of="mcp.events.DeliveryMode"><a class="ref-name" href="#mcp-events-DeliveryMode-parse">mcp.events.DeliveryMode.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L190" target="_blank" rel="noopener" title="mcp.events.DeliveryMode.parse on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub fn mcp.events.DeliveryMode.parse(raw: str) -> DeliveryMode
```

Parses a wire delivery mode string, preserving unknown future values in `Other`.

<div class="ref-item" id="mcp-events-DeliveryMode-to_str" data-of="mcp.events.DeliveryMode"><a class="ref-name" href="#mcp-events-DeliveryMode-to_str">mcp.events.DeliveryMode.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L200" target="_blank" rel="noopener" title="mcp.events.DeliveryMode.to_str on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub fn mcp.events.DeliveryMode.to_str(mode: DeliveryMode) -> str
```

Returns the wire string representation of `mode`.

</div>

<div class="ref-item" id="mcp-events-Error-Kind"><a class="ref-name" href="#mcp-events-Error-Kind">mcp.events.Error.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L104" target="_blank" rel="noopener" title="mcp.events.Error.Kind on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub enum mcp.events.Error.Kind { InvalidConfig, InvalidMessage, InvalidSecret, EmptyName, DuplicateEvent, EmptyDelivery, InvalidSchema }
```

Category of an `mcp.events.Error`.

<div class="ref-item" id="mcp-events-ServerRequest"><a class="ref-name" href="#mcp-events-ServerRequest">mcp.events.ServerRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L496" target="_blank" rel="noopener" title="mcp.events.ServerRequest on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub enum mcp.events.ServerRequest { List { cursor: std.Option<str> }, Poll { params: PollParams }, Stream { params: StreamParams }, Subscribe { params: SubscribeParams }, Unsubscribe { params: UnsubscribeParams } }
```

Parsed inbound `events/*` server request produced by `parse_request`.

<div class="ref-item" id="mcp-events-StreamMessage"><a class="ref-name" href="#mcp-events-StreamMessage">mcp.events.StreamMessage</a><a class="ref-of" href="#of-mcp-events-StreamMessage">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L327" target="_blank" rel="noopener" title="mcp.events.StreamMessage on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub enum mcp.events.StreamMessage { Active { subscription_id: SubscriptionId, cursor: std.Option<str>, truncated: bool, heartbeat_ms: u64 }, Event { subscription_id: SubscriptionId, occurrence: Occurrence }, Heartbeat { subscription_id: SubscriptionId, cursor: std.Option<str> }, Error { subscription_id: SubscriptionId, error: jsonrpc.RpcError }, Terminated { subscription_id: SubscriptionId, error: jsonrpc.RpcError }, ListChanged { meta: std.Option<mcp.JsonObject> } }
```

Decoded `notifications/events/*` message.

- `Active { subscription_id: SubscriptionId, cursor: std.Option<str>, truncated: bool, heartbeat_ms: u64 }`: `notifications/events/active`: confirms a push stream, or signals a gap (`truncated: true`).
- `Event { subscription_id: SubscriptionId, occurrence: Occurrence }`: `notifications/events/event`: one delivered occurrence on a push stream.
- `Heartbeat { subscription_id: SubscriptionId, cursor: std.Option<str> }`: `notifications/events/heartbeat`: keepalive advancing the cursor.
- `Error { subscription_id: SubscriptionId, error: jsonrpc.RpcError }`: `notifications/events/error`: recoverable error; the stream stays open.
- `Terminated { subscription_id: SubscriptionId, error: jsonrpc.RpcError }`: `notifications/events/terminated`: the subscription has ended.
- `ListChanged { meta: std.Option<mcp.JsonObject> }`: `notifications/events/list_changed`: emitted on `subscriptions/listen`.

<div class="ref-members" id="of-mcp-events-StreamMessage">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-events-StreamMessage-subscription_id" data-of="mcp.events.StreamMessage"><a class="ref-name" href="#mcp-events-StreamMessage-subscription_id">mcp.events.StreamMessage.subscription_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L362" target="_blank" rel="noopener" title="mcp.events.StreamMessage.subscription_id on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub fn mcp.events.StreamMessage.subscription_id(msg: StreamMessage) -> Option<SubscriptionId>
```

Returns the stream `SubscriptionId` for push-stream notifications, or `.None` for `ListChanged`.

</div>

<div class="ref-item" id="mcp-events-SubscriptionId"><a class="ref-name" href="#mcp-events-SubscriptionId">mcp.events.SubscriptionId</a><a class="ref-of" href="#of-mcp-events-SubscriptionId">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L287" target="_blank" rel="noopener" title="mcp.events.SubscriptionId on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub enum mcp.events.SubscriptionId { Int { value: i64 }, Str { value: str } }
```

Non-null JSON-RPC request ID carried in `_meta["io.modelcontextprotocol/subscriptionId"]`.

<div class="ref-members" id="of-mcp-events-SubscriptionId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-events-SubscriptionId-from_call" data-of="mcp.events.SubscriptionId"><a class="ref-name" href="#mcp-events-SubscriptionId-from_call">mcp.events.SubscriptionId.from_call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L293" target="_blank" rel="noopener" title="mcp.events.SubscriptionId.from_call on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub fn mcp.events.SubscriptionId.from_call(call: mcp.client.CallId) -> SubscriptionId
```

Builds a `SubscriptionId` from a client-side `mcp.client.CallId`.

<div class="ref-item" id="mcp-events-SubscriptionId-from_rpc_id" data-of="mcp.events.SubscriptionId"><a class="ref-name" href="#mcp-events-SubscriptionId-from_rpc_id">mcp.events.SubscriptionId.from_rpc_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L298" target="_blank" rel="noopener" title="mcp.events.SubscriptionId.from_rpc_id on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub fn mcp.events.SubscriptionId.from_rpc_id(id: jsonrpc.Id) -> Option<SubscriptionId>
```

Converts a `jsonrpc.Id` to a `SubscriptionId`, returning `.None` for `jsonrpc.Id.Null`.

<div class="ref-item" id="mcp-events-SubscriptionId-matches_call" data-of="mcp.events.SubscriptionId"><a class="ref-name" href="#mcp-events-SubscriptionId-matches_call">mcp.events.SubscriptionId.matches_call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L307" target="_blank" rel="noopener" title="mcp.events.SubscriptionId.matches_call on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub fn mcp.events.SubscriptionId.matches_call(id: SubscriptionId, call: mcp.client.CallId) -> bool
```

Reports whether `id` matches the JSON-RPC wire ID of `call`.

</div>

<div class="ref-item" id="mcp-events-TtlRequest"><a class="ref-name" href="#mcp-events-TtlRequest">mcp.events.TtlRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L375" target="_blank" rel="noopener" title="mcp.events.TtlRequest on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub enum mcp.events.TtlRequest { ServerDefault, NoExpiry, Millis { value: u64 } }
```

Suggested lifetime (`ttlMs`) on `events/subscribe`, distinguishing omitted from explicit `null`.

- `ServerDefault`: Omit `ttlMs` to accept the server's default TTL.
- `NoExpiry`: Send `ttlMs: null` to request a subscription with no expiry.
- `Millis { value: u64 }`: Send a finite `ttlMs` in milliseconds (must be `>= 1`).

<div class="ref-item" id="mcp-events-WebhookBody"><a class="ref-name" href="#mcp-events-WebhookBody">mcp.events.WebhookBody</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L487" target="_blank" rel="noopener" title="mcp.events.WebhookBody on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub enum mcp.events.WebhookBody { Event { occurrence: Occurrence }, Gap { cursor: std.Option<str> }, Terminated { error: jsonrpc.RpcError }, Verification { challenge: str } }
```

Body of a webhook HTTP POST: an `Occurrence` (no top-level `type`) or a control envelope.

<div class="ref-item" id="mcp-events-WebhookErrorCategory"><a class="ref-name" href="#mcp-events-WebhookErrorCategory">mcp.events.WebhookErrorCategory</a><a class="ref-of" href="#of-mcp-events-WebhookErrorCategory">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L417" target="_blank" rel="noopener" title="mcp.events.WebhookErrorCategory on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub enum mcp.events.WebhookErrorCategory { ConnectionRefused, Timeout, TlsError, Http4xx, Http5xx, ChallengeFailed }
```

Fixed category describing why a webhook delivery or verification failed.

<div class="ref-members" id="of-mcp-events-WebhookErrorCategory">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-events-WebhookErrorCategory-parse" data-of="mcp.events.WebhookErrorCategory"><a class="ref-name" href="#mcp-events-WebhookErrorCategory-parse">mcp.events.WebhookErrorCategory.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L427" target="_blank" rel="noopener" title="mcp.events.WebhookErrorCategory.parse on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub fn mcp.events.WebhookErrorCategory.parse(raw: str) -> Option<WebhookErrorCategory>
```

Parses a wire `WebhookErrorCategory` string, returning `.None` for unrecognized values.

<div class="ref-item" id="mcp-events-WebhookErrorCategory-to_str" data-of="mcp.events.WebhookErrorCategory"><a class="ref-name" href="#mcp-events-WebhookErrorCategory-to_str">mcp.events.WebhookErrorCategory.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L440" target="_blank" rel="noopener" title="mcp.events.WebhookErrorCategory.to_str on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub fn mcp.events.WebhookErrorCategory.to_str(cat: WebhookErrorCategory) -> str
```

Returns the wire string representation of `cat`.

</div>

<div class="ref-item" id="mcp-http-EraPolicy"><a class="ref-name" href="#mcp-http-EraPolicy">mcp.http.EraPolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L126" target="_blank" rel="noopener" title="mcp.http.EraPolicy on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub enum mcp.http.EraPolicy { Dual, ModernOnly }
```

Which MCP lifecycle eras `Server` accepts.

<div class="ref-item" id="mcp-http-Error-Kind"><a class="ref-name" href="#mcp-http-Error-Kind">mcp.http.Error.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L10" target="_blank" rel="noopener" title="mcp.http.Error.Kind on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub enum mcp.http.Error.Kind { InvalidConfig, InvalidHeader, InvalidSessionId, EmbeddedNewline, EventTooLarge, BodyTooLarge, InvalidUtf8 }
```

Category of a host-side `mcp.http.Error`.

<div class="ref-item" id="mcp-http-HeaderPolicy"><a class="ref-name" href="#mcp-http-HeaderPolicy">mcp.http.HeaderPolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L119" target="_blank" rel="noopener" title="mcp.http.HeaderPolicy on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub enum mcp.http.HeaderPolicy { Strict, IfPresent }
```

Whether `2026-07-28` SEP-2243 request metadata headers must be present or are only checked when
sent.

<div class="ref-item" id="mcp-http-Method"><a class="ref-name" href="#mcp-http-Method">mcp.http.Method</a><a class="ref-of" href="#of-mcp-http-Method">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L29" target="_blank" rel="noopener" title="mcp.http.Method on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub enum mcp.http.Method { Post, Get, Delete, Other }
```

HTTP request method recognized by the MCP Streamable HTTP endpoint.

<div class="ref-members" id="of-mcp-http-Method">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-http-Method-parse" data-of="mcp.http.Method"><a class="ref-name" href="#mcp-http-Method-parse">mcp.http.Method.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L37" target="_blank" rel="noopener" title="mcp.http.Method.parse on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub fn mcp.http.Method.parse(s: str) -> Method
```

Parses an HTTP method token (case-sensitive per RFC 9110).

</div>

<div class="ref-item" id="mcp-http-OriginPolicy"><a class="ref-name" href="#mcp-http-OriginPolicy">mcp.http.OriginPolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L110" target="_blank" rel="noopener" title="mcp.http.OriginPolicy on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub enum mcp.http.OriginPolicy { AllowAny, AllowList { origins: std.Vec<str> }, LoopbackOnly }
```

Policy applied when an inbound request includes an `Origin` header.

Requests without an `Origin` header are always permitted for non-browser clients.

<div class="ref-item" id="mcp-http-ResponseBody"><a class="ref-name" href="#mcp-http-ResponseBody">mcp.http.ResponseBody</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L92" target="_blank" rel="noopener" title="mcp.http.ResponseBody on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub enum mcp.http.ResponseBody { Empty, Json { bytes: std.Vec<u8> }, Sse { stream_id: u64, initial: std.Vec<u8> } }
```

Body produced by `Server.handle`.

<div class="ref-item" id="mcp-InputRequest"><a class="ref-name" href="#mcp-InputRequest">mcp.InputRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L27" target="_blank" rel="noopener" title="mcp.InputRequest on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub enum mcp.InputRequest { ElicitForm { message: str, requested_schema: JsonObject }, ElicitUrl { message: str, url: str }, Other { kind: str, raw: JsonObject } }
```

One server-to-client request inside `InputRequiredResult.inputRequests` (MCP `2026-07-28`).

- `ElicitForm { message: str, requested_schema: JsonObject }`: Form-mode `elicitation/create` (`mode: "form"`, or omitted on the wire when decoding).  `requested_schema` is kept as a `JsonObject` and checked only for top-level `"type": "object"` and an object-valued `"properties"` field; callers own full JSON Schema rendering and validation.
- `ElicitUrl { message: str, url: str }`: URL-mode `elicitation/create` (`mode: "url"`, no `elicitationId` in `2026-07-28`).
- `Other { kind: str, raw: JsonObject }`: Any other input request method (for example `sampling/createMessage`, `roots/list`, or a future extension method), preserved verbatim. `raw` must be a JSON object whose `"method"` string equals `kind`.

<div class="ref-item" id="mcp-InputResponse"><a class="ref-name" href="#mcp-InputResponse">mcp.InputResponse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L44" target="_blank" rel="noopener" title="mcp.InputResponse on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub enum mcp.InputResponse { Accept { content: std.Option<JsonObject> }, Decline, Cancel, Other { raw: JsonObject } }
```

One client response inside `params.inputResponses` (MCP `2026-07-28`).

- `Accept { content: std.Option<JsonObject> }`: Elicitation `action: "accept"`. `content` carries submitted form data for form mode and is `.None` (omitted on the wire) for URL mode.
- `Decline`: Elicitation `action: "decline"`.
- `Cancel`: Elicitation `action: "cancel"`.
- `Other { raw: JsonObject }`: Any non-elicitation or unrecognized input response object, preserved verbatim.

<div class="ref-item" id="mcp-LineFramer-End"><a class="ref-name" href="#mcp-LineFramer-End">mcp.LineFramer.End</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/frame.blood#L17" target="_blank" rel="noopener" title="mcp.LineFramer.End on GitHub">pkg/mcp/frame.blood ↗</a></div>

```blood sig
pub enum mcp.LineFramer.End { Line, TooLong, Empty }
```

Result of finishing the stream with `LineFramer.finish_into` at EOF.

- `Line`: A final non-blank line without a trailing `\n` was written to `out`.
- `TooLong`: A final overlong line without a trailing `\n` was discarded.
- `Empty`: No non-blank bytes remained.

<div class="ref-item" id="mcp-LineFramer-Step"><a class="ref-name" href="#mcp-LineFramer-Step">mcp.LineFramer.Step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/frame.blood#L6" target="_blank" rel="noopener" title="mcp.LineFramer.Step on GitHub">pkg/mcp/frame.blood ↗</a></div>

```blood sig
pub enum mcp.LineFramer.Step { Line { consumed: u64 }, TooLong { consumed: u64 }, NeedMore }
```

Result of feeding one byte chunk into `LineFramer.feed`.

- `Line { consumed: u64 }`: One non-blank line was written to `out`; `consumed` bytes of `chunk` were read.
- `TooLong { consumed: u64 }`: One overlong line ended at `\n` and was discarded; `consumed` bytes of `chunk` were read.
- `NeedMore`: The entire `chunk` was consumed without completing a non-blank or overlong line.

<div class="ref-item" id="mcp-ListKind"><a class="ref-name" href="#mcp-ListKind">mcp.ListKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L177" target="_blank" rel="noopener" title="mcp.ListKind on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub enum mcp.ListKind { Tools, Resources, Prompts }
```

Catalog list section that can emit a `notifications/*/list_changed` notification.

<div class="ref-item" id="mcp-LoggingPolicy"><a class="ref-name" href="#mcp-LoggingPolicy">mcp.LoggingPolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/catalog.blood#L13" target="_blank" rel="noopener" title="mcp.LoggingPolicy on GitHub">pkg/mcp/catalog.blood ↗</a></div>

```blood sig
pub enum mcp.LoggingPolicy { Disabled, Enabled { initial: LogLevel } }
```

Whether a server exposes `logging/setLevel` and `notifications/message`.

<div class="ref-item" id="mcp-LogLevel"><a class="ref-name" href="#mcp-LogLevel">mcp.LogLevel</a><a class="ref-of" href="#of-mcp-LogLevel">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L249" target="_blank" rel="noopener" title="mcp.LogLevel on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub enum mcp.LogLevel { Debug, Info, Notice, Warning, Error, Critical, Alert, Emergency }
```

RFC 5424 syslog severity levels used by MCP logging, ordered lowest to highest.

<div class="ref-members" id="of-mcp-LogLevel">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-LogLevel-parse" data-of="mcp.LogLevel"><a class="ref-name" href="#mcp-LogLevel-parse">mcp.LogLevel.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L290" target="_blank" rel="noopener" title="mcp.LogLevel.parse on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.LogLevel.parse(raw: str) -> Option<LogLevel>
```

Parses a wire severity name into a `LogLevel`, or `.None` if unknown.

<div class="ref-item" id="mcp-LogLevel-to_str" data-of="mcp.LogLevel"><a class="ref-name" href="#mcp-LogLevel-to_str">mcp.LogLevel.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L279" target="_blank" rel="noopener" title="mcp.LogLevel.to_str on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.LogLevel.to_str(level: LogLevel) -> str
```

Returns the wire severity name for `level` (for example `"warning"`).

</div>

<div class="ref-item" id="mcp-oauth-ApplicationType"><a class="ref-name" href="#mcp-oauth-ApplicationType">mcp.oauth.ApplicationType</a><a class="ref-of" href="#of-mcp-oauth-ApplicationType">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/registration.blood#L8" target="_blank" rel="noopener" title="mcp.oauth.ApplicationType on GitHub">pkg/mcp/oauth/registration.blood ↗</a></div>

```blood sig
pub enum mcp.oauth.ApplicationType { Native, Web }
```

OIDC / MCP `application_type` for client metadata.

<div class="ref-members" id="of-mcp-oauth-ApplicationType">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-oauth-ApplicationType-to_str" data-of="mcp.oauth.ApplicationType"><a class="ref-name" href="#mcp-oauth-ApplicationType-to_str">mcp.oauth.ApplicationType.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/registration.blood#L14" target="_blank" rel="noopener" title="mcp.oauth.ApplicationType.to_str on GitHub">pkg/mcp/oauth/registration.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.ApplicationType.to_str(t: ApplicationType) -> str
```

Returns the wire string for `t` (`"native"` or `"web"`).

</div>

<div class="ref-item" id="mcp-oauth-AuthChallenge-Kind"><a class="ref-name" href="#mcp-oauth-AuthChallenge-Kind">mcp.oauth.AuthChallenge.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/challenge.blood#L22" target="_blank" rel="noopener" title="mcp.oauth.AuthChallenge.Kind on GitHub">pkg/mcp/oauth/challenge.blood ↗</a></div>

```blood sig
pub enum mcp.oauth.AuthChallenge.Kind { Unauthorized, InsufficientScope }
```

Reason an HTTP response triggers MCP authorization.

- `Unauthorized`: HTTP `401 Unauthorized`.
- `InsufficientScope`: HTTP `403 Forbidden` with a `Bearer` challenge carrying `error="insufficient_scope"`.

<div class="ref-item" id="mcp-oauth-CallbackResponse"><a class="ref-name" href="#mcp-oauth-CallbackResponse">mcp.oauth.CallbackResponse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/flow.blood#L175" target="_blank" rel="noopener" title="mcp.oauth.CallbackResponse on GitHub">pkg/mcp/oauth/flow.blood ↗</a></div>

```blood sig
pub enum mcp.oauth.CallbackResponse { Authorized { code: str, iss: std.Option<str> }, Denied { error: CallbackError, iss: std.Option<str> } }
```

Validated authorization callback outcome. `std.Show` redacts `code`.

<div class="ref-item" id="mcp-oauth-ClientRegistration"><a class="ref-name" href="#mcp-oauth-ClientRegistration">mcp.oauth.ClientRegistration</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/registration.blood#L81" target="_blank" rel="noopener" title="mcp.oauth.ClientRegistration on GitHub">pkg/mcp/oauth/registration.blood ↗</a></div>

```blood sig
pub enum mcp.oauth.ClientRegistration { PreRegistered { credentials: ClientCredentials }, Cimd { client_id: str }, Dynamic { registration_endpoint: str } }
```

Selected client registration mechanism.

<div class="ref-item" id="mcp-oauth-Error-Kind"><a class="ref-name" href="#mcp-oauth-Error-Kind">mcp.oauth.Error.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/error.blood#L9" target="_blank" rel="noopener" title="mcp.oauth.Error.Kind on GitHub">pkg/mcp/oauth/error.blood ↗</a></div>

```blood sig
pub enum mcp.oauth.Error.Kind { InvalidConfig, InvalidUrl, InvalidChallenge, InvalidMetadata, ResourceMismatch, IssuerMismatch, UnsupportedPkce, InvalidRegistration, NoRegistrationMethod, InvalidCallback, StateMismatch, MissingIssuer, InvalidToken }
```

Category of an `mcp.oauth.Error`.

<div class="ref-item" id="mcp-oauth-TokenAction"><a class="ref-name" href="#mcp-oauth-TokenAction">mcp.oauth.TokenAction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/token.blood#L99" target="_blank" rel="noopener" title="mcp.oauth.TokenAction on GitHub">pkg/mcp/oauth/token.blood ↗</a></div>

```blood sig
pub enum mcp.oauth.TokenAction { Use, Refresh, Reauthorize }
```

Action chosen by `token_action` before sending an MCP HTTP request.

<div class="ref-item" id="mcp-oauth-TokenAuthMethod"><a class="ref-name" href="#mcp-oauth-TokenAuthMethod">mcp.oauth.TokenAuthMethod</a><a class="ref-of" href="#of-mcp-oauth-TokenAuthMethod">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/registration.blood#L23" target="_blank" rel="noopener" title="mcp.oauth.TokenAuthMethod on GitHub">pkg/mcp/oauth/registration.blood ↗</a></div>

```blood sig
pub enum mcp.oauth.TokenAuthMethod { Public, ClientSecretBasic, ClientSecretPost }
```

Token endpoint client authentication method.

- `Public`: Public client (`"none"` on the wire).
- `ClientSecretBasic`: HTTP Basic authentication (`"client_secret_basic"`).
- `ClientSecretPost`: Form-body credentials (`"client_secret_post"`).

<div class="ref-members" id="of-mcp-oauth-TokenAuthMethod">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-oauth-TokenAuthMethod-parse" data-of="mcp.oauth.TokenAuthMethod"><a class="ref-name" href="#mcp-oauth-TokenAuthMethod-parse">mcp.oauth.TokenAuthMethod.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/registration.blood#L42" target="_blank" rel="noopener" title="mcp.oauth.TokenAuthMethod.parse on GitHub">pkg/mcp/oauth/registration.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.TokenAuthMethod.parse(raw: str) -> Option<TokenAuthMethod>
```

Parses an OAuth `token_endpoint_auth_method` wire string.

<div class="ref-item" id="mcp-oauth-TokenAuthMethod-to_str" data-of="mcp.oauth.TokenAuthMethod"><a class="ref-name" href="#mcp-oauth-TokenAuthMethod-to_str">mcp.oauth.TokenAuthMethod.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/registration.blood#L33" target="_blank" rel="noopener" title="mcp.oauth.TokenAuthMethod.to_str on GitHub">pkg/mcp/oauth/registration.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.TokenAuthMethod.to_str(m: TokenAuthMethod) -> str
```

Returns the OAuth wire string for `m`.

</div>

<div class="ref-item" id="mcp-Outbound-Kind"><a class="ref-name" href="#mcp-Outbound-Kind">mcp.Outbound.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L154" target="_blank" rel="noopener" title="mcp.Outbound.Kind on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub enum mcp.Outbound.Kind { ImmediateReply, Reply { call: mcp.CallId }, CallNotification { call: mcp.CallId }, Notification }
```

Routing class of an outbound JSON-RPC message produced by `Session`.

<div class="ref-item" id="mcp-Phase"><a class="ref-name" href="#mcp-Phase">mcp.Phase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L19" target="_blank" rel="noopener" title="mcp.Phase on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub enum mcp.Phase { Uninitialized, Initializing { version: Version, client: Implementation }, Ready { version: Version, client: Implementation } }
```

Lifecycle phase of an MCP `Session`.

<div class="ref-item" id="mcp-process-Step"><a class="ref-name" href="#mcp-process-Step">mcp.process.Step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/process/process.blood#L58" target="_blank" rel="noopener" title="mcp.process.Step on GitHub">pkg/mcp/process/process.blood ↗</a></div>

```blood sig
pub enum mcp.process.Step { Event { event: mcp.client.Event }, Timeout, Closed { exit: std.Option<std.sys.Exit> } }
```

Outcome of one `Child.next` call.

- `Event { event: mcp.client.Event }`: One `mcp.client.Event` delivered in strict receive order.
- `Timeout`: The read timeout elapsed before an event or EOF arrived.
- `Closed { exit: std.Option<std.sys.Exit> }`: The child stream ended (or the leader exited with no pending stdout) and all buffered events (including failed-call events) were delivered.

<div class="ref-item" id="mcp-Progress-Token"><a class="ref-name" href="#mcp-Progress-Token">mcp.Progress.Token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L262" target="_blank" rel="noopener" title="mcp.Progress.Token on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub enum mcp.Progress.Token { Int { value: i64 }, Str { value: str } }
```

Opaque token correlating `notifications/progress` with an in-flight request.

<div class="ref-item" id="mcp-Prompt-Source"><a class="ref-name" href="#mcp-Prompt-Source">mcp.Prompt.Source</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/catalog.blood#L28" target="_blank" rel="noopener" title="mcp.Prompt.Source on GitHub">pkg/mcp/catalog.blood ↗</a></div>

```blood sig
pub enum mcp.Prompt.Source { Disabled, Static { items: std.Vec<mcp.Prompt> }, Dynamic }
```

Source of items returned by `prompts/list`.

<div class="ref-item" id="mcp-ReplyStatus"><a class="ref-name" href="#mcp-ReplyStatus">mcp.ReplyStatus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L169" target="_blank" rel="noopener" title="mcp.ReplyStatus on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub enum mcp.ReplyStatus { Queued, Cancelled, Unknown }
```

Outcome of calling `Session.reply_*` for a `CallId`.

<div class="ref-item" id="mcp-Resource-Contents"><a class="ref-name" href="#mcp-Resource-Contents">mcp.Resource.Contents</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L86" target="_blank" rel="noopener" title="mcp.Resource.Contents on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub enum mcp.Resource.Contents { Text { uri: str, mime_type: std.Option<str>, text: str, meta: std.Option<mcp.JsonObject> }, Blob { uri: str, mime_type: std.Option<str>, blob_base64: str, meta: std.Option<mcp.JsonObject> } }
```

Contents returned by `resources/read` or embedded in `Content.Resource`.

When `meta` is `.Some`, `_meta` is emitted on that item in both `resources/read` and embedded
`Content.Resource` blocks.

<div class="ref-item" id="mcp-Resource-Source"><a class="ref-name" href="#mcp-Resource-Source">mcp.Resource.Source</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/catalog.blood#L20" target="_blank" rel="noopener" title="mcp.Resource.Source on GitHub">pkg/mcp/catalog.blood ↗</a></div>

```blood sig
pub enum mcp.Resource.Source { Disabled, Static { items: std.Vec<mcp.Resource> }, Dynamic }
```

Source of items returned by `resources/list`.

<div class="ref-item" id="mcp-Role"><a class="ref-name" href="#mcp-Role">mcp.Role</a><a class="ref-of" href="#of-mcp-Role">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L191" target="_blank" rel="noopener" title="mcp.Role on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub enum mcp.Role { User, Assistant }
```

Speaker role for a `Prompt.Message`.

<div class="ref-members" id="of-mcp-Role">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Role-to_str" data-of="mcp.Role"><a class="ref-name" href="#mcp-Role-to_str">mcp.Role.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L197" target="_blank" rel="noopener" title="mcp.Role.to_str on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub fn mcp.Role.to_str(role: Role) -> str
```

Returns the wire string for `role` (`"user"` or `"assistant"`).

</div>

<div class="ref-item" id="mcp-skills-Error-Kind"><a class="ref-name" href="#mcp-skills-Error-Kind">mcp.skills.Error.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L52" target="_blank" rel="noopener" title="mcp.skills.Error.Kind on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub enum mcp.skills.Error.Kind { Mismatch { check: mcp.skills.MismatchKind, uri: str }, InvalidSkill, InvalidMessage, LimitExceeded, InvalidConfig }
```

Category of an `mcp.skills.Error`.

<div class="ref-item" id="mcp-skills-MismatchKind"><a class="ref-name" href="#mcp-skills-MismatchKind">mcp.skills.MismatchKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L39" target="_blank" rel="noopener" title="mcp.skills.MismatchKind on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub enum mcp.skills.MismatchKind { Unlisted, Size, Digest, Frontmatter }
```

Which read-time verification check failed for a skill file.

- `Unlisted`: The file URI is not listed in the held manifest (or escapes the skill's root).
- `Size`: The retrieved byte length differs from the manifest entry's `size`.
- `Digest`: The retrieved SHA-256 digest differs from the manifest entry's `digest`.
- `Frontmatter`: The `SKILL.md` YAML frontmatter is missing, invalid, or differs from `Skill.frontmatter`.

<div class="ref-item" id="mcp-skills-SkillResources"><a class="ref-name" href="#mcp-skills-SkillResources">mcp.skills.SkillResources</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L107" target="_blank" rel="noopener" title="mcp.skills.SkillResources on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub enum mcp.skills.SkillResources { Manifest { items: std.Vec<SkillResource> }, Dynamic }
```

The `resources` field of a `Skill` entry: a complete file manifest or `"dynamic"`.

<div class="ref-item" id="mcp-stdio-Error-Kind"><a class="ref-name" href="#mcp-stdio-Error-Kind">mcp.stdio.Error.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/runner.blood#L19" target="_blank" rel="noopener" title="mcp.stdio.Error.Kind on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub enum mcp.stdio.Error.Kind { Io, EmbeddedNewline, InvalidConfig }
```

Category of a `mcp.stdio.Error`.

<div class="ref-item" id="mcp-stdio-Input"><a class="ref-name" href="#mcp-stdio-Input">mcp.stdio.Input</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/inbox.blood#L6" target="_blank" rel="noopener" title="mcp.stdio.Input on GitHub">pkg/mcp/stdio/inbox.blood ↗</a></div>

```blood sig
pub enum mcp.stdio.Input { Chunk { bytes: std.Vec<u8> }, Eof, Error { error: Error }, Wake }
```

One item delivered to `Runner.next_from` through an `Inbox`.

<div class="ref-item" id="mcp-stdio-Step"><a class="ref-name" href="#mcp-stdio-Step">mcp.stdio.Step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/inbox.blood#L14" target="_blank" rel="noopener" title="mcp.stdio.Step on GitHub">pkg/mcp/stdio/inbox.blood ↗</a></div>

```blood sig
pub enum mcp.stdio.Step { Event { event: mcp.Event }, Woken, Cancelled, Stopped { reason: StopReason } }
```

Outcome of one `Runner.next_from` step.

- `Cancelled`: The calling task scope was cancelled while the inbox stayed open (distinct from inbound MCP `Step.Event(.Cancelled { .. })`). Leaves `stop_reason()` as `.Running` and buffered/partial input intact; exit the loop instead of retrying inside the cancelled scope.

<div class="ref-item" id="mcp-stdio-StopReason"><a class="ref-name" href="#mcp-stdio-StopReason">mcp.stdio.StopReason</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/runner.blood#L34" target="_blank" rel="noopener" title="mcp.stdio.StopReason on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub enum mcp.stdio.StopReason { Running, Eof, BrokenPipe }
```

Current lifecycle state of a `Runner`.

<div class="ref-item" id="mcp-tasks-Error-Kind"><a class="ref-name" href="#mcp-tasks-Error-Kind">mcp.tasks.Error.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L33" target="_blank" rel="noopener" title="mcp.tasks.Error.Kind on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub enum mcp.tasks.Error.Kind { InvalidMessage, InvalidTransition, InvalidConfig, LimitExceeded, NotFound }
```

Category of an `mcp.tasks.Error`.

<div class="ref-item" id="mcp-tasks-ServerRequest"><a class="ref-name" href="#mcp-tasks-ServerRequest">mcp.tasks.ServerRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L192" target="_blank" rel="noopener" title="mcp.tasks.ServerRequest on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub enum mcp.tasks.ServerRequest { Get { id: mcp.CallId, task_id: str }, Update { id: mcp.CallId, params: UpdateParams }, Cancel { id: mcp.CallId, task_id: str } }
```

Decoded inbound `tasks/*` request returned by `parse_request`.

<div class="ref-item" id="mcp-tasks-Status"><a class="ref-name" href="#mcp-tasks-Status">mcp.tasks.Status</a><a class="ref-of" href="#of-mcp-tasks-Status">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L58" target="_blank" rel="noopener" title="mcp.tasks.Status on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub enum mcp.tasks.Status { Working, InputRequired, Completed, Failed, Cancelled }
```

Lifecycle status of an MCP task (`2026-07-28`).

<div class="ref-members" id="of-mcp-tasks-Status">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-tasks-Status-can_transition" data-of="mcp.tasks.Status"><a class="ref-name" href="#mcp-tasks-Status-can_transition">mcp.tasks.Status.can_transition</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L107" target="_blank" rel="noopener" title="mcp.tasks.Status.can_transition on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.Status.can_transition(from: Status, to: Status) -> bool
```

Reports whether a task may transition from `from` to `to`.

Non-terminal states (`working`, `input_required`) may stay in place (for example to refresh
`statusMessage`, `pollIntervalMs`, or partial `inputRequests`), move between each other, or move
to any terminal state. Terminal states (`completed`, `failed`, `cancelled`) never transition.

<div class="ref-item" id="mcp-tasks-Status-is_terminal" data-of="mcp.tasks.Status"><a class="ref-name" href="#mcp-tasks-Status-is_terminal">mcp.tasks.Status.is_terminal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L95" target="_blank" rel="noopener" title="mcp.tasks.Status.is_terminal on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.Status.is_terminal(s: Status) -> bool
```

Reports whether `s` is a terminal task status (`completed`, `failed`, or `cancelled`).

<div class="ref-item" id="mcp-tasks-Status-parse" data-of="mcp.tasks.Status"><a class="ref-name" href="#mcp-tasks-Status-parse">mcp.tasks.Status.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L78" target="_blank" rel="noopener" title="mcp.tasks.Status.parse on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.Status.parse(raw: str) -> Option<Status>
```

Parses a wire status string into a `Status`, returning `.None` for unknown values.

<div class="ref-item" id="mcp-tasks-Status-to_str" data-of="mcp.tasks.Status"><a class="ref-name" href="#mcp-tasks-Status-to_str">mcp.tasks.Status.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L67" target="_blank" rel="noopener" title="mcp.tasks.Status.to_str on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.Status.to_str(s: Status) -> str
```

Returns the wire string for `s`.

</div>

<div class="ref-item" id="mcp-tasks-Task-State"><a class="ref-name" href="#mcp-tasks-Task-State">mcp.tasks.Task.State</a><a class="ref-of" href="#of-mcp-tasks-Task-State">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L130" target="_blank" rel="noopener" title="mcp.tasks.Task.State on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub enum mcp.tasks.Task.State { Working, InputRequired { input_requests: mcp.JsonObject }, Completed { result: mcp.JsonObject }, Failed { error: jsonrpc.RpcError }, Cancelled }
```

Status-specific payload of a `DetailedTask`, keeping status and required fields paired.

<div class="ref-members" id="of-mcp-tasks-Task-State">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-tasks-Task-State-status" data-of="mcp.tasks.Task.State"><a class="ref-name" href="#mcp-tasks-Task-State-status">mcp.tasks.Task.State.status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L139" target="_blank" rel="noopener" title="mcp.tasks.Task.State.status on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.Task.State.status(s: Task.State) -> Status
```

Returns the `Status` corresponding to `s`.

</div>

<div class="ref-item" id="mcp-Tool-Status"><a class="ref-name" href="#mcp-Tool-Status">mcp.Tool.Status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L113" target="_blank" rel="noopener" title="mcp.Tool.Status on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub enum mcp.Tool.Status { Ok, Error }
```

Outcome status of a `Tool.Result` (`Error` sets `isError: true` on the wire).

<div class="ref-item" id="mcp-Tool-Visibility"><a class="ref-name" href="#mcp-Tool-Visibility">mcp.Tool.Visibility</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood#L24" target="_blank" rel="noopener" title="mcp.Tool.Visibility on GitHub">pkg/mcp/types.blood ↗</a></div>

```blood sig
pub enum mcp.Tool.Visibility { Listed, Unlisted }
```

Whether a `Tool` is included in `tools/list` responses.

Both variants remain callable via `tools/call` and keep `capabilities.tools` enabled.

<div class="ref-item" id="mcp-UnhandledRequestPolicy"><a class="ref-name" href="#mcp-UnhandledRequestPolicy">mcp.UnhandledRequestPolicy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood#L27" target="_blank" rel="noopener" title="mcp.UnhandledRequestPolicy on GitHub">pkg/mcp/session.blood ↗</a></div>

```blood sig
pub enum mcp.UnhandledRequestPolicy { Reject, Forward }
```

Whether `Session` rejects unknown request methods with `-32601` or yields `Event.Request`.

<div class="ref-item" id="mcp-Version"><a class="ref-name" href="#mcp-Version">mcp.Version</a><a class="ref-of" href="#of-mcp-Version">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/version.blood#L6" target="_blank" rel="noopener" title="mcp.Version on GitHub">pkg/mcp/version.blood ↗</a></div>

```blood sig
pub enum mcp.Version { V2025_06_18, V2025_11_25, V2026_07_28 }
```

Supported MCP protocol revision.

<div class="ref-members" id="of-mcp-Version">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="mcp-Version-era" data-of="mcp.Version"><a class="ref-name" href="#mcp-Version-era">mcp.Version.era</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/version.blood#L50" target="_blank" rel="noopener" title="mcp.Version.era on GitHub">pkg/mcp/version.blood ↗</a></div>

```blood sig
pub fn mcp.Version.era(v: Version) -> Version.Era
```

Returns the lifecycle era for `v`.

<div class="ref-item" id="mcp-Version-latest" data-of="mcp.Version"><a class="ref-name" href="#mcp-Version-latest">mcp.Version.latest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/version.blood#L55" target="_blank" rel="noopener" title="mcp.Version.latest on GitHub">pkg/mcp/version.blood ↗</a></div>

```blood sig
pub fn mcp.Version.latest() -> Version
```

Returns the newest supported protocol revision (`2026-07-28`).

<div class="ref-item" id="mcp-Version-latest_handshake" data-of="mcp.Version"><a class="ref-name" href="#mcp-Version-latest_handshake">mcp.Version.latest_handshake</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/version.blood#L60" target="_blank" rel="noopener" title="mcp.Version.latest_handshake on GitHub">pkg/mcp/version.blood ↗</a></div>

```blood sig
pub fn mcp.Version.latest_handshake() -> Version
```

Returns the newest supported handshake-era protocol revision (`2025-11-25`).

<div class="ref-item" id="mcp-Version-parse" data-of="mcp.Version"><a class="ref-name" href="#mcp-Version-parse">mcp.Version.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/version.blood#L39" target="_blank" rel="noopener" title="mcp.Version.parse on GitHub">pkg/mcp/version.blood ↗</a></div>

```blood sig
pub fn mcp.Version.parse(raw: str) -> Option<Version>
```

Parses a wire date string into a supported `Version`, or `.None` if unsupported.

<div class="ref-item" id="mcp-Version-to_str" data-of="mcp.Version"><a class="ref-name" href="#mcp-Version-to_str">mcp.Version.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/version.blood#L34" target="_blank" rel="noopener" title="mcp.Version.to_str on GitHub">pkg/mcp/version.blood ↗</a></div>

```blood sig
pub fn mcp.Version.to_str(v: Version) -> str
```

Returns the wire date string for `v` (for example `"2026-07-28"`).

</div>

<div class="ref-item" id="mcp-Version-Era"><a class="ref-name" href="#mcp-Version-Era">mcp.Version.Era</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/version.blood#L14" target="_blank" rel="noopener" title="mcp.Version.Era on GitHub">pkg/mcp/version.blood ↗</a></div>

```blood sig
pub enum mcp.Version.Era { Handshake, Modern }
```

Lifecycle era of a supported MCP protocol revision.


## Functions

<div class="ref-item" id="mcp-client-cancel_all"><a class="ref-name" href="#mcp-client-cancel_all">mcp.client.cancel_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/input.blood#L187" target="_blank" rel="noopener" title="mcp.client.cancel_all on GitHub">pkg/mcp/client/input.blood ↗</a></div>

```blood sig
pub fn mcp.client.cancel_all(required: InputRequired) -> Vec<(str, mcp.InputResponse)>
```

Builds `.Cancel` responses for every elicitation entry (`.ElicitForm` and `.ElicitUrl`) in
`required`, skipping `.Other` entries whose response shape is method-specific.

<div class="ref-item" id="mcp-client-classify_http_probe"><a class="ref-name" href="#mcp-client-classify_http_probe">mcp.client.classify_http_probe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/error.blood#L147" target="_blank" rel="noopener" title="mcp.client.classify_http_probe on GitHub">pkg/mcp/client/error.blood ↗</a></div>

```blood sig
pub fn mcp.client.classify_http_probe(status: u16, body: [u8]) -> ProbeVerdict
```

Classifies an HTTP response to an `Auto`-mode `server/discover` probe without performing I/O.

`401` and `403` always return `.Auth`, and `408` and `429` always return `.Transient` with
`allow_legacy_fallback: false` so auth prompts, timeouts, and rate limits are never mistaken
for a handshake-era server.

<div class="ref-item" id="mcp-client-decline_all"><a class="ref-name" href="#mcp-client-decline_all">mcp.client.decline_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/input.blood#L181" target="_blank" rel="noopener" title="mcp.client.decline_all on GitHub">pkg/mcp/client/input.blood ↗</a></div>

```blood sig
pub fn mcp.client.decline_all(required: InputRequired) -> Vec<(str, mcp.InputResponse)>
```

Builds `.Decline` responses for every elicitation entry (`.ElicitForm` and `.ElicitUrl`) in
`required`, skipping `.Other` entries whose response shape is method-specific.

<div class="ref-item" id="mcp-client-decode_input_required"><a class="ref-name" href="#mcp-client-decode_input_required">mcp.client.decode_input_required</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/input.blood#L79" target="_blank" rel="noopener" title="mcp.client.decode_input_required on GitHub">pkg/mcp/client/input.blood ↗</a></div>

```blood sig
pub fn mcp.client.decode_input_required(outcome: CallOutcome, limits: mcp.InputLimits = mcp.InputLimits {}) -> Option<InputRequired> fails { Error }
```

Extracts and validates an `InputRequired` from a `tools/call` `CallOutcome`, preserving the
originating `CallId`. Returns `.None` for `.Complete` and `.Other`.

<div class="ref-item" id="mcp-client-decode_resource_updated"><a class="ref-name" href="#mcp-client-decode_resource_updated">mcp.client.decode_resource_updated</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/subscriptions.blood#L175" target="_blank" rel="noopener" title="mcp.client.decode_resource_updated on GitHub">pkg/mcp/client/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.client.decode_resource_updated(method: str, params: Option<mcp.JsonValue>) -> Option<ResourceUpdated> fails { Error }
```

Decodes an inbound `notifications/resources/updated` notification.

Returns `.None` for any other notification method so callers can chain decoders.

<div class="ref-item" id="mcp-client-decode_response_input_required"><a class="ref-name" href="#mcp-client-decode_response_input_required">mcp.client.decode_response_input_required</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/input.blood#L95" target="_blank" rel="noopener" title="mcp.client.decode_response_input_required on GitHub">pkg/mcp/client/input.blood ↗</a></div>

```blood sig
pub fn mcp.client.decode_response_input_required(call: CallId, response: Response, limits: mcp.InputLimits = mcp.InputLimits {}) -> Option<InputRequired> fails { Error }
```

Extracts and validates an `InputRequired` from any `Response` (`tools/call`, `prompts/get`,
`resources/read`, or a `Raw` response whose `resultType` is `"input_required"`), preserving
the originating `CallId`. Returns `.None` for all other responses.

<div class="ref-item" id="mcp-client-decode_subscription_ack"><a class="ref-name" href="#mcp-client-decode_subscription_ack">mcp.client.decode_subscription_ack</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/subscriptions.blood#L93" target="_blank" rel="noopener" title="mcp.client.decode_subscription_ack on GitHub">pkg/mcp/client/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.client.decode_subscription_ack(method: str, params: Option<mcp.JsonValue>) -> Option<mcp.SubscriptionAck> fails { Error }
```

Decodes an inbound `notifications/subscriptions/acknowledged` notification.

Returns `.None` for any other notification method so callers can chain decoders.

<div class="ref-item" id="mcp-client-decode_subscription_result"><a class="ref-name" href="#mcp-client-decode_subscription_result">mcp.client.decode_subscription_result</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/subscriptions.blood#L141" target="_blank" rel="noopener" title="mcp.client.decode_subscription_result on GitHub">pkg/mcp/client/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.client.decode_subscription_result(value: mcp.JsonValue) -> mcp.SubscriptionResult fails { Error }
```

Decodes a graceful-closure `subscriptions/listen` response (`Response.Raw`).

Requires `resultType: "complete"` and `_meta["io.modelcontextprotocol/subscriptionId"]`.

<div class="ref-item" id="mcp-client-elicitation_capability"><a class="ref-name" href="#mcp-client-elicitation_capability">mcp.client.elicitation_capability</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/input.blood#L52" target="_blank" rel="noopener" title="mcp.client.elicitation_capability on GitHub">pkg/mcp/client/input.blood ↗</a></div>

```blood sig
pub fn mcp.client.elicitation_capability(support: mcp.ElicitationSupport = mcp.ElicitationSupport { form: true }) -> mcp.JsonObject fails { Error }
```

Builds a `clientCapabilities` JSON object declaring `elicitation` support for `form` and/or
`url` mode. Fails with `Error.Kind.InvalidConfig` when both are `false`.

<div class="ref-item" id="mcp-client-extract_mcp_headers"><a class="ref-name" href="#mcp-client-extract_mcp_headers">mcp.client.extract_mcp_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L733" target="_blank" rel="noopener" title="mcp.client.extract_mcp_headers on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub fn mcp.client.extract_mcp_headers(input_schema: mcp.JsonObject, arguments: mcp.JsonObject) -> Vec<(str, str)> fails { Error }
```

Validates `x-mcp-header` annotations on `input_schema` and projects matching primitive values
from `arguments` into `("Mcp-Param-<token>", value)` header pairs (SEP-2243).

Walks each binding's `path` through `arguments`; missing keys, JSON `null` values, and
missing/`null`/non-object intermediate ancestors are omitted. Non-null runtime values must match
the property's declared `HeaderType` (otherwise failing with `Error.Kind.InvalidMessage`).
Integer values must be exact mathematical integers in `-(2^53 - 1)..=(2^53 - 1)` (accepting
forms such as `42.0` and `1e2`, normalizing `-0` to `"0"`). String values with leading or
trailing spaces, control characters, bytes `>= 0x7F`, or the `=?base64?...?=` sentinel pattern
are encoded as `=?base64?<standard-base64>?=`.

<div class="ref-item" id="mcp-client-is_http_token"><a class="ref-name" href="#mcp-client-is_http_token">mcp.client.is_http_token</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L410" target="_blank" rel="noopener" title="mcp.client.is_http_token on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub fn mcp.client.is_http_token(s: str) -> bool
```

Reports whether `s` is a non-empty RFC 9110 Section 5.1 HTTP token (`1*tchar`).

<div class="ref-item" id="mcp-client-is_legacy_session_expired"><a class="ref-name" href="#mcp-client-is_legacy_session_expired">mcp.client.is_legacy_session_expired</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/error.blood#L219" target="_blank" rel="noopener" title="mcp.client.is_legacy_session_expired on GitHub">pkg/mcp/client/error.blood ↗</a></div>

```blood sig
pub fn mcp.client.is_legacy_session_expired(status: u16, body: [u8]) -> bool
```

Reports whether an HTTP response indicates an expired or missing legacy Streamable HTTP session.

Matches HTTP `404` whose body is not a JSON-RPC `-32601` (`Method not found`) error, and HTTP
`400` whose body contains `"Bad Request: Server not initialized"` or
`"No valid session ID provided"`.

<div class="ref-item" id="mcp-client-mcp_name_header"><a class="ref-name" href="#mcp-client-mcp_name_header">mcp.client.mcp_name_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L474" target="_blank" rel="noopener" title="mcp.client.mcp_name_header on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub fn mcp.client.mcp_name_header(name: str) -> Option<(str, str)>
```

Builds a `("Mcp-Name", value)` header pair when `name` is non-empty printable ASCII without
leading or trailing spaces (`0x20`), control characters, or bytes `>= 0x80`; returns `.None`
otherwise.

<div class="ref-item" id="mcp-client-subscription_id_matches_call"><a class="ref-name" href="#mcp-client-subscription_id_matches_call">mcp.client.subscription_id_matches_call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/subscriptions.blood#L21" target="_blank" rel="noopener" title="mcp.client.subscription_id_matches_call on GitHub">pkg/mcp/client/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.client.subscription_id_matches_call(id: jsonrpc.Id, call: CallId) -> bool
```

Reports whether a decoded `subscription_id` matches the JSON-RPC wire ID of `call`.

<div class="ref-item" id="mcp-client-validate_mcp_headers"><a class="ref-name" href="#mcp-client-validate_mcp_headers">mcp.client.validate_mcp_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L712" target="_blank" rel="noopener" title="mcp.client.validate_mcp_headers on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub fn mcp.client.validate_mcp_headers(input_schema: mcp.JsonObject) -> Vec<HeaderParam> fails { Error }
```

Validates `x-mcp-header` annotations on a tool's `inputSchema` per MCP `2026-07-28`.

Walks `properties` chains from the schema root up to depth 32, deduplicating each `properties`
object by decoded key name (last-key-wins, matching `std.json`). Enforces non-empty RFC 9110
`1*tchar` syntax, case-insensitive uniqueness across the entire schema, and primitive property
types (`string`, `integer`, or `boolean`; `number` is rejected).

<div class="ref-item" id="mcp-client-with_input"><a class="ref-name" href="#mcp-client-with_input">mcp.client.with_input</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/input.blood#L127" target="_blank" rel="noopener" title="mcp.client.with_input on GitHub">pkg/mcp/client/input.blood ↗</a></div>

```blood sig
pub fn mcp.client.with_input(move options: RequestOptions, responses: [(str, mcp.InputResponse)], request_state: Option<str> = .None, limits: mcp.InputLimits = mcp.InputLimits {}) -> RequestOptions fails { Error }
```

Attaches `inputResponses` and an optional opaque `requestState` onto `options` for a follow-up
`2026-07-28` `tools/call`, `prompts/get`, `resources/read`, or `request` retry.

`request_state` is preserved verbatim (never parsed, mutated, or echoed in errors) and omitted
when `.None`. `Client` rejects sending the resulting options on a handshake-era connection with
`Error.Kind.VersionMismatch`.

<div class="ref-item" id="mcp-decode_input_required"><a class="ref-name" href="#mcp-decode_input_required">mcp.decode_input_required</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L462" target="_blank" rel="noopener" title="mcp.decode_input_required on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub fn mcp.decode_input_required(raw: JsonObject, limits: InputLimits = InputLimits {}) -> InputRequired fails { Error }
```

Decodes and validates a `2026-07-28` `InputRequiredResult` JSON object.

Rejects malformed or explicitly empty `inputRequests` objects, results missing both
`inputRequests` and `requestState`, non-string/empty/oversized `requestState` (without echoing
it), and unsafe URL-mode elicitation URLs. Duplicate `inputRequests` keys follow last-key-wins.

<div class="ref-item" id="mcp-decode_input_responses"><a class="ref-name" href="#mcp-decode_input_responses">mcp.decode_input_responses</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L595" target="_blank" rel="noopener" title="mcp.decode_input_responses on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub fn mcp.decode_input_responses(raw: JsonObject, limits: InputLimits = InputLimits {}) -> Vec<(str, InputResponse)> fails { Error }
```

Decodes and validates a `params.inputResponses` JSON object into `(key, InputResponse)` pairs.

Rejects non-object entry values, non-object `content` on `action: "accept"`, and empty or
oversized keys. Duplicate keys follow last-key-wins in first-seen order; unrecognized keys and
extra fields are preserved or ignored so callers can look up only the keys they requested.

<div class="ref-item" id="mcp-elicitation_capability"><a class="ref-name" href="#mcp-elicitation_capability">mcp.elicitation_capability</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L258" target="_blank" rel="noopener" title="mcp.elicitation_capability on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub fn mcp.elicitation_capability(support: ElicitationSupport = ElicitationSupport { form: true }) -> JsonObject fails { Error }
```

Builds a `clientCapabilities` object declaring `elicitation` support for `form` and/or `url`.

Fails with `Error.Kind.InvalidConfig` when both `form` and `url` are `false`, since MCP
`2026-07-28` requires declaring at least one mode.

<div class="ref-item" id="mcp-elicitation_support"><a class="ref-name" href="#mcp-elicitation_support">mcp.elicitation_support</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L237" target="_blank" rel="noopener" title="mcp.elicitation_support on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub fn mcp.elicitation_support(client_capabilities: Option<JsonObject>) -> ElicitationSupport
```

Inspects a `2026-07-28` `clientCapabilities` object for declared `elicitation` modes.

Per MCP `2026-07-28`, an empty `{"elicitation":{}}` object is equivalent to declaring `form`
mode only (`ElicitationSupport { form: true, url: false }`).

<div class="ref-item" id="mcp-encode_input_required"><a class="ref-name" href="#mcp-encode_input_required">mcp.encode_input_required</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L346" target="_blank" rel="noopener" title="mcp.encode_input_required on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub fn mcp.encode_input_required(required: InputRequired, limits: InputLimits = InputLimits {}) -> JsonObject fails { Error }
```

Validates and encodes `required` as a compact `2026-07-28` `InputRequiredResult` JSON object
(without `resultType`, which `Session.reply_raw(..., "input_required")` injects).

Requires at least one of a non-empty `input_requests` or `request_state`, rejects duplicate or
oversized keys, enforces `limits`, checks `requestedSchema` shape, and validates URL-mode URLs.

<div class="ref-item" id="mcp-encode_input_responses"><a class="ref-name" href="#mcp-encode_input_responses">mcp.encode_input_responses</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L530" target="_blank" rel="noopener" title="mcp.encode_input_responses on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub fn mcp.encode_input_responses(responses: [(str, InputResponse)], limits: InputLimits = InputLimits {}) -> JsonObject fails { Error }
```

Validates and encodes `responses` as a compact `params.inputResponses` JSON object.

<div class="ref-item" id="mcp-events-clamp_poll_interval"><a class="ref-name" href="#mcp-events-clamp_poll_interval">mcp.events.clamp_poll_interval</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood#L127" target="_blank" rel="noopener" title="mcp.events.clamp_poll_interval on GitHub">pkg/mcp/events/policy.blood ↗</a></div>

```blood sig
pub fn mcp.events.clamp_poll_interval(server_ms: u64, policy: StreamPolicy = StreamPolicy {}) -> std.time.Duration fails { Error }
```

Validates `policy` and clamps a server-suggested `nextPollMs` up to
`policy.poll_interval_floor`, saturating at `std.i64.MAX` nanoseconds so huge values never wrap
negative. Fails with `Error.Kind.InvalidConfig` when `policy` is invalid.

<div class="ref-item" id="mcp-events-client_capability"><a class="ref-name" href="#mcp-events-client_capability">mcp.events.client_capability</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L157" target="_blank" rel="noopener" title="mcp.events.client_capability on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub fn mcp.events.client_capability() -> mcp.JsonObject fails { Error }
```

Builds a client capabilities object declaring support for `io.modelcontextprotocol/events`,
ready for `mcp.client.Client.Config.capabilities` or `mcp.client.RequestOptions.capabilities`.

<div class="ref-item" id="mcp-events-decode_list"><a class="ref-name" href="#mcp-events-decode_list">mcp.events.decode_list</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/codec.blood#L266" target="_blank" rel="noopener" title="mcp.events.decode_list on GitHub">pkg/mcp/events/codec.blood ↗</a></div>

```blood sig
pub fn mcp.events.decode_list(value: mcp.JsonValue) -> EventTypePage fails { Error }
```

Decodes an `events/list` result from `mcp.client.Response.Raw`.

Decodes each entry in `events` independently, recording malformed entries in
`EventTypePage.skipped` instead of failing the entire page. Per SEP-3415, Streamable HTTP
clients MUST also exclude event types whose `input_schema` fails
`mcp.client.validate_mcp_headers`; clients on non-HTTP transports may ignore `x-mcp-header`.

<div class="ref-item" id="mcp-events-decode_notification"><a class="ref-name" href="#mcp-events-decode_notification">mcp.events.decode_notification</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/codec.blood#L412" target="_blank" rel="noopener" title="mcp.events.decode_notification on GitHub">pkg/mcp/events/codec.blood ↗</a></div>

```blood sig
pub fn mcp.events.decode_notification(method: str, params: Option<mcp.JsonValue>) -> Option<Result<StreamMessage, Error>>
```

Decodes an inbound `notifications/events/*` message from `mcp.client.Event.Notification`.

Returns `.None` for unrecognized methods so callers can chain multiple extension decoders.

<div class="ref-item" id="mcp-events-decode_poll"><a class="ref-name" href="#mcp-events-decode_poll">mcp.events.decode_poll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/codec.blood#L294" target="_blank" rel="noopener" title="mcp.events.decode_poll on GitHub">pkg/mcp/events/codec.blood ↗</a></div>

```blood sig
pub fn mcp.events.decode_poll(value: mcp.JsonValue) -> PollResult fails { Error }
```

Decodes an `events/poll` result from `mcp.client.Response.Raw`.

<div class="ref-item" id="mcp-events-decode_subscribe"><a class="ref-name" href="#mcp-events-decode_subscribe">mcp.events.decode_subscribe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/codec.blood#L345" target="_blank" rel="noopener" title="mcp.events.decode_subscribe on GitHub">pkg/mcp/events/codec.blood ↗</a></div>

```blood sig
pub fn mcp.events.decode_subscribe(value: mcp.JsonValue) -> SubscribeResult fails { Error }
```

Decodes an `events/subscribe` result from `mcp.client.Response.Raw`.

<div class="ref-item" id="mcp-events-decode_webhook_body"><a class="ref-name" href="#mcp-events-decode_webhook_body">mcp.events.decode_webhook_body</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/webhook.blood#L220" target="_blank" rel="noopener" title="mcp.events.decode_webhook_body on GitHub">pkg/mcp/events/webhook.blood ↗</a></div>

```blood sig
pub fn mcp.events.decode_webhook_body(body: [u8]) -> WebhookBody fails { Error }
```

Decodes a raw webhook HTTP POST JSON body into a `WebhookBody`.

Per SEP-3415, a body with a top-level `type` field is a control envelope (`gap`, `terminated`,
or `verification`), and a body without one is an `EventOccurrence`.

<div class="ref-item" id="mcp-events-emit_stream"><a class="ref-name" href="#mcp-events-emit_stream">mcp.events.emit_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/server.blood#L392" target="_blank" rel="noopener" title="mcp.events.emit_stream on GitHub">pkg/mcp/events/server.blood ↗</a></div>

```blood sig
pub fn mcp.events.emit_stream(mut session: mcp.Session, call: mcp.CallId, msg: StreamMessage) -> bool
```

Emits a `notifications/events/*` message scoped to an active `events/stream` (or
`subscriptions/listen` for `ListChanged`) call via `mcp.Session.notify_call`, automatically
respecting `Session.Config` outbound queue bounds.

Returns `false` if `msg` is invalid (such as `heartbeat_ms == 0` or invalid `error.data`),
`call` is no longer in flight, or the outbound queue dropped the notification.

<div class="ref-item" id="mcp-events-encode_webhook_body"><a class="ref-name" href="#mcp-events-encode_webhook_body">mcp.events.encode_webhook_body</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/webhook.blood#L253" target="_blank" rel="noopener" title="mcp.events.encode_webhook_body on GitHub">pkg/mcp/events/webhook.blood ↗</a></div>

```blood sig
pub fn mcp.events.encode_webhook_body(body: WebhookBody) -> mcp.JsonObject fails { Error }
```

Encodes a `WebhookBody` into a compact, validated `mcp.JsonObject`.

<div class="ref-item" id="mcp-events-is_stream_rejected"><a class="ref-name" href="#mcp-events-is_stream_rejected">mcp.events.is_stream_rejected</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L83" target="_blank" rel="noopener" title="mcp.events.is_stream_rejected on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub fn mcp.events.is_stream_rejected(code: i32) -> bool
```

Reports whether a JSON-RPC error `code` represents a permanent refusal of `events/stream` that
callers should not blindly retry.

Matches `NotFound` (`-32023`), `Forbidden` (`-32024`), `Unsupported` (`-32026`),
`InvalidParams` (`-32602`), and `MethodNotFound` (`-32601`). Returns `false` for potentially
transient codes such as `ResourceExhausted` (`-32025`) and `InternalError` (`-32603`).

<div class="ref-item" id="mcp-events-is_valid_webhook_id"><a class="ref-name" href="#mcp-events-is_valid_webhook_id">mcp.events.is_valid_webhook_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/webhook.blood#L14" target="_blank" rel="noopener" title="mcp.events.is_valid_webhook_id on GitHub">pkg/mcp/events/webhook.blood ↗</a></div>

```blood sig
pub fn mcp.events.is_valid_webhook_id(id: str) -> bool
```

Reports whether `id` is a valid SEP-3415 `webhook-id` (non-empty ASCII letters, digits, `_`,
and `-` only).

<div class="ref-item" id="mcp-events-list_page"><a class="ref-name" href="#mcp-events-list_page">mcp.events.list_page</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/client.blood#L28" target="_blank" rel="noopener" title="mcp.events.list_page on GitHub">pkg/mcp/events/client.blood ↗</a></div>

```blood sig
pub fn mcp.events.list_page(mut client: mcp.client.Client, cursor: Option<str> = .None, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}) -> mcp.client.CallId fails { mcp.client.Error }
```

Queues one `events/list` page request (clearing `options.mcp_name`, since `events/list` carries
no `Mcp-Name` header) and returns its pre-send `CallId`.

<div class="ref-item" id="mcp-events-name_header_mappings"><a class="ref-name" href="#mcp-events-name_header_mappings">mcp.events.name_header_mappings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L93" target="_blank" rel="noopener" title="mcp.events.name_header_mappings on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub fn mcp.events.name_header_mappings() -> Vec<(str, str)>
```

Returns the `(method, params_field)` pairs that require the Streamable HTTP `Mcp-Name` header
per SEP-3415 (`events/list` carries no `Mcp-Name` header).

<div class="ref-item" id="mcp-events-open_stream"><a class="ref-name" href="#mcp-events-open_stream">mcp.events.open_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/client.blood#L82" target="_blank" rel="noopener" title="mcp.events.open_stream on GitHub">pkg/mcp/events/client.blood ↗</a></div>

```blood sig
pub fn mcp.events.open_stream(mut client: mcp.client.Client, name: str, arguments: Option<mcp.JsonObject> = .None, cursor: Option<str> = .None, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}, max_age_ms: Option<u64> = .None, heartbeat_ms: Option<u64> = .None) -> mcp.client.CallId fails { mcp.client.Error }
```

Queues an `events/stream` request, setting `options.mcp_name` to `name`, and returns its
pre-send `CallId` so notifications arriving before the call settles can be matched via
`SubscriptionId.matches_call`.

<div class="ref-item" id="mcp-events-parse_request"><a class="ref-name" href="#mcp-events-parse_request">mcp.events.parse_request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/server.blood#L186" target="_blank" rel="noopener" title="mcp.events.parse_request on GitHub">pkg/mcp/events/server.blood ↗</a></div>

```blood sig
pub fn mcp.events.parse_request(req: mcp.RawRequest) -> Option<Result<ServerRequest, jsonrpc.RpcError>>
```

Parses a forwarded `mcp.RawRequest` into a `ServerRequest`.

Returns `.None` for methods outside the five SEP-3415 `events/*` methods so callers can chain
multiple extension handlers. Handshake-era requests (missing or non-modern
`req.meta.protocol_version`) return `-32601` (`Method not found`) because SEP-3415 requires
`2026-07-28` or later. Invalid parameters return `.Some(.Err(RpcError))` with `-32602`.

<div class="ref-item" id="mcp-events-poll"><a class="ref-name" href="#mcp-events-poll">mcp.events.poll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/client.blood#L50" target="_blank" rel="noopener" title="mcp.events.poll on GitHub">pkg/mcp/events/client.blood ↗</a></div>

```blood sig
pub fn mcp.events.poll(mut client: mcp.client.Client, name: str, arguments: Option<mcp.JsonObject> = .None, cursor: Option<str> = .None, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}, max_age_ms: Option<u64> = .None, max_events: Option<u64> = .None) -> mcp.client.CallId fails { mcp.client.Error }
```

Queues an `events/poll` request, setting `options.mcp_name` to `name`, and returns its pre-send
`CallId`.

<div class="ref-item" id="mcp-events-reply_list"><a class="ref-name" href="#mcp-events-reply_list">mcp.events.reply_list</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/server.blood#L232" target="_blank" rel="noopener" title="mcp.events.reply_list on GitHub">pkg/mcp/events/server.blood ↗</a></div>

```blood sig
pub fn mcp.events.reply_list(mut session: mcp.Session, id: mcp.CallId, catalog: Catalog, cursor: Option<str> = .None) -> mcp.ReplyStatus fails { Error }
```

Replies to a pending `events/list` request from `catalog`, paginating when `catalog` was built
with `page_size`.

Emits a `ListEventsResult` (`PaginatedResult`, not `CacheableResult`, matching the SEP-3415
Beta schema). Invalid cursors are answered with JSON-RPC `-32602` (`invalid cursor`).

<div class="ref-item" id="mcp-events-reply_poll"><a class="ref-name" href="#mcp-events-reply_poll">mcp.events.reply_poll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/server.blood#L283" target="_blank" rel="noopener" title="mcp.events.reply_poll on GitHub">pkg/mcp/events/server.blood ↗</a></div>

```blood sig
pub fn mcp.events.reply_poll(mut session: mcp.Session, id: mcp.CallId, result: PollResult) -> mcp.ReplyStatus fails { Error }
```

Replies to a pending `events/poll` request with `result`.

<div class="ref-item" id="mcp-events-reply_stream_end"><a class="ref-name" href="#mcp-events-reply_stream_end">mcp.events.reply_stream_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/server.blood#L373" target="_blank" rel="noopener" title="mcp.events.reply_stream_end on GitHub">pkg/mcp/events/server.blood ↗</a></div>

```blood sig
pub fn mcp.events.reply_stream_end(mut session: mcp.Session, id: mcp.CallId, subscription_id: SubscriptionId) -> mcp.ReplyStatus fails { Error }
```

Sends the empty final `StreamEventsResult` frame closing a pending `events/stream` request.

<div class="ref-item" id="mcp-events-reply_subscribe"><a class="ref-name" href="#mcp-events-reply_subscribe">mcp.events.reply_subscribe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/server.blood#L312" target="_blank" rel="noopener" title="mcp.events.reply_subscribe on GitHub">pkg/mcp/events/server.blood ↗</a></div>

```blood sig
pub fn mcp.events.reply_subscribe(mut session: mcp.Session, id: mcp.CallId, result: SubscribeResult) -> mcp.ReplyStatus fails { Error }
```

Replies to a pending `events/subscribe` request with `result`.

<div class="ref-item" id="mcp-events-reply_unsubscribe"><a class="ref-name" href="#mcp-events-reply_unsubscribe">mcp.events.reply_unsubscribe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/server.blood#L362" target="_blank" rel="noopener" title="mcp.events.reply_unsubscribe on GitHub">pkg/mcp/events/server.blood ↗</a></div>

```blood sig
pub fn mcp.events.reply_unsubscribe(mut session: mcp.Session, id: mcp.CallId) -> mcp.ReplyStatus fails { Error }
```

Replies to a pending `events/unsubscribe` request with an empty `Result`.

<div class="ref-item" id="mcp-events-server_capability"><a class="ref-name" href="#mcp-events-server_capability">mcp.events.server_capability</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L144" target="_blank" rel="noopener" title="mcp.events.server_capability on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub fn mcp.events.server_capability(list_changed: bool = false) -> mcp.JsonObject fails { Error }
```

Builds the `capabilities.extensions` map entry object for `mcp.Session.Config.extensions`.

Produces `{"io.modelcontextprotocol/events":{"listChanged":true}}` when `list_changed` is
`true`, and `{"io.modelcontextprotocol/events":{}}` otherwise.

<div class="ref-item" id="mcp-events-server_supports"><a class="ref-name" href="#mcp-events-server_supports">mcp.events.server_supports</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L165" target="_blank" rel="noopener" title="mcp.events.server_supports on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub fn mcp.events.server_supports(caps: mcp.JsonObject) -> Option<Capability>
```

Inspects a server's `capabilities` object (from `server/discover`) and returns its parsed
`Capability` when `capabilities.extensions["io.modelcontextprotocol/events"]` is a JSON object.

<div class="ref-item" id="mcp-events-sign_webhook"><a class="ref-name" href="#mcp-events-sign_webhook">mcp.events.sign_webhook</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/webhook.blood#L87" target="_blank" rel="noopener" title="mcp.events.sign_webhook on GitHub">pkg/mcp/events/webhook.blood ↗</a></div>

```blood sig
pub fn mcp.events.sign_webhook(secret: str, webhook_id: str, timestamp_secs: i64, body: [u8]) -> str needs { crypto.Crypto } fails { Error, crypto.Error }
```

Computes a Standard Webhooks `v1,<base64>` HMAC-SHA256 signature over the raw `body` bytes.

Delegates HMAC-SHA256 to `crypto.hmac.sha256` through the active `crypto.Crypto` layer.

<div class="ref-item" id="mcp-events-subscribe"><a class="ref-name" href="#mcp-events-subscribe">mcp.events.subscribe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/client.blood#L113" target="_blank" rel="noopener" title="mcp.events.subscribe on GitHub">pkg/mcp/events/client.blood ↗</a></div>

```blood sig
pub fn mcp.events.subscribe(mut client: mcp.client.Client, params: SubscribeParams, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}) -> mcp.client.CallId fails { mcp.client.Error }
```

Queues an `events/subscribe` (webhook) request, setting `options.mcp_name` to `params.name`, and
returns its pre-send `CallId`.

<div class="ref-item" id="mcp-events-unsubscribe"><a class="ref-name" href="#mcp-events-unsubscribe">mcp.events.unsubscribe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/client.blood#L155" target="_blank" rel="noopener" title="mcp.events.unsubscribe on GitHub">pkg/mcp/events/client.blood ↗</a></div>

```blood sig
pub fn mcp.events.unsubscribe(mut client: mcp.client.Client, params: UnsubscribeParams, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}) -> mcp.client.CallId fails { mcp.client.Error }
```

Queues an `events/unsubscribe` (webhook) request, setting `options.mcp_name` to `params.name`,
and returns its pre-send `CallId`.

<div class="ref-item" id="mcp-events-validate_webhook_secret"><a class="ref-name" href="#mcp-events-validate_webhook_secret">mcp.events.validate_webhook_secret</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/webhook.blood#L61" target="_blank" rel="noopener" title="mcp.events.validate_webhook_secret on GitHub">pkg/mcp/events/webhook.blood ↗</a></div>

```blood sig
pub fn mcp.events.validate_webhook_secret(secret: str) fails { Error }
```

Validates that `secret` is a Standard Webhooks symmetric secret (`whsec_` followed by strict
standard base64 decoding to 24 to 64 bytes), wiping the temporary decoded buffer before return.

<div class="ref-item" id="mcp-events-verify_challenge"><a class="ref-name" href="#mcp-events-verify_challenge">mcp.events.verify_challenge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/webhook.blood#L212" target="_blank" rel="noopener" title="mcp.events.verify_challenge on GitHub">pkg/mcp/events/webhook.blood ↗</a></div>

```blood sig
pub fn mcp.events.verify_challenge(expected: str, actual: str) -> bool
```

Compares a webhook endpoint verification `challenge` nonce in constant time.

<div class="ref-item" id="mcp-events-verify_webhook"><a class="ref-name" href="#mcp-events-verify_webhook">mcp.events.verify_webhook</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/webhook.blood#L159" target="_blank" rel="noopener" title="mcp.events.verify_webhook on GitHub">pkg/mcp/events/webhook.blood ↗</a></div>

```blood sig
pub fn mcp.events.verify_webhook(secret: str, headers: WebhookHeaders, body: [u8], now_secs: i64, max_skew_secs: u64 = 300) -> bool needs { crypto.Crypto } fails { Error, crypto.Error }
```

Verifies a Standard Webhooks `webhook-signature` header and timestamp freshness against the
exact raw `body` bytes using `crypto.hmac.sha256` (via `crypto.Crypto`) and constant-time
`std.crypto.ct_eq_fixed`.

Checks `headers.id` and `verify_webhook_timestamp(headers.timestamp, now_secs, max_skew_secs)`
before hashing `body`, computes the expected HMAC-SHA256 tag once, and inspects at most 16
space-delimited tokens without heap-allocating per token. Accepts multi-signature rotation
(`v1,<sigA> v1,<sigB>`) and ignores unknown versions such as `v1a,`. Fails with
`Error.Kind.InvalidSecret` when `secret` is malformed.

<div class="ref-item" id="mcp-events-verify_webhook_timestamp"><a class="ref-name" href="#mcp-events-verify_webhook_timestamp">mcp.events.verify_webhook_timestamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/webhook.blood#L125" target="_blank" rel="noopener" title="mcp.events.verify_webhook_timestamp on GitHub">pkg/mcp/events/webhook.blood ↗</a></div>

```blood sig
pub fn mcp.events.verify_webhook_timestamp(timestamp_header: str, now_secs: i64, max_skew_secs: u64 = 300) -> bool
```

Reports whether `timestamp_header` is a valid integer Unix timestamp within `max_skew_secs`
(default `300`, 5 minutes per SEP-3415) of `now_secs`.

<div class="ref-item" id="mcp-extract_input_continuation"><a class="ref-name" href="#mcp-extract_input_continuation">mcp.extract_input_continuation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L663" target="_blank" rel="noopener" title="mcp.extract_input_continuation on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub fn mcp.extract_input_continuation(params: JsonObject, limits: InputLimits = InputLimits {}) -> Option<InputContinuation> fails { Error }
```

Extracts `inputResponses` and `requestState` from a `2026-07-28` request `params` object.

Returns `.None` when neither field is present. Rejects non-object `inputResponses` and
non-string, empty, or oversized `requestState` (never echoing `requestState`).

<div class="ref-item" id="mcp-extract_subscription_id"><a class="ref-name" href="#mcp-extract_subscription_id">mcp.extract_subscription_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L495" target="_blank" rel="noopener" title="mcp.extract_subscription_id on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.extract_subscription_id(params: Option<JsonValue>) -> Option<jsonrpc.Id> fails { Error }
```

Extracts `_meta["io.modelcontextprotocol/subscriptionId"]` from a notification `params` value.

Returns `.None` when `params`, `_meta`, or `META_SUBSCRIPTION_ID` is absent. Fails with
`Error.Kind.InvalidJsonObject` when `params` or `_meta` is not a JSON object, or when
`subscriptionId` is not a string (at most 1,024 bytes) or integer.

<div class="ref-item" id="mcp-find_input_response"><a class="ref-name" href="#mcp-find_input_response">mcp.find_input_response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L628" target="_blank" rel="noopener" title="mcp.find_input_response on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub fn mcp.find_input_response(responses: [(str, InputResponse)], key: str) -> Option<InputResponse>
```

Returns a clone of the `InputResponse` matching `key`, or `.None` if absent.

<div class="ref-item" id="mcp-http-find_header"><a class="ref-name" href="#mcp-http-find_header">mcp.http.find_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L73" target="_blank" rel="noopener" title="mcp.http.find_header on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub fn mcp.http.find_header(headers: [Header], name: str) -> Option<str>
```

Returns the first header value matching `name` (ASCII case-insensitive), trimmed of optional
HTTP whitespace (SP and HTAB).

<div class="ref-item" id="mcp-http-format_sse_keepalive"><a class="ref-name" href="#mcp-http-format_sse_keepalive">mcp.http.format_sse_keepalive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/sse.blood#L30" target="_blank" rel="noopener" title="mcp.http.format_sse_keepalive on GitHub">pkg/mcp/http/sse.blood ↗</a></div>

```blood sig
pub fn mcp.http.format_sse_keepalive() -> Vec<u8>
```

Formats an SSE keep-alive comment frame (`: keepalive\n\n`).

<div class="ref-item" id="mcp-http-format_sse_message"><a class="ref-name" href="#mcp-http-format_sse_message">mcp.http.format_sse_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/sse.blood#L12" target="_blank" rel="noopener" title="mcp.http.format_sse_message on GitHub">pkg/mcp/http/sse.blood ↗</a></div>

```blood sig
pub fn mcp.http.format_sse_message(json_line: [u8]) -> Vec<u8> fails { Error }
```

Formats one compact, newline-free JSON-RPC message as an SSE `message` event
(`event: message\ndata: <line>\n\n`).

Rejects embedded CR or LF bytes with `Error.Kind.EmbeddedNewline`. Emits no `id:` field;
MCP `2026-07-28` (SEP-2575) removed SSE event IDs and `Last-Event-ID` resumption.

<div class="ref-item" id="mcp-http-from_http_method"><a class="ref-name" href="#mcp-http-from_http_method">mcp.http.from_http_method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/adapter.blood#L35" target="_blank" rel="noopener" title="mcp.http.from_http_method on GitHub">pkg/mcp/http/adapter.blood ↗</a></div>

```blood sig
pub fn mcp.http.from_http_method(m: http.Method) -> Method
```

Converts an `http.Method` into an `mcp.http.Method`.

<div class="ref-item" id="mcp-http-from_http_request"><a class="ref-name" href="#mcp-http-from_http_request">mcp.http.from_http_request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/adapter.blood#L53" target="_blank" rel="noopener" title="mcp.http.from_http_request on GitHub">pkg/mcp/http/adapter.blood ↗</a></div>

```blood sig
pub fn mcp.http.from_http_request(req: http.Request, max_body_bytes: u64 = 16_777_216) -> Request fails { Error }
```

Converts an `http.Request` into an `mcp.http.Request`, preserving every header line in wire
order (including duplicates) so `Server.handle` can enforce single-value header checks on
`Origin`, `Host`, `Content-Type`, `MCP-Protocol-Version`, `Mcp-Session-Id`, `Mcp-Method`,
`Mcp-Name`, and `Mcp-Param-*`.

Fails with `Error.Kind.BodyTooLarge` when `req.body_bytes().len() > max_body_bytes` without
copying the oversized body, `Error.Kind.InvalidUtf8` on non-UTF-8 header bytes, or
`Error.Kind.InvalidHeader` on a malformed header line, out-of-bounds header or authority span,
invalid absolute-form authority, or an authority that disagrees with a single wire `Host` header.

<div class="ref-item" id="mcp-http-is_valid_session_id"><a class="ref-name" href="#mcp-http-is_valid_session_id">mcp.http.is_valid_session_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L148" target="_blank" rel="noopener" title="mcp.http.is_valid_session_id on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub fn mcp.http.is_valid_session_id(raw: str) -> bool
```

Reports whether `raw` is a valid `Mcp-Session-Id` (1 to 256 visible ASCII bytes, `0x21..=0x7E`).

<div class="ref-item" id="mcp-http-mint_session_id"><a class="ref-name" href="#mcp-http-mint_session_id">mcp.http.mint_session_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/adapter.blood#L29" target="_blank" rel="noopener" title="mcp.http.mint_session_id on GitHub">pkg/mcp/http/adapter.blood ↗</a></div>

```blood sig
pub fn mcp.http.mint_session_id() -> str needs { std.sys.Random } fails { std.os.Errno }
```

Mints a 128-bit CSPRNG legacy `Mcp-Session-Id` encoded as 32 lowercase hex characters.

<div class="ref-item" id="mcp-http-register_routes"><a class="ref-name" href="#mcp-http-register_routes">mcp.http.register_routes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/adapter.blood#L211" target="_blank" rel="noopener" title="mcp.http.register_routes on GitHub">pkg/mcp/http/adapter.blood ↗</a></div>

```blood sig
pub fn mcp.http.register_routes(mut b: http.RouterBuilder, path: str, post_id: u32, get_id: u32, delete_id: u32) fails { http.RouteConflict }
```

Registers `POST`, `GET`, and `DELETE` on `path` in `b` using three distinct route IDs
(`http.RouterBuilder` rejects duplicate route IDs across methods).

<div class="ref-item" id="mcp-http-to_http_response"><a class="ref-name" href="#mcp-http-to_http_response">mcp.http.to_http_response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/adapter.blood#L80" target="_blank" rel="noopener" title="mcp.http.to_http_response on GitHub">pkg/mcp/http/adapter.blood ↗</a></div>

```blood sig
pub fn mcp.http.to_http_response(move resp: Response) -> http.Response
```

Converts a `mcp.http.Response` into a buffered `http.Response`.

For `ResponseBody.Sse`, writes `initial` bytes with `Content-Type: text/event-stream`.
Synchronous `http.App` handlers that reply inside `handle` should prefer
`Server.finish_http_response`; streaming `http.Exchange` handlers should use
`to_http_response_head` together with `Server.take_stream_frames` and `Server.disconnect`.

<div class="ref-item" id="mcp-http-to_http_response_head"><a class="ref-name" href="#mcp-http-to_http_response_head">mcp.http.to_http_response_head</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/adapter.blood#L95" target="_blank" rel="noopener" title="mcp.http.to_http_response_head on GitHub">pkg/mcp/http/adapter.blood ↗</a></div>

```blood sig
pub fn mcp.http.to_http_response_head(resp: Response) -> http.ResponseHead fails { Error }
```

Converts a `mcp.http.Response`'s status and headers into an `http.ResponseHead` for streaming
`http.Exchange` handlers (`http.Outcome.Pull` / `http.Outcome.Sse`, including `POST` SSE and
legacy `GET` SSE listen streams).

<div class="ref-item" id="mcp-missing_client_capability"><a class="ref-name" href="#mcp-missing_client_capability">mcp.missing_client_capability</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/error.blood#L69" target="_blank" rel="noopener" title="mcp.missing_client_capability on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub fn mcp.missing_client_capability(required_capabilities: JsonObject, message: str = "Missing required client capability") -> jsonrpc.RpcError
```

Builds an MCP `2026-07-28` `-32021` `MissingRequiredClientCapabilityError` JSON-RPC error
carrying `data: {"requiredCapabilities": <required_capabilities>}`.

<div class="ref-item" id="mcp-oauth-auth_server_metadata_urls"><a class="ref-name" href="#mcp-oauth-auth_server_metadata_urls">mcp.oauth.auth_server_metadata_urls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/discovery.blood#L122" target="_blank" rel="noopener" title="mcp.oauth.auth_server_metadata_urls on GitHub">pkg/mcp/oauth/discovery.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.auth_server_metadata_urls(issuer_url: str) -> Vec<str> fails { Error }
```

Builds Authorization Server Metadata discovery URLs in MCP `2026-07-28` priority order
(RFC 8414 with OIDC Discovery 1.0 fallback), stripping query parameters and fragments.

With a path component (for example `/tenant1`), returns:
1. `/.well-known/oauth-authorization-server/tenant1`
2. `/.well-known/openid-configuration/tenant1`
3. `/tenant1/.well-known/openid-configuration`

Without a path component, returns `/.well-known/oauth-authorization-server` then
`/.well-known/openid-configuration`.

<div class="ref-item" id="mcp-oauth-build_authorization_url"><a class="ref-name" href="#mcp-oauth-build_authorization_url">mcp.oauth.build_authorization_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/flow.blood#L129" target="_blank" rel="noopener" title="mcp.oauth.build_authorization_url on GitHub">pkg/mcp/oauth/flow.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.build_authorization_url(req: AuthorizationRequest) -> str fails { Error }
```

Builds an OAuth 2.1 authorization request URL with PKCE `S256` and RFC 8707 `resource`.

Never injects `prompt=consent`.

<div class="ref-item" id="mcp-oauth-canonical_resource_uri"><a class="ref-name" href="#mcp-oauth-canonical_resource_uri">mcp.oauth.canonical_resource_uri</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/discovery.blood#L54" target="_blank" rel="noopener" title="mcp.oauth.canonical_resource_uri on GitHub">pkg/mcp/oauth/discovery.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.canonical_resource_uri(resource_url: str) -> str fails { Error }
```

Returns the canonical RFC 8707 `resource` URI for an MCP server URL.

Validates `https://` (or `http://` for loopback `localhost`, `127.0.0.1`, `[::1]`), rejects
userinfo and control characters, lowercases scheme and host, omits default ports, strips any
fragment, and omits a bare root trailing slash (`https://example.com/` ->
`https://example.com`).

<div class="ref-item" id="mcp-oauth-classify_auth_response"><a class="ref-name" href="#mcp-oauth-classify_auth_response">mcp.oauth.classify_auth_response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/challenge.blood#L290" target="_blank" rel="noopener" title="mcp.oauth.classify_auth_response on GitHub">pkg/mcp/oauth/challenge.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.classify_auth_response(status: u16, www_authenticate: Option<str>) -> Option<AuthChallenge>
```

Classifies an HTTP status and optional `WWW-Authenticate` header for MCP authorization.

- `401` always triggers `.Unauthorized`, attaching the first valid `Bearer` challenge when
  present.
- `403` triggers `.InsufficientScope` **only** when a valid `Bearer` challenge sets
  `error="insufficient_scope"`; generic `403` responses return `.None`.
- All other status codes return `.None`.

<div class="ref-item" id="mcp-oauth-encode_basic_auth_header"><a class="ref-name" href="#mcp-oauth-encode_basic_auth_header">mcp.oauth.encode_basic_auth_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/token.blood#L143" target="_blank" rel="noopener" title="mcp.oauth.encode_basic_auth_header on GitHub">pkg/mcp/oauth/token.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.encode_basic_auth_header(client_id: str, client_secret: str) -> str fails { Error }
```

Encodes an HTTP `Authorization: Basic ...` header value for `client_secret_basic` (RFC 6749
Section 2.3.1), form-encoding `client_id` and `client_secret` before base64 encoding.

<div class="ref-item" id="mcp-oauth-encode_cimd_document"><a class="ref-name" href="#mcp-oauth-encode_cimd_document">mcp.oauth.encode_cimd_document</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/registration.blood#L228" target="_blank" rel="noopener" title="mcp.oauth.encode_cimd_document on GitHub">pkg/mcp/oauth/registration.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.encode_cimd_document(doc: CimdDocument) -> str fails { Error }
```

Validates and encodes a Client ID Metadata Document as compact JSON.

Rejects shared-secret `token_endpoint_auth_method` values (any ASCII case-insensitive
`client_secret_*` method), which CIMD forbids.

<div class="ref-item" id="mcp-oauth-encode_code_exchange_form"><a class="ref-name" href="#mcp-oauth-encode_code_exchange_form">mcp.oauth.encode_code_exchange_form</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/token.blood#L163" target="_blank" rel="noopener" title="mcp.oauth.encode_code_exchange_form on GitHub">pkg/mcp/oauth/token.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.encode_code_exchange_form(req: CodeExchangeRequest) -> str fails { Error }
```

Encodes an `application/x-www-form-urlencoded` body for an `authorization_code` token request,
including RFC 8707 `resource`.

For `TokenAuthMethod.ClientSecretBasic`, credentials are omitted from the body so the caller
sends them solely via `encode_basic_auth_header`.

<div class="ref-item" id="mcp-oauth-encode_dcr_request"><a class="ref-name" href="#mcp-oauth-encode_dcr_request">mcp.oauth.encode_dcr_request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/registration.blood#L290" target="_blank" rel="noopener" title="mcp.oauth.encode_dcr_request on GitHub">pkg/mcp/oauth/registration.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.encode_dcr_request(req: DcrRequest) -> str fails { Error }
```

Validates and encodes an RFC 7591 Dynamic Client Registration request as compact JSON.

Always emits `application_type` as required by MCP `2026-07-28`.

<div class="ref-item" id="mcp-oauth-encode_refresh_form"><a class="ref-name" href="#mcp-oauth-encode_refresh_form">mcp.oauth.encode_refresh_form</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/token.blood#L187" target="_blank" rel="noopener" title="mcp.oauth.encode_refresh_form on GitHub">pkg/mcp/oauth/token.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.encode_refresh_form(req: RefreshRequest) -> str fails { Error }
```

Encodes an `application/x-www-form-urlencoded` body for a `refresh_token` request, including
RFC 8707 `resource`.

For `TokenAuthMethod.ClientSecretBasic`, credentials are omitted from the body so the caller
sends them solely via `encode_basic_auth_header`.

<div class="ref-item" id="mcp-oauth-merge_scopes"><a class="ref-name" href="#mcp-oauth-merge_scopes">mcp.oauth.merge_scopes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/flow.blood#L62" target="_blank" rel="noopener" title="mcp.oauth.merge_scopes on GitHub">pkg/mcp/oauth/flow.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.merge_scopes(previous: Option<str>, challenged: str) -> Option<str>
```

Computes the order-preserving union of previously requested scopes and newly challenged scopes
for MCP `2026-07-28` step-up authorization.

<div class="ref-item" id="mcp-oauth-parse_auth_server_metadata"><a class="ref-name" href="#mcp-oauth-parse_auth_server_metadata">mcp.oauth.parse_auth_server_metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/discovery.blood#L186" target="_blank" rel="noopener" title="mcp.oauth.parse_auth_server_metadata on GitHub">pkg/mcp/oauth/discovery.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.parse_auth_server_metadata(json: str, expected_issuer: str) -> AuthServerMetadata fails { Error }
```

Parses and validates an RFC 8414 / OIDC Authorization Server Metadata JSON document.

Requires an exact string match between `issuer` and `expected_issuer` (no URL normalization),
valid HTTPS/loopback endpoints without fragments, and `code_challenge_methods_supported`
containing `"S256"`.

<div class="ref-item" id="mcp-oauth-parse_dcr_response"><a class="ref-name" href="#mcp-oauth-parse_dcr_response">mcp.oauth.parse_dcr_response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/registration.blood#L347" target="_blank" rel="noopener" title="mcp.oauth.parse_dcr_response on GitHub">pkg/mcp/oauth/registration.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.parse_dcr_response(json: str) -> DcrResponse fails { Error }
```

Parses and validates an RFC 7591 Dynamic Client Registration JSON response.

<div class="ref-item" id="mcp-oauth-parse_protected_resource_metadata"><a class="ref-name" href="#mcp-oauth-parse_protected_resource_metadata">mcp.oauth.parse_protected_resource_metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/discovery.blood#L147" target="_blank" rel="noopener" title="mcp.oauth.parse_protected_resource_metadata on GitHub">pkg/mcp/oauth/discovery.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.parse_protected_resource_metadata(json: str, expected_resource: str) -> ProtectedResourceMetadata fails { Error }
```

Parses and validates an RFC 9728 Protected Resource Metadata JSON document.

Performs an exact canonical match between the document's `resource` and `expected_resource`
(RFC 9728 Section 3.3): pass `candidate.expected_resource` from
`protected_resource_metadata_candidates` for well-known discovery (so the root fallback matches
the origin), or the MCP server URL when fetched via a `WWW-Authenticate` `resource_metadata`
parameter. Rejects documents whose `resource` mismatches or contains a fragment, or whose
`authorization_servers` list is missing, empty, or contains invalid/non-HTTPS (non-loopback)
issuer URLs.

<div class="ref-item" id="mcp-oauth-parse_token_response"><a class="ref-name" href="#mcp-oauth-parse_token_response">mcp.oauth.parse_token_response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/token.blood#L213" target="_blank" rel="noopener" title="mcp.oauth.parse_token_response on GitHub">pkg/mcp/oauth/token.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.parse_token_response(json: str, now_secs: i64) -> TokenSet fails { Error }
```

Parses and validates an OAuth 2.1 token endpoint JSON response.

Rejects empty `access_token`, non-`Bearer` `token_type` (case-insensitive), and negative or
non-integer `expires_in`. Computes `expires_at_secs` with saturating addition against
`now_secs`.

<div class="ref-item" id="mcp-oauth-parse_www_authenticate"><a class="ref-name" href="#mcp-oauth-parse_www_authenticate">mcp.oauth.parse_www_authenticate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/challenge.blood#L195" target="_blank" rel="noopener" title="mcp.oauth.parse_www_authenticate on GitHub">pkg/mcp/oauth/challenge.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.parse_www_authenticate(header: str) -> Vec<BearerChallenge> fails { Error }
```

Parses a `WWW-Authenticate` header value and returns all `Bearer` challenges in order.

Supports multiple comma-separated challenges (ignoring non-`Bearer` schemes after validating
their syntax), case-insensitive scheme and parameter names, and RFC 9110 quoted-string escapes.
Rejects inputs over 16 KiB, control characters (other than HTAB), duplicate known `Bearer`
parameters, malformed syntax, and invalid `resource_metadata` (must be `https://` or loopback
`http://` without userinfo, fragment, or HTAB/control chars) or `error_uri` (must be `https://`
or loopback `http://` without userinfo or HTAB/control chars). Callers should also check
loopback-vs-remote on `resource_metadata` against the MCP server's origin before fetching it.

<div class="ref-item" id="mcp-oauth-protected_resource_metadata_candidates"><a class="ref-name" href="#mcp-oauth-protected_resource_metadata_candidates">mcp.oauth.protected_resource_metadata_candidates</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/discovery.blood#L77" target="_blank" rel="noopener" title="mcp.oauth.protected_resource_metadata_candidates on GitHub">pkg/mcp/oauth/discovery.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.protected_resource_metadata_candidates(resource_url: str) -> Vec<MetadataCandidate> fails { Error }
```

Builds RFC 9728 Protected Resource Metadata discovery candidates in MCP `2026-07-28` priority
order, pairing each well-known URL with its RFC 9728 Section 3.3 `expected_resource`.

Strips query parameters, fragments, and trailing path slashes. For URLs with a non-root path,
returns the path-inserted `/.well-known/oauth-protected-resource/<path>` candidate (expecting
`<origin>/<path>`) followed by the root `/.well-known/oauth-protected-resource` fallback
(expecting the canonical `<origin>`, with no path or trailing slash).

<div class="ref-item" id="mcp-oauth-protected_resource_metadata_urls"><a class="ref-name" href="#mcp-oauth-protected_resource_metadata_urls">mcp.oauth.protected_resource_metadata_urls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/discovery.blood#L103" target="_blank" rel="noopener" title="mcp.oauth.protected_resource_metadata_urls on GitHub">pkg/mcp/oauth/discovery.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.protected_resource_metadata_urls(resource_url: str) -> Vec<str> fails { Error }
```

Builds RFC 9728 Protected Resource Metadata discovery URLs in MCP `2026-07-28` priority order.

Strips query parameters and fragments. For URLs with a non-root path, returns the
path-inserted `/.well-known/oauth-protected-resource/<path>` URL followed by the root
`/.well-known/oauth-protected-resource` URL. Prefer `protected_resource_metadata_candidates`
when validating each fetched document under RFC 9728 Section 3.3.

<div class="ref-item" id="mcp-oauth-select_client_registration"><a class="ref-name" href="#mcp-oauth-select_client_registration">mcp.oauth.select_client_registration</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/registration.blood#L161" target="_blank" rel="noopener" title="mcp.oauth.select_client_registration on GitHub">pkg/mcp/oauth/registration.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.select_client_registration(as_meta: AuthServerMetadata, config: ClientConfig) -> ClientRegistration fails { Error }
```

Selects the client registration mechanism in MCP `2026-07-28` priority order:
pre-registered credentials, then CIMD, then RFC 7591 DCR.

<div class="ref-item" id="mcp-oauth-select_scope"><a class="ref-name" href="#mcp-oauth-select_scope">mcp.oauth.select_scope</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/flow.blood#L35" target="_blank" rel="noopener" title="mcp.oauth.select_scope on GitHub">pkg/mcp/oauth/flow.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.select_scope(challenge_scope: Option<str>, prm_scopes_supported: Option<Vec<str>>) -> Option<str>
```

Selects the initial `scope` parameter following MCP `2026-07-28` priority:
`WWW-Authenticate` `scope`, then PRM `scopes_supported`, otherwise `.None` (omit).

<div class="ref-item" id="mcp-oauth-token_action"><a class="ref-name" href="#mcp-oauth-token_action">mcp.oauth.token_action</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/token.blood#L266" target="_blank" rel="noopener" title="mcp.oauth.token_action on GitHub">pkg/mcp/oauth/token.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.token_action(token: Option<TokenSet>, now_secs: i64, closing: bool, policy: TokenPolicy = TokenPolicy {}) -> TokenAction fails { Error }
```

Decides whether to use, refresh, or reauthorize `token` at Unix timestamp `now_secs`.

When `closing` is `true` (for example, sending a shutdown `DELETE`), this function never
returns `.Refresh`: it reuses the existing token (`.Use`), or returns `.Reauthorize` only when
no non-empty access token is present.

<div class="ref-item" id="mcp-oauth-validate_callback"><a class="ref-name" href="#mcp-oauth-validate_callback">mcp.oauth.validate_callback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/flow.blood#L243" target="_blank" rel="noopener" title="mcp.oauth.validate_callback on GitHub">pkg/mcp/oauth/flow.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.validate_callback(callback_url_or_query: str, expected_state: str, expected_issuer: str, require_iss: bool) -> CallbackResponse fails { Error }
```

Validates an OAuth 2.1 authorization callback URL or query string.

Rejects duplicate security parameters (`code`, `state`, `iss`, `error`, `error_description`,
`error_uri`), compares `state` in constant time via `std.crypto.ct_eq`, and enforces RFC 9207
`iss` validation using exact string comparison (no URL normalization) before surfacing either
`code` or an OAuth `error` response. Never echoes raw `code` or `state` values in errors.

<div class="ref-item" id="mcp-oauth-validate_cimd_url"><a class="ref-name" href="#mcp-oauth-validate_cimd_url">mcp.oauth.validate_cimd_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/registration.blood#L135" target="_blank" rel="noopener" title="mcp.oauth.validate_cimd_url on GitHub">pkg/mcp/oauth/registration.blood ↗</a></div>

```blood sig
pub fn mcp.oauth.validate_cimd_url(url: str) fails { Error }
```

Validates a Client ID Metadata Document (CIMD) `client_id` URL.

Requires `https://` (never `http://`, even on loopback), a non-empty host, no userinfo, no
control characters, no fragment, a non-empty path beyond `"/"` (rejecting slash-only paths),
no `.` or `..` path segments, no percent-encoded `.` or `/`, and no malformed `%` escapes.
Query components are permitted (CIMD `draft-03` says `SHOULD NOT`, not `MUST NOT`).

<div class="ref-item" id="mcp-parse_listen_request"><a class="ref-name" href="#mcp-parse_listen_request">mcp.parse_listen_request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L452" target="_blank" rel="noopener" title="mcp.parse_listen_request on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.parse_listen_request(req: RawRequest) -> Option<ListenRequest> fails { jsonrpc.RpcError }
```

Parses a forwarded `RawRequest` into a `ListenRequest` when `req.method` is
`subscriptions/listen`.

Returns `.None` for any other method so callers can chain extension parsers. Rejects
non-modern (handshake-era or missing `protocol_version`) requests with `-32601` and malformed
or over-limit `params` with `-32602` without echoing untrusted input.

<div class="ref-item" id="mcp-process-connect"><a class="ref-name" href="#mcp-process-connect">mcp.process.connect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/process/process.blood#L414" target="_blank" rel="noopener" title="mcp.process.connect on GitHub">pkg/mcp/process/process.blood ↗</a></div>

```blood sig
pub fn mcp.process.connect(cmd: std.sys.Command, move client_config: mcp.client.Client.Config, config: Config = Config {}) -> (Child, mcp.client.Client) needs { std.sys.Process, std.sys.Clock } fails { mcp.client.Error }
```

Spawns `cmd` and drives `mcp.client.Client` negotiation to `Phase.Ready` within
`config.startup_timeout`.

In `ProtocolMode.Auto` (without `Prior.Legacy`), the `server/discover` probe is bounded by
`config.effective_probe_timeout()`. On probe timeout, `connect` calls `client.probe_timed_out()`
to fall back to legacy `initialize` on the same child. If the child exits during the `Auto`
probe (for example, a legacy server that exits on an unknown `server/discover`), `connect`
restarts `cmd` once with `ProtocolMode.Legacy` using the remaining `startup_timeout` budget.

Rejects empty `cmd.program` or `cmd.timeout_ns != 0` with `Error.Kind.InvalidConfig`. `config.close_grace` teardown on
failure or restart runs in addition to `startup_timeout`. `startup_timeout` does not bound a
stalled `stdin` write: writing a frame larger than the OS pipe buffer (typically ~64 KiB) to a
child that stops reading `stdin` can block because `std.sys.IoChild` provides no timed write.
Completed timed-out waits are debited so idle children still time out under non-advancing
clocks; provide `std.sys.Clock.Live` for accurate deadlines when a child continuously emits
bytes without timing out a `read_slice`.

<div class="ref-item" id="mcp-resource_not_found"><a class="ref-name" href="#mcp-resource_not_found">mcp.resource_not_found</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/error.blood#L54" target="_blank" rel="noopener" title="mcp.resource_not_found on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub fn mcp.resource_not_found(uri: str, message: str = "Resource not found") -> jsonrpc.RpcError
```

Builds an MCP `-32002` `Resource not found` JSON-RPC error carrying `data: {"uri": ...}`.

On modern (`2026-07-28`) `resources/read` calls, `Session.reply_error` translates
`ERROR_RESOURCE_NOT_FOUND` to `-32602` (`jsonrpc.ERR_INVALID_PARAMS`) per SEP-2164 while
preserving `message` and `data`.

<div class="ref-item" id="mcp-skills-client_capability"><a class="ref-name" href="#mcp-skills-client_capability">mcp.skills.client_capability</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L285" target="_blank" rel="noopener" title="mcp.skills.client_capability on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub fn mcp.skills.client_capability() -> mcp.JsonObject fails { Error }
```

Builds the client capability settings object for `io.modelcontextprotocol/skills` (`{}`).

<div class="ref-item" id="mcp-skills-decode_directory"><a class="ref-name" href="#mcp-skills-decode_directory">mcp.skills.decode_directory</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/client.blood#L271" target="_blank" rel="noopener" title="mcp.skills.decode_directory on GitHub">pkg/mcp/skills/client.blood ↗</a></div>

```blood sig
pub fn mcp.skills.decode_directory(raw: mcp.JsonObject) -> DirectoryPage fails { Error }
```

Decodes a `resources/directory/read` result object into a `DirectoryPage`.

<div class="ref-item" id="mcp-skills-decode_get"><a class="ref-name" href="#mcp-skills-decode_get">mcp.skills.decode_get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/client.blood#L230" target="_blank" rel="noopener" title="mcp.skills.decode_get on GitHub">pkg/mcp/skills/client.blood ↗</a></div>

```blood sig
pub fn mcp.skills.decode_get(raw: mcp.JsonObject, limits: VerifyLimits = VerifyLimits {}) -> SkillResult fails { Error }
```

Strictly decodes and validates a `skills/get` result object into a `SkillResult`.

<div class="ref-item" id="mcp-skills-decode_list"><a class="ref-name" href="#mcp-skills-decode_list">mcp.skills.decode_list</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/client.blood#L193" target="_blank" rel="noopener" title="mcp.skills.decode_list on GitHub">pkg/mcp/skills/client.blood ↗</a></div>

```blood sig
pub fn mcp.skills.decode_list(raw: mcp.JsonObject, limits: VerifyLimits = VerifyLimits {}) -> SkillPage fails { Error }
```

Decodes a `skills/list` result object into a `SkillPage`.

Each entry is validated against `limits`; invalid or over-limit entries are recorded in
`SkillPage.skipped` instead of poisoning the whole page, so hosts never receive an unvalidated
`Skill`.

<div class="ref-item" id="mcp-skills-digest_sha256"><a class="ref-name" href="#mcp-skills-digest_sha256">mcp.skills.digest_sha256</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L328" target="_blank" rel="noopener" title="mcp.skills.digest_sha256 on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub fn mcp.skills.digest_sha256(bytes: [u8]) -> str
```

Computes the spec-formatted `sha256:{hex}` digest (64 lowercase hex characters) of `bytes`.

<div class="ref-item" id="mcp-skills-get"><a class="ref-name" href="#mcp-skills-get">mcp.skills.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/client.blood#L37" target="_blank" rel="noopener" title="mcp.skills.get on GitHub">pkg/mcp/skills/client.blood ↗</a></div>

```blood sig
pub fn mcp.skills.get(mut client: mcp.client.Client, uri: str, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}) -> mcp.client.CallId fails { mcp.client.Error }
```

Queues a `skills/get` request for `uri` on `client` and returns its `CallId`.

Leaves `options.mcp_name` unchanged because the beta specification defines no `Mcp-Name`
header mapping for `skills/get`.

<div class="ref-item" id="mcp-skills-handle_request"><a class="ref-name" href="#mcp-skills-handle_request">mcp.skills.handle_request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/server.blood#L490" target="_blank" rel="noopener" title="mcp.skills.handle_request on GitHub">pkg/mcp/skills/server.blood ↗</a></div>

```blood sig
pub fn mcp.skills.handle_request(mut session: mcp.Session, registry: Registry, req: mcp.RawRequest, cache: mcp.CachePolicy = mcp.CachePolicy {}) -> bool fails { Error }
```

Dispatches an inbound `mcp.RawRequest` for the MCP Skills extension against `registry`.

Returns `true` when `req.method` is `skills/list`, `skills/get`, or `resources/directory/read`
and queues the answer via `session.reply_raw` or `session.reply_error`. Returns `false` for all
other methods so callers can chain additional extension handlers. Fails with
`Error.Kind.InvalidConfig` (leaving `req.id` pending) if `cache.ttl` is negative on a matched
method.

<div class="ref-item" id="mcp-skills-is_directory"><a class="ref-name" href="#mcp-skills-is_directory">mcp.skills.is_directory</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L323" target="_blank" rel="noopener" title="mcp.skills.is_directory on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub fn mcp.skills.is_directory(resource: mcp.Resource) -> bool
```

Reports whether `resource` represents a directory resource (`mimeType == "inode/directory"`).

<div class="ref-item" id="mcp-skills-is_valid_digest"><a class="ref-name" href="#mcp-skills-is_valid_digest">mcp.skills.is_valid_digest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L338" target="_blank" rel="noopener" title="mcp.skills.is_valid_digest on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub fn mcp.skills.is_valid_digest(digest: str) -> bool
```

Reports whether `digest` matches `sha256:{hex}` with exactly 64 lowercase hex characters.

<div class="ref-item" id="mcp-skills-list_page"><a class="ref-name" href="#mcp-skills-list_page">mcp.skills.list_page</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/client.blood#L15" target="_blank" rel="noopener" title="mcp.skills.list_page on GitHub">pkg/mcp/skills/client.blood ↗</a></div>

```blood sig
pub fn mcp.skills.list_page(mut client: mcp.client.Client, cursor: Option<str> = .None, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}) -> mcp.client.CallId fails { mcp.client.Error }
```

Queues one `skills/list` page request on `client` and returns its `CallId`.

<div class="ref-item" id="mcp-skills-name_header_mappings"><a class="ref-name" href="#mcp-skills-name_header_mappings">mcp.skills.name_header_mappings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L318" target="_blank" rel="noopener" title="mcp.skills.name_header_mappings on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub fn mcp.skills.name_header_mappings() -> Vec<(str, str)>
```

Returns the `Mcp-Name` `(method, param_key)` header mappings defined by this extension.

The `io.modelcontextprotocol/skills` beta specification defines no `Mcp-Name` header mapping,
so this returns an empty list rather than inventing a mapping that strict servers could reject
with `-32020`.

<div class="ref-item" id="mcp-skills-read_directory"><a class="ref-name" href="#mcp-skills-read_directory">mcp.skills.read_directory</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/client.blood#L55" target="_blank" rel="noopener" title="mcp.skills.read_directory on GitHub">pkg/mcp/skills/client.blood ↗</a></div>

```blood sig
pub fn mcp.skills.read_directory(mut client: mcp.client.Client, uri: str, cursor: Option<str> = .None, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}) -> mcp.client.CallId fails { mcp.client.Error }
```

Queues one `resources/directory/read` page request for `uri` on `client` and returns its
`CallId`.

Callers must only invoke this after observing `Capability { directory_read: true }` from
`server_supports`.

<div class="ref-item" id="mcp-skills-server_capability"><a class="ref-name" href="#mcp-skills-server_capability">mcp.skills.server_capability</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L268" target="_blank" rel="noopener" title="mcp.skills.server_capability on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub fn mcp.skills.server_capability(directory_read: bool = false) -> mcp.JsonObject fails { Error }
```

Builds the inline server capability settings object for `io.modelcontextprotocol/skills`.

<div class="ref-item" id="mcp-skills-server_extensions"><a class="ref-name" href="#mcp-skills-server_extensions">mcp.skills.server_extensions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L275" target="_blank" rel="noopener" title="mcp.skills.server_extensions on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub fn mcp.skills.server_extensions(directory_read: bool = false) -> mcp.JsonObject fails { Error }
```

Builds a `capabilities.extensions` map containing only `io.modelcontextprotocol/skills`, ready
to pass to `mcp.Session.Config.extensions`.

<div class="ref-item" id="mcp-skills-server_supports"><a class="ref-name" href="#mcp-skills-server_supports">mcp.skills.server_supports</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L295" target="_blank" rel="noopener" title="mcp.skills.server_supports on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub fn mcp.skills.server_supports(caps: mcp.JsonObject) -> Option<Capability>
```

Inspects a server `capabilities` object for the base `resources` capability and an inline
`io.modelcontextprotocol/skills` declaration under `extensions`.

Returns `.None` when `resources` is absent/non-object, when the extension is absent, or when
its declared value is not a JSON object. `directory_read` is `true` only when the inline
`directoryRead` field is boolean `true`.

<div class="ref-item" id="mcp-skills-skill_name_from_uri"><a class="ref-name" href="#mcp-skills-skill_name_from_uri">mcp.skills.skill_name_from_uri</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L531" target="_blank" rel="noopener" title="mcp.skills.skill_name_from_uri on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub fn mcp.skills.skill_name_from_uri(uri: str) -> Option<str>
```

Returns the skill name (the final `<skill-path>` segment before `/SKILL.md`) for a valid
`SKILL.md` URI, regardless of URI scheme.

<div class="ref-item" id="mcp-skills-skill_root_uri"><a class="ref-name" href="#mcp-skills-skill_root_uri">mcp.skills.skill_root_uri</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L522" target="_blank" rel="noopener" title="mcp.skills.skill_root_uri on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub fn mcp.skills.skill_root_uri(uri: str) -> Option<str>
```

Returns the skill's root directory URI (without a trailing slash) for a valid `SKILL.md` URI.

<div class="ref-item" id="mcp-skills-validate_skill"><a class="ref-name" href="#mcp-skills-validate_skill">mcp.skills.validate_skill</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L563" target="_blank" rel="noopener" title="mcp.skills.validate_skill on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub fn mcp.skills.validate_skill(skill: Skill, limits: VerifyLimits = VerifyLimits {}) fails { Error }
```

Validates a `Skill` entry's URI, frontmatter size/depth/uniqueness and required fields,
name-to-URI match, manifest completeness, path safety, normalized uniqueness, file-vs-directory
disjointness, digest syntax, and `limits`.

<div class="ref-item" id="mcp-skills-verify_file"><a class="ref-name" href="#mcp-skills-verify_file">mcp.skills.verify_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/verify.blood#L521" target="_blank" rel="noopener" title="mcp.skills.verify_file on GitHub">pkg/mcp/skills/verify.blood ↗</a></div>

```blood sig
pub fn mcp.skills.verify_file(skill: Skill, uri: str, contents: [u8], limits: VerifyLimits = VerifyLimits {}) fails { Error }
```

Verifies raw `contents` retrieved for `uri` against the held `skill` entry.

Always checks that `uri` stays within `skill`'s root directory. For manifest-backed skills,
also checks manifest membership, exact byte size, and constant-time SHA-256 digest equality.
Whenever `uri` resolves to the skill's root `SKILL.md` (including percent-encoded aliases),
parses the YAML frontmatter and compares it field-by-field against `skill.frontmatter`.

<div class="ref-item" id="mcp-skills-verify_resource_contents"><a class="ref-name" href="#mcp-skills-verify_resource_contents">mcp.skills.verify_resource_contents</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/verify.blood#L555" target="_blank" rel="noopener" title="mcp.skills.verify_resource_contents on GitHub">pkg/mcp/skills/verify.blood ↗</a></div>

```blood sig
pub fn mcp.skills.verify_resource_contents(skill: Skill, item: mcp.Resource.Contents, limits: VerifyLimits = VerifyLimits {}) -> Vec<u8> fails { Error }
```

Verifies one `mcp.Resource.Contents` item (`.Text` UTF-8 bytes or `.Blob` standard base64)
against `skill` and returns the verified raw bytes.

<div class="ref-item" id="mcp-stdio-pump_stdin"><a class="ref-name" href="#mcp-stdio-pump_stdin">mcp.stdio.pump_stdin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/inbox.blood#L106" target="_blank" rel="noopener" title="mcp.stdio.pump_stdin on GitHub">pkg/mcp/stdio/inbox.blood ↗</a></div>

```blood sig
pub fn mcp.stdio.pump_stdin(sink: std.sync.Sink<Input>, config: Config = Config {}) needs { std.sys.Stdio }
```

Reads chunks from `std.sys.Stdio` into `sink` until EOF, a read error, or a closed inbox.

Run on a caller-spawned thread while the main loop calls `Runner.next_from` (keeps `mcp.stdio`
at `caps: [.Stdio]`). Sends `Input.Error` and returns on `read_chunk_bytes == 0` or a read
error, and `Input.Eof` on EOF. Does not release `sink`.

**Shutdown caveat:** `std.sys.Stdio.read_in_max` blocks and retries `EINTR`, and
`std.sys.Thread` has no `detach`, so joining a reader thread waits for stdin EOF if the client
keeps stdin open (`Inbox.close` only unblocks a full-queue send).

<div class="ref-item" id="mcp-tasks-cancel"><a class="ref-name" href="#mcp-tasks-cancel">mcp.tasks.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/client.blood#L64" target="_blank" rel="noopener" title="mcp.tasks.cancel on GitHub">pkg/mcp/tasks/client.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.cancel(mut client: mcp.client.Client, task_id: str, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}) -> mcp.client.CallId fails { Error, mcp.client.Error }
```

Queues a `tasks/cancel` request on `client` and sets `Mcp-Name` (`options.mcp_name`) to
`task_id`.

Rejects handshake-era clients with `mcp.client.Error.Kind.VersionMismatch`.

<div class="ref-item" id="mcp-tasks-client_capability"><a class="ref-name" href="#mcp-tasks-client_capability">mcp.tasks.client_capability</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L283" target="_blank" rel="noopener" title="mcp.tasks.client_capability on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.client_capability(existing: Option<mcp.JsonObject> = .None) -> mcp.JsonObject fails { Error }
```

Builds a full client capabilities object containing
`{"extensions":{"io.modelcontextprotocol/tasks":{}}}` for
`mcp.client.Client.Config.capabilities`
or `mcp.client.RequestOptions.capabilities`, preserving other keys and extensions in `existing`.

<div class="ref-item" id="mcp-tasks-client_supports"><a class="ref-name" href="#mcp-tasks-client_supports">mcp.tasks.client_supports</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L316" target="_blank" rel="noopener" title="mcp.tasks.client_supports on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.client_supports(caps: Option<mcp.JsonObject>) -> bool
```

Reports whether per-request `client_capabilities` (from `mcp.RequestMetadata`) declares
`extensions["io.modelcontextprotocol/tasks"]` as a JSON object.

<div class="ref-item" id="mcp-tasks-decode_call_outcome"><a class="ref-name" href="#mcp-tasks-decode_call_outcome">mcp.tasks.decode_call_outcome</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/client.blood#L78" target="_blank" rel="noopener" title="mcp.tasks.decode_call_outcome on GitHub">pkg/mcp/tasks/client.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.decode_call_outcome(outcome: mcp.client.CallOutcome) -> Option<Task> fails { Error }
```

Extracts a `Task` handle from a `tools/call` `CallOutcome` when `resultType` is `"task"`.

Returns `.None` for `.Complete`, `.InputRequired`, and `.Other` with any other `result_type`.

<div class="ref-item" id="mcp-tasks-decode_cancel"><a class="ref-name" href="#mcp-tasks-decode_cancel">mcp.tasks.decode_cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/client.blood#L104" target="_blank" rel="noopener" title="mcp.tasks.decode_cancel on GitHub">pkg/mcp/tasks/client.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.decode_cancel(value: mcp.JsonValue) fails { Error }
```

Validates a `tasks/cancel` acknowledgement (`{"resultType":"complete"}`).

<div class="ref-item" id="mcp-tasks-decode_get"><a class="ref-name" href="#mcp-tasks-decode_get">mcp.tasks.decode_get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/client.blood#L91" target="_blank" rel="noopener" title="mcp.tasks.decode_get on GitHub">pkg/mcp/tasks/client.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.decode_get(value: mcp.JsonValue) -> DetailedTask fails { Error }
```

Decodes a `tasks/get` result (`mcp.client.Response.Raw`) into a `DetailedTask`.

<div class="ref-item" id="mcp-tasks-decode_notification"><a class="ref-name" href="#mcp-tasks-decode_notification">mcp.tasks.decode_notification</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/client.blood#L111" target="_blank" rel="noopener" title="mcp.tasks.decode_notification on GitHub">pkg/mcp/tasks/client.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.decode_notification(method: str, params: Option<mcp.JsonValue>) -> Option<DetailedTask> fails { Error }
```

Decodes an inbound `notifications/tasks` notification into a `DetailedTask`.

Returns `.None` for any other notification method.

<div class="ref-item" id="mcp-tasks-decode_update"><a class="ref-name" href="#mcp-tasks-decode_update">mcp.tasks.decode_update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/client.blood#L99" target="_blank" rel="noopener" title="mcp.tasks.decode_update on GitHub">pkg/mcp/tasks/client.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.decode_update(value: mcp.JsonValue) fails { Error }
```

Validates a `tasks/update` acknowledgement (`{"resultType":"complete"}`).

<div class="ref-item" id="mcp-tasks-encode_detailed_task"><a class="ref-name" href="#mcp-tasks-encode_detailed_task">mcp.tasks.encode_detailed_task</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/codec.blood#L134" target="_blank" rel="noopener" title="mcp.tasks.encode_detailed_task on GitHub">pkg/mcp/tasks/codec.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.encode_detailed_task(task: DetailedTask) -> mcp.JsonObject fails { Error }
```

Encodes a `DetailedTask` as a JSON object (without `resultType`) for `tasks/get` replies or
`notifications/tasks` payloads.

<div class="ref-item" id="mcp-tasks-encode_task_created"><a class="ref-name" href="#mcp-tasks-encode_task_created">mcp.tasks.encode_task_created</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood#L97" target="_blank" rel="noopener" title="mcp.tasks.encode_task_created on GitHub">pkg/mcp/tasks/server.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.encode_task_created(task: Task) -> (mcp.JsonObject, str) fails { Error }
```

Encodes a flat `CreateTaskResult` body (including `"resultType":"task"`) alongside its
`result_type` discriminator (`"task"`).

The returned tuple fits `mcp.Session.reply_raw(id, body, result_type)` (which strips and
re-writes `resultType` on `2026-07-28`) as well as standalone JSON-RPC response framing.

<div class="ref-item" id="mcp-tasks-get"><a class="ref-name" href="#mcp-tasks-get">mcp.tasks.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/client.blood#L26" target="_blank" rel="noopener" title="mcp.tasks.get on GitHub">pkg/mcp/tasks/client.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.get(mut client: mcp.client.Client, task_id: str, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}) -> mcp.client.CallId fails { Error, mcp.client.Error }
```

Queues a `tasks/get` request on `client` and sets `Mcp-Name` (`options.mcp_name`) to `task_id`.

Rejects handshake-era clients with `mcp.client.Error.Kind.VersionMismatch`.

<div class="ref-item" id="mcp-tasks-missing_capability_error"><a class="ref-name" href="#mcp-tasks-missing_capability_error">mcp.tasks.missing_capability_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood#L6" target="_blank" rel="noopener" title="mcp.tasks.missing_capability_error on GitHub">pkg/mcp/tasks/server.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.missing_capability_error(message: str = "Missing required client capability") -> jsonrpc.RpcError
```

Builds the `-32021` `Missing required client capability` JSON-RPC error carrying
`data.requiredCapabilities.extensions["io.modelcontextprotocol/tasks"] = {}`.

<div class="ref-item" id="mcp-tasks-name_header_mappings"><a class="ref-name" href="#mcp-tasks-name_header_mappings">mcp.tasks.name_header_mappings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L259" target="_blank" rel="noopener" title="mcp.tasks.name_header_mappings on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.name_header_mappings() -> Vec<(str, str)>
```

Returns the `(method, param_key)` mappings for `Mcp-Name` routing headers on Streamable HTTP
(`tasks/get`, `tasks/update`, and `tasks/cancel` all map to `"taskId"`).

<div class="ref-item" id="mcp-tasks-notify_status"><a class="ref-name" href="#mcp-tasks-notify_status">mcp.tasks.notify_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood#L121" target="_blank" rel="noopener" title="mcp.tasks.notify_status on GitHub">pkg/mcp/tasks/server.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.notify_status(mut session: mcp.Session, call: mcp.CallId, task: DetailedTask) -> bool fails { Error }
```

Queues a `notifications/tasks` notification carrying `task` on an active
`subscriptions/listen` `call`, tagged with `_meta["io.modelcontextprotocol/subscriptionId"]`.

<div class="ref-item" id="mcp-tasks-parse_listen_task_ids"><a class="ref-name" href="#mcp-tasks-parse_listen_task_ids">mcp.tasks.parse_listen_task_ids</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/subscriptions.blood#L142" target="_blank" rel="noopener" title="mcp.tasks.parse_listen_task_ids on GitHub">pkg/mcp/tasks/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.parse_listen_task_ids(req: mcp.ListenRequest) -> Option<Vec<str>> fails { jsonrpc.RpcError }
```

Extracts and validates `notifications.taskIds` from a parsed `mcp.ListenRequest`.

Returns `.None` when `taskIds` is absent (including for clients that do not declare
`io.modelcontextprotocol/tasks`). When `taskIds` is present, enforces that the client declared
`io.modelcontextprotocol/tasks` in `req.meta.client_capabilities`, failing with `-32021`
(`missing_capability_error()`) otherwise, and fails with `-32602` for invalid or over-limit
`taskIds` without echoing untrusted IDs.

<div class="ref-item" id="mcp-tasks-parse_request"><a class="ref-name" href="#mcp-tasks-parse_request">mcp.tasks.parse_request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood#L35" target="_blank" rel="noopener" title="mcp.tasks.parse_request on GitHub">pkg/mcp/tasks/server.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.parse_request(req: mcp.RawRequest) -> Option<ServerRequest> fails { jsonrpc.RpcError }
```

Parses a forwarded `mcp.RawRequest` into a `ServerRequest` when its method starts with
`"tasks/"`.

Returns `.None` for non-`tasks/*` methods so callers can chain multiple extension parsers.
Unknown `tasks/*` methods (such as the removed `2025-11-25` `tasks/list` or `tasks/result`) and
non-modern (handshake-era or missing `protocol_version`) requests fail with `-32601`. Known
modern requests require `io.modelcontextprotocol/tasks` in `req.meta.client_capabilities` and
fail with `-32021` otherwise.

<div class="ref-item" id="mcp-tasks-reply_ack"><a class="ref-name" href="#mcp-tasks-reply_ack">mcp.tasks.reply_ack</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood#L114" target="_blank" rel="noopener" title="mcp.tasks.reply_ack on GitHub">pkg/mcp/tasks/server.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.reply_ack(mut session: mcp.Session, id: mcp.CallId) -> mcp.ReplyStatus fails { Error }
```

Replies to a pending `tasks/update` or `tasks/cancel` `Event.Request` with an empty
`{"resultType":"complete"}` acknowledgement.

<div class="ref-item" id="mcp-tasks-reply_task"><a class="ref-name" href="#mcp-tasks-reply_task">mcp.tasks.reply_task</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood#L103" target="_blank" rel="noopener" title="mcp.tasks.reply_task on GitHub">pkg/mcp/tasks/server.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.reply_task(mut session: mcp.Session, id: mcp.CallId, task: DetailedTask) -> mcp.ReplyStatus fails { Error }
```

Replies to a pending `tasks/get` `Event.Request` with `task` and `resultType: "complete"`.

<div class="ref-item" id="mcp-tasks-server_capability"><a class="ref-name" href="#mcp-tasks-server_capability">mcp.tasks.server_capability</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L273" target="_blank" rel="noopener" title="mcp.tasks.server_capability on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.server_capability(existing: Option<mcp.JsonObject> = .None) -> mcp.JsonObject fails { Error }
```

Builds a `capabilities.extensions` map containing `"io.modelcontextprotocol/tasks": {}` for
`mcp.Session.Config.extensions`, preserving any other entries from `existing`.

Note that `mcp.Session.Config.extensions` is advertised in both handshake-era `initialize` and
`2026-07-28` `server/discover` responses; `parse_request` still rejects handshake-era `tasks/*`
calls with `-32601`.

<div class="ref-item" id="mcp-tasks-server_supports"><a class="ref-name" href="#mcp-tasks-server_supports">mcp.tasks.server_supports</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L310" target="_blank" rel="noopener" title="mcp.tasks.server_supports on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.server_supports(caps: mcp.JsonObject) -> bool
```

Reports whether a server capabilities object (from `server/discover`) advertises
`extensions["io.modelcontextprotocol/tasks"]` as a JSON object.

<div class="ref-item" id="mcp-tasks-task_expired_error"><a class="ref-name" href="#mcp-tasks-task_expired_error">mcp.tasks.task_expired_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood#L23" target="_blank" rel="noopener" title="mcp.tasks.task_expired_error on GitHub">pkg/mcp/tasks/server.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.task_expired_error() -> jsonrpc.RpcError
```

Builds a `-32602` JSON-RPC error for an expired `taskId` without echoing the ID.

<div class="ref-item" id="mcp-tasks-task_ids"><a class="ref-name" href="#mcp-tasks-task_ids">mcp.tasks.task_ids</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/subscriptions.blood#L96" target="_blank" rel="noopener" title="mcp.tasks.task_ids on GitHub">pkg/mcp/tasks/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.task_ids(filter: mcp.SubscriptionFilter) -> Option<Vec<str>> fails { Error }
```

Extracts and validates `notifications.taskIds` from `filter`, deduplicating in first-seen order.

Returns `.None` when `taskIds` is absent. Rejects non-arrays, non-string or empty entries,
arrays exceeding 1,024 entries, and IDs exceeding 1,024 bytes without echoing untrusted IDs.

<div class="ref-item" id="mcp-tasks-task_not_found_error"><a class="ref-name" href="#mcp-tasks-task_not_found_error">mcp.tasks.task_not_found_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood#L18" target="_blank" rel="noopener" title="mcp.tasks.task_not_found_error on GitHub">pkg/mcp/tasks/server.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.task_not_found_error() -> jsonrpc.RpcError
```

Builds a `-32602` JSON-RPC error for an unknown `taskId` without echoing the ID.

<div class="ref-item" id="mcp-tasks-update"><a class="ref-name" href="#mcp-tasks-update">mcp.tasks.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/client.blood#L41" target="_blank" rel="noopener" title="mcp.tasks.update on GitHub">pkg/mcp/tasks/client.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.update(mut client: mcp.client.Client, task_id: str, input_responses: mcp.JsonObject, move options: mcp.client.RequestOptions = mcp.client.RequestOptions {}) -> mcp.client.CallId fails { Error, mcp.client.Error }
```

Queues a `tasks/update` request carrying `input_responses` on `client` and sets `Mcp-Name`
(`options.mcp_name`) to `task_id`.

Rejects handshake-era clients with `mcp.client.Error.Kind.VersionMismatch`.

<div class="ref-item" id="mcp-tasks-with_task_ids"><a class="ref-name" href="#mcp-tasks-with_task_ids">mcp.tasks.with_task_ids</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/subscriptions.blood#L18" target="_blank" rel="noopener" title="mcp.tasks.with_task_ids on GitHub">pkg/mcp/tasks/subscriptions.blood ↗</a></div>

```blood sig
pub fn mcp.tasks.with_task_ids(move filter: mcp.SubscriptionFilter, task_ids: [str]) -> mcp.SubscriptionFilter fails { Error }
```

Attaches `task_ids` as `notifications.taskIds` on `filter`, deduplicating in first-seen order.

When `task_ids` is empty, `filter` is returned with no `taskIds` field added (and any prior
`taskIds` entry removed) so callers acknowledging zero tasks omit the field and clients
subscribing to zero tasks do not trigger `-32021`.

Fails with `Error.Kind.LimitExceeded` when `task_ids` exceeds 1,024 entries or any ID exceeds
1,024 bytes, and with `Error.Kind.InvalidConfig` when any ID is empty.

<div class="ref-item" id="mcp-testing-feed_one"><a class="ref-name" href="#mcp-testing-feed_one">mcp.testing.feed_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/testing/testing.blood#L65" target="_blank" rel="noopener" title="mcp.testing.feed_one on GitHub">pkg/mcp/testing/testing.blood ↗</a></div>

```blood sig
pub fn mcp.testing.feed_one(mut s: mcp.Session, message: [u8]) -> (Option<mcp.Event>, Vec<Vec<u8>>)
```

Feeds one JSON-RPC message into `s` and returns its optional `Event` alongside all drained
outbound frames as owned `Vec<u8>` buffers.

<div class="ref-item" id="mcp-testing-ready_session"><a class="ref-name" href="#mcp-testing-ready_session">mcp.testing.ready_session</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/testing/testing.blood#L78" target="_blank" rel="noopener" title="mcp.testing.ready_session on GitHub">pkg/mcp/testing/testing.blood ↗</a></div>

```blood sig
pub fn mcp.testing.ready_session(mut s: mcp.Session, version: str = "2025-11-25") -> Option<mcp.Event>
```

Drives `s` through a handshake-era `initialize` + `notifications/initialized` sequence offering
`version` (default `"2025-11-25"`), draining the `initialize` reply and returning the resulting
`mcp.Event.Initialized` (if `s` accepted the handshake).

<div class="ref-item" id="mcp-unsupported_protocol_version"><a class="ref-name" href="#mcp-unsupported_protocol_version">mcp.unsupported_protocol_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/error.blood#L87" target="_blank" rel="noopener" title="mcp.unsupported_protocol_version on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub fn mcp.unsupported_protocol_version(requested: str) -> jsonrpc.RpcError
```

Builds an MCP `-32022` `Unsupported protocol version` JSON-RPC error carrying
`data: {"supported":[...],"requested":"..."}` (supported modern-era versions ordered newest to
oldest; handshake-era versions are negotiated via `initialize`, not per-request `_meta`).

<div class="ref-item" id="mcp-validate_elicitation_url"><a class="ref-name" href="#mcp-validate_elicitation_url">mcp.validate_elicitation_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood#L198" target="_blank" rel="noopener" title="mcp.validate_elicitation_url on GitHub">pkg/mcp/input.blood ↗</a></div>

```blood sig
pub fn mcp.validate_elicitation_url(url: str, max_url_bytes: u64 = 8_192) fails { Error }
```

Validates a URL-mode elicitation target URL per MCP `2026-07-28` safe URL handling.

Accepts `https://` URLs and loopback `http://` URLs (`localhost`, `127.0.0.1`, `[::1]`) with a
non-empty host. Rejects other schemes (such as `javascript:` and `data:`), userinfo (including
a bare `@` in the authority), ASCII control characters, spaces, and URLs longer than
`max_url_bytes` (`0` fails with `Error.Kind.InvalidConfig`).


## Constants

<div class="ref-item" id="mcp-client-ERROR_HEADER_MISMATCH"><a class="ref-name" href="#mcp-client-ERROR_HEADER_MISMATCH">mcp.client.ERROR_HEADER_MISMATCH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/error.blood#L6" target="_blank" rel="noopener" title="mcp.client.ERROR_HEADER_MISMATCH on GitHub">pkg/mcp/client/error.blood ↗</a></div>

```blood sig
pub const mcp.client.ERROR_HEADER_MISMATCH: i32
```

JSON-RPC error code reserved by MCP `2026-07-28` when an HTTP routing header (such as
`Mcp-Name` or `Mcp-Param-*`) disagrees with the JSON-RPC request body.

<div class="ref-item" id="mcp-client-ERROR_MISSING_CLIENT_CAPABILITY"><a class="ref-name" href="#mcp-client-ERROR_MISSING_CLIENT_CAPABILITY">mcp.client.ERROR_MISSING_CLIENT_CAPABILITY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/error.blood#L9" target="_blank" rel="noopener" title="mcp.client.ERROR_MISSING_CLIENT_CAPABILITY on GitHub">pkg/mcp/client/error.blood ↗</a></div>

```blood sig
pub const mcp.client.ERROR_MISSING_CLIENT_CAPABILITY: i32
```

Re-exported MCP `2026-07-28` error code for a missing required client capability (`-32021`).

<div class="ref-item" id="mcp-client-ERROR_RESOURCE_NOT_FOUND"><a class="ref-name" href="#mcp-client-ERROR_RESOURCE_NOT_FOUND">mcp.client.ERROR_RESOURCE_NOT_FOUND</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/error.blood#L15" target="_blank" rel="noopener" title="mcp.client.ERROR_RESOURCE_NOT_FOUND on GitHub">pkg/mcp/client/error.blood ↗</a></div>

```blood sig
pub const mcp.client.ERROR_RESOURCE_NOT_FOUND: i32
```

Re-exported handshake-era MCP error code for a missing resource (`-32002`).

<div class="ref-item" id="mcp-client-ERROR_UNSUPPORTED_PROTOCOL_VERSION"><a class="ref-name" href="#mcp-client-ERROR_UNSUPPORTED_PROTOCOL_VERSION">mcp.client.ERROR_UNSUPPORTED_PROTOCOL_VERSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/error.blood#L12" target="_blank" rel="noopener" title="mcp.client.ERROR_UNSUPPORTED_PROTOCOL_VERSION on GitHub">pkg/mcp/client/error.blood ↗</a></div>

```blood sig
pub const mcp.client.ERROR_UNSUPPORTED_PROTOCOL_VERSION: i32
```

Re-exported MCP `2026-07-28` error code for an unsupported protocol version (`-32022`).

<div class="ref-item" id="mcp-client-HEADER_MCP_METHOD"><a class="ref-name" href="#mcp-client-HEADER_MCP_METHOD">mcp.client.HEADER_MCP_METHOD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L11" target="_blank" rel="noopener" title="mcp.client.HEADER_MCP_METHOD on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub const mcp.client.HEADER_MCP_METHOD: str
```

HTTP header carrying the JSON-RPC method name on MCP `2026-07-28` Streamable HTTP requests.

<div class="ref-item" id="mcp-client-HEADER_MCP_NAME"><a class="ref-name" href="#mcp-client-HEADER_MCP_NAME">mcp.client.HEADER_MCP_NAME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L14" target="_blank" rel="noopener" title="mcp.client.HEADER_MCP_NAME on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub const mcp.client.HEADER_MCP_NAME: str
```

HTTP header carrying the target tool, prompt, or resource name on MCP `2026-07-28` requests.

<div class="ref-item" id="mcp-client-HEADER_MCP_PARAM_PREFIX"><a class="ref-name" href="#mcp-client-HEADER_MCP_PARAM_PREFIX">mcp.client.HEADER_MCP_PARAM_PREFIX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L17" target="_blank" rel="noopener" title="mcp.client.HEADER_MCP_PARAM_PREFIX on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub const mcp.client.HEADER_MCP_PARAM_PREFIX: str
```

Prefix for HTTP routing headers projected from `x-mcp-header` tool schema annotations.

<div class="ref-item" id="mcp-client-HEADER_PROTOCOL_VERSION"><a class="ref-name" href="#mcp-client-HEADER_PROTOCOL_VERSION">mcp.client.HEADER_PROTOCOL_VERSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L5" target="_blank" rel="noopener" title="mcp.client.HEADER_PROTOCOL_VERSION on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub const mcp.client.HEADER_PROTOCOL_VERSION: str
```

HTTP header carrying the MCP protocol version on Streamable HTTP requests.

<div class="ref-item" id="mcp-client-HEADER_SESSION_ID"><a class="ref-name" href="#mcp-client-HEADER_SESSION_ID">mcp.client.HEADER_SESSION_ID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood#L8" target="_blank" rel="noopener" title="mcp.client.HEADER_SESSION_ID on GitHub">pkg/mcp/client/types.blood ↗</a></div>

```blood sig
pub const mcp.client.HEADER_SESSION_ID: str
```

HTTP header carrying the legacy Streamable HTTP session identifier.

<div class="ref-item" id="mcp-DEFAULT_MAX_IN_FLIGHT"><a class="ref-name" href="#mcp-DEFAULT_MAX_IN_FLIGHT">mcp.DEFAULT_MAX_IN_FLIGHT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/error.blood#L25" target="_blank" rel="noopener" title="mcp.DEFAULT_MAX_IN_FLIGHT on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub const mcp.DEFAULT_MAX_IN_FLIGHT: u64
```

Default maximum number of concurrent in-flight requests tracked by `Session`.

<div class="ref-item" id="mcp-DEFAULT_MAX_MESSAGE_BYTES"><a class="ref-name" href="#mcp-DEFAULT_MAX_MESSAGE_BYTES">mcp.DEFAULT_MAX_MESSAGE_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/error.blood#L22" target="_blank" rel="noopener" title="mcp.DEFAULT_MAX_MESSAGE_BYTES on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub const mcp.DEFAULT_MAX_MESSAGE_BYTES: u64
```

Default maximum inbound JSON-RPC message size in bytes (16 MiB, matching
`jsonrpc.DEFAULT_MAX_PAYLOAD_BYTES`).

<div class="ref-item" id="mcp-ERROR_MISSING_CLIENT_CAPABILITY"><a class="ref-name" href="#mcp-ERROR_MISSING_CLIENT_CAPABILITY">mcp.ERROR_MISSING_CLIENT_CAPABILITY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/error.blood#L15" target="_blank" rel="noopener" title="mcp.ERROR_MISSING_CLIENT_CAPABILITY on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub const mcp.ERROR_MISSING_CLIENT_CAPABILITY: i32
```

JSON-RPC error code reserved by MCP `2026-07-28` when a request requires a client capability
not declared in `_meta["io.modelcontextprotocol/clientCapabilities"]`.

<div class="ref-item" id="mcp-ERROR_RESOURCE_NOT_FOUND"><a class="ref-name" href="#mcp-ERROR_RESOURCE_NOT_FOUND">mcp.ERROR_RESOURCE_NOT_FOUND</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/error.blood#L11" target="_blank" rel="noopener" title="mcp.ERROR_RESOURCE_NOT_FOUND on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub const mcp.ERROR_RESOURCE_NOT_FOUND: i32
```

JSON-RPC error code reserved by MCP for a missing resource (`resources/read`) in handshake-era
revisions (`2025-06-18` and `2025-11-25`).

In `2026-07-28` (SEP-2164), resource-not-found changed to `-32602`
(`jsonrpc.ERR_INVALID_PARAMS`). `Session.reply_error` translates `ERROR_RESOURCE_NOT_FOUND` to
`-32602` automatically for modern (`2026-07-28`) `resources/read` calls while preserving
`message` and `data`.

<div class="ref-item" id="mcp-ERROR_UNSUPPORTED_PROTOCOL_VERSION"><a class="ref-name" href="#mcp-ERROR_UNSUPPORTED_PROTOCOL_VERSION">mcp.ERROR_UNSUPPORTED_PROTOCOL_VERSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/error.blood#L18" target="_blank" rel="noopener" title="mcp.ERROR_UNSUPPORTED_PROTOCOL_VERSION on GitHub">pkg/mcp/error.blood ↗</a></div>

```blood sig
pub const mcp.ERROR_UNSUPPORTED_PROTOCOL_VERSION: i32
```

JSON-RPC error code reserved by MCP `2026-07-28` for an unsupported protocol version.

<div class="ref-item" id="mcp-events-ERROR_CALLBACK_ENDPOINT"><a class="ref-name" href="#mcp-events-ERROR_CALLBACK_ENDPOINT">mcp.events.ERROR_CALLBACK_ENDPOINT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L75" target="_blank" rel="noopener" title="mcp.events.ERROR_CALLBACK_ENDPOINT on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.ERROR_CALLBACK_ENDPOINT: i32
```

SEP-3415 `CallbackEndpointError`: webhook callback failed verification or was unreachable.

<div class="ref-item" id="mcp-events-ERROR_FORBIDDEN"><a class="ref-name" href="#mcp-events-ERROR_FORBIDDEN">mcp.events.ERROR_FORBIDDEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L66" target="_blank" rel="noopener" title="mcp.events.ERROR_FORBIDDEN on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.ERROR_FORBIDDEN: i32
```

SEP-3415 `Forbidden`: caller is not permitted for this event/arguments, or access was revoked.

<div class="ref-item" id="mcp-events-ERROR_NOT_FOUND"><a class="ref-name" href="#mcp-events-ERROR_NOT_FOUND">mcp.events.ERROR_NOT_FOUND</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L63" target="_blank" rel="noopener" title="mcp.events.ERROR_NOT_FOUND on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.ERROR_NOT_FOUND: i32
```

SEP-3415 `NotFound`: unknown event name, or no matching subscription on `events/unsubscribe`.

<div class="ref-item" id="mcp-events-ERROR_RESOURCE_EXHAUSTED"><a class="ref-name" href="#mcp-events-ERROR_RESOURCE_EXHAUSTED">mcp.events.ERROR_RESOURCE_EXHAUSTED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L69" target="_blank" rel="noopener" title="mcp.events.ERROR_RESOURCE_EXHAUSTED on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.ERROR_RESOURCE_EXHAUSTED: i32
```

SEP-3415 `ResourceExhausted`: a server-imposed limit or quota was reached.

<div class="ref-item" id="mcp-events-ERROR_UNSUPPORTED"><a class="ref-name" href="#mcp-events-ERROR_UNSUPPORTED">mcp.events.ERROR_UNSUPPORTED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L72" target="_blank" rel="noopener" title="mcp.events.ERROR_UNSUPPORTED on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.ERROR_UNSUPPORTED: i32
```

SEP-3415 `Unsupported`: a requested capability or option (such as delivery mode) is unsupported.

<div class="ref-item" id="mcp-events-EXTENSION_ID"><a class="ref-name" href="#mcp-events-EXTENSION_ID">mcp.events.EXTENSION_ID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L6" target="_blank" rel="noopener" title="mcp.events.EXTENSION_ID on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.EXTENSION_ID: str
```

Extension identifier registered in `capabilities.extensions`.

<div class="ref-item" id="mcp-events-HEADER_SUBSCRIPTION_ID"><a class="ref-name" href="#mcp-events-HEADER_SUBSCRIPTION_ID">mcp.events.HEADER_SUBSCRIPTION_ID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L15" target="_blank" rel="noopener" title="mcp.events.HEADER_SUBSCRIPTION_ID on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.HEADER_SUBSCRIPTION_ID: str
```

HTTP header carrying the server-derived subscription ID on every webhook POST.

<div class="ref-item" id="mcp-events-HEADER_WEBHOOK_ID"><a class="ref-name" href="#mcp-events-HEADER_WEBHOOK_ID">mcp.events.HEADER_WEBHOOK_ID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L18" target="_blank" rel="noopener" title="mcp.events.HEADER_WEBHOOK_ID on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.HEADER_WEBHOOK_ID: str
```

Standard Webhooks message identifier header.

<div class="ref-item" id="mcp-events-HEADER_WEBHOOK_SIGNATURE"><a class="ref-name" href="#mcp-events-HEADER_WEBHOOK_SIGNATURE">mcp.events.HEADER_WEBHOOK_SIGNATURE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L24" target="_blank" rel="noopener" title="mcp.events.HEADER_WEBHOOK_SIGNATURE on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.HEADER_WEBHOOK_SIGNATURE: str
```

Standard Webhooks signature header (`v1,<base64>`, space-delimited during rotation).

<div class="ref-item" id="mcp-events-HEADER_WEBHOOK_TIMESTAMP"><a class="ref-name" href="#mcp-events-HEADER_WEBHOOK_TIMESTAMP">mcp.events.HEADER_WEBHOOK_TIMESTAMP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L21" target="_blank" rel="noopener" title="mcp.events.HEADER_WEBHOOK_TIMESTAMP on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.HEADER_WEBHOOK_TIMESTAMP: str
```

Standard Webhooks Unix timestamp (seconds) header.

<div class="ref-item" id="mcp-events-META_SUBSCRIPTION_ID"><a class="ref-name" href="#mcp-events-META_SUBSCRIPTION_ID">mcp.events.META_SUBSCRIPTION_ID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L12" target="_blank" rel="noopener" title="mcp.events.META_SUBSCRIPTION_ID on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.META_SUBSCRIPTION_ID: str
```

`_meta` correlation key carrying the parent `events/stream` JSON-RPC request ID.

<div class="ref-item" id="mcp-events-METHOD_LIST"><a class="ref-name" href="#mcp-events-METHOD_LIST">mcp.events.METHOD_LIST</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L30" target="_blank" rel="noopener" title="mcp.events.METHOD_LIST on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.METHOD_LIST: str
```

JSON-RPC method name for listing available event types.

<div class="ref-item" id="mcp-events-METHOD_POLL"><a class="ref-name" href="#mcp-events-METHOD_POLL">mcp.events.METHOD_POLL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L33" target="_blank" rel="noopener" title="mcp.events.METHOD_POLL on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.METHOD_POLL: str
```

JSON-RPC method name for poll-based delivery.

<div class="ref-item" id="mcp-events-METHOD_STREAM"><a class="ref-name" href="#mcp-events-METHOD_STREAM">mcp.events.METHOD_STREAM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L36" target="_blank" rel="noopener" title="mcp.events.METHOD_STREAM on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.METHOD_STREAM: str
```

JSON-RPC method name for push-based stream delivery.

<div class="ref-item" id="mcp-events-METHOD_SUBSCRIBE"><a class="ref-name" href="#mcp-events-METHOD_SUBSCRIBE">mcp.events.METHOD_SUBSCRIBE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L39" target="_blank" rel="noopener" title="mcp.events.METHOD_SUBSCRIBE on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.METHOD_SUBSCRIBE: str
```

JSON-RPC method name for registering or refreshing a webhook subscription.

<div class="ref-item" id="mcp-events-METHOD_UNSUBSCRIBE"><a class="ref-name" href="#mcp-events-METHOD_UNSUBSCRIBE">mcp.events.METHOD_UNSUBSCRIBE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L42" target="_blank" rel="noopener" title="mcp.events.METHOD_UNSUBSCRIBE on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.METHOD_UNSUBSCRIBE: str
```

JSON-RPC method name for removing a webhook subscription.

<div class="ref-item" id="mcp-events-MIN_PROTOCOL_VERSION"><a class="ref-name" href="#mcp-events-MIN_PROTOCOL_VERSION">mcp.events.MIN_PROTOCOL_VERSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L9" target="_blank" rel="noopener" title="mcp.events.MIN_PROTOCOL_VERSION on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.MIN_PROTOCOL_VERSION: str
```

Minimum MCP protocol revision required by the Events extension.

<div class="ref-item" id="mcp-events-NOTIFY_ACTIVE"><a class="ref-name" href="#mcp-events-NOTIFY_ACTIVE">mcp.events.NOTIFY_ACTIVE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L48" target="_blank" rel="noopener" title="mcp.events.NOTIFY_ACTIVE on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.NOTIFY_ACTIVE: str
```

Notification confirming a push stream (and re-sent with `truncated: true` after a gap).

<div class="ref-item" id="mcp-events-NOTIFY_ERROR"><a class="ref-name" href="#mcp-events-NOTIFY_ERROR">mcp.events.NOTIFY_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L57" target="_blank" rel="noopener" title="mcp.events.NOTIFY_ERROR on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.NOTIFY_ERROR: str
```

Notification reporting a recoverable error on a push stream (stream stays open).

<div class="ref-item" id="mcp-events-NOTIFY_EVENT"><a class="ref-name" href="#mcp-events-NOTIFY_EVENT">mcp.events.NOTIFY_EVENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L51" target="_blank" rel="noopener" title="mcp.events.NOTIFY_EVENT on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.NOTIFY_EVENT: str
```

Notification carrying one event occurrence on a push stream.

<div class="ref-item" id="mcp-events-NOTIFY_HEARTBEAT"><a class="ref-name" href="#mcp-events-NOTIFY_HEARTBEAT">mcp.events.NOTIFY_HEARTBEAT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L54" target="_blank" rel="noopener" title="mcp.events.NOTIFY_HEARTBEAT on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.NOTIFY_HEARTBEAT: str
```

Keepalive notification on a push stream; also advances the client cursor.

<div class="ref-item" id="mcp-events-NOTIFY_LIST_CHANGED"><a class="ref-name" href="#mcp-events-NOTIFY_LIST_CHANGED">mcp.events.NOTIFY_LIST_CHANGED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L45" target="_blank" rel="noopener" title="mcp.events.NOTIFY_LIST_CHANGED on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.NOTIFY_LIST_CHANGED: str
```

Notification sent on `subscriptions/listen` when the set of event types changes.

<div class="ref-item" id="mcp-events-NOTIFY_TERMINATED"><a class="ref-name" href="#mcp-events-NOTIFY_TERMINATED">mcp.events.NOTIFY_TERMINATED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L60" target="_blank" rel="noopener" title="mcp.events.NOTIFY_TERMINATED on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.NOTIFY_TERMINATED: str
```

Notification reporting that a push subscription has ended.

<div class="ref-item" id="mcp-events-WELL_KNOWN_RECEIVER_PATH"><a class="ref-name" href="#mcp-events-WELL_KNOWN_RECEIVER_PATH">mcp.events.WELL_KNOWN_RECEIVER_PATH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood#L27" target="_blank" rel="noopener" title="mcp.events.WELL_KNOWN_RECEIVER_PATH on GitHub">pkg/mcp/events/types.blood ↗</a></div>

```blood sig
pub const mcp.events.WELL_KNOWN_RECEIVER_PATH: str
```

Well-known path for receiver-published webhook consent documents.

<div class="ref-item" id="mcp-http-ERROR_HEADER_MISMATCH"><a class="ref-name" href="#mcp-http-ERROR_HEADER_MISMATCH">mcp.http.ERROR_HEADER_MISMATCH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood#L6" target="_blank" rel="noopener" title="mcp.http.ERROR_HEADER_MISMATCH on GitHub">pkg/mcp/http/types.blood ↗</a></div>

```blood sig
pub const mcp.http.ERROR_HEADER_MISMATCH: i32
```

JSON-RPC error code reserved by MCP `2026-07-28` (SEP-2243) for missing, malformed, or
mismatched HTTP request metadata headers.

<div class="ref-item" id="mcp-META_SUBSCRIPTION_ID"><a class="ref-name" href="#mcp-META_SUBSCRIPTION_ID">mcp.META_SUBSCRIPTION_ID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L16" target="_blank" rel="noopener" title="mcp.META_SUBSCRIPTION_ID on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub const mcp.META_SUBSCRIPTION_ID: str
```

`_meta` key carrying the opening `subscriptions/listen` JSON-RPC request ID on every
notification delivered over that stream and on its graceful-closure result.

<div class="ref-item" id="mcp-METHOD_SUBSCRIPTIONS_LISTEN"><a class="ref-name" href="#mcp-METHOD_SUBSCRIPTIONS_LISTEN">mcp.METHOD_SUBSCRIPTIONS_LISTEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L5" target="_blank" rel="noopener" title="mcp.METHOD_SUBSCRIPTIONS_LISTEN on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub const mcp.METHOD_SUBSCRIPTIONS_LISTEN: str
```

JSON-RPC method name for opening a `2026-07-28` notification subscription stream.

<div class="ref-item" id="mcp-NOTIFICATION_RESOURCES_UPDATED"><a class="ref-name" href="#mcp-NOTIFICATION_RESOURCES_UPDATED">mcp.NOTIFICATION_RESOURCES_UPDATED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L12" target="_blank" rel="noopener" title="mcp.NOTIFICATION_RESOURCES_UPDATED on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub const mcp.NOTIFICATION_RESOURCES_UPDATED: str
```

JSON-RPC notification method emitted when a subscribed resource changes.

<div class="ref-item" id="mcp-NOTIFICATION_SUBSCRIPTIONS_ACKNOWLEDGED"><a class="ref-name" href="#mcp-NOTIFICATION_SUBSCRIPTIONS_ACKNOWLEDGED">mcp.NOTIFICATION_SUBSCRIPTIONS_ACKNOWLEDGED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood#L9" target="_blank" rel="noopener" title="mcp.NOTIFICATION_SUBSCRIPTIONS_ACKNOWLEDGED on GitHub">pkg/mcp/subscriptions.blood ↗</a></div>

```blood sig
pub const mcp.NOTIFICATION_SUBSCRIPTIONS_ACKNOWLEDGED: str
```

JSON-RPC notification method sent first on a `subscriptions/listen` stream to confirm the
honored `SubscriptionFilter` subset.

<div class="ref-item" id="mcp-skills-DIRECTORY_MIME_TYPE"><a class="ref-name" href="#mcp-skills-DIRECTORY_MIME_TYPE">mcp.skills.DIRECTORY_MIME_TYPE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L20" target="_blank" rel="noopener" title="mcp.skills.DIRECTORY_MIME_TYPE on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub const mcp.skills.DIRECTORY_MIME_TYPE: str
```

MIME type identifying a directory resource in `resources/directory/read`.

<div class="ref-item" id="mcp-skills-EXTENSION_ID"><a class="ref-name" href="#mcp-skills-EXTENSION_ID">mcp.skills.EXTENSION_ID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L5" target="_blank" rel="noopener" title="mcp.skills.EXTENSION_ID on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub const mcp.skills.EXTENSION_ID: str
```

Extension identifier declared under `capabilities.extensions`.

<div class="ref-item" id="mcp-skills-META_PREFIX"><a class="ref-name" href="#mcp-skills-META_PREFIX">mcp.skills.META_PREFIX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L8" target="_blank" rel="noopener" title="mcp.skills.META_PREFIX on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub const mcp.skills.META_PREFIX: str
```

Reserved `_meta` key prefix for skill resources.

<div class="ref-item" id="mcp-skills-METHOD_DIRECTORY_READ"><a class="ref-name" href="#mcp-skills-METHOD_DIRECTORY_READ">mcp.skills.METHOD_DIRECTORY_READ</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L17" target="_blank" rel="noopener" title="mcp.skills.METHOD_DIRECTORY_READ on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub const mcp.skills.METHOD_DIRECTORY_READ: str
```

Optional method name for listing the direct children of a directory resource.

<div class="ref-item" id="mcp-skills-METHOD_GET"><a class="ref-name" href="#mcp-skills-METHOD_GET">mcp.skills.METHOD_GET</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L14" target="_blank" rel="noopener" title="mcp.skills.METHOD_GET on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub const mcp.skills.METHOD_GET: str
```

Method name for retrieving a single skill entry by its `SKILL.md` URI.

<div class="ref-item" id="mcp-skills-METHOD_LIST"><a class="ref-name" href="#mcp-skills-METHOD_LIST">mcp.skills.METHOD_LIST</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L11" target="_blank" rel="noopener" title="mcp.skills.METHOD_LIST on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub const mcp.skills.METHOD_LIST: str
```

Method name for enumerating a server's skills.

<div class="ref-item" id="mcp-skills-SKILL_FILENAME"><a class="ref-name" href="#mcp-skills-SKILL_FILENAME">mcp.skills.SKILL_FILENAME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood#L23" target="_blank" rel="noopener" title="mcp.skills.SKILL_FILENAME on GitHub">pkg/mcp/skills/types.blood ↗</a></div>

```blood sig
pub const mcp.skills.SKILL_FILENAME: str
```

Required manifest filename at the root of every skill directory.

<div class="ref-item" id="mcp-stdio-DEFAULT_READ_CHUNK_BYTES"><a class="ref-name" href="#mcp-stdio-DEFAULT_READ_CHUNK_BYTES">mcp.stdio.DEFAULT_READ_CHUNK_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/runner.blood#L5" target="_blank" rel="noopener" title="mcp.stdio.DEFAULT_READ_CHUNK_BYTES on GitHub">pkg/mcp/stdio/runner.blood ↗</a></div>

```blood sig
pub const mcp.stdio.DEFAULT_READ_CHUNK_BYTES: u64
```

Default maximum byte count requested per `std.sys.Stdio.read_in_max` call (64 KiB).

<div class="ref-item" id="mcp-tasks-ERROR_MISSING_CLIENT_CAPABILITY"><a class="ref-name" href="#mcp-tasks-ERROR_MISSING_CLIENT_CAPABILITY">mcp.tasks.ERROR_MISSING_CLIENT_CAPABILITY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L27" target="_blank" rel="noopener" title="mcp.tasks.ERROR_MISSING_CLIENT_CAPABILITY on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub const mcp.tasks.ERROR_MISSING_CLIENT_CAPABILITY: i32
```

JSON-RPC error code (`-32021`) when a client omits the required tasks extension capability.

<div class="ref-item" id="mcp-tasks-EXTENSION_ID"><a class="ref-name" href="#mcp-tasks-EXTENSION_ID">mcp.tasks.EXTENSION_ID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L6" target="_blank" rel="noopener" title="mcp.tasks.EXTENSION_ID on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub const mcp.tasks.EXTENSION_ID: str
```

Extension identifier registered by SEP-2663.

<div class="ref-item" id="mcp-tasks-FILTER_TASK_IDS"><a class="ref-name" href="#mcp-tasks-FILTER_TASK_IDS">mcp.tasks.FILTER_TASK_IDS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/subscriptions.blood#L6" target="_blank" rel="noopener" title="mcp.tasks.FILTER_TASK_IDS on GitHub">pkg/mcp/tasks/subscriptions.blood ↗</a></div>

```blood sig
pub const mcp.tasks.FILTER_TASK_IDS: str
```

Extension field name inside `SubscriptionFilter` (`params.notifications.taskIds`).

<div class="ref-item" id="mcp-tasks-METHOD_CANCEL"><a class="ref-name" href="#mcp-tasks-METHOD_CANCEL">mcp.tasks.METHOD_CANCEL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L21" target="_blank" rel="noopener" title="mcp.tasks.METHOD_CANCEL on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub const mcp.tasks.METHOD_CANCEL: str
```

JSON-RPC method name for requesting cooperative task cancellation.

<div class="ref-item" id="mcp-tasks-METHOD_GET"><a class="ref-name" href="#mcp-tasks-METHOD_GET">mcp.tasks.METHOD_GET</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L15" target="_blank" rel="noopener" title="mcp.tasks.METHOD_GET on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub const mcp.tasks.METHOD_GET: str
```

JSON-RPC method name for polling a task's current state.

<div class="ref-item" id="mcp-tasks-METHOD_UPDATE"><a class="ref-name" href="#mcp-tasks-METHOD_UPDATE">mcp.tasks.METHOD_UPDATE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L18" target="_blank" rel="noopener" title="mcp.tasks.METHOD_UPDATE on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub const mcp.tasks.METHOD_UPDATE: str
```

JSON-RPC method name for delivering `inputResponses` to a task.

<div class="ref-item" id="mcp-tasks-NOTIFICATION_TASKS"><a class="ref-name" href="#mcp-tasks-NOTIFICATION_TASKS">mcp.tasks.NOTIFICATION_TASKS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L24" target="_blank" rel="noopener" title="mcp.tasks.NOTIFICATION_TASKS on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub const mcp.tasks.NOTIFICATION_TASKS: str
```

JSON-RPC notification method carrying a `DetailedTask` status snapshot.

<div class="ref-item" id="mcp-tasks-RESULT_TYPE_COMPLETE"><a class="ref-name" href="#mcp-tasks-RESULT_TYPE_COMPLETE">mcp.tasks.RESULT_TYPE_COMPLETE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L12" target="_blank" rel="noopener" title="mcp.tasks.RESULT_TYPE_COMPLETE on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub const mcp.tasks.RESULT_TYPE_COMPLETE: str
```

Standard `resultType` discriminator for `tasks/get`, `tasks/update`, and `tasks/cancel` replies.

<div class="ref-item" id="mcp-tasks-RESULT_TYPE_TASK"><a class="ref-name" href="#mcp-tasks-RESULT_TYPE_TASK">mcp.tasks.RESULT_TYPE_TASK</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood#L9" target="_blank" rel="noopener" title="mcp.tasks.RESULT_TYPE_TASK on GitHub">pkg/mcp/tasks/types.blood ↗</a></div>

```blood sig
pub const mcp.tasks.RESULT_TYPE_TASK: str
```

Polymorphic `resultType` discriminator for `CreateTaskResult`.


## Trait implementations

<p class="ref-impls"><code id="mcp-CachePolicy-Eq_for_Scope">Eq for mcp.CachePolicy.Scope</code> <code id="mcp-CachePolicy-Show_for_Scope">Show for mcp.CachePolicy.Scope</code> <code id="mcp-client-Client-Eq_for_Config">Eq for mcp.client.Client.Config</code> <code id="mcp-client-Client-Show_for_Config">Show for mcp.client.Client.Config</code> <code id="mcp-client-Eq_for_CacheHint">Eq for mcp.client.CacheHint</code> <code id="mcp-client-Eq_for_CallId">Eq for mcp.client.CallId</code> <code id="mcp-client-Eq_for_CallOutcome">Eq for mcp.client.CallOutcome</code> <code id="mcp-client-Eq_for_CallTimeout">Eq for mcp.client.CallTimeout</code> <code id="mcp-client-Eq_for_Content">Eq for mcp.client.Content</code> <code id="mcp-client-Eq_for_DiscoverResult">Eq for mcp.client.DiscoverResult</code> <code id="mcp-client-Eq_for_Error">Eq for mcp.client.Error</code> <code id="mcp-client-Eq_for_Event">Eq for mcp.client.Event</code> <code id="mcp-client-Eq_for_Execution">Eq for mcp.client.Execution</code> <code id="mcp-client-Eq_for_HeaderParam">Eq for mcp.client.HeaderParam</code> <code id="mcp-client-Eq_for_HeaderType">Eq for mcp.client.HeaderType</code> <code id="mcp-client-Eq_for_HttpKind">Eq for mcp.client.HttpKind</code> <code id="mcp-client-Eq_for_InputRequired">Eq for mcp.client.InputRequired</code> <code id="mcp-client-Eq_for_Outbound">Eq for mcp.client.Outbound</code> <code id="mcp-client-Eq_for_PageLimits">Eq for mcp.client.PageLimits</code> <code id="mcp-client-Eq_for_PendingKind">Eq for mcp.client.PendingKind</code> <code id="mcp-client-Eq_for_Phase">Eq for mcp.client.Phase</code> <code id="mcp-client-Eq_for_Prior">Eq for mcp.client.Prior</code> <code id="mcp-client-Eq_for_ProbeVerdict">Eq for mcp.client.ProbeVerdict</code> <code id="mcp-client-Eq_for_PromptMessage">Eq for mcp.client.PromptMessage</code> <code id="mcp-client-Eq_for_PromptPage">Eq for mcp.client.PromptPage</code> <code id="mcp-client-Eq_for_PromptResult">Eq for mcp.client.PromptResult</code> <code id="mcp-client-Eq_for_ProtocolMode">Eq for mcp.client.ProtocolMode</code> <code id="mcp-client-Eq_for_RequestOptions">Eq for mcp.client.RequestOptions</code> <code id="mcp-client-Eq_for_ResourcePage">Eq for mcp.client.ResourcePage</code> <code id="mcp-client-Eq_for_ResourceRead">Eq for mcp.client.ResourceRead</code> <code id="mcp-client-Eq_for_ResourceUpdated">Eq for mcp.client.ResourceUpdated</code> <code id="mcp-client-Eq_for_Response">Eq for mcp.client.Response</code> <code id="mcp-client-Eq_for_RetryPolicy">Eq for mcp.client.RetryPolicy</code> <code id="mcp-client-Eq_for_RoundPolicy">Eq for mcp.client.RoundPolicy</code> <code id="mcp-client-Eq_for_SendContext">Eq for mcp.client.SendContext</code> <code id="mcp-client-Eq_for_SkippedTool">Eq for mcp.client.SkippedTool</code> <code id="mcp-client-Eq_for_TemplatePage">Eq for mcp.client.TemplatePage</code> <code id="mcp-client-Eq_for_Tool">Eq for mcp.client.Tool</code> <code id="mcp-client-Eq_for_ToolPage">Eq for mcp.client.ToolPage</code> <code id="mcp-client-Eq_for_ToolResult">Eq for mcp.client.ToolResult</code> <code id="mcp-client-Error-Eq_for_Kind">Eq for mcp.client.Error.Kind</code> <code id="mcp-client-Error-Show_for_Kind">Show for mcp.client.Error.Kind</code> <code id="mcp-client-Hash_for_CallId">Hash for mcp.client.CallId</code> <code id="mcp-client-Ord_for_CallId">Ord for mcp.client.CallId</code> <code id="mcp-client-Show_for_CacheHint">Show for mcp.client.CacheHint</code> <code id="mcp-client-Show_for_CallId">Show for mcp.client.CallId</code> <code id="mcp-client-Show_for_CallOutcome">Show for mcp.client.CallOutcome</code> <code id="mcp-client-Show_for_CallTimeout">Show for mcp.client.CallTimeout</code> <code id="mcp-client-Show_for_Content">Show for mcp.client.Content</code> <code id="mcp-client-Show_for_DiscoverResult">Show for mcp.client.DiscoverResult</code> <code id="mcp-client-Show_for_Error">Show for mcp.client.Error</code> <code id="mcp-client-Show_for_Event">Show for mcp.client.Event</code> <code id="mcp-client-Show_for_Execution">Show for mcp.client.Execution</code> <code id="mcp-client-Show_for_HeaderParam">Show for mcp.client.HeaderParam</code> <code id="mcp-client-Show_for_HeaderType">Show for mcp.client.HeaderType</code> <code id="mcp-client-Show_for_HttpKind">Show for mcp.client.HttpKind</code> <code id="mcp-client-Show_for_InputRequired">Show for mcp.client.InputRequired</code> <code id="mcp-client-Show_for_Outbound">Show for mcp.client.Outbound</code> <code id="mcp-client-Show_for_PageLimits">Show for mcp.client.PageLimits</code> <code id="mcp-client-Show_for_PendingKind">Show for mcp.client.PendingKind</code> <code id="mcp-client-Show_for_Phase">Show for mcp.client.Phase</code> <code id="mcp-client-Show_for_Prior">Show for mcp.client.Prior</code> <code id="mcp-client-Show_for_ProbeVerdict">Show for mcp.client.ProbeVerdict</code> <code id="mcp-client-Show_for_PromptMessage">Show for mcp.client.PromptMessage</code> <code id="mcp-client-Show_for_PromptPage">Show for mcp.client.PromptPage</code> <code id="mcp-client-Show_for_PromptResult">Show for mcp.client.PromptResult</code> <code id="mcp-client-Show_for_ProtocolMode">Show for mcp.client.ProtocolMode</code> <code id="mcp-client-Show_for_RequestOptions">Show for mcp.client.RequestOptions</code> <code id="mcp-client-Show_for_ResourcePage">Show for mcp.client.ResourcePage</code> <code id="mcp-client-Show_for_ResourceRead">Show for mcp.client.ResourceRead</code> <code id="mcp-client-Show_for_ResourceUpdated">Show for mcp.client.ResourceUpdated</code> <code id="mcp-client-Show_for_Response">Show for mcp.client.Response</code> <code id="mcp-client-Show_for_RetryPolicy">Show for mcp.client.RetryPolicy</code> <code id="mcp-client-Show_for_RoundPolicy">Show for mcp.client.RoundPolicy</code> <code id="mcp-client-Show_for_SendContext">Show for mcp.client.SendContext</code> <code id="mcp-client-Show_for_SkippedTool">Show for mcp.client.SkippedTool</code> <code id="mcp-client-Show_for_TemplatePage">Show for mcp.client.TemplatePage</code> <code id="mcp-client-Show_for_Tool">Show for mcp.client.Tool</code> <code id="mcp-client-Show_for_ToolPage">Show for mcp.client.ToolPage</code> <code id="mcp-client-Show_for_ToolResult">Show for mcp.client.ToolResult</code> <code id="mcp-Eq_for_CachePolicy">Eq for mcp.CachePolicy</code> <code id="mcp-Eq_for_CallId">Eq for mcp.CallId</code> <code id="mcp-Eq_for_CancelledCall">Eq for mcp.CancelledCall</code> <code id="mcp-Eq_for_Capabilities">Eq for mcp.Capabilities</code> <code id="mcp-Eq_for_ChangePolicy">Eq for mcp.ChangePolicy</code> <code id="mcp-Eq_for_Content">Eq for mcp.Content</code> <code id="mcp-Eq_for_ElicitationSupport">Eq for mcp.ElicitationSupport</code> <code id="mcp-Eq_for_Error">Eq for mcp.Error</code> <code id="mcp-Eq_for_Implementation">Eq for mcp.Implementation</code> <code id="mcp-Eq_for_InputContinuation">Eq for mcp.InputContinuation</code> <code id="mcp-Eq_for_InputLimits">Eq for mcp.InputLimits</code> <code id="mcp-Eq_for_InputRequest">Eq for mcp.InputRequest</code> <code id="mcp-Eq_for_InputRequired">Eq for mcp.InputRequired</code> <code id="mcp-Eq_for_InputResponse">Eq for mcp.InputResponse</code> <code id="mcp-Eq_for_JsonObject">Eq for mcp.JsonObject</code> <code id="mcp-Eq_for_JsonValue">Eq for mcp.JsonValue</code> <code id="mcp-Eq_for_ListenRequest">Eq for mcp.ListenRequest</code> <code id="mcp-Eq_for_ListKind">Eq for mcp.ListKind</code> <code id="mcp-Eq_for_LoggingPolicy">Eq for mcp.LoggingPolicy</code> <code id="mcp-Eq_for_LogLevel">Eq for mcp.LogLevel</code> <code id="mcp-Eq_for_Page">impl&lt;T> Eq for mcp.Page&lt;T></code> <code id="mcp-Eq_for_Phase">Eq for mcp.Phase</code> <code id="mcp-Eq_for_Progress">Eq for mcp.Progress</code> <code id="mcp-Eq_for_Prompt">Eq for mcp.Prompt</code> <code id="mcp-Eq_for_ReplyStatus">Eq for mcp.ReplyStatus</code> <code id="mcp-Eq_for_RequestMetadata">Eq for mcp.RequestMetadata</code> <code id="mcp-Eq_for_Resource">Eq for mcp.Resource</code> <code id="mcp-Eq_for_ResultCaching">Eq for mcp.ResultCaching</code> <code id="mcp-Eq_for_Role">Eq for mcp.Role</code> <code id="mcp-Eq_for_Schema">Eq for mcp.Schema</code> <code id="mcp-Eq_for_SubscriptionAck">Eq for mcp.SubscriptionAck</code> <code id="mcp-Eq_for_SubscriptionFilter">Eq for mcp.SubscriptionFilter</code> <code id="mcp-Eq_for_SubscriptionResult">Eq for mcp.SubscriptionResult</code> <code id="mcp-Eq_for_Tool">Eq for mcp.Tool</code> <code id="mcp-Eq_for_UnhandledRequestPolicy">Eq for mcp.UnhandledRequestPolicy</code> <code id="mcp-Eq_for_Version">Eq for mcp.Version</code> <code id="mcp-Error-Eq_for_Kind">Eq for mcp.Error.Kind</code> <code id="mcp-Error-Show_for_Kind">Show for mcp.Error.Kind</code> <code id="mcp-events-Eq_for_Capability">Eq for mcp.events.Capability</code> <code id="mcp-events-Eq_for_DeliveryMode">Eq for mcp.events.DeliveryMode</code> <code id="mcp-events-Eq_for_DeliveryStatus">Eq for mcp.events.DeliveryStatus</code> <code id="mcp-events-Eq_for_Error">Eq for mcp.events.Error</code> <code id="mcp-events-Eq_for_EventType">Eq for mcp.events.EventType</code> <code id="mcp-events-Eq_for_EventTypePage">Eq for mcp.events.EventTypePage</code> <code id="mcp-events-Eq_for_HeartbeatTracker">Eq for mcp.events.HeartbeatTracker</code> <code id="mcp-events-Eq_for_Occurrence">Eq for mcp.events.Occurrence</code> <code id="mcp-events-Eq_for_PollParams">Eq for mcp.events.PollParams</code> <code id="mcp-events-Eq_for_PollResult">Eq for mcp.events.PollResult</code> <code id="mcp-events-Eq_for_ServerRequest">Eq for mcp.events.ServerRequest</code> <code id="mcp-events-Eq_for_SkippedEventType">Eq for mcp.events.SkippedEventType</code> <code id="mcp-events-Eq_for_StreamMessage">Eq for mcp.events.StreamMessage</code> <code id="mcp-events-Eq_for_StreamParams">Eq for mcp.events.StreamParams</code> <code id="mcp-events-Eq_for_StreamPolicy">Eq for mcp.events.StreamPolicy</code> <code id="mcp-events-Eq_for_SubscribeParams">Eq for mcp.events.SubscribeParams</code> <code id="mcp-events-Eq_for_SubscribeResult">Eq for mcp.events.SubscribeResult</code> <code id="mcp-events-Eq_for_SubscriptionId">Eq for mcp.events.SubscriptionId</code> <code id="mcp-events-Eq_for_TtlRequest">Eq for mcp.events.TtlRequest</code> <code id="mcp-events-Eq_for_UnsubscribeParams">Eq for mcp.events.UnsubscribeParams</code> <code id="mcp-events-Eq_for_WebhookBody">Eq for mcp.events.WebhookBody</code> <code id="mcp-events-Eq_for_WebhookDelivery">Eq for mcp.events.WebhookDelivery</code> <code id="mcp-events-Eq_for_WebhookErrorCategory">Eq for mcp.events.WebhookErrorCategory</code> <code id="mcp-events-Eq_for_WebhookHeaders">Eq for mcp.events.WebhookHeaders</code> <code id="mcp-events-Error-Eq_for_Kind">Eq for mcp.events.Error.Kind</code> <code id="mcp-events-Error-Show_for_Kind">Show for mcp.events.Error.Kind</code> <code id="mcp-events-Hash_for_SubscriptionId">Hash for mcp.events.SubscriptionId</code> <code id="mcp-events-Ord_for_SubscriptionId">Ord for mcp.events.SubscriptionId</code> <code id="mcp-events-Show_for_Capability">Show for mcp.events.Capability</code> <code id="mcp-events-Show_for_DeliveryMode">Show for mcp.events.DeliveryMode</code> <code id="mcp-events-Show_for_DeliveryStatus">Show for mcp.events.DeliveryStatus</code> <code id="mcp-events-Show_for_Error">Show for mcp.events.Error</code> <code id="mcp-events-Show_for_EventType">Show for mcp.events.EventType</code> <code id="mcp-events-Show_for_EventTypePage">Show for mcp.events.EventTypePage</code> <code id="mcp-events-Show_for_HeartbeatTracker">Show for mcp.events.HeartbeatTracker</code> <code id="mcp-events-Show_for_Occurrence">Show for mcp.events.Occurrence</code> <code id="mcp-events-Show_for_PollParams">Show for mcp.events.PollParams</code> <code id="mcp-events-Show_for_PollResult">Show for mcp.events.PollResult</code> <code id="mcp-events-Show_for_ServerRequest">Show for mcp.events.ServerRequest</code> <code id="mcp-events-Show_for_SkippedEventType">Show for mcp.events.SkippedEventType</code> <code id="mcp-events-Show_for_StreamMessage">Show for mcp.events.StreamMessage</code> <code id="mcp-events-Show_for_StreamParams">Show for mcp.events.StreamParams</code> <code id="mcp-events-Show_for_StreamPolicy">Show for mcp.events.StreamPolicy</code> <code id="mcp-events-Show_for_SubscribeParams">Show for mcp.events.SubscribeParams</code> <code id="mcp-events-Show_for_SubscribeResult">Show for mcp.events.SubscribeResult</code> <code id="mcp-events-Show_for_SubscriptionId">Show for mcp.events.SubscriptionId</code> <code id="mcp-events-Show_for_TtlRequest">Show for mcp.events.TtlRequest</code> <code id="mcp-events-Show_for_UnsubscribeParams">Show for mcp.events.UnsubscribeParams</code> <code id="mcp-events-Show_for_WebhookBody">Show for mcp.events.WebhookBody</code> <code id="mcp-events-Show_for_WebhookDelivery">std.Show for mcp.events.WebhookDelivery</code> <code id="mcp-events-Show_for_WebhookErrorCategory">Show for mcp.events.WebhookErrorCategory</code> <code id="mcp-events-Show_for_WebhookHeaders">Show for mcp.events.WebhookHeaders</code> <code id="mcp-Hash_for_CallId">Hash for mcp.CallId</code> <code id="mcp-Hash_for_Version">Hash for mcp.Version</code> <code id="mcp-http-Client-Eq_for_Error">Eq for mcp.http.Client.Error</code> <code id="mcp-http-Client-Show_for_Error">Show for mcp.http.Client.Error</code> <code id="mcp-http-Eq_for_EraPolicy">Eq for mcp.http.EraPolicy</code> <code id="mcp-http-Eq_for_Error">Eq for mcp.http.Error</code> <code id="mcp-http-Eq_for_Header">Eq for mcp.http.Header</code> <code id="mcp-http-Eq_for_HeaderPolicy">Eq for mcp.http.HeaderPolicy</code> <code id="mcp-http-Eq_for_Method">Eq for mcp.http.Method</code> <code id="mcp-http-Eq_for_NameMapping">Eq for mcp.http.NameMapping</code> <code id="mcp-http-Eq_for_OriginPolicy">Eq for mcp.http.OriginPolicy</code> <code id="mcp-http-Eq_for_Request">Eq for mcp.http.Request</code> <code id="mcp-http-Eq_for_Response">Eq for mcp.http.Response</code> <code id="mcp-http-Eq_for_ResponseBody">Eq for mcp.http.ResponseBody</code> <code id="mcp-http-Eq_for_SessionId">Eq for mcp.http.SessionId</code> <code id="mcp-http-Eq_for_SseEvent">Eq for mcp.http.SseEvent</code> <code id="mcp-http-Eq_for_StreamFrames">Eq for mcp.http.StreamFrames</code> <code id="mcp-http-Error-Eq_for_Kind">Eq for mcp.http.Error.Kind</code> <code id="mcp-http-Error-Show_for_Kind">Show for mcp.http.Error.Kind</code> <code id="mcp-http-Hash_for_SessionId">Hash for mcp.http.SessionId</code> <code id="mcp-http-Ord_for_SessionId">Ord for mcp.http.SessionId</code> <code id="mcp-http-Show_for_Client">std.Show for mcp.http.Client</code> <code id="mcp-http-Show_for_Client_Config">std.Show for mcp.http.Client.Config</code> <code id="mcp-http-Show_for_EraPolicy">Show for mcp.http.EraPolicy</code> <code id="mcp-http-Show_for_Error">Show for mcp.http.Error</code> <code id="mcp-http-Show_for_Header">Show for mcp.http.Header</code> <code id="mcp-http-Show_for_HeaderPolicy">Show for mcp.http.HeaderPolicy</code> <code id="mcp-http-Show_for_Method">Show for mcp.http.Method</code> <code id="mcp-http-Show_for_NameMapping">Show for mcp.http.NameMapping</code> <code id="mcp-http-Show_for_OriginPolicy">Show for mcp.http.OriginPolicy</code> <code id="mcp-http-Show_for_Request">Show for mcp.http.Request</code> <code id="mcp-http-Show_for_Response">Show for mcp.http.Response</code> <code id="mcp-http-Show_for_ResponseBody">Show for mcp.http.ResponseBody</code> <code id="mcp-http-Show_for_SessionId">Show for mcp.http.SessionId</code> <code id="mcp-http-Show_for_SseEvent">Show for mcp.http.SseEvent</code> <code id="mcp-http-Show_for_StreamFrames">Show for mcp.http.StreamFrames</code> <code id="mcp-Json_for_Implementation">std.Json for mcp.Implementation</code> <code id="mcp-Json_for_Prompt">std.Json for mcp.Prompt</code> <code id="mcp-Json_for_Resource">std.Json for mcp.Resource</code> <code id="mcp-LineFramer-Eq_for_End">Eq for mcp.LineFramer.End</code> <code id="mcp-LineFramer-Eq_for_Phase">Eq for mcp.LineFramer.Phase</code> <code id="mcp-LineFramer-Eq_for_Step">Eq for mcp.LineFramer.Step</code> <code id="mcp-LineFramer-Show_for_End">Show for mcp.LineFramer.End</code> <code id="mcp-LineFramer-Show_for_Phase">Show for mcp.LineFramer.Phase</code> <code id="mcp-LineFramer-Show_for_Step">Show for mcp.LineFramer.Step</code> <code id="mcp-oauth-AuthChallenge-Eq_for_Kind">Eq for mcp.oauth.AuthChallenge.Kind</code> <code id="mcp-oauth-AuthChallenge-Show_for_Kind">Show for mcp.oauth.AuthChallenge.Kind</code> <code id="mcp-oauth-Eq_for_ApplicationType">Eq for mcp.oauth.ApplicationType</code> <code id="mcp-oauth-Eq_for_AuthChallenge">Eq for mcp.oauth.AuthChallenge</code> <code id="mcp-oauth-Eq_for_AuthorizationRequest">Eq for mcp.oauth.AuthorizationRequest</code> <code id="mcp-oauth-Eq_for_AuthServerMetadata">Eq for mcp.oauth.AuthServerMetadata</code> <code id="mcp-oauth-Eq_for_BearerChallenge">Eq for mcp.oauth.BearerChallenge</code> <code id="mcp-oauth-Eq_for_CallbackError">Eq for mcp.oauth.CallbackError</code> <code id="mcp-oauth-Eq_for_CallbackResponse">Eq for mcp.oauth.CallbackResponse</code> <code id="mcp-oauth-Eq_for_CimdDocument">Eq for mcp.oauth.CimdDocument</code> <code id="mcp-oauth-Eq_for_ClientConfig">Eq for mcp.oauth.ClientConfig</code> <code id="mcp-oauth-Eq_for_ClientCredentials">Eq for mcp.oauth.ClientCredentials</code> <code id="mcp-oauth-Eq_for_ClientRegistration">Eq for mcp.oauth.ClientRegistration</code> <code id="mcp-oauth-Eq_for_CodeExchangeRequest">Eq for mcp.oauth.CodeExchangeRequest</code> <code id="mcp-oauth-Eq_for_DcrRequest">Eq for mcp.oauth.DcrRequest</code> <code id="mcp-oauth-Eq_for_DcrResponse">Eq for mcp.oauth.DcrResponse</code> <code id="mcp-oauth-Eq_for_Error">Eq for mcp.oauth.Error</code> <code id="mcp-oauth-Eq_for_MetadataCandidate">Eq for mcp.oauth.MetadataCandidate</code> <code id="mcp-oauth-Eq_for_Pkce">Eq for mcp.oauth.Pkce</code> <code id="mcp-oauth-Eq_for_ProtectedResourceMetadata">Eq for mcp.oauth.ProtectedResourceMetadata</code> <code id="mcp-oauth-Eq_for_RefreshRequest">Eq for mcp.oauth.RefreshRequest</code> <code id="mcp-oauth-Eq_for_TokenAction">Eq for mcp.oauth.TokenAction</code> <code id="mcp-oauth-Eq_for_TokenAuthMethod">Eq for mcp.oauth.TokenAuthMethod</code> <code id="mcp-oauth-Eq_for_TokenKey">Eq for mcp.oauth.TokenKey</code> <code id="mcp-oauth-Eq_for_TokenPolicy">Eq for mcp.oauth.TokenPolicy</code> <code id="mcp-oauth-Eq_for_TokenSet">Eq for mcp.oauth.TokenSet</code> <code id="mcp-oauth-Error-Eq_for_Kind">Eq for mcp.oauth.Error.Kind</code> <code id="mcp-oauth-Error-Show_for_Kind">Show for mcp.oauth.Error.Kind</code> <code id="mcp-oauth-Hash_for_TokenKey">Hash for mcp.oauth.TokenKey</code> <code id="mcp-oauth-Ord_for_TokenKey">Ord for mcp.oauth.TokenKey</code> <code id="mcp-oauth-Show_for_ApplicationType">Show for mcp.oauth.ApplicationType</code> <code id="mcp-oauth-Show_for_AuthChallenge">Show for mcp.oauth.AuthChallenge</code> <code id="mcp-oauth-Show_for_AuthorizationRequest">std.Show for mcp.oauth.AuthorizationRequest</code> <code id="mcp-oauth-Show_for_AuthServerMetadata">Show for mcp.oauth.AuthServerMetadata</code> <code id="mcp-oauth-Show_for_BearerChallenge">Show for mcp.oauth.BearerChallenge</code> <code id="mcp-oauth-Show_for_CallbackError">Show for mcp.oauth.CallbackError</code> <code id="mcp-oauth-Show_for_CallbackResponse">std.Show for mcp.oauth.CallbackResponse</code> <code id="mcp-oauth-Show_for_CimdDocument">Show for mcp.oauth.CimdDocument</code> <code id="mcp-oauth-Show_for_ClientConfig">Show for mcp.oauth.ClientConfig</code> <code id="mcp-oauth-Show_for_ClientCredentials">std.Show for mcp.oauth.ClientCredentials</code> <code id="mcp-oauth-Show_for_ClientRegistration">Show for mcp.oauth.ClientRegistration</code> <code id="mcp-oauth-Show_for_CodeExchangeRequest">std.Show for mcp.oauth.CodeExchangeRequest</code> <code id="mcp-oauth-Show_for_DcrRequest">Show for mcp.oauth.DcrRequest</code> <code id="mcp-oauth-Show_for_DcrResponse">std.Show for mcp.oauth.DcrResponse</code> <code id="mcp-oauth-Show_for_Error">Show for mcp.oauth.Error</code> <code id="mcp-oauth-Show_for_MetadataCandidate">Show for mcp.oauth.MetadataCandidate</code> <code id="mcp-oauth-Show_for_Pkce">std.Show for mcp.oauth.Pkce</code> <code id="mcp-oauth-Show_for_ProtectedResourceMetadata">Show for mcp.oauth.ProtectedResourceMetadata</code> <code id="mcp-oauth-Show_for_RefreshRequest">std.Show for mcp.oauth.RefreshRequest</code> <code id="mcp-oauth-Show_for_TokenAction">Show for mcp.oauth.TokenAction</code> <code id="mcp-oauth-Show_for_TokenAuthMethod">Show for mcp.oauth.TokenAuthMethod</code> <code id="mcp-oauth-Show_for_TokenKey">Show for mcp.oauth.TokenKey</code> <code id="mcp-oauth-Show_for_TokenPolicy">Show for mcp.oauth.TokenPolicy</code> <code id="mcp-oauth-Show_for_TokenSet">std.Show for mcp.oauth.TokenSet</code> <code id="mcp-Ord_for_LogLevel">Ord for mcp.LogLevel</code> <code id="mcp-Ord_for_Version">Ord for mcp.Version</code> <code id="mcp-Outbound-Eq_for_Kind">Eq for mcp.Outbound.Kind</code> <code id="mcp-Outbound-Show_for_Kind">Show for mcp.Outbound.Kind</code> <code id="mcp-PendingCall-Eq_for_Kind">Eq for mcp.PendingCall.Kind</code> <code id="mcp-PendingCall-Show_for_Kind">Show for mcp.PendingCall.Kind</code> <code id="mcp-process-Eq_for_Config">Eq for mcp.process.Config</code> <code id="mcp-process-Eq_for_Step">Eq for mcp.process.Step</code> <code id="mcp-process-Show_for_Config">Show for mcp.process.Config</code> <code id="mcp-process-Show_for_Step">Show for mcp.process.Step</code> <code id="mcp-Progress-Eq_for_Token">Eq for mcp.Progress.Token</code> <code id="mcp-Progress-Hash_for_Token">Hash for mcp.Progress.Token</code> <code id="mcp-Progress-Show_for_Token">Show for mcp.Progress.Token</code> <code id="mcp-Prompt-Eq_for_Argument">Eq for mcp.Prompt.Argument</code> <code id="mcp-Prompt-Eq_for_Message">Eq for mcp.Prompt.Message</code> <code id="mcp-Prompt-Eq_for_Result">Eq for mcp.Prompt.Result</code> <code id="mcp-Prompt-Eq_for_Source">Eq for mcp.Prompt.Source</code> <code id="mcp-Prompt-Json_for_Argument">std.Json for mcp.Prompt.Argument</code> <code id="mcp-Prompt-Show_for_Argument">Show for mcp.Prompt.Argument</code> <code id="mcp-Prompt-Show_for_Message">Show for mcp.Prompt.Message</code> <code id="mcp-Prompt-Show_for_Result">Show for mcp.Prompt.Result</code> <code id="mcp-Prompt-Show_for_Source">Show for mcp.Prompt.Source</code> <code id="mcp-Resource-Eq_for_Contents">Eq for mcp.Resource.Contents</code> <code id="mcp-Resource-Eq_for_Source">Eq for mcp.Resource.Source</code> <code id="mcp-Resource-Eq_for_Template">Eq for mcp.Resource.Template</code> <code id="mcp-Resource-Json_for_Template">std.Json for mcp.Resource.Template</code> <code id="mcp-Resource-Show_for_Contents">Show for mcp.Resource.Contents</code> <code id="mcp-Resource-Show_for_Source">Show for mcp.Resource.Source</code> <code id="mcp-Resource-Show_for_Template">Show for mcp.Resource.Template</code> <code id="mcp-Show_for_CachePolicy">Show for mcp.CachePolicy</code> <code id="mcp-Show_for_CallId">Show for mcp.CallId</code> <code id="mcp-Show_for_CancelledCall">Show for mcp.CancelledCall</code> <code id="mcp-Show_for_Capabilities">Show for mcp.Capabilities</code> <code id="mcp-Show_for_ChangePolicy">Show for mcp.ChangePolicy</code> <code id="mcp-Show_for_Content">Show for mcp.Content</code> <code id="mcp-Show_for_ElicitationSupport">Show for mcp.ElicitationSupport</code> <code id="mcp-Show_for_Error">Show for mcp.Error</code> <code id="mcp-Show_for_Implementation">Show for mcp.Implementation</code> <code id="mcp-Show_for_InputContinuation">Show for mcp.InputContinuation</code> <code id="mcp-Show_for_InputLimits">Show for mcp.InputLimits</code> <code id="mcp-Show_for_InputRequest">Show for mcp.InputRequest</code> <code id="mcp-Show_for_InputRequired">Show for mcp.InputRequired</code> <code id="mcp-Show_for_InputResponse">Show for mcp.InputResponse</code> <code id="mcp-Show_for_JsonObject">Show for mcp.JsonObject</code> <code id="mcp-Show_for_JsonValue">Show for mcp.JsonValue</code> <code id="mcp-Show_for_ListenRequest">Show for mcp.ListenRequest</code> <code id="mcp-Show_for_ListKind">Show for mcp.ListKind</code> <code id="mcp-Show_for_LoggingPolicy">Show for mcp.LoggingPolicy</code> <code id="mcp-Show_for_LogLevel">Show for mcp.LogLevel</code> <code id="mcp-Show_for_Page">impl&lt;T> Show for mcp.Page&lt;T></code> <code id="mcp-Show_for_Phase">Show for mcp.Phase</code> <code id="mcp-Show_for_Progress">Show for mcp.Progress</code> <code id="mcp-Show_for_Prompt">Show for mcp.Prompt</code> <code id="mcp-Show_for_ReplyStatus">Show for mcp.ReplyStatus</code> <code id="mcp-Show_for_RequestMetadata">Show for mcp.RequestMetadata</code> <code id="mcp-Show_for_Resource">Show for mcp.Resource</code> <code id="mcp-Show_for_ResultCaching">Show for mcp.ResultCaching</code> <code id="mcp-Show_for_Role">Show for mcp.Role</code> <code id="mcp-Show_for_Schema">Show for mcp.Schema</code> <code id="mcp-Show_for_SubscriptionAck">Show for mcp.SubscriptionAck</code> <code id="mcp-Show_for_SubscriptionFilter">Show for mcp.SubscriptionFilter</code> <code id="mcp-Show_for_SubscriptionResult">Show for mcp.SubscriptionResult</code> <code id="mcp-Show_for_Tool">Show for mcp.Tool</code> <code id="mcp-Show_for_UnhandledRequestPolicy">Show for mcp.UnhandledRequestPolicy</code> <code id="mcp-Show_for_Version">Show for mcp.Version</code> <code id="mcp-skills-Eq_for_Capability">Eq for mcp.skills.Capability</code> <code id="mcp-skills-Eq_for_DirectoryPage">Eq for mcp.skills.DirectoryPage</code> <code id="mcp-skills-Eq_for_EqOutcome">Eq for mcp.skills.EqOutcome</code> <code id="mcp-skills-Eq_for_Error">Eq for mcp.skills.Error</code> <code id="mcp-skills-Eq_for_FrontmatterSpan">Eq for mcp.skills.FrontmatterSpan</code> <code id="mcp-skills-Eq_for_MismatchKind">Eq for mcp.skills.MismatchKind</code> <code id="mcp-skills-Eq_for_Skill">Eq for mcp.skills.Skill</code> <code id="mcp-skills-Eq_for_SkillOrigin">Eq for mcp.skills.SkillOrigin</code> <code id="mcp-skills-Eq_for_SkillPage">Eq for mcp.skills.SkillPage</code> <code id="mcp-skills-Eq_for_SkillResource">Eq for mcp.skills.SkillResource</code> <code id="mcp-skills-Eq_for_SkillResources">Eq for mcp.skills.SkillResources</code> <code id="mcp-skills-Eq_for_SkillResult">Eq for mcp.skills.SkillResult</code> <code id="mcp-skills-Eq_for_SkippedSkill">Eq for mcp.skills.SkippedSkill</code> <code id="mcp-skills-Eq_for_VerifyLimits">Eq for mcp.skills.VerifyLimits</code> <code id="mcp-skills-Error-Eq_for_Kind">Eq for mcp.skills.Error.Kind</code> <code id="mcp-skills-Error-Show_for_Kind">Show for mcp.skills.Error.Kind</code> <code id="mcp-skills-Hash_for_SkillOrigin">Hash for mcp.skills.SkillOrigin</code> <code id="mcp-skills-Ord_for_SkillOrigin">Ord for mcp.skills.SkillOrigin</code> <code id="mcp-skills-Registry-Eq_for_Config">Eq for mcp.skills.Registry.Config</code> <code id="mcp-skills-Registry-Show_for_Config">Show for mcp.skills.Registry.Config</code> <code id="mcp-skills-Show_for_Capability">Show for mcp.skills.Capability</code> <code id="mcp-skills-Show_for_DirectoryPage">Show for mcp.skills.DirectoryPage</code> <code id="mcp-skills-Show_for_Error">Show for mcp.skills.Error</code> <code id="mcp-skills-Show_for_MismatchKind">Show for mcp.skills.MismatchKind</code> <code id="mcp-skills-Show_for_Skill">Show for mcp.skills.Skill</code> <code id="mcp-skills-Show_for_SkillOrigin">Show for mcp.skills.SkillOrigin</code> <code id="mcp-skills-Show_for_SkillPage">Show for mcp.skills.SkillPage</code> <code id="mcp-skills-Show_for_SkillResource">Show for mcp.skills.SkillResource</code> <code id="mcp-skills-Show_for_SkillResources">Show for mcp.skills.SkillResources</code> <code id="mcp-skills-Show_for_SkillResult">Show for mcp.skills.SkillResult</code> <code id="mcp-skills-Show_for_SkippedSkill">Show for mcp.skills.SkippedSkill</code> <code id="mcp-skills-Show_for_VerifyLimits">Show for mcp.skills.VerifyLimits</code> <code id="mcp-stdio-Eq_for_Config">Eq for mcp.stdio.Config</code> <code id="mcp-stdio-Eq_for_Error">Eq for mcp.stdio.Error</code> <code id="mcp-stdio-Eq_for_Input">Eq for mcp.stdio.Input</code> <code id="mcp-stdio-Eq_for_PendingState">Eq for mcp.stdio.PendingState</code> <code id="mcp-stdio-Eq_for_StopReason">Eq for mcp.stdio.StopReason</code> <code id="mcp-stdio-Error-Eq_for_Kind">Eq for mcp.stdio.Error.Kind</code> <code id="mcp-stdio-Error-Show_for_Kind">Show for mcp.stdio.Error.Kind</code> <code id="mcp-stdio-Show_for_Config">Show for mcp.stdio.Config</code> <code id="mcp-stdio-Show_for_Error">Show for mcp.stdio.Error</code> <code id="mcp-stdio-Show_for_Input">Show for mcp.stdio.Input</code> <code id="mcp-stdio-Show_for_StopReason">Show for mcp.stdio.StopReason</code> <code id="mcp-tasks-Eq_for_DetailedTask">Eq for mcp.tasks.DetailedTask</code> <code id="mcp-tasks-Eq_for_Error">Eq for mcp.tasks.Error</code> <code id="mcp-tasks-Eq_for_PollPolicy">Eq for mcp.tasks.PollPolicy</code> <code id="mcp-tasks-Eq_for_ServerRequest">Eq for mcp.tasks.ServerRequest</code> <code id="mcp-tasks-Eq_for_Status">Eq for mcp.tasks.Status</code> <code id="mcp-tasks-Eq_for_Task">Eq for mcp.tasks.Task</code> <code id="mcp-tasks-Eq_for_UpdateParams">Eq for mcp.tasks.UpdateParams</code> <code id="mcp-tasks-Error-Eq_for_Kind">Eq for mcp.tasks.Error.Kind</code> <code id="mcp-tasks-Error-Show_for_Kind">Show for mcp.tasks.Error.Kind</code> <code id="mcp-tasks-Show_for_DetailedTask">Show for mcp.tasks.DetailedTask</code> <code id="mcp-tasks-Show_for_Error">Show for mcp.tasks.Error</code> <code id="mcp-tasks-Show_for_PollPolicy">Show for mcp.tasks.PollPolicy</code> <code id="mcp-tasks-Show_for_ServerRequest">Show for mcp.tasks.ServerRequest</code> <code id="mcp-tasks-Show_for_Status">Show for mcp.tasks.Status</code> <code id="mcp-tasks-Show_for_Task">Show for mcp.tasks.Task</code> <code id="mcp-tasks-Show_for_UpdateParams">Show for mcp.tasks.UpdateParams</code> <code id="mcp-tasks-Store-Eq_for_Config">Eq for mcp.tasks.Store.Config</code> <code id="mcp-tasks-Store-Show_for_Config">Show for mcp.tasks.Store.Config</code> <code id="mcp-tasks-Task-Eq_for_State">Eq for mcp.tasks.Task.State</code> <code id="mcp-tasks-Task-Show_for_State">Show for mcp.tasks.Task.State</code> <code id="mcp-Tool-Eq_for_Annotations">Eq for mcp.Tool.Annotations</code> <code id="mcp-Tool-Eq_for_Result">Eq for mcp.Tool.Result</code> <code id="mcp-Tool-Eq_for_Status">Eq for mcp.Tool.Status</code> <code id="mcp-Tool-Eq_for_Visibility">Eq for mcp.Tool.Visibility</code> <code id="mcp-Tool-Json_for_Annotations">std.Json for mcp.Tool.Annotations</code> <code id="mcp-Tool-Show_for_Annotations">Show for mcp.Tool.Annotations</code> <code id="mcp-Tool-Show_for_Result">Show for mcp.Tool.Result</code> <code id="mcp-Tool-Show_for_Status">Show for mcp.Tool.Status</code> <code id="mcp-Tool-Show_for_Visibility">Show for mcp.Tool.Visibility</code> <code id="mcp-Version-Eq_for_Era">Eq for mcp.Version.Era</code> <code id="mcp-Version-Show_for_Era">Show for mcp.Version.Era</code></p>


## Files

| File | Items |
|---|---|
| [pkg/mcp/catalog.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/catalog.blood) | 8 |
| [pkg/mcp/client/client.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/client.blood) | 30 |
| [pkg/mcp/client/error.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/error.blood) | 15 |
| [pkg/mcp/client/input.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/input.blood) | 8 |
| [pkg/mcp/client/subscriptions.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/subscriptions.blood) | 6 |
| [pkg/mcp/client/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/client/types.blood) | 42 |
| [pkg/mcp/error.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/error.blood) | 10 |
| [pkg/mcp/events/client.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/client.blood) | 5 |
| [pkg/mcp/events/codec.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/codec.blood) | 4 |
| [pkg/mcp/events/policy.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/policy.blood) | 17 |
| [pkg/mcp/events/server.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/server.blood) | 13 |
| [pkg/mcp/events/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/types.blood) | 59 |
| [pkg/mcp/events/webhook.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/events/webhook.blood) | 9 |
| [pkg/mcp/frame.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/frame.blood) | 8 |
| [pkg/mcp/http/adapter.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/adapter.blood) | 10 |
| [pkg/mcp/http/client.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/client.blood) | 28 |
| [pkg/mcp/http/server.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/server.blood) | 25 |
| [pkg/mcp/http/sse.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/sse.blood) | 7 |
| [pkg/mcp/http/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/http/types.blood) | 21 |
| [pkg/mcp/input.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/input.blood) | 18 |
| [pkg/mcp/oauth/challenge.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/challenge.blood) | 5 |
| [pkg/mcp/oauth/discovery.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/discovery.blood) | 9 |
| [pkg/mcp/oauth/error.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/error.blood) | 2 |
| [pkg/mcp/oauth/flow.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/flow.blood) | 9 |
| [pkg/mcp/oauth/registration.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/registration.blood) | 16 |
| [pkg/mcp/oauth/token.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/oauth/token.blood) | 12 |
| [pkg/mcp/process/process.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/process/process.blood) | 13 |
| [pkg/mcp/schema.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/schema.blood) | 20 |
| [pkg/mcp/session.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/session.blood) | 42 |
| [pkg/mcp/skills/client.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/client.blood) | 6 |
| [pkg/mcp/skills/server.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/server.blood) | 11 |
| [pkg/mcp/skills/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/types.blood) | 33 |
| [pkg/mcp/skills/verify.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/skills/verify.blood) | 2 |
| [pkg/mcp/stdio/inbox.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/inbox.blood) | 14 |
| [pkg/mcp/stdio/runner.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/stdio/runner.blood) | 11 |
| [pkg/mcp/subscriptions.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/subscriptions.blood) | 21 |
| [pkg/mcp/tasks/client.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/client.blood) | 8 |
| [pkg/mcp/tasks/codec.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/codec.blood) | 1 |
| [pkg/mcp/tasks/server.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/server.blood) | 17 |
| [pkg/mcp/tasks/subscriptions.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/subscriptions.blood) | 4 |
| [pkg/mcp/tasks/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/tasks/types.blood) | 31 |
| [pkg/mcp/testing/testing.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/testing/testing.blood) | 8 |
| [pkg/mcp/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/types.blood) | 35 |
| [pkg/mcp/version.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/mcp/version.blood) | 8 |
