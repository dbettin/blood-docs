---
title: grpc
description: GRPC clients and servers. 263 public items.
---

```sh
blood pkg add grpc
```

This page has the README from [pkg/grpc](https://github.com/anomalyco/blood/tree/v0.0.24/pkg/grpc) at v0.0.24, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

> [!WARNING]
> **Blood TLS is early pre-alpha and unaudited. Do not use it in production.** APIs will change.
>
> `grpc` uses TLS 1.3 via `pkg/http`, `pkg/tls/io`, and [Blood's TLS 1.3 implementation](pkg-tls) when configured with TLS. See the [security policy](https://github.com/anomalyco/blood/blob/v0.0.24/.github/SECURITY.md).

`grpc` implements gRPC over HTTP/2 (`http.H2Socket`) in pure Blood: h2c opt-in or TLS 1.3 ALPN `h2`, wire protocol, metadata, status, framing, gzip, deadlines, `Channel`, `ServerConnection`, typed helpers, generated services and affine `Receiver` combinators. `caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler]`; deps `http`, `proto`. The app owns sockets, TLS identities and the accept loop.

## Quickstart

`bproto --grpc` writes a `.grpc.blood` sidecar beside each `.pb.blood`. From the repo root:

```sh
blood build bproto.main -o target/bproto
target/bproto generate --grpc --proto-path schema --out src/generated v1/service.proto
target/bproto check --grpc --proto-path schema --out src/generated v1/service.proto
```

Operands are relative to `--proto-path`; `--out` gets deterministic `.pb.blood`, `.grpc.blood` and `bproto.manifest`. See [`apps/bproto/README.md`](https://github.com/anomalyco/blood/blob/v0.0.24/apps/bproto/README.md) for CLI, safety and exit codes.

**Deps.** Generated messages use `proto`; service sidecars use `grpc` and `proto`; methods carry `needs { std.sys.Net, std.sys.Poll, std.sys.Clock }`. Run `blood pkg add proto` and `blood pkg add grpc`. The second changes nothing at first and prints the `Dep` and `Grant` lines it needs. Paste those into the `deps` and `grants` lists in `package.blood` (in a workspace, `grants` go in `workspace.blood`), then run `blood pkg lock`. Packages in this repository use `Dep { name: "grpc", caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }` and `Dep { name: "proto", caps: [] }`. A package that sets its own `caps` needs those six there too. Add `http`, `tls`, `tls.io` (pure Blood, no `allow_ffi: true`) only when wiring sockets/TLS; `ffi: Ffi {}` is only for native FFI. `bproto` is the generator, not a runtime dependency.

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

`Receiver.close(mut ch)`/`close_checked(mut ch)` are non-consuming. Matching open receiver: release call once, mark closed; active call cancelled with `RST_STREAM(CANCEL)`; completed call releases idempotently (second close no-op; early response with pending request DATA sends `RST_STREAM(NO_ERROR)`). After close: `recv` fails `FailedPrecondition("receiver already closed")`, `cancel`/repeated close no-op, `headers`/`trailers` `.None`/empty. Different channel: `close` leaves both untouched; `close_checked` fails `FailedPrecondition("receiver belongs to a different channel")` and leaves receiver usable. Handles/receivers share the channel call entry, so repeated handle close is idempotent once gone and cancels only an active call. Raw pattern: `defer receiver.close(mut ch)`. Receiver methods live in [`consume.blood`](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood); first failure is sticky, `cancel` on the owning channel leaves the receiver alive so later `recv` observes `Status.cancelled("client cancelled")`, `take(n)` never pulls past `n` (`take(0)` never pulls), and a limit stop returns `.None` without claiming final status.

**Client streaming/bidi.** Handles have typed `send`, `finish`, `cancel`, `recv` (client-streaming `recv`/`recv_reply` enforce one reply) and consuming `.receiver()` returning the same affine `Receiver`; convert only after send/finish and never mix with handle `recv`. Handles take `mut client`. `Channel` exposes raw `open_call` (`RequestState.Open`/`.HalfClosed`), `send`, `send_last`, `half_close`, `recv`, `headers`, `trailers`, `cancel`, `release`, `server_stream`, `client_stream`, `bidi_stream`; a private nonce rejects another/stale channel (`FailedPrecondition` on send/half-close/recv; no-op cancel/release; `None`/empty metadata).

## Server handlers and lifecycle

Implement generated `<Service>Server`; pass generated `<Service>Dispatcher` to `grpc.ServerConnection` (trait in [`buildlog.grpc.blood`](https://github.com/anomalyco/blood/blob/v0.0.24/apps/bproto/generated/buildlog/v1/buildlog.grpc.blood)).

- **Shapes.** Unary/server-streaming hooks wait for clean half-close and exactly one request message (zero/multiple fail `InvalidArgument`). Client streaming calls `_open` on headers, `_message` per decoded message, `_end` at half-close (zero valid); bidi calls `_open`, `_message` per frame with immediate replies flushed before half-close, `_end` at half-close. Unknown paths fail `Unimplemented`; malformed requests fail `InvalidArgument`; handler `grpc.Status` propagates verbatim, including after a streamed prefix.
- **Pending.** `.None` from a unary/client-streaming end hook, or a streaming hook returning without `ctx.finish(...)`, leaves the call pending: dispatcher keeps a `*Pending` entry, sends no final status, and services until deadline, reset/cancel, protocol error or connection loss. No buffered request messages; per-call state lives in your service keyed by `ctx.id()`.
- **Close hook.** `rpc_<method>_close(ctx, end)` gets `ServerEnd.Finished` (server finish), `Failed` (decode/cardinality/handler), or `Cancelled { cause }` (`CancelCause.Reset { code }`, `DeadlineExceeded`, `ConnectionClosed`, `ProtocolError`). Clean per-call state on every path, including normal finish and malformed message. Cancel is notified at most once even on repeated resets/malformed frames. Explicit `conn.close()` disconnects live calls with `CancelCause.ConnectionClosed` before closing the socket (hooks run once); closing after peer disconnect does not notify twice.
- **Context.** `ServerContext` has `id()`, `path()`, `metadata()`, `encoding()`, `deadline_ns()`, `has_sent_headers()`, `is_finished()`, `send_initial_metadata(meta)` (once; repeat fails `Internal`), `set_trailing_metadata(meta)`, `finish(status)`, `check_deadline(now_ns)`. Recorded metadata commits even if the handler later fails, so trailing metadata and streamed prefixes survive a late error.
- **Sync hooks.** Every hook runs synchronously on the connection's single `ServerConnection.poll` turn and must not block; response actions queue and flush after return; streaming hooks encode/send one sink message at a time. `ServerSink<T>` defaults to `SERVER_SINK_DEFAULT_MAX_MESSAGES = 64` (`ServerSink.new_bounded(max_messages)` overrides); call `out.send(ctx, msg)` so the sink checks finish state. Exceeding the sink bound fails `ResourceExhausted("server sink message limit exceeded")`; sending after `ctx.finish(...)` fails `FailedPrecondition("call already finished")`. Runtime caps one call at 64 queued response actions and 8 MiB queued payload; a sync server-stream/bidi hook queues at most its sink bound per invocation (no parallelism or mid-hook yielding). Response gzip is negotiated from peer `grpc-accept-encoding`; tiny/incompressible responses fall back per message to identity under the negotiated gzip header.

```blood show
let dispatcher = buildlog.v1.BuildLogDispatcher.new(BuildLogService.new())
let conn = grpc.ServerConnection.new(move socket, move dispatcher)
while !conn.is_closed() {
    conn.poll(std.sys.Clock.now() + 20_000_000)
}
conn.close()
```

The app owns listener, accept loop, TLS identity/config and connection table; the runtime starts no thread/accept loop. `ServerConnection.poll` caps wait at the earliest active call deadline, treats read timeout as non-terminal, never throws to the accept loop. TLS uses `tls.ServerIdentity.from_pem(cert, key, names)`, `tls.TlsServer.from_config(tls.ServerConfig { identities, fallback: ..., alpn: ["h2"] })`, `http.accept_tls(fd, server, http.H2Config.streaming(), deadline)`; h2c uses `http.H2Socket.accept(fd, http.H2Config.streaming())`.

## Configuration

- `cleartext(host, port)`/`cleartext_url(url)` is the only h2c opt-in (no TLS fallback); private/loopback stay refused until `.with_private_ips()`. `tls(host, port, roots)`/`tls_url(url, roots)` never cleartext, verifies only the supplied `tls.TrustStore` (never system/user store), verifies `url.host` as identity and requires ALPN `h2` over TLS 1.3; no insecure-skip-verify; private/loopback also need `.with_private_ips()`.
- Hosts: bare ASCII DNS/IPv4 `[A-Za-z0-9._-]` or bracketed IPv6 literal; ports/userinfo/paths/queries/fragments/backslashes and non-ASCII/IDN fail `InvalidArgument`.
- Builders: `with_private_ips()`, `with_connect_timeout_ms(ms)` (10,000), `with_default_timeout_ms(ms)` (30,000), `without_default_timeout()`, `with_envelope_limits(EnvelopeLimits)` (4 MiB send/receive per message), `with_queue_limits(max_messages, max_bytes)` (64 / 8,388,608 per call). `Channel.open` uses `http.H2Config.streaming()`; `Channel.close(move ch)` closes the socket.
- One `Channel` owns one HTTP/2 connection and multiplexes calls interleaved on caller poll turns (no background worker); a stream-changing error fails only its call; `Channel.failure()` is sticky; reconnect with a new channel.

`CallOptions`: `with_timeout_ms`, `with_timeout_ns`, `with_deadline_unix_ms`, `with_deadline_unix_ns`, `with_compression`, `with_metadata`. Deadlines resolve against the clock at open, are sent as canonical `grpc-timeout` (1..8 digits plus unit, rounded up so they never shorten) and are enforced on every send, receive and poll. The channel default timeout applies only when `CallOptions` has no deadline; `CallOptions.default()` has no deadline, identity compression and empty metadata. Text keys are lowercase `[0-9a-z_.-]` with printable ASCII values; `-bin` keys use `append_bytes`, are sent as unpadded Standard Base64 and accept padded/unpadded Base64 (including comma-joined values) on receive. Reserved `grpc-*` and HTTP connection/host/content names are rejected. See [`options.blood`](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/options.blood), [`metadata.blood`](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/metadata.blood), [`channel.blood`](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood).

## Status, cancellation and failures

`grpc.Status` carries one of the 17 gRPC codes, a percent-encoded message and optional raw `google.rpc.Status` bytes. `Status.with_details_bin` stores accepted bytes verbatim and parses them as `google.rpc.Status` when possible: parseable field 1 code (last if repeated) must agree with `Status.code` (mismatch fails `Internal`). Malformed details fail `Internal` on `Ok` and pass through verbatim on non-Ok; known fields with conflicting wire type are skipped as unknown. `Status.details_wire` returns raw bytes; typed `google.protobuf.Any` decoding belongs to the caller's generated `pkg/proto` codecs. [`status.blood`](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood) maps HTTP fallback (`400` -> Internal, `401` -> Unauthenticated, `403` -> PermissionDenied, `404` -> Unimplemented, `429/502/503/504` -> Unavailable, all else including `200` -> Unknown) and H2 reset codes; missing `grpc-status` never yields `Ok`. Messages encode leading/trailing spaces as `%20`, and `%`, control, non-ASCII bytes as uppercase `%XX`; decoding is tolerant.

- **Trailers-Only/late errors.** Immediate errors are one `HEADERS(END_STREAM)` block; initial headers are absent (`headers()` -> `.None`). Late non-Ok trailers follow queued prefix messages, with headers/trailers still readable before release. A gRPC content-type response keeps framed DATA even on non-200 HTTP status, and explicit wire `grpc-status`/trailers stay authoritative; non-gRPC bodies are discarded and resolve via wire status or HTTP fallback instead of framing messages.
- **Deadlines/cancellation.** Expiry marks only that call `DeadlineExceeded`, drops queued DATA (refunding connection and stream flow credit) and sends one control `RST_STREAM(CANCEL)`; siblings and connection stay usable. `Channel.cancel(rx)`/`Receiver.cancel` send `RST_STREAM(CANCEL)` and make later receives fail `Cancelled("client cancelled")` stickily; explicit cancellation stays `Cancelled` even if deadline later passes. Late response bytes in `CallState.feed_data` after finish/cancel are ignored without altering queued messages or terminal status. Releasing an early response whose request DATA is pending sends `RST_STREAM(NO_ERROR)`, drops pending DATA and frees the stream slot for reuse on the same connection.

## Supported and unsupported

Supported: unary, server streaming, client streaming and bidi; incremental framing; text/binary metadata; structured metadata/trailers; deadlines and per-call cancellation; Trailers-Only and late errors; status details validation/passthrough; gzip request/response (identity fallback per message); HTTP error fallback; malformed-frame cleanup with one-shot handler cancellation and connection reuse; h2c opt-in; TLS 1.3 ALPN `h2`; generated clients/servers/dispatchers; decoder markers; affine receiver combinators with mismatch cleanup.

Not supported or bounded:

- No HTTP/1.1, h2c Upgrade, automatic TLS fallback, plaintext default, insecure skip verify or system trust store. No reconnect/retry, connection pool, load balancing, health checking, reflection, interceptors or per-call worker threads: one connection serves interleaved calls on caller poll turns; transport/EOF failure is sticky (open a new `Channel`).
- Compression is only `identity` and `gzip`; unknown/malformed/duplicate `grpc-encoding` fails (`Unimplemented`/`Internal`). `ServerConnection` selects response gzip whenever the peer advertises gzip (falling back per message to identity at or below 20 bytes or when compression expands); `serve_reactor` defaults to `identity` (matching `serve_unary_reactor`) and handlers opt in per call before headers via `ServerCall.enable_gzip_response()`. Default envelope cap is 4 MiB each direction; 4 MiB + 1 fails `ResourceExhausted` (configurable per channel/connection, subject to HTTP/2 stream buffers). `ServerConnection` and `serve_reactor` cap each request DATA feed at 64 messages and `max(16 MiB, 4 * max_recv_message_bytes)` decoded bytes, failing `ResourceExhausted` before further buffering or inflation; `serve_unary_reactor` (including its Linux `io_uring` backend) rejects a second message, including a partial trailing or follow-up frame once its 5-byte header arrives, before buffering or inflating it and maps that cardinality violation to `Internal`. Generated unary dispatchers on the general server perform their own cardinality checks after deframing. Receive queue defaults 64 messages / 8 MiB; server sink 64 messages; runtime response queue 64 actions / 8 MiB.
- Server hooks are synchronous on the connection loop and must not block; no handler parallelism or mid-hook yielding. Client-stream/bidi handling uses incremental hooks and service state keyed by `ctx.id()` (no `ServerSource` request buffer).
- Typed `google.protobuf.Any` status details are not decoded in `pkg/grpc` (raw bytes only). Generated client streaming/bidi handles expose either handle pulls or a consumed `Receiver`, not two consumers at once. If even the minimal fallback status cannot be sent, the server resets the stream `Internal`; that path is code-inspected rather than live-tested.

## Verification

Run tests normally and again prefixed with `BLOOD_RT_SCRUB=1`, using `--engine native`:

```sh
BLOOD_STD_STORE=0 BLOOD_CALLS=off blood --db target/grpc-verify/db check pkg/grpc/ pkg/proto/gen/ apps/bproto/
BLOOD_STD_STORE=0 BLOOD_CALLS=off blood --db target/grpc-verify/db test --engine native pkg/grpc/
BLOOD_STD_STORE=0 BLOOD_CALLS=off blood --db target/grpc-verify/db test --engine native pkg/proto/gen/
BLOOD_STD_STORE=0 BLOOD_CALLS=off blood --db target/grpc-verify/db test --engine native apps/bproto/
```

Run `blood map pkg/grpc` for the module map and `blood show <symbol>` for details. Tests live beside sources; fixtures live in [`apps/bproto`](https://github.com/anomalyco/blood/tree/v0.0.24/apps/bproto).

## API

Generated with `blood map` and `blood show` from blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/grpc/channel.blood](#pkg-grpc-channel-blood) | 16 |
| [pkg/grpc/client.blood](#pkg-grpc-client-blood) | 13 |
| [pkg/grpc/compression.blood](#pkg-grpc-compression-blood) | 9 |
| [pkg/grpc/consume.blood](#pkg-grpc-consume-blood) | 29 |
| [pkg/grpc/envelope.blood](#pkg-grpc-envelope-blood) | 8 |
| [pkg/grpc/metadata.blood](#pkg-grpc-metadata-blood) | 12 |
| [pkg/grpc/options.blood](#pkg-grpc-options-blood) | 14 |
| [pkg/grpc/protocol.blood](#pkg-grpc-protocol-blood) | 20 |
| [pkg/grpc/reactor_server.blood](#pkg-grpc-reactor-server-blood) | 4 |
| [pkg/grpc/reactor_server/handler.blood](#pkg-grpc-reactor-server-handler-blood) | 0 |
| [pkg/grpc/server.blood](#pkg-grpc-server-blood) | 43 |
| [pkg/grpc/status.blood](#pkg-grpc-status-blood) | 36 |
| [pkg/grpc/stream.blood](#pkg-grpc-stream-blood) | 31 |
| [pkg/grpc/typed_server.blood](#pkg-grpc-typed-server-blood) | 24 |
| [pkg/grpc/typed.blood](#pkg-grpc-typed-blood) | 4 |
| [pkg/grpc/uring_reactor.blood](#pkg-grpc-uring-reactor-blood) | 0 |
| [pkg/grpc/uring_reactor/io.blood](#pkg-grpc-uring-reactor-io-blood) | 0 |

## pkg/grpc/channel.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="grpc-Channel"><a class="ref-name" href="#grpc-Channel">grpc.Channel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood#L144" target="_blank" rel="noopener" aria-label="grpc.Channel on GitHub">source ↗</a></div>

```blood sig
pub struct Channel
```

A connected reusable gRPC client channel over one HTTP/2 connection. Serves many
sequential or multiplexed calls; call state is keyed by stream id.

<div class="ref-item" id="grpc-ChannelConfig"><a class="ref-name" href="#grpc-ChannelConfig">grpc.ChannelConfig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood#L5" target="_blank" rel="noopener" aria-label="grpc.ChannelConfig on GitHub">source ↗</a></div>

```blood sig
pub struct ChannelConfig
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="grpc-Channel-close"><a class="ref-name" href="#grpc-Channel-close">grpc.Channel.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood#L415" target="_blank" rel="noopener" aria-label="grpc.Channel.close on GitHub">source ↗</a></div>

```blood sig
pub fn Channel.close(move ch: Channel) needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

<div class="ref-item" id="grpc-Channel-failure"><a class="ref-name" href="#grpc-Channel-failure">grpc.Channel.failure</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood#L421" target="_blank" rel="noopener" aria-label="grpc.Channel.failure on GitHub">source ↗</a></div>

```blood sig
pub fn Channel.failure(ch: Channel) -> Option<Status>
```

<div class="ref-item" id="grpc-Channel-max_recv_bytes"><a class="ref-name" href="#grpc-Channel-max_recv_bytes">grpc.Channel.max_recv_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood#L338" target="_blank" rel="noopener" aria-label="grpc.Channel.max_recv_bytes on GitHub">source ↗</a></div>

```blood sig
pub fn Channel.max_recv_bytes(ch: Channel) -> u64
```

Configured maximum inbound message size in bytes for this channel.

<div class="ref-item" id="grpc-Channel-open"><a class="ref-name" href="#grpc-Channel-open">grpc.Channel.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood#L384" target="_blank" rel="noopener" aria-label="grpc.Channel.open on GitHub">source ↗</a></div>

```blood sig
pub fn Channel.open(move config: ChannelConfig) -> Channel needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random, http.HostLookup } fails { Status }
```

<div class="ref-item" id="grpc-ChannelConfig-cleartext"><a class="ref-name" href="#grpc-ChannelConfig-cleartext">grpc.ChannelConfig.cleartext</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood#L64" target="_blank" rel="noopener" aria-label="grpc.ChannelConfig.cleartext on GitHub">source ↗</a></div>

```blood sig
pub fn ChannelConfig.cleartext(host: str, port: u16) -> ChannelConfig fails { Status }
```

<div class="ref-item" id="grpc-ChannelConfig-cleartext_url"><a class="ref-name" href="#grpc-ChannelConfig-cleartext_url">grpc.ChannelConfig.cleartext_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood#L39" target="_blank" rel="noopener" aria-label="grpc.ChannelConfig.cleartext_url on GitHub">source ↗</a></div>

```blood sig
pub fn ChannelConfig.cleartext_url(move url: http.Url) -> ChannelConfig fails { Status }
```

Explicit cleartext h2c configuration for an `http://` `url` (no TLS fallback, root target
only). Private addresses (including loopback) stay refused until `with_private_ips()`.

<div class="ref-item" id="grpc-ChannelConfig-tls"><a class="ref-name" href="#grpc-ChannelConfig-tls">grpc.ChannelConfig.tls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood#L87" target="_blank" rel="noopener" aria-label="grpc.ChannelConfig.tls on GitHub">source ↗</a></div>

```blood sig
pub fn ChannelConfig.tls(host: str, port: u16, move roots: tls.TrustStore) -> ChannelConfig fails { Status }
```

<div class="ref-item" id="grpc-ChannelConfig-tls_url"><a class="ref-name" href="#grpc-ChannelConfig-tls_url">grpc.ChannelConfig.tls_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood#L77" target="_blank" rel="noopener" aria-label="grpc.ChannelConfig.tls_url on GitHub">source ↗</a></div>

```blood sig
pub fn ChannelConfig.tls_url(move url: http.Url, move roots: tls.TrustStore) -> ChannelConfig fails { Status }
```

Verified TLS configuration for an `https://` `url` (root target only): uses only `roots`,
never any system/user store, and verifies `url.host`. H2Socket.connect requires ALPN h2.

<div class="ref-item" id="grpc-ChannelConfig-with_connect_timeout_ms"><a class="ref-name" href="#grpc-ChannelConfig-with_connect_timeout_ms">grpc.ChannelConfig.with_connect_timeout_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood#L105" target="_blank" rel="noopener" aria-label="grpc.ChannelConfig.with_connect_timeout_ms on GitHub">source ↗</a></div>

```blood sig
pub fn ChannelConfig.with_connect_timeout_ms(move c: ChannelConfig, ms: u64) -> ChannelConfig
```

<div class="ref-item" id="grpc-ChannelConfig-with_default_timeout_ms"><a class="ref-name" href="#grpc-ChannelConfig-with_default_timeout_ms">grpc.ChannelConfig.with_default_timeout_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood#L111" target="_blank" rel="noopener" aria-label="grpc.ChannelConfig.with_default_timeout_ms on GitHub">source ↗</a></div>

```blood sig
pub fn ChannelConfig.with_default_timeout_ms(move c: ChannelConfig, ms: u64) -> ChannelConfig
```

<div class="ref-item" id="grpc-ChannelConfig-with_envelope_limits"><a class="ref-name" href="#grpc-ChannelConfig-with_envelope_limits">grpc.ChannelConfig.with_envelope_limits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood#L123" target="_blank" rel="noopener" aria-label="grpc.ChannelConfig.with_envelope_limits on GitHub">source ↗</a></div>

```blood sig
pub fn ChannelConfig.with_envelope_limits(move c: ChannelConfig, limits: EnvelopeLimits) -> ChannelConfig
```

<div class="ref-item" id="grpc-ChannelConfig-with_private_ips"><a class="ref-name" href="#grpc-ChannelConfig-with_private_ips">grpc.ChannelConfig.with_private_ips</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood#L98" target="_blank" rel="noopener" aria-label="grpc.ChannelConfig.with_private_ips on GitHub">source ↗</a></div>

```blood sig
pub fn ChannelConfig.with_private_ips(move c: ChannelConfig) -> ChannelConfig
```

<div class="ref-item" id="grpc-ChannelConfig-with_queue_limits"><a class="ref-name" href="#grpc-ChannelConfig-with_queue_limits">grpc.ChannelConfig.with_queue_limits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood#L129" target="_blank" rel="noopener" aria-label="grpc.ChannelConfig.with_queue_limits on GitHub">source ↗</a></div>

```blood sig
pub fn ChannelConfig.with_queue_limits(move c: ChannelConfig, max_messages: u64, max_bytes: u64) -> ChannelConfig
```

<div class="ref-item" id="grpc-ChannelConfig-without_default_timeout"><a class="ref-name" href="#grpc-ChannelConfig-without_default_timeout">grpc.ChannelConfig.without_default_timeout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/channel.blood#L117" target="_blank" rel="noopener" aria-label="grpc.ChannelConfig.without_default_timeout on GitHub">source ↗</a></div>

```blood sig
pub fn ChannelConfig.without_default_timeout(move c: ChannelConfig) -> ChannelConfig
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="grpc-Eq_for_ChannelTransport">Eq for grpc.ChannelTransport</code></p>


## pkg/grpc/client.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/client.blood)

<p class="ref-kind">Functions</p>

<div class="ref-item" id="grpc-Channel-bidi_stream"><a class="ref-name" href="#grpc-Channel-bidi_stream">grpc.Channel.bidi_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/client.blood#L317" target="_blank" rel="noopener" aria-label="grpc.Channel.bidi_stream on GitHub">source ↗</a></div>

```blood sig
pub fn Channel.bidi_stream(mut ch: Channel, path: str, move opts: CallOptions) -> (CallSender, CallReceiver) needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status }
```

Bidirectional streaming RPC: independent send/half-close and receive halves.

<div class="ref-item" id="grpc-Channel-cancel"><a class="ref-name" href="#grpc-Channel-cancel">grpc.Channel.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/client.blood#L221" target="_blank" rel="noopener" aria-label="grpc.Channel.cancel on GitHub">source ↗</a></div>

```blood sig
pub fn Channel.cancel(mut ch: Channel, receiver: CallReceiver) needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

Cancel one call with RST_STREAM(CANCEL). Later recv fails Cancelled; the connection and
sibling streams stay usable.

<div class="ref-item" id="grpc-Channel-client_stream"><a class="ref-name" href="#grpc-Channel-client_stream">grpc.Channel.client_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/client.blood#L309" target="_blank" rel="noopener" aria-label="grpc.Channel.client_stream on GitHub">source ↗</a></div>

```blood sig
pub fn Channel.client_stream(mut ch: Channel, path: str, move opts: CallOptions) -> (CallSender, CallReceiver) needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status }
```

Client-streaming RPC: returns the request sender and the eventual single reply receiver.

<div class="ref-item" id="grpc-Channel-half_close"><a class="ref-name" href="#grpc-Channel-half_close">grpc.Channel.half_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/client.blood#L128" target="_blank" rel="noopener" aria-label="grpc.Channel.half_close on GitHub">source ↗</a></div>

```blood sig
pub fn Channel.half_close(mut ch: Channel, sender: CallSender) -> () needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status }
```

Half-close the request side with an empty DATA(END_STREAM). Idempotent after close. Like
`send`, HTTP/2 `EnhanceYourCalm` leaves the stream open, `StreamClosed`/`Cancel` mark the
request side closed so `recv` returns the peer's final status, and other non-retriable
HTTP/2 errors fail and reset the stream.

<div class="ref-item" id="grpc-Channel-headers"><a class="ref-name" href="#grpc-Channel-headers">grpc.Channel.headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/client.blood#L252" target="_blank" rel="noopener" aria-label="grpc.Channel.headers on GitHub">source ↗</a></div>

```blood sig
pub fn Channel.headers(ch: Channel, receiver: CallReceiver) -> Option<Metadata>
```

<div class="ref-item" id="grpc-Channel-open_call"><a class="ref-name" href="#grpc-Channel-open_call">grpc.Channel.open_call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/client.blood#L8" target="_blank" rel="noopener" aria-label="grpc.Channel.open_call on GitHub">source ↗</a></div>

```blood sig
pub fn Channel.open_call(mut ch: Channel, path: str, move options: CallOptions, request: RequestState) -> (CallSender, CallReceiver) needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status }
```

Open a raw RPC stream without a request message. The returned sender and receiver share
one stream id in the channel's call table. Pass `.Open` to send request messages or
`.HalfClosed` to emit `END_STREAM` on the initial headers.

<div class="ref-item" id="grpc-Channel-recv"><a class="ref-name" href="#grpc-Channel-recv">grpc.Channel.recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/client.blood#L171" target="_blank" rel="noopener" aria-label="grpc.Channel.recv on GitHub">source ↗</a></div>

```blood sig
pub fn Channel.recv(mut ch: Channel, receiver: CallReceiver) -> Option<Vec<u8>> needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status }
```

Receive the next response message payload. Returns None only after Ok trailers; a
late non-Ok trailer fails after queued messages, with trailers still readable.

<div class="ref-item" id="grpc-Channel-release"><a class="ref-name" href="#grpc-Channel-release">grpc.Channel.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/client.blood#L233" target="_blank" rel="noopener" aria-label="grpc.Channel.release on GitHub">source ↗</a></div>

```blood sig
pub fn Channel.release(mut ch: Channel, receiver: CallReceiver) needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

Drop a completed call's channel state. If it was not finished, cancel its stream first.

<div class="ref-item" id="grpc-Channel-send"><a class="ref-name" href="#grpc-Channel-send">grpc.Channel.send</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/client.blood#L109" target="_blank" rel="noopener" aria-label="grpc.Channel.send on GitHub">source ↗</a></div>

```blood sig
pub fn Channel.send(mut ch: Channel, sender: CallSender, payload: [u8]) -> () needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status }
```

Send one framed request message with the request side left open. `ResourceExhausted` from
HTTP/2 `EnhanceYourCalm` (outbound send-buffer limit exceeded) leaves the stream open for
retry, a smaller payload, or explicit `cancel`/`release`; non-retriable HTTP/2 errors
fail and reset the stream.

<div class="ref-item" id="grpc-Channel-send_last"><a class="ref-name" href="#grpc-Channel-send_last">grpc.Channel.send_last</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/client.blood#L118" target="_blank" rel="noopener" aria-label="grpc.Channel.send_last on GitHub">source ↗</a></div>

```blood sig
pub fn Channel.send_last(mut ch: Channel, sender: CallSender, payload: [u8]) -> () needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status }
```

Send one framed request message and half-close the request side (DATA END_STREAM). Like
`send`, HTTP/2 `EnhanceYourCalm` leaves the stream open and non-retriable HTTP/2 errors
fail and reset the stream.

<div class="ref-item" id="grpc-Channel-server_stream"><a class="ref-name" href="#grpc-Channel-server_stream">grpc.Channel.server_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/client.blood#L292" target="_blank" rel="noopener" aria-label="grpc.Channel.server_stream on GitHub">source ↗</a></div>

```blood sig
pub fn Channel.server_stream(mut ch: Channel, path: str, request: [u8], move opts: CallOptions) -> CallReceiver needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status }
```

Server-streaming RPC: send one request message and half-close, then recv events until
Ok trailers or a status failure.

<div class="ref-item" id="grpc-Channel-trailers"><a class="ref-name" href="#grpc-Channel-trailers">grpc.Channel.trailers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/client.blood#L257" target="_blank" rel="noopener" aria-label="grpc.Channel.trailers on GitHub">source ↗</a></div>

```blood sig
pub fn Channel.trailers(ch: Channel, receiver: CallReceiver) -> Metadata
```

<div class="ref-item" id="grpc-Channel-unary"><a class="ref-name" href="#grpc-Channel-unary">grpc.Channel.unary</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/client.blood#L263" target="_blank" rel="noopener" aria-label="grpc.Channel.unary on GitHub">source ↗</a></div>

```blood sig
pub fn Channel.unary(mut ch: Channel, path: str, request: [u8], move opts: CallOptions) -> UnaryReply needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status }
```

Unary RPC: one request message, one response message, with initial headers and trailers.


## pkg/grpc/compression.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/compression.blood)

<p class="ref-kind">Enums</p>

<div class="ref-item" id="grpc-AcceptedEncodings"><a class="ref-name" href="#grpc-AcceptedEncodings">grpc.AcceptedEncodings</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/compression.blood#L12" target="_blank" rel="noopener" aria-label="grpc.AcceptedEncodings on GitHub">source ↗</a></div>

```blood sig
pub enum AcceptedEncodings { IdentityOnly, IdentityOrGzip }
```

Encodings advertised by a peer in `grpc-accept-encoding` (`identity` is always accepted).

<div class="ref-item" id="grpc-Compression"><a class="ref-name" href="#grpc-Compression">grpc.Compression</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/compression.blood#L5" target="_blank" rel="noopener" aria-label="grpc.Compression on GitHub">source ↗</a></div>

```blood sig
pub enum Compression { Identity, Gzip }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="grpc-accept_encoding_wire"><a class="ref-name" href="#grpc-accept_encoding_wire">grpc.accept_encoding_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/compression.blood#L30" target="_blank" rel="noopener" aria-label="grpc.accept_encoding_wire on GitHub">source ↗</a></div>

```blood sig
pub fn accept_encoding_wire() -> str
```

<div class="ref-item" id="grpc-Compression-from_wire"><a class="ref-name" href="#grpc-Compression-from_wire">grpc.Compression.from_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/compression.blood#L24" target="_blank" rel="noopener" aria-label="grpc.Compression.from_wire on GitHub">source ↗</a></div>

```blood sig
pub fn Compression.from_wire(raw: [u8]) -> Option<Compression>
```

<div class="ref-item" id="grpc-Compression-wire_name"><a class="ref-name" href="#grpc-Compression-wire_name">grpc.Compression.wire_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/compression.blood#L17" target="_blank" rel="noopener" aria-label="grpc.Compression.wire_name on GitHub">source ↗</a></div>

```blood sig
pub fn Compression.wire_name(c: Compression) -> str
```

<div class="ref-item" id="grpc-negotiate_accepts"><a class="ref-name" href="#grpc-negotiate_accepts">grpc.negotiate_accepts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/compression.blood#L47" target="_blank" rel="noopener" aria-label="grpc.negotiate_accepts on GitHub">source ↗</a></div>

```blood sig
pub fn negotiate_accepts(preferred: Compression, accepted: AcceptedEncodings) -> Compression
```

Picks `preferred` when the peer's accept-encoding policy allows it; identity remains
the passthrough fallback.

<div class="ref-item" id="grpc-negotiate_compression"><a class="ref-name" href="#grpc-negotiate_compression">grpc.negotiate_compression</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/compression.blood#L52" target="_blank" rel="noopener" aria-label="grpc.negotiate_compression on GitHub">source ↗</a></div>

```blood sig
pub fn negotiate_compression(preferred: Compression, peer_fields: Vec<http.H2Field>) -> Compression
```

Picks `preferred` when the peer advertises it; identity always remains available.

<div class="ref-item" id="grpc-parse_encoding"><a class="ref-name" href="#grpc-parse_encoding">grpc.parse_encoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/compression.blood#L60" target="_blank" rel="noopener" aria-label="grpc.parse_encoding on GitHub">source ↗</a></div>

```blood sig
pub fn parse_encoding(fields: Vec<http.H2Field>) -> Compression fails { Status }
```

Reads the single `grpc-encoding` field: absent is identity; unknown or malformed
selections fail `Unimplemented` so the caller advertises gzip support, and duplicate
selections fail `Internal`.

<div class="ref-item" id="grpc-peer_accepts_gzip"><a class="ref-name" href="#grpc-peer_accepts_gzip">grpc.peer_accepts_gzip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/compression.blood#L36" target="_blank" rel="noopener" aria-label="grpc.peer_accepts_gzip on GitHub">source ↗</a></div>

```blood sig
pub fn peer_accepts_gzip(fields: Vec<http.H2Field>) -> bool
```

Whether any `grpc-accept-encoding` field lists `gzip` as a comma-separated token.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="grpc-Eq_for_AcceptedEncodings">Eq for grpc.AcceptedEncodings</code> <code id="grpc-Eq_for_Compression">Eq for grpc.Compression</code> <code id="grpc-Hash_for_Compression">Hash for grpc.Compression</code> <code id="grpc-Ord_for_Compression">Ord for grpc.Compression</code> <code id="grpc-Show_for_AcceptedEncodings">Show for grpc.AcceptedEncodings</code> <code id="grpc-Show_for_Compression">Show for grpc.Compression</code></p>


## pkg/grpc/consume.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood)

<p class="ref-kind">Traits</p>

<div class="ref-item" id="grpc-Decoder"><a class="ref-name" href="#grpc-Decoder">grpc.Decoder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L23" target="_blank" rel="noopener" aria-label="grpc.Decoder on GitHub">source ↗</a></div>

```blood sig
pub trait Decoder<T>
```

Decodes one unframed, decompressed gRPC response payload into an owned value.
`data` borrows the payload bytes for the call only; `from {}` promises `T` owns its data.
Typed bindings map Protobuf parse failures to `Status.internal` (or another non-Ok Status).

<p class="ref-kind">Structs</p>

<div class="ref-item" id="grpc-Receiver"><a class="ref-name" href="#grpc-Receiver">grpc.Receiver</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L77" target="_blank" rel="noopener" aria-label="grpc.Receiver on GitHub">source ↗</a></div>

```blood sig
pub struct Receiver<T, D>
```

Typed receiver over one live `CallReceiver`. Holds a decoder marker (no closure), a bound,
the sticky terminal failure status, and whether the call was released. Channel-taking
terminal methods are non-consuming; consuming combinators release on every valid exit and
return a `ReceiverMismatch` raw token on a mismatched channel.

<div class="ref-item" id="grpc-ReceiverMismatch"><a class="ref-name" href="#grpc-ReceiverMismatch">grpc.ReceiverMismatch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L88" target="_blank" rel="noopener" aria-label="grpc.ReceiverMismatch on GitHub">source ↗</a></div>

```blood sig
pub struct ReceiverMismatch { call: CallReceiver, limit: TakeLimit }
```

A consuming combinator rejected a channel that did not open the receiver's call. Carries
the raw call token and remaining take bound; the original channel call is still live and
the previous decoder was moved into the failing combinator.

<div class="ref-item" id="grpc-TakeLimit"><a class="ref-name" href="#grpc-TakeLimit">grpc.TakeLimit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L31" target="_blank" rel="noopener" aria-label="grpc.TakeLimit on GitHub">source ↗</a></div>

```blood sig
pub struct TakeLimit
```

Pure remaining-message bound for a typed receiver: `None` is unbounded; `Some(0)` refuses
the next pull without touching the channel. `take` narrows to the smaller bound and
`consume` subtracts only after one decoded item, never below zero.

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="grpc-Decoder-decode_message"><a class="ref-name" href="#grpc-Decoder-decode_message">grpc.Decoder.decode_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L24" target="_blank" rel="noopener" aria-label="grpc.Decoder.decode_message on GitHub">source ↗</a></div>

```blood sig
fn grpc.Decoder.decode_message(d: Self, data: [u8], max_bytes: u64) -> T from {} fails { Status }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="grpc-Receiver-cancel"><a class="ref-name" href="#grpc-Receiver-cancel">grpc.Receiver.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L173" target="_blank" rel="noopener" aria-label="grpc.Receiver.cancel on GitHub">source ↗</a></div>

```blood sig
pub fn Receiver.cancel<T, D>(mut r: Receiver<T, D>, mut ch: Channel) needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

Cancel the live call with RST_STREAM(CANCEL) while keeping the receiver alive so a later
`recv` observes `Status.cancelled`. The connection and sibling calls stay usable.

<div class="ref-item" id="grpc-Receiver-close"><a class="ref-name" href="#grpc-Receiver-close">grpc.Receiver.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L131" target="_blank" rel="noopener" aria-label="grpc.Receiver.close on GitHub">source ↗</a></div>

```blood sig
pub fn Receiver.close<T, D>(mut r: Receiver<T, D>, mut ch: Channel) needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

Non-consuming close. A matching channel releases its call exactly once and marks the
receiver closed; a different channel leaves both the receiver and its owning call untouched
(use `Receiver.close_checked` for an explicit rejection).

<div class="ref-item" id="grpc-Receiver-close_checked"><a class="ref-name" href="#grpc-Receiver-close_checked">grpc.Receiver.close_checked</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L142" target="_blank" rel="noopener" aria-label="grpc.Receiver.close_checked on GitHub">source ↗</a></div>

```blood sig
pub fn Receiver.close_checked<T, D>(mut r: Receiver<T, D>, mut ch: Channel) needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status }
```

Checked non-consuming close: releases a matching channel call once, or fails
`FailedPrecondition` without closing the receiver when `ch` did not open its call.

<div class="ref-item" id="grpc-Receiver-find"><a class="ref-name" href="#grpc-Receiver-find">grpc.Receiver.find</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L316" target="_blank" rel="noopener" aria-label="grpc.Receiver.find on GitHub">source ↗</a></div>

```blood sig
pub fn Receiver.find<T, D: Decoder<T>>(move r: Receiver<T, D>, mut ch: Channel, pred: |T| -> bool fails E) -> Option<T> from {} needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status, E, ReceiverMismatch }
```

Return the first item satisfying `pred`, deliberately cancelling the still-active call on a
match (`.Some` makes no final-status claim). `.None` drains an unbounded receiver to Ok
EOF; `take(n).find(pred)` can return `.None` at the limit without observing final status.

<div class="ref-item" id="grpc-Receiver-fold"><a class="ref-name" href="#grpc-Receiver-fold">grpc.Receiver.fold</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L290" target="_blank" rel="noopener" aria-label="grpc.Receiver.fold on GitHub">source ↗</a></div>

```blood sig
pub fn Receiver.fold<T, D: Decoder<T>, Acc>(move r: Receiver<T, D>, mut ch: Channel, move init: Acc, f: |move Acc, move T| -> Acc fails E) -> Acc needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status, E, ReceiverMismatch }
```

Fold every decoded message into `init` in pull order. Both accumulator and payload are
moved into the callback, so non-Copy accumulators and payloads need no clone.

<div class="ref-item" id="grpc-Receiver-for_each"><a class="ref-name" href="#grpc-Receiver-for_each">grpc.Receiver.for_each</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L243" target="_blank" rel="noopener" aria-label="grpc.Receiver.for_each on GitHub">source ↗</a></div>

```blood sig
pub fn Receiver.for_each<T, D: Decoder<T>>(move r: Receiver<T, D>, mut ch: Channel, f: |T| -> () fails E) -> () needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status, E, ReceiverMismatch }
```

Visit every decoded message in order, awaiting each callback before the next pull. Cleanup
runs on success, callback failure, decode failure and late status failure. A mismatched
channel fails `ReceiverMismatch` before any pull or callback, returning the raw call token.

<div class="ref-item" id="grpc-Receiver-for_each_if"><a class="ref-name" href="#grpc-Receiver-for_each_if">grpc.Receiver.for_each_if</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L266" target="_blank" rel="noopener" aria-label="grpc.Receiver.for_each_if on GitHub">source ↗</a></div>

```blood sig
pub fn Receiver.for_each_if<T, D: Decoder<T>>(move r: Receiver<T, D>, mut ch: Channel, keep: |T| -> bool fails E, f: |T| -> () fails E) -> () needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status, E, ReceiverMismatch }
```

`for_each` with a predicate in one pass: only items whose `keep` returns `true` reach `f`.
Both closures may fail with the same `E`; their errors propagate unchanged after cleanup.

<div class="ref-item" id="grpc-Receiver-headers"><a class="ref-name" href="#grpc-Receiver-headers">grpc.Receiver.headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L161" target="_blank" rel="noopener" aria-label="grpc.Receiver.headers on GitHub">source ↗</a></div>

```blood sig
pub fn Receiver.headers<T, D>(r: Receiver<T, D>, ch: Channel) -> Option<Metadata>
```

<div class="ref-item" id="grpc-Receiver-limit"><a class="ref-name" href="#grpc-Receiver-limit">grpc.Receiver.limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L157" target="_blank" rel="noopener" aria-label="grpc.Receiver.limit on GitHub">source ↗</a></div>

```blood sig
pub fn Receiver.limit<T, D>(r: Receiver<T, D>) -> TakeLimit
```

<div class="ref-item" id="grpc-Receiver-new"><a class="ref-name" href="#grpc-Receiver-new">grpc.Receiver.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L102" target="_blank" rel="noopener" aria-label="grpc.Receiver.new on GitHub">source ↗</a></div>

```blood sig
pub fn Receiver.new<T, D>(call: CallReceiver, move decoder: D) -> Receiver<T, D>
```

Wrap an already-open raw call (server-stream, client-stream reply, or bidi receive half).

<div class="ref-item" id="grpc-Receiver-recover"><a class="ref-name" href="#grpc-Receiver-recover">grpc.Receiver.recover</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L109" target="_blank" rel="noopener" aria-label="grpc.Receiver.recover on GitHub">source ↗</a></div>

```blood sig
pub fn Receiver.recover<T, D>(e: ReceiverMismatch, move decoder: D) -> Receiver<T, D>
```

Rebuild a receiver from a consuming combinator's mismatch token and remaining take bound,
using a fresh decoder. The call itself was never touched, so reads resume on its owning
channel; the prior decoder is already gone and the sticky failure cache starts empty.

<div class="ref-item" id="grpc-Receiver-recv"><a class="ref-name" href="#grpc-Receiver-recv">grpc.Receiver.recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L193" target="_blank" rel="noopener" aria-label="grpc.Receiver.recv on GitHub">source ↗</a></div>

```blood sig
pub fn Receiver.recv<T, D: Decoder<T>>(mut r: Receiver<T, D>, mut ch: Channel) -> Option<T> from {} needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status }
```

Pull the next decoded message. `.None` is clean Ok EOF (or a `take` limit stop, which
makes no final-status claim and leaves an active call for cleanup). A different channel
fails `FailedPrecondition` before touching the receiver or its sticky status. Any decode
or channel failure is recorded and returned as `grpc.Status`; later pulls return the same
status without pulling again.

<div class="ref-item" id="grpc-Receiver-server_stream"><a class="ref-name" href="#grpc-Receiver-server_stream">grpc.Receiver.server_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L115" target="_blank" rel="noopener" aria-label="grpc.Receiver.server_stream on GitHub">source ↗</a></div>

```blood sig
pub fn Receiver.server_stream<T, D: Decoder<T>>(mut ch: Channel, path: str, request: [u8], move opts: CallOptions, move decoder: D) -> Receiver<T, D> needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status }
```

Open a server-streaming call through `Channel.server_stream` and wrap its receiver.
`request` is the already-encoded request message; `opts` follows the channel call rules.

<div class="ref-item" id="grpc-Receiver-stream_id"><a class="ref-name" href="#grpc-Receiver-stream_id">grpc.Receiver.stream_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L153" target="_blank" rel="noopener" aria-label="grpc.Receiver.stream_id on GitHub">source ↗</a></div>

```blood sig
pub fn Receiver.stream_id<T, D>(r: Receiver<T, D>) -> u32
```

<div class="ref-item" id="grpc-Receiver-take"><a class="ref-name" href="#grpc-Receiver-take">grpc.Receiver.take</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L182" target="_blank" rel="noopener" aria-label="grpc.Receiver.take on GitHub">source ↗</a></div>

```blood sig
pub fn Receiver.take<T, D>(move r: Receiver<T, D>, n: u64) -> Receiver<T, D>
```

Narrow the receiver's bound to the smaller of its current bound and `n` without touching
the channel. At the limit the next pull returns `.None` without another channel receive.

<div class="ref-item" id="grpc-Receiver-trailers"><a class="ref-name" href="#grpc-Receiver-trailers">grpc.Receiver.trailers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L166" target="_blank" rel="noopener" aria-label="grpc.Receiver.trailers on GitHub">source ↗</a></div>

```blood sig
pub fn Receiver.trailers<T, D>(r: Receiver<T, D>, ch: Channel) -> Metadata
```

<div class="ref-item" id="grpc-ReceiverMismatch-call"><a class="ref-name" href="#grpc-ReceiverMismatch-call">grpc.ReceiverMismatch.call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L93" target="_blank" rel="noopener" aria-label="grpc.ReceiverMismatch.call on GitHub">source ↗</a></div>

```blood sig
pub fn ReceiverMismatch.call(e: ReceiverMismatch) -> CallReceiver
```

<div class="ref-item" id="grpc-ReceiverMismatch-limit"><a class="ref-name" href="#grpc-ReceiverMismatch-limit">grpc.ReceiverMismatch.limit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L97" target="_blank" rel="noopener" aria-label="grpc.ReceiverMismatch.limit on GitHub">source ↗</a></div>

```blood sig
pub fn ReceiverMismatch.limit(e: ReceiverMismatch) -> TakeLimit
```

<div class="ref-item" id="grpc-TakeLimit-allows"><a class="ref-name" href="#grpc-TakeLimit-allows">grpc.TakeLimit.allows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L54" target="_blank" rel="noopener" aria-label="grpc.TakeLimit.allows on GitHub">source ↗</a></div>

```blood sig
pub fn TakeLimit.allows(l: TakeLimit) -> bool
```

<div class="ref-item" id="grpc-TakeLimit-bounded"><a class="ref-name" href="#grpc-TakeLimit-bounded">grpc.TakeLimit.bounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L39" target="_blank" rel="noopener" aria-label="grpc.TakeLimit.bounded on GitHub">source ↗</a></div>

```blood sig
pub fn TakeLimit.bounded(n: u64) -> TakeLimit
```

<div class="ref-item" id="grpc-TakeLimit-consume"><a class="ref-name" href="#grpc-TakeLimit-consume">grpc.TakeLimit.consume</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L61" target="_blank" rel="noopener" aria-label="grpc.TakeLimit.consume on GitHub">source ↗</a></div>

```blood sig
pub fn TakeLimit.consume(l: TakeLimit) -> TakeLimit
```

<div class="ref-item" id="grpc-TakeLimit-remaining"><a class="ref-name" href="#grpc-TakeLimit-remaining">grpc.TakeLimit.remaining</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L69" target="_blank" rel="noopener" aria-label="grpc.TakeLimit.remaining on GitHub">source ↗</a></div>

```blood sig
pub fn TakeLimit.remaining(l: TakeLimit) -> Option<u64>
```

<div class="ref-item" id="grpc-TakeLimit-take"><a class="ref-name" href="#grpc-TakeLimit-take">grpc.TakeLimit.take</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L43" target="_blank" rel="noopener" aria-label="grpc.TakeLimit.take on GitHub">source ↗</a></div>

```blood sig
pub fn TakeLimit.take(l: TakeLimit, n: u64) -> TakeLimit
```

<div class="ref-item" id="grpc-TakeLimit-unbounded"><a class="ref-name" href="#grpc-TakeLimit-unbounded">grpc.TakeLimit.unbounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/consume.blood#L35" target="_blank" rel="noopener" aria-label="grpc.TakeLimit.unbounded on GitHub">source ↗</a></div>

```blood sig
pub fn TakeLimit.unbounded() -> TakeLimit
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="grpc-Eq_for_TakeLimit">Eq for grpc.TakeLimit</code> <code id="grpc-Show_for_TakeLimit">Show for grpc.TakeLimit</code></p>


## pkg/grpc/envelope.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/envelope.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="grpc-Deframer"><a class="ref-name" href="#grpc-Deframer">grpc.Deframer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/envelope.blood#L44" target="_blank" rel="noopener" aria-label="grpc.Deframer on GitHub">source ↗</a></div>

```blood sig
pub struct Deframer
```

Incremental, bounded decoder of concatenated gRPC message envelopes. Uncompressed frames are
bounded strictly by `max_recv_message_bytes`. Compressed frames enforce two separate limits:
a compressed wire-length ceiling (`gzip_envelope_ceiling`) checked before buffering the body,
and `max_recv_message_bytes` as the cumulative decoded output bound passed to
`std.compress.gzip.decompress` (which accepts concatenated gzip members). Valid gzip streams
with large optional metadata, tiny blocks, or extra member framing whose decoded output fits
`max_recv_message_bytes` are still rejected with `Status.resource_exhausted` if they exceed
the wire ceiling. Any bad frame poisons the decoder.

<div class="ref-item" id="grpc-EnvelopeLimits"><a class="ref-name" href="#grpc-EnvelopeLimits">grpc.EnvelopeLimits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/envelope.blood#L5" target="_blank" rel="noopener" aria-label="grpc.EnvelopeLimits on GitHub">source ↗</a></div>

```blood sig
pub struct EnvelopeLimits { max_recv_message_bytes: u64, max_send_message_bytes: u64 }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="grpc-Deframer-feed"><a class="ref-name" href="#grpc-Deframer-feed">grpc.Deframer.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/envelope.blood#L230" target="_blank" rel="noopener" aria-label="grpc.Deframer.feed on GitHub">source ↗</a></div>

```blood sig
pub fn Deframer.feed(mut d: Deframer, src: [u8], mut out: Vec<Vec<u8>>) fails { Status }
```

Feeds an arbitrary input fragment, including a partial header/body or many coalesced
messages, and appends every complete decoded payload to `out` in order. Any framing,
flag, limit or gzip error poisons the decoder and raises `Status`. Coalesced gzip messages that
together inflate past 64 MiB (or `max_recv_message_bytes`, when larger) in one call fail with
`ResourceExhausted`.

<div class="ref-item" id="grpc-Deframer-finish"><a class="ref-name" href="#grpc-Deframer-finish">grpc.Deframer.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/envelope.blood#L89" target="_blank" rel="noopener" aria-label="grpc.Deframer.finish on GitHub">source ↗</a></div>

```blood sig
pub fn Deframer.finish(d: Deframer) -> () fails { Status }
```

Fails if a partial envelope remains or the decoder was poisoned.

<div class="ref-item" id="grpc-Deframer-is_pending"><a class="ref-name" href="#grpc-Deframer-is_pending">grpc.Deframer.is_pending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/envelope.blood#L84" target="_blank" rel="noopener" aria-label="grpc.Deframer.is_pending on GitHub">source ↗</a></div>

```blood sig
pub fn Deframer.is_pending(d: Deframer) -> bool
```

True when a prefix or body of a message is buffered.

<div class="ref-item" id="grpc-Deframer-new"><a class="ref-name" href="#grpc-Deframer-new">grpc.Deframer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/envelope.blood#L55" target="_blank" rel="noopener" aria-label="grpc.Deframer.new on GitHub">source ↗</a></div>

```blood sig
pub fn Deframer.new(encoding: Compression, limits: EnvelopeLimits) -> Deframer
```

<div class="ref-item" id="grpc-EnvelopeLimits-default"><a class="ref-name" href="#grpc-EnvelopeLimits-default">grpc.EnvelopeLimits.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/envelope.blood#L13" target="_blank" rel="noopener" aria-label="grpc.EnvelopeLimits.default on GitHub">source ↗</a></div>

```blood sig
pub fn EnvelopeLimits.default() -> EnvelopeLimits
```

<div class="ref-item" id="grpc-frame_message"><a class="ref-name" href="#grpc-frame_message">grpc.frame_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/envelope.blood#L27" target="_blank" rel="noopener" aria-label="grpc.frame_message on GitHub">source ↗</a></div>

```blood sig
pub fn frame_message(payload: [u8], encoding: Compression, limits: EnvelopeLimits) -> Vec<u8> fails { Status }
```

Frames one payload into the 5-byte gRPC envelope: flag, big-endian u32 length, bytes.
Gzip compresses the payload and sets the compressed flag; identity leaves it raw.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="grpc-Eq_for_EnvelopeLimits">Eq for grpc.EnvelopeLimits</code> <code id="grpc-Show_for_EnvelopeLimits">Show for grpc.EnvelopeLimits</code></p>


## pkg/grpc/metadata.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/metadata.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="grpc-Metadata"><a class="ref-name" href="#grpc-Metadata">grpc.Metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/metadata.blood#L4" target="_blank" rel="noopener" aria-label="grpc.Metadata on GitHub">source ↗</a></div>

```blood sig
pub struct Metadata
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="grpc-Metadata-append"><a class="ref-name" href="#grpc-Metadata-append">grpc.Metadata.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/metadata.blood#L91" target="_blank" rel="noopener" aria-label="grpc.Metadata.append on GitHub">source ↗</a></div>

```blood sig
pub fn Metadata.append(mut m: Metadata, key: str, value: str) fails { Status }
```

Appends a text metadata value. Keys are lowercase `[0-9a-z_.-]`, never `-bin`,
never reserved protocol/connection names; values are printable ASCII without
leading or trailing ASCII spaces or tabs (RFC 9113 §8.2.1).

<div class="ref-item" id="grpc-Metadata-append_bytes"><a class="ref-name" href="#grpc-Metadata-append_bytes">grpc.Metadata.append_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/metadata.blood#L109" target="_blank" rel="noopener" aria-label="grpc.Metadata.append_bytes on GitHub">source ↗</a></div>

```blood sig
pub fn Metadata.append_bytes(mut m: Metadata, key: str, value: [u8]) fails { Status }
```

Appends raw binary metadata. The key must be valid and end `-bin`.

<div class="ref-item" id="grpc-Metadata-from_wire"><a class="ref-name" href="#grpc-Metadata-from_wire">grpc.Metadata.from_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/metadata.blood#L455" target="_blank" rel="noopener" aria-label="grpc.Metadata.from_wire on GitHub">source ↗</a></div>

```blood sig
pub fn Metadata.from_wire(fields: Vec<http.H2Field>) -> Metadata fails { Status }
```

<div class="ref-item" id="grpc-Metadata-get"><a class="ref-name" href="#grpc-Metadata-get">grpc.Metadata.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/metadata.blood#L117" target="_blank" rel="noopener" aria-label="grpc.Metadata.get on GitHub">source ↗</a></div>

```blood sig
pub fn Metadata.get(m: Metadata, key: str) -> Option<str>
```

<div class="ref-item" id="grpc-Metadata-get_all"><a class="ref-name" href="#grpc-Metadata-get_all">grpc.Metadata.get_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/metadata.blood#L128" target="_blank" rel="noopener" aria-label="grpc.Metadata.get_all on GitHub">source ↗</a></div>

```blood sig
pub fn Metadata.get_all(m: Metadata, key: str) -> Vec<str>
```

<div class="ref-item" id="grpc-Metadata-get_all_bin"><a class="ref-name" href="#grpc-Metadata-get_all_bin">grpc.Metadata.get_all_bin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/metadata.blood#L151" target="_blank" rel="noopener" aria-label="grpc.Metadata.get_all_bin on GitHub">source ↗</a></div>

```blood sig
pub fn Metadata.get_all_bin(m: Metadata, key: str) -> Vec<Vec<u8>>
```

<div class="ref-item" id="grpc-Metadata-get_bin"><a class="ref-name" href="#grpc-Metadata-get_bin">grpc.Metadata.get_bin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/metadata.blood#L140" target="_blank" rel="noopener" aria-label="grpc.Metadata.get_bin on GitHub">source ↗</a></div>

```blood sig
pub fn Metadata.get_bin(m: Metadata, key: str) -> Option<Vec<u8>>
```

<div class="ref-item" id="grpc-Metadata-is_empty"><a class="ref-name" href="#grpc-Metadata-is_empty">grpc.Metadata.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/metadata.blood#L14" target="_blank" rel="noopener" aria-label="grpc.Metadata.is_empty on GitHub">source ↗</a></div>

```blood sig
pub fn Metadata.is_empty(m: Metadata) -> bool
```

<div class="ref-item" id="grpc-Metadata-len"><a class="ref-name" href="#grpc-Metadata-len">grpc.Metadata.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/metadata.blood#L13" target="_blank" rel="noopener" aria-label="grpc.Metadata.len on GitHub">source ↗</a></div>

```blood sig
pub fn Metadata.len(m: Metadata) -> u64
```

<div class="ref-item" id="grpc-Metadata-new"><a class="ref-name" href="#grpc-Metadata-new">grpc.Metadata.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/metadata.blood#L9" target="_blank" rel="noopener" aria-label="grpc.Metadata.new on GitHub">source ↗</a></div>

```blood sig
pub fn Metadata.new() -> Metadata
```

<div class="ref-item" id="grpc-Metadata-push_wire_field"><a class="ref-name" href="#grpc-Metadata-push_wire_field">grpc.Metadata.push_wire_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/metadata.blood#L412" target="_blank" rel="noopener" aria-label="grpc.Metadata.push_wire_field on GitHub">source ↗</a></div>

```blood sig
pub fn Metadata.push_wire_field(mut m: Metadata, name: [u8], value: [u8]) fails { Status }
```

Validates and appends one wire field when it is application metadata: pseudo, `grpc-*` and
transport headers are skipped; keys must be lowercase `[0-9a-z_.-]`; `-bin` values split on
commas and accept padded/unpadded Base64. Expanded entries and cumulative `32 + name + value`
bytes are bounded by `http.H2_MAX_FIELDS` and `http.H2_MAX_LIST` (failing `ResourceExhausted`
without mutating `m` on overflow).


## pkg/grpc/options.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/options.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="grpc-CallOptions"><a class="ref-name" href="#grpc-CallOptions">grpc.CallOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/options.blood#L11" target="_blank" rel="noopener" aria-label="grpc.CallOptions on GitHub">source ↗</a></div>

```blood sig
pub struct CallOptions { deadline: Deadline, compression: Compression, metadata: Metadata }
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="grpc-Deadline"><a class="ref-name" href="#grpc-Deadline">grpc.Deadline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/options.blood#L5" target="_blank" rel="noopener" aria-label="grpc.Deadline on GitHub">source ↗</a></div>

```blood sig
pub enum Deadline { None, Timeout { ns: u64 }, At { unix_ns: u64 } }
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="grpc-CallOptions-default"><a class="ref-name" href="#grpc-CallOptions-default">grpc.CallOptions.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/options.blood#L17" target="_blank" rel="noopener" aria-label="grpc.CallOptions.default on GitHub">source ↗</a></div>

```blood sig
pub fn CallOptions.default() -> CallOptions
```

<div class="ref-item" id="grpc-CallOptions-effective_deadline"><a class="ref-name" href="#grpc-CallOptions-effective_deadline">grpc.CallOptions.effective_deadline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/options.blood#L48" target="_blank" rel="noopener" aria-label="grpc.CallOptions.effective_deadline on GitHub">source ↗</a></div>

```blood sig
pub fn CallOptions.effective_deadline(o: CallOptions, now_unix_ns: u64) -> Option<u64>
```

Absolute Unix-nanosecond deadline this call must finish by, resolved against `now_unix_ns`.

<div class="ref-item" id="grpc-CallOptions-remaining_ns"><a class="ref-name" href="#grpc-CallOptions-remaining_ns">grpc.CallOptions.remaining_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/options.blood#L57" target="_blank" rel="noopener" aria-label="grpc.CallOptions.remaining_ns on GitHub">source ↗</a></div>

```blood sig
pub fn CallOptions.remaining_ns(o: CallOptions, now_unix_ns: u64) -> Option<u64>
```

Nanoseconds left at `now_unix_ns`; zero once an absolute deadline has passed.

<div class="ref-item" id="grpc-CallOptions-timeout_wire"><a class="ref-name" href="#grpc-CallOptions-timeout_wire">grpc.CallOptions.timeout_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/options.blood#L65" target="_blank" rel="noopener" aria-label="grpc.CallOptions.timeout_wire on GitHub">source ↗</a></div>

```blood sig
pub fn CallOptions.timeout_wire(o: CallOptions, now_unix_ns: u64) -> Option<str>
```

<div class="ref-item" id="grpc-CallOptions-with_compression"><a class="ref-name" href="#grpc-CallOptions-with_compression">grpc.CallOptions.with_compression</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/options.blood#L39" target="_blank" rel="noopener" aria-label="grpc.CallOptions.with_compression on GitHub">source ↗</a></div>

```blood sig
pub fn CallOptions.with_compression(move o: CallOptions, compression: Compression) -> CallOptions
```

<div class="ref-item" id="grpc-CallOptions-with_deadline_unix_ms"><a class="ref-name" href="#grpc-CallOptions-with_deadline_unix_ms">grpc.CallOptions.with_deadline_unix_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/options.blood#L30" target="_blank" rel="noopener" aria-label="grpc.CallOptions.with_deadline_unix_ms on GitHub">source ↗</a></div>

```blood sig
pub fn CallOptions.with_deadline_unix_ms(move o: CallOptions, ms: u64) -> CallOptions
```

<div class="ref-item" id="grpc-CallOptions-with_deadline_unix_ns"><a class="ref-name" href="#grpc-CallOptions-with_deadline_unix_ns">grpc.CallOptions.with_deadline_unix_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/options.blood#L35" target="_blank" rel="noopener" aria-label="grpc.CallOptions.with_deadline_unix_ns on GitHub">source ↗</a></div>

```blood sig
pub fn CallOptions.with_deadline_unix_ns(move o: CallOptions, ns: u64) -> CallOptions
```

<div class="ref-item" id="grpc-CallOptions-with_metadata"><a class="ref-name" href="#grpc-CallOptions-with_metadata">grpc.CallOptions.with_metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/options.blood#L43" target="_blank" rel="noopener" aria-label="grpc.CallOptions.with_metadata on GitHub">source ↗</a></div>

```blood sig
pub fn CallOptions.with_metadata(move o: CallOptions, move metadata: Metadata) -> CallOptions
```

<div class="ref-item" id="grpc-CallOptions-with_timeout_ms"><a class="ref-name" href="#grpc-CallOptions-with_timeout_ms">grpc.CallOptions.with_timeout_ms</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/options.blood#L21" target="_blank" rel="noopener" aria-label="grpc.CallOptions.with_timeout_ms on GitHub">source ↗</a></div>

```blood sig
pub fn CallOptions.with_timeout_ms(move o: CallOptions, ms: u64) -> CallOptions
```

<div class="ref-item" id="grpc-CallOptions-with_timeout_ns"><a class="ref-name" href="#grpc-CallOptions-with_timeout_ns">grpc.CallOptions.with_timeout_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/options.blood#L26" target="_blank" rel="noopener" aria-label="grpc.CallOptions.with_timeout_ns on GitHub">source ↗</a></div>

```blood sig
pub fn CallOptions.with_timeout_ns(move o: CallOptions, ns: u64) -> CallOptions
```

<div class="ref-item" id="grpc-format_timeout_wire"><a class="ref-name" href="#grpc-format_timeout_wire">grpc.format_timeout_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/options.blood#L89" target="_blank" rel="noopener" aria-label="grpc.format_timeout_wire on GitHub">source ↗</a></div>

```blood sig
pub fn format_timeout_wire(ns: u64) -> str
```

Canonical wire timeout: max 8 digits and one unit. Prefers the coarsest exact unit;
otherwise the finest unit that fits 8 digits, rounded up so a deadline never shortens.

<div class="ref-item" id="grpc-parse_timeout_wire"><a class="ref-name" href="#grpc-parse_timeout_wire">grpc.parse_timeout_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/options.blood#L138" target="_blank" rel="noopener" aria-label="grpc.parse_timeout_wire on GitHub">source ↗</a></div>

```blood sig
pub fn parse_timeout_wire(raw: str) -> Option<u64>
```

Strict `grpc-timeout`: 1..=8 ASCII digits followed by H, M, S, m, u or n.
Values larger than a `u64` nanosecond duration saturate to `u64.MAX` so an
oversized deadline never wraps short.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="grpc-Eq_for_Deadline">Eq for grpc.Deadline</code> <code id="grpc-Show_for_Deadline">Show for grpc.Deadline</code></p>


## pkg/grpc/protocol.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="grpc-RequestHead"><a class="ref-name" href="#grpc-RequestHead">grpc.RequestHead</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L435" target="_blank" rel="noopener" aria-label="grpc.RequestHead on GitHub">source ↗</a></div>

```blood sig
pub struct RequestHead { path: str, content_type: ContentType, encoding: Compression, timeout_ns: std.Option<u64>, accepts_gzip: bool, metadata: Metadata }
```

<div class="ref-item" id="grpc-ResponseHead"><a class="ref-name" href="#grpc-ResponseHead">grpc.ResponseHead</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L336" target="_blank" rel="noopener" aria-label="grpc.ResponseHead on GitHub">source ↗</a></div>

```blood sig
pub struct ResponseHead { http_status: u16, content_type: ContentType, encoding: Compression, metadata: Metadata }
```

<div class="ref-item" id="grpc-Trailers"><a class="ref-name" href="#grpc-Trailers">grpc.Trailers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L182" target="_blank" rel="noopener" aria-label="grpc.Trailers on GitHub">source ↗</a></div>

```blood sig
pub struct Trailers { status: std.Option<Status>, metadata: Metadata }
```

Trailing metadata plus the optional `grpc-status` it declared. A missing status is
represented as `.None` until HTTP fallback resolves it, which always yields a failure.

<div class="ref-item" id="grpc-TrailersOnly"><a class="ref-name" href="#grpc-TrailersOnly">grpc.TrailersOnly</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L414" target="_blank" rel="noopener" aria-label="grpc.TrailersOnly on GitHub">source ↗</a></div>

```blood sig
pub struct TrailersOnly { http_status: u16, content_type: ContentType, trailers: Trailers }
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="grpc-ContentType"><a class="ref-name" href="#grpc-ContentType">grpc.ContentType</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L8" target="_blank" rel="noopener" aria-label="grpc.ContentType on GitHub">source ↗</a></div>

```blood sig
pub enum ContentType { Grpc, GrpcProto, Unsupported }
```

<p class="ref-kind">Constants</p>

<div class="ref-item" id="grpc-CONTENT_TYPE_GRPC"><a class="ref-name" href="#grpc-CONTENT_TYPE_GRPC">grpc.CONTENT_TYPE_GRPC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L4" target="_blank" rel="noopener" aria-label="grpc.CONTENT_TYPE_GRPC on GitHub">source ↗</a></div>

```blood sig
pub const CONTENT_TYPE_GRPC: str
```

<div class="ref-item" id="grpc-CONTENT_TYPE_PROTO"><a class="ref-name" href="#grpc-CONTENT_TYPE_PROTO">grpc.CONTENT_TYPE_PROTO</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L5" target="_blank" rel="noopener" aria-label="grpc.CONTENT_TYPE_PROTO on GitHub">source ↗</a></div>

```blood sig
pub const CONTENT_TYPE_PROTO: str
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="grpc-ContentType-is_grpc"><a class="ref-name" href="#grpc-ContentType-is_grpc">grpc.ContentType.is_grpc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L14" target="_blank" rel="noopener" aria-label="grpc.ContentType.is_grpc on GitHub">source ↗</a></div>

```blood sig
pub fn ContentType.is_grpc(c: ContentType) -> bool
```

<div class="ref-item" id="grpc-parse_request_headers"><a class="ref-name" href="#grpc-parse_request_headers">grpc.parse_request_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L447" target="_blank" rel="noopener" aria-label="grpc.parse_request_headers on GitHub">source ↗</a></div>

```blood sig
pub fn parse_request_headers(fields: Vec<http.H2Field>) -> RequestHead fails { Status }
```

Parses a gRPC request header block for a server. Method must be exact POST, path a
visible `/service/method`, content type gRPC (parameters allowed), only valid request
pseudo headers, encoding supported and timeout well formed. One pass over `fields`.

<div class="ref-item" id="grpc-parse_response_headers"><a class="ref-name" href="#grpc-parse_response_headers">grpc.parse_response_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L346" target="_blank" rel="noopener" aria-label="grpc.parse_response_headers on GitHub">source ↗</a></div>

```blood sig
pub fn parse_response_headers(fields: Vec<http.H2Field>) -> ResponseHead fails { Status }
```

Parses non-final response initial HEADERS. `grpc-status`, `grpc-message`,
`grpc-status-details-bin` and non-`:status` pseudo headers here are protocol errors;
use `parse_trailers_only` when the initial HEADERS also carried END_STREAM.

<div class="ref-item" id="grpc-parse_trailers"><a class="ref-name" href="#grpc-parse_trailers">grpc.parse_trailers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L305" target="_blank" rel="noopener" aria-label="grpc.parse_trailers on GitHub">source ↗</a></div>

```blood sig
pub fn parse_trailers(fields: Vec<http.H2Field>) -> Trailers fails { Status }
```

Parses trailers (or a Trailers-Only block): strict `grpc-status`, tolerant
percent-decoded `grpc-message`, raw `grpc-status-details-bin`, and trailing
application metadata. Pseudo headers are refused in ordinary trailers.

<div class="ref-item" id="grpc-parse_trailers_only"><a class="ref-name" href="#grpc-parse_trailers_only">grpc.parse_trailers_only</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L421" target="_blank" rel="noopener" aria-label="grpc.parse_trailers_only on GitHub">source ↗</a></div>

```blood sig
pub fn parse_trailers_only(fields: Vec<http.H2Field>) -> TrailersOnly fails { Status }
```

Parses a single HEADERS(END_STREAM) Trailers-Only response (typically an immediate error).

<div class="ref-item" id="grpc-request_headers"><a class="ref-name" href="#grpc-request_headers">grpc.request_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L106" target="_blank" rel="noopener" aria-label="grpc.request_headers on GitHub">source ↗</a></div>

```blood sig
pub fn request_headers(method_path: str, scheme: str, authority: str, move options: CallOptions, now_unix_ns: u64) -> Vec<http.H2Field> fails { Status }
```

Builds a complete HTTP/2 gRPC request header block: pseudo headers first, then
`te: trailers`, content type, accept encoding, timeout/encoding and metadata.

<div class="ref-item" id="grpc-response_headers"><a class="ref-name" href="#grpc-response_headers">grpc.response_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L140" target="_blank" rel="noopener" aria-label="grpc.response_headers on GitHub">source ↗</a></div>

```blood sig
pub fn response_headers(encoding: Compression, move metadata: Metadata) -> Vec<http.H2Field>
```

Builds server initial response headers (not Trailers-Only).

<div class="ref-item" id="grpc-response_trailers"><a class="ref-name" href="#grpc-response_trailers">grpc.response_trailers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L154" target="_blank" rel="noopener" aria-label="grpc.response_trailers on GitHub">source ↗</a></div>

```blood sig
pub fn response_trailers(status: Status, move metadata: Metadata) -> Vec<http.H2Field>
```

Builds trailing headers: `grpc-status`, optional percent-encoded `grpc-message`,
optional `grpc-status-details-bin`, metadata.

<div class="ref-item" id="grpc-ResponseHead-finish"><a class="ref-name" href="#grpc-ResponseHead-finish">grpc.ResponseHead.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L408" target="_blank" rel="noopener" aria-label="grpc.ResponseHead.finish on GitHub">source ↗</a></div>

```blood sig
pub fn ResponseHead.finish(head: ResponseHead, trailers: Trailers) -> Status fails { Status }
```

Resolves trailers against the response head: requires an Ok status and a supported
`application/grpc` / `application/grpc+proto` content type.

<div class="ref-item" id="grpc-trailers_only_headers"><a class="ref-name" href="#grpc-trailers_only_headers">grpc.trailers_only_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L168" target="_blank" rel="noopener" aria-label="grpc.trailers_only_headers on GitHub">source ↗</a></div>

```blood sig
pub fn trailers_only_headers(status: Status, move metadata: Metadata) -> Vec<http.H2Field>
```

Builds a single HEADERS(END_STREAM) Trailers-Only block carrying only an immediate status.

<div class="ref-item" id="grpc-Trailers-require_status"><a class="ref-name" href="#grpc-Trailers-require_status">grpc.Trailers.require_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L322" target="_blank" rel="noopener" aria-label="grpc.Trailers.require_status on GitHub">source ↗</a></div>

```blood sig
pub fn Trailers.require_status(t: Trailers, http_status: u16) -> Status fails { Status }
```

Resolves the final status and fails for every non-Ok result, including a missing status.

<div class="ref-item" id="grpc-Trailers-status_or_fallback"><a class="ref-name" href="#grpc-Trailers-status_or_fallback">grpc.Trailers.status_or_fallback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L313" target="_blank" rel="noopener" aria-label="grpc.Trailers.status_or_fallback on GitHub">source ↗</a></div>

```blood sig
pub fn Trailers.status_or_fallback(t: Trailers, http_status: u16) -> Status
```

Present status if any; otherwise the gRPC HTTP-to-status fallback table. A missing
status never yields `Ok` (HTTP 200 maps to `Unknown`).

<div class="ref-item" id="grpc-TrailersOnly-finish"><a class="ref-name" href="#grpc-TrailersOnly-finish">grpc.TrailersOnly.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/protocol.blood#L429" target="_blank" rel="noopener" aria-label="grpc.TrailersOnly.finish on GitHub">source ↗</a></div>

```blood sig
pub fn TrailersOnly.finish(t: TrailersOnly) -> Status fails { Status }
```

Resolves a Trailers-Only response; missing status fails via HTTP fallback.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="grpc-Eq_for_ContentType">Eq for grpc.ContentType</code> <code id="grpc-Eq_for_TrailerBlockKind">Eq for grpc.TrailerBlockKind</code> <code id="grpc-Show_for_ContentType">Show for grpc.ContentType</code></p>


## pkg/grpc/reactor_server.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/reactor_server.blood)

<p class="ref-kind">Traits</p>

<div class="ref-item" id="grpc-FastUnaryHandler"><a class="ref-name" href="#grpc-FastUnaryHandler">grpc.FastUnaryHandler</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/reactor_server.blood#L12" target="_blank" rel="noopener" aria-label="grpc.FastUnaryHandler on GitHub">source ↗</a></div>

```blood sig
pub trait FastUnaryHandler
```

Handler hook for a single unary request after full header/frame validation.
Implementations must append the encoded response message to `out` and preserve its 5-byte
framing prefix (and any earlier bytes reserved by the caller); returns `.None` for OK or a
gRPC status.

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="grpc-FastUnaryHandler-handle_unary_into"><a class="ref-name" href="#grpc-FastUnaryHandler-handle_unary_into">grpc.FastUnaryHandler.handle_unary_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/reactor_server.blood#L13" target="_blank" rel="noopener" aria-label="grpc.FastUnaryHandler.handle_unary_into on GitHub">source ↗</a></div>

```blood sig
fn grpc.FastUnaryHandler.handle_unary_into(mut h: Self, path: str, payload: [u8], mut out: std.bytes.Bytes) -> std.Option<Status>
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="grpc-serve_reactor"><a class="ref-name" href="#grpc-serve_reactor">grpc.serve_reactor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/reactor_server.blood#L1011" target="_blank" rel="noopener" aria-label="grpc.serve_reactor on GitHub">source ↗</a></div>

```blood sig
pub fn serve_reactor<H: ServerHandler>(addr: u32, port: u16, workers: u64, make_handler: |u64| -> H from {}) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.tasks.Tasks } fails { std.sys.IoError }
```

Serves full unary and streaming gRPC calls on `workers` event-loop workers (using
`SO_REUSEPORT` shards on Linux and an acceptor + worker pool elsewhere) until a worker fails or the
task scope around the server is cancelled.
Responses default to `identity` encoding (matching `serve_unary_reactor` and gRPC convention:
`grpc-accept-encoding` advertises client decoder support rather than requesting compression).
Handlers can opt into gzip before sending headers via `ServerCall.enable_gzip_response`
(which checks the peer's advertised capability); payloads smaller than the 20-byte RFC 1952
gzip floor still emit as uncompressed frames. For `workers > 1`, prefer
[`std.tasks.PoolTasks`](std-tasks.html#std-tasks-PoolTasks) (with `width >= workers` on Linux
`SO_REUSEPORT`, and `width > workers` on the acceptor-plus-workers path).

<div class="ref-item" id="grpc-serve_unary_reactor"><a class="ref-name" href="#grpc-serve_unary_reactor">grpc.serve_unary_reactor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/reactor_server.blood#L1057" target="_blank" rel="noopener" aria-label="grpc.serve_unary_reactor on GitHub">source ↗</a></div>

```blood sig
pub fn serve_unary_reactor<H: FastUnaryHandler>(addr: u32, port: u16, workers: u64, make_handler: |u64| -> H from {}) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.tasks.Tasks } fails { std.sys.IoError }
```

Serves unary gRPC connections over `workers` fast-path workers (`io_uring` when available on
Linux, falling back to [`std.sys.Poll`](std-sys.html#std-sys-Poll)), as long as `serve_reactor` does. For `workers > 1`, prefer
[`std.tasks.PoolTasks`](std-tasks.html#std-tasks-PoolTasks) (with `width >= workers` on Linux
`SO_REUSEPORT`, and `width > workers` on the acceptor-plus-workers path).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="grpc-Eq_for_RcAcceptErr">Eq for grpc.RcAcceptErr</code> <code id="grpc-Eq_for_RcAcceptState">Eq for grpc.RcAcceptState</code> <code id="grpc-Eq_for_RcFlush">Eq for grpc.RcFlush</code> <code id="grpc-Eq_for_RcIo">Eq for grpc.RcIo</code></p>


## pkg/grpc/reactor_server/handler.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/reactor_server/handler.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="grpc-ServerResponseSink_for_ReactorSlot">impl&lt;H: ServerHandler> ServerResponseSink for grpc.ReactorSlot&lt;H></code></p>


## pkg/grpc/server.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood)

<p class="ref-kind">Traits</p>

<div class="ref-item" id="grpc-ServerHandler"><a class="ref-name" href="#grpc-ServerHandler">grpc.ServerHandler</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L386" target="_blank" rel="noopener" aria-label="grpc.ServerHandler on GitHub">source ↗</a></div>

```blood sig
pub trait ServerHandler
```

Incremental server handler hooks. Each hook runs on the owning connection's event loop and
must not block; failures are finalized by the runtime as `Status`.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="grpc-ServerCall"><a class="ref-name" href="#grpc-ServerCall">grpc.ServerCall</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L38" target="_blank" rel="noopener" aria-label="grpc.ServerCall on GitHub">source ↗</a></div>

```blood sig
pub struct ServerCall
```

Per-call handle passed to handler hooks. Handlers queue response metadata/messages/status;
the connection driver frames and sends them after the hook returns.

<div class="ref-item" id="grpc-ServerConnection"><a class="ref-name" href="#grpc-ServerConnection">grpc.ServerConnection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L397" target="_blank" rel="noopener" aria-label="grpc.ServerConnection on GitHub">source ↗</a></div>

```blood sig
pub struct ServerConnection<H: ServerHandler>
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="grpc-CancelCause"><a class="ref-name" href="#grpc-CancelCause">grpc.CancelCause</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L29" target="_blank" rel="noopener" aria-label="grpc.CancelCause on GitHub">source ↗</a></div>

```blood sig
pub enum CancelCause { Reset { code: u32 }, DeadlineExceeded, ConnectionClosed, ProtocolError }
```

Why a call ended without a server `finish`.

<div class="ref-item" id="grpc-ServerAction"><a class="ref-name" href="#grpc-ServerAction">grpc.ServerAction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L21" target="_blank" rel="noopener" aria-label="grpc.ServerAction on GitHub">source ↗</a></div>

```blood sig
pub enum ServerAction { InitialMetadata { metadata: Metadata }, Message { payload: std.Vec<u8> }, Trailers { status: Status, metadata: Metadata } }
```

One queued response activity inside a call, applied to the H2Socket in order.

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="grpc-ServerHandler-cancel"><a class="ref-name" href="#grpc-ServerHandler-cancel">grpc.ServerHandler.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L394" target="_blank" rel="noopener" aria-label="grpc.ServerHandler.cancel on GitHub">source ↗</a></div>

```blood sig
fn grpc.ServerHandler.cancel(mut h: Self, mut call: ServerCall, cause: CancelCause)
```

The call ended without a server finish (reset, deadline, or connection loss).

<div class="ref-item" id="grpc-ServerHandler-half_close"><a class="ref-name" href="#grpc-ServerHandler-half_close">grpc.ServerHandler.half_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L392" target="_blank" rel="noopener" aria-label="grpc.ServerHandler.half_close on GitHub">source ↗</a></div>

```blood sig
fn grpc.ServerHandler.half_close(mut h: Self, mut call: ServerCall) fails { Status }
```

The client half-closed the request side cleanly.

<div class="ref-item" id="grpc-ServerHandler-message"><a class="ref-name" href="#grpc-ServerHandler-message">grpc.ServerHandler.message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L390" target="_blank" rel="noopener" aria-label="grpc.ServerHandler.message on GitHub">source ↗</a></div>

```blood sig
fn grpc.ServerHandler.message(mut h: Self, mut call: ServerCall, payload: std.Vec<u8>) fails { Status }
```

One complete request message decoded from the request DATA frames.

<div class="ref-item" id="grpc-ServerHandler-start"><a class="ref-name" href="#grpc-ServerHandler-start">grpc.ServerHandler.start</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L388" target="_blank" rel="noopener" aria-label="grpc.ServerHandler.start on GitHub">source ↗</a></div>

```blood sig
fn grpc.ServerHandler.start(mut h: Self, mut call: ServerCall) fails { Status }
```

Request headers parsed successfully. Reject unknown methods here.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="grpc-ServerCall-clear_actions"><a class="ref-name" href="#grpc-ServerCall-clear_actions">grpc.ServerCall.clear_actions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L343" target="_blank" rel="noopener" aria-label="grpc.ServerCall.clear_actions on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.clear_actions(mut c: ServerCall)
```

<div class="ref-item" id="grpc-ServerCall-deadline_ns"><a class="ref-name" href="#grpc-ServerCall-deadline_ns">grpc.ServerCall.deadline_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L152" target="_blank" rel="noopener" aria-label="grpc.ServerCall.deadline_ns on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.deadline_ns(c: ServerCall) -> Option<u64>
```

Absolute monotonic-nanosecond deadline derived from `grpc-timeout`, when present.

<div class="ref-item" id="grpc-ServerCall-enable_gzip_response"><a class="ref-name" href="#grpc-ServerCall-enable_gzip_response">grpc.ServerCall.enable_gzip_response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L139" target="_blank" rel="noopener" aria-label="grpc.ServerCall.enable_gzip_response on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.enable_gzip_response(mut c: ServerCall) -> bool
```

Opts this call's response stream into `gzip` when initial headers have not yet been sent and
the peer advertised `gzip` support. Returns `true` if gzip response encoding is active.

<div class="ref-item" id="grpc-ServerCall-encoding"><a class="ref-name" href="#grpc-ServerCall-encoding">grpc.ServerCall.encoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L119" target="_blank" rel="noopener" aria-label="grpc.ServerCall.encoding on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.encoding(c: ServerCall) -> Compression
```

Negotiated request message encoding.

<div class="ref-item" id="grpc-ServerCall-feed_deframer"><a class="ref-name" href="#grpc-ServerCall-feed_deframer">grpc.ServerCall.feed_deframer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L353" target="_blank" rel="noopener" aria-label="grpc.ServerCall.feed_deframer on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.feed_deframer(mut c: ServerCall, bytes: [u8], mut out: Vec<Vec<u8>>) fails { Status }
```

Decodes one request DATA fragment with a 64-message and decoded-byte per-feed queue budget.
The byte budget is `max(16 MiB, 4 * max_recv_message_bytes)`.

<div class="ref-item" id="grpc-ServerCall-finish"><a class="ref-name" href="#grpc-ServerCall-finish">grpc.ServerCall.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L232" target="_blank" rel="noopener" aria-label="grpc.ServerCall.finish on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.finish(mut c: ServerCall, status: Status)
```

Ends the response: Trailers-Only when no headers/bytes were sent, otherwise trailing HEADERS
END_STREAM after queued DATA. Calling finish more than once is a no-op.

<div class="ref-item" id="grpc-ServerCall-finish_deframer"><a class="ref-name" href="#grpc-ServerCall-finish_deframer">grpc.ServerCall.finish_deframer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L363" target="_blank" rel="noopener" aria-label="grpc.ServerCall.finish_deframer on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.finish_deframer(c: ServerCall) -> () fails { Status }
```

<div class="ref-item" id="grpc-ServerCall-has_pending_deframer"><a class="ref-name" href="#grpc-ServerCall-has_pending_deframer">grpc.ServerCall.has_pending_deframer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L339" target="_blank" rel="noopener" aria-label="grpc.ServerCall.has_pending_deframer on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.has_pending_deframer(c: ServerCall) -> bool
```

True when the call's incremental gRPC deframer holds a partial frame prefix or body.

<div class="ref-item" id="grpc-ServerCall-has_sent_headers"><a class="ref-name" href="#grpc-ServerCall-has_sent_headers">grpc.ServerCall.has_sent_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L164" target="_blank" rel="noopener" aria-label="grpc.ServerCall.has_sent_headers on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.has_sent_headers(c: ServerCall) -> bool
```

Whether initial response headers were sent.

<div class="ref-item" id="grpc-ServerCall-id"><a class="ref-name" href="#grpc-ServerCall-id">grpc.ServerCall.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L96" target="_blank" rel="noopener" aria-label="grpc.ServerCall.id on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.id(c: ServerCall) -> u32
```

The stream id of this call (unique on its connection).

<div class="ref-item" id="grpc-ServerCall-is_closed"><a class="ref-name" href="#grpc-ServerCall-is_closed">grpc.ServerCall.is_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L156" target="_blank" rel="noopener" aria-label="grpc.ServerCall.is_closed on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.is_closed(c: ServerCall) -> bool
```

Whether the response side has been finished (or the call was closed).

<div class="ref-item" id="grpc-ServerCall-is_deadline_due"><a class="ref-name" href="#grpc-ServerCall-is_deadline_due">grpc.ServerCall.is_deadline_due</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L377" target="_blank" rel="noopener" aria-label="grpc.ServerCall.is_deadline_due on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.is_deadline_due(c: ServerCall, now: u64) -> bool
```

<div class="ref-item" id="grpc-ServerCall-is_request_open"><a class="ref-name" href="#grpc-ServerCall-is_request_open">grpc.ServerCall.is_request_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L160" target="_blank" rel="noopener" aria-label="grpc.ServerCall.is_request_open on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.is_request_open(c: ServerCall) -> bool
```

Whether the client request side is still open.

<div class="ref-item" id="grpc-ServerCall-is_trailing_metadata_empty"><a class="ref-name" href="#grpc-ServerCall-is_trailing_metadata_empty">grpc.ServerCall.is_trailing_metadata_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L109" target="_blank" rel="noopener" aria-label="grpc.ServerCall.is_trailing_metadata_empty on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.is_trailing_metadata_empty(c: ServerCall) -> bool
```

Whether no trailing metadata was attached to this call.

<div class="ref-item" id="grpc-ServerCall-limits"><a class="ref-name" href="#grpc-ServerCall-limits">grpc.ServerCall.limits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L106" target="_blank" rel="noopener" aria-label="grpc.ServerCall.limits on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.limits(c: ServerCall) -> EnvelopeLimits
```

Envelope limits this call was created with.

<div class="ref-item" id="grpc-ServerCall-max_recv_bytes"><a class="ref-name" href="#grpc-ServerCall-max_recv_bytes">grpc.ServerCall.max_recv_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L168" target="_blank" rel="noopener" aria-label="grpc.ServerCall.max_recv_bytes on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.max_recv_bytes(c: ServerCall) -> u64
```

Configured maximum inbound message size in bytes for this call.

<div class="ref-item" id="grpc-ServerCall-metadata"><a class="ref-name" href="#grpc-ServerCall-metadata">grpc.ServerCall.metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L115" target="_blank" rel="noopener" aria-label="grpc.ServerCall.metadata on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.metadata(c: ServerCall) -> Metadata
```

Request application metadata (repeated text and decoded `-bin` raw bytes).

<div class="ref-item" id="grpc-ServerCall-negotiate_response_encoding"><a class="ref-name" href="#grpc-ServerCall-negotiate_response_encoding">grpc.ServerCall.negotiate_response_encoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L122" target="_blank" rel="noopener" aria-label="grpc.ServerCall.negotiate_response_encoding on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.negotiate_response_encoding(mut c: ServerCall, accepted: AcceptedEncodings)
```

Negotiates the response message encoding from the peer's `grpc-accept-encoding`.

<div class="ref-item" id="grpc-ServerCall-new"><a class="ref-name" href="#grpc-ServerCall-new">grpc.ServerCall.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L64" target="_blank" rel="noopener" aria-label="grpc.ServerCall.new on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.new(stream: u32, move path: str, move request_metadata: Metadata, encoding: Compression, deadline: Option<u64>, limits: EnvelopeLimits, request: RequestState) -> ServerCall
```

Constructs the runtime-owned call state for one accepted request head.

<div class="ref-item" id="grpc-ServerCall-path"><a class="ref-name" href="#grpc-ServerCall-path">grpc.ServerCall.path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L99" target="_blank" rel="noopener" aria-label="grpc.ServerCall.path on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.path(c: ServerCall) -> str
```

Exact request `:path` (for example `/buildlog.v1.BuildLog/GetRun`).

<div class="ref-item" id="grpc-ServerCall-path_eq"><a class="ref-name" href="#grpc-ServerCall-path_eq">grpc.ServerCall.path_eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L102" target="_blank" rel="noopener" aria-label="grpc.ServerCall.path_eq on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.path_eq(c: ServerCall, expected: str) -> bool
```

Compares the request `:path` against `expected` without cloning it.

<div class="ref-item" id="grpc-ServerCall-peer_accepts_gzip"><a class="ref-name" href="#grpc-ServerCall-peer_accepts_gzip">grpc.ServerCall.peer_accepts_gzip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L135" target="_blank" rel="noopener" aria-label="grpc.ServerCall.peer_accepts_gzip on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.peer_accepts_gzip(c: ServerCall) -> bool
```

Whether the peer advertised `gzip` in its request `grpc-accept-encoding` header.

<div class="ref-item" id="grpc-ServerCall-response_encoding"><a class="ref-name" href="#grpc-ServerCall-response_encoding">grpc.ServerCall.response_encoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L148" target="_blank" rel="noopener" aria-label="grpc.ServerCall.response_encoding on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.response_encoding(c: ServerCall) -> Compression
```

Negotiated response message encoding (identity until the peer allows gzip).

<div class="ref-item" id="grpc-ServerCall-send_initial_metadata"><a class="ref-name" href="#grpc-ServerCall-send_initial_metadata">grpc.ServerCall.send_initial_metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L172" target="_blank" rel="noopener" aria-label="grpc.ServerCall.send_initial_metadata on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.send_initial_metadata(mut c: ServerCall, move metadata: Metadata) fails { Status }
```

Queues non-final initial response headers ahead of any buffered messages. May be called at most
once before initial headers are sent or the call finishes.

<div class="ref-item" id="grpc-ServerCall-send_message"><a class="ref-name" href="#grpc-ServerCall-send_message">grpc.ServerCall.send_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L201" target="_blank" rel="noopener" aria-label="grpc.ServerCall.send_message on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.send_message(mut c: ServerCall, move payload: Vec<u8>) fails { Status }
```

Queues one response message; the runtime sends initial headers first if needed, frames the
payload with the 5-byte gRPC envelope and applies flow control on the H2Socket.

<div class="ref-item" id="grpc-ServerCall-set_trailing_metadata"><a class="ref-name" href="#grpc-ServerCall-set_trailing_metadata">grpc.ServerCall.set_trailing_metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L225" target="_blank" rel="noopener" aria-label="grpc.ServerCall.set_trailing_metadata on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.set_trailing_metadata(mut c: ServerCall, move metadata: Metadata)
```

Replaces the trailing metadata sent with the final status. Ignored once the response is closed.

<div class="ref-item" id="grpc-ServerCall-take_actions"><a class="ref-name" href="#grpc-ServerCall-take_actions">grpc.ServerCall.take_actions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L285" target="_blank" rel="noopener" aria-label="grpc.ServerCall.take_actions on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.take_actions(mut c: ServerCall) -> Vec<ServerAction>
```

<div class="ref-item" id="grpc-ServerCall-trailing_metadata"><a class="ref-name" href="#grpc-ServerCall-trailing_metadata">grpc.ServerCall.trailing_metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L112" target="_blank" rel="noopener" aria-label="grpc.ServerCall.trailing_metadata on GitHub">source ↗</a></div>

```blood sig
pub fn ServerCall.trailing_metadata(c: ServerCall) -> Metadata
```

A copy of the trailing metadata attached to this call.

<div class="ref-item" id="grpc-ServerConnection-apply_call_actions"><a class="ref-name" href="#grpc-ServerConnection-apply_call_actions">grpc.ServerConnection.apply_call_actions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L1044" target="_blank" rel="noopener" aria-label="grpc.ServerConnection.apply_call_actions on GitHub">source ↗</a></div>

```blood sig
pub fn ServerConnection.apply_call_actions<H: ServerHandler>(mut c: ServerConnection<H>, mut call: ServerCall)
```

Applies queued call actions in order. A stream-local send failure closes only this call;
the connection loop keeps serving siblings. A unary identity OK message followed by `Ok`
trailers with empty metadata goes straight through the direct response writer.

<div class="ref-item" id="grpc-ServerConnection-close"><a class="ref-name" href="#grpc-ServerConnection-close">grpc.ServerConnection.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L448" target="_blank" rel="noopener" aria-label="grpc.ServerConnection.close on GitHub">source ↗</a></div>

```blood sig
pub fn ServerConnection.close<H: ServerHandler>(move c: ServerConnection<H>) needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

Releases the H2Socket after `is_closed()` is true (or at shutdown). Any live call is
cancelled with `CancelCause.ConnectionClosed` first so handler cleanup hooks run exactly
once on this explicit close path too.

<div class="ref-item" id="grpc-ServerConnection-is_closed"><a class="ref-name" href="#grpc-ServerConnection-is_closed">grpc.ServerConnection.is_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L441" target="_blank" rel="noopener" aria-label="grpc.ServerConnection.is_closed on GitHub">source ↗</a></div>

```blood sig
pub fn ServerConnection.is_closed<H: ServerHandler>(c: ServerConnection<H>) -> bool
```

<div class="ref-item" id="grpc-ServerConnection-new"><a class="ref-name" href="#grpc-ServerConnection-new">grpc.ServerConnection.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L416" target="_blank" rel="noopener" aria-label="grpc.ServerConnection.new on GitHub">source ↗</a></div>

```blood sig
pub fn ServerConnection.new<H: ServerHandler>(move socket: http.H2Socket, move handler: H) -> ServerConnection<H>
```

<div class="ref-item" id="grpc-ServerConnection-new_with_limits"><a class="ref-name" href="#grpc-ServerConnection-new_with_limits">grpc.ServerConnection.new_with_limits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L420" target="_blank" rel="noopener" aria-label="grpc.ServerConnection.new_with_limits on GitHub">source ↗</a></div>

```blood sig
pub fn ServerConnection.new_with_limits<H: ServerHandler>(move socket: http.H2Socket, move handler: H, limits: EnvelopeLimits) -> ServerConnection<H>
```

<div class="ref-item" id="grpc-ServerConnection-poll"><a class="ref-name" href="#grpc-ServerConnection-poll">grpc.ServerConnection.poll</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/server.blood#L1330" target="_blank" rel="noopener" aria-label="grpc.ServerConnection.poll on GitHub">source ↗</a></div>

```blood sig
pub fn ServerConnection.poll<H: ServerHandler>(mut c: ServerConnection<H>, wait_until: u64) needs { std.sys.Net, std.sys.Poll, std.sys.Clock }
```

One connection step: expire due calls, flush/read one H2 event or short timeout, dispatch it,
then expire any calls whose deadline passed during the wait. Never throws to the accept loop.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="grpc-Eq_for_ActionStep">Eq for grpc.ActionStep</code> <code id="grpc-Eq_for_CancelCause">Eq for grpc.CancelCause</code> <code id="grpc-Eq_for_ResponseHeadState">Eq for grpc.ResponseHeadState</code> <code id="grpc-ServerResponseSink_for_ServerConnection">impl&lt;H: ServerHandler> ServerResponseSink for grpc.ServerConnection&lt;H></code> <code id="grpc-Show_for_CancelCause">Show for grpc.CancelCause</code></p>


## pkg/grpc/status.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="grpc-Status"><a class="ref-name" href="#grpc-Status">grpc.Status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L53" target="_blank" rel="noopener" aria-label="grpc.Status on GitHub">source ↗</a></div>

```blood sig
pub struct Status { code: Code, message: str, details_bin: std.Option<std.Vec<u8>> }
```

A gRPC status. Success is exactly `Code.Ok`; every non-Ok code is an error value.
`details_bin` is the raw `google.rpc.Status` payload carried by
`grpc-status-details-bin`, kept verbatim for callers that decode `Any` details.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="grpc-Code"><a class="ref-name" href="#grpc-Code">grpc.Code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L5" target="_blank" rel="noopener" aria-label="grpc.Code on GitHub">source ↗</a></div>

```blood sig
pub enum Code { Ok, Cancelled, Unknown, InvalidArgument, DeadlineExceeded, NotFound, AlreadyExists, PermissionDenied, ResourceExhausted, FailedPrecondition, Aborted, OutOfRange, Unimplemented, Internal, Unavailable, DataLoss, Unauthenticated }
```

<p class="ref-kind">Constants</p>

<div class="ref-item" id="grpc-CODE_COUNT"><a class="ref-name" href="#grpc-CODE_COUNT">grpc.CODE_COUNT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L25" target="_blank" rel="noopener" aria-label="grpc.CODE_COUNT on GitHub">source ↗</a></div>

```blood sig
pub const CODE_COUNT: u64
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="grpc-Code-from_h2_reset"><a class="ref-name" href="#grpc-Code-from_h2_reset">grpc.Code.from_h2_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L204" target="_blank" rel="noopener" aria-label="grpc.Code.from_h2_reset on GitHub">source ↗</a></div>

```blood sig
pub fn Code.from_h2_reset(reset_code: u32) -> Code
```

Maps a peer HTTP/2 RST_STREAM or GOAWAY error code when no grpc-status arrived.

<div class="ref-item" id="grpc-Code-from_http_status"><a class="ref-name" href="#grpc-Code-from_http_status">grpc.Code.from_http_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L185" target="_blank" rel="noopener" aria-label="grpc.Code.from_http_status on GitHub">source ↗</a></div>

```blood sig
pub fn Code.from_http_status(http_status: u16) -> Code
```

gRPC HTTP-to-status fallback when `grpc-status` is absent. Only HTTP 200 maps
nowhere special: every value, including 200, maps to a non-Ok failure code.

<div class="ref-item" id="grpc-Code-from_u8"><a class="ref-name" href="#grpc-Code-from_u8">grpc.Code.from_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L37" target="_blank" rel="noopener" aria-label="grpc.Code.from_u8 on GitHub">source ↗</a></div>

```blood sig
pub fn Code.from_u8(n: u8) -> Option<Code>
```

<div class="ref-item" id="grpc-Code-from_wire"><a class="ref-name" href="#grpc-Code-from_wire">grpc.Code.from_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L161" target="_blank" rel="noopener" aria-label="grpc.Code.from_wire on GitHub">source ↗</a></div>

```blood sig
pub fn Code.from_wire(raw: [u8]) -> Option<Code>
```

Strict wire code: 0..=16 as ASCII digits without leading zeros or whitespace.

<div class="ref-item" id="grpc-Code-to_u8"><a class="ref-name" href="#grpc-Code-to_u8">grpc.Code.to_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L27" target="_blank" rel="noopener" aria-label="grpc.Code.to_u8 on GitHub">source ↗</a></div>

```blood sig
pub fn Code.to_u8(code: Code) -> u8
```

<div class="ref-item" id="grpc-decode_status_message"><a class="ref-name" href="#grpc-decode_status_message">grpc.decode_status_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L396" target="_blank" rel="noopener" aria-label="grpc.decode_status_message on GitHub">source ↗</a></div>

```blood sig
pub fn decode_status_message(raw: [u8]) -> str
```

Tolerant `grpc-message` decode: valid `%XX` escapes decode, malformed `%` sequences
stay literal, and ill-formed UTF-8 becomes U+FFFD. Never fails.

<div class="ref-item" id="grpc-encode_status_message"><a class="ref-name" href="#grpc-encode_status_message">grpc.encode_status_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L338" target="_blank" rel="noopener" aria-label="grpc.encode_status_message on GitHub">source ↗</a></div>

```blood sig
pub fn encode_status_message(message: str) -> str
```

Percent-encodes a status message for `grpc-message`: bytes 0x20..=0x24 and
0x26..=0x7E pass raw, except leading/trailing spaces (invalid in HTTP/2 field
values); `%`, controls, edge spaces and all non-ASCII bytes become uppercase `%XX`.

<div class="ref-item" id="grpc-Status-aborted"><a class="ref-name" href="#grpc-Status-aborted">grpc.Status.aborted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L120" target="_blank" rel="noopener" aria-label="grpc.Status.aborted on GitHub">source ↗</a></div>

```blood sig
pub fn Status.aborted(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-already_exists"><a class="ref-name" href="#grpc-Status-already_exists">grpc.Status.already_exists</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L116" target="_blank" rel="noopener" aria-label="grpc.Status.already_exists on GitHub">source ↗</a></div>

```blood sig
pub fn Status.already_exists(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-cancelled"><a class="ref-name" href="#grpc-Status-cancelled">grpc.Status.cancelled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L111" target="_blank" rel="noopener" aria-label="grpc.Status.cancelled on GitHub">source ↗</a></div>

```blood sig
pub fn Status.cancelled(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-data_loss"><a class="ref-name" href="#grpc-Status-data_loss">grpc.Status.data_loss</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L125" target="_blank" rel="noopener" aria-label="grpc.Status.data_loss on GitHub">source ↗</a></div>

```blood sig
pub fn Status.data_loss(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-deadline_exceeded"><a class="ref-name" href="#grpc-Status-deadline_exceeded">grpc.Status.deadline_exceeded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L114" target="_blank" rel="noopener" aria-label="grpc.Status.deadline_exceeded on GitHub">source ↗</a></div>

```blood sig
pub fn Status.deadline_exceeded(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-details_wire"><a class="ref-name" href="#grpc-Status-details_wire">grpc.Status.details_wire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L108" target="_blank" rel="noopener" aria-label="grpc.Status.details_wire on GitHub">source ↗</a></div>

```blood sig
pub fn Status.details_wire(s: Status) -> Option<Vec<u8>>
```

A copy of the raw `google.rpc.Status` details bytes when present.

<div class="ref-item" id="grpc-Status-ensure_ok"><a class="ref-name" href="#grpc-Status-ensure_ok">grpc.Status.ensure_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L131" target="_blank" rel="noopener" aria-label="grpc.Status.ensure_ok on GitHub">source ↗</a></div>

```blood sig
pub fn Status.ensure_ok(s: Status) -> Status fails { Status }
```

Returns `s` when it is OK; otherwise raises it unchanged.

<div class="ref-item" id="grpc-Status-failed_precondition"><a class="ref-name" href="#grpc-Status-failed_precondition">grpc.Status.failed_precondition</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L119" target="_blank" rel="noopener" aria-label="grpc.Status.failed_precondition on GitHub">source ↗</a></div>

```blood sig
pub fn Status.failed_precondition(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-from_code"><a class="ref-name" href="#grpc-Status-from_code">grpc.Status.from_code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L63" target="_blank" rel="noopener" aria-label="grpc.Status.from_code on GitHub">source ↗</a></div>

```blood sig
pub fn Status.from_code(code: Code) -> Status
```

<div class="ref-item" id="grpc-Status-h2_reset"><a class="ref-name" href="#grpc-Status-h2_reset">grpc.Status.h2_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L214" target="_blank" rel="noopener" aria-label="grpc.Status.h2_reset on GitHub">source ↗</a></div>

```blood sig
pub fn Status.h2_reset(reset_code: u32) -> Status
```

<div class="ref-item" id="grpc-Status-http_fallback"><a class="ref-name" href="#grpc-Status-http_fallback">grpc.Status.http_fallback</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L196" target="_blank" rel="noopener" aria-label="grpc.Status.http_fallback on GitHub">source ↗</a></div>

```blood sig
pub fn Status.http_fallback(http_status: u16) -> Status
```

<div class="ref-item" id="grpc-Status-internal"><a class="ref-name" href="#grpc-Status-internal">grpc.Status.internal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L123" target="_blank" rel="noopener" aria-label="grpc.Status.internal on GitHub">source ↗</a></div>

```blood sig
pub fn Status.internal(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-invalid_argument"><a class="ref-name" href="#grpc-Status-invalid_argument">grpc.Status.invalid_argument</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L113" target="_blank" rel="noopener" aria-label="grpc.Status.invalid_argument on GitHub">source ↗</a></div>

```blood sig
pub fn Status.invalid_argument(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-is_ok"><a class="ref-name" href="#grpc-Status-is_ok">grpc.Status.is_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L128" target="_blank" rel="noopener" aria-label="grpc.Status.is_ok on GitHub">source ↗</a></div>

```blood sig
pub fn Status.is_ok(s: Status) -> bool
```

<div class="ref-item" id="grpc-Status-new"><a class="ref-name" href="#grpc-Status-new">grpc.Status.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L59" target="_blank" rel="noopener" aria-label="grpc.Status.new on GitHub">source ↗</a></div>

```blood sig
pub fn Status.new(code: Code, message: str) -> Status
```

<div class="ref-item" id="grpc-Status-not_found"><a class="ref-name" href="#grpc-Status-not_found">grpc.Status.not_found</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L115" target="_blank" rel="noopener" aria-label="grpc.Status.not_found on GitHub">source ↗</a></div>

```blood sig
pub fn Status.not_found(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-ok"><a class="ref-name" href="#grpc-Status-ok">grpc.Status.ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L67" target="_blank" rel="noopener" aria-label="grpc.Status.ok on GitHub">source ↗</a></div>

```blood sig
pub fn Status.ok() -> Status
```

<div class="ref-item" id="grpc-Status-out_of_range"><a class="ref-name" href="#grpc-Status-out_of_range">grpc.Status.out_of_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L121" target="_blank" rel="noopener" aria-label="grpc.Status.out_of_range on GitHub">source ↗</a></div>

```blood sig
pub fn Status.out_of_range(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-permission_denied"><a class="ref-name" href="#grpc-Status-permission_denied">grpc.Status.permission_denied</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L117" target="_blank" rel="noopener" aria-label="grpc.Status.permission_denied on GitHub">source ↗</a></div>

```blood sig
pub fn Status.permission_denied(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-resource_exhausted"><a class="ref-name" href="#grpc-Status-resource_exhausted">grpc.Status.resource_exhausted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L118" target="_blank" rel="noopener" aria-label="grpc.Status.resource_exhausted on GitHub">source ↗</a></div>

```blood sig
pub fn Status.resource_exhausted(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-unauthenticated"><a class="ref-name" href="#grpc-Status-unauthenticated">grpc.Status.unauthenticated</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L126" target="_blank" rel="noopener" aria-label="grpc.Status.unauthenticated on GitHub">source ↗</a></div>

```blood sig
pub fn Status.unauthenticated(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-unavailable"><a class="ref-name" href="#grpc-Status-unavailable">grpc.Status.unavailable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L124" target="_blank" rel="noopener" aria-label="grpc.Status.unavailable on GitHub">source ↗</a></div>

```blood sig
pub fn Status.unavailable(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-unimplemented"><a class="ref-name" href="#grpc-Status-unimplemented">grpc.Status.unimplemented</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L122" target="_blank" rel="noopener" aria-label="grpc.Status.unimplemented on GitHub">source ↗</a></div>

```blood sig
pub fn Status.unimplemented(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-unknown"><a class="ref-name" href="#grpc-Status-unknown">grpc.Status.unknown</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L112" target="_blank" rel="noopener" aria-label="grpc.Status.unknown on GitHub">source ↗</a></div>

```blood sig
pub fn Status.unknown(message: str) -> Status
```

<div class="ref-item" id="grpc-Status-wire_code"><a class="ref-name" href="#grpc-Status-wire_code">grpc.Status.wire_code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L179" target="_blank" rel="noopener" aria-label="grpc.Status.wire_code on GitHub">source ↗</a></div>

```blood sig
pub fn Status.wire_code(s: Status) -> str
```

<div class="ref-item" id="grpc-Status-with_details_bin"><a class="ref-name" href="#grpc-Status-with_details_bin">grpc.Status.with_details_bin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/status.blood#L101" target="_blank" rel="noopener" aria-label="grpc.Status.with_details_bin on GitHub">source ↗</a></div>

```blood sig
pub fn Status.with_details_bin(move s: Status, details: [u8]) -> Status fails { Status }
```

Returns a copy of `s` carrying the raw serialized `google.rpc.Status` wire bytes.
When the payload is a wire-valid `google.rpc.Status`, verifies that its field 1 code
matches `s.code` (failing `Internal` on mismatch). Malformed bytes fail `Internal` for
`Ok` statuses and are preserved verbatim for non-`Ok` statuses.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="grpc-Eq_for_Code">Eq for grpc.Code</code> <code id="grpc-Eq_for_Status">Eq for grpc.Status</code> <code id="grpc-Hash_for_Code">Hash for grpc.Code</code> <code id="grpc-Ord_for_Code">Ord for grpc.Code</code> <code id="grpc-Show_for_Code">Show for grpc.Code</code> <code id="grpc-Show_for_Status">Show for grpc.Status</code></p>


## pkg/grpc/stream.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="grpc-CallReceiver"><a class="ref-name" href="#grpc-CallReceiver">grpc.CallReceiver</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L8" target="_blank" rel="noopener" aria-label="grpc.CallReceiver on GitHub">source ↗</a></div>

```blood sig
pub struct CallReceiver
```

<div class="ref-item" id="grpc-CallSender"><a class="ref-name" href="#grpc-CallSender">grpc.CallSender</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L5" target="_blank" rel="noopener" aria-label="grpc.CallSender on GitHub">source ↗</a></div>

```blood sig
pub struct CallSender
```

<div class="ref-item" id="grpc-CallState"><a class="ref-name" href="#grpc-CallState">grpc.CallState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L37" target="_blank" rel="noopener" aria-label="grpc.CallState on GitHub">source ↗</a></div>

```blood sig
pub struct CallState { id: u32, deadline: u64, send_open: bool, request_end_sent: bool, phase: CallPhase, wire_reset_sent: bool, have_headers: bool, http_status: u16, content_type: ContentType, response_encoding: Compression, headers: Metadata, trailers: Metadata, status: std.Option<Status>, deframer: Deframer, max_messages: u64, max_bytes: u64, limits: EnvelopeLimits, request_encoding: Compression, .. }
```

One active RPC stream. The channel owns these in a table keyed by HTTP/2 stream id;
handles are lightweight ids. Queues are bounded in both message count and bytes.

<div class="ref-item" id="grpc-UnaryReply"><a class="ref-name" href="#grpc-UnaryReply">grpc.UnaryReply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L14" target="_blank" rel="noopener" aria-label="grpc.UnaryReply on GitHub">source ↗</a></div>

```blood sig
pub struct UnaryReply { payload: std.Vec<u8>, headers: Metadata, trailers: Metadata }
```

Result of a unary RPC: one decoded envelope payload plus its metadata.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="grpc-CallPhase"><a class="ref-name" href="#grpc-CallPhase">grpc.CallPhase</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L21" target="_blank" rel="noopener" aria-label="grpc.CallPhase on GitHub">source ↗</a></div>

```blood sig
pub enum CallPhase { Open, Finished, Cancelled }
```

<div class="ref-item" id="grpc-RequestState"><a class="ref-name" href="#grpc-RequestState">grpc.RequestState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L30" target="_blank" rel="noopener" aria-label="grpc.RequestState on GitHub">source ↗</a></div>

```blood sig
pub enum RequestState { Open, HalfClosed }
```

Whether the client request side of a stream remains open for more messages
or has been ended (`END_STREAM`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="grpc-CallReceiver-stream_id"><a class="ref-name" href="#grpc-CallReceiver-stream_id">grpc.CallReceiver.stream_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L11" target="_blank" rel="noopener" aria-label="grpc.CallReceiver.stream_id on GitHub">source ↗</a></div>

```blood sig
pub fn CallReceiver.stream_id(r: CallReceiver) -> u32
```

<div class="ref-item" id="grpc-CallSender-stream_id"><a class="ref-name" href="#grpc-CallSender-stream_id">grpc.CallSender.stream_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L10" target="_blank" rel="noopener" aria-label="grpc.CallSender.stream_id on GitHub">source ↗</a></div>

```blood sig
pub fn CallSender.stream_id(s: CallSender) -> u32
```

<div class="ref-item" id="grpc-CallState-apply_end_without_trailers"><a class="ref-name" href="#grpc-CallState-apply_end_without_trailers">grpc.CallState.apply_end_without_trailers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L178" target="_blank" rel="noopener" aria-label="grpc.CallState.apply_end_without_trailers on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.apply_end_without_trailers(mut c: CallState) -> ()
```

END_STREAM on DATA with no trailing HEADERS block: missing grpc-status is never Ok.

<div class="ref-item" id="grpc-CallState-apply_initial_headers"><a class="ref-name" href="#grpc-CallState-apply_initial_headers">grpc.CallState.apply_initial_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L121" target="_blank" rel="noopener" aria-label="grpc.CallState.apply_initial_headers on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.apply_initial_headers(mut c: CallState, move head: ResponseHead) -> () fails { Status }
```

Store non-trailers-only response headers and configure the response deframer.

<div class="ref-item" id="grpc-CallState-apply_trailers"><a class="ref-name" href="#grpc-CallState-apply_trailers">grpc.CallState.apply_trailers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L151" target="_blank" rel="noopener" aria-label="grpc.CallState.apply_trailers on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.apply_trailers(mut c: CallState, trailers: Trailers) -> ()
```

Apply final trailing headers after any response DATA: validates deframer termination and
resolves grpc-status, HTTP fallback and content type. Existing queued messages stay so
late errors reach the caller only after the streamed prefix is consumed.

<div class="ref-item" id="grpc-CallState-apply_trailers_only"><a class="ref-name" href="#grpc-CallState-apply_trailers_only">grpc.CallState.apply_trailers_only</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L135" target="_blank" rel="noopener" aria-label="grpc.CallState.apply_trailers_only on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.apply_trailers_only(mut c: CallState, only: TrailersOnly) -> ()
```

Apply a single HEADERS(END_STREAM) Trailers-Only response.

<div class="ref-item" id="grpc-CallState-cancel"><a class="ref-name" href="#grpc-CallState-cancel">grpc.CallState.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L228" target="_blank" rel="noopener" aria-label="grpc.CallState.cancel on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.cancel(mut c: CallState)
```

Mark a local cancellation; queued messages are dropped and recv fails Cancelled.

<div class="ref-item" id="grpc-CallState-deadline"><a class="ref-name" href="#grpc-CallState-deadline">grpc.CallState.deadline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L95" target="_blank" rel="noopener" aria-label="grpc.CallState.deadline on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.deadline(c: CallState) -> u64
```

<div class="ref-item" id="grpc-CallState-encode_request"><a class="ref-name" href="#grpc-CallState-encode_request">grpc.CallState.encode_request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L116" target="_blank" rel="noopener" aria-label="grpc.CallState.encode_request on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.encode_request(c: CallState, payload: [u8]) -> Vec<u8> fails { Status }
```

<div class="ref-item" id="grpc-CallState-fail_stream"><a class="ref-name" href="#grpc-CallState-fail_stream">grpc.CallState.fail_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L220" target="_blank" rel="noopener" aria-label="grpc.CallState.fail_stream on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.fail_stream(mut c: CallState, status: Status)
```

Mark the call failed while keeping already-decoded messages for ordered delivery.

<div class="ref-item" id="grpc-CallState-feed_data"><a class="ref-name" href="#grpc-CallState-feed_data">grpc.CallState.feed_data</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L190" target="_blank" rel="noopener" aria-label="grpc.CallState.feed_data on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.feed_data(mut c: CallState, src: [u8]) -> () fails { Status }
```

Feed response DATA bytes into the deframer and enqueue decoded messages. Crossing a queue
bound fails the call immediately with ResourceExhausted and drops the buffered queue.
A non-gRPC HTTP error response carries no gRPC message body; discard it so the HTTP
fallback status resolves from the headers/trailers instead of parsing the body. Responses
with a gRPC content type keep their framed body even on a non-200 HTTP status so streamed
messages are never silently dropped. Late data after the call has finished or been cancelled
is ignored.

<div class="ref-item" id="grpc-CallState-headers"><a class="ref-name" href="#grpc-CallState-headers">grpc.CallState.headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L269" target="_blank" rel="noopener" aria-label="grpc.CallState.headers on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.headers(c: CallState) -> Option<Metadata>
```

<div class="ref-item" id="grpc-CallState-is_finished"><a class="ref-name" href="#grpc-CallState-is_finished">grpc.CallState.is_finished</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L99" target="_blank" rel="noopener" aria-label="grpc.CallState.is_finished on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.is_finished(c: CallState) -> bool
```

<div class="ref-item" id="grpc-CallState-limits"><a class="ref-name" href="#grpc-CallState-limits">grpc.CallState.limits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L97" target="_blank" rel="noopener" aria-label="grpc.CallState.limits on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.limits(c: CallState) -> EnvelopeLimits
```

<div class="ref-item" id="grpc-CallState-mark_half_closed"><a class="ref-name" href="#grpc-CallState-mark_half_closed">grpc.CallState.mark_half_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L111" target="_blank" rel="noopener" aria-label="grpc.CallState.mark_half_closed on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.mark_half_closed(mut c: CallState)
```

<div class="ref-item" id="grpc-CallState-mark_wire_reset"><a class="ref-name" href="#grpc-CallState-mark_wire_reset">grpc.CallState.mark_wire_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L107" target="_blank" rel="noopener" aria-label="grpc.CallState.mark_wire_reset on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.mark_wire_reset(mut c: CallState)
```

<div class="ref-item" id="grpc-CallState-needs_wire_reset"><a class="ref-name" href="#grpc-CallState-needs_wire_reset">grpc.CallState.needs_wire_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L103" target="_blank" rel="noopener" aria-label="grpc.CallState.needs_wire_reset on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.needs_wire_reset(c: CallState) -> bool
```

True when a completed response still needs a local HTTP/2 reset because the request
side was never ended on the wire (an early server response).

<div class="ref-item" id="grpc-CallState-new"><a class="ref-name" href="#grpc-CallState-new">grpc.CallState.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L61" target="_blank" rel="noopener" aria-label="grpc.CallState.new on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.new(id: u32, deadline: u64, request_encoding: Compression, limits: EnvelopeLimits, max_messages: u64, max_bytes: u64) -> CallState
```

<div class="ref-item" id="grpc-CallState-request_encoding"><a class="ref-name" href="#grpc-CallState-request_encoding">grpc.CallState.request_encoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L96" target="_blank" rel="noopener" aria-label="grpc.CallState.request_encoding on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.request_encoding(c: CallState) -> Compression
```

<div class="ref-item" id="grpc-CallState-send_open"><a class="ref-name" href="#grpc-CallState-send_open">grpc.CallState.send_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L98" target="_blank" rel="noopener" aria-label="grpc.CallState.send_open on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.send_open(c: CallState) -> bool
```

<div class="ref-item" id="grpc-CallState-stream_id"><a class="ref-name" href="#grpc-CallState-stream_id">grpc.CallState.stream_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L94" target="_blank" rel="noopener" aria-label="grpc.CallState.stream_id on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.stream_id(c: CallState) -> u32
```

<div class="ref-item" id="grpc-CallState-take_message"><a class="ref-name" href="#grpc-CallState-take_message">grpc.CallState.take_message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L236" target="_blank" rel="noopener" aria-label="grpc.CallState.take_message on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.take_message(mut c: CallState) -> Option<Vec<u8>>
```

<div class="ref-item" id="grpc-CallState-terminal_status"><a class="ref-name" href="#grpc-CallState-terminal_status">grpc.CallState.terminal_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L258" target="_blank" rel="noopener" aria-label="grpc.CallState.terminal_status on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.terminal_status(c: CallState) -> Option<Status>
```

Terminal status if the call finished/cancelled. Ok means the stream ended cleanly.

<div class="ref-item" id="grpc-CallState-trailers"><a class="ref-name" href="#grpc-CallState-trailers">grpc.CallState.trailers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L273" target="_blank" rel="noopener" aria-label="grpc.CallState.trailers on GitHub">source ↗</a></div>

```blood sig
pub fn CallState.trailers(c: CallState) -> Metadata
```

<div class="ref-item" id="grpc-UnaryReply-headers_copy"><a class="ref-name" href="#grpc-UnaryReply-headers_copy">grpc.UnaryReply.headers_copy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/stream.blood#L277" target="_blank" rel="noopener" aria-label="grpc.UnaryReply.headers_copy on GitHub">source ↗</a></div>

```blood sig
pub fn UnaryReply.headers_copy(reply: UnaryReply) -> Metadata
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="grpc-Eq_for_CallPhase">Eq for grpc.CallPhase</code> <code id="grpc-Eq_for_CallReceiver">Eq for grpc.CallReceiver</code> <code id="grpc-Eq_for_CallSender">Eq for grpc.CallSender</code> <code id="grpc-Eq_for_RequestState">Eq for grpc.RequestState</code> <code id="grpc-Show_for_CallPhase">Show for grpc.CallPhase</code> <code id="grpc-Show_for_CallReceiver">Show for grpc.CallReceiver</code> <code id="grpc-Show_for_CallSender">Show for grpc.CallSender</code> <code id="grpc-Show_for_RequestState">Show for grpc.RequestState</code></p>


## pkg/grpc/typed_server.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="grpc-ServerContext"><a class="ref-name" href="#grpc-ServerContext">grpc.ServerContext</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L13" target="_blank" rel="noopener" aria-label="grpc.ServerContext on GitHub">source ↗</a></div>

```blood sig
pub struct ServerContext
```

Per-call handler context copied from `ServerCall` at hook entry. Metadata and finish
requests recorded here are committed to the real call by [`grpc.internal.typed_server_complete`](pkg-grpc.html#grpc-internal-typed_server_complete),
[`grpc.internal.typed_server_step`](pkg-grpc.html#grpc-internal-typed_server_step), [`grpc.internal.typed_server_complete_sink`](pkg-grpc.html#grpc-internal-typed_server_complete_sink) or [`grpc.internal.typed_server_step_sink`](pkg-grpc.html#grpc-internal-typed_server_step_sink) after
the handler returns, including on failure paths.

<div class="ref-item" id="grpc-ServerSink"><a class="ref-name" href="#grpc-ServerSink">grpc.ServerSink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L89" target="_blank" rel="noopener" aria-label="grpc.ServerSink on GitHub">source ↗</a></div>

```blood sig
pub struct ServerSink<T>
```

Typed response sink collected during one handler invocation. The sender is bounded by
`limit` messages; generated dispatchers encode and flush each message in order. Terminal
status is requested on `ServerContext.finish` or by failing `grpc.Status`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="grpc-ServerEnd"><a class="ref-name" href="#grpc-ServerEnd">grpc.ServerEnd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L80" target="_blank" rel="noopener" aria-label="grpc.ServerEnd on GitHub">source ↗</a></div>

```blood sig
pub enum ServerEnd { Finished, Failed, Cancelled { cause: CancelCause } }
```

Why the typed dispatcher is dropping its per-call state. `Finished` is a server-requested
finish, `Failed` is a handler/request-decode/protocol failure, and `Cancelled` carries the
runtime reset, deadline or connection loss cause.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="grpc-SERVER_SINK_DEFAULT_MAX_MESSAGES"><a class="ref-name" href="#grpc-SERVER_SINK_DEFAULT_MAX_MESSAGES">grpc.SERVER_SINK_DEFAULT_MAX_MESSAGES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L7" target="_blank" rel="noopener" aria-label="grpc.SERVER_SINK_DEFAULT_MAX_MESSAGES on GitHub">source ↗</a></div>

```blood sig
pub const SERVER_SINK_DEFAULT_MAX_MESSAGES: u64
```

Default maximum number of typed messages a single handler synchronous sink may buffer.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="grpc-internal-server_context_from_call"><a class="ref-name" href="#grpc-internal-server_context_from_call">grpc.internal.server_context_from_call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood" target="_blank" rel="noopener" aria-label="grpc.internal.server_context_from_call on GitHub">source ↗</a></div>

```blood sig
pub fn grpc.internal.server_context_from_call(c: ServerCall) -> ServerContext
```

Internal codegen helper; not public API.

<div class="ref-item" id="grpc-internal-typed_server_complete"><a class="ref-name" href="#grpc-internal-typed_server_complete">grpc.internal.typed_server_complete</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood" target="_blank" rel="noopener" aria-label="grpc.internal.typed_server_complete on GitHub">source ↗</a></div>

```blood sig
pub fn grpc.internal.typed_server_complete(mut call: ServerCall, move ctx: ServerContext, move payloads: Vec<Vec<u8>>, move outcome: Result<(), Status>) -> () fails { Status }
```

Applies context metadata, flushes already queued payloads (even when the handler failed after
producing a prefix), propagates handler failures, and finishes with the context-requested
status or `Ok`.
Internal codegen helper; not public API.

<div class="ref-item" id="grpc-internal-typed_server_complete_sink"><a class="ref-name" href="#grpc-internal-typed_server_complete_sink">grpc.internal.typed_server_complete_sink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood" target="_blank" rel="noopener" aria-label="grpc.internal.typed_server_complete_sink on GitHub">source ↗</a></div>

```blood sig
pub fn grpc.internal.typed_server_complete_sink<T>(mut call: ServerCall, move ctx: ServerContext, move sink: ServerSink<T>, encode: |T| -> Vec<u8> from {}, move outcome: Result<(), Status>) -> () fails { Status }
```

Encodes and flushes typed sink messages incrementally, then finishes with the requested
status or `Ok`.
Internal codegen helper; not public API.

<div class="ref-item" id="grpc-internal-typed_server_step"><a class="ref-name" href="#grpc-internal-typed_server_step">grpc.internal.typed_server_step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood" target="_blank" rel="noopener" aria-label="grpc.internal.typed_server_step on GitHub">source ↗</a></div>

```blood sig
pub fn grpc.internal.typed_server_step(mut call: ServerCall, move ctx: ServerContext, move payloads: Vec<Vec<u8>>, move outcome: Result<(), Status>) -> bool fails { Status }
```

One streaming step: commits metadata and flushes payloads; finishes only when the handler
requested a finish status on `ctx`. Returns whether the call was finished.
Internal codegen helper; not public API.

<div class="ref-item" id="grpc-internal-typed_server_step_sink"><a class="ref-name" href="#grpc-internal-typed_server_step_sink">grpc.internal.typed_server_step_sink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood" target="_blank" rel="noopener" aria-label="grpc.internal.typed_server_step_sink on GitHub">source ↗</a></div>

```blood sig
pub fn grpc.internal.typed_server_step_sink<T>(mut call: ServerCall, move ctx: ServerContext, move sink: ServerSink<T>, encode: |T| -> Vec<u8> from {}, move outcome: Result<(), Status>) -> bool fails { Status }
```

Encodes and flushes typed sink messages incrementally for one streaming hook. Finishes only
when the handler requested it on `ctx` and returns whether the call closed.
Internal codegen helper; not public API.

<div class="ref-item" id="grpc-ServerContext-check_deadline"><a class="ref-name" href="#grpc-ServerContext-check_deadline">grpc.ServerContext.check_deadline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L69" target="_blank" rel="noopener" aria-label="grpc.ServerContext.check_deadline on GitHub">source ↗</a></div>

```blood sig
pub fn ServerContext.check_deadline(c: ServerContext, now_ns: u64) fails { Status }
```

Fails `DeadlineExceeded` when the request's absolute monotonic deadline has passed.

<div class="ref-item" id="grpc-ServerContext-deadline_ns"><a class="ref-name" href="#grpc-ServerContext-deadline_ns">grpc.ServerContext.deadline_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L44" target="_blank" rel="noopener" aria-label="grpc.ServerContext.deadline_ns on GitHub">source ↗</a></div>

```blood sig
pub fn ServerContext.deadline_ns(c: ServerContext) -> Option<u64>
```

<div class="ref-item" id="grpc-ServerContext-encoding"><a class="ref-name" href="#grpc-ServerContext-encoding">grpc.ServerContext.encoding</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L43" target="_blank" rel="noopener" aria-label="grpc.ServerContext.encoding on GitHub">source ↗</a></div>

```blood sig
pub fn ServerContext.encoding(c: ServerContext) -> Compression
```

<div class="ref-item" id="grpc-ServerContext-finish"><a class="ref-name" href="#grpc-ServerContext-finish">grpc.ServerContext.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L64" target="_blank" rel="noopener" aria-label="grpc.ServerContext.finish on GitHub">source ↗</a></div>

```blood sig
pub fn ServerContext.finish(mut c: ServerContext, status: Status)
```

Requests an early finish status. The first call wins; later calls are ignored so an error
status cannot be overwritten by `Ok`.

<div class="ref-item" id="grpc-ServerContext-has_sent_headers"><a class="ref-name" href="#grpc-ServerContext-has_sent_headers">grpc.ServerContext.has_sent_headers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L45" target="_blank" rel="noopener" aria-label="grpc.ServerContext.has_sent_headers on GitHub">source ↗</a></div>

```blood sig
pub fn ServerContext.has_sent_headers(c: ServerContext) -> bool
```

<div class="ref-item" id="grpc-ServerContext-id"><a class="ref-name" href="#grpc-ServerContext-id">grpc.ServerContext.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L40" target="_blank" rel="noopener" aria-label="grpc.ServerContext.id on GitHub">source ↗</a></div>

```blood sig
pub fn ServerContext.id(c: ServerContext) -> u32
```

<div class="ref-item" id="grpc-ServerContext-is_finished"><a class="ref-name" href="#grpc-ServerContext-is_finished">grpc.ServerContext.is_finished</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L46" target="_blank" rel="noopener" aria-label="grpc.ServerContext.is_finished on GitHub">source ↗</a></div>

```blood sig
pub fn ServerContext.is_finished(c: ServerContext) -> bool
```

<div class="ref-item" id="grpc-ServerContext-metadata"><a class="ref-name" href="#grpc-ServerContext-metadata">grpc.ServerContext.metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L42" target="_blank" rel="noopener" aria-label="grpc.ServerContext.metadata on GitHub">source ↗</a></div>

```blood sig
pub fn ServerContext.metadata(c: ServerContext) -> Metadata
```

<div class="ref-item" id="grpc-ServerContext-path"><a class="ref-name" href="#grpc-ServerContext-path">grpc.ServerContext.path</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L41" target="_blank" rel="noopener" aria-label="grpc.ServerContext.path on GitHub">source ↗</a></div>

```blood sig
pub fn ServerContext.path(c: ServerContext) -> str
```

<div class="ref-item" id="grpc-ServerContext-send_initial_metadata"><a class="ref-name" href="#grpc-ServerContext-send_initial_metadata">grpc.ServerContext.send_initial_metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L50" target="_blank" rel="noopener" aria-label="grpc.ServerContext.send_initial_metadata on GitHub">source ↗</a></div>

```blood sig
pub fn ServerContext.send_initial_metadata(mut c: ServerContext, move metadata: Metadata) fails { Status }
```

Queues initial response metadata once for this handler invocation. Fails if headers were
already sent on an earlier hook or metadata was already queued.

<div class="ref-item" id="grpc-ServerContext-set_trailing_metadata"><a class="ref-name" href="#grpc-ServerContext-set_trailing_metadata">grpc.ServerContext.set_trailing_metadata</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L58" target="_blank" rel="noopener" aria-label="grpc.ServerContext.set_trailing_metadata on GitHub">source ↗</a></div>

```blood sig
pub fn ServerContext.set_trailing_metadata(mut c: ServerContext, move metadata: Metadata)
```

Queues trailing metadata sent with the final status.

<div class="ref-item" id="grpc-ServerSink-new"><a class="ref-name" href="#grpc-ServerSink-new">grpc.ServerSink.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L94" target="_blank" rel="noopener" aria-label="grpc.ServerSink.new on GitHub">source ↗</a></div>

```blood sig
pub fn ServerSink.new<T>() -> ServerSink<T>
```

<div class="ref-item" id="grpc-ServerSink-new_bounded"><a class="ref-name" href="#grpc-ServerSink-new_bounded">grpc.ServerSink.new_bounded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L98" target="_blank" rel="noopener" aria-label="grpc.ServerSink.new_bounded on GitHub">source ↗</a></div>

```blood sig
pub fn ServerSink.new_bounded<T>(max_messages: u64) -> ServerSink<T>
```

<div class="ref-item" id="grpc-ServerSink-send"><a class="ref-name" href="#grpc-ServerSink-send">grpc.ServerSink.send</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L105" target="_blank" rel="noopener" aria-label="grpc.ServerSink.send on GitHub">source ↗</a></div>

```blood sig
pub fn ServerSink.send<T>(mut s: ServerSink<T>, ctx: ServerContext, move msg: T) fails { Status }
```

Buffers one typed message for flushing after the hook returns. Fails `FailedPrecondition`
once `ServerContext.finish` has been called on `ctx`, or `ResourceExhausted` when the sink
reaches its message limit.

<div class="ref-item" id="grpc-ServerSink-take_messages"><a class="ref-name" href="#grpc-ServerSink-take_messages">grpc.ServerSink.take_messages</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed_server.blood#L115" target="_blank" rel="noopener" aria-label="grpc.ServerSink.take_messages on GitHub">source ↗</a></div>

```blood sig
pub fn ServerSink.take_messages<T>(move s: ServerSink<T>) -> Vec<T>
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="grpc-Eq_for_ServerEnd">Eq for grpc.ServerEnd</code> <code id="grpc-Eq_for_StepFinish">Eq for grpc.StepFinish</code> <code id="grpc-Show_for_ServerEnd">Show for grpc.ServerEnd</code></p>


## pkg/grpc/typed.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="grpc-TypedUnary"><a class="ref-name" href="#grpc-TypedUnary">grpc.TypedUnary</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed.blood#L9" target="_blank" rel="noopener" aria-label="grpc.TypedUnary on GitHub">source ↗</a></div>

```blood sig
pub struct TypedUnary<T> { value: T, headers: Metadata, trailers: Metadata }
```

One typed unary reply: decoded value plus initial and trailing metadata. A unary call
with zero or more than one response message is rejected `Internal`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="grpc-internal-typed_recv"><a class="ref-name" href="#grpc-internal-typed_recv">grpc.internal.typed_recv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed.blood" target="_blank" rel="noopener" aria-label="grpc.internal.typed_recv on GitHub">source ↗</a></div>

```blood sig
pub fn grpc.internal.typed_recv<Resp>(mut ch: Channel, rx: CallReceiver, decode: |[u8], u64| -> Result<Resp, Status> from {}) -> Option<Resp> needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status }
```

Receives the next response payload and decodes it under the channel's inbound message limit;
`.None` is a clean final OK status. A decoding failure returns its mapped status; the stream
is released by its generated close.
Internal codegen helper; not public API.

<div class="ref-item" id="grpc-internal-typed_recv_one"><a class="ref-name" href="#grpc-internal-typed_recv_one">grpc.internal.typed_recv_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed.blood" target="_blank" rel="noopener" aria-label="grpc.internal.typed_recv_one on GitHub">source ↗</a></div>

```blood sig
pub fn grpc.internal.typed_recv_one<Resp>(mut ch: Channel, rx: CallReceiver, decode: |[u8], u64| -> Result<Resp, Status> from {}) -> TypedUnary<Resp> needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status }
```

Receives the single response message of a unary-returning RPC, rejecting zero or multiple
messages `Internal`, and releases the call on every path while preserving metadata.
Internal codegen helper; not public API.

<div class="ref-item" id="grpc-internal-typed_unary"><a class="ref-name" href="#grpc-internal-typed_unary">grpc.internal.typed_unary</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/typed.blood" target="_blank" rel="noopener" aria-label="grpc.internal.typed_unary on GitHub">source ↗</a></div>

```blood sig
pub fn grpc.internal.typed_unary<Resp>(mut ch: Channel, path: str, payload: [u8], move opts: CallOptions, decode: |[u8], u64| -> Result<Resp, Status> from {}) -> TypedUnary<Resp> needs { std.sys.Net, std.sys.Poll, std.sys.Clock } fails { Status }
```

Sends one request payload, waits for exactly one response payload, decodes it under the
channel's inbound message limit, and returns it with initial headers and trailers captured
before the call releases.
Internal codegen helper; not public API.


## pkg/grpc/uring_reactor.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/uring_reactor.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="grpc-Eq_for_UringRunOutcome">Eq for grpc.UringRunOutcome</code></p>


## pkg/grpc/uring_reactor/io.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/grpc/uring_reactor/io.blood)

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="grpc-Eq_for_UrKickSend">Eq for grpc.UrKickSend</code></p>

