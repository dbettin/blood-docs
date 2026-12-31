---
title: grpc
description: GRPC clients and servers. 294 public items.
---

```sh
blood pkg add grpc
```

This page has the README from [pkg/grpc](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/grpc) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

> [!WARNING]
> **Blood TLS is early pre-alpha and unaudited. Do not use it in production.** APIs will change.
>
> `grpc` uses TLS 1.3 via `pkg/http`, `pkg/tls/io`, and [Blood's TLS 1.3 implementation](pkg-tls) when configured with TLS. See the [security policy](https://github.com/anomalyco/blood/blob/v0.0.29/.github/SECURITY.md).

`grpc` implements gRPC over HTTP/2 (`http.H2Socket`) in pure Blood: h2c opt-in or TLS 1.3 ALPN `h2`, wire protocol, metadata, status, framing, gzip/deflate/zstd compression, deadlines, `Channel`, `ServerConnection`, typed helpers, generated services and affine `Receiver` combinators. `caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler]`; deps `http`, `proto`, `tls`. The app owns sockets, TLS identities and the accept loop.

## Quickstart

`bproto --grpc` writes a `.grpc.blood` sidecar beside each `.pb.blood`. From the repo root:

```sh
blood build bproto.main -o target/bproto
target/bproto generate --grpc --proto-path schema --out src/generated v1/service.proto
target/bproto check --grpc --proto-path schema --out src/generated v1/service.proto
```

Operands are relative to `--proto-path`; `--out` gets deterministic `.pb.blood`, `.grpc.blood` and `bproto.manifest`. See [`apps/bproto/README.md`](https://github.com/anomalyco/blood/blob/v0.0.29/apps/bproto/README.md) for CLI, safety and exit codes.

**Deps.** Generated messages use `proto`; service sidecars use `grpc`, `proto`, and `tls`; methods carry `needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls }`. Run `blood pkg add proto`, then `blood pkg add tls` (it changes nothing at first and prints the `Dep` line it needs) and paste that `Dep` into `deps` in `package.blood`. Next run `blood pkg add grpc`, which changes nothing at first and prints its `Dep` and transitive `Grant` lines. Paste those into `deps` and `grants` in `package.blood` (in a workspace, `grants` go in `workspace.blood`), omitting any `Grant` whose last `via` name is a direct dep such as `tls` (direct deps cannot have a `Grant`), then run `blood pkg lock`. Packages in this repository use `Dep { name: "grpc", caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }`, `Dep { name: "proto", caps: [] }`, and `Dep { name: "tls", caps: [.Fs] }`. A package that sets its own `caps` needs those six there too. Add `http` and `tls.io` (pure Blood, no `allow_ffi: true`) only when wiring sockets/TLS; `ffi: Ffi {}` is only for native FFI. `bproto` is the generator, not a runtime dependency.

## Typed client

Open one reusable `Channel`, wrap it in the generated client, close when done; loopback/private addresses need `.with_private_ips()`:

```blood show
let cfg = grpc.ChannelConfig.cleartext("127.0.0.1", port)?
    .with_private_ips().with_default_timeout_ms(5_000)
let channel = grpc.Channel.open(move cfg)?
let client = buildlog.v1.BuildLogClient.new(move channel)
defer buildlog.v1.BuildLogClient.close(move client)
```

Functions using these calls declare the named services; the app wires host layers with `provide`.

**Unary.** `<method>` returns reply; `<method>_with` takes `CallOptions`; `_reply`/`_reply_with` return `grpc.TypedUnary<T>` (`value`, `headers`, `trailers`). Exactly one response message; zero/multiple fail `Internal`; decode failure maps to `Internal("invalid response message")`; server/transport statuses propagate unchanged.

**Server streaming/receivers.** Handles support manual `recv`, `headers`, `trailers`, `close(mut client)` and consuming `.receiver()` -> `grpc.Receiver<T, Decoder>` / `.receiver_with(decoder)`. `Receiver` is affine, not linear; methods take `mut ch` (read-only `ch` for `headers`/`trailers`) because Blood structs cannot hold mutable borrows and one single-owner `Channel` multiplexes sibling calls. Every channel-taking method checks the nonce first: mismatched `recv` fails `FailedPrecondition("receiver belongs to a different channel")` with no sticky failure/consumed data; `cancel`/`close` no-op; `headers`/`trailers` return `.None`/empty metadata.

Combinators `for_each`, `for_each_if`, `fold`, `find` take the channel, declare `fails { Status, E, ReceiverMismatch }`, and release the call once on every exit path after matching. Mismatch fails `ReceiverMismatch` before pull/callback, returning raw `call` and remaining `limit` (`TakeLimit`; `limit.remaining()` -> `Option<u64>`) untouched; catch `grpc.ReceiverMismatch { call, limit }`, then release with `grpc.Channel.release(mut owning_channel, call)` or rebuild with `grpc.Receiver.recover<T, D>(grpc.ReceiverMismatch { call, limit }, fresh_decoder)` (old decoder gone, sticky cache empty).

`Receiver.close(mut ch)`/`close_checked(mut ch)` are non-consuming. Matching open receiver: release call once, mark closed; active call cancelled with `RST_STREAM(CANCEL)`; completed call releases idempotently (second close no-op; early response with pending request DATA sends `RST_STREAM(NO_ERROR)`). After close: `recv` fails `FailedPrecondition("receiver already closed")`, `cancel`/repeated close no-op, `headers`/`trailers` `.None`/empty. Different channel: `close` leaves both untouched; `close_checked` fails `FailedPrecondition("receiver belongs to a different channel")` and leaves receiver usable. Handles/receivers share the channel call entry, so repeated handle close is idempotent once gone and cancels only an active call. Raw pattern: `defer receiver.close(mut ch)`. Receiver methods live in [`consume.blood`](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood); first failure is sticky, `cancel` on the owning channel leaves the receiver alive so later `recv` observes `Status.cancelled("client cancelled")`, `take(n)` never pulls past `n` (`take(0)` never pulls), and a limit stop returns `.None` without claiming final status.

**Client streaming/bidi.** Handles have typed `send`, `finish`, `cancel`, `recv` (client-streaming `recv`/`recv_reply` enforce one reply) and consuming `.receiver()` returning the same affine `Receiver`; convert only after send/finish and never mix with handle `recv`. Handles take `mut client`. `Channel` exposes raw `open_call` (`RequestState.Open`/`.HalfClosed`), `send`, `send_last`, `half_close`, `recv`, `headers`, `trailers`, `cancel`, `release`, `server_stream`, `client_stream`, `bidi_stream`; a private nonce rejects another/stale channel (`FailedPrecondition` on send/half-close/recv; no-op cancel/release; `None`/empty metadata).

## Server handlers and lifecycle

Implement generated `<Service>Server`; pass generated `<Service>Dispatcher` to `grpc.ServerConnection` (trait in [`buildlog.grpc.blood`](https://github.com/anomalyco/blood/blob/v0.0.29/apps/bproto/tests/generated/buildlog/v1/buildlog.grpc.blood)).

- **Shapes.** Unary/server-streaming hooks wait for clean half-close and exactly one request message (zero/multiple fail `InvalidArgument`). Client streaming calls `_open` on headers, `_message` per decoded message, `_end` at half-close (zero valid); bidi calls `_open`, `_message` per frame with immediate replies flushed before half-close, `_end` at half-close. Unknown paths fail `Unimplemented`; malformed requests fail `InvalidArgument`; handler `grpc.Status` propagates verbatim, including after a streamed prefix.
- **Pending.** `.None` from a unary/client-streaming end hook, or a streaming hook returning without `ctx.finish(...)`, leaves the call pending: dispatcher keeps a `*Pending` entry, sends no final status, and services until deadline, reset/cancel, protocol error or connection loss. No buffered request messages; per-call state lives in your service keyed by `ctx.id()`.
- **Close hook.** `rpc_<method>_close(ctx, end)` gets `ServerEnd.Finished` (server finish), `Failed` (decode/cardinality/handler), or `Cancelled { cause }` (`CancelCause.Reset { code }`, `DeadlineExceeded`, `ConnectionClosed`, `ProtocolError`). Clean per-call state on every path, including normal finish and malformed message. Cancel is notified at most once even on repeated resets/malformed frames. Explicit `conn.close()` disconnects live calls with `CancelCause.ConnectionClosed` before closing the socket (hooks run once); closing after peer disconnect does not notify twice.
- **Context.** `ServerContext` has `id()`, `path()`, `metadata()`, `encoding()`, `deadline_ns()`, `has_sent_headers()`, `is_finished()`, `send_initial_metadata(meta)` (once; repeat fails `Internal`), `set_trailing_metadata(meta)`, `finish(status)`, `check_deadline(now_ns)`. Recorded metadata commits even if the handler later fails, so trailing metadata and streamed prefixes survive a late error.
- **Sync hooks.** Every hook runs synchronously on the connection's single `ServerConnection.poll` turn and must not block; response actions queue and flush after return; streaming hooks encode/send one sink message at a time. `ServerSink<T>` defaults to `SERVER_SINK_DEFAULT_MAX_MESSAGES = 64` (`ServerSink.new_bounded(max_messages)` overrides); call `out.send(ctx, msg)` so the sink checks finish state. Exceeding the sink bound fails `ResourceExhausted("server sink message limit exceeded")`; sending after `ctx.finish(...)` fails `FailedPrecondition("call already finished")`. Runtime caps one call at 64 queued response actions and 8 MiB queued payload; a sync server-stream/bidi hook queues at most its sink bound per invocation (no parallelism or mid-hook yielding). Response compression is negotiated from peer `grpc-accept-encoding`; tiny/incompressible responses fall back per message to identity under the negotiated compression header.

```blood show
let dispatcher = buildlog.v1.BuildLogDispatcher.new(BuildLogService.new())
let conn = grpc.ServerConnection.new(move socket, move dispatcher)
while !conn.is_closed() {
    conn.poll(std.sys.Clock.now() + 20_000_000)
}
conn.close()
```

The app owns listener, accept loop, TLS identity/config and connection table; the runtime starts no thread/accept loop. `ServerConnection.poll` caps wait at the earliest active call deadline, treats read timeout as non-terminal, never throws to the accept loop. TLS uses `tls.ServerIdentity.from_pem(cert, key, names)`, `tls.Tls.open_server(tls.ServerConfig { identities, fallback: ..., alpn: ["h2"] })`, `http.accept_tls(fd, server, http.H2Config.streaming(), deadline)`; h2c uses `http.H2Socket.accept(fd, http.H2Config.streaming())`.

## Configuration

- `cleartext(host, port)`/`cleartext_url(url)` is the only h2c opt-in (no TLS fallback); private/loopback stay refused until `.with_private_ips()`. `tls(host, port, roots)`/`tls_url(url, roots)` never cleartext, verifies only the supplied `tls.TrustStore` (never system/user store), verifies `url.host` as identity and requires ALPN `h2` over TLS 1.3; no insecure-skip-verify; private/loopback also need `.with_private_ips()`.
- Hosts: bare ASCII DNS/IPv4 `[A-Za-z0-9._-]` or bracketed IPv6 literal; ports/userinfo/paths/queries/fragments/backslashes and non-ASCII/IDN fail `InvalidArgument`.
- Builders: `with_private_ips()`, `with_connect_timeout_ms(ms)` (10,000), `with_default_timeout_ms(ms)` (30,000), `without_default_timeout()`, `with_envelope_limits(EnvelopeLimits)` (4 MiB send/receive per message), `with_queue_limits(max_messages, max_bytes)` (64 / 8,388,608 per call). `Channel.open` uses `http.H2Config.streaming()`; `Channel.close(move ch)` closes the socket.
- One `Channel` owns one HTTP/2 connection and multiplexes calls interleaved on caller poll turns (no background worker); a stream-changing error fails only its call; `Channel.failure()` is sticky; reconnect with a new channel.

`CallOptions`: `with_timeout_ms`, `with_timeout_ns`, `with_deadline_unix_ms`, `with_deadline_unix_ns`, `with_compression`, `with_metadata`. Deadlines resolve against the clock at open, are sent as canonical `grpc-timeout` (1..8 digits plus unit, rounded up so they never shorten) and are enforced on every send, receive and poll. The channel default timeout applies only when `CallOptions` has no deadline; `CallOptions.default()` has no deadline, identity compression and empty metadata. Text keys are lowercase `[0-9a-z_.-]` with printable ASCII values; `-bin` keys use `append_bytes`, are sent as unpadded Standard Base64 and accept padded/unpadded Base64 (including comma-joined values) on receive. Reserved `grpc-*` and HTTP connection/host/content names are rejected. See [`options.blood`](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/options.blood), [`metadata.blood`](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/metadata.blood), [`channel.blood`](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood).

## Status, cancellation and failures

`grpc.Status` carries one of the 17 gRPC codes, a percent-encoded message and optional raw `google.rpc.Status` bytes. [`status.blood`](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood) maps HTTP fallback (`400` -> Internal, `401` -> Unauthenticated, `403` -> PermissionDenied, `404` -> Unimplemented, `429/502/503/504` -> Unavailable, all else including `200` -> Unknown) and H2 reset codes; missing `grpc-status` never yields `Ok`. Messages encode leading/trailing spaces as `%20`, and `%`, control, non-ASCII bytes as uppercase `%XX`; decoding is tolerant.

`Status.Details` encodes and decodes `google.rpc.Status`. Each `Status.Detail` represents a `google.protobuf.Any` with a type URL and opaque value bytes. Both decoders skip unknown fields and incompatible wire types, keep the last value of each singular field and default to a 65,536-byte limit. Pass `proto.Options` to `decode` to override the reader limits.

`parse_trailers` and `parse_trailers_only` fail with `ResourceExhausted` if `grpc-status-details-bin` would exceed `MAX_STATUS_DETAILS_BYTES` (65,536 bytes) after Base64 decoding. They check the size before allocating the decoded buffer. `Status.with_details` enforces the same cap and requires a non-Ok status with a matching code. `Status.details()` returns `.None` on `Ok` or if the details are absent, malformed, oversized or code-mismatched.

`Status.with_details_bin` has no such size cap and keeps accepted bytes verbatim. A parseable code (field 1, last if repeated) must match `Status.code` or the call fails with `Internal`. Malformed bytes fail with `Internal` on `Ok` and pass through on non-Ok statuses. `Status.details_wire()` returns the raw bytes.

- **Trailers-Only/late errors.** Immediate errors are one `HEADERS(END_STREAM)` block; initial headers are absent (`headers()` -> `.None`). Late non-Ok trailers follow queued prefix messages, with headers/trailers still readable before release. A gRPC content-type response keeps framed DATA even on non-200 HTTP status, and explicit wire `grpc-status`/trailers stay authoritative; non-gRPC bodies are discarded and resolve via wire status or HTTP fallback instead of framing messages.
- **Deadlines/cancellation.** Expiry marks only that call `DeadlineExceeded`, drops queued DATA (refunding connection and stream flow credit) and sends one control `RST_STREAM(CANCEL)`; siblings and connection stay usable. `Channel.cancel(rx)`/`Receiver.cancel` send `RST_STREAM(CANCEL)` and make later receives fail `Cancelled("client cancelled")` stickily; explicit cancellation stays `Cancelled` even if deadline later passes. Late response bytes in `CallState.feed_data` after finish/cancel are ignored without altering queued messages or terminal status. Releasing an early response whose request DATA is pending sends `RST_STREAM(NO_ERROR)`, drops pending DATA and frees the stream slot for reuse on the same connection.

## Supported and unsupported

Supported: unary, server streaming, client streaming and bidi; incremental framing; text/binary metadata; structured metadata/trailers; deadlines and per-call cancellation; Trailers-Only and late errors; status details validation/passthrough; gzip, deflate and zstd request/response (identity fallback per message); HTTP error fallback; malformed-frame cleanup with one-shot handler cancellation and connection reuse; h2c opt-in; TLS 1.3 ALPN `h2`; generated clients/servers/dispatchers; decoder markers; affine receiver combinators with mismatch cleanup.

Not supported or bounded:

- No HTTP/1.1, h2c Upgrade, automatic TLS fallback, plaintext default, insecure skip verify or system trust store. No reconnect/retry, connection pool, load balancing, health checking, reflection, interceptors or per-call worker threads: one connection serves interleaved calls on caller poll turns; transport/EOF failure is sticky (open a new `Channel`).
- Compression supports `identity`, `gzip`, `deflate` (RFC 1950 zlib), and `zstd`; unknown/malformed/duplicate `grpc-encoding` fails (`Unimplemented`/`Internal`). `ServerConnection` prefers gzip, then deflate, then zstd when the peer advertises support (falling back per message to identity at or below 20 bytes or when compression does not shrink); `serve_reactor` defaults to `identity` (matching `serve_unary_reactor`) and handlers opt in per call before headers via `ServerCall.enable_response_encoding(encoding)`. Read the peer capabilities with `ServerCall.accepted_encodings()` or `accepted_encodings(fields)`. An unsupported opt-in keeps the current selection; `.Identity` disables compression before headers. Initial headers and `Unimplemented` Trailers-Only responses advertise supported codecs. Minimal retries omit the advertisement. Default envelope cap is 4 MiB each direction; 4 MiB + 1 fails `ResourceExhausted` (configurable per channel/connection, subject to HTTP/2 stream buffers). `ServerConnection` and `serve_reactor` cap each request DATA feed at 64 messages and `max(16 MiB, 4 * max_recv_message_bytes)` decoded bytes, failing `ResourceExhausted` before further buffering or inflation; `serve_unary_reactor` (including its Linux `io_uring` backend) rejects a second message, including a partial trailing or follow-up frame once its 5-byte header arrives, before buffering or inflating it and maps that cardinality violation to `Internal`. Generated unary dispatchers on the general server perform their own cardinality checks after deframing. Receive queue defaults 64 messages / 8 MiB; server sink 64 messages; runtime response queue 64 actions / 8 MiB.
- Server hooks are synchronous on the connection loop and must not block; no handler parallelism or mid-hook yielding. Client-stream/bidi handling uses incremental hooks and service state keyed by `ctx.id()` (no `ServerSource` request buffer).
- Callers decode the application payload in `Status.Detail.value`. Generated client streaming/bidi handles expose either handle pulls or a consumed `Receiver`, not two consumers at once. If even the minimal fallback status cannot be sent, the server resets the stream `Internal`; that path is code-inspected rather than live-tested.

## Verification

Run tests normally and again prefixed with `BLOOD_RT_SCRUB=1`, using `--engine native`:

```sh
BLOOD_STD_STORE=0 BLOOD_CALLS=off blood --db target/grpc-verify/db check pkg/grpc/ pkg/proto/gen/ apps/bproto/
BLOOD_STD_STORE=0 BLOOD_CALLS=off blood --db target/grpc-verify/db test --engine native pkg/grpc/
BLOOD_STD_STORE=0 BLOOD_CALLS=off blood --db target/grpc-verify/db test --engine native pkg/proto/gen/
BLOOD_STD_STORE=0 BLOOD_CALLS=off blood --db target/grpc-verify/db test --engine native apps/bproto/
```

Run `blood map pkg/grpc` for the module map and `blood show <symbol>` for details. Tests live beside sources; fixtures live in [`apps/bproto`](https://github.com/anomalyco/blood/tree/v0.0.29/apps/bproto).

## gRPC-Web codec

[`web.blood`](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood) provides pure gRPC-Web binary and padded Base64 text codecs, including content-type selection, bounded frame decoding, and native status and metadata trailer conversion. It is not an HTTP/1.1 transport; applications own the HTTP/1.1 request and response path and pass complete body or trailer-frame bytes to these functions.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="grpc-Decoder"><a class="ref-name" href="#grpc-Decoder">grpc.Decoder</a><a class="ref-of" href="#of-grpc-Decoder">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L23" target="_blank" rel="noopener" title="grpc.Decoder on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub trait grpc.Decoder<T>
```

Decodes one unframed, decompressed gRPC response payload into an owned value.
`data` borrows the payload bytes for the call only; `from {}` promises `T` owns its data.
Typed bindings map Protobuf parse failures to `Status.internal` (or another non-Ok Status).

<div class="ref-members" id="of-grpc-Decoder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-Decoder-decode_message" data-of="grpc.Decoder"><a class="ref-name" href="#grpc-Decoder-decode_message">grpc.Decoder.decode_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L24" target="_blank" rel="noopener" title="grpc.Decoder.decode_message on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
fn grpc.Decoder.decode_message(d: Self, data: [u8], max_bytes: u64) -> T from {} fails { Status }
```

</div>

<div class="ref-item" id="grpc-FastUnaryHandler"><a class="ref-name" href="#grpc-FastUnaryHandler">grpc.FastUnaryHandler</a><a class="ref-of" href="#of-grpc-FastUnaryHandler">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/reactor_server.blood#L12" target="_blank" rel="noopener" title="grpc.FastUnaryHandler on GitHub">pkg/grpc/reactor_server.blood ↗</a></div>

```blood sig
pub trait grpc.FastUnaryHandler
```

Handler hook for a single unary request after full header/frame validation.
Implementations must append the encoded response message to `out` and preserve its 5-byte
framing prefix (and any earlier bytes reserved by the caller); returns `.None` for OK or a
gRPC status.

<div class="ref-members" id="of-grpc-FastUnaryHandler">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-FastUnaryHandler-handle_unary_into" data-of="grpc.FastUnaryHandler"><a class="ref-name" href="#grpc-FastUnaryHandler-handle_unary_into">grpc.FastUnaryHandler.handle_unary_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/reactor_server.blood#L13" target="_blank" rel="noopener" title="grpc.FastUnaryHandler.handle_unary_into on GitHub">pkg/grpc/reactor_server.blood ↗</a></div>

```blood sig
fn grpc.FastUnaryHandler.handle_unary_into(mut h: Self, path: str, payload: [u8], mut out: std.bytes.Bytes) -> std.Option<Status>
```

</div>

<div class="ref-item" id="grpc-ServerHandler"><a class="ref-name" href="#grpc-ServerHandler">grpc.ServerHandler</a><a class="ref-of" href="#of-grpc-ServerHandler">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L397" target="_blank" rel="noopener" title="grpc.ServerHandler on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub trait grpc.ServerHandler
```

Incremental server handler hooks. Each hook runs on the owning connection's event loop and
must not block; failures are finalized by the runtime as `Status`.

<div class="ref-members" id="of-grpc-ServerHandler">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-ServerHandler-cancel" data-of="grpc.ServerHandler"><a class="ref-name" href="#grpc-ServerHandler-cancel">grpc.ServerHandler.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L405" target="_blank" rel="noopener" title="grpc.ServerHandler.cancel on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
fn grpc.ServerHandler.cancel(mut h: Self, mut call: ServerCall, cause: CancelCause)
```

The call ended without a server finish (reset, deadline, or connection loss).

<div class="ref-item" id="grpc-ServerHandler-half_close" data-of="grpc.ServerHandler"><a class="ref-name" href="#grpc-ServerHandler-half_close">grpc.ServerHandler.half_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L403" target="_blank" rel="noopener" title="grpc.ServerHandler.half_close on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
fn grpc.ServerHandler.half_close(mut h: Self, mut call: ServerCall) fails { Status }
```

The client half-closed the request side cleanly.

<div class="ref-item" id="grpc-ServerHandler-message" data-of="grpc.ServerHandler"><a class="ref-name" href="#grpc-ServerHandler-message">grpc.ServerHandler.message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L401" target="_blank" rel="noopener" title="grpc.ServerHandler.message on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
fn grpc.ServerHandler.message(mut h: Self, mut call: ServerCall, payload: std.Vec<u8>) fails { Status }
```

One complete request message decoded from the request DATA frames.

<div class="ref-item" id="grpc-ServerHandler-start" data-of="grpc.ServerHandler"><a class="ref-name" href="#grpc-ServerHandler-start">grpc.ServerHandler.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L399" target="_blank" rel="noopener" title="grpc.ServerHandler.start on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
fn grpc.ServerHandler.start(mut h: Self, mut call: ServerCall) fails { Status }
```

Request headers parsed successfully. Reject unknown methods here.

</div>


## Structs

<div class="ref-item" id="grpc-AcceptedEncodings"><a class="ref-name" href="#grpc-AcceptedEncodings">grpc.AcceptedEncodings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/compression.blood#L14" target="_blank" rel="noopener" title="grpc.AcceptedEncodings on GitHub">pkg/grpc/compression.blood ↗</a></div>

```blood sig
pub struct grpc.AcceptedEncodings { gzip: bool, deflate: bool, zstd: bool }
```

Encodings advertised by a peer in `grpc-accept-encoding` (`identity` is always accepted).

<div class="ref-item" id="grpc-CallOptions"><a class="ref-name" href="#grpc-CallOptions">grpc.CallOptions</a><a class="ref-of" href="#of-grpc-CallOptions">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/options.blood#L11" target="_blank" rel="noopener" title="grpc.CallOptions on GitHub">pkg/grpc/options.blood ↗</a></div>

```blood sig
pub struct grpc.CallOptions { deadline: Deadline, compression: Compression, metadata: Metadata }
```

<div class="ref-members" id="of-grpc-CallOptions">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-CallOptions-default" data-of="grpc.CallOptions"><a class="ref-name" href="#grpc-CallOptions-default">grpc.CallOptions.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/options.blood#L17" target="_blank" rel="noopener" title="grpc.CallOptions.default on GitHub">pkg/grpc/options.blood ↗</a></div>

```blood sig
pub fn grpc.CallOptions.default() -> CallOptions
```

<div class="ref-item" id="grpc-CallOptions-effective_deadline" data-of="grpc.CallOptions"><a class="ref-name" href="#grpc-CallOptions-effective_deadline">grpc.CallOptions.effective_deadline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/options.blood#L48" target="_blank" rel="noopener" title="grpc.CallOptions.effective_deadline on GitHub">pkg/grpc/options.blood ↗</a></div>

```blood sig
pub fn grpc.CallOptions.effective_deadline(o: CallOptions, now_unix_ns: u64) -> Option<u64>
```

Absolute Unix-nanosecond deadline this call must finish by, resolved against `now_unix_ns`.

<div class="ref-item" id="grpc-CallOptions-remaining_ns" data-of="grpc.CallOptions"><a class="ref-name" href="#grpc-CallOptions-remaining_ns">grpc.CallOptions.remaining_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/options.blood#L57" target="_blank" rel="noopener" title="grpc.CallOptions.remaining_ns on GitHub">pkg/grpc/options.blood ↗</a></div>

```blood sig
pub fn grpc.CallOptions.remaining_ns(o: CallOptions, now_unix_ns: u64) -> Option<u64>
```

Nanoseconds left at `now_unix_ns`; zero once an absolute deadline has passed.

<div class="ref-item" id="grpc-CallOptions-timeout_wire" data-of="grpc.CallOptions"><a class="ref-name" href="#grpc-CallOptions-timeout_wire">grpc.CallOptions.timeout_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/options.blood#L65" target="_blank" rel="noopener" title="grpc.CallOptions.timeout_wire on GitHub">pkg/grpc/options.blood ↗</a></div>

```blood sig
pub fn grpc.CallOptions.timeout_wire(o: CallOptions, now_unix_ns: u64) -> Option<str>
```

<div class="ref-item" id="grpc-CallOptions-with_compression" data-of="grpc.CallOptions"><a class="ref-name" href="#grpc-CallOptions-with_compression">grpc.CallOptions.with_compression</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/options.blood#L39" target="_blank" rel="noopener" title="grpc.CallOptions.with_compression on GitHub">pkg/grpc/options.blood ↗</a></div>

```blood sig
pub fn grpc.CallOptions.with_compression(move o: CallOptions, compression: Compression) -> CallOptions
```

<div class="ref-item" id="grpc-CallOptions-with_deadline_unix_ms" data-of="grpc.CallOptions"><a class="ref-name" href="#grpc-CallOptions-with_deadline_unix_ms">grpc.CallOptions.with_deadline_unix_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/options.blood#L30" target="_blank" rel="noopener" title="grpc.CallOptions.with_deadline_unix_ms on GitHub">pkg/grpc/options.blood ↗</a></div>

```blood sig
pub fn grpc.CallOptions.with_deadline_unix_ms(move o: CallOptions, ms: u64) -> CallOptions
```

<div class="ref-item" id="grpc-CallOptions-with_deadline_unix_ns" data-of="grpc.CallOptions"><a class="ref-name" href="#grpc-CallOptions-with_deadline_unix_ns">grpc.CallOptions.with_deadline_unix_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/options.blood#L35" target="_blank" rel="noopener" title="grpc.CallOptions.with_deadline_unix_ns on GitHub">pkg/grpc/options.blood ↗</a></div>

```blood sig
pub fn grpc.CallOptions.with_deadline_unix_ns(move o: CallOptions, ns: u64) -> CallOptions
```

<div class="ref-item" id="grpc-CallOptions-with_metadata" data-of="grpc.CallOptions"><a class="ref-name" href="#grpc-CallOptions-with_metadata">grpc.CallOptions.with_metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/options.blood#L43" target="_blank" rel="noopener" title="grpc.CallOptions.with_metadata on GitHub">pkg/grpc/options.blood ↗</a></div>

```blood sig
pub fn grpc.CallOptions.with_metadata(move o: CallOptions, move metadata: Metadata) -> CallOptions
```

<div class="ref-item" id="grpc-CallOptions-with_timeout_ms" data-of="grpc.CallOptions"><a class="ref-name" href="#grpc-CallOptions-with_timeout_ms">grpc.CallOptions.with_timeout_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/options.blood#L21" target="_blank" rel="noopener" title="grpc.CallOptions.with_timeout_ms on GitHub">pkg/grpc/options.blood ↗</a></div>

```blood sig
pub fn grpc.CallOptions.with_timeout_ms(move o: CallOptions, ms: u64) -> CallOptions
```

<div class="ref-item" id="grpc-CallOptions-with_timeout_ns" data-of="grpc.CallOptions"><a class="ref-name" href="#grpc-CallOptions-with_timeout_ns">grpc.CallOptions.with_timeout_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/options.blood#L26" target="_blank" rel="noopener" title="grpc.CallOptions.with_timeout_ns on GitHub">pkg/grpc/options.blood ↗</a></div>

```blood sig
pub fn grpc.CallOptions.with_timeout_ns(move o: CallOptions, ns: u64) -> CallOptions
```

</div>

<div class="ref-item" id="grpc-CallReceiver"><a class="ref-name" href="#grpc-CallReceiver">grpc.CallReceiver</a><a class="ref-of" href="#of-grpc-CallReceiver">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L8" target="_blank" rel="noopener" title="grpc.CallReceiver on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub struct grpc.CallReceiver
```

<div class="ref-members" id="of-grpc-CallReceiver">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-CallReceiver-stream_id" data-of="grpc.CallReceiver"><a class="ref-name" href="#grpc-CallReceiver-stream_id">grpc.CallReceiver.stream_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L11" target="_blank" rel="noopener" title="grpc.CallReceiver.stream_id on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallReceiver.stream_id(r: CallReceiver) -> u32
```

</div>

<div class="ref-item" id="grpc-CallSender"><a class="ref-name" href="#grpc-CallSender">grpc.CallSender</a><a class="ref-of" href="#of-grpc-CallSender">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L5" target="_blank" rel="noopener" title="grpc.CallSender on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub struct grpc.CallSender
```

<div class="ref-members" id="of-grpc-CallSender">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-CallSender-stream_id" data-of="grpc.CallSender"><a class="ref-name" href="#grpc-CallSender-stream_id">grpc.CallSender.stream_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L10" target="_blank" rel="noopener" title="grpc.CallSender.stream_id on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallSender.stream_id(s: CallSender) -> u32
```

</div>

<div class="ref-item" id="grpc-CallState"><a class="ref-name" href="#grpc-CallState">grpc.CallState</a><a class="ref-of" href="#of-grpc-CallState">22 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L37" target="_blank" rel="noopener" title="grpc.CallState on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub struct grpc.CallState { id: u32, deadline: u64, send_open: bool, request_end_sent: bool, phase: CallPhase, wire_reset_sent: bool, have_headers: bool, http_status: u16, content_type: http.h2.GrpcContentType, response_encoding: Compression, headers: Metadata, trailers: Metadata, status: std.Option<Status>, deframer: Deframer, max_messages: u64, max_bytes: u64, limits: EnvelopeLimits, request_encoding: Compression, .. }
```

One active RPC stream. The channel owns these in a table keyed by HTTP/2 stream id;
handles are lightweight ids. Queues are bounded in both message count and bytes.

<div class="ref-members" id="of-grpc-CallState">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-CallState-apply_end_without_trailers" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-apply_end_without_trailers">grpc.CallState.apply_end_without_trailers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L178" target="_blank" rel="noopener" title="grpc.CallState.apply_end_without_trailers on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.apply_end_without_trailers(mut c: CallState) -> ()
```

END_STREAM on DATA with no trailing HEADERS block: missing grpc-status is never Ok.

<div class="ref-item" id="grpc-CallState-apply_initial_headers" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-apply_initial_headers">grpc.CallState.apply_initial_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L121" target="_blank" rel="noopener" title="grpc.CallState.apply_initial_headers on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.apply_initial_headers(mut c: CallState, move head: ResponseHead) -> () fails { Status }
```

Store non-trailers-only response headers and configure the response deframer.

<div class="ref-item" id="grpc-CallState-apply_trailers" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-apply_trailers">grpc.CallState.apply_trailers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L151" target="_blank" rel="noopener" title="grpc.CallState.apply_trailers on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.apply_trailers(mut c: CallState, trailers: Trailers) -> ()
```

Apply final trailing headers after any response DATA: validates deframer termination and
resolves grpc-status, HTTP fallback and content type. Existing queued messages stay so
late errors reach the caller only after the streamed prefix is consumed.

<div class="ref-item" id="grpc-CallState-apply_trailers_only" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-apply_trailers_only">grpc.CallState.apply_trailers_only</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L135" target="_blank" rel="noopener" title="grpc.CallState.apply_trailers_only on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.apply_trailers_only(mut c: CallState, only: TrailersOnly) -> ()
```

Apply a single HEADERS(END_STREAM) Trailers-Only response.

<div class="ref-item" id="grpc-CallState-cancel" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-cancel">grpc.CallState.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L228" target="_blank" rel="noopener" title="grpc.CallState.cancel on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.cancel(mut c: CallState)
```

Mark a local cancellation; queued messages are dropped and recv fails Cancelled.

<div class="ref-item" id="grpc-CallState-deadline" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-deadline">grpc.CallState.deadline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L95" target="_blank" rel="noopener" title="grpc.CallState.deadline on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.deadline(c: CallState) -> u64
```

<div class="ref-item" id="grpc-CallState-encode_request" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-encode_request">grpc.CallState.encode_request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L116" target="_blank" rel="noopener" title="grpc.CallState.encode_request on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.encode_request(c: CallState, payload: [u8]) -> Vec<u8> fails { Status }
```

<div class="ref-item" id="grpc-CallState-fail_stream" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-fail_stream">grpc.CallState.fail_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L220" target="_blank" rel="noopener" title="grpc.CallState.fail_stream on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.fail_stream(mut c: CallState, status: Status)
```

Mark the call failed while keeping already-decoded messages for ordered delivery.

<div class="ref-item" id="grpc-CallState-feed_data" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-feed_data">grpc.CallState.feed_data</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L190" target="_blank" rel="noopener" title="grpc.CallState.feed_data on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.feed_data(mut c: CallState, src: [u8]) -> () fails { Status }
```

Feed response DATA bytes into the deframer and enqueue decoded messages. Crossing a queue
bound fails the call immediately with ResourceExhausted and drops the buffered queue.
A non-gRPC HTTP error response carries no gRPC message body; discard it so the HTTP
fallback status resolves from the headers/trailers instead of parsing the body. Responses
with a gRPC content type keep their framed body even on a non-200 HTTP status so streamed
messages are never silently dropped. Late data after the call has finished or been cancelled
is ignored.

<div class="ref-item" id="grpc-CallState-headers" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-headers">grpc.CallState.headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L269" target="_blank" rel="noopener" title="grpc.CallState.headers on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.headers(c: CallState) -> Option<Metadata>
```

<div class="ref-item" id="grpc-CallState-is_finished" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-is_finished">grpc.CallState.is_finished</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L99" target="_blank" rel="noopener" title="grpc.CallState.is_finished on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.is_finished(c: CallState) -> bool
```

<div class="ref-item" id="grpc-CallState-limits" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-limits">grpc.CallState.limits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L97" target="_blank" rel="noopener" title="grpc.CallState.limits on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.limits(c: CallState) -> EnvelopeLimits
```

<div class="ref-item" id="grpc-CallState-mark_half_closed" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-mark_half_closed">grpc.CallState.mark_half_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L111" target="_blank" rel="noopener" title="grpc.CallState.mark_half_closed on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.mark_half_closed(mut c: CallState)
```

<div class="ref-item" id="grpc-CallState-mark_wire_reset" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-mark_wire_reset">grpc.CallState.mark_wire_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L107" target="_blank" rel="noopener" title="grpc.CallState.mark_wire_reset on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.mark_wire_reset(mut c: CallState)
```

<div class="ref-item" id="grpc-CallState-needs_wire_reset" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-needs_wire_reset">grpc.CallState.needs_wire_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L103" target="_blank" rel="noopener" title="grpc.CallState.needs_wire_reset on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.needs_wire_reset(c: CallState) -> bool
```

True when a completed response still needs a local HTTP/2 reset because the request
side was never ended on the wire (an early server response).

<div class="ref-item" id="grpc-CallState-new" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-new">grpc.CallState.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L61" target="_blank" rel="noopener" title="grpc.CallState.new on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.new(id: u32, deadline: u64, request_encoding: Compression, limits: EnvelopeLimits, max_messages: u64, max_bytes: u64) -> CallState
```

<div class="ref-item" id="grpc-CallState-request_encoding" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-request_encoding">grpc.CallState.request_encoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L96" target="_blank" rel="noopener" title="grpc.CallState.request_encoding on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.request_encoding(c: CallState) -> Compression
```

<div class="ref-item" id="grpc-CallState-send_open" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-send_open">grpc.CallState.send_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L98" target="_blank" rel="noopener" title="grpc.CallState.send_open on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.send_open(c: CallState) -> bool
```

<div class="ref-item" id="grpc-CallState-stream_id" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-stream_id">grpc.CallState.stream_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L94" target="_blank" rel="noopener" title="grpc.CallState.stream_id on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.stream_id(c: CallState) -> u32
```

<div class="ref-item" id="grpc-CallState-take_message" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-take_message">grpc.CallState.take_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L236" target="_blank" rel="noopener" title="grpc.CallState.take_message on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.take_message(mut c: CallState) -> Option<Vec<u8>>
```

<div class="ref-item" id="grpc-CallState-terminal_status" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-terminal_status">grpc.CallState.terminal_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L258" target="_blank" rel="noopener" title="grpc.CallState.terminal_status on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.terminal_status(c: CallState) -> Option<Status>
```

Terminal status if the call finished/cancelled. Ok means the stream ended cleanly.

<div class="ref-item" id="grpc-CallState-trailers" data-of="grpc.CallState"><a class="ref-name" href="#grpc-CallState-trailers">grpc.CallState.trailers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L273" target="_blank" rel="noopener" title="grpc.CallState.trailers on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.CallState.trailers(c: CallState) -> Metadata
```

</div>

<div class="ref-item" id="grpc-Channel"><a class="ref-name" href="#grpc-Channel">grpc.Channel</a><a class="ref-of" href="#of-grpc-Channel">17 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood#L144" target="_blank" rel="noopener" title="grpc.Channel on GitHub">pkg/grpc/channel.blood ↗</a></div>

```blood sig
pub struct grpc.Channel
```

A connected reusable gRPC client channel over one HTTP/2 connection. Serves many
sequential or multiplexed calls; call state is keyed by stream id.

<div class="ref-members" id="of-grpc-Channel">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-Channel-bidi_stream" data-of="grpc.Channel"><a class="ref-name" href="#grpc-Channel-bidi_stream">grpc.Channel.bidi_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/client.blood#L317" target="_blank" rel="noopener" title="grpc.Channel.bidi_stream on GitHub">pkg/grpc/client.blood ↗</a></div>

```blood sig
pub fn grpc.Channel.bidi_stream(mut ch: Channel, path: str, move opts: CallOptions) -> (CallSender, CallReceiver) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Status }
```

Bidirectional streaming RPC: independent send/half-close and receive halves.

<div class="ref-item" id="grpc-Channel-cancel" data-of="grpc.Channel"><a class="ref-name" href="#grpc-Channel-cancel">grpc.Channel.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/client.blood#L221" target="_blank" rel="noopener" title="grpc.Channel.cancel on GitHub">pkg/grpc/client.blood ↗</a></div>

```blood sig
pub fn grpc.Channel.cancel(mut ch: Channel, receiver: CallReceiver) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls }
```

Cancel one call with RST_STREAM(CANCEL). Later recv fails Cancelled; the connection and
sibling streams stay usable.

<div class="ref-item" id="grpc-Channel-client_stream" data-of="grpc.Channel"><a class="ref-name" href="#grpc-Channel-client_stream">grpc.Channel.client_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/client.blood#L309" target="_blank" rel="noopener" title="grpc.Channel.client_stream on GitHub">pkg/grpc/client.blood ↗</a></div>

```blood sig
pub fn grpc.Channel.client_stream(mut ch: Channel, path: str, move opts: CallOptions) -> (CallSender, CallReceiver) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Status }
```

Client-streaming RPC: returns the request sender and the eventual single reply receiver.

<div class="ref-item" id="grpc-Channel-close" data-of="grpc.Channel"><a class="ref-name" href="#grpc-Channel-close">grpc.Channel.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood#L351" target="_blank" rel="noopener" title="grpc.Channel.close on GitHub">pkg/grpc/channel.blood ↗</a></div>

```blood sig
pub fn grpc.Channel.close(move ch: Channel) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls }
```

<div class="ref-item" id="grpc-Channel-failure" data-of="grpc.Channel"><a class="ref-name" href="#grpc-Channel-failure">grpc.Channel.failure</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood#L357" target="_blank" rel="noopener" title="grpc.Channel.failure on GitHub">pkg/grpc/channel.blood ↗</a></div>

```blood sig
pub fn grpc.Channel.failure(ch: Channel) -> Option<Status>
```

<div class="ref-item" id="grpc-Channel-half_close" data-of="grpc.Channel"><a class="ref-name" href="#grpc-Channel-half_close">grpc.Channel.half_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/client.blood#L128" target="_blank" rel="noopener" title="grpc.Channel.half_close on GitHub">pkg/grpc/client.blood ↗</a></div>

```blood sig
pub fn grpc.Channel.half_close(mut ch: Channel, sender: CallSender) -> () needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Status }
```

Half-close the request side with an empty DATA(END_STREAM). Idempotent after close. Like
`send`, HTTP/2 `EnhanceYourCalm` leaves the stream open, `StreamClosed`/`Cancel` mark the
request side closed so `recv` returns the peer's final status, and other non-retriable
HTTP/2 errors fail and reset the stream.

<div class="ref-item" id="grpc-Channel-headers" data-of="grpc.Channel"><a class="ref-name" href="#grpc-Channel-headers">grpc.Channel.headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/client.blood#L252" target="_blank" rel="noopener" title="grpc.Channel.headers on GitHub">pkg/grpc/client.blood ↗</a></div>

```blood sig
pub fn grpc.Channel.headers(ch: Channel, receiver: CallReceiver) -> Option<Metadata>
```

<div class="ref-item" id="grpc-Channel-max_recv_bytes" data-of="grpc.Channel"><a class="ref-name" href="#grpc-Channel-max_recv_bytes">grpc.Channel.max_recv_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood#L274" target="_blank" rel="noopener" title="grpc.Channel.max_recv_bytes on GitHub">pkg/grpc/channel.blood ↗</a></div>

```blood sig
pub fn grpc.Channel.max_recv_bytes(ch: Channel) -> u64
```

Configured maximum inbound message size in bytes for this channel.

<div class="ref-item" id="grpc-Channel-open" data-of="grpc.Channel"><a class="ref-name" href="#grpc-Channel-open">grpc.Channel.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood#L320" target="_blank" rel="noopener" title="grpc.Channel.open on GitHub">pkg/grpc/channel.blood ↗</a></div>

```blood sig
pub fn grpc.Channel.open(move config: ChannelConfig) -> Channel needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random, http.HostLookup, tls.Tls } fails { Status }
```

<div class="ref-item" id="grpc-Channel-open_call" data-of="grpc.Channel"><a class="ref-name" href="#grpc-Channel-open_call">grpc.Channel.open_call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/client.blood#L8" target="_blank" rel="noopener" title="grpc.Channel.open_call on GitHub">pkg/grpc/client.blood ↗</a></div>

```blood sig
pub fn grpc.Channel.open_call(mut ch: Channel, path: str, move options: CallOptions, request: RequestState) -> (CallSender, CallReceiver) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Status }
```

Open a raw RPC stream without a request message. The returned sender and receiver share
one stream id in the channel's call table. Pass `.Open` to send request messages or
`.HalfClosed` to emit `END_STREAM` on the initial headers.

<div class="ref-item" id="grpc-Channel-recv" data-of="grpc.Channel"><a class="ref-name" href="#grpc-Channel-recv">grpc.Channel.recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/client.blood#L171" target="_blank" rel="noopener" title="grpc.Channel.recv on GitHub">pkg/grpc/client.blood ↗</a></div>

```blood sig
pub fn grpc.Channel.recv(mut ch: Channel, receiver: CallReceiver) -> Option<Vec<u8>> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Status }
```

Receive the next response message payload. Returns None only after Ok trailers; a
late non-Ok trailer fails after queued messages, with trailers still readable.

<div class="ref-item" id="grpc-Channel-release" data-of="grpc.Channel"><a class="ref-name" href="#grpc-Channel-release">grpc.Channel.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/client.blood#L233" target="_blank" rel="noopener" title="grpc.Channel.release on GitHub">pkg/grpc/client.blood ↗</a></div>

```blood sig
pub fn grpc.Channel.release(mut ch: Channel, receiver: CallReceiver) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls }
```

Drop a completed call's channel state. If it was not finished, cancel its stream first.

<div class="ref-item" id="grpc-Channel-send" data-of="grpc.Channel"><a class="ref-name" href="#grpc-Channel-send">grpc.Channel.send</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/client.blood#L109" target="_blank" rel="noopener" title="grpc.Channel.send on GitHub">pkg/grpc/client.blood ↗</a></div>

```blood sig
pub fn grpc.Channel.send(mut ch: Channel, sender: CallSender, payload: [u8]) -> () needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Status }
```

Send one framed request message with the request side left open. `ResourceExhausted` from
HTTP/2 `EnhanceYourCalm` (outbound send-buffer limit exceeded) leaves the stream open for
retry, a smaller payload, or explicit `cancel`/`release`; non-retriable HTTP/2 errors
fail and reset the stream.

<div class="ref-item" id="grpc-Channel-send_last" data-of="grpc.Channel"><a class="ref-name" href="#grpc-Channel-send_last">grpc.Channel.send_last</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/client.blood#L118" target="_blank" rel="noopener" title="grpc.Channel.send_last on GitHub">pkg/grpc/client.blood ↗</a></div>

```blood sig
pub fn grpc.Channel.send_last(mut ch: Channel, sender: CallSender, payload: [u8]) -> () needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Status }
```

Send one framed request message and half-close the request side (DATA END_STREAM). Like
`send`, HTTP/2 `EnhanceYourCalm` leaves the stream open and non-retriable HTTP/2 errors
fail and reset the stream.

<div class="ref-item" id="grpc-Channel-server_stream" data-of="grpc.Channel"><a class="ref-name" href="#grpc-Channel-server_stream">grpc.Channel.server_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/client.blood#L292" target="_blank" rel="noopener" title="grpc.Channel.server_stream on GitHub">pkg/grpc/client.blood ↗</a></div>

```blood sig
pub fn grpc.Channel.server_stream(mut ch: Channel, path: str, request: [u8], move opts: CallOptions) -> CallReceiver needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Status }
```

Server-streaming RPC: send one request message and half-close, then recv events until
Ok trailers or a status failure.

<div class="ref-item" id="grpc-Channel-trailers" data-of="grpc.Channel"><a class="ref-name" href="#grpc-Channel-trailers">grpc.Channel.trailers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/client.blood#L257" target="_blank" rel="noopener" title="grpc.Channel.trailers on GitHub">pkg/grpc/client.blood ↗</a></div>

```blood sig
pub fn grpc.Channel.trailers(ch: Channel, receiver: CallReceiver) -> Metadata
```

<div class="ref-item" id="grpc-Channel-unary" data-of="grpc.Channel"><a class="ref-name" href="#grpc-Channel-unary">grpc.Channel.unary</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/client.blood#L263" target="_blank" rel="noopener" title="grpc.Channel.unary on GitHub">pkg/grpc/client.blood ↗</a></div>

```blood sig
pub fn grpc.Channel.unary(mut ch: Channel, path: str, request: [u8], move opts: CallOptions) -> UnaryReply needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Status }
```

Unary RPC: one request message, one response message, with initial headers and trailers.

</div>

<div class="ref-item" id="grpc-ChannelConfig"><a class="ref-name" href="#grpc-ChannelConfig">grpc.ChannelConfig</a><a class="ref-of" href="#of-grpc-ChannelConfig">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood#L5" target="_blank" rel="noopener" title="grpc.ChannelConfig on GitHub">pkg/grpc/channel.blood ↗</a></div>

```blood sig
pub struct grpc.ChannelConfig
```

<div class="ref-members" id="of-grpc-ChannelConfig">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-ChannelConfig-cleartext" data-of="grpc.ChannelConfig"><a class="ref-name" href="#grpc-ChannelConfig-cleartext">grpc.ChannelConfig.cleartext</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood#L64" target="_blank" rel="noopener" title="grpc.ChannelConfig.cleartext on GitHub">pkg/grpc/channel.blood ↗</a></div>

```blood sig
pub fn grpc.ChannelConfig.cleartext(host: str, port: u16) -> ChannelConfig fails { Status }
```

<div class="ref-item" id="grpc-ChannelConfig-cleartext_url" data-of="grpc.ChannelConfig"><a class="ref-name" href="#grpc-ChannelConfig-cleartext_url">grpc.ChannelConfig.cleartext_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood#L39" target="_blank" rel="noopener" title="grpc.ChannelConfig.cleartext_url on GitHub">pkg/grpc/channel.blood ↗</a></div>

```blood sig
pub fn grpc.ChannelConfig.cleartext_url(move url: http.Url) -> ChannelConfig fails { Status }
```

Explicit cleartext h2c configuration for an `http://` `url` (no TLS fallback, root target
only). Private addresses (including loopback) stay refused until `with_private_ips()`.

<div class="ref-item" id="grpc-ChannelConfig-tls" data-of="grpc.ChannelConfig"><a class="ref-name" href="#grpc-ChannelConfig-tls">grpc.ChannelConfig.tls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood#L87" target="_blank" rel="noopener" title="grpc.ChannelConfig.tls on GitHub">pkg/grpc/channel.blood ↗</a></div>

```blood sig
pub fn grpc.ChannelConfig.tls(host: str, port: u16, move roots: tls.TrustStore) -> ChannelConfig fails { Status }
```

<div class="ref-item" id="grpc-ChannelConfig-tls_url" data-of="grpc.ChannelConfig"><a class="ref-name" href="#grpc-ChannelConfig-tls_url">grpc.ChannelConfig.tls_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood#L77" target="_blank" rel="noopener" title="grpc.ChannelConfig.tls_url on GitHub">pkg/grpc/channel.blood ↗</a></div>

```blood sig
pub fn grpc.ChannelConfig.tls_url(move url: http.Url, move roots: tls.TrustStore) -> ChannelConfig fails { Status }
```

Verified TLS configuration for an `https://` `url` (root target only): uses only `roots`,
never any system/user store, and verifies `url.host`. H2Socket.connect requires ALPN h2.

<div class="ref-item" id="grpc-ChannelConfig-with_connect_timeout_ms" data-of="grpc.ChannelConfig"><a class="ref-name" href="#grpc-ChannelConfig-with_connect_timeout_ms">grpc.ChannelConfig.with_connect_timeout_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood#L105" target="_blank" rel="noopener" title="grpc.ChannelConfig.with_connect_timeout_ms on GitHub">pkg/grpc/channel.blood ↗</a></div>

```blood sig
pub fn grpc.ChannelConfig.with_connect_timeout_ms(move c: ChannelConfig, ms: u64) -> ChannelConfig
```

<div class="ref-item" id="grpc-ChannelConfig-with_default_timeout_ms" data-of="grpc.ChannelConfig"><a class="ref-name" href="#grpc-ChannelConfig-with_default_timeout_ms">grpc.ChannelConfig.with_default_timeout_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood#L111" target="_blank" rel="noopener" title="grpc.ChannelConfig.with_default_timeout_ms on GitHub">pkg/grpc/channel.blood ↗</a></div>

```blood sig
pub fn grpc.ChannelConfig.with_default_timeout_ms(move c: ChannelConfig, ms: u64) -> ChannelConfig
```

<div class="ref-item" id="grpc-ChannelConfig-with_envelope_limits" data-of="grpc.ChannelConfig"><a class="ref-name" href="#grpc-ChannelConfig-with_envelope_limits">grpc.ChannelConfig.with_envelope_limits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood#L123" target="_blank" rel="noopener" title="grpc.ChannelConfig.with_envelope_limits on GitHub">pkg/grpc/channel.blood ↗</a></div>

```blood sig
pub fn grpc.ChannelConfig.with_envelope_limits(move c: ChannelConfig, limits: EnvelopeLimits) -> ChannelConfig
```

<div class="ref-item" id="grpc-ChannelConfig-with_private_ips" data-of="grpc.ChannelConfig"><a class="ref-name" href="#grpc-ChannelConfig-with_private_ips">grpc.ChannelConfig.with_private_ips</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood#L98" target="_blank" rel="noopener" title="grpc.ChannelConfig.with_private_ips on GitHub">pkg/grpc/channel.blood ↗</a></div>

```blood sig
pub fn grpc.ChannelConfig.with_private_ips(move c: ChannelConfig) -> ChannelConfig
```

<div class="ref-item" id="grpc-ChannelConfig-with_queue_limits" data-of="grpc.ChannelConfig"><a class="ref-name" href="#grpc-ChannelConfig-with_queue_limits">grpc.ChannelConfig.with_queue_limits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood#L129" target="_blank" rel="noopener" title="grpc.ChannelConfig.with_queue_limits on GitHub">pkg/grpc/channel.blood ↗</a></div>

```blood sig
pub fn grpc.ChannelConfig.with_queue_limits(move c: ChannelConfig, max_messages: u64, max_bytes: u64) -> ChannelConfig
```

<div class="ref-item" id="grpc-ChannelConfig-without_default_timeout" data-of="grpc.ChannelConfig"><a class="ref-name" href="#grpc-ChannelConfig-without_default_timeout">grpc.ChannelConfig.without_default_timeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood#L117" target="_blank" rel="noopener" title="grpc.ChannelConfig.without_default_timeout on GitHub">pkg/grpc/channel.blood ↗</a></div>

```blood sig
pub fn grpc.ChannelConfig.without_default_timeout(move c: ChannelConfig) -> ChannelConfig
```

</div>

<div class="ref-item" id="grpc-Deframer"><a class="ref-name" href="#grpc-Deframer">grpc.Deframer</a><a class="ref-of" href="#of-grpc-Deframer">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/envelope.blood#L42" target="_blank" rel="noopener" title="grpc.Deframer on GitHub">pkg/grpc/envelope.blood ↗</a></div>

```blood sig
pub struct grpc.Deframer
```

Incremental, bounded decoder of concatenated gRPC message envelopes. Uncompressed frames are
bounded strictly by `max_recv_message_bytes`. Compressed frames enforce two separate limits:
a per-codec wire ceiling checked before buffering the body, and `max_recv_message_bytes`
as a cumulative decoded output bound. Large optional metadata, tiny blocks or extra member
framing can exceed the wire ceiling even if the decoded payload fits. Either violation
raises `Status.resource_exhausted`. Any bad frame poisons the decoder.

<div class="ref-members" id="of-grpc-Deframer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-Deframer-feed" data-of="grpc.Deframer"><a class="ref-name" href="#grpc-Deframer-feed">grpc.Deframer.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/envelope.blood#L229" target="_blank" rel="noopener" title="grpc.Deframer.feed on GitHub">pkg/grpc/envelope.blood ↗</a></div>

```blood sig
pub fn grpc.Deframer.feed(mut d: Deframer, src: [u8], mut out: Vec<Vec<u8>>) fails { Status }
```

Feeds an arbitrary input fragment, including a partial header/body or many coalesced
messages, and appends every complete decoded payload to `out` in order. Any framing,
flag, limit or codec error poisons the decoder and raises `Status`. Expansion beyond the
per-call budget of 64 MiB (or `max_recv_message_bytes`, when larger) in addition to the
input and buffered bytes fails with `ResourceExhausted`.

<div class="ref-item" id="grpc-Deframer-finish" data-of="grpc.Deframer"><a class="ref-name" href="#grpc-Deframer-finish">grpc.Deframer.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/envelope.blood#L87" target="_blank" rel="noopener" title="grpc.Deframer.finish on GitHub">pkg/grpc/envelope.blood ↗</a></div>

```blood sig
pub fn grpc.Deframer.finish(d: Deframer) -> () fails { Status }
```

Fails if a partial envelope remains or the decoder was poisoned.

<div class="ref-item" id="grpc-Deframer-is_pending" data-of="grpc.Deframer"><a class="ref-name" href="#grpc-Deframer-is_pending">grpc.Deframer.is_pending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/envelope.blood#L82" target="_blank" rel="noopener" title="grpc.Deframer.is_pending on GitHub">pkg/grpc/envelope.blood ↗</a></div>

```blood sig
pub fn grpc.Deframer.is_pending(d: Deframer) -> bool
```

True when a prefix or body of a message is buffered.

<div class="ref-item" id="grpc-Deframer-new" data-of="grpc.Deframer"><a class="ref-name" href="#grpc-Deframer-new">grpc.Deframer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/envelope.blood#L53" target="_blank" rel="noopener" title="grpc.Deframer.new on GitHub">pkg/grpc/envelope.blood ↗</a></div>

```blood sig
pub fn grpc.Deframer.new(encoding: Compression, limits: EnvelopeLimits) -> Deframer
```

</div>

<div class="ref-item" id="grpc-EnvelopeLimits"><a class="ref-name" href="#grpc-EnvelopeLimits">grpc.EnvelopeLimits</a><a class="ref-of" href="#of-grpc-EnvelopeLimits">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/envelope.blood#L5" target="_blank" rel="noopener" title="grpc.EnvelopeLimits on GitHub">pkg/grpc/envelope.blood ↗</a></div>

```blood sig
pub struct grpc.EnvelopeLimits { max_recv_message_bytes: u64, max_send_message_bytes: u64 }
```

<div class="ref-members" id="of-grpc-EnvelopeLimits">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-EnvelopeLimits-default" data-of="grpc.EnvelopeLimits"><a class="ref-name" href="#grpc-EnvelopeLimits-default">grpc.EnvelopeLimits.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/envelope.blood#L13" target="_blank" rel="noopener" title="grpc.EnvelopeLimits.default on GitHub">pkg/grpc/envelope.blood ↗</a></div>

```blood sig
pub fn grpc.EnvelopeLimits.default() -> EnvelopeLimits
```

</div>

<div class="ref-item" id="grpc-Metadata"><a class="ref-name" href="#grpc-Metadata">grpc.Metadata</a><a class="ref-of" href="#of-grpc-Metadata">13 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/metadata.blood#L4" target="_blank" rel="noopener" title="grpc.Metadata on GitHub">pkg/grpc/metadata.blood ↗</a></div>

```blood sig
pub struct grpc.Metadata
```

<div class="ref-members" id="of-grpc-Metadata">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-Metadata-append" data-of="grpc.Metadata"><a class="ref-name" href="#grpc-Metadata-append">grpc.Metadata.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/metadata.blood#L102" target="_blank" rel="noopener" title="grpc.Metadata.append on GitHub">pkg/grpc/metadata.blood ↗</a></div>

```blood sig
pub fn grpc.Metadata.append(mut m: Metadata, key: str, value: str) fails { Status }
```

Appends a text metadata value. Keys are lowercase `[0-9a-z_.-]`, never `-bin`,
never reserved protocol/connection names; values are printable ASCII without
leading or trailing ASCII spaces or tabs (RFC 9113 §8.2.1).

<div class="ref-item" id="grpc-Metadata-append_bytes" data-of="grpc.Metadata"><a class="ref-name" href="#grpc-Metadata-append_bytes">grpc.Metadata.append_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/metadata.blood#L108" target="_blank" rel="noopener" title="grpc.Metadata.append_bytes on GitHub">pkg/grpc/metadata.blood ↗</a></div>

```blood sig
pub fn grpc.Metadata.append_bytes(mut m: Metadata, key: str, value: [u8]) fails { Status }
```

Appends raw binary metadata. The key must be valid and end `-bin`.

<div class="ref-item" id="grpc-Metadata-from_wire" data-of="grpc.Metadata"><a class="ref-name" href="#grpc-Metadata-from_wire">grpc.Metadata.from_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/metadata.blood#L454" target="_blank" rel="noopener" title="grpc.Metadata.from_wire on GitHub">pkg/grpc/metadata.blood ↗</a></div>

```blood sig
pub fn grpc.Metadata.from_wire(fields: Vec<http.H2Field>) -> Metadata fails { Status }
```

<div class="ref-item" id="grpc-Metadata-get" data-of="grpc.Metadata"><a class="ref-name" href="#grpc-Metadata-get">grpc.Metadata.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/metadata.blood#L116" target="_blank" rel="noopener" title="grpc.Metadata.get on GitHub">pkg/grpc/metadata.blood ↗</a></div>

```blood sig
pub fn grpc.Metadata.get(m: Metadata, key: str) -> Option<str>
```

<div class="ref-item" id="grpc-Metadata-get_all" data-of="grpc.Metadata"><a class="ref-name" href="#grpc-Metadata-get_all">grpc.Metadata.get_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/metadata.blood#L127" target="_blank" rel="noopener" title="grpc.Metadata.get_all on GitHub">pkg/grpc/metadata.blood ↗</a></div>

```blood sig
pub fn grpc.Metadata.get_all(m: Metadata, key: str) -> Vec<str>
```

<div class="ref-item" id="grpc-Metadata-get_all_bin" data-of="grpc.Metadata"><a class="ref-name" href="#grpc-Metadata-get_all_bin">grpc.Metadata.get_all_bin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/metadata.blood#L150" target="_blank" rel="noopener" title="grpc.Metadata.get_all_bin on GitHub">pkg/grpc/metadata.blood ↗</a></div>

```blood sig
pub fn grpc.Metadata.get_all_bin(m: Metadata, key: str) -> Vec<Vec<u8>>
```

<div class="ref-item" id="grpc-Metadata-get_bin" data-of="grpc.Metadata"><a class="ref-name" href="#grpc-Metadata-get_bin">grpc.Metadata.get_bin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/metadata.blood#L139" target="_blank" rel="noopener" title="grpc.Metadata.get_bin on GitHub">pkg/grpc/metadata.blood ↗</a></div>

```blood sig
pub fn grpc.Metadata.get_bin(m: Metadata, key: str) -> Option<Vec<u8>>
```

<div class="ref-item" id="grpc-Metadata-is_empty" data-of="grpc.Metadata"><a class="ref-name" href="#grpc-Metadata-is_empty">grpc.Metadata.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/metadata.blood#L14" target="_blank" rel="noopener" title="grpc.Metadata.is_empty on GitHub">pkg/grpc/metadata.blood ↗</a></div>

```blood sig
pub fn grpc.Metadata.is_empty(m: Metadata) -> bool
```

<div class="ref-item" id="grpc-Metadata-len" data-of="grpc.Metadata"><a class="ref-name" href="#grpc-Metadata-len">grpc.Metadata.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/metadata.blood#L13" target="_blank" rel="noopener" title="grpc.Metadata.len on GitHub">pkg/grpc/metadata.blood ↗</a></div>

```blood sig
pub fn grpc.Metadata.len(m: Metadata) -> u64
```

<div class="ref-item" id="grpc-Metadata-new" data-of="grpc.Metadata"><a class="ref-name" href="#grpc-Metadata-new">grpc.Metadata.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/metadata.blood#L9" target="_blank" rel="noopener" title="grpc.Metadata.new on GitHub">pkg/grpc/metadata.blood ↗</a></div>

```blood sig
pub fn grpc.Metadata.new() -> Metadata
```

<div class="ref-item" id="grpc-Metadata-push_wire_field" data-of="grpc.Metadata"><a class="ref-name" href="#grpc-Metadata-push_wire_field">grpc.Metadata.push_wire_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/metadata.blood#L411" target="_blank" rel="noopener" title="grpc.Metadata.push_wire_field on GitHub">pkg/grpc/metadata.blood ↗</a></div>

```blood sig
pub fn grpc.Metadata.push_wire_field(mut m: Metadata, name: [u8], value: [u8]) fails { Status }
```

Validates and appends one wire field when it is application metadata: pseudo, `grpc-*` and
transport headers are skipped; keys must be lowercase `[0-9a-z_.-]`; `-bin` values split on
commas and accept padded/unpadded Base64. Expanded entries and cumulative `32 + name + value`
bytes are bounded by `http.H2_MAX_FIELDS` and `http.H2_MAX_LIST` (failing `ResourceExhausted`
without mutating `m` on overflow).

<div class="ref-item" id="grpc-Metadata-remove" data-of="grpc.Metadata"><a class="ref-name" href="#grpc-Metadata-remove">grpc.Metadata.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/metadata.blood#L487" target="_blank" rel="noopener" title="grpc.Metadata.remove on GitHub">pkg/grpc/metadata.blood ↗</a></div>

```blood sig
pub fn grpc.Metadata.remove(mut m: Metadata, key: str)
```

Removes every entry (text or binary) whose key equals `key` (exact byte match, matching
`Metadata.get` and `Metadata.get_all`), preserving the order of remaining entries and
recomputing the tracked wire-byte count in place without allocating.

<div class="ref-item" id="grpc-Metadata-set" data-of="grpc.Metadata"><a class="ref-name" href="#grpc-Metadata-set">grpc.Metadata.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/metadata.blood#L500" target="_blank" rel="noopener" title="grpc.Metadata.set on GitHub">pkg/grpc/metadata.blood ↗</a></div>

```blood sig
pub fn grpc.Metadata.set(mut m: Metadata, key: str, value: str) fails { Status }
```

Replaces every existing entry matching `key` (exact byte match) with one validated text metadata
`(key, value)` entry. Validates and builds the field through the same helper as
`Metadata.append` before removing existing entries, leaving `m` unchanged on error.

</div>

<div class="ref-item" id="grpc-ReactorOptions"><a class="ref-name" href="#grpc-ReactorOptions">grpc.ReactorOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/reactor_server.blood#L51" target="_blank" rel="noopener" title="grpc.ReactorOptions on GitHub">pkg/grpc/reactor_server.blood ↗</a></div>

```blood sig
pub struct grpc.ReactorOptions { max_conns: u64, idle_timeout: std.Option<std.time.Duration> }
```

Connection-cap and idle-timeout options for `serve_reactor`.

`max_conns` caps live connections per worker and must be at least `1`.
`idle_timeout` closes a connection (call-free or holding open streams) after that duration
without I/O progress; `.None` disables it, and `.Some(d)` must be positive.

<div class="ref-item" id="grpc-Receiver"><a class="ref-name" href="#grpc-Receiver">grpc.Receiver</a><a class="ref-of" href="#of-grpc-Receiver">16 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L77" target="_blank" rel="noopener" title="grpc.Receiver on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub struct grpc.Receiver<T, D>
```

Typed receiver over one live `CallReceiver`. Holds a decoder marker (no closure), a bound,
the sticky terminal failure status, and whether the call was released. Channel-taking
terminal methods are non-consuming; consuming combinators release on every valid exit and
return a `ReceiverMismatch` raw token on a mismatched channel.

<div class="ref-members" id="of-grpc-Receiver">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-Receiver-cancel" data-of="grpc.Receiver"><a class="ref-name" href="#grpc-Receiver-cancel">grpc.Receiver.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L173" target="_blank" rel="noopener" title="grpc.Receiver.cancel on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.Receiver.cancel<T, D>(mut r: Receiver<T, D>, mut ch: Channel) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls }
```

Cancel the live call with RST_STREAM(CANCEL) while keeping the receiver alive so a later
`recv` observes `Status.cancelled`. The connection and sibling calls stay usable.

<div class="ref-item" id="grpc-Receiver-close" data-of="grpc.Receiver"><a class="ref-name" href="#grpc-Receiver-close">grpc.Receiver.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L131" target="_blank" rel="noopener" title="grpc.Receiver.close on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.Receiver.close<T, D>(mut r: Receiver<T, D>, mut ch: Channel) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls }
```

Non-consuming close. A matching channel releases its call exactly once and marks the
receiver closed; a different channel leaves both the receiver and its owning call untouched
(use `Receiver.close_checked` for an explicit rejection).

<div class="ref-item" id="grpc-Receiver-close_checked" data-of="grpc.Receiver"><a class="ref-name" href="#grpc-Receiver-close_checked">grpc.Receiver.close_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L142" target="_blank" rel="noopener" title="grpc.Receiver.close_checked on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.Receiver.close_checked<T, D>(mut r: Receiver<T, D>, mut ch: Channel) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Status }
```

Checked non-consuming close: releases a matching channel call once, or fails
`FailedPrecondition` without closing the receiver when `ch` did not open its call.

<div class="ref-item" id="grpc-Receiver-find" data-of="grpc.Receiver"><a class="ref-name" href="#grpc-Receiver-find">grpc.Receiver.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L316" target="_blank" rel="noopener" title="grpc.Receiver.find on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.Receiver.find<T, D: Decoder<T>>(move r: Receiver<T, D>, mut ch: Channel, pred: |T| -> bool fails E) -> Option<T> from {} needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Status, E, ReceiverMismatch }
```

Return the first item satisfying `pred`, deliberately cancelling the still-active call on a
match (`.Some` makes no final-status claim). `.None` drains an unbounded receiver to Ok
EOF; `take(n).find(pred)` can return `.None` at the limit without observing final status.

<div class="ref-item" id="grpc-Receiver-fold" data-of="grpc.Receiver"><a class="ref-name" href="#grpc-Receiver-fold">grpc.Receiver.fold</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L290" target="_blank" rel="noopener" title="grpc.Receiver.fold on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.Receiver.fold<T: std.Storable, D: Decoder<T>, Acc: std.Storable>(move r: Receiver<T, D>, mut ch: Channel, move init: Acc, f: |move Acc, move T| -> Acc fails E) -> Acc needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Status, E, ReceiverMismatch }
```

Fold every decoded message into `init` in pull order. Both accumulator and payload are
moved into the callback, so non-Copy accumulators and payloads need no clone.

<div class="ref-item" id="grpc-Receiver-for_each" data-of="grpc.Receiver"><a class="ref-name" href="#grpc-Receiver-for_each">grpc.Receiver.for_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L243" target="_blank" rel="noopener" title="grpc.Receiver.for_each on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.Receiver.for_each<T, D: Decoder<T>>(move r: Receiver<T, D>, mut ch: Channel, f: |T| -> () fails E) -> () needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Status, E, ReceiverMismatch }
```

Visit every decoded message in order, awaiting each callback before the next pull. Cleanup
runs on success, callback failure, decode failure and late status failure. A mismatched
channel fails `ReceiverMismatch` before any pull or callback, returning the raw call token.

<div class="ref-item" id="grpc-Receiver-for_each_if" data-of="grpc.Receiver"><a class="ref-name" href="#grpc-Receiver-for_each_if">grpc.Receiver.for_each_if</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L266" target="_blank" rel="noopener" title="grpc.Receiver.for_each_if on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.Receiver.for_each_if<T, D: Decoder<T>>(move r: Receiver<T, D>, mut ch: Channel, keep: |T| -> bool fails E, f: |T| -> () fails E) -> () needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Status, E, ReceiverMismatch }
```

`for_each` with a predicate in one pass: only items whose `keep` returns `true` reach `f`.
Both closures may fail with the same `E`; their errors propagate unchanged after cleanup.

<div class="ref-item" id="grpc-Receiver-headers" data-of="grpc.Receiver"><a class="ref-name" href="#grpc-Receiver-headers">grpc.Receiver.headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L161" target="_blank" rel="noopener" title="grpc.Receiver.headers on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.Receiver.headers<T, D>(r: Receiver<T, D>, ch: Channel) -> Option<Metadata>
```

<div class="ref-item" id="grpc-Receiver-limit" data-of="grpc.Receiver"><a class="ref-name" href="#grpc-Receiver-limit">grpc.Receiver.limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L157" target="_blank" rel="noopener" title="grpc.Receiver.limit on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.Receiver.limit<T, D>(r: Receiver<T, D>) -> TakeLimit
```

<div class="ref-item" id="grpc-Receiver-new" data-of="grpc.Receiver"><a class="ref-name" href="#grpc-Receiver-new">grpc.Receiver.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L102" target="_blank" rel="noopener" title="grpc.Receiver.new on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.Receiver.new<T, D>(call: CallReceiver, move decoder: D) -> Receiver<T, D>
```

Wrap an already-open raw call (server-stream, client-stream reply, or bidi receive half).

<div class="ref-item" id="grpc-Receiver-recover" data-of="grpc.Receiver"><a class="ref-name" href="#grpc-Receiver-recover">grpc.Receiver.recover</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L109" target="_blank" rel="noopener" title="grpc.Receiver.recover on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.Receiver.recover<T, D>(e: ReceiverMismatch, move decoder: D) -> Receiver<T, D>
```

Rebuild a receiver from a consuming combinator's mismatch token and remaining take bound,
using a fresh decoder. The call itself was never touched, so reads resume on its owning
channel; the prior decoder is already gone and the sticky failure cache starts empty.

<div class="ref-item" id="grpc-Receiver-recv" data-of="grpc.Receiver"><a class="ref-name" href="#grpc-Receiver-recv">grpc.Receiver.recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L193" target="_blank" rel="noopener" title="grpc.Receiver.recv on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.Receiver.recv<T, D: Decoder<T>>(mut r: Receiver<T, D>, mut ch: Channel) -> Option<T> from {} needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Status }
```

Pull the next decoded message. `.None` is clean Ok EOF (or a `take` limit stop, which
makes no final-status claim and leaves an active call for cleanup). A different channel
fails `FailedPrecondition` before touching the receiver or its sticky status. Any decode
or channel failure is recorded and returned as `grpc.Status`; later pulls return the same
status without pulling again.

<div class="ref-item" id="grpc-Receiver-server_stream" data-of="grpc.Receiver"><a class="ref-name" href="#grpc-Receiver-server_stream">grpc.Receiver.server_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L115" target="_blank" rel="noopener" title="grpc.Receiver.server_stream on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.Receiver.server_stream<T, D: Decoder<T>>(mut ch: Channel, path: str, request: [u8], move opts: CallOptions, move decoder: D) -> Receiver<T, D> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Status }
```

Open a server-streaming call through `Channel.server_stream` and wrap its receiver.
`request` is the already-encoded request message; `opts` follows the channel call rules.

<div class="ref-item" id="grpc-Receiver-stream_id" data-of="grpc.Receiver"><a class="ref-name" href="#grpc-Receiver-stream_id">grpc.Receiver.stream_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L153" target="_blank" rel="noopener" title="grpc.Receiver.stream_id on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.Receiver.stream_id<T, D>(r: Receiver<T, D>) -> u32
```

<div class="ref-item" id="grpc-Receiver-take" data-of="grpc.Receiver"><a class="ref-name" href="#grpc-Receiver-take">grpc.Receiver.take</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L182" target="_blank" rel="noopener" title="grpc.Receiver.take on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.Receiver.take<T, D>(move r: Receiver<T, D>, n: u64) -> Receiver<T, D>
```

Narrow the receiver's bound to the smaller of its current bound and `n` without touching
the channel. At the limit the next pull returns `.None` without another channel receive.

<div class="ref-item" id="grpc-Receiver-trailers" data-of="grpc.Receiver"><a class="ref-name" href="#grpc-Receiver-trailers">grpc.Receiver.trailers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L166" target="_blank" rel="noopener" title="grpc.Receiver.trailers on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.Receiver.trailers<T, D>(r: Receiver<T, D>, ch: Channel) -> Metadata
```

</div>

<div class="ref-item" id="grpc-ReceiverMismatch"><a class="ref-name" href="#grpc-ReceiverMismatch">grpc.ReceiverMismatch</a><a class="ref-of" href="#of-grpc-ReceiverMismatch">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L88" target="_blank" rel="noopener" title="grpc.ReceiverMismatch on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub struct grpc.ReceiverMismatch { call: CallReceiver, limit: TakeLimit }
```

A consuming combinator rejected a channel that did not open the receiver's call. Carries
the raw call token and remaining take bound; the original channel call is still live and
the previous decoder was moved into the failing combinator.

<div class="ref-members" id="of-grpc-ReceiverMismatch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-ReceiverMismatch-call" data-of="grpc.ReceiverMismatch"><a class="ref-name" href="#grpc-ReceiverMismatch-call">grpc.ReceiverMismatch.call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L93" target="_blank" rel="noopener" title="grpc.ReceiverMismatch.call on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.ReceiverMismatch.call(e: ReceiverMismatch) -> CallReceiver
```

<div class="ref-item" id="grpc-ReceiverMismatch-limit" data-of="grpc.ReceiverMismatch"><a class="ref-name" href="#grpc-ReceiverMismatch-limit">grpc.ReceiverMismatch.limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L97" target="_blank" rel="noopener" title="grpc.ReceiverMismatch.limit on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.ReceiverMismatch.limit(e: ReceiverMismatch) -> TakeLimit
```

</div>

<div class="ref-item" id="grpc-RequestHead"><a class="ref-name" href="#grpc-RequestHead">grpc.RequestHead</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L442" target="_blank" rel="noopener" title="grpc.RequestHead on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub struct grpc.RequestHead { path: str, content_type: http.h2.GrpcContentType, encoding: Compression, timeout_ns: std.Option<u64>, accepted_encodings: AcceptedEncodings, metadata: Metadata }
```

<div class="ref-item" id="grpc-ResponseHead"><a class="ref-name" href="#grpc-ResponseHead">grpc.ResponseHead</a><a class="ref-of" href="#of-grpc-ResponseHead">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L342" target="_blank" rel="noopener" title="grpc.ResponseHead on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub struct grpc.ResponseHead { http_status: u16, content_type: http.h2.GrpcContentType, encoding: Compression, metadata: Metadata }
```

<div class="ref-members" id="of-grpc-ResponseHead">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-ResponseHead-finish" data-of="grpc.ResponseHead"><a class="ref-name" href="#grpc-ResponseHead-finish">grpc.ResponseHead.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L414" target="_blank" rel="noopener" title="grpc.ResponseHead.finish on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub fn grpc.ResponseHead.finish(head: ResponseHead, trailers: Trailers) -> Status fails { Status }
```

Resolves trailers against the response head: requires an Ok status and a supported
`application/grpc` / `application/grpc+proto` content type.

</div>

<div class="ref-item" id="grpc-ServerCall"><a class="ref-name" href="#grpc-ServerCall">grpc.ServerCall</a><a class="ref-of" href="#of-grpc-ServerCall">28 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L45" target="_blank" rel="noopener" title="grpc.ServerCall on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub struct grpc.ServerCall
```

Per-call handle passed to handler hooks. Handlers queue response metadata/messages/status;
the connection driver frames and sends them after the hook returns.

<div class="ref-members" id="of-grpc-ServerCall">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-ServerCall-accepted_encodings" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-accepted_encodings">grpc.ServerCall.accepted_encodings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L146" target="_blank" rel="noopener" title="grpc.ServerCall.accepted_encodings on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.accepted_encodings(c: ServerCall) -> AcceptedEncodings
```

The peer's advertised response encodings. Identity is always available.

<div class="ref-item" id="grpc-ServerCall-clear_actions" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-clear_actions">grpc.ServerCall.clear_actions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L354" target="_blank" rel="noopener" title="grpc.ServerCall.clear_actions on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.clear_actions(mut c: ServerCall)
```

<div class="ref-item" id="grpc-ServerCall-deadline_ns" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-deadline_ns">grpc.ServerCall.deadline_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L163" target="_blank" rel="noopener" title="grpc.ServerCall.deadline_ns on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.deadline_ns(c: ServerCall) -> Option<u64>
```

Absolute monotonic-nanosecond deadline derived from `grpc-timeout`, when present.

<div class="ref-item" id="grpc-ServerCall-enable_response_encoding" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-enable_response_encoding">grpc.ServerCall.enable_response_encoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L150" target="_blank" rel="noopener" title="grpc.ServerCall.enable_response_encoding on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.enable_response_encoding(mut c: ServerCall, encoding: Compression) -> bool
```

Before headers, selects an advertised encoding or disables compression with `.Identity`.
Unsupported or late requests keep the selection. Returns whether `encoding` is active.

<div class="ref-item" id="grpc-ServerCall-encoding" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-encoding">grpc.ServerCall.encoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L126" target="_blank" rel="noopener" title="grpc.ServerCall.encoding on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.encoding(c: ServerCall) -> Compression
```

Negotiated request message encoding.

<div class="ref-item" id="grpc-ServerCall-feed_deframer" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-feed_deframer">grpc.ServerCall.feed_deframer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L364" target="_blank" rel="noopener" title="grpc.ServerCall.feed_deframer on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.feed_deframer(mut c: ServerCall, bytes: [u8], mut out: Vec<Vec<u8>>) fails { Status }
```

Decodes one request DATA fragment with a 64-message and decoded-byte per-feed queue budget.
The byte budget is `max(16 MiB, 4 * max_recv_message_bytes)`.

<div class="ref-item" id="grpc-ServerCall-finish" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-finish">grpc.ServerCall.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L243" target="_blank" rel="noopener" title="grpc.ServerCall.finish on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.finish(mut c: ServerCall, status: Status)
```

Ends the response: Trailers-Only when no headers/bytes were sent, otherwise trailing HEADERS
END_STREAM after queued DATA. Calling finish more than once is a no-op.

<div class="ref-item" id="grpc-ServerCall-finish_deframer" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-finish_deframer">grpc.ServerCall.finish_deframer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L374" target="_blank" rel="noopener" title="grpc.ServerCall.finish_deframer on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.finish_deframer(c: ServerCall) -> () fails { Status }
```

<div class="ref-item" id="grpc-ServerCall-has_pending_deframer" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-has_pending_deframer">grpc.ServerCall.has_pending_deframer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L350" target="_blank" rel="noopener" title="grpc.ServerCall.has_pending_deframer on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.has_pending_deframer(c: ServerCall) -> bool
```

True when the call's incremental gRPC deframer holds a partial frame prefix or body.

<div class="ref-item" id="grpc-ServerCall-has_sent_headers" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-has_sent_headers">grpc.ServerCall.has_sent_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L175" target="_blank" rel="noopener" title="grpc.ServerCall.has_sent_headers on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.has_sent_headers(c: ServerCall) -> bool
```

Whether initial response headers were sent.

<div class="ref-item" id="grpc-ServerCall-id" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-id">grpc.ServerCall.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L103" target="_blank" rel="noopener" title="grpc.ServerCall.id on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.id(c: ServerCall) -> u32
```

The stream id of this call (unique on its connection).

<div class="ref-item" id="grpc-ServerCall-is_closed" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-is_closed">grpc.ServerCall.is_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L167" target="_blank" rel="noopener" title="grpc.ServerCall.is_closed on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.is_closed(c: ServerCall) -> bool
```

Whether the response side has been finished (or the call was closed).

<div class="ref-item" id="grpc-ServerCall-is_deadline_due" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-is_deadline_due">grpc.ServerCall.is_deadline_due</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L388" target="_blank" rel="noopener" title="grpc.ServerCall.is_deadline_due on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.is_deadline_due(c: ServerCall, now: u64) -> bool
```

<div class="ref-item" id="grpc-ServerCall-is_request_open" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-is_request_open">grpc.ServerCall.is_request_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L171" target="_blank" rel="noopener" title="grpc.ServerCall.is_request_open on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.is_request_open(c: ServerCall) -> bool
```

Whether the client request side is still open.

<div class="ref-item" id="grpc-ServerCall-is_trailing_metadata_empty" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-is_trailing_metadata_empty">grpc.ServerCall.is_trailing_metadata_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L116" target="_blank" rel="noopener" title="grpc.ServerCall.is_trailing_metadata_empty on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.is_trailing_metadata_empty(c: ServerCall) -> bool
```

Whether no trailing metadata was attached to this call.

<div class="ref-item" id="grpc-ServerCall-limits" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-limits">grpc.ServerCall.limits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L113" target="_blank" rel="noopener" title="grpc.ServerCall.limits on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.limits(c: ServerCall) -> EnvelopeLimits
```

Envelope limits this call was created with.

<div class="ref-item" id="grpc-ServerCall-max_recv_bytes" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-max_recv_bytes">grpc.ServerCall.max_recv_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L179" target="_blank" rel="noopener" title="grpc.ServerCall.max_recv_bytes on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.max_recv_bytes(c: ServerCall) -> u64
```

Configured maximum inbound message size in bytes for this call.

<div class="ref-item" id="grpc-ServerCall-metadata" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-metadata">grpc.ServerCall.metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L122" target="_blank" rel="noopener" title="grpc.ServerCall.metadata on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.metadata(c: ServerCall) -> Metadata
```

Request application metadata (repeated text and decoded `-bin` raw bytes).

<div class="ref-item" id="grpc-ServerCall-negotiate_response_encoding" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-negotiate_response_encoding">grpc.ServerCall.negotiate_response_encoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L129" target="_blank" rel="noopener" title="grpc.ServerCall.negotiate_response_encoding on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.negotiate_response_encoding(mut c: ServerCall, preferred: Compression, accepted: AcceptedEncodings)
```

Negotiates `preferred` as the response message encoding from the peer's `grpc-accept-encoding`.

<div class="ref-item" id="grpc-ServerCall-new" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-new">grpc.ServerCall.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L71" target="_blank" rel="noopener" title="grpc.ServerCall.new on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.new(stream: u32, move path: str, move request_metadata: Metadata, encoding: Compression, deadline: Option<u64>, limits: EnvelopeLimits, request: RequestState) -> ServerCall
```

Constructs the runtime-owned call state for one accepted request head.

<div class="ref-item" id="grpc-ServerCall-path" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-path">grpc.ServerCall.path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L106" target="_blank" rel="noopener" title="grpc.ServerCall.path on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.path(c: ServerCall) -> str
```

Exact request `:path` (for example `/buildlog.v1.BuildLog/GetRun`).

<div class="ref-item" id="grpc-ServerCall-path_eq" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-path_eq">grpc.ServerCall.path_eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L109" target="_blank" rel="noopener" title="grpc.ServerCall.path_eq on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.path_eq(c: ServerCall, expected: str) -> bool
```

Compares the request `:path` against `expected` without cloning it.

<div class="ref-item" id="grpc-ServerCall-response_encoding" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-response_encoding">grpc.ServerCall.response_encoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L159" target="_blank" rel="noopener" title="grpc.ServerCall.response_encoding on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.response_encoding(c: ServerCall) -> Compression
```

Negotiated response message encoding (identity until the peer allows compression).

<div class="ref-item" id="grpc-ServerCall-send_initial_metadata" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-send_initial_metadata">grpc.ServerCall.send_initial_metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L183" target="_blank" rel="noopener" title="grpc.ServerCall.send_initial_metadata on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.send_initial_metadata(mut c: ServerCall, move metadata: Metadata) fails { Status }
```

Queues non-final initial response headers ahead of any buffered messages. May be called at most
once before initial headers are sent or the call finishes.

<div class="ref-item" id="grpc-ServerCall-send_message" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-send_message">grpc.ServerCall.send_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L212" target="_blank" rel="noopener" title="grpc.ServerCall.send_message on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.send_message(mut c: ServerCall, move payload: Vec<u8>) fails { Status }
```

Queues one response message; the runtime sends initial headers first if needed, frames the
payload with the 5-byte gRPC envelope and applies flow control on the H2Socket.

<div class="ref-item" id="grpc-ServerCall-set_trailing_metadata" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-set_trailing_metadata">grpc.ServerCall.set_trailing_metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L236" target="_blank" rel="noopener" title="grpc.ServerCall.set_trailing_metadata on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.set_trailing_metadata(mut c: ServerCall, move metadata: Metadata)
```

Replaces the trailing metadata sent with the final status. Ignored once the response is closed.

<div class="ref-item" id="grpc-ServerCall-take_actions" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-take_actions">grpc.ServerCall.take_actions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L296" target="_blank" rel="noopener" title="grpc.ServerCall.take_actions on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.take_actions(mut c: ServerCall) -> Vec<ServerAction>
```

<div class="ref-item" id="grpc-ServerCall-trailing_metadata" data-of="grpc.ServerCall"><a class="ref-name" href="#grpc-ServerCall-trailing_metadata">grpc.ServerCall.trailing_metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L119" target="_blank" rel="noopener" title="grpc.ServerCall.trailing_metadata on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerCall.trailing_metadata(c: ServerCall) -> Metadata
```

A copy of the trailing metadata attached to this call.

</div>

<div class="ref-item" id="grpc-ServerConnection"><a class="ref-name" href="#grpc-ServerConnection">grpc.ServerConnection</a><a class="ref-of" href="#of-grpc-ServerConnection">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L408" target="_blank" rel="noopener" title="grpc.ServerConnection on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub struct grpc.ServerConnection<H: ServerHandler>
```

<div class="ref-members" id="of-grpc-ServerConnection">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-ServerConnection-apply_call_actions" data-of="grpc.ServerConnection"><a class="ref-name" href="#grpc-ServerConnection-apply_call_actions">grpc.ServerConnection.apply_call_actions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L1062" target="_blank" rel="noopener" title="grpc.ServerConnection.apply_call_actions on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerConnection.apply_call_actions<H: ServerHandler>(mut c: ServerConnection<H>, mut call: ServerCall)
```

Applies queued call actions in order. A stream-local send failure closes only this call;
the connection loop keeps serving siblings. A unary identity OK message followed by `Ok`
trailers with empty metadata goes straight through the direct response writer.

<div class="ref-item" id="grpc-ServerConnection-close" data-of="grpc.ServerConnection"><a class="ref-name" href="#grpc-ServerConnection-close">grpc.ServerConnection.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L461" target="_blank" rel="noopener" title="grpc.ServerConnection.close on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerConnection.close<H: ServerHandler>(move c: ServerConnection<H>) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls }
```

Releases the H2Socket after `is_closed()` is true (or at shutdown). Any live call is
cancelled with `CancelCause.ConnectionClosed` first so handler cleanup hooks run exactly
once on this explicit close path too.

<div class="ref-item" id="grpc-ServerConnection-is_closed" data-of="grpc.ServerConnection"><a class="ref-name" href="#grpc-ServerConnection-is_closed">grpc.ServerConnection.is_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L454" target="_blank" rel="noopener" title="grpc.ServerConnection.is_closed on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerConnection.is_closed<H: ServerHandler>(c: ServerConnection<H>) -> bool
```

