---
title: otel
description: Early. OpenTelemetry tracing and codecs. 299 public items.
---

```sh
blood pkg add otel
```

This page has the README from [pkg/otel](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/otel) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `otel` | Early. OpenTelemetry tracing and codecs. |
| `otel.grpc` | Early. OTLP/gRPC export for traces, metrics and logs. |
| `otel.http` | Early. OTLP/HTTP export and `std.Log` sink. |

Pure-Blood OpenTelemetry tracing SDK and OTLP codecs for traces, metrics and logs (`namespace otel`).
Zero `unsafe`, zero C FFI; builds on `std`, `pkg/decimal`, and `pkg/proto`
(`deps: [decimal, proto]`).

For OTLP/gRPC export of all three signals, see [`pkg/otel/grpc`](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/otel/grpc) (`otel.grpc`).
For OTLP/HTTP export, `http.ClientHeaders` propagation adapters, and the `std.Log` sink, see [`pkg/otel/http`](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/otel/http) (`otel.http`).

## What is included

- **Identifiers & context (`id.blood`)**:
  - Reuses non-zero `std.log.TraceId`, `std.log.SpanId`, and `std.log.SpanContext` directly (no duplicate ID types or invalid-ID sentinels).
  - `TRACE_FLAG_SAMPLED` (`0x01`) and `TRACE_FLAG_RANDOM` (`0x02`), W3C `TraceState` (32-entry cap, vendor/tenant validation, update-to-front, delete, `TraceState.wire_len`, `TraceState.push_header`, `TraceState.to_header`), always-valid `TraceContext` (`span` + `trace_state`), three-state `Locality` (`Unknown`, `Local`, `Remote`), and fast SplitMix64 `IdGenerator` (`IdGenerator.from_random` seeded once from `std.sys.Random`, or deterministic `IdGenerator.seeded`).
- **W3C propagation (`propagate.blood`)**:
  - W3C Trace Context `traceparent` delegated to `std.log.SpanContext` (`parse_traceparent`, `to_traceparent`, stack-only zero-alloc `to_traceparent_bytes`; version `00` preserves all 8 flag bits including `0x02`, future versions `01..=fe` mask flags to `0x01` per Level 1), `tracestate` (`parse_tracestate`, `parse_tracestate_bytes`), and `extract_trace_context_from_str`.
  - W3C Baggage (`Baggage`, `parse_baggage`, `Baggage.Parser` (`new`, `feed`, `finish`) for cumulative multi-header raw-byte parsing, percent-encoding/decoding, properties, 180-entry / 8 KiB limits).
  - `http.ClientHeaders` adapters live in [`pkg/otel/http`](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/otel/http) (`otel.http`).
- **Head-based sampling (`sampler.blood`)**:
  - Compact 48-byte `Copy` `Sampler` with precomputed 56-bit thresholds (zero heap allocation, zero dynamic dispatch): `Sampler.always_on`, `Sampler.always_off`, `Sampler.trace_id_ratio`, `Sampler.parent_based`, `Sampler.parent_based_with`, and `Sampler.from_env` (`OTEL_TRACES_SAMPLER` and `OTEL_TRACES_SAMPLER_ARG`, defaulting to `parentbased_always_on` and ratio `1.0`, failing with `Error.InvalidConfig` on non-UTF-8 values, unsupported names, or out-of-range/malformed ratios, deliberately stricter than warn-and-ignore).
- **Spans, limits & bounded batching (`span.blood`, `attribute.blood`)**:
  - `Tracer` (`start_span`, `start_root`, `start_now`) and `Span` (`set_attribute`, `set_str`, `set_int`, `set_float`, `set_bool`, `add_event`, `record_error`, `add_link`, `set_status`, `finish`, `finish_now`).
  - Non-recording spans incur zero heap allocations (except cloning a non-empty parent `trace_state` when propagating) and skip `Clock.wall()` on `start_now`.
  - OTel `SpanLimits` (128 attributes/events/links defaults, in-place attribute key updates without dropping, UTF-8 code-point boundary truncation, dropped counters) and OTel status precedence (`Ok` locks status).
  - Bounded FIFO `BatchProcessor` (`std.VecDeque`, default 2048 queue / 512 batch, drop-newest on overflow, unsampled filtering, `BatchStats`), thread-safe `SharedBatchProcessor` (`std.sync.Shared<std.sync.Mutex<BatchProcessor>>`), and pure multi-signal `MemoryExporter` (`export`/`spans`, `export_traces`/`traces`, validated `export_metrics`/`metrics`, `export_logs`/`logs`, `len`, `is_empty`, `clear`).
- **Shared OTLP config & env helpers (`config.blood`)**:
  - `USER_AGENT` (`OTel-OTLP-Exporter-blood/<version>`, derived from the same release version as `Resource.standard()`).
  - `Compression { Identity, Gzip }` with `Compression.parse` (accepts `"none"` and `"gzip"`, ASCII case-insensitive).
  - `Header` (`name: str`, `value: std.Redacted<str>`, redacted in `std.Show`).
  - `parse_headers_env` (strict comma-separated `key=value` parser requiring RFC 9110 token keys, with static error messages that never echo secrets, literal `+`, raw UTF-8 fallback on malformed `%` or non-UTF-8 decoded bytes), `parse_timeout_env` (positive decimal milliseconds, rejecting `0` and values above `std.i64.MAX / 1_000_000`), `sdk_disabled_from_env` (standalone helper returning `true` when OWS-trimmed `OTEL_SDK_DISABLED` matches `"true"` ASCII case-insensitively and `false` otherwise, including non-UTF-8; callers must check it, as `Sampler.from_env`, `Tracer.new`, and exporters do not read it automatically), and `resource_from_env` (merges OWS-trimmed `OTEL_SERVICE_NAME` and lenient `OTEL_RESOURCE_ATTRIBUTES` over `Resource.standard()`, which sets `service.name = "unknown_service"`, `telemetry.sdk.name = "blood-otel"`, `telemetry.sdk.language = "blood"`, and `telemetry.sdk.version` to the Blood release version, reserving 4 of the 128 attribute slots; combine explicit attributes via `resource_from_env().merge(explicit)` using `Resource.merge`).
- **Interoperable OTLP trace codecs (`trace_proto.blood`, `trace_json.blood`)**:
  - Single-pass OTLP/Protobuf v1.x encoder and decoder over `pkg/proto` (`encode_spans_proto`, `encode_spans_proto_into`, `encode_export_trace_request`, `decode_export_trace_request`, `decode_export_trace_response`), including proto3 `oneof` default preservation (`false`, `0`, `0.0`, `""`), three-state OTLP `Span.flags` / `Link.flags` locality bits (`SpanData.parent_locality`, `Link.locality_known`, `Link.locality`, `Link.otlp_flags`), multi-scope `ScopeSpans` grouping, and `ExportTraceResponse` / `TracePartialSuccess` (OTLP `ExportTracePartialSuccess`).
  - OTLP/JSON v1.x encoder and response decoder (`encode_spans_json`, `encode_spans_json_into`,
    `decode_export_trace_response_json`) with lowerCamelCase keys, lowercase hex trace/span IDs,
    quoted int64/fixed64 timestamps, standard base64 `bytesValue`, and `ExportTraceResponse` /
    `TracePartialSuccess` decoding (supporting exact non-negative integer-valued JSON numbers and
    quoted strings for `rejectedSpans`, including exponent notation and trailing-zero decimals;
    `-0` and quoted leading zeros like `"01"` are rejected).
- **OTLP/Protobuf metrics and logs (`metrics_proto.blood`, `logs_proto.blood`)**:
  - `encode_export_metrics_request` supports gauges, sums and explicit-bounds histograms, failing with `Error.Encode` on invalid input. `Metric.name` must be non-empty, and `Sum` and `Histogram` require `.Delta` or `.Cumulative` `aggregation_temporality` (the default `.Unspecified` is rejected). Points require a non-zero `time_unix_nano`; `start_time_unix_nano` is optional. A scalar value may be omitted only with `DATA_POINT_FLAG_NO_RECORDED_VALUE` (flags bit 0).
  - Histograms may omit the distribution. Otherwise bounds must be finite and strictly increasing, with one more bucket than bounds and a bucket total equal to `count` without `u64` overflow. A zero count allows only an absent or zero sum (rejecting NaN), and optional `min`/`max` must not be NaN and must satisfy `min <= max` when both are set. `HistogramDataPoint.from_cumulative` converts finite bounds, non-decreasing cumulative counts, and total `count` into a validated point with per-interval `bucket_counts` plus the trailing overflow bucket.
  - `encode_export_logs_request` accepts `LogRecord` bodies drawn from `AttrValue`, and `SeverityNumber.from_level` maps `std.log.Level` to its base OTLP severity. Records carry eight-bit trace flags and optional `std.log.TraceId` and `std.log.SpanId`. A span ID is encoded only with a trace ID.
  - `decode_export_metrics_response` and `decode_export_logs_response` share the trace decoder for merging repeated `partial_success` messages.

## Quick start

```blood show
let res: otel.Resource = otel.Resource.with_service_name("checkout-api")
let tracer: otel.Tracer = otel.Tracer.new(otel.TracerConfig {
    scope: otel.Scope.new("checkout.http", "1.0.0"),
    sampler: otel.Sampler.parent_based(otel.SampleRule.ratio(0.25)),
})?
let batch: otel.BatchProcessor = otel.BatchProcessor.new(res, otel.BatchConfig.default())

let parent: Option<otel.TraceContext> = otel.extract_trace_context_from_str(traceparent, tracestate)
let span: otel.Span = tracer.start_now("POST /orders", .Server, parent)
span.set_str("http.request.method", "POST")
span.set_int("http.response.status_code", 201i64)
span.set_status(.Ok)
if span.finish_now() is .Some(done) {
    let _ = batch.on_end(move done)
}

let sink: otel.MemoryExporter = otel.MemoryExporter.new()
sink.export(batch.take_batch(0u64))
```

To export batches over OTLP/HTTP or inject/extract directly on `http.ClientHeaders`, use [`pkg/otel/http`](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/otel/http) (`otel.http`).

## Capabilities

- Production package declares `caps: [.Clock, .Env, .Random]` and `deps: [decimal, proto]`; tests
  add `test_caps: [.Scheduler]` and `test_deps: [metrics]` (with no capabilities). All pure ID, W3C propagation, sampling, span recording, batching,
  config parsing, and OTLP protobuf/JSON codecs need no host services (`needs {}`).
- `IdGenerator.from_random` / `Tracer.new` need `std.sys.Random`; `start_now` / `finish_now` need `std.sys.Clock`; `resource_from_env`, `sdk_disabled_from_env`, and `Sampler.from_env` need `std.sys.Env`.

## Tests

```sh
blood check pkg/otel/
blood lint pkg/otel/
blood test pkg/otel/
blood test --release pkg/otel/
```

## Scope & limitations

- **Signals**: Metrics and logs provide request models and protobuf codecs, not recording SDKs. Exemplars, exponential histograms, summaries, and log bodies with key-value lists are not modeled.
- **Transport**: Core `pkg/otel` contains no network transport. OTLP/gRPC export of traces, metrics, and logs lives in [`pkg/otel/grpc`](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/otel/grpc) (`otel.grpc`); OTLP/HTTP export of traces, metrics, and logs, retries, and `http.ClientHeaders` adapters live in [`pkg/otel/http`](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/otel/http) (`otel.http`).
- **Batch scheduling**: `BatchProcessor` and `SharedBatchProcessor` provide explicit `should_flush`, `take_batch`, `take_batch_into`, and `take_batch_up_to_into` primitives rather than spawning a hidden background thread; callers running periodic background export drive `SharedBatchProcessor` from their own `std.tasks` scope.
- **Propagation**: W3C Trace Context and W3C Baggage are supported; legacy B3 / Jaeger header formats are not included.
- **Sampling**: Built-in head-based samplers (`AlwaysOn`, `AlwaysOff`, `TraceIdRatio`, `ParentBased`); dynamic trait-object custom samplers and tail-based sampling are not included.

## otel.grpc

OTLP/Protobuf export for traces, metrics and logs over a caller-owned `grpc.Channel`.
The caller opens and closes the channel and chooses the endpoint, connection policy and TLS
configuration. Blood's TLS implementation is unaudited.

### Configuration

`Config {}` defaults to identity compression, no headers and a ten-second timeout. Use
`timeout: .None` to inherit the channel default. `Config.from_env()` reads the generic
`OTEL_EXPORTER_OTLP_*` variables, trimming spaces and tabs and ignoring empty settings:

- `PROTOCOL` must be `grpc` if set. The exporter does not read `ENDPOINT`.
- `COMPRESSION` accepts `none` or `gzip`.
- `HEADERS` uses `otel.parse_headers_env` for comma-separated `key=value` pairs with
  percent-decoded values. `otel.Header` redacts values in `std.Show`.
- `TIMEOUT` uses `otel.parse_timeout_env` for positive decimal milliseconds.

`Config.call_options()` checks both literal and environment settings. It rejects non-positive
explicit durations and ASCII-lowercases each key before calling `grpc.Metadata.append`.
Duplicate keys retain their order. When no caller header sets `user-agent` (case-insensitively),
`call_options()` appends `user-agent` set to `otel.USER_AGENT`. Only text metadata is supported:
reserved names, `-bin` keys and invalid values fail with `otel.Error.InvalidConfig`.

### Exporter

```blood show
let exporter = otel.grpc.Exporter.new(otel.grpc.Config.from_env()?)
let traces = exporter.export_spans(mut channel, resource, spans)?
let metrics = exporter.export_metrics(mut channel, metrics_request)?
let logs = exporter.export_logs(mut channel, logs_request)?
```

Use `export_traces(mut channel, request)` for a grouped `otel.ExportTraceRequest`. Both
trace methods return `otel.ExportTraceResponse`. Metrics and logs return
`otel.ExportMetricsResponse` and `otel.ExportLogsResponse`. Inspect `partial_success` on
each response for collector warnings or rejected items.

Calls on one channel are sequential. Empty top-level inputs skip the RPC. Each non-empty
export makes at most one unary call, without retries. Configuration and codec errors are
`otel.Error`; RPC failures propagate the original `grpc.Status`.

### Propagation

- `inject_trace_context(ctx, mut metadata)` / `extract_trace_context(metadata)`
- `inject_baggage(bag, mut metadata)` / `extract_baggage(metadata)`

`inject_trace_context` replaces any existing `traceparent` entries, sets `tracestate` when
non-empty, and removes stale `tracestate` entries when empty. `extract_trace_context` returns
`.None` when `traceparent` is missing, duplicated, or malformed, merges multiple `tracestate`
entries in order with `,`, and falls back to `otel.TraceState.empty()` on malformed `tracestate`.
`inject_baggage` is a no-op when `bag` is empty and otherwise replaces existing `baggage` entries
(removing existing entries if a non-empty `bag` encodes to `""`, such as an oversized first member).
`extract_baggage` merges multiple `baggage` entries in order via `otel.Baggage.Parser` under the
cumulative raw-byte cap. Metadata write errors fail with `otel.Error.Encode` without echoing values.

### Capabilities

`Config.from_env` needs `std.sys.Env`. Export needs `std.sys.Net`, `std.sys.Poll`,
`std.sys.Clock` and `tls.Tls` (`tls.Tls` has no default layer; provide `tls.Disabled` for
cleartext channels, or a TLS backend such as `tls.Unaudited` (unaudited) for TLS). The package
declares `Clock`, `Env`, `Fs`, `Net`, `Process`, `Random` and `Scheduler` for `otel`, `grpc` and
`tls`. Only the loopback tests use `http` directly.

## otel.http

OTLP/HTTP exporter (traces, metrics, and logs), W3C `http.ClientHeaders` propagation adapters, and an async-batched
`std.Log` sink (`LogSink`) over `http.Client`. This package never opens sockets directly:
callers provide `http.Client`, `std.sys.Clock`, and (for `with_worker`) `std.tasks.Tasks`.

### Capabilities

`package.blood` declares `caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]`.
`otel.http` itself uses `.Clock`, `.Env`, and `.Scheduler` (for `std.tasks.Tasks`); the remaining
capabilities are declared for its `otel`, `http`, `log`, and `schedule` dependencies (`proto`
with no capabilities and `tls` with `caps: [.Fs]` are test-only dependencies).

### Config and fetch policy

`Config` holds single-signal HTTP transport settings (construct defaults with `Config {}`):
`endpoint: Config.Endpoint` (`.Base(url)` or `.Exact(url)`, default
`.Base("http://127.0.0.1:4318")`), `protocol` (`.Protobuf` or `.Json`), `compression`
(`otel.Compression.Identity` or `.Gzip`), `headers: Vec<otel.Header>` (values wrapped in
`std.Redacted<str>` so `Show` and errors never leak them), `timeout` (total per-export deadline across attempts and backoff sleeps, default 10 s),
`max_retries` (default 3), `initial_backoff` (default 100 ms), `max_backoff` (default 2 s),
`jitter` (full jitter on exponential backoff, default `true`), and `max_response_bytes` (default 1 MiB). `Config.url(signal)` (required `Signal`) resolves
`.Base` with `traces_url`, `metrics_url`, or `logs_url` and returns `.Exact` verbatim.

- `Protocol.Json` is traces-only. `Exporter.export_traces`, `Exporter.export_spans`, and
  `LogSink.Config.traces` accept `.Protobuf` and `.Json`; `.Metrics` and `.Logs` support
  `.Protobuf` only and reject `.Json` with `Error.UnsupportedProtocol` in `Config.from_env`,
  `LogSink.Config.validate`, `Exporter.export_metrics`, and `Exporter.export_logs`.
- `Config.from_env(signal = .Traces)` reads `OTEL_EXPORTER_OTLP_TRACES_*` (`.Traces`),
  `OTEL_EXPORTER_OTLP_METRICS_*` (`.Metrics`), or `OTEL_EXPORTER_OTLP_LOGS_*` (`.Logs`), falling
  back to generic `OTEL_EXPORTER_OTLP_*` for `ENDPOINT`, `PROTOCOL`, `COMPRESSION`, `HEADERS`,
  and `TIMEOUT`. It never reads another signal's variables, and skips
  `OTEL_EXPORTER_OTLP_ENDPOINT` when the signal-specific `ENDPOINT`
  is set (`.Exact` for signal overrides, `.Base` with trailing slashes stripped for generic).
  Values are trimmed of ASCII space and tab (OWS) only so CR/LF are caught by `Config.validate`;
  OWS-only values count as unset.
- `LogSink.Config` holds `resource: otel.Resource = otel.Resource {}` plus separate `logs: Config`
  and `traces: Config` fields (both defaulting to `Config {}`). `LogSink.Config.from_env()` takes
  no arguments and loads `resource` via `otel.resource_from_env()` (`OTEL_SERVICE_NAME` and
  `OTEL_RESOURCE_ATTRIBUTES`), `logs` from `LOGS_*` / `OTLP_*`, and `traces` from
  `TRACES_*` / `OTLP_*` independently, so trace-scoped headers and settings are never sent to the
  logs collector and vice versa. Both log and trace exports merge `resource` over
  `otel.Resource.standard()` once per drain or worker via `otel.Resource.merge`, defaulting
  `service.name` to `"unknown_service"`, keeping `telemetry.sdk.*`, and preserving `schema_url`
  and `dropped_attributes_count`; an explicit empty `service.name` in `resource` wins as `""`.
- `Config.validate` rejects non-HTTP(S) schemes, userinfo (including `http://@host`), empty
  hosts, port 0, query strings, fragments, invalid durations (including `timeout <= 0` and
  `max_backoff < initial_backoff`), and invalid request headers via `http.is_valid_request_header`
  (including writer-owned framing headers `Host`, `Content-Length`, and `Transfer-Encoding`, plus
  invalid `Connection` token lists). `from_env` validates eagerly; `Exporter` runs
  `Config.validate` once on the first non-empty export (checking protocol compatibility before
  encoding); `drain_once`, `run_worker`, and `with_worker` run `LogSink.Config.validate` upfront
  (checking `batch_size`, `flush_interval`, `shutdown_timeout`, `logs.protocol`, and both signal
  configs) and fail with `Error` before popping, forking, or running `body`.
- `traces_url`, `metrics_url`, and `logs_url` trim OWS, strip trailing slashes, and append
  `/v1/traces`, `/v1/metrics`, or `/v1/logs` unless already present.
- `Content-Type` and `Content-Encoding` are managed by the transport; caller-supplied headers
  with those names are still syntax-checked by `Config.validate` (rejecting malformed values such
  as CR/LF), then ignored in favor of the transport-managed values (case-insensitively).
  Duplicate custom headers are kept. `User-Agent` defaults to `otel.USER_AGENT` when no caller
  header sets `User-Agent` (case-insensitively); caller-supplied `User-Agent` headers are kept as
  given.
- Responses are read in chunks up to `http.CLIENT_READ_CHUNK_BYTES` (16 KiB) and capped at
  `max_response_bytes`. A 2xx response exceeding `max_response_bytes` fails immediately without
  retrying (`"OTLP response too large"`).
- Retries apply to `429`, `502`, `503`, `504` (honoring RFC 9110 `Retry-After` delay-seconds and
  HTTP-dates via `http.parse_retry_after_ns`, capped at `max_backoff` and never shortened by
  jitter) and transient transport/DNS/connect/timeout/body-read errors (including a transient
  body-read failure on a 2xx response). Backoff uses full jitter in `[0, delay]` when `jitter` is
  `true`, each attempt's timeout is clamped to the remaining `timeout` budget, and any backoff
  sleep that would reach or pass the deadline is skipped. Retries are best-effort at-least-once (OTLP does
  not guarantee deduplication by trace or span ID); any completely read 2xx response, including
  `partialSuccess` with rejected items, is terminal and never retried.

`Config.client_fetch_config()` returns an `http.ClientFetchConfig` that enables cleartext HTTP and
private IPs only when `config.endpoint` is cleartext `http://127.0.0.1` (not `https://`, with a valid
non-zero port when given, without userinfo, query, or fragment).
`LogSink.Config.client_fetch_config()` enables them only when **both** `logs.endpoint` and
`traces.endpoint` are `http://127.0.0.1`, failing closed on mixed loopback and remote
destinations. Every other endpoint keeps the fail-closed default policy (including `[::1]`, since
`http`'s live transports currently reject IPv6 addresses). The returned `ClientFetchConfig` widens
`allow_http` and `allow_private_ips` **scope-wide** for that `ClientFetch` layer, not as a
per-host allowlist, so keep it dedicated to OTLP or shadow it with `http.Client.Live` inside
`body` for outbound application calls. Both `http.ClientFetch` and `http.Client.Live` require a
`tls.Tls` layer (no default): provide `tls.Disabled` for cleartext loopback, or a TLS backend
such as `tls.Unaudited` with `http.Client.Live` for remote HTTPS collectors (note that `pkg/tls`
is unaudited).

### Exporter

`Exporter` exports `otel` traces, metrics, and logs with reusable trace-encoding, gzip, DEFLATE
scratch, and batch-drain buffers:

- `Exporter.new(config)`
- `Exporter.export_traces(req)` and `Exporter.export_spans(resource, spans)` (Protobuf or JSON)
- `Exporter.export_metrics(req)` and `Exporter.export_logs(req)` (Protobuf only)
- `Exporter.flush_batch(mut batch)` and `Exporter.flush_all(mut batch)` for `otel.BatchProcessor`
- `Exporter.flush_shared_batch(shared)` and `Exporter.flush_shared_all(shared)` for
  `otel.SharedBatchProcessor` (`flush_shared_all` is capped at `shared.len()` at entry)

### Propagation

- `inject_trace_context(ctx, mut headers)` / `extract_trace_context(headers)`
- `inject_baggage(bag, mut headers)` / `extract_baggage(headers)`

`extract_trace_context` returns `.None` when `traceparent` is missing, duplicated, or malformed,
and merges multiple `tracestate` headers in order. `extract_baggage` merges multiple `baggage`
headers via `otel.Baggage.Parser` under the cumulative raw-byte cap (counting implicit `,`
separators, including after empty headers).

### LogSink, Queue, and with_worker

`Queue.new(capacity)` creates a bounded, linear queue (failing with `Error.InvalidQueueCapacity`
when `capacity == 0`); consume it with `Queue.close`, or call `Queue.shutdown` to close while
keeping `dropped()`, `failed()`, and `last_error()` readable.

`LogSink(queue, min_level)` is a self-wrapping `std.Log` layer that queues log events and
completed sampled spans while forwarding every operation downstream. Unsampled spans (W3C sampled
flag clear) stay tracked for child-span and log correlation and are skipped at enqueue without
incrementing `Queue.dropped()`, matching `otel.BatchProcessor.on_end`. Spans are encoded with core
`otel`'s Protobuf or JSON trace codec (mapping `std.Log.span_at`'s remote-parent flag to `parent_locality`);
log events are encoded with core `otel.encode_export_logs_request` (and responses decoded with
`otel.decode_export_logs_response`). Collector `partial_success`
`error_message` text is discarded so redacted headers cannot be echoed into `Queue.last_error()`.

`drain_once` validates `config` and pops one batch without waiting for new queue items, then runs
the HTTP export and any retry backoff sleeps synchronously (`fails { Error }`). `run_worker`
validates `config` upfront and loops on the queue with `flush_interval` and `shutdown_timeout`
(returning immediately when `owner_tid` matches the current thread while the queue is open,
guarding against inline `fork`; `fails { Error }`). `with_worker` validates `config` upfront,
forks a worker, then shuts down,
joins, and drains remaining items on `defer`. `LogSink` caps each retry backoff sleep at 30 s and
slices it into 50 ms steps to observe shutdown promptly.

