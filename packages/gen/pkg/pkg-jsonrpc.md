---
title: jsonrpc
description: Early. JSON-RPC 2.0 messages, clients and servers. 183 public items.
---

```sh
blood pkg add jsonrpc
```

This page has the README from [pkg/jsonrpc](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/jsonrpc) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-`unsafe`, zero-FFI, transport-independent JSON-RPC 2.0 implementation
(`namespace jsonrpc`, `caps: []`, `deps: []`).

## Scope & Design

- **Transport-independent:** encodes and decodes JSON-RPC 2.0 payloads as UTF-8 bytes and strings
  without coupling to stdio, sockets, HTTP, WebSockets, or `Content-Length` framing. Callers such
  as `compiler/lsp` keep their own framing layer separate while reusing `jsonrpc.Id`,
  `jsonrpc.RpcError`, error-code constants (`ERR_*`), `Message`, and direct response/notification
  encoders.
- **Typed identifiers & illegal-state prevention:**
  - `Id` (`Int { value: i64 }`, `Str { value: str }`, `Null`) implements `std.Eq`, `std.Hash`,
    `std.Show`, and `std.Json`, keeping integer `1` distinct from string `"1"` and explicit
    `"id": null` (`Option.Some(Id.Null)`) distinct from an omitted `"id"` (`Option.None`,
    notification).
  - `Response` carries an `Outcome` enum (`Result { raw: str }` or `Error { error: RpcError }`),
    making responses with both or neither field unrepresentable.
- **Strict RFC 8259 + JSON-RPC 2.0 validation:**
  - Single-pass pull parsing over `std.json.Pull.with_surrogates(..., .Reject)` validates complete
    JSON syntax, UTF-8, unpaired UTF-16 surrogates, nesting depth (`std.json.MAX_DEPTH`), and
    trailing non-whitespace bytes before reporting semantic errors (so syntax errors always map
    to `-32700` Parse error rather than `-32600` Invalid Request).
  - Enforces `"jsonrpc": "2.0"`, structured `params` (array or object per Section 4.2), integer
    `id` and `error.code` values, duplicate key rejection on envelope fields, non-empty batches,
    and configurable `Options` caps (`max_payload_bytes` capped at `MAX_SAFE_PAYLOAD_BYTES`,
    `max_batch_len`).
- **Zero-allocation hot paths + ergonomic owned APIs:**
  - Borrowed views (`RequestView`, `ResponseView`, `IdView`) slice directly into the wire buffer
    with zero heap allocations; `Server<H>.handle_into` dispatches single requests on the stack
    and reuses internal span scratch for batches; `Client.begin_batch_into`, `Client.call_into`,
    `Client.receive_one_typed`, and `Client.receive_with` support zero-allocation buffer reuse.
  - Owned envelopes (`Request`, `Notification`, `Response`, `Incoming`, `ResponsePacket`,
    `Message`) support bidirectional peer protocols and storage across turns.

## API Overview

- **Types & constants:** `VERSION`, `ERR_PARSE_ERROR` (`-32700`), `ERR_INVALID_REQUEST` (`-32600`),
  `ERR_METHOD_NOT_FOUND` (`-32601`), `ERR_INVALID_PARAMS` (`-32602`), `ERR_INTERNAL_ERROR` (`-32603`),
  `ERR_SERVER_ERROR_MIN`/`MAX`, `Options`, `Id`, `IdView`, `RpcError`, `ErrorKind`, `Error`,
  `Request`, `Notification`, `Outcome`, `Response`, `Message`, `IncomingItem`, `Incoming`,
  `ResponsePacket`, `RequestView`, `ResponseView`, `IncomingViewItem`.
- **Parsing:** `parse_request_view*`, `parse_incoming*`, `parse_response_view*`, `parse_response*`,
  `parse_response_packet*`, `parse_message*`, `parse_id*`, `validate_json_value_bytes`,
  `validate_params_bytes`.
- **Encoding:** `encode_id_into`, `encode_id_view_into`, `encode_rpc_error_object_into`,
  `encode_request*`, `encode_notification*`, `encode_result*`, `encode_error*`, `encode_response*`,
  `encode_response_batch_into`, `encode_message*`, `write_json_value_into`.
- **Server:** `Handler` trait (`call`, `notify`), `ResultWriter` (`null`, `bool`, `i64`, `u64`,
  `f64`, `str`, `value<T>`, `raw`, `raw_bytes`, `with_json_writer`), `Server.Config`,
  `Server<H>` (`new`, `with_config`, `handle_into`, `handle_bytes`, `handle_str`, `handler`,
  `into_handler`).
- **Client:** `Client.Config`, `Client` (`new`, `with_config`, `call*`, `call_with_id*`, `notify*`,
  `begin_batch`, `begin_batch_with_capacity`, `begin_batch_into`, `receive_one_typed`,
  `receive_with`, `receive`, `request`, `request_into`, `pending_count`, `is_pending`, `cancel`,
  `clear_pending`), `BatchBuilder`.

## Verification

```sh
BLOOD_JOBS=2 blood --db /tmp/blood-jsonrpc-db load --stage-only .
BLOOD_JOBS=2 blood --db /tmp/blood-jsonrpc-db check pkg/jsonrpc/
BLOOD_JOBS=2 blood --db /tmp/blood-jsonrpc-db lint pkg/jsonrpc/
BLOOD_JOBS=2 blood --db /tmp/blood-jsonrpc-db test pkg/jsonrpc/
BLOOD_JOBS=2 blood --db /tmp/blood-jsonrpc-db test --release pkg/jsonrpc/
```

## Limitations

- Numeric `Id` values are represented as signed 64-bit integers (`i64`); fractional numbers
  (discouraged by JSON-RPC 2.0 Section 4) and integers outside `[i64.MIN, i64.MAX]` are rejected
  as invalid IDs.
- `Server<H>` and `Client` are synchronous and sans-I/O; async scheduling, cancellation tokens,
  timeouts, and transport framing (`Content-Length`, newline-delimited, HTTP, WebSocket) belong
  to the transport/application layer.
- `ResultWriter.with_json_writer` expects callers to use scoped `Writer.object` / `Writer.array`
  helpers when failing mid-write so `std.json.Writer` restores `depth == 0` before rollback.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="jsonrpc-Handler"><a class="ref-name" href="#jsonrpc-Handler">jsonrpc.Handler</a><a class="ref-of" href="#of-jsonrpc-Handler">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L130" target="_blank" rel="noopener" title="jsonrpc.Handler on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub trait jsonrpc.Handler
```

Synchronous, transport-independent JSON-RPC 2.0 server handler.

`call` handles requests (with an `id`) by writing a result into `mut out` or failing with
`RpcError`. `notify` handles notifications (without an `id`); any response is suppressed.

<div class="ref-members" id="of-jsonrpc-Handler">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jsonrpc-Handler-call" data-of="jsonrpc.Handler"><a class="ref-name" href="#jsonrpc-Handler-call">jsonrpc.Handler.call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L131" target="_blank" rel="noopener" title="jsonrpc.Handler.call on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
fn jsonrpc.Handler.call(mut h: Self, req: RequestView, mut out: ResultWriter) fails { RpcError }
```

<div class="ref-item" id="jsonrpc-Handler-notify" data-of="jsonrpc.Handler"><a class="ref-name" href="#jsonrpc-Handler-notify">jsonrpc.Handler.notify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L132" target="_blank" rel="noopener" title="jsonrpc.Handler.notify on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
fn jsonrpc.Handler.notify(mut h: Self, req: RequestView)
```

</div>


## Structs

<div class="ref-item" id="jsonrpc-BatchBuilder"><a class="ref-name" href="#jsonrpc-BatchBuilder">jsonrpc.BatchBuilder</a><a class="ref-of" href="#of-jsonrpc-BatchBuilder">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L682" target="_blank" rel="noopener" title="jsonrpc.BatchBuilder on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub struct jsonrpc.BatchBuilder { buf: std.bytes.Bytes, .. }
```

Incremental builder for encoding a JSON-RPC 2.0 batch array of requests and notifications.

<div class="ref-members" id="of-jsonrpc-BatchBuilder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jsonrpc-BatchBuilder-call" data-of="jsonrpc.BatchBuilder"><a class="ref-name" href="#jsonrpc-BatchBuilder-call">jsonrpc.BatchBuilder.call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L755" target="_blank" rel="noopener" title="jsonrpc.BatchBuilder.call on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.BatchBuilder.call<P: std.Json>(mut b: BatchBuilder, mut c: Client, method: str, params: P) -> Id fails { Error }
```

Appends a typed request with a fresh auto-generated `Id` to the batch and tracks it in `c`.

<div class="ref-item" id="jsonrpc-BatchBuilder-call_no_params" data-of="jsonrpc.BatchBuilder"><a class="ref-name" href="#jsonrpc-BatchBuilder-call_no_params">jsonrpc.BatchBuilder.call_no_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L787" target="_blank" rel="noopener" title="jsonrpc.BatchBuilder.call_no_params on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.BatchBuilder.call_no_params(mut b: BatchBuilder, mut c: Client, method: str) -> Id fails { Error }
```

Appends a parameterless request with a fresh auto-generated `Id` to the batch.

<div class="ref-item" id="jsonrpc-BatchBuilder-call_with_id" data-of="jsonrpc.BatchBuilder"><a class="ref-name" href="#jsonrpc-BatchBuilder-call_with_id">jsonrpc.BatchBuilder.call_with_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L818" target="_blank" rel="noopener" title="jsonrpc.BatchBuilder.call_with_id on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.BatchBuilder.call_with_id<P: std.Json>(mut b: BatchBuilder, mut c: Client, id: Id, method: str, params: P) fails { Error }
```

Appends a typed request with an explicit caller-supplied `id` to the batch.

<div class="ref-item" id="jsonrpc-BatchBuilder-finish" data-of="jsonrpc.BatchBuilder"><a class="ref-name" href="#jsonrpc-BatchBuilder-finish">jsonrpc.BatchBuilder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L898" target="_blank" rel="noopener" title="jsonrpc.BatchBuilder.finish on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.BatchBuilder.finish(move b: BatchBuilder) -> str fails { Error }
```

Finishes the batch and returns its UTF-8 JSON string (fails `ErrorKind.BatchEmpty` if empty).

<div class="ref-item" id="jsonrpc-BatchBuilder-finish_bytes" data-of="jsonrpc.BatchBuilder"><a class="ref-name" href="#jsonrpc-BatchBuilder-finish_bytes">jsonrpc.BatchBuilder.finish_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L888" target="_blank" rel="noopener" title="jsonrpc.BatchBuilder.finish_bytes on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.BatchBuilder.finish_bytes(move b: BatchBuilder) -> std.bytes.Bytes fails { Error }
```

Finishes the batch and returns its UTF-8 JSON bytes (fails `ErrorKind.BatchEmpty` if empty).

<div class="ref-item" id="jsonrpc-BatchBuilder-is_empty" data-of="jsonrpc.BatchBuilder"><a class="ref-name" href="#jsonrpc-BatchBuilder-is_empty">jsonrpc.BatchBuilder.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L721" target="_blank" rel="noopener" title="jsonrpc.BatchBuilder.is_empty on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.BatchBuilder.is_empty(b: BatchBuilder) -> bool
```

Reports whether `b` has no items yet.

<div class="ref-item" id="jsonrpc-BatchBuilder-len" data-of="jsonrpc.BatchBuilder"><a class="ref-name" href="#jsonrpc-BatchBuilder-len">jsonrpc.BatchBuilder.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L715" target="_blank" rel="noopener" title="jsonrpc.BatchBuilder.len on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.BatchBuilder.len(b: BatchBuilder) -> u64
```

Number of items (requests + notifications) currently queued in `b`.

<div class="ref-item" id="jsonrpc-BatchBuilder-notify" data-of="jsonrpc.BatchBuilder"><a class="ref-name" href="#jsonrpc-BatchBuilder-notify">jsonrpc.BatchBuilder.notify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L850" target="_blank" rel="noopener" title="jsonrpc.BatchBuilder.notify on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.BatchBuilder.notify<P: std.Json>(mut b: BatchBuilder, method: str, params: P) fails { Error }
```