<div class="ref-item" id="grpc-ServerConnection-new" data-of="grpc.ServerConnection"><a class="ref-name" href="#grpc-ServerConnection-new">grpc.ServerConnection.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L429" target="_blank" rel="noopener" title="grpc.ServerConnection.new on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerConnection.new<H: ServerHandler>(move socket: http.H2Socket, move handler: H) -> ServerConnection<H>
```

<div class="ref-item" id="grpc-ServerConnection-new_with_limits" data-of="grpc.ServerConnection"><a class="ref-name" href="#grpc-ServerConnection-new_with_limits">grpc.ServerConnection.new_with_limits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L433" target="_blank" rel="noopener" title="grpc.ServerConnection.new_with_limits on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerConnection.new_with_limits<H: ServerHandler>(move socket: http.H2Socket, move handler: H, limits: EnvelopeLimits) -> ServerConnection<H>
```

<div class="ref-item" id="grpc-ServerConnection-poll" data-of="grpc.ServerConnection"><a class="ref-name" href="#grpc-ServerConnection-poll">grpc.ServerConnection.poll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L1367" target="_blank" rel="noopener" title="grpc.ServerConnection.poll on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerConnection.poll<H: ServerHandler>(mut c: ServerConnection<H>, wait_until: u64) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls }
```

One connection step: expire due calls, flush/read one H2 event or short timeout, dispatch it,
then expire any calls whose deadline passed during the wait. Never throws to the accept loop.

</div>

<div class="ref-item" id="grpc-ServerContext"><a class="ref-name" href="#grpc-ServerContext">grpc.ServerContext</a><a class="ref-of" href="#of-grpc-ServerContext">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L13" target="_blank" rel="noopener" title="grpc.ServerContext on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub struct grpc.ServerContext
```

