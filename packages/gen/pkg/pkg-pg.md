---
title: pg
description: A PostgreSQL client. 217 public items.
---

```sh
blood pkg add pg
```

This page has the README from [pkg/pg](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/pg) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

> [!WARNING]
> **Blood's pure-Blood cryptography and TLS (`crypto.Unaudited`, `tls.Unaudited`, `std.crypto`)
> are early pre-alpha and unaudited. Do not use them in production.** APIs will change. For real
> apps, provide the AWS-LC backends [`crypto.awslc`](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/awslc/README.md) and
> [`tls.awslc`](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tls/awslc/README.md); upstream AWS-LC is maintained separately, while Blood's
> thin wrappers are new and have not been audited separately.
>
> SCRAM-SHA-256 authentication requires `crypto.Crypto` (plus `std.crypto.sha256` and `std.crypto.ct_eq`) even without TLS. Optional TLS 1.3
> `SSLRequest` upgrades run via `pkg/tls/io` over a caller-provided `tls.Tls` backend (see below). See the [security policy](https://github.com/anomalyco/blood/blob/v0.0.29/.github/SECURITY.md).

PostgreSQL v3.0 wire-protocol client (`namespace pg`). Depends on `std`, `pkg/crypto`, `pkg/tls`, and `pkg/tls/io` for optional TLS 1.3 (`SSLRequest`) upgrades. Host I/O flows through `std.sys.{Net, Dns, Poll, Clock, Random, TlsRoots}`. SCRAM-SHA-256 key derivation and HMAC flow through `crypto.Crypto` (provide `crypto.awslc.Sys, crypto.awslc.Live` from [`pkg/crypto/awslc`](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/crypto/awslc/README.md) with `allow_ffi: true`, `caps: [.Random]` for real apps, or `crypto.Unaudited` for tests). Connection open, I/O, and close methods also declare `needs { tls.Tls }`, which has no default layer: provide `tls.awslc.Sys, tls.awslc.Live` from [`pkg/tls/awslc`](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tls/awslc/README.md) (`allow_ffi: true`, `caps: [.Fs, .Random]`; see its README for the pinned AWS-LC archive version and full `Dep` entry) for real apps, `tls.Unaudited` ([pure-Blood TLS 1.3](pkg-tls), unaudited) for tests, or `tls.Disabled` to reject TLS upgrades (set `sslmode=disable`; the default `SslMode.Prefer` fails if the server replies `'S'`).

## Modules

- `oid.blood` — built-in PostgreSQL type OID constants (`BOOL`, `BYTEA`, `INT2`, `INT4`, `INT8`, `TEXT`, `JSON`, `JSONB`, `UUID`, `NUMERIC`, temporal, range, and array OIDs, plus `UNSPECIFIED`).
- `error.blood` — `ServerError` (parsed from `ErrorResponse` / `NoticeResponse`, preferring non-localized `'V'` severity over `'S'`) with SQLSTATE helpers (`is_unique`, `is_foreign_key`, `is_not_null`, `is_check`, `is_serialization_failure`, `is_deadlock`, `is_invalid_password`) and `Error`.
- `config.blood` — `SslMode`, `PrepareMode`, `Config` (including startup `application_name` and `options`, `std.Show` always redacting `password` as `"<REDACTED>"`, plus `max_queued_notifications` and `max_queued_notices` defaulting to `1024`), and `Config.from_url` for `postgres://` / `postgresql://` URIs.
- `wire.blood` — bounds-checked frontend encoders (`StartupParams` / `encode_startup`, `encode_ssl_request`, `encode_password`, `encode_sasl_initial_response`, `encode_sasl_response`, `encode_query`, `encode_parse`, `encode_bind`, `encode_bind_params`, `encode_describe`, `encode_execute`, `encode_close`, `encode_sync`, `encode_flush`, `encode_copy_data`, `encode_copy_done`, `encode_copy_fail`, `encode_terminate`), `decode_backend`, and `parse_command_tag_rows`. Rejects frame lengths `< 4` or `> 64 MiB` and embedded NUL bytes in C-string fields.
- `scram.blood` — RFC 5802 / RFC 7677 `SCRAM-SHA-256` client state machine (`ScramClient`) over `crypto.Crypto` (`crypto.pbkdf2.sha256_into`, `crypto.hmac.sha256`), `std.crypto.{sha256, ct_eq}`, and `std.enc`. Verifies strict server-nonce extension and compares `ServerSignature` in constant time.
- `codec.blood` — text-format codecs for `bool`, `i16`/`i32`/`i64`, `f32`/`f64`, `bytea` (hex `\x...` encoding; hex `\x...` and legacy octal/text decoding via `decode_bytea_text`), 1-D `int8[]`, and 1-D `text[]` (distinguishing unquoted `NULL` from quoted `"NULL"`; both array decoders accept optional explicit 1-D dimension bounds `[lb:ub]=` / `[n]=`, validated with the lower bound discarded).
- `types.blood` — rich PostgreSQL value wrappers and codecs: `Jsonb` (strict RFC 8259 validation via `std.json.Cursor`, plus version-`1` binary encode/decode), `decode_uuid` and `Param.uuid` over `std.Uuid` (accepts canonical `8-4-4-4-12` and 32-hex input in either case), `Timestamptz` (overflow-safe Unix microseconds with `std.time.Timestamp` conversion, RFC 3339 and PostgreSQL text offsets), `Date` (`i32` Unix epoch days, calendar-checked `YYYY-MM-DD`), `Numeric` (exact validated canonical decimal string with `NaN`/`Infinity`, no `f64` loss), `Bytea`, `IntArray`, `TextArray`, and `Range<T>` (over `std.Bound<T>`) (`decode_range_raw`, `encode_range_raw`, `decode_range`, `encode_range`).
- `transport.blood` — linear `TcpTransport` over `std.os.Fd` / `std.sys.Net`, internal `PlainTransport` (non-blocking plain TCP with a lazily opened `std.sys.Poller`), internal `TlsTransport` wrapping `tls.io.Stream` + `std.sys.Poller` for non-blocking TLS 1.3 handshake/I/O, and `dial_tcp` (IPv4 and IPv6 TCP via `std.sys.IpAddr` and `std.sys.Dns`, trying resolved IPv4 addresses before IPv6; bare IPv6 literals only, rejecting bracketed, malformed, or zone-scoped literals with `Error.Config` and DNS answers with no parseable IP with `Error.Io`).
- `conn.blood` — linear `Conn` (`connect`, `connect_with_roots`, `connect_with_stream`, `connect_with_stream_roots`), `simple_query`, extended `exec` / `query`, bounded `VecDeque` notice/notification queues with drop-oldest eviction counters (`dropped_notices`, `dropped_notifications`), `check_idle`, and `listen` / `unlisten` / `unlisten_all` / `notify` / `poll_notification`.
- `conn/io.blood` — quoting (`quote_ident` / `quote_literal`), statement-cache helpers, buffered flush/read framing, and deadline I/O.
- `conn/startup_exec.blood` — `SSLRequest` negotiation, startup/SCRAM handshake (`AuthOk`, `AuthCleartext`, `SCRAM-SHA-256`; MD5 rejected), and bounded LRU prepared-statement cache lookup and extended-query execution.
- `copy.blood` — streaming `Conn.copy_out`, collecting `Conn.copy_out_chunks`, streaming pull-based `Conn.copy_in` (sends `CopyFail` and drains to `ReadyForQuery` when the callback fails, `CopyDone` on success, marks `Conn` closed on I/O errors or `CopyBothResponse`), linear push-style `CopyIn` (`open`, `write`, `finish`, `abort`), and `Conn.copy_in_chunks`.
- `tx.blood` — `Isolation`, `TxOptions`, `format_begin_sql`, and scoped `Conn.tx`, `Conn.tx_with`, and `Conn.savepoint` (`defer` rollback preserving the original caller error).
- `pipeline.blood` — linear `Pipeline` (`new`, `add_exec`, `add_query`, `add_exec_stmt`, `add_query_stmt`, `discard`), `PipelineResult`, and `Conn.run_pipeline` emitting all `Parse`/`Bind`/`Describe`/`Execute` frames in one flushed batch behind a single `Sync`, with ordered response decoding, pipeline error recovery (`Error` + `Aborted` for subsequent ops), and statement-cache coherence.

## Protocol, TLS & Cache Invariants

- **Framing safety:** every query drains backend frames until `ReadyForQuery` (including after `ErrorResponse`) so the connection stays synchronized. Any I/O or protocol framing error marks `Conn.is_closed() == true` so a desynced socket cannot be reused. `poll_notification` never blocks on an empty socket or partial frame; it loops over non-blocking transport reads across partial frames and interleaved notices/parameter updates (rather than strictly one read), returning on `WouldBlock` and detecting peer EOF/reset immediately on plain TCP without polling.
- **Non-blocking plain TCP & poller lifetime:** plain TCP connections (including `connect_with_stream` and `connect_with_stream_roots`) switch the owned socket to non-blocking mode on first non-blocking I/O and keep it non-blocking for the connection's lifetime (with `connect_timeout_ms == 0`, an initially blocking socket stays blocking during the PostgreSQL startup handshake until the first post-startup non-blocking I/O; under `SslMode.Disable` a caller-supplied non-blocking socket keeps its mode, while `SslMode.Prefer` fallback restores blocking mode after `SSLRequest`). Once non-blocking, caller-supplied `SO_RCVTIMEO`/`SO_SNDTIMEO` no longer bound plain-TCP waits; use `with_timeout` or task-scope cancellation instead. Because task-scope cancellation (including `with_timeout`) is masked inside `defer`, deferred `Conn.tx`, `Conn.tx_with`, and `Conn.savepoint` rollbacks (plus deferred `Conn.copy_out` drain and `Conn.copy_in` abort) on a still-open connection have no time limit against a stalled peer. On plain TCP, `Conn.close()` sends `Terminate` as a single best-effort non-blocking send (dropped or truncated without polling on `WouldBlock`, a short write, or a `set_nonblocking` or send failure); on TLS, `Terminate` is likewise best-effort and non-blocking (stopping without polling on backpressure or error, after which close queues `close_notify` behind any unsent ciphertext tail when the session is still alive and attempts one non-blocking drain before closing the socket). Each plain connection that waits retains one lazily opened poller fd (plus `Poll.Live`'s cancel wake channel inside a task scope) until `Conn.close()`.
- **Pipelining, `COPY IN` & implicit transactions:** without an explicit `BEGIN`, PostgreSQL executes a pipeline inside an implicit transaction block, so a mid-pipeline error rolls back earlier operations in the same pipeline even when their slots report `Exec` or `Query`. `simple_query`, extended `exec` / `query`, `Conn.run_pipeline`, and `COPY IN` flushes all interleave non-blocking reads while writing to avoid send/receive buffer deadlocks, capped at `Config.max_pipeline_rx_bytes` (default `64 MiB`; strictly enforced on plain TCP, and on TLS `tls.io.Stream.read` decrypts one record of up to `16 KiB` plaintext at a time, so `rx` may transiently exceed the cap by up to one TLS record before failing closed). `simple_query`, extended `exec` / `query`, and `COPY IN` flushes also drain complete `NoticeResponse`, `NotificationResponse`, and `ParameterStatus` frames into `Conn`'s bounded queues (leaving `ErrorResponse`, `CommandComplete`, and `ReadyForQuery` intact) so async notice/notification bursts cannot stall writes. At capacity, a peer hangup/error or unreadable stall without writability fails closed instead of spinning. `Conn.check_idle` likewise caps fresh reads and unread buffered bytes at `min(65_536, Config.max_pipeline_rx_bytes)`; at `0`, it performs a single 1-byte non-blocking probe on plain TCP (up to one non-empty application-data record on TLS), retains 0 buffered plaintext bytes in `rx`, returns `true` only on `WouldBlock`, and discards any unread or waiting plaintext byte (including async frames) while marking the connection closed (on TLS, `tls.io.Stream.read` may still absorb zero-plaintext control or empty records and retain a partial ciphertext record internally before returning `WouldBlock`).
- **`FATAL` preservation:** if a flush (simple/extended query, pipelined, or `COPY IN`) fails with a write error, EOF, TLS truncation, or receive-buffer cap stall — or a startup flush fails with a write error or timeout — `Conn` is marked closed, performs one final bounded non-blocking drain on write errors (when not already at EOF or capacity), and returns `Error.Server(srv)` whenever a complete `ErrorResponse` is buffered in `rx`. On a TLS write failure, already-decrypted buffered server errors are still preserved, while still-encrypted peer errors cannot be drained because `tls.io.Stream` tears down on write error. `Conn.run_pipeline` also surfaces `FATAL` + EOF and deferred `Sync` `ErrorResponse` as `Error.Server`.
- **Transactions:** `Conn.tx` / `Conn.tx_with` require `Idle` on entry and `InTx` before `COMMIT` (rejecting failed blocks, direct `COMMIT`/`ROLLBACK` inside the body without sending a second `COMMIT`, and non-`"COMMIT"` tags), and `tx` / `tx_with` / `savepoint` mark `Conn` closed if cleanup rollback or release fails (or leaves `tx` non-`Idle` / `savepoint` `Failed`, including on normal `RELEASE SAVEPOINT`) while preserving the original caller error.
- **Bounded async queues:** `notices` and `notifications` are bounded `std.VecDeque` buffers (default `1024` each, configurable via `Config.max_queued_notices` and `Config.max_queued_notifications`). Each queue also has a cumulative `16 MiB` byte cap. When full, the oldest entry is evicted and `dropped_notices` / `dropped_notifications` is incremented so an undrained connection cannot grow without bound; oversized entries are dropped without evicting existing entries. `ParameterStatus` entries are also stored in a keyed `std.SecureMap` capped at `128` entries and `64 KiB` (`65_536` bytes) of total key plus value bytes, updating existing keys in place without counting against the entry limit when within the byte cap, and dropping excess or oversized entries (leaving any prior value for that key unchanged) while incrementing `dropped_params`.
- **Statement cache safety:** `stmt_id: u64` is strictly a lookup hash, not a collision-free identity; the cache mixes `stmt_id` with the call's parameter OIDs so distinct OID lists (such as a typed parameter vs `Param.null()`) occupy separate slots (up to `2^k` entries for `k` independently nullable typed parameters, bounded by `max_cached_stmts` LRU). Cache hits still require identical `sql` and parameter OIDs; hash collisions execute unnamed without touching the cached entry. Evictions issue `Close('S', name)` before reusing the slot (evictions take effect only once their `CloseComplete` arrives in both `exec`/`query` and `Pipeline`, so failed or aborted operations do not drop live entries). Statements are only cached once `ParseComplete` succeeds. Hits failing with `0A000` or `26000` invalidate the entry and queue a deferred `Close`. `DISCARD ALL` and `DEALLOCATE ALL` clear the cache and discard pending `Close`s immediately, whereas `DISCARD PLANS`, other `DEALLOCATE` statements, and `Conn.clear_stmt_cache` clear the cache and queue deferred `Close` frames for the next extended batch outside a failed transaction.
- **TLS negotiation (`Config.sslmode`):**
  - `SslMode.Disable` (`sslmode=disable`): plain TCP; never sends `SSLRequest`.
  - `SslMode.Prefer` (`sslmode=prefer`, default): sends the 8-byte `SSLRequest` (`80877103`) and reads 1 byte. Falls back to plain TCP on `'N'`; on `'S'`, upgrades via `pkg/tls/io` and fails the connection if the TLS handshake fails (no downgrade after `'S'`).
  - `SslMode.Require` (`sslmode=require`): requires `'S'` and TLS 1.3; fails with `Error.Tls` on `'N'`. Because `pkg/tls` has no unverified or CA-only mode, `Require` verifies both the certificate chain and server identity (DNS SNI/SAN or IP SAN) against `tls.TrustStore` (strictly stronger than libpq's unverified `require`).
  - `SslMode.VerifyFull` (`sslmode=verify-full`): requires `'S'`, full TLS 1.3 chain and hostname verification against `tls.TrustStore`, and additionally fails closed when `config.host` is an IP literal (requiring a DNS hostname).
  - `sslmode=verify-ca` is rejected by `Config.from_url` because `pkg/tls` always verifies server identity; use `verify-full`.
  - `Config.from_url` rejects `sslrootcert` (pass custom trust roots via `connect_with_roots(config, roots)`) and unsupported TLS/auth query parameters (`sslcert`, `sslkey`, `sslcrl`, `sslpassword`, `channel_binding`) with `Error.Config` rather than silently ignoring them or falling back to system roots.
  - Resolved DNS address attempts, `SSLRequest` write/reply, the subsequent TLS 1.3 handshake, and the startup/authentication handshake share a single monotonic `Config.connect_timeout_ms` deadline (`0` = no timeout). `connect` / `connect_with_stream` load `tls.TrustStore.system()` on demand only when the server replies `'S'`; `connect_with_roots` / `connect_with_stream_roots` accept an explicit `tls.TrustStore`. An empty `tls.TrustStore` is rejected on every TLS upgrade (`Prefer` after `'S'`, `Require`, and `VerifyFull`), whether loaded from system roots or passed explicitly.
  - `AuthenticationCleartextPassword` is only permitted over plain TCP when `sslmode` is explicitly `Disable`. After a `Prefer` `'N'` fallback, cleartext password authentication is refused with `Error.Auth` (while `AuthenticationOk` and `SCRAM-SHA-256` remain available); it is also refused over non-TLS whenever `sslmode` is `Require` or `VerifyFull`.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="pg-Bytea"><a class="ref-name" href="#pg-Bytea">pg.Bytea</a><a class="ref-of" href="#of-pg-Bytea">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L567" target="_blank" rel="noopener" title="pg.Bytea on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub struct pg.Bytea { bytes: std.Vec<u8> }
```

Owned PostgreSQL `bytea` byte buffer with hex-format (`\x...`) text encoding.

<div class="ref-members" id="of-pg-Bytea">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pg-Bytea-from_slice" data-of="pg.Bytea"><a class="ref-name" href="#pg-Bytea-from_slice">pg.Bytea.from_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L575" target="_blank" rel="noopener" title="pg.Bytea.from_slice on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Bytea.from_slice(data: [u8]) -> Bytea
```

Copies a byte slice into an owned `Bytea`.

<div class="ref-item" id="pg-Bytea-new" data-of="pg.Bytea"><a class="ref-name" href="#pg-Bytea-new">pg.Bytea.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L572" target="_blank" rel="noopener" title="pg.Bytea.new on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Bytea.new(move bytes: Vec<u8>) -> Bytea
```

Wraps an owned `Vec<u8>` as `Bytea`.

<div class="ref-item" id="pg-Bytea-parse" data-of="pg.Bytea"><a class="ref-name" href="#pg-Bytea-parse">pg.Bytea.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L578" target="_blank" rel="noopener" title="pg.Bytea.parse on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Bytea.parse(s: str) -> Bytea fails { Error }
```

Decodes a PostgreSQL text-format `bytea` literal (hex `\x...` or legacy octal/text format).

<div class="ref-item" id="pg-Bytea-to_param" data-of="pg.Bytea"><a class="ref-name" href="#pg-Bytea-to_param">pg.Bytea.to_param</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L586" target="_blank" rel="noopener" title="pg.Bytea.to_param on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Bytea.to_param(b: Bytea) -> Param
```

Encodes `b` as a text-format `Param` tagged with `pg.BYTEA`.

<div class="ref-item" id="pg-Bytea-to_text" data-of="pg.Bytea"><a class="ref-name" href="#pg-Bytea-to_text">pg.Bytea.to_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L583" target="_blank" rel="noopener" title="pg.Bytea.to_text on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Bytea.to_text(b: Bytea) -> str
```

Encodes `b` in PostgreSQL hex `bytea` format (`\x...`).

</div>

<div class="ref-item" id="pg-Config"><a class="ref-name" href="#pg-Config">pg.Config</a><a class="ref-of" href="#of-pg-Config">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/config.blood#L28" target="_blank" rel="noopener" title="pg.Config on GitHub">pkg/pg/config.blood ↗</a></div>

```blood sig
pub struct pg.Config { host: str, port: u16, user: str, password: str, database: str, sslmode: SslMode, application_name: str, options: str, connect_timeout_ms: u64, max_cached_stmts: u64, max_queued_notifications: u64, max_queued_notices: u64, max_pipeline_rx_bytes: u64, prepare: PrepareMode }
```

Parameters controlling a PostgreSQL client connection.
`std.Show` always redacts `password` as `"<REDACTED>"`.

- `options: str`: Session settings sent in `StartupMessage` under the `options` key (spelled like libpq's `options`, e.g. `"-c search_path=app -c statement_timeout=5000"`). Omitted when empty.
- `max_pipeline_rx_bytes: u64`: Maximum receive bytes buffered while interleaving reads during a flush (`Conn.simple_query`, extended `Conn.exec` / `Conn.query`, `Conn.run_pipeline`, or a `COPY IN` batch), and upper bound on `Conn.check_idle`'s byte budget (`min(65_536, max_pipeline_rx_bytes)`). `0` is a strict 0-byte cap: flushes buffer no bytes, and `Conn.check_idle` performs a single 1-byte non-blocking probe on plain TCP (up to one non-empty application-data record on TLS), retains 0 buffered plaintext bytes in `rx`, returns `true` only on `WouldBlock`, and discards any unread or waiting plaintext byte (including async frames) while marking the connection closed (see `Conn.check_idle` for internal TLS ciphertext buffering). Strictly enforced on plain TCP; on TLS, `tls.io.Stream.read` decrypts one record at a time (up to 16 KiB plaintext), so `rx` may transiently exceed this cap by up to one TLS record before failing closed.

<div class="ref-members" id="of-pg-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pg-Config-from_url" data-of="pg.Config"><a class="ref-name" href="#pg-Config-from_url">pg.Config.from_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/config.blood#L194" target="_blank" rel="noopener" title="pg.Config.from_url on GitHub">pkg/pg/config.blood ↗</a></div>

```blood sig
pub fn pg.Config.from_url(url: str) -> Config fails { Error }
```

Parses a `postgres://` or `postgresql://` connection URI into a validated `Config`.

Percent-decodes `user`, `password`, `database`, and query parameters (`sslmode`,
`application_name`, `options`, `connect_timeout`; preserving literal `+` per RFC 3986 / libpq
URI rules), strips brackets around IPv6 literals such as `[::1]`, defaults `port` to `5432`
and `database` to `user`, and rejects missing host/user, invalid ports, invalid percent
escapes, unknown `sslmode`, and control characters in startup fields.

</div>

<div class="ref-item" id="pg-Conn"><a class="ref-name" href="#pg-Conn">pg.Conn</a><a class="ref-of" href="#of-pg-Conn">30 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L287" target="_blank" rel="noopener" title="pg.Conn on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub linear struct pg.Conn
```

Live PostgreSQL v3.0 connection. Linear: callers must release it with `Conn.close`.

<div class="ref-members" id="of-pg-Conn">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pg-Conn-backend_pid" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-backend_pid">pg.Conn.backend_pid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L325" target="_blank" rel="noopener" title="pg.Conn.backend_pid on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.backend_pid(c: Conn) -> u32
```

Backend process ID reported by `BackendKeyData` (`0` if not received).

<div class="ref-item" id="pg-Conn-cached_stmt_count" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-cached_stmt_count">pg.Conn.cached_stmt_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L328" target="_blank" rel="noopener" title="pg.Conn.cached_stmt_count on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.cached_stmt_count(c: Conn) -> u64
```

Number of prepared statements currently retained in the connection cache.

<div class="ref-item" id="pg-Conn-check_idle" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-check_idle">pg.Conn.check_idle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L442" target="_blank" rel="noopener" title="pg.Conn.check_idle on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.check_idle(mut c: Conn) -> bool needs { std.sys.Net, tls.Tls }
```

Performs a bounded, best-effort non-blocking liveness check on an idle connection without
sending a query.

Processes immediately available async frames (`NoticeResponse`, `ParameterStatus`,
`NotificationResponse`) into the connection's bounded inbox until the socket reports
`WouldBlock`, up to 64 frames, 8 non-blocking reads, and
`min(65_536, Config.max_pipeline_rx_bytes)` bytes read or buffered (on TLS,
`tls.io.Stream.read` decrypts one record of up to 16 KiB plaintext at a time, so the byte
budget may be exceeded by up to one record before failing closed). When
`max_pipeline_rx_bytes == 0`, `check_idle` performs a single 1-byte non-blocking probe on
plain TCP (up to one non-empty application-data record on TLS), retains 0 buffered plaintext
bytes in `Conn`'s receive buffer, returns `true` only on `WouldBlock`, and discards any unread
or waiting plaintext byte (including async frames) while marking the connection closed. On TLS,
`tls.io.Stream.read` may still absorb zero-plaintext control or empty records and keep a partial
ciphertext record buffered internally before returning `WouldBlock`. Incomplete async frames within budget remain buffered in the
connection's receive buffer.

Returns `false` if the connection is already closed or not in `TxStatus.Idle`. Marks the
connection closed (`Conn.is_closed() == true`, so a subsequent `Conn.close()` skips sending
`Terminate` and TLS `close_notify`) and returns `false` on EOF/reset, read/decode errors,
malformed or oversized headers, any leading byte other than `'N'`, `'S'`, or `'A'` (including
incomplete `ErrorResponse` or stray `ReadyForQuery` frames), or exhausting the frame, read,
or byte budget before observing `WouldBlock`.

<div class="ref-item" id="pg-Conn-clear_stmt_cache" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-clear_stmt_cache">pg.Conn.clear_stmt_cache</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L341" target="_blank" rel="noopener" title="pg.Conn.clear_stmt_cache on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.clear_stmt_cache(mut c: Conn)
```

Clears all cached prepared statements and queues server-side `Close` frames
to be flushed on the next extended-query batch outside a failed transaction.

<div class="ref-item" id="pg-Conn-close" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-close">pg.Conn.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L656" target="_blank" rel="noopener" title="pg.Conn.close on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.close(move c: Conn) needs { std.sys.Net, std.sys.Poll, tls.Tls }
```

Sends `Terminate` (`'X'`) when the connection is still healthy and closes the transport.
On plain TCP, `Terminate` is a single best-effort non-blocking send (retrying only `EINTR`),
so it may be dropped or truncated without polling on `WouldBlock`, a short write, or a
`set_nonblocking` or send failure. On TLS, `Terminate` is likewise best-effort and
non-blocking: it stops without polling on backpressure or error, and closing then queues
`close_notify` after any unsent ciphertext tail (when the session is still alive) and attempts
one non-blocking drain before closing the socket.

<div class="ref-item" id="pg-Conn-copy_in" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-copy_in">pg.Conn.copy_in</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/copy.blood#L257" target="_blank" rel="noopener" title="pg.Conn.copy_in on GitHub">pkg/pg/copy.blood ↗</a></div>

```blood sig
pub fn pg.Conn.copy_in(mut c: Conn, sql: str, next_chunk: |mut Vec<u8>| -> bool from { next_chunk } fails E) -> u64 needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { Error, E }
```

Runs a streaming `COPY ... FROM STDIN` statement without buffering the whole payload.
Repeatedly clears `buf` and invokes `next_chunk(mut buf)`: return `true` to transmit `buf`
as `CopyData` (`'d'`), or `false` when all data has been produced (any bytes written before
returning `false` are ignored). Sends `CopyDone` (`'c'`) and drains to `ReadyForQuery` on
completion; if `next_chunk` fails, sends `CopyFail` (`'f'`), drains to `ReadyForQuery`, and
preserves the original error `E`.

<div class="ref-item" id="pg-Conn-copy_in_chunks" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-copy_in_chunks">pg.Conn.copy_in_chunks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/copy.blood#L291" target="_blank" rel="noopener" title="pg.Conn.copy_in_chunks on GitHub">pkg/pg/copy.blood ↗</a></div>

```blood sig
pub fn pg.Conn.copy_in_chunks(mut c: Conn, sql: str, chunks: [Vec<u8>]) -> u64 needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { Error }
```

Runs a `COPY ... FROM STDIN` statement by sending each slice in `chunks` as `CopyData`,
then `CopyDone`, returning the row count from `CommandComplete`.

<div class="ref-item" id="pg-Conn-copy_out" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-copy_out">pg.Conn.copy_out</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/copy.blood#L120" target="_blank" rel="noopener" title="pg.Conn.copy_out on GitHub">pkg/pg/copy.blood ↗</a></div>

```blood sig
pub fn pg.Conn.copy_out(mut c: Conn, sql: str, on_chunk: |[u8]| -> () from { on_chunk } fails E) -> u64 needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { Error, E }
```

Streams a `COPY ... TO STDOUT` statement, invoking `on_chunk` for each `CopyData` payload.
Returns the row count parsed from `CommandComplete` (`0` if absent). If `on_chunk` fails, the
remaining `COPY OUT` stream is drained to `ReadyForQuery` (or `c` is marked closed on I/O or
protocol error) before propagating the callback's error.

<div class="ref-item" id="pg-Conn-copy_out_chunks" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-copy_out_chunks">pg.Conn.copy_out_chunks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/copy.blood#L152" target="_blank" rel="noopener" title="pg.Conn.copy_out_chunks on GitHub">pkg/pg/copy.blood ↗</a></div>

```blood sig
pub fn pg.Conn.copy_out_chunks(mut c: Conn, sql: str) -> Vec<Vec<u8>> needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { Error }
```

Executes a `COPY ... TO STDOUT` statement and returns all `CopyData` chunks collected in memory.

<div class="ref-item" id="pg-Conn-drain_notices" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-drain_notices">pg.Conn.drain_notices</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L372" target="_blank" rel="noopener" title="pg.Conn.drain_notices on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.drain_notices(mut c: Conn) -> Vec<ServerError>
```

Returns and clears all queued `NoticeResponse` messages in FIFO order.

<div class="ref-item" id="pg-Conn-drain_notifications" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-drain_notifications">pg.Conn.drain_notifications</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L381" target="_blank" rel="noopener" title="pg.Conn.drain_notifications on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.drain_notifications(mut c: Conn) -> Vec<Notification>
```

Returns and clears all queued `NotificationResponse` messages in FIFO order.

<div class="ref-item" id="pg-Conn-dropped_notices" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-dropped_notices">pg.Conn.dropped_notices</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L331" target="_blank" rel="noopener" title="pg.Conn.dropped_notices on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.dropped_notices(c: Conn) -> u64
```

Number of `NoticeResponse` entries dropped because the queue count or byte limit was reached.

<div class="ref-item" id="pg-Conn-dropped_notifications" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-dropped_notifications">pg.Conn.dropped_notifications</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L334" target="_blank" rel="noopener" title="pg.Conn.dropped_notifications on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.dropped_notifications(c: Conn) -> u64
```

Number of `NotificationResponse` entries dropped because the queue count or byte limit was reached.

<div class="ref-item" id="pg-Conn-dropped_params" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-dropped_params">pg.Conn.dropped_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L337" target="_blank" rel="noopener" title="pg.Conn.dropped_params on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.dropped_params(c: Conn) -> u64
```

Number of `ParameterStatus` entries dropped because the server parameter count or byte limit was reached.

<div class="ref-item" id="pg-Conn-exec" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-exec">pg.Conn.exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L727" target="_blank" rel="noopener" title="pg.Conn.exec on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.exec(mut c: Conn, sql: str, params: [Param], stmt_id: u64, prepare: PrepareMode) -> i64 needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { Error }
```

Executes a parameterized statement via the extended query protocol and returns `rows_affected`.

`stmt_id` is treated strictly as a lookup hash when `prepare` is `PrepareMode.Auto` and
`stmt_id != 0`: the lookup key mixes `stmt_id` with parameter OIDs so distinct OID lists get
separate slots (bounded by `max_cached_stmts` LRU). Hits still require identical `sql` and
parameter OIDs, and hash collisions execute unnamed.

<div class="ref-item" id="pg-Conn-is_closed" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-is_closed">pg.Conn.is_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L314" target="_blank" rel="noopener" title="pg.Conn.is_closed on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.is_closed(c: Conn) -> bool
```

True once the connection hit an unrecoverable I/O or protocol framing failure.

<div class="ref-item" id="pg-Conn-is_tls" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-is_tls">pg.Conn.is_tls</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L317" target="_blank" rel="noopener" title="pg.Conn.is_tls on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.is_tls(c: Conn) -> bool
```

True when the connection was upgraded to TLS 1.3 via `SSLRequest`.

<div class="ref-item" id="pg-Conn-listen" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-listen">pg.Conn.listen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L390" target="_blank" rel="noopener" title="pg.Conn.listen on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.listen(mut c: Conn, channel: str) needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { Error }
```

Subscribes this session to `channel` via `LISTEN "channel"`.

<div class="ref-item" id="pg-Conn-notify" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-notify">pg.Conn.notify</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L407" target="_blank" rel="noopener" title="pg.Conn.notify on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.notify(mut c: Conn, channel: str, payload: str) needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { Error }
```

Sends a notification on `channel` with `payload` via `NOTIFY "channel", 'payload'`.

<div class="ref-item" id="pg-Conn-poll_notification" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-poll_notification">pg.Conn.poll_notification</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L509" target="_blank" rel="noopener" title="pg.Conn.poll_notification on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.poll_notification(mut c: Conn) -> Option<Notification> needs { std.sys.Net, tls.Tls } fails { Error }
```

Returns the next pending notification without blocking when no complete frame is available.
Drains any already-queued notification first; otherwise reads immediately available bytes from
the socket (non-blocking `recv` on plain TCP, `Stream.read` on TLS), buffering partial
frames in `rx` and recording interleaved `NoticeResponse` / `ParameterStatus` messages.

<div class="ref-item" id="pg-Conn-query" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-query">pg.Conn.query</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L738" target="_blank" rel="noopener" title="pg.Conn.query on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.query(mut c: Conn, sql: str, params: [Param], stmt_id: u64, prepare: PrepareMode) -> QueryResult needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { Error }
```

Executes a parameterized query via the extended query protocol and returns its `QueryResult`.

`stmt_id` is treated strictly as a lookup hash when `prepare` is `PrepareMode.Auto` and
`stmt_id != 0`: the lookup key mixes `stmt_id` with parameter OIDs so distinct OID lists get
separate slots (bounded by `max_cached_stmts` LRU). Hits still require identical `sql` and
parameter OIDs, and hash collisions execute unnamed.

<div class="ref-item" id="pg-Conn-run_pipeline" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-run_pipeline">pg.Conn.run_pipeline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/pipeline.blood#L442" target="_blank" rel="noopener" title="pg.Conn.run_pipeline on GitHub">pkg/pg/pipeline.blood ↗</a></div>

```blood sig
pub fn pg.Conn.run_pipeline(mut c: Conn, move p: Pipeline) -> Vec<PipelineResult> needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { Error }
```

Executes all operations in `p` in a single batch terminated by one `Sync` (`'S'`), interleaving
non-blocking reads into `rx` (bounded by `Config.max_pipeline_rx_bytes`) while writing to avoid
send/receive buffer deadlocks on large batches.

Drains any pending deferred `Close` frames first (unless currently in a failed transaction).
If an operation fails with `ErrorResponse` and the server returns `ReadyForQuery`, that slot
receives `PipelineResult.Error(srv)` and every subsequent slot receives `PipelineResult.Aborted`.
A `FATAL` followed by EOF (during pending closes, an op, or `Sync`) or a deferred `ErrorResponse`
at `Sync` fails `run_pipeline` with `Error.Server(srv)`.

<div class="ref-item" id="pg-Conn-savepoint" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-savepoint">pg.Conn.savepoint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/tx.blood#L158" target="_blank" rel="noopener" title="pg.Conn.savepoint on GitHub">pkg/pg/tx.blood ↗</a></div>

```blood sig
pub fn pg.Conn.savepoint<T>(mut c: Conn, name: str, body: |mut Conn| -> T from { body } fails E) -> T needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { Error, E }
```

Runs `body` inside a named `SAVEPOINT` (validated and quoted via `quote_ident`).
Releases the savepoint on normal return; on error issues `ROLLBACK TO SAVEPOINT` and (only if
that succeeds without leaving `Failed`) `RELEASE SAVEPOINT`, marking `c` closed if either
fails while preserving the original error `E`.

<div class="ref-item" id="pg-Conn-server_param" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-server_param">pg.Conn.server_param</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L320" target="_blank" rel="noopener" title="pg.Conn.server_param on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.server_param(c: Conn, name: str) -> Option<str>
```

Looks up a server runtime parameter received via `ParameterStatus` (such as `server_version`).

<div class="ref-item" id="pg-Conn-simple_query" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-simple_query">pg.Conn.simple_query</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L667" target="_blank" rel="noopener" title="pg.Conn.simple_query on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.simple_query(mut c: Conn, sql: str) -> Vec<QueryResult> needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { Error }
```

Executes one or more SQL statements via the simple query protocol (`'Q'`).
Always drains messages until `ReadyForQuery` so framing remains synchronized after errors.

<div class="ref-item" id="pg-Conn-tx" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-tx">pg.Conn.tx</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/tx.blood#L110" target="_blank" rel="noopener" title="pg.Conn.tx on GitHub">pkg/pg/tx.blood ↗</a></div>

```blood sig
pub fn pg.Conn.tx<T>(mut c: Conn, body: |mut Conn| -> T from { body } fails E) -> T needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { Error, E }
```

Runs `body` inside `BEGIN` ... `COMMIT`. Requires `Conn.tx_status()` to be `Idle` on entry.
Rejects false-success commits (such as a failed transaction block or a `COMMIT` whose
`CommandComplete` tag is not `"COMMIT"`). Automatically issues `ROLLBACK` on error or failed
commit, marking `c` closed if rollback fails or fails to restore `Idle`, while preserving the
original error `E`.

Inlines the guard directly rather than forwarding `body` to `tx_with`, so it stays
block-spliced (forwarding a closure parameter directly to a call opts an `@inline` fn out).

<div class="ref-item" id="pg-Conn-tx_status" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-tx_status">pg.Conn.tx_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L311" target="_blank" rel="noopener" title="pg.Conn.tx_status on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.tx_status(c: Conn) -> TxStatus
```

Current transaction status reported by the server's latest `ReadyForQuery`.

<div class="ref-item" id="pg-Conn-tx_with" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-tx_with">pg.Conn.tx_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/tx.blood#L133" target="_blank" rel="noopener" title="pg.Conn.tx_with on GitHub">pkg/pg/tx.blood ↗</a></div>

```blood sig
pub fn pg.Conn.tx_with<T>(mut c: Conn, options: TxOptions, body: |mut Conn| -> T from { body } fails E) -> T needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { Error, E }
```

Runs `body` inside a transaction started with `format_begin_sql(options)`. Requires
`Conn.tx_status()` to be `Idle` on entry. Verifies `COMMIT` actually committed; rolls back on
error (marking `c` closed if rollback fails or leaves the connection non-`Idle`) while
preserving the original error `E`.

<div class="ref-item" id="pg-Conn-unlisten" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-unlisten">pg.Conn.unlisten</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L396" target="_blank" rel="noopener" title="pg.Conn.unlisten on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.unlisten(mut c: Conn, channel: str) needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { Error }
```

Unsubscribes this session from `channel` via `UNLISTEN "channel"`.

<div class="ref-item" id="pg-Conn-unlisten_all" data-of="pg.Conn"><a class="ref-name" href="#pg-Conn-unlisten_all">pg.Conn.unlisten_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L402" target="_blank" rel="noopener" title="pg.Conn.unlisten_all on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Conn.unlisten_all(mut c: Conn) needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { Error }
```

Unsubscribes this session from all channels via `UNLISTEN *`.

</div>

<div class="ref-item" id="pg-CopyIn"><a class="ref-name" href="#pg-CopyIn">pg.CopyIn</a><a class="ref-of" href="#of-pg-CopyIn">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/copy.blood#L189" target="_blank" rel="noopener" title="pg.CopyIn on GitHub">pkg/pg/copy.blood ↗</a></div>

```blood sig
pub linear struct pg.CopyIn
```

Linear push-style handle for an active `COPY ... FROM STDIN` stream.
Owns `Conn` so callers cannot interleave queries mid-COPY; consume via `CopyIn.finish` or
`CopyIn.abort` to reclaim the `Conn`.

<div class="ref-members" id="of-pg-CopyIn">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pg-CopyIn-abort" data-of="pg.CopyIn"><a class="ref-name" href="#pg-CopyIn-abort">pg.CopyIn.abort</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/copy.blood#L240" target="_blank" rel="noopener" title="pg.CopyIn.abort on GitHub">pkg/pg/copy.blood ↗</a></div>

```blood sig
pub fn pg.CopyIn.abort(move w: CopyIn, reason: str) -> Conn needs { std.sys.Net, std.sys.Poll, tls.Tls }
```

Aborts `w` by sending `CopyFail` (`'f'`) (unless an I/O error already closed the connection)
and draining to `ReadyForQuery`, returning `Conn`.

<div class="ref-item" id="pg-CopyIn-finish" data-of="pg.CopyIn"><a class="ref-name" href="#pg-CopyIn-finish">pg.CopyIn.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/copy.blood#L225" target="_blank" rel="noopener" title="pg.CopyIn.finish on GitHub">pkg/pg/copy.blood ↗</a></div>

```blood sig
pub fn pg.CopyIn.finish(move w: CopyIn) -> (Conn, Result<u64, Error>) needs { std.sys.Net, std.sys.Poll, tls.Tls }
```

Finishes `w` by sending `CopyDone` (`'c'`) and draining to `ReadyForQuery`, returning `Conn`.

<div class="ref-item" id="pg-CopyIn-open" data-of="pg.CopyIn"><a class="ref-name" href="#pg-CopyIn-open">pg.CopyIn.open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/copy.blood#L201" target="_blank" rel="noopener" title="pg.CopyIn.open on GitHub">pkg/pg/copy.blood ↗</a></div>

```blood sig
pub fn pg.CopyIn.open(move c: Conn, sql: str) -> CopyInOpen needs { std.sys.Net, std.sys.Poll, tls.Tls }
```

Starts a `COPY ... FROM STDIN` session, taking ownership of `c` into a `CopyIn` handle.

<div class="ref-item" id="pg-CopyIn-write" data-of="pg.CopyIn"><a class="ref-name" href="#pg-CopyIn-write">pg.CopyIn.write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/copy.blood#L213" target="_blank" rel="noopener" title="pg.CopyIn.write on GitHub">pkg/pg/copy.blood ↗</a></div>

```blood sig
pub fn pg.CopyIn.write(mut w: CopyIn, data: [u8]) needs { std.sys.Net, std.sys.Poll, tls.Tls } fails { Error }
```

Writes `data` as one or more `CopyData` (`'d'`) frames to the active `COPY IN` stream.

</div>

<div class="ref-item" id="pg-Date"><a class="ref-name" href="#pg-Date">pg.Date</a><a class="ref-of" href="#of-pg-Date">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L158" target="_blank" rel="noopener" title="pg.Date on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub struct pg.Date { days: i32 }
```

PostgreSQL `date` represented as signed days since `1970-01-01`.

<div class="ref-members" id="of-pg-Date">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pg-Date-from_days" data-of="pg.Date"><a class="ref-name" href="#pg-Date-from_days">pg.Date.from_days</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L167" target="_blank" rel="noopener" title="pg.Date.from_days on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Date.from_days(days: i32) -> Date
```

Wraps a signed Unix epoch day count as `Date`.
Values outside calendar years `1..=9999` format via `Date.to_text` as ISO-style
`0000-MM-DD`, `-YYYY-MM-DD`, or `YYYYY-MM-DD` and do not round-trip through `Date.parse`;
`Date.to_param` formats years `<= 0` with PostgreSQL's no-year-zero ` BC` suffix and years
`>= 10000` without a leading sign.

<div class="ref-item" id="pg-Date-from_ymd" data-of="pg.Date"><a class="ref-name" href="#pg-Date-from_ymd">pg.Date.from_ymd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L173" target="_blank" rel="noopener" title="pg.Date.from_ymd on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Date.from_ymd(year: i32, month: u8, day: u8) -> Date fails { Error }
```

Builds a validated `Date` from `(year, month, day)` for calendar years `1..=9999`
(the strict 4-digit `YYYY-MM-DD` range accepted by `Date.parse`),
rejecting invalid months/days. Use `Date.from_days` for raw `i32` Unix epoch-day
offsets outside that range (those values do not round-trip through `Date.parse`).

<div class="ref-item" id="pg-Date-parse" data-of="pg.Date"><a class="ref-name" href="#pg-Date-parse">pg.Date.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L186" target="_blank" rel="noopener" title="pg.Date.parse on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Date.parse(s: str) -> Date fails { Error }
```

Parses a strict `YYYY-MM-DD` PostgreSQL date with calendar validation (including leap years).

<div class="ref-item" id="pg-Date-to_param" data-of="pg.Date"><a class="ref-name" href="#pg-Date-to_param">pg.Date.to_param</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L245" target="_blank" rel="noopener" title="pg.Date.to_param on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Date.to_param(d: Date) -> Param
```

Encodes `d` as a text-format `Param` tagged with `pg.DATE` (`YYYY-MM-DD`, with a ` BC`
suffix for astronomical years `<= 0`, no year zero).

<div class="ref-item" id="pg-Date-to_std" data-of="pg.Date"><a class="ref-name" href="#pg-Date-to_std">pg.Date.to_std</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L196" target="_blank" rel="noopener" title="pg.Date.to_std on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Date.to_std(d: Date) -> std.time.Date
```

Converts `d` to a `std.time.Date`.

<div class="ref-item" id="pg-Date-to_text" data-of="pg.Date"><a class="ref-name" href="#pg-Date-to_text">pg.Date.to_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L204" target="_blank" rel="noopener" title="pg.Date.to_text on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Date.to_text(d: Date) -> str
```

Formats `d` as ISO 8601 via `std.time.format_date` (`YYYY-MM-DD` for `1..=9999`;
`0000-MM-DD`, `-YYYY-MM-DD`, or `YYYYY-MM-DD` outside that range — values outside
`1..=9999` do not round-trip through `Date.parse`; use `Date.to_param` for PostgreSQL BC
wire formatting).

</div>

<div class="ref-item" id="pg-FieldDesc"><a class="ref-name" href="#pg-FieldDesc">pg.FieldDesc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L28" target="_blank" rel="noopener" title="pg.FieldDesc on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub struct pg.FieldDesc { name: str, table_oid: u32, col_attr: i16, type_oid: u32, type_size: i16, type_mod: i32, format: u16 }
```

Column metadata reported in `RowDescription` (`'T'`).

<div class="ref-item" id="pg-IntArray"><a class="ref-name" href="#pg-IntArray">pg.IntArray</a><a class="ref-of" href="#of-pg-IntArray">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L592" target="_blank" rel="noopener" title="pg.IntArray on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub struct pg.IntArray { items: std.Vec<i64> }
```

Non-nullable 1-D PostgreSQL `bigint[]` (`int8[]`) array wrapper.

<div class="ref-members" id="of-pg-IntArray">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pg-IntArray-new" data-of="pg.IntArray"><a class="ref-name" href="#pg-IntArray-new">pg.IntArray.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L597" target="_blank" rel="noopener" title="pg.IntArray.new on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.IntArray.new(move items: Vec<i64>) -> IntArray
```

Wraps `Vec<i64>` as `IntArray`.

<div class="ref-item" id="pg-IntArray-parse" data-of="pg.IntArray"><a class="ref-name" href="#pg-IntArray-parse">pg.IntArray.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L602" target="_blank" rel="noopener" title="pg.IntArray.parse on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.IntArray.parse(s: str) -> IntArray fails { Error }
```

Decodes a 1-D PostgreSQL integer array literal (`{1,-2,3}`), rejecting `NULL` and malformed
elements. Accepts optional explicit 1-D dimension bounds (`[lb:ub]=` or `[n]=`), validating
the element count and discarding the lower bound.

<div class="ref-item" id="pg-IntArray-to_param" data-of="pg.IntArray"><a class="ref-name" href="#pg-IntArray-to_param">pg.IntArray.to_param</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L610" target="_blank" rel="noopener" title="pg.IntArray.to_param on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.IntArray.to_param(a: IntArray) -> Param
```

Encodes `a` as a text-format `Param` tagged with `pg.INT8_ARRAY`.

<div class="ref-item" id="pg-IntArray-to_text" data-of="pg.IntArray"><a class="ref-name" href="#pg-IntArray-to_text">pg.IntArray.to_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L607" target="_blank" rel="noopener" title="pg.IntArray.to_text on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.IntArray.to_text(a: IntArray) -> str
```

Encodes `a` as a 1-D PostgreSQL integer array literal.

</div>

<div class="ref-item" id="pg-Jsonb"><a class="ref-name" href="#pg-Jsonb">pg.Jsonb</a><a class="ref-of" href="#of-pg-Jsonb">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L15" target="_blank" rel="noopener" title="pg.Jsonb on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub struct pg.Jsonb
```

Validated PostgreSQL `jsonb` value holding RFC 8259 JSON text (no raw NUL bytes or escaped `U+0000`).

<div class="ref-members" id="of-pg-Jsonb">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pg-Jsonb-from_binary" data-of="pg.Jsonb"><a class="ref-name" href="#pg-Jsonb-from_binary">pg.Jsonb.from_binary</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L53" target="_blank" rel="noopener" title="pg.Jsonb.from_binary on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Jsonb.from_binary(data: [u8]) -> Jsonb fails { Error }
```

Decodes a PostgreSQL binary-format `jsonb` payload (leading version byte `1` + UTF-8 JSON).

<div class="ref-item" id="pg-Jsonb-parse" data-of="pg.Jsonb"><a class="ref-name" href="#pg-Jsonb-parse">pg.Jsonb.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L47" target="_blank" rel="noopener" title="pg.Jsonb.parse on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Jsonb.parse(s: str) -> Jsonb fails { Error }
```

Validates RFC 8259 JSON syntax (rejecting trailing tokens, raw NUL bytes, and escaped `U+0000`) into `Jsonb`.

<div class="ref-item" id="pg-Jsonb-to_binary" data-of="pg.Jsonb"><a class="ref-name" href="#pg-Jsonb-to_binary">pg.Jsonb.to_binary</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L68" target="_blank" rel="noopener" title="pg.Jsonb.to_binary on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Jsonb.to_binary(j: Jsonb) -> Vec<u8>
```

Encodes `j` in PostgreSQL binary `jsonb` format (version byte `1` followed by UTF-8 JSON).

<div class="ref-item" id="pg-Jsonb-to_param" data-of="pg.Jsonb"><a class="ref-name" href="#pg-Jsonb-to_param">pg.Jsonb.to_param</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L76" target="_blank" rel="noopener" title="pg.Jsonb.to_param on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Jsonb.to_param(j: Jsonb) -> Param
```

Encodes `j` as a text-format `Param` tagged with `pg.JSONB`.

<div class="ref-item" id="pg-Jsonb-to_text" data-of="pg.Jsonb"><a class="ref-name" href="#pg-Jsonb-to_text">pg.Jsonb.to_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L65" target="_blank" rel="noopener" title="pg.Jsonb.to_text on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Jsonb.to_text(j: Jsonb) -> str
```

Returns the text-format JSON representation.

</div>

<div class="ref-item" id="pg-Notification"><a class="ref-name" href="#pg-Notification">pg.Notification</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L40" target="_blank" rel="noopener" title="pg.Notification on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub struct pg.Notification { pid: u32, channel: str, payload: str }
```

Asynchronous notification payload delivered by `NotificationResponse` (`'A'`).

<div class="ref-item" id="pg-Numeric"><a class="ref-name" href="#pg-Numeric">pg.Numeric</a><a class="ref-of" href="#of-pg-Numeric">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L456" target="_blank" rel="noopener" title="pg.Numeric on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub struct pg.Numeric
```

Exact PostgreSQL `numeric` value stored as a validated canonical decimal string
(no `f64` rounding; preserves fractional scale, normalizes sign, leading zeros, `NaN`, and `Infinity`).

<div class="ref-members" id="of-pg-Numeric">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pg-Numeric-is_infinite" data-of="pg.Numeric"><a class="ref-name" href="#pg-Numeric-is_infinite">pg.Numeric.is_infinite</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L551" target="_blank" rel="noopener" title="pg.Numeric.is_infinite on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Numeric.is_infinite(n: Numeric) -> bool
```

True when `n` is `Infinity` or `-Infinity`.

<div class="ref-item" id="pg-Numeric-is_nan" data-of="pg.Numeric"><a class="ref-name" href="#pg-Numeric-is_nan">pg.Numeric.is_nan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L548" target="_blank" rel="noopener" title="pg.Numeric.is_nan on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Numeric.is_nan(n: Numeric) -> bool
```

True when `n` is `NaN`.

<div class="ref-item" id="pg-Numeric-parse" data-of="pg.Numeric"><a class="ref-name" href="#pg-Numeric-parse">pg.Numeric.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L462" target="_blank" rel="noopener" title="pg.Numeric.parse on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Numeric.parse(s: str) -> Numeric fails { Error }
```

Parses and validates a PostgreSQL `numeric` literal (`[+-]?digits[.digits]`, `NaN`, `[+-]?Infinity`).
Rejects empty strings, whitespace, multiple dots, exponents, and non-digit characters.

<div class="ref-item" id="pg-Numeric-to_param" data-of="pg.Numeric"><a class="ref-name" href="#pg-Numeric-to_param">pg.Numeric.to_param</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L561" target="_blank" rel="noopener" title="pg.Numeric.to_param on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Numeric.to_param(n: Numeric) -> Param
```

Encodes `n` as a text-format `Param` tagged with `pg.NUMERIC`.

<div class="ref-item" id="pg-Numeric-to_text" data-of="pg.Numeric"><a class="ref-name" href="#pg-Numeric-to_text">pg.Numeric.to_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L554" target="_blank" rel="noopener" title="pg.Numeric.to_text on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Numeric.to_text(n: Numeric) -> str
```

Returns the canonical decimal string representation.

</div>

<div class="ref-item" id="pg-Param"><a class="ref-name" href="#pg-Param">pg.Param</a><a class="ref-of" href="#of-pg-Param">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L48" target="_blank" rel="noopener" title="pg.Param on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub struct pg.Param { oid: u32, binary: bool, bytes: std.Option<std.Vec<u8>> }
```

Bound parameter for extended-query calls (`Conn.exec` / `Conn.query`).

<div class="ref-members" id="of-pg-Param">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pg-Param-ext" data-of="pg.Param"><a class="ref-name" href="#pg-Param-ext">pg.Param.ext</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L21" target="_blank" rel="noopener" title="pg.Param.ext on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Param.ext(oid: u32, binary: bool, move bytes: Option<Vec<u8>>) -> Param
```

Constructs a `Param` with an explicit type OID, format flag, and raw payload bytes.

<div class="ref-item" id="pg-Param-null" data-of="pg.Param"><a class="ref-name" href="#pg-Param-null">pg.Param.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L16" target="_blank" rel="noopener" title="pg.Param.null on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Param.null() -> Param
```

Constructs a `NULL` `Param` with `UNSPECIFIED` OID.

<div class="ref-item" id="pg-Param-text" data-of="pg.Param"><a class="ref-name" href="#pg-Param-text">pg.Param.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L11" target="_blank" rel="noopener" title="pg.Param.text on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.Param.text(s: str) -> Param
```

Constructs a text-encoded `Param` with `UNSPECIFIED` OID.

<div class="ref-item" id="pg-Param-uuid" data-of="pg.Param"><a class="ref-name" href="#pg-Param-uuid">pg.Param.uuid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L109" target="_blank" rel="noopener" title="pg.Param.uuid on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Param.uuid(u: std.Uuid) -> Param
```

Encodes `u` as a text-format `Param` tagged with `pg.UUID`.

</div>

<div class="ref-item" id="pg-Pipeline"><a class="ref-name" href="#pg-Pipeline">pg.Pipeline</a><a class="ref-of" href="#of-pg-Pipeline">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/pipeline.blood#L16" target="_blank" rel="noopener" title="pg.Pipeline on GitHub">pkg/pg/pipeline.blood ↗</a></div>

```blood sig
pub linear struct pg.Pipeline
```

Linear batch of extended-protocol operations executed in one network round-trip.
Consume via `Conn.run_pipeline` or drop via `Pipeline.discard`.

<div class="ref-members" id="of-pg-Pipeline">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pg-Pipeline-add_exec" data-of="pg.Pipeline"><a class="ref-name" href="#pg-Pipeline-add_exec">pg.Pipeline.add_exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/pipeline.blood#L39" target="_blank" rel="noopener" title="pg.Pipeline.add_exec on GitHub">pkg/pg/pipeline.blood ↗</a></div>

```blood sig
pub fn pg.Pipeline.add_exec(mut p: Pipeline, sql: str, move params: Vec<Param>)
```

Appends an unnamed statement execution (`stmt_id = 0`, `PrepareMode.None`).

<div class="ref-item" id="pg-Pipeline-add_exec_stmt" data-of="pg.Pipeline"><a class="ref-name" href="#pg-Pipeline-add_exec_stmt">pg.Pipeline.add_exec_stmt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/pipeline.blood#L49" target="_blank" rel="noopener" title="pg.Pipeline.add_exec_stmt on GitHub">pkg/pg/pipeline.blood ↗</a></div>

```blood sig
pub fn pg.Pipeline.add_exec_stmt(mut p: Pipeline, sql: str, move params: Vec<Param>, stmt_id: u64, prepare: PrepareMode)
```

Appends a statement execution participating in `Conn`'s prepared-statement cache.

<div class="ref-item" id="pg-Pipeline-add_query" data-of="pg.Pipeline"><a class="ref-name" href="#pg-Pipeline-add_query">pg.Pipeline.add_query</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/pipeline.blood#L44" target="_blank" rel="noopener" title="pg.Pipeline.add_query on GitHub">pkg/pg/pipeline.blood ↗</a></div>

```blood sig
pub fn pg.Pipeline.add_query(mut p: Pipeline, sql: str, move params: Vec<Param>)
```

Appends an unnamed query (`stmt_id = 0`, `PrepareMode.None`).

<div class="ref-item" id="pg-Pipeline-add_query_stmt" data-of="pg.Pipeline"><a class="ref-name" href="#pg-Pipeline-add_query_stmt">pg.Pipeline.add_query_stmt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/pipeline.blood#L54" target="_blank" rel="noopener" title="pg.Pipeline.add_query_stmt on GitHub">pkg/pg/pipeline.blood ↗</a></div>

```blood sig
pub fn pg.Pipeline.add_query_stmt(mut p: Pipeline, sql: str, move params: Vec<Param>, stmt_id: u64, prepare: PrepareMode)
```

Appends a query participating in `Conn`'s prepared-statement cache.

<div class="ref-item" id="pg-Pipeline-discard" data-of="pg.Pipeline"><a class="ref-name" href="#pg-Pipeline-discard">pg.Pipeline.discard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/pipeline.blood#L64" target="_blank" rel="noopener" title="pg.Pipeline.discard on GitHub">pkg/pg/pipeline.blood ↗</a></div>

```blood sig
pub fn pg.Pipeline.discard(move p: Pipeline)
```

Discards an unexecuted `Pipeline` without touching any connection.

<div class="ref-item" id="pg-Pipeline-is_empty" data-of="pg.Pipeline"><a class="ref-name" href="#pg-Pipeline-is_empty">pg.Pipeline.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/pipeline.blood#L36" target="_blank" rel="noopener" title="pg.Pipeline.is_empty on GitHub">pkg/pg/pipeline.blood ↗</a></div>

```blood sig
pub fn pg.Pipeline.is_empty(p: Pipeline) -> bool
```

True when `p` contains no queued operations.

<div class="ref-item" id="pg-Pipeline-len" data-of="pg.Pipeline"><a class="ref-name" href="#pg-Pipeline-len">pg.Pipeline.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/pipeline.blood#L33" target="_blank" rel="noopener" title="pg.Pipeline.len on GitHub">pkg/pg/pipeline.blood ↗</a></div>

```blood sig
pub fn pg.Pipeline.len(p: Pipeline) -> u64
```

Number of queued operations in `p`.

<div class="ref-item" id="pg-Pipeline-new" data-of="pg.Pipeline"><a class="ref-name" href="#pg-Pipeline-new">pg.Pipeline.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/pipeline.blood#L30" target="_blank" rel="noopener" title="pg.Pipeline.new on GitHub">pkg/pg/pipeline.blood ↗</a></div>

```blood sig
pub fn pg.Pipeline.new() -> Pipeline
```

Creates an empty `Pipeline`.

</div>

<div class="ref-item" id="pg-QueryResult"><a class="ref-name" href="#pg-QueryResult">pg.QueryResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L27" target="_blank" rel="noopener" title="pg.QueryResult on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub struct pg.QueryResult { fields: std.Vec<FieldDesc>, rows: std.Vec<std.Vec<std.Option<std.Vec<u8>>>>, rows_affected: i64, command_tag: str }
```

Single result set returned by `Conn.simple_query`, `Conn.query`, or `PipelineResult.Query`.

<div class="ref-item" id="pg-ScramClient"><a class="ref-name" href="#pg-ScramClient">pg.ScramClient</a><a class="ref-of" href="#of-pg-ScramClient">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/scram.blood#L86" target="_blank" rel="noopener" title="pg.ScramClient on GitHub">pkg/pg/scram.blood ↗</a></div>

```blood sig
pub struct pg.ScramClient
```

Stateful client handshake for `SCRAM-SHA-256` (RFC 5802 / RFC 7677).
Usernames and passwords are sent and hashed as UTF-8 bytes without RFC 4013 SASLprep (NFKC) normalization until `std` provides NFKC.

<div class="ref-members" id="of-pg-ScramClient">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pg-ScramClient-client_first" data-of="pg.ScramClient"><a class="ref-name" href="#pg-ScramClient-client_first">pg.ScramClient.client_first</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/scram.blood#L95" target="_blank" rel="noopener" title="pg.ScramClient.client_first on GitHub">pkg/pg/scram.blood ↗</a></div>

```blood sig
pub fn pg.ScramClient.client_first(nonce: str) -> (ScramClient, str) fails { Error }
```

Begins a `SCRAM-SHA-256` exchange with an empty SASL authorization/username (`n,,n=,r=<nonce>`),
matching PostgreSQL's convention of using the `StartupMessage` user instead.

<div class="ref-item" id="pg-ScramClient-client_first_with_user" data-of="pg.ScramClient"><a class="ref-name" href="#pg-ScramClient-client_first_with_user">pg.ScramClient.client_first_with_user</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/scram.blood#L100" target="_blank" rel="noopener" title="pg.ScramClient.client_first_with_user on GitHub">pkg/pg/scram.blood ↗</a></div>

```blood sig
pub fn pg.ScramClient.client_first_with_user(user: str, nonce: str) -> (ScramClient, str) fails { Error }
```

Begins a `SCRAM-SHA-256` exchange with an explicit SASL username (`n,,n=<escaped>,r=<nonce>`).

<div class="ref-item" id="pg-ScramClient-handle_server_first" data-of="pg.ScramClient"><a class="ref-name" href="#pg-ScramClient-handle_server_first">pg.ScramClient.handle_server_first</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/scram.blood#L133" target="_blank" rel="noopener" title="pg.ScramClient.handle_server_first on GitHub">pkg/pg/scram.blood ↗</a></div>

```blood sig
pub fn pg.ScramClient.handle_server_first(mut sc: ScramClient, password: str, msg: str) -> str needs { crypto.Crypto } fails { Error }
```

Processes a `server-first-message` (`r=...,s=...,i=...`), verifies that the server nonce
strictly extends `client_nonce`, validates the base64 salt and iteration count, stores the
expected `ServerSignature`, and returns the `client-final-message`.

<div class="ref-item" id="pg-ScramClient-verify_server_final" data-of="pg.ScramClient"><a class="ref-name" href="#pg-ScramClient-verify_server_final">pg.ScramClient.verify_server_final</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/scram.blood#L219" target="_blank" rel="noopener" title="pg.ScramClient.verify_server_final on GitHub">pkg/pg/scram.blood ↗</a></div>

```blood sig
pub fn pg.ScramClient.verify_server_final(mut sc: ScramClient, msg: str) fails { Error }
```

Verifies a `server-final-message` (`v=<base64>`) against the expected `ServerSignature`
using constant-time comparison (`std.crypto.ct_eq`).

</div>

<div class="ref-item" id="pg-ServerError"><a class="ref-name" href="#pg-ServerError">pg.ServerError</a><a class="ref-of" href="#of-pg-ServerError">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/error.blood#L6" target="_blank" rel="noopener" title="pg.ServerError on GitHub">pkg/pg/error.blood ↗</a></div>

```blood sig
pub struct pg.ServerError { severity: str, code: str, message: str, detail: str, hint: str, position: u32, schema: str, table: str, column: str, constraint: str }
```

Fields decoded from a PostgreSQL `ErrorResponse` (`'E'`) or `NoticeResponse` (`'N'`).

<div class="ref-members" id="of-pg-ServerError">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pg-ServerError-is_check" data-of="pg.ServerError"><a class="ref-name" href="#pg-ServerError-is_check">pg.ServerError.is_check</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/error.blood#L29" target="_blank" rel="noopener" title="pg.ServerError.is_check on GitHub">pkg/pg/error.blood ↗</a></div>

```blood sig
pub fn pg.ServerError.is_check(e: ServerError) -> bool
```

True when the SQLSTATE is `23514` (`check_violation`).

<div class="ref-item" id="pg-ServerError-is_deadlock" data-of="pg.ServerError"><a class="ref-name" href="#pg-ServerError-is_deadlock">pg.ServerError.is_deadlock</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/error.blood#L35" target="_blank" rel="noopener" title="pg.ServerError.is_deadlock on GitHub">pkg/pg/error.blood ↗</a></div>

```blood sig
pub fn pg.ServerError.is_deadlock(e: ServerError) -> bool
```

True when the SQLSTATE is `40P01` (`deadlock_detected`).

<div class="ref-item" id="pg-ServerError-is_foreign_key" data-of="pg.ServerError"><a class="ref-name" href="#pg-ServerError-is_foreign_key">pg.ServerError.is_foreign_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/error.blood#L23" target="_blank" rel="noopener" title="pg.ServerError.is_foreign_key on GitHub">pkg/pg/error.blood ↗</a></div>

```blood sig
pub fn pg.ServerError.is_foreign_key(e: ServerError) -> bool
```

True when the SQLSTATE is `23503` (`foreign_key_violation`).

<div class="ref-item" id="pg-ServerError-is_invalid_password" data-of="pg.ServerError"><a class="ref-name" href="#pg-ServerError-is_invalid_password">pg.ServerError.is_invalid_password</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/error.blood#L38" target="_blank" rel="noopener" title="pg.ServerError.is_invalid_password on GitHub">pkg/pg/error.blood ↗</a></div>

```blood sig
pub fn pg.ServerError.is_invalid_password(e: ServerError) -> bool
```

True when the SQLSTATE is `28P01` (`invalid_password`).

<div class="ref-item" id="pg-ServerError-is_not_null" data-of="pg.ServerError"><a class="ref-name" href="#pg-ServerError-is_not_null">pg.ServerError.is_not_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/error.blood#L26" target="_blank" rel="noopener" title="pg.ServerError.is_not_null on GitHub">pkg/pg/error.blood ↗</a></div>

```blood sig
pub fn pg.ServerError.is_not_null(e: ServerError) -> bool
```

True when the SQLSTATE is `23502` (`not_null_violation`).

<div class="ref-item" id="pg-ServerError-is_serialization_failure" data-of="pg.ServerError"><a class="ref-name" href="#pg-ServerError-is_serialization_failure">pg.ServerError.is_serialization_failure</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/error.blood#L32" target="_blank" rel="noopener" title="pg.ServerError.is_serialization_failure on GitHub">pkg/pg/error.blood ↗</a></div>

```blood sig
pub fn pg.ServerError.is_serialization_failure(e: ServerError) -> bool
```

True when the SQLSTATE is `40001` (`serialization_failure`).

<div class="ref-item" id="pg-ServerError-is_unique" data-of="pg.ServerError"><a class="ref-name" href="#pg-ServerError-is_unique">pg.ServerError.is_unique</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/error.blood#L20" target="_blank" rel="noopener" title="pg.ServerError.is_unique on GitHub">pkg/pg/error.blood ↗</a></div>

```blood sig
pub fn pg.ServerError.is_unique(e: ServerError) -> bool
```

True when the SQLSTATE is `23505` (`unique_violation`).

</div>

<div class="ref-item" id="pg-StartupParams"><a class="ref-name" href="#pg-StartupParams">pg.StartupParams</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L196" target="_blank" rel="noopener" title="pg.StartupParams on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub struct pg.StartupParams { user: str, database: str, application_name: str, options: str }
```

Parameters encoded into a PostgreSQL v3.0 `StartupMessage`.
Empty `database`, `application_name`, and `options` fields are omitted from the wire frame.

<div class="ref-item" id="pg-TcpTransport"><a class="ref-name" href="#pg-TcpTransport">pg.TcpTransport</a><a class="ref-of" href="#of-pg-TcpTransport">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/transport.blood#L14" target="_blank" rel="noopener" title="pg.TcpTransport on GitHub">pkg/pg/transport.blood ↗</a></div>

```blood sig
pub linear struct pg.TcpTransport
```

Linear wrapper around an open TCP socket descriptor.

<div class="ref-members" id="of-pg-TcpTransport">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pg-TcpTransport-close" data-of="pg.TcpTransport"><a class="ref-name" href="#pg-TcpTransport-close">pg.TcpTransport.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/transport.blood#L100" target="_blank" rel="noopener" title="pg.TcpTransport.close on GitHub">pkg/pg/transport.blood ↗</a></div>

```blood sig
pub fn pg.TcpTransport.close(move t: TcpTransport) needs { std.sys.Net }
```

Closes the underlying socket descriptor, suppressing close-time errors.

<div class="ref-item" id="pg-TcpTransport-new" data-of="pg.TcpTransport"><a class="ref-name" href="#pg-TcpTransport-new">pg.TcpTransport.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/transport.blood#L19" target="_blank" rel="noopener" title="pg.TcpTransport.new on GitHub">pkg/pg/transport.blood ↗</a></div>

```blood sig
pub fn pg.TcpTransport.new(move fd: std.os.Fd) -> TcpTransport
```

Wraps an already-connected `std.os.Fd` as a `TcpTransport`.

<div class="ref-item" id="pg-TcpTransport-read_some" data-of="pg.TcpTransport"><a class="ref-name" href="#pg-TcpTransport-read_some">pg.TcpTransport.read_some</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/transport.blood#L81" target="_blank" rel="noopener" title="pg.TcpTransport.read_some on GitHub">pkg/pg/transport.blood ↗</a></div>

```blood sig
pub fn pg.TcpTransport.read_some(t: TcpTransport, mut dst: std.bytes.Bytes, max_bytes: u64) -> u64 needs { std.sys.Net } fails { Error }
```

Reads up to `max_bytes` from the socket onto the end of `dst`, retrying `EINTR`.
Returns `0` on clean peer EOF.

<div class="ref-item" id="pg-TcpTransport-write_all" data-of="pg.TcpTransport"><a class="ref-name" href="#pg-TcpTransport-write_all">pg.TcpTransport.write_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/transport.blood#L70" target="_blank" rel="noopener" title="pg.TcpTransport.write_all on GitHub">pkg/pg/transport.blood ↗</a></div>

```blood sig
pub fn pg.TcpTransport.write_all(t: TcpTransport, data: [u8]) needs { std.sys.Net } fails { Error }
```

Writes every byte of `data` to the socket (`std.sys.Net.send` retries `EINTR` internally).

</div>

<div class="ref-item" id="pg-TextArray"><a class="ref-name" href="#pg-TextArray">pg.TextArray</a><a class="ref-of" href="#of-pg-TextArray">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L616" target="_blank" rel="noopener" title="pg.TextArray on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub struct pg.TextArray { items: std.Vec<str> }
```

Non-nullable 1-D PostgreSQL `text[]` array wrapper (reusing `codec.blood` quoting/parsing).

<div class="ref-members" id="of-pg-TextArray">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pg-TextArray-new" data-of="pg.TextArray"><a class="ref-name" href="#pg-TextArray-new">pg.TextArray.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L621" target="_blank" rel="noopener" title="pg.TextArray.new on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.TextArray.new(move items: Vec<str>) -> TextArray
```

Wraps `Vec<str>` as `TextArray`.

<div class="ref-item" id="pg-TextArray-parse" data-of="pg.TextArray"><a class="ref-name" href="#pg-TextArray-parse">pg.TextArray.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L627" target="_blank" rel="noopener" title="pg.TextArray.parse on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.TextArray.parse(s: str) -> TextArray fails { Error }
```

Decodes a 1-D PostgreSQL `text[]` literal, rejecting unquoted `NULL` elements while preserving
quoted `"NULL"` and escaped commas/braces/quotes/backslashes. Accepts optional explicit 1-D
dimension bounds (`[lb:ub]=` or `[n]=`), validating the element count and discarding the lower
bound.

<div class="ref-item" id="pg-TextArray-to_param" data-of="pg.TextArray"><a class="ref-name" href="#pg-TextArray-to_param">pg.TextArray.to_param</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L645" target="_blank" rel="noopener" title="pg.TextArray.to_param on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.TextArray.to_param(a: TextArray) -> Param
```

Encodes `a` as a text-format `Param` tagged with `pg.TEXT_ARRAY`.

<div class="ref-item" id="pg-TextArray-to_text" data-of="pg.TextArray"><a class="ref-name" href="#pg-TextArray-to_text">pg.TextArray.to_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L640" target="_blank" rel="noopener" title="pg.TextArray.to_text on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.TextArray.to_text(a: TextArray) -> str
```

Encodes `a` as a 1-D PostgreSQL `text[]` literal, quoting `NULL`, empty strings, and delimiters.

</div>

<div class="ref-item" id="pg-Timestamptz"><a class="ref-name" href="#pg-Timestamptz">pg.Timestamptz</a><a class="ref-of" href="#of-pg-Timestamptz">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L256" target="_blank" rel="noopener" title="pg.Timestamptz on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub struct pg.Timestamptz { micros: i64 }
```

PostgreSQL `timestamptz` stored as microseconds since `1970-01-01T00:00:00Z`.

<div class="ref-members" id="of-pg-Timestamptz">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pg-Timestamptz-from_micros" data-of="pg.Timestamptz"><a class="ref-name" href="#pg-Timestamptz-from_micros">pg.Timestamptz.from_micros</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L261" target="_blank" rel="noopener" title="pg.Timestamptz.from_micros on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Timestamptz.from_micros(micros: i64) -> Timestamptz
```

Wraps a signed Unix epoch microsecond count as `Timestamptz`.

<div class="ref-item" id="pg-Timestamptz-from_timestamp" data-of="pg.Timestamptz"><a class="ref-name" href="#pg-Timestamptz-from_timestamp">pg.Timestamptz.from_timestamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L265" target="_blank" rel="noopener" title="pg.Timestamptz.from_timestamp on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Timestamptz.from_timestamp(ts: std.time.Timestamp) -> Timestamptz
```

Converts a `std.time.Timestamp` (nanoseconds) into `Timestamptz` using floor division toward
negative infinity so sub-microsecond timestamps truncate consistently.

<div class="ref-item" id="pg-Timestamptz-parse" data-of="pg.Timestamptz"><a class="ref-name" href="#pg-Timestamptz-parse">pg.Timestamptz.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L281" target="_blank" rel="noopener" title="pg.Timestamptz.parse on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Timestamptz.parse(s: str) -> Timestamptz fails { Error }
```

Parses RFC 3339 or PostgreSQL text-format `timestamptz` (`YYYY-MM-DD[ Tt]HH:MM:SS[.frac](Z|±HH[:MM[:SS]])`).
Requires an explicit timezone suffix and rejects malformed dates, times, overflow, or a
converted UTC year outside `0001..=9999`.

<div class="ref-item" id="pg-Timestamptz-push_text" data-of="pg.Timestamptz"><a class="ref-name" href="#pg-Timestamptz-push_text">pg.Timestamptz.push_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L414" target="_blank" rel="noopener" title="pg.Timestamptz.push_text on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Timestamptz.push_text(t: Timestamptz, mut out: str)
```

Appends `t` formatted as RFC 3339 UTC (`YYYY-MM-DDTHH:MM:SS[.frac]Z`, trimming trailing zeros).

<div class="ref-item" id="pg-Timestamptz-to_param" data-of="pg.Timestamptz"><a class="ref-name" href="#pg-Timestamptz-to_param">pg.Timestamptz.to_param</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L437" target="_blank" rel="noopener" title="pg.Timestamptz.to_param on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Timestamptz.to_param(t: Timestamptz) -> Param
```

Encodes `t` as a text-format `Param` tagged with `pg.TIMESTAMPTZ`
(`YYYY-MM-DDTHH:MM:SS[.frac]Z`, or `YYYY-MM-DD HH:MM:SS[.frac]+00 BC` for astronomical years `<= 0`).

<div class="ref-item" id="pg-Timestamptz-to_text" data-of="pg.Timestamptz"><a class="ref-name" href="#pg-Timestamptz-to_text">pg.Timestamptz.to_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L425" target="_blank" rel="noopener" title="pg.Timestamptz.to_text on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Timestamptz.to_text(t: Timestamptz) -> str
```

Formats `t` as RFC 3339 UTC (`YYYY-MM-DDTHH:MM:SS[.frac]Z`).

<div class="ref-item" id="pg-Timestamptz-to_timestamp" data-of="pg.Timestamptz"><a class="ref-name" href="#pg-Timestamptz-to_timestamp">pg.Timestamptz.to_timestamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L271" target="_blank" rel="noopener" title="pg.Timestamptz.to_timestamp on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.Timestamptz.to_timestamp(t: Timestamptz) -> std.time.Timestamp fails { Error }
```

Converts `t` into a `std.time.Timestamp` (nanoseconds), failing if out of `i64` ns range
(roughly years 1677..2262).

</div>

<div class="ref-item" id="pg-TxOptions"><a class="ref-name" href="#pg-TxOptions">pg.TxOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/tx.blood#L15" target="_blank" rel="noopener" title="pg.TxOptions on GitHub">pkg/pg/tx.blood ↗</a></div>

```blood sig
pub struct pg.TxOptions { isolation: Isolation, read_only: bool, deferrable: bool }
```

Options controlling `Conn.tx_with` (`BEGIN ISOLATION LEVEL ...`).


## Enums

<div class="ref-item" id="pg-BackendMsg"><a class="ref-name" href="#pg-BackendMsg">pg.BackendMsg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L56" target="_blank" rel="noopener" title="pg.BackendMsg on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub enum pg.BackendMsg { AuthOk, AuthCleartext, AuthMd5 { salt: [u8; 4] }, AuthSasl { mechanisms: std.Vec<str> }, AuthSaslContinue { data: std.Vec<u8> }, AuthSaslFinal { data: std.Vec<u8> }, AuthUnknown (u32), ParameterStatus { name: str, value: str }, BackendKeyData { pid: u32, secret_key: u32 }, ReadyForQuery { status: TxStatus }, RowDescription { fields: std.Vec<FieldDesc> }, DataRow { values: std.Vec<std.Option<std.Vec<u8>>> }, CommandComplete { tag: str }, EmptyQueryResponse, ParseComplete, BindComplete, NoData, CloseComplete, PortalSuspended, ErrorResponse (ServerError), NoticeResponse (ServerError), NotificationResponse { pid: u32, channel: str, payload: str }, CopyInResponse { format: u8, col_formats: std.Vec<u16> }, CopyOutResponse { format: u8, col_formats: std.Vec<u16> }, CopyData { data: std.Vec<u8> }, CopyDone, Unknown { tag: u8 } }
```

Decoded PostgreSQL v3.0 backend message.

<div class="ref-item" id="pg-CopyInOpen"><a class="ref-name" href="#pg-CopyInOpen">pg.CopyInOpen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/copy.blood#L195" target="_blank" rel="noopener" title="pg.CopyInOpen on GitHub">pkg/pg/copy.blood ↗</a></div>

```blood sig
pub enum pg.CopyInOpen { Opened { writer: CopyIn }, Failed { conn: Conn, error: Error } }
```

Outcome of `CopyIn.open`, always returning the linear `Conn` on error.

<div class="ref-item" id="pg-Error"><a class="ref-name" href="#pg-Error">pg.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/error.blood#L42" target="_blank" rel="noopener" title="pg.Error on GitHub">pkg/pg/error.blood ↗</a></div>

```blood sig
pub enum pg.Error { Config (str), Io (str), Protocol (str), Auth (str), Tls (str), Server (ServerError), Codec (str), Closed, Unsupported (str) }
```

Uniform error type returned by `pkg/pg` operations.

<div class="ref-item" id="pg-Isolation"><a class="ref-name" href="#pg-Isolation">pg.Isolation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/tx.blood#L6" target="_blank" rel="noopener" title="pg.Isolation on GitHub">pkg/pg/tx.blood ↗</a></div>

```blood sig
pub enum pg.Isolation { ReadUncommitted, ReadCommitted, RepeatableRead, Serializable }
```

PostgreSQL transaction isolation level.

<div class="ref-item" id="pg-PipelineResult"><a class="ref-name" href="#pg-PipelineResult">pg.PipelineResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/pipeline.blood#L22" target="_blank" rel="noopener" title="pg.PipelineResult on GitHub">pkg/pg/pipeline.blood ↗</a></div>

```blood sig
pub enum pg.PipelineResult { Exec { rows_affected: i64 }, Query (QueryResult), Error (ServerError), Aborted }
```

Per-operation outcome returned by `Conn.run_pipeline` in submission order.

<div class="ref-item" id="pg-PrepareMode"><a class="ref-name" href="#pg-PrepareMode">pg.PrepareMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/config.blood#L21" target="_blank" rel="noopener" title="pg.PrepareMode on GitHub">pkg/pg/config.blood ↗</a></div>

```blood sig
pub enum pg.PrepareMode { Auto, None }
```

Prepared-statement caching policy for extended-query calls.

<div class="ref-item" id="pg-Range"><a class="ref-name" href="#pg-Range">pg.Range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L651" target="_blank" rel="noopener" title="pg.Range on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub enum pg.Range<T> { Empty, Bounded { lower: std.Bound<T>, upper: std.Bound<T> } }
```

PostgreSQL range value (`empty` or `[lower,upper)`).

<div class="ref-item" id="pg-SslMode"><a class="ref-name" href="#pg-SslMode">pg.SslMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/config.blood#L12" target="_blank" rel="noopener" title="pg.SslMode on GitHub">pkg/pg/config.blood ↗</a></div>

```blood sig
pub enum pg.SslMode { Disable, Prefer, Require, VerifyFull }
```

TLS negotiation policy for opening a PostgreSQL connection.

`Require` and `VerifyFull` both verify the server certificate chain and identity against
`tls.TrustStore` via `pkg/tls/io` (because `pkg/tls` has no unverified or CA-only mode);
`Prefer` upgrades the same way when the server replies `'S'`. Every TLS upgrade rejects an
empty trust store, and `VerifyFull` additionally fails closed on IP-literal hosts (requiring
a DNS hostname).

<div class="ref-item" id="pg-TxStatus"><a class="ref-name" href="#pg-TxStatus">pg.TxStatus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L20" target="_blank" rel="noopener" title="pg.TxStatus on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub enum pg.TxStatus { Idle, InTx, Failed }
```

Backend transaction status reported in `ReadyForQuery` (`'Z'`).


## Functions

<div class="ref-item" id="pg-connect"><a class="ref-name" href="#pg-connect">pg.connect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L556" target="_blank" rel="noopener" title="pg.connect on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.connect(config: Config) -> Conn needs { std.sys.Net, std.sys.Dns, std.sys.Poll, std.sys.Clock, std.sys.Random, std.sys.TlsRoots, crypto.Crypto, tls.Tls } fails { Error }
```

Dials a PostgreSQL server using `config`, performs `SSLRequest` / TLS 1.3 upgrade according
to `config.sslmode` (loading system trust roots on demand via `std.sys.TlsRoots`), and
completes the startup and authentication handshake.

<div class="ref-item" id="pg-connect_with_roots"><a class="ref-name" href="#pg-connect_with_roots">pg.connect_with_roots</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L565" target="_blank" rel="noopener" title="pg.connect_with_roots on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.connect_with_roots(config: Config, move roots: tls.TrustStore) -> Conn needs { std.sys.Net, std.sys.Dns, std.sys.Poll, std.sys.Clock, std.sys.Random, crypto.Crypto, tls.Tls } fails { Error }
```

Dials a PostgreSQL server using `config` and an explicit `tls.TrustStore` (no `std.sys.TlsRoots`).

<div class="ref-item" id="pg-connect_with_stream"><a class="ref-name" href="#pg-connect_with_stream">pg.connect_with_stream</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L589" target="_blank" rel="noopener" title="pg.connect_with_stream on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.connect_with_stream(config: Config, move stream: TcpTransport) -> Conn needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random, std.sys.TlsRoots, crypto.Crypto, tls.Tls } fails { Error }
```

Runs `SSLRequest` negotiation (loading `tls.TrustStore.system()` only when the server replies
`'S'`) and the PostgreSQL startup handshake over an already-open `TcpTransport`.
Always closes `stream` on error so the underlying descriptor cannot leak.

Plain TCP connections switch `stream` to non-blocking mode on first non-blocking I/O and keep
it non-blocking for the connection's lifetime (with `connect_timeout_ms == 0`, an initially
blocking socket stays blocking during the PostgreSQL startup handshake until the first
post-startup non-blocking I/O; under `SslMode.Disable` a caller-supplied non-blocking socket
keeps its mode, while `SslMode.Prefer` fallback restores blocking mode after `SSLRequest`). Once
non-blocking, caller-supplied `SO_RCVTIMEO`/`SO_SNDTIMEO` no longer bound plain-TCP waits; use
`with_timeout` or task-scope cancellation instead. Because task-scope cancellation (including
`with_timeout`) is masked inside `defer`, deferred `Conn.tx`, `Conn.tx_with`, and
`Conn.savepoint` rollbacks (plus deferred `Conn.copy_out` drain and `Conn.copy_in` abort) on a
still-open connection have no time limit against a stalled peer. Each plain connection that
waits retains one poller fd (plus `Poll.Live`'s cancel wake channel inside a task scope) until
`Conn.close()`.

<div class="ref-item" id="pg-connect_with_stream_roots"><a class="ref-name" href="#pg-connect_with_stream_roots">pg.connect_with_stream_roots</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood#L635" target="_blank" rel="noopener" title="pg.connect_with_stream_roots on GitHub">pkg/pg/conn.blood ↗</a></div>

```blood sig
pub fn pg.connect_with_stream_roots(config: Config, move stream: TcpTransport, move roots: tls.TrustStore) -> Conn needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random, crypto.Crypto, tls.Tls } fails { Error }
```

Runs `SSLRequest` negotiation using an explicit `tls.TrustStore` and the PostgreSQL startup
handshake over an already-open `TcpTransport`. Always closes `stream` on error.

Plain TCP connections switch `stream` to non-blocking mode on first non-blocking I/O and keep
it non-blocking for the connection's lifetime (with `connect_timeout_ms == 0`, an initially
blocking socket stays blocking during the PostgreSQL startup handshake until the first
post-startup non-blocking I/O; under `SslMode.Disable` a caller-supplied non-blocking socket
keeps its mode, while `SslMode.Prefer` fallback restores blocking mode after `SSLRequest`). Once
non-blocking, caller-supplied `SO_RCVTIMEO`/`SO_SNDTIMEO` no longer bound plain-TCP waits; use
`with_timeout` or task-scope cancellation instead. Because task-scope cancellation (including
`with_timeout`) is masked inside `defer`, deferred `Conn.tx`, `Conn.tx_with`, and
`Conn.savepoint` rollbacks (plus deferred `Conn.copy_out` drain and `Conn.copy_in` abort) on a
still-open connection have no time limit against a stalled peer. Each plain connection that
waits retains one poller fd (plus `Poll.Live`'s cancel wake channel inside a task scope) until
`Conn.close()`.

<div class="ref-item" id="pg-decode_backend"><a class="ref-name" href="#pg-decode_backend">pg.decode_backend</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L598" target="_blank" rel="noopener" title="pg.decode_backend on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.decode_backend(tag: u8, body: [u8]) -> BackendMsg fails { Error }
```