Appends a typed notification to the batch.

<div class="ref-item" id="jsonrpc-BatchBuilder-notify_no_params" data-of="jsonrpc.BatchBuilder"><a class="ref-name" href="#jsonrpc-BatchBuilder-notify_no_params">jsonrpc.BatchBuilder.notify_no_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L871" target="_blank" rel="noopener" title="jsonrpc.BatchBuilder.notify_no_params on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.BatchBuilder.notify_no_params(mut b: BatchBuilder, method: str) fails { Error }
```

Appends a parameterless notification to the batch.

</div>

<div class="ref-item" id="jsonrpc-Client"><a class="ref-name" href="#jsonrpc-Client">jsonrpc.Client</a><a class="ref-of" href="#of-jsonrpc-Client">25 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L22" target="_blank" rel="noopener" title="jsonrpc.Client on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub struct jsonrpc.Client
```

Transport-independent sans-I/O JSON-RPC 2.0 client state machine.

<div class="ref-members" id="of-jsonrpc-Client">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jsonrpc-Client-begin_batch" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-begin_batch">jsonrpc.Client.begin_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L690" target="_blank" rel="noopener" title="jsonrpc.Client.begin_batch on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.begin_batch(c: Client) -> BatchBuilder
```

Starts a new `BatchBuilder` honoring `c`'s configured `max_batch_len` and `max_payload_bytes`.

<div class="ref-item" id="jsonrpc-Client-begin_batch_into" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-begin_batch_into">jsonrpc.Client.begin_batch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L702" target="_blank" rel="noopener" title="jsonrpc.Client.begin_batch_into on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.begin_batch_into(c: Client, move buf: std.bytes.Bytes) -> BatchBuilder
```

Starts a `BatchBuilder` reusing a caller-owned `buf` (clears `buf` without releasing its
capacity), enabling zero-allocation batch encoding across repeated calls.

<div class="ref-item" id="jsonrpc-Client-begin_batch_with_capacity" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-begin_batch_with_capacity">jsonrpc.Client.begin_batch_with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L695" target="_blank" rel="noopener" title="jsonrpc.Client.begin_batch_with_capacity on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.begin_batch_with_capacity(c: Client, cap: u64) -> BatchBuilder
```

Starts a new `BatchBuilder` with an initial byte capacity `cap`.

<div class="ref-item" id="jsonrpc-Client-call" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-call">jsonrpc.Client.call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L357" target="_blank" rel="noopener" title="jsonrpc.Client.call on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.call<P: std.Json>(mut c: Client, method: str, params: P) -> (Id, str) fails { Error }
```

Encodes a typed request with a fresh `Id`, returning `(id, json_string)`.

<div class="ref-item" id="jsonrpc-Client-call_into" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-call_into">jsonrpc.Client.call_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L275" target="_blank" rel="noopener" title="jsonrpc.Client.call_into on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.call_into<P: std.Json>(mut c: Client, method: str, params: P, mut out: std.bytes.Bytes) -> Id fails { Error }
```

Encodes a typed request with a fresh auto-generated integer `Id` into `out` and tracks it as pending.

<div class="ref-item" id="jsonrpc-Client-call_no_params" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-call_no_params">jsonrpc.Client.call_no_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L364" target="_blank" rel="noopener" title="jsonrpc.Client.call_no_params on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.call_no_params(mut c: Client, method: str) -> (Id, str) fails { Error }
```

Encodes a parameterless request with a fresh `Id`, returning `(id, json_string)`.

<div class="ref-item" id="jsonrpc-Client-call_no_params_into" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-call_no_params_into">jsonrpc.Client.call_no_params_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L295" target="_blank" rel="noopener" title="jsonrpc.Client.call_no_params_into on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.call_no_params_into(mut c: Client, method: str, mut out: std.bytes.Bytes) -> Id fails { Error }
```

Encodes a parameterless request with a fresh auto-generated integer `Id` into `out`.

<div class="ref-item" id="jsonrpc-Client-call_raw_into" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-call_raw_into">jsonrpc.Client.call_raw_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L307" target="_blank" rel="noopener" title="jsonrpc.Client.call_raw_into on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.call_raw_into(mut c: Client, method: str, params_json: Option<str>, mut out: std.bytes.Bytes) -> Id fails { Error }
```

Encodes a request with optional raw JSON `params_json` and a fresh auto-generated `Id` into `out`.

<div class="ref-item" id="jsonrpc-Client-call_with_id_into" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-call_with_id_into">jsonrpc.Client.call_with_id_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L327" target="_blank" rel="noopener" title="jsonrpc.Client.call_with_id_into on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.call_with_id_into<P: std.Json>(mut c: Client, id: Id, method: str, params: P, mut out: std.bytes.Bytes) fails { Error }
```

Encodes a typed request with a caller-supplied `id` (integer, string, or null) into `out`.

<div class="ref-item" id="jsonrpc-Client-call_with_id_no_params_into" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-call_with_id_no_params_into">jsonrpc.Client.call_with_id_no_params_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L346" target="_blank" rel="noopener" title="jsonrpc.Client.call_with_id_no_params_into on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.call_with_id_no_params_into(mut c: Client, id: Id, method: str, mut out: std.bytes.Bytes) fails { Error }
```

Encodes a parameterless request with a caller-supplied `id` into `out`.

<div class="ref-item" id="jsonrpc-Client-cancel" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-cancel">jsonrpc.Client.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L72" target="_blank" rel="noopener" title="jsonrpc.Client.cancel on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.cancel(mut c: Client, id: Id) -> bool
```

Cancels and forgets a pending request `id`, returning `true` if it was pending.

<div class="ref-item" id="jsonrpc-Client-clear_pending" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-clear_pending">jsonrpc.Client.clear_pending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L96" target="_blank" rel="noopener" title="jsonrpc.Client.clear_pending on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.clear_pending(mut c: Client)
```

Drops all pending request tracking state.

<div class="ref-item" id="jsonrpc-Client-is_pending" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-is_pending">jsonrpc.Client.is_pending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L63" target="_blank" rel="noopener" title="jsonrpc.Client.is_pending on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.is_pending(c: Client, id: Id) -> bool
```

Reports whether `id` is currently tracked as pending in `c`.

<div class="ref-item" id="jsonrpc-Client-new" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-new">jsonrpc.Client.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L37" target="_blank" rel="noopener" title="jsonrpc.Client.new on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.new() -> Client
```

Creates a `Client` with default configuration (sequential IDs starting at `1`, `4096` max pending).

<div class="ref-item" id="jsonrpc-Client-notify" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-notify">jsonrpc.Client.notify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L387" target="_blank" rel="noopener" title="jsonrpc.Client.notify on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.notify<P: std.Json>(c: Client, method: str, params: P) -> str fails { Error }
```

Encodes a typed notification as a JSON string.

<div class="ref-item" id="jsonrpc-Client-notify_into" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-notify_into">jsonrpc.Client.notify_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L371" target="_blank" rel="noopener" title="jsonrpc.Client.notify_into on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.notify_into<P: std.Json>(_c: Client, method: str, params: P, mut out: std.bytes.Bytes) fails { Error }
```

Encodes a typed notification into `out` (does not consume an ID or pending slot).

<div class="ref-item" id="jsonrpc-Client-notify_no_params" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-notify_no_params">jsonrpc.Client.notify_no_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L394" target="_blank" rel="noopener" title="jsonrpc.Client.notify_no_params on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.notify_no_params(c: Client, method: str) -> str
```

Encodes a parameterless notification as a JSON string.

<div class="ref-item" id="jsonrpc-Client-notify_no_params_into" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-notify_no_params_into">jsonrpc.Client.notify_no_params_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L382" target="_blank" rel="noopener" title="jsonrpc.Client.notify_no_params_into on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.notify_no_params_into(_c: Client, method: str, mut out: std.bytes.Bytes)
```

Encodes a parameterless notification into `out`.

<div class="ref-item" id="jsonrpc-Client-pending_count" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-pending_count">jsonrpc.Client.pending_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L58" target="_blank" rel="noopener" title="jsonrpc.Client.pending_count on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.pending_count(c: Client) -> u64
```

Number of currently pending (unanswered) requests tracked by `c`.

<div class="ref-item" id="jsonrpc-Client-receive" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-receive">jsonrpc.Client.receive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L615" target="_blank" rel="noopener" title="jsonrpc.Client.receive on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.receive(mut c: Client, payload: [u8]) -> Vec<Response> fails { Error }
```

Receives a single or batched response payload, correlating every response against pending IDs
and returning owned `Response` values in wire order.

Batch correlation is atomic: unknown or duplicate IDs fail before mutating `c`'s pending state.

<div class="ref-item" id="jsonrpc-Client-receive_one_typed" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-receive_one_typed">jsonrpc.Client.receive_one_typed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L402" target="_blank" rel="noopener" title="jsonrpc.Client.receive_one_typed on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.receive_one_typed<R: std.Json>(mut c: Client, payload: [u8], expected_id: Id) -> R fails { Error }
```

Zero-allocation fast path for receiving a single response for `expected_id` and decoding `R`
directly from the wire buffer.

<div class="ref-item" id="jsonrpc-Client-receive_with" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-receive_with">jsonrpc.Client.receive_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L592" target="_blank" rel="noopener" title="jsonrpc.Client.receive_with on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.receive_with(mut c: Client, payload: [u8], on_response: |ResponseView| -> () fails E) fails { Error, E }
```

Receives a single or batched response payload, correlating every response against pending IDs
and delivering each borrowed `ResponseView` to `on_response` with zero per-response allocations.

Batch correlation is atomic: if any response in a batch carries an unknown ID (`UnknownId`) or
duplicates another ID in the same batch (`DuplicateId`), this call fails before mutating any
pending state or invoking `on_response`. Server-level error responses carrying `id: null` are
delivered even when `Id.Null` is not pending (including multiple per batch per Section 6).

<div class="ref-item" id="jsonrpc-Client-request" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-request">jsonrpc.Client.request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L661" target="_blank" rel="noopener" title="jsonrpc.Client.request on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.request<P: std.Json, R: std.Json>(mut c: Client, method: str, params: P, exchange: |[u8]| -> std.bytes.Bytes fails E) -> R fails { Error, E }
```

Transport-independent synchronous RPC exchange over any transport closure returning response bytes.

<div class="ref-item" id="jsonrpc-Client-request_into" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-request_into">jsonrpc.Client.request_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L636" target="_blank" rel="noopener" title="jsonrpc.Client.request_into on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.request_into<P: std.Json, R: std.Json>(mut c: Client, method: str, params: P, mut req_buf: std.bytes.Bytes, mut resp_buf: std.bytes.Bytes, exchange: |[u8], mut std.bytes.Bytes| -> () fails E) -> R fails { Error, E }
```

Transport-independent synchronous RPC exchange reusing caller-owned `req_buf` and `resp_buf`.

Encodes `(method, params)` into `req_buf`, invokes `exchange(req_bytes, mut resp_buf)`, and
decodes the matched typed response `R` directly from `resp_buf`. Cancels the pending request ID
on any transport, protocol, or remote error so synchronous exchanges never leak pending slots.

<div class="ref-item" id="jsonrpc-Client-with_config" data-of="jsonrpc.Client"><a class="ref-name" href="#jsonrpc-Client-with_config">jsonrpc.Client.with_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L42" target="_blank" rel="noopener" title="jsonrpc.Client.with_config on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.with_config(config: Client.Config) -> Client
```

Creates a `Client` with explicit `config`.

</div>

<div class="ref-item" id="jsonrpc-Client-Config"><a class="ref-name" href="#jsonrpc-Client-Config">jsonrpc.Client.Config</a><a class="ref-of" href="#of-jsonrpc-Client-Config">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L10" target="_blank" rel="noopener" title="jsonrpc.Client.Config on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub struct jsonrpc.Client.Config { limits: jsonrpc.Options, max_pending: u64, initial_id: i64 }
```

