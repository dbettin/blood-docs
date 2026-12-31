---
title: redis
description: Early. A Redis client. 211 public items.
---

```sh
blood pkg add redis
```

This page has the README from [pkg/redis](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/redis) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood RESP2/RESP3 bounded incremental codec and Redis client (`namespace redis`). Zero `unsafe` and zero C FFI in `pkg/redis` itself; depends on `std`, `pkg/tls`, and `pkg/tls/io` for optional TLS 1.3 (`rediss://`) connections. Host I/O flows through `std.sys.{Net, Dns, Poll, Clock, Random, TlsRoots}`, and `Client` open, I/O, and close methods declare `needs { tls.Tls }` (no default layer): provide `tls.awslc.Sys, tls.awslc.Live` from [`pkg/tls/awslc`](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tls/awslc/README.md) (`allow_ffi: true`, `caps: [.Fs, .Random]`; see its README for the pinned AWS-LC archive version and full `Dep` entry) for real apps, `tls.Unaudited` ([pure-Blood TLS 1.3](pkg-tls), unaudited) for tests, or `tls.Disabled` to reject TLS connections (for plain-TCP `TlsMode.Disable` callers).

> [!WARNING]
> **Blood's pure-Blood TLS (`tls.Unaudited`) is early pre-alpha and unaudited. Do not use it in production.** APIs will change. For real apps, provide [`tls.awslc`](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/tls/awslc/README.md); upstream AWS-LC is maintained separately, while Blood's thin wrapper is new and has not been audited separately.
>
> `redis` runs TLS 1.3 (`rediss://`, `TlsMode.Require`, `TlsMode.VerifyFull`) via `pkg/tls/io` over the caller-provided `tls.Tls` backend when configured with TLS. See the [security policy](https://github.com/anomalyco/blood/blob/v0.0.29/.github/SECURITY.md).

## Modules

- `error.blood` — `ServerErrorKind` (`Err`, `WrongType`, `NoAuth`, `WrongPass`, `NoPerm`, `Moved`, `Ask`, `ClusterDown`, `Loading`, `ReadOnly`, `Busy`, `Oom`, `NoScript`, `TryAgain`, `ExecAbort`, `CrossSlot`, `Custom`), compact 24-byte `ServerError` (`parse`, `from_owned`, `code`, `message`, `kind`, and `is_*` predicates), `ProtocolError`, and uniform `Error`.
- `resp.blood` — `Protocol` (`Resp2`, `Resp3`), bounded `Limits`, compact 32-byte owned `Value` / 64-byte `MapEntry` tree covering all RESP2 and RESP3 wire types (`Null`, `SimpleString`, `SimpleError`, `Int`, `Bulk`, `Array`, `Bool`, `Double`, `BigNumber`, `BulkError`, `Verbatim(VerbatimString)`, `Map`, `Set`, `Push`, `Attributed(Vec<AttributedValue>)`), compact 16-byte-per-node flat reusable `RespTape` (`TapeNode`, `TapeKind`, `O(1)` `next_sibling`, `to_value`), and zero-intermediate-allocation wire encoders (`encode_cmd1`–`encode_cmd4`, `encode_cmd_strs`, `encode_cmd_args`, `encode_value`, `encode_bulk_*`).
- `decoder.blood` — bounded, zero-rescan incremental RESP2/RESP3 state-machine `Decoder` (`decode_tape`, `decode_value`, `decode_one`, `decode_one_with`). Handles arbitrary chunk splits (down to 1 byte) in `O(N)` total work, RESP3 streamed strings (`$?` / `;N` / `;0`) and streamed aggregates (`*?`, `%?`, `~?` terminated by `.`), and fast-path single-pass decoding for complete primitives and flat arrays.
- `config.blood` — `TlsMode`, `Config` (with `std.Show` always redacting `password` as `"<REDACTED>"`), `validate_config`, and `Config.from_url` for `redis://` and `rediss://` URIs (IPv4, bracketed IPv6 `[::1]`, percent-decoded userinfo/query, db path, protocol version, and timeouts).
- `transport.blood` — linear `TcpTransport` over `std.sys.Net` (IPv4 and IPv6 via `std.sys.Dns` and `std.sys.IpAddr`), optional TLS 1.3 upgrade via `pkg/tls/io`, deadline-enforced I/O via `std.sys.Poll` + `std.sys.Clock`, and interleaved non-blocking flush for large pipelines (`> 16 KiB` or with a write deadline).
- `client.blood` — linear `Client` (`connect`, `connect_url`, `connect_with_roots`, `connect_with_fd`, `close`), RESP3 `HELLO 3` / RESP2 `AUTH`+`CLIENT SETNAME`+`SELECT` startup handshake, reusable `tx`/`rx` buffers, bounded out-of-band RESP3 push queue (`pop_push`, `next_push`, `queued_pushes`, `dropped_pushes`), and fail-closed framing synchronization.
- `commands.blood` — typed Redis command methods on `Client`: `cmd`, `cmd_raw`, `cmd_strs`, `ping`, `ping_msg`, `echo`, `select`, `dbsize`, `flushdb`, `get`, `get_str`, `get_i64`, `get_f64`, `set`, `set_bytes`, `set_ex`, `set_nx`, `set_with` (`SetOptions`), `mget`, `mget_str`, `mset`, `append`, `getdel`, `incr`, `incr_by`, `incr_by_float`, `decr`, `decr_by`, `del`, `del_many`, `exists`, `expire`, `pexpire`, `ttl`, `pttl`, `persist`, `key_type`, `scan` (`ScanResult`), `hget`, `hget_str`, `hset`, `hdel`, `hlen`, `hgetall`, `hincrby`, `lpush`, `rpush`, `lpop`, `rpop`, `llen`, `lrange`, `sadd`, `srem`, `sismember`, `scard`, `smembers`, `zadd`, `zscore`, `zcard`, `zrange_with_scores` (`ScoredMember`), `publish`, `subscribe`, `unsubscribe`, `multi`, `exec`, `discard_tx`, `watch`, `unwatch`, and `eval`.
- `pubsub.blood` - shared wire framing for Pub/Sub subscription commands and `PING` barriers.
- `pipeline.blood` — linear `Pipeline` that pre-encodes commands directly into a contiguous wire buffer (`std.bytes.Bytes`) as methods are called, executed via `Client.exec_pipeline` (`Vec<Result<Value, ServerError>>`), `Client.exec_pipeline_tape` (zero per-reply allocations into a reusable `RespTape`), or `Client.exec_pipeline_ok`.

## Protocol & Safety Invariants

- **Bounded decoding (`Limits`):** `Decoder` enforces `max_depth` (default `64`, hard ceiling `512`), `max_bulk_len` (default `512 MiB`), `max_aggregate_len` (default `1_048_576`), `max_frame_bytes` (default `64 MiB`), and `max_line_len` (default `64 KiB`) before allocating. Bare `\r` or `\n`, invalid trailers, negative lengths `< -1`, invalid UTF-8 in text frames, malformed verbatim headers, and odd-length streamed maps fail with typed `Error.Protocol(ProtocolError)`.
- **Fail-closed framing:** Any I/O error, timeout, buffer-limit breach, or RESP protocol error marks `Client.is_closed() == true` so a desynchronized socket can never be reused. Server-level command errors (`-` / `!`) return `Error.Server(ServerError)` (or `Result.Err(ServerError)` per pipeline slot) while keeping the connection synchronized and open, except mid-batch Pub/Sub server errors and `SUNSUBSCRIBE` errors after a confirmation (including `NOPERM` on the barrier `PING`), which close the connection.
- **Deadlock-free pipelining:** Pipelines larger than `16 KiB` (or with `write_timeout_ms > 0`) interleave non-blocking reads while writing so send/receive socket buffers cannot deadlock, bounded by `Config.max_pipeline_rx_bytes` (default `64 MiB`).
- **Bounded out-of-band push inbox:** RESP3 `>` push frames arriving during ordinary commands are queued into a bounded `std.VecDeque` (default `1024`, configurable via `Config.max_queued_pushes`), with a cumulative `16 MiB` byte cap, evicting the oldest entry and incrementing `dropped_pushes` when full. Oversized pushes are dropped without evicting existing entries.

## Example

```blood show
let client = redis.Client.connect_url("redis://127.0.0.1:6379/0?protocol=3")?
defer client.close()

client.set("greeting", "hello")?
let value = client.get_str("greeting")? // .Some("hello")

let pipe = redis.Pipeline.new()
pipe.incr("visits")
pipe.get("greeting")
let replies = client.exec_pipeline(move pipe)?
```

## Limitations

- Single-connection client; connection pooling (`pkg/pool`), Sentinel discovery, and automatic Cluster `MOVED`/`ASK` slot routing are not yet built in (`ServerError.kind()` exposes parsed `Moved`/`Ask` slot and address for caller-side routing).
- `Client` is a synchronous blocking client (no multiplexed concurrent callers on one connection); use one `Client` per task or a pool.
- TLS 1.3 runs through `pkg/tls/io` over the caller-provided `tls.Tls` backend (`tls.awslc` for real apps, whose thin Blood wrapper is not separately audited, or unaudited pure-Blood `tls.Unaudited` for tests; supports TLS 1.3 only, no TLS 1.2 or client-cert mTLS yet).

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="redis-AttributedValue"><a class="ref-name" href="#redis-AttributedValue">redis.AttributedValue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L109" target="_blank" rel="noopener" title="redis.AttributedValue on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub struct redis.AttributedValue { attrs: std.Vec<MapEntry>, value: Value }
```

Payload behind `Value.Attributed`, stored out-of-line so `sizeof(Value)` stays `32` bytes.

<div class="ref-item" id="redis-Client"><a class="ref-name" href="#redis-Client">redis.Client</a><a class="ref-of" href="#of-redis-Client">85 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/client.blood#L13" target="_blank" rel="noopener" title="redis.Client on GitHub">pkg/redis/client.blood ↗</a></div>

```blood sig
pub linear struct redis.Client
```

Linear Redis client connection. Must be closed with `Client.close`.

<div class="ref-members" id="of-redis-Client">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="redis-Client-append" data-of="redis.Client"><a class="ref-name" href="#redis-Client-append">redis.Client.append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L686" target="_blank" rel="noopener" title="redis.Client.append on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.append(mut c: Client, key: str, value: str) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`APPEND <key> <value>` — returns new byte length.

<div class="ref-item" id="redis-Client-client_id" data-of="redis.Client"><a class="ref-name" href="#redis-Client-client_id">redis.Client.client_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/client.blood#L44" target="_blank" rel="noopener" title="redis.Client.client_id on GitHub">pkg/redis/client.blood ↗</a></div>

```blood sig
pub fn redis.Client.client_id(c: Client) -> i64
```

Server-assigned client connection ID reported by `HELLO 3` (`0` in RESP2 mode).

<div class="ref-item" id="redis-Client-close" data-of="redis.Client"><a class="ref-name" href="#redis-Client-close">redis.Client.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/client.blood#L58" target="_blank" rel="noopener" title="redis.Client.close on GitHub">pkg/redis/client.blood ↗</a></div>

```blood sig
pub fn redis.Client.close(move c: Client) needs { std.sys.Net, std.sys.Poll, tls.Tls }
```

Closes the underlying TCP/TLS socket cleanly.

<div class="ref-item" id="redis-Client-cmd" data-of="redis.Client"><a class="ref-name" href="#redis-Client-cmd">redis.Client.cmd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L406" target="_blank" rel="noopener" title="redis.Client.cmd on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.cmd(mut c: Client, args: [Arg]) -> Value needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

Sends an arbitrary command encoded from `args`, returning the server's `Value` reply.
Server error replies (`-` / `!`) fail with `Error.Server`. Pub/Sub subscription commands
(`SUBSCRIBE`, `PSUBSCRIBE`, `SSUBSCRIBE`, `UNSUBSCRIBE`, `PUNSUBSCRIBE`, `SUNSUBSCRIBE`,
ASCII case-insensitive) read validated 3-element confirmations directly from the wire
(including RESP3 `Push` frames) while parking unrelated interleaved pushes: 0-arg `*SUBSCRIBE`
awaits its arity error, 1 target returns its confirmation frame, 2 or more targets return
`Value.Array` of all confirmations, and 0-arg `*UNSUBSCRIBE` (plus named `SUNSUBSCRIBE`,
matching requested target bytes and parking non-matching or earlier unsolicited evictions)
drains behind a pipelined `PING` barrier. Multi-target and barrier-drained batches are bounded
by `limits.max_aggregate_len` and `max_pipeline_rx_bytes`. Unexpected replies (such as `+QUEUED`
in `MULTI`), mid-batch server errors, and `SUNSUBSCRIBE` errors after a confirmation (including
`NOPERM` on the barrier `PING`) close the connection.

<div class="ref-item" id="redis-Client-cmd_raw" data-of="redis.Client"><a class="ref-name" href="#redis-Client-cmd_raw">redis.Client.cmd_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L419" target="_blank" rel="noopener" title="redis.Client.cmd_raw on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.cmd_raw(mut c: Client, args: [Arg]) -> Value needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

Sends an arbitrary command encoded from `args`, returning the raw `Value` (including
`SimpleError`, `BulkError`, and `Attributed` wrappers without converting errors into `fail`).
Pub/Sub subscription commands follow `Client.cmd` while keeping raw wire wrappers and errors;
mid-batch server errors and `SUNSUBSCRIBE` errors after a confirmation (including `NOPERM` on
the barrier `PING`) still close the connection.

<div class="ref-item" id="redis-Client-cmd_strs" data-of="redis.Client"><a class="ref-name" href="#redis-Client-cmd_strs">redis.Client.cmd_strs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L429" target="_blank" rel="noopener" title="redis.Client.cmd_strs on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.cmd_strs(mut c: Client, args: [str]) -> Value needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

Sends an arbitrary command from string arguments, returning the server's `Value` reply.
Follows the same error and Pub/Sub framing rules as `Client.cmd`.

<div class="ref-item" id="redis-Client-connect" data-of="redis.Client"><a class="ref-name" href="#redis-Client-connect">redis.Client.connect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/client.blood#L621" target="_blank" rel="noopener" title="redis.Client.connect on GitHub">pkg/redis/client.blood ↗</a></div>

```blood sig
pub fn redis.Client.connect(config: Config) -> Client needs { std.sys.Net, std.sys.Dns, std.sys.Poll, std.sys.Clock, std.sys.Random, std.sys.TlsRoots, tls.Tls } fails { Error }
```

Connects to a Redis server using `config` and system TLS trust roots (when TLS is enabled).

<div class="ref-item" id="redis-Client-connect_url" data-of="redis.Client"><a class="ref-name" href="#redis-Client-connect_url">redis.Client.connect_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/client.blood#L649" target="_blank" rel="noopener" title="redis.Client.connect_url on GitHub">pkg/redis/client.blood ↗</a></div>

```blood sig
pub fn redis.Client.connect_url(url: str) -> Client needs { std.sys.Net, std.sys.Dns, std.sys.Poll, std.sys.Clock, std.sys.Random, std.sys.TlsRoots, tls.Tls } fails { Error }
```

Connects to a Redis server using a `redis://` or `rediss://` URI.

<div class="ref-item" id="redis-Client-connect_with_fd" data-of="redis.Client"><a class="ref-name" href="#redis-Client-connect_with_fd">redis.Client.connect_with_fd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/client.blood#L681" target="_blank" rel="noopener" title="redis.Client.connect_with_fd on GitHub">pkg/redis/client.blood ↗</a></div>

```blood sig
pub fn redis.Client.connect_with_fd(config: Config, move fd: std.os.Fd) -> Client needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

Wraps an already-connected socket descriptor (`std.os.Fd`) and runs the Redis startup handshake
(useful for `std.sim.SimNet` tests and custom transports).

<div class="ref-item" id="redis-Client-connect_with_roots" data-of="redis.Client"><a class="ref-name" href="#redis-Client-connect_with_roots">redis.Client.connect_with_roots</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/client.blood#L658" target="_blank" rel="noopener" title="redis.Client.connect_with_roots on GitHub">pkg/redis/client.blood ↗</a></div>

```blood sig
pub fn redis.Client.connect_with_roots(config: Config, move roots: tls.TrustStore) -> Client needs { std.sys.Net, std.sys.Dns, std.sys.Poll, std.sys.Clock, std.sys.Random, tls.Tls } fails { Error }
```

Connects to a Redis server using `config` and an explicit `tls.TrustStore`.

<div class="ref-item" id="redis-Client-dbsize" data-of="redis.Client"><a class="ref-name" href="#redis-Client-dbsize">redis.Client.dbsize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L488" target="_blank" rel="noopener" title="redis.Client.dbsize on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.dbsize(mut c: Client) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`DBSIZE`.

<div class="ref-item" id="redis-Client-decr" data-of="redis.Client"><a class="ref-name" href="#redis-Client-decr">redis.Client.decr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L732" target="_blank" rel="noopener" title="redis.Client.decr on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.decr(mut c: Client, key: str) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`DECR <key>`.

<div class="ref-item" id="redis-Client-decr_by" data-of="redis.Client"><a class="ref-name" href="#redis-Client-decr_by">redis.Client.decr_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L738" target="_blank" rel="noopener" title="redis.Client.decr_by on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.decr_by(mut c: Client, key: str, delta: i64) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`DECRBY <key> <delta>`.

<div class="ref-item" id="redis-Client-del" data-of="redis.Client"><a class="ref-name" href="#redis-Client-del">redis.Client.del</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L752" target="_blank" rel="noopener" title="redis.Client.del on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.del(mut c: Client, key: str) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`DEL <key>` — returns number of removed keys (`0` or `1`).

<div class="ref-item" id="redis-Client-del_many" data-of="redis.Client"><a class="ref-name" href="#redis-Client-del_many">redis.Client.del_many</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L758" target="_blank" rel="noopener" title="redis.Client.del_many on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.del_many(mut c: Client, keys: [str]) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`DEL <keys...>`.

<div class="ref-item" id="redis-Client-discard_tx" data-of="redis.Client"><a class="ref-name" href="#redis-Client-discard_tx">redis.Client.discard_tx</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1189" target="_blank" rel="noopener" title="redis.Client.discard_tx on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.discard_tx(mut c: Client) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`DISCARD`.

<div class="ref-item" id="redis-Client-dropped_pushes" data-of="redis.Client"><a class="ref-name" href="#redis-Client-dropped_pushes">redis.Client.dropped_pushes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/client.blood#L50" target="_blank" rel="noopener" title="redis.Client.dropped_pushes on GitHub">pkg/redis/client.blood ↗</a></div>

```blood sig
pub fn redis.Client.dropped_pushes(c: Client) -> u64
```

Number of out-of-band RESP3 push frames dropped because the queue count or byte limit was reached.

<div class="ref-item" id="redis-Client-echo" data-of="redis.Client"><a class="ref-name" href="#redis-Client-echo">redis.Client.echo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L471" target="_blank" rel="noopener" title="redis.Client.echo on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.echo(mut c: Client, message: str) -> str needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`ECHO <message>`.

<div class="ref-item" id="redis-Client-eval" data-of="redis.Client"><a class="ref-name" href="#redis-Client-eval">redis.Client.eval</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1213" target="_blank" rel="noopener" title="redis.Client.eval on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.eval(mut c: Client, script: str, keys: [str], args: [str]) -> Value needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`EVAL <script> <keys.len()> <keys...> <args...>`.

<div class="ref-item" id="redis-Client-exec" data-of="redis.Client"><a class="ref-name" href="#redis-Client-exec">redis.Client.exec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1178" target="_blank" rel="noopener" title="redis.Client.exec on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.exec(mut c: Client) -> Option<Vec<Value>> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`EXEC` — returns `.None` if aborted by a watched key, or `.Some(results)`.

<div class="ref-item" id="redis-Client-exec_pipeline" data-of="redis.Client"><a class="ref-name" href="#redis-Client-exec_pipeline">redis.Client.exec_pipeline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L274" target="_blank" rel="noopener" title="redis.Client.exec_pipeline on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Client.exec_pipeline(mut c: Client, move p: Pipeline) -> Vec<Result<Value, ServerError>> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

Executes every command in `p` in one pipelined batch, returning one `Result<Value, ServerError>`
per queued command in submission order.

Server-level command errors (such as `WRONGTYPE` or `ERR`) are captured in their individual
`Result.Err(ServerError)` slots without aborting subsequent commands or closing the connection.
Transport, timeout, buffer-limit, and protocol errors close the connection and fail with `Error`.

<div class="ref-item" id="redis-Client-exec_pipeline_ok" data-of="redis.Client"><a class="ref-name" href="#redis-Client-exec_pipeline_ok">redis.Client.exec_pipeline_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L397" target="_blank" rel="noopener" title="redis.Client.exec_pipeline_ok on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Client.exec_pipeline_ok(mut c: Client, move p: Pipeline) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

Executes every command in `p` in one pipelined batch, draining all replies to keep the
connection synchronized and failing with the first `Error.Server` if any slot returned an error.

<div class="ref-item" id="redis-Client-exec_pipeline_tape" data-of="redis.Client"><a class="ref-name" href="#redis-Client-exec_pipeline_tape">redis.Client.exec_pipeline_tape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L333" target="_blank" rel="noopener" title="redis.Client.exec_pipeline_tape on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Client.exec_pipeline_tape(mut c: Client, move p: Pipeline, mut tape: RespTape) -> Vec<u64> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

Executes every command in `p` in one pipelined batch, decoding all replies directly into the
reusable flat `RespTape` `tape` and returning the root node index of each reply in submission
order.

Clears `tape` before decoding (retaining its capacities). Zero per-reply heap allocations occur
once `tape` is warmed. Out-of-band RESP3 `Push` frames are routed to `c`'s push queue; outer
`Attribute` frames are unwrapped to their value node index. Server errors remain inspectable as
`TapeKind.SimpleError` / `TapeKind.BulkError` nodes inside `tape`.

<div class="ref-item" id="redis-Client-exists" data-of="redis.Client"><a class="ref-name" href="#redis-Client-exists">redis.Client.exists</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L770" target="_blank" rel="noopener" title="redis.Client.exists on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.exists(mut c: Client, key: str) -> bool needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`EXISTS <key>`.

<div class="ref-item" id="redis-Client-expire" data-of="redis.Client"><a class="ref-name" href="#redis-Client-expire">redis.Client.expire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L776" target="_blank" rel="noopener" title="redis.Client.expire on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.expire(mut c: Client, key: str, seconds: i64) -> bool needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`EXPIRE <key> <seconds>` — returns `true` if timeout was set.

<div class="ref-item" id="redis-Client-flushdb" data-of="redis.Client"><a class="ref-name" href="#redis-Client-flushdb">redis.Client.flushdb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L494" target="_blank" rel="noopener" title="redis.Client.flushdb on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.flushdb(mut c: Client) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`FLUSHDB`.

<div class="ref-item" id="redis-Client-get" data-of="redis.Client"><a class="ref-name" href="#redis-Client-get">redis.Client.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L504" target="_blank" rel="noopener" title="redis.Client.get on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.get(mut c: Client, key: str) -> Option<Vec<u8>> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`GET <key>` returning raw bytes or `.None`.

<div class="ref-item" id="redis-Client-get_f64" data-of="redis.Client"><a class="ref-name" href="#redis-Client-get_f64">redis.Client.get_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L524" target="_blank" rel="noopener" title="redis.Client.get_f64 on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.get_f64(mut c: Client, key: str) -> Option<f64> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`GET <key>` parsed as `Option<f64>`.

<div class="ref-item" id="redis-Client-get_i64" data-of="redis.Client"><a class="ref-name" href="#redis-Client-get_i64">redis.Client.get_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L516" target="_blank" rel="noopener" title="redis.Client.get_i64 on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.get_i64(mut c: Client, key: str) -> Option<i64> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`GET <key>` parsed as `Option<i64>`.

<div class="ref-item" id="redis-Client-get_str" data-of="redis.Client"><a class="ref-name" href="#redis-Client-get_str">redis.Client.get_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L510" target="_blank" rel="noopener" title="redis.Client.get_str on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.get_str(mut c: Client, key: str) -> Option<str> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`GET <key>` returning UTF-8 `str` or `.None`.

<div class="ref-item" id="redis-Client-getdel" data-of="redis.Client"><a class="ref-name" href="#redis-Client-getdel">redis.Client.getdel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L692" target="_blank" rel="noopener" title="redis.Client.getdel on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.getdel(mut c: Client, key: str) -> Option<str> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`GETDEL <key>`.

<div class="ref-item" id="redis-Client-hdel" data-of="redis.Client"><a class="ref-name" href="#redis-Client-hdel">redis.Client.hdel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L892" target="_blank" rel="noopener" title="redis.Client.hdel on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.hdel(mut c: Client, key: str, field: str) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`HDEL <key> <field>`.

<div class="ref-item" id="redis-Client-hget" data-of="redis.Client"><a class="ref-name" href="#redis-Client-hget">redis.Client.hget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L874" target="_blank" rel="noopener" title="redis.Client.hget on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.hget(mut c: Client, key: str, field: str) -> Option<Vec<u8>> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`HGET <key> <field>` returning raw bytes or `.None`.

<div class="ref-item" id="redis-Client-hget_str" data-of="redis.Client"><a class="ref-name" href="#redis-Client-hget_str">redis.Client.hget_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L868" target="_blank" rel="noopener" title="redis.Client.hget_str on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.hget_str(mut c: Client, key: str, field: str) -> Option<str> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`HGET <key> <field>` returning UTF-8 `str` or `.None`.

<div class="ref-item" id="redis-Client-hgetall" data-of="redis.Client"><a class="ref-name" href="#redis-Client-hgetall">redis.Client.hgetall</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L904" target="_blank" rel="noopener" title="redis.Client.hgetall on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.hgetall(mut c: Client, key: str) -> Vec<(str, str)> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`HGETALL <key>` — handles both RESP3 `Map` and RESP2 flat `Array`.

<div class="ref-item" id="redis-Client-hincrby" data-of="redis.Client"><a class="ref-name" href="#redis-Client-hincrby">redis.Client.hincrby</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L936" target="_blank" rel="noopener" title="redis.Client.hincrby on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.hincrby(mut c: Client, key: str, field: str, delta: i64) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`HINCRBY <key> <field> <delta>`.

<div class="ref-item" id="redis-Client-hlen" data-of="redis.Client"><a class="ref-name" href="#redis-Client-hlen">redis.Client.hlen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L898" target="_blank" rel="noopener" title="redis.Client.hlen on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.hlen(mut c: Client, key: str) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`HLEN <key>`.

<div class="ref-item" id="redis-Client-hset" data-of="redis.Client"><a class="ref-name" href="#redis-Client-hset">redis.Client.hset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L880" target="_blank" rel="noopener" title="redis.Client.hset on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.hset(mut c: Client, key: str, field: str, value: str) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`HSET <key> <field> <value>` — returns number of newly added fields.

<div class="ref-item" id="redis-Client-incr" data-of="redis.Client"><a class="ref-name" href="#redis-Client-incr">redis.Client.incr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L702" target="_blank" rel="noopener" title="redis.Client.incr on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.incr(mut c: Client, key: str) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`INCR <key>`.

<div class="ref-item" id="redis-Client-incr_by" data-of="redis.Client"><a class="ref-name" href="#redis-Client-incr_by">redis.Client.incr_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L708" target="_blank" rel="noopener" title="redis.Client.incr_by on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.incr_by(mut c: Client, key: str, delta: i64) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`INCRBY <key> <delta>`.

<div class="ref-item" id="redis-Client-incr_by_float" data-of="redis.Client"><a class="ref-name" href="#redis-Client-incr_by_float">redis.Client.incr_by_float</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L718" target="_blank" rel="noopener" title="redis.Client.incr_by_float on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.incr_by_float(mut c: Client, key: str, delta: f64) -> f64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`INCRBYFLOAT <key> <delta>`.

<div class="ref-item" id="redis-Client-is_closed" data-of="redis.Client"><a class="ref-name" href="#redis-Client-is_closed">redis.Client.is_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/client.blood#L35" target="_blank" rel="noopener" title="redis.Client.is_closed on GitHub">pkg/redis/client.blood ↗</a></div>

```blood sig
pub fn redis.Client.is_closed(c: Client) -> bool
```

True once the connection has suffered a fatal I/O, timeout, or framing error and cannot be reused.

<div class="ref-item" id="redis-Client-key_type" data-of="redis.Client"><a class="ref-name" href="#redis-Client-key_type">redis.Client.key_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L818" target="_blank" rel="noopener" title="redis.Client.key_type on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.key_type(mut c: Client, key: str) -> str needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`TYPE <key>`.

<div class="ref-item" id="redis-Client-llen" data-of="redis.Client"><a class="ref-name" href="#redis-Client-llen">redis.Client.llen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L975" target="_blank" rel="noopener" title="redis.Client.llen on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.llen(mut c: Client, key: str) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`LLEN <key>`.

<div class="ref-item" id="redis-Client-lpop" data-of="redis.Client"><a class="ref-name" href="#redis-Client-lpop">redis.Client.lpop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L963" target="_blank" rel="noopener" title="redis.Client.lpop on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.lpop(mut c: Client, key: str) -> Option<str> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`LPOP <key>`.

<div class="ref-item" id="redis-Client-lpush" data-of="redis.Client"><a class="ref-name" href="#redis-Client-lpush">redis.Client.lpush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L953" target="_blank" rel="noopener" title="redis.Client.lpush on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.lpush(mut c: Client, key: str, values: [str]) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`LPUSH <key> <values...>`.

<div class="ref-item" id="redis-Client-lrange" data-of="redis.Client"><a class="ref-name" href="#redis-Client-lrange">redis.Client.lrange</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L981" target="_blank" rel="noopener" title="redis.Client.lrange on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.lrange(mut c: Client, key: str, start: i64, stop: i64) -> Vec<str> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`LRANGE <key> <start> <stop>`.

<div class="ref-item" id="redis-Client-mget" data-of="redis.Client"><a class="ref-name" href="#redis-Client-mget">redis.Client.mget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L655" target="_blank" rel="noopener" title="redis.Client.mget on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.mget(mut c: Client, keys: [str]) -> Vec<Option<Vec<u8>>> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`MGET <keys...>` returning raw `Option<Vec<u8>>` per requested key.

<div class="ref-item" id="redis-Client-mget_str" data-of="redis.Client"><a class="ref-name" href="#redis-Client-mget_str">redis.Client.mget_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L640" target="_blank" rel="noopener" title="redis.Client.mget_str on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.mget_str(mut c: Client, keys: [str]) -> Vec<Option<str>> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`MGET <keys...>` returning one `Option<str>` per requested key.

<div class="ref-item" id="redis-Client-mset" data-of="redis.Client"><a class="ref-name" href="#redis-Client-mset">redis.Client.mset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L670" target="_blank" rel="noopener" title="redis.Client.mset on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.mset(mut c: Client, pairs: [(str, str)]) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`MSET <k1 v1 k2 v2 ...>`.

<div class="ref-item" id="redis-Client-multi" data-of="redis.Client"><a class="ref-name" href="#redis-Client-multi">redis.Client.multi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1172" target="_blank" rel="noopener" title="redis.Client.multi on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.multi(mut c: Client) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`MULTI`.

<div class="ref-item" id="redis-Client-next_push" data-of="redis.Client"><a class="ref-name" href="#redis-Client-next_push">redis.Client.next_push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/client.blood#L447" target="_blank" rel="noopener" title="redis.Client.next_push on GitHub">pkg/redis/client.blood ↗</a></div>

```blood sig
pub fn redis.Client.next_push(mut c: Client) -> Vec<Value> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

Reads the next out-of-band RESP3 Push frame (returning immediately if one is already queued,
or waiting for incoming server frames in Pub/Sub mode).

<div class="ref-item" id="redis-Client-persist" data-of="redis.Client"><a class="ref-name" href="#redis-Client-persist">redis.Client.persist</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L812" target="_blank" rel="noopener" title="redis.Client.persist on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.persist(mut c: Client, key: str) -> bool needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`PERSIST <key>`.

<div class="ref-item" id="redis-Client-pexpire" data-of="redis.Client"><a class="ref-name" href="#redis-Client-pexpire">redis.Client.pexpire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L788" target="_blank" rel="noopener" title="redis.Client.pexpire on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.pexpire(mut c: Client, key: str, millis: i64) -> bool needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`PEXPIRE <key> <millis>`.

<div class="ref-item" id="redis-Client-ping" data-of="redis.Client"><a class="ref-name" href="#redis-Client-ping">redis.Client.ping</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L442" target="_blank" rel="noopener" title="redis.Client.ping on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.ping(mut c: Client) -> str needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`PING` — returns `"PONG"`.

<div class="ref-item" id="redis-Client-ping_msg" data-of="redis.Client"><a class="ref-name" href="#redis-Client-ping_msg">redis.Client.ping_msg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L463" target="_blank" rel="noopener" title="redis.Client.ping_msg on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.ping_msg(mut c: Client, message: str) -> str needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`PING <message>` — echoes `message`.

<div class="ref-item" id="redis-Client-pop_push" data-of="redis.Client"><a class="ref-name" href="#redis-Client-pop_push">redis.Client.pop_push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/client.blood#L53" target="_blank" rel="noopener" title="redis.Client.pop_push on GitHub">pkg/redis/client.blood ↗</a></div>

```blood sig
pub fn redis.Client.pop_push(mut c: Client) -> Option<Vec<Value>>
```

Pops the oldest queued out-of-band RESP3 push frame without performing I/O.

<div class="ref-item" id="redis-Client-protocol" data-of="redis.Client"><a class="ref-name" href="#redis-Client-protocol">redis.Client.protocol</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/client.blood#L38" target="_blank" rel="noopener" title="redis.Client.protocol on GitHub">pkg/redis/client.blood ↗</a></div>

```blood sig
pub fn redis.Client.protocol(c: Client) -> Protocol
```

Active wire protocol (`Protocol.Resp2` or `Protocol.Resp3`).

<div class="ref-item" id="redis-Client-pttl" data-of="redis.Client"><a class="ref-name" href="#redis-Client-pttl">redis.Client.pttl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L806" target="_blank" rel="noopener" title="redis.Client.pttl on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.pttl(mut c: Client, key: str) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`PTTL <key>`.

<div class="ref-item" id="redis-Client-publish" data-of="redis.Client"><a class="ref-name" href="#redis-Client-publish">redis.Client.publish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1133" target="_blank" rel="noopener" title="redis.Client.publish on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.publish(mut c: Client, channel: str, message: str) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`PUBLISH <channel> <message>` — returns number of receiving subscribers.

<div class="ref-item" id="redis-Client-queued_pushes" data-of="redis.Client"><a class="ref-name" href="#redis-Client-queued_pushes">redis.Client.queued_pushes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/client.blood#L47" target="_blank" rel="noopener" title="redis.Client.queued_pushes on GitHub">pkg/redis/client.blood ↗</a></div>

```blood sig
pub fn redis.Client.queued_pushes(c: Client) -> u64
```

Number of buffered out-of-band RESP3 push frames awaiting consumption.

<div class="ref-item" id="redis-Client-rpop" data-of="redis.Client"><a class="ref-name" href="#redis-Client-rpop">redis.Client.rpop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L969" target="_blank" rel="noopener" title="redis.Client.rpop on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.rpop(mut c: Client, key: str) -> Option<str> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`RPOP <key>`.

<div class="ref-item" id="redis-Client-rpush" data-of="redis.Client"><a class="ref-name" href="#redis-Client-rpush">redis.Client.rpush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L958" target="_blank" rel="noopener" title="redis.Client.rpush on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.rpush(mut c: Client, key: str, values: [str]) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`RPUSH <key> <values...>`.

<div class="ref-item" id="redis-Client-sadd" data-of="redis.Client"><a class="ref-name" href="#redis-Client-sadd">redis.Client.sadd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1003" target="_blank" rel="noopener" title="redis.Client.sadd on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.sadd(mut c: Client, key: str, members: [str]) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`SADD <key> <members...>`.

<div class="ref-item" id="redis-Client-scan" data-of="redis.Client"><a class="ref-name" href="#redis-Client-scan">redis.Client.scan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L826" target="_blank" rel="noopener" title="redis.Client.scan on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.scan(mut c: Client, cursor: u64, pattern: Option<str>, count: Option<u64>) -> ScanResult needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`SCAN <cursor> [MATCH <pattern>] [COUNT <count>]`.

<div class="ref-item" id="redis-Client-scard" data-of="redis.Client"><a class="ref-name" href="#redis-Client-scard">redis.Client.scard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1019" target="_blank" rel="noopener" title="redis.Client.scard on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.scard(mut c: Client, key: str) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`SCARD <key>`.

<div class="ref-item" id="redis-Client-select" data-of="redis.Client"><a class="ref-name" href="#redis-Client-select">redis.Client.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L479" target="_blank" rel="noopener" title="redis.Client.select on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.select(mut c: Client, db: u32) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`SELECT <db>`.

<div class="ref-item" id="redis-Client-server_version" data-of="redis.Client"><a class="ref-name" href="#redis-Client-server_version">redis.Client.server_version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/client.blood#L41" target="_blank" rel="noopener" title="redis.Client.server_version on GitHub">pkg/redis/client.blood ↗</a></div>

```blood sig
pub fn redis.Client.server_version(c: Client) -> str
```

Server version reported by `HELLO 3` (empty when connected in RESP2 mode).

<div class="ref-item" id="redis-Client-set" data-of="redis.Client"><a class="ref-name" href="#redis-Client-set">redis.Client.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L538" target="_blank" rel="noopener" title="redis.Client.set on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.set(mut c: Client, key: str, value: str) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`SET <key> <value>` (UTF-8 string value).

<div class="ref-item" id="redis-Client-set_bytes" data-of="redis.Client"><a class="ref-name" href="#redis-Client-set_bytes">redis.Client.set_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L549" target="_blank" rel="noopener" title="redis.Client.set_bytes on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.set_bytes(mut c: Client, key: str, value: [u8]) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`SET <key> <value>` (binary byte slice value).

<div class="ref-item" id="redis-Client-set_ex" data-of="redis.Client"><a class="ref-name" href="#redis-Client-set_ex">redis.Client.set_ex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L559" target="_blank" rel="noopener" title="redis.Client.set_ex on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.set_ex(mut c: Client, key: str, value: str, seconds: u64) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`SET <key> <value> EX <seconds>`.

<div class="ref-item" id="redis-Client-set_nx" data-of="redis.Client"><a class="ref-name" href="#redis-Client-set_nx">redis.Client.set_nx</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L570" target="_blank" rel="noopener" title="redis.Client.set_nx on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.set_nx(mut c: Client, key: str, value: str) -> bool needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`SET <key> <value> NX` — returns `true` if set, `false` if key already existed.

<div class="ref-item" id="redis-Client-set_with" data-of="redis.Client"><a class="ref-name" href="#redis-Client-set_with">redis.Client.set_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L585" target="_blank" rel="noopener" title="redis.Client.set_with on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.set_with(mut c: Client, key: str, value: [u8], options: SetOptions) -> Value needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`SET <key> <value> [EX|PX|NX|XX|KEEPTTL|GET]` returning the raw reply (`SimpleString("OK")`,
`Null`, or previous bulk string when `opts.get` is set).

<div class="ref-item" id="redis-Client-sismember" data-of="redis.Client"><a class="ref-name" href="#redis-Client-sismember">redis.Client.sismember</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1013" target="_blank" rel="noopener" title="redis.Client.sismember on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.sismember(mut c: Client, key: str, member: str) -> bool needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`SISMEMBER <key> <member>`.

<div class="ref-item" id="redis-Client-smembers" data-of="redis.Client"><a class="ref-name" href="#redis-Client-smembers">redis.Client.smembers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1025" target="_blank" rel="noopener" title="redis.Client.smembers on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.smembers(mut c: Client, key: str) -> Vec<str> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`SMEMBERS <key>` — handles both RESP3 `Set` and RESP2 `Array`.

<div class="ref-item" id="redis-Client-srem" data-of="redis.Client"><a class="ref-name" href="#redis-Client-srem">redis.Client.srem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1008" target="_blank" rel="noopener" title="redis.Client.srem on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.srem(mut c: Client, key: str, members: [str]) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`SREM <key> <members...>`.

<div class="ref-item" id="redis-Client-subscribe" data-of="redis.Client"><a class="ref-name" href="#redis-Client-subscribe">redis.Client.subscribe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1142" target="_blank" rel="noopener" title="redis.Client.subscribe on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.subscribe(mut c: Client, channels: [str]) -> Vec<Vec<Value>> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`SUBSCRIBE <channels...>` — sends the subscription request and reads one `"subscribe"`
confirmation frame per channel straight from the wire (returned as push/array payloads),
parking any interleaved non-confirmation frames in the FIFO push inbox (within
`max_queued_pushes`) and failing closed with `Error.TypeMismatch` on an unexpected frame type.

<div class="ref-item" id="redis-Client-ttl" data-of="redis.Client"><a class="ref-name" href="#redis-Client-ttl">redis.Client.ttl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L800" target="_blank" rel="noopener" title="redis.Client.ttl on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.ttl(mut c: Client, key: str) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`TTL <key>` (`-2` if missing, `-1` if no expiry, else remaining seconds).

<div class="ref-item" id="redis-Client-unsubscribe" data-of="redis.Client"><a class="ref-name" href="#redis-Client-unsubscribe">redis.Client.unsubscribe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1161" target="_blank" rel="noopener" title="redis.Client.unsubscribe on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.unsubscribe(mut c: Client, channels: [str]) -> Vec<Vec<Value>> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`UNSUBSCRIBE <channels...>` — sends the unsubscribe request and reads one `"unsubscribe"`
confirmation frame per named channel straight from the wire, parking any interleaved
non-confirmation frames in the FIFO push inbox (within `max_queued_pushes`). With no channels,
pipelines a zero-argument `PING` reply barrier after `UNSUBSCRIBE` and loops until that
barrier arrives (`+PONG` or RESP2 Pub/Sub `["pong", ""]`), so active pattern/shard
subscriptions cannot prevent completion; `NOPERM` on the barrier `PING` after confirmations
returns the confirmations, while an `UNSUBSCRIBE` server error drains the barrier and fails.
Unexpected reply types fail closed with `Error.TypeMismatch` and set `is_closed()`.

<div class="ref-item" id="redis-Client-unwatch" data-of="redis.Client"><a class="ref-name" href="#redis-Client-unwatch">redis.Client.unwatch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1207" target="_blank" rel="noopener" title="redis.Client.unwatch on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.unwatch(mut c: Client) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`UNWATCH`.

<div class="ref-item" id="redis-Client-watch" data-of="redis.Client"><a class="ref-name" href="#redis-Client-watch">redis.Client.watch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1195" target="_blank" rel="noopener" title="redis.Client.watch on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.watch(mut c: Client, keys: [str]) needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`WATCH <keys...>`.

<div class="ref-item" id="redis-Client-zadd" data-of="redis.Client"><a class="ref-name" href="#redis-Client-zadd">redis.Client.zadd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1037" target="_blank" rel="noopener" title="redis.Client.zadd on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.zadd(mut c: Client, key: str, score: f64, member: str) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`ZADD <key> <score> <member>`.

<div class="ref-item" id="redis-Client-zcard" data-of="redis.Client"><a class="ref-name" href="#redis-Client-zcard">redis.Client.zcard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1065" target="_blank" rel="noopener" title="redis.Client.zcard on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.zcard(mut c: Client, key: str) -> i64 needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`ZCARD <key>`.

<div class="ref-item" id="redis-Client-zrange_with_scores" data-of="redis.Client"><a class="ref-name" href="#redis-Client-zrange_with_scores">redis.Client.zrange_with_scores</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1072" target="_blank" rel="noopener" title="redis.Client.zrange_with_scores on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.zrange_with_scores(mut c: Client, key: str, start: i64, stop: i64) -> Vec<ScoredMember> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`ZRANGE <key> <start> <stop> WITHSCORES` — handles both RESP3 nested `[member, score]` pairs
and RESP2 flat `[member, score, ...]` arrays.

<div class="ref-item" id="redis-Client-zscore" data-of="redis.Client"><a class="ref-name" href="#redis-Client-zscore">redis.Client.zscore</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L1050" target="_blank" rel="noopener" title="redis.Client.zscore on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub fn redis.Client.zscore(mut c: Client, key: str, member: str) -> Option<f64> needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { Error }
```

`ZSCORE <key> <member>`.

</div>

<div class="ref-item" id="redis-Config"><a class="ref-name" href="#redis-Config">redis.Config</a><a class="ref-of" href="#of-redis-Config">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/config.blood#L18" target="_blank" rel="noopener" title="redis.Config on GitHub">pkg/redis/config.blood ↗</a></div>

```blood sig
pub struct redis.Config { host: str, port: u16, username: str, password: str, db: u32, protocol: Protocol, client_name: str, tls: TlsMode, connect_timeout_ms: u64, read_timeout_ms: u64, write_timeout_ms: u64, limits: Limits, max_pipeline_rx_bytes: u64, max_queued_pushes: u64 }
```

Parameters controlling a Redis client connection.
`std.Show` always redacts `password` as `"<REDACTED>"`.

- `max_pipeline_rx_bytes: u64`: Maximum receive bytes buffered while flushing a pipeline (default `64 MiB`).
- `max_queued_pushes: u64`: Maximum out-of-band RESP3 push frames queued before dropping oldest (default `1024`).

<div class="ref-members" id="of-redis-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="redis-Config-from_url" data-of="redis.Config"><a class="ref-name" href="#redis-Config-from_url">redis.Config.from_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/config.blood#L152" target="_blank" rel="noopener" title="redis.Config.from_url on GitHub">pkg/redis/config.blood ↗</a></div>

```blood sig
pub fn redis.Config.from_url(url: str) -> Config fails { Error }
```

Parses a `redis://` or `rediss://` URI into a validated `Config`.

Supported syntax: `redis[s]://[username[:password]@]host[:port][/db][?params]`.
Supported query parameters: `protocol` (`2` or `3`), `db`, `client_name`,
`connect_timeout_ms`, `read_timeout_ms`, `write_timeout_ms`, `tls` (`disable`, `require`, `verify-full`;
`rediss://` rejects `tls=disable`).

</div>

<div class="ref-item" id="redis-Decoder"><a class="ref-name" href="#redis-Decoder">redis.Decoder</a><a class="ref-of" href="#of-redis-Decoder">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/decoder.blood#L54" target="_blank" rel="noopener" title="redis.Decoder on GitHub">pkg/redis/decoder.blood ↗</a></div>

```blood sig
pub struct redis.Decoder
```

Bounded incremental RESP2/RESP3 stream decoder.

<div class="ref-members" id="of-redis-Decoder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="redis-Decoder-decode_tape" data-of="redis.Decoder"><a class="ref-name" href="#redis-Decoder-decode_tape">redis.Decoder.decode_tape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/decoder.blood#L1372" target="_blank" rel="noopener" title="redis.Decoder.decode_tape on GitHub">pkg/redis/decoder.blood ↗</a></div>

```blood sig
pub fn redis.Decoder.decode_tape(mut d: Decoder, input: [u8], mut pos: u64, mut tape: RespTape) -> DecodeStep fails { Error }
```

Feeds `input[pos..]` into `d`, advancing `pos` as bytes are consumed.

Returns `DecodeStep.Complete(root_idx)` once a complete RESP2/RESP3 frame has been appended to
`tape` (leaving any trailing bytes for subsequent frames untouched at `pos`), or
`DecodeStep.NeedMore` when more bytes are required. Callers must pass the same unmodified
`tape` across `NeedMore` calls until the frame completes. On any protocol error, `d` is reset,
`pos` is restored to its value on entry to the failing call, partial frame entries are rolled
back from `tape`, and the typed `Error.Protocol` is returned.

Calling `decode_tape` while a `Decoder.decode_value` frame is in progress fails with
`Error.Unsupported` (even when `pos >= input.len()`) without modifying `d`, `pos`, or `tape`.
Finish the in-progress frame or call `Decoder.reset` first.

<div class="ref-item" id="redis-Decoder-decode_value" data-of="redis.Decoder"><a class="ref-name" href="#redis-Decoder-decode_value">redis.Decoder.decode_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/decoder.blood#L1521" target="_blank" rel="noopener" title="redis.Decoder.decode_value on GitHub">pkg/redis/decoder.blood ↗</a></div>

```blood sig
pub fn redis.Decoder.decode_value(mut d: Decoder, input: [u8], mut pos: u64) -> Option<Value> fails { Error }
```

Incrementally decodes the next owned `Value` from `input[pos..]`, advancing `pos`.

Decodes complete frames directly into `Value` without an intermediate tape copy; falls back to
`d`'s reusable `RespTape` only for fragmented, streamed, or >16-deep frames. On any protocol
error, `d` is reset, `pos` is restored to its value on entry to the failing call, and the typed
`Error.Protocol` is returned.

Calling `decode_value` while a `Decoder.decode_tape` frame is in progress fails with
`Error.Unsupported` (even when `pos >= input.len()`) without modifying `d` or `pos`. Finish
the in-progress frame or call `Decoder.reset` first.

<div class="ref-item" id="redis-Decoder-limits" data-of="redis.Decoder"><a class="ref-name" href="#redis-Decoder-limits">redis.Decoder.limits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/decoder.blood#L102" target="_blank" rel="noopener" title="redis.Decoder.limits on GitHub">pkg/redis/decoder.blood ↗</a></div>

```blood sig
pub fn redis.Decoder.limits(d: Decoder) -> Limits
```

Returns the active `Limits` enforced by `d`.

<div class="ref-item" id="redis-Decoder-new" data-of="redis.Decoder"><a class="ref-name" href="#redis-Decoder-new">redis.Decoder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/decoder.blood#L76" target="_blank" rel="noopener" title="redis.Decoder.new on GitHub">pkg/redis/decoder.blood ↗</a></div>

```blood sig
pub fn redis.Decoder.new() -> Decoder
```

Creates a `Decoder` with default bounded `Limits`.

<div class="ref-item" id="redis-Decoder-reset" data-of="redis.Decoder"><a class="ref-name" href="#redis-Decoder-reset">redis.Decoder.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/decoder.blood#L106" target="_blank" rel="noopener" title="redis.Decoder.reset on GitHub">pkg/redis/decoder.blood ↗</a></div>

```blood sig
pub fn redis.Decoder.reset(mut d: Decoder)
```

Resets any in-progress partial frame state and clears the internal scratch tape while keeping
allocated buffers for reuse.

<div class="ref-item" id="redis-Decoder-with_limits" data-of="redis.Decoder"><a class="ref-name" href="#redis-Decoder-with_limits">redis.Decoder.with_limits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/decoder.blood#L81" target="_blank" rel="noopener" title="redis.Decoder.with_limits on GitHub">pkg/redis/decoder.blood ↗</a></div>

```blood sig
pub fn redis.Decoder.with_limits(limits: Limits) -> Decoder
```

Creates a `Decoder` enforcing custom `Limits`.

</div>

<div class="ref-item" id="redis-Limits"><a class="ref-name" href="#redis-Limits">redis.Limits</a><a class="ref-of" href="#of-redis-Limits">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L16" target="_blank" rel="noopener" title="redis.Limits on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub struct redis.Limits { max_depth: u64, max_bulk_len: u64, max_aggregate_len: u64, max_frame_bytes: u64, max_line_len: u64 }
```

Hard safety limits enforced by the incremental RESP2/RESP3 decoder before allocating.

- `max_depth: u64`: Maximum nesting depth of arrays, maps, sets, pushes, and attributes (default `64`, hard ceiling `512`).
- `max_bulk_len: u64`: Maximum byte length of a single bulk string, bulk error, verbatim string, or streamed string (default `512 MiB`).
- `max_aggregate_len: u64`: Maximum element count (or pair count for maps/attributes) of a single aggregate (default `1_048_576`).
- `max_frame_bytes: u64`: Maximum cumulative wire bytes consumed for one top-level RESP frame (default `64 MiB`).
- `max_line_len: u64`: Maximum line length before `\r\n` for headers, simple strings, errors, and numbers (default `64 KiB`).

<div class="ref-members" id="of-redis-Limits">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="redis-Limits-default" data-of="redis.Limits"><a class="ref-name" href="#redis-Limits-default">redis.Limits.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L30" target="_blank" rel="noopener" title="redis.Limits.default on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.Limits.default() -> Limits
```

Returns the default bounded `Limits`.

</div>

<div class="ref-item" id="redis-MapEntry"><a class="ref-name" href="#redis-MapEntry">redis.MapEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L102" target="_blank" rel="noopener" title="redis.MapEntry on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub struct redis.MapEntry { key: Value, value: Value }
```

Key-value pair in a RESP3 Map (`%`) or Attribute (`|`) (`64` bytes — one cache line).

<div class="ref-item" id="redis-Pipeline"><a class="ref-name" href="#redis-Pipeline">redis.Pipeline</a><a class="ref-of" href="#of-redis-Pipeline">26 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L17" target="_blank" rel="noopener" title="redis.Pipeline on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub linear struct redis.Pipeline { buf: std.bytes.Bytes, .. }
```

Linear batch of pre-encoded Redis commands.
Consume via `Client.exec_pipeline`, `Client.exec_pipeline_tape`, `Client.exec_pipeline_ok`,
or drop via `Pipeline.discard`.

<div class="ref-members" id="of-redis-Pipeline">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="redis-Pipeline-cmd" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-cmd">redis.Pipeline.cmd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L81" target="_blank" rel="noopener" title="redis.Pipeline.cmd on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.cmd(mut p: Pipeline, args: [Arg])
```

Queues an arbitrary command from `Arg` values.

An empty `args` slice (failing with `Error.Config`) or a Pub/Sub subscription command (failing
with `Error.Unsupported`) is not encoded and does not increment `len` or `wire_bytes`, but
marks `p` as non-empty (`is_empty()` returns `false`) so `exec_pipeline*` fails without sending
any bytes. When multiple invalid commands are queued, the first fault determines the error.

<div class="ref-item" id="redis-Pipeline-cmd_strs" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-cmd_strs">redis.Pipeline.cmd_strs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L97" target="_blank" rel="noopener" title="redis.Pipeline.cmd_strs on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.cmd_strs(mut p: Pipeline, args: [str])
```

Queues an arbitrary command from string slices.

Follows the same empty-command, Pub/Sub rejection, and first-fault rules as `Pipeline.cmd`.

<div class="ref-item" id="redis-Pipeline-decr" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-decr">redis.Pipeline.decr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L162" target="_blank" rel="noopener" title="redis.Pipeline.decr on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.decr(mut p: Pipeline, key: str)
```

Queues `DECR <key>`.

<div class="ref-item" id="redis-Pipeline-del" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-del">redis.Pipeline.del</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L169" target="_blank" rel="noopener" title="redis.Pipeline.del on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.del(mut p: Pipeline, key: str)
```

Queues `DEL <key>`.

<div class="ref-item" id="redis-Pipeline-discard" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-discard">redis.Pipeline.discard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L54" target="_blank" rel="noopener" title="redis.Pipeline.discard on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.discard(move p: Pipeline)
```

Discards an unexecuted `Pipeline` without touching any connection.

<div class="ref-item" id="redis-Pipeline-exists" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-exists">redis.Pipeline.exists</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L176" target="_blank" rel="noopener" title="redis.Pipeline.exists on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.exists(mut p: Pipeline, key: str)
```

Queues `EXISTS <key>`.

<div class="ref-item" id="redis-Pipeline-expire" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-expire">redis.Pipeline.expire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L183" target="_blank" rel="noopener" title="redis.Pipeline.expire on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.expire(mut p: Pipeline, key: str, seconds: i64)
```

Queues `EXPIRE <key> <seconds>`.

<div class="ref-item" id="redis-Pipeline-get" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-get">redis.Pipeline.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L120" target="_blank" rel="noopener" title="redis.Pipeline.get on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.get(mut p: Pipeline, key: str)
```

Queues `GET <key>`.

<div class="ref-item" id="redis-Pipeline-hget" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-hget">redis.Pipeline.hget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L197" target="_blank" rel="noopener" title="redis.Pipeline.hget on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.hget(mut p: Pipeline, key: str, field: str)
```

Queues `HGET <key> <field>`.

<div class="ref-item" id="redis-Pipeline-hset" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-hset">redis.Pipeline.hset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L204" target="_blank" rel="noopener" title="redis.Pipeline.hset on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.hset(mut p: Pipeline, key: str, field: str, value: str)
```

Queues `HSET <key> <field> <value>`.

<div class="ref-item" id="redis-Pipeline-incr" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-incr">redis.Pipeline.incr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L148" target="_blank" rel="noopener" title="redis.Pipeline.incr on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.incr(mut p: Pipeline, key: str)
```

Queues `INCR <key>`.

<div class="ref-item" id="redis-Pipeline-incr_by" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-incr_by">redis.Pipeline.incr_by</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L155" target="_blank" rel="noopener" title="redis.Pipeline.incr_by on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.incr_by(mut p: Pipeline, key: str, delta: i64)
```

Queues `INCRBY <key> <delta>`.

<div class="ref-item" id="redis-Pipeline-is_empty" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-is_empty">redis.Pipeline.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L47" target="_blank" rel="noopener" title="redis.Pipeline.is_empty on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.is_empty(p: Pipeline) -> bool
```

True when `p` contains no queued commands and has not been poisoned by an invalid
`Pipeline.cmd` or `Pipeline.cmd_strs` call.

Returns `false` when `p` is poisoned even if `len() == 0`, so callers guarding execution on
`is_empty()` do not discard it before `exec_pipeline*` surfaces the error.

<div class="ref-item" id="redis-Pipeline-len" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-len">redis.Pipeline.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L39" target="_blank" rel="noopener" title="redis.Pipeline.len on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.len(p: Pipeline) -> u64
```

Number of queued non-empty commands in `p`.

Empty slices and Pub/Sub subscription commands passed to `Pipeline.cmd` or
`Pipeline.cmd_strs` are excluded from `len` and `wire_bytes`, while still causing
`Pipeline.is_empty` to return `false` and `exec_pipeline*` to fail without sending bytes.

<div class="ref-item" id="redis-Pipeline-lpush" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-lpush">redis.Pipeline.lpush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L211" target="_blank" rel="noopener" title="redis.Pipeline.lpush on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.lpush(mut p: Pipeline, key: str, value: str)
```

Queues `LPUSH <key> <value>`.

<div class="ref-item" id="redis-Pipeline-new" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-new">redis.Pipeline.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L24" target="_blank" rel="noopener" title="redis.Pipeline.new on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.new() -> Pipeline
```

Creates an empty `Pipeline`.

<div class="ref-item" id="redis-Pipeline-ping" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-ping">redis.Pipeline.ping</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L113" target="_blank" rel="noopener" title="redis.Pipeline.ping on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.ping(mut p: Pipeline)
```

Queues `PING`.

<div class="ref-item" id="redis-Pipeline-rpush" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-rpush">redis.Pipeline.rpush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L218" target="_blank" rel="noopener" title="redis.Pipeline.rpush on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.rpush(mut p: Pipeline, key: str, value: str)
```

Queues `RPUSH <key> <value>`.

<div class="ref-item" id="redis-Pipeline-sadd" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-sadd">redis.Pipeline.sadd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L225" target="_blank" rel="noopener" title="redis.Pipeline.sadd on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.sadd(mut p: Pipeline, key: str, member: str)
```

Queues `SADD <key> <member>`.

<div class="ref-item" id="redis-Pipeline-set" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-set">redis.Pipeline.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L127" target="_blank" rel="noopener" title="redis.Pipeline.set on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.set(mut p: Pipeline, key: str, value: str)
```

Queues `SET <key> <value>`.

<div class="ref-item" id="redis-Pipeline-set_bytes" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-set_bytes">redis.Pipeline.set_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L134" target="_blank" rel="noopener" title="redis.Pipeline.set_bytes on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.set_bytes(mut p: Pipeline, key: str, value: [u8])
```

Queues `SET <key> <value>` with binary bytes.

<div class="ref-item" id="redis-Pipeline-set_ex" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-set_ex">redis.Pipeline.set_ex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L141" target="_blank" rel="noopener" title="redis.Pipeline.set_ex on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.set_ex(mut p: Pipeline, key: str, value: str, seconds: u64)
```

Queues `SET <key> <value> EX <seconds>`.

<div class="ref-item" id="redis-Pipeline-ttl" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-ttl">redis.Pipeline.ttl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L190" target="_blank" rel="noopener" title="redis.Pipeline.ttl on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.ttl(mut p: Pipeline, key: str)
```

Queues `TTL <key>`.

<div class="ref-item" id="redis-Pipeline-wire_bytes" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-wire_bytes">redis.Pipeline.wire_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L51" target="_blank" rel="noopener" title="redis.Pipeline.wire_bytes on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.wire_bytes(p: Pipeline) -> u64
```

Encoded wire byte length currently buffered in `p`.

<div class="ref-item" id="redis-Pipeline-with_capacity" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-with_capacity">redis.Pipeline.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L29" target="_blank" rel="noopener" title="redis.Pipeline.with_capacity on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.with_capacity(byte_cap: u64) -> Pipeline
```

Creates an empty `Pipeline` with pre-reserved wire buffer capacity.

<div class="ref-item" id="redis-Pipeline-zadd" data-of="redis.Pipeline"><a class="ref-name" href="#redis-Pipeline-zadd">redis.Pipeline.zadd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood#L232" target="_blank" rel="noopener" title="redis.Pipeline.zadd on GitHub">pkg/redis/pipeline.blood ↗</a></div>

```blood sig
pub fn redis.Pipeline.zadd(mut p: Pipeline, key: str, score: f64, member: str)
```

Queues `ZADD <key> <score> <member>`.

</div>

<div class="ref-item" id="redis-RespTape"><a class="ref-name" href="#redis-RespTape">redis.RespTape</a><a class="ref-of" href="#of-redis-RespTape">14 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L457" target="_blank" rel="noopener" title="redis.RespTape on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub struct redis.RespTape
```

Reusable flat-arena RESP2/RESP3 decoded buffer.

Decoding into a `RespTape` stores all nodes in one contiguous `Vec<TapeNode>` (`16 B/node`)
and all string/bulk bytes in one contiguous `std.bytes.Bytes` slab, avoiding per-value heap
allocations. Call `RespTape.clear` between frames or pipeline batches to retain capacity.

<div class="ref-members" id="of-redis-RespTape">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="redis-RespTape-bool_of" data-of="redis.RespTape"><a class="ref-name" href="#redis-RespTape-bool_of">redis.RespTape.bool_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L530" target="_blank" rel="noopener" title="redis.RespTape.bool_of on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.RespTape.bool_of(t: RespTape, idx: u64) -> bool
```

Returns the `bool` payload of a `Bool` node at `idx`.

<div class="ref-item" id="redis-RespTape-bytes_of" data-of="redis.RespTape"><a class="ref-name" href="#redis-RespTape-bytes_of">redis.RespTape.bytes_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L496" target="_blank" rel="noopener" title="redis.RespTape.bytes_of on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.RespTape.bytes_of(t: RespTape, idx: u64) -> [u8]
```

Borrows the raw payload bytes of a string/bulk/error/bignumber/verbatim node at `idx`.

<div class="ref-item" id="redis-RespTape-clear" data-of="redis.RespTape"><a class="ref-name" href="#redis-RespTape-clear">redis.RespTape.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L477" target="_blank" rel="noopener" title="redis.RespTape.clear on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.RespTape.clear(mut t: RespTape)
```

Clears all nodes and payload bytes while keeping allocated capacities for reuse.

<div class="ref-item" id="redis-RespTape-data_len" data-of="redis.RespTape"><a class="ref-name" href="#redis-RespTape-data_len">redis.RespTape.data_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L488" target="_blank" rel="noopener" title="redis.RespTape.data_len on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.RespTape.data_len(t: RespTape) -> u64
```

Number of payload bytes currently stored in `t`.

<div class="ref-item" id="redis-RespTape-double_of" data-of="redis.RespTape"><a class="ref-name" href="#redis-RespTape-double_of">redis.RespTape.double_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L526" target="_blank" rel="noopener" title="redis.RespTape.double_of on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.RespTape.double_of(t: RespTape, idx: u64) -> f64
```

Returns the `f64` payload of a `Double` node at `idx`.

<div class="ref-item" id="redis-RespTape-int_of" data-of="redis.RespTape"><a class="ref-name" href="#redis-RespTape-int_of">redis.RespTape.int_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L522" target="_blank" rel="noopener" title="redis.RespTape.int_of on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.RespTape.int_of(t: RespTape, idx: u64) -> i64
```

Returns the `i64` payload of an `Int` node at `idx`.

<div class="ref-item" id="redis-RespTape-len" data-of="redis.RespTape"><a class="ref-name" href="#redis-RespTape-len">redis.RespTape.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L484" target="_blank" rel="noopener" title="redis.RespTape.len on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.RespTape.len(t: RespTape) -> u64
```

Number of nodes currently stored in `t`.

<div class="ref-item" id="redis-RespTape-new" data-of="redis.RespTape"><a class="ref-name" href="#redis-RespTape-new">redis.RespTape.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L463" target="_blank" rel="noopener" title="redis.RespTape.new on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.RespTape.new() -> RespTape
```

Creates an empty `RespTape`.

<div class="ref-item" id="redis-RespTape-next_sibling" data-of="redis.RespTape"><a class="ref-name" href="#redis-RespTape-next_sibling">redis.RespTape.next_sibling</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L542" target="_blank" rel="noopener" title="redis.RespTape.next_sibling on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.RespTape.next_sibling(t: RespTape, idx: u64) -> u64
```

Returns the index immediately past the subtree rooted at `idx` in `O(1)`.

<div class="ref-item" id="redis-RespTape-node" data-of="redis.RespTape"><a class="ref-name" href="#redis-RespTape-node">redis.RespTape.node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L492" target="_blank" rel="noopener" title="redis.RespTape.node on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.RespTape.node(t: RespTape, idx: u64) -> TapeNode
```

Returns the `TapeNode` at `idx`.

<div class="ref-item" id="redis-RespTape-str_of" data-of="redis.RespTape"><a class="ref-name" href="#redis-RespTape-str_of">redis.RespTape.str_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L553" target="_blank" rel="noopener" title="redis.RespTape.str_of on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.RespTape.str_of(t: RespTape, idx: u64) -> str fails { Error }
```

Decodes a UTF-8 `str` copy of a string/bulk/error/bignumber/verbatim node at `idx`.

<div class="ref-item" id="redis-RespTape-to_value" data-of="redis.RespTape"><a class="ref-name" href="#redis-RespTape-to_value">redis.RespTape.to_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L558" target="_blank" rel="noopener" title="redis.RespTape.to_value on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.RespTape.to_value(t: RespTape, idx: u64) -> Value fails { Error }
```

Materializes the subtree rooted at `idx` into an owned `Value`.

<div class="ref-item" id="redis-RespTape-verbatim_format_bytes" data-of="redis.RespTape"><a class="ref-name" href="#redis-RespTape-verbatim_format_bytes">redis.RespTape.verbatim_format_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L510" target="_blank" rel="noopener" title="redis.RespTape.verbatim_format_bytes on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.RespTape.verbatim_format_bytes(t: RespTape, idx: u64) -> [u8]
```

Borrows the 3-byte format tag of a `Verbatim` node at `idx`.

<div class="ref-item" id="redis-RespTape-with_capacity" data-of="redis.RespTape"><a class="ref-name" href="#redis-RespTape-with_capacity">redis.RespTape.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L468" target="_blank" rel="noopener" title="redis.RespTape.with_capacity on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.RespTape.with_capacity(node_cap: u64, byte_cap: u64) -> RespTape
```

Creates an empty `RespTape` with pre-reserved node and byte slab capacities.

</div>

<div class="ref-item" id="redis-ScanResult"><a class="ref-name" href="#redis-ScanResult">redis.ScanResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L23" target="_blank" rel="noopener" title="redis.ScanResult on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub struct redis.ScanResult { cursor: u64, keys: std.Vec<str> }
```

Cursor and keys returned by `Client.scan`.

<div class="ref-item" id="redis-ScoredMember"><a class="ref-name" href="#redis-ScoredMember">redis.ScoredMember</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L30" target="_blank" rel="noopener" title="redis.ScoredMember on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub struct redis.ScoredMember { member: str, score: f64 }
```

Member and score returned by `Client.zrange_with_scores`.

<div class="ref-item" id="redis-ServerError"><a class="ref-name" href="#redis-ServerError">redis.ServerError</a><a class="ref-of" href="#of-redis-ServerError">14 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L33" target="_blank" rel="noopener" title="redis.ServerError on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub struct redis.ServerError { raw: str }
```

Compact 24-byte structured error returned by a Redis server in a Simple Error (`-`) or
Bulk Error (`!`) frame.

Stores only the raw wire message (`24` bytes) so `Value.SimpleError` / `Value.BulkError`
keep `sizeof(Value)` at `32` bytes. Call `.code()`, `.message()`, `.kind()`, or the `is_*`
predicates to inspect the error.

<div class="ref-members" id="of-redis-ServerError">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="redis-ServerError-code" data-of="redis.ServerError"><a class="ref-name" href="#redis-ServerError-code">redis.ServerError.code</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L102" target="_blank" rel="noopener" title="redis.ServerError.code on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub fn redis.ServerError.code(e: ServerError) -> str
```

Returns the error prefix token (e.g. `"ERR"`, `"WRONGTYPE"`, `"MOVED"`).

<div class="ref-item" id="redis-ServerError-from_owned" data-of="redis.ServerError"><a class="ref-name" href="#redis-ServerError-from_owned">redis.ServerError.from_owned</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L83" target="_blank" rel="noopener" title="redis.ServerError.from_owned on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub fn redis.ServerError.from_owned(move raw: str) -> ServerError
```

Constructs a `ServerError` taking ownership of `raw` without cloning.

<div class="ref-item" id="redis-ServerError-is_ask" data-of="redis.ServerError"><a class="ref-name" href="#redis-ServerError-is_ask">redis.ServerError.is_ask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L167" target="_blank" rel="noopener" title="redis.ServerError.is_ask on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub fn redis.ServerError.is_ask(e: ServerError) -> bool
```

True when the server returned a cluster `ASK` redirection.

<div class="ref-item" id="redis-ServerError-is_auth" data-of="redis.ServerError"><a class="ref-name" href="#redis-ServerError-is_auth">redis.ServerError.is_auth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L155" target="_blank" rel="noopener" title="redis.ServerError.is_auth on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub fn redis.ServerError.is_auth(e: ServerError) -> bool
```

True when the server returned `NOAUTH`, `WRONGPASS`, or `NOPERM`.

<div class="ref-item" id="redis-ServerError-is_cluster_down" data-of="redis.ServerError"><a class="ref-name" href="#redis-ServerError-is_cluster_down">redis.ServerError.is_cluster_down</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L186" target="_blank" rel="noopener" title="redis.ServerError.is_cluster_down on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub fn redis.ServerError.is_cluster_down(e: ServerError) -> bool
```

True when the server returned `CLUSTERDOWN`.

<div class="ref-item" id="redis-ServerError-is_loading" data-of="redis.ServerError"><a class="ref-name" href="#redis-ServerError-is_loading">redis.ServerError.is_loading</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L177" target="_blank" rel="noopener" title="redis.ServerError.is_loading on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub fn redis.ServerError.is_loading(e: ServerError) -> bool
```

True when the server returned `LOADING`.

<div class="ref-item" id="redis-ServerError-is_moved" data-of="redis.ServerError"><a class="ref-name" href="#redis-ServerError-is_moved">redis.ServerError.is_moved</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L160" target="_blank" rel="noopener" title="redis.ServerError.is_moved on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub fn redis.ServerError.is_moved(e: ServerError) -> bool
```

True when the server returned a cluster `MOVED` redirection.

<div class="ref-item" id="redis-ServerError-is_noscript" data-of="redis.ServerError"><a class="ref-name" href="#redis-ServerError-is_noscript">redis.ServerError.is_noscript</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L174" target="_blank" rel="noopener" title="redis.ServerError.is_noscript on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub fn redis.ServerError.is_noscript(e: ServerError) -> bool
```

True when the server returned `NOSCRIPT`.

<div class="ref-item" id="redis-ServerError-is_readonly" data-of="redis.ServerError"><a class="ref-name" href="#redis-ServerError-is_readonly">redis.ServerError.is_readonly</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L180" target="_blank" rel="noopener" title="redis.ServerError.is_readonly on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub fn redis.ServerError.is_readonly(e: ServerError) -> bool
```

True when the server returned `READONLY`.

<div class="ref-item" id="redis-ServerError-is_try_again" data-of="redis.ServerError"><a class="ref-name" href="#redis-ServerError-is_try_again">redis.ServerError.is_try_again</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L183" target="_blank" rel="noopener" title="redis.ServerError.is_try_again on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub fn redis.ServerError.is_try_again(e: ServerError) -> bool
```

True when the server returned `TRYAGAIN`.

<div class="ref-item" id="redis-ServerError-is_wrong_type" data-of="redis.ServerError"><a class="ref-name" href="#redis-ServerError-is_wrong_type">redis.ServerError.is_wrong_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L152" target="_blank" rel="noopener" title="redis.ServerError.is_wrong_type on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub fn redis.ServerError.is_wrong_type(e: ServerError) -> bool
```

True when the server returned a `WRONGTYPE` error.

<div class="ref-item" id="redis-ServerError-kind" data-of="redis.ServerError"><a class="ref-name" href="#redis-ServerError-kind">redis.ServerError.kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L114" target="_blank" rel="noopener" title="redis.ServerError.kind on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub fn redis.ServerError.kind(e: ServerError) -> ServerErrorKind
```

Returns the classified `ServerErrorKind` for `e`.

<div class="ref-item" id="redis-ServerError-message" data-of="redis.ServerError"><a class="ref-name" href="#redis-ServerError-message">redis.ServerError.message</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L108" target="_blank" rel="noopener" title="redis.ServerError.message on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub fn redis.ServerError.message(e: ServerError) -> str
```

Returns the detail text following the error prefix token, or `""` when absent.

<div class="ref-item" id="redis-ServerError-parse" data-of="redis.ServerError"><a class="ref-name" href="#redis-ServerError-parse">redis.ServerError.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L77" target="_blank" rel="noopener" title="redis.ServerError.parse on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub fn redis.ServerError.parse(raw: str) -> ServerError
```

Parses raw Redis error text (e.g. `"WRONGTYPE Operation against..."` or `"MOVED 3999 127.0.0.1:6381"`).

</div>

<div class="ref-item" id="redis-SetOptions"><a class="ref-name" href="#redis-SetOptions">redis.SetOptions</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood#L6" target="_blank" rel="noopener" title="redis.SetOptions on GitHub">pkg/redis/commands.blood ↗</a></div>

```blood sig
pub struct redis.SetOptions { ex_seconds: std.Option<u64>, px_millis: std.Option<u64>, nx: bool, xx: bool, keep_ttl: bool, get: bool }
```

Options for `Client.set_with`.

- `ex_seconds: std.Option<u64>`: Expire time in seconds (`EX`).
- `px_millis: std.Option<u64>`: Expire time in milliseconds (`PX`).
- `nx: bool`: Only set the key if it does not already exist (`NX`).
- `xx: bool`: Only set the key if it already exists (`XX`).
- `keep_ttl: bool`: Retain existing TTL (`KEEPTTL`).
- `get: bool`: Return the old value stored at key (`GET`).

<div class="ref-item" id="redis-TapeNode"><a class="ref-name" href="#redis-TapeNode">redis.TapeNode</a><a class="ref-of" href="#of-redis-TapeNode">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L428" target="_blank" rel="noopener" title="redis.TapeNode on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub struct redis.TapeNode
```

Compact 16-byte flat node inside a `RespTape` (4 nodes per 64-byte cache line).

`meta` packs the 4-bit `TapeKind` tag in bits `0..4` and the secondary value `b`
(byte length or next-sibling node index) in bits `4..64`. `payload` holds `a`
(`i64` bits, `f64` bits, `bool` `0`/`1`, byte offset in `tape.data`, or container count).

<div class="ref-members" id="of-redis-TapeNode">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="redis-TapeNode-a" data-of="redis.TapeNode"><a class="ref-name" href="#redis-TapeNode-a">redis.TapeNode.a</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L446" target="_blank" rel="noopener" title="redis.TapeNode.a on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.TapeNode.a(n: TapeNode) -> u64
```

Returns the element/pair count (for containers) or byte offset (for string/bulk nodes).

<div class="ref-item" id="redis-TapeNode-b" data-of="redis.TapeNode"><a class="ref-name" href="#redis-TapeNode-b">redis.TapeNode.b</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L450" target="_blank" rel="noopener" title="redis.TapeNode.b on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.TapeNode.b(n: TapeNode) -> u64
```

Returns the next-sibling index (for containers) or byte length (for string/bulk nodes).

<div class="ref-item" id="redis-TapeNode-kind" data-of="redis.TapeNode"><a class="ref-name" href="#redis-TapeNode-kind">redis.TapeNode.kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L440" target="_blank" rel="noopener" title="redis.TapeNode.kind on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.TapeNode.kind(n: TapeNode) -> TapeKind
```

Returns the `TapeKind` of `n`.

</div>

<div class="ref-item" id="redis-TcpTransport"><a class="ref-name" href="#redis-TcpTransport">redis.TcpTransport</a><a class="ref-of" href="#of-redis-TcpTransport">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/transport.blood#L14" target="_blank" rel="noopener" title="redis.TcpTransport on GitHub">pkg/redis/transport.blood ↗</a></div>

```blood sig
pub linear struct redis.TcpTransport
```

Linear wrapper around an open TCP socket descriptor.

<div class="ref-members" id="of-redis-TcpTransport">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="redis-TcpTransport-close" data-of="redis.TcpTransport"><a class="ref-name" href="#redis-TcpTransport-close">redis.TcpTransport.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/transport.blood#L29" target="_blank" rel="noopener" title="redis.TcpTransport.close on GitHub">pkg/redis/transport.blood ↗</a></div>

```blood sig
pub fn redis.TcpTransport.close(move t: TcpTransport) needs { std.sys.Net }
```

Closes the underlying socket descriptor, suppressing close-time errors.

<div class="ref-item" id="redis-TcpTransport-new" data-of="redis.TcpTransport"><a class="ref-name" href="#redis-TcpTransport-new">redis.TcpTransport.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/transport.blood#L19" target="_blank" rel="noopener" title="redis.TcpTransport.new on GitHub">pkg/redis/transport.blood ↗</a></div>

```blood sig
pub fn redis.TcpTransport.new(move fd: std.os.Fd) -> TcpTransport
```

Wraps an already-connected `std.os.Fd` as a `TcpTransport`.

</div>

<div class="ref-item" id="redis-VerbatimString"><a class="ref-name" href="#redis-VerbatimString">redis.VerbatimString</a><a class="ref-of" href="#of-redis-VerbatimString">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L34" target="_blank" rel="noopener" title="redis.VerbatimString on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub struct redis.VerbatimString
```

Compact 24-byte RESP3 verbatim string storing validated `"<3-byte-fmt>:<data>"` wire bytes.

<div class="ref-members" id="of-redis-VerbatimString">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="redis-VerbatimString-data" data-of="redis.VerbatimString"><a class="ref-name" href="#redis-VerbatimString-data">redis.VerbatimString.data</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L86" target="_blank" rel="noopener" title="redis.VerbatimString.data on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.VerbatimString.data(v: VerbatimString) -> [u8]
```

Borrows the payload bytes following the 4-byte `"fmt:"` prefix.

<div class="ref-item" id="redis-VerbatimString-format" data-of="redis.VerbatimString"><a class="ref-name" href="#redis-VerbatimString-format">redis.VerbatimString.format</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L79" target="_blank" rel="noopener" title="redis.VerbatimString.format on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.VerbatimString.format(v: VerbatimString) -> str
```

Returns the 3-byte format tag (e.g. `"txt"`, `"mkd"`).

<div class="ref-item" id="redis-VerbatimString-new" data-of="redis.VerbatimString"><a class="ref-name" href="#redis-VerbatimString-new">redis.VerbatimString.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L39" target="_blank" rel="noopener" title="redis.VerbatimString.new on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.VerbatimString.new(format: str, data: [u8]) -> VerbatimString fails { Error }
```

Constructs a validated `VerbatimString` from a 3-byte UTF-8 `format` tag and payload `data`.

<div class="ref-item" id="redis-VerbatimString-raw_bytes" data-of="redis.VerbatimString"><a class="ref-name" href="#redis-VerbatimString-raw_bytes">redis.VerbatimString.raw_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L93" target="_blank" rel="noopener" title="redis.VerbatimString.raw_bytes on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.VerbatimString.raw_bytes(v: VerbatimString) -> [u8]
```

Borrows the raw `"fmt:data"` wire bytes.

<div class="ref-item" id="redis-VerbatimString-to_data_vec" data-of="redis.VerbatimString"><a class="ref-name" href="#redis-VerbatimString-to_data_vec">redis.VerbatimString.to_data_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L96" target="_blank" rel="noopener" title="redis.VerbatimString.to_data_vec on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.VerbatimString.to_data_vec(v: VerbatimString) -> Vec<u8>
```

Returns an owned copy of the payload bytes (without the `"fmt:"` prefix).

</div>


## Enums

<div class="ref-item" id="redis-Arg"><a class="ref-name" href="#redis-Arg">redis.Arg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L651" target="_blank" rel="noopener" title="redis.Arg on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub enum redis.Arg { Str (str), Bytes (std.Vec<u8>), Int (i64), Uint (u64), Float (f64) }
```

Argument passed to generic `Client.cmd` / `Pipeline.cmd` calls.

<div class="ref-item" id="redis-DecodeStep"><a class="ref-name" href="#redis-DecodeStep">redis.DecodeStep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/decoder.blood#L7" target="_blank" rel="noopener" title="redis.DecodeStep on GitHub">pkg/redis/decoder.blood ↗</a></div>

```blood sig
pub enum redis.DecodeStep { NeedMore, Complete (u64) }
```

Result of feeding a chunk into `Decoder.decode_tape`.

- `NeedMore`: More bytes are needed; caller's cursor has been advanced over every byte consumed so far.
- `Complete (u64)`: One complete RESP2/RESP3 frame was decoded into `tape`, rooted at `root`.

<div class="ref-item" id="redis-Error"><a class="ref-name" href="#redis-Error">redis.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L212" target="_blank" rel="noopener" title="redis.Error on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub enum redis.Error { Config (str), Io (str), Timeout (str), Protocol (ProtocolError), Server (ServerError), Auth (str), Tls (str), TypeMismatch { expected: str, got: str }, Closed, BufferLimit (str), Unsupported (str) }
```

Uniform typed error returned by `pkg/redis` codec and client operations.

<div class="ref-item" id="redis-Protocol"><a class="ref-name" href="#redis-Protocol">redis.Protocol</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L9" target="_blank" rel="noopener" title="redis.Protocol on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub enum redis.Protocol { Resp2, Resp3 }
```

Wire protocol version negotiated with the Redis server.

<div class="ref-item" id="redis-ProtocolError"><a class="ref-name" href="#redis-ProtocolError">redis.ProtocolError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L190" target="_blank" rel="noopener" title="redis.ProtocolError on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub enum redis.ProtocolError { InvalidTypePrefix (u8), InvalidLineEnding, InvalidInteger, InvalidFloat, InvalidBoolean, InvalidBigNumber, InvalidLength, InvalidVerbatimFormat, InvalidUtf8, InvalidStreamChunk, UnexpectedStreamEnd, MaxDepthExceeded, MaxBulkLenExceeded, MaxAggregateLenExceeded, MaxFrameBytesExceeded, MaxLineLenExceeded, UnexpectedEof }
```

Wire-level RESP2/RESP3 framing or validation error.

<div class="ref-item" id="redis-ServerErrorKind"><a class="ref-name" href="#redis-ServerErrorKind">redis.ServerErrorKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood#L6" target="_blank" rel="noopener" title="redis.ServerErrorKind on GitHub">pkg/redis/error.blood ↗</a></div>

```blood sig
pub enum redis.ServerErrorKind { Err, WrongType, NoAuth, WrongPass, NoPerm, Moved { slot: u16, addr: str }, Ask { slot: u16, addr: str }, ClusterDown, Loading, ReadOnly, Busy, Oom, NoScript, TryAgain, ExecAbort, CrossSlot, Custom (str) }
```

Classified Redis server error prefix (`ERR`, `WRONGTYPE`, `MOVED`, `ASK`, etc.).

<div class="ref-item" id="redis-TapeKind"><a class="ref-name" href="#redis-TapeKind">redis.TapeKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L346" target="_blank" rel="noopener" title="redis.TapeKind on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub enum redis.TapeKind { Null, SimpleString, SimpleError, Int, Bulk, Array, Bool, Double, BigNumber, BulkError, Verbatim, Map, Set, Push, Attribute }
```

Kind of a single node stored in a flat `RespTape`.

<div class="ref-item" id="redis-TlsMode"><a class="ref-name" href="#redis-TlsMode">redis.TlsMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/config.blood#L10" target="_blank" rel="noopener" title="redis.TlsMode on GitHub">pkg/redis/config.blood ↗</a></div>

```blood sig
pub enum redis.TlsMode { Disable, Require, VerifyFull }
```

TLS policy for connecting to a Redis server.

`Require` and `VerifyFull` both verify the server certificate chain and identity against
`tls.TrustStore` via `pkg/tls/io`. `VerifyFull` additionally requires a DNS hostname (rejecting
IP literals) and a non-empty trust store.

<div class="ref-item" id="redis-Value"><a class="ref-name" href="#redis-Value">redis.Value</a><a class="ref-of" href="#of-redis-Value">15 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L118" target="_blank" rel="noopener" title="redis.Value on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub enum redis.Value { Null, SimpleString (str), SimpleError (ServerError), Int (i64), Bulk (std.Vec<u8>), Array (std.Vec<redis.Value>), Bool (bool), Double (f64), BigNumber (str), BulkError (ServerError), Verbatim (VerbatimString), Map (std.Vec<MapEntry>), Set (std.Vec<redis.Value>), Push (std.Vec<redis.Value>), Attributed (std.Vec<AttributedValue>) }
```

Compact 32-byte owned RESP2/RESP3 value tree.

Every variant payload fits in `<= 24` bytes (`sizeof(Value) == 32`, `sizeof(MapEntry) == 64`).

- `Attributed (std.Vec<AttributedValue>)`: RESP3 attribute map (`|`) attached to a single inner value (always length `1`).

<div class="ref-members" id="of-redis-Value">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="redis-Value-attributed" data-of="redis.Value"><a class="ref-name" href="#redis-Value-attributed">redis.Value.attributed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L138" target="_blank" rel="noopener" title="redis.Value.attributed on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.Value.attributed(move attrs: Vec<MapEntry>, move value: Value) -> Value
```

Constructs a `Value.Attributed` wrapping `value` with attribute map `attrs`.

<div class="ref-item" id="redis-Value-check_error" data-of="redis.Value"><a class="ref-name" href="#redis-Value-check_error">redis.Value.check_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L184" target="_blank" rel="noopener" title="redis.Value.check_error on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.Value.check_error(move v: Value) -> Value fails { Error }
```

Fails with `Error.Server` if `v` is a server error; otherwise returns the unwrapped value.

<div class="ref-item" id="redis-Value-into_array" data-of="redis.Value"><a class="ref-name" href="#redis-Value-into_array">redis.Value.into_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L280" target="_blank" rel="noopener" title="redis.Value.into_array on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.Value.into_array(move v: Value) -> Vec<Value> fails { Error }
```

Extracts elements from an `Array`, `Set`, or `Push` (`Null` becomes an empty `Vec`).

<div class="ref-item" id="redis-Value-into_bool" data-of="redis.Value"><a class="ref-name" href="#redis-Value-into_bool">redis.Value.into_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L265" target="_blank" rel="noopener" title="redis.Value.into_bool on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.Value.into_bool(move v: Value) -> bool fails { Error }
```

Extracts a `bool` from a RESP3 `Bool`, integer (`0` = false, non-zero = true), or `"OK"`/`"1"`/`"0"`.

<div class="ref-item" id="redis-Value-into_bytes" data-of="redis.Value"><a class="ref-name" href="#redis-Value-into_bytes">redis.Value.into_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L215" target="_blank" rel="noopener" title="redis.Value.into_bytes on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.Value.into_bytes(move v: Value) -> Vec<u8> fails { Error }
```

Extracts raw bytes from a `Bulk`, `SimpleString`, or `Verbatim`.

<div class="ref-item" id="redis-Value-into_f64" data-of="redis.Value"><a class="ref-name" href="#redis-Value-into_f64">redis.Value.into_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L246" target="_blank" rel="noopener" title="redis.Value.into_f64 on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.Value.into_f64(move v: Value) -> f64 fails { Error }
```

Extracts an `f64` from a `Double`, `Int`, or parses float text from a `Bulk` or `SimpleString`.

<div class="ref-item" id="redis-Value-into_i64" data-of="redis.Value"><a class="ref-name" href="#redis-Value-into_i64">redis.Value.into_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L235" target="_blank" rel="noopener" title="redis.Value.into_i64 on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.Value.into_i64(move v: Value) -> i64 fails { Error }
```

Extracts an `i64` from an `Int`, or parses decimal text from a `Bulk` or `SimpleString`.

<div class="ref-item" id="redis-Value-into_map" data-of="redis.Value"><a class="ref-name" href="#redis-Value-into_map">redis.Value.into_map</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L292" target="_blank" rel="noopener" title="redis.Value.into_map on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.Value.into_map(move v: Value) -> Vec<MapEntry> fails { Error }
```

Extracts key-value pairs from a RESP3 `Map`, or a RESP2 even-length flat `Array`.

<div class="ref-item" id="redis-Value-into_opt_bytes" data-of="redis.Value"><a class="ref-name" href="#redis-Value-into_opt_bytes">redis.Value.into_opt_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L226" target="_blank" rel="noopener" title="redis.Value.into_opt_bytes on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.Value.into_opt_bytes(move v: Value) -> Option<Vec<u8>> fails { Error }
```

Extracts `Option<Vec<u8>>` (`None` for `Value.Null`).

<div class="ref-item" id="redis-Value-into_opt_str" data-of="redis.Value"><a class="ref-name" href="#redis-Value-into_opt_str">redis.Value.into_opt_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L206" target="_blank" rel="noopener" title="redis.Value.into_opt_str on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.Value.into_opt_str(move v: Value) -> Option<str> fails { Error }
```

Extracts `Option<str>` (`None` for `Value.Null`).

<div class="ref-item" id="redis-Value-into_str" data-of="redis.Value"><a class="ref-name" href="#redis-Value-into_str">redis.Value.into_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L194" target="_blank" rel="noopener" title="redis.Value.into_str on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.Value.into_str(move v: Value) -> str fails { Error }
```

Extracts an owned `str` from a `SimpleString`, `Bulk`, `Verbatim`, or `BigNumber`.

<div class="ref-item" id="redis-Value-is_error" data-of="redis.Value"><a class="ref-name" href="#redis-Value-is_error">redis.Value.is_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L167" target="_blank" rel="noopener" title="redis.Value.is_error on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.Value.is_error(v: Value) -> bool
```

True when `v` is a `SimpleError` or `BulkError`.

<div class="ref-item" id="redis-Value-is_null" data-of="redis.Value"><a class="ref-name" href="#redis-Value-is_null">redis.Value.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L164" target="_blank" rel="noopener" title="redis.Value.is_null on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.Value.is_null(v: Value) -> bool
```

True when `v` is `Value.Null`.

<div class="ref-item" id="redis-Value-type_name" data-of="redis.Value"><a class="ref-name" href="#redis-Value-type_name">redis.Value.type_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L143" target="_blank" rel="noopener" title="redis.Value.type_name on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.Value.type_name(v: Value) -> str
```

Short human-readable RESP type name for `v` (used in `Error.TypeMismatch`).

<div class="ref-item" id="redis-Value-unwrap_attributed" data-of="redis.Value"><a class="ref-name" href="#redis-Value-unwrap_attributed">redis.Value.unwrap_attributed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L170" target="_blank" rel="noopener" title="redis.Value.unwrap_attributed on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.Value.unwrap_attributed(move v: Value) -> Value
```

Unwraps any outer `Value.Attributed` wrappers, returning the underlying value.

</div>


## Functions

<div class="ref-item" id="redis-decode_one"><a class="ref-name" href="#redis-decode_one">redis.decode_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/decoder.blood#L1566" target="_blank" rel="noopener" title="redis.decode_one on GitHub">pkg/redis/decoder.blood ↗</a></div>

```blood sig
pub fn redis.decode_one(input: [u8]) -> Option<(Value, u64)> fails { Error }
```

Decodes one complete RESP2/RESP3 `Value` from `input` using default `Limits`, returning
`.Some((value, bytes_consumed))` or `.None` if `input` is incomplete.

<div class="ref-item" id="redis-decode_one_with"><a class="ref-name" href="#redis-decode_one_with">redis.decode_one_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/decoder.blood#L1571" target="_blank" rel="noopener" title="redis.decode_one_with on GitHub">pkg/redis/decoder.blood ↗</a></div>

```blood sig
pub fn redis.decode_one_with(input: [u8], limits: Limits) -> Option<(Value, u64)> fails { Error }
```

Decodes one complete RESP2/RESP3 `Value` from `input` under custom `Limits`.

<div class="ref-item" id="redis-encode_array_header"><a class="ref-name" href="#redis-encode_array_header">redis.encode_array_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L758" target="_blank" rel="noopener" title="redis.encode_array_header on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.encode_array_header(mut out: std.bytes.Bytes, argc: u64)
```

Appends a RESP array header (`*<argc>\r\n`) to `out`.

<div class="ref-item" id="redis-encode_bulk_bytes"><a class="ref-name" href="#redis-encode_bulk_bytes">redis.encode_bulk_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L771" target="_blank" rel="noopener" title="redis.encode_bulk_bytes on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.encode_bulk_bytes(mut out: std.bytes.Bytes, data: [u8])
```

Appends a single RESP bulk string (`$<len>\r\n<bytes>\r\n`) to `out`.

<div class="ref-item" id="redis-encode_bulk_i64"><a class="ref-name" href="#redis-encode_bulk_i64">redis.encode_bulk_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L784" target="_blank" rel="noopener" title="redis.encode_bulk_i64 on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.encode_bulk_i64(mut out: std.bytes.Bytes, n: i64)
```

Formats `n` as a RESP bulk string directly into `out` without heap allocation.

<div class="ref-item" id="redis-encode_bulk_str"><a class="ref-name" href="#redis-encode_bulk_str">redis.encode_bulk_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L777" target="_blank" rel="noopener" title="redis.encode_bulk_str on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.encode_bulk_str(mut out: std.bytes.Bytes, s: str)
```

Appends a single RESP bulk string from a `str` to `out`.

<div class="ref-item" id="redis-encode_bulk_u64"><a class="ref-name" href="#redis-encode_bulk_u64">redis.encode_bulk_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L792" target="_blank" rel="noopener" title="redis.encode_bulk_u64 on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.encode_bulk_u64(mut out: std.bytes.Bytes, n: u64)
```

Formats `n` as a RESP bulk string directly into `out` without heap allocation.

<div class="ref-item" id="redis-encode_cmd_args"><a class="ref-name" href="#redis-encode_cmd_args">redis.encode_cmd_args</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L910" target="_blank" rel="noopener" title="redis.encode_cmd_args on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.encode_cmd_args(mut out: std.bytes.Bytes, args: [Arg])
```

Encodes a Redis command from a slice of `Arg` values into `out`.

<div class="ref-item" id="redis-encode_cmd_strs"><a class="ref-name" href="#redis-encode_cmd_strs">redis.encode_cmd_strs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L895" target="_blank" rel="noopener" title="redis.encode_cmd_strs on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.encode_cmd_strs(mut out: std.bytes.Bytes, args: [str])
```

Encodes a Redis command from a slice of `str` arguments into `out`.

<div class="ref-item" id="redis-encode_cmd1"><a class="ref-name" href="#redis-encode_cmd1">redis.encode_cmd1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L867" target="_blank" rel="noopener" title="redis.encode_cmd1 on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.encode_cmd1(mut out: std.bytes.Bytes, a0: [u8])
```

Encodes a 1-argument Redis command in a single `write_spare`.

<div class="ref-item" id="redis-encode_cmd2"><a class="ref-name" href="#redis-encode_cmd2">redis.encode_cmd2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L872" target="_blank" rel="noopener" title="redis.encode_cmd2 on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.encode_cmd2(mut out: std.bytes.Bytes, a0: [u8], a1: [u8])
```

Encodes a 2-argument Redis command (e.g. `GET key`, `INCR key`) in a single `write_spare`.

<div class="ref-item" id="redis-encode_cmd3"><a class="ref-name" href="#redis-encode_cmd3">redis.encode_cmd3</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L877" target="_blank" rel="noopener" title="redis.encode_cmd3 on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.encode_cmd3(mut out: std.bytes.Bytes, a0: [u8], a1: [u8], a2: [u8])
```

Encodes a 3-argument Redis command (e.g. `SET key val`, `HGET k f`) in a single `write_spare`.

<div class="ref-item" id="redis-encode_cmd4"><a class="ref-name" href="#redis-encode_cmd4">redis.encode_cmd4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L882" target="_blank" rel="noopener" title="redis.encode_cmd4 on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.encode_cmd4(mut out: std.bytes.Bytes, a0: [u8], a1: [u8], a2: [u8], a3: [u8])
```

Encodes a 4-argument Redis command (e.g. `HSET k f v`, `SETEX k ttl v`) in a single `write_spare`.

<div class="ref-item" id="redis-encode_value"><a class="ref-name" href="#redis-encode_value">redis.encode_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood#L1019" target="_blank" rel="noopener" title="redis.encode_value on GitHub">pkg/redis/resp.blood ↗</a></div>

```blood sig
pub fn redis.encode_value(mut out: std.bytes.Bytes, val: Value, proto: Protocol) fails { Error }
```

Serializes any RESP2/RESP3 `Value` into `out` under `proto`.

In `Protocol.Resp2`, `Value.Null` encodes as `$-1\r\n` and RESP3-only types (`Bool`, `Double`,
`BigNumber`, `BulkError`, `Verbatim`, `Map`, `Set`, `Push`, `Attributed`) fail with
`Error.Unsupported`. In `Protocol.Resp3`, all types serialize natively.

<div class="ref-item" id="redis-validate_config"><a class="ref-name" href="#redis-validate_config">redis.validate_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/config.blood#L95" target="_blank" rel="noopener" title="redis.validate_config on GitHub">pkg/redis/config.blood ↗</a></div>

```blood sig
pub fn redis.validate_config(config: Config) fails { Error }
```

Validates a `Config` before dialing or negotiating with Redis.


## Trait implementations

<p class="ref-impls"><code id="redis-Eq_for_ActiveFrame">Eq for redis.ActiveFrame</code> <code id="redis-Eq_for_Arg">Eq for redis.Arg</code> <code id="redis-Eq_for_AttributedValue">Eq for redis.AttributedValue</code> <code id="redis-Eq_for_BulkRole">Eq for redis.BulkRole</code> <code id="redis-Eq_for_DecodeState">Eq for redis.DecodeState</code> <code id="redis-Eq_for_DecodeStep">Eq for redis.DecodeStep</code> <code id="redis-Eq_for_Error">Eq for redis.Error</code> <code id="redis-Eq_for_Limits">Eq for redis.Limits</code> <code id="redis-Eq_for_MapEntry">Eq for redis.MapEntry</code> <code id="redis-Eq_for_Protocol">Eq for redis.Protocol</code> <code id="redis-Eq_for_ProtocolError">Eq for redis.ProtocolError</code> <code id="redis-Eq_for_PubSubCmd">Eq for redis.PubSubCmd</code> <code id="redis-Eq_for_ReadyFlags">Eq for redis.ReadyFlags</code> <code id="redis-Eq_for_ScanResult">Eq for redis.ScanResult</code> <code id="redis-Eq_for_ScoredMember">Eq for redis.ScoredMember</code> <code id="redis-Eq_for_ServerError">Eq for redis.ServerError</code> <code id="redis-Eq_for_ServerErrorKind">Eq for redis.ServerErrorKind</code> <code id="redis-Eq_for_SetOptions">Eq for redis.SetOptions</code> <code id="redis-Eq_for_StreamChunkStep">Eq for redis.StreamChunkStep</code> <code id="redis-Eq_for_TapeKind">Eq for redis.TapeKind</code> <code id="redis-Eq_for_TapeNode">Eq for redis.TapeNode</code> <code id="redis-Eq_for_TlsMode">Eq for redis.TlsMode</code> <code id="redis-Eq_for_TryRead">Eq for redis.TryRead</code> <code id="redis-Eq_for_Value">Eq for redis.Value</code> <code id="redis-Eq_for_VerbatimString">Eq for redis.VerbatimString</code> <code id="redis-Show_for_Arg">Show for redis.Arg</code> <code id="redis-Show_for_AttributedValue">Show for redis.AttributedValue</code> <code id="redis-Show_for_Config">std.Show for redis.Config</code> <code id="redis-Show_for_DecodeStep">Show for redis.DecodeStep</code> <code id="redis-Show_for_Error">Show for redis.Error</code> <code id="redis-Show_for_Limits">Show for redis.Limits</code> <code id="redis-Show_for_MapEntry">Show for redis.MapEntry</code> <code id="redis-Show_for_Protocol">Show for redis.Protocol</code> <code id="redis-Show_for_ProtocolError">Show for redis.ProtocolError</code> <code id="redis-Show_for_ScanResult">Show for redis.ScanResult</code> <code id="redis-Show_for_ScoredMember">Show for redis.ScoredMember</code> <code id="redis-Show_for_ServerError">Show for redis.ServerError</code> <code id="redis-Show_for_ServerErrorKind">Show for redis.ServerErrorKind</code> <code id="redis-Show_for_SetOptions">Show for redis.SetOptions</code> <code id="redis-Show_for_TapeKind">Show for redis.TapeKind</code> <code id="redis-Show_for_TapeNode">Show for redis.TapeNode</code> <code id="redis-Show_for_TlsMode">Show for redis.TlsMode</code> <code id="redis-Show_for_Value">Show for redis.Value</code> <code id="redis-Show_for_VerbatimString">Show for redis.VerbatimString</code></p>


## Files

| File | Items |
|---|---|
| [pkg/redis/client.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/client.blood) | 14 |
| [pkg/redis/commands.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/commands.blood) | 72 |
| [pkg/redis/config.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/config.blood) | 4 |
| [pkg/redis/decoder.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/decoder.blood) | 10 |
| [pkg/redis/error.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/error.blood) | 18 |
| [pkg/redis/pipeline.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pipeline.blood) | 30 |
| [pkg/redis/pubsub.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/pubsub.blood) | 0 |
| [pkg/redis/resp.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/resp.blood) | 60 |
| [pkg/redis/transport.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/redis/transport.blood) | 3 |