Decodes a single PostgreSQL v3.0 backend message given its 1-byte `tag` and `body`
(excluding the 5-byte tag + length header).

<div class="ref-item" id="pg-decode_bool"><a class="ref-name" href="#pg-decode_bool">pg.decode_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/codec.blood#L8" target="_blank" rel="noopener" title="pg.decode_bool on GitHub">pkg/pg/codec.blood ↗</a></div>

```blood sig
pub fn pg.decode_bool(s: str) -> bool fails { Error }
```

Decodes a PostgreSQL text-format boolean (`"t"` or `"f"`).

<div class="ref-item" id="pg-decode_bytea_hex"><a class="ref-name" href="#pg-decode_bytea_hex">pg.decode_bytea_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/codec.blood#L87" target="_blank" rel="noopener" title="pg.decode_bytea_hex on GitHub">pkg/pg/codec.blood ↗</a></div>

```blood sig
pub fn pg.decode_bytea_hex(s: str) -> Vec<u8> fails { Error }
```

Decodes PostgreSQL hex `bytea` text (`\x...`), skipping space, tab, LF, and CR
between complete digit pairs (and after `\x` or trailing). Rejects a missing prefix,
incomplete pairs, whitespace inside a pair, or non-hex bytes.

<div class="ref-item" id="pg-decode_bytea_text"><a class="ref-name" href="#pg-decode_bytea_text">pg.decode_bytea_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/codec.blood#L108" target="_blank" rel="noopener" title="pg.decode_bytea_text on GitHub">pkg/pg/codec.blood ↗</a></div>