Configuration for `Client`.

<div class="ref-members" id="of-jsonrpc-Client-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jsonrpc-Client-Config-default" data-of="jsonrpc.Client.Config"><a class="ref-name" href="#jsonrpc-Client-Config-default">jsonrpc.Client.Config.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood#L17" target="_blank" rel="noopener" title="jsonrpc.Client.Config.default on GitHub">pkg/jsonrpc/client.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Client.Config.default() -> Client.Config
```

Returns the default `Client.Config`.

</div>

<div class="ref-item" id="jsonrpc-Error"><a class="ref-name" href="#jsonrpc-Error">jsonrpc.Error</a><a class="ref-of" href="#of-jsonrpc-Error">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L255" target="_blank" rel="noopener" title="jsonrpc.Error on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub struct jsonrpc.Error { kind: ErrorKind, code: i32, message: str, data: std.Option<str>, at: u64 }
```

Protocol, codec, or client error returned via `fails { Error }`.

<div class="ref-members" id="of-jsonrpc-Error">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jsonrpc-Error-from_rpc_error" data-of="jsonrpc.Error"><a class="ref-name" href="#jsonrpc-Error-from_rpc_error">jsonrpc.Error.from_rpc_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L280" target="_blank" rel="noopener" title="jsonrpc.Error.from_rpc_error on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Error.from_rpc_error(move e: RpcError) -> Error
```

Converts a remote `RpcError` into a client-side `Error` (`ErrorKind.RemoteError`).

</div>

<div class="ref-item" id="jsonrpc-Notification"><a class="ref-name" href="#jsonrpc-Notification">jsonrpc.Notification</a><a class="ref-of" href="#of-jsonrpc-Notification">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L334" target="_blank" rel="noopener" title="jsonrpc.Notification on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub struct jsonrpc.Notification { method: str, params: std.Option<str> }
```

Owned JSON-RPC 2.0 Notification object (no `id` member; server must not reply).

- `params: std.Option<str>`: Raw JSON text of `params` (must be a JSON array or object when `.Some`).

<div class="ref-members" id="of-jsonrpc-Notification">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jsonrpc-Notification-decode_params" data-of="jsonrpc.Notification"><a class="ref-name" href="#jsonrpc-Notification-decode_params">jsonrpc.Notification.decode_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L360" target="_blank" rel="noopener" title="jsonrpc.Notification.decode_params on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Notification.decode_params<P: std.Json>(n: Notification) -> P fails { RpcError }
```

Decodes `n.params` as `P`, failing with `-32602` (`ERR_INVALID_PARAMS`) if missing or invalid.

<div class="ref-item" id="jsonrpc-Notification-new" data-of="jsonrpc.Notification"><a class="ref-name" href="#jsonrpc-Notification-new">jsonrpc.Notification.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L342" target="_blank" rel="noopener" title="jsonrpc.Notification.new on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Notification.new(move method: str) -> Notification
```

Builds a `Notification` without parameters.

<div class="ref-item" id="jsonrpc-Notification-with_params" data-of="jsonrpc.Notification"><a class="ref-name" href="#jsonrpc-Notification-with_params">jsonrpc.Notification.with_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L347" target="_blank" rel="noopener" title="jsonrpc.Notification.with_params on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Notification.with_params<P: std.Json>(move method: str, params: P) -> Notification fails { Error }
```

Builds a `Notification` with typed parameters encoded via `std.Json`.

<div class="ref-item" id="jsonrpc-Notification-with_params_raw" data-of="jsonrpc.Notification"><a class="ref-name" href="#jsonrpc-Notification-with_params_raw">jsonrpc.Notification.with_params_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L354" target="_blank" rel="noopener" title="jsonrpc.Notification.with_params_raw on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Notification.with_params_raw(move method: str, move params_json: str) -> Notification fails { Error }
```

Builds a `Notification` with pre-encoded raw JSON `params` (validated as a JSON array or object).

</div>

<div class="ref-item" id="jsonrpc-Options"><a class="ref-name" href="#jsonrpc-Options">jsonrpc.Options</a><a class="ref-of" href="#of-jsonrpc-Options">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L34" target="_blank" rel="noopener" title="jsonrpc.Options on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub struct jsonrpc.Options { max_payload_bytes: u64, max_batch_len: u64 }
```

Per-call decode and validation limits for JSON-RPC 2.0 payloads.

<div class="ref-members" id="of-jsonrpc-Options">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jsonrpc-Options-default" data-of="jsonrpc.Options"><a class="ref-name" href="#jsonrpc-Options-default">jsonrpc.Options.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L40" target="_blank" rel="noopener" title="jsonrpc.Options.default on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Options.default() -> Options
```

Returns the default `Options` (`16 MiB` max payload, `1024` max batch items).

<div class="ref-item" id="jsonrpc-Options-with_max_batch_len" data-of="jsonrpc.Options"><a class="ref-name" href="#jsonrpc-Options-with_max_batch_len">jsonrpc.Options.with_max_batch_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L50" target="_blank" rel="noopener" title="jsonrpc.Options.with_max_batch_len on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Options.with_max_batch_len(o: Options, max_batch_len: u64) -> Options
```

Returns a copy of `o` with `max_batch_len` set.

<div class="ref-item" id="jsonrpc-Options-with_max_payload_bytes" data-of="jsonrpc.Options"><a class="ref-name" href="#jsonrpc-Options-with_max_payload_bytes">jsonrpc.Options.with_max_payload_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L45" target="_blank" rel="noopener" title="jsonrpc.Options.with_max_payload_bytes on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Options.with_max_payload_bytes(o: Options, max_payload_bytes: u64) -> Options
```

Returns a copy of `o` with `max_payload_bytes` set.

</div>

<div class="ref-item" id="jsonrpc-Request"><a class="ref-name" href="#jsonrpc-Request">jsonrpc.Request</a><a class="ref-of" href="#of-jsonrpc-Request">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L292" target="_blank" rel="noopener" title="jsonrpc.Request on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub struct jsonrpc.Request { id: Id, method: str, params: std.Option<str> }
```

Owned JSON-RPC 2.0 Request object (always carries an `id`, including `Id.Null`).

- `params: std.Option<str>`: Raw JSON text of `params` (must be a JSON array or object when `.Some`).

<div class="ref-members" id="of-jsonrpc-Request">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jsonrpc-Request-decode_params" data-of="jsonrpc.Request"><a class="ref-name" href="#jsonrpc-Request-decode_params">jsonrpc.Request.decode_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L321" target="_blank" rel="noopener" title="jsonrpc.Request.decode_params on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Request.decode_params<P: std.Json>(r: Request) -> P fails { RpcError }
```

Decodes `r.params` as `P`, failing with `-32602` (`ERR_INVALID_PARAMS`) if missing or invalid.

<div class="ref-item" id="jsonrpc-Request-new" data-of="jsonrpc.Request"><a class="ref-name" href="#jsonrpc-Request-new">jsonrpc.Request.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L301" target="_blank" rel="noopener" title="jsonrpc.Request.new on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Request.new(move id: Id, move method: str) -> Request
```

Builds a `Request` without parameters.

<div class="ref-item" id="jsonrpc-Request-with_params" data-of="jsonrpc.Request"><a class="ref-name" href="#jsonrpc-Request-with_params">jsonrpc.Request.with_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L308" target="_blank" rel="noopener" title="jsonrpc.Request.with_params on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Request.with_params<P: std.Json>(move id: Id, move method: str, params: P) -> Request fails { Error }
```

Builds a `Request` with typed parameters encoded via `std.Json`.

Fails with `ErrorKind.InvalidParams` if `params` does not encode as a JSON array or object.

<div class="ref-item" id="jsonrpc-Request-with_params_raw" data-of="jsonrpc.Request"><a class="ref-name" href="#jsonrpc-Request-with_params_raw">jsonrpc.Request.with_params_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L315" target="_blank" rel="noopener" title="jsonrpc.Request.with_params_raw on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Request.with_params_raw(move id: Id, move method: str, move params_json: str) -> Request fails { Error }
```

Builds a `Request` with pre-encoded raw JSON `params` (validated as a JSON array or object).

</div>

<div class="ref-item" id="jsonrpc-RequestView"><a class="ref-name" href="#jsonrpc-RequestView">jsonrpc.RequestView</a><a class="ref-of" href="#of-jsonrpc-RequestView">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L474" target="_blank" rel="noopener" title="jsonrpc.RequestView on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub struct jsonrpc.RequestView { id: std.Option<IdView>, method_raw: [u8], params_raw: [u8], has_params: bool }
```

Zero-allocation borrowed view of one incoming JSON-RPC 2.0 request or notification.

- `id: std.Option<IdView>`: `.Some(id)` for a Request; `.None` for a Notification.
- `method_raw: [u8]`: Unquoted raw JSON bytes of `method` (may contain JSON escapes).
- `params_raw: [u8]`: Validated raw JSON bytes of `params` (array or object), or empty slice when omitted.

<div class="ref-members" id="of-jsonrpc-RequestView">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jsonrpc-RequestView-decode_opt_params" data-of="jsonrpc.RequestView"><a class="ref-name" href="#jsonrpc-RequestView-decode_opt_params">jsonrpc.RequestView.decode_opt_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L520" target="_blank" rel="noopener" title="jsonrpc.RequestView.decode_opt_params on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.RequestView.decode_opt_params<P: std.Json>(v: RequestView) -> Option<P> fails { RpcError }
```

Decodes optional `v.params_raw` as `Option<P>`, returning `.None` when omitted.

<div class="ref-item" id="jsonrpc-RequestView-decode_params" data-of="jsonrpc.RequestView"><a class="ref-name" href="#jsonrpc-RequestView-decode_params">jsonrpc.RequestView.decode_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L508" target="_blank" rel="noopener" title="jsonrpc.RequestView.decode_params on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.RequestView.decode_params<P: std.Json>(v: RequestView) -> P fails { RpcError }
```

Decodes `v.params_raw` directly as `P` without allocating an intermediate `str`.

Fails with `-32602` (`ERR_INVALID_PARAMS`) when `params` is omitted or fails `std.Json` decode.

<div class="ref-item" id="jsonrpc-RequestView-is_notification" data-of="jsonrpc.RequestView"><a class="ref-name" href="#jsonrpc-RequestView-is_notification">jsonrpc.RequestView.is_notification</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L486" target="_blank" rel="noopener" title="jsonrpc.RequestView.is_notification on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.RequestView.is_notification(v: RequestView) -> bool
```

Reports whether `v` is a Notification (omitted `id`).

<div class="ref-item" id="jsonrpc-RequestView-method_eq" data-of="jsonrpc.RequestView"><a class="ref-name" href="#jsonrpc-RequestView-method_eq">jsonrpc.RequestView.method_eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L492" target="_blank" rel="noopener" title="jsonrpc.RequestView.method_eq on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.RequestView.method_eq(v: RequestView, want: str) -> bool
```

Zero-allocation method name comparison against `want` (handles JSON string escapes).

<div class="ref-item" id="jsonrpc-RequestView-method_str" data-of="jsonrpc.RequestView"><a class="ref-name" href="#jsonrpc-RequestView-method_str">jsonrpc.RequestView.method_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L497" target="_blank" rel="noopener" title="jsonrpc.RequestView.method_str on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.RequestView.method_str(v: RequestView) -> str fails { Error }
```

Decodes `v.method_raw` into an owned `str` (zero-alloc for plain ASCII <= 23 bytes).

<div class="ref-item" id="jsonrpc-RequestView-to_incoming_item" data-of="jsonrpc.RequestView"><a class="ref-name" href="#jsonrpc-RequestView-to_incoming_item">jsonrpc.RequestView.to_incoming_item</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L559" target="_blank" rel="noopener" title="jsonrpc.RequestView.to_incoming_item on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.RequestView.to_incoming_item(v: RequestView) -> IncomingItem fails { Error }
```

