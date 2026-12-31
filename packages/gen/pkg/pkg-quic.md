---
title: quic
description: Early. QUIC through ngtcp2 and OpenSSL. 158 public items.
---

```sh
blood pkg add quic
```

This page has the README from [pkg/quic](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/quic) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Interoperable QUIC v1 transport (RFC 9000, RFC 9001, RFC 9002, RFC 9221, RFC 9287) for Blood (`namespace quic`), backed by [`libngtcp2`](https://github.com/ngtcp2/ngtcp2), `libngtcp2_crypto_ossl`, and OpenSSL via a narrow C11 shim (`quic_shim.c`) and explicit `quic.Native` FFI bindings.

Zero bespoke cryptography and zero `std.Unsafe` in Blood code: TLS 1.3 handshake, X.509 certificate chain and hostname/IP verification, CSPRNG (`RAND_bytes`), AEAD packet protection, header protection, and 1-RTT key updates are all delegated to OpenSSL and `libngtcp2_crypto_ossl`.

## Layered architecture

1. **Pure RFC 9000 wire primitives (`varint.blood`, `packet.blood`, `types.blood`, no capabilities):**
   - `encode_varint` / `decode_varint` / `varint_len` (RFC 9000 §16, shared directly with HTTP/3 RFC 9114 framing and QPACK).
   - `parse_packet_header` (RFC 9000 §17 long/short header parser with RFC 9287 `fixed_bit` preservation for DCID routing and Version Negotiation).
   - `StreamId` (62-bit validated ID with RFC 9000 §2.1 initiator/direction helpers), `ConnectionId` (0..=20 bytes), `TransportConfig`, `ClientConfig`, `ServerConfig`, `Error`, `Event`, and RFC 9000 §20.1 transport error constants.
2. **Capability-free sans-I/O engine (`conn.blood`, `needs { quic.Native }` only):**
   - Linear `ClientTlsCtx`, `ServerTlsCtx`, and `Connection` handles with zero sockets or clocks.
   - `read_packet`, `write_packet`, `write_packets_batch`, `next_expiry_ns`, `handle_expiry`, `close`, `initiate_key_update`, `write_version_negotiation`.
   - Full stream API: `open_bidi_stream`, `open_uni_stream`, `stream_write`, `stream_finish`, `stream_read`, `stream_reset` (`RESET_STREAM`), `stream_stop_sending` (`STOP_SENDING`), `stream_state`, automatic `MAX_STREAMS` replenishment once a closed remote stream is drained, discarded, or reset by the peer, and coalesced FIFO `next_event`.
   - Unreliable datagrams (RFC 9221): `send_datagram`, `recv_datagram`, `max_datagram_size`.
3. **Live UDP endpoints (`endpoint.blood`, `needs { quic.Native, std.sys.Net, std.sys.Clock, std.sys.Poll }`):**
   - Linear `Client` (`Client.connect`, `stream_write_all`, `stream_read_to_end`, `drive_once`, `flush`, `close`) and multi-connection `Server` (`Server.bind`, DCID demultiplexing across IPv4/IPv6, automatic `< 1200B` Initial filtering, automatic Version Negotiation, `drive_once`, `flush_all`, `close`).
   - Uses batched UDP syscalls (`sendmsg_x` / `recvmsg_x` on macOS, `sendmmsg` / `recvmmsg` on Linux) when backed by `std.sys.Net.Live` with standard MTU (`<= 2048B`), falling back transparently to `std.sys.Net.send_to` / `recv_from` on non-native layers or jumbo payloads.

## Building HTTP/3 on top

[`pkg/http/h3`](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/http/h3/README.md) is an HTTP/3 client and server built on this package. To write your own, build on either the sans-I/O `Connection` (for deterministic tests and custom reactors) or the live `Client` / `Server`:

- **Manifest & capabilities:**
  ```blood show
  Package {
      name: "h3"
      caps: [.Net, .Clock, .Fs]
      deps: [Dep { name: "quic", allow_ffi: true, caps: [.Net, .Clock, .Fs] }]
  }
  ```
  Program roots wire `provide { quic.Native, std.sys.Net.Live, std.sys.Clock.Live, std.sys.Poll.Live }`.
  The `.Fs` grant is required by `pkg/tls`, which supplies the service-free reference-name parser.
- **ALPN:** Configure `alpn: ["h3"]` on `ClientConfig` and `ServerConfig`; inspect `negotiated_alpn()` after handshake completion.
- **Stream mapping (RFC 9114 §6):**
  - Open unidirectional control + QPACK encoder/decoder streams via `open_uni_stream()` (`2, 6, 10, ...` on client; `3, 7, 11, ...` on server) and classify peer streams via `stream_id.is_unidirectional()` / `stream_id.is_bidirectional()`.
  - Open client request/response streams via `open_bidi_stream()` (`0, 4, 8, ...`).
  - Cancel/abort streams with HTTP/3 application error codes via `stream_reset(id, code)` and `stream_stop_sending(id, code)`; close connections with `close(app_code, reason)`.
  - Reuse `quic.encode_varint`, `quic.decode_varint`, and `quic.varint_len` for HTTP/3 frame headers and QPACK integer prefixes.
  - Enable `TransportConfig { enable_datagrams: true, .. }` for HTTP/3 datagrams (RFC 9297 / WebTransport).

## Native dependency setup

`pkg/quic/package.blood` compiles `quic_shim.c` (`-std=c11 -Wall -Wextra -O2`) and links:

- `libngtcp2` (`>= 1.16`, tested on `1.25.0`)
- `libngtcp2_crypto_ossl`
- OpenSSL `libssl` + `libcrypto` (`>= 3.5` with `SSL_set_quic_tls_cbs`, tested on OpenSSL `4.1.0`)

On Apple Silicon macOS with Homebrew (`brew install libngtcp2 openssl`), headers and libraries under `/opt/homebrew/include` and `/opt/homebrew/lib` are searched automatically. On Linux, install `libngtcp2` (with OpenSSL crypto backend) and OpenSSL 3.5+ into `/usr/include` + `/usr/lib` or `/usr/local/include` + `/usr/local/lib`.

```sh
# Check, lint, and run focused debug & release tests (isolated store DB):
BLOOD_JOBS=2 blood --db /tmp/blood-quic-db check pkg/quic/
BLOOD_JOBS=2 blood --db /tmp/blood-quic-db lint pkg/quic/
BLOOD_JOBS=2 blood --db /tmp/blood-quic-db test pkg/quic/
BLOOD_JOBS=2 blood --db /tmp/blood-quic-db test --release pkg/quic/
```

## Trust boundaries & limitations

- **Trusted native FFI (`allow_ffi: true`):** `quic_shim.c`, `libngtcp2`, `libngtcp2_crypto_ossl`, and OpenSSL run as native C code with host process privileges; Blood does not sandbox foreign C libraries. `package.blood` explicitly enumerates all 36 `blood_quic_*` symbols (no wildcards), all `Native` extern ops are `priv`, and Blood code uses zero `std.Unsafe`.
- **Safe defaults:** `ClientConfig.verify` defaults to `VerifyMode.VerifyPeer` and refuses empty `server_name`. `VerifyMode.InsecureSkipVerify` is an explicit opt-in for local test harnesses only. `ServerConfig.max_connections` defaults to `1024` (must be `>= 1`), `Server` advertises `disable_active_migration`, and unread server events drop oldest once `65_536` are queued.
- **Current scope & limitations:**
  - Targets QUIC v1 (`0x00000001`) over macOS and Linux (Windows `Link` block and Wasm are not supported).
  - Does not yet expose 0-RTT session resumption / early data, client certificates (mTLS), server Retry token issuance, or active client connection migration.
  - `Server` is single-socket, single-threaded event-driven (`drive_once`); callers needing multi-core accept scaling should run multiple `Server` instances or shard connections above `Connection`.
- **Memory safety in `quic_shim.c`:** TX stream queues use fixed-address 64 KiB chunks recycled via a per-connection freelist so pointers held by `ngtcp2` until `acked_stream_data_offset` never move or dangle; completed streams are unlinked and freed once closed and drained.

## Interoperability

- **Interoperability:** Verified bidirectionally over live loopback UDP with real X.509 ECDSA P-256 CA + hostname verification (`ALPN: h3`, concurrent bidi streams, uni control stream, 1 MiB bulk stream, RFC 9221 datagrams, graceful `CONNECTION_CLOSE`) against **Quinn 0.11.12** (`rustls 0.23.48` + `ring 0.17.14` + `tokio 1.54.1`) in both directions (`Blood Client -> Quinn Server` and `Quinn Client -> Blood Server`).

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="quic-Client"><a class="ref-name" href="#quic-Client">quic.Client</a><a class="ref-of" href="#of-quic-Client">28 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L157" target="_blank" rel="noopener" title="quic.Client on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub linear struct quic.Client
```

Live UDP QUIC v1 client connection.

Linear resource: consume once with `Client.close` (sends RFC 9000 `CONNECTION_CLOSE`) or
`Client.destroy` (drops without sending a close packet).

<div class="ref-members" id="of-quic-Client">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="quic-Client-close" data-of="quic.Client"><a class="ref-name" href="#quic-Client-close">quic.Client.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L565" target="_blank" rel="noopener" title="quic.Client.close on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.close(move c: Client, app_error_code: u64, reason: str) needs { Native, std.sys.Net, std.sys.Clock, std.sys.Poll }
```

Sends a graceful RFC 9000 application `CONNECTION_CLOSE` packet and releases all resources.

<div class="ref-item" id="quic-Client-close_info" data-of="quic.Client"><a class="ref-name" href="#quic-Client-close_info">quic.Client.close_info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L280" target="_blank" rel="noopener" title="quic.Client.close_info on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.close_info(c: Client) -> Option<CloseInfo> needs { Native }
```

Returns details of the connection close frame if closed.

<div class="ref-item" id="quic-Client-connect" data-of="quic.Client"><a class="ref-name" href="#quic-Client-connect">quic.Client.connect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L235" target="_blank" rel="noopener" title="quic.Client.connect on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.connect(remote: std.sys.SocketAddr, config: ClientConfig) -> Client needs { Native, std.sys.Net, std.sys.Clock, std.sys.Poll } fails { Error }
```

<div class="ref-item" id="quic-Client-destroy" data-of="quic.Client"><a class="ref-name" href="#quic-Client-destroy">quic.Client.destroy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L575" target="_blank" rel="noopener" title="quic.Client.destroy on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.destroy(move c: Client) needs { Native, std.sys.Net, std.sys.Poll }
```

Releases all native QUIC, TLS, poller, and UDP socket resources without sending a close packet.

<div class="ref-item" id="quic-Client-drive_once" data-of="quic.Client"><a class="ref-name" href="#quic-Client-drive_once">quic.Client.drive_once</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L506" target="_blank" rel="noopener" title="quic.Client.drive_once on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.drive_once(mut c: Client, timeout_ms: u64) needs { Native, std.sys.Net, std.sys.Clock, std.sys.Poll } fails { Error }
```

<div class="ref-item" id="quic-Client-flush" data-of="quic.Client"><a class="ref-name" href="#quic-Client-flush">quic.Client.flush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L431" target="_blank" rel="noopener" title="quic.Client.flush on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.flush(mut c: Client) needs { Native, std.sys.Net, std.sys.Clock } fails { Error }
```

Flushes all ready outgoing QUIC packets onto the UDP socket in batches.

<div class="ref-item" id="quic-Client-initiate_key_update" data-of="quic.Client"><a class="ref-name" href="#quic-Client-initiate_key_update">quic.Client.initiate_key_update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L421" target="_blank" rel="noopener" title="quic.Client.initiate_key_update on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.initiate_key_update(mut c: Client) needs { Native, std.sys.Clock } fails { Error }
```

Initiates an RFC 9001 §6 1-RTT key update.

<div class="ref-item" id="quic-Client-is_closed" data-of="quic.Client"><a class="ref-name" href="#quic-Client-is_closed">quic.Client.is_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L277" target="_blank" rel="noopener" title="quic.Client.is_closed on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.is_closed(c: Client) -> bool needs { Native }
```

Returns `true` if the connection is closing, draining, or closed.

<div class="ref-item" id="quic-Client-local_addr" data-of="quic.Client"><a class="ref-name" href="#quic-Client-local_addr">quic.Client.local_addr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L262" target="_blank" rel="noopener" title="quic.Client.local_addr on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.local_addr(c: Client) -> std.sys.SocketAddr
```

Returns the local bound UDP socket address.

<div class="ref-item" id="quic-Client-max_datagram_size" data-of="quic.Client"><a class="ref-name" href="#quic-Client-max_datagram_size">quic.Client.max_datagram_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L283" target="_blank" rel="noopener" title="quic.Client.max_datagram_size on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.max_datagram_size(c: Client) -> u64 needs { Native }
```

Returns the maximum RFC 9221 unreliable datagram payload size negotiated with the server.

<div class="ref-item" id="quic-Client-negotiated_alpn" data-of="quic.Client"><a class="ref-name" href="#quic-Client-negotiated_alpn">quic.Client.negotiated_alpn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L268" target="_blank" rel="noopener" title="quic.Client.negotiated_alpn on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.negotiated_alpn(c: Client) -> Option<str> needs { Native }
```

Returns the ALPN protocol negotiated during the TLS 1.3 handshake.

<div class="ref-item" id="quic-Client-next_event" data-of="quic.Client"><a class="ref-name" href="#quic-Client-next_event">quic.Client.next_event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L426" target="_blank" rel="noopener" title="quic.Client.next_event on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.next_event(mut c: Client) -> Option<Event> needs { Native }
```

Pops the next coalesced event from the underlying QUIC connection.

<div class="ref-item" id="quic-Client-open_bidi_stream" data-of="quic.Client"><a class="ref-name" href="#quic-Client-open_bidi_stream">quic.Client.open_bidi_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L286" target="_blank" rel="noopener" title="quic.Client.open_bidi_stream on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.open_bidi_stream(mut c: Client) -> StreamId needs { Native } fails { Error }
```

Opens a new client-initiated bidirectional stream (`0, 4, 8, ...`).

<div class="ref-item" id="quic-Client-open_uni_stream" data-of="quic.Client"><a class="ref-name" href="#quic-Client-open_uni_stream">quic.Client.open_uni_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L291" target="_blank" rel="noopener" title="quic.Client.open_uni_stream on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.open_uni_stream(mut c: Client) -> StreamId needs { Native } fails { Error }
```

Opens a new client-initiated unidirectional stream (`2, 6, 10, ...`).

<div class="ref-item" id="quic-Client-recv_datagram" data-of="quic.Client"><a class="ref-name" href="#quic-Client-recv_datagram">quic.Client.recv_datagram</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L413" target="_blank" rel="noopener" title="quic.Client.recv_datagram on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.recv_datagram(mut c: Client, mut out: std.bytes.Bytes) -> Option<u64> needs { Native } fails { Error }
```

Pops the next received RFC 9221 unreliable datagram into `out`.

<div class="ref-item" id="quic-Client-remote_addr" data-of="quic.Client"><a class="ref-name" href="#quic-Client-remote_addr">quic.Client.remote_addr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L265" target="_blank" rel="noopener" title="quic.Client.remote_addr on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.remote_addr(c: Client) -> std.sys.SocketAddr
```

Returns the remote server UDP socket address.

<div class="ref-item" id="quic-Client-remote_params" data-of="quic.Client"><a class="ref-name" href="#quic-Client-remote_params">quic.Client.remote_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L274" target="_blank" rel="noopener" title="quic.Client.remote_params on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.remote_params(c: Client) -> Option<RemoteParams> needs { Native }
```

Returns the server's advertised QUIC transport parameters.

<div class="ref-item" id="quic-Client-send_close" data-of="quic.Client"><a class="ref-name" href="#quic-Client-send_close">quic.Client.send_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L542" target="_blank" rel="noopener" title="quic.Client.send_close on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.send_close(mut c: Client, app_error_code: u64, reason: str) needs { Native, std.sys.Net, std.sys.Clock }
```

Sends an RFC 9000 application `CONNECTION_CLOSE` packet without releasing `c`
(the caller must still consume `c` via `Client.close` or `Client.destroy`).
No-op if the underlying QUIC connection is already closed.

<div class="ref-item" id="quic-Client-send_datagram" data-of="quic.Client"><a class="ref-name" href="#quic-Client-send_datagram">quic.Client.send_datagram</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L404" target="_blank" rel="noopener" title="quic.Client.send_datagram on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.send_datagram(mut c: Client, data: [u8]) needs { Native, std.sys.Net, std.sys.Clock } fails { Error }
```

Enqueues an RFC 9221 unreliable datagram and flushes it onto the UDP socket.

<div class="ref-item" id="quic-Client-stats" data-of="quic.Client"><a class="ref-name" href="#quic-Client-stats">quic.Client.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L271" target="_blank" rel="noopener" title="quic.Client.stats on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.stats(c: Client) -> ConnStats needs { Native }
```

Returns a snapshot of RFC 9002 transport statistics.

<div class="ref-item" id="quic-Client-stream_finish" data-of="quic.Client"><a class="ref-name" href="#quic-Client-stream_finish">quic.Client.stream_finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L333" target="_blank" rel="noopener" title="quic.Client.stream_finish on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.stream_finish(mut c: Client, id: StreamId) needs { Native, std.sys.Net, std.sys.Clock } fails { Error }
```

Half-closes the send side of `id` and flushes the FIN packet.

<div class="ref-item" id="quic-Client-stream_read" data-of="quic.Client"><a class="ref-name" href="#quic-Client-stream_read">quic.Client.stream_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L344" target="_blank" rel="noopener" title="quic.Client.stream_read on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.stream_read(mut c: Client, id: StreamId, mut out: std.bytes.Bytes, max_bytes: u64) -> StreamRead needs { Native } fails { Error }
```

Reads currently buffered bytes from `id` without waiting for network I/O.
Fails with `Error.StreamState` on peer `RESET_STREAM` (or `Error.StreamNotFound` after
closed-stream tombstone eviction).

<div class="ref-item" id="quic-Client-stream_read_to_end" data-of="quic.Client"><a class="ref-name" href="#quic-Client-stream_read_to_end">quic.Client.stream_read_to_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L356" target="_blank" rel="noopener" title="quic.Client.stream_read_to_end on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.stream_read_to_end(mut c: Client, id: StreamId, mut out: std.bytes.Bytes, max_bytes: u64, timeout_ms: u64) -> u64 needs { Native, std.sys.Net, std.sys.Clock, std.sys.Poll } fails { Error }
```

Drives the connection until stream `id` reaches FIN (or `max_bytes` are read), appending to `out`.
Fails with `Error.StreamState` if the peer resets the stream (or `Error.StreamNotFound` after
closed-stream tombstone eviction) instead of treating the reset as FIN.

<div class="ref-item" id="quic-Client-stream_reset" data-of="quic.Client"><a class="ref-name" href="#quic-Client-stream_reset">quic.Client.stream_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L379" target="_blank" rel="noopener" title="quic.Client.stream_reset on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.stream_reset(mut c: Client, id: StreamId, app_error_code: u64) needs { Native, std.sys.Net, std.sys.Clock } fails { Error }
```

Sends `RESET_STREAM(app_error_code)` on `id` and flushes.

<div class="ref-item" id="quic-Client-stream_state" data-of="quic.Client"><a class="ref-name" href="#quic-Client-stream_state">quic.Client.stream_state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L399" target="_blank" rel="noopener" title="quic.Client.stream_state on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.stream_state(c: Client, id: StreamId) -> StreamState needs { Native } fails { Error }
```

Returns buffered state for stream `id`.

<div class="ref-item" id="quic-Client-stream_stop_sending" data-of="quic.Client"><a class="ref-name" href="#quic-Client-stream_stop_sending">quic.Client.stream_stop_sending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L389" target="_blank" rel="noopener" title="quic.Client.stream_stop_sending on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.stream_stop_sending(mut c: Client, id: StreamId, app_error_code: u64) needs { Native, std.sys.Net, std.sys.Clock } fails { Error }
```

Sends `STOP_SENDING(app_error_code)` on `id` and flushes.

<div class="ref-item" id="quic-Client-stream_write" data-of="quic.Client"><a class="ref-name" href="#quic-Client-stream_write">quic.Client.stream_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L296" target="_blank" rel="noopener" title="quic.Client.stream_write on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.stream_write(mut c: Client, id: StreamId, data: [u8], fin: bool) -> u64 needs { Native } fails { Error }
```

Queues `data` on `id` without blocking; call `flush()` or `drive_once()` to transmit.

<div class="ref-item" id="quic-Client-stream_write_all" data-of="quic.Client"><a class="ref-name" href="#quic-Client-stream_write_all">quic.Client.stream_write_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L301" target="_blank" rel="noopener" title="quic.Client.stream_write_all on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Client.stream_write_all(mut c: Client, id: StreamId, data: [u8], fin: bool) needs { Native, std.sys.Net, std.sys.Clock, std.sys.Poll } fails { Error }
```

Writes all of `data` (and optional `fin`) onto `id`, pumping UDP packets until fully queued and flushed.

</div>

<div class="ref-item" id="quic-ClientConfig"><a class="ref-name" href="#quic-ClientConfig">quic.ClientConfig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L245" target="_blank" rel="noopener" title="quic.ClientConfig on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub struct quic.ClientConfig { server_name: str, alpn: std.Vec<str>, ca_pem: std.Option<std.bytes.Bytes>, ca_file: std.Option<str>, verify: VerifyMode, transport: TransportConfig }
```

Client TLS + QUIC configuration.

Safe by default: `verify` defaults to `VerifyMode.VerifyPeer`, which requires a non-empty
`server_name` and validates the server certificate chain and DNS or IP identity against
`ca_pem`, `ca_file`, or the host's default OpenSSL trust store. Non-empty names are validated
even with `InsecureSkipVerify`, since DNS names are sent as SNI.

<div class="ref-item" id="quic-ClientTlsCtx"><a class="ref-name" href="#quic-ClientTlsCtx">quic.ClientTlsCtx</a><a class="ref-of" href="#of-quic-ClientTlsCtx">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L14" target="_blank" rel="noopener" title="quic.ClientTlsCtx on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub linear struct quic.ClientTlsCtx
```

Reusable, immutable client TLS 1.3 context (trust store, ALPN, verification policy).

Open with `ClientTlsCtx.new`, reuse across arbitrarily many client connections, and consume
once with `ClientTlsCtx.close` (typically via `defer tls.close()`).

<div class="ref-members" id="of-quic-ClientTlsCtx">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="quic-ClientTlsCtx-close" data-of="quic.ClientTlsCtx"><a class="ref-name" href="#quic-ClientTlsCtx-close">quic.ClientTlsCtx.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L117" target="_blank" rel="noopener" title="quic.ClientTlsCtx.close on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.ClientTlsCtx.close(move ctx: ClientTlsCtx) needs { Native }
```

Releases the native client TLS 1.3 context.

<div class="ref-item" id="quic-ClientTlsCtx-new" data-of="quic.ClientTlsCtx"><a class="ref-name" href="#quic-ClientTlsCtx-new">quic.ClientTlsCtx.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L84" target="_blank" rel="noopener" title="quic.ClientTlsCtx.new on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.ClientTlsCtx.new(config: ClientConfig) -> ClientTlsCtx needs { Native } fails { Error }
```

Builds a reusable client TLS 1.3 context from `cfg`.

</div>

<div class="ref-item" id="quic-CloseInfo"><a class="ref-name" href="#quic-CloseInfo">quic.CloseInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L271" target="_blank" rel="noopener" title="quic.CloseInfo on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub struct quic.CloseInfo { is_application: bool, code: u64, frame_type: u64, reason: str }
```

Details of a QUIC `CONNECTION_CLOSE` (transport or application layer).

<div class="ref-item" id="quic-Connection"><a class="ref-name" href="#quic-Connection">quic.Connection</a><a class="ref-of" href="#of-quic-Connection">35 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L32" target="_blank" rel="noopener" title="quic.Connection on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub linear struct quic.Connection
```

Sans-I/O QUIC v1 connection handle (RFC 9000 / 9001 / 9002 / 9221).

Linear resource: must be released exactly once via `Connection.destroy` (typically via
`defer conn.destroy()`). Send a graceful `CONNECTION_CLOSE` packet with `Connection.close`
before calling `destroy`.

<div class="ref-members" id="of-quic-Connection">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="quic-Connection-client_with_tls" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-client_with_tls">quic.Connection.client_with_tls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L182" target="_blank" rel="noopener" title="quic.Connection.client_with_tls on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.client_with_tls(tls: ClientTlsCtx, server_name: str, transport: TransportConfig, local_addr: std.sys.SocketAddr, remote_addr: std.sys.SocketAddr, now_ns: u64) -> Connection needs { Native } fails { Error }
```

Opens a sans-I/O QUIC v1 client connection using a pre-built `ClientTlsCtx`.

A non-empty `server_name` must be a valid DNS or IP reference. Only DNS names are sent as
SNI; IP literals are verified against IP subject alternative names. `VerifyPeer` requires a name.

<div class="ref-item" id="quic-Connection-close" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-close">quic.Connection.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L438" target="_blank" rel="noopener" title="quic.Connection.close on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.close(mut c: Connection, app_error_code: u64, reason: str, mut out: std.bytes.Bytes, now_ns: u64) -> u64 needs { Native } fails { Error }
```

Initiates an application-level QUIC `CONNECTION_CLOSE` (RFC 9000 §10.2) and appends the
terminal packet to `out`, returning its length (`0` if already draining).

<div class="ref-item" id="quic-Connection-close_info" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-close_info">quic.Connection.close_info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L508" target="_blank" rel="noopener" title="quic.Connection.close_info on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.close_info(c: Connection) -> Option<CloseInfo> needs { Native }
```

Returns details of the local or peer `CONNECTION_CLOSE` error if the connection has closed.

<div class="ref-item" id="quic-Connection-destroy" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-destroy">quic.Connection.destroy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L247" target="_blank" rel="noopener" title="quic.Connection.destroy on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.destroy(move c: Connection) needs { Native }
```

Releases all native QUIC and TLS state owned by this connection.

<div class="ref-item" id="quic-Connection-handle_expiry" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-handle_expiry">quic.Connection.handle_expiry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L429" target="_blank" rel="noopener" title="quic.Connection.handle_expiry on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.handle_expiry(mut c: Connection, now_ns: u64) needs { Native } fails { Error }
```

Notifies the QUIC state machine that `now_ns` has reached or passed `next_expiry_ns()`.

Triggers PTO / loss recovery retransmissions, or fails `Error.Timeout` on idle/handshake expiry.

<div class="ref-item" id="quic-Connection-initiate_key_update" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-initiate_key_update">quic.Connection.initiate_key_update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L591" target="_blank" rel="noopener" title="quic.Connection.initiate_key_update on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.initiate_key_update(mut c: Connection, now_ns: u64) needs { Native } fails { Error }
```

Initiates an RFC 9001 §6 1-RTT key update on this connection.

<div class="ref-item" id="quic-Connection-is_closed" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-is_closed">quic.Connection.is_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L489" target="_blank" rel="noopener" title="quic.Connection.is_closed on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.is_closed(c: Connection) -> bool needs { Native }
```

Returns `true` when the connection is closing, draining, or closed by timeout.

<div class="ref-item" id="quic-Connection-is_closing" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-is_closing">quic.Connection.is_closing</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L475" target="_blank" rel="noopener" title="quic.Connection.is_closing on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.is_closing(c: Connection) -> bool needs { Native }
```

Returns `true` when the connection is in the RFC 9000 closing period.

<div class="ref-item" id="quic-Connection-is_draining" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-is_draining">quic.Connection.is_draining</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L482" target="_blank" rel="noopener" title="quic.Connection.is_draining on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.is_draining(c: Connection) -> bool needs { Native }
```

Returns `true` when the connection is in the RFC 9000 draining period.

<div class="ref-item" id="quic-Connection-is_handshake_completed" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-is_handshake_completed">quic.Connection.is_handshake_completed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L468" target="_blank" rel="noopener" title="quic.Connection.is_handshake_completed on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.is_handshake_completed(c: Connection) -> bool needs { Native }
```

Returns `true` once the TLS 1.3 + QUIC cryptographic handshake has completed.

<div class="ref-item" id="quic-Connection-local_scids" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-local_scids">quic.Connection.local_scids</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L599" target="_blank" rel="noopener" title="quic.Connection.local_scids on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.local_scids(c: Connection) -> Vec<ConnectionId> needs { Native }
```

Returns all currently active local Source Connection IDs (for UDP demultiplexing).

<div class="ref-item" id="quic-Connection-max_data_left" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-max_data_left">quic.Connection.max_data_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L577" target="_blank" rel="noopener" title="quic.Connection.max_data_left on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.max_data_left(c: Connection) -> u64 needs { Native }
```

Returns the remaining connection-level send flow-control credit in bytes.

<div class="ref-item" id="quic-Connection-max_datagram_size" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-max_datagram_size">quic.Connection.max_datagram_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L584" target="_blank" rel="noopener" title="quic.Connection.max_datagram_size on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.max_datagram_size(c: Connection) -> u64 needs { Native }
```

Returns the maximum RFC 9221 unreliable datagram payload size negotiated with the peer (`0` if unsupported).

<div class="ref-item" id="quic-Connection-negotiated_alpn" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-negotiated_alpn">quic.Connection.negotiated_alpn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L496" target="_blank" rel="noopener" title="quic.Connection.negotiated_alpn on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.negotiated_alpn(c: Connection) -> Option<str> needs { Native }
```

Returns the ALPN protocol selected during the TLS 1.3 handshake, if negotiated.

<div class="ref-item" id="quic-Connection-next_event" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-next_event">quic.Connection.next_event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L759" target="_blank" rel="noopener" title="quic.Connection.next_event on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.next_event(mut c: Connection) -> Option<Event> needs { Native }
```

Pops the next coalesced connection or stream event in FIFO order.

<div class="ref-item" id="quic-Connection-next_expiry_ns" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-next_expiry_ns">quic.Connection.next_expiry_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L420" target="_blank" rel="noopener" title="quic.Connection.next_expiry_ns on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.next_expiry_ns(c: Connection) -> Option<u64> needs { Native }
```

Returns the next absolute timer deadline in nanoseconds, or `.None` when no timer is armed.

<div class="ref-item" id="quic-Connection-open_bidi_stream" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-open_bidi_stream">quic.Connection.open_bidi_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L625" target="_blank" rel="noopener" title="quic.Connection.open_bidi_stream on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.open_bidi_stream(mut c: Connection) -> StreamId needs { Native } fails { Error }
```

Opens a new locally-initiated bidirectional stream (`4n` for client, `4n+1` for server).

<div class="ref-item" id="quic-Connection-open_uni_stream" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-open_uni_stream">quic.Connection.open_uni_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L635" target="_blank" rel="noopener" title="quic.Connection.open_uni_stream on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.open_uni_stream(mut c: Connection) -> StreamId needs { Native } fails { Error }
```

Opens a new locally-initiated unidirectional stream (`4n+2` for client, `4n+3` for server).

<div class="ref-item" id="quic-Connection-read_packet" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-read_packet">quic.Connection.read_packet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L343" target="_blank" rel="noopener" title="quic.Connection.read_packet on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.read_packet(mut c: Connection, pkt: [u8], local_addr: std.sys.SocketAddr, remote_addr: std.sys.SocketAddr, now_ns: u64) needs { Native } fails { Error }
```

Feeds one incoming UDP datagram into the QUIC state machine at timestamp `now_ns`.

Discarded packets (e.g. failed authentication, duplicate packet numbers, or packets from an
unexpected handshake path) are ignored without failing per RFC 9000 §12.2.

<div class="ref-item" id="quic-Connection-recv_datagram" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-recv_datagram">quic.Connection.recv_datagram</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L797" target="_blank" rel="noopener" title="quic.Connection.recv_datagram on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.recv_datagram(mut c: Connection, mut out: std.bytes.Bytes) -> Option<u64> needs { Native } fails { Error }
```

Pops the next received RFC 9221 unreliable datagram, appending it to `out`.

Returns `.Some(len)` when a datagram was popped, or `.None` when the queue is empty.

<div class="ref-item" id="quic-Connection-remote_params" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-remote_params">quic.Connection.remote_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L544" target="_blank" rel="noopener" title="quic.Connection.remote_params on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.remote_params(c: Connection) -> Option<RemoteParams> needs { Native }
```

Returns the peer's advertised QUIC transport parameters once received during the handshake.

<div class="ref-item" id="quic-Connection-role" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-role">quic.Connection.role</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L255" target="_blank" rel="noopener" title="quic.Connection.role on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.role(c: Connection) -> Role
```

Returns whether this connection is a `Role.Client` or `Role.Server`.

<div class="ref-item" id="quic-Connection-send_datagram" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-send_datagram">quic.Connection.send_datagram</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L787" target="_blank" rel="noopener" title="quic.Connection.send_datagram on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.send_datagram(mut c: Connection, data: [u8]) needs { Native } fails { Error }
```

Enqueues an RFC 9221 unreliable datagram for transmission once the handshake completes.

<div class="ref-item" id="quic-Connection-server_with_tls" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-server_with_tls">quic.Connection.server_with_tls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L215" target="_blank" rel="noopener" title="quic.Connection.server_with_tls on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.server_with_tls(tls: ServerTlsCtx, initial_pkt: [u8], transport: TransportConfig, local_addr: std.sys.SocketAddr, remote_addr: std.sys.SocketAddr, now_ns: u64) -> Connection needs { Native } fails { Error }
```

Opens a sans-I/O QUIC v1 server connection from the client's first Initial packet (`>= 1200B`).

<div class="ref-item" id="quic-Connection-stats" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-stats">quic.Connection.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L524" target="_blank" rel="noopener" title="quic.Connection.stats on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.stats(c: Connection) -> ConnStats needs { Native }
```

Returns a snapshot of RFC 9002 RTT, congestion window, and packet/byte counters.

<div class="ref-item" id="quic-Connection-stream_finish" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-stream_finish">quic.Connection.stream_finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L670" target="_blank" rel="noopener" title="quic.Connection.stream_finish on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.stream_finish(mut c: Connection, id: StreamId) needs { Native } fails { Error }
```

Half-closes the send side of `id` with FIN and zero additional payload bytes.

<div class="ref-item" id="quic-Connection-stream_read" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-stream_read">quic.Connection.stream_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L678" target="_blank" rel="noopener" title="quic.Connection.stream_read on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.stream_read(mut c: Connection, id: StreamId, mut out: std.bytes.Bytes, max_bytes: u64) -> StreamRead needs { Native } fails { Error }
```

Reads up to `max_bytes` from stream `id`, appending to `out` and advancing flow-control windows.
Fails with `Error.StreamState` if the peer aborted the stream with `RESET_STREAM` (RFC 9000 §3.2),
or `Error.StreamNotFound` once its closed-stream tombstone is evicted, instead of reporting a
clean `fin: true`.

<div class="ref-item" id="quic-Connection-stream_reset" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-stream_reset">quic.Connection.stream_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L715" target="_blank" rel="noopener" title="quic.Connection.stream_reset on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.stream_reset(mut c: Connection, id: StreamId, app_error_code: u64) needs { Native } fails { Error }
```

Abruptly terminates sending on `id` by transmitting `RESET_STREAM(app_error_code)` (RFC 9000 §19.4).

<div class="ref-item" id="quic-Connection-stream_state" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-stream_state">quic.Connection.stream_state</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L739" target="_blank" rel="noopener" title="quic.Connection.stream_state on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.stream_state(c: Connection, id: StreamId) -> StreamState needs { Native } fails { Error }
```

Returns the current buffered state and peer reset/stop-sending signals for stream `id`.

<div class="ref-item" id="quic-Connection-stream_stop_sending" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-stream_stop_sending">quic.Connection.stream_stop_sending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L727" target="_blank" rel="noopener" title="quic.Connection.stream_stop_sending on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.stream_stop_sending(mut c: Connection, id: StreamId, app_error_code: u64) needs { Native } fails { Error }
```

Requests the peer stop transmitting on `id` via `STOP_SENDING(app_error_code)` (RFC 9000 §19.5).

<div class="ref-item" id="quic-Connection-stream_write" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-stream_write">quic.Connection.stream_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L649" target="_blank" rel="noopener" title="quic.Connection.stream_write on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.stream_write(mut c: Connection, id: StreamId, data: [u8], fin: bool) -> u64 needs { Native } fails { Error }
```

Queues `data` onto `id`, optionally marking the stream FIN once all bytes of `data` are queued.

Returns the number of bytes accepted (`<= data.len()`). If the per-stream send buffer is
full, returns fewer than `data.len()` (or `0`) without setting FIN; pump packets and wait
for `Event.StreamWritable` before writing the remainder.

<div class="ref-item" id="quic-Connection-streams_bidi_left" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-streams_bidi_left">quic.Connection.streams_bidi_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L563" target="_blank" rel="noopener" title="quic.Connection.streams_bidi_left on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.streams_bidi_left(c: Connection) -> u64 needs { Native }
```

Returns the number of additional bidirectional streams this endpoint may open right now.

<div class="ref-item" id="quic-Connection-streams_uni_left" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-streams_uni_left">quic.Connection.streams_uni_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L570" target="_blank" rel="noopener" title="quic.Connection.streams_uni_left on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.streams_uni_left(c: Connection) -> u64 needs { Native }
```

Returns the number of additional unidirectional streams this endpoint may open right now.

<div class="ref-item" id="quic-Connection-write_packet" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-write_packet">quic.Connection.write_packet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L356" target="_blank" rel="noopener" title="quic.Connection.write_packet on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.write_packet(mut c: Connection, mut out: std.bytes.Bytes, now_ns: u64) -> u64 needs { Native } fails { Error }
```

Emits up to one outgoing QUIC packet into `out` (appended after existing bytes).

Returns the number of bytes written, or `0` when no packet is ready to transmit right now.

<div class="ref-item" id="quic-Connection-write_packets_batch" data-of="quic.Connection"><a class="ref-name" href="#quic-Connection-write_packets_batch">quic.Connection.write_packets_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L380" target="_blank" rel="noopener" title="quic.Connection.write_packets_batch on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.Connection.write_packets_batch(mut c: Connection, mut out: std.bytes.Bytes, mut lens: Vec<u32>, max_packets: u64, now_ns: u64) -> PacketBatch needs { Native } fails { Error }
```

Emits up to `max_packets` outgoing QUIC packets in a single native call into `out`,
recording each packet's byte length into `lens` (cleared first).

Callers can reuse `out` (cleared before calling) and `lens` across loop iterations for
zero-allocation packet batching.

</div>

<div class="ref-item" id="quic-ConnectionId"><a class="ref-name" href="#quic-ConnectionId">quic.ConnectionId</a><a class="ref-of" href="#of-quic-ConnectionId">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L116" target="_blank" rel="noopener" title="quic.ConnectionId on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub struct quic.ConnectionId
```

Fixed-capacity QUIC v1 connection identifier (0..=20 bytes, RFC 9000 §17.2).

<div class="ref-members" id="of-quic-ConnectionId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="quic-ConnectionId-byte" data-of="quic.ConnectionId"><a class="ref-name" href="#quic-ConnectionId-byte">quic.ConnectionId.byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L167" target="_blank" rel="noopener" title="quic.ConnectionId.byte on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub fn quic.ConnectionId.byte(cid: ConnectionId, i: u64) -> Option<u8>
```

Returns the `i`-th byte of this connection ID, or `.None` if out of range.

<div class="ref-item" id="quic-ConnectionId-empty" data-of="quic.ConnectionId"><a class="ref-name" href="#quic-ConnectionId-empty">quic.ConnectionId.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L141" target="_blank" rel="noopener" title="quic.ConnectionId.empty on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub fn quic.ConnectionId.empty() -> ConnectionId
```

Returns the empty (0-byte) connection ID.

<div class="ref-item" id="quic-ConnectionId-from_bytes" data-of="quic.ConnectionId"><a class="ref-name" href="#quic-ConnectionId-from_bytes">quic.ConnectionId.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L129" target="_blank" rel="noopener" title="quic.ConnectionId.from_bytes on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub fn quic.ConnectionId.from_bytes(src: [u8]) -> ConnectionId fails { Error }
```

Validates and copies `src` (`0..=20` bytes) into a `ConnectionId`.

<div class="ref-item" id="quic-ConnectionId-is_empty" data-of="quic.ConnectionId"><a class="ref-name" href="#quic-ConnectionId-is_empty">quic.ConnectionId.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L149" target="_blank" rel="noopener" title="quic.ConnectionId.is_empty on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub fn quic.ConnectionId.is_empty(cid: ConnectionId) -> bool
```

Returns `true` when this connection ID is zero bytes long.

<div class="ref-item" id="quic-ConnectionId-len" data-of="quic.ConnectionId"><a class="ref-name" href="#quic-ConnectionId-len">quic.ConnectionId.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L146" target="_blank" rel="noopener" title="quic.ConnectionId.len on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub fn quic.ConnectionId.len(cid: ConnectionId) -> u64
```

Number of active bytes in this connection ID (`0..=20`).

<div class="ref-item" id="quic-ConnectionId-to_bytes" data-of="quic.ConnectionId"><a class="ref-name" href="#quic-ConnectionId-to_bytes">quic.ConnectionId.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L160" target="_blank" rel="noopener" title="quic.ConnectionId.to_bytes on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub fn quic.ConnectionId.to_bytes(cid: ConnectionId) -> std.bytes.Bytes
```

Returns an owned copy of this connection ID's bytes.

<div class="ref-item" id="quic-ConnectionId-write_to" data-of="quic.ConnectionId"><a class="ref-name" href="#quic-ConnectionId-write_to">quic.ConnectionId.write_to</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L152" target="_blank" rel="noopener" title="quic.ConnectionId.write_to on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub fn quic.ConnectionId.write_to(cid: ConnectionId, mut out: std.bytes.Bytes)
```

Appends this connection ID's bytes to `out`.

</div>

<div class="ref-item" id="quic-ConnStats"><a class="ref-name" href="#quic-ConnStats">quic.ConnStats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L301" target="_blank" rel="noopener" title="quic.ConnStats on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub struct quic.ConnStats { latest_rtt_ns: u64, min_rtt_ns: u64, smoothed_rtt_ns: u64, rttvar_ns: u64, cwnd: u64, bytes_in_flight: u64, pkt_sent: u64, bytes_sent: u64, pkt_recv: u64, bytes_recv: u64, pkt_lost: u64, bytes_lost: u64 }
```

Connection-level QUIC transport statistics (RFC 9002).

<div class="ref-item" id="quic-PacketBatch"><a class="ref-name" href="#quic-PacketBatch">quic.PacketBatch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L78" target="_blank" rel="noopener" title="quic.PacketBatch on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub struct quic.PacketBatch { packet_count: u64, total_bytes: u64 }
```

Packet batch returned by `Connection.write_packets_batch`.

<div class="ref-item" id="quic-PacketHeader"><a class="ref-name" href="#quic-PacketHeader">quic.PacketHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/packet.blood#L18" target="_blank" rel="noopener" title="quic.PacketHeader on GitHub">pkg/quic/packet.blood ↗</a></div>

```blood sig
pub struct quic.PacketHeader { kind: PacketKind, version: u32, fixed_bit: bool, dcid: ConnectionId, scid: ConnectionId, token_offset: u64, token_len: u64 }
```

Parsed unencrypted QUIC packet header metadata.

<div class="ref-item" id="quic-RemoteParams"><a class="ref-name" href="#quic-RemoteParams">quic.RemoteParams</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L318" target="_blank" rel="noopener" title="quic.RemoteParams on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub struct quic.RemoteParams { max_idle_timeout_ns: u64, initial_max_data: u64, initial_max_stream_data_bidi_local: u64, initial_max_stream_data_bidi_remote: u64, initial_max_stream_data_uni: u64, initial_max_streams_bidi: u64, initial_max_streams_uni: u64, max_udp_payload_size: u64, max_datagram_frame_size: u64, active_connection_id_limit: u64 }
```

Peer-advertised QUIC transport parameters.

<div class="ref-item" id="quic-Server"><a class="ref-name" href="#quic-Server">quic.Server</a><a class="ref-of" href="#of-quic-Server">18 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L620" target="_blank" rel="noopener" title="quic.Server on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub linear struct quic.Server
```

Multi-connection live UDP QUIC v1 server.

Demultiplexes concurrent client connections on a single UDP socket via RFC 9000 connection IDs,
caps concurrent peers at `ServerConfig.max_connections` (and queued events at `65_536`),
ignores Initial packets `< 1200B` (anti-amplification), responds with RFC 9000 Version
Negotiation packets to unsupported QUIC versions, and sends outgoing packets only to the peer
address selected by `ngtcp2`.

<div class="ref-members" id="of-quic-Server">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="quic-Server-bind" data-of="quic.Server"><a class="ref-name" href="#quic-Server-bind">quic.Server.bind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L646" target="_blank" rel="noopener" title="quic.Server.bind on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.bind(local: std.sys.SocketAddr, config: ServerConfig) -> Server needs { Native, std.sys.Net, std.sys.Poll } fails { Error }
```

Binds a QUIC v1 server on `local` (pass port `0` for an ephemeral port).

<div class="ref-item" id="quic-Server-close" data-of="quic.Server"><a class="ref-name" href="#quic-Server-close">quic.Server.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L1344" target="_blank" rel="noopener" title="quic.Server.close on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.close(move s: Server) needs { Native, std.sys.Net, std.sys.Clock, std.sys.Poll }
```

Gracefully closes all active connections and releases the server UDP socket, poller, and TLS context.

<div class="ref-item" id="quic-Server-close_conn" data-of="quic.Server"><a class="ref-name" href="#quic-Server-close_conn">quic.Server.close_conn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L1322" target="_blank" rel="noopener" title="quic.Server.close_conn on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.close_conn(mut s: Server, conn_id: u64, app_error_code: u64, reason: str) needs { Native, std.sys.Net, std.sys.Clock } fails { Error }
```

Sends a graceful `CONNECTION_CLOSE` to `conn_id` and removes the peer from the server.

<div class="ref-item" id="quic-Server-conn_stats" data-of="quic.Server"><a class="ref-name" href="#quic-Server-conn_stats">quic.Server.conn_stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L1316" target="_blank" rel="noopener" title="quic.Server.conn_stats on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.conn_stats(s: Server, conn_id: u64) -> ConnStats needs { Native } fails { Error }
```

Returns RFC 9002 transport statistics for `conn_id`.

<div class="ref-item" id="quic-Server-drive_once" data-of="quic.Server"><a class="ref-name" href="#quic-Server-drive_once">quic.Server.drive_once</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L1153" target="_blank" rel="noopener" title="quic.Server.drive_once on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.drive_once(mut s: Server, timeout_ms: u64) needs { Native, std.sys.Net, std.sys.Clock, std.sys.Poll } fails { Error }
```

Drives one poll/recv/timer/flush cycle on the server UDP socket, waiting at most `timeout_ms`.

<div class="ref-item" id="quic-Server-flush_all" data-of="quic.Server"><a class="ref-name" href="#quic-Server-flush_all">quic.Server.flush_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L953" target="_blank" rel="noopener" title="quic.Server.flush_all on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.flush_all(mut s: Server) needs { Native, std.sys.Net, std.sys.Clock } fails { Error }
```

Flushes pending outgoing packets across all active server connections.

<div class="ref-item" id="quic-Server-local_addr" data-of="quic.Server"><a class="ref-name" href="#quic-Server-local_addr">quic.Server.local_addr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L709" target="_blank" rel="noopener" title="quic.Server.local_addr on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.local_addr(s: Server) -> std.sys.SocketAddr
```

Returns the bound local UDP address (with assigned ephemeral port when bound to port `0`).

<div class="ref-item" id="quic-Server-negotiated_alpn" data-of="quic.Server"><a class="ref-name" href="#quic-Server-negotiated_alpn">quic.Server.negotiated_alpn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L1310" target="_blank" rel="noopener" title="quic.Server.negotiated_alpn on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.negotiated_alpn(s: Server, conn_id: u64) -> Option<str> needs { Native } fails { Error }
```

Returns the negotiated ALPN protocol on `conn_id`.

<div class="ref-item" id="quic-Server-next_event" data-of="quic.Server"><a class="ref-name" href="#quic-Server-next_event">quic.Server.next_event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L771" target="_blank" rel="noopener" title="quic.Server.next_event on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.next_event(mut s: Server) -> Option<ServerEvent>
```

Pops the next queued `ServerEvent` in FIFO order.

<div class="ref-item" id="quic-Server-open_bidi_stream" data-of="quic.Server"><a class="ref-name" href="#quic-Server-open_bidi_stream">quic.Server.open_bidi_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L1210" target="_blank" rel="noopener" title="quic.Server.open_bidi_stream on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.open_bidi_stream(mut s: Server, conn_id: u64) -> StreamId needs { Native } fails { Error }
```

Opens a server-initiated bidirectional stream (`1, 5, 9, ...`) on `conn_id`.

<div class="ref-item" id="quic-Server-open_uni_stream" data-of="quic.Server"><a class="ref-name" href="#quic-Server-open_uni_stream">quic.Server.open_uni_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L1217" target="_blank" rel="noopener" title="quic.Server.open_uni_stream on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.open_uni_stream(mut s: Server, conn_id: u64) -> StreamId needs { Native } fails { Error }
```

Opens a server-initiated unidirectional stream (`3, 7, 11, ...`) on `conn_id`.

<div class="ref-item" id="quic-Server-recv_datagram" data-of="quic.Server"><a class="ref-name" href="#quic-Server-recv_datagram">quic.Server.recv_datagram</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L1300" target="_blank" rel="noopener" title="quic.Server.recv_datagram on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.recv_datagram(mut s: Server, conn_id: u64, mut out: std.bytes.Bytes) -> Option<u64> needs { Native } fails { Error }
```

Pops the next received RFC 9221 unreliable datagram from `conn_id` into `out`.

<div class="ref-item" id="quic-Server-send_datagram" data-of="quic.Server"><a class="ref-name" href="#quic-Server-send_datagram">quic.Server.send_datagram</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L1289" target="_blank" rel="noopener" title="quic.Server.send_datagram on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.send_datagram(mut s: Server, conn_id: u64, data: [u8]) needs { Native } fails { Error }
```

Enqueues an RFC 9221 unreliable datagram on `conn_id`.

<div class="ref-item" id="quic-Server-stream_finish" data-of="quic.Server"><a class="ref-name" href="#quic-Server-stream_finish">quic.Server.stream_finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L1238" target="_blank" rel="noopener" title="quic.Server.stream_finish on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.stream_finish(mut s: Server, conn_id: u64, stream_id: StreamId) needs { Native } fails { Error }
```

Half-closes the send side of `stream_id` on `conn_id`.

<div class="ref-item" id="quic-Server-stream_read" data-of="quic.Server"><a class="ref-name" href="#quic-Server-stream_read">quic.Server.stream_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L1251" target="_blank" rel="noopener" title="quic.Server.stream_read on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.stream_read(mut s: Server, conn_id: u64, stream_id: StreamId, mut out: std.bytes.Bytes, max_bytes: u64) -> StreamRead needs { Native } fails { Error }
```

Reads up to `max_bytes` from `stream_id` on `conn_id`, appending to `out`.
Fails with `Error.StreamState` on peer `RESET_STREAM` (or `Error.StreamNotFound` after
closed-stream tombstone eviction).

<div class="ref-item" id="quic-Server-stream_reset" data-of="quic.Server"><a class="ref-name" href="#quic-Server-stream_reset">quic.Server.stream_reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L1265" target="_blank" rel="noopener" title="quic.Server.stream_reset on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.stream_reset(mut s: Server, conn_id: u64, stream_id: StreamId, app_error_code: u64) needs { Native } fails { Error }
```

Sends `RESET_STREAM(app_error_code)` on `stream_id` of `conn_id`.

<div class="ref-item" id="quic-Server-stream_stop_sending" data-of="quic.Server"><a class="ref-name" href="#quic-Server-stream_stop_sending">quic.Server.stream_stop_sending</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L1277" target="_blank" rel="noopener" title="quic.Server.stream_stop_sending on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.stream_stop_sending(mut s: Server, conn_id: u64, stream_id: StreamId, app_error_code: u64) needs { Native } fails { Error }
```

Sends `STOP_SENDING(app_error_code)` on `stream_id` of `conn_id`.

<div class="ref-item" id="quic-Server-stream_write" data-of="quic.Server"><a class="ref-name" href="#quic-Server-stream_write">quic.Server.stream_write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L1224" target="_blank" rel="noopener" title="quic.Server.stream_write on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub fn quic.Server.stream_write(mut s: Server, conn_id: u64, stream_id: StreamId, data: [u8], fin: bool) -> u64 needs { Native } fails { Error }
```

Queues `data` (and optional `fin`) on `stream_id` of `conn_id`.

</div>

<div class="ref-item" id="quic-ServerConfig"><a class="ref-name" href="#quic-ServerConfig">quic.ServerConfig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L258" target="_blank" rel="noopener" title="quic.ServerConfig on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub struct quic.ServerConfig { cert_pem: std.bytes.Bytes, key_pem: std.bytes.Bytes, alpn: std.Vec<str>, transport: TransportConfig, max_connections: u64 }
```

Server TLS + QUIC configuration.

- `max_connections: u64`: Maximum number of concurrent handshaking and established peers accepted by `Server`.  Defaults to `DEFAULT_MAX_CONNECTIONS` (`1024`). Must be at least `1` when passed to `Server.bind`.

<div class="ref-item" id="quic-ServerTlsCtx"><a class="ref-name" href="#quic-ServerTlsCtx">quic.ServerTlsCtx</a><a class="ref-of" href="#of-quic-ServerTlsCtx">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L23" target="_blank" rel="noopener" title="quic.ServerTlsCtx on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub linear struct quic.ServerTlsCtx
```

Reusable, immutable server TLS 1.3 context (certificate chain, private key, ALPN).

Open with `ServerTlsCtx.new`, reuse across all accepted connections on a server, and consume
once with `ServerTlsCtx.close`.

<div class="ref-members" id="of-quic-ServerTlsCtx">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="quic-ServerTlsCtx-close" data-of="quic.ServerTlsCtx"><a class="ref-name" href="#quic-ServerTlsCtx-close">quic.ServerTlsCtx.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L150" target="_blank" rel="noopener" title="quic.ServerTlsCtx.close on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.ServerTlsCtx.close(move ctx: ServerTlsCtx) needs { Native }
```

Releases the native server TLS 1.3 context.

<div class="ref-item" id="quic-ServerTlsCtx-new" data-of="quic.ServerTlsCtx"><a class="ref-name" href="#quic-ServerTlsCtx-new">quic.ServerTlsCtx.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L125" target="_blank" rel="noopener" title="quic.ServerTlsCtx.new on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.ServerTlsCtx.new(config: ServerConfig) -> ServerTlsCtx needs { Native } fails { Error }
```

Builds a reusable server TLS 1.3 context from PEM certificate chain, private key, and ALPNs.

</div>

<div class="ref-item" id="quic-StreamId"><a class="ref-name" href="#quic-StreamId">quic.StreamId</a><a class="ref-of" href="#of-quic-StreamId">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L60" target="_blank" rel="noopener" title="quic.StreamId on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub struct quic.StreamId
```

Typed QUIC stream identifier (62-bit unsigned integer, RFC 9000 §2.1).

Bit 0 distinguishes client-initiated (`0`) vs. server-initiated (`1`); bit 1 distinguishes
bidirectional (`0`) vs. unidirectional (`2`). HTTP/3 (RFC 9114) uses client bidi streams
(`0, 4, 8, ...`) for requests and uni streams (`2, 6, 10, ...` / `3, 7, 11, ...`) for
control and QPACK encoder/decoder streams.

<div class="ref-members" id="of-quic-StreamId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="quic-StreamId-direction" data-of="quic.StreamId"><a class="ref-name" href="#quic-StreamId-direction">quic.StreamId.direction</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L98" target="_blank" rel="noopener" title="quic.StreamId.direction on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub fn quic.StreamId.direction(id: StreamId) -> StreamDir
```

Returns the stream direction encoded in the stream ID.

<div class="ref-item" id="quic-StreamId-from_raw" data-of="quic.StreamId"><a class="ref-name" href="#quic-StreamId-from_raw">quic.StreamId.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L65" target="_blank" rel="noopener" title="quic.StreamId.from_raw on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub fn quic.StreamId.from_raw(raw: u64) -> StreamId fails { Error }
```

Validates and wraps a raw 62-bit QUIC stream identifier.

<div class="ref-item" id="quic-StreamId-initiator" data-of="quic.StreamId"><a class="ref-name" href="#quic-StreamId-initiator">quic.StreamId.initiator</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L93" target="_blank" rel="noopener" title="quic.StreamId.initiator on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub fn quic.StreamId.initiator(id: StreamId) -> Role
```

Returns the initiator role encoded in the stream ID.

<div class="ref-item" id="quic-StreamId-is_bidirectional" data-of="quic.StreamId"><a class="ref-name" href="#quic-StreamId-is_bidirectional">quic.StreamId.is_bidirectional</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L87" target="_blank" rel="noopener" title="quic.StreamId.is_bidirectional on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub fn quic.StreamId.is_bidirectional(id: StreamId) -> bool
```

Returns `true` for bidirectional streams (`(id & 2) == 0`).

<div class="ref-item" id="quic-StreamId-is_client_initiated" data-of="quic.StreamId"><a class="ref-name" href="#quic-StreamId-is_client_initiated">quic.StreamId.is_client_initiated</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L81" target="_blank" rel="noopener" title="quic.StreamId.is_client_initiated on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub fn quic.StreamId.is_client_initiated(id: StreamId) -> bool
```

Returns `true` for client-initiated streams (even IDs: `0, 2, 4, 6, ...`).

<div class="ref-item" id="quic-StreamId-is_readable_by" data-of="quic.StreamId"><a class="ref-name" href="#quic-StreamId-is_readable_by">quic.StreamId.is_readable_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L109" target="_blank" rel="noopener" title="quic.StreamId.is_readable_by on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub fn quic.StreamId.is_readable_by(id: StreamId, role: Role) -> bool
```

Returns whether a local endpoint in `role` is permitted to read from this stream.

<div class="ref-item" id="quic-StreamId-is_server_initiated" data-of="quic.StreamId"><a class="ref-name" href="#quic-StreamId-is_server_initiated">quic.StreamId.is_server_initiated</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L84" target="_blank" rel="noopener" title="quic.StreamId.is_server_initiated on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub fn quic.StreamId.is_server_initiated(id: StreamId) -> bool
```

Returns `true` for server-initiated streams (odd IDs: `1, 3, 5, 7, ...`).

<div class="ref-item" id="quic-StreamId-is_unidirectional" data-of="quic.StreamId"><a class="ref-name" href="#quic-StreamId-is_unidirectional">quic.StreamId.is_unidirectional</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L90" target="_blank" rel="noopener" title="quic.StreamId.is_unidirectional on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub fn quic.StreamId.is_unidirectional(id: StreamId) -> bool
```

Returns `true` for unidirectional streams (`(id & 2) == 2`).

<div class="ref-item" id="quic-StreamId-is_writable_by" data-of="quic.StreamId"><a class="ref-name" href="#quic-StreamId-is_writable_by">quic.StreamId.is_writable_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L103" target="_blank" rel="noopener" title="quic.StreamId.is_writable_by on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub fn quic.StreamId.is_writable_by(id: StreamId, role: Role) -> bool
```

Returns whether a local endpoint in `role` is permitted to write to this stream.

<div class="ref-item" id="quic-StreamId-raw" data-of="quic.StreamId"><a class="ref-name" href="#quic-StreamId-raw">quic.StreamId.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L78" target="_blank" rel="noopener" title="quic.StreamId.raw on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub fn quic.StreamId.raw(id: StreamId) -> u64
```

Returns the underlying 62-bit wire stream ID.

</div>

<div class="ref-item" id="quic-StreamRead"><a class="ref-name" href="#quic-StreamRead">quic.StreamRead</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L280" target="_blank" rel="noopener" title="quic.StreamRead on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub struct quic.StreamRead { bytes_read: u64, fin: bool }
```

Result of reading from a QUIC stream.

<div class="ref-item" id="quic-StreamState"><a class="ref-name" href="#quic-StreamState">quic.StreamState</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L287" target="_blank" rel="noopener" title="quic.StreamState on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub struct quic.StreamState { readable_bytes: u64, tx_queued_bytes: u64, tx_writable_bytes: u64, rx_fin: bool, tx_fin_queued: bool, tx_fin_sent: bool, peer_reset: std.Option<u64>, peer_stop_sending: std.Option<u64>, closed: bool }
```

Snapshot of a single stream's buffered state and peer signals.

<div class="ref-item" id="quic-TransportConfig"><a class="ref-name" href="#quic-TransportConfig">quic.TransportConfig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L220" target="_blank" rel="noopener" title="quic.TransportConfig on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub struct quic.TransportConfig { max_idle_timeout_ms: u64, initial_max_data: u64, initial_max_stream_data_bidi_local: u64, initial_max_stream_data_bidi_remote: u64, initial_max_stream_data_uni: u64, initial_max_streams_bidi: u64, initial_max_streams_uni: u64, max_udp_payload_size: u64, enable_datagrams: bool, max_datagram_frame_size: u64, keep_alive_ms: u64, handshake_timeout_ms: u64, congestion_control: CongestionControl, grease_quic_bit: bool }
```

QUIC transport parameters and congestion-control tuning.

Defaults are sized for high-throughput HTTP/3 and RPC workloads while keeping per-connection
memory bounded (`16 MiB` connection window, `4 MiB` per bidi stream, `128` concurrent bidi/uni
streams, `30 s` idle timeout, Cubic congestion control).

- `handshake_timeout_ms: u64`: Handshake timeout in milliseconds; `0` disables the handshake timeout (matching `max_idle_timeout_ms` and `keep_alive_ms`).

<div class="ref-item" id="quic-VarintDecoded"><a class="ref-name" href="#quic-VarintDecoded">quic.VarintDecoded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/varint.blood#L10" target="_blank" rel="noopener" title="quic.VarintDecoded on GitHub">pkg/quic/varint.blood ↗</a></div>

```blood sig
pub struct quic.VarintDecoded { value: u64, len: u64 }
```

Result of decoding one QUIC variable-length integer.


## Enums

<div class="ref-item" id="quic-CongestionControl"><a class="ref-name" href="#quic-CongestionControl">quic.CongestionControl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L36" target="_blank" rel="noopener" title="quic.CongestionControl on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub enum quic.CongestionControl { Reno, Cubic, Bbr }
```

Congestion control algorithm (RFC 9002 / BBRv2).

<div class="ref-item" id="quic-Error"><a class="ref-name" href="#quic-Error">quic.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L194" target="_blank" rel="noopener" title="quic.Error on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub enum quic.Error { InvalidConfig { detail: str }, InvalidArgument { detail: str }, TlsError { detail: str }, ProtocolError { detail: str }, InvalidState { detail: str }, StreamNotFound { id: u64 }, StreamLimit, StreamState { detail: str }, FlowControl, WouldBlock, Closed { is_application: bool, code: u64, reason: str }, Draining, Timeout, BufferTooSmall { needed: u64 }, VersionNegotiation, IoError { detail: str }, OutOfMemory, InternalError { detail: str } }
```

Typed error set for `pkg/quic`.

<div class="ref-item" id="quic-Event"><a class="ref-name" href="#quic-Event">quic.Event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L333" target="_blank" rel="noopener" title="quic.Event on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub enum quic.Event { HandshakeCompleted, StreamOpened { id: StreamId }, StreamReadable { id: StreamId, fin: bool }, StreamWritable { id: StreamId }, StreamReset { id: StreamId, error_code: u64 }, StreamStopSending { id: StreamId, error_code: u64 }, StreamClosed { id: StreamId, error_code: u64 }, DatagramReceived, ConnectionClosed { is_application: bool, code: u64 }, ScidsChanged }
```

Connection lifecycle and stream events emitted by `Connection.next_event`.

<div class="ref-item" id="quic-PacketKind"><a class="ref-name" href="#quic-PacketKind">quic.PacketKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/packet.blood#L7" target="_blank" rel="noopener" title="quic.PacketKind on GitHub">pkg/quic/packet.blood ↗</a></div>

```blood sig
pub enum quic.PacketKind { VersionNegotiation, Initial, ZeroRtt, Handshake, Retry, Short }
```

QUIC packet header form / type (RFC 9000 §17).

<div class="ref-item" id="quic-Role"><a class="ref-name" href="#quic-Role">quic.Role</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L22" target="_blank" rel="noopener" title="quic.Role on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub enum quic.Role { Client, Server }
```

Local endpoint role in a QUIC connection.

<div class="ref-item" id="quic-ServerEvent"><a class="ref-name" href="#quic-ServerEvent">quic.ServerEvent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood#L589" target="_blank" rel="noopener" title="quic.ServerEvent on GitHub">pkg/quic/endpoint.blood ↗</a></div>

```blood sig
pub enum quic.ServerEvent { PeerConnected { conn_id: u64, peer_addr: std.sys.SocketAddr }, StreamOpened { conn_id: u64, stream_id: StreamId }, StreamReadable { conn_id: u64, stream_id: StreamId, fin: bool }, StreamWritable { conn_id: u64, stream_id: StreamId }, StreamReset { conn_id: u64, stream_id: StreamId, error_code: u64 }, StreamStopSending { conn_id: u64, stream_id: StreamId, error_code: u64 }, StreamClosed { conn_id: u64, stream_id: StreamId, error_code: u64 }, DatagramReceived { conn_id: u64 }, PeerClosed { conn_id: u64, is_application: bool, code: u64 } }
```

Events emitted by `Server.next_event`.

<div class="ref-item" id="quic-StreamDir"><a class="ref-name" href="#quic-StreamDir">quic.StreamDir</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L29" target="_blank" rel="noopener" title="quic.StreamDir on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub enum quic.StreamDir { Bidi, Uni }
```

Directionality of a QUIC stream (RFC 9000 §2.1).

<div class="ref-item" id="quic-VerifyMode"><a class="ref-name" href="#quic-VerifyMode">quic.VerifyMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L48" target="_blank" rel="noopener" title="quic.VerifyMode on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub enum quic.VerifyMode { VerifyPeer, InsecureSkipVerify }
```

Server certificate verification policy for QUIC clients.

Defaults to `VerifyPeer` (fail closed on untrusted or mismatched certificates).
`InsecureSkipVerify` disables peer certificate verification and is intended strictly
for local testing with self-signed certificates.


## Services

<div class="ref-item" id="quic-Native"><a class="ref-name" href="#quic-Native">quic.Native</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/ffi.blood#L147" target="_blank" rel="noopener" title="quic.Native on GitHub">pkg/quic/ffi.blood ↗</a></div>

```blood sig
pub shareable extern service quic.Native
```

Narrow `extern service` binding the exact 36 `blood_quic_*` C symbols exported by `quic_shim.c`.

Wire `provide { quic.Native }` at a program root or test. Marked `shareable` because each
connection handle is owned exclusively (`linear`) and TLS contexts are immutable once built.


## Functions

<div class="ref-item" id="quic-decode_varint"><a class="ref-name" href="#quic-decode_varint">quic.decode_varint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/varint.blood#L64" target="_blank" rel="noopener" title="quic.decode_varint on GitHub">pkg/quic/varint.blood ↗</a></div>

```blood sig
pub fn quic.decode_varint(src: [u8], offset: u64) -> VarintDecoded fails { Error }
```

Decodes one RFC 9000 §16 variable-length integer starting at `src[offset..]`.

Accepts non-minimal encodings per RFC 9000 §16 ("decoders MUST NOT reject non-minimal
encodings" unless a higher protocol forbids them). Fails `Error.BufferTooSmall` if truncated.

<div class="ref-item" id="quic-encode_varint"><a class="ref-name" href="#quic-encode_varint">quic.encode_varint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/varint.blood#L26" target="_blank" rel="noopener" title="quic.encode_varint on GitHub">pkg/quic/varint.blood ↗</a></div>

```blood sig
pub fn quic.encode_varint(value: u64, mut out: std.bytes.Bytes) -> u64 fails { Error }
```

Appends the minimal RFC 9000 §16 encoding of `value` to `out`, returning bytes written.

<div class="ref-item" id="quic-parse_packet_header"><a class="ref-name" href="#quic-parse_packet_header">quic.parse_packet_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/packet.blood#L33" target="_blank" rel="noopener" title="quic.parse_packet_header on GitHub">pkg/quic/packet.blood ↗</a></div>

```blood sig
pub fn quic.parse_packet_header(pkt: [u8], local_dcid_len: u64) -> PacketHeader fails { Error }
```

Inspects the unencrypted header of a QUIC datagram `pkt`.

For short-header (1-RTT) packets, `local_dcid_len` specifies the server/local connection ID
length (`0..=20`) used to slice the destination connection ID. Fails `Error.ProtocolError`
or `Error.BufferTooSmall` on malformed or truncated headers.

<div class="ref-item" id="quic-varint_len"><a class="ref-name" href="#quic-varint_len">quic.varint_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/varint.blood#L17" target="_blank" rel="noopener" title="quic.varint_len on GitHub">pkg/quic/varint.blood ↗</a></div>

```blood sig
pub fn quic.varint_len(value: u64) -> u64 fails { Error }
```

Returns the minimal encoded byte length (`1`, `2`, `4`, or `8`) for `value`,
failing `Error.InvalidArgument` when `value > MAX_VARINT`.

<div class="ref-item" id="quic-write_version_negotiation"><a class="ref-name" href="#quic-write_version_negotiation">quic.write_version_negotiation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood#L823" target="_blank" rel="noopener" title="quic.write_version_negotiation on GitHub">pkg/quic/conn.blood ↗</a></div>

```blood sig
pub fn quic.write_version_negotiation(client_scid: [u8], client_dcid: [u8], mut out: std.bytes.Bytes) -> u64 needs { Native } fails { Error }
```

Generates an RFC 9000 §17.2.1 Version Negotiation packet advertising QUIC v1 (`0x00000001`).

Pass the client's `scid` as `client_scid` (becomes VN DCID) and the client's `dcid` as
`client_dcid` (becomes VN SCID).


## Constants

<div class="ref-item" id="quic-DEFAULT_MAX_CONNECTIONS"><a class="ref-name" href="#quic-DEFAULT_MAX_CONNECTIONS">quic.DEFAULT_MAX_CONNECTIONS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L255" target="_blank" rel="noopener" title="quic.DEFAULT_MAX_CONNECTIONS on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.DEFAULT_MAX_CONNECTIONS: u64
```

Default maximum concurrent handshaking and established peers accepted by `Server`.

<div class="ref-item" id="quic-ERR_AEAD_LIMIT_REACHED"><a class="ref-name" href="#quic-ERR_AEAD_LIMIT_REACHED">quic.ERR_AEAD_LIMIT_REACHED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L188" target="_blank" rel="noopener" title="quic.ERR_AEAD_LIMIT_REACHED on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_AEAD_LIMIT_REACHED: u64
```

<div class="ref-item" id="quic-ERR_APPLICATION_ERROR"><a class="ref-name" href="#quic-ERR_APPLICATION_ERROR">quic.ERR_APPLICATION_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L185" target="_blank" rel="noopener" title="quic.ERR_APPLICATION_ERROR on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_APPLICATION_ERROR: u64
```

<div class="ref-item" id="quic-ERR_CONNECTION_ID_LIMIT_ERROR"><a class="ref-name" href="#quic-ERR_CONNECTION_ID_LIMIT_ERROR">quic.ERR_CONNECTION_ID_LIMIT_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L182" target="_blank" rel="noopener" title="quic.ERR_CONNECTION_ID_LIMIT_ERROR on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_CONNECTION_ID_LIMIT_ERROR: u64
```

<div class="ref-item" id="quic-ERR_CONNECTION_REFUSED"><a class="ref-name" href="#quic-ERR_CONNECTION_REFUSED">quic.ERR_CONNECTION_REFUSED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L175" target="_blank" rel="noopener" title="quic.ERR_CONNECTION_REFUSED on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_CONNECTION_REFUSED: u64
```

<div class="ref-item" id="quic-ERR_CRYPTO_BUFFER_EXCEEDED"><a class="ref-name" href="#quic-ERR_CRYPTO_BUFFER_EXCEEDED">quic.ERR_CRYPTO_BUFFER_EXCEEDED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L186" target="_blank" rel="noopener" title="quic.ERR_CRYPTO_BUFFER_EXCEEDED on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_CRYPTO_BUFFER_EXCEEDED: u64
```

<div class="ref-item" id="quic-ERR_CRYPTO_ERROR_BASE"><a class="ref-name" href="#quic-ERR_CRYPTO_ERROR_BASE">quic.ERR_CRYPTO_ERROR_BASE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L190" target="_blank" rel="noopener" title="quic.ERR_CRYPTO_ERROR_BASE on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_CRYPTO_ERROR_BASE: u64
```

<div class="ref-item" id="quic-ERR_FINAL_SIZE_ERROR"><a class="ref-name" href="#quic-ERR_FINAL_SIZE_ERROR">quic.ERR_FINAL_SIZE_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L179" target="_blank" rel="noopener" title="quic.ERR_FINAL_SIZE_ERROR on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_FINAL_SIZE_ERROR: u64
```

<div class="ref-item" id="quic-ERR_FLOW_CONTROL_ERROR"><a class="ref-name" href="#quic-ERR_FLOW_CONTROL_ERROR">quic.ERR_FLOW_CONTROL_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L176" target="_blank" rel="noopener" title="quic.ERR_FLOW_CONTROL_ERROR on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_FLOW_CONTROL_ERROR: u64
```

<div class="ref-item" id="quic-ERR_FRAME_ENCODING_ERROR"><a class="ref-name" href="#quic-ERR_FRAME_ENCODING_ERROR">quic.ERR_FRAME_ENCODING_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L180" target="_blank" rel="noopener" title="quic.ERR_FRAME_ENCODING_ERROR on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_FRAME_ENCODING_ERROR: u64
```

<div class="ref-item" id="quic-ERR_INTERNAL_ERROR"><a class="ref-name" href="#quic-ERR_INTERNAL_ERROR">quic.ERR_INTERNAL_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L174" target="_blank" rel="noopener" title="quic.ERR_INTERNAL_ERROR on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_INTERNAL_ERROR: u64
```

<div class="ref-item" id="quic-ERR_INVALID_TOKEN"><a class="ref-name" href="#quic-ERR_INVALID_TOKEN">quic.ERR_INVALID_TOKEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L184" target="_blank" rel="noopener" title="quic.ERR_INVALID_TOKEN on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_INVALID_TOKEN: u64
```

<div class="ref-item" id="quic-ERR_KEY_UPDATE_ERROR"><a class="ref-name" href="#quic-ERR_KEY_UPDATE_ERROR">quic.ERR_KEY_UPDATE_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L187" target="_blank" rel="noopener" title="quic.ERR_KEY_UPDATE_ERROR on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_KEY_UPDATE_ERROR: u64
```

<div class="ref-item" id="quic-ERR_NO_ERROR"><a class="ref-name" href="#quic-ERR_NO_ERROR">quic.ERR_NO_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L173" target="_blank" rel="noopener" title="quic.ERR_NO_ERROR on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_NO_ERROR: u64
```

Standard QUIC v1 transport error codes (RFC 9000 §20.1).

<div class="ref-item" id="quic-ERR_NO_VIABLE_PATH"><a class="ref-name" href="#quic-ERR_NO_VIABLE_PATH">quic.ERR_NO_VIABLE_PATH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L189" target="_blank" rel="noopener" title="quic.ERR_NO_VIABLE_PATH on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_NO_VIABLE_PATH: u64
```

<div class="ref-item" id="quic-ERR_PROTOCOL_VIOLATION"><a class="ref-name" href="#quic-ERR_PROTOCOL_VIOLATION">quic.ERR_PROTOCOL_VIOLATION</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L183" target="_blank" rel="noopener" title="quic.ERR_PROTOCOL_VIOLATION on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_PROTOCOL_VIOLATION: u64
```

<div class="ref-item" id="quic-ERR_STREAM_LIMIT_ERROR"><a class="ref-name" href="#quic-ERR_STREAM_LIMIT_ERROR">quic.ERR_STREAM_LIMIT_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L177" target="_blank" rel="noopener" title="quic.ERR_STREAM_LIMIT_ERROR on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_STREAM_LIMIT_ERROR: u64
```

<div class="ref-item" id="quic-ERR_STREAM_STATE_ERROR"><a class="ref-name" href="#quic-ERR_STREAM_STATE_ERROR">quic.ERR_STREAM_STATE_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L178" target="_blank" rel="noopener" title="quic.ERR_STREAM_STATE_ERROR on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_STREAM_STATE_ERROR: u64
```

<div class="ref-item" id="quic-ERR_TRANSPORT_PARAMETER_ERROR"><a class="ref-name" href="#quic-ERR_TRANSPORT_PARAMETER_ERROR">quic.ERR_TRANSPORT_PARAMETER_ERROR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L181" target="_blank" rel="noopener" title="quic.ERR_TRANSPORT_PARAMETER_ERROR on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.ERR_TRANSPORT_PARAMETER_ERROR: u64
```

<div class="ref-item" id="quic-MAX_CID_LEN"><a class="ref-name" href="#quic-MAX_CID_LEN">quic.MAX_CID_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L18" target="_blank" rel="noopener" title="quic.MAX_CID_LEN on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.MAX_CID_LEN: u64
```

Maximum connection ID length in QUIC v1 (RFC 9000 §17.2).

<div class="ref-item" id="quic-MAX_VARINT"><a class="ref-name" href="#quic-MAX_VARINT">quic.MAX_VARINT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L12" target="_blank" rel="noopener" title="quic.MAX_VARINT on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.MAX_VARINT: u64
```

Maximum value representable in a QUIC variable-length integer (2^62 - 1, RFC 9000 §16).

<div class="ref-item" id="quic-MIN_INITIAL_UDP_PAYLOAD"><a class="ref-name" href="#quic-MIN_INITIAL_UDP_PAYLOAD">quic.MIN_INITIAL_UDP_PAYLOAD</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L15" target="_blank" rel="noopener" title="quic.MIN_INITIAL_UDP_PAYLOAD on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.MIN_INITIAL_UDP_PAYLOAD: u64
```

Minimum UDP payload size required for QUIC v1 Initial packets (RFC 9000 §14.1).

<div class="ref-item" id="quic-VERSION_1"><a class="ref-name" href="#quic-VERSION_1">quic.VERSION_1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L6" target="_blank" rel="noopener" title="quic.VERSION_1 on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.VERSION_1: u32
```

QUIC version 1 wire identifier (RFC 9000 §15).

<div class="ref-item" id="quic-VERSION_2"><a class="ref-name" href="#quic-VERSION_2">quic.VERSION_2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood#L9" target="_blank" rel="noopener" title="quic.VERSION_2 on GitHub">pkg/quic/types.blood ↗</a></div>

```blood sig
pub const quic.VERSION_2: u32
```

QUIC version 2 wire identifier (RFC 9369).


## Trait implementations

<p class="ref-impls"><code id="quic-Eq_for_CloseInfo">Eq for quic.CloseInfo</code> <code id="quic-Eq_for_CongestionControl">Eq for quic.CongestionControl</code> <code id="quic-Eq_for_ConnectionId">Eq for quic.ConnectionId</code> <code id="quic-Eq_for_ConnStats">Eq for quic.ConnStats</code> <code id="quic-Eq_for_Error">Eq for quic.Error</code> <code id="quic-Eq_for_Event">Eq for quic.Event</code> <code id="quic-Eq_for_PacketBatch">Eq for quic.PacketBatch</code> <code id="quic-Eq_for_PacketHeader">Eq for quic.PacketHeader</code> <code id="quic-Eq_for_PacketKind">Eq for quic.PacketKind</code> <code id="quic-Eq_for_RemoteParams">Eq for quic.RemoteParams</code> <code id="quic-Eq_for_Role">Eq for quic.Role</code> <code id="quic-Eq_for_ServerEvent">Eq for quic.ServerEvent</code> <code id="quic-Eq_for_StreamDir">Eq for quic.StreamDir</code> <code id="quic-Eq_for_StreamId">Eq for quic.StreamId</code> <code id="quic-Eq_for_StreamRead">Eq for quic.StreamRead</code> <code id="quic-Eq_for_StreamState">Eq for quic.StreamState</code> <code id="quic-Eq_for_VarintDecoded">Eq for quic.VarintDecoded</code> <code id="quic-Eq_for_VerifyMode">Eq for quic.VerifyMode</code> <code id="quic-Hash_for_CongestionControl">Hash for quic.CongestionControl</code> <code id="quic-Hash_for_ConnectionId">Hash for quic.ConnectionId</code> <code id="quic-Hash_for_PacketKind">Hash for quic.PacketKind</code> <code id="quic-Hash_for_Role">Hash for quic.Role</code> <code id="quic-Hash_for_StreamDir">Hash for quic.StreamDir</code> <code id="quic-Hash_for_StreamId">Hash for quic.StreamId</code> <code id="quic-Hash_for_VerifyMode">Hash for quic.VerifyMode</code> <code id="quic-Ord_for_ConnectionId">std.Ord for quic.ConnectionId</code> <code id="quic-Ord_for_StreamId">Ord for quic.StreamId</code> <code id="quic-Show_for_CloseInfo">Show for quic.CloseInfo</code> <code id="quic-Show_for_CongestionControl">Show for quic.CongestionControl</code> <code id="quic-Show_for_ConnStats">Show for quic.ConnStats</code> <code id="quic-Show_for_Error">Show for quic.Error</code> <code id="quic-Show_for_Event">Show for quic.Event</code> <code id="quic-Show_for_PacketBatch">Show for quic.PacketBatch</code> <code id="quic-Show_for_PacketKind">Show for quic.PacketKind</code> <code id="quic-Show_for_RemoteParams">Show for quic.RemoteParams</code> <code id="quic-Show_for_Role">Show for quic.Role</code> <code id="quic-Show_for_ServerEvent">Show for quic.ServerEvent</code> <code id="quic-Show_for_StreamDir">Show for quic.StreamDir</code> <code id="quic-Show_for_StreamId">Show for quic.StreamId</code> <code id="quic-Show_for_StreamRead">Show for quic.StreamRead</code> <code id="quic-Show_for_StreamState">Show for quic.StreamState</code> <code id="quic-Show_for_VarintDecoded">Show for quic.VarintDecoded</code> <code id="quic-Show_for_VerifyMode">Show for quic.VerifyMode</code></p>


## Files

| File | Items |
|---|---|
| [pkg/quic/conn.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/conn.blood) | 44 |
| [pkg/quic/endpoint.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/endpoint.blood) | 49 |
| [pkg/quic/ffi.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/ffi.blood) | 1 |
| [pkg/quic/packet.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/packet.blood) | 3 |
| [pkg/quic/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/types.blood) | 57 |
| [pkg/quic/varint.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/quic/varint.blood) | 4 |