```blood sig
pub fn pg.decode_bytea_text(s: str) -> Vec<u8> fails { Error }
```

Decodes PostgreSQL text-format `bytea` in either hex (`\x...`) or legacy octal/text format.

Inputs beginning with lowercase `\x` dispatch to `decode_bytea_hex`. Otherwise decodes `\\` as
`\`, three-digit octal sequences `\000`..`\377` as the corresponding byte, rejects invalid or
truncated backslash sequences, octal values above `255`, and raw NUL bytes, and passes all
other UTF-8 bytes through unchanged (matching PostgreSQL `byteain`).

<div class="ref-item" id="pg-decode_f32"><a class="ref-name" href="#pg-decode_f32">pg.decode_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/codec.blood#L39" target="_blank" rel="noopener" title="pg.decode_f32 on GitHub">pkg/pg/codec.blood ↗</a></div>

```blood sig
pub fn pg.decode_f32(s: str) -> f32 fails { Error }
```

Decodes a PostgreSQL text-format 32-bit float (including `NaN`, `Infinity`, `-Infinity`).

<div class="ref-item" id="pg-decode_f64"><a class="ref-name" href="#pg-decode_f64">pg.decode_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/codec.blood#L46" target="_blank" rel="noopener" title="pg.decode_f64 on GitHub">pkg/pg/codec.blood ↗</a></div>

```blood sig
pub fn pg.decode_f64(s: str) -> f64 fails { Error }
```

Decodes a PostgreSQL text-format 64-bit float (including `NaN`, `Infinity`, `-Infinity`).

<div class="ref-item" id="pg-decode_i16"><a class="ref-name" href="#pg-decode_i16">pg.decode_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/codec.blood#L15" target="_blank" rel="noopener" title="pg.decode_i16 on GitHub">pkg/pg/codec.blood ↗</a></div>

```blood sig
pub fn pg.decode_i16(s: str) -> i16 fails { Error }
```

Decodes a PostgreSQL text-format 16-bit signed integer.

<div class="ref-item" id="pg-decode_i32"><a class="ref-name" href="#pg-decode_i32">pg.decode_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/codec.blood#L23" target="_blank" rel="noopener" title="pg.decode_i32 on GitHub">pkg/pg/codec.blood ↗</a></div>

```blood sig
pub fn pg.decode_i32(s: str) -> i32 fails { Error }
```

Decodes a PostgreSQL text-format 32-bit signed integer.

<div class="ref-item" id="pg-decode_i64"><a class="ref-name" href="#pg-decode_i64">pg.decode_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/codec.blood#L31" target="_blank" rel="noopener" title="pg.decode_i64 on GitHub">pkg/pg/codec.blood ↗</a></div>

```blood sig
pub fn pg.decode_i64(s: str) -> i64 fails { Error }
```

Decodes a PostgreSQL text-format 64-bit signed integer.

<div class="ref-item" id="pg-decode_int_array"><a class="ref-name" href="#pg-decode_int_array">pg.decode_int_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/codec.blood#L510" target="_blank" rel="noopener" title="pg.decode_int_array on GitHub">pkg/pg/codec.blood ↗</a></div>

```blood sig
pub fn pg.decode_int_array(s: str) -> Vec<i64> fails { Error }
```

Decodes a 1-D PostgreSQL integer array literal (`{1,-2,3}`), rejecting `NULL` elements.
Accepts optional explicit 1-D dimension bounds (`[lb:ub]=` or `[n]=`), validating the element
count and discarding the lower bound.

<div class="ref-item" id="pg-decode_range"><a class="ref-name" href="#pg-decode_range">pg.decode_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L930" target="_blank" rel="noopener" title="pg.decode_range on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.decode_range<T>(s: str, parse_elem: |str| -> T from {} fails E) -> Range<T> fails { Error, E }
```