Converts a borrowed `RequestView` into an owned `IncomingItem` (`Request` or `Notification`).

</div>

<div class="ref-item" id="jsonrpc-Response"><a class="ref-name" href="#jsonrpc-Response">jsonrpc.Response</a><a class="ref-of" href="#of-jsonrpc-Response">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L380" target="_blank" rel="noopener" title="jsonrpc.Response on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub struct jsonrpc.Response { id: Id, outcome: Outcome }
```

Owned JSON-RPC 2.0 Response object (`id` plus either `result` or `error`, never both).

<div class="ref-members" id="of-jsonrpc-Response">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jsonrpc-Response-decode_result" data-of="jsonrpc.Response"><a class="ref-name" href="#jsonrpc-Response-decode_result">jsonrpc.Response.decode_result</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L424" target="_blank" rel="noopener" title="jsonrpc.Response.decode_result on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Response.decode_result<T: std.Json>(r: Response) -> T fails { Error }
```

Decodes a successful `Response`'s `result` as `T`.

Fails with `ErrorKind.RemoteError` when `r` is an error response, or `ErrorKind.InvalidResponse`
when `result` cannot be decoded as `T`.

<div class="ref-item" id="jsonrpc-Response-err" data-of="jsonrpc.Response"><a class="ref-name" href="#jsonrpc-Response-err">jsonrpc.Response.err</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L404" target="_blank" rel="noopener" title="jsonrpc.Response.err on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Response.err(move id: Id, move error: RpcError) -> Response
```

Builds an error `Response` carrying `error`.

<div class="ref-item" id="jsonrpc-Response-error" data-of="jsonrpc.Response"><a class="ref-name" href="#jsonrpc-Response-error">jsonrpc.Response.error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L436" target="_blank" rel="noopener" title="jsonrpc.Response.error on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Response.error(r: Response) -> Option<RpcError>
```

Returns a cloned `RpcError` when `r` is an error response, or `.None`.

<div class="ref-item" id="jsonrpc-Response-is_err" data-of="jsonrpc.Response"><a class="ref-name" href="#jsonrpc-Response-is_err">jsonrpc.Response.is_err</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L416" target="_blank" rel="noopener" title="jsonrpc.Response.is_err on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Response.is_err(r: Response) -> bool
```

Reports whether `r` holds an `error`.

<div class="ref-item" id="jsonrpc-Response-is_ok" data-of="jsonrpc.Response"><a class="ref-name" href="#jsonrpc-Response-is_ok">jsonrpc.Response.is_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L410" target="_blank" rel="noopener" title="jsonrpc.Response.is_ok on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Response.is_ok(r: Response) -> bool
```

Reports whether `r` holds a success `result`.

<div class="ref-item" id="jsonrpc-Response-ok" data-of="jsonrpc.Response"><a class="ref-name" href="#jsonrpc-Response-ok">jsonrpc.Response.ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L398" target="_blank" rel="noopener" title="jsonrpc.Response.ok on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Response.ok<T: std.Json>(move id: Id, value: T) -> Response
```

Builds a successful `Response` by encoding `value` with `std.Json`.

<div class="ref-item" id="jsonrpc-Response-ok_null" data-of="jsonrpc.Response"><a class="ref-name" href="#jsonrpc-Response-ok_null">jsonrpc.Response.ok_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L393" target="_blank" rel="noopener" title="jsonrpc.Response.ok_null on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Response.ok_null(move id: Id) -> Response
```

Builds a successful `Response` whose `result` is JSON `null`.

<div class="ref-item" id="jsonrpc-Response-ok_raw" data-of="jsonrpc.Response"><a class="ref-name" href="#jsonrpc-Response-ok_raw">jsonrpc.Response.ok_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L386" target="_blank" rel="noopener" title="jsonrpc.Response.ok_raw on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Response.ok_raw(move id: Id, move result_json: str) -> Response fails { Error }
```

Builds a successful `Response` carrying pre-encoded raw JSON `result_json`.

</div>

<div class="ref-item" id="jsonrpc-ResponseView"><a class="ref-name" href="#jsonrpc-ResponseView">jsonrpc.ResponseView</a><a class="ref-of" href="#of-jsonrpc-ResponseView">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L583" target="_blank" rel="noopener" title="jsonrpc.ResponseView on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub struct jsonrpc.ResponseView { id: IdView, is_error: bool, result_raw: [u8], error_code: i32, error_message_raw: [u8], error_data_raw: [u8], has_error_data: bool }
```

Zero-allocation borrowed view of one decoded JSON-RPC 2.0 Response object.

<div class="ref-members" id="of-jsonrpc-ResponseView">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jsonrpc-ResponseView-decode_result" data-of="jsonrpc.ResponseView"><a class="ref-name" href="#jsonrpc-ResponseView-decode_result">jsonrpc.ResponseView.decode_result</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L594" target="_blank" rel="noopener" title="jsonrpc.ResponseView.decode_result on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.ResponseView.decode_result<T: std.Json>(v: ResponseView) -> T fails { Error }
```

Decodes a successful `ResponseView`'s `result_raw` directly into `T` with zero intermediate copy.

<div class="ref-item" id="jsonrpc-ResponseView-to_response" data-of="jsonrpc.ResponseView"><a class="ref-name" href="#jsonrpc-ResponseView-to_response">jsonrpc.ResponseView.to_response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L623" target="_blank" rel="noopener" title="jsonrpc.ResponseView.to_response on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.ResponseView.to_response(v: ResponseView) -> Response fails { Error }
```

Converts a borrowed `ResponseView` into an owned `Response`.

<div class="ref-item" id="jsonrpc-ResponseView-to_rpc_error" data-of="jsonrpc.ResponseView"><a class="ref-name" href="#jsonrpc-ResponseView-to_rpc_error">jsonrpc.ResponseView.to_rpc_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L607" target="_blank" rel="noopener" title="jsonrpc.ResponseView.to_rpc_error on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.ResponseView.to_rpc_error(v: ResponseView) -> RpcError fails { Error }
```

Materializes the `RpcError` carried by an error `ResponseView`.

</div>

<div class="ref-item" id="jsonrpc-ResultWriter"><a class="ref-name" href="#jsonrpc-ResultWriter">jsonrpc.ResultWriter</a><a class="ref-of" href="#of-jsonrpc-ResultWriter">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L14" target="_blank" rel="noopener" title="jsonrpc.ResultWriter on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub struct jsonrpc.ResultWriter
```

Scoped result sink passed to `Handler.call`.

Writes exactly one JSON `result` value directly into the server's outgoing response buffer.
If a handler writes nothing and returns normally, the server emits `"result":null`. If a
handler fails with `RpcError`, the server rolls back any partial bytes written to the buffer
and emits the JSON-RPC error object instead.

<div class="ref-members" id="of-jsonrpc-ResultWriter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jsonrpc-ResultWriter-bool" data-of="jsonrpc.ResultWriter"><a class="ref-name" href="#jsonrpc-ResultWriter-bool">jsonrpc.ResultWriter.bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L30" target="_blank" rel="noopener" title="jsonrpc.ResultWriter.bool on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.ResultWriter.bool(mut w: ResultWriter, v: bool)
```

Writes a JSON boolean as the call's result.

<div class="ref-item" id="jsonrpc-ResultWriter-f64" data-of="jsonrpc.ResultWriter"><a class="ref-name" href="#jsonrpc-ResultWriter-f64">jsonrpc.ResultWriter.f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L57" target="_blank" rel="noopener" title="jsonrpc.ResultWriter.f64 on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.ResultWriter.f64(mut w: ResultWriter, v: f64)
```

Writes a JSON `f64` as the call's result (`NaN`/infinity write `null` per `std.json.put_f64`).

<div class="ref-item" id="jsonrpc-ResultWriter-i64" data-of="jsonrpc.ResultWriter"><a class="ref-name" href="#jsonrpc-ResultWriter-i64">jsonrpc.ResultWriter.i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L39" target="_blank" rel="noopener" title="jsonrpc.ResultWriter.i64 on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.ResultWriter.i64(mut w: ResultWriter, v: i64)
```

Writes a JSON signed 64-bit integer as the call's result.

<div class="ref-item" id="jsonrpc-ResultWriter-null" data-of="jsonrpc.ResultWriter"><a class="ref-name" href="#jsonrpc-ResultWriter-null">jsonrpc.ResultWriter.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L21" target="_blank" rel="noopener" title="jsonrpc.ResultWriter.null on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.ResultWriter.null(mut w: ResultWriter)
```

Writes JSON `null` as the call's result.

<div class="ref-item" id="jsonrpc-ResultWriter-raw" data-of="jsonrpc.ResultWriter"><a class="ref-name" href="#jsonrpc-ResultWriter-raw">jsonrpc.ResultWriter.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L86" target="_blank" rel="noopener" title="jsonrpc.ResultWriter.raw on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.ResultWriter.raw(mut w: ResultWriter, json: str) fails { Error }
```

Validates and writes a raw JSON value string directly as the call's result.

<div class="ref-item" id="jsonrpc-ResultWriter-raw_bytes" data-of="jsonrpc.ResultWriter"><a class="ref-name" href="#jsonrpc-ResultWriter-raw_bytes">jsonrpc.ResultWriter.raw_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L91" target="_blank" rel="noopener" title="jsonrpc.ResultWriter.raw_bytes on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.ResultWriter.raw_bytes(mut w: ResultWriter, json: [u8]) fails { Error }
```

Validates and writes raw JSON value bytes directly as the call's result.

<div class="ref-item" id="jsonrpc-ResultWriter-str" data-of="jsonrpc.ResultWriter"><a class="ref-name" href="#jsonrpc-ResultWriter-str">jsonrpc.ResultWriter.str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L69" target="_blank" rel="noopener" title="jsonrpc.ResultWriter.str on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.ResultWriter.str(mut w: ResultWriter, v: str)
```

Writes an escaped JSON string as the call's result.

<div class="ref-item" id="jsonrpc-ResultWriter-u64" data-of="jsonrpc.ResultWriter"><a class="ref-name" href="#jsonrpc-ResultWriter-u64">jsonrpc.ResultWriter.u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L48" target="_blank" rel="noopener" title="jsonrpc.ResultWriter.u64 on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.ResultWriter.u64(mut w: ResultWriter, v: u64)
```

Writes a JSON unsigned 64-bit integer as the call's result.

<div class="ref-item" id="jsonrpc-ResultWriter-value" data-of="jsonrpc.ResultWriter"><a class="ref-name" href="#jsonrpc-ResultWriter-value">jsonrpc.ResultWriter.value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L78" target="_blank" rel="noopener" title="jsonrpc.ResultWriter.value on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.ResultWriter.value<T: std.Json>(mut w: ResultWriter, v: T)
```

Writes any `std.Json` value directly into the response buffer without an intermediate `str`.

<div class="ref-item" id="jsonrpc-ResultWriter-with_json_writer" data-of="jsonrpc.ResultWriter"><a class="ref-name" href="#jsonrpc-ResultWriter-with_json_writer">jsonrpc.ResultWriter.with_json_writer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L102" target="_blank" rel="noopener" title="jsonrpc.ResultWriter.with_json_writer on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.ResultWriter.with_json_writer(mut w: ResultWriter, body: |mut std.json.Writer| -> () fails E) fails E
```

Writes a JSON value using a streaming `std.json.Writer` callback directly into the response
buffer with automatic rollback if `body` fails.

</div>