An already-in-flight steady-state HTTP request may finish up to the remaining `config.logs.timeout`
or `config.traces.timeout` (default 10 s total per export) past `config.shutdown_timeout` (and an
active backoff sleep slice up to 50 ms), while response-body reads and subsequent retries obey the
earlier of the per-export `timeout` and the shared `config.shutdown_timeout` deadline (and
subsequent batches obey `config.shutdown_timeout`).

Because Blood's `provide` is lexically scoped and topologically sorts distinct-service layers
inside a single `provide { ... }`, always provide `std.Log.Null` and `http.Client` in an
**enclosing outer** `provide` block and `LogSink` in a **nested inner** `provide` block so a
logging `http.Client` cannot wire to `LogSink` and recurse:

```blood show
provide { std.sys.Host, std.Log.Null, tls.Disabled, http.DnsLookup, http.ClientFetch(config.client_fetch_config()), std.tasks.PoolTasks } {
    otel.http.with_worker<u64>(queue, config, { =>
        provide { otel.http.LogSink(queue, config.min_level) } {
            std.Log.info("hello")
            0u64
        }
    })?
}
```

Replace `tls.Disabled` with a TLS backend such as `tls.Unaudited` (unaudited) when exporting over
HTTPS; callers must declare a direct `tls` dependency to name `tls.Disabled` or `tls.Unaudited`.

Active spans are tracked per job (`std.tasks.job_id()`, falling back to `std.perf.thread_id()`
only when `job_id()` returns `0`); spans crossing `fork` need an explicit `std.Log.span_at`
parent.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="otel-Attribute"><a class="ref-name" href="#otel-Attribute">otel.Attribute</a><a class="ref-of" href="#of-otel-Attribute">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L21" target="_blank" rel="noopener" title="otel.Attribute on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub struct otel.Attribute { key: str, value: AttrValue }
```

Key-value attribute attached to a span, event, link, resource, or instrumentation scope.

<div class="ref-members" id="of-otel-Attribute">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-Attribute-any_array" data-of="otel.Attribute"><a class="ref-name" href="#otel-Attribute-any_array">otel.Attribute.any_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L88" target="_blank" rel="noopener" title="otel.Attribute.any_array on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Attribute.any_array(key: str, move value: Vec<AttrValue>) -> Attribute
```

Constructs a mixed-type or nested array attribute.

On decode, `decode_export_trace_request` normalizes empty arrays to `StrArray([])` and
homogeneous scalar arrays to their typed `*Array` variants. Encoding, clamping, equality, and
drop recurse linearly in nesting depth; each nested array consumes two protobuf message-depth
levels, so more than 47 nested array levels on a span attribute exceed
`proto.Options.standard()`'s default `max_depth` of 100 on decode.

<div class="ref-item" id="otel-Attribute-bool" data-of="otel.Attribute"><a class="ref-name" href="#otel-Attribute-bool">otel.Attribute.bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L46" target="_blank" rel="noopener" title="otel.Attribute.bool on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Attribute.bool(key: str, value: bool) -> Attribute
```

Constructs a boolean attribute.

<div class="ref-item" id="otel-Attribute-bool_array" data-of="otel.Attribute"><a class="ref-name" href="#otel-Attribute-bool_array">otel.Attribute.bool_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L76" target="_blank" rel="noopener" title="otel.Attribute.bool_array on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Attribute.bool_array(key: str, move value: Vec<bool>) -> Attribute
```

Constructs a boolean-array attribute.

<div class="ref-item" id="otel-Attribute-bytes" data-of="otel.Attribute"><a class="ref-name" href="#otel-Attribute-bytes">otel.Attribute.bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L52" target="_blank" rel="noopener" title="otel.Attribute.bytes on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Attribute.bytes(key: str, move value: Vec<u8>) -> Attribute
```

Constructs a raw bytes attribute.

<div class="ref-item" id="otel-Attribute-float" data-of="otel.Attribute"><a class="ref-name" href="#otel-Attribute-float">otel.Attribute.float</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L40" target="_blank" rel="noopener" title="otel.Attribute.float on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Attribute.float(key: str, value: f64) -> Attribute
```

Constructs a 64-bit floating-point attribute.

<div class="ref-item" id="otel-Attribute-float_array" data-of="otel.Attribute"><a class="ref-name" href="#otel-Attribute-float_array">otel.Attribute.float_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L70" target="_blank" rel="noopener" title="otel.Attribute.float_array on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Attribute.float_array(key: str, move value: Vec<f64>) -> Attribute
```

Constructs a float-array attribute.

<div class="ref-item" id="otel-Attribute-int" data-of="otel.Attribute"><a class="ref-name" href="#otel-Attribute-int">otel.Attribute.int</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L34" target="_blank" rel="noopener" title="otel.Attribute.int on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Attribute.int(key: str, value: i64) -> Attribute
```

Constructs a 64-bit signed integer attribute.

<div class="ref-item" id="otel-Attribute-int_array" data-of="otel.Attribute"><a class="ref-name" href="#otel-Attribute-int_array">otel.Attribute.int_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L64" target="_blank" rel="noopener" title="otel.Attribute.int_array on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Attribute.int_array(key: str, move value: Vec<i64>) -> Attribute
```

Constructs an integer-array attribute.

<div class="ref-item" id="otel-Attribute-str" data-of="otel.Attribute"><a class="ref-name" href="#otel-Attribute-str">otel.Attribute.str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L28" target="_blank" rel="noopener" title="otel.Attribute.str on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Attribute.str(key: str, value: str) -> Attribute
```

Constructs a string attribute.

<div class="ref-item" id="otel-Attribute-str_array" data-of="otel.Attribute"><a class="ref-name" href="#otel-Attribute-str_array">otel.Attribute.str_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L58" target="_blank" rel="noopener" title="otel.Attribute.str_array on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Attribute.str_array(key: str, move value: Vec<str>) -> Attribute
```

Constructs a string-array attribute.

</div>

<div class="ref-item" id="otel-Baggage"><a class="ref-name" href="#otel-Baggage">otel.Baggage</a><a class="ref-of" href="#of-otel-Baggage">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L126" target="_blank" rel="noopener" title="otel.Baggage on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub struct otel.Baggage
```

W3C Baggage collection propagated across service boundaries (bounded to 180 entries / 8 KiB).

<div class="ref-members" id="of-otel-Baggage">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-Baggage-delete" data-of="otel.Baggage"><a class="ref-name" href="#otel-Baggage-delete">otel.Baggage.delete</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L279" target="_blank" rel="noopener" title="otel.Baggage.delete on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.Baggage.delete(mut b: Baggage, key: str)
```

Removes `key` from `b` when present.

<div class="ref-item" id="otel-Baggage-empty" data-of="otel.Baggage"><a class="ref-name" href="#otel-Baggage-empty">otel.Baggage.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L132" target="_blank" rel="noopener" title="otel.Baggage.empty on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.Baggage.empty() -> Baggage
```

An empty `Baggage` collection.

<div class="ref-item" id="otel-Baggage-entries" data-of="otel.Baggage"><a class="ref-name" href="#otel-Baggage-entries">otel.Baggage.entries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L150" target="_blank" rel="noopener" title="otel.Baggage.entries on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.Baggage.entries(b: Baggage) -> [BaggageEntry]
```

Borrowed slice of entries in insertion order.

<div class="ref-item" id="otel-Baggage-get" data-of="otel.Baggage"><a class="ref-name" href="#otel-Baggage-get">otel.Baggage.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L155" target="_blank" rel="noopener" title="otel.Baggage.get on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.Baggage.get(b: Baggage, key: str) -> Option<str>
```

Looks up the value for `key`, or `None` when absent.

<div class="ref-item" id="otel-Baggage-insert" data-of="otel.Baggage"><a class="ref-name" href="#otel-Baggage-insert">otel.Baggage.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L241" target="_blank" rel="noopener" title="otel.Baggage.insert on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.Baggage.insert(mut b: Baggage, key: str, value: str) fails { Error }
```

Inserts or updates `(key, value)` in `b` (enforcing valid token key and 180-entry cap).

<div class="ref-item" id="otel-Baggage-insert_with_properties" data-of="otel.Baggage"><a class="ref-name" href="#otel-Baggage-insert_with_properties">otel.Baggage.insert_with_properties</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L246" target="_blank" rel="noopener" title="otel.Baggage.insert_with_properties on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.Baggage.insert_with_properties(mut b: Baggage, key: str, value: str, move properties: Vec<BaggageProperty>) fails { Error }
```

Inserts or updates `(key, value, properties)` in `b`. Fails with `Error.InvalidBaggage` if `key` or any property key is not a valid HTTP token (`1*tchar`), or if any property value contains bytes outside W3C `baggage-octet` (unlike the entry `value`, which `push_header` percent-encodes).

<div class="ref-item" id="otel-Baggage-is_empty" data-of="otel.Baggage"><a class="ref-name" href="#otel-Baggage-is_empty">otel.Baggage.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L144" target="_blank" rel="noopener" title="otel.Baggage.is_empty on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.Baggage.is_empty(b: Baggage) -> bool
```

Whether `b` contains zero entries.

<div class="ref-item" id="otel-Baggage-len" data-of="otel.Baggage"><a class="ref-name" href="#otel-Baggage-len">otel.Baggage.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L138" target="_blank" rel="noopener" title="otel.Baggage.len on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.Baggage.len(b: Baggage) -> u64
```

Number of entries in `b`.

<div class="ref-item" id="otel-Baggage-push_header" data-of="otel.Baggage"><a class="ref-name" href="#otel-Baggage-push_header">otel.Baggage.push_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L477" target="_blank" rel="noopener" title="otel.Baggage.push_header on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.Baggage.push_header(b: Baggage, mut out: std.bytes.Bytes)
```

Appends the W3C `baggage` header value into `out` (skipping any entry with an invalid key or property syntax and stopping before exceeding 8192 bytes).

<div class="ref-item" id="otel-Baggage-to_header" data-of="otel.Baggage"><a class="ref-name" href="#otel-Baggage-to_header">otel.Baggage.to_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L509" target="_blank" rel="noopener" title="otel.Baggage.to_header on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.Baggage.to_header(b: Baggage) -> str
```

Formats `b` as a W3C `baggage` header value (empty string when empty).

</div>

<div class="ref-item" id="otel-Baggage-Parser"><a class="ref-name" href="#otel-Baggage-Parser">otel.Baggage.Parser</a><a class="ref-of" href="#of-otel-Baggage-Parser">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L311" target="_blank" rel="noopener" title="otel.Baggage.Parser on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub struct otel.Baggage.Parser
```

Stateful parser for one or more raw W3C `baggage` header values.
Tracks cumulative raw wire bytes (including implicit `,` separators between headers,
even when an earlier header is empty, plus OWS and empty, malformed, or
entry-cap-rejected segments) against `BAGGAGE_MAX_BYTES` without truncating mid-member.

<div class="ref-members" id="of-otel-Baggage-Parser">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-Baggage-Parser-feed" data-of="otel.Baggage.Parser"><a class="ref-name" href="#otel-Baggage-Parser-feed">otel.Baggage.Parser.feed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L331" target="_blank" rel="noopener" title="otel.Baggage.Parser.feed on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.Baggage.Parser.feed(mut p: Baggage.Parser, header: [u8])
```

Feeds one complete raw `baggage` header field value (not an arbitrary mid-token byte chunk)
and merges valid whole members into `p`, counting the implicit `,` separator after any
previously fed header. An empty `header` still records a header boundary and its separator.

<div class="ref-item" id="otel-Baggage-Parser-finish" data-of="otel.Baggage.Parser"><a class="ref-name" href="#otel-Baggage-Parser-finish">otel.Baggage.Parser.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L323" target="_blank" rel="noopener" title="otel.Baggage.Parser.finish on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.Baggage.Parser.finish(move p: Baggage.Parser) -> Baggage
```

Consumes `p` and returns the accumulated `Baggage`.

<div class="ref-item" id="otel-Baggage-Parser-new" data-of="otel.Baggage.Parser"><a class="ref-name" href="#otel-Baggage-Parser-new">otel.Baggage.Parser.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L318" target="_blank" rel="noopener" title="otel.Baggage.Parser.new on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.Baggage.Parser.new() -> Baggage.Parser
```

Creates an empty multi-header `Baggage.Parser`.

</div>

<div class="ref-item" id="otel-BaggageEntry"><a class="ref-name" href="#otel-BaggageEntry">otel.BaggageEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L118" target="_blank" rel="noopener" title="otel.BaggageEntry on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub struct otel.BaggageEntry { key: str, value: str, properties: std.Vec<BaggageProperty> }
```

One W3C Baggage list-member (`key=value[;prop...]`).

<div class="ref-item" id="otel-BaggageProperty"><a class="ref-name" href="#otel-BaggageProperty">otel.BaggageProperty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L111" target="_blank" rel="noopener" title="otel.BaggageProperty on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub struct otel.BaggageProperty { key: str, value: std.Option<str> }
```

Optional property attached to a W3C Baggage list-member (`key` or `key=value`).

<div class="ref-item" id="otel-BatchConfig"><a class="ref-name" href="#otel-BatchConfig">otel.BatchConfig</a><a class="ref-of" href="#of-otel-BatchConfig">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L426" target="_blank" rel="noopener" title="otel.BatchConfig on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub struct otel.BatchConfig { max_queue_size: u64, max_export_batch_size: u64, scheduled_delay_ms: u64 }
```

Bounded batching parameters matching OTel `BatchSpanProcessor` defaults.

<div class="ref-members" id="of-otel-BatchConfig">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-BatchConfig-default" data-of="otel.BatchConfig"><a class="ref-name" href="#otel-BatchConfig-default">otel.BatchConfig.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L434" target="_blank" rel="noopener" title="otel.BatchConfig.default on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.BatchConfig.default() -> BatchConfig
```

Default bounded batching configuration (2048 queue, 512 batch, 5000 ms delay).

</div>

<div class="ref-item" id="otel-BatchProcessor"><a class="ref-name" href="#otel-BatchProcessor">otel.BatchProcessor</a><a class="ref-of" href="#of-otel-BatchProcessor">15 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L452" target="_blank" rel="noopener" title="otel.BatchProcessor on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub struct otel.BatchProcessor { resource: Resource, config: BatchConfig, .. }
```

Bounded FIFO span batch processor (single-owner, zero lock overhead).
Drops incoming spans when the queue reaches `max_queue_size` (never blocks callers)
and ignores unsampled (`!context.span.is_sampled()`) spans per OTel SDK specification.

<div class="ref-members" id="of-otel-BatchProcessor">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-BatchProcessor-drain_all" data-of="otel.BatchProcessor"><a class="ref-name" href="#otel-BatchProcessor-drain_all">otel.BatchProcessor.drain_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L603" target="_blank" rel="noopener" title="otel.BatchProcessor.drain_all on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.BatchProcessor.drain_all(mut bp: BatchProcessor) -> Vec<SpanData>
```

Drains every span currently queued into a `Vec` in FIFO order.

<div class="ref-item" id="otel-BatchProcessor-end_span" data-of="otel.BatchProcessor"><a class="ref-name" href="#otel-BatchProcessor-end_span">otel.BatchProcessor.end_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L545" target="_blank" rel="noopener" title="otel.BatchProcessor.end_span on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.BatchProcessor.end_span(mut bp: BatchProcessor, move span: Span, end_time_unix_nano: u64) -> bool
```

Finishes `span` at `end_time_unix_nano` and enqueues it if recording and sampled.

<div class="ref-item" id="otel-BatchProcessor-is_empty" data-of="otel.BatchProcessor"><a class="ref-name" href="#otel-BatchProcessor-is_empty">otel.BatchProcessor.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L503" target="_blank" rel="noopener" title="otel.BatchProcessor.is_empty on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.BatchProcessor.is_empty(bp: BatchProcessor) -> bool
```

Whether the bounded queue holds zero spans.

<div class="ref-item" id="otel-BatchProcessor-is_shutdown" data-of="otel.BatchProcessor"><a class="ref-name" href="#otel-BatchProcessor-is_shutdown">otel.BatchProcessor.is_shutdown</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L509" target="_blank" rel="noopener" title="otel.BatchProcessor.is_shutdown on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.BatchProcessor.is_shutdown(bp: BatchProcessor) -> bool
```

Whether `shutdown` has been invoked.

<div class="ref-item" id="otel-BatchProcessor-len" data-of="otel.BatchProcessor"><a class="ref-name" href="#otel-BatchProcessor-len">otel.BatchProcessor.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L497" target="_blank" rel="noopener" title="otel.BatchProcessor.len on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.BatchProcessor.len(bp: BatchProcessor) -> u64
```

Number of spans currently buffered in the bounded queue.

<div class="ref-item" id="otel-BatchProcessor-new" data-of="otel.BatchProcessor"><a class="ref-name" href="#otel-BatchProcessor-new">otel.BatchProcessor.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L466" target="_blank" rel="noopener" title="otel.BatchProcessor.new on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.BatchProcessor.new(move resource: Resource, config: BatchConfig = BatchConfig.default()) -> BatchProcessor
```

Creates a bounded `BatchProcessor` for `resource` with `config`.

<div class="ref-item" id="otel-BatchProcessor-on_end" data-of="otel.BatchProcessor"><a class="ref-name" href="#otel-BatchProcessor-on_end">otel.BatchProcessor.on_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L530" target="_blank" rel="noopener" title="otel.BatchProcessor.on_end on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.BatchProcessor.on_end(mut bp: BatchProcessor, move span: SpanData) -> bool
```

Enqueues a completed sampled span into the bounded FIFO queue.
Returns `true` when enqueued; returns `false` (without incrementing `dropped`) for unsampled
spans, or returns `false` and increments `dropped` when the queue is full or shut down.

<div class="ref-item" id="otel-BatchProcessor-record_export_error" data-of="otel.BatchProcessor"><a class="ref-name" href="#otel-BatchProcessor-record_export_error">otel.BatchProcessor.record_export_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L628" target="_blank" rel="noopener" title="otel.BatchProcessor.record_export_error on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.BatchProcessor.record_export_error(mut bp: BatchProcessor, failed_spans: u64)
```

Records an export transport failure on `bp`, saturating `export_errors` and `dropped` at `std.u64.MAX`.

<div class="ref-item" id="otel-BatchProcessor-record_export_ok" data-of="otel.BatchProcessor"><a class="ref-name" href="#otel-BatchProcessor-record_export_ok">otel.BatchProcessor.record_export_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L620" target="_blank" rel="noopener" title="otel.BatchProcessor.record_export_ok on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.BatchProcessor.record_export_ok(mut bp: BatchProcessor, sent: u64, rejected: u64)
```

Records export outcome accounting on `bp`, clamping `rejected` to `sent` and saturating totals
at `std.u64.MAX` so `accepted + rejected == sent` per batch without overflowing even if a
collector over-reports `rejected_spans`.

<div class="ref-item" id="otel-BatchProcessor-should_flush" data-of="otel.BatchProcessor"><a class="ref-name" href="#otel-BatchProcessor-should_flush">otel.BatchProcessor.should_flush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L555" target="_blank" rel="noopener" title="otel.BatchProcessor.should_flush on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.BatchProcessor.should_flush(bp: BatchProcessor, now_ms: u64) -> bool
```

Whether the queue has reached `max_export_batch_size` or `scheduled_delay_ms` has elapsed
since the last flush with at least one buffered span.

<div class="ref-item" id="otel-BatchProcessor-shutdown" data-of="otel.BatchProcessor"><a class="ref-name" href="#otel-BatchProcessor-shutdown">otel.BatchProcessor.shutdown</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L612" target="_blank" rel="noopener" title="otel.BatchProcessor.shutdown on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.BatchProcessor.shutdown(mut bp: BatchProcessor) -> Vec<SpanData>
```

Marks `bp` shut down (rejecting subsequent `on_end` calls) and drains all remaining spans.

<div class="ref-item" id="otel-BatchProcessor-stats" data-of="otel.BatchProcessor"><a class="ref-name" href="#otel-BatchProcessor-stats">otel.BatchProcessor.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L515" target="_blank" rel="noopener" title="otel.BatchProcessor.stats on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.BatchProcessor.stats(bp: BatchProcessor) -> BatchStats
```

Current accounting snapshot.

<div class="ref-item" id="otel-BatchProcessor-take_batch" data-of="otel.BatchProcessor"><a class="ref-name" href="#otel-BatchProcessor-take_batch">otel.BatchProcessor.take_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L595" target="_blank" rel="noopener" title="otel.BatchProcessor.take_batch on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.BatchProcessor.take_batch(mut bp: BatchProcessor, now_ms: u64) -> Vec<SpanData>
```

Drains up to `max_export_batch_size` spans in FIFO order into a newly allocated `Vec`.

<div class="ref-item" id="otel-BatchProcessor-take_batch_into" data-of="otel.BatchProcessor"><a class="ref-name" href="#otel-BatchProcessor-take_batch_into">otel.BatchProcessor.take_batch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L590" target="_blank" rel="noopener" title="otel.BatchProcessor.take_batch_into on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.BatchProcessor.take_batch_into(mut bp: BatchProcessor, now_ms: u64, mut out: Vec<SpanData>) -> u64
```

Drains up to `max_export_batch_size` spans in FIFO order into `out` (appending to `out`)
and returns the number of spans drained.

<div class="ref-item" id="otel-BatchProcessor-take_batch_up_to_into" data-of="otel.BatchProcessor"><a class="ref-name" href="#otel-BatchProcessor-take_batch_up_to_into">otel.BatchProcessor.take_batch_up_to_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L564" target="_blank" rel="noopener" title="otel.BatchProcessor.take_batch_up_to_into on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.BatchProcessor.take_batch_up_to_into(mut bp: BatchProcessor, now_ms: u64, max_spans: u64, mut out: Vec<SpanData>) -> u64
```

Drains up to `min(max_spans, max_export_batch_size)` spans in FIFO order into `out`
(appending to `out`) and returns the number of spans drained.

</div>

<div class="ref-item" id="otel-BatchStats"><a class="ref-name" href="#otel-BatchStats">otel.BatchStats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L440" target="_blank" rel="noopener" title="otel.BatchStats on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub struct otel.BatchStats { enqueued: u64, dropped: u64, exported: u64, rejected: u64, export_errors: u64, queued: u64 }
```

Accounting snapshot reported by `BatchProcessor` and `SharedBatchProcessor`.

<div class="ref-item" id="otel-Event"><a class="ref-name" href="#otel-Event">otel.Event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L239" target="_blank" rel="noopener" title="otel.Event on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub struct otel.Event { name: str, time_unix_nano: u64, attributes: std.Vec<Attribute>, dropped_attributes_count: u32 }
```

Timed event recorded on a span.

<div class="ref-item" id="otel-ExportLogsRequest"><a class="ref-name" href="#otel-ExportLogsRequest">otel.ExportLogsRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/logs.blood#L112" target="_blank" rel="noopener" title="otel.ExportLogsRequest on GitHub">pkg/otel/logs.blood ↗</a></div>

```blood sig
pub struct otel.ExportLogsRequest { resource_logs: std.Vec<ResourceLogs> }
```

Top-level OTLP `ExportLogsServiceRequest`.

<div class="ref-item" id="otel-ExportLogsResponse"><a class="ref-name" href="#otel-ExportLogsResponse">otel.ExportLogsResponse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/logs.blood#L125" target="_blank" rel="noopener" title="otel.ExportLogsResponse on GitHub">pkg/otel/logs.blood ↗</a></div>

```blood sig
pub struct otel.ExportLogsResponse { partial_success: std.Option<LogsPartialSuccess> }
```

Top-level OTLP `ExportLogsServiceResponse`.

<div class="ref-item" id="otel-ExportMetricsRequest"><a class="ref-name" href="#otel-ExportMetricsRequest">otel.ExportMetricsRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood#L169" target="_blank" rel="noopener" title="otel.ExportMetricsRequest on GitHub">pkg/otel/metrics.blood ↗</a></div>

```blood sig
pub struct otel.ExportMetricsRequest { resource_metrics: std.Vec<ResourceMetrics> }
```

Top-level OTLP `ExportMetricsServiceRequest`.

<div class="ref-item" id="otel-ExportMetricsResponse"><a class="ref-name" href="#otel-ExportMetricsResponse">otel.ExportMetricsResponse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood#L182" target="_blank" rel="noopener" title="otel.ExportMetricsResponse on GitHub">pkg/otel/metrics.blood ↗</a></div>

```blood sig
pub struct otel.ExportMetricsResponse { partial_success: std.Option<MetricsPartialSuccess> }
```

Top-level OTLP `ExportMetricsServiceResponse`.

<div class="ref-item" id="otel-ExportTraceRequest"><a class="ref-name" href="#otel-ExportTraceRequest">otel.ExportTraceRequest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_proto.blood#L24" target="_blank" rel="noopener" title="otel.ExportTraceRequest on GitHub">pkg/otel/trace_proto.blood ↗</a></div>

```blood sig
pub struct otel.ExportTraceRequest { resource_spans: std.Vec<ResourceSpans> }
```

Top-level OTLP `ExportTraceServiceRequest`.