Decodes a PostgreSQL range literal into `Range<T>` using `parse_elem` for each present bound.

<div class="ref-item" id="pg-decode_range_raw"><a class="ref-name" href="#pg-decode_range_raw">pg.decode_range_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L770" target="_blank" rel="noopener" title="pg.decode_range_raw on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.decode_range_raw(s: str) -> Range<str> fails { Error }
```

Decodes a PostgreSQL range literal (`empty` or `[a,b)`) into raw unescaped bound strings.
Unquoted empty bounds become `std.Bound.Unbounded`; quoted `""` becomes a bounded empty string.

<div class="ref-item" id="pg-decode_text_array"><a class="ref-name" href="#pg-decode_text_array">pg.decode_text_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/codec.blood#L327" target="_blank" rel="noopener" title="pg.decode_text_array on GitHub">pkg/pg/codec.blood ↗</a></div>

```blood sig
pub fn pg.decode_text_array(s: str) -> Vec<Option<str>> fails { Error }
```

Decodes a 1-D PostgreSQL `text[]` literal, distinguishing unquoted `NULL` from quoted `"NULL"`.
Accepts optional explicit 1-D dimension bounds (`[lb:ub]=` or `[n]=`), validating the element
count and discarding the lower bound.

<div class="ref-item" id="pg-decode_uuid"><a class="ref-name" href="#pg-decode_uuid">pg.decode_uuid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L82" target="_blank" rel="noopener" title="pg.decode_uuid on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.decode_uuid(s: str) -> std.Uuid fails { Error }
```