Per-call handler context copied from `ServerCall` at hook entry. Metadata and finish
requests recorded here are committed to the real call by `grpc.internal.typed_server_complete`,
`grpc.internal.typed_server_step`, `grpc.internal.typed_server_complete_sink` or `grpc.internal.typed_server_step_sink` after
the handler returns, including on failure paths.

<div class="ref-members" id="of-grpc-ServerContext">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-ServerContext-check_deadline" data-of="grpc.ServerContext"><a class="ref-name" href="#grpc-ServerContext-check_deadline">grpc.ServerContext.check_deadline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L69" target="_blank" rel="noopener" title="grpc.ServerContext.check_deadline on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerContext.check_deadline(c: ServerContext, now_ns: u64) fails { Status }
```

Fails `DeadlineExceeded` when the request's absolute monotonic deadline has passed.

<div class="ref-item" id="grpc-ServerContext-deadline_ns" data-of="grpc.ServerContext"><a class="ref-name" href="#grpc-ServerContext-deadline_ns">grpc.ServerContext.deadline_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L44" target="_blank" rel="noopener" title="grpc.ServerContext.deadline_ns on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerContext.deadline_ns(c: ServerContext) -> Option<u64>
```

<div class="ref-item" id="grpc-ServerContext-encoding" data-of="grpc.ServerContext"><a class="ref-name" href="#grpc-ServerContext-encoding">grpc.ServerContext.encoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L43" target="_blank" rel="noopener" title="grpc.ServerContext.encoding on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerContext.encoding(c: ServerContext) -> Compression
```

<div class="ref-item" id="grpc-ServerContext-finish" data-of="grpc.ServerContext"><a class="ref-name" href="#grpc-ServerContext-finish">grpc.ServerContext.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L64" target="_blank" rel="noopener" title="grpc.ServerContext.finish on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerContext.finish(mut c: ServerContext, status: Status)
```