<div class="ref-item" id="otel-ExportTraceResponse"><a class="ref-name" href="#otel-ExportTraceResponse">otel.ExportTraceResponse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_proto.blood#L37" target="_blank" rel="noopener" title="otel.ExportTraceResponse on GitHub">pkg/otel/trace_proto.blood ↗</a></div>

```blood sig
pub struct otel.ExportTraceResponse { partial_success: std.Option<TracePartialSuccess> }
```

Top-level OTLP `ExportTraceServiceResponse`.

<div class="ref-item" id="otel-Gauge"><a class="ref-name" href="#otel-Gauge">otel.Gauge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood#L29" target="_blank" rel="noopener" title="otel.Gauge on GitHub">pkg/otel/metrics.blood ↗</a></div>

```blood sig
pub struct otel.Gauge { data_points: std.Vec<NumberDataPoint> }
```

OTLP `Gauge`: a collection of scalar data points.

<div class="ref-item" id="otel-grpc-Config"><a class="ref-name" href="#otel-grpc-Config">otel.grpc.Config</a><a class="ref-of" href="#of-otel-grpc-Config">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/grpc.blood#L18" target="_blank" rel="noopener" title="otel.grpc.Config on GitHub">pkg/otel/grpc/grpc.blood ↗</a></div>

```blood sig
pub struct otel.grpc.Config { compression: otel.Compression, headers: std.Vec<otel.Header>, timeout: std.Option<std.time.Duration> }
```

Settings for all three signals. Header values are redacted in `std.Show`.
A timeout of `.None` inherits the channel default.

<div class="ref-members" id="of-otel-grpc-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-grpc-Config-call_options" data-of="otel.grpc.Config"><a class="ref-name" href="#otel-grpc-Config-call_options">otel.grpc.Config.call_options</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/grpc.blood#L48" target="_blank" rel="noopener" title="otel.grpc.Config.call_options on GitHub">pkg/otel/grpc/grpc.blood ↗</a></div>

```blood sig
pub fn otel.grpc.Config.call_options(config: Config) -> grpc.CallOptions fails { otel.Error }
```

ASCII-lowercases each key once and appends `user-agent` set to `otel.USER_AGENT` when no caller
header supplies one. `grpc.Metadata.append` accepts only text metadata and rejects `-bin` keys,
reserved names and invalid values. Timeouts must be positive or `.None`.

<div class="ref-item" id="otel-grpc-Config-from_env" data-of="otel.grpc.Config"><a class="ref-name" href="#otel-grpc-Config-from_env">otel.grpc.Config.from_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/grpc.blood#L28" target="_blank" rel="noopener" title="otel.grpc.Config.from_env on GitHub">pkg/otel/grpc/grpc.blood ↗</a></div>

```blood sig
pub fn otel.grpc.Config.from_env() -> Config needs { std.sys.Env } fails { otel.Error }
```

Reads generic `OTEL_EXPORTER_OTLP_{PROTOCOL,COMPRESSION,HEADERS,TIMEOUT}` settings.
The channel owns the endpoint. Non-UTF-8 values fail with `otel.Error.InvalidConfig`.
Header syntax is checked here; `call_options` applies the gRPC metadata rules to both
environment and literal headers.

</div>

<div class="ref-item" id="otel-grpc-Exporter"><a class="ref-name" href="#otel-grpc-Exporter">otel.grpc.Exporter</a><a class="ref-of" href="#of-otel-grpc-Exporter">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/grpc.blood#L82" target="_blank" rel="noopener" title="otel.grpc.Exporter on GitHub">pkg/otel/grpc/grpc.blood ↗</a></div>

```blood sig
pub struct otel.grpc.Exporter
```

Calls on a channel are sequential. Empty inputs are no-ops; non-empty inputs get one
attempt. Collector partial success is returned to the caller, never retried.

<div class="ref-members" id="of-otel-grpc-Exporter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-grpc-Exporter-export_logs" data-of="otel.grpc.Exporter"><a class="ref-name" href="#otel-grpc-Exporter-export_logs">otel.grpc.Exporter.export_logs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/grpc.blood#L137" target="_blank" rel="noopener" title="otel.grpc.Exporter.export_logs on GitHub">pkg/otel/grpc/grpc.blood ↗</a></div>

```blood sig
pub fn otel.grpc.Exporter.export_logs(exporter: Exporter, mut channel: grpc.Channel, request: otel.ExportLogsRequest) -> otel.ExportLogsResponse needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { otel.Error, grpc.Status }
```

Encodes and exports one logs request as `LogsService/Export`.

<div class="ref-item" id="otel-grpc-Exporter-export_metrics" data-of="otel.grpc.Exporter"><a class="ref-name" href="#otel-grpc-Exporter-export_metrics">otel.grpc.Exporter.export_metrics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/grpc.blood#L122" target="_blank" rel="noopener" title="otel.grpc.Exporter.export_metrics on GitHub">pkg/otel/grpc/grpc.blood ↗</a></div>

```blood sig
pub fn otel.grpc.Exporter.export_metrics(exporter: Exporter, mut channel: grpc.Channel, request: otel.ExportMetricsRequest) -> otel.ExportMetricsResponse needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { otel.Error, grpc.Status }
```

Validates, encodes, and exports one metrics request as `MetricsService/Export`.

<div class="ref-item" id="otel-grpc-Exporter-export_spans" data-of="otel.grpc.Exporter"><a class="ref-name" href="#otel-grpc-Exporter-export_spans">otel.grpc.Exporter.export_spans</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/grpc.blood#L106" target="_blank" rel="noopener" title="otel.grpc.Exporter.export_spans on GitHub">pkg/otel/grpc/grpc.blood ↗</a></div>

```blood sig
pub fn otel.grpc.Exporter.export_spans(exporter: Exporter, mut channel: grpc.Channel, resource: otel.Resource, spans: [otel.SpanData]) -> otel.ExportTraceResponse needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { otel.Error, grpc.Status }
```

Encodes and exports spans as `TraceService/Export`, matching the HTTP API.

<div class="ref-item" id="otel-grpc-Exporter-export_traces" data-of="otel.grpc.Exporter"><a class="ref-name" href="#otel-grpc-Exporter-export_traces">otel.grpc.Exporter.export_traces</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/grpc.blood#L91" target="_blank" rel="noopener" title="otel.grpc.Exporter.export_traces on GitHub">pkg/otel/grpc/grpc.blood ↗</a></div>

```blood sig
pub fn otel.grpc.Exporter.export_traces(exporter: Exporter, mut channel: grpc.Channel, request: otel.ExportTraceRequest) -> otel.ExportTraceResponse needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { otel.Error, grpc.Status }
```

Encodes and exports one trace request as `TraceService/Export`, matching the HTTP API.

<div class="ref-item" id="otel-grpc-Exporter-new" data-of="otel.grpc.Exporter"><a class="ref-name" href="#otel-grpc-Exporter-new">otel.grpc.Exporter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/grpc.blood#L86" target="_blank" rel="noopener" title="otel.grpc.Exporter.new on GitHub">pkg/otel/grpc/grpc.blood ↗</a></div>

```blood sig
pub fn otel.grpc.Exporter.new(move config: Config = Config {}) -> Exporter
```

</div>

<div class="ref-item" id="otel-Header"><a class="ref-name" href="#otel-Header">otel.Header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/config.blood#L30" target="_blank" rel="noopener" title="otel.Header on GitHub">pkg/otel/config.blood ↗</a></div>

```blood sig
pub struct otel.Header { name: str, value: std.Redacted<str> }
```

One OTLP metadata/header pair whose `value` is hidden from `std.Show` as `<REDACTED>`.

<div class="ref-item" id="otel-Histogram"><a class="ref-name" href="#otel-Histogram">otel.Histogram</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood#L127" target="_blank" rel="noopener" title="otel.Histogram on GitHub">pkg/otel/metrics.blood ↗</a></div>

```blood sig
pub struct otel.Histogram { data_points: std.Vec<HistogramDataPoint>, aggregation_temporality: AggregationTemporality }
```

OTLP explicit-bounds `Histogram`.
`aggregation_temporality` defaults to `.Unspecified`, which `encode_export_metrics_request`
rejects with `Error.Encode`; set `.Delta` or `.Cumulative` before encoding.

<div class="ref-item" id="otel-HistogramDataPoint"><a class="ref-name" href="#otel-HistogramDataPoint">otel.HistogramDataPoint</a><a class="ref-of" href="#of-otel-HistogramDataPoint">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood#L66" target="_blank" rel="noopener" title="otel.HistogramDataPoint on GitHub">pkg/otel/metrics.blood ↗</a></div>

```blood sig
pub struct otel.HistogramDataPoint { start_time_unix_nano: u64, time_unix_nano: u64, count: u64, sum: std.Option<f64>, bucket_counts: std.Vec<u64>, explicit_bounds: std.Vec<f64>, attributes: std.Vec<Attribute>, flags: u32, min: std.Option<f64>, max: std.Option<f64> }
```

An observation with non-zero `time_unix_nano`. Optional `sum`, `min`, and `max` retain explicit
zeros. For a zero count the sum must be absent or zero. Extrema must be ordered and not NaN.
Omit both arrays for no distribution; otherwise bounds must be finite and strictly increasing
and the bucket counts must sum to `count` without overflow.

<div class="ref-members" id="of-otel-HistogramDataPoint">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-HistogramDataPoint-from_cumulative" data-of="otel.HistogramDataPoint"><a class="ref-name" href="#otel-HistogramDataPoint-from_cumulative">otel.HistogramDataPoint.from_cumulative</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood#L89" target="_blank" rel="noopener" title="otel.HistogramDataPoint.from_cumulative on GitHub">pkg/otel/metrics.blood ↗</a></div>

```blood sig
pub fn otel.HistogramDataPoint.from_cumulative(bounds: [f64], cumulative_counts: [u64], count: u64, time_unix_nano: u64, sum: Option<f64> = .None) -> HistogramDataPoint fails { Error }
```

Builds a validated `HistogramDataPoint` from finite `bounds`, monotonically non-decreasing
`cumulative_counts` (one per bound, excluding `+Inf`), and total observation `count`.

Adjacent cumulative counts are differenced into per-interval `bucket_counts` with a trailing
`count - last` overflow bucket (so empty `bounds` and `cumulative_counts` yield `[count]`).
Fails with `Error.Encode` on mismatched lengths, decreasing counts, a final cumulative count
above `count`, non-finite or non-increasing bounds, zero `time_unix_nano`, or a non-zero or
NaN `sum` when `count == 0`. Set optional `start_time_unix_nano`, `attributes`, `flags`,
`min`, or `max` on the returned point (and wrap it in a `Histogram` with
`aggregation_temporality: .Cumulative`).

</div>

<div class="ref-item" id="otel-http-Config"><a class="ref-name" href="#otel-http-Config">otel.http.Config</a><a class="ref-of" href="#of-otel-http-Config">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/config.blood#L64" target="_blank" rel="noopener" title="otel.http.Config on GitHub">pkg/otel/http/config.blood ↗</a></div>

```blood sig
pub struct otel.http.Config { endpoint: otel.http.Config.Endpoint, protocol: Protocol, compression: otel.Compression, headers: std.Vec<otel.Header>, timeout: std.time.Duration, max_retries: u32, initial_backoff: std.time.Duration, max_backoff: std.time.Duration, jitter: bool, max_response_bytes: u64 }
```

Single-signal OTLP/HTTP transport configuration for `Exporter` and each signal of
`LogSink.Config` (`logs` and `traces`).
`timeout` is the total per-export deadline across all attempts and retry backoff sleeps.
When `jitter` is `true`, exponential backoff delays use full jitter (`[0, delay]`);
server-supplied `Retry-After` delays are never shortened by jitter (only capped at
`max_backoff` and checked against the remaining deadline).
Header values use `std.Redacted<str>`, so `Show` redacts them safely and `Eq` is omitted.
Construct defaults with `Config {}`.

<div class="ref-members" id="of-otel-http-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-http-Config-client_fetch_config" data-of="otel.http.Config"><a class="ref-name" href="#otel-http-Config-client_fetch_config">otel.http.Config.client_fetch_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/config.blood#L313" target="_blank" rel="noopener" title="otel.http.Config.client_fetch_config on GitHub">pkg/otel/http/config.blood ↗</a></div>

```blood sig
pub fn otel.http.Config.client_fetch_config(config: Config) -> http.ClientFetchConfig
```

Returns an `http.ClientFetchConfig` for `config.endpoint`. Only the cleartext IPv4 loopback
literal `127.0.0.1` (with a valid non-zero port when given, without userinfo, query, or
fragment, and valid under `http.parse_url`) opts into HTTP and private addresses; every other
endpoint keeps the fail-closed default policy because `http`'s live transports currently reject
IPv6 addresses (`[::1]` included).

The returned `ClientFetchConfig` widens `allow_http` / `allow_private_ips` **scope-wide** for
that `ClientFetch` layer rather than acting as a per-host allowlist, so keep it dedicated to
OTLP or shadow it with `http.Client.Live` inside `body` for outbound application calls.
For `LogSink`, use `LogSink.Config.client_fetch_config` so both signals are checked together.

<div class="ref-item" id="otel-http-Config-from_env" data-of="otel.http.Config"><a class="ref-name" href="#otel-http-Config-from_env">otel.http.Config.from_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/config.blood#L210" target="_blank" rel="noopener" title="otel.http.Config.from_env on GitHub">pkg/otel/http/config.blood ↗</a></div>

```blood sig
pub fn otel.http.Config.from_env(signal: Signal = .Traces) -> Config needs { std.sys.Env } fails { otel.Error, Error }
```

Loads and validates a single-signal `Config` from standard OpenTelemetry environment variables
for `signal` (`OTEL_EXPORTER_OTLP_TRACES_*`, `OTEL_EXPORTER_OTLP_METRICS_*`, or
`OTEL_EXPORTER_OTLP_LOGS_*`), falling back to generic `OTEL_EXPORTER_OTLP_*` for `ENDPOINT`,
`PROTOCOL`, `COMPRESSION`, `HEADERS`, and `TIMEOUT`. Never reads another signal's variables,
and skips `OTEL_EXPORTER_OTLP_ENDPOINT` when the signal-specific `ENDPOINT` is set (stored as
`.Exact`; generic is stored as `.Base` with trailing slashes stripped).

Values are trimmed of ASCII space and tab (OWS) only; OWS-only values count as unset.
Non-UTF-8 values and unknown protocol strings fail with `otel.Error.InvalidConfig`; `http/json` on `.Metrics` or `.Logs`
fails eagerly with `Error.UnsupportedProtocol`. Calls `Config.validate` before returning.

<div class="ref-item" id="otel-http-Config-url" data-of="otel.http.Config"><a class="ref-name" href="#otel-http-Config-url">otel.http.Config.url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/config.blood#L272" target="_blank" rel="noopener" title="otel.http.Config.url on GitHub">pkg/otel/http/config.blood ↗</a></div>

```blood sig
pub fn otel.http.Config.url(config: Config, signal: Signal) -> str
```

Resolves `config.endpoint` to the target URL for `signal` (`.Exact` verbatim; `.Base` via
`traces_url`, `metrics_url`, or `logs_url`).

<div class="ref-item" id="otel-http-Config-validate" data-of="otel.http.Config"><a class="ref-name" href="#otel-http-Config-validate">otel.http.Config.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/config.blood#L224" target="_blank" rel="noopener" title="otel.http.Config.validate on GitHub">pkg/otel/http/config.blood ↗</a></div>

```blood sig
pub fn otel.http.Config.validate(config: Config) fails { Error }
```

Validates `config.endpoint`, durations, and all configured header names and values via
`http.is_valid_request_header` (rejecting writer-owned framing headers `Host`,
`Content-Length`, `Transfer-Encoding`, and invalid `Connection` token lists, while still
syntax-checking caller-supplied `Content-Type` and `Content-Encoding` before the transport
replaces them) without cloning or leaking header values, userinfo, query strings, or fragments.
Signal-specific `Protocol.Json` rejection for `.Metrics` and `.Logs` is enforced by
`Config.from_env`, `LogSink.Config.validate`, and `Exporter.export_{metrics,logs}`.

</div>

<div class="ref-item" id="otel-http-Exporter"><a class="ref-name" href="#otel-http-Exporter">otel.http.Exporter</a><a class="ref-of" href="#of-otel-http-Exporter">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/exporter.blood#L414" target="_blank" rel="noopener" title="otel.http.Exporter on GitHub">pkg/otel/http/exporter.blood ↗</a></div>

```blood sig
pub struct otel.http.Exporter
```

Stateful OTLP/HTTP exporter for traces, metrics, and logs with reusable trace-encoding, gzip,
DEFLATE scratch, and batch-drain buffers.

<div class="ref-members" id="of-otel-http-Exporter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-http-Exporter-export_logs" data-of="otel.http.Exporter"><a class="ref-name" href="#otel-http-Exporter-export_logs">otel.http.Exporter.export_logs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/exporter.blood#L548" target="_blank" rel="noopener" title="otel.http.Exporter.export_logs on GitHub">pkg/otel/http/exporter.blood ↗</a></div>

```blood sig
pub fn otel.http.Exporter.export_logs(mut exp: Exporter, req: otel.ExportLogsRequest) -> otel.ExportLogsResponse needs { http.Client, std.sys.Clock } fails { otel.Error, Error }
```

Encodes and exports `req` over OTLP/HTTP (`.Protobuf` only; `.Json` fails with
`Error.UnsupportedProtocol`). Returns immediately without sending or validating when
`req.resource_logs` is empty.

<div class="ref-item" id="otel-http-Exporter-export_metrics" data-of="otel.http.Exporter"><a class="ref-name" href="#otel-http-Exporter-export_metrics">otel.http.Exporter.export_metrics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/exporter.blood#L523" target="_blank" rel="noopener" title="otel.http.Exporter.export_metrics on GitHub">pkg/otel/http/exporter.blood ↗</a></div>

```blood sig
pub fn otel.http.Exporter.export_metrics(mut exp: Exporter, req: otel.ExportMetricsRequest) -> otel.ExportMetricsResponse needs { http.Client, std.sys.Clock } fails { otel.Error, Error }
```

Validates, encodes, and exports `req` over OTLP/HTTP (`.Protobuf` only; `.Json` fails with
`Error.UnsupportedProtocol`). Returns immediately without sending or validating when
`req.resource_metrics` is empty.

<div class="ref-item" id="otel-http-Exporter-export_spans" data-of="otel.http.Exporter"><a class="ref-name" href="#otel-http-Exporter-export_spans">otel.http.Exporter.export_spans</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/exporter.blood#L503" target="_blank" rel="noopener" title="otel.http.Exporter.export_spans on GitHub">pkg/otel/http/exporter.blood ↗</a></div>

```blood sig
pub fn otel.http.Exporter.export_spans(mut exp: Exporter, resource: otel.Resource, spans: [otel.SpanData]) -> otel.ExportTraceResponse needs { http.Client, std.sys.Clock } fails { otel.Error, Error }
```

Encodes and exports `(resource, spans)` over OTLP/HTTP without cloning `SpanData`.
Returns immediately without sending or validating when `spans` is empty.

<div class="ref-item" id="otel-http-Exporter-export_traces" data-of="otel.http.Exporter"><a class="ref-name" href="#otel-http-Exporter-export_traces">otel.http.Exporter.export_traces</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/exporter.blood#L485" target="_blank" rel="noopener" title="otel.http.Exporter.export_traces on GitHub">pkg/otel/http/exporter.blood ↗</a></div>

```blood sig
pub fn otel.http.Exporter.export_traces(mut exp: Exporter, req: otel.ExportTraceRequest) -> otel.ExportTraceResponse needs { http.Client, std.sys.Clock } fails { otel.Error, Error }
```

Encodes and exports `req` over OTLP/HTTP. Returns immediately without sending or validating
when `req.resource_spans` is empty.

<div class="ref-item" id="otel-http-Exporter-flush_all" data-of="otel.http.Exporter"><a class="ref-name" href="#otel-http-Exporter-flush_all">otel.http.Exporter.flush_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/exporter.blood#L607" target="_blank" rel="noopener" title="otel.http.Exporter.flush_all on GitHub">pkg/otel/http/exporter.blood ↗</a></div>

```blood sig
pub fn otel.http.Exporter.flush_all(mut exp: Exporter, mut batch: otel.BatchProcessor) -> otel.BatchStats needs { http.Client, std.sys.Clock } fails { otel.Error, Error }
```

Drains and exports all currently queued batches from `batch` until empty, stopping early if a
batch drains zero spans (for example when `batch.config.max_export_batch_size == 0`).

<div class="ref-item" id="otel-http-Exporter-flush_batch" data-of="otel.http.Exporter"><a class="ref-name" href="#otel-http-Exporter-flush_batch">otel.http.Exporter.flush_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/exporter.blood#L573" target="_blank" rel="noopener" title="otel.http.Exporter.flush_batch on GitHub">pkg/otel/http/exporter.blood ↗</a></div>

```blood sig
pub fn otel.http.Exporter.flush_batch(mut exp: Exporter, mut batch: otel.BatchProcessor) -> otel.ExportTraceResponse needs { http.Client, std.sys.Clock } fails { otel.Error, Error }
```

Drains one batch from `batch` using `exp`'s reusable batch buffer, exports it, and updates
`batch`'s accounting. Returns immediately without validating when nothing can be drained, and
validates `exp`'s config before draining so invalid configs leave queued spans intact.

<div class="ref-item" id="otel-http-Exporter-flush_shared_all" data-of="otel.http.Exporter"><a class="ref-name" href="#otel-http-Exporter-flush_shared_all">otel.http.Exporter.flush_shared_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/exporter.blood#L680" target="_blank" rel="noopener" title="otel.http.Exporter.flush_shared_all on GitHub">pkg/otel/http/exporter.blood ↗</a></div>

```blood sig
pub fn otel.http.Exporter.flush_shared_all(mut exp: Exporter, shared: otel.SharedBatchProcessor) -> otel.BatchStats needs { http.Client, std.sys.Clock } fails { otel.Error, Error }
```

Drains and exports at most the count of spans pending in `shared` at entry (`shared.len()`),
in FIFO batches of up to `max_export_batch_size` spans.

This is a count cap rather than a per-span identity snapshot, preventing sustained concurrent
producers from starving `flush_shared_all`. With a single drainer, spans enqueued after entry
remain buffered for later flushes; with multiple concurrent drainers, other drainers may
dequeue earlier spans while producers refill the queue before the next batch, so this call
can consume newer arrivals up to the entry count cap. Returns immediately with zero export
calls when `shared` is empty at entry, and stops early if the queue empties mid-flush.

<div class="ref-item" id="otel-http-Exporter-flush_shared_batch" data-of="otel.http.Exporter"><a class="ref-name" href="#otel-http-Exporter-flush_shared_batch">otel.http.Exporter.flush_shared_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/exporter.blood#L663" target="_blank" rel="noopener" title="otel.http.Exporter.flush_shared_batch on GitHub">pkg/otel/http/exporter.blood ↗</a></div>

```blood sig
pub fn otel.http.Exporter.flush_shared_batch(mut exp: Exporter, shared: otel.SharedBatchProcessor) -> otel.ExportTraceResponse needs { http.Client, std.sys.Clock } fails { otel.Error, Error }
```

Drains one batch from `shared` (releasing the mutex before network I/O), exports it via
`exp`'s reusable batch buffer, and records outcome accounting on `shared`. Returns immediately
without validating when `shared` is empty, and validates `exp`'s config before draining.

<div class="ref-item" id="otel-http-Exporter-new" data-of="otel.http.Exporter"><a class="ref-name" href="#otel-http-Exporter-new">otel.http.Exporter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/exporter.blood#L425" target="_blank" rel="noopener" title="otel.http.Exporter.new on GitHub">pkg/otel/http/exporter.blood ↗</a></div>

```blood sig
pub fn otel.http.Exporter.new(move config: Config = Config {}) -> Exporter
```

Creates a new `Exporter` from `config`. `config.validate()` runs once on the first
non-empty export.

</div>

<div class="ref-item" id="otel-http-LogSink-Config"><a class="ref-name" href="#otel-http-LogSink-Config">otel.http.LogSink.Config</a><a class="ref-of" href="#of-otel-http-LogSink-Config">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L11" target="_blank" rel="noopener" title="otel.http.LogSink.Config on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub struct otel.http.LogSink.Config { resource: otel.Resource, min_level: std.log.Level, batch_size: u64, flush_interval: std.time.Duration, shutdown_timeout: std.time.Duration, logs: otel.http.Config, traces: otel.http.Config }
```

Configuration for `LogSink`, `drain_once`, `run_worker`, and `with_worker`.
`logs` and `traces` carry independent transport configs (both default to
`.Base("http://127.0.0.1:4318")`, resolving to `/v1/logs` and `/v1/traces`).
`logs.protocol` must be `.Protobuf` (`.Json` is rejected with `Error.UnsupportedProtocol`);
`traces.protocol` accepts both `.Protobuf` and `.Json`. Each retry backoff sleep is capped
at 30 s and sliced into 50 ms steps to observe shutdown promptly.

- `resource: otel.Resource`: Exported resource merged over `otel.Resource.standard()` via `otel.Resource.merge` (so the default `otel.Resource {}` exports `service.name = "unknown_service"` plus `telemetry.sdk.*`, and `schema_url` and `dropped_attributes_count` are preserved). An explicit empty `service.name` in `resource` wins as `""` instead of falling back to `"unknown_service"`.
- `min_level: std.log.Level`: Passed by callers to `LogSink(queue, config.min_level)`; workers do not re-filter.

<div class="ref-members" id="of-otel-http-LogSink-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-http-LogSink-Config-client_fetch_config" data-of="otel.http.LogSink.Config"><a class="ref-name" href="#otel-http-LogSink-Config-client_fetch_config">otel.http.LogSink.Config.client_fetch_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L62" target="_blank" rel="noopener" title="otel.http.LogSink.Config.client_fetch_config on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub fn otel.http.LogSink.Config.client_fetch_config(config: LogSink.Config) -> http.ClientFetchConfig
```