<div class="ref-item" id="jsonrpc-RpcError"><a class="ref-name" href="#jsonrpc-RpcError">jsonrpc.RpcError</a><a class="ref-of" href="#of-jsonrpc-RpcError">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L163" target="_blank" rel="noopener" title="jsonrpc.RpcError on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub struct jsonrpc.RpcError { code: i32, message: str, data: std.Option<str> }
```

JSON-RPC 2.0 error object (Section 5.1).

`data` holds optional raw JSON text representing any single valid JSON value.

<div class="ref-members" id="of-jsonrpc-RpcError">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jsonrpc-RpcError-decode_data" data-of="jsonrpc.RpcError"><a class="ref-name" href="#jsonrpc-RpcError-decode_data">jsonrpc.RpcError.decode_data</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L228" target="_blank" rel="noopener" title="jsonrpc.RpcError.decode_data on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.RpcError.decode_data<T: std.Json>(e: RpcError) -> Option<T> fails { std.json.Bad }
```

Decodes `e.data` as `T`, returning `.None` when `data` is absent.

<div class="ref-item" id="jsonrpc-RpcError-internal_error" data-of="jsonrpc.RpcError"><a class="ref-name" href="#jsonrpc-RpcError-internal_error">jsonrpc.RpcError.internal_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L223" target="_blank" rel="noopener" title="jsonrpc.RpcError.internal_error on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.RpcError.internal_error(move message: str) -> RpcError
```

Standard `-32603` Internal error.

<div class="ref-item" id="jsonrpc-RpcError-invalid_params" data-of="jsonrpc.RpcError"><a class="ref-name" href="#jsonrpc-RpcError-invalid_params">jsonrpc.RpcError.invalid_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L217" target="_blank" rel="noopener" title="jsonrpc.RpcError.invalid_params on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.RpcError.invalid_params(move message: str) -> RpcError
```

Standard `-32602` Invalid params error.

<div class="ref-item" id="jsonrpc-RpcError-invalid_request" data-of="jsonrpc.RpcError"><a class="ref-name" href="#jsonrpc-RpcError-invalid_request">jsonrpc.RpcError.invalid_request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L194" target="_blank" rel="noopener" title="jsonrpc.RpcError.invalid_request on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.RpcError.invalid_request() -> RpcError
```

Standard `-32600` Invalid Request error.

<div class="ref-item" id="jsonrpc-RpcError-invalid_request_msg" data-of="jsonrpc.RpcError"><a class="ref-name" href="#jsonrpc-RpcError-invalid_request_msg">jsonrpc.RpcError.invalid_request_msg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L200" target="_blank" rel="noopener" title="jsonrpc.RpcError.invalid_request_msg on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.RpcError.invalid_request_msg(move message: str) -> RpcError
```

Standard `-32600` Invalid Request error with a custom message.

<div class="ref-item" id="jsonrpc-RpcError-method_not_found" data-of="jsonrpc.RpcError"><a class="ref-name" href="#jsonrpc-RpcError-method_not_found">jsonrpc.RpcError.method_not_found</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L206" target="_blank" rel="noopener" title="jsonrpc.RpcError.method_not_found on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.RpcError.method_not_found() -> RpcError
```

Standard `-32601` Method not found error.

<div class="ref-item" id="jsonrpc-RpcError-method_not_found_name" data-of="jsonrpc.RpcError"><a class="ref-name" href="#jsonrpc-RpcError-method_not_found_name">jsonrpc.RpcError.method_not_found_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L211" target="_blank" rel="noopener" title="jsonrpc.RpcError.method_not_found_name on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.RpcError.method_not_found_name(method: str) -> RpcError
```

Standard `-32601` Method not found error naming `method`.

<div class="ref-item" id="jsonrpc-RpcError-new" data-of="jsonrpc.RpcError"><a class="ref-name" href="#jsonrpc-RpcError-new">jsonrpc.RpcError.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L171" target="_blank" rel="noopener" title="jsonrpc.RpcError.new on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.RpcError.new(code: i32, move message: str) -> RpcError
```

Builds an `RpcError` without `data`.

<div class="ref-item" id="jsonrpc-RpcError-parse_error" data-of="jsonrpc.RpcError"><a class="ref-name" href="#jsonrpc-RpcError-parse_error">jsonrpc.RpcError.parse_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L188" target="_blank" rel="noopener" title="jsonrpc.RpcError.parse_error on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.RpcError.parse_error() -> RpcError
```

Standard `-32700` Parse error.

<div class="ref-item" id="jsonrpc-RpcError-with_data" data-of="jsonrpc.RpcError"><a class="ref-name" href="#jsonrpc-RpcError-with_data">jsonrpc.RpcError.with_data</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L182" target="_blank" rel="noopener" title="jsonrpc.RpcError.with_data on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.RpcError.with_data<T: std.Json>(code: i32, move message: str, data: T) -> RpcError
```

Builds an `RpcError` carrying a typed `std.Json` value encoded into `data`.

<div class="ref-item" id="jsonrpc-RpcError-with_data_raw" data-of="jsonrpc.RpcError"><a class="ref-name" href="#jsonrpc-RpcError-with_data_raw">jsonrpc.RpcError.with_data_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L176" target="_blank" rel="noopener" title="jsonrpc.RpcError.with_data_raw on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.RpcError.with_data_raw(code: i32, move message: str, move data_json: str) -> RpcError fails { Error }
```

Builds an `RpcError` carrying a validated raw JSON `data` value.

</div>

<div class="ref-item" id="jsonrpc-Server"><a class="ref-name" href="#jsonrpc-Server">jsonrpc.Server</a><a class="ref-of" href="#of-jsonrpc-Server">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L147" target="_blank" rel="noopener" title="jsonrpc.Server on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub struct jsonrpc.Server<H: Handler>
```

Transport-independent sans-I/O JSON-RPC 2.0 server owning handler `H` and reusable parse scratch.

<div class="ref-members" id="of-jsonrpc-Server">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jsonrpc-Server-handle_bytes" data-of="jsonrpc.Server"><a class="ref-name" href="#jsonrpc-Server-handle_bytes">jsonrpc.Server.handle_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L373" target="_blank" rel="noopener" title="jsonrpc.Server.handle_bytes on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Server.handle_bytes<H: Handler>(mut s: Server<H>, payload: [u8]) -> Option<std.bytes.Bytes>
```

Handles one incoming JSON-RPC 2.0 byte payload, returning `.Some(bytes)` when a response
should be sent or `.None` for notification-only inputs, without allocating a response buffer
(single-object notifications allocate nothing; batch notifications may allocate or grow
`s.batch_scratch` during parsing).

<div class="ref-item" id="jsonrpc-Server-handle_into" data-of="jsonrpc.Server"><a class="ref-name" href="#jsonrpc-Server-handle_into">jsonrpc.Server.handle_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L238" target="_blank" rel="noopener" title="jsonrpc.Server.handle_into on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Server.handle_into<H: Handler>(mut s: Server<H>, payload: [u8], mut out: std.bytes.Bytes) -> bool
```

Handles one incoming JSON-RPC 2.0 payload (single request, notification, or batch), appending
the outgoing JSON response bytes into `out`.

Returns `true` if a response was written to `out`, or `false` if no response must be sent
(a single valid notification or a batch containing only valid notifications). When returning
`false`, `out` is left completely untouched; a single notification also allocates nothing,
while a batch notification may allocate or grow `s.batch_scratch` during parsing.

Single-object payloads parse strictly on the stack without touching `s.batch_scratch` and run
with zero heap allocations when `out` has sufficient capacity.

<div class="ref-item" id="jsonrpc-Server-handle_str" data-of="jsonrpc.Server"><a class="ref-name" href="#jsonrpc-Server-handle_str">jsonrpc.Server.handle_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L386" target="_blank" rel="noopener" title="jsonrpc.Server.handle_str on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Server.handle_str<H: Handler>(mut s: Server<H>, payload: str) -> Option<str>
```

Handles one incoming JSON-RPC 2.0 UTF-8 string payload, returning `.Some(json)` when a
response should be sent or `.None` for notification-only inputs, without allocating a response
buffer (single-object notifications allocate nothing; batch notifications may allocate or grow
`s.batch_scratch` during parsing).

<div class="ref-item" id="jsonrpc-Server-handler" data-of="jsonrpc.Server"><a class="ref-name" href="#jsonrpc-Server-handler">jsonrpc.Server.handler</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L169" target="_blank" rel="noopener" title="jsonrpc.Server.handler on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Server.handler<H: Handler>(s: Server<H>) -> view H
```

Borrows the inner handler `H`.

<div class="ref-item" id="jsonrpc-Server-into_handler" data-of="jsonrpc.Server"><a class="ref-name" href="#jsonrpc-Server-into_handler">jsonrpc.Server.into_handler</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L175" target="_blank" rel="noopener" title="jsonrpc.Server.into_handler on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Server.into_handler<H: Handler>(move s: Server<H>) -> H
```

Consumes `s` and returns the inner handler `H`.

<div class="ref-item" id="jsonrpc-Server-new" data-of="jsonrpc.Server"><a class="ref-name" href="#jsonrpc-Server-new">jsonrpc.Server.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L154" target="_blank" rel="noopener" title="jsonrpc.Server.new on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Server.new<H: Handler>(move handler: H) -> Server<H>
```

Creates a `Server<H>` with default limits (`16 MiB` max payload, `1024` max batch items).

<div class="ref-item" id="jsonrpc-Server-with_config" data-of="jsonrpc.Server"><a class="ref-name" href="#jsonrpc-Server-with_config">jsonrpc.Server.with_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L159" target="_blank" rel="noopener" title="jsonrpc.Server.with_config on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Server.with_config<H: Handler>(move handler: H, config: Server.Config) -> Server<H>
```

Creates a `Server<H>` with explicit `config`.

</div>

<div class="ref-item" id="jsonrpc-Server-Config"><a class="ref-name" href="#jsonrpc-Server-Config">jsonrpc.Server.Config</a><a class="ref-of" href="#of-jsonrpc-Server-Config">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L137" target="_blank" rel="noopener" title="jsonrpc.Server.Config on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub struct jsonrpc.Server.Config { limits: jsonrpc.Options }
```

Configuration for `Server<H>`.

<div class="ref-members" id="of-jsonrpc-Server-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jsonrpc-Server-Config-default" data-of="jsonrpc.Server.Config"><a class="ref-name" href="#jsonrpc-Server-Config-default">jsonrpc.Server.Config.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood#L142" target="_blank" rel="noopener" title="jsonrpc.Server.Config.default on GitHub">pkg/jsonrpc/server.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Server.Config.default() -> Server.Config
```

Returns the default `Server.Config`.

</div>


## Enums

<div class="ref-item" id="jsonrpc-ErrorKind"><a class="ref-name" href="#jsonrpc-ErrorKind">jsonrpc.ErrorKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L237" target="_blank" rel="noopener" title="jsonrpc.ErrorKind on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub enum jsonrpc.ErrorKind { ParseError, InvalidRequest, InvalidResponse, InvalidMessage, InvalidParams, InvalidData, PayloadTooLarge, BatchEmpty, BatchTooLarge, DuplicateId, UnknownId, PendingLimitExceeded, RemoteError }
```

Classification of protocol, codec, and client errors returned by `pkg/jsonrpc`.

<div class="ref-item" id="jsonrpc-Id"><a class="ref-name" href="#jsonrpc-Id">jsonrpc.Id</a><a class="ref-of" href="#of-jsonrpc-Id">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L60" target="_blank" rel="noopener" title="jsonrpc.Id on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub enum jsonrpc.Id { Int { value: i64 }, Str { value: str }, Null }
```

Typed JSON-RPC 2.0 request/response identifier: signed 64-bit integer, UTF-8 string, or `null`.

Preserves the wire distinction between integer `1` (`Id.Int`) and string `"1"` (`Id.Str`),
and lets envelopes distinguish an omitted `"id"` member (`Option.None`, notification) from an
explicit `"id": null` (`Option.Some(Id.Null)`).