Requests an early finish status. The first call wins; later calls are ignored so an error
status cannot be overwritten by `Ok`.

<div class="ref-item" id="grpc-ServerContext-has_sent_headers" data-of="grpc.ServerContext"><a class="ref-name" href="#grpc-ServerContext-has_sent_headers">grpc.ServerContext.has_sent_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L45" target="_blank" rel="noopener" title="grpc.ServerContext.has_sent_headers on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerContext.has_sent_headers(c: ServerContext) -> bool
```

<div class="ref-item" id="grpc-ServerContext-id" data-of="grpc.ServerContext"><a class="ref-name" href="#grpc-ServerContext-id">grpc.ServerContext.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L40" target="_blank" rel="noopener" title="grpc.ServerContext.id on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerContext.id(c: ServerContext) -> u32
```

<div class="ref-item" id="grpc-ServerContext-is_finished" data-of="grpc.ServerContext"><a class="ref-name" href="#grpc-ServerContext-is_finished">grpc.ServerContext.is_finished</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L46" target="_blank" rel="noopener" title="grpc.ServerContext.is_finished on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerContext.is_finished(c: ServerContext) -> bool
```

<div class="ref-item" id="grpc-ServerContext-metadata" data-of="grpc.ServerContext"><a class="ref-name" href="#grpc-ServerContext-metadata">grpc.ServerContext.metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L42" target="_blank" rel="noopener" title="grpc.ServerContext.metadata on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerContext.metadata(c: ServerContext) -> Metadata
```