Returns an `http.ClientFetchConfig` enabling cleartext HTTP and private IPs only when **both**
`config.logs.endpoint` and `config.traces.endpoint` are the cleartext IPv4 loopback literal
`127.0.0.1` (see `Config.client_fetch_config`). Fails closed to the default policy on mixed
loopback and remote destinations. Widens `allow_http` / `allow_private_ips` **scope-wide**
for that `ClientFetch` layer, so keep it dedicated to OTLP or shadow it with
`http.Client.Live` inside `body` for outbound application calls.

<div class="ref-item" id="otel-http-LogSink-Config-from_env" data-of="otel.http.LogSink.Config"><a class="ref-name" href="#otel-http-LogSink-Config-from_env">otel.http.LogSink.Config.from_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L33" target="_blank" rel="noopener" title="otel.http.LogSink.Config.from_env on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub fn otel.http.LogSink.Config.from_env() -> LogSink.Config needs { std.sys.Env } fails { otel.Error, Error }
```

Loads and validates `LogSink.Config` from standard OpenTelemetry environment variables.
`resource` is loaded via `otel.resource_from_env()` (`OTEL_SERVICE_NAME` and
`OTEL_RESOURCE_ATTRIBUTES` merged over `otel.Resource.standard()`, defaulting `service.name`
to `"unknown_service"`). `logs` reads `OTEL_EXPORTER_OTLP_LOGS_*` falling back to
`OTEL_EXPORTER_OTLP_*` (never `TRACES_*`), and `traces` reads `OTEL_EXPORTER_OTLP_TRACES_*`
falling back to `OTEL_EXPORTER_OTLP_*` (never `LOGS_*`).

<div class="ref-item" id="otel-http-LogSink-Config-validate" data-of="otel.http.LogSink.Config"><a class="ref-name" href="#otel-http-LogSink-Config-validate">otel.http.LogSink.Config.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L47" target="_blank" rel="noopener" title="otel.http.LogSink.Config.validate on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub fn otel.http.LogSink.Config.validate(config: LogSink.Config) fails { Error }
```

Validates `batch_size`, sink durations, protobuf-only `logs.protocol`, and both
`config.logs` and `config.traces`.

</div>

<div class="ref-item" id="otel-http-Queue"><a class="ref-name" href="#otel-http-Queue">otel.http.Queue</a><a class="ref-of" href="#of-otel-http-Queue">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L101" target="_blank" rel="noopener" title="otel.http.Queue on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub struct otel.http.Queue
```

Shared bounded export queue handle (structurally linear via `Channel` and `Shared`;
consume with `close`).

<div class="ref-members" id="of-otel-http-Queue">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-http-Queue-capacity" data-of="otel.http.Queue"><a class="ref-name" href="#otel-http-Queue-capacity">otel.http.Queue.capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L118" target="_blank" rel="noopener" title="otel.http.Queue.capacity on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub fn otel.http.Queue.capacity(q: Queue) -> u64
```

Configured queue capacity.

<div class="ref-item" id="otel-http-Queue-close" data-of="otel.http.Queue"><a class="ref-name" href="#otel-http-Queue-close">otel.http.Queue.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L153" target="_blank" rel="noopener" title="otel.http.Queue.close on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub fn otel.http.Queue.close(move q: Queue)
```

Closes and releases the queue, draining its linear channel payload.

<div class="ref-item" id="otel-http-Queue-dropped" data-of="otel.http.Queue"><a class="ref-name" href="#otel-http-Queue-dropped">otel.http.Queue.dropped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L127" target="_blank" rel="noopener" title="otel.http.Queue.dropped on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub fn otel.http.Queue.dropped(q: Queue) -> u64
```

Records dropped at enqueue because the queue was full or closed.

<div class="ref-item" id="otel-http-Queue-failed" data-of="otel.http.Queue"><a class="ref-name" href="#otel-http-Queue-failed">otel.http.Queue.failed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L133" target="_blank" rel="noopener" title="otel.http.Queue.failed on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub fn otel.http.Queue.failed(q: Queue) -> u64
```

Records whose HTTP export failed after retries, on partial rejection, or past the shutdown
deadline.

<div class="ref-item" id="otel-http-Queue-is_closed" data-of="otel.http.Queue"><a class="ref-name" href="#otel-http-Queue-is_closed">otel.http.Queue.is_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L124" target="_blank" rel="noopener" title="otel.http.Queue.is_closed on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub fn otel.http.Queue.is_closed(q: Queue) -> bool
```

Whether the queue is closed to new enqueues.

<div class="ref-item" id="otel-http-Queue-last_error" data-of="otel.http.Queue"><a class="ref-name" href="#otel-http-Queue-last_error">otel.http.Queue.last_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L138" target="_blank" rel="noopener" title="otel.http.Queue.last_error on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub fn otel.http.Queue.last_error(q: Queue) -> Option<str>
```

Last concise export failure message, or `.None`. Never contains header values or URLs.

<div class="ref-item" id="otel-http-Queue-len" data-of="otel.http.Queue"><a class="ref-name" href="#otel-http-Queue-len">otel.http.Queue.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L121" target="_blank" rel="noopener" title="otel.http.Queue.len on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub fn otel.http.Queue.len(q: Queue) -> u64
```

Number of items currently queued.

<div class="ref-item" id="otel-http-Queue-new" data-of="otel.http.Queue"><a class="ref-name" href="#otel-http-Queue-new">otel.http.Queue.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L108" target="_blank" rel="noopener" title="otel.http.Queue.new on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub fn otel.http.Queue.new(capacity: u64 = 4096) -> Queue fails { Error }
```

Creates a bounded queue. Fails with `Error.InvalidQueueCapacity` when `capacity == 0`.

<div class="ref-item" id="otel-http-Queue-shutdown" data-of="otel.http.Queue"><a class="ref-name" href="#otel-http-Queue-shutdown">otel.http.Queue.shutdown</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L148" target="_blank" rel="noopener" title="otel.http.Queue.shutdown on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub fn otel.http.Queue.shutdown(q: Queue)
```

Closes the queue without consuming the handle so callers can still inspect counters.

</div>

<div class="ref-item" id="otel-IdGenerator"><a class="ref-name" href="#otel-IdGenerator">otel.IdGenerator</a><a class="ref-of" href="#of-otel-IdGenerator">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L309" target="_blank" rel="noopener" title="otel.IdGenerator on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub struct otel.IdGenerator
```

Fast SplitMix64-based generator for non-zero `std.log.TraceId` and `std.log.SpanId` values.
Seed once from `std.sys.Random` (`IdGenerator.from_random`) for production use or pass an
explicit seed (`IdGenerator.seeded`) for deterministic tests and benchmarks.

<div class="ref-members" id="of-otel-IdGenerator">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-IdGenerator-from_random" data-of="otel.IdGenerator"><a class="ref-name" href="#otel-IdGenerator-from_random">otel.IdGenerator.from_random</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L322" target="_blank" rel="noopener" title="otel.IdGenerator.from_random on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub fn otel.IdGenerator.from_random() -> IdGenerator needs { std.sys.Random } fails { std.os.Errno }
```

Production `IdGenerator` seeded from 8 bytes of OS entropy via `std.sys.Random`.
Fails with `std.os.Errno { code: std.os.EIO }` if `std.sys.Random.bytes` does not return
exactly 8 bytes.

<div class="ref-item" id="otel-IdGenerator-next_span_id" data-of="otel.IdGenerator"><a class="ref-name" href="#otel-IdGenerator-next_span_id">otel.IdGenerator.next_span_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L342" target="_blank" rel="noopener" title="otel.IdGenerator.next_span_id on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub fn otel.IdGenerator.next_span_id(mut g: IdGenerator) -> std.log.SpanId
```

Draws a non-zero 64-bit `std.log.SpanId`.
SplitMix64 yields zero once per `2^64` draws, so this skips at most one draw.

<div class="ref-item" id="otel-IdGenerator-next_trace_id" data-of="otel.IdGenerator"><a class="ref-name" href="#otel-IdGenerator-next_trace_id">otel.IdGenerator.next_trace_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L331" target="_blank" rel="noopener" title="otel.IdGenerator.next_trace_id on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub fn otel.IdGenerator.next_trace_id(mut g: IdGenerator) -> std.log.TraceId
```

Draws a non-zero 128-bit `std.log.TraceId`.
SplitMix64 is a full-period bijection on `u64`, so two consecutive draws are never both zero.

<div class="ref-item" id="otel-IdGenerator-seeded" data-of="otel.IdGenerator"><a class="ref-name" href="#otel-IdGenerator-seeded">otel.IdGenerator.seeded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L315" target="_blank" rel="noopener" title="otel.IdGenerator.seeded on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub fn otel.IdGenerator.seeded(seed: u64) -> IdGenerator
```

Deterministic `IdGenerator` initialized from `seed`.

</div>

<div class="ref-item" id="otel-Link"><a class="ref-name" href="#otel-Link">otel.Link</a><a class="ref-of" href="#of-otel-Link">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L248" target="_blank" rel="noopener" title="otel.Link on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub struct otel.Link { context: TraceContext, attributes: std.Vec<Attribute>, dropped_attributes_count: u32, locality_known: bool }
```

Link from a span to another causal `TraceContext`.

- `locality_known: bool`: Whether `context.span.is_remote` records a known locality. When `false`, `Link.locality` returns `.Unknown` and `Link.otlp_flags` leaves bits 8 and 9 clear, ignoring `context.span.is_remote`.

<div class="ref-members" id="of-otel-Link">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-Link-locality" data-of="otel.Link"><a class="ref-name" href="#otel-Link-locality">otel.Link.locality</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L260" target="_blank" rel="noopener" title="otel.Link.locality on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Link.locality(l: Link) -> Locality
```

Three-state locality of `l`, returning `.Unknown` when `l.locality_known` is `false`.

<div class="ref-item" id="otel-Link-otlp_flags" data-of="otel.Link"><a class="ref-name" href="#otel-Link-otlp_flags">otel.Link.otlp_flags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L267" target="_blank" rel="noopener" title="otel.Link.otlp_flags on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Link.otlp_flags(l: Link) -> u32
```

Encodes the OTLP `Link.flags` 32-bit word for `l`, omitting `HAS_IS_REMOTE` and
`IS_REMOTE` when `l.locality_known` is `false` (ignoring `context.span.is_remote`).

</div>

<div class="ref-item" id="otel-LogRecord"><a class="ref-name" href="#otel-LogRecord">otel.LogRecord</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/logs.blood#L80" target="_blank" rel="noopener" title="otel.LogRecord on GitHub">pkg/otel/logs.blood ↗</a></div>

```blood sig
pub struct otel.LogRecord { time_unix_nano: u64, severity_number: SeverityNumber, severity_text: str, body: std.Option<AttrValue>, attributes: std.Vec<Attribute>, dropped_attributes_count: u32, flags: u8, trace_id: std.Option<std.log.TraceId>, span_id: std.Option<std.log.SpanId>, observed_time_unix_nano: u64, event_name: str }
```

A span ID is only emitted when a trace ID is present. The eight-bit trace flags
leave the reserved upper bits of the OTLP flags field clear.

<div class="ref-item" id="otel-LogsPartialSuccess"><a class="ref-name" href="#otel-LogsPartialSuccess">otel.LogsPartialSuccess</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/logs.blood#L118" target="_blank" rel="noopener" title="otel.LogsPartialSuccess on GitHub">pkg/otel/logs.blood ↗</a></div>

```blood sig
pub struct otel.LogsPartialSuccess { rejected_log_records: i64, error_message: str }
```

OTLP `ExportLogsPartialSuccess` returned by a collector.

<div class="ref-item" id="otel-MemoryExporter"><a class="ref-name" href="#otel-MemoryExporter">otel.MemoryExporter</a><a class="ref-of" href="#of-otel-MemoryExporter">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L773" target="_blank" rel="noopener" title="otel.MemoryExporter on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub struct otel.MemoryExporter
```

Simple in-memory collector for spans, grouped traces, metrics, and logs, for deterministic
tests and local inspection.

<div class="ref-members" id="of-otel-MemoryExporter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-MemoryExporter-clear" data-of="otel.MemoryExporter"><a class="ref-name" href="#otel-MemoryExporter-clear">otel.MemoryExporter.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L857" target="_blank" rel="noopener" title="otel.MemoryExporter.clear on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.MemoryExporter.clear(mut e: MemoryExporter)
```

Empties all four buffers while keeping their allocated capacity.

<div class="ref-item" id="otel-MemoryExporter-export" data-of="otel.MemoryExporter"><a class="ref-name" href="#otel-MemoryExporter-export">otel.MemoryExporter.export</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L786" target="_blank" rel="noopener" title="otel.MemoryExporter.export on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.MemoryExporter.export(mut e: MemoryExporter, move batch: Vec<SpanData>)
```

Appends a batch of spans to `e`. Empty batches are no-ops.

<div class="ref-item" id="otel-MemoryExporter-export_logs" data-of="otel.MemoryExporter"><a class="ref-name" href="#otel-MemoryExporter-export_logs">otel.MemoryExporter.export_logs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L814" target="_blank" rel="noopener" title="otel.MemoryExporter.export_logs on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.MemoryExporter.export_logs(mut e: MemoryExporter, move request: ExportLogsRequest)
```

Appends all `ResourceLogs` from `request` to `e`, preserving resource, scope, and schema URL
metadata. Empty requests are no-ops.

<div class="ref-item" id="otel-MemoryExporter-export_metrics" data-of="otel.MemoryExporter"><a class="ref-name" href="#otel-MemoryExporter-export_metrics">otel.MemoryExporter.export_metrics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L803" target="_blank" rel="noopener" title="otel.MemoryExporter.export_metrics on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.MemoryExporter.export_metrics(mut e: MemoryExporter, move request: ExportMetricsRequest) fails { Error }
```

Validates `request` with the same rules as `encode_export_metrics_request` and appends all
`ResourceMetrics` to `e`, leaving `e` unchanged on error. Empty requests are no-ops.

<div class="ref-item" id="otel-MemoryExporter-export_traces" data-of="otel.MemoryExporter"><a class="ref-name" href="#otel-MemoryExporter-export_traces">otel.MemoryExporter.export_traces</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L794" target="_blank" rel="noopener" title="otel.MemoryExporter.export_traces on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.MemoryExporter.export_traces(mut e: MemoryExporter, move request: ExportTraceRequest)
```

Appends all `ResourceSpans` from `request` to `e`, preserving resource, scope, and schema URL
metadata. Empty requests are no-ops.

<div class="ref-item" id="otel-MemoryExporter-is_empty" data-of="otel.MemoryExporter"><a class="ref-name" href="#otel-MemoryExporter-is_empty">otel.MemoryExporter.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L852" target="_blank" rel="noopener" title="otel.MemoryExporter.is_empty on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.MemoryExporter.is_empty(e: MemoryExporter) -> bool
```

Whether all four buffers (`spans`, `traces`, `metrics`, and `logs`) are empty.

<div class="ref-item" id="otel-MemoryExporter-len" data-of="otel.MemoryExporter"><a class="ref-name" href="#otel-MemoryExporter-len">otel.MemoryExporter.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L844" target="_blank" rel="noopener" title="otel.MemoryExporter.len on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.MemoryExporter.len(e: MemoryExporter) -> u64
```

Total number of top-level entries stored across all four buffers (`spans`, `traces`, `metrics`,
and `logs`), saturating at `u64.MAX`. Use `spans().len()`, `traces().len()`, `metrics().len()`,
or `logs().len()` for per-signal counts.

<div class="ref-item" id="otel-MemoryExporter-logs" data-of="otel.MemoryExporter"><a class="ref-name" href="#otel-MemoryExporter-logs">otel.MemoryExporter.logs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L837" target="_blank" rel="noopener" title="otel.MemoryExporter.logs on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.MemoryExporter.logs(e: MemoryExporter) -> [ResourceLogs]
```

Borrowed slice of all exported `ResourceLogs` entries.

<div class="ref-item" id="otel-MemoryExporter-metrics" data-of="otel.MemoryExporter"><a class="ref-name" href="#otel-MemoryExporter-metrics">otel.MemoryExporter.metrics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L832" target="_blank" rel="noopener" title="otel.MemoryExporter.metrics on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.MemoryExporter.metrics(e: MemoryExporter) -> [ResourceMetrics]
```

Borrowed slice of all exported `ResourceMetrics` entries.

<div class="ref-item" id="otel-MemoryExporter-new" data-of="otel.MemoryExporter"><a class="ref-name" href="#otel-MemoryExporter-new">otel.MemoryExporter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L781" target="_blank" rel="noopener" title="otel.MemoryExporter.new on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.MemoryExporter.new() -> MemoryExporter
```

Creates an empty `MemoryExporter`.

<div class="ref-item" id="otel-MemoryExporter-spans" data-of="otel.MemoryExporter"><a class="ref-name" href="#otel-MemoryExporter-spans">otel.MemoryExporter.spans</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L822" target="_blank" rel="noopener" title="otel.MemoryExporter.spans on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.MemoryExporter.spans(e: MemoryExporter) -> [SpanData]
```

Borrowed slice of all exported flat spans.

<div class="ref-item" id="otel-MemoryExporter-traces" data-of="otel.MemoryExporter"><a class="ref-name" href="#otel-MemoryExporter-traces">otel.MemoryExporter.traces</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L827" target="_blank" rel="noopener" title="otel.MemoryExporter.traces on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.MemoryExporter.traces(e: MemoryExporter) -> [ResourceSpans]
```

Borrowed slice of all exported `ResourceSpans` entries.

</div>

<div class="ref-item" id="otel-Metric"><a class="ref-name" href="#otel-Metric">otel.Metric</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood#L143" target="_blank" rel="noopener" title="otel.Metric on GitHub">pkg/otel/metrics.blood ↗</a></div>

```blood sig
pub struct otel.Metric { name: str, description: str, unit: str, data: MetricData, metadata: std.Vec<Attribute> }
```

OTLP `Metric`, including v1.2+ `metadata` attributes.
`name` must be non-empty; `encode_export_metrics_request` rejects `""` with `Error.Encode`.

<div class="ref-item" id="otel-MetricsPartialSuccess"><a class="ref-name" href="#otel-MetricsPartialSuccess">otel.MetricsPartialSuccess</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood#L175" target="_blank" rel="noopener" title="otel.MetricsPartialSuccess on GitHub">pkg/otel/metrics.blood ↗</a></div>

```blood sig
pub struct otel.MetricsPartialSuccess { rejected_data_points: i64, error_message: str }
```

OTLP `ExportMetricsPartialSuccess` returned by a collector.

<div class="ref-item" id="otel-NumberDataPoint"><a class="ref-name" href="#otel-NumberDataPoint">otel.NumberDataPoint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood#L19" target="_blank" rel="noopener" title="otel.NumberDataPoint on GitHub">pkg/otel/metrics.blood ↗</a></div>

```blood sig
pub struct otel.NumberDataPoint { start_time_unix_nano: u64, time_unix_nano: u64, value: std.Option<NumberValue>, attributes: std.Vec<Attribute>, flags: u32 }
```

One scalar metric observation. Exemplars are intentionally outside this lightweight model.
`time_unix_nano` must be non-zero. Only points with `DATA_POINT_FLAG_NO_RECORDED_VALUE` (flags bit 0)
may omit the protobuf `oneof` by setting `value` to `.None`.

<div class="ref-item" id="otel-Resource"><a class="ref-name" href="#otel-Resource">otel.Resource</a><a class="ref-of" href="#of-otel-Resource">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L273" target="_blank" rel="noopener" title="otel.Resource on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub struct otel.Resource { attributes: std.Vec<Attribute>, schema_url: str, dropped_attributes_count: u32 }
```

Entity producing telemetry (for example `service.name`, `service.version`, `deployment.environment`).

<div class="ref-members" id="of-otel-Resource">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-Resource-empty" data-of="otel.Resource"><a class="ref-name" href="#otel-Resource-empty">otel.Resource.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L288" target="_blank" rel="noopener" title="otel.Resource.empty on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Resource.empty() -> Resource
```

Empty `Resource` with no attributes (same as `Resource {}`; see `Resource.standard` for SDK defaults).

<div class="ref-item" id="otel-Resource-merge" data-of="otel.Resource"><a class="ref-name" href="#otel-Resource-merge">otel.Resource.merge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L339" target="_blank" rel="noopener" title="otel.Resource.merge on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Resource.merge(move base: Resource, move updating: Resource) -> Resource
```

Merges `updating` on top of `base` in first-seen key order. On key conflicts, `updating`
wins (even when its value is empty); empty keys are ignored without incrementing
`dropped_attributes_count`, and duplicate keys inside either input are collapsed (last wins).

`schema_url` follows the OpenTelemetry Resource merge rules without trapping: an empty URL
yields to the other side, equal URLs are kept, and two distinct non-empty URLs clear
`schema_url` to `""`. `dropped_attributes_count` sums both inputs (plus any attributes
dropped beyond `std.u32.MAX`) with `saturating_add`. Like `Resource.new`, `merge` does not
re-apply `resource_from_env`'s 128-attribute cap.

<div class="ref-item" id="otel-Resource-new" data-of="otel.Resource"><a class="ref-name" href="#otel-Resource-new">otel.Resource.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L321" target="_blank" rel="noopener" title="otel.Resource.new on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Resource.new(move attributes: Vec<Attribute>, schema_url: str = "") -> Resource
```

Builds a `Resource` from explicit attributes and optional `schema_url`.
Deduplicates keys in place (last value wins) and ignores empty keys.

<div class="ref-item" id="otel-Resource-standard" data-of="otel.Resource"><a class="ref-name" href="#otel-Resource-standard">otel.Resource.standard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L297" target="_blank" rel="noopener" title="otel.Resource.standard on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Resource.standard() -> Resource
```

Default SDK `Resource` with `service.name = "unknown_service"`,
`telemetry.sdk.name = "blood-otel"`, `telemetry.sdk.language = "blood"`, and
`telemetry.sdk.version` set to the Blood release version. Unlike `Resource {}` and
`Resource.empty()`, this populates the four OpenTelemetry default attributes;
`"blood-otel"` is used because OpenTelemetry reserves `"opentelemetry"` for official SDKs.

<div class="ref-item" id="otel-Resource-with_service_name" data-of="otel.Resource"><a class="ref-name" href="#otel-Resource-with_service_name">otel.Resource.with_service_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L311" target="_blank" rel="noopener" title="otel.Resource.with_service_name on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Resource.with_service_name(name: str) -> Resource
```

Builds a `Resource` with only `service.name` set (no `telemetry.sdk.*` defaults).

</div>

<div class="ref-item" id="otel-ResourceLogs"><a class="ref-name" href="#otel-ResourceLogs">otel.ResourceLogs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/logs.blood#L104" target="_blank" rel="noopener" title="otel.ResourceLogs on GitHub">pkg/otel/logs.blood ↗</a></div>

```blood sig
pub struct otel.ResourceLogs { resource: Resource, scope_logs: std.Vec<ScopeLogs>, schema_url: str }
```

Log records associated with one `Resource`.

<div class="ref-item" id="otel-ResourceMetrics"><a class="ref-name" href="#otel-ResourceMetrics">otel.ResourceMetrics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood#L161" target="_blank" rel="noopener" title="otel.ResourceMetrics on GitHub">pkg/otel/metrics.blood ↗</a></div>

```blood sig
pub struct otel.ResourceMetrics { resource: Resource, scope_metrics: std.Vec<ScopeMetrics>, schema_url: str }
```

Metrics associated with one `Resource`.

<div class="ref-item" id="otel-ResourceSpans"><a class="ref-name" href="#otel-ResourceSpans">otel.ResourceSpans</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_proto.blood#L16" target="_blank" rel="noopener" title="otel.ResourceSpans on GitHub">pkg/otel/trace_proto.blood ↗</a></div>

```blood sig
pub struct otel.ResourceSpans { resource: Resource, scope_spans: std.Vec<ScopeSpans>, schema_url: str }
```

OTLP `ResourceSpans` message grouping scoped spans from one `Resource`.

<div class="ref-item" id="otel-Sampler"><a class="ref-name" href="#otel-Sampler">otel.Sampler</a><a class="ref-of" href="#of-otel-Sampler">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L87" target="_blank" rel="noopener" title="otel.Sampler on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub struct otel.Sampler { parent_based: bool, root: SampleRule, remote_parent_sampled: SampleRule, remote_parent_not_sampled: SampleRule, local_parent_sampled: SampleRule, local_parent_not_sampled: SampleRule }
```