<div class="ref-members" id="of-jsonrpc-Id">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jsonrpc-Id-as_i64" data-of="jsonrpc.Id"><a class="ref-name" href="#jsonrpc-Id-as_i64">jsonrpc.Id.as_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L92" target="_blank" rel="noopener" title="jsonrpc.Id.as_i64 on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Id.as_i64(id: Id) -> Option<i64>
```

Returns the integer value when `id` is `Id.Int`, or `.None`.

<div class="ref-item" id="jsonrpc-Id-as_str_bytes" data-of="jsonrpc.Id"><a class="ref-name" href="#jsonrpc-Id-as_str_bytes">jsonrpc.Id.as_str_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L101" target="_blank" rel="noopener" title="jsonrpc.Id.as_str_bytes on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Id.as_str_bytes(id: Id) -> Option<[u8]> from { id }
```

Returns a borrowed byte view of the string value when `id` is `Id.Str`, or `.None`.

<div class="ref-item" id="jsonrpc-Id-int" data-of="jsonrpc.Id"><a class="ref-name" href="#jsonrpc-Id-int">jsonrpc.Id.int</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L68" target="_blank" rel="noopener" title="jsonrpc.Id.int on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Id.int(value: i64) -> Id
```

Constructs an integer `Id`.

<div class="ref-item" id="jsonrpc-Id-is_null" data-of="jsonrpc.Id"><a class="ref-name" href="#jsonrpc-Id-is_null">jsonrpc.Id.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L86" target="_blank" rel="noopener" title="jsonrpc.Id.is_null on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Id.is_null(id: Id) -> bool
```

Reports whether `id` is `Id.Null`.

<div class="ref-item" id="jsonrpc-Id-null" data-of="jsonrpc.Id"><a class="ref-name" href="#jsonrpc-Id-null">jsonrpc.Id.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L80" target="_blank" rel="noopener" title="jsonrpc.Id.null on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Id.null() -> Id
```

Constructs a `null` `Id`.

<div class="ref-item" id="jsonrpc-Id-str" data-of="jsonrpc.Id"><a class="ref-name" href="#jsonrpc-Id-str">jsonrpc.Id.str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L74" target="_blank" rel="noopener" title="jsonrpc.Id.str on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.Id.str(move value: str) -> Id
```

Constructs a string `Id`.

</div>

<div class="ref-item" id="jsonrpc-IdView"><a class="ref-name" href="#jsonrpc-IdView">jsonrpc.IdView</a><a class="ref-of" href="#of-jsonrpc-IdView">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L113" target="_blank" rel="noopener" title="jsonrpc.IdView on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub enum jsonrpc.IdView { Int { value: i64 }, RawStr { raw: [u8] }, Null }
```

Zero-allocation borrowed view of a JSON-RPC 2.0 identifier inside an input byte slice.

`RawStr` holds the validated unquoted raw JSON string body (which may contain JSON escapes),
allowing zero-copy echoing into outgoing responses without unescaping or copying.

<div class="ref-members" id="of-jsonrpc-IdView">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="jsonrpc-IdView-eq_id" data-of="jsonrpc.IdView"><a class="ref-name" href="#jsonrpc-IdView-eq_id">jsonrpc.IdView.eq_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L145" target="_blank" rel="noopener" title="jsonrpc.IdView.eq_id on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.IdView.eq_id(v: IdView, id: Id) -> bool
```

Zero-allocation equality check between a borrowed `IdView` and an owned `Id`.

<div class="ref-item" id="jsonrpc-IdView-is_null" data-of="jsonrpc.IdView"><a class="ref-name" href="#jsonrpc-IdView-is_null">jsonrpc.IdView.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L121" target="_blank" rel="noopener" title="jsonrpc.IdView.is_null on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.IdView.is_null(v: IdView) -> bool
```

Reports whether `v` is `IdView.Null`.

<div class="ref-item" id="jsonrpc-IdView-to_id" data-of="jsonrpc.IdView"><a class="ref-name" href="#jsonrpc-IdView-to_id">jsonrpc.IdView.to_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L128" target="_blank" rel="noopener" title="jsonrpc.IdView.to_id on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub fn jsonrpc.IdView.to_id(v: IdView) -> Id fails { Error }
```

Converts a borrowed `IdView` into an owned `Id`.

Zero heap allocations for `Int`, `Null`, and unescaped strings up to 23 bytes.

</div>

<div class="ref-item" id="jsonrpc-Incoming"><a class="ref-name" href="#jsonrpc-Incoming">jsonrpc.Incoming</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L461" target="_blank" rel="noopener" title="jsonrpc.Incoming on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub enum jsonrpc.Incoming { Single { item: IncomingItem }, Batch { items: std.Vec<IncomingItem> } }
```

Owned server-side representation of one decoded JSON-RPC 2.0 payload (single or batch).

<div class="ref-item" id="jsonrpc-IncomingItem"><a class="ref-name" href="#jsonrpc-IncomingItem">jsonrpc.IncomingItem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L453" target="_blank" rel="noopener" title="jsonrpc.IncomingItem on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub enum jsonrpc.IncomingItem { Request { request: Request }, Notification { notification: Notification }, Invalid { id: Id, error: RpcError } }
```

One element of an incoming server payload (single or batch).

<div class="ref-item" id="jsonrpc-IncomingViewItem"><a class="ref-name" href="#jsonrpc-IncomingViewItem">jsonrpc.IncomingViewItem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L577" target="_blank" rel="noopener" title="jsonrpc.IncomingViewItem on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub enum jsonrpc.IncomingViewItem { Call { call: RequestView }, Invalid { id: IdView, code: i32 } }
```

One element yielded by zero-allocation incoming payload parsing.

<div class="ref-item" id="jsonrpc-Message"><a class="ref-name" href="#jsonrpc-Message">jsonrpc.Message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L445" target="_blank" rel="noopener" title="jsonrpc.Message on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub enum jsonrpc.Message { Request { request: Request }, Notification { notification: Notification }, Response { response: Response } }
```

Unified bidirectional JSON-RPC 2.0 message (for peers such as LSP servers/clients).

<div class="ref-item" id="jsonrpc-Outcome"><a class="ref-name" href="#jsonrpc-Outcome">jsonrpc.Outcome</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L373" target="_blank" rel="noopener" title="jsonrpc.Outcome on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub enum jsonrpc.Outcome { Result { raw: str }, Error { error: RpcError } }
```

Outcome carried by a JSON-RPC 2.0 Response: mutually exclusive `result` or `error`.

<div class="ref-item" id="jsonrpc-ResponsePacket"><a class="ref-name" href="#jsonrpc-ResponsePacket">jsonrpc.ResponsePacket</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L468" target="_blank" rel="noopener" title="jsonrpc.ResponsePacket on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub enum jsonrpc.ResponsePacket { Single { response: Response }, Batch { responses: std.Vec<Response> } }
```

Owned client-side representation of one decoded JSON-RPC 2.0 response payload (single or batch).


## Functions

<div class="ref-item" id="jsonrpc-encode_error_into"><a class="ref-name" href="#jsonrpc-encode_error_into">jsonrpc.encode_error_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L514" target="_blank" rel="noopener" title="jsonrpc.encode_error_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_error_into(id: Id, err: RpcError, mut out: std.bytes.Bytes)
```

Appends an error JSON-RPC 2.0 Response into `out`.

<div class="ref-item" id="jsonrpc-encode_error_view_into"><a class="ref-name" href="#jsonrpc-encode_error_view_into">jsonrpc.encode_error_view_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L521" target="_blank" rel="noopener" title="jsonrpc.encode_error_view_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_error_view_into(id: IdView, err: RpcError, mut out: std.bytes.Bytes)
```

Appends an error JSON-RPC 2.0 Response using a borrowed `IdView` directly into `out`.

<div class="ref-item" id="jsonrpc-encode_id_into"><a class="ref-name" href="#jsonrpc-encode_id_into">jsonrpc.encode_id_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L165" target="_blank" rel="noopener" title="jsonrpc.encode_id_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_id_into(id: Id, mut out: std.bytes.Bytes)
```

Appends a JSON-RPC 2.0 `Id` as JSON into `out`.

<div class="ref-item" id="jsonrpc-encode_id_view_into"><a class="ref-name" href="#jsonrpc-encode_id_view_into">jsonrpc.encode_id_view_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L175" target="_blank" rel="noopener" title="jsonrpc.encode_id_view_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_id_view_into(id: IdView, mut out: std.bytes.Bytes)
```

Appends a borrowed `IdView` as JSON into `out` with zero escape scanning or allocations.

<div class="ref-item" id="jsonrpc-encode_message"><a class="ref-name" href="#jsonrpc-encode_message">jsonrpc.encode_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L552" target="_blank" rel="noopener" title="jsonrpc.encode_message on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_message(msg: Message) -> str fails { Error }
```

Encodes a bidirectional `Message` as a compact JSON string with exact pre-sized capacity.

<div class="ref-item" id="jsonrpc-encode_message_into"><a class="ref-name" href="#jsonrpc-encode_message_into">jsonrpc.encode_message_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L543" target="_blank" rel="noopener" title="jsonrpc.encode_message_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_message_into(msg: Message, mut out: std.bytes.Bytes) fails { Error }
```

Appends a bidirectional `Message` as compact JSON into `out`.

<div class="ref-item" id="jsonrpc-encode_notification"><a class="ref-name" href="#jsonrpc-encode_notification">jsonrpc.encode_notification</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L336" target="_blank" rel="noopener" title="jsonrpc.encode_notification on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_notification(note: Notification) -> str fails { Error }
```

Encodes an owned `Notification` as a compact JSON string with exact pre-sized capacity.

<div class="ref-item" id="jsonrpc-encode_notification_into"><a class="ref-name" href="#jsonrpc-encode_notification_into">jsonrpc.encode_notification_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L331" target="_blank" rel="noopener" title="jsonrpc.encode_notification_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_notification_into(note: Notification, mut out: std.bytes.Bytes) fails { Error }
```

Appends an owned `Notification` as compact JSON into `out`.

<div class="ref-item" id="jsonrpc-encode_notification_no_params_into"><a class="ref-name" href="#jsonrpc-encode_notification_no_params_into">jsonrpc.encode_notification_no_params_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L282" target="_blank" rel="noopener" title="jsonrpc.encode_notification_no_params_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_notification_no_params_into(method: str, mut out: std.bytes.Bytes)
```

Appends a JSON-RPC 2.0 Notification with no `params` into `out`.

<div class="ref-item" id="jsonrpc-encode_notification_raw_into"><a class="ref-name" href="#jsonrpc-encode_notification_raw_into">jsonrpc.encode_notification_raw_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L312" target="_blank" rel="noopener" title="jsonrpc.encode_notification_raw_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_notification_raw_into(method: str, params_json: Option<str>, mut out: std.bytes.Bytes) fails { Error }
```

Appends a JSON-RPC 2.0 Notification with optional validated raw JSON `params` into `out`.

<div class="ref-item" id="jsonrpc-encode_notification_typed_into"><a class="ref-name" href="#jsonrpc-encode_notification_typed_into">jsonrpc.encode_notification_typed_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L289" target="_blank" rel="noopener" title="jsonrpc.encode_notification_typed_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_notification_typed_into<P: std.Json>(method: str, params: P, mut out: std.bytes.Bytes) fails { Error }
```

Appends a JSON-RPC 2.0 Notification with typed `params: P` into `out`.

<div class="ref-item" id="jsonrpc-encode_request"><a class="ref-name" href="#jsonrpc-encode_request">jsonrpc.encode_request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L274" target="_blank" rel="noopener" title="jsonrpc.encode_request on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_request(req: Request) -> str fails { Error }
```

Encodes an owned `Request` as a compact JSON string with exact pre-sized capacity.