Decodes a UUID from either canonical hyphenated form (`8-4-4-4-12`) or 32 contiguous hex digits,
accepting uppercase or lowercase hex. Rejects braces, misplaced hyphens, and wrong lengths.

<div class="ref-item" id="pg-dial_tcp"><a class="ref-name" href="#pg-dial_tcp">pg.dial_tcp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/transport.blood#L1192" target="_blank" rel="noopener" title="pg.dial_tcp on GitHub">pkg/pg/transport.blood ↗</a></div>

```blood sig
pub fn pg.dial_tcp(host: str, port: u16, timeout_ms: u64) -> TcpTransport needs { std.sys.Net, std.sys.Dns, std.sys.Clock } fails { Error }
```

Dials `host:port` over IPv4 or IPv6 TCP (resolving hostnames through `std.sys.Dns`), trying
resolved IPv4 addresses before IPv6 addresses (preserving resolver order within each family) and
sharing a single monotonic `timeout_ms` deadline across all attempts (`0` = no timeout).
IPv6 literals must be bare (for example `"::1"`, as returned by `Config.from_url`); bracketed,
malformed, or zone-scoped IPv6 literals fail with `Error.Config` without querying DNS, and DNS
answers with no parseable IP fail with `Error.Io`.

<div class="ref-item" id="pg-encode_bind"><a class="ref-name" href="#pg-encode_bind">pg.encode_bind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L335" target="_blank" rel="noopener" title="pg.encode_bind on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_bind(portal: str, stmt_name: str, param_formats: [u16], params: [Option<[u8]>], result_formats: [u16], mut out: Vec<u8>) fails { Error }
```

Encodes an extended-protocol `Bind` (`'B'`), writing `-1` (`0xffffffff`) for `None` parameters.

<div class="ref-item" id="pg-encode_bind_params"><a class="ref-name" href="#pg-encode_bind_params">pg.encode_bind_params</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L367" target="_blank" rel="noopener" title="pg.encode_bind_params on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_bind_params(portal: str, stmt_name: str, params: [Param], mut out: Vec<u8>) fails { Error }
```