Built-in OTel head sampler (`Copy`, 48 bytes, zero dynamic dispatch or heap allocation).
When `parent_based == false`, `root` is evaluated directly for every span.
When `parent_based == true`, present parents select among the four parent-state rules and
root spans evaluate `root`.

<div class="ref-members" id="of-otel-Sampler">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-Sampler-always_off" data-of="otel.Sampler"><a class="ref-name" href="#otel-Sampler-always_off">otel.Sampler.always_off</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L111" target="_blank" rel="noopener" title="otel.Sampler.always_off on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub fn otel.Sampler.always_off() -> Sampler
```

Drops every span regardless of parent context.

<div class="ref-item" id="otel-Sampler-always_on" data-of="otel.Sampler"><a class="ref-name" href="#otel-Sampler-always_on">otel.Sampler.always_on</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L98" target="_blank" rel="noopener" title="otel.Sampler.always_on on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub fn otel.Sampler.always_on() -> Sampler
```

Samples every span regardless of parent context.

<div class="ref-item" id="otel-Sampler-decide" data-of="otel.Sampler"><a class="ref-name" href="#otel-Sampler-decide">otel.Sampler.decide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L175" target="_blank" rel="noopener" title="otel.Sampler.decide on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub fn otel.Sampler.decide(s: Sampler, parent: Option<TraceContext>, trace_id: std.log.TraceId) -> SamplingDecision
```

Fast-path sampling decision without constructing a `SamplingResult` or copying `TraceState`.

<div class="ref-item" id="otel-Sampler-from_env" data-of="otel.Sampler"><a class="ref-name" href="#otel-Sampler-from_env">otel.Sampler.from_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L236" target="_blank" rel="noopener" title="otel.Sampler.from_env on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub fn otel.Sampler.from_env() -> Sampler needs { std.sys.Env } fails { Error }
```

Loads a `Sampler` from `OTEL_TRACES_SAMPLER` and (for ratio samplers)
`OTEL_TRACES_SAMPLER_ARG`.

Both values are trimmed of ASCII space and tab (OWS) only; unset or OWS-only values count as
unset, while present non-UTF-8 values fail with `Error.InvalidConfig` (naming the variable
without echoing its raw bytes). `OTEL_TRACES_SAMPLER` defaults to `parentbased_always_on` and
matches the six built-in OpenTelemetry sampler names ASCII case-insensitively: `always_on`,
`always_off`, `traceidratio`, `parentbased_always_on`, `parentbased_always_off`, and
`parentbased_traceidratio`.

`OTEL_TRACES_SAMPLER_ARG` is read only for `traceidratio` and `parentbased_traceidratio`. It
defaults to `1.0` when unset and is otherwise parsed with `std.num.parse_f64` (so nearest-even
`f64` rounding applies, and leading `+`, `.5`, and `1.` are accepted), requiring a finite value
in `[0.0, 1.0]` with no leading `-` (rejecting `-0`, negative underflows such as `-1e-400`,
values rounding above `1.0`, `NaN`, and infinities). Failing with `Error.InvalidConfig` on
unknown names or invalid arguments is deliberately stricter than the OpenTelemetry environment
variable specification's warn-and-ignore rule, matching `Compression.parse` and
`parse_timeout_env` without requiring `std.Log`.

<div class="ref-item" id="otel-Sampler-parent_based" data-of="otel.Sampler"><a class="ref-name" href="#otel-Sampler-parent_based">otel.Sampler.parent_based</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L143" target="_blank" rel="noopener" title="otel.Sampler.parent_based on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub fn otel.Sampler.parent_based(root: SampleRule) -> Sampler
```

OTel spec default `ParentBased(root)` sampler:
- No valid parent -> `root`
- Remote sampled parent -> `AlwaysOn`
- Remote unsampled parent -> `AlwaysOff`
- Local sampled parent -> `AlwaysOn`
- Local unsampled parent -> `AlwaysOff`

<div class="ref-item" id="otel-Sampler-parent_based_with" data-of="otel.Sampler"><a class="ref-name" href="#otel-Sampler-parent_based_with">otel.Sampler.parent_based_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L156" target="_blank" rel="noopener" title="otel.Sampler.parent_based_with on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub fn otel.Sampler.parent_based_with(root: SampleRule, remote_parent_sampled: SampleRule, remote_parent_not_sampled: SampleRule, local_parent_sampled: SampleRule, local_parent_not_sampled: SampleRule) -> Sampler
```

Fully configurable `ParentBased` sampler overriding all five parent-state delegates.

<div class="ref-item" id="otel-Sampler-should_sample" data-of="otel.Sampler"><a class="ref-name" href="#otel-Sampler-should_sample">otel.Sampler.should_sample</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L193" target="_blank" rel="noopener" title="otel.Sampler.should_sample on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub fn otel.Sampler.should_sample(s: Sampler, parent: Option<TraceContext>, trace_id: std.log.TraceId, _name: str, _kind: SpanKind) -> SamplingResult
```

Full OTel `should_sample` evaluation returning decision, attributes, and inherited `TraceState`.

<div class="ref-item" id="otel-Sampler-trace_id_ratio" data-of="otel.Sampler"><a class="ref-name" href="#otel-Sampler-trace_id_ratio">otel.Sampler.trace_id_ratio</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L124" target="_blank" rel="noopener" title="otel.Sampler.trace_id_ratio on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub fn otel.Sampler.trace_id_ratio(ratio: f64) -> Sampler
```

Deterministic `TraceIdRatioBased` sampler for `ratio` in `[0.0, 1.0]`.

</div>

<div class="ref-item" id="otel-SampleRule"><a class="ref-name" href="#otel-SampleRule">otel.SampleRule</a><a class="ref-of" href="#of-otel-SampleRule">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L43" target="_blank" rel="noopener" title="otel.SampleRule on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub struct otel.SampleRule { threshold: u64 }
```

Single deterministic threshold rule encoded as a `u64` in `0..=2^56`:
- `0` => always drop (`AlwaysOff`)
- `2^56` => always record and sample (`AlwaysOn`)
- `1..2^56` => record and sample iff `(trace_id.lo & (2^56 - 1)) < threshold`.

<div class="ref-members" id="of-otel-SampleRule">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-SampleRule-always_off" data-of="otel.SampleRule"><a class="ref-name" href="#otel-SampleRule-always_off">otel.SampleRule.always_off</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L55" target="_blank" rel="noopener" title="otel.SampleRule.always_off on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub fn otel.SampleRule.always_off() -> SampleRule
```

Always drop.

<div class="ref-item" id="otel-SampleRule-always_on" data-of="otel.SampleRule"><a class="ref-name" href="#otel-SampleRule-always_on">otel.SampleRule.always_on</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L49" target="_blank" rel="noopener" title="otel.SampleRule.always_on on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub fn otel.SampleRule.always_on() -> SampleRule
```

Always record and sample.

<div class="ref-item" id="otel-SampleRule-decide" data-of="otel.SampleRule"><a class="ref-name" href="#otel-SampleRule-decide">otel.SampleRule.decide</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L74" target="_blank" rel="noopener" title="otel.SampleRule.decide on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub fn otel.SampleRule.decide(rule: SampleRule, trace_id: std.log.TraceId) -> SamplingDecision
```

Evaluates `rule` against `trace_id` in a single branchless comparison.

<div class="ref-item" id="otel-SampleRule-ratio" data-of="otel.SampleRule"><a class="ref-name" href="#otel-SampleRule-ratio">otel.SampleRule.ratio</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L61" target="_blank" rel="noopener" title="otel.SampleRule.ratio on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub fn otel.SampleRule.ratio(ratio: f64) -> SampleRule
```

Deterministic `TraceIdRatioBased` rule for `ratio` clamped to `[0.0, 1.0]`.
NaN is treated as `0.0` (fail closed).

</div>

<div class="ref-item" id="otel-SamplingResult"><a class="ref-name" href="#otel-SamplingResult">otel.SamplingResult</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L32" target="_blank" rel="noopener" title="otel.SamplingResult on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub struct otel.SamplingResult { decision: SamplingDecision, attributes: std.Vec<Attribute>, trace_state: TraceState }
```

Full result of evaluating a `Sampler` for a span start.

<div class="ref-item" id="otel-Scope"><a class="ref-name" href="#otel-Scope">otel.Scope</a><a class="ref-of" href="#of-otel-Scope">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L369" target="_blank" rel="noopener" title="otel.Scope on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub struct otel.Scope { name: str, version: str, schema_url: str, attributes: std.Vec<Attribute>, dropped_attributes_count: u32 }
```

Instrumentation library / module identity emitted in OTLP `ScopeSpans`.

<div class="ref-members" id="of-otel-Scope">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-Scope-new" data-of="otel.Scope"><a class="ref-name" href="#otel-Scope-new">otel.Scope.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L378" target="_blank" rel="noopener" title="otel.Scope.new on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.Scope.new(name: str, version: str = "", schema_url: str = "") -> Scope
```

Builds an instrumentation `Scope`.

</div>

<div class="ref-item" id="otel-ScopeLogs"><a class="ref-name" href="#otel-ScopeLogs">otel.ScopeLogs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/logs.blood#L96" target="_blank" rel="noopener" title="otel.ScopeLogs on GitHub">pkg/otel/logs.blood ↗</a></div>

```blood sig
pub struct otel.ScopeLogs { scope: Scope, log_records: std.Vec<LogRecord>, schema_url: str }
```

Log records produced by one instrumentation scope.

<div class="ref-item" id="otel-ScopeMetrics"><a class="ref-name" href="#otel-ScopeMetrics">otel.ScopeMetrics</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood#L153" target="_blank" rel="noopener" title="otel.ScopeMetrics on GitHub">pkg/otel/metrics.blood ↗</a></div>

```blood sig
pub struct otel.ScopeMetrics { scope: Scope, metrics: std.Vec<Metric>, schema_url: str }
```

Metrics produced by one instrumentation scope.

<div class="ref-item" id="otel-ScopeSpans"><a class="ref-name" href="#otel-ScopeSpans">otel.ScopeSpans</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_proto.blood#L8" target="_blank" rel="noopener" title="otel.ScopeSpans on GitHub">pkg/otel/trace_proto.blood ↗</a></div>

```blood sig
pub struct otel.ScopeSpans { scope: Scope, spans: std.Vec<SpanData>, schema_url: str }
```

OTLP `ScopeSpans` message grouping spans from one `InstrumentationScope`.

<div class="ref-item" id="otel-SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor">otel.SharedBatchProcessor</a><a class="ref-of" href="#of-otel-SharedBatchProcessor">18 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L635" target="_blank" rel="noopener" title="otel.SharedBatchProcessor on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub struct otel.SharedBatchProcessor
```

Thread-safe, `Shareable + Portable` handle to a `BatchProcessor` guarded by `std.sync.Mutex`.
Clone handles via `share` and release every handle via `release`.

<div class="ref-members" id="of-otel-SharedBatchProcessor">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-SharedBatchProcessor-drain_all" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-drain_all">otel.SharedBatchProcessor.drain_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L682" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.drain_all on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.drain_all(s: SharedBatchProcessor) -> Vec<SpanData>
```

Thread-safe `drain_all`.

<div class="ref-item" id="otel-SharedBatchProcessor-end_span" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-end_span">otel.SharedBatchProcessor.end_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L667" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.end_span on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.end_span(s: SharedBatchProcessor, move span: Span, end_time_unix_nano: u64) -> bool
```

Thread-safe `end_span` into the shared bounded queue.

<div class="ref-item" id="otel-SharedBatchProcessor-is_empty" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-is_empty">otel.SharedBatchProcessor.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L717" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.is_empty on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.is_empty(s: SharedBatchProcessor) -> bool
```

Thread-safe `is_empty`.

<div class="ref-item" id="otel-SharedBatchProcessor-is_shutdown" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-is_shutdown">otel.SharedBatchProcessor.is_shutdown</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L724" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.is_shutdown on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.is_shutdown(s: SharedBatchProcessor) -> bool
```

Thread-safe `is_shutdown`.

<div class="ref-item" id="otel-SharedBatchProcessor-len" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-len">otel.SharedBatchProcessor.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L710" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.len on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.len(s: SharedBatchProcessor) -> u64
```

Thread-safe `len`.

<div class="ref-item" id="otel-SharedBatchProcessor-new" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-new">otel.SharedBatchProcessor.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L640" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.new on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.new(move resource: Resource, config: BatchConfig = BatchConfig.default()) -> SharedBatchProcessor
```

Creates a new `SharedBatchProcessor`.

<div class="ref-item" id="otel-SharedBatchProcessor-on_end" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-on_end">otel.SharedBatchProcessor.on_end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L660" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.on_end on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.on_end(s: SharedBatchProcessor, move span: SpanData) -> bool
```

Thread-safe `on_end` into the shared bounded queue.

<div class="ref-item" id="otel-SharedBatchProcessor-record_export_error" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-record_export_error">otel.SharedBatchProcessor.record_export_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L764" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.record_export_error on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.record_export_error(s: SharedBatchProcessor, failed_spans: u64)
```

Thread-safe `record_export_error`.

<div class="ref-item" id="otel-SharedBatchProcessor-record_export_ok" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-record_export_ok">otel.SharedBatchProcessor.record_export_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L757" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.record_export_ok on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.record_export_ok(s: SharedBatchProcessor, sent: u64, rejected: u64)
```

Thread-safe `record_export_ok`.

<div class="ref-item" id="otel-SharedBatchProcessor-release" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-release">otel.SharedBatchProcessor.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L654" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.release on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.release(move s: SharedBatchProcessor)
```

Releases one handle; destroys the processor when the last handle drops.

<div class="ref-item" id="otel-SharedBatchProcessor-resource" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-resource">otel.SharedBatchProcessor.resource</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L703" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.resource on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.resource(s: SharedBatchProcessor) -> Resource
```

Thread-safe `resource` clone.

<div class="ref-item" id="otel-SharedBatchProcessor-share" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-share">otel.SharedBatchProcessor.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L648" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.share on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.share(s: SharedBatchProcessor) -> SharedBatchProcessor
```

Increments the reference count and returns a sibling handle.

<div class="ref-item" id="otel-SharedBatchProcessor-should_flush" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-should_flush">otel.SharedBatchProcessor.should_flush</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L731" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.should_flush on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.should_flush(s: SharedBatchProcessor, now_ms: u64) -> bool
```

Thread-safe `should_flush`.

<div class="ref-item" id="otel-SharedBatchProcessor-shutdown" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-shutdown">otel.SharedBatchProcessor.shutdown</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L689" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.shutdown on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.shutdown(s: SharedBatchProcessor) -> Vec<SpanData>
```

Thread-safe `shutdown` returning all remaining buffered spans.

<div class="ref-item" id="otel-SharedBatchProcessor-stats" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-stats">otel.SharedBatchProcessor.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L696" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.stats on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.stats(s: SharedBatchProcessor) -> BatchStats
```

Thread-safe `stats` snapshot.

<div class="ref-item" id="otel-SharedBatchProcessor-take_batch" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-take_batch">otel.SharedBatchProcessor.take_batch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L675" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.take_batch on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.take_batch(s: SharedBatchProcessor, now_ms: u64) -> Vec<SpanData>
```

Thread-safe `take_batch`.

<div class="ref-item" id="otel-SharedBatchProcessor-take_batch_into" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-take_batch_into">otel.SharedBatchProcessor.take_batch_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L750" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.take_batch_into on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.take_batch_into(s: SharedBatchProcessor, now_ms: u64, mut out: Vec<SpanData>) -> u64
```

Thread-safe `take_batch_into` reusing caller-provided storage.

<div class="ref-item" id="otel-SharedBatchProcessor-take_batch_up_to_into" data-of="otel.SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor-take_batch_up_to_into">otel.SharedBatchProcessor.take_batch_up_to_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L738" target="_blank" rel="noopener" title="otel.SharedBatchProcessor.take_batch_up_to_into on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SharedBatchProcessor.take_batch_up_to_into(s: SharedBatchProcessor, now_ms: u64, max_spans: u64, mut out: Vec<SpanData>) -> u64
```

Thread-safe `take_batch_up_to_into` reusing caller-provided storage.

</div>

<div class="ref-item" id="otel-Span"><a class="ref-name" href="#otel-Span">otel.Span</a><a class="ref-of" href="#of-otel-Span">14 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L53" target="_blank" rel="noopener" title="otel.Span on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub struct otel.Span { context: TraceContext, parent_span_id: std.Option<std.log.SpanId>, parent_locality: Locality, name: str, kind: SpanKind, start_time_unix_nano: u64, attributes: std.Vec<Attribute>, dropped_attributes_count: u32, events: std.Vec<Event>, dropped_events_count: u32, links: std.Vec<Link>, dropped_links_count: u32, status: SpanStatus, scope: Scope, limits: SpanLimits, is_recording: bool }
```

Active in-flight span handle. When `is_recording == false` (unsampled / dropped), every
recording mutation is an inline no-op with zero heap allocations.

<div class="ref-members" id="of-otel-Span">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-Span-add_event" data-of="otel.Span"><a class="ref-name" href="#otel-Span-add_event">otel.Span.add_event</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L193" target="_blank" rel="noopener" title="otel.Span.add_event on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Span.add_event(mut s: Span, name: str, time_unix_nano: u64, move attributes: Vec<Attribute>)
```

Adds a timed event to the span, enforcing `max_events` and `max_attributes_per_event`.

<div class="ref-item" id="otel-Span-add_link" data-of="otel.Span"><a class="ref-name" href="#otel-Span-add_link">otel.Span.add_link</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L222" target="_blank" rel="noopener" title="otel.Span.add_link on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Span.add_link(mut s: Span, move context: TraceContext, move attributes: Vec<Attribute>)
```

Adds a causal link to the span, enforcing `max_links` and `max_attributes_per_link`.

<div class="ref-item" id="otel-Span-finish" data-of="otel.Span"><a class="ref-name" href="#otel-Span-finish">otel.Span.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L243" target="_blank" rel="noopener" title="otel.Span.finish on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Span.finish(move s: Span, end_time_unix_nano: u64) -> Option<SpanData>
```

Ends `s` at `end_time_unix_nano`, moving its recorded payload into `SpanData` with zero clones.
Returns `None` for non-recording spans.

<div class="ref-item" id="otel-Span-finish_now" data-of="otel.Span"><a class="ref-name" href="#otel-Span-finish_now">otel.Span.finish_now</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L287" target="_blank" rel="noopener" title="otel.Span.finish_now on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Span.finish_now(move s: Span) -> Option<SpanData> needs { std.sys.Clock }
```

Ends `s` using `std.sys.Clock.wall()`, clamping `end_time_unix_nano` to at least
`s.start_time_unix_nano` so backward wall-clock jumps never emit negative durations.

<div class="ref-item" id="otel-Span-is_recording" data-of="otel.Span"><a class="ref-name" href="#otel-Span-is_recording">otel.Span.is_recording</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L83" target="_blank" rel="noopener" title="otel.Span.is_recording on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Span.is_recording(s: Span) -> bool
```

Whether this span is actively recording telemetry.

<div class="ref-item" id="otel-Span-non_recording" data-of="otel.Span"><a class="ref-name" href="#otel-Span-non_recording">otel.Span.non_recording</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L74" target="_blank" rel="noopener" title="otel.Span.non_recording on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Span.non_recording(move context: TraceContext) -> Span
```

Constructs a lightweight non-recording `Span` wrapping `context` (zero heap allocations).

<div class="ref-item" id="otel-Span-record_error" data-of="otel.Span"><a class="ref-name" href="#otel-Span-record_error">otel.Span.record_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L213" target="_blank" rel="noopener" title="otel.Span.record_error on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Span.record_error(mut s: Span, err_type: str, err_message: str, time_unix_nano: u64)
```

Records a semantic `"exception"` event with `exception.type` and `exception.message`.

<div class="ref-item" id="otel-Span-set_attribute" data-of="otel.Span"><a class="ref-name" href="#otel-Span-set_attribute">otel.Span.set_attribute</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L96" target="_blank" rel="noopener" title="otel.Span.set_attribute on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Span.set_attribute(mut s: Span, key: str, move value: AttrValue)
```

Sets or updates an arbitrary `Attribute` value, enforcing `SpanLimits`.

<div class="ref-item" id="otel-Span-set_bool" data-of="otel.Span"><a class="ref-name" href="#otel-Span-set_bool">otel.Span.set_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L128" target="_blank" rel="noopener" title="otel.Span.set_bool on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Span.set_bool(mut s: Span, key: str, value: bool)
```

Sets or updates a `bool` attribute.

<div class="ref-item" id="otel-Span-set_float" data-of="otel.Span"><a class="ref-name" href="#otel-Span-set_float">otel.Span.set_float</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L121" target="_blank" rel="noopener" title="otel.Span.set_float on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Span.set_float(mut s: Span, key: str, value: f64)
```

Sets or updates an `f64` attribute.

<div class="ref-item" id="otel-Span-set_int" data-of="otel.Span"><a class="ref-name" href="#otel-Span-set_int">otel.Span.set_int</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L114" target="_blank" rel="noopener" title="otel.Span.set_int on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Span.set_int(mut s: Span, key: str, value: i64)
```

Sets or updates an `i64` attribute.

<div class="ref-item" id="otel-Span-set_status" data-of="otel.Span"><a class="ref-name" href="#otel-Span-set_status">otel.Span.set_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L135" target="_blank" rel="noopener" title="otel.Span.set_status on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Span.set_status(mut s: Span, move status: SpanStatus)
```

Sets the span status following OTel precedence (`Ok` locks status; `Unset` is ignored).

<div class="ref-item" id="otel-Span-set_str" data-of="otel.Span"><a class="ref-name" href="#otel-Span-set_str">otel.Span.set_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L107" target="_blank" rel="noopener" title="otel.Span.set_str on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Span.set_str(mut s: Span, key: str, value: str)
```

Sets or updates a string attribute.

<div class="ref-item" id="otel-Span-update_name" data-of="otel.Span"><a class="ref-name" href="#otel-Span-update_name">otel.Span.update_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L89" target="_blank" rel="noopener" title="otel.Span.update_name on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Span.update_name(mut s: Span, name: str)
```

Updates the span name when recording.

</div>

<div class="ref-item" id="otel-SpanData"><a class="ref-name" href="#otel-SpanData">otel.SpanData</a><a class="ref-of" href="#of-otel-SpanData">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L16" target="_blank" rel="noopener" title="otel.SpanData on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub struct otel.SpanData { context: TraceContext, parent_span_id: std.Option<std.log.SpanId>, parent_locality: Locality, name: str, kind: SpanKind, start_time_unix_nano: u64, end_time_unix_nano: u64, attributes: std.Vec<Attribute>, dropped_attributes_count: u32, events: std.Vec<Event>, dropped_events_count: u32, links: std.Vec<Link>, dropped_links_count: u32, status: SpanStatus, scope: Scope }
```

Immutable completed span record ready for batching and OTLP export.

<div class="ref-members" id="of-otel-SpanData">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-SpanData-duration_ns" data-of="otel.SpanData"><a class="ref-name" href="#otel-SpanData-duration_ns">otel.SpanData.duration_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L42" target="_blank" rel="noopener" title="otel.SpanData.duration_ns on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SpanData.duration_ns(s: SpanData) -> u64
```

Elapsed duration of `s` in nanoseconds (clamped to `0` if end < start).

<div class="ref-item" id="otel-SpanData-otlp_flags" data-of="otel.SpanData"><a class="ref-name" href="#otel-SpanData-otlp_flags">otel.SpanData.otlp_flags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L36" target="_blank" rel="noopener" title="otel.SpanData.otlp_flags on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.SpanData.otlp_flags(s: SpanData) -> u32
```

Encodes the OTLP v1.3+ `Span.flags` 32-bit word for `s`.

</div>

<div class="ref-item" id="otel-SpanLimits"><a class="ref-name" href="#otel-SpanLimits">otel.SpanLimits</a><a class="ref-of" href="#of-otel-SpanLimits">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L148" target="_blank" rel="noopener" title="otel.SpanLimits on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub struct otel.SpanLimits { max_attributes: u32, max_events: u32, max_links: u32, max_attributes_per_event: u32, max_attributes_per_link: u32, max_attribute_value_len: u32 }
```

Per-span recording bounds matching OpenTelemetry SDK defaults.
`max_attribute_value_len == 0` disables string truncation.

<div class="ref-members" id="of-otel-SpanLimits">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-SpanLimits-default" data-of="otel.SpanLimits"><a class="ref-name" href="#otel-SpanLimits-default">otel.SpanLimits.default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L159" target="_blank" rel="noopener" title="otel.SpanLimits.default on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.SpanLimits.default() -> SpanLimits
```

Default OTel SDK span limits (128 attributes/events/links, unlimited value length).

</div>

<div class="ref-item" id="otel-Sum"><a class="ref-name" href="#otel-Sum">otel.Sum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood#L55" target="_blank" rel="noopener" title="otel.Sum on GitHub">pkg/otel/metrics.blood ↗</a></div>

```blood sig
pub struct otel.Sum { data_points: std.Vec<NumberDataPoint>, aggregation_temporality: AggregationTemporality, is_monotonic: bool }
```

OTLP `Sum`: monotonic or non-monotonic cumulative/delta scalar observations.
`aggregation_temporality` defaults to `.Unspecified`, which `encode_export_metrics_request`
rejects with `Error.Encode`; set `.Delta` or `.Cumulative` before encoding.

<div class="ref-item" id="otel-TraceContext"><a class="ref-name" href="#otel-TraceContext">otel.TraceContext</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L254" target="_blank" rel="noopener" title="otel.TraceContext on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub struct otel.TraceContext { span: std.log.SpanContext, trace_state: TraceState }
```