<div class="ref-item" id="grpc-ServerContext-path" data-of="grpc.ServerContext"><a class="ref-name" href="#grpc-ServerContext-path">grpc.ServerContext.path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L41" target="_blank" rel="noopener" title="grpc.ServerContext.path on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerContext.path(c: ServerContext) -> str
```

<div class="ref-item" id="grpc-ServerContext-send_initial_metadata" data-of="grpc.ServerContext"><a class="ref-name" href="#grpc-ServerContext-send_initial_metadata">grpc.ServerContext.send_initial_metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L50" target="_blank" rel="noopener" title="grpc.ServerContext.send_initial_metadata on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerContext.send_initial_metadata(mut c: ServerContext, move metadata: Metadata) fails { Status }
```

Queues initial response metadata once for this handler invocation. Fails if headers were
already sent on an earlier hook or metadata was already queued.

<div class="ref-item" id="grpc-ServerContext-set_trailing_metadata" data-of="grpc.ServerContext"><a class="ref-name" href="#grpc-ServerContext-set_trailing_metadata">grpc.ServerContext.set_trailing_metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L58" target="_blank" rel="noopener" title="grpc.ServerContext.set_trailing_metadata on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerContext.set_trailing_metadata(mut c: ServerContext, move metadata: Metadata)
```

Queues trailing metadata sent with the final status.

</div>

<div class="ref-item" id="grpc-ServerSink"><a class="ref-name" href="#grpc-ServerSink">grpc.ServerSink</a><a class="ref-of" href="#of-grpc-ServerSink">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L89" target="_blank" rel="noopener" title="grpc.ServerSink on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub struct grpc.ServerSink<T>
```