<div class="ref-item" id="jsonrpc-encode_request_into"><a class="ref-name" href="#jsonrpc-encode_request_into">jsonrpc.encode_request_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L269" target="_blank" rel="noopener" title="jsonrpc.encode_request_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_request_into(req: Request, mut out: std.bytes.Bytes) fails { Error }
```

Appends an owned `Request` as compact JSON into `out`.

<div class="ref-item" id="jsonrpc-encode_request_no_params_into"><a class="ref-name" href="#jsonrpc-encode_request_no_params_into">jsonrpc.encode_request_no_params_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L215" target="_blank" rel="noopener" title="jsonrpc.encode_request_no_params_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_request_no_params_into(id: Id, method: str, mut out: std.bytes.Bytes)
```

Appends a JSON-RPC 2.0 Request with no `params` into `out`.

<div class="ref-item" id="jsonrpc-encode_request_raw_into"><a class="ref-name" href="#jsonrpc-encode_request_raw_into">jsonrpc.encode_request_raw_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L249" target="_blank" rel="noopener" title="jsonrpc.encode_request_raw_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_request_raw_into(id: Id, method: str, params_json: Option<str>, mut out: std.bytes.Bytes) fails { Error }
```

Appends a JSON-RPC 2.0 Request with optional validated raw JSON `params` into `out`.

<div class="ref-item" id="jsonrpc-encode_request_typed_into"><a class="ref-name" href="#jsonrpc-encode_request_typed_into">jsonrpc.encode_request_typed_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L225" target="_blank" rel="noopener" title="jsonrpc.encode_request_typed_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_request_typed_into<P: std.Json>(id: Id, method: str, params: P, mut out: std.bytes.Bytes) fails { Error }
```

Appends a JSON-RPC 2.0 Request with typed `params: P` into `out`.

Validates that `params` encodes as a JSON array or object (Section 4.2); rolls `out` back to
its starting length on failure.

<div class="ref-item" id="jsonrpc-encode_response"><a class="ref-name" href="#jsonrpc-encode_response">jsonrpc.encode_response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L536" target="_blank" rel="noopener" title="jsonrpc.encode_response on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_response(resp: Response) -> str fails { Error }
```

Encodes an owned `Response` as a compact JSON string with exact pre-sized capacity.

<div class="ref-item" id="jsonrpc-encode_response_batch_into"><a class="ref-name" href="#jsonrpc-encode_response_batch_into">jsonrpc.encode_response_batch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L561" target="_blank" rel="noopener" title="jsonrpc.encode_response_batch_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_response_batch_into(responses: [Response], mut out: std.bytes.Bytes) fails { Error }
```

Appends a non-empty batch of owned `Response` values as a JSON array into `out`.

<div class="ref-item" id="jsonrpc-encode_response_into"><a class="ref-name" href="#jsonrpc-encode_response_into">jsonrpc.encode_response_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L528" target="_blank" rel="noopener" title="jsonrpc.encode_response_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_response_into(resp: Response, mut out: std.bytes.Bytes) fails { Error }
```

Appends an owned `Response` as compact JSON into `out`.

<div class="ref-item" id="jsonrpc-encode_result_into"><a class="ref-name" href="#jsonrpc-encode_result_into">jsonrpc.encode_result_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L491" target="_blank" rel="noopener" title="jsonrpc.encode_result_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_result_into<R: std.Json>(id: Id, result: R, mut out: std.bytes.Bytes)
```

Appends a successful JSON-RPC 2.0 Response carrying typed `result: R` directly into `out`.

<div class="ref-item" id="jsonrpc-encode_result_null_into"><a class="ref-name" href="#jsonrpc-encode_result_null_into">jsonrpc.encode_result_null_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L499" target="_blank" rel="noopener" title="jsonrpc.encode_result_null_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_result_null_into(id: Id, mut out: std.bytes.Bytes)
```

Appends a successful JSON-RPC 2.0 Response carrying `result: null` into `out`.

<div class="ref-item" id="jsonrpc-encode_result_raw_into"><a class="ref-name" href="#jsonrpc-encode_result_raw_into">jsonrpc.encode_result_raw_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L506" target="_blank" rel="noopener" title="jsonrpc.encode_result_raw_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_result_raw_into(id: Id, result_json: str, mut out: std.bytes.Bytes) fails { Error }
```

Appends a successful JSON-RPC 2.0 Response carrying validated raw JSON `result_json` into `out`.

<div class="ref-item" id="jsonrpc-encode_rpc_error_object_into"><a class="ref-name" href="#jsonrpc-encode_rpc_error_object_into">jsonrpc.encode_rpc_error_object_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L188" target="_blank" rel="noopener" title="jsonrpc.encode_rpc_error_object_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.encode_rpc_error_object_into(err: RpcError, mut out: std.bytes.Bytes)
```

Appends a JSON-RPC 2.0 `RpcError` object (`{"code":...,"message":...[,"data":...]}`) into `out`.

<div class="ref-item" id="jsonrpc-parse_id"><a class="ref-name" href="#jsonrpc-parse_id">jsonrpc.parse_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L1313" target="_blank" rel="noopener" title="jsonrpc.parse_id on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.parse_id(text: str) -> Id fails { Error }
```

Parses one standalone JSON-RPC 2.0 `Id` from a JSON string slice.

<div class="ref-item" id="jsonrpc-parse_id_bytes"><a class="ref-name" href="#jsonrpc-parse_id_bytes">jsonrpc.parse_id_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L1292" target="_blank" rel="noopener" title="jsonrpc.parse_id_bytes on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.parse_id_bytes(bytes: [u8]) -> Id fails { Error }
```

Parses one standalone JSON-RPC 2.0 `Id` from raw UTF-8 JSON bytes.

<div class="ref-item" id="jsonrpc-parse_incoming"><a class="ref-name" href="#jsonrpc-parse_incoming">jsonrpc.parse_incoming</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L947" target="_blank" rel="noopener" title="jsonrpc.parse_incoming on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.parse_incoming(text: str) -> Incoming fails { Error }
```

Parses an owned incoming JSON-RPC 2.0 server payload (single or batch) from UTF-8 text.

<div class="ref-item" id="jsonrpc-parse_incoming_bytes"><a class="ref-name" href="#jsonrpc-parse_incoming_bytes">jsonrpc.parse_incoming_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L952" target="_blank" rel="noopener" title="jsonrpc.parse_incoming_bytes on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.parse_incoming_bytes(bytes: [u8]) -> Incoming fails { Error }
```

Parses an owned incoming JSON-RPC 2.0 server payload (single or batch) from raw bytes.

<div class="ref-item" id="jsonrpc-parse_incoming_bytes_with"><a class="ref-name" href="#jsonrpc-parse_incoming_bytes_with">jsonrpc.parse_incoming_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L957" target="_blank" rel="noopener" title="jsonrpc.parse_incoming_bytes_with on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.parse_incoming_bytes_with(bytes: [u8], options: Options) -> Incoming fails { Error }
```

Parses an owned incoming JSON-RPC 2.0 server payload with explicit `options`.

<div class="ref-item" id="jsonrpc-parse_message"><a class="ref-name" href="#jsonrpc-parse_message">jsonrpc.parse_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L1094" target="_blank" rel="noopener" title="jsonrpc.parse_message on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.parse_message(text: str) -> Message fails { Error }
```

Parses one bidirectional JSON-RPC 2.0 `Message` (`Request`, `Notification`, or `Response`).

Designed for peers such as LSP servers/clients that both send and receive requests on one stream.

<div class="ref-item" id="jsonrpc-parse_message_bytes"><a class="ref-name" href="#jsonrpc-parse_message_bytes">jsonrpc.parse_message_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L1099" target="_blank" rel="noopener" title="jsonrpc.parse_message_bytes on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.parse_message_bytes(bytes: [u8]) -> Message fails { Error }
```

Parses one bidirectional JSON-RPC 2.0 `Message` from raw bytes.

<div class="ref-item" id="jsonrpc-parse_message_bytes_with"><a class="ref-name" href="#jsonrpc-parse_message_bytes_with">jsonrpc.parse_message_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L1275" target="_blank" rel="noopener" title="jsonrpc.parse_message_bytes_with on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.parse_message_bytes_with(bytes: [u8], options: Options) -> Message fails { Error }
```

Parses one bidirectional JSON-RPC 2.0 `Message` from raw bytes with explicit `options`.

<div class="ref-item" id="jsonrpc-parse_request_view"><a class="ref-name" href="#jsonrpc-parse_request_view">jsonrpc.parse_request_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L923" target="_blank" rel="noopener" title="jsonrpc.parse_request_view on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.parse_request_view(src: [u8]) -> RequestView from { src } fails { Error }
```

Zero-allocation parser for a single incoming JSON-RPC 2.0 request or notification object.

<div class="ref-item" id="jsonrpc-parse_request_view_with"><a class="ref-name" href="#jsonrpc-parse_request_view_with">jsonrpc.parse_request_view_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L928" target="_blank" rel="noopener" title="jsonrpc.parse_request_view_with on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.parse_request_view_with(src: [u8], options: Options) -> RequestView from { src } fails { Error }
```

Zero-allocation parser for a single incoming JSON-RPC 2.0 request or notification with `options`.

<div class="ref-item" id="jsonrpc-parse_response"><a class="ref-name" href="#jsonrpc-parse_response">jsonrpc.parse_response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L1036" target="_blank" rel="noopener" title="jsonrpc.parse_response on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.parse_response(text: str) -> Response fails { Error }
```

Parses a single owned `Response` from UTF-8 JSON text.

<div class="ref-item" id="jsonrpc-parse_response_bytes"><a class="ref-name" href="#jsonrpc-parse_response_bytes">jsonrpc.parse_response_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L1041" target="_blank" rel="noopener" title="jsonrpc.parse_response_bytes on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.parse_response_bytes(bytes: [u8]) -> Response fails { Error }
```

Parses a single owned `Response` from raw JSON bytes.

<div class="ref-item" id="jsonrpc-parse_response_packet"><a class="ref-name" href="#jsonrpc-parse_response_packet">jsonrpc.parse_response_packet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L1047" target="_blank" rel="noopener" title="jsonrpc.parse_response_packet on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.parse_response_packet(text: str) -> ResponsePacket fails { Error }
```

Parses a single or batched owned `ResponsePacket` from UTF-8 JSON text.

<div class="ref-item" id="jsonrpc-parse_response_packet_bytes"><a class="ref-name" href="#jsonrpc-parse_response_packet_bytes">jsonrpc.parse_response_packet_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L1052" target="_blank" rel="noopener" title="jsonrpc.parse_response_packet_bytes on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.parse_response_packet_bytes(bytes: [u8]) -> ResponsePacket fails { Error }
```

Parses a single or batched owned `ResponsePacket` from raw JSON bytes.

<div class="ref-item" id="jsonrpc-parse_response_packet_bytes_with"><a class="ref-name" href="#jsonrpc-parse_response_packet_bytes_with">jsonrpc.parse_response_packet_bytes_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L1057" target="_blank" rel="noopener" title="jsonrpc.parse_response_packet_bytes_with on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.parse_response_packet_bytes_with(bytes: [u8], options: Options) -> ResponsePacket fails { Error }
```

Parses a single or batched owned `ResponsePacket` with explicit `options`.

<div class="ref-item" id="jsonrpc-parse_response_view"><a class="ref-name" href="#jsonrpc-parse_response_view">jsonrpc.parse_response_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L1021" target="_blank" rel="noopener" title="jsonrpc.parse_response_view on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.parse_response_view(src: [u8]) -> ResponseView from { src } fails { Error }
```

Zero-allocation parser for a single JSON-RPC 2.0 response object.

<div class="ref-item" id="jsonrpc-parse_response_view_with"><a class="ref-name" href="#jsonrpc-parse_response_view_with">jsonrpc.parse_response_view_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L1026" target="_blank" rel="noopener" title="jsonrpc.parse_response_view_with on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.parse_response_view_with(src: [u8], options: Options) -> ResponseView from { src } fails { Error }
```