Always-valid distributed trace context pairing a non-zero `std.log.SpanContext`
(`traceparent`) with W3C `TraceState` (`tracestate`).

<div class="ref-item" id="otel-TracePartialSuccess"><a class="ref-name" href="#otel-TracePartialSuccess">otel.TracePartialSuccess</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_proto.blood#L30" target="_blank" rel="noopener" title="otel.TracePartialSuccess on GitHub">pkg/otel/trace_proto.blood ↗</a></div>

```blood sig
pub struct otel.TracePartialSuccess { rejected_spans: i64, error_message: str }
```

OTLP `ExportTracePartialSuccess` returned by collectors on partial acceptance.

<div class="ref-item" id="otel-Tracer"><a class="ref-name" href="#otel-Tracer">otel.Tracer</a><a class="ref-of" href="#of-otel-Tracer">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L307" target="_blank" rel="noopener" title="otel.Tracer on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub struct otel.Tracer { scope: Scope, sampler: Sampler, limits: SpanLimits, .. }
```

Tracer that creates sampled or non-recording `Span` instances with an owned `IdGenerator`.

<div class="ref-members" id="of-otel-Tracer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-Tracer-new" data-of="otel.Tracer"><a class="ref-name" href="#otel-Tracer-new">otel.Tracer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L325" target="_blank" rel="noopener" title="otel.Tracer.new on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Tracer.new(move config: TracerConfig) -> Tracer needs { std.sys.Random } fails { std.os.Errno }
```

Constructs a `Tracer` seeded from `std.sys.Random`.

<div class="ref-item" id="otel-Tracer-seeded" data-of="otel.Tracer"><a class="ref-name" href="#otel-Tracer-seeded">otel.Tracer.seeded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L315" target="_blank" rel="noopener" title="otel.Tracer.seeded on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Tracer.seeded(move config: TracerConfig, seed: u64) -> Tracer
```

Constructs a `Tracer` with a deterministic PRNG seed (for reproducible tests and benchmarks).

<div class="ref-item" id="otel-Tracer-start_now" data-of="otel.Tracer"><a class="ref-name" href="#otel-Tracer-start_now">otel.Tracer.start_now</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L410" target="_blank" rel="noopener" title="otel.Tracer.start_now on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Tracer.start_now(mut t: Tracer, name: str, kind: SpanKind, parent: Option<TraceContext> = .None) -> Span needs { std.sys.Clock }
```

Starts a span using `std.sys.Clock.wall()` for its start timestamp.
Evaluates the sampler first so dropped spans skip the wall-clock read.

<div class="ref-item" id="otel-Tracer-start_root" data-of="otel.Tracer"><a class="ref-name" href="#otel-Tracer-start_root">otel.Tracer.start_root</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L403" target="_blank" rel="noopener" title="otel.Tracer.start_root on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Tracer.start_root(mut t: Tracer, name: str, start_time_unix_nano: u64) -> Span
```

Starts a root span at `start_time_unix_nano` with `SpanKind.Internal`.

<div class="ref-item" id="otel-Tracer-start_span" data-of="otel.Tracer"><a class="ref-name" href="#otel-Tracer-start_span">otel.Tracer.start_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L349" target="_blank" rel="noopener" title="otel.Tracer.start_span on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub fn otel.Tracer.start_span(mut t: Tracer, name: str, kind: SpanKind, parent: Option<TraceContext>, start_time_unix_nano: u64) -> Span
```

Starts a span at explicit `start_time_unix_nano` with optional `parent` context.
When the sampler decides `Drop`, returns a zero-allocation non-recording `Span` carrying
the propagated (unsampled) `TraceContext` (cloning `parent.trace_state` only when non-empty).

</div>

<div class="ref-item" id="otel-TracerConfig"><a class="ref-name" href="#otel-TracerConfig">otel.TracerConfig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L299" target="_blank" rel="noopener" title="otel.TracerConfig on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub struct otel.TracerConfig { scope: Scope, sampler: Sampler, limits: SpanLimits }
```

Configuration for a `Tracer`.

<div class="ref-item" id="otel-TraceState"><a class="ref-name" href="#otel-TraceState">otel.TraceState</a><a class="ref-of" href="#of-otel-TraceState">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L41" target="_blank" rel="noopener" title="otel.TraceState on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub struct otel.TraceState
```

Ordered list of vendor-specific W3C `tracestate` entries (at most 32).

<div class="ref-members" id="of-otel-TraceState">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-TraceState-delete" data-of="otel.TraceState"><a class="ref-name" href="#otel-TraceState-delete">otel.TraceState.delete</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L199" target="_blank" rel="noopener" title="otel.TraceState.delete on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub fn otel.TraceState.delete(mut ts: TraceState, key: str)
```

Removes `key` from `ts` when present, preserving the relative order of remaining entries.

<div class="ref-item" id="otel-TraceState-empty" data-of="otel.TraceState"><a class="ref-name" href="#otel-TraceState-empty">otel.TraceState.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L47" target="_blank" rel="noopener" title="otel.TraceState.empty on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub fn otel.TraceState.empty() -> TraceState
```

An empty `TraceState` (zero heap allocations).

<div class="ref-item" id="otel-TraceState-entries" data-of="otel.TraceState"><a class="ref-name" href="#otel-TraceState-entries">otel.TraceState.entries</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L65" target="_blank" rel="noopener" title="otel.TraceState.entries on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub fn otel.TraceState.entries(ts: TraceState) -> [TraceStateEntry]
```

Borrowed slice of entries in wire order (most recently updated first).

<div class="ref-item" id="otel-TraceState-get" data-of="otel.TraceState"><a class="ref-name" href="#otel-TraceState-get">otel.TraceState.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L70" target="_blank" rel="noopener" title="otel.TraceState.get on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub fn otel.TraceState.get(ts: TraceState, key: str) -> Option<str>
```

Looks up the value for `key`, or `None` when absent.

<div class="ref-item" id="otel-TraceState-insert" data-of="otel.TraceState"><a class="ref-name" href="#otel-TraceState-insert">otel.TraceState.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L168" target="_blank" rel="noopener" title="otel.TraceState.insert on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub fn otel.TraceState.insert(mut ts: TraceState, key: str, value: str) fails { Error }
```

Inserts or updates `(key, value)` at the front of `ts`, enforcing W3C key/value syntax
and the 32-entry limit (dropping the oldest tail entry if inserting a new key when full).

<div class="ref-item" id="otel-TraceState-is_empty" data-of="otel.TraceState"><a class="ref-name" href="#otel-TraceState-is_empty">otel.TraceState.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L53" target="_blank" rel="noopener" title="otel.TraceState.is_empty on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub fn otel.TraceState.is_empty(ts: TraceState) -> bool
```

Whether `ts` holds no entries.

<div class="ref-item" id="otel-TraceState-len" data-of="otel.TraceState"><a class="ref-name" href="#otel-TraceState-len">otel.TraceState.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L59" target="_blank" rel="noopener" title="otel.TraceState.len on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub fn otel.TraceState.len(ts: TraceState) -> u64
```

Number of entries in `ts`.

<div class="ref-item" id="otel-TraceState-push_header" data-of="otel.TraceState"><a class="ref-name" href="#otel-TraceState-push_header">otel.TraceState.push_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L231" target="_blank" rel="noopener" title="otel.TraceState.push_header on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub fn otel.TraceState.push_header(ts: TraceState, mut out: std.bytes.Bytes)
```

Appends the W3C `tracestate` header value into `out`.

<div class="ref-item" id="otel-TraceState-to_header" data-of="otel.TraceState"><a class="ref-name" href="#otel-TraceState-to_header">otel.TraceState.to_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L244" target="_blank" rel="noopener" title="otel.TraceState.to_header on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub fn otel.TraceState.to_header(ts: TraceState) -> str
```

Formats `ts` as a W3C `tracestate` header value (empty string when empty).

<div class="ref-item" id="otel-TraceState-wire_len" data-of="otel.TraceState"><a class="ref-name" href="#otel-TraceState-wire_len">otel.TraceState.wire_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L219" target="_blank" rel="noopener" title="otel.TraceState.wire_len on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub fn otel.TraceState.wire_len(ts: TraceState) -> u64
```

Exact encoded byte length of `ts` as a W3C `tracestate` header value (0 when empty).

</div>

<div class="ref-item" id="otel-TraceStateEntry"><a class="ref-name" href="#otel-TraceStateEntry">otel.TraceStateEntry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L34" target="_blank" rel="noopener" title="otel.TraceStateEntry on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub struct otel.TraceStateEntry { key: str, value: str }
```

One vendor key-value entry in W3C `tracestate`.


## Enums

<div class="ref-item" id="otel-AggregationTemporality"><a class="ref-name" href="#otel-AggregationTemporality">otel.AggregationTemporality</a><a class="ref-of" href="#of-otel-AggregationTemporality">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood#L35" target="_blank" rel="noopener" title="otel.AggregationTemporality on GitHub">pkg/otel/metrics.blood ↗</a></div>

```blood sig
pub enum otel.AggregationTemporality { Unspecified, Delta, Cumulative }
```

OTLP aggregation temporality wire values.

<div class="ref-members" id="of-otel-AggregationTemporality">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-AggregationTemporality-to_i32" data-of="otel.AggregationTemporality"><a class="ref-name" href="#otel-AggregationTemporality-to_i32">otel.AggregationTemporality.to_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood#L43" target="_blank" rel="noopener" title="otel.AggregationTemporality.to_i32 on GitHub">pkg/otel/metrics.blood ↗</a></div>

```blood sig
pub fn otel.AggregationTemporality.to_i32(t: AggregationTemporality) -> i32
```

OTLP protobuf enum number for `t`.

</div>

<div class="ref-item" id="otel-AttrValue"><a class="ref-name" href="#otel-AttrValue">otel.AttrValue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L6" target="_blank" rel="noopener" title="otel.AttrValue on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub enum otel.AttrValue { Bool (bool), Int (i64), Float (f64), Str (str), BoolArray (std.Vec<bool>), IntArray (std.Vec<i64>), FloatArray (std.Vec<f64>), StrArray (std.Vec<str>), AnyArray (std.Vec<otel.AttrValue>), Bytes (std.Vec<u8>) }
```

OTel `AnyValue` attribute value supporting scalars, homogeneous arrays, mixed/nested arrays, and raw bytes.

<div class="ref-item" id="otel-Compression"><a class="ref-name" href="#otel-Compression">otel.Compression</a><a class="ref-of" href="#of-otel-Compression">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/config.blood#L10" target="_blank" rel="noopener" title="otel.Compression on GitHub">pkg/otel/config.blood ↗</a></div>

```blood sig
pub enum otel.Compression { Identity, Gzip }
```

Optional OTLP request body compression.

<div class="ref-members" id="of-otel-Compression">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-Compression-parse" data-of="otel.Compression"><a class="ref-name" href="#otel-Compression-parse">otel.Compression.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/config.blood#L18" target="_blank" rel="noopener" title="otel.Compression.parse on GitHub">pkg/otel/config.blood ↗</a></div>

```blood sig
pub fn otel.Compression.parse(raw: str) -> Compression fails { Error }
```

Parses an OTLP compression name per the OpenTelemetry environment variable spec.
Only `"none"` (`.Identity`) and `"gzip"` (`.Gzip`) are accepted, matched ASCII
case-insensitively; any other value fails with `Error.InvalidConfig`.

</div>

<div class="ref-item" id="otel-Error"><a class="ref-name" href="#otel-Error">otel.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L13" target="_blank" rel="noopener" title="otel.Error on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub enum otel.Error { InvalidTraceId { detail: str }, InvalidSpanId { detail: str }, InvalidTraceState { detail: str }, InvalidBaggage { detail: str }, Proto { err: proto.Error }, Encode { detail: str }, InvalidConfig { detail: str }, Shutdown }
```

Errors raised by `pkg/otel` parsing, encoding, and configuration operations.

<div class="ref-item" id="otel-http-Config-Endpoint"><a class="ref-name" href="#otel-http-Config-Endpoint">otel.http.Config.Endpoint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/config.blood#L50" target="_blank" rel="noopener" title="otel.http.Config.Endpoint on GitHub">pkg/otel/http/config.blood ↗</a></div>

```blood sig
pub enum otel.http.Config.Endpoint { Base (str), Exact (str) }
```

Target URL for a single-signal `Config`.
`.Base` appends `/v1/traces`, `/v1/metrics`, or `/v1/logs` (via `traces_url`, `metrics_url`, or
`logs_url`) when resolved for a `Signal`; `.Exact` is sent verbatim with no suffix appended.

<div class="ref-item" id="otel-http-Error"><a class="ref-name" href="#otel-http-Error">otel.http.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/config.blood#L7" target="_blank" rel="noopener" title="otel.http.Error on GitHub">pkg/otel/http/config.blood ↗</a></div>

```blood sig
pub enum otel.http.Error { Transport { status: std.Option<u16>, retryable: bool, message: str }, InvalidEndpoint { endpoint: str }, UserinfoNotAllowed, InvalidHeader { name: str }, InvalidDuration { field: str }, UnsupportedProtocol, InvalidQueueCapacity, InvalidBatchSize }
```

Errors raised by `otel.http` configuration validation, queue construction, and HTTP transport.
Never contains header values, URL userinfo, query strings, or fragments.

<div class="ref-item" id="otel-http-Protocol"><a class="ref-name" href="#otel-http-Protocol">otel.http.Protocol</a><a class="ref-of" href="#of-otel-http-Protocol">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/config.blood#L32" target="_blank" rel="noopener" title="otel.http.Protocol on GitHub">pkg/otel/http/config.blood ↗</a></div>

```blood sig
pub enum otel.http.Protocol { Protobuf, Json }
```

OTLP/HTTP wire serialization format.
`Protocol.Json` is traces-only: `Exporter.export_traces`, `Exporter.export_spans`, and
`LogSink.Config.traces` accept `.Protobuf` and `.Json`, while `.Metrics` and `.Logs` accept
`.Protobuf` only and reject `.Json` with `Error.UnsupportedProtocol`.

<div class="ref-members" id="of-otel-http-Protocol">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-http-Protocol-content_type" data-of="otel.http.Protocol"><a class="ref-name" href="#otel-http-Protocol-content_type">otel.http.Protocol.content_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/config.blood#L39" target="_blank" rel="noopener" title="otel.http.Protocol.content_type on GitHub">pkg/otel/http/config.blood ↗</a></div>

```blood sig
pub fn otel.http.Protocol.content_type(p: Protocol) -> str
```

Wire `Content-Type` header value for `p`.

</div>

<div class="ref-item" id="otel-http-Signal"><a class="ref-name" href="#otel-http-Signal">otel.http.Signal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/config.blood#L21" target="_blank" rel="noopener" title="otel.http.Signal on GitHub">pkg/otel/http/config.blood ↗</a></div>

```blood sig
pub enum otel.http.Signal { Traces, Metrics, Logs }
```

OTLP signal used to select `OTEL_EXPORTER_OTLP_<SIGNAL>_*` environment variables and resolve
`Config.Endpoint.Base` paths.

<div class="ref-item" id="otel-Locality"><a class="ref-name" href="#otel-Locality">otel.Locality</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L262" target="_blank" rel="noopener" title="otel.Locality on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub enum otel.Locality { Unknown, Local, Remote }
```

Whether a span's parent or a linked span context is known to be local or remote,
matching OTLP `SpanFlags` bits 8 (`HAS_IS_REMOTE`, `0x100`) and 9 (`IS_REMOTE`, `0x200`).

- `Unknown`: Locality is unknown (`HAS_IS_REMOTE` is clear).
- `Local`: Known not remote (`HAS_IS_REMOTE` set, `IS_REMOTE` clear), including locally started root spans.
- `Remote`: Known remote (`HAS_IS_REMOTE` and `IS_REMOTE` both set).

<div class="ref-item" id="otel-MetricData"><a class="ref-name" href="#otel-MetricData">otel.MetricData</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood#L134" target="_blank" rel="noopener" title="otel.MetricData on GitHub">pkg/otel/metrics.blood ↗</a></div>

```blood sig
pub enum otel.MetricData { Gauge (Gauge), Sum (Sum), Histogram (Histogram) }
```

The supported `Metric.data` oneof alternatives.

<div class="ref-item" id="otel-NumberValue"><a class="ref-name" href="#otel-NumberValue">otel.NumberValue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood#L10" target="_blank" rel="noopener" title="otel.NumberValue on GitHub">pkg/otel/metrics.blood ↗</a></div>

```blood sig
pub enum otel.NumberValue { Float (f64), Int (i64) }
```

Numeric value carried by a `NumberDataPoint` (`oneof value` in OTLP).

<div class="ref-item" id="otel-SamplingDecision"><a class="ref-name" href="#otel-SamplingDecision">otel.SamplingDecision</a><a class="ref-of" href="#of-otel-SamplingDecision">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L12" target="_blank" rel="noopener" title="otel.SamplingDecision on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub enum otel.SamplingDecision { Drop, RecordOnly, RecordAndSample }
```

Head sampling decision returned by a `Sampler`.

<div class="ref-members" id="of-otel-SamplingDecision">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-SamplingDecision-is_recording" data-of="otel.SamplingDecision"><a class="ref-name" href="#otel-SamplingDecision-is_recording">otel.SamplingDecision.is_recording</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L20" target="_blank" rel="noopener" title="otel.SamplingDecision.is_recording on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub fn otel.SamplingDecision.is_recording(d: SamplingDecision) -> bool
```

Whether a span with decision `d` records attributes/events/links.

<div class="ref-item" id="otel-SamplingDecision-is_sampled" data-of="otel.SamplingDecision"><a class="ref-name" href="#otel-SamplingDecision-is_sampled">otel.SamplingDecision.is_sampled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood#L26" target="_blank" rel="noopener" title="otel.SamplingDecision.is_sampled on GitHub">pkg/otel/sampler.blood ↗</a></div>

```blood sig
pub fn otel.SamplingDecision.is_sampled(d: SamplingDecision) -> bool
```

Whether a span with decision `d` sets the W3C `SAMPLED` trace flag and is exported.

</div>

<div class="ref-item" id="otel-SeverityNumber"><a class="ref-name" href="#otel-SeverityNumber">otel.SeverityNumber</a><a class="ref-of" href="#of-otel-SeverityNumber">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/logs.blood#L6" target="_blank" rel="noopener" title="otel.SeverityNumber on GitHub">pkg/otel/logs.blood ↗</a></div>

```blood sig
pub enum otel.SeverityNumber { Unspecified, Trace, Trace2, Trace3, Trace4, Debug, Debug2, Debug3, Debug4, Info, Info2, Info3, Info4, Warn, Warn2, Warn3, Warn4, Error, Error2, Error3, Error4, Fatal, Fatal2, Fatal3, Fatal4 }
```

OTLP log severity wire values (`TRACE=1` through `FATAL4=24`).

<div class="ref-members" id="of-otel-SeverityNumber">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-SeverityNumber-from_level" data-of="otel.SeverityNumber"><a class="ref-name" href="#otel-SeverityNumber-from_level">otel.SeverityNumber.from_level</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/logs.blood#L67" target="_blank" rel="noopener" title="otel.SeverityNumber.from_level on GitHub">pkg/otel/logs.blood ↗</a></div>

```blood sig
pub fn otel.SeverityNumber.from_level(level: std.log.Level) -> SeverityNumber
```

Maps a `std.log.Level` to its base OTLP `SeverityNumber` (`1`, `5`, `9`, `13`, `17`).

<div class="ref-item" id="otel-SeverityNumber-to_i32" data-of="otel.SeverityNumber"><a class="ref-name" href="#otel-SeverityNumber-to_i32">otel.SeverityNumber.to_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/logs.blood#L35" target="_blank" rel="noopener" title="otel.SeverityNumber.to_i32 on GitHub">pkg/otel/logs.blood ↗</a></div>

```blood sig
pub fn otel.SeverityNumber.to_i32(s: SeverityNumber) -> i32
```

OTLP protobuf enum number for `s`.

</div>

<div class="ref-item" id="otel-SpanKind"><a class="ref-name" href="#otel-SpanKind">otel.SpanKind</a><a class="ref-of" href="#of-otel-SpanKind">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L94" target="_blank" rel="noopener" title="otel.SpanKind on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub enum otel.SpanKind { Unspecified, Internal, Server, Client, Producer, Consumer }
```

OpenTelemetry `SpanKind` matching OTLP wire enum numbers (`0..=5`).

<div class="ref-members" id="of-otel-SpanKind">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-SpanKind-from_i32" data-of="otel.SpanKind"><a class="ref-name" href="#otel-SpanKind-from_i32">otel.SpanKind.from_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L118" target="_blank" rel="noopener" title="otel.SpanKind.from_i32 on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.SpanKind.from_i32(v: i32) -> SpanKind
```

Decodes an OTLP wire enum number to `SpanKind`, defaulting unknown values to `Unspecified`.

<div class="ref-item" id="otel-SpanKind-to_i32" data-of="otel.SpanKind"><a class="ref-name" href="#otel-SpanKind-to_i32">otel.SpanKind.to_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L105" target="_blank" rel="noopener" title="otel.SpanKind.to_i32 on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.SpanKind.to_i32(k: SpanKind) -> i32
```

OTLP wire enum number for `k`.

</div>

<div class="ref-item" id="otel-SpanStatus"><a class="ref-name" href="#otel-SpanStatus">otel.SpanStatus</a><a class="ref-of" href="#of-otel-SpanStatus">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L132" target="_blank" rel="noopener" title="otel.SpanStatus on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub enum otel.SpanStatus { Unset, Ok, Error (str) }
```

Span completion status with OTel precedence rules (`Ok` cannot be overwritten; `Unset` is
ignored on update). Only `Error` carries a description; `""` means no description.

<div class="ref-members" id="of-otel-SpanStatus">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="otel-SpanStatus-update" data-of="otel.SpanStatus"><a class="ref-name" href="#otel-SpanStatus-update">otel.SpanStatus.update</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L140" target="_blank" rel="noopener" title="otel.SpanStatus.update on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.SpanStatus.update(mut st: SpanStatus, move next: SpanStatus)
```

Applies an OTel status transition to `st` in place (`Unset` is ignored; `Ok` locks status).

</div>


## Layers

<div class="ref-item" id="otel-http-LogSink"><a class="ref-name" href="#otel-http-LogSink">otel.http.LogSink</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L346" target="_blank" rel="noopener" title="otel.http.LogSink on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub layer otel.http.LogSink(queue: Queue, min_level: std.log.Level): std.Log needs { std.Log, std.sys.Clock }
```

Self-wrapping `std.Log` layer that queues events and completed sampled spans for OTLP/HTTP
export and forwards every operation downstream. Unsampled spans (W3C sampled flag clear) remain
tracked for child-span and log correlation and are skipped at enqueue without incrementing
`Queue.dropped`, matching `otel.BatchProcessor.on_end`. Spans across `fork` need an explicit
`std.Log.span_at` parent.