Typed response sink collected during one handler invocation. The sender is bounded by
`limit` messages; generated dispatchers encode and flush each message in order. Terminal
status is requested on `ServerContext.finish` or by failing `grpc.Status`.

<div class="ref-members" id="of-grpc-ServerSink">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-ServerSink-new" data-of="grpc.ServerSink"><a class="ref-name" href="#grpc-ServerSink-new">grpc.ServerSink.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L94" target="_blank" rel="noopener" title="grpc.ServerSink.new on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerSink.new<T>() -> ServerSink<T>
```

<div class="ref-item" id="grpc-ServerSink-new_bounded" data-of="grpc.ServerSink"><a class="ref-name" href="#grpc-ServerSink-new_bounded">grpc.ServerSink.new_bounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L98" target="_blank" rel="noopener" title="grpc.ServerSink.new_bounded on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerSink.new_bounded<T>(max_messages: u64) -> ServerSink<T>
```

<div class="ref-item" id="grpc-ServerSink-send" data-of="grpc.ServerSink"><a class="ref-name" href="#grpc-ServerSink-send">grpc.ServerSink.send</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L105" target="_blank" rel="noopener" title="grpc.ServerSink.send on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerSink.send<T>(mut s: ServerSink<T>, ctx: ServerContext, move msg: T) fails { Status }
```

Buffers one typed message for flushing after the hook returns. Fails `FailedPrecondition`
once `ServerContext.finish` has been called on `ctx`, or `ResourceExhausted` when the sink
reaches its message limit.

<div class="ref-item" id="grpc-ServerSink-take_messages" data-of="grpc.ServerSink"><a class="ref-name" href="#grpc-ServerSink-take_messages">grpc.ServerSink.take_messages</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L115" target="_blank" rel="noopener" title="grpc.ServerSink.take_messages on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub fn grpc.ServerSink.take_messages<T>(move s: ServerSink<T>) -> Vec<T>
```

</div>

<div class="ref-item" id="grpc-Status"><a class="ref-name" href="#grpc-Status">grpc.Status</a><a class="ref-of" href="#of-grpc-Status">28 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L53" target="_blank" rel="noopener" title="grpc.Status on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub struct grpc.Status { code: Code, message: str, details_bin: std.Option<std.Vec<u8>> }
```

A gRPC status. Success is exactly `Code.Ok`; every non-Ok code is an error value.
`details_bin` is the raw `google.rpc.Status` payload carried by
`grpc-status-details-bin`, kept verbatim for callers that decode `Any` details.

<div class="ref-members" id="of-grpc-Status">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-Status-aborted" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-aborted">grpc.Status.aborted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L120" target="_blank" rel="noopener" title="grpc.Status.aborted on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.aborted(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-already_exists" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-already_exists">grpc.Status.already_exists</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L116" target="_blank" rel="noopener" title="grpc.Status.already_exists on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.already_exists(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-cancelled" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-cancelled">grpc.Status.cancelled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L111" target="_blank" rel="noopener" title="grpc.Status.cancelled on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.cancelled(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-data_loss" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-data_loss">grpc.Status.data_loss</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L125" target="_blank" rel="noopener" title="grpc.Status.data_loss on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.data_loss(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-deadline_exceeded" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-deadline_exceeded">grpc.Status.deadline_exceeded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L114" target="_blank" rel="noopener" title="grpc.Status.deadline_exceeded on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.deadline_exceeded(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-details" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-details">grpc.Status.details</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L133" target="_blank" rel="noopener" title="grpc.Status.details on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub fn grpc.Status.details(status: Status) -> Option<Status.Details>
```

Returns typed details only for a non-Ok status with a well-formed, code-matching
payload of at most 65,536 bytes.

<div class="ref-item" id="grpc-Status-details_wire" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-details_wire">grpc.Status.details_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L108" target="_blank" rel="noopener" title="grpc.Status.details_wire on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.details_wire(s: Status) -> Option<Vec<u8>>
```

A copy of the raw `google.rpc.Status` details bytes when present.

<div class="ref-item" id="grpc-Status-ensure_ok" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-ensure_ok">grpc.Status.ensure_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L131" target="_blank" rel="noopener" title="grpc.Status.ensure_ok on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.ensure_ok(s: Status) -> Status fails { Status }
```

Returns `s` when it is OK; otherwise raises it unchanged.

<div class="ref-item" id="grpc-Status-failed_precondition" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-failed_precondition">grpc.Status.failed_precondition</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L119" target="_blank" rel="noopener" title="grpc.Status.failed_precondition on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.failed_precondition(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-from_code" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-from_code">grpc.Status.from_code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L63" target="_blank" rel="noopener" title="grpc.Status.from_code on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.from_code(code: Code) -> Status
```

<div class="ref-item" id="grpc-Status-h2_reset" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-h2_reset">grpc.Status.h2_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L214" target="_blank" rel="noopener" title="grpc.Status.h2_reset on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.h2_reset(reset_code: u32) -> Status
```

<div class="ref-item" id="grpc-Status-http_fallback" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-http_fallback">grpc.Status.http_fallback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L196" target="_blank" rel="noopener" title="grpc.Status.http_fallback on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.http_fallback(http_status: u16) -> Status
```

<div class="ref-item" id="grpc-Status-internal" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-internal">grpc.Status.internal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L123" target="_blank" rel="noopener" title="grpc.Status.internal on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.internal(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-invalid_argument" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-invalid_argument">grpc.Status.invalid_argument</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L113" target="_blank" rel="noopener" title="grpc.Status.invalid_argument on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.invalid_argument(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-is_ok" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-is_ok">grpc.Status.is_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L128" target="_blank" rel="noopener" title="grpc.Status.is_ok on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.is_ok(s: Status) -> bool
```

<div class="ref-item" id="grpc-Status-new" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-new">grpc.Status.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L59" target="_blank" rel="noopener" title="grpc.Status.new on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.new(code: Code, message: str) -> Status
```

<div class="ref-item" id="grpc-Status-not_found" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-not_found">grpc.Status.not_found</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L115" target="_blank" rel="noopener" title="grpc.Status.not_found on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.not_found(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-ok" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-ok">grpc.Status.ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L67" target="_blank" rel="noopener" title="grpc.Status.ok on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.ok() -> Status
```

<div class="ref-item" id="grpc-Status-out_of_range" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-out_of_range">grpc.Status.out_of_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L121" target="_blank" rel="noopener" title="grpc.Status.out_of_range on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.out_of_range(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-permission_denied" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-permission_denied">grpc.Status.permission_denied</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L117" target="_blank" rel="noopener" title="grpc.Status.permission_denied on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.permission_denied(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-resource_exhausted" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-resource_exhausted">grpc.Status.resource_exhausted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L118" target="_blank" rel="noopener" title="grpc.Status.resource_exhausted on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.resource_exhausted(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-unauthenticated" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-unauthenticated">grpc.Status.unauthenticated</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L126" target="_blank" rel="noopener" title="grpc.Status.unauthenticated on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.unauthenticated(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-unavailable" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-unavailable">grpc.Status.unavailable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L124" target="_blank" rel="noopener" title="grpc.Status.unavailable on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.unavailable(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-unimplemented" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-unimplemented">grpc.Status.unimplemented</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L122" target="_blank" rel="noopener" title="grpc.Status.unimplemented on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.unimplemented(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-unknown" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-unknown">grpc.Status.unknown</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L112" target="_blank" rel="noopener" title="grpc.Status.unknown on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.unknown(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-wire_code" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-wire_code">grpc.Status.wire_code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L179" target="_blank" rel="noopener" title="grpc.Status.wire_code on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.wire_code(s: Status) -> str
```

<div class="ref-item" id="grpc-Status-with_details" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-with_details">grpc.Status.with_details</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L120" target="_blank" rel="noopener" title="grpc.Status.with_details on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub fn grpc.Status.with_details(move status: Status, details: Status.Details) -> Status fails { Status }
```

Attaches typed details to a non-Ok status with a matching code.
Fails with `ResourceExhausted` if the encoded details exceed 65,536 bytes.

<div class="ref-item" id="grpc-Status-with_details_bin" data-of="grpc.Status"><a class="ref-name" href="#grpc-Status-with_details_bin">grpc.Status.with_details_bin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L101" target="_blank" rel="noopener" title="grpc.Status.with_details_bin on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Status.with_details_bin(move s: Status, details: [u8]) -> Status fails { Status }
```

Returns a copy of `s` carrying the raw serialized `google.rpc.Status` wire bytes.
When the payload is a wire-valid `google.rpc.Status`, verifies that its field 1 code
matches `s.code` (failing `Internal` on mismatch). Malformed bytes fail `Internal` for
`Ok` statuses and are preserved verbatim for non-`Ok` statuses.

</div>

<div class="ref-item" id="grpc-Status-Detail"><a class="ref-name" href="#grpc-Status-Detail">grpc.Status.Detail</a><a class="ref-of" href="#of-grpc-Status-Detail">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L20" target="_blank" rel="noopener" title="grpc.Status.Detail on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub struct grpc.Status.Detail { type_url: str, value: std.Vec<u8> }
```

The owned representation of `google.protobuf.Any`.

<div class="ref-members" id="of-grpc-Status-Detail">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-Status-Detail-decode" data-of="grpc.Status.Detail"><a class="ref-name" href="#grpc-Status-Detail-decode">grpc.Status.Detail.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L60" target="_blank" rel="noopener" title="grpc.Status.Detail.decode on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub fn grpc.Status.Detail.decode(data: [u8], options: proto.Options = proto.Options { max_message_bytes: MAX_STATUS_DETAILS_BYTES, max_fields: MAX_STATUS_DETAILS_BYTES, max_unknown_bytes: 0, discard_unknown: true, }) -> Status.Detail fails { proto.Error }
```

Decodes `google.protobuf.Any`. The last value of each singular field wins.
Unknown fields are discarded regardless of `options.discard_unknown`.

<div class="ref-item" id="grpc-Status-Detail-encode" data-of="grpc.Status.Detail"><a class="ref-name" href="#grpc-Status-Detail-encode">grpc.Status.Detail.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L40" target="_blank" rel="noopener" title="grpc.Status.Detail.encode on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub fn grpc.Status.Detail.encode(detail: Status.Detail) -> Vec<u8>
```

Encodes `google.protobuf.Any`, omitting default scalar fields.

<div class="ref-item" id="grpc-Status-Detail-write" data-of="grpc.Status.Detail"><a class="ref-name" href="#grpc-Status-Detail-write">grpc.Status.Detail.write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L34" target="_blank" rel="noopener" title="grpc.Status.Detail.write on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub fn grpc.Status.Detail.write(detail: Status.Detail, mut w: proto.Writer)
```

Appends a `google.protobuf.Any` to the writer without an enclosing field tag.

</div>

<div class="ref-item" id="grpc-Status-Details"><a class="ref-name" href="#grpc-Status-Details">grpc.Status.Details</a><a class="ref-of" href="#of-grpc-Status-Details">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L27" target="_blank" rel="noopener" title="grpc.Status.Details on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub struct grpc.Status.Details { code: i32, message: str, details: std.Vec<Detail> }
```

The owned representation of `google.rpc.Status`.

<div class="ref-members" id="of-grpc-Status-Details">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-Status-Details-decode" data-of="grpc.Status.Details"><a class="ref-name" href="#grpc-Status-Details-decode">grpc.Status.Details.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L93" target="_blank" rel="noopener" title="grpc.Status.Details.decode on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub fn grpc.Status.Details.decode(data: [u8], options: proto.Options = proto.Options { max_message_bytes: MAX_STATUS_DETAILS_BYTES, max_fields: MAX_STATUS_DETAILS_BYTES, max_unknown_bytes: 0, discard_unknown: true, }) -> Status.Details fails { proto.Error }
```

Decodes `google.rpc.Status`, retaining each `Any` in order and the last code and message.
Unknown fields are discarded regardless of `options.discard_unknown`.

<div class="ref-item" id="grpc-Status-Details-encode" data-of="grpc.Status.Details"><a class="ref-name" href="#grpc-Status-Details-encode">grpc.Status.Details.encode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L85" target="_blank" rel="noopener" title="grpc.Status.Details.encode on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub fn grpc.Status.Details.encode(details: Status.Details) -> Vec<u8>
```

Encodes `google.rpc.Status` using canonical proto3 field emission.

<div class="ref-item" id="grpc-Status-Details-write" data-of="grpc.Status.Details"><a class="ref-name" href="#grpc-Status-Details-write">grpc.Status.Details.write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L74" target="_blank" rel="noopener" title="grpc.Status.Details.write on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub fn grpc.Status.Details.write(details: Status.Details, mut w: proto.Writer)
```

Appends a `google.rpc.Status` to the writer without an enclosing field tag.

</div>

<div class="ref-item" id="grpc-TakeLimit"><a class="ref-name" href="#grpc-TakeLimit">grpc.TakeLimit</a><a class="ref-of" href="#of-grpc-TakeLimit">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L31" target="_blank" rel="noopener" title="grpc.TakeLimit on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub struct grpc.TakeLimit
```

Pure remaining-message bound for a typed receiver: `None` is unbounded; `Some(0)` refuses
the next pull without touching the channel. `take` narrows to the smaller bound and
`consume` subtracts only after one decoded item, never below zero.

<div class="ref-members" id="of-grpc-TakeLimit">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-TakeLimit-allows" data-of="grpc.TakeLimit"><a class="ref-name" href="#grpc-TakeLimit-allows">grpc.TakeLimit.allows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L54" target="_blank" rel="noopener" title="grpc.TakeLimit.allows on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.TakeLimit.allows(l: TakeLimit) -> bool
```

<div class="ref-item" id="grpc-TakeLimit-bounded" data-of="grpc.TakeLimit"><a class="ref-name" href="#grpc-TakeLimit-bounded">grpc.TakeLimit.bounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L39" target="_blank" rel="noopener" title="grpc.TakeLimit.bounded on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.TakeLimit.bounded(n: u64) -> TakeLimit
```

<div class="ref-item" id="grpc-TakeLimit-consume" data-of="grpc.TakeLimit"><a class="ref-name" href="#grpc-TakeLimit-consume">grpc.TakeLimit.consume</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L61" target="_blank" rel="noopener" title="grpc.TakeLimit.consume on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.TakeLimit.consume(l: TakeLimit) -> TakeLimit
```

<div class="ref-item" id="grpc-TakeLimit-remaining" data-of="grpc.TakeLimit"><a class="ref-name" href="#grpc-TakeLimit-remaining">grpc.TakeLimit.remaining</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L69" target="_blank" rel="noopener" title="grpc.TakeLimit.remaining on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.TakeLimit.remaining(l: TakeLimit) -> Option<u64>
```

<div class="ref-item" id="grpc-TakeLimit-take" data-of="grpc.TakeLimit"><a class="ref-name" href="#grpc-TakeLimit-take">grpc.TakeLimit.take</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L43" target="_blank" rel="noopener" title="grpc.TakeLimit.take on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.TakeLimit.take(l: TakeLimit, n: u64) -> TakeLimit
```

<div class="ref-item" id="grpc-TakeLimit-unbounded" data-of="grpc.TakeLimit"><a class="ref-name" href="#grpc-TakeLimit-unbounded">grpc.TakeLimit.unbounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood#L35" target="_blank" rel="noopener" title="grpc.TakeLimit.unbounded on GitHub">pkg/grpc/consume.blood ↗</a></div>

```blood sig
pub fn grpc.TakeLimit.unbounded() -> TakeLimit
```

</div>

<div class="ref-item" id="grpc-Trailers"><a class="ref-name" href="#grpc-Trailers">grpc.Trailers</a><a class="ref-of" href="#of-grpc-Trailers">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L184" target="_blank" rel="noopener" title="grpc.Trailers on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub struct grpc.Trailers { status: std.Option<Status>, metadata: Metadata }
```

Trailing metadata plus the optional `grpc-status` it declared. A missing status is
represented as `.None` until HTTP fallback resolves it, which always yields a failure.

<div class="ref-members" id="of-grpc-Trailers">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-Trailers-require_status" data-of="grpc.Trailers"><a class="ref-name" href="#grpc-Trailers-require_status">grpc.Trailers.require_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L328" target="_blank" rel="noopener" title="grpc.Trailers.require_status on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub fn grpc.Trailers.require_status(t: Trailers, http_status: u16) -> Status fails { Status }
```

Resolves the final status and fails for every non-Ok result, including a missing status.

<div class="ref-item" id="grpc-Trailers-status_or_fallback" data-of="grpc.Trailers"><a class="ref-name" href="#grpc-Trailers-status_or_fallback">grpc.Trailers.status_or_fallback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L319" target="_blank" rel="noopener" title="grpc.Trailers.status_or_fallback on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub fn grpc.Trailers.status_or_fallback(t: Trailers, http_status: u16) -> Status
```

Present status if any; otherwise the gRPC HTTP-to-status fallback table. A missing
status never yields `Ok` (HTTP 200 maps to `Unknown`).

</div>

<div class="ref-item" id="grpc-TrailersOnly"><a class="ref-name" href="#grpc-TrailersOnly">grpc.TrailersOnly</a><a class="ref-of" href="#of-grpc-TrailersOnly">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L420" target="_blank" rel="noopener" title="grpc.TrailersOnly on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub struct grpc.TrailersOnly { http_status: u16, content_type: http.h2.GrpcContentType, trailers: Trailers }
```

<div class="ref-members" id="of-grpc-TrailersOnly">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-TrailersOnly-finish" data-of="grpc.TrailersOnly"><a class="ref-name" href="#grpc-TrailersOnly-finish">grpc.TrailersOnly.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L436" target="_blank" rel="noopener" title="grpc.TrailersOnly.finish on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub fn grpc.TrailersOnly.finish(t: TrailersOnly) -> Status fails { Status }
```

Resolves a Trailers-Only response; missing status fails via HTTP fallback.

</div>

<div class="ref-item" id="grpc-TypedUnary"><a class="ref-name" href="#grpc-TypedUnary">grpc.TypedUnary</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed.blood#L9" target="_blank" rel="noopener" title="grpc.TypedUnary on GitHub">pkg/grpc/typed.blood ↗</a></div>

```blood sig
pub struct grpc.TypedUnary<T> { value: T, headers: Metadata, trailers: Metadata }
```

One typed unary reply: decoded value plus initial and trailing metadata. A unary call
with zero or more than one response message is rejected `Internal`.

<div class="ref-item" id="grpc-UnaryReply"><a class="ref-name" href="#grpc-UnaryReply">grpc.UnaryReply</a><a class="ref-of" href="#of-grpc-UnaryReply">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L14" target="_blank" rel="noopener" title="grpc.UnaryReply on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub struct grpc.UnaryReply { payload: std.Vec<u8>, headers: Metadata, trailers: Metadata }
```

Result of a unary RPC: one decoded envelope payload plus its metadata.

<div class="ref-members" id="of-grpc-UnaryReply">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-UnaryReply-headers_copy" data-of="grpc.UnaryReply"><a class="ref-name" href="#grpc-UnaryReply-headers_copy">grpc.UnaryReply.headers_copy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L277" target="_blank" rel="noopener" title="grpc.UnaryReply.headers_copy on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub fn grpc.UnaryReply.headers_copy(reply: UnaryReply) -> Metadata
```

