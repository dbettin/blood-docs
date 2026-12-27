---
title: log
description: Where `std.Log` output goes: stderr, files or memory. 95 public items.
---

```sh
blood pkg add log
```

This page has the README from [pkg/log](https://github.com/anomalyco/blood/tree/v0.0.24/pkg/log) at v0.0.24, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `log` | Where `std.Log` output goes: stderr, files or memory. |
| `log.otlp` | Sends `std.Log` output to an OpenTelemetry collector. |

Standard-library-only structured logging and tracing sinks and combinators for `std.Log` (`Ring`, `Stderr`, `File`, `Filter`, `Filter.By`, `With`), with no external dependencies or FFI. The package declares `caps: [.Clock, .Env, .Fs, .Stdio]`: every sink needs `.Clock`, `File` also needs `.Fs`, `Stderr` needs `.Stdio`, and `Filter.Spec.from_env` needs `.Env`.

The optional async-batched OTLP/HTTP Protobuf exporter lives in the separate [`pkg/log/otlp`](https://github.com/anomalyco/blood/tree/v0.0.24/pkg/log/otlp) child package (`log.otlp`), which needs `.Net` and more for its `http` dependency (alongside `log`, `proto`, and `schedule`), so this root package stays dependency-free and never needs `.Net`.

## Public types and layers

- `Ring` / `Ring.Buffer` — bounded in-memory sink and its embeddable buffer handle (`new`, `with_min_level`, `len`, `cap`, `dropped`, `clear`, `snapshot`, `drain`, `close`)
- `Stderr` / `Stderr.Config` / `Stderr.Format` / `Stderr.Control` — stderr sink, its configuration, line format, and `Stderr.dropped()` control surface
- `File` / `File.Config` / `File.Control` — append-mode JSONL file sink with rotation, `create_parent_dir`, `File.dropped()`, and `File.clear()`
- `Filter`, `Filter.Spec`, `Filter.Rule`, `Filter.By` — minimum-level and prefix filtering layers plus `Filter.Spec.with_rule` / `Filter.Spec.from_env`
- `With` — prepends static contextual fields to inner events and spans
- `Record.Kind`, `OwnedRecord`, `OwnedField`, `OwnedValue` — owned record model

## Files

- `record.blood`, `format.blood` — structured log records and formatting
- `ring.blood`, `stderr.blood`, `file.blood` — in-memory ring, stderr, and JSONL file sinks
- `filter.blood`, `with.blood` — filtering and contextual field combinators

## Tests

```sh
blood check pkg/log/
blood test pkg/log/
```

## log.otlp

Async-batched OTLP/HTTP Protobuf exporter layer for `std.Log`. It encodes log events and
complete spans (not streaming start/end marks) into OTLP v1 requests and never opens sockets
itself: callers provide `http.Client`, `std.sys.Clock`, and `std.tasks.Tasks`.

### Capabilities

`package.blood` declares `caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]`.
The package itself only uses `.Clock`, `.Env` and `.Scheduler` (for `std.tasks.Tasks`); the others are
for `http` and `log`, which it depends on.

### Config

`Config` holds endpoint, service name, gzip, minimum level, queue/batch/flush/shutdown sizes,
retry count, and `headers: Vec<Header>` whose values are `std.Redacted<str>` (safe `Show`,
never leaked in errors). `Config.from_env` reads `OTEL_EXPORTER_OTLP_ENDPOINT`, `OTEL_SERVICE_NAME`,
`OTEL_EXPORTER_OTLP_COMPRESSION`, and `OTEL_EXPORTER_OTLP_HEADERS` overrides (header values
are percent-decoded, `%XX`, keeping `+` literal); `Config.validate` rejects bad endpoints,
queue/batch sizes, and invalid header names/values.

`client_fetch_config(endpoint)` returns an `http.ClientFetchConfig` that opts into cleartext
HTTP and private IPs only for the IPv4 loopback literal `127.0.0.1` (with a valid non-zero port
when specified, without userinfo, query, or fragment), e.g. a local Motel collector at
`http://127.0.0.1:27686`. Every other endpoint keeps the fail-closed default policy; `[::1]`
stays on that default until `http` supports IPv6 dialing. The returned `ClientFetchConfig`
widens `allow_http` / `allow_private_ips` **scope-wide** for that `ClientFetch` layer, not as
a per-host allowlist, so keep it dedicated to OTLP or shadow it with `http.Client.Live` inside
`body` for outbound application calls.

`Content-Type` and `Content-Encoding` are managed by the exporter; custom `headers` entries
with those names are ignored. Steady-state HTTP requests use a 5,000 ms timeout, separate
from `shutdown_ms`, which bounds the single shared shutdown drain deadline across the worker
and owner (remaining records are marked failed on expiry). An already-in-flight steady-state
request may take up to 5,000 ms past `shutdown_ms` (and an active backoff sleep slice up to
50 ms), while response-body reads and subsequent retries/batches obey the shared deadline.
OTLP/HTTP retries apply to `429`, `502`, `503`, `504`, and retryable transport/timeout
errors; HTTP 200 `partial_success` rejections increment `failed()` without retrying, server
`error_message` text is not copied into `Queue.last_error()` (so redacted headers cannot be
echoed back), and responses over 64 KiB are recorded as truncated without retrying. Locally
minted trace and span IDs are process-seeded with the high bit set (disjoint from monotonic
`log.Ring` IDs and reducing restart collisions); downstream `SpanOpen` IDs are adopted
unchanged.

### Queue and exporter

`Queue.new(capacity)` creates a bounded, refcounted `Channel<Item>` plus mutex-protected
counters; `Queue.close` consumes the handle and drains its channel. `Queue.dropped()`,
`Queue.failed()`, and `Queue.last_error()` report enqueue drops, failed exports, and the
last concise failure message (never header values). `Queue.shutdown()` closes without
consuming so counters remain readable.

`Exporter(queue, min_level)` is a self-wrapping `std.Log` layer that queues events and spans
while forwarding every operation downstream. `drain_once` pops and exports one batch;
`run_worker` loops on the queue with flush/shutdown deadlines; `with_worker` forks a
worker, then shuts down, joins, and drains remaining items on the owner thread. Because
`provide` is lexical, install `Exporter` inside `body`:

```blood show
provide { std.sys.Host, std.Log.Null, http.DnsLookup, http.ClientFetch(log.otlp.client_fetch_config(config.endpoint)), std.tasks.PoolTasks } {
    log.otlp.with_worker<u64>(queue, config, || -> u64 {
        provide { log.otlp.Exporter(queue, config.min_level) } {
            std.Log.info("hello")
            0u64
        }
    })
}
```

`http.Client.Live` uses the default HTTPS-only policy for remote collectors; providing
`http.ClientFetch(log.otlp.client_fetch_config(config.endpoint))` allows cleartext loopback
(and nothing else).

### Safety guards

- Re-entrancy: Blood's `provide` is lexically scoped, and inside a single `provide { ... }`
  distinct-service layers are topologically sorted (so a logging `http.Client` and `Exporter`
  in the *same* `provide { ... }` would wire the client to `Exporter` and recurse). Always put
  `std.Log.Null` and `http.Client` in an **enclosing outer** `provide { ... }` block, and
  `Exporter` in a **nested inner** `provide { Exporter(q, .Info) } { ... }` inside the
  `with_worker` body, NOT as siblings inside the same `provide { ... }`. In addition, each
  export batch runs under `provide { std.Log.Null }` inside `drain_once` / `run_worker`.
- `run_worker` takes `owner_tid` and returns immediately when an inline child `fork` runs on
  the owner thread, letting the owner drain after shutdown instead of blocking.
- Active spans are tracked per thread; spans that cross `fork` under `PoolTasks` need an
  explicit `std.Log.span_at` parent because thread-local tracking does not follow the child.

## API

Generated with `blood map` and `blood show` from blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="log-File-Config"><a class="ref-name" href="#log-File-Config">log.File.Config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/file.blood#L22" target="_blank" rel="noopener" title="log.File.Config on GitHub">pkg/log/file.blood ↗</a></div>

```blood sig
pub struct File.Config { path: str, min_level: std.log.Level, mode: u32, max_bytes: u64, keep: u8, create_parent_dir: bool }
```

Configuration for `log.File`.

`O_CLOEXEC` is forced by `std.os.open_bytes` on POSIX (`openat_cpath_raw`); on Windows,
`win_open_ptr` passes `Option.None` (`NULL` `lpSecurityAttributes`, Win32's non-inheritable
default). These `SystemFs` flags do not include `O_NOFOLLOW` or `O_NONBLOCK` for
`std.sys.OpenHow.Append` or `std.sys.OpenHow.Truncate` (used during rotation when `keep == 0`),
so both follow symlinks; probing the trailing byte (on the first write to an existing
non-empty regular file or after an open-time `Fs.stat_fd` error, after a write error, and at
close after a write error while the descriptor is still open) opens the path with
`std.sys.OpenHow.ReadNonBlock` (`O_NONBLOCK`, no `O_NOFOLLOW`) and checks `Fs.stat_fd`
identity against the open descriptor before reading. When probed, write-only or unreadable
files, files without `Stat.file_id()`, non-regular targets, and probe failures conservatively
receive a terminating `'\n'`; empty regular files do not. Custom `std.sys.Fs` providers
determine their own behavior unless they forward to `SystemFs`, and `File` stays strictly on
`std.sys.Fs` without FFI. Writes,
rotation, and `File.clear` are synchronized per `File` layer instance within a process only:
use one shared `File` layer per path even within a single process, and coordinate with a
single writer or an external lockfile across processes.

- `path: str`: Destination path opened in append mode.
- `min_level: std.log.Level`: Minimum severity recorded by this sink.
- `mode: u32`: POSIX permission bits used when creating the file (default `0o600` = `384`).
- `max_bytes: u64`: Rotate once written bytes reach `max_bytes` (`0` disables rotation).
- `keep: u8`: Number of rotated backup files (`<path>.1` .. `<path>.<keep>`) to retain. When `0`, `<path>` is truncated before a write that would reach `max_bytes` so the triggering record survives.
- `create_parent_dir: bool`: When `true`, create missing parent directories via `std.sys.Fs.create_dir_mode` with mode `0o700` (`448`) before opening `path` (masked by umask on POSIX; ignored on Windows, where `CreateDirectoryW` receives `Option.None` for security attributes, and by simulated or in-memory `std.sys.Fs` providers such as `SimFs` and `MemFs`).

<div class="ref-item" id="log-Filter-Rule"><a class="ref-name" href="#log-Filter-Rule">log.Filter.Rule</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/filter.blood#L6" target="_blank" rel="noopener" title="log.Filter.Rule on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub struct Filter.Rule { prefix: str, level: std.log.Level }
```

Target-prefix level override inside a `Filter.Spec`.

<div class="ref-item" id="log-Filter-Spec"><a class="ref-name" href="#log-Filter-Spec">log.Filter.Spec</a><a class="ref-of" href="#of-log-Filter-Spec">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/filter.blood#L13" target="_blank" rel="noopener" title="log.Filter.Spec on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub struct Filter.Spec { default_level: std.log.Level, rules: std.Vec<Rule> }
```

Level filter with a default threshold and optional longest-prefix target rules.

<div class="ref-members" id="of-log-Filter-Spec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="log-Filter-Spec-from_env" data-of="log.Filter.Spec"><a class="ref-name" href="#log-Filter-Spec-from_env">log.Filter.Spec.from_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/filter.blood#L32" target="_blank" rel="noopener" title="log.Filter.Spec.from_env on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub fn Filter.Spec.from_env(name: str = "BLOOD_LOG") -> Filter.Spec needs { std.sys.Env }
```

Builds a `Filter.Spec` from environment variable `name` (default `"BLOOD_LOG"`): a present
value parses via `Filter.Spec.parse`; an unset variable defaults to `Info`.

<div class="ref-item" id="log-Filter-Spec-level" data-of="log.Filter.Spec"><a class="ref-name" href="#log-Filter-Spec-level">log.Filter.Spec.level</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/filter.blood#L19" target="_blank" rel="noopener" title="log.Filter.Spec.level on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub fn Filter.Spec.level(min: std.log.Level) -> Filter.Spec
```

Constructs a `Filter.Spec` matching all targets at or above `min`.

<div class="ref-item" id="log-Filter-Spec-matches" data-of="log.Filter.Spec"><a class="ref-name" href="#log-Filter-Spec-matches">log.Filter.Spec.matches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/filter.blood#L56" target="_blank" rel="noopener" title="log.Filter.Spec.matches on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub fn Filter.Spec.matches(spec: Filter.Spec, level: std.log.Level, target: str) -> bool
```

Returns whether `level` for `target` passes `spec` using longest-prefix matching.

<div class="ref-item" id="log-Filter-Spec-parse" data-of="log.Filter.Spec"><a class="ref-name" href="#log-Filter-Spec-parse">log.Filter.Spec.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/filter.blood#L41" target="_blank" rel="noopener" title="log.Filter.Spec.parse on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub fn Filter.Spec.parse(raw: str) -> Filter.Spec
```

Parses a comma-separated directive such as `"info,http=warn,db.sql=debug"`.
Unrecognized directives are ignored; defaults to `Info` when no bare level is given.

<div class="ref-item" id="log-Filter-Spec-with_rule" data-of="log.Filter.Spec"><a class="ref-name" href="#log-Filter-Spec-with_rule">log.Filter.Spec.with_rule</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/filter.blood#L24" target="_blank" rel="noopener" title="log.Filter.Spec.with_rule on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub fn Filter.Spec.with_rule(move spec: Filter.Spec, prefix: str, level: std.log.Level) -> Filter.Spec
```

Returns `spec` with a target-prefix rule appended, for fluent chaining.

</div>

<div class="ref-item" id="log-internal-ActiveSpan"><a class="ref-name" href="#log-internal-ActiveSpan">log.internal.ActiveSpan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L53" target="_blank" rel="noopener" title="log.internal.ActiveSpan on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub struct ActiveSpan { ctx: std.log.SpanContext, parent_id: std.Option<std.log.SpanId>, start_wall_ns: i64, start_ns: u64, level: std.log.Level, target: str, name: str, fields: std.Vec<log.OwnedField>, .. }
```

One active span entry held by `SpanTracker`.

<div class="ref-item" id="log-internal-IdGen"><a class="ref-name" href="#log-internal-IdGen">log.internal.IdGen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L69" target="_blank" rel="noopener" title="log.internal.IdGen on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub struct IdGen
```

Process-unique span and trace ID generator (monotonic or process-seeded hashed).

<div class="ref-item" id="log-internal-SpanMeta"><a class="ref-name" href="#log-internal-SpanMeta">log.internal.SpanMeta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L13" target="_blank" rel="noopener" title="log.internal.SpanMeta on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub struct SpanMeta { ctx: std.log.SpanContext, parent_id: std.Option<std.log.SpanId>, start_ns: u64 }
```

Copy projection of `std.log.SpanOpen` used inside `Mutex.with` / `Shared.with_mutex` closures.

<div class="ref-item" id="log-internal-SpanTracker"><a class="ref-name" href="#log-internal-SpanTracker">log.internal.SpanTracker</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L200" target="_blank" rel="noopener" title="log.internal.SpanTracker on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub struct SpanTracker
```

Active span stack for one sink, keyed by `span_owner_id()` (`std.tasks.job_id()`), so a forked
job never inherits its caller's active span, whether it is stolen, helped during `join`, or run
inline on the parent's OS thread. Only a legacy 256-byte TLS host keys on
`std.perf.thread_id()`, where jobs sharing a thread share a stack. To parent a forked child's
span, pass an explicit `SpanContext` via `std.Log.span_at`.

<div class="ref-item" id="log-otlp-Config"><a class="ref-name" href="#log-otlp-Config">log.otlp.Config</a><a class="ref-of" href="#of-log-otlp-Config">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/config.blood#L16" target="_blank" rel="noopener" title="log.otlp.Config on GitHub">pkg/log/otlp/config.blood ↗</a></div>

```blood sig
pub struct Config { endpoint: str, service_name: str, headers: std.Vec<Header>, gzip: bool, min_level: std.log.Level, max_queue: u64, batch_size: u64, flush_ms: u64, shutdown_ms: u64, max_retries: u64 }
```

Exporter settings. Header values are always redacted; `Config` derives `Show` safely.

<div class="ref-members" id="of-log-otlp-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="log-otlp-Config-from_env" data-of="log.otlp.Config"><a class="ref-name" href="#log-otlp-Config-from_env">log.otlp.Config.from_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/config.blood#L87" target="_blank" rel="noopener" title="log.otlp.Config.from_env on GitHub">pkg/log/otlp/config.blood ↗</a></div>

```blood sig
pub fn Config.from_env(default_service: str = "blood") -> Config needs { std.sys.Env }
```

Loads `Config` from standard `OTEL_EXPORTER_OTLP_*` environment variables.
Non-empty endpoint/service values override defaults; compression accepts `"gzip"` or
`"none"`; headers are comma-separated `name=value` pairs whose values are percent-decoded
(`%XX`, keeping `+` literal).

<div class="ref-item" id="log-otlp-Config-validate" data-of="log.otlp.Config"><a class="ref-name" href="#log-otlp-Config-validate">log.otlp.Config.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/config.blood#L137" target="_blank" rel="noopener" title="log.otlp.Config.validate on GitHub">pkg/log/otlp/config.blood ↗</a></div>

```blood sig
pub fn Config.validate(config: Config) fails { ConfigError }
```

Validates endpoint URL, queue/batch sizes, and all header names/values without leaking values.

</div>

<div class="ref-item" id="log-otlp-Header"><a class="ref-name" href="#log-otlp-Header">log.otlp.Header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/config.blood#L6" target="_blank" rel="noopener" title="log.otlp.Header on GitHub">pkg/log/otlp/config.blood ↗</a></div>

```blood sig
pub struct Header { name: str, value: std.Redacted<str> }
```

One HTTP header sent with every export request; its value stays redacted from `Show`.

<div class="ref-item" id="log-otlp-Queue"><a class="ref-name" href="#log-otlp-Queue">log.otlp.Queue</a><a class="ref-of" href="#of-log-otlp-Queue">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/exporter.blood#L22" target="_blank" rel="noopener" title="log.otlp.Queue on GitHub">pkg/log/otlp/exporter.blood ↗</a></div>

```blood sig
pub struct Queue
```

Shared bounded export queue handle (structurally linear via `Channel` and `Shared`; consume with `close`).

<div class="ref-members" id="of-log-otlp-Queue">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="log-otlp-Queue-cap" data-of="log.otlp.Queue"><a class="ref-name" href="#log-otlp-Queue-cap">log.otlp.Queue.cap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/exporter.blood#L39" target="_blank" rel="noopener" title="log.otlp.Queue.cap on GitHub">pkg/log/otlp/exporter.blood ↗</a></div>

```blood sig
pub fn Queue.cap(q: Queue) -> u64
```

Configured queue capacity.

<div class="ref-item" id="log-otlp-Queue-close" data-of="log.otlp.Queue"><a class="ref-name" href="#log-otlp-Queue-close">log.otlp.Queue.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/exporter.blood#L66" target="_blank" rel="noopener" title="log.otlp.Queue.close on GitHub">pkg/log/otlp/exporter.blood ↗</a></div>

```blood sig
pub fn Queue.close(move q: Queue)
```

Closes and releases the queue, draining its linear channel payload.

<div class="ref-item" id="log-otlp-Queue-dropped" data-of="log.otlp.Queue"><a class="ref-name" href="#log-otlp-Queue-dropped">log.otlp.Queue.dropped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/exporter.blood#L45" target="_blank" rel="noopener" title="log.otlp.Queue.dropped on GitHub">pkg/log/otlp/exporter.blood ↗</a></div>

```blood sig
pub fn Queue.dropped(q: Queue) -> u64
```

Records dropped at enqueue because the queue was full or closed.

<div class="ref-item" id="log-otlp-Queue-failed" data-of="log.otlp.Queue"><a class="ref-name" href="#log-otlp-Queue-failed">log.otlp.Queue.failed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/exporter.blood#L49" target="_blank" rel="noopener" title="log.otlp.Queue.failed on GitHub">pkg/log/otlp/exporter.blood ↗</a></div>

```blood sig
pub fn Queue.failed(q: Queue) -> u64
```

Records whose HTTP export failed after retries or on an invalid header.

<div class="ref-item" id="log-otlp-Queue-is_closed" data-of="log.otlp.Queue"><a class="ref-name" href="#log-otlp-Queue-is_closed">log.otlp.Queue.is_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/exporter.blood#L43" target="_blank" rel="noopener" title="log.otlp.Queue.is_closed on GitHub">pkg/log/otlp/exporter.blood ↗</a></div>

```blood sig
pub fn Queue.is_closed(q: Queue) -> bool
```

Whether the queue is closed to new enqueues.

<div class="ref-item" id="log-otlp-Queue-last_error" data-of="log.otlp.Queue"><a class="ref-name" href="#log-otlp-Queue-last_error">log.otlp.Queue.last_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/exporter.blood#L54" target="_blank" rel="noopener" title="log.otlp.Queue.last_error on GitHub">pkg/log/otlp/exporter.blood ↗</a></div>

```blood sig
pub fn Queue.last_error(q: Queue) -> Option<str>
```

Last concise export failure message, or `None`. Never contains header values.

<div class="ref-item" id="log-otlp-Queue-len" data-of="log.otlp.Queue"><a class="ref-name" href="#log-otlp-Queue-len">log.otlp.Queue.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/exporter.blood#L41" target="_blank" rel="noopener" title="log.otlp.Queue.len on GitHub">pkg/log/otlp/exporter.blood ↗</a></div>

```blood sig
pub fn Queue.len(q: Queue) -> u64
```

Number of items currently queued.

<div class="ref-item" id="log-otlp-Queue-new" data-of="log.otlp.Queue"><a class="ref-name" href="#log-otlp-Queue-new">log.otlp.Queue.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/exporter.blood#L29" target="_blank" rel="noopener" title="log.otlp.Queue.new on GitHub">pkg/log/otlp/exporter.blood ↗</a></div>

```blood sig
pub fn Queue.new(capacity: u64 = 4096u64) -> Queue
```

Creates a bounded queue; capacity `0` is clamped to `1` so the channel stays bounded.

<div class="ref-item" id="log-otlp-Queue-shutdown" data-of="log.otlp.Queue"><a class="ref-name" href="#log-otlp-Queue-shutdown">log.otlp.Queue.shutdown</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/exporter.blood#L61" target="_blank" rel="noopener" title="log.otlp.Queue.shutdown on GitHub">pkg/log/otlp/exporter.blood ↗</a></div>

```blood sig
pub fn Queue.shutdown(q: Queue)
```

Closes the queue without consuming the handle so callers can still inspect counters.

</div>

<div class="ref-item" id="log-OwnedField"><a class="ref-name" href="#log-OwnedField">log.OwnedField</a><a class="ref-of" href="#of-log-OwnedField">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/record.blood#L20" target="_blank" rel="noopener" title="log.OwnedField on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub struct OwnedField { key: str, value: OwnedValue }
```

Owned copy of a `std.log.Field`.

<div class="ref-members" id="of-log-OwnedField">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="log-OwnedField-bool" data-of="log.OwnedField"><a class="ref-name" href="#log-OwnedField-bool">log.OwnedField.bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/record.blood#L34" target="_blank" rel="noopener" title="log.OwnedField.bool on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub fn OwnedField.bool(key: str, value: bool) -> OwnedField
```

Builds an owned boolean field.

<div class="ref-item" id="log-OwnedField-float" data-of="log.OwnedField"><a class="ref-name" href="#log-OwnedField-float">log.OwnedField.float</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/record.blood#L32" target="_blank" rel="noopener" title="log.OwnedField.float on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub fn OwnedField.float(key: str, value: f64) -> OwnedField
```

Builds an owned floating-point field.

<div class="ref-item" id="log-OwnedField-from_field" data-of="log.OwnedField"><a class="ref-name" href="#log-OwnedField-from_field">log.OwnedField.from_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/record.blood#L37" target="_blank" rel="noopener" title="log.OwnedField.from_field on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub fn OwnedField.from_field(f: std.log.Field) -> OwnedField
```

Copies a borrowed `std.log.Field` into an `OwnedField`.

<div class="ref-item" id="log-OwnedField-int" data-of="log.OwnedField"><a class="ref-name" href="#log-OwnedField-int">log.OwnedField.int</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/record.blood#L28" target="_blank" rel="noopener" title="log.OwnedField.int on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub fn OwnedField.int(key: str, value: i64) -> OwnedField
```

Builds an owned signed-integer field.

<div class="ref-item" id="log-OwnedField-str" data-of="log.OwnedField"><a class="ref-name" href="#log-OwnedField-str">log.OwnedField.str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/record.blood#L26" target="_blank" rel="noopener" title="log.OwnedField.str on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub fn OwnedField.str(key: str, value: str) -> OwnedField
```

Builds an owned string field.

<div class="ref-item" id="log-OwnedField-uint" data-of="log.OwnedField"><a class="ref-name" href="#log-OwnedField-uint">log.OwnedField.uint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/record.blood#L30" target="_blank" rel="noopener" title="log.OwnedField.uint on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub fn OwnedField.uint(key: str, value: u64) -> OwnedField
```

Builds an owned unsigned-integer field.

</div>

<div class="ref-item" id="log-OwnedRecord"><a class="ref-name" href="#log-OwnedRecord">log.OwnedRecord</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/record.blood#L56" target="_blank" rel="noopener" title="log.OwnedRecord on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub struct OwnedRecord { kind: log.Record.Kind, level: std.log.Level, target: str, ts_ns: i64, ctx: std.Option<std.log.SpanContext>, parent_id: std.Option<std.log.SpanId>, msg: str, fields: std.Vec<OwnedField>, duration_ns: u64, status: std.log.SpanStatus }
```

Owned snapshot of a single event or span lifecycle record.

<div class="ref-item" id="log-Ring-Buffer"><a class="ref-name" href="#log-Ring-Buffer">log.Ring.Buffer</a><a class="ref-of" href="#of-log-Ring-Buffer">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/ring.blood#L18" target="_blank" rel="noopener" title="log.Ring.Buffer on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub struct Ring.Buffer
```

Caller-owned bounded ring buffer passed by read borrow into `log.Ring`.
Evicts the oldest record once full; tracks at most 1,024 concurrent active spans (additional
spans return `.None` without emitting `SpanBegin`); consume via `Ring.Buffer.close`.
This non-`linear` wrapper struct remains structurally linear via `Shared<Mutex<RingState>>`,
so it can be embedded in non-`linear` application structs and released with `close`.

<div class="ref-members" id="of-log-Ring-Buffer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="log-Ring-Buffer-cap" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-cap">log.Ring.Buffer.cap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/ring.blood#L49" target="_blank" rel="noopener" title="log.Ring.Buffer.cap on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn Ring.Buffer.cap(buf: Ring.Buffer) -> u64
```

Maximum number of records `buf` retains before evicting the oldest.

<div class="ref-item" id="log-Ring-Buffer-clear" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-clear">log.Ring.Buffer.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/ring.blood#L59" target="_blank" rel="noopener" title="log.Ring.Buffer.clear on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn Ring.Buffer.clear(buf: Ring.Buffer)
```

Removes all stored records from `buf` without resetting `dropped`.

<div class="ref-item" id="log-Ring-Buffer-close" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-close">log.Ring.Buffer.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/ring.blood#L85" target="_blank" rel="noopener" title="log.Ring.Buffer.close on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn Ring.Buffer.close(move buf: Ring.Buffer)
```

Releases a `Ring.Buffer`.

<div class="ref-item" id="log-Ring-Buffer-drain" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-drain">log.Ring.Buffer.drain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/ring.blood#L76" target="_blank" rel="noopener" title="log.Ring.Buffer.drain on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn Ring.Buffer.drain(buf: Ring.Buffer) -> Vec<OwnedRecord>
```

Moves all currently buffered records out in FIFO order, leaving `buf` empty.

<div class="ref-item" id="log-Ring-Buffer-dropped" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-dropped">log.Ring.Buffer.dropped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/ring.blood#L54" target="_blank" rel="noopener" title="log.Ring.Buffer.dropped on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn Ring.Buffer.dropped(buf: Ring.Buffer) -> u64
```

Total number of records evicted or dropped due to reaching `cap`.

<div class="ref-item" id="log-Ring-Buffer-len" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-len">log.Ring.Buffer.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/ring.blood#L44" target="_blank" rel="noopener" title="log.Ring.Buffer.len on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn Ring.Buffer.len(buf: Ring.Buffer) -> u64
```

Number of records currently stored in `buf`.

<div class="ref-item" id="log-Ring-Buffer-new" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-new">log.Ring.Buffer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/ring.blood#L23" target="_blank" rel="noopener" title="log.Ring.Buffer.new on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn Ring.Buffer.new(capacity: u64) -> Ring.Buffer
```

Creates a `Ring.Buffer` holding at most `capacity` records (accepting all levels from `Trace`).

<div class="ref-item" id="log-Ring-Buffer-snapshot" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-snapshot">log.Ring.Buffer.snapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/ring.blood#L64" target="_blank" rel="noopener" title="log.Ring.Buffer.snapshot on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn Ring.Buffer.snapshot(buf: Ring.Buffer) -> Vec<OwnedRecord>
```

Returns a cloned FIFO snapshot of all currently buffered records.

<div class="ref-item" id="log-Ring-Buffer-with_min_level" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-with_min_level">log.Ring.Buffer.with_min_level</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/ring.blood#L30" target="_blank" rel="noopener" title="log.Ring.Buffer.with_min_level on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn Ring.Buffer.with_min_level(capacity: u64, min_level: std.log.Level) -> Ring.Buffer
```

Creates a `Ring.Buffer` holding at most `capacity` records (clamped to `MAX_RING_CAPACITY`)
at or above `min_level`. Storage grows lazily on insert.

</div>

<div class="ref-item" id="log-Stderr-Config"><a class="ref-name" href="#log-Stderr-Config">log.Stderr.Config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/stderr.blood#L19" target="_blank" rel="noopener" title="log.Stderr.Config on GitHub">pkg/log/stderr.blood ↗</a></div>

```blood sig
pub struct Stderr.Config { format: Format, min_level: std.log.Level }
```

Configuration for `log.Stderr`.


## Enums

<div class="ref-item" id="log-internal-BeginPreflight"><a class="ref-name" href="#log-internal-BeginPreflight">log.internal.BeginPreflight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L180" target="_blank" rel="noopener" title="log.internal.BeginPreflight on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub enum BeginPreflight { Full, Shadow (std.Option<std.log.SpanContext>), Ready (std.Option<std.log.SpanContext>) }
```

Outcome of checking active-span capacity and resolving the effective parent before `begin_span`.

<div class="ref-item" id="log-otlp-ConfigError"><a class="ref-name" href="#log-otlp-ConfigError">log.otlp.ConfigError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/config.blood#L10" target="_blank" rel="noopener" title="log.otlp.ConfigError on GitHub">pkg/log/otlp/config.blood ↗</a></div>

```blood sig
pub enum ConfigError { InvalidEndpoint { endpoint: str }, UserinfoNotAllowed, InvalidHeader { name: str }, InvalidQueueCapacity, InvalidBatchSize }
```

Configuration validation failure. Never contains header values.

<div class="ref-item" id="log-OwnedValue"><a class="ref-name" href="#log-OwnedValue">log.OwnedValue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/record.blood#L10" target="_blank" rel="noopener" title="log.OwnedValue on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub enum OwnedValue { Str (str), Int (i64), Uint (u64), Float (f64), Bool (bool) }
```

Owned value portion of a `std.log.Field`.

<div class="ref-item" id="log-Record-Kind"><a class="ref-name" href="#log-Record-Kind">log.Record.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/record.blood#L6" target="_blank" rel="noopener" title="log.Record.Kind on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub enum Record.Kind { Event, SpanBegin, SpanEnd }
```

Kind of entry captured by a `pkg/log` sink.

<div class="ref-item" id="log-Stderr-Format"><a class="ref-name" href="#log-Stderr-Format">log.Stderr.Format</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/stderr.blood#L6" target="_blank" rel="noopener" title="log.Stderr.Format on GitHub">pkg/log/stderr.blood ↗</a></div>

```blood sig
pub enum Stderr.Format { Text, Pretty, Json, Auto }
```

Output encoding used by `log.Stderr`.

- `Text`: Plain human-readable key-value lines without ANSI escapes.
- `Pretty`: Human-readable lines with ANSI color tags on severity labels.
- `Json`: One RFC 8259 JSON object per line.
- `Auto`: Chooses `Pretty` when stderr (fd 2) is a terminal, otherwise `Text`.


## Services

<div class="ref-item" id="log-File-Control"><a class="ref-name" href="#log-File-Control">log.File.Control</a><a class="ref-of" href="#of-log-File-Control">2 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/file.blood#L846" target="_blank" rel="noopener" title="log.File.Control on GitHub">pkg/log/file.blood ↗</a></div>

```blood sig
pub shareable service File.Control
```

Cooperative control surface for an active `log.File` layer.

<div class="ref-members" id="of-log-File-Control">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="log-File-Control-clear" data-of="log.File.Control"><a class="ref-name" href="#log-File-Control-clear">log.File.Control.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/file.blood#L855" target="_blank" rel="noopener" title="log.File.Control.clear on GitHub">pkg/log/file.blood ↗</a></div>

```blood sig
fn log.File.Control.clear() fails { std.sys.IoError }
```

Removes the active file and `.1`..`.<keep>` backups without changing `dropped`.
Already-queued unflushed lines are discarded without changing `dropped`.
I/O ownership is guarded by `std.sync.Semaphore.with_permit`/`try_with_permit`, so a
recoverable `@export` trap inside a custom `std.sys.Fs` poisons the guard and wakes waiting
`clear` callers instead of hanging. The file reopens lazily on the next write; readers
tailing by inode must reopen by path.

<div class="ref-item" id="log-File-Control-dropped" data-of="log.File.Control"><a class="ref-name" href="#log-File-Control-dropped">log.File.Control.dropped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/file.blood#L848" target="_blank" rel="noopener" title="log.File.Control.dropped on GitHub">pkg/log/file.blood ↗</a></div>

```blood sig
fn log.File.Control.dropped() -> u64
```

Total number of records dropped by this sink.

</div>

<div class="ref-item" id="log-Stderr-Control"><a class="ref-name" href="#log-Stderr-Control">log.Stderr.Control</a><a class="ref-of" href="#of-log-Stderr-Control">1 operation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/stderr.blood#L25" target="_blank" rel="noopener" title="log.Stderr.Control on GitHub">pkg/log/stderr.blood ↗</a></div>

```blood sig
pub shareable service Stderr.Control
```

Cooperative control surface for an active `log.Stderr` layer.

<div class="ref-members" id="of-log-Stderr-Control">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="log-Stderr-Control-dropped" data-of="log.Stderr.Control"><a class="ref-name" href="#log-Stderr-Control-dropped">log.Stderr.Control.dropped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/stderr.blood#L27" target="_blank" rel="noopener" title="log.Stderr.Control.dropped on GitHub">pkg/log/stderr.blood ↗</a></div>

```blood sig
fn log.Stderr.Control.dropped() -> u64
```

Total number of formatted lines dropped because writing to stderr failed.

</div>


## Layers

<div class="ref-item" id="log-File"><a class="ref-name" href="#log-File">log.File</a><a class="ref-of" href="#of-log-File">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/file.blood#L882" target="_blank" rel="noopener" title="log.File on GitHub">pkg/log/file.blood ↗</a></div>

```blood sig
pub layer File(move config: File.Config): std.Log, File.Control needs { std.Log, std.sys.Fs, std.sys.Clock } fails { std.sys.IoError }
```

Self-wrapping append-mode JSONL file sink for `std.Log`.

Opening may fail `std.sys.IoError`; once active, writes are fail-open so logging never aborts
business logic. Tracks at most 1,024 concurrent active spans (additional spans return `.None`
without emitting `SpanBegin`). Each call drains at most `MAX_DRAIN_PER_CALL` queued lines before
yielding, with any remainder flushed in order on the next operation or when `provide` exits
before closing the open descriptor.

`O_CLOEXEC` is forced by `std.os.open_bytes` on POSIX (`openat_cpath_raw`); on Windows,
`win_open_ptr` passes `Option.None` (`NULL` `lpSecurityAttributes`, Win32's non-inheritable
default). These `SystemFs` flags do not include `O_NOFOLLOW` or `O_NONBLOCK` for
`std.sys.OpenHow.Append` or `std.sys.OpenHow.Truncate` (used during rotation when `keep == 0`),
so both follow symlinks; probing the trailing byte (on the first write to an existing
non-empty regular file or after an open-time `Fs.stat_fd` error, after a write error, and at
close after a write error while the descriptor is still open) opens the path with
`std.sys.OpenHow.ReadNonBlock` (`O_NONBLOCK`, no `O_NOFOLLOW`) and checks `Fs.stat_fd`
identity against the open descriptor before reading. When probed, write-only or unreadable
files, files without `Stat.file_id()`, non-regular targets, and probe failures conservatively
receive a terminating `'\n'`; empty regular files do not. Custom `std.sys.Fs` providers
determine their own behavior unless they forward to `SystemFs`, and `File` stays strictly on
`std.sys.Fs` without FFI. Writes,
rotation, and `File.clear` are synchronized per `File` layer instance within a process only:
use one shared `File` layer per path even within a single process, and coordinate with a
single writer or an external lockfile across processes.

<div class="ref-members" id="of-log-File">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="log-File-clear" data-of="log.File"><a class="ref-name" href="#log-File-clear">log.File.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/file.blood#L951" target="_blank" rel="noopener" title="log.File.clear on GitHub">pkg/log/file.blood ↗</a></div>

```blood sig
pub fn File.clear() needs { File.Control } fails { std.sys.IoError }
```

Removes the active `log.File` file and `.1`..`.<keep>` backups without changing `dropped`.
Already-queued unflushed lines are discarded without changing `dropped`. I/O ownership is
guarded by `std.sync.Semaphore.with_permit`/`try_with_permit`, so a recoverable `@export` trap
inside a custom `std.sys.Fs` poisons the guard and wakes waiting `clear` callers instead of
hanging. The file reopens lazily on the next write; readers tailing by inode must reopen by
path.

<div class="ref-item" id="log-File-dropped" data-of="log.File"><a class="ref-name" href="#log-File-dropped">log.File.dropped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/file.blood#L943" target="_blank" rel="noopener" title="log.File.dropped on GitHub">pkg/log/file.blood ↗</a></div>

```blood sig
pub fn File.dropped() -> u64 needs { File.Control }
```

Returns the number of records dropped by the active `log.File` layer.

</div>

<div class="ref-item" id="log-Filter"><a class="ref-name" href="#log-Filter">log.Filter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/filter.blood#L116" target="_blank" rel="noopener" title="log.Filter on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub layer Filter(min: std.log.Level): std.Log needs { std.Log }
```

Wrapping layer that drops all events and spans below `min` (AND-gating `enabled`). Put it last
in `provide`: the last layer sees an event first, so it can drop one before any sink writes it.

<div class="ref-item" id="log-Filter-By"><a class="ref-name" href="#log-Filter-By">log.Filter.By</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/filter.blood#L131" target="_blank" rel="noopener" title="log.Filter.By on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub layer Filter.By(move spec: Filter.Spec): std.Log needs { std.Log }
```

Wrapping layer that filters events and spans against a `Filter.Spec`.

<div class="ref-item" id="log-otlp-Exporter"><a class="ref-name" href="#log-otlp-Exporter">log.otlp.Exporter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/exporter.blood#L194" target="_blank" rel="noopener" title="log.otlp.Exporter on GitHub">pkg/log/otlp/exporter.blood ↗</a></div>

```blood sig
pub layer Exporter(queue: Queue, min_level: std.log.Level): std.Log needs { std.Log, std.sys.Clock }
```

Self-wrapping `std.Log` layer that queues events and spans for OTLP export and forwards every
operation downstream. Spans across `fork` need an explicit `std.Log.span_at` parent.
Blood's `provide` is lexically scoped, and inside a single `provide { ... }` distinct-service
layers are topologically sorted: providing `std.Log.Null` and `http.Client` alongside
`Exporter` would wire the logging client to `Exporter` and recurse. Always provide
`std.Log.Null` and `http.Client` in an enclosing outer `provide { ... }` block, and
`Exporter` in a nested inner `provide { Exporter(q, .Info) } { ... }` (or call
`with_worker(...)` inside the outer `provide`'s body).

<div class="ref-item" id="log-Ring"><a class="ref-name" href="#log-Ring">log.Ring</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/ring.blood#L161" target="_blank" rel="noopener" title="log.Ring on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub layer Ring(buf: Ring.Buffer): std.Log needs { std.Log, std.sys.Clock }
```

Self-wrapping in-memory ring-buffer `std.Log` sink (OR-gates `enabled`, mints monotonic
process-unique IDs without `Random` via `std.sync.next_unique_id`, tracks at most 1,024
concurrent active spans, and forwards `end_span` downstream only when opened downstream).

<div class="ref-item" id="log-Stderr"><a class="ref-name" href="#log-Stderr">log.Stderr</a><a class="ref-of" href="#of-log-Stderr">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/stderr.blood#L134" target="_blank" rel="noopener" title="log.Stderr on GitHub">pkg/log/stderr.blood ↗</a></div>

```blood sig
pub layer Stderr(config: Stderr.Config): std.Log, Stderr.Control needs { std.Log, std.sys.Stdio, std.sys.Clock }
```

Self-wrapping `std.Log` sink writing formatted lines to `std.sys.Stdio` stderr via
`std.sys.Stdio.write_err_bytes_no_sigpipe` (so a closed stderr pipe fails cleanly instead of
terminating the process with `SIGPIPE`).
Total and infallible at log time (write failures are counted in `Stderr.dropped` and dropped).
Tracks at most 1,024 concurrent active spans (additional spans return `.None` without
emitting `SpanBegin`).

<div class="ref-members" id="of-log-Stderr">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="log-Stderr-dropped" data-of="log.Stderr"><a class="ref-name" href="#log-Stderr-dropped">log.Stderr.dropped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/stderr.blood#L31" target="_blank" rel="noopener" title="log.Stderr.dropped on GitHub">pkg/log/stderr.blood ↗</a></div>

```blood sig
pub fn Stderr.dropped() -> u64 needs { Stderr.Control }
```

Returns the number of lines dropped by the active `log.Stderr` layer.

</div>

<div class="ref-item" id="log-With"><a class="ref-name" href="#log-With">log.With</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/with.blood#L36" target="_blank" rel="noopener" title="log.With on GitHub">pkg/log/with.blood ↗</a></div>

```blood sig
pub layer With(move fields: Vec<OwnedField>): std.Log needs { std.Log }
```

Wrapping layer that prepends `fields` to every inner event and span beginning.


## Functions

<div class="ref-item" id="log-format_jsonl"><a class="ref-name" href="#log-format_jsonl">log.format_jsonl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/format.blood#L100" target="_blank" rel="noopener" title="log.format_jsonl on GitHub">pkg/log/format.blood ↗</a></div>

```blood sig
pub fn format_jsonl(r: OwnedRecord) -> str
```

Formats an `OwnedRecord` as a single JSONL line (including trailing newline).

<div class="ref-item" id="log-internal-id_gen_monotonic"><a class="ref-name" href="#log-internal-id_gen_monotonic">log.internal.id_gen_monotonic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L75" target="_blank" rel="noopener" title="log.internal.id_gen_monotonic on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub fn id_gen_monotonic() -> IdGen
```

Returns a monotonic ID generator for in-memory sinks (`[1, 2^63)`).

<div class="ref-item" id="log-internal-id_gen_seeded"><a class="ref-name" href="#log-internal-id_gen_seeded">log.internal.id_gen_seeded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L81" target="_blank" rel="noopener" title="log.internal.id_gen_seeded on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub fn id_gen_seeded(wall_ns: u64, mono_ns: u64) -> IdGen
```

Returns a hashed ID generator latched to the shared process-wide seed.

<div class="ref-item" id="log-internal-resolve_span_meta"><a class="ref-name" href="#log-internal-resolve_span_meta">log.internal.resolve_span_meta</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L157" target="_blank" rel="noopener" title="log.internal.resolve_span_meta on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub fn resolve_span_meta(ids: IdGen, eff_parent: Option<std.log.SpanContext>, inner: Option<SpanMeta>, now_ns: u64) -> (SpanMeta, bool)
```

Reuses a downstream `SpanMeta` (inheriting `eff_parent` only within the same trace) or mints one.

<div class="ref-item" id="log-internal-span_meta_pack"><a class="ref-name" href="#log-internal-span_meta_pack">log.internal.span_meta_pack</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L26" target="_blank" rel="noopener" title="log.internal.span_meta_pack on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub fn span_meta_pack(m: SpanMeta) -> std.log.SpanOpen
```

Packs a `SpanMeta` back into `std.log.SpanOpen`.

<div class="ref-item" id="log-internal-span_meta_pack_opt"><a class="ref-name" href="#log-internal-span_meta_pack_opt">log.internal.span_meta_pack_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L39" target="_blank" rel="noopener" title="log.internal.span_meta_pack_opt on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub fn span_meta_pack_opt(m: Option<SpanMeta>) -> Option<std.log.SpanOpen>
```

Packs an optional `SpanMeta` back into an optional `std.log.SpanOpen`.

<div class="ref-item" id="log-internal-span_meta_unpack"><a class="ref-name" href="#log-internal-span_meta_unpack">log.internal.span_meta_unpack</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L20" target="_blank" rel="noopener" title="log.internal.span_meta_unpack on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub fn span_meta_unpack(move open: std.log.SpanOpen) -> SpanMeta
```

Unpacks an owned `std.log.SpanOpen` into a copyable `SpanMeta`.

<div class="ref-item" id="log-internal-span_meta_unpack_opt"><a class="ref-name" href="#log-internal-span_meta_unpack_opt">log.internal.span_meta_unpack_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L31" target="_blank" rel="noopener" title="log.internal.span_meta_unpack_opt on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub fn span_meta_unpack_opt(move inner: Option<std.log.SpanOpen>) -> Option<SpanMeta>
```

Unpacks an optional `std.log.SpanOpen` into an optional `SpanMeta`.

<div class="ref-item" id="log-internal-span_tracker_begin_emitted"><a class="ref-name" href="#log-internal-span_tracker_begin_emitted">log.internal.span_tracker_begin_emitted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L231" target="_blank" rel="noopener" title="log.internal.span_tracker_begin_emitted on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub fn span_tracker_begin_emitted(mut t: SpanTracker, meta: SpanMeta, level: std.log.Level, target: str, name: str, downstream_opened: bool, start_wall_ns: i64, move fields: Vec<log.OwnedField>) -> bool
```

Records an emitted active span if capacity permits, returning `false` when full.

<div class="ref-item" id="log-internal-span_tracker_current"><a class="ref-name" href="#log-internal-span_tracker_current">log.internal.span_tracker_current</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L211" target="_blank" rel="noopener" title="log.internal.span_tracker_current on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub fn span_tracker_current(t: SpanTracker) -> Option<std.log.SpanContext>
```

Returns the innermost active span opened by the running job.

<div class="ref-item" id="log-internal-span_tracker_demote_shadow"><a class="ref-name" href="#log-internal-span_tracker_demote_shadow">log.internal.span_tracker_demote_shadow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L286" target="_blank" rel="noopener" title="log.internal.span_tracker_demote_shadow on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub fn span_tracker_demote_shadow(mut t: SpanTracker, ctx: std.log.SpanContext)
```

Demotes the newest matching active span to a shadow entry so its end record is suppressed.

<div class="ref-item" id="log-internal-span_tracker_enter_shadow"><a class="ref-name" href="#log-internal-span_tracker_enter_shadow">log.internal.span_tracker_enter_shadow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L281" target="_blank" rel="noopener" title="log.internal.span_tracker_enter_shadow on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub fn span_tracker_enter_shadow(mut t: SpanTracker, meta: SpanMeta, level: std.log.Level)
```

Records a downstream-only shadow span so nested events and spans still inherit its context.

<div class="ref-item" id="log-internal-span_tracker_is_full"><a class="ref-name" href="#log-internal-span_tracker_is_full">log.internal.span_tracker_is_full</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L208" target="_blank" rel="noopener" title="log.internal.span_tracker_is_full on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub fn span_tracker_is_full(t: SpanTracker) -> bool
```

Returns whether `t` has reached `MAX_ACTIVE_SPANS`.

<div class="ref-item" id="log-internal-span_tracker_leave_emitted"><a class="ref-name" href="#log-internal-span_tracker_leave_emitted">log.internal.span_tracker_leave_emitted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L309" target="_blank" rel="noopener" title="log.internal.span_tracker_leave_emitted on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub fn span_tracker_leave_emitted(mut t: SpanTracker, ctx: std.log.SpanContext) -> (Option<ActiveSpan>, bool)
```

Removes the newest matching active span, returning `(emitted_entry, should_forward_downstream)`.

<div class="ref-item" id="log-internal-span_tracker_new"><a class="ref-name" href="#log-internal-span_tracker_new">log.internal.span_tracker_new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L205" target="_blank" rel="noopener" title="log.internal.span_tracker_new on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub fn span_tracker_new() -> SpanTracker
```

Creates an empty `SpanTracker`.

<div class="ref-item" id="log-internal-span_tracker_preflight"><a class="ref-name" href="#log-internal-span_tracker_preflight">log.internal.span_tracker_preflight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L246" target="_blank" rel="noopener" title="log.internal.span_tracker_preflight on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub fn span_tracker_preflight(t: SpanTracker, enabled: bool, parent: Option<std.log.SpanContext>) -> BeginPreflight
```

Checks capacity and resolves the effective parent context for a new span.

<div class="ref-item" id="log-internal-span_tracker_resolve_ctx"><a class="ref-name" href="#log-internal-span_tracker_resolve_ctx">log.internal.span_tracker_resolve_ctx</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood#L223" target="_blank" rel="noopener" title="log.internal.span_tracker_resolve_ctx on GitHub">pkg/log/internal/span.blood ↗</a></div>

```blood sig
pub fn span_tracker_resolve_ctx(t: SpanTracker, ctx: Option<std.log.SpanContext>) -> Option<std.log.SpanContext>
```

Returns `ctx` when present, otherwise the running job's innermost active span.

<div class="ref-item" id="log-level_at_least"><a class="ref-name" href="#log-level_at_least">log.level_at_least</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/record.blood#L83" target="_blank" rel="noopener" title="log.level_at_least on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub fn level_at_least(level: std.log.Level, min: std.log.Level) -> bool
```

Returns whether `level` is at least `min`.

<div class="ref-item" id="log-otlp-client_fetch_config"><a class="ref-name" href="#log-otlp-client_fetch_config">log.otlp.client_fetch_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/config.blood#L166" target="_blank" rel="noopener" title="log.otlp.client_fetch_config on GitHub">pkg/log/otlp/config.blood ↗</a></div>

```blood sig
pub fn client_fetch_config(endpoint: str) -> http.ClientFetchConfig
```

Only the cleartext IPv4 loopback literal `127.0.0.1` (with a valid non-zero port when given,
without userinfo, query, or fragment, and valid under `http.parse_url`) opts into HTTP and
private addresses; every other endpoint keeps the fail-closed default policy because `http`'s
live transports currently reject IPv6 addresses (`[::1]` included).
The returned `ClientFetchConfig` widens `allow_http` / `allow_private_ips` **scope-wide**
for that `ClientFetch` layer rather than acting as a per-host allowlist, so keep it dedicated
to OTLP or shadow it with `http.Client.Live` inside `body` for outbound application calls.

<div class="ref-item" id="log-otlp-drain_once"><a class="ref-name" href="#log-otlp-drain_once">log.otlp.drain_once</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/exporter.blood#L423" target="_blank" rel="noopener" title="log.otlp.drain_once on GitHub">pkg/log/otlp/exporter.blood ↗</a></div>

```blood sig
pub fn drain_once(queue: Queue, config: Config) -> u64 needs { http.Client, std.sys.Clock }
```

Pops and exports one batch (up to `config.batch_size`, at least one) without blocking.
Entire execution runs under `std.Log.Null` so a logging `http.Client` cannot recurse.

<div class="ref-item" id="log-otlp-encode_logs"><a class="ref-name" href="#log-otlp-encode_logs">log.otlp.encode_logs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/encode.blood#L106" target="_blank" rel="noopener" title="log.otlp.encode_logs on GitHub">pkg/log/otlp/encode.blood ↗</a></div>

```blood sig
pub fn encode_logs(service_name: str, records: [log.OwnedRecord]) -> Vec<u8>
```

Encodes event records into an OTLP `ExportLogsServiceRequest`; empty input yields empty bytes.

<div class="ref-item" id="log-otlp-encode_traces"><a class="ref-name" href="#log-otlp-encode_traces">log.otlp.encode_traces</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/encode.blood#L109" target="_blank" rel="noopener" title="log.otlp.encode_traces on GitHub">pkg/log/otlp/encode.blood ↗</a></div>

```blood sig
pub fn encode_traces(service_name: str, records: [log.OwnedRecord]) -> Vec<u8>
```

Encodes span records into an OTLP `ExportTraceServiceRequest`; empty input yields empty bytes.

<div class="ref-item" id="log-otlp-logs_url"><a class="ref-name" href="#log-otlp-logs_url">log.otlp.logs_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/config.blood#L155" target="_blank" rel="noopener" title="log.otlp.logs_url on GitHub">pkg/log/otlp/config.blood ↗</a></div>

```blood sig
pub fn logs_url(endpoint: str) -> str
```

OTLP/HTTP logs URL for `endpoint`, stripping trailing slashes before appending the path.

<div class="ref-item" id="log-otlp-run_worker"><a class="ref-name" href="#log-otlp-run_worker">log.otlp.run_worker</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/exporter.blood#L429" target="_blank" rel="noopener" title="log.otlp.run_worker on GitHub">pkg/log/otlp/exporter.blood ↗</a></div>

```blood sig
pub fn run_worker(queue: Queue, config: Config, owner_tid: u64 = 0u64) needs { http.Client, std.sys.Clock }
```

Background worker loop wrapped in `std.Log.Null`. `owner_tid` guards against inline `fork`:
the owner thread returns immediately and the caller drains queued items after shutdown.

<div class="ref-item" id="log-otlp-traces_url"><a class="ref-name" href="#log-otlp-traces_url">log.otlp.traces_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/config.blood#L150" target="_blank" rel="noopener" title="log.otlp.traces_url on GitHub">pkg/log/otlp/config.blood ↗</a></div>

```blood sig
pub fn traces_url(endpoint: str) -> str
```

OTLP/HTTP traces URL for `endpoint`, stripping trailing slashes before appending the path.

<div class="ref-item" id="log-otlp-with_worker"><a class="ref-name" href="#log-otlp-with_worker">log.otlp.with_worker</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/exporter.blood#L515" target="_blank" rel="noopener" title="log.otlp.with_worker on GitHub">pkg/log/otlp/exporter.blood ↗</a></div>

```blood sig
pub fn with_worker<R: ?Discard>(queue: Queue, config: Config, body: || -> R from { body } fails E) -> R needs { http.Client, std.sys.Clock, std.tasks.Tasks } fails E
```

Runs `body` alongside a scoped background exporter worker (`run_worker`), shutting `queue`
down, joining the worker, and draining any remaining items on `defer` (both on return and on
failure), including when `fork` runs inline on the owner thread.

An already-in-flight steady-state HTTP request may finish up to `5,000 ms` past `shutdown_ms`
(and an active backoff sleep slice up to `50 ms`), while response-body reads and subsequent
retries/batches obey the shared `shutdown_ms` deadline.

Because Blood's `provide` is strictly lexical, a helper function cannot inject `Exporter` into
a caller-supplied closure; install `Exporter` inside `body` (alongside any other `pkg/log`
sinks such as `log.Stderr`), while providing `std.Log.Null` and `http.Client` in an enclosing
outer `provide` block so a logging `http.Client` captures `std.Log.Null` instead of `Exporter`:

```blood
provide { std.sys.Host, std.Log.Null, http.DnsLookup, http.ClientFetch(log.otlp.client_fetch_config(config.endpoint)), std.tasks.PoolTasks } {
    log.otlp.with_worker<u64>(queue, config, || -> u64 {
        provide { log.otlp.Exporter(queue, config.min_level) } {
            std.Log.info("hello")
            0u64
        }
    })
}
```

<div class="ref-item" id="log-own_fields"><a class="ref-name" href="#log-own_fields">log.own_fields</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/record.blood#L48" target="_blank" rel="noopener" title="log.own_fields on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub fn own_fields(fields: [std.log.Field]) -> Vec<OwnedField>
```

Copies a slice of borrowed fields into an owned `Vec<OwnedField>`.

<div class="ref-item" id="log-push_jsonl"><a class="ref-name" href="#log-push_jsonl">log.push_jsonl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/format.blood#L73" target="_blank" rel="noopener" title="log.push_jsonl on GitHub">pkg/log/format.blood ↗</a></div>

```blood sig
pub fn push_jsonl(mut out: std.bytes.Bytes, r: OwnedRecord)
```

Appends one RFC 8259 JSONL line (terminated by `\n`) for an owned record into `out`.
All strings are escaped via `std.json.push_str`; non-finite floats serialize as `null`.

<div class="ref-item" id="log-push_text"><a class="ref-name" href="#log-push_text">log.push_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/format.blood#L177" target="_blank" rel="noopener" title="log.push_text on GitHub">pkg/log/format.blood ↗</a></div>

```blood sig
pub fn push_text(mut out: std.bytes.Bytes, r: OwnedRecord, color: bool)
```

Appends one human-readable log line (terminated by `\n`) into `out`.
When `color` is true, wraps the level tag in an ANSI SGR color escape.


## Constants

<div class="ref-item" id="log-MAX_RING_CAPACITY"><a class="ref-name" href="#log-MAX_RING_CAPACITY">log.MAX_RING_CAPACITY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/ring.blood#L26" target="_blank" rel="noopener" title="log.MAX_RING_CAPACITY on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub const MAX_RING_CAPACITY: u64
```

Upper bound enforced on `Ring.Buffer` capacity.


## Trait implementations

<p class="ref-impls"><code id="log-Eq_for_FlushStatus">Eq for log.FlushStatus</code> <code id="log-Eq_for_LineBoundary">Eq for log.LineBoundary</code> <code id="log-Filter-Show_for_Rule">Show for log.Filter.Rule</code> <code id="log-Filter-Show_for_Spec">Show for log.Filter.Spec</code> <code id="log-otlp-Eq_for_ConfigError">std.Eq for log.otlp.ConfigError</code> <code id="log-otlp-Show_for_Config">std.Show for log.otlp.Config</code> <code id="log-otlp-Show_for_ConfigError">std.Show for log.otlp.ConfigError</code> <code id="log-otlp-Show_for_Header">std.Show for log.otlp.Header</code> <code id="log-Record-Eq_for_Kind">Eq for log.Record.Kind</code> <code id="log-Record-Show_for_Kind">Show for log.Record.Kind</code> <code id="log-Show_for_OwnedField">Show for log.OwnedField</code> <code id="log-Show_for_OwnedRecord">Show for log.OwnedRecord</code> <code id="log-Show_for_OwnedValue">Show for log.OwnedValue</code> <code id="log-Stderr-Eq_for_Format">Eq for log.Stderr.Format</code> <code id="log-Stderr-Show_for_Format">Show for log.Stderr.Format</code></p>


## Files

| File | Items |
|---|---|
| [pkg/log/file.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/file.blood) | 7 |
| [pkg/log/filter.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/filter.blood) | 9 |
| [pkg/log/format.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/format.blood) | 3 |
| [pkg/log/internal/span.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/internal/span.blood) | 21 |
| [pkg/log/otlp/config.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/config.blood) | 8 |
| [pkg/log/otlp/encode.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/encode.blood) | 2 |
| [pkg/log/otlp/exporter.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/otlp/exporter.blood) | 14 |
| [pkg/log/record.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/record.blood) | 12 |
| [pkg/log/ring.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/ring.blood) | 12 |
| [pkg/log/stderr.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/stderr.blood) | 6 |
| [pkg/log/with.blood](https://github.com/anomalyco/blood/blob/v0.0.24/pkg/log/with.blood) | 1 |