Encodes `Bind` (`'B'`) directly from `[Param]` without copying parameter payloads first.

<div class="ref-item" id="pg-encode_bool"><a class="ref-name" href="#pg-encode_bool">pg.encode_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/codec.blood#L5" target="_blank" rel="noopener" title="pg.encode_bool on GitHub">pkg/pg/codec.blood ↗</a></div>

```blood sig
pub fn pg.encode_bool(v: bool) -> str
```

Encodes a boolean in PostgreSQL text format (`"t"` or `"f"`).

<div class="ref-item" id="pg-encode_bytea_hex"><a class="ref-name" href="#pg-encode_bytea_hex">pg.encode_bytea_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/codec.blood#L53" target="_blank" rel="noopener" title="pg.encode_bytea_hex on GitHub">pkg/pg/codec.blood ↗</a></div>

```blood sig
pub fn pg.encode_bytea_hex(data: [u8]) -> str
```

Encodes `data` in PostgreSQL hex `bytea` format (`\x` followed by lowercase hex digits).

<div class="ref-item" id="pg-encode_close"><a class="ref-name" href="#pg-encode_close">pg.encode_close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L426" target="_blank" rel="noopener" title="pg.encode_close on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_close(kind: u8, name: str, mut out: Vec<u8>) fails { Error }
```

Encodes `Close` (`'C'`). `kind` must be `'S'` (statement) or `'P'` (portal).

<div class="ref-item" id="pg-encode_copy_data"><a class="ref-name" href="#pg-encode_copy_data">pg.encode_copy_data</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L447" target="_blank" rel="noopener" title="pg.encode_copy_data on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_copy_data(data: [u8], mut out: Vec<u8>) fails { Error }
```