</div>

<div class="ref-item" id="grpc-WebFrame"><a class="ref-name" href="#grpc-WebFrame">grpc.WebFrame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L32" target="_blank" rel="noopener" title="grpc.WebFrame on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub struct grpc.WebFrame { kind: grpc.WebFrame.Kind, payload: std.Vec<u8> }
```

One gRPC-Web frame with its five-byte header removed.


## Enums

<div class="ref-item" id="grpc-CallPhase"><a class="ref-name" href="#grpc-CallPhase">grpc.CallPhase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L21" target="_blank" rel="noopener" title="grpc.CallPhase on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub enum grpc.CallPhase { Open, Finished, Cancelled }
```

<div class="ref-item" id="grpc-CancelCause"><a class="ref-name" href="#grpc-CancelCause">grpc.CancelCause</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L36" target="_blank" rel="noopener" title="grpc.CancelCause on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub enum grpc.CancelCause { Reset { code: u32 }, DeadlineExceeded, ConnectionClosed, ProtocolError }
```

Why a call ended without a server `finish`.

<div class="ref-item" id="grpc-Code"><a class="ref-name" href="#grpc-Code">grpc.Code</a><a class="ref-of" href="#of-grpc-Code">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L5" target="_blank" rel="noopener" title="grpc.Code on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub enum grpc.Code { Ok, Cancelled, Unknown, InvalidArgument, DeadlineExceeded, NotFound, AlreadyExists, PermissionDenied, ResourceExhausted, FailedPrecondition, Aborted, OutOfRange, Unimplemented, Internal, Unavailable, DataLoss, Unauthenticated }
```

<div class="ref-members" id="of-grpc-Code">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-Code-from_h2_reset" data-of="grpc.Code"><a class="ref-name" href="#grpc-Code-from_h2_reset">grpc.Code.from_h2_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L204" target="_blank" rel="noopener" title="grpc.Code.from_h2_reset on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Code.from_h2_reset(reset_code: u32) -> Code
```

Maps a peer HTTP/2 RST_STREAM or GOAWAY error code when no grpc-status arrived.

<div class="ref-item" id="grpc-Code-from_http_status" data-of="grpc.Code"><a class="ref-name" href="#grpc-Code-from_http_status">grpc.Code.from_http_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L185" target="_blank" rel="noopener" title="grpc.Code.from_http_status on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Code.from_http_status(http_status: u16) -> Code
```

gRPC HTTP-to-status fallback when `grpc-status` is absent. Only HTTP 200 maps
nowhere special: every value, including 200, maps to a non-Ok failure code.

<div class="ref-item" id="grpc-Code-from_u8" data-of="grpc.Code"><a class="ref-name" href="#grpc-Code-from_u8">grpc.Code.from_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L37" target="_blank" rel="noopener" title="grpc.Code.from_u8 on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Code.from_u8(n: u8) -> Option<Code>
```

<div class="ref-item" id="grpc-Code-from_wire" data-of="grpc.Code"><a class="ref-name" href="#grpc-Code-from_wire">grpc.Code.from_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L161" target="_blank" rel="noopener" title="grpc.Code.from_wire on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Code.from_wire(raw: [u8]) -> Option<Code>
```

Strict wire code: 0..=16 as ASCII digits without leading zeros or whitespace.

<div class="ref-item" id="grpc-Code-to_u8" data-of="grpc.Code"><a class="ref-name" href="#grpc-Code-to_u8">grpc.Code.to_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L27" target="_blank" rel="noopener" title="grpc.Code.to_u8 on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.Code.to_u8(code: Code) -> u8
```

</div>

<div class="ref-item" id="grpc-Compression"><a class="ref-name" href="#grpc-Compression">grpc.Compression</a><a class="ref-of" href="#of-grpc-Compression">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/compression.blood#L5" target="_blank" rel="noopener" title="grpc.Compression on GitHub">pkg/grpc/compression.blood ↗</a></div>

```blood sig
pub enum grpc.Compression { Identity, Gzip, Deflate, Zstd }
```

<div class="ref-members" id="of-grpc-Compression">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="grpc-Compression-from_wire" data-of="grpc.Compression"><a class="ref-name" href="#grpc-Compression-from_wire">grpc.Compression.from_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/compression.blood#L29" target="_blank" rel="noopener" title="grpc.Compression.from_wire on GitHub">pkg/grpc/compression.blood ↗</a></div>

```blood sig
pub fn grpc.Compression.from_wire(raw: [u8]) -> Option<Compression>
```

<div class="ref-item" id="grpc-Compression-wire_name" data-of="grpc.Compression"><a class="ref-name" href="#grpc-Compression-wire_name">grpc.Compression.wire_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/compression.blood#L20" target="_blank" rel="noopener" title="grpc.Compression.wire_name on GitHub">pkg/grpc/compression.blood ↗</a></div>

```blood sig
pub fn grpc.Compression.wire_name(c: Compression) -> str
```

</div>

<div class="ref-item" id="grpc-Deadline"><a class="ref-name" href="#grpc-Deadline">grpc.Deadline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/options.blood#L5" target="_blank" rel="noopener" title="grpc.Deadline on GitHub">pkg/grpc/options.blood ↗</a></div>

```blood sig
pub enum grpc.Deadline { None, Timeout { ns: u64 }, At { unix_ns: u64 } }
```

<div class="ref-item" id="grpc-RequestState"><a class="ref-name" href="#grpc-RequestState">grpc.RequestState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood#L30" target="_blank" rel="noopener" title="grpc.RequestState on GitHub">pkg/grpc/stream.blood ↗</a></div>

```blood sig
pub enum grpc.RequestState { Open, HalfClosed }
```

Whether the client request side of a stream remains open for more messages
or has been ended (`END_STREAM`).

<div class="ref-item" id="grpc-ServerAction"><a class="ref-name" href="#grpc-ServerAction">grpc.ServerAction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood#L28" target="_blank" rel="noopener" title="grpc.ServerAction on GitHub">pkg/grpc/server.blood ↗</a></div>

```blood sig
pub enum grpc.ServerAction { InitialMetadata { metadata: Metadata }, Message { payload: std.Vec<u8> }, Trailers { status: Status, metadata: Metadata } }
```

One queued response activity inside a call, applied to the H2Socket in order.

<div class="ref-item" id="grpc-ServerEnd"><a class="ref-name" href="#grpc-ServerEnd">grpc.ServerEnd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L80" target="_blank" rel="noopener" title="grpc.ServerEnd on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub enum grpc.ServerEnd { Finished, Failed, Cancelled { cause: CancelCause } }
```

Why the typed dispatcher is dropping its per-call state. `Finished` is a server-requested
finish, `Failed` is a handler/request-decode/protocol failure, and `Cancelled` carries the
runtime reset, deadline or connection loss cause.

<div class="ref-item" id="grpc-WebFrame-Kind"><a class="ref-name" href="#grpc-WebFrame-Kind">grpc.WebFrame.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L23" target="_blank" rel="noopener" title="grpc.WebFrame.Kind on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub enum grpc.WebFrame.Kind { Data, CompressedData, Trailers, CompressedTrailers }
```

The frame flag distinguishes DATA from trailers and marks compressed payloads.

<div class="ref-item" id="grpc-WebMode"><a class="ref-name" href="#grpc-WebMode">grpc.WebMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L16" target="_blank" rel="noopener" title="grpc.WebMode on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub enum grpc.WebMode { Binary, Text }
```

The content type selects binary frames or a Base64 text body.


## Functions

<div class="ref-item" id="grpc-accept_encoding_wire"><a class="ref-name" href="#grpc-accept_encoding_wire">grpc.accept_encoding_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/compression.blood#L39" target="_blank" rel="noopener" title="grpc.accept_encoding_wire on GitHub">pkg/grpc/compression.blood ↗</a></div>

```blood sig
pub fn grpc.accept_encoding_wire() -> str
```

<div class="ref-item" id="grpc-accepted_encodings"><a class="ref-name" href="#grpc-accepted_encodings">grpc.accepted_encodings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/compression.blood#L128" target="_blank" rel="noopener" title="grpc.accepted_encodings on GitHub">pkg/grpc/compression.blood ↗</a></div>

```blood sig
pub fn grpc.accepted_encodings(fields: [http.H2Field]) -> AcceptedEncodings
```

Combines the supported codecs listed across all `grpc-accept-encoding` fields.

<div class="ref-item" id="grpc-decode_status_message"><a class="ref-name" href="#grpc-decode_status_message">grpc.decode_status_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L396" target="_blank" rel="noopener" title="grpc.decode_status_message on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.decode_status_message(raw: [u8]) -> str
```

Tolerant `grpc-message` decode: valid `%XX` escapes decode, malformed `%` sequences
stay literal, and ill-formed UTF-8 becomes U+FFFD. Never fails.

<div class="ref-item" id="grpc-decode_web_frames"><a class="ref-name" href="#grpc-decode_web_frames">grpc.decode_web_frames</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L106" target="_blank" rel="noopener" title="grpc.decode_web_frames on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub fn grpc.decode_web_frames(bytes: [u8], max_frame_bytes: Option<u64>, max_frames: u64) -> Vec<WebFrame> fails { Status }
```

Decodes a complete gRPC-Web binary body. None disables the per-frame byte limit, while
Some(0) permits only empty frames. max_frames == 0 permits no frames. One terminal trailer
frame is permitted; DATA after it, repeated trailers, and truncation are errors.
Compressed DATA and trailer payloads remain compressed.

<div class="ref-item" id="grpc-decode_web_text"><a class="ref-name" href="#grpc-decode_web_text">grpc.decode_web_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L219" target="_blank" rel="noopener" title="grpc.decode_web_text on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub fn grpc.decode_web_text(text: [u8]) -> Vec<u8> fails { Status }
```

Decodes complete quartets of strict standard Base64. A padded quartet ends one chunk, so
independently padded chunks may be concatenated as produced by incremental gRPC-Web peers.

<div class="ref-item" id="grpc-encode_status_message"><a class="ref-name" href="#grpc-encode_status_message">grpc.encode_status_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L338" target="_blank" rel="noopener" title="grpc.encode_status_message on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub fn grpc.encode_status_message(message: str) -> str
```

Percent-encodes a status message for `grpc-message`: bytes 0x20..=0x24 and
0x26..=0x7E pass raw, except leading/trailing spaces (invalid in HTTP/2 field
values); `%`, controls, edge spaces and all non-ASCII bytes become uppercase `%XX`.

<div class="ref-item" id="grpc-encode_web_data"><a class="ref-name" href="#grpc-encode_web_data">grpc.encode_web_data</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L59" target="_blank" rel="noopener" title="grpc.encode_web_data on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub fn grpc.encode_web_data(payload: [u8]) -> Vec<u8> fails { Status }
```

Frames an uncompressed DATA payload with the shared five-byte gRPC envelope writer.

<div class="ref-item" id="grpc-encode_web_text"><a class="ref-name" href="#grpc-encode_web_text">grpc.encode_web_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L213" target="_blank" rel="noopener" title="grpc.encode_web_text on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub fn grpc.encode_web_text(bytes: [u8]) -> str
```

Encodes a complete binary gRPC-Web body using RFC 4648 standard Base64 with padding.

<div class="ref-item" id="grpc-encode_web_trailers"><a class="ref-name" href="#grpc-encode_web_trailers">grpc.encode_web_trailers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L98" target="_blank" rel="noopener" title="grpc.encode_web_trailers on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub fn grpc.encode_web_trailers(status: Status, move metadata: Metadata) -> Vec<u8> fails { Status }
```

Encodes native status and trailing metadata as one uncompressed gRPC-Web trailer frame.
Rejects forbidden HTTP trailers and wire-derived text metadata outside printable ASCII.

<div class="ref-item" id="grpc-format_timeout_wire"><a class="ref-name" href="#grpc-format_timeout_wire">grpc.format_timeout_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/options.blood#L89" target="_blank" rel="noopener" title="grpc.format_timeout_wire on GitHub">pkg/grpc/options.blood ↗</a></div>

```blood sig
pub fn grpc.format_timeout_wire(ns: u64) -> str
```

Canonical wire timeout: max 8 digits and one unit. Prefers the coarsest exact unit;
otherwise the finest unit that fits 8 digits, rounded up so a deadline never shortens.

<div class="ref-item" id="grpc-frame_message"><a class="ref-name" href="#grpc-frame_message">grpc.frame_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/envelope.blood#L27" target="_blank" rel="noopener" title="grpc.frame_message on GitHub">pkg/grpc/envelope.blood ↗</a></div>

```blood sig
pub fn grpc.frame_message(payload: [u8], encoding: Compression, limits: EnvelopeLimits) -> Vec<u8> fails { Status }
```

Frames one payload into the 5-byte gRPC envelope: flag, big-endian u32 length, bytes.
Non-identity encodings compress the payload and set the flag; identity leaves it raw.

<div class="ref-item" id="grpc-negotiate_accepts"><a class="ref-name" href="#grpc-negotiate_accepts">grpc.negotiate_accepts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/compression.blood#L140" target="_blank" rel="noopener" title="grpc.negotiate_accepts on GitHub">pkg/grpc/compression.blood ↗</a></div>

```blood sig
pub fn grpc.negotiate_accepts(preferred: Compression, accepted: AcceptedEncodings) -> Compression
```

Picks `preferred` when the peer's accept-encoding policy allows it; identity remains
the passthrough fallback.

<div class="ref-item" id="grpc-negotiate_compression"><a class="ref-name" href="#grpc-negotiate_compression">grpc.negotiate_compression</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/compression.blood#L150" target="_blank" rel="noopener" title="grpc.negotiate_compression on GitHub">pkg/grpc/compression.blood ↗</a></div>

```blood sig
pub fn grpc.negotiate_compression(preferred: Compression, peer_fields: Vec<http.H2Field>) -> Compression
```

Picks `preferred` when the peer advertises it; identity always remains available.

<div class="ref-item" id="grpc-parse_encoding"><a class="ref-name" href="#grpc-parse_encoding">grpc.parse_encoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/compression.blood#L157" target="_blank" rel="noopener" title="grpc.parse_encoding on GitHub">pkg/grpc/compression.blood ↗</a></div>

```blood sig
pub fn grpc.parse_encoding(fields: Vec<http.H2Field>) -> Compression fails { Status }
```

Reads the single `grpc-encoding` field: absent is identity; unknown or malformed
selections fail `Unimplemented` so the caller advertises its supported encodings, and duplicate
selections fail `Internal`.

<div class="ref-item" id="grpc-parse_request_headers"><a class="ref-name" href="#grpc-parse_request_headers">grpc.parse_request_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L454" target="_blank" rel="noopener" title="grpc.parse_request_headers on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub fn grpc.parse_request_headers(fields: Vec<http.H2Field>) -> RequestHead fails { Status }
```

Parses a gRPC request header block for a server. Method must be exact POST, path a
visible `/service/method`, content type gRPC (parameters allowed), only valid request
pseudo headers, encoding supported and timeout well formed. One pass over `fields`.

<div class="ref-item" id="grpc-parse_response_headers"><a class="ref-name" href="#grpc-parse_response_headers">grpc.parse_response_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L352" target="_blank" rel="noopener" title="grpc.parse_response_headers on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub fn grpc.parse_response_headers(fields: Vec<http.H2Field>) -> ResponseHead fails { Status }
```

Parses non-final response initial HEADERS. `grpc-status`, `grpc-message`,
`grpc-status-details-bin` and non-`:status` pseudo headers here are protocol errors;
use `parse_trailers_only` when the initial HEADERS also carried END_STREAM.

<div class="ref-item" id="grpc-parse_timeout_wire"><a class="ref-name" href="#grpc-parse_timeout_wire">grpc.parse_timeout_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/options.blood#L138" target="_blank" rel="noopener" title="grpc.parse_timeout_wire on GitHub">pkg/grpc/options.blood ↗</a></div>

```blood sig
pub fn grpc.parse_timeout_wire(raw: str) -> Option<u64>
```

Strict `grpc-timeout`: 1..=8 ASCII digits followed by H, M, S, m, u or n.
Values larger than a `u64` nanosecond duration saturate to `u64.MAX` so an
oversized deadline never wraps short.

<div class="ref-item" id="grpc-parse_trailers"><a class="ref-name" href="#grpc-parse_trailers">grpc.parse_trailers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L311" target="_blank" rel="noopener" title="grpc.parse_trailers on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub fn grpc.parse_trailers(fields: Vec<http.H2Field>) -> Trailers fails { Status }
```

Parses strict `grpc-status`, tolerant percent-decoded `grpc-message`, raw
`grpc-status-details-bin` and application metadata. Pseudo headers are refused.
Fails with `ResourceExhausted` if `grpc-status-details-bin` decodes to over 65,536 bytes.

<div class="ref-item" id="grpc-parse_trailers_only"><a class="ref-name" href="#grpc-parse_trailers_only">grpc.parse_trailers_only</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L428" target="_blank" rel="noopener" title="grpc.parse_trailers_only on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub fn grpc.parse_trailers_only(fields: Vec<http.H2Field>) -> TrailersOnly fails { Status }
```

Parses a single HEADERS(END_STREAM) Trailers-Only response (typically an immediate error).
Fails with `ResourceExhausted` if `grpc-status-details-bin` decodes to over 65,536 bytes.

<div class="ref-item" id="grpc-parse_web_content_type"><a class="ref-name" href="#grpc-parse_web_content_type">grpc.parse_web_content_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L39" target="_blank" rel="noopener" title="grpc.parse_web_content_type on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub fn grpc.parse_web_content_type(content_type: str) -> Option<WebMode>
```

Parses a gRPC-Web content type case-insensitively, ignoring media-type parameters.
Native application/grpc content types are not gRPC-Web and return None.

<div class="ref-item" id="grpc-parse_web_trailers"><a class="ref-name" href="#grpc-parse_web_trailers">grpc.parse_web_trailers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L194" target="_blank" rel="noopener" title="grpc.parse_web_trailers on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub fn grpc.parse_web_trailers(payload: [u8]) -> Trailers fails { Status }
```

Parses strict HTTP/1.1-style trailer lines through the native gRPC trailer parser.
Empty input and a missing final CRLF are accepted. Every nonempty line is name:value with
lowercase metadata names and printable ASCII values; at most one SP or HTAB follows the colon.
HTTP forbids fields such as `te` in trailers. All fields count toward the HTTP/2 limits.

<div class="ref-item" id="grpc-request_headers"><a class="ref-name" href="#grpc-request_headers">grpc.request_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L94" target="_blank" rel="noopener" title="grpc.request_headers on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub fn grpc.request_headers(method_path: str, scheme: str, authority: str, move options: CallOptions, now_unix_ns: u64) -> Vec<http.H2Field> fails { Status }
```

Builds a complete HTTP/2 gRPC request header block: pseudo headers first, then
`te: trailers`, content type, accept encoding, timeout/encoding and metadata.

<div class="ref-item" id="grpc-response_headers"><a class="ref-name" href="#grpc-response_headers">grpc.response_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L128" target="_blank" rel="noopener" title="grpc.response_headers on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub fn grpc.response_headers(encoding: Compression, move metadata: Metadata) -> Vec<http.H2Field>
```

Builds server initial response headers (not Trailers-Only).

<div class="ref-item" id="grpc-response_trailers"><a class="ref-name" href="#grpc-response_trailers">grpc.response_trailers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L145" target="_blank" rel="noopener" title="grpc.response_trailers on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub fn grpc.response_trailers(status: Status, move metadata: Metadata) -> Vec<http.H2Field>
```