Zero-allocation parser for a single JSON-RPC 2.0 response object with `options`.

<div class="ref-item" id="jsonrpc-validate_json_value_bytes"><a class="ref-name" href="#jsonrpc-validate_json_value_bytes">jsonrpc.validate_json_value_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L303" target="_blank" rel="noopener" title="jsonrpc.validate_json_value_bytes on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.validate_json_value_bytes(bytes: [u8]) fails { Error }
```

Validates that `bytes` contains exactly one well-formed RFC 8259 UTF-8 JSON value.

<div class="ref-item" id="jsonrpc-validate_params_bytes"><a class="ref-name" href="#jsonrpc-validate_params_bytes">jsonrpc.validate_params_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L319" target="_blank" rel="noopener" title="jsonrpc.validate_params_bytes on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub fn jsonrpc.validate_params_bytes(bytes: [u8]) fails { Error }
```

Validates that `bytes` contains exactly one JSON Array or Object (JSON-RPC 2.0 Section 4.2 `params`).

<div class="ref-item" id="jsonrpc-write_json_value_into"><a class="ref-name" href="#jsonrpc-write_json_value_into">jsonrpc.write_json_value_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood#L25" target="_blank" rel="noopener" title="jsonrpc.write_json_value_into on GitHub">pkg/jsonrpc/encode.blood ↗</a></div>

```blood sig
pub fn jsonrpc.write_json_value_into<T: std.Json>(value: T, mut out: std.bytes.Bytes)
```

Appends `value: T` encoded via `std.Json` directly into `out` without allocating an
intermediate `str`.

Uses a tiny 64-byte stack scratch for small scalar types (`size_of::<T>() <= 16`), a single-pass
direct write into `out`'s existing spare capacity for larger types when `out` has room, and
falls back to exact-size two-pass encoding when `out` must grow.


## Constants

<div class="ref-item" id="jsonrpc-DEFAULT_MAX_BATCH_LEN"><a class="ref-name" href="#jsonrpc-DEFAULT_MAX_BATCH_LEN">jsonrpc.DEFAULT_MAX_BATCH_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L27" target="_blank" rel="noopener" title="jsonrpc.DEFAULT_MAX_BATCH_LEN on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub const jsonrpc.DEFAULT_MAX_BATCH_LEN: u64
```

Default maximum number of elements accepted in a single JSON-RPC 2.0 batch.

<div class="ref-item" id="jsonrpc-DEFAULT_MAX_PAYLOAD_BYTES"><a class="ref-name" href="#jsonrpc-DEFAULT_MAX_PAYLOAD_BYTES">jsonrpc.DEFAULT_MAX_PAYLOAD_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L24" target="_blank" rel="noopener" title="jsonrpc.DEFAULT_MAX_PAYLOAD_BYTES on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub const jsonrpc.DEFAULT_MAX_PAYLOAD_BYTES: u64
```

Default maximum serialized payload size accepted by decoders (16 MiB).

<div class="ref-item" id="jsonrpc-DEFAULT_MAX_PENDING"><a class="ref-name" href="#jsonrpc-DEFAULT_MAX_PENDING">jsonrpc.DEFAULT_MAX_PENDING</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L30" target="_blank" rel="noopener" title="jsonrpc.DEFAULT_MAX_PENDING on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub const jsonrpc.DEFAULT_MAX_PENDING: u64
```

Default maximum number of simultaneous in-flight requests tracked by `Client`.

<div class="ref-item" id="jsonrpc-ERR_INTERNAL_ERROR"><a class="ref-name" href="#jsonrpc-ERR_INTERNAL_ERROR">jsonrpc.ERR_INTERNAL_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L17" target="_blank" rel="noopener" title="jsonrpc.ERR_INTERNAL_ERROR on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub const jsonrpc.ERR_INTERNAL_ERROR: i32
```

<div class="ref-item" id="jsonrpc-ERR_INVALID_PARAMS"><a class="ref-name" href="#jsonrpc-ERR_INVALID_PARAMS">jsonrpc.ERR_INVALID_PARAMS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L16" target="_blank" rel="noopener" title="jsonrpc.ERR_INVALID_PARAMS on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub const jsonrpc.ERR_INVALID_PARAMS: i32
```

<div class="ref-item" id="jsonrpc-ERR_INVALID_REQUEST"><a class="ref-name" href="#jsonrpc-ERR_INVALID_REQUEST">jsonrpc.ERR_INVALID_REQUEST</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L14" target="_blank" rel="noopener" title="jsonrpc.ERR_INVALID_REQUEST on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub const jsonrpc.ERR_INVALID_REQUEST: i32
```

<div class="ref-item" id="jsonrpc-ERR_METHOD_NOT_FOUND"><a class="ref-name" href="#jsonrpc-ERR_METHOD_NOT_FOUND">jsonrpc.ERR_METHOD_NOT_FOUND</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L15" target="_blank" rel="noopener" title="jsonrpc.ERR_METHOD_NOT_FOUND on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub const jsonrpc.ERR_METHOD_NOT_FOUND: i32
```

<div class="ref-item" id="jsonrpc-ERR_PARSE_ERROR"><a class="ref-name" href="#jsonrpc-ERR_PARSE_ERROR">jsonrpc.ERR_PARSE_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L13" target="_blank" rel="noopener" title="jsonrpc.ERR_PARSE_ERROR on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub const jsonrpc.ERR_PARSE_ERROR: i32
```

Standard JSON-RPC 2.0 error codes (Section 5.1).

<div class="ref-item" id="jsonrpc-ERR_SERVER_ERROR_MAX"><a class="ref-name" href="#jsonrpc-ERR_SERVER_ERROR_MAX">jsonrpc.ERR_SERVER_ERROR_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L21" target="_blank" rel="noopener" title="jsonrpc.ERR_SERVER_ERROR_MAX on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub const jsonrpc.ERR_SERVER_ERROR_MAX: i32
```

<div class="ref-item" id="jsonrpc-ERR_SERVER_ERROR_MIN"><a class="ref-name" href="#jsonrpc-ERR_SERVER_ERROR_MIN">jsonrpc.ERR_SERVER_ERROR_MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L20" target="_blank" rel="noopener" title="jsonrpc.ERR_SERVER_ERROR_MIN on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub const jsonrpc.ERR_SERVER_ERROR_MIN: i32
```

Inclusive bounds of implementation-defined server error codes (Section 5.1).

<div class="ref-item" id="jsonrpc-MAX_SAFE_PAYLOAD_BYTES"><a class="ref-name" href="#jsonrpc-MAX_SAFE_PAYLOAD_BYTES">jsonrpc.MAX_SAFE_PAYLOAD_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood#L20" target="_blank" rel="noopener" title="jsonrpc.MAX_SAFE_PAYLOAD_BYTES on GitHub">pkg/jsonrpc/parse.blood ↗</a></div>

```blood sig
pub const jsonrpc.MAX_SAFE_PAYLOAD_BYTES: u64
```

Hard cap on single payload byte length (`2 GiB - 1`) so compact 8-byte `ByteSpan` offsets never overflow.

<div class="ref-item" id="jsonrpc-VERSION"><a class="ref-name" href="#jsonrpc-VERSION">jsonrpc.VERSION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood#L10" target="_blank" rel="noopener" title="jsonrpc.VERSION on GitHub">pkg/jsonrpc/types.blood ↗</a></div>

```blood sig
pub const jsonrpc.VERSION: str
```

Required JSON-RPC 2.0 protocol version string.


## Trait implementations

<p class="ref-impls"><code id="jsonrpc-Client-Eq_for_Config">std.Eq for jsonrpc.Client.Config</code> <code id="jsonrpc-Client-Show_for_Config">std.Show for jsonrpc.Client.Config</code> <code id="jsonrpc-Eq_for_ByteSpan">std.Eq for jsonrpc.ByteSpan</code> <code id="jsonrpc-Eq_for_Error">std.Eq for jsonrpc.Error</code> <code id="jsonrpc-Eq_for_ErrorKind">std.Eq for jsonrpc.ErrorKind</code> <code id="jsonrpc-Eq_for_Id">std.Eq for jsonrpc.Id</code> <code id="jsonrpc-Eq_for_IdSpan">std.Eq for jsonrpc.IdSpan</code> <code id="jsonrpc-Eq_for_IdView">std.Eq for jsonrpc.IdView</code> <code id="jsonrpc-Eq_for_Incoming">std.Eq for jsonrpc.Incoming</code> <code id="jsonrpc-Eq_for_IncomingItem">std.Eq for jsonrpc.IncomingItem</code> <code id="jsonrpc-Eq_for_KeyKind">std.Eq for jsonrpc.KeyKind</code> <code id="jsonrpc-Eq_for_Message">std.Eq for jsonrpc.Message</code> <code id="jsonrpc-Eq_for_Notification">std.Eq for jsonrpc.Notification</code> <code id="jsonrpc-Eq_for_Options">std.Eq for jsonrpc.Options</code> <code id="jsonrpc-Eq_for_Outcome">std.Eq for jsonrpc.Outcome</code> <code id="jsonrpc-Eq_for_ParseFail">std.Eq for jsonrpc.ParseFail</code> <code id="jsonrpc-Eq_for_ParseFailKind">std.Eq for jsonrpc.ParseFailKind</code> <code id="jsonrpc-Eq_for_Request">std.Eq for jsonrpc.Request</code> <code id="jsonrpc-Eq_for_Response">std.Eq for jsonrpc.Response</code> <code id="jsonrpc-Eq_for_ResponsePacket">std.Eq for jsonrpc.ResponsePacket</code> <code id="jsonrpc-Eq_for_RpcError">std.Eq for jsonrpc.RpcError</code> <code id="jsonrpc-Hash_for_Id">std.Hash for jsonrpc.Id</code> <code id="jsonrpc-Json_for_Id">std.Json for jsonrpc.Id</code> <code id="jsonrpc-Json_for_RpcError">std.Json for jsonrpc.RpcError</code> <code id="jsonrpc-Server-Eq_for_Config">std.Eq for jsonrpc.Server.Config</code> <code id="jsonrpc-Server-Show_for_Config">std.Show for jsonrpc.Server.Config</code> <code id="jsonrpc-Show_for_Error">std.Show for jsonrpc.Error</code> <code id="jsonrpc-Show_for_ErrorKind">std.Show for jsonrpc.ErrorKind</code> <code id="jsonrpc-Show_for_Id">std.Show for jsonrpc.Id</code> <code id="jsonrpc-Show_for_Incoming">std.Show for jsonrpc.Incoming</code> <code id="jsonrpc-Show_for_IncomingItem">std.Show for jsonrpc.IncomingItem</code> <code id="jsonrpc-Show_for_Message">std.Show for jsonrpc.Message</code> <code id="jsonrpc-Show_for_Notification">std.Show for jsonrpc.Notification</code> <code id="jsonrpc-Show_for_Options">std.Show for jsonrpc.Options</code> <code id="jsonrpc-Show_for_Outcome">std.Show for jsonrpc.Outcome</code> <code id="jsonrpc-Show_for_Request">std.Show for jsonrpc.Request</code> <code id="jsonrpc-Show_for_Response">std.Show for jsonrpc.Response</code> <code id="jsonrpc-Show_for_ResponsePacket">std.Show for jsonrpc.ResponsePacket</code> <code id="jsonrpc-Show_for_RpcError">std.Show for jsonrpc.RpcError</code></p>


## Files

| File | Items |
|---|---|
| [pkg/jsonrpc/client.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/client.blood) | 38 |
| [pkg/jsonrpc/encode.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/encode.blood) | 24 |
| [pkg/jsonrpc/parse.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/parse.blood) | 20 |
| [pkg/jsonrpc/server.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/server.blood) | 24 |
| [pkg/jsonrpc/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/jsonrpc/types.blood) | 77 |