Encodes `CopyData` (`'d'`).

<div class="ref-item" id="pg-encode_copy_done"><a class="ref-name" href="#pg-encode_copy_done">pg.encode_copy_done</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L453" target="_blank" rel="noopener" title="pg.encode_copy_done on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_copy_done(mut out: Vec<u8>)
```

Encodes `CopyDone` (`'c'`).

<div class="ref-item" id="pg-encode_copy_fail"><a class="ref-name" href="#pg-encode_copy_fail">pg.encode_copy_fail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L459" target="_blank" rel="noopener" title="pg.encode_copy_fail on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_copy_fail(msg: str, mut out: Vec<u8>) fails { Error }
```

Encodes `CopyFail` (`'f'`).

<div class="ref-item" id="pg-encode_describe"><a class="ref-name" href="#pg-encode_describe">pg.encode_describe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L404" target="_blank" rel="noopener" title="pg.encode_describe on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_describe(kind: u8, name: str, mut out: Vec<u8>) fails { Error }
```

Encodes `Describe` (`'D'`). `kind` must be `'S'` (statement) or `'P'` (portal).

<div class="ref-item" id="pg-encode_execute"><a class="ref-name" href="#pg-encode_execute">pg.encode_execute</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L414" target="_blank" rel="noopener" title="pg.encode_execute on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_execute(portal: str, max_rows: u32, mut out: Vec<u8>) fails { Error }
```

Encodes `Execute` (`'E'`). `max_rows == 0` fetches all remaining rows.
Rejects `max_rows > 2147483647` because PostgreSQL encodes the row limit as signed `Int32`.

<div class="ref-item" id="pg-encode_flush"><a class="ref-name" href="#pg-encode_flush">pg.encode_flush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L441" target="_blank" rel="noopener" title="pg.encode_flush on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_flush(mut out: Vec<u8>)
```

Encodes `Flush` (`'H'`).

<div class="ref-item" id="pg-encode_int_array"><a class="ref-name" href="#pg-encode_int_array">pg.encode_int_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/codec.blood#L482" target="_blank" rel="noopener" title="pg.encode_int_array on GitHub">pkg/pg/codec.blood ↗</a></div>

```blood sig
pub fn pg.encode_int_array(items: [i64]) -> str
```

Encodes a slice of signed 64-bit integers as a 1-D PostgreSQL integer array literal.

<div class="ref-item" id="pg-encode_parse"><a class="ref-name" href="#pg-encode_parse">pg.encode_parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L288" target="_blank" rel="noopener" title="pg.encode_parse on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_parse(stmt_name: str, sql: str, param_oids: [u32], mut out: Vec<u8>) fails { Error }
```

Encodes an extended-protocol `Parse` (`'P'`).

<div class="ref-item" id="pg-encode_password"><a class="ref-name" href="#pg-encode_password">pg.encode_password</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L255" target="_blank" rel="noopener" title="pg.encode_password on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_password(password: str, mut out: Vec<u8>) fails { Error }
```

Encodes a cleartext `PasswordMessage` (`'p'`).

<div class="ref-item" id="pg-encode_query"><a class="ref-name" href="#pg-encode_query">pg.encode_query</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L281" target="_blank" rel="noopener" title="pg.encode_query on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_query(sql: str, mut out: Vec<u8>) fails { Error }
```

Encodes a simple `Query` (`'Q'`).

<div class="ref-item" id="pg-encode_range"><a class="ref-name" href="#pg-encode_range">pg.encode_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L979" target="_blank" rel="noopener" title="pg.encode_range on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.encode_range<T>(r: Range<T>, fmt_elem: |T| -> str from {}) -> str
```

Encodes a `Range<T>` into PostgreSQL range text syntax using `fmt_elem` for each present bound.

<div class="ref-item" id="pg-encode_range_raw"><a class="ref-name" href="#pg-encode_range_raw">pg.encode_range_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood#L875" target="_blank" rel="noopener" title="pg.encode_range_raw on GitHub">pkg/pg/types.blood ↗</a></div>

```blood sig
pub fn pg.encode_range_raw(r: Range<str>) -> str
```

Encodes a `Range<str>` into PostgreSQL range text syntax (`empty` or `[a,b)`).
Unbounded endpoints use `(` / `)` per PostgreSQL canonical output.

<div class="ref-item" id="pg-encode_sasl_initial_response"><a class="ref-name" href="#pg-encode_sasl_initial_response">pg.encode_sasl_initial_response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L264" target="_blank" rel="noopener" title="pg.encode_sasl_initial_response on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_sasl_initial_response(mechanism: str, data: [u8], mut out: Vec<u8>) fails { Error }
```

Encodes a `SASLInitialResponse` (`'p'`).

<div class="ref-item" id="pg-encode_sasl_response"><a class="ref-name" href="#pg-encode_sasl_response">pg.encode_sasl_response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L275" target="_blank" rel="noopener" title="pg.encode_sasl_response on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_sasl_response(data: [u8], mut out: Vec<u8>) fails { Error }
```

Encodes a `SASLResponse` (`'p'`).

<div class="ref-item" id="pg-encode_ssl_request"><a class="ref-name" href="#pg-encode_ssl_request">pg.encode_ssl_request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L249" target="_blank" rel="noopener" title="pg.encode_ssl_request on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_ssl_request(mut out: Vec<u8>)
```

Encodes the 8-byte PostgreSQL `SSLRequest` message.

<div class="ref-item" id="pg-encode_startup"><a class="ref-name" href="#pg-encode_startup">pg.encode_startup</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L206" target="_blank" rel="noopener" title="pg.encode_startup on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_startup(params: StartupParams, mut out: Vec<u8>) fails { Error }
```

Encodes a PostgreSQL v3.0 `StartupMessage` (no leading tag byte).
Sets `user`, optional `database`, optional `application_name`, optional `options`, and
`client_encoding = UTF8`.

<div class="ref-item" id="pg-encode_sync"><a class="ref-name" href="#pg-encode_sync">pg.encode_sync</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L435" target="_blank" rel="noopener" title="pg.encode_sync on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_sync(mut out: Vec<u8>)
```

Encodes `Sync` (`'S'`).

<div class="ref-item" id="pg-encode_terminate"><a class="ref-name" href="#pg-encode_terminate">pg.encode_terminate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L466" target="_blank" rel="noopener" title="pg.encode_terminate on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.encode_terminate(mut out: Vec<u8>)
```

Encodes `Terminate` (`'X'`).

<div class="ref-item" id="pg-encode_text_array"><a class="ref-name" href="#pg-encode_text_array">pg.encode_text_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/codec.blood#L225" target="_blank" rel="noopener" title="pg.encode_text_array on GitHub">pkg/pg/codec.blood ↗</a></div>

```blood sig
pub fn pg.encode_text_array(items: [Option<str>]) -> str
```

Encodes a slice of nullable strings as a 1-D PostgreSQL `text[]` literal.

<div class="ref-item" id="pg-format_begin_sql"><a class="ref-name" href="#pg-format_begin_sql">pg.format_begin_sql</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/tx.blood#L22" target="_blank" rel="noopener" title="pg.format_begin_sql on GitHub">pkg/pg/tx.blood ↗</a></div>

```blood sig
pub fn pg.format_begin_sql(options: TxOptions) -> str
```

Formats the PostgreSQL `BEGIN` statement for `options`.

<div class="ref-item" id="pg-parse_command_tag_rows"><a class="ref-name" href="#pg-parse_command_tag_rows">pg.parse_command_tag_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L768" target="_blank" rel="noopener" title="pg.parse_command_tag_rows on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub fn pg.parse_command_tag_rows(tag: str) -> i64
```

Extracts the affected/returned row count from a PostgreSQL `CommandComplete` tag
(`INSERT oid rows`, `UPDATE rows`, `DELETE rows`, `SELECT rows`, `MOVE rows`, `FETCH rows`,
`COPY rows`, `MERGE rows`), returning `0` for DDL and other commands without a row count.

<div class="ref-item" id="pg-quote_ident"><a class="ref-name" href="#pg-quote_ident">pg.quote_ident</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn/io.blood#L49" target="_blank" rel="noopener" title="pg.quote_ident on GitHub">pkg/pg/conn/io.blood ↗</a></div>

```blood sig
pub fn pg.quote_ident(ident: str) -> str fails { Error }
```

Quotes and validates a PostgreSQL identifier (for `LISTEN`, `UNLISTEN`, `NOTIFY`, `SAVEPOINT`).
Rejects empty identifiers, embedded NUL bytes, and ASCII control characters, wrapping the
result in double quotes with any embedded `"` doubled.

<div class="ref-item" id="pg-quote_literal"><a class="ref-name" href="#pg-quote_literal">pg.quote_literal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn/io.blood#L104" target="_blank" rel="noopener" title="pg.quote_literal on GitHub">pkg/pg/conn/io.blood ↗</a></div>

```blood sig
pub fn pg.quote_literal(s: str) -> str fails { Error }
```

Quotes a PostgreSQL string literal (rejecting embedded NUL bytes).
Uses `E'...'` with doubled backslashes when `\` is present so quoting stays safe regardless of
`standard_conforming_strings`, and plain `'...'` otherwise; embedded `'` is always doubled.

<div class="ref-item" id="pg-validate_config"><a class="ref-name" href="#pg-validate_config">pg.validate_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/config.blood#L140" target="_blank" rel="noopener" title="pg.validate_config on GitHub">pkg/pg/config.blood ↗</a></div>

```blood sig
pub fn pg.validate_config(config: Config) fails { Error }
```

Validates a `Config` before dialing or sending a `StartupMessage`.


## Constants

<div class="ref-item" id="pg-BOOL"><a class="ref-name" href="#pg-BOOL">pg.BOOL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L5" target="_blank" rel="noopener" title="pg.BOOL on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.BOOL: u32
```

<div class="ref-item" id="pg-BOOL_ARRAY"><a class="ref-name" href="#pg-BOOL_ARRAY">pg.BOOL_ARRAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L16" target="_blank" rel="noopener" title="pg.BOOL_ARRAY on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.BOOL_ARRAY: u32
```