Blood's `provide` is lexically scoped, and inside a single `provide { ... }` distinct-service
layers are topologically sorted: providing `std.Log.Null` and `http.Client` alongside
`LogSink` would wire a logging client to `LogSink` and recurse. Always provide
`std.Log.Null` and `http.Client` in an enclosing outer `provide { ... }` block, and
`LogSink(queue, config.min_level)` in a nested inner `provide` block (or inside
`with_worker`'s body).


## Functions

<div class="ref-item" id="otel-decode_export_logs_response"><a class="ref-name" href="#otel-decode_export_logs_response">otel.decode_export_logs_response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/logs_proto.blood#L57" target="_blank" rel="noopener" title="otel.decode_export_logs_response on GitHub">pkg/otel/logs_proto.blood ↗</a></div>

```blood sig
pub fn otel.decode_export_logs_response(data: [u8], options: proto.Options = proto.Options.standard()) -> ExportLogsResponse fails { Error }
```

Decodes an OTLP `ExportLogsServiceResponse`, including merged `partial_success` chunks.
An absent or default-valued partial-success message means full success.

<div class="ref-item" id="otel-decode_export_metrics_response"><a class="ref-name" href="#otel-decode_export_metrics_response">otel.decode_export_metrics_response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics_proto.blood#L205" target="_blank" rel="noopener" title="otel.decode_export_metrics_response on GitHub">pkg/otel/metrics_proto.blood ↗</a></div>

```blood sig
pub fn otel.decode_export_metrics_response(data: [u8], options: proto.Options = proto.Options.standard()) -> ExportMetricsResponse fails { Error }
```

Decodes an OTLP `ExportMetricsServiceResponse`, including merged `partial_success` chunks.
An absent or default-valued partial-success message means full success.

<div class="ref-item" id="otel-decode_export_trace_request"><a class="ref-name" href="#otel-decode_export_trace_request">otel.decode_export_trace_request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_proto.blood#L1376" target="_blank" rel="noopener" title="otel.decode_export_trace_request on GitHub">pkg/otel/trace_proto.blood ↗</a></div>

```blood sig
pub fn otel.decode_export_trace_request(data: [u8], options: proto.Options = proto.Options.standard()) -> ExportTraceRequest fails { Error }
```

Decodes an OTLP/Protobuf `ExportTraceServiceRequest` from raw wire bytes.
Repeated singular embedded messages merge in wire order and cumulative cloned scope bytes are bounded.
Fails with `Error.InvalidTraceId` or `Error.InvalidSpanId` on missing, all-zero, or wrong-length
span/link IDs (16 B `trace_id`, 8 B `span_id`), or a `parent_span_id` whose length is neither 0
nor 8 bytes (absent, 0-byte, and all-zero 8-byte `parent_span_id` decode as `.None`).
Empty `ArrayValue`s decode as `AttrValue.StrArray([])`; homogeneous scalar arrays keep their
typed `*Array` variant; mixed-type arrays, `Bytes` elements, and nested `ArrayValue`s decode as
`AttrValue.AnyArray`. Attributes containing `kvlist_value` or an unset `AnyValue` (directly or
inside an `ArrayValue`) are omitted as a whole with `dropped_attributes_count` unchanged.

<div class="ref-item" id="otel-decode_export_trace_response"><a class="ref-name" href="#otel-decode_export_trace_response">otel.decode_export_trace_response</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_proto.blood#L1461" target="_blank" rel="noopener" title="otel.decode_export_trace_response on GitHub">pkg/otel/trace_proto.blood ↗</a></div>

```blood sig
pub fn otel.decode_export_trace_response(data: [u8], options: proto.Options = proto.Options.standard()) -> ExportTraceResponse fails { Error }
```

Decodes an OTLP/Protobuf `ExportTraceServiceResponse` (including `partial_success`).

<div class="ref-item" id="otel-decode_export_trace_response_json"><a class="ref-name" href="#otel-decode_export_trace_response_json">otel.decode_export_trace_response_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_json.blood#L511" target="_blank" rel="noopener" title="otel.decode_export_trace_response_json on GitHub">pkg/otel/trace_json.blood ↗</a></div>

```blood sig
pub fn otel.decode_export_trace_response_json(data: [u8]) -> ExportTraceResponse fails { Error }
```

Decodes an OTLP/HTTP JSON `ExportTraceServiceResponse` (including `partialSuccess`,
accepting `rejectedSpans` as a quoted Proto3 int64 string or JSON number with an exact
non-negative integral value, including exponent notation and trailing-zero decimals; `-0`
remains rejected and quoted leading zeros like `"01"` are rejected).
Reads `DocNode` accessors directly without converting to `std.json.Value`, and rejects
wrong JSON types instead of silently ignoring them.

<div class="ref-item" id="otel-encode_export_logs_request"><a class="ref-name" href="#otel-encode_export_logs_request">otel.encode_export_logs_request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/logs_proto.blood#L41" target="_blank" rel="noopener" title="otel.encode_export_logs_request on GitHub">pkg/otel/logs_proto.blood ↗</a></div>

```blood sig
pub fn otel.encode_export_logs_request(request: ExportLogsRequest) -> Vec<u8>
```

Encodes an OTLP `ExportLogsServiceRequest` using the exact v1 field numbers.
Request-level schema URLs are explicit; resource and scope schema URLs are not inherited.

<div class="ref-item" id="otel-encode_export_metrics_request"><a class="ref-name" href="#otel-encode_export_metrics_request">otel.encode_export_metrics_request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics_proto.blood#L188" target="_blank" rel="noopener" title="otel.encode_export_metrics_request on GitHub">pkg/otel/metrics_proto.blood ↗</a></div>

```blood sig
pub fn otel.encode_export_metrics_request(request: ExportMetricsRequest) -> Vec<u8> fails { Error }
```

Validates and encodes an OTLP `ExportMetricsServiceRequest` using exact v1 field numbers.
Request-level schema URLs are explicit; resource and scope schema URLs are not inherited.
Fails with `Error.Encode` on an empty `Metric.name`, `.Unspecified` `aggregation_temporality`
on `Sum` or `Histogram`, zero `time_unix_nano`, a missing `NumberDataPoint.value` without
`DATA_POINT_FLAG_NO_RECORDED_VALUE` (flags bit 0), a non-zero or NaN histogram `sum` when `count == 0`, NaN
or `min > max` histogram extrema, or (when either distribution array is non-empty)
`bucket_counts.len() != explicit_bounds.len() + 1`, non-finite or non-strictly-increasing
`explicit_bounds`, or `bucket_counts` that overflow `u64` or do not sum to `count`.

<div class="ref-item" id="otel-encode_export_trace_json"><a class="ref-name" href="#otel-encode_export_trace_json">otel.encode_export_trace_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_json.blood#L377" target="_blank" rel="noopener" title="otel.encode_export_trace_json on GitHub">pkg/otel/trace_json.blood ↗</a></div>

```blood sig
pub fn otel.encode_export_trace_json(req: ExportTraceRequest) -> str
```

Encodes `req` as an OTLP/HTTP JSON string.

<div class="ref-item" id="otel-encode_export_trace_json_into"><a class="ref-name" href="#otel-encode_export_trace_json_into">otel.encode_export_trace_json_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_json.blood#L341" target="_blank" rel="noopener" title="otel.encode_export_trace_json_into on GitHub">pkg/otel/trace_json.blood ↗</a></div>

```blood sig
pub fn otel.encode_export_trace_json_into(req: ExportTraceRequest, mut out: std.bytes.Bytes)
```

Encodes `req` as OTLP/HTTP JSON into `out`.

<div class="ref-item" id="otel-encode_export_trace_request"><a class="ref-name" href="#otel-encode_export_trace_request">otel.encode_export_trace_request</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_proto.blood#L704" target="_blank" rel="noopener" title="otel.encode_export_trace_request on GitHub">pkg/otel/trace_proto.blood ↗</a></div>

```blood sig
pub fn otel.encode_export_trace_request(req: ExportTraceRequest) -> Vec<u8>
```

Encodes `req` as a standalone OTLP/Protobuf `Vec<u8>`.

<div class="ref-item" id="otel-encode_export_trace_request_into"><a class="ref-name" href="#otel-encode_export_trace_request_into">otel.encode_export_trace_request_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_proto.blood#L656" target="_blank" rel="noopener" title="otel.encode_export_trace_request_into on GitHub">pkg/otel/trace_proto.blood ↗</a></div>

```blood sig
pub fn otel.encode_export_trace_request_into(req: ExportTraceRequest, mut out: std.bytes.Bytes)
```

Encodes `req` into OTLP/Protobuf wire bytes, appending into `out` (single-pass size cache,
exact pre-reservation, zero redundant `size_span` walks).

<div class="ref-item" id="otel-encode_spans_json"><a class="ref-name" href="#otel-encode_spans_json">otel.encode_spans_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_json.blood#L481" target="_blank" rel="noopener" title="otel.encode_spans_json on GitHub">pkg/otel/trace_json.blood ↗</a></div>

```blood sig
pub fn otel.encode_spans_json(resource: Resource, spans: [SpanData]) -> str
```

Encodes `(resource, spans)` as a standalone OTLP/HTTP JSON string.

<div class="ref-item" id="otel-encode_spans_json_into"><a class="ref-name" href="#otel-encode_spans_json_into">otel.encode_spans_json_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_json.blood#L384" target="_blank" rel="noopener" title="otel.encode_spans_json_into on GitHub">pkg/otel/trace_json.blood ↗</a></div>

```blood sig
pub fn otel.encode_spans_json_into(resource: Resource, spans: [SpanData], mut out: std.bytes.Bytes)
```

Encodes `(resource, spans)` directly into OTLP/HTTP JSON bytes inside `out`, grouping by scope.

<div class="ref-item" id="otel-encode_spans_proto"><a class="ref-name" href="#otel-encode_spans_proto">otel.encode_spans_proto</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_proto.blood#L844" target="_blank" rel="noopener" title="otel.encode_spans_proto on GitHub">pkg/otel/trace_proto.blood ↗</a></div>

```blood sig
pub fn otel.encode_spans_proto(resource: Resource, spans: [SpanData]) -> Vec<u8>
```

Encodes `(resource, spans)` as a standalone OTLP/Protobuf `Vec<u8>`.

<div class="ref-item" id="otel-encode_spans_proto_into"><a class="ref-name" href="#otel-encode_spans_proto_into">otel.encode_spans_proto_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_proto.blood#L733" target="_blank" rel="noopener" title="otel.encode_spans_proto_into on GitHub">pkg/otel/trace_proto.blood ↗</a></div>

```blood sig
pub fn otel.encode_spans_proto_into(resource: Resource, spans: [SpanData], mut out: std.bytes.Bytes)
```

Encodes `(resource, spans)` directly into OTLP/Protobuf wire bytes inside `out`, grouping spans
by `InstrumentationScope` without cloning `SpanData`.

<div class="ref-item" id="otel-extract_trace_context_from_str"><a class="ref-name" href="#otel-extract_trace_context_from_str">otel.extract_trace_context_from_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L99" target="_blank" rel="noopener" title="otel.extract_trace_context_from_str on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.extract_trace_context_from_str(traceparent: str, tracestate: str) -> Option<TraceContext>
```

Extracts a remote `TraceContext` from raw `traceparent` and optional `tracestate` strings,
delegating `traceparent` parsing to `std.log.SpanContext.parse_traceparent` (version `00`
preserves all 8 flag bits including `TRACE_FLAG_RANDOM`; future versions `01..=fe` mask flags
to `TRACE_FLAG_SAMPLED` per W3C Trace Context Level 1).
Returns `.None` if `traceparent` is missing or invalid; an invalid `tracestate` is ignored
per W3C Trace Context §3.3.1 so the trace context still propagates.

<div class="ref-item" id="otel-grpc-extract_baggage"><a class="ref-name" href="#otel-grpc-extract_baggage">otel.grpc.extract_baggage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/propagate.blood#L54" target="_blank" rel="noopener" title="otel.grpc.extract_baggage on GitHub">pkg/otel/grpc/propagate.blood ↗</a></div>

```blood sig
pub fn otel.grpc.extract_baggage(metadata: grpc.Metadata) -> otel.Baggage
```

Extracts W3C `baggage` from `grpc.Metadata`, merging multiple `baggage` entries in order via
`otel.Baggage.Parser` over stored raw bytes under the cumulative raw-byte cap.

<div class="ref-item" id="otel-grpc-extract_trace_context"><a class="ref-name" href="#otel-grpc-extract_trace_context">otel.grpc.extract_trace_context</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/propagate.blood#L29" target="_blank" rel="noopener" title="otel.grpc.extract_trace_context on GitHub">pkg/otel/grpc/propagate.blood ↗</a></div>

```blood sig
pub fn otel.grpc.extract_trace_context(metadata: grpc.Metadata) -> Option<otel.TraceContext>
```

Extracts a remote W3C `TraceContext` from `grpc.Metadata` (joining multiple `tracestate`
entries in order with `,`), delegating parsing and malformed-`tracestate` fallback to
`otel.extract_trace_context_from_str`. Returns `.None` if `traceparent` is missing,
duplicated, or malformed.

<div class="ref-item" id="otel-grpc-inject_baggage"><a class="ref-name" href="#otel-grpc-inject_baggage">otel.grpc.inject_baggage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/propagate.blood#L42" target="_blank" rel="noopener" title="otel.grpc.inject_baggage on GitHub">pkg/otel/grpc/propagate.blood ↗</a></div>

```blood sig
pub fn otel.grpc.inject_baggage(bag: otel.Baggage, mut metadata: grpc.Metadata) fails { otel.Error }
```

Injects W3C `baggage` into `grpc.Metadata` when non-empty, replacing any existing `baggage`
entries. Empty baggage is a no-op; if a non-empty `bag` serializes to an empty header (for
example, when its first member exceeds `otel.BAGGAGE_MAX_BYTES`), existing `baggage` entries
are removed so stale baggage is not forwarded.

<div class="ref-item" id="otel-grpc-inject_trace_context"><a class="ref-name" href="#otel-grpc-inject_trace_context">otel.grpc.inject_trace_context</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/propagate.blood#L14" target="_blank" rel="noopener" title="otel.grpc.inject_trace_context on GitHub">pkg/otel/grpc/propagate.blood ↗</a></div>

```blood sig
pub fn otel.grpc.inject_trace_context(ctx: otel.TraceContext, mut metadata: grpc.Metadata) fails { otel.Error }
```

Injects W3C `traceparent` into `grpc.Metadata` (replacing any existing entries), setting
`tracestate` when non-empty and removing any existing `tracestate` entries when empty.

<div class="ref-item" id="otel-http-drain_once"><a class="ref-name" href="#otel-http-drain_once">otel.http.drain_once</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L720" target="_blank" rel="noopener" title="otel.http.drain_once on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub fn otel.http.drain_once(queue: Queue, config: LogSink.Config) -> u64 needs { http.Client, std.sys.Clock } fails { Error }
```

Validates `config` upfront, pops one batch (up to `min(config.batch_size, queue.capacity())`)
without waiting for new queue items, then runs the HTTP export and any retry backoff sleeps
synchronously. Fails before popping any items when `config` is invalid.

Because `provide` is strictly lexical, provide `std.Log.Null` and `http.Client` in an
enclosing outer `provide` block outside `LogSink` so a logging `http.Client` cannot recurse.

<div class="ref-item" id="otel-http-extract_baggage"><a class="ref-name" href="#otel-http-extract_baggage">otel.http.extract_baggage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/propagate.blood#L115" target="_blank" rel="noopener" title="otel.http.extract_baggage on GitHub">pkg/otel/http/propagate.blood ↗</a></div>

```blood sig
pub fn otel.http.extract_baggage(headers: http.ClientHeaders) -> otel.Baggage
```

Extracts W3C `baggage` directly from `http.ClientHeaders` raw entries (merging multiple headers).

<div class="ref-item" id="otel-http-extract_trace_context"><a class="ref-name" href="#otel-http-extract_trace_context">otel.http.extract_trace_context</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/propagate.blood#L65" target="_blank" rel="noopener" title="otel.http.extract_trace_context on GitHub">pkg/otel/http/propagate.blood ↗</a></div>

```blood sig
pub fn otel.http.extract_trace_context(headers: http.ClientHeaders) -> Option<otel.TraceContext>
```

Extracts a remote W3C `TraceContext` directly from `http.ClientHeaders` raw byte entries
(combining multiple `tracestate` headers without intermediate `str` or `Vec<str>` copies),
delegating `traceparent` parsing to `std.log.SpanContext.parse_traceparent` (version `00`
preserves all 8 flag bits; future versions `01..=fe` mask flags to `TRACE_FLAG_SAMPLED` per
W3C Trace Context Level 1).
Returns `.None` if `traceparent` is missing, duplicated, or malformed.

<div class="ref-item" id="otel-http-inject_baggage"><a class="ref-name" href="#otel-http-inject_baggage">otel.http.inject_baggage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/propagate.blood#L107" target="_blank" rel="noopener" title="otel.http.inject_baggage on GitHub">pkg/otel/http/propagate.blood ↗</a></div>

```blood sig
pub fn otel.http.inject_baggage(bag: otel.Baggage, mut headers: http.ClientHeaders) fails { otel.Error }
```

Injects W3C `baggage` into `http.ClientHeaders` when non-empty.

<div class="ref-item" id="otel-http-inject_trace_context"><a class="ref-name" href="#otel-http-inject_trace_context">otel.http.inject_trace_context</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/propagate.blood#L21" target="_blank" rel="noopener" title="otel.http.inject_trace_context on GitHub">pkg/otel/http/propagate.blood ↗</a></div>

```blood sig
pub fn otel.http.inject_trace_context(ctx: otel.TraceContext, mut headers: http.ClientHeaders) fails { otel.Error }
```

Injects W3C `traceparent` into `http.ClientHeaders`, setting `tracestate` when non-empty and
removing any existing `tracestate` entries when empty.
Formats `traceparent` on the stack via `std.log.SpanContext.to_traceparent_bytes` without
intermediate heap allocations, and formats `tracestate` on the stack up to 256 bytes.

<div class="ref-item" id="otel-http-is_retryable_status"><a class="ref-name" href="#otel-http-is_retryable_status">otel.http.is_retryable_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/config.blood#L285" target="_blank" rel="noopener" title="otel.http.is_retryable_status on GitHub">pkg/otel/http/config.blood ↗</a></div>

```blood sig
pub fn otel.http.is_retryable_status(status: u16) -> bool
```

Whether HTTP `status` is retryable under the OTLP/HTTP specification (`429`, `502`, `503`, `504`).

<div class="ref-item" id="otel-http-logs_url"><a class="ref-name" href="#otel-http-logs_url">otel.http.logs_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/config.blood#L266" target="_blank" rel="noopener" title="otel.http.logs_url on GitHub">pkg/otel/http/config.blood ↗</a></div>

```blood sig
pub fn otel.http.logs_url(endpoint: str) -> str
```

OTLP/HTTP logs URL for `endpoint`, trimming OWS, stripping trailing slashes, and appending
`/v1/logs` unless already present.

<div class="ref-item" id="otel-http-metrics_url"><a class="ref-name" href="#otel-http-metrics_url">otel.http.metrics_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/config.blood#L260" target="_blank" rel="noopener" title="otel.http.metrics_url on GitHub">pkg/otel/http/config.blood ↗</a></div>

```blood sig
pub fn otel.http.metrics_url(endpoint: str) -> str
```

OTLP/HTTP metrics URL for `endpoint`, trimming OWS, stripping trailing slashes, and appending
`/v1/metrics` unless already present.

<div class="ref-item" id="otel-http-run_worker"><a class="ref-name" href="#otel-http-run_worker">otel.http.run_worker</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L803" target="_blank" rel="noopener" title="otel.http.run_worker on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub fn otel.http.run_worker(queue: Queue, config: LogSink.Config, owner_tid: Option<u64> = .None) needs { http.Client, std.sys.Clock } fails { Error }
```

Validates `config` upfront (before checking `owner_tid`), then runs the background worker loop
until `queue` closes and drains (or `shutdown_timeout` expires). `owner_tid` guards against
inline `fork`: when running on the owner thread while `queue` is still open, returns
immediately so the caller drains queued items after shutdown.

Because `provide` is strictly lexical, provide `std.Log.Null` and `http.Client` in an
enclosing outer `provide` block outside `LogSink` so a logging `http.Client` cannot recurse.

<div class="ref-item" id="otel-http-traces_url"><a class="ref-name" href="#otel-http-traces_url">otel.http.traces_url</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/config.blood#L254" target="_blank" rel="noopener" title="otel.http.traces_url on GitHub">pkg/otel/http/config.blood ↗</a></div>

```blood sig
pub fn otel.http.traces_url(endpoint: str) -> str
```

OTLP/HTTP traces URL for `endpoint`, trimming OWS, stripping trailing slashes, and appending
`/v1/traces` unless already present.

<div class="ref-item" id="otel-http-with_worker"><a class="ref-name" href="#otel-http-with_worker">otel.http.with_worker</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood#L859" target="_blank" rel="noopener" title="otel.http.with_worker on GitHub">pkg/otel/http/sink.blood ↗</a></div>

```blood sig
pub fn otel.http.with_worker<R: ?Discard>(queue: Queue, config: LogSink.Config, body: () -> R from { body } fails E) -> R needs { http.Client, std.sys.Clock, std.tasks.Tasks } fails { Error, E }
```

Validates `config` upfront (failing before forking, running `body`, or closing `queue`), then
runs `body` alongside a scoped background exporter worker, shutting `queue` down, joining the
worker, and draining any remaining items on `defer` (both on return and on failure), including
when `fork` runs inline on the owner thread.

An already-in-flight steady-state HTTP request may finish up to the remaining
`config.logs.timeout` or `config.traces.timeout` (default 10 s total per export) past
`config.shutdown_timeout` (and an active backoff sleep slice up to 50 ms), while response-body
reads and subsequent retries obey the earlier of the per-export `timeout` and the shared
`config.shutdown_timeout` deadline (and subsequent batches obey `config.shutdown_timeout`).

Because Blood's `provide` is strictly lexical, a helper function cannot inject `LogSink` into
a caller-supplied closure; install `LogSink(queue, config.min_level)` inside `body`
(alongside any other `pkg/log` sinks such as `log.Stderr`), while providing `std.Log.Null`
and `http.Client` in an enclosing outer `provide` block so a logging `http.Client` captures
`std.Log.Null` instead of `LogSink`:

```blood
provide { std.sys.Host, std.Log.Null, tls.Disabled, http.DnsLookup, http.ClientFetch(config.client_fetch_config()), std.tasks.PoolTasks } {
    otel.http.with_worker<u64>(queue, config, { =>
        provide { otel.http.LogSink(queue, config.min_level) } {
            std.Log.info("hello")
            0u64
        }
    })?
}
```

Replace `tls.Disabled` with a TLS backend such as `tls.Unaudited` (unaudited) when exporting
over HTTPS; callers must declare a direct `tls` dependency to name either layer.

<div class="ref-item" id="otel-is_valid_baggage_key"><a class="ref-name" href="#otel-is_valid_baggage_key">otel.is_valid_baggage_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L183" target="_blank" rel="noopener" title="otel.is_valid_baggage_key on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.is_valid_baggage_key(key: str) -> bool
```

Whether `key` is a valid HTTP token per RFC 9110 / W3C Baggage.

<div class="ref-item" id="otel-is_valid_tracestate_key"><a class="ref-name" href="#otel-is_valid_tracestate_key">otel.is_valid_tracestate_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L135" target="_blank" rel="noopener" title="otel.is_valid_tracestate_key on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub fn otel.is_valid_tracestate_key(key: str) -> bool
```

Validates a W3C `tracestate` key (simple key `<= 256` or `tenant@system` `<= 241 + 1 + 14`).

<div class="ref-item" id="otel-is_valid_tracestate_value"><a class="ref-name" href="#otel-is_valid_tracestate_value">otel.is_valid_tracestate_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L162" target="_blank" rel="noopener" title="otel.is_valid_tracestate_value on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub fn otel.is_valid_tracestate_value(value: str) -> bool
```

Validates a W3C `tracestate` value (`1..=256` printable ASCII excluding `,` and `=`,
with no trailing space).

<div class="ref-item" id="otel-parse_baggage"><a class="ref-name" href="#otel-parse_baggage">otel.parse_baggage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L301" target="_blank" rel="noopener" title="otel.parse_baggage on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.parse_baggage(header: str) -> Baggage
```

Parses a single W3C `baggage` header string into `Baggage`, ignoring malformed members per
W3C Baggage section 3.2, replacing invalid percent-decoded UTF-8 sequences with `U+FFFD` per
section 3.3.1.3, and enforcing the 180-entry / 8192-byte bounds without truncating mid-member.

<div class="ref-item" id="otel-parse_headers_env"><a class="ref-name" href="#otel-parse_headers_env">otel.parse_headers_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/config.blood#L105" target="_blank" rel="noopener" title="otel.parse_headers_env on GitHub">pkg/otel/config.blood ↗</a></div>

```blood sig
pub fn otel.parse_headers_env(raw: str) -> Vec<Header> fails { Error }
```

Parses comma-separated `key=value` header pairs from `OTEL_EXPORTER_OTLP_*_HEADERS`.
Trims OWS around segments, keys, and values, and skips empty segments. Fails strictly
with a static `Error.InvalidConfig` message on a missing `=`, empty key, or key that is not
an RFC 9110 token, never echoing the input, key, or value. Values are percent-decoded with
`+` kept literal; malformed `%` escapes or decoded bytes that are not valid UTF-8 fall back
to the raw UTF-8 value slice.

<div class="ref-item" id="otel-parse_timeout_env"><a class="ref-name" href="#otel-parse_timeout_env">otel.parse_timeout_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/config.blood#L122" target="_blank" rel="noopener" title="otel.parse_timeout_env on GitHub">pkg/otel/config.blood ↗</a></div>

```blood sig
pub fn otel.parse_timeout_env(raw: str) -> std.time.Duration fails { Error }
```

Parses a positive decimal millisecond timeout from `OTEL_EXPORTER_OTLP_*_TIMEOUT`.
Rejects empty, signed, non-digit, trailing-byte, overflowing, `0`, and values above
`std.i64.MAX / 1_000_000` (`9_223_372_036_854`) with `Error.InvalidConfig` instead of
silently clamping to `std.i64.MAX` nanoseconds.

<div class="ref-item" id="otel-parse_tracestate"><a class="ref-name" href="#otel-parse_tracestate">otel.parse_tracestate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L89" target="_blank" rel="noopener" title="otel.parse_tracestate on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.parse_tracestate(header: str) -> TraceState fails { Error }
```

Parses a W3C `tracestate` header value strictly. Rejects malformed members, duplicate keys,
or headers exceeding 32 members.

<div class="ref-item" id="otel-parse_tracestate_bytes"><a class="ref-name" href="#otel-parse_tracestate_bytes">otel.parse_tracestate_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L32" target="_blank" rel="noopener" title="otel.parse_tracestate_bytes on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub fn otel.parse_tracestate_bytes(b: [u8]) -> TraceState fails { Error }
```

Parses raw W3C `tracestate` header bytes strictly without requiring an intermediate `str`.
Pre-counts members for exact capacity and validates ASCII bytes before string creation.
Rejects malformed members, duplicate keys, or headers exceeding 32 members.

<div class="ref-item" id="otel-resource_from_env"><a class="ref-name" href="#otel-resource_from_env">otel.resource_from_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/config.blood#L165" target="_blank" rel="noopener" title="otel.resource_from_env on GitHub">pkg/otel/config.blood ↗</a></div>

```blood sig
pub fn otel.resource_from_env() -> Resource needs { std.sys.Env }
```

Builds a `Resource` by merging `OTEL_RESOURCE_ATTRIBUTES` and `OTEL_SERVICE_NAME` on top of
`Resource.standard()`.

`OTEL_SERVICE_NAME` is OWS-trimmed (ASCII space and tab); empty or OWS-only values are
treated as unset. Precedence for `service.name` is `OTEL_SERVICE_NAME`, then `service.name`
in `OTEL_RESOURCE_ATTRIBUTES` (even if empty, matching `Resource.merge`), then
`"unknown_service"`. The four `Resource.standard()`
keys reserve slots inside the 128-attribute cap so they always survive; environment overrides
of those four keys replace them in place (even past 124 other keys), while additional distinct
keys beyond 128 increment `dropped_attributes_count`.

Because the returned resource always includes `service.name` (defaulting to
`"unknown_service"`) and `telemetry.sdk.*`, combine it with explicit code attributes via
`resource_from_env().merge(explicit)` rather than `explicit.merge(resource_from_env())`,
which would overwrite `explicit`'s `service.name` and `telemetry.sdk.*` with defaults.

<div class="ref-item" id="otel-sdk_disabled_from_env"><a class="ref-name" href="#otel-sdk_disabled_from_env">otel.sdk_disabled_from_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/config.blood#L143" target="_blank" rel="noopener" title="otel.sdk_disabled_from_env on GitHub">pkg/otel/config.blood ↗</a></div>

```blood sig
pub fn otel.sdk_disabled_from_env() -> bool needs { std.sys.Env }
```

Returns `true` when `OTEL_SDK_DISABLED` (trimmed of ASCII space and tab, matching `pkg/otel`'s
OWS convention) equals `"true"` ASCII case-insensitively, and `false` when unset, blank,
non-UTF-8, or set to any other value.

This is a standalone helper: `Sampler.from_env`, `Tracer.new`, and exporters do not read it
automatically, so callers must check it and skip telemetry setup or export themselves.

<div class="ref-item" id="otel-truncate_utf8"><a class="ref-name" href="#otel-truncate_utf8">otel.truncate_utf8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L165" target="_blank" rel="noopener" title="otel.truncate_utf8 on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.truncate_utf8(s: str, max_len: u32) -> str
```

Truncates `s` to at most `max_len` bytes on a valid UTF-8 code-point boundary.
Returns `s.clone()` unchanged when `max_len == 0` or `s.len() <= max_len`.

<div class="ref-item" id="otel-upsert_attribute"><a class="ref-name" href="#otel-upsert_attribute">otel.upsert_attribute</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood#L210" target="_blank" rel="noopener" title="otel.upsert_attribute on GitHub">pkg/otel/attribute.blood ↗</a></div>

```blood sig
pub fn otel.upsert_attribute(mut attrs: Vec<Attribute>, key: str, move val: AttrValue, max_attrs: u32, max_val_len: u32) -> bool
```

Inserts or updates `(key, val)` in `attrs` respecting `max_attrs` and `max_val_len`.
Returns `true` when stored, `false` when dropped due to `max_attrs` (existing keys update in place).


## Constants

<div class="ref-item" id="otel-BAGGAGE_MAX_BYTES"><a class="ref-name" href="#otel-BAGGAGE_MAX_BYTES">otel.BAGGAGE_MAX_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L13" target="_blank" rel="noopener" title="otel.BAGGAGE_MAX_BYTES on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub const otel.BAGGAGE_MAX_BYTES: u64
```

<div class="ref-item" id="otel-BAGGAGE_MAX_ENTRIES"><a class="ref-name" href="#otel-BAGGAGE_MAX_ENTRIES">otel.BAGGAGE_MAX_ENTRIES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L12" target="_blank" rel="noopener" title="otel.BAGGAGE_MAX_ENTRIES on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub const otel.BAGGAGE_MAX_ENTRIES: u64
```

W3C Baggage limits (180 list members, 8192 bytes total).

<div class="ref-item" id="otel-DATA_POINT_FLAG_NO_RECORDED_VALUE"><a class="ref-name" href="#otel-DATA_POINT_FLAG_NO_RECORDED_VALUE">otel.DATA_POINT_FLAG_NO_RECORDED_VALUE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood#L6" target="_blank" rel="noopener" title="otel.DATA_POINT_FLAG_NO_RECORDED_VALUE on GitHub">pkg/otel/metrics.blood ↗</a></div>

```blood sig
pub const otel.DATA_POINT_FLAG_NO_RECORDED_VALUE: u32
```

OTLP `DataPointFlags` bit (`0x1`) marking a point with no recorded value, allowing a
`NumberDataPoint` to omit `value` (`.None`).

<div class="ref-item" id="otel-DEFAULT_MAX_EXPORT_BATCH_SIZE"><a class="ref-name" href="#otel-DEFAULT_MAX_EXPORT_BATCH_SIZE">otel.DEFAULT_MAX_EXPORT_BATCH_SIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L9" target="_blank" rel="noopener" title="otel.DEFAULT_MAX_EXPORT_BATCH_SIZE on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub const otel.DEFAULT_MAX_EXPORT_BATCH_SIZE: u64
```

Default maximum spans per export batch (OTel SDK spec default: 512).

<div class="ref-item" id="otel-DEFAULT_MAX_QUEUE_SIZE"><a class="ref-name" href="#otel-DEFAULT_MAX_QUEUE_SIZE">otel.DEFAULT_MAX_QUEUE_SIZE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L6" target="_blank" rel="noopener" title="otel.DEFAULT_MAX_QUEUE_SIZE on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub const otel.DEFAULT_MAX_QUEUE_SIZE: u64
```

Default bounded batch queue size (OTel SDK spec default: 2048).

<div class="ref-item" id="otel-DEFAULT_SCHEDULED_DELAY_MS"><a class="ref-name" href="#otel-DEFAULT_SCHEDULED_DELAY_MS">otel.DEFAULT_SCHEDULED_DELAY_MS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood#L12" target="_blank" rel="noopener" title="otel.DEFAULT_SCHEDULED_DELAY_MS on GitHub">pkg/otel/span.blood ↗</a></div>

```blood sig
pub const otel.DEFAULT_SCHEDULED_DELAY_MS: u64
```

Default scheduled batch flush interval in milliseconds (OTel SDK spec default: 5000 ms).

<div class="ref-item" id="otel-grpc-LOGS_PATH"><a class="ref-name" href="#otel-grpc-LOGS_PATH">otel.grpc.LOGS_PATH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/grpc.blood#L13" target="_blank" rel="noopener" title="otel.grpc.LOGS_PATH on GitHub">pkg/otel/grpc/grpc.blood ↗</a></div>

```blood sig
pub const otel.grpc.LOGS_PATH: str
```

Exact OTLP logs unary service method from `collector/logs/v1/logs_service.proto`.

<div class="ref-item" id="otel-grpc-METRICS_PATH"><a class="ref-name" href="#otel-grpc-METRICS_PATH">otel.grpc.METRICS_PATH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/grpc.blood#L10" target="_blank" rel="noopener" title="otel.grpc.METRICS_PATH on GitHub">pkg/otel/grpc/grpc.blood ↗</a></div>

```blood sig
pub const otel.grpc.METRICS_PATH: str
```

Exact OTLP metrics unary service method from `collector/metrics/v1/metrics_service.proto`.

<div class="ref-item" id="otel-grpc-TRACE_PATH"><a class="ref-name" href="#otel-grpc-TRACE_PATH">otel.grpc.TRACE_PATH</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/grpc.blood#L7" target="_blank" rel="noopener" title="otel.grpc.TRACE_PATH on GitHub">pkg/otel/grpc/grpc.blood ↗</a></div>

```blood sig
pub const otel.grpc.TRACE_PATH: str
```

Exact OTLP trace unary service method from `collector/trace/v1/trace_service.proto`.

<div class="ref-item" id="otel-HEADER_BAGGAGE"><a class="ref-name" href="#otel-HEADER_BAGGAGE">otel.HEADER_BAGGAGE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L9" target="_blank" rel="noopener" title="otel.HEADER_BAGGAGE on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub const otel.HEADER_BAGGAGE: str
```

<div class="ref-item" id="otel-HEADER_TRACEPARENT"><a class="ref-name" href="#otel-HEADER_TRACEPARENT">otel.HEADER_TRACEPARENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L7" target="_blank" rel="noopener" title="otel.HEADER_TRACEPARENT on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub const otel.HEADER_TRACEPARENT: str
```

Canonical lowercase W3C header names.

<div class="ref-item" id="otel-HEADER_TRACESTATE"><a class="ref-name" href="#otel-HEADER_TRACESTATE">otel.HEADER_TRACESTATE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood#L8" target="_blank" rel="noopener" title="otel.HEADER_TRACESTATE on GitHub">pkg/otel/propagate.blood ↗</a></div>

```blood sig
pub const otel.HEADER_TRACESTATE: str
```

<div class="ref-item" id="otel-TRACE_FLAG_RANDOM"><a class="ref-name" href="#otel-TRACE_FLAG_RANDOM">otel.TRACE_FLAG_RANDOM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L30" target="_blank" rel="noopener" title="otel.TRACE_FLAG_RANDOM on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub const otel.TRACE_FLAG_RANDOM: u8
```

Random trace-id flag bit (`0x02`, W3C Trace Context Level 2).
Preserved on version-`00` `traceparent` headers; `std.log.SpanContext.parse_traceparent`
masks future versions (`01..=fe`) to `TRACE_FLAG_SAMPLED` per Level 1.

<div class="ref-item" id="otel-TRACE_FLAG_SAMPLED"><a class="ref-name" href="#otel-TRACE_FLAG_SAMPLED">otel.TRACE_FLAG_SAMPLED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L25" target="_blank" rel="noopener" title="otel.TRACE_FLAG_SAMPLED on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub const otel.TRACE_FLAG_SAMPLED: u8
```

Sampled trace-flag bit (`0x01`, W3C Trace Context).

<div class="ref-item" id="otel-TRACESTATE_MAX_ENTRIES"><a class="ref-name" href="#otel-TRACESTATE_MAX_ENTRIES">otel.TRACESTATE_MAX_ENTRIES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L6" target="_blank" rel="noopener" title="otel.TRACESTATE_MAX_ENTRIES on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub const otel.TRACESTATE_MAX_ENTRIES: u64
```

Maximum number of `tracestate` list members permitted by W3C Trace Context.

<div class="ref-item" id="otel-TRACESTATE_MAX_FIELD_LEN"><a class="ref-name" href="#otel-TRACESTATE_MAX_FIELD_LEN">otel.TRACESTATE_MAX_FIELD_LEN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood#L9" target="_blank" rel="noopener" title="otel.TRACESTATE_MAX_FIELD_LEN on GitHub">pkg/otel/id.blood ↗</a></div>

```blood sig
pub const otel.TRACESTATE_MAX_FIELD_LEN: u64
```

Maximum length in bytes of a `tracestate` key or value.

<div class="ref-item" id="otel-USER_AGENT"><a class="ref-name" href="#otel-USER_AGENT">otel.USER_AGENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/config.blood#L6" target="_blank" rel="noopener" title="otel.USER_AGENT on GitHub">pkg/otel/config.blood ↗</a></div>

```blood sig
pub const otel.USER_AGENT: str
```

OTLP exporter `User-Agent` product token (`OTel-OTLP-Exporter-blood/<version>`), matching
`telemetry.sdk.language` and `telemetry.sdk.version` from `Resource.standard`.


## Trait implementations

<p class="ref-impls"><code id="otel-Eq_for_AggregationTemporality">std.Eq for otel.AggregationTemporality</code> <code id="otel-Eq_for_Attribute">std.Eq for otel.Attribute</code> <code id="otel-Eq_for_AttrValue">std.Eq for otel.AttrValue</code> <code id="otel-Eq_for_Baggage">std.Eq for otel.Baggage</code> <code id="otel-Eq_for_BaggageEntry">std.Eq for otel.BaggageEntry</code> <code id="otel-Eq_for_BaggageProperty">std.Eq for otel.BaggageProperty</code> <code id="otel-Eq_for_BatchConfig">std.Eq for otel.BatchConfig</code> <code id="otel-Eq_for_BatchStats">std.Eq for otel.BatchStats</code> <code id="otel-Eq_for_Compression">std.Eq for otel.Compression</code> <code id="otel-Eq_for_Error">std.Eq for otel.Error</code> <code id="otel-Eq_for_Event">std.Eq for otel.Event</code> <code id="otel-Eq_for_ExportLogsRequest">std.Eq for otel.ExportLogsRequest</code> <code id="otel-Eq_for_ExportLogsResponse">std.Eq for otel.ExportLogsResponse</code> <code id="otel-Eq_for_ExportMetricsRequest">std.Eq for otel.ExportMetricsRequest</code> <code id="otel-Eq_for_ExportMetricsResponse">std.Eq for otel.ExportMetricsResponse</code> <code id="otel-Eq_for_ExportTraceRequest">std.Eq for otel.ExportTraceRequest</code> <code id="otel-Eq_for_ExportTraceResponse">std.Eq for otel.ExportTraceResponse</code> <code id="otel-Eq_for_Gauge">std.Eq for otel.Gauge</code> <code id="otel-Eq_for_Histogram">std.Eq for otel.Histogram</code> <code id="otel-Eq_for_HistogramDataPoint">std.Eq for otel.HistogramDataPoint</code> <code id="otel-Eq_for_IdGenerator">std.Eq for otel.IdGenerator</code> <code id="otel-Eq_for_Link">std.Eq for otel.Link</code> <code id="otel-Eq_for_Locality">std.Eq for otel.Locality</code> <code id="otel-Eq_for_LogRecord">std.Eq for otel.LogRecord</code> <code id="otel-Eq_for_LogsPartialSuccess">std.Eq for otel.LogsPartialSuccess</code> <code id="otel-Eq_for_MemoryExporter">std.Eq for otel.MemoryExporter</code> <code id="otel-Eq_for_Metric">std.Eq for otel.Metric</code> <code id="otel-Eq_for_MetricData">std.Eq for otel.MetricData</code> <code id="otel-Eq_for_MetricsPartialSuccess">std.Eq for otel.MetricsPartialSuccess</code> <code id="otel-Eq_for_NumberDataPoint">std.Eq for otel.NumberDataPoint</code> <code id="otel-Eq_for_NumberValue">std.Eq for otel.NumberValue</code> <code id="otel-Eq_for_Resource">std.Eq for otel.Resource</code> <code id="otel-Eq_for_ResourceLogs">std.Eq for otel.ResourceLogs</code> <code id="otel-Eq_for_ResourceMetrics">std.Eq for otel.ResourceMetrics</code> <code id="otel-Eq_for_ResourceSpans">std.Eq for otel.ResourceSpans</code> <code id="otel-Eq_for_Sampler">std.Eq for otel.Sampler</code> <code id="otel-Eq_for_SampleRule">std.Eq for otel.SampleRule</code> <code id="otel-Eq_for_SamplingDecision">std.Eq for otel.SamplingDecision</code> <code id="otel-Eq_for_SamplingResult">std.Eq for otel.SamplingResult</code> <code id="otel-Eq_for_Scope">std.Eq for otel.Scope</code> <code id="otel-Eq_for_ScopeLogs">std.Eq for otel.ScopeLogs</code> <code id="otel-Eq_for_ScopeMetrics">std.Eq for otel.ScopeMetrics</code> <code id="otel-Eq_for_ScopeSpans">std.Eq for otel.ScopeSpans</code> <code id="otel-Eq_for_SeverityNumber">std.Eq for otel.SeverityNumber</code> <code id="otel-Eq_for_Span">std.Eq for otel.Span</code> <code id="otel-Eq_for_SpanData">std.Eq for otel.SpanData</code> <code id="otel-Eq_for_SpanKind">std.Eq for otel.SpanKind</code> <code id="otel-Eq_for_SpanLimits">std.Eq for otel.SpanLimits</code> <code id="otel-Eq_for_SpanStatus">std.Eq for otel.SpanStatus</code> <code id="otel-Eq_for_Sum">std.Eq for otel.Sum</code> <code id="otel-Eq_for_TraceContext">std.Eq for otel.TraceContext</code> <code id="otel-Eq_for_TracePartialSuccess">std.Eq for otel.TracePartialSuccess</code> <code id="otel-Eq_for_Tracer">std.Eq for otel.Tracer</code> <code id="otel-Eq_for_TracerConfig">std.Eq for otel.TracerConfig</code> <code id="otel-Eq_for_TraceState">std.Eq for otel.TraceState</code> <code id="otel-Eq_for_TraceStateEntry">std.Eq for otel.TraceStateEntry</code> <code id="otel-grpc-Show_for_Config">std.Show for otel.grpc.Config</code> <code id="otel-grpc-Show_for_Exporter">std.Show for otel.grpc.Exporter</code> <code id="otel-Hash_for_AggregationTemporality">std.Hash for otel.AggregationTemporality</code> <code id="otel-Hash_for_Sampler">std.Hash for otel.Sampler</code> <code id="otel-Hash_for_SampleRule">std.Hash for otel.SampleRule</code> <code id="otel-Hash_for_SamplingDecision">std.Hash for otel.SamplingDecision</code> <code id="otel-Hash_for_SeverityNumber">std.Hash for otel.SeverityNumber</code> <code id="otel-Hash_for_SpanKind">std.Hash for otel.SpanKind</code> <code id="otel-http-Config-Eq_for_Endpoint">std.Eq for otel.http.Config.Endpoint</code> <code id="otel-http-Config-Show_for_Endpoint">std.Show for otel.http.Config.Endpoint</code> <code id="otel-http-Eq_for_Error">std.Eq for otel.http.Error</code> <code id="otel-http-Eq_for_Protocol">std.Eq for otel.http.Protocol</code> <code id="otel-http-Eq_for_Signal">std.Eq for otel.http.Signal</code> <code id="otel-http-Eq_for_SleepMode">std.Eq for otel.http.SleepMode</code> <code id="otel-http-LogSink-Show_for_Config">std.Show for otel.http.LogSink.Config</code> <code id="otel-http-Show_for_Config">std.Show for otel.http.Config</code> <code id="otel-http-Show_for_Error">std.Show for otel.http.Error</code> <code id="otel-http-Show_for_Protocol">std.Show for otel.http.Protocol</code> <code id="otel-http-Show_for_Signal">std.Show for otel.http.Signal</code> <code id="otel-http-Show_for_SleepMode">std.Show for otel.http.SleepMode</code> <code id="otel-Ord_for_AggregationTemporality">std.Ord for otel.AggregationTemporality</code> <code id="otel-Ord_for_SamplingDecision">std.Ord for otel.SamplingDecision</code> <code id="otel-Ord_for_SeverityNumber">std.Ord for otel.SeverityNumber</code> <code id="otel-Ord_for_SpanKind">std.Ord for otel.SpanKind</code> <code id="otel-Show_for_AggregationTemporality">std.Show for otel.AggregationTemporality</code> <code id="otel-Show_for_Attribute">std.Show for otel.Attribute</code> <code id="otel-Show_for_AttrValue">std.Show for otel.AttrValue</code> <code id="otel-Show_for_Baggage">std.Show for otel.Baggage</code> <code id="otel-Show_for_BaggageEntry">std.Show for otel.BaggageEntry</code> <code id="otel-Show_for_BaggageProperty">std.Show for otel.BaggageProperty</code> <code id="otel-Show_for_BatchConfig">std.Show for otel.BatchConfig</code> <code id="otel-Show_for_BatchStats">std.Show for otel.BatchStats</code> <code id="otel-Show_for_Compression">std.Show for otel.Compression</code> <code id="otel-Show_for_Error">std.Show for otel.Error</code> <code id="otel-Show_for_Event">std.Show for otel.Event</code> <code id="otel-Show_for_ExportLogsRequest">std.Show for otel.ExportLogsRequest</code> <code id="otel-Show_for_ExportLogsResponse">std.Show for otel.ExportLogsResponse</code> <code id="otel-Show_for_ExportMetricsRequest">std.Show for otel.ExportMetricsRequest</code> <code id="otel-Show_for_ExportMetricsResponse">std.Show for otel.ExportMetricsResponse</code> <code id="otel-Show_for_ExportTraceRequest">std.Show for otel.ExportTraceRequest</code> <code id="otel-Show_for_ExportTraceResponse">std.Show for otel.ExportTraceResponse</code> <code id="otel-Show_for_Gauge">std.Show for otel.Gauge</code> <code id="otel-Show_for_Header">std.Show for otel.Header</code> <code id="otel-Show_for_Histogram">std.Show for otel.Histogram</code> <code id="otel-Show_for_HistogramDataPoint">std.Show for otel.HistogramDataPoint</code> <code id="otel-Show_for_IdGenerator">std.Show for otel.IdGenerator</code> <code id="otel-Show_for_Link">std.Show for otel.Link</code> <code id="otel-Show_for_Locality">std.Show for otel.Locality</code> <code id="otel-Show_for_LogRecord">std.Show for otel.LogRecord</code> <code id="otel-Show_for_LogsPartialSuccess">std.Show for otel.LogsPartialSuccess</code> <code id="otel-Show_for_MemoryExporter">std.Show for otel.MemoryExporter</code> <code id="otel-Show_for_Metric">std.Show for otel.Metric</code> <code id="otel-Show_for_MetricData">std.Show for otel.MetricData</code> <code id="otel-Show_for_MetricsPartialSuccess">std.Show for otel.MetricsPartialSuccess</code> <code id="otel-Show_for_NumberDataPoint">std.Show for otel.NumberDataPoint</code> <code id="otel-Show_for_NumberValue">std.Show for otel.NumberValue</code> <code id="otel-Show_for_Resource">std.Show for otel.Resource</code> <code id="otel-Show_for_ResourceLogs">std.Show for otel.ResourceLogs</code> <code id="otel-Show_for_ResourceMetrics">std.Show for otel.ResourceMetrics</code> <code id="otel-Show_for_ResourceSpans">std.Show for otel.ResourceSpans</code> <code id="otel-Show_for_Sampler">std.Show for otel.Sampler</code> <code id="otel-Show_for_SampleRule">std.Show for otel.SampleRule</code> <code id="otel-Show_for_SamplingDecision">std.Show for otel.SamplingDecision</code> <code id="otel-Show_for_SamplingResult">std.Show for otel.SamplingResult</code> <code id="otel-Show_for_Scope">std.Show for otel.Scope</code> <code id="otel-Show_for_ScopeLogs">std.Show for otel.ScopeLogs</code> <code id="otel-Show_for_ScopeMetrics">std.Show for otel.ScopeMetrics</code> <code id="otel-Show_for_ScopeSpans">std.Show for otel.ScopeSpans</code> <code id="otel-Show_for_SeverityNumber">std.Show for otel.SeverityNumber</code> <code id="otel-Show_for_Span">std.Show for otel.Span</code> <code id="otel-Show_for_SpanData">std.Show for otel.SpanData</code> <code id="otel-Show_for_SpanKind">std.Show for otel.SpanKind</code> <code id="otel-Show_for_SpanLimits">std.Show for otel.SpanLimits</code> <code id="otel-Show_for_SpanStatus">std.Show for otel.SpanStatus</code> <code id="otel-Show_for_Sum">std.Show for otel.Sum</code> <code id="otel-Show_for_TraceContext">std.Show for otel.TraceContext</code> <code id="otel-Show_for_TracePartialSuccess">std.Show for otel.TracePartialSuccess</code> <code id="otel-Show_for_Tracer">std.Show for otel.Tracer</code> <code id="otel-Show_for_TracerConfig">std.Show for otel.TracerConfig</code> <code id="otel-Show_for_TraceState">std.Show for otel.TraceState</code> <code id="otel-Show_for_TraceStateEntry">std.Show for otel.TraceStateEntry</code></p>


## Files

| File | Items |
|---|---|
| [pkg/otel/attribute.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/attribute.blood) | 33 |
| [pkg/otel/config.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/config.blood) | 8 |
| [pkg/otel/grpc/grpc.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/grpc.blood) | 12 |
| [pkg/otel/grpc/propagate.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/grpc/propagate.blood) | 4 |
| [pkg/otel/http/config.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/config.blood) | 14 |
| [pkg/otel/http/exporter.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/exporter.blood) | 10 |
| [pkg/otel/http/propagate.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/propagate.blood) | 4 |
| [pkg/otel/http/sink.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/http/sink.blood) | 18 |
| [pkg/otel/id.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/id.blood) | 26 |
| [pkg/otel/logs_proto.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/logs_proto.blood) | 2 |
| [pkg/otel/logs.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/logs.blood) | 9 |
| [pkg/otel/metrics_proto.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics_proto.blood) | 2 |
| [pkg/otel/metrics.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/metrics.blood) | 17 |
| [pkg/otel/propagate.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/propagate.blood) | 27 |
| [pkg/otel/sampler.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/sampler.blood) | 18 |
| [pkg/otel/span.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/span.blood) | 79 |
| [pkg/otel/trace_json.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_json.blood) | 5 |
| [pkg/otel/trace_proto.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/otel/trace_proto.blood) | 11 |