Builds trailing headers: `grpc-status`, optional percent-encoded `grpc-message`,
optional `grpc-status-details-bin`, metadata.

<div class="ref-item" id="grpc-serve_reactor"><a class="ref-name" href="#grpc-serve_reactor">grpc.serve_reactor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/reactor_server.blood#L1114" target="_blank" rel="noopener" title="grpc.serve_reactor on GitHub">pkg/grpc/reactor_server.blood ↗</a></div>

```blood sig
pub fn grpc.serve_reactor<H: ServerHandler + std.Storable>(addr: u32, port: u16, workers: u64, options: ReactorOptions = ReactorOptions {}, make_handler: |u64| -> H from {}) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.tasks.Tasks } fails { std.sys.IoError }
```

Serves full unary and streaming gRPC calls on `workers` event-loop workers (using
`SO_REUSEPORT` shards on Linux and an acceptor + worker pool elsewhere) until a worker fails or the
task scope around the server is cancelled.
Responses default to `identity` encoding (matching `serve_unary_reactor` and gRPC convention:
`grpc-accept-encoding` advertises client decoder support rather than requesting compression).
Before sending headers, handlers can use `ServerCall.enable_response_encoding` to select
any codec the peer accepts. Payloads of 20 bytes or fewer, or those that do not shrink,
still use uncompressed frames. For `workers > 1`, prefer
[`std.tasks.PoolTasks`](std-tasks.html#std-tasks-PoolTasks) (with `width >= workers` on Linux
`SO_REUSEPORT`, and `width > workers` on the acceptor-plus-workers path).
Retained request metadata (plus `:path`) is capped at 1 MiB per connection and 16 MiB per
worker (excess calls fail with `ResourceExhausted`). `options` configures the per-worker live
connection cap (default `1024`, must be `>= 1`) and connection idle timeout (default 300 s;
`.None` disables; `.Some` must be positive), failing with `IoKind.Invalid` otherwise.

<div class="ref-item" id="grpc-serve_unary_reactor"><a class="ref-name" href="#grpc-serve_unary_reactor">grpc.serve_unary_reactor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/reactor_server.blood#L1169" target="_blank" rel="noopener" title="grpc.serve_unary_reactor on GitHub">pkg/grpc/reactor_server.blood ↗</a></div>

```blood sig
pub fn grpc.serve_unary_reactor<H: FastUnaryHandler + std.Storable>(addr: u32, port: u16, workers: u64, make_handler: |u64| -> H from {}) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.tasks.Tasks } fails { std.sys.IoError }
```

Serves unary gRPC connections over `workers` fast-path workers (`io_uring` when available on
Linux, falling back to [`std.sys.Poll`](std-sys.html#std-sys-Poll)), as long as `serve_reactor` does. For `workers > 1`, prefer
[`std.tasks.PoolTasks`](std-tasks.html#std-tasks-PoolTasks) (with `width >= workers` on Linux
`SO_REUSEPORT`, and `width > workers` on the acceptor-plus-workers path).
Caps live connections at 1024 per worker and closes connections (call-free or holding open
calls) after 5 minutes without I/O progress on both the `io_uring` and [`std.sys.Poll`](std-sys.html#std-sys-Poll) paths.

<div class="ref-item" id="grpc-trailers_only_headers"><a class="ref-name" href="#grpc-trailers_only_headers">grpc.trailers_only_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L168" target="_blank" rel="noopener" title="grpc.trailers_only_headers on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub fn grpc.trailers_only_headers(status: Status, move metadata: Metadata) -> Vec<http.H2Field>
```

Builds a Trailers-Only block. Only `Unimplemented` advertises supported encodings.


## Constants

<div class="ref-item" id="grpc-BAD_REQUEST_TYPE_URL"><a class="ref-name" href="#grpc-BAD_REQUEST_TYPE_URL">grpc.BAD_REQUEST_TYPE_URL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L10" target="_blank" rel="noopener" title="grpc.BAD_REQUEST_TYPE_URL on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub const grpc.BAD_REQUEST_TYPE_URL: str
```

<div class="ref-item" id="grpc-CODE_COUNT"><a class="ref-name" href="#grpc-CODE_COUNT">grpc.CODE_COUNT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood#L25" target="_blank" rel="noopener" title="grpc.CODE_COUNT on GitHub">pkg/grpc/status.blood ↗</a></div>

```blood sig
pub const grpc.CODE_COUNT: u64
```

<div class="ref-item" id="grpc-CONTENT_TYPE_GRPC"><a class="ref-name" href="#grpc-CONTENT_TYPE_GRPC">grpc.CONTENT_TYPE_GRPC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L4" target="_blank" rel="noopener" title="grpc.CONTENT_TYPE_GRPC on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub const grpc.CONTENT_TYPE_GRPC: str
```

<div class="ref-item" id="grpc-CONTENT_TYPE_PROTO"><a class="ref-name" href="#grpc-CONTENT_TYPE_PROTO">grpc.CONTENT_TYPE_PROTO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood#L5" target="_blank" rel="noopener" title="grpc.CONTENT_TYPE_PROTO on GitHub">pkg/grpc/protocol.blood ↗</a></div>

```blood sig
pub const grpc.CONTENT_TYPE_PROTO: str
```

<div class="ref-item" id="grpc-CONTENT_TYPE_WEB"><a class="ref-name" href="#grpc-CONTENT_TYPE_WEB">grpc.CONTENT_TYPE_WEB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L4" target="_blank" rel="noopener" title="grpc.CONTENT_TYPE_WEB on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub const grpc.CONTENT_TYPE_WEB: str
```

<div class="ref-item" id="grpc-CONTENT_TYPE_WEB_PROTO"><a class="ref-name" href="#grpc-CONTENT_TYPE_WEB_PROTO">grpc.CONTENT_TYPE_WEB_PROTO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L5" target="_blank" rel="noopener" title="grpc.CONTENT_TYPE_WEB_PROTO on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub const grpc.CONTENT_TYPE_WEB_PROTO: str
```

<div class="ref-item" id="grpc-CONTENT_TYPE_WEB_TEXT"><a class="ref-name" href="#grpc-CONTENT_TYPE_WEB_TEXT">grpc.CONTENT_TYPE_WEB_TEXT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L6" target="_blank" rel="noopener" title="grpc.CONTENT_TYPE_WEB_TEXT on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub const grpc.CONTENT_TYPE_WEB_TEXT: str
```

<div class="ref-item" id="grpc-CONTENT_TYPE_WEB_TEXT_PROTO"><a class="ref-name" href="#grpc-CONTENT_TYPE_WEB_TEXT_PROTO">grpc.CONTENT_TYPE_WEB_TEXT_PROTO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L7" target="_blank" rel="noopener" title="grpc.CONTENT_TYPE_WEB_TEXT_PROTO on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub const grpc.CONTENT_TYPE_WEB_TEXT_PROTO: str
```

<div class="ref-item" id="grpc-DEBUG_INFO_TYPE_URL"><a class="ref-name" href="#grpc-DEBUG_INFO_TYPE_URL">grpc.DEBUG_INFO_TYPE_URL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L11" target="_blank" rel="noopener" title="grpc.DEBUG_INFO_TYPE_URL on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub const grpc.DEBUG_INFO_TYPE_URL: str
```

<div class="ref-item" id="grpc-ERROR_INFO_TYPE_URL"><a class="ref-name" href="#grpc-ERROR_INFO_TYPE_URL">grpc.ERROR_INFO_TYPE_URL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L8" target="_blank" rel="noopener" title="grpc.ERROR_INFO_TYPE_URL on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub const grpc.ERROR_INFO_TYPE_URL: str
```

<div class="ref-item" id="grpc-HELP_TYPE_URL"><a class="ref-name" href="#grpc-HELP_TYPE_URL">grpc.HELP_TYPE_URL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L15" target="_blank" rel="noopener" title="grpc.HELP_TYPE_URL on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub const grpc.HELP_TYPE_URL: str
```

<div class="ref-item" id="grpc-LOCALIZED_MESSAGE_TYPE_URL"><a class="ref-name" href="#grpc-LOCALIZED_MESSAGE_TYPE_URL">grpc.LOCALIZED_MESSAGE_TYPE_URL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L16" target="_blank" rel="noopener" title="grpc.LOCALIZED_MESSAGE_TYPE_URL on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub const grpc.LOCALIZED_MESSAGE_TYPE_URL: str
```

<div class="ref-item" id="grpc-MAX_STATUS_DETAILS_BYTES"><a class="ref-name" href="#grpc-MAX_STATUS_DETAILS_BYTES">grpc.MAX_STATUS_DETAILS_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L6" target="_blank" rel="noopener" title="grpc.MAX_STATUS_DETAILS_BYTES on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub const grpc.MAX_STATUS_DETAILS_BYTES: u64
```

Byte limit for typed attachments and decoded `grpc-status-details-bin` trailers.

<div class="ref-item" id="grpc-PRECONDITION_FAILURE_TYPE_URL"><a class="ref-name" href="#grpc-PRECONDITION_FAILURE_TYPE_URL">grpc.PRECONDITION_FAILURE_TYPE_URL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L13" target="_blank" rel="noopener" title="grpc.PRECONDITION_FAILURE_TYPE_URL on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub const grpc.PRECONDITION_FAILURE_TYPE_URL: str
```

<div class="ref-item" id="grpc-QUOTA_FAILURE_TYPE_URL"><a class="ref-name" href="#grpc-QUOTA_FAILURE_TYPE_URL">grpc.QUOTA_FAILURE_TYPE_URL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L12" target="_blank" rel="noopener" title="grpc.QUOTA_FAILURE_TYPE_URL on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub const grpc.QUOTA_FAILURE_TYPE_URL: str
```

<div class="ref-item" id="grpc-RESOURCE_INFO_TYPE_URL"><a class="ref-name" href="#grpc-RESOURCE_INFO_TYPE_URL">grpc.RESOURCE_INFO_TYPE_URL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L14" target="_blank" rel="noopener" title="grpc.RESOURCE_INFO_TYPE_URL on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub const grpc.RESOURCE_INFO_TYPE_URL: str
```

<div class="ref-item" id="grpc-RETRY_INFO_TYPE_URL"><a class="ref-name" href="#grpc-RETRY_INFO_TYPE_URL">grpc.RETRY_INFO_TYPE_URL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood#L9" target="_blank" rel="noopener" title="grpc.RETRY_INFO_TYPE_URL on GitHub">pkg/grpc/status_details.blood ↗</a></div>

```blood sig
pub const grpc.RETRY_INFO_TYPE_URL: str
```

<div class="ref-item" id="grpc-SERVER_SINK_DEFAULT_MAX_MESSAGES"><a class="ref-name" href="#grpc-SERVER_SINK_DEFAULT_MAX_MESSAGES">grpc.SERVER_SINK_DEFAULT_MAX_MESSAGES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood#L7" target="_blank" rel="noopener" title="grpc.SERVER_SINK_DEFAULT_MAX_MESSAGES on GitHub">pkg/grpc/typed_server.blood ↗</a></div>

```blood sig
pub const grpc.SERVER_SINK_DEFAULT_MAX_MESSAGES: u64
```

Default maximum number of typed messages a single handler synchronous sink may buffer.

<div class="ref-item" id="grpc-WEB_FRAME_COMPRESSED_DATA"><a class="ref-name" href="#grpc-WEB_FRAME_COMPRESSED_DATA">grpc.WEB_FRAME_COMPRESSED_DATA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L10" target="_blank" rel="noopener" title="grpc.WEB_FRAME_COMPRESSED_DATA on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub const grpc.WEB_FRAME_COMPRESSED_DATA: u8
```

<div class="ref-item" id="grpc-WEB_FRAME_COMPRESSED_TRAILERS"><a class="ref-name" href="#grpc-WEB_FRAME_COMPRESSED_TRAILERS">grpc.WEB_FRAME_COMPRESSED_TRAILERS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L12" target="_blank" rel="noopener" title="grpc.WEB_FRAME_COMPRESSED_TRAILERS on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub const grpc.WEB_FRAME_COMPRESSED_TRAILERS: u8
```

<div class="ref-item" id="grpc-WEB_FRAME_DATA"><a class="ref-name" href="#grpc-WEB_FRAME_DATA">grpc.WEB_FRAME_DATA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L9" target="_blank" rel="noopener" title="grpc.WEB_FRAME_DATA on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub const grpc.WEB_FRAME_DATA: u8
```

<div class="ref-item" id="grpc-WEB_FRAME_TRAILERS"><a class="ref-name" href="#grpc-WEB_FRAME_TRAILERS">grpc.WEB_FRAME_TRAILERS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood#L11" target="_blank" rel="noopener" title="grpc.WEB_FRAME_TRAILERS on GitHub">pkg/grpc/web.blood ↗</a></div>

```blood sig
pub const grpc.WEB_FRAME_TRAILERS: u8
```


## Trait implementations

<p class="ref-impls"><code id="grpc-Eq_for_AcceptedEncodings">Eq for grpc.AcceptedEncodings</code> <code id="grpc-Eq_for_ActionStep">Eq for grpc.ActionStep</code> <code id="grpc-Eq_for_CallPhase">Eq for grpc.CallPhase</code> <code id="grpc-Eq_for_CallReceiver">Eq for grpc.CallReceiver</code> <code id="grpc-Eq_for_CallSender">Eq for grpc.CallSender</code> <code id="grpc-Eq_for_CancelCause">Eq for grpc.CancelCause</code> <code id="grpc-Eq_for_ChannelDeadline">Eq for grpc.ChannelDeadline</code> <code id="grpc-Eq_for_ChannelTransport">Eq for grpc.ChannelTransport</code> <code id="grpc-Eq_for_Code">Eq for grpc.Code</code> <code id="grpc-Eq_for_Compression">Eq for grpc.Compression</code> <code id="grpc-Eq_for_Deadline">Eq for grpc.Deadline</code> <code id="grpc-Eq_for_EnvelopeLimits">Eq for grpc.EnvelopeLimits</code> <code id="grpc-Eq_for_RcAcceptErr">Eq for grpc.RcAcceptErr</code> <code id="grpc-Eq_for_RcAcceptState">Eq for grpc.RcAcceptState</code> <code id="grpc-Eq_for_RcFlush">Eq for grpc.RcFlush</code> <code id="grpc-Eq_for_RcIo">Eq for grpc.RcIo</code> <code id="grpc-Eq_for_ReactorOptions">Eq for grpc.ReactorOptions</code> <code id="grpc-Eq_for_RequestState">Eq for grpc.RequestState</code> <code id="grpc-Eq_for_ResponseHeadState">Eq for grpc.ResponseHeadState</code> <code id="grpc-Eq_for_ServerEnd">Eq for grpc.ServerEnd</code> <code id="grpc-Eq_for_Status">Eq for grpc.Status</code> <code id="grpc-Eq_for_StepFinish">Eq for grpc.StepFinish</code> <code id="grpc-Eq_for_TakeLimit">Eq for grpc.TakeLimit</code> <code id="grpc-Eq_for_TrailerBlockKind">Eq for grpc.TrailerBlockKind</code> <code id="grpc-Eq_for_UringRunOutcome">Eq for grpc.UringRunOutcome</code> <code id="grpc-Eq_for_UrKickSend">Eq for grpc.UrKickSend</code> <code id="grpc-Eq_for_WebFrame">Eq for grpc.WebFrame</code> <code id="grpc-Eq_for_WebMode">Eq for grpc.WebMode</code> <code id="grpc-Hash_for_Code">Hash for grpc.Code</code> <code id="grpc-Hash_for_Compression">Hash for grpc.Compression</code> <code id="grpc-Ord_for_ChannelDeadline">Ord for grpc.ChannelDeadline</code> <code id="grpc-Ord_for_Code">Ord for grpc.Code</code> <code id="grpc-Ord_for_Compression">Ord for grpc.Compression</code> <code id="grpc-ServerResponseSink_for_ReactorSlot">impl&lt;H: ServerHandler> ServerResponseSink for grpc.ReactorSlot&lt;H></code> <code id="grpc-ServerResponseSink_for_ServerConnection">impl&lt;H: ServerHandler> ServerResponseSink for grpc.ServerConnection&lt;H></code> <code id="grpc-Show_for_AcceptedEncodings">Show for grpc.AcceptedEncodings</code> <code id="grpc-Show_for_CallPhase">Show for grpc.CallPhase</code> <code id="grpc-Show_for_CallReceiver">Show for grpc.CallReceiver</code> <code id="grpc-Show_for_CallSender">Show for grpc.CallSender</code> <code id="grpc-Show_for_CancelCause">Show for grpc.CancelCause</code> <code id="grpc-Show_for_Code">Show for grpc.Code</code> <code id="grpc-Show_for_Compression">Show for grpc.Compression</code> <code id="grpc-Show_for_Deadline">Show for grpc.Deadline</code> <code id="grpc-Show_for_EnvelopeLimits">Show for grpc.EnvelopeLimits</code> <code id="grpc-Show_for_ReactorOptions">Show for grpc.ReactorOptions</code> <code id="grpc-Show_for_RequestState">Show for grpc.RequestState</code> <code id="grpc-Show_for_ServerEnd">Show for grpc.ServerEnd</code> <code id="grpc-Show_for_Status">Show for grpc.Status</code> <code id="grpc-Show_for_TakeLimit">Show for grpc.TakeLimit</code> <code id="grpc-Show_for_WebFrame">Show for grpc.WebFrame</code> <code id="grpc-Show_for_WebMode">Show for grpc.WebMode</code> <code id="grpc-Status-Eq_for_Detail">Eq for grpc.Status.Detail</code> <code id="grpc-Status-Eq_for_Details">Eq for grpc.Status.Details</code> <code id="grpc-Status-Show_for_Detail">Show for grpc.Status.Detail</code> <code id="grpc-Status-Show_for_Details">Show for grpc.Status.Details</code> <code id="grpc-WebFrame-Eq_for_Kind">Eq for grpc.WebFrame.Kind</code> <code id="grpc-WebFrame-Show_for_Kind">Show for grpc.WebFrame.Kind</code></p>


## Files

| File | Items |
|---|---|
| [pkg/grpc/channel.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/channel.blood) | 16 |
| [pkg/grpc/client.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/client.blood) | 13 |
| [pkg/grpc/compression.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/compression.blood) | 9 |
| [pkg/grpc/consume.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/consume.blood) | 29 |
| [pkg/grpc/envelope.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/envelope.blood) | 8 |
| [pkg/grpc/metadata.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/metadata.blood) | 14 |
| [pkg/grpc/options.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/options.blood) | 14 |
| [pkg/grpc/protocol.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/protocol.blood) | 18 |
| [pkg/grpc/reactor_server.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/reactor_server.blood) | 5 |
| [pkg/grpc/reactor_server/handler.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/reactor_server/handler.blood) | 0 |
| [pkg/grpc/server.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/server.blood) | 43 |
| [pkg/grpc/status_details.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status_details.blood) | 20 |
| [pkg/grpc/status.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/status.blood) | 36 |
| [pkg/grpc/stream.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/stream.blood) | 31 |
| [pkg/grpc/typed_server.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed_server.blood) | 19 |
| [pkg/grpc/typed.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/typed.blood) | 1 |
| [pkg/grpc/uring_reactor.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/uring_reactor.blood) | 0 |
| [pkg/grpc/uring_reactor/io.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/uring_reactor/io.blood) | 0 |
| [pkg/grpc/web.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/grpc/web.blood) | 18 |