<div class="ref-item" id="pg-BYTEA"><a class="ref-name" href="#pg-BYTEA">pg.BYTEA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L6" target="_blank" rel="noopener" title="pg.BYTEA on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.BYTEA: u32
```

<div class="ref-item" id="pg-BYTEA_ARRAY"><a class="ref-name" href="#pg-BYTEA_ARRAY">pg.BYTEA_ARRAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L17" target="_blank" rel="noopener" title="pg.BYTEA_ARRAY on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.BYTEA_ARRAY: u32
```

<div class="ref-item" id="pg-CHAR"><a class="ref-name" href="#pg-CHAR">pg.CHAR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L7" target="_blank" rel="noopener" title="pg.CHAR on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.CHAR: u32
```

<div class="ref-item" id="pg-DATE"><a class="ref-name" href="#pg-DATE">pg.DATE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L26" target="_blank" rel="noopener" title="pg.DATE on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.DATE: u32
```

<div class="ref-item" id="pg-DATERANGE"><a class="ref-name" href="#pg-DATERANGE">pg.DATERANGE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L40" target="_blank" rel="noopener" title="pg.DATERANGE on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.DATERANGE: u32
```

<div class="ref-item" id="pg-FLOAT4"><a class="ref-name" href="#pg-FLOAT4">pg.FLOAT4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L14" target="_blank" rel="noopener" title="pg.FLOAT4 on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.FLOAT4: u32
```

<div class="ref-item" id="pg-FLOAT4_ARRAY"><a class="ref-name" href="#pg-FLOAT4_ARRAY">pg.FLOAT4_ARRAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L23" target="_blank" rel="noopener" title="pg.FLOAT4_ARRAY on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.FLOAT4_ARRAY: u32
```

<div class="ref-item" id="pg-FLOAT8"><a class="ref-name" href="#pg-FLOAT8">pg.FLOAT8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L15" target="_blank" rel="noopener" title="pg.FLOAT8 on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.FLOAT8: u32
```

<div class="ref-item" id="pg-FLOAT8_ARRAY"><a class="ref-name" href="#pg-FLOAT8_ARRAY">pg.FLOAT8_ARRAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L24" target="_blank" rel="noopener" title="pg.FLOAT8_ARRAY on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.FLOAT8_ARRAY: u32
```

<div class="ref-item" id="pg-INT2"><a class="ref-name" href="#pg-INT2">pg.INT2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L9" target="_blank" rel="noopener" title="pg.INT2 on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.INT2: u32
```

<div class="ref-item" id="pg-INT2_ARRAY"><a class="ref-name" href="#pg-INT2_ARRAY">pg.INT2_ARRAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L18" target="_blank" rel="noopener" title="pg.INT2_ARRAY on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.INT2_ARRAY: u32
```

<div class="ref-item" id="pg-INT4"><a class="ref-name" href="#pg-INT4">pg.INT4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L10" target="_blank" rel="noopener" title="pg.INT4 on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.INT4: u32
```

<div class="ref-item" id="pg-INT4_ARRAY"><a class="ref-name" href="#pg-INT4_ARRAY">pg.INT4_ARRAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L19" target="_blank" rel="noopener" title="pg.INT4_ARRAY on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.INT4_ARRAY: u32
```

<div class="ref-item" id="pg-INT4RANGE"><a class="ref-name" href="#pg-INT4RANGE">pg.INT4RANGE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L36" target="_blank" rel="noopener" title="pg.INT4RANGE on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.INT4RANGE: u32
```

<div class="ref-item" id="pg-INT8"><a class="ref-name" href="#pg-INT8">pg.INT8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L8" target="_blank" rel="noopener" title="pg.INT8 on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.INT8: u32
```

<div class="ref-item" id="pg-INT8_ARRAY"><a class="ref-name" href="#pg-INT8_ARRAY">pg.INT8_ARRAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L22" target="_blank" rel="noopener" title="pg.INT8_ARRAY on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.INT8_ARRAY: u32
```

<div class="ref-item" id="pg-INT8RANGE"><a class="ref-name" href="#pg-INT8RANGE">pg.INT8RANGE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L41" target="_blank" rel="noopener" title="pg.INT8RANGE on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.INT8RANGE: u32
```

<div class="ref-item" id="pg-INTERVAL"><a class="ref-name" href="#pg-INTERVAL">pg.INTERVAL</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L30" target="_blank" rel="noopener" title="pg.INTERVAL on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.INTERVAL: u32
```

<div class="ref-item" id="pg-JSON"><a class="ref-name" href="#pg-JSON">pg.JSON</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L13" target="_blank" rel="noopener" title="pg.JSON on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.JSON: u32
```

<div class="ref-item" id="pg-JSONB"><a class="ref-name" href="#pg-JSONB">pg.JSONB</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L34" target="_blank" rel="noopener" title="pg.JSONB on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.JSONB: u32
```

<div class="ref-item" id="pg-JSONB_ARRAY"><a class="ref-name" href="#pg-JSONB_ARRAY">pg.JSONB_ARRAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L35" target="_blank" rel="noopener" title="pg.JSONB_ARRAY on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.JSONB_ARRAY: u32
```

<div class="ref-item" id="pg-MAX_MESSAGE_LEN"><a class="ref-name" href="#pg-MAX_MESSAGE_LEN">pg.MAX_MESSAGE_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L11" target="_blank" rel="noopener" title="pg.MAX_MESSAGE_LEN on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub const pg.MAX_MESSAGE_LEN: u64
```

Maximum accepted or emitted frame length (64 MiB, inclusive of the 4-byte length word).

<div class="ref-item" id="pg-NUMERIC"><a class="ref-name" href="#pg-NUMERIC">pg.NUMERIC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L31" target="_blank" rel="noopener" title="pg.NUMERIC on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.NUMERIC: u32
```

<div class="ref-item" id="pg-NUMRANGE"><a class="ref-name" href="#pg-NUMRANGE">pg.NUMRANGE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L37" target="_blank" rel="noopener" title="pg.NUMRANGE on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.NUMRANGE: u32
```

<div class="ref-item" id="pg-OID"><a class="ref-name" href="#pg-OID">pg.OID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L12" target="_blank" rel="noopener" title="pg.OID on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.OID: u32
```

<div class="ref-item" id="pg-PROTOCOL_V3"><a class="ref-name" href="#pg-PROTOCOL_V3">pg.PROTOCOL_V3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L5" target="_blank" rel="noopener" title="pg.PROTOCOL_V3 on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub const pg.PROTOCOL_V3: u32
```

PostgreSQL protocol version 3.0 (`196608`).

<div class="ref-item" id="pg-SCRAM_MAX_ITERATIONS"><a class="ref-name" href="#pg-SCRAM_MAX_ITERATIONS">pg.SCRAM_MAX_ITERATIONS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/scram.blood#L5" target="_blank" rel="noopener" title="pg.SCRAM_MAX_ITERATIONS on GitHub">pkg/pg/scram.blood ↗</a></div>

```blood sig
pub const pg.SCRAM_MAX_ITERATIONS: u32
```

Upper bound on server-requested PBKDF2 iterations (guards against CPU exhaustion).

<div class="ref-item" id="pg-SSL_REQUEST_CODE"><a class="ref-name" href="#pg-SSL_REQUEST_CODE">pg.SSL_REQUEST_CODE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood#L8" target="_blank" rel="noopener" title="pg.SSL_REQUEST_CODE on GitHub">pkg/pg/wire.blood ↗</a></div>

```blood sig
pub const pg.SSL_REQUEST_CODE: u32
```

PostgreSQL `SSLRequest` magic code (`(1234 << 16) | 5679`).

<div class="ref-item" id="pg-TEXT"><a class="ref-name" href="#pg-TEXT">pg.TEXT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L11" target="_blank" rel="noopener" title="pg.TEXT on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.TEXT: u32
```

<div class="ref-item" id="pg-TEXT_ARRAY"><a class="ref-name" href="#pg-TEXT_ARRAY">pg.TEXT_ARRAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L20" target="_blank" rel="noopener" title="pg.TEXT_ARRAY on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.TEXT_ARRAY: u32
```

<div class="ref-item" id="pg-TIME"><a class="ref-name" href="#pg-TIME">pg.TIME</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L27" target="_blank" rel="noopener" title="pg.TIME on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.TIME: u32
```

<div class="ref-item" id="pg-TIMESTAMP"><a class="ref-name" href="#pg-TIMESTAMP">pg.TIMESTAMP</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L28" target="_blank" rel="noopener" title="pg.TIMESTAMP on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.TIMESTAMP: u32
```

<div class="ref-item" id="pg-TIMESTAMPTZ"><a class="ref-name" href="#pg-TIMESTAMPTZ">pg.TIMESTAMPTZ</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L29" target="_blank" rel="noopener" title="pg.TIMESTAMPTZ on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.TIMESTAMPTZ: u32
```

<div class="ref-item" id="pg-TSRANGE"><a class="ref-name" href="#pg-TSRANGE">pg.TSRANGE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L38" target="_blank" rel="noopener" title="pg.TSRANGE on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.TSRANGE: u32
```

<div class="ref-item" id="pg-TSTZRANGE"><a class="ref-name" href="#pg-TSTZRANGE">pg.TSTZRANGE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L39" target="_blank" rel="noopener" title="pg.TSTZRANGE on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.TSTZRANGE: u32
```

<div class="ref-item" id="pg-UNSPECIFIED"><a class="ref-name" href="#pg-UNSPECIFIED">pg.UNSPECIFIED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L4" target="_blank" rel="noopener" title="pg.UNSPECIFIED on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.UNSPECIFIED: u32
```

<div class="ref-item" id="pg-UUID"><a class="ref-name" href="#pg-UUID">pg.UUID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L32" target="_blank" rel="noopener" title="pg.UUID on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.UUID: u32
```

<div class="ref-item" id="pg-UUID_ARRAY"><a class="ref-name" href="#pg-UUID_ARRAY">pg.UUID_ARRAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L33" target="_blank" rel="noopener" title="pg.UUID_ARRAY on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.UUID_ARRAY: u32
```

<div class="ref-item" id="pg-VARCHAR"><a class="ref-name" href="#pg-VARCHAR">pg.VARCHAR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L25" target="_blank" rel="noopener" title="pg.VARCHAR on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.VARCHAR: u32
```

<div class="ref-item" id="pg-VARCHAR_ARRAY"><a class="ref-name" href="#pg-VARCHAR_ARRAY">pg.VARCHAR_ARRAY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood#L21" target="_blank" rel="noopener" title="pg.VARCHAR_ARRAY on GitHub">pkg/pg/oid.blood ↗</a></div>

```blood sig
pub const pg.VARCHAR_ARRAY: u32
```


## Trait implementations

<p class="ref-impls"><code id="pg-Eq_for_BackendMsg">Eq for pg.BackendMsg</code> <code id="pg-Eq_for_Bytea">Eq for pg.Bytea</code> <code id="pg-Eq_for_Date">Eq for pg.Date</code> <code id="pg-Eq_for_Error">Eq for pg.Error</code> <code id="pg-Eq_for_FieldDesc">Eq for pg.FieldDesc</code> <code id="pg-Eq_for_IntArray">Eq for pg.IntArray</code> <code id="pg-Eq_for_Isolation">Eq for pg.Isolation</code> <code id="pg-Eq_for_Jsonb">Eq for pg.Jsonb</code> <code id="pg-Eq_for_Notification">Eq for pg.Notification</code> <code id="pg-Eq_for_Numeric">Eq for pg.Numeric</code> <code id="pg-Eq_for_Param">Eq for pg.Param</code> <code id="pg-Eq_for_PipelineResult">Eq for pg.PipelineResult</code> <code id="pg-Eq_for_PrepareMode">Eq for pg.PrepareMode</code> <code id="pg-Eq_for_QueryResult">Eq for pg.QueryResult</code> <code id="pg-Eq_for_Range">impl&lt;T> Eq for pg.Range&lt;T></code> <code id="pg-Eq_for_ReadyFlags">Eq for pg.ReadyFlags</code> <code id="pg-Eq_for_RemainingTimeout">Eq for pg.RemainingTimeout</code> <code id="pg-Eq_for_ScramPhase">Eq for pg.ScramPhase</code> <code id="pg-Eq_for_ServerError">Eq for pg.ServerError</code> <code id="pg-Eq_for_SslMode">Eq for pg.SslMode</code> <code id="pg-Eq_for_TextArray">Eq for pg.TextArray</code> <code id="pg-Eq_for_Timestamptz">Eq for pg.Timestamptz</code> <code id="pg-Eq_for_TryRead">Eq for pg.TryRead</code> <code id="pg-Eq_for_TxOptions">Eq for pg.TxOptions</code> <code id="pg-Eq_for_TxStatus">Eq for pg.TxStatus</code> <code id="pg-Hash_for_Date">Hash for pg.Date</code> <code id="pg-Hash_for_Timestamptz">Hash for pg.Timestamptz</code> <code id="pg-Ord_for_Date">Ord for pg.Date</code> <code id="pg-Ord_for_Timestamptz">Ord for pg.Timestamptz</code> <code id="pg-Show_for_BackendMsg">std.Show for pg.BackendMsg</code> <code id="pg-Show_for_Bytea">Show for pg.Bytea</code> <code id="pg-Show_for_Config">std.Show for pg.Config</code> <code id="pg-Show_for_Date">std.Show for pg.Date</code> <code id="pg-Show_for_Error">Show for pg.Error</code> <code id="pg-Show_for_FieldDesc">Show for pg.FieldDesc</code> <code id="pg-Show_for_IntArray">Show for pg.IntArray</code> <code id="pg-Show_for_Isolation">Show for pg.Isolation</code> <code id="pg-Show_for_Jsonb">Show for pg.Jsonb</code> <code id="pg-Show_for_Notification">Show for pg.Notification</code> <code id="pg-Show_for_Numeric">std.Show for pg.Numeric</code> <code id="pg-Show_for_Param">Show for pg.Param</code> <code id="pg-Show_for_PipelineResult">Show for pg.PipelineResult</code> <code id="pg-Show_for_PrepareMode">Show for pg.PrepareMode</code> <code id="pg-Show_for_QueryResult">Show for pg.QueryResult</code> <code id="pg-Show_for_Range">impl&lt;T> Show for pg.Range&lt;T></code> <code id="pg-Show_for_ReadyFlags">Show for pg.ReadyFlags</code> <code id="pg-Show_for_RemainingTimeout">Show for pg.RemainingTimeout</code> <code id="pg-Show_for_ServerError">Show for pg.ServerError</code> <code id="pg-Show_for_SslMode">Show for pg.SslMode</code> <code id="pg-Show_for_TextArray">Show for pg.TextArray</code> <code id="pg-Show_for_Timestamptz">std.Show for pg.Timestamptz</code> <code id="pg-Show_for_TxOptions">Show for pg.TxOptions</code> <code id="pg-Show_for_TxStatus">Show for pg.TxStatus</code></p>


## Files

| File | Items |
|---|---|
| [pkg/pg/codec.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/codec.blood) | 14 |
| [pkg/pg/config.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/config.blood) | 5 |
| [pkg/pg/conn.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn.blood) | 31 |
| [pkg/pg/conn/io.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn/io.blood) | 2 |
| [pkg/pg/conn/startup_exec.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/conn/startup_exec.blood) | 0 |
| [pkg/pg/copy.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/copy.blood) | 10 |
| [pkg/pg/error.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/error.blood) | 9 |
| [pkg/pg/oid.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/oid.blood) | 38 |
| [pkg/pg/pipeline.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/pipeline.blood) | 11 |
| [pkg/pg/scram.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/scram.blood) | 6 |
| [pkg/pg/transport.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/transport.blood) | 6 |
| [pkg/pg/tx.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/tx.blood) | 6 |
| [pkg/pg/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/types.blood) | 50 |
| [pkg/pg/wire.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/pg/wire.blood) | 29 |
