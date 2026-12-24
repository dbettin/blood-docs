---
title: otel
description: Early. OpenTelemetry tracing. 248 public items.
---

```sh
blood pkg add otel
```

This page has the README from [pkg/otel](https://github.com/anomalyco/blood/tree/v0.0.21/pkg/otel) at v0.0.21, then [every public item](#api). Its code samples are upstream's and weren't compiled for this site.

Pure-Blood OpenTelemetry distributed tracing SDK and OTLP/HTTP exporter (`namespace otel`).
Zero `unsafe`, zero C FFI; builds on `std`, `pkg/proto`, and `pkg/http`.

## What is included

- **Identifiers & context (`id.blood`)**:
  - 128-bit `TraceId` (`hi`, `lo`) and 64-bit `SpanId` (`raw`) with big-endian binary and strict lowercase hex codecs.
  - `TraceFlags` (`SAMPLED`, `RANDOM`), W3C `TraceState` (32-entry cap, vendor/tenant validation, update-to-front, delete), `SpanContext`, and fast SplitMix64 `IdGenerator` (`IdGenerator.from_random` seeded once from `std.sys.Random`, or deterministic `IdGenerator.seeded`).
- **W3C propagation (`propagate.blood`)**:
  - W3C Trace Context Level 1/2 `traceparent` (`parse_traceparent`, `parse_traceparent_bytes`, `format_traceparent`, `format_traceparent_into`, stack-only zero-alloc `format_traceparent_array`) and `tracestate` (`parse_tracestate`, `parse_tracestate_bytes`).
  - W3C Baggage (`Baggage`, `parse_baggage`, percent-encoding/decoding, properties, 180-entry / 8 KiB limits).
  - Direct `http.ClientHeaders` adapters (`inject_trace_context`, `extract_trace_context`, `inject_baggage`, `extract_baggage`) that read and write raw header bytes without intermediate string copies.
- **Head-based sampling (`sampler.blood`)**:
  - Compact 48-byte `Copy` `Sampler` with precomputed 56-bit thresholds (zero heap allocation, zero dynamic dispatch): `Sampler.always_on`, `Sampler.always_off`, `Sampler.trace_id_ratio`, `Sampler.parent_based`, and `Sampler.parent_based_with`.
- **Spans, limits & bounded batching (`span.blood`, `attribute.blood`)**:
  - `Tracer` (`start_span`, `start_root`, `start_now`) and `Span` (`set_attribute`, `set_str`, `set_int`, `set_float`, `set_bool`, `add_event`, `record_error`, `add_link`, `set_status`, `finish`, `finish_now`).
  - Non-recording spans incur zero heap allocations and skip `Clock.wall()` on `start_now`.
  - OTel `SpanLimits` (128 attributes/events/links defaults, in-place attribute key updates without dropping, UTF-8 code-point boundary truncation, dropped counters) and OTel status precedence (`Ok` locks status).
  - Bounded FIFO `BatchProcessor` (`std.VecDeque`, default 2048 queue / 512 batch, drop-newest on overflow, unsampled filtering, `BatchStats`), thread-safe `SharedBatchProcessor` (`std.sync.Shared<std.sync.Mutex<BatchProcessor>>`), and `MemoryExporter`.
- **Interoperable OTLP codecs & HTTP export (`otlp/proto.blood`, `otlp/json.blood`, `otlp/http.blood`)**:
  - Single-pass OTLP/Protobuf v1.x encoder and decoder over `pkg/proto` (`encode_spans_proto`, `encode_spans_proto_into`, `encode_export_trace_request`, `decode_export_trace_request`, `decode_export_trace_response`), including proto3 `oneof` default preservation (`false`, `0`, `0.0`, `""`), OTLP v1.3+ `Span.flags` remote bits, multi-scope `ScopeSpans` grouping, and `ExportTracePartialSuccess`.
  - OTLP/HTTP JSON v1.x encoder (`encode_spans_json`, `encode_spans_json_into`) with lowerCamelCase keys, lowercase hex trace/span IDs, quoted int64/fixed64 timestamps, and standard base64 `bytesValue`.
  - `OtlpHttpExporter` over `http.Client` with protobuf or JSON encoding, reusable encoding & `std.compress.deflate.CompressScratch` gzip buffers, custom headers, bounded retry on `429`/`502`/`503`/`504` (honoring delta-seconds `Retry-After`) and retryable transport errors, plus `OtlpHttpConfig.from_env()` and `resource_from_env()` for standard `OTEL_*` variables.

## Quick start

```blood show
let res: otel.Resource = otel.Resource.with_service_name("checkout-api")
let tracer: otel.Tracer = otel.Tracer.new(otel.TracerConfig {
    scope: otel.Scope.new("checkout.http", "1.0.0"),
    sampler: otel.Sampler.parent_based(otel.SampleRule.ratio(0.25)),
})?
let batch: otel.BatchProcessor = otel.BatchProcessor.new(res, otel.BatchConfig.default())

let parent: otel.SpanContext = otel.extract_trace_context(incoming_headers) ?? otel.SpanContext.invalid()
let span: otel.Span = tracer.start_now("POST /orders", .Server, parent)
span.set_str("http.request.method", "POST")
span.set_int("http.response.status_code", 201i64)
span.set_status(.Ok)
if span.finish_now() is .Some(done) {
    let _ = batch.on_end(move done)
}

let exporter: otel.OtlpHttpExporter = otel.OtlpHttpExporter.new(otel.OtlpHttpConfig.from_env()?)
let _ = exporter.flush_batch(mut batch)?
```

## Capabilities

- Production package declares `caps: [.Clock, .Env, .Fs, .Net, .Process, .Random, .Scheduler]`; `pkg/http` needs all of them except `.Env`. All pure ID, W3C propagation, sampling, span recording, batching, and OTLP protobuf/JSON codecs need no host services (`needs {}`).
- `IdGenerator.from_random` / `Tracer.new` need `std.sys.Random`; `start_now` / `finish_now` need `std.sys.Clock`; `from_env` / `resource_from_env` need `std.sys.Env`; `OtlpHttpExporter.export_*` / `flush_*` need `http.Client` and `std.sys.Clock`.

## Tests

```sh
blood check pkg/otel/
blood lint pkg/otel/
blood test pkg/otel/
blood test --release pkg/otel/
```

## Validation

- Wire interoperability was verified against an external local HTTP `/v1/traces` recipient built with the official OpenTelemetry Collector `go.opentelemetry.io/collector/pdata` (`ptrace.ProtoUnmarshaler`, `ptrace.JSONUnmarshaler`) and `go.opentelemetry.io/proto/otlp` (`ExportTraceServiceRequest` / `ExportTraceServiceResponse`) across protobuf, protobuf+gzip, JSON, JSON+gzip, multi-scope batches, and `ExportTracePartialSuccess` using synthetic spans only.

## Scope & limitations

- **Tracing only**: OTLP Metrics and Logs signals are not yet implemented.
- **Transport**: OTLP/HTTP (`application/x-protobuf` and `application/json`, plain or gzip) only; OTLP/gRPC over `pkg/grpc` is out of scope for this package slice.
- **Batch scheduling**: `BatchProcessor` and `SharedBatchProcessor` provide explicit `should_flush`, `take_batch`, `take_batch_into`, and `take_batch_up_to_into` primitives, while `OtlpHttpExporter` provides `flush_batch`, `flush_all`, `flush_shared_batch`, and count-bounded `flush_shared_all` (caps work at `shared.len()` at entry so sustained concurrent producers cannot starve it; with a single drainer newer arrivals stay buffered for later flushes, while with multiple concurrent drainers it may consume newer arrivals up to that count cap) rather than spawning a hidden background thread; callers running periodic background export drive `SharedBatchProcessor` from their own `std.tasks` scope.
- **Retry & delivery semantics**: `OtlpHttpExporter` retries transient `POST` transport/timeout errors and `429`/`502`/`503`/`504` responses with bounded backoff. Because OTLP does not guarantee deduplication by `TraceId`/`SpanId`, retries provide best-effort at-least-once delivery and may duplicate spans if a collector processed an earlier attempt before failing. Any 2xx response—including `partialSuccess` with `rejectedSpans > 0`—is terminal and never retried.
- **Propagation**: W3C Trace Context and W3C Baggage are supported; legacy B3 / Jaeger header formats are not included.
- **Sampling**: Built-in head-based samplers (`AlwaysOn`, `AlwaysOff`, `TraceIdRatio`, `ParentBased`); dynamic trait-object custom samplers and tail-based sampling are not included.
- **OTLP JSON responses**: `OtlpHttpExporter` decodes `ExportTraceServiceResponse` `partialSuccess` for both `OtlpProtocol.Protobuf` and `OtlpProtocol.Json` (supporting both quoted Proto3 int64 strings and JSON integers for `rejectedSpans`).

## API

Generated with `blood map` and `blood show` from blood 0.0.21. Parameters borrow unless the signature says `mut` or `move`.

| File | Items |
|---|---|
| [pkg/otel/attribute.blood](#pkg-otel-attribute-blood) | 34 |
| [pkg/otel/id.blood](#pkg-otel-id-blood) | 56 |
| [pkg/otel/otlp/http.blood](#pkg-otel-otlp-http-blood) | 19 |
| [pkg/otel/otlp/json.blood](#pkg-otel-otlp-json-blood) | 5 |
| [pkg/otel/otlp/proto.blood](#pkg-otel-otlp-proto-blood) | 11 |
| [pkg/otel/propagate.blood](#pkg-otel-propagate-blood) | 33 |
| [pkg/otel/sampler.blood](#pkg-otel-sampler-blood) | 17 |
| [pkg/otel/span.blood](#pkg-otel-span-blood) | 73 |

## pkg/otel/attribute.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="otel-Attribute"><a class="ref-name" href="#otel-Attribute">otel.Attribute</a></div>

```blood sig
pub struct Attribute { key: str, value: AttrValue }
```

Key-value attribute attached to a span, event, link, resource, or instrumentation scope.

<div class="ref-item" id="otel-Event"><a class="ref-name" href="#otel-Event">otel.Event</a></div>

```blood sig
pub struct Event { name: str, time_unix_nano: u64, attributes: std.Vec<Attribute>, dropped_attributes_count: u32 }
```

Timed event recorded on a span.

<div class="ref-item" id="otel-Link"><a class="ref-name" href="#otel-Link">otel.Link</a></div>

```blood sig
pub struct Link { context: SpanContext, attributes: std.Vec<Attribute>, dropped_attributes_count: u32 }
```

Link from a span to another causal `SpanContext`.

<div class="ref-item" id="otel-Resource"><a class="ref-name" href="#otel-Resource">otel.Resource</a></div>

```blood sig
pub struct Resource { attributes: std.Vec<Attribute>, schema_url: str, dropped_attributes_count: u32 }
```

Entity producing telemetry (for example `service.name`, `service.version`, `deployment.environment`).

<div class="ref-item" id="otel-Scope"><a class="ref-name" href="#otel-Scope">otel.Scope</a></div>

```blood sig
pub struct Scope { name: str, version: str, schema_url: str, attributes: std.Vec<Attribute>, dropped_attributes_count: u32 }
```

Instrumentation library / module identity emitted in OTLP `ScopeSpans`.

<div class="ref-item" id="otel-SpanLimits"><a class="ref-name" href="#otel-SpanLimits">otel.SpanLimits</a></div>

```blood sig
pub struct SpanLimits { max_attributes: u32, max_events: u32, max_links: u32, max_attributes_per_event: u32, max_attributes_per_link: u32, max_attribute_value_len: u32 }
```

Per-span recording bounds matching OpenTelemetry SDK defaults.
`max_attribute_value_len == 0` disables string truncation.

<div class="ref-item" id="otel-SpanStatus"><a class="ref-name" href="#otel-SpanStatus">otel.SpanStatus</a></div>

```blood sig
pub struct SpanStatus { code: StatusCode, message: str }
```

Span completion status with OTel precedence rules (`Ok` cannot be overwritten; `message`
is only retained when `code == .Error`).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="otel-AttrValue"><a class="ref-name" href="#otel-AttrValue">otel.AttrValue</a></div>

```blood sig
pub enum AttrValue { Bool (bool), Int (i64), Float (f64), Str (str), BoolArray (std.Vec<bool>), IntArray (std.Vec<i64>), FloatArray (std.Vec<f64>), StrArray (std.Vec<str>), Bytes (std.Vec<u8>) }
```

OTel `AnyValue` attribute value supporting scalars, homogeneous arrays, and raw bytes.

<div class="ref-item" id="otel-SpanKind"><a class="ref-name" href="#otel-SpanKind">otel.SpanKind</a></div>

```blood sig
pub enum SpanKind { Unspecified, Internal, Server, Client, Producer, Consumer }
```

OpenTelemetry `SpanKind` matching OTLP wire enum numbers (`0..=5`).

<div class="ref-item" id="otel-StatusCode"><a class="ref-name" href="#otel-StatusCode">otel.StatusCode</a></div>

```blood sig
pub enum StatusCode { Unset, Ok, Error }
```

OpenTelemetry `StatusCode` matching OTLP wire enum numbers (`0..=2`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="otel-Attribute-bool"><a class="ref-name" href="#otel-Attribute-bool">otel.Attribute.bool</a></div>

```blood sig
pub fn Attribute.bool(key: str, value: bool) -> Attribute
```

Constructs a boolean attribute.

<div class="ref-item" id="otel-Attribute-bool_array"><a class="ref-name" href="#otel-Attribute-bool_array">otel.Attribute.bool_array</a></div>

```blood sig
pub fn Attribute.bool_array(key: str, move value: Vec<bool>) -> Attribute
```

Constructs a boolean-array attribute.

<div class="ref-item" id="otel-Attribute-bytes"><a class="ref-name" href="#otel-Attribute-bytes">otel.Attribute.bytes</a></div>

```blood sig
pub fn Attribute.bytes(key: str, move value: Vec<u8>) -> Attribute
```

Constructs a raw bytes attribute.

<div class="ref-item" id="otel-Attribute-float"><a class="ref-name" href="#otel-Attribute-float">otel.Attribute.float</a></div>

```blood sig
pub fn Attribute.float(key: str, value: f64) -> Attribute
```

Constructs a 64-bit floating-point attribute.

<div class="ref-item" id="otel-Attribute-float_array"><a class="ref-name" href="#otel-Attribute-float_array">otel.Attribute.float_array</a></div>

```blood sig
pub fn Attribute.float_array(key: str, move value: Vec<f64>) -> Attribute
```

Constructs a float-array attribute.

<div class="ref-item" id="otel-Attribute-int"><a class="ref-name" href="#otel-Attribute-int">otel.Attribute.int</a></div>

```blood sig
pub fn Attribute.int(key: str, value: i64) -> Attribute
```

Constructs a 64-bit signed integer attribute.

<div class="ref-item" id="otel-Attribute-int_array"><a class="ref-name" href="#otel-Attribute-int_array">otel.Attribute.int_array</a></div>

```blood sig
pub fn Attribute.int_array(key: str, move value: Vec<i64>) -> Attribute
```

Constructs an integer-array attribute.

<div class="ref-item" id="otel-Attribute-str"><a class="ref-name" href="#otel-Attribute-str">otel.Attribute.str</a></div>

```blood sig
pub fn Attribute.str(key: str, value: str) -> Attribute
```

Constructs a string attribute.

<div class="ref-item" id="otel-Attribute-str_array"><a class="ref-name" href="#otel-Attribute-str_array">otel.Attribute.str_array</a></div>

```blood sig
pub fn Attribute.str_array(key: str, move value: Vec<str>) -> Attribute
```

Constructs a string-array attribute.

<div class="ref-item" id="otel-Resource-empty"><a class="ref-name" href="#otel-Resource-empty">otel.Resource.empty</a></div>

```blood sig
pub fn Resource.empty() -> Resource
```

Empty `Resource`.

<div class="ref-item" id="otel-Resource-new"><a class="ref-name" href="#otel-Resource-new">otel.Resource.new</a></div>

```blood sig
pub fn Resource.new(move attributes: Vec<Attribute>, schema_url: str = "") -> Resource
```

Builds a `Resource` from explicit attributes and optional `schema_url`.

<div class="ref-item" id="otel-Resource-with_service_name"><a class="ref-name" href="#otel-Resource-with_service_name">otel.Resource.with_service_name</a></div>

```blood sig
pub fn Resource.with_service_name(name: str) -> Resource
```

Builds a `Resource` with `service.name` set.

<div class="ref-item" id="otel-Scope-new"><a class="ref-name" href="#otel-Scope-new">otel.Scope.new</a></div>

```blood sig
pub fn Scope.new(name: str, version: str = "", schema_url: str = "") -> Scope
```

Builds an instrumentation `Scope`.

<div class="ref-item" id="otel-SpanKind-from_i32"><a class="ref-name" href="#otel-SpanKind-from_i32">otel.SpanKind.from_i32</a></div>

```blood sig
pub fn SpanKind.from_i32(v: i32) -> SpanKind
```

Decodes an OTLP wire enum number to `SpanKind`, defaulting unknown values to `Unspecified`.

<div class="ref-item" id="otel-SpanKind-to_i32"><a class="ref-name" href="#otel-SpanKind-to_i32">otel.SpanKind.to_i32</a></div>

```blood sig
pub fn SpanKind.to_i32(k: SpanKind) -> i32
```

OTLP wire enum number for `k`.

<div class="ref-item" id="otel-SpanLimits-default"><a class="ref-name" href="#otel-SpanLimits-default">otel.SpanLimits.default</a></div>

```blood sig
pub fn SpanLimits.default() -> SpanLimits
```

Default OTel SDK span limits (128 attributes/events/links, unlimited value length).

<div class="ref-item" id="otel-SpanStatus-error"><a class="ref-name" href="#otel-SpanStatus-error">otel.SpanStatus.error</a></div>

```blood sig
pub fn SpanStatus.error(message: str) -> SpanStatus
```

Error status with description `message`.

<div class="ref-item" id="otel-SpanStatus-ok"><a class="ref-name" href="#otel-SpanStatus-ok">otel.SpanStatus.ok</a></div>

```blood sig
pub fn SpanStatus.ok() -> SpanStatus
```

Successful status (clears any error message).

<div class="ref-item" id="otel-SpanStatus-unset"><a class="ref-name" href="#otel-SpanStatus-unset">otel.SpanStatus.unset</a></div>

```blood sig
pub fn SpanStatus.unset() -> SpanStatus
```

Default unset status.

<div class="ref-item" id="otel-SpanStatus-update"><a class="ref-name" href="#otel-SpanStatus-update">otel.SpanStatus.update</a></div>

```blood sig
pub fn SpanStatus.update(mut st: SpanStatus, code: StatusCode, message: str)
```

Applies an OTel status transition to `st` in place (`Unset` is ignored; `Ok` locks status).

<div class="ref-item" id="otel-StatusCode-from_i32"><a class="ref-name" href="#otel-StatusCode-from_i32">otel.StatusCode.from_i32</a></div>

```blood sig
pub fn StatusCode.from_i32(v: i32) -> StatusCode
```

Decodes an OTLP wire enum number to `StatusCode`.

<div class="ref-item" id="otel-StatusCode-to_i32"><a class="ref-name" href="#otel-StatusCode-to_i32">otel.StatusCode.to_i32</a></div>

```blood sig
pub fn StatusCode.to_i32(c: StatusCode) -> i32
```

OTLP wire enum number for `c`.

<div class="ref-item" id="otel-truncate_utf8"><a class="ref-name" href="#otel-truncate_utf8">otel.truncate_utf8</a></div>

```blood sig
pub fn truncate_utf8(s: str, max_len: u32) -> str
```

Truncates `s` to at most `max_len` bytes on a valid UTF-8 code-point boundary.
Returns `s.clone()` unchanged when `max_len == 0` or `s.len() <= max_len`.

<div class="ref-item" id="otel-upsert_attribute"><a class="ref-name" href="#otel-upsert_attribute">otel.upsert_attribute</a></div>

```blood sig
pub fn upsert_attribute(mut attrs: Vec<Attribute>, key: str, move val: AttrValue, max_attrs: u32, max_val_len: u32) -> bool
```

Inserts or updates `(key, val)` in `attrs` respecting `max_attrs` and `max_val_len`.
Returns `true` when stored, `false` when dropped due to `max_attrs` (existing keys update in place).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="otel-Eq_for_Attribute">std.Eq for otel.Attribute</code> <code id="otel-Eq_for_AttrValue">std.Eq for otel.AttrValue</code> <code id="otel-Eq_for_Event">std.Eq for otel.Event</code> <code id="otel-Eq_for_Link">std.Eq for otel.Link</code> <code id="otel-Eq_for_Resource">std.Eq for otel.Resource</code> <code id="otel-Eq_for_Scope">std.Eq for otel.Scope</code> <code id="otel-Eq_for_SpanKind">std.Eq for otel.SpanKind</code> <code id="otel-Eq_for_SpanLimits">std.Eq for otel.SpanLimits</code> <code id="otel-Eq_for_SpanStatus">std.Eq for otel.SpanStatus</code> <code id="otel-Eq_for_StatusCode">std.Eq for otel.StatusCode</code> <code id="otel-Hash_for_SpanKind">std.Hash for otel.SpanKind</code> <code id="otel-Hash_for_StatusCode">std.Hash for otel.StatusCode</code> <code id="otel-Ord_for_SpanKind">std.Ord for otel.SpanKind</code> <code id="otel-Ord_for_StatusCode">std.Ord for otel.StatusCode</code> <code id="otel-Show_for_Attribute">std.Show for otel.Attribute</code> <code id="otel-Show_for_AttrValue">std.Show for otel.AttrValue</code> <code id="otel-Show_for_Event">std.Show for otel.Event</code> <code id="otel-Show_for_Link">std.Show for otel.Link</code> <code id="otel-Show_for_Resource">std.Show for otel.Resource</code> <code id="otel-Show_for_Scope">std.Show for otel.Scope</code> <code id="otel-Show_for_SpanKind">std.Show for otel.SpanKind</code> <code id="otel-Show_for_SpanLimits">std.Show for otel.SpanLimits</code> <code id="otel-Show_for_SpanStatus">std.Show for otel.SpanStatus</code> <code id="otel-Show_for_StatusCode">std.Show for otel.StatusCode</code></p>


## pkg/otel/id.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="otel-IdGenerator"><a class="ref-name" href="#otel-IdGenerator">otel.IdGenerator</a></div>

```blood sig
pub struct IdGenerator
```

Fast SplitMix64-based generator for non-zero 128-bit `TraceId` and 64-bit `SpanId` values.
Seed once from `std.sys.Random` (`IdGenerator.from_random`) for production use or pass an
explicit seed (`IdGenerator.seeded`) for deterministic tests and benchmarks.

<div class="ref-item" id="otel-SpanContext"><a class="ref-name" href="#otel-SpanContext">otel.SpanContext</a></div>

```blood sig
pub struct SpanContext { trace_id: TraceId, span_id: SpanId, trace_flags: TraceFlags, is_remote: bool, trace_state: TraceState }
```

Immutable distributed trace context propagated across span and process boundaries.

<div class="ref-item" id="otel-SpanId"><a class="ref-name" href="#otel-SpanId">otel.SpanId</a></div>

```blood sig
pub struct SpanId { raw: u64 }
```

64-bit W3C / OpenTelemetry span identifier. Zero is invalid.

<div class="ref-item" id="otel-TraceFlags"><a class="ref-name" href="#otel-TraceFlags">otel.TraceFlags</a></div>

```blood sig
pub struct TraceFlags { raw: u8 }
```

W3C `trace-flags` bitfield (`0x01` sampled, `0x02` random trace ID).

<div class="ref-item" id="otel-TraceId"><a class="ref-name" href="#otel-TraceId">otel.TraceId</a></div>

```blood sig
pub struct TraceId { hi: u64, lo: u64 }
```

128-bit W3C / OpenTelemetry trace identifier stored as two big-endian 64-bit halves.
An all-zero `TraceId` is invalid.

<div class="ref-item" id="otel-TraceState"><a class="ref-name" href="#otel-TraceState">otel.TraceState</a></div>

```blood sig
pub struct TraceState
```

Ordered list of vendor-specific W3C `tracestate` entries (at most 32).

<div class="ref-item" id="otel-TraceStateEntry"><a class="ref-name" href="#otel-TraceStateEntry">otel.TraceStateEntry</a></div>

```blood sig
pub struct TraceStateEntry { key: str, value: str }
```

One vendor key-value entry in W3C `tracestate`.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="otel-Error"><a class="ref-name" href="#otel-Error">otel.Error</a></div>

```blood sig
pub enum Error { InvalidTraceId { detail: str }, InvalidSpanId { detail: str }, InvalidTraceParent { detail: str }, InvalidTraceState { detail: str }, InvalidBaggage { detail: str }, Proto { err: proto.Error }, Http { detail: str, status: u16, retryable: bool }, Encode { detail: str }, InvalidConfig { detail: str }, Shutdown }
```

Errors raised by `pkg/otel` parsing, encoding, configuration, and OTLP export operations.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="otel-TRACE_FLAG_RANDOM"><a class="ref-name" href="#otel-TRACE_FLAG_RANDOM">otel.TRACE_FLAG_RANDOM</a></div>

```blood sig
pub const TRACE_FLAG_RANDOM: u8
```

<div class="ref-item" id="otel-TRACE_FLAG_SAMPLED"><a class="ref-name" href="#otel-TRACE_FLAG_SAMPLED">otel.TRACE_FLAG_SAMPLED</a></div>

```blood sig
pub const TRACE_FLAG_SAMPLED: u8
```

Random trace-id flag bit (`0x02`, W3C Trace Context Level 2).

<div class="ref-item" id="otel-TRACESTATE_MAX_ENTRIES"><a class="ref-name" href="#otel-TRACESTATE_MAX_ENTRIES">otel.TRACESTATE_MAX_ENTRIES</a></div>

```blood sig
pub const TRACESTATE_MAX_ENTRIES: u64
```

Maximum number of `tracestate` list members permitted by W3C Trace Context.

<div class="ref-item" id="otel-TRACESTATE_MAX_FIELD_LEN"><a class="ref-name" href="#otel-TRACESTATE_MAX_FIELD_LEN">otel.TRACESTATE_MAX_FIELD_LEN</a></div>

```blood sig
pub const TRACESTATE_MAX_FIELD_LEN: u64
```

Maximum length in bytes of a `tracestate` key or value.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="otel-IdGenerator-from_random"><a class="ref-name" href="#otel-IdGenerator-from_random">otel.IdGenerator.from_random</a></div>

```blood sig
pub fn IdGenerator.from_random() -> IdGenerator needs { std.sys.Random } fails { std.os.Errno }
```

Production `IdGenerator` seeded from 8 bytes of OS entropy via `std.sys.Random`.

<div class="ref-item" id="otel-IdGenerator-next_span_id"><a class="ref-name" href="#otel-IdGenerator-next_span_id">otel.IdGenerator.next_span_id</a></div>

```blood sig
pub fn IdGenerator.next_span_id(mut g: IdGenerator) -> SpanId
```

Draws a non-zero 64-bit `SpanId`.

<div class="ref-item" id="otel-IdGenerator-next_trace_id"><a class="ref-name" href="#otel-IdGenerator-next_trace_id">otel.IdGenerator.next_trace_id</a></div>

```blood sig
pub fn IdGenerator.next_trace_id(mut g: IdGenerator) -> TraceId
```

Draws a non-zero 128-bit `TraceId`.

<div class="ref-item" id="otel-IdGenerator-seeded"><a class="ref-name" href="#otel-IdGenerator-seeded">otel.IdGenerator.seeded</a></div>

```blood sig
pub fn IdGenerator.seeded(seed: u64) -> IdGenerator
```

Deterministic `IdGenerator` initialized from `seed`.

<div class="ref-item" id="otel-is_valid_tracestate_key"><a class="ref-name" href="#otel-is_valid_tracestate_key">otel.is_valid_tracestate_key</a></div>

```blood sig
pub fn is_valid_tracestate_key(key: str) -> bool
```

Validates a W3C `tracestate` key (simple key `<= 256` or `tenant@system` `<= 241 + 1 + 14`).

<div class="ref-item" id="otel-is_valid_tracestate_value"><a class="ref-name" href="#otel-is_valid_tracestate_value">otel.is_valid_tracestate_value</a></div>

```blood sig
pub fn is_valid_tracestate_value(value: str) -> bool
```

Validates a W3C `tracestate` value (`1..=256` printable ASCII excluding `,` and `=`,
with no trailing space).

<div class="ref-item" id="otel-SpanContext-invalid"><a class="ref-name" href="#otel-SpanContext-invalid">otel.SpanContext.invalid</a></div>

```blood sig
pub fn SpanContext.invalid() -> SpanContext
```

The invalid empty `SpanContext`.

<div class="ref-item" id="otel-SpanContext-is_sampled"><a class="ref-name" href="#otel-SpanContext-is_sampled">otel.SpanContext.is_sampled</a></div>

```blood sig
pub fn SpanContext.is_sampled(ctx: SpanContext) -> bool
```

Whether the sampled bit is set on `ctx.trace_flags`.

<div class="ref-item" id="otel-SpanContext-is_valid"><a class="ref-name" href="#otel-SpanContext-is_valid">otel.SpanContext.is_valid</a></div>

```blood sig
pub fn SpanContext.is_valid(ctx: SpanContext) -> bool
```

Whether both `trace_id` and `span_id` are non-zero.

<div class="ref-item" id="otel-SpanContext-new"><a class="ref-name" href="#otel-SpanContext-new">otel.SpanContext.new</a></div>

```blood sig
pub fn SpanContext.new(trace_id: TraceId, span_id: SpanId, trace_flags: TraceFlags, is_remote: bool) -> SpanContext
```

Builds a `SpanContext` with an empty `TraceState`.

<div class="ref-item" id="otel-SpanContext-otlp_flags"><a class="ref-name" href="#otel-SpanContext-otlp_flags">otel.SpanContext.otlp_flags</a></div>

```blood sig
pub fn SpanContext.otlp_flags(ctx: SpanContext) -> u32
```

Encodes the OTLP v1.3+ `Span.flags` / `Link.flags` 32-bit word for `ctx`.

<div class="ref-item" id="otel-SpanId-from_bytes"><a class="ref-name" href="#otel-SpanId-from_bytes">otel.SpanId.from_bytes</a></div>

```blood sig
pub fn SpanId.from_bytes(bytes: [u8]) -> SpanId fails { Error }
```

Decodes an 8-byte big-endian slice into a `SpanId`.

<div class="ref-item" id="otel-SpanId-from_hex"><a class="ref-name" href="#otel-SpanId-from_hex">otel.SpanId.from_hex</a></div>

```blood sig
pub fn SpanId.from_hex(s: str) -> SpanId fails { Error }
```

Parses a 16-character lowercase hexadecimal `SpanId`.

<div class="ref-item" id="otel-SpanId-from_u64"><a class="ref-name" href="#otel-SpanId-from_u64">otel.SpanId.from_u64</a></div>

```blood sig
pub fn SpanId.from_u64(raw: u64) -> SpanId
```

Constructs a `SpanId` from a raw 64-bit value.

<div class="ref-item" id="otel-SpanId-invalid"><a class="ref-name" href="#otel-SpanId-invalid">otel.SpanId.invalid</a></div>

```blood sig
pub fn SpanId.invalid() -> SpanId
```

The invalid all-zero `SpanId`.

<div class="ref-item" id="otel-SpanId-is_valid"><a class="ref-name" href="#otel-SpanId-is_valid">otel.SpanId.is_valid</a></div>

```blood sig
pub fn SpanId.is_valid(id: SpanId) -> bool
```

Whether this `SpanId` is non-zero (valid per W3C Trace Context).

<div class="ref-item" id="otel-SpanId-push_bytes"><a class="ref-name" href="#otel-SpanId-push_bytes">otel.SpanId.push_bytes</a></div>

```blood sig
pub fn SpanId.push_bytes(id: SpanId, mut out: std.bytes.Bytes)
```

Appends `id` as 8 big-endian raw bytes to `out`.

<div class="ref-item" id="otel-SpanId-push_hex"><a class="ref-name" href="#otel-SpanId-push_hex">otel.SpanId.push_hex</a></div>

```blood sig
pub fn SpanId.push_hex(id: SpanId, mut out: std.bytes.Bytes)
```

Appends `id` as 16 lowercase hexadecimal ASCII bytes into `out`.

<div class="ref-item" id="otel-SpanId-to_bytes"><a class="ref-name" href="#otel-SpanId-to_bytes">otel.SpanId.to_bytes</a></div>

```blood sig
pub fn SpanId.to_bytes(id: SpanId) -> [u8; 8]
```

Encodes `id` as 8 big-endian bytes.

<div class="ref-item" id="otel-SpanId-to_hex"><a class="ref-name" href="#otel-SpanId-to_hex">otel.SpanId.to_hex</a></div>

```blood sig
pub fn SpanId.to_hex(id: SpanId) -> str
```

Formats `id` as a 16-character lowercase hexadecimal string.

<div class="ref-item" id="otel-TraceFlags-is_random"><a class="ref-name" href="#otel-TraceFlags-is_random">otel.TraceFlags.is_random</a></div>

```blood sig
pub fn TraceFlags.is_random(f: TraceFlags) -> bool
```

Whether the random bit (`0x02`) is set.

<div class="ref-item" id="otel-TraceFlags-is_sampled"><a class="ref-name" href="#otel-TraceFlags-is_sampled">otel.TraceFlags.is_sampled</a></div>

```blood sig
pub fn TraceFlags.is_sampled(f: TraceFlags) -> bool
```

Whether the sampled bit (`0x01`) is set.

<div class="ref-item" id="otel-TraceFlags-none"><a class="ref-name" href="#otel-TraceFlags-none">otel.TraceFlags.none</a></div>

```blood sig
pub fn TraceFlags.none() -> TraceFlags
```

No trace flags set (`0x00`).

<div class="ref-item" id="otel-TraceFlags-sampled"><a class="ref-name" href="#otel-TraceFlags-sampled">otel.TraceFlags.sampled</a></div>

```blood sig
pub fn TraceFlags.sampled() -> TraceFlags
```

Sampled flag set (`0x01`).

<div class="ref-item" id="otel-TraceFlags-with_random"><a class="ref-name" href="#otel-TraceFlags-with_random">otel.TraceFlags.with_random</a></div>

```blood sig
pub fn TraceFlags.with_random(f: TraceFlags, random: bool) -> TraceFlags
```

Returns a copy with the random bit set or cleared.

<div class="ref-item" id="otel-TraceFlags-with_sampled"><a class="ref-name" href="#otel-TraceFlags-with_sampled">otel.TraceFlags.with_sampled</a></div>

```blood sig
pub fn TraceFlags.with_sampled(f: TraceFlags, sampled: bool) -> TraceFlags
```

Returns a copy with the sampled bit set or cleared.

<div class="ref-item" id="otel-TraceId-from_bytes"><a class="ref-name" href="#otel-TraceId-from_bytes">otel.TraceId.from_bytes</a></div>

```blood sig
pub fn TraceId.from_bytes(bytes: [u8]) -> TraceId fails { Error }
```

Decodes a 16-byte big-endian slice into a `TraceId`.

<div class="ref-item" id="otel-TraceId-from_halves"><a class="ref-name" href="#otel-TraceId-from_halves">otel.TraceId.from_halves</a></div>

```blood sig
pub fn TraceId.from_halves(hi: u64, lo: u64) -> TraceId
```

Constructs a `TraceId` from its high and low 64-bit halves.

<div class="ref-item" id="otel-TraceId-from_hex"><a class="ref-name" href="#otel-TraceId-from_hex">otel.TraceId.from_hex</a></div>

```blood sig
pub fn TraceId.from_hex(s: str) -> TraceId fails { Error }
```

Parses a 32-character lowercase hexadecimal `TraceId`.

<div class="ref-item" id="otel-TraceId-invalid"><a class="ref-name" href="#otel-TraceId-invalid">otel.TraceId.invalid</a></div>

```blood sig
pub fn TraceId.invalid() -> TraceId
```

The invalid all-zero `TraceId`.

<div class="ref-item" id="otel-TraceId-is_valid"><a class="ref-name" href="#otel-TraceId-is_valid">otel.TraceId.is_valid</a></div>

```blood sig
pub fn TraceId.is_valid(id: TraceId) -> bool
```

Whether this `TraceId` is non-zero (valid per W3C Trace Context).

<div class="ref-item" id="otel-TraceId-push_bytes"><a class="ref-name" href="#otel-TraceId-push_bytes">otel.TraceId.push_bytes</a></div>

```blood sig
pub fn TraceId.push_bytes(id: TraceId, mut out: std.bytes.Bytes)
```

Appends `id` as 16 big-endian raw bytes to `out`.

<div class="ref-item" id="otel-TraceId-push_hex"><a class="ref-name" href="#otel-TraceId-push_hex">otel.TraceId.push_hex</a></div>

```blood sig
pub fn TraceId.push_hex(id: TraceId, mut out: std.bytes.Bytes)
```

Appends `id` as 32 lowercase hexadecimal ASCII bytes into `out`.

<div class="ref-item" id="otel-TraceId-to_bytes"><a class="ref-name" href="#otel-TraceId-to_bytes">otel.TraceId.to_bytes</a></div>

```blood sig
pub fn TraceId.to_bytes(id: TraceId) -> [u8; 16]
```

Encodes `id` as 16 big-endian bytes.

<div class="ref-item" id="otel-TraceId-to_hex"><a class="ref-name" href="#otel-TraceId-to_hex">otel.TraceId.to_hex</a></div>

```blood sig
pub fn TraceId.to_hex(id: TraceId) -> str
```

Formats `id` as a 32-character lowercase hexadecimal string.

<div class="ref-item" id="otel-TraceState-delete"><a class="ref-name" href="#otel-TraceState-delete">otel.TraceState.delete</a></div>

```blood sig
pub fn TraceState.delete(mut ts: TraceState, key: str)
```

Removes `key` from `ts` when present, preserving the relative order of remaining entries.

<div class="ref-item" id="otel-TraceState-empty"><a class="ref-name" href="#otel-TraceState-empty">otel.TraceState.empty</a></div>

```blood sig
pub fn TraceState.empty() -> TraceState
```

An empty `TraceState` (zero heap allocations).

<div class="ref-item" id="otel-TraceState-entries"><a class="ref-name" href="#otel-TraceState-entries">otel.TraceState.entries</a></div>

```blood sig
pub fn TraceState.entries(ts: TraceState) -> [TraceStateEntry]
```

Borrowed slice of entries in wire order (most recently updated first).

<div class="ref-item" id="otel-TraceState-get"><a class="ref-name" href="#otel-TraceState-get">otel.TraceState.get</a></div>

```blood sig
pub fn TraceState.get(ts: TraceState, key: str) -> Option<str>
```

Looks up the value for `key`, or `None` when absent.

<div class="ref-item" id="otel-TraceState-insert"><a class="ref-name" href="#otel-TraceState-insert">otel.TraceState.insert</a></div>

```blood sig
pub fn TraceState.insert(mut ts: TraceState, key: str, value: str) fails { Error }
```

Inserts or updates `(key, value)` at the front of `ts`, enforcing W3C key/value syntax
and the 32-entry limit (dropping the oldest tail entry if inserting a new key when full).

<div class="ref-item" id="otel-TraceState-is_empty"><a class="ref-name" href="#otel-TraceState-is_empty">otel.TraceState.is_empty</a></div>

```blood sig
pub fn TraceState.is_empty(ts: TraceState) -> bool
```

Whether `ts` holds no entries.

<div class="ref-item" id="otel-TraceState-len"><a class="ref-name" href="#otel-TraceState-len">otel.TraceState.len</a></div>

```blood sig
pub fn TraceState.len(ts: TraceState) -> u64
```

Number of entries in `ts`.

<div class="ref-item" id="otel-TraceState-push_header"><a class="ref-name" href="#otel-TraceState-push_header">otel.TraceState.push_header</a></div>

```blood sig
pub fn TraceState.push_header(ts: TraceState, mut out: std.bytes.Bytes)
```

Appends the W3C `tracestate` header value into `out`.

<div class="ref-item" id="otel-TraceState-to_header"><a class="ref-name" href="#otel-TraceState-to_header">otel.TraceState.to_header</a></div>

```blood sig
pub fn TraceState.to_header(ts: TraceState) -> str
```

Formats `ts` as a W3C `tracestate` header value (empty string when empty).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="otel-Eq_for_Error">std.Eq for otel.Error</code> <code id="otel-Eq_for_IdGenerator">std.Eq for otel.IdGenerator</code> <code id="otel-Eq_for_SpanContext">std.Eq for otel.SpanContext</code> <code id="otel-Eq_for_SpanId">std.Eq for otel.SpanId</code> <code id="otel-Eq_for_TraceFlags">std.Eq for otel.TraceFlags</code> <code id="otel-Eq_for_TraceId">std.Eq for otel.TraceId</code> <code id="otel-Eq_for_TraceState">std.Eq for otel.TraceState</code> <code id="otel-Eq_for_TraceStateEntry">std.Eq for otel.TraceStateEntry</code> <code id="otel-Hash_for_SpanId">std.Hash for otel.SpanId</code> <code id="otel-Hash_for_TraceFlags">std.Hash for otel.TraceFlags</code> <code id="otel-Hash_for_TraceId">std.Hash for otel.TraceId</code> <code id="otel-Ord_for_SpanId">std.Ord for otel.SpanId</code> <code id="otel-Ord_for_TraceFlags">std.Ord for otel.TraceFlags</code> <code id="otel-Ord_for_TraceId">std.Ord for otel.TraceId</code> <code id="otel-Show_for_Error">std.Show for otel.Error</code> <code id="otel-Show_for_IdGenerator">std.Show for otel.IdGenerator</code> <code id="otel-Show_for_SpanContext">std.Show for otel.SpanContext</code> <code id="otel-Show_for_SpanId">std.Show for otel.SpanId</code> <code id="otel-Show_for_TraceFlags">std.Show for otel.TraceFlags</code> <code id="otel-Show_for_TraceId">std.Show for otel.TraceId</code> <code id="otel-Show_for_TraceState">std.Show for otel.TraceState</code> <code id="otel-Show_for_TraceStateEntry">std.Show for otel.TraceStateEntry</code></p>


## pkg/otel/otlp/http.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="otel-OtlpHttpConfig"><a class="ref-name" href="#otel-OtlpHttpConfig">otel.OtlpHttpConfig</a></div>

```blood sig
pub struct OtlpHttpConfig { endpoint: str, protocol: OtlpProtocol, compression: Compression, headers: std.Vec<(str, str)>, timeout_ms: u64, max_retries: u32, initial_backoff_ms: u64, max_backoff_ms: u64, max_response_bytes: u64 }
```

Configuration for `OtlpHttpExporter`.
`std.Show` redacts `headers` values as `<REDACTED>`.

<div class="ref-item" id="otel-OtlpHttpExporter"><a class="ref-name" href="#otel-OtlpHttpExporter">otel.OtlpHttpExporter</a></div>

```blood sig
pub struct OtlpHttpExporter { config: OtlpHttpConfig, .. }
```

Stateful OTLP/HTTP trace exporter with reusable encoding, gzip, DEFLATE scratch,
and batch-drain buffers.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="otel-Compression"><a class="ref-name" href="#otel-Compression">otel.Compression</a></div>

```blood sig
pub enum Compression { None, Gzip }
```

Optional OTLP/HTTP request body compression.

<div class="ref-item" id="otel-OtlpProtocol"><a class="ref-name" href="#otel-OtlpProtocol">otel.OtlpProtocol</a></div>

```blood sig
pub enum OtlpProtocol { Protobuf, Json }
```

OTLP/HTTP serialization format.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="otel-DEFAULT_OTLP_HTTP_ENDPOINT"><a class="ref-name" href="#otel-DEFAULT_OTLP_HTTP_ENDPOINT">otel.DEFAULT_OTLP_HTTP_ENDPOINT</a></div>

```blood sig
pub const DEFAULT_OTLP_HTTP_ENDPOINT: str
```

Default OTLP/HTTP traces endpoint (`http://localhost:4318/v1/traces`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="otel-is_otlp_retryable_status"><a class="ref-name" href="#otel-is_otlp_retryable_status">otel.is_otlp_retryable_status</a></div>

```blood sig
pub fn is_otlp_retryable_status(status: u16) -> bool
```

OTLP/HTTP retryable status codes per OpenTelemetry OTLP specification (§Retryable HTTP).

<div class="ref-item" id="otel-normalize_traces_endpoint"><a class="ref-name" href="#otel-normalize_traces_endpoint">otel.normalize_traces_endpoint</a></div>

```blood sig
pub fn normalize_traces_endpoint(base: str) -> str
```

Appends `/v1/traces` to a base OTLP endpoint URL path when no signal path is present,
preserving any trailing query string.

<div class="ref-item" id="otel-OtlpHttpConfig-default"><a class="ref-name" href="#otel-OtlpHttpConfig-default">otel.OtlpHttpConfig.default</a></div>

```blood sig
pub fn OtlpHttpConfig.default() -> OtlpHttpConfig
```

Default OTLP/HTTP exporter configuration (protobuf, uncompressed, `http://localhost:4318/v1/traces`).

<div class="ref-item" id="otel-OtlpHttpConfig-from_env"><a class="ref-name" href="#otel-OtlpHttpConfig-from_env">otel.OtlpHttpConfig.from_env</a></div>

```blood sig
pub fn OtlpHttpConfig.from_env() -> OtlpHttpConfig needs { std.sys.Env } fails { Error }
```

Loads `OtlpHttpConfig` from standard OpenTelemetry environment variables:
`OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` / `OTEL_EXPORTER_OTLP_ENDPOINT`,
`OTEL_EXPORTER_OTLP_TRACES_PROTOCOL` / `OTEL_EXPORTER_OTLP_PROTOCOL`,
`OTEL_EXPORTER_OTLP_TRACES_COMPRESSION` / `OTEL_EXPORTER_OTLP_COMPRESSION`,
`OTEL_EXPORTER_OTLP_TRACES_HEADERS` / `OTEL_EXPORTER_OTLP_HEADERS`,
`OTEL_EXPORTER_OTLP_TRACES_TIMEOUT` / `OTEL_EXPORTER_OTLP_TIMEOUT`.
Whitespace-only values count as unset; values are trimmed of OWS.

<div class="ref-item" id="otel-OtlpHttpExporter-export_request"><a class="ref-name" href="#otel-OtlpHttpExporter-export_request">otel.OtlpHttpExporter.export_request</a></div>

```blood sig
pub fn OtlpHttpExporter.export_request(mut exp: OtlpHttpExporter, req: ExportTraceRequest) -> ExportResponse needs { http.Client, std.sys.Clock } fails { Error }
```

Encodes and exports `req` over OTLP/HTTP.

<div class="ref-item" id="otel-OtlpHttpExporter-export_spans"><a class="ref-name" href="#otel-OtlpHttpExporter-export_spans">otel.OtlpHttpExporter.export_spans</a></div>

```blood sig
pub fn OtlpHttpExporter.export_spans(mut exp: OtlpHttpExporter, resource: Resource, spans: [SpanData]) -> ExportResponse needs { http.Client, std.sys.Clock } fails { Error }
```

Encodes and exports `(resource, spans)` over OTLP/HTTP without cloning `SpanData`.

<div class="ref-item" id="otel-OtlpHttpExporter-flush_all"><a class="ref-name" href="#otel-OtlpHttpExporter-flush_all">otel.OtlpHttpExporter.flush_all</a></div>

```blood sig
pub fn OtlpHttpExporter.flush_all(mut exp: OtlpHttpExporter, mut batch: BatchProcessor) -> BatchStats needs { http.Client, std.sys.Clock } fails { Error }
```

Drains and exports all currently queued batches from `batch` until empty.

<div class="ref-item" id="otel-OtlpHttpExporter-flush_batch"><a class="ref-name" href="#otel-OtlpHttpExporter-flush_batch">otel.OtlpHttpExporter.flush_batch</a></div>

```blood sig
pub fn OtlpHttpExporter.flush_batch(mut exp: OtlpHttpExporter, mut batch: BatchProcessor) -> ExportResponse needs { http.Client, std.sys.Clock } fails { Error }
```

Drains one batch from `batch` using `exp`'s reusable batch buffer, exports it, and updates
`batch`'s accounting.

<div class="ref-item" id="otel-OtlpHttpExporter-flush_shared_all"><a class="ref-name" href="#otel-OtlpHttpExporter-flush_shared_all">otel.OtlpHttpExporter.flush_shared_all</a></div>

```blood sig
pub fn OtlpHttpExporter.flush_shared_all(mut exp: OtlpHttpExporter, shared: SharedBatchProcessor) -> BatchStats needs { http.Client, std.sys.Clock } fails { Error }
```

Drains and exports at most the count of spans pending in `shared` at entry (`shared.len()`),
in FIFO batches of up to `max_export_batch_size` spans.

This is a count cap rather than a per-span identity snapshot, preventing sustained concurrent
producers from starving `flush_shared_all`. With a single drainer, spans enqueued after entry
remain buffered for later flushes; with multiple concurrent drainers, other drainers may
dequeue earlier spans while producers refill the queue before the next batch, so this call
can consume newer arrivals up to the entry count cap. Returns immediately with zero export
calls when `shared` is empty at entry, and stops early if the queue empties mid-flush.

<div class="ref-item" id="otel-OtlpHttpExporter-flush_shared_batch"><a class="ref-name" href="#otel-OtlpHttpExporter-flush_shared_batch">otel.OtlpHttpExporter.flush_shared_batch</a></div>

```blood sig
pub fn OtlpHttpExporter.flush_shared_batch(mut exp: OtlpHttpExporter, shared: SharedBatchProcessor) -> ExportResponse needs { http.Client, std.sys.Clock } fails { Error }
```

Drains one batch from `shared` (releasing the mutex before network I/O), exports it via
`exp`'s reusable batch buffer, and records outcome accounting on `shared`.

<div class="ref-item" id="otel-OtlpHttpExporter-new"><a class="ref-name" href="#otel-OtlpHttpExporter-new">otel.OtlpHttpExporter.new</a></div>

```blood sig
pub fn OtlpHttpExporter.new(move config: OtlpHttpConfig = OtlpHttpConfig.default()) -> OtlpHttpExporter
```

Creates a new `OtlpHttpExporter` from `config`.

<div class="ref-item" id="otel-OtlpProtocol-content_type"><a class="ref-name" href="#otel-OtlpProtocol-content_type">otel.OtlpProtocol.content_type</a></div>

```blood sig
pub fn OtlpProtocol.content_type(p: OtlpProtocol) -> str
```

Wire content-type header value for `p`.

<div class="ref-item" id="otel-parse_otlp_headers_env"><a class="ref-name" href="#otel-parse_otlp_headers_env">otel.parse_otlp_headers_env</a></div>

```blood sig
pub fn parse_otlp_headers_env(raw: str) -> Vec<(str, str)>
```

Parses comma-separated `k=v` header pairs from `OTEL_EXPORTER_OTLP_HEADERS`
(with optional percent-decoding on values per OTel env spec).

<div class="ref-item" id="otel-resource_from_env"><a class="ref-name" href="#otel-resource_from_env">otel.resource_from_env</a></div>

```blood sig
pub fn resource_from_env() -> Resource needs { std.sys.Env }
```

Builds a `Resource` from `OTEL_RESOURCE_ATTRIBUTES` and `OTEL_SERVICE_NAME`
(`OTEL_SERVICE_NAME` takes precedence over `service.name` in `OTEL_RESOURCE_ATTRIBUTES`,
even when `OTEL_RESOURCE_ATTRIBUTES` supplies 128 or more distinct keys).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="otel-Eq_for_Compression">std.Eq for otel.Compression</code> <code id="otel-Eq_for_OtlpHttpConfig">std.Eq for otel.OtlpHttpConfig</code> <code id="otel-Eq_for_OtlpProtocol">std.Eq for otel.OtlpProtocol</code> <code id="otel-Show_for_Compression">std.Show for otel.Compression</code> <code id="otel-Show_for_OtlpHttpConfig">std.Show for otel.OtlpHttpConfig</code> <code id="otel-Show_for_OtlpProtocol">std.Show for otel.OtlpProtocol</code></p>


## pkg/otel/otlp/json.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="otel-decode_export_trace_response_json"><a class="ref-name" href="#otel-decode_export_trace_response_json">otel.decode_export_trace_response_json</a></div>

```blood sig
pub fn decode_export_trace_response_json(data: [u8]) -> ExportResponse fails { Error }
```

Decodes an OTLP/HTTP JSON `ExportTraceServiceResponse` (including `partialSuccess`,
accepting `rejectedSpans` as either a quoted Proto3 int64 string or a JSON integer).
Reads `DocNode` accessors directly without converting to `std.json.Value`, and rejects
wrong JSON types instead of silently ignoring them.

<div class="ref-item" id="otel-encode_export_trace_json"><a class="ref-name" href="#otel-encode_export_trace_json">otel.encode_export_trace_json</a></div>

```blood sig
pub fn encode_export_trace_json(req: ExportTraceRequest) -> str
```

Encodes `req` as an OTLP/HTTP JSON string.

<div class="ref-item" id="otel-encode_export_trace_json_into"><a class="ref-name" href="#otel-encode_export_trace_json_into">otel.encode_export_trace_json_into</a></div>

```blood sig
pub fn encode_export_trace_json_into(req: ExportTraceRequest, mut out: std.bytes.Bytes)
```

Encodes `req` as OTLP/HTTP JSON into `out`.

<div class="ref-item" id="otel-encode_spans_json"><a class="ref-name" href="#otel-encode_spans_json">otel.encode_spans_json</a></div>

```blood sig
pub fn encode_spans_json(resource: Resource, spans: [SpanData]) -> str
```

Encodes `(resource, spans)` as a standalone OTLP/HTTP JSON string.

<div class="ref-item" id="otel-encode_spans_json_into"><a class="ref-name" href="#otel-encode_spans_json_into">otel.encode_spans_json_into</a></div>

```blood sig
pub fn encode_spans_json_into(resource: Resource, spans: [SpanData], mut out: std.bytes.Bytes)
```

Encodes `(resource, spans)` directly into OTLP/HTTP JSON bytes inside `out`, grouping by scope.


## pkg/otel/otlp/proto.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="otel-ExportResponse"><a class="ref-name" href="#otel-ExportResponse">otel.ExportResponse</a></div>

```blood sig
pub struct ExportResponse { partial_success: std.Option<PartialSuccess> }
```

Top-level OTLP `ExportTraceServiceResponse`.

<div class="ref-item" id="otel-ExportTraceRequest"><a class="ref-name" href="#otel-ExportTraceRequest">otel.ExportTraceRequest</a></div>

```blood sig
pub struct ExportTraceRequest { resource_spans: std.Vec<ResourceSpans> }
```

Top-level OTLP `ExportTraceServiceRequest`.

<div class="ref-item" id="otel-PartialSuccess"><a class="ref-name" href="#otel-PartialSuccess">otel.PartialSuccess</a></div>

```blood sig
pub struct PartialSuccess { rejected_spans: i64, error_message: str }
```

OTLP `ExportTracePartialSuccess` returned by collectors on partial acceptance.

<div class="ref-item" id="otel-ResourceSpans"><a class="ref-name" href="#otel-ResourceSpans">otel.ResourceSpans</a></div>

```blood sig
pub struct ResourceSpans { resource: Resource, scope_spans: std.Vec<ScopeSpans>, schema_url: str }
```

OTLP `ResourceSpans` message grouping scoped spans from one `Resource`.

<div class="ref-item" id="otel-ScopeSpans"><a class="ref-name" href="#otel-ScopeSpans">otel.ScopeSpans</a></div>

```blood sig
pub struct ScopeSpans { scope: Scope, spans: std.Vec<SpanData>, schema_url: str }
```

OTLP `ScopeSpans` message grouping spans from one `InstrumentationScope`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="otel-decode_export_trace_request"><a class="ref-name" href="#otel-decode_export_trace_request">otel.decode_export_trace_request</a></div>

```blood sig
pub fn decode_export_trace_request(data: [u8], options: proto.Options = proto.Options.standard()) -> ExportTraceRequest fails { Error }
```

Decodes an OTLP/Protobuf `ExportTraceServiceRequest` from raw wire bytes.
Repeated singular embedded messages merge in wire order and cumulative cloned scope bytes are bounded.

<div class="ref-item" id="otel-decode_export_trace_response"><a class="ref-name" href="#otel-decode_export_trace_response">otel.decode_export_trace_response</a></div>

```blood sig
pub fn decode_export_trace_response(data: [u8], options: proto.Options = proto.Options.standard()) -> ExportResponse fails { Error }
```

Decodes an OTLP/Protobuf `ExportTraceServiceResponse` (including `partial_success`).

<div class="ref-item" id="otel-encode_export_trace_request"><a class="ref-name" href="#otel-encode_export_trace_request">otel.encode_export_trace_request</a></div>

```blood sig
pub fn encode_export_trace_request(req: ExportTraceRequest) -> Vec<u8>
```

Encodes `req` as a standalone OTLP/Protobuf `Vec<u8>`.

<div class="ref-item" id="otel-encode_export_trace_request_into"><a class="ref-name" href="#otel-encode_export_trace_request_into">otel.encode_export_trace_request_into</a></div>

```blood sig
pub fn encode_export_trace_request_into(req: ExportTraceRequest, mut out: std.bytes.Bytes)
```

Encodes `req` into OTLP/Protobuf wire bytes, appending into `out` (single-pass size cache,
exact pre-reservation, zero redundant `size_span` walks).

<div class="ref-item" id="otel-encode_spans_proto"><a class="ref-name" href="#otel-encode_spans_proto">otel.encode_spans_proto</a></div>

```blood sig
pub fn encode_spans_proto(resource: Resource, spans: [SpanData]) -> Vec<u8>
```

Encodes `(resource, spans)` as a standalone OTLP/Protobuf `Vec<u8>`.

<div class="ref-item" id="otel-encode_spans_proto_into"><a class="ref-name" href="#otel-encode_spans_proto_into">otel.encode_spans_proto_into</a></div>

```blood sig
pub fn encode_spans_proto_into(resource: Resource, spans: [SpanData], mut out: std.bytes.Bytes)
```

Encodes `(resource, spans)` directly into OTLP/Protobuf wire bytes inside `out`, grouping spans
by `InstrumentationScope` without cloning `SpanData`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="otel-Eq_for_ExportResponse">std.Eq for otel.ExportResponse</code> <code id="otel-Eq_for_ExportTraceRequest">std.Eq for otel.ExportTraceRequest</code> <code id="otel-Eq_for_PartialSuccess">std.Eq for otel.PartialSuccess</code> <code id="otel-Eq_for_ResourceSpans">std.Eq for otel.ResourceSpans</code> <code id="otel-Eq_for_ScopeSpans">std.Eq for otel.ScopeSpans</code> <code id="otel-Show_for_ExportResponse">std.Show for otel.ExportResponse</code> <code id="otel-Show_for_ExportTraceRequest">std.Show for otel.ExportTraceRequest</code> <code id="otel-Show_for_PartialSuccess">std.Show for otel.PartialSuccess</code> <code id="otel-Show_for_ResourceSpans">std.Show for otel.ResourceSpans</code> <code id="otel-Show_for_ScopeSpans">std.Show for otel.ScopeSpans</code></p>


## pkg/otel/propagate.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="otel-Baggage"><a class="ref-name" href="#otel-Baggage">otel.Baggage</a></div>

```blood sig
pub struct Baggage
```

W3C Baggage collection propagated across service boundaries (bounded to 180 entries / 8 KiB).

<div class="ref-item" id="otel-BaggageEntry"><a class="ref-name" href="#otel-BaggageEntry">otel.BaggageEntry</a></div>

```blood sig
pub struct BaggageEntry { key: str, value: str, properties: std.Vec<BaggageProperty> }
```

One W3C Baggage list-member (`key=value[;prop...]`).

<div class="ref-item" id="otel-BaggageProperty"><a class="ref-name" href="#otel-BaggageProperty">otel.BaggageProperty</a></div>

```blood sig
pub struct BaggageProperty { key: str, value: std.Option<str> }
```

Optional property attached to a W3C Baggage list-member (`key` or `key=value`).

<p class="ref-kind">Constants</p>

<div class="ref-item" id="otel-BAGGAGE_MAX_BYTES"><a class="ref-name" href="#otel-BAGGAGE_MAX_BYTES">otel.BAGGAGE_MAX_BYTES</a></div>

```blood sig
pub const BAGGAGE_MAX_BYTES: u64
```

<div class="ref-item" id="otel-BAGGAGE_MAX_ENTRIES"><a class="ref-name" href="#otel-BAGGAGE_MAX_ENTRIES">otel.BAGGAGE_MAX_ENTRIES</a></div>

```blood sig
pub const BAGGAGE_MAX_ENTRIES: u64
```

W3C Baggage limits (180 list members, 8192 bytes total).

<div class="ref-item" id="otel-HEADER_BAGGAGE"><a class="ref-name" href="#otel-HEADER_BAGGAGE">otel.HEADER_BAGGAGE</a></div>

```blood sig
pub const HEADER_BAGGAGE: str
```

<div class="ref-item" id="otel-HEADER_TRACEPARENT"><a class="ref-name" href="#otel-HEADER_TRACEPARENT">otel.HEADER_TRACEPARENT</a></div>

```blood sig
pub const HEADER_TRACEPARENT: str
```

Canonical lowercase W3C header names.

<div class="ref-item" id="otel-HEADER_TRACESTATE"><a class="ref-name" href="#otel-HEADER_TRACESTATE">otel.HEADER_TRACESTATE</a></div>

```blood sig
pub const HEADER_TRACESTATE: str
```

<div class="ref-item" id="otel-TRACEPARENT_LEN"><a class="ref-name" href="#otel-TRACEPARENT_LEN">otel.TRACEPARENT_LEN</a></div>

```blood sig
pub const TRACEPARENT_LEN: u64
```

Exact byte length of a version-`00` W3C `traceparent` header value.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="otel-Baggage-delete"><a class="ref-name" href="#otel-Baggage-delete">otel.Baggage.delete</a></div>

```blood sig
pub fn Baggage.delete(mut b: Baggage, key: str)
```

Removes `key` from `b` when present.

<div class="ref-item" id="otel-Baggage-empty"><a class="ref-name" href="#otel-Baggage-empty">otel.Baggage.empty</a></div>

```blood sig
pub fn Baggage.empty() -> Baggage
```

An empty `Baggage` collection.

<div class="ref-item" id="otel-Baggage-entries"><a class="ref-name" href="#otel-Baggage-entries">otel.Baggage.entries</a></div>

```blood sig
pub fn Baggage.entries(b: Baggage) -> [BaggageEntry]
```

Borrowed slice of entries in insertion order.

<div class="ref-item" id="otel-Baggage-get"><a class="ref-name" href="#otel-Baggage-get">otel.Baggage.get</a></div>

```blood sig
pub fn Baggage.get(b: Baggage, key: str) -> Option<str>
```

Looks up the value for `key`, or `None` when absent.

<div class="ref-item" id="otel-Baggage-insert"><a class="ref-name" href="#otel-Baggage-insert">otel.Baggage.insert</a></div>

```blood sig
pub fn Baggage.insert(mut b: Baggage, key: str, value: str) fails { Error }
```

Inserts or updates `(key, value)` in `b` (enforcing valid token key and 180-entry cap).

<div class="ref-item" id="otel-Baggage-insert_with_properties"><a class="ref-name" href="#otel-Baggage-insert_with_properties">otel.Baggage.insert_with_properties</a></div>

```blood sig
pub fn Baggage.insert_with_properties(mut b: Baggage, key: str, value: str, move properties: Vec<BaggageProperty>) fails { Error }
```

Inserts or updates `(key, value, properties)` in `b`. Fails with `Error.InvalidBaggage` if `key` or any property key is not a valid HTTP token (`1*tchar`), or if any property value contains bytes outside W3C `baggage-octet` (unlike the entry `value`, which `push_header` percent-encodes).

<div class="ref-item" id="otel-Baggage-is_empty"><a class="ref-name" href="#otel-Baggage-is_empty">otel.Baggage.is_empty</a></div>

```blood sig
pub fn Baggage.is_empty(b: Baggage) -> bool
```

Whether `b` contains zero entries.

<div class="ref-item" id="otel-Baggage-len"><a class="ref-name" href="#otel-Baggage-len">otel.Baggage.len</a></div>

```blood sig
pub fn Baggage.len(b: Baggage) -> u64
```

Number of entries in `b`.

<div class="ref-item" id="otel-Baggage-push_header"><a class="ref-name" href="#otel-Baggage-push_header">otel.Baggage.push_header</a></div>

```blood sig
pub fn Baggage.push_header(b: Baggage, mut out: std.bytes.Bytes)
```

Appends the W3C `baggage` header value into `out` (skipping any entry with an invalid key or property syntax and stopping before exceeding 8192 bytes).

<div class="ref-item" id="otel-Baggage-to_header"><a class="ref-name" href="#otel-Baggage-to_header">otel.Baggage.to_header</a></div>

```blood sig
pub fn Baggage.to_header(b: Baggage) -> str
```

Formats `b` as a W3C `baggage` header value (empty string when empty).

<div class="ref-item" id="otel-extract_baggage"><a class="ref-name" href="#otel-extract_baggage">otel.extract_baggage</a></div>

```blood sig
pub fn extract_baggage(headers: http.ClientHeaders) -> Baggage
```

Extracts W3C `baggage` directly from `http.ClientHeaders` raw entries (merging multiple headers).

<div class="ref-item" id="otel-extract_trace_context"><a class="ref-name" href="#otel-extract_trace_context">otel.extract_trace_context</a></div>

```blood sig
pub fn extract_trace_context(headers: http.ClientHeaders) -> Option<SpanContext>
```

Extracts a W3C `SpanContext` directly from `http.ClientHeaders` raw byte entries
(combining multiple `tracestate` headers without intermediate `str` or `Vec<str>` copies).
Returns `.None` if `traceparent` is missing, duplicated, or malformed.

<div class="ref-item" id="otel-extract_trace_context_from_str"><a class="ref-name" href="#otel-extract_trace_context_from_str">otel.extract_trace_context_from_str</a></div>

```blood sig
pub fn extract_trace_context_from_str(traceparent: str, tracestate: str) -> Option<SpanContext>
```

Extracts a remote `SpanContext` from raw `traceparent` and optional `tracestate` strings.
Returns `None` if `traceparent` is missing or invalid; an invalid `tracestate` is ignored
per W3C Trace Context §3.3.1 so the trace context still propagates.

<div class="ref-item" id="otel-format_traceparent"><a class="ref-name" href="#otel-format_traceparent">otel.format_traceparent</a></div>

```blood sig
pub fn format_traceparent(ctx: SpanContext) -> str
```

Formats `ctx` as a 55-byte W3C `traceparent` header value.

<div class="ref-item" id="otel-format_traceparent_array"><a class="ref-name" href="#otel-format_traceparent_array">otel.format_traceparent_array</a></div>

```blood sig
pub fn format_traceparent_array(ctx: SpanContext) -> [u8; 55]
```

Formats `ctx` as a 55-byte stack array (`00-<trace_id>-<span_id>-<flags>`) with zero heap allocations.

<div class="ref-item" id="otel-format_traceparent_into"><a class="ref-name" href="#otel-format_traceparent_into">otel.format_traceparent_into</a></div>

```blood sig
pub fn format_traceparent_into(ctx: SpanContext, mut out: std.bytes.Bytes)
```

Appends the W3C `traceparent` header value (`00-<trace_id>-<span_id>-<flags>`) into `out`.
Zero heap allocations when `out` already has at least 55 spare bytes.

<div class="ref-item" id="otel-inject_baggage"><a class="ref-name" href="#otel-inject_baggage">otel.inject_baggage</a></div>

```blood sig
pub fn inject_baggage(bag: Baggage, mut headers: http.ClientHeaders) fails { Error }
```

Injects W3C `baggage` into `http.ClientHeaders` when non-empty.

<div class="ref-item" id="otel-inject_trace_context"><a class="ref-name" href="#otel-inject_trace_context">otel.inject_trace_context</a></div>

```blood sig
pub fn inject_trace_context(ctx: SpanContext, mut headers: http.ClientHeaders) fails { Error }
```

Injects W3C `traceparent` (and non-empty `tracestate`) into `http.ClientHeaders`.
Formats `traceparent` on the stack without intermediate heap allocations.
Does nothing when `ctx` is invalid.

<div class="ref-item" id="otel-is_valid_baggage_key"><a class="ref-name" href="#otel-is_valid_baggage_key">otel.is_valid_baggage_key</a></div>

```blood sig
pub fn is_valid_baggage_key(key: str) -> bool
```

Whether `key` is a valid HTTP token per RFC 9110 / W3C Baggage.

<div class="ref-item" id="otel-parse_baggage"><a class="ref-name" href="#otel-parse_baggage">otel.parse_baggage</a></div>

```blood sig
pub fn parse_baggage(header: str) -> Baggage
```

Parses a single W3C `baggage` header string into `Baggage`, ignoring malformed members
per W3C Baggage §3.2 and enforcing the 180-entry / 8192-byte bounds without truncating mid-member.

<div class="ref-item" id="otel-parse_traceparent"><a class="ref-name" href="#otel-parse_traceparent">otel.parse_traceparent</a></div>

```blood sig
pub fn parse_traceparent(header: str) -> SpanContext fails { Error }
```

Parses a W3C `traceparent` header string into a remote `SpanContext`.

<div class="ref-item" id="otel-parse_traceparent_bytes"><a class="ref-name" href="#otel-parse_traceparent_bytes">otel.parse_traceparent_bytes</a></div>

```blood sig
pub fn parse_traceparent_bytes(raw: [u8]) -> SpanContext fails { Error }
```

Parses raw W3C `traceparent` header bytes into a remote `SpanContext`.
Enforces W3C Trace Context Level 1/2 rules: lowercase hex only, version `00` exact 55 bytes,
future versions `01`..`fe` permitted with trailing `-<extra>`, version `ff` rejected,
and all-zero trace/span IDs rejected.

<div class="ref-item" id="otel-parse_tracestate"><a class="ref-name" href="#otel-parse_tracestate">otel.parse_tracestate</a></div>

```blood sig
pub fn parse_tracestate(header: str) -> TraceState fails { Error }
```

Parses a W3C `tracestate` header value strictly. Rejects malformed members, duplicate keys,
or headers exceeding 32 members.

<div class="ref-item" id="otel-parse_tracestate_bytes"><a class="ref-name" href="#otel-parse_tracestate_bytes">otel.parse_tracestate_bytes</a></div>

```blood sig
pub fn parse_tracestate_bytes(b: [u8]) -> TraceState fails { Error }
```

Parses raw W3C `tracestate` header bytes strictly without requiring an intermediate `str`.
Pre-counts members for exact capacity and validates ASCII bytes before string creation.
Rejects malformed members, duplicate keys, or headers exceeding 32 members.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="otel-Eq_for_Baggage">std.Eq for otel.Baggage</code> <code id="otel-Eq_for_BaggageEntry">std.Eq for otel.BaggageEntry</code> <code id="otel-Eq_for_BaggageProperty">std.Eq for otel.BaggageProperty</code> <code id="otel-Show_for_Baggage">std.Show for otel.Baggage</code> <code id="otel-Show_for_BaggageEntry">std.Show for otel.BaggageEntry</code> <code id="otel-Show_for_BaggageProperty">std.Show for otel.BaggageProperty</code></p>


## pkg/otel/sampler.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="otel-Sampler"><a class="ref-name" href="#otel-Sampler">otel.Sampler</a></div>

```blood sig
pub struct Sampler { parent_based: bool, root: SampleRule, remote_parent_sampled: SampleRule, remote_parent_not_sampled: SampleRule, local_parent_sampled: SampleRule, local_parent_not_sampled: SampleRule }
```

Built-in OTel head sampler (`Copy`, 48 bytes, zero dynamic dispatch or heap allocation).
When `parent_based == false`, `root` is evaluated directly for every span.
When `parent_based == true`, valid parents select among the four parent-state rules and
root spans evaluate `root`.

<div class="ref-item" id="otel-SampleRule"><a class="ref-name" href="#otel-SampleRule">otel.SampleRule</a></div>

```blood sig
pub struct SampleRule { threshold: u64 }
```

Single deterministic threshold rule encoded as a `u64` in `0..=2^56`:
- `0` => always drop (`AlwaysOff`)
- `2^56` => always record and sample (`AlwaysOn`)
- `1..2^56` => record and sample iff `(trace_id.lo & (2^56 - 1)) < threshold`.

<div class="ref-item" id="otel-SamplingResult"><a class="ref-name" href="#otel-SamplingResult">otel.SamplingResult</a></div>

```blood sig
pub struct SamplingResult { decision: SamplingDecision, attributes: std.Vec<Attribute>, trace_state: TraceState }
```

Full result of evaluating a `Sampler` for a span start.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="otel-SamplingDecision"><a class="ref-name" href="#otel-SamplingDecision">otel.SamplingDecision</a></div>

```blood sig
pub enum SamplingDecision { Drop, RecordOnly, RecordAndSample }
```

Head sampling decision returned by a `Sampler`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="otel-Sampler-always_off"><a class="ref-name" href="#otel-Sampler-always_off">otel.Sampler.always_off</a></div>

```blood sig
pub fn Sampler.always_off() -> Sampler
```

Drops every span regardless of parent context.

<div class="ref-item" id="otel-Sampler-always_on"><a class="ref-name" href="#otel-Sampler-always_on">otel.Sampler.always_on</a></div>

```blood sig
pub fn Sampler.always_on() -> Sampler
```

Samples every span regardless of parent context.

<div class="ref-item" id="otel-Sampler-decide"><a class="ref-name" href="#otel-Sampler-decide">otel.Sampler.decide</a></div>

```blood sig
pub fn Sampler.decide(s: Sampler, parent: SpanContext, trace_id: TraceId) -> SamplingDecision
```

Fast-path sampling decision without constructing a `SamplingResult` or copying `TraceState`.

<div class="ref-item" id="otel-Sampler-parent_based"><a class="ref-name" href="#otel-Sampler-parent_based">otel.Sampler.parent_based</a></div>

```blood sig
pub fn Sampler.parent_based(root: SampleRule) -> Sampler
```

OTel spec default `ParentBased(root)` sampler:
- No valid parent -> `root`
- Remote sampled parent -> `AlwaysOn`
- Remote unsampled parent -> `AlwaysOff`
- Local sampled parent -> `AlwaysOn`
- Local unsampled parent -> `AlwaysOff`

<div class="ref-item" id="otel-Sampler-parent_based_with"><a class="ref-name" href="#otel-Sampler-parent_based_with">otel.Sampler.parent_based_with</a></div>

```blood sig
pub fn Sampler.parent_based_with(root: SampleRule, remote_parent_sampled: SampleRule, remote_parent_not_sampled: SampleRule, local_parent_sampled: SampleRule, local_parent_not_sampled: SampleRule) -> Sampler
```

Fully configurable `ParentBased` sampler overriding all five parent-state delegates.

<div class="ref-item" id="otel-Sampler-should_sample"><a class="ref-name" href="#otel-Sampler-should_sample">otel.Sampler.should_sample</a></div>

```blood sig
pub fn Sampler.should_sample(s: Sampler, parent: SpanContext, trace_id: TraceId, _name: str, _kind: SpanKind) -> SamplingResult
```

Full OTel `should_sample` evaluation returning decision, attributes, and inherited `TraceState`.

<div class="ref-item" id="otel-Sampler-trace_id_ratio"><a class="ref-name" href="#otel-Sampler-trace_id_ratio">otel.Sampler.trace_id_ratio</a></div>

```blood sig
pub fn Sampler.trace_id_ratio(ratio: f64) -> Sampler
```

Deterministic `TraceIdRatioBased` sampler for `ratio` in `[0.0, 1.0]`.

<div class="ref-item" id="otel-SampleRule-always_off"><a class="ref-name" href="#otel-SampleRule-always_off">otel.SampleRule.always_off</a></div>

```blood sig
pub fn SampleRule.always_off() -> SampleRule
```

Always drop.

<div class="ref-item" id="otel-SampleRule-always_on"><a class="ref-name" href="#otel-SampleRule-always_on">otel.SampleRule.always_on</a></div>

```blood sig
pub fn SampleRule.always_on() -> SampleRule
```

Always record and sample.

<div class="ref-item" id="otel-SampleRule-decide"><a class="ref-name" href="#otel-SampleRule-decide">otel.SampleRule.decide</a></div>

```blood sig
pub fn SampleRule.decide(rule: SampleRule, trace_id: TraceId) -> SamplingDecision
```

Evaluates `rule` against `trace_id` in a single branchless comparison.

<div class="ref-item" id="otel-SampleRule-ratio"><a class="ref-name" href="#otel-SampleRule-ratio">otel.SampleRule.ratio</a></div>

```blood sig
pub fn SampleRule.ratio(ratio: f64) -> SampleRule
```

Deterministic `TraceIdRatioBased` rule for `ratio` clamped to `[0.0, 1.0]`.
NaN is treated as `0.0` (fail closed).

<div class="ref-item" id="otel-SamplingDecision-is_recording"><a class="ref-name" href="#otel-SamplingDecision-is_recording">otel.SamplingDecision.is_recording</a></div>

```blood sig
pub fn SamplingDecision.is_recording(d: SamplingDecision) -> bool
```

Whether a span with decision `d` records attributes/events/links.

<div class="ref-item" id="otel-SamplingDecision-is_sampled"><a class="ref-name" href="#otel-SamplingDecision-is_sampled">otel.SamplingDecision.is_sampled</a></div>

```blood sig
pub fn SamplingDecision.is_sampled(d: SamplingDecision) -> bool
```

Whether a span with decision `d` sets the W3C `SAMPLED` trace flag and is exported.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="otel-Eq_for_Sampler">std.Eq for otel.Sampler</code> <code id="otel-Eq_for_SampleRule">std.Eq for otel.SampleRule</code> <code id="otel-Eq_for_SamplingDecision">std.Eq for otel.SamplingDecision</code> <code id="otel-Eq_for_SamplingResult">std.Eq for otel.SamplingResult</code> <code id="otel-Hash_for_Sampler">std.Hash for otel.Sampler</code> <code id="otel-Hash_for_SampleRule">std.Hash for otel.SampleRule</code> <code id="otel-Hash_for_SamplingDecision">std.Hash for otel.SamplingDecision</code> <code id="otel-Ord_for_SamplingDecision">std.Ord for otel.SamplingDecision</code> <code id="otel-Show_for_Sampler">std.Show for otel.Sampler</code> <code id="otel-Show_for_SampleRule">std.Show for otel.SampleRule</code> <code id="otel-Show_for_SamplingDecision">std.Show for otel.SamplingDecision</code> <code id="otel-Show_for_SamplingResult">std.Show for otel.SamplingResult</code></p>


## pkg/otel/span.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="otel-BatchConfig"><a class="ref-name" href="#otel-BatchConfig">otel.BatchConfig</a></div>

```blood sig
pub struct BatchConfig { max_queue_size: u64, max_export_batch_size: u64, scheduled_delay_ms: u64, export_timeout_ms: u64 }
```

Bounded batching parameters matching OTel `BatchSpanProcessor` defaults.

<div class="ref-item" id="otel-BatchProcessor"><a class="ref-name" href="#otel-BatchProcessor">otel.BatchProcessor</a></div>

```blood sig
pub struct BatchProcessor { resource: Resource, config: BatchConfig, .. }
```

Bounded FIFO span batch processor (single-owner, zero lock overhead).
Drops incoming spans when the queue reaches `max_queue_size` (never blocks callers)
and ignores unsampled (`!context.is_sampled()`) spans per OTel SDK specification.

<div class="ref-item" id="otel-BatchStats"><a class="ref-name" href="#otel-BatchStats">otel.BatchStats</a></div>

```blood sig
pub struct BatchStats { enqueued: u64, dropped: u64, exported: u64, rejected: u64, export_errors: u64, queued: u64 }
```

Accounting snapshot reported by `BatchProcessor` and `SharedBatchProcessor`.

<div class="ref-item" id="otel-MemoryExporter"><a class="ref-name" href="#otel-MemoryExporter">otel.MemoryExporter</a></div>

```blood sig
pub struct MemoryExporter
```

Simple in-memory span collector for deterministic tests and local inspection.

<div class="ref-item" id="otel-SharedBatchProcessor"><a class="ref-name" href="#otel-SharedBatchProcessor">otel.SharedBatchProcessor</a></div>

```blood sig
pub struct SharedBatchProcessor
```

Thread-safe, `Shareable + Portable` handle to a `BatchProcessor` guarded by `std.sync.Mutex`.
Clone handles via `share` and release every handle via `release`.

<div class="ref-item" id="otel-Span"><a class="ref-name" href="#otel-Span">otel.Span</a></div>

```blood sig
pub struct Span { context: SpanContext, parent_span_id: SpanId, parent_is_remote: bool, name: str, kind: SpanKind, start_time_unix_nano: u64, attributes: std.Vec<Attribute>, dropped_attributes_count: u32, events: std.Vec<Event>, dropped_events_count: u32, links: std.Vec<Link>, dropped_links_count: u32, status: SpanStatus, scope: Scope, limits: SpanLimits, is_recording: bool }
```

Active in-flight span handle. When `is_recording == false` (unsampled / dropped), every
recording mutation is an inline no-op with zero heap allocations.

<div class="ref-item" id="otel-SpanData"><a class="ref-name" href="#otel-SpanData">otel.SpanData</a></div>

```blood sig
pub struct SpanData { context: SpanContext, parent_span_id: SpanId, parent_is_remote: bool, name: str, kind: SpanKind, start_time_unix_nano: u64, end_time_unix_nano: u64, attributes: std.Vec<Attribute>, dropped_attributes_count: u32, events: std.Vec<Event>, dropped_events_count: u32, links: std.Vec<Link>, dropped_links_count: u32, status: SpanStatus, scope: Scope }
```

Immutable completed span record ready for batching and OTLP export.

<div class="ref-item" id="otel-Tracer"><a class="ref-name" href="#otel-Tracer">otel.Tracer</a></div>

```blood sig
pub struct Tracer { scope: Scope, sampler: Sampler, limits: SpanLimits, .. }
```

Tracer that creates sampled or non-recording `Span` instances with an owned `IdGenerator`.

<div class="ref-item" id="otel-TracerConfig"><a class="ref-name" href="#otel-TracerConfig">otel.TracerConfig</a></div>

```blood sig
pub struct TracerConfig { scope: Scope, sampler: Sampler, limits: SpanLimits }
```

Configuration for a `Tracer`.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="otel-DEFAULT_EXPORT_TIMEOUT_MS"><a class="ref-name" href="#otel-DEFAULT_EXPORT_TIMEOUT_MS">otel.DEFAULT_EXPORT_TIMEOUT_MS</a></div>

```blood sig
pub const DEFAULT_EXPORT_TIMEOUT_MS: u64
```

Default export timeout in milliseconds (OTel SDK spec default: 30000 ms).

<div class="ref-item" id="otel-DEFAULT_MAX_EXPORT_BATCH_SIZE"><a class="ref-name" href="#otel-DEFAULT_MAX_EXPORT_BATCH_SIZE">otel.DEFAULT_MAX_EXPORT_BATCH_SIZE</a></div>

```blood sig
pub const DEFAULT_MAX_EXPORT_BATCH_SIZE: u64
```

Default maximum spans per export batch (OTel SDK spec default: 512).

<div class="ref-item" id="otel-DEFAULT_MAX_QUEUE_SIZE"><a class="ref-name" href="#otel-DEFAULT_MAX_QUEUE_SIZE">otel.DEFAULT_MAX_QUEUE_SIZE</a></div>

```blood sig
pub const DEFAULT_MAX_QUEUE_SIZE: u64
```

Default bounded batch queue size (OTel SDK spec default: 2048).

<div class="ref-item" id="otel-DEFAULT_SCHEDULED_DELAY_MS"><a class="ref-name" href="#otel-DEFAULT_SCHEDULED_DELAY_MS">otel.DEFAULT_SCHEDULED_DELAY_MS</a></div>

```blood sig
pub const DEFAULT_SCHEDULED_DELAY_MS: u64
```

Default scheduled batch flush interval in milliseconds (OTel SDK spec default: 5000 ms).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="otel-BatchConfig-default"><a class="ref-name" href="#otel-BatchConfig-default">otel.BatchConfig.default</a></div>

```blood sig
pub fn BatchConfig.default() -> BatchConfig
```

Default bounded batching configuration (2048 queue, 512 batch, 5000 ms delay).

<div class="ref-item" id="otel-BatchProcessor-drain_all"><a class="ref-name" href="#otel-BatchProcessor-drain_all">otel.BatchProcessor.drain_all</a></div>

```blood sig
pub fn BatchProcessor.drain_all(mut bp: BatchProcessor) -> Vec<SpanData>
```

Drains every span currently queued into a `Vec` in FIFO order.

<div class="ref-item" id="otel-BatchProcessor-end_span"><a class="ref-name" href="#otel-BatchProcessor-end_span">otel.BatchProcessor.end_span</a></div>

```blood sig
pub fn BatchProcessor.end_span(mut bp: BatchProcessor, move span: Span, end_time_unix_nano: u64) -> bool
```

Finishes `span` at `end_time_unix_nano` and enqueues it if recording and sampled.

<div class="ref-item" id="otel-BatchProcessor-is_empty"><a class="ref-name" href="#otel-BatchProcessor-is_empty">otel.BatchProcessor.is_empty</a></div>

```blood sig
pub fn BatchProcessor.is_empty(bp: BatchProcessor) -> bool
```

Whether the bounded queue holds zero spans.

<div class="ref-item" id="otel-BatchProcessor-is_shutdown"><a class="ref-name" href="#otel-BatchProcessor-is_shutdown">otel.BatchProcessor.is_shutdown</a></div>

```blood sig
pub fn BatchProcessor.is_shutdown(bp: BatchProcessor) -> bool
```

Whether `shutdown` has been invoked.

<div class="ref-item" id="otel-BatchProcessor-len"><a class="ref-name" href="#otel-BatchProcessor-len">otel.BatchProcessor.len</a></div>

```blood sig
pub fn BatchProcessor.len(bp: BatchProcessor) -> u64
```

Number of spans currently buffered in the bounded queue.

<div class="ref-item" id="otel-BatchProcessor-new"><a class="ref-name" href="#otel-BatchProcessor-new">otel.BatchProcessor.new</a></div>

```blood sig
pub fn BatchProcessor.new(move resource: Resource, config: BatchConfig = BatchConfig.default()) -> BatchProcessor
```

Creates a bounded `BatchProcessor` for `resource` with `config`.

<div class="ref-item" id="otel-BatchProcessor-on_end"><a class="ref-name" href="#otel-BatchProcessor-on_end">otel.BatchProcessor.on_end</a></div>

```blood sig
pub fn BatchProcessor.on_end(mut bp: BatchProcessor, move span: SpanData) -> bool
```

Enqueues a completed sampled span into the bounded FIFO queue.
Returns `true` when enqueued; returns `false` (without incrementing `dropped`) for unsampled
spans, or returns `false` and increments `dropped` when the queue is full or shut down.

<div class="ref-item" id="otel-BatchProcessor-record_export_error"><a class="ref-name" href="#otel-BatchProcessor-record_export_error">otel.BatchProcessor.record_export_error</a></div>

```blood sig
pub fn BatchProcessor.record_export_error(mut bp: BatchProcessor, failed_spans: u64)
```

Records an export transport failure on `bp`, saturating `export_errors` and `dropped` at `std.u64.MAX`.

<div class="ref-item" id="otel-BatchProcessor-record_export_ok"><a class="ref-name" href="#otel-BatchProcessor-record_export_ok">otel.BatchProcessor.record_export_ok</a></div>

```blood sig
pub fn BatchProcessor.record_export_ok(mut bp: BatchProcessor, sent: u64, rejected: u64)
```

Records export outcome accounting on `bp`, clamping `rejected` to `sent` and saturating totals
at `std.u64.MAX` so `accepted + rejected == sent` per batch without overflowing even if a
collector over-reports `rejected_spans`.

<div class="ref-item" id="otel-BatchProcessor-should_flush"><a class="ref-name" href="#otel-BatchProcessor-should_flush">otel.BatchProcessor.should_flush</a></div>

```blood sig
pub fn BatchProcessor.should_flush(bp: BatchProcessor, now_ms: u64) -> bool
```

Whether the queue has reached `max_export_batch_size` or `scheduled_delay_ms` has elapsed
since the last flush with at least one buffered span.

<div class="ref-item" id="otel-BatchProcessor-shutdown"><a class="ref-name" href="#otel-BatchProcessor-shutdown">otel.BatchProcessor.shutdown</a></div>

```blood sig
pub fn BatchProcessor.shutdown(mut bp: BatchProcessor) -> Vec<SpanData>
```

Marks `bp` shut down (rejecting subsequent `on_end` calls) and drains all remaining spans.

<div class="ref-item" id="otel-BatchProcessor-stats"><a class="ref-name" href="#otel-BatchProcessor-stats">otel.BatchProcessor.stats</a></div>

```blood sig
pub fn BatchProcessor.stats(bp: BatchProcessor) -> BatchStats
```

Current accounting snapshot.

<div class="ref-item" id="otel-BatchProcessor-take_batch"><a class="ref-name" href="#otel-BatchProcessor-take_batch">otel.BatchProcessor.take_batch</a></div>

```blood sig
pub fn BatchProcessor.take_batch(mut bp: BatchProcessor, now_ms: u64) -> Vec<SpanData>
```

Drains up to `max_export_batch_size` spans in FIFO order into a newly allocated `Vec`.

<div class="ref-item" id="otel-BatchProcessor-take_batch_into"><a class="ref-name" href="#otel-BatchProcessor-take_batch_into">otel.BatchProcessor.take_batch_into</a></div>

```blood sig
pub fn BatchProcessor.take_batch_into(mut bp: BatchProcessor, now_ms: u64, mut out: Vec<SpanData>) -> u64
```

Drains up to `max_export_batch_size` spans in FIFO order into `out` (appending to `out`)
and returns the number of spans drained.

<div class="ref-item" id="otel-BatchProcessor-take_batch_up_to_into"><a class="ref-name" href="#otel-BatchProcessor-take_batch_up_to_into">otel.BatchProcessor.take_batch_up_to_into</a></div>

```blood sig
pub fn BatchProcessor.take_batch_up_to_into(mut bp: BatchProcessor, now_ms: u64, max_spans: u64, mut out: Vec<SpanData>) -> u64
```

Drains up to `min(max_spans, max_export_batch_size)` spans in FIFO order into `out`
(appending to `out`) and returns the number of spans drained.

<div class="ref-item" id="otel-MemoryExporter-clear"><a class="ref-name" href="#otel-MemoryExporter-clear">otel.MemoryExporter.clear</a></div>

```blood sig
pub fn MemoryExporter.clear(mut e: MemoryExporter)
```

Empties collected spans while keeping buffer capacity.

<div class="ref-item" id="otel-MemoryExporter-export"><a class="ref-name" href="#otel-MemoryExporter-export">otel.MemoryExporter.export</a></div>

```blood sig
pub fn MemoryExporter.export(mut e: MemoryExporter, move batch: Vec<SpanData>)
```

Appends a batch of spans to `e`.

<div class="ref-item" id="otel-MemoryExporter-len"><a class="ref-name" href="#otel-MemoryExporter-len">otel.MemoryExporter.len</a></div>

```blood sig
pub fn MemoryExporter.len(e: MemoryExporter) -> u64
```

Number of exported spans stored.

<div class="ref-item" id="otel-MemoryExporter-new"><a class="ref-name" href="#otel-MemoryExporter-new">otel.MemoryExporter.new</a></div>

```blood sig
pub fn MemoryExporter.new() -> MemoryExporter
```

Creates an empty `MemoryExporter`.

<div class="ref-item" id="otel-MemoryExporter-spans"><a class="ref-name" href="#otel-MemoryExporter-spans">otel.MemoryExporter.spans</a></div>

```blood sig
pub fn MemoryExporter.spans(e: MemoryExporter) -> [SpanData]
```

Borrowed slice of all exported spans.

<div class="ref-item" id="otel-SharedBatchProcessor-drain_all"><a class="ref-name" href="#otel-SharedBatchProcessor-drain_all">otel.SharedBatchProcessor.drain_all</a></div>

```blood sig
pub fn SharedBatchProcessor.drain_all(s: SharedBatchProcessor) -> Vec<SpanData>
```

Thread-safe `drain_all`.

<div class="ref-item" id="otel-SharedBatchProcessor-end_span"><a class="ref-name" href="#otel-SharedBatchProcessor-end_span">otel.SharedBatchProcessor.end_span</a></div>

```blood sig
pub fn SharedBatchProcessor.end_span(s: SharedBatchProcessor, move span: Span, end_time_unix_nano: u64) -> bool
```

Thread-safe `end_span` into the shared bounded queue.

<div class="ref-item" id="otel-SharedBatchProcessor-is_empty"><a class="ref-name" href="#otel-SharedBatchProcessor-is_empty">otel.SharedBatchProcessor.is_empty</a></div>

```blood sig
pub fn SharedBatchProcessor.is_empty(s: SharedBatchProcessor) -> bool
```

Thread-safe `is_empty`.

<div class="ref-item" id="otel-SharedBatchProcessor-is_shutdown"><a class="ref-name" href="#otel-SharedBatchProcessor-is_shutdown">otel.SharedBatchProcessor.is_shutdown</a></div>

```blood sig
pub fn SharedBatchProcessor.is_shutdown(s: SharedBatchProcessor) -> bool
```

Thread-safe `is_shutdown`.

<div class="ref-item" id="otel-SharedBatchProcessor-len"><a class="ref-name" href="#otel-SharedBatchProcessor-len">otel.SharedBatchProcessor.len</a></div>

```blood sig
pub fn SharedBatchProcessor.len(s: SharedBatchProcessor) -> u64
```

Thread-safe `len`.

<div class="ref-item" id="otel-SharedBatchProcessor-new"><a class="ref-name" href="#otel-SharedBatchProcessor-new">otel.SharedBatchProcessor.new</a></div>

```blood sig
pub fn SharedBatchProcessor.new(move resource: Resource, config: BatchConfig = BatchConfig.default()) -> SharedBatchProcessor
```

Creates a new `SharedBatchProcessor`.

<div class="ref-item" id="otel-SharedBatchProcessor-on_end"><a class="ref-name" href="#otel-SharedBatchProcessor-on_end">otel.SharedBatchProcessor.on_end</a></div>

```blood sig
pub fn SharedBatchProcessor.on_end(s: SharedBatchProcessor, move span: SpanData) -> bool
```

Thread-safe `on_end` into the shared bounded queue.

<div class="ref-item" id="otel-SharedBatchProcessor-record_export_error"><a class="ref-name" href="#otel-SharedBatchProcessor-record_export_error">otel.SharedBatchProcessor.record_export_error</a></div>

```blood sig
pub fn SharedBatchProcessor.record_export_error(s: SharedBatchProcessor, failed_spans: u64)
```

Thread-safe `record_export_error`.

<div class="ref-item" id="otel-SharedBatchProcessor-record_export_ok"><a class="ref-name" href="#otel-SharedBatchProcessor-record_export_ok">otel.SharedBatchProcessor.record_export_ok</a></div>

```blood sig
pub fn SharedBatchProcessor.record_export_ok(s: SharedBatchProcessor, sent: u64, rejected: u64)
```

Thread-safe `record_export_ok`.

<div class="ref-item" id="otel-SharedBatchProcessor-release"><a class="ref-name" href="#otel-SharedBatchProcessor-release">otel.SharedBatchProcessor.release</a></div>

```blood sig
pub fn SharedBatchProcessor.release(move s: SharedBatchProcessor)
```

Releases one handle; destroys the processor when the last handle drops.

<div class="ref-item" id="otel-SharedBatchProcessor-resource"><a class="ref-name" href="#otel-SharedBatchProcessor-resource">otel.SharedBatchProcessor.resource</a></div>

```blood sig
pub fn SharedBatchProcessor.resource(s: SharedBatchProcessor) -> Resource
```

Thread-safe `resource` clone.

<div class="ref-item" id="otel-SharedBatchProcessor-share"><a class="ref-name" href="#otel-SharedBatchProcessor-share">otel.SharedBatchProcessor.share</a></div>

```blood sig
pub fn SharedBatchProcessor.share(s: SharedBatchProcessor) -> SharedBatchProcessor
```

Increments the reference count and returns a sibling handle.

<div class="ref-item" id="otel-SharedBatchProcessor-should_flush"><a class="ref-name" href="#otel-SharedBatchProcessor-should_flush">otel.SharedBatchProcessor.should_flush</a></div>

```blood sig
pub fn SharedBatchProcessor.should_flush(s: SharedBatchProcessor, now_ms: u64) -> bool
```

Thread-safe `should_flush`.

<div class="ref-item" id="otel-SharedBatchProcessor-shutdown"><a class="ref-name" href="#otel-SharedBatchProcessor-shutdown">otel.SharedBatchProcessor.shutdown</a></div>

```blood sig
pub fn SharedBatchProcessor.shutdown(s: SharedBatchProcessor) -> Vec<SpanData>
```

Thread-safe `shutdown` returning all remaining buffered spans.

<div class="ref-item" id="otel-SharedBatchProcessor-stats"><a class="ref-name" href="#otel-SharedBatchProcessor-stats">otel.SharedBatchProcessor.stats</a></div>

```blood sig
pub fn SharedBatchProcessor.stats(s: SharedBatchProcessor) -> BatchStats
```

Thread-safe `stats` snapshot.

<div class="ref-item" id="otel-SharedBatchProcessor-take_batch"><a class="ref-name" href="#otel-SharedBatchProcessor-take_batch">otel.SharedBatchProcessor.take_batch</a></div>

```blood sig
pub fn SharedBatchProcessor.take_batch(s: SharedBatchProcessor, now_ms: u64) -> Vec<SpanData>
```

Thread-safe `take_batch`.

<div class="ref-item" id="otel-SharedBatchProcessor-take_batch_into"><a class="ref-name" href="#otel-SharedBatchProcessor-take_batch_into">otel.SharedBatchProcessor.take_batch_into</a></div>

```blood sig
pub fn SharedBatchProcessor.take_batch_into(s: SharedBatchProcessor, now_ms: u64, mut out: Vec<SpanData>) -> u64
```

Thread-safe `take_batch_into` reusing caller-provided storage.

<div class="ref-item" id="otel-SharedBatchProcessor-take_batch_up_to_into"><a class="ref-name" href="#otel-SharedBatchProcessor-take_batch_up_to_into">otel.SharedBatchProcessor.take_batch_up_to_into</a></div>

```blood sig
pub fn SharedBatchProcessor.take_batch_up_to_into(s: SharedBatchProcessor, now_ms: u64, max_spans: u64, mut out: Vec<SpanData>) -> u64
```

Thread-safe `take_batch_up_to_into` reusing caller-provided storage.

<div class="ref-item" id="otel-Span-add_event"><a class="ref-name" href="#otel-Span-add_event">otel.Span.add_event</a></div>

```blood sig
pub fn Span.add_event(mut s: Span, name: str, time_unix_nano: u64, move attributes: Vec<Attribute>)
```

Adds a timed event to the span, enforcing `max_events` and `max_attributes_per_event`.

<div class="ref-item" id="otel-Span-add_link"><a class="ref-name" href="#otel-Span-add_link">otel.Span.add_link</a></div>

```blood sig
pub fn Span.add_link(mut s: Span, move context: SpanContext, move attributes: Vec<Attribute>)
```

Adds a causal link to the span, enforcing `max_links` and `max_attributes_per_link`.

<div class="ref-item" id="otel-Span-finish"><a class="ref-name" href="#otel-Span-finish">otel.Span.finish</a></div>

```blood sig
pub fn Span.finish(move s: Span, end_time_unix_nano: u64) -> Option<SpanData>
```

Ends `s` at `end_time_unix_nano`, moving its recorded payload into `SpanData` with zero clones.
Returns `None` for non-recording spans.

<div class="ref-item" id="otel-Span-finish_now"><a class="ref-name" href="#otel-Span-finish_now">otel.Span.finish_now</a></div>

```blood sig
pub fn Span.finish_now(move s: Span) -> Option<SpanData> needs { std.sys.Clock }
```

Ends `s` using `std.sys.Clock.wall()`, clamping `end_time_unix_nano` to at least
`s.start_time_unix_nano` so backward wall-clock jumps never emit negative durations.

<div class="ref-item" id="otel-Span-is_recording"><a class="ref-name" href="#otel-Span-is_recording">otel.Span.is_recording</a></div>

```blood sig
pub fn Span.is_recording(s: Span) -> bool
```

Whether this span is actively recording telemetry.

<div class="ref-item" id="otel-Span-non_recording"><a class="ref-name" href="#otel-Span-non_recording">otel.Span.non_recording</a></div>

```blood sig
pub fn Span.non_recording(move context: SpanContext) -> Span
```

Constructs a lightweight non-recording `Span` wrapping `context` (zero heap allocations).

<div class="ref-item" id="otel-Span-record_error"><a class="ref-name" href="#otel-Span-record_error">otel.Span.record_error</a></div>

```blood sig
pub fn Span.record_error(mut s: Span, err_type: str, err_message: str, time_unix_nano: u64)
```

Records a semantic `"exception"` event with `exception.type` and `exception.message`.

<div class="ref-item" id="otel-Span-set_attribute"><a class="ref-name" href="#otel-Span-set_attribute">otel.Span.set_attribute</a></div>

```blood sig
pub fn Span.set_attribute(mut s: Span, key: str, move value: AttrValue)
```

Sets or updates an arbitrary `Attribute` value, enforcing `SpanLimits`.

<div class="ref-item" id="otel-Span-set_bool"><a class="ref-name" href="#otel-Span-set_bool">otel.Span.set_bool</a></div>

```blood sig
pub fn Span.set_bool(mut s: Span, key: str, value: bool)
```

Sets or updates a `bool` attribute.

<div class="ref-item" id="otel-Span-set_float"><a class="ref-name" href="#otel-Span-set_float">otel.Span.set_float</a></div>

```blood sig
pub fn Span.set_float(mut s: Span, key: str, value: f64)
```

Sets or updates an `f64` attribute.

<div class="ref-item" id="otel-Span-set_int"><a class="ref-name" href="#otel-Span-set_int">otel.Span.set_int</a></div>

```blood sig
pub fn Span.set_int(mut s: Span, key: str, value: i64)
```

Sets or updates an `i64` attribute.

<div class="ref-item" id="otel-Span-set_status"><a class="ref-name" href="#otel-Span-set_status">otel.Span.set_status</a></div>

```blood sig
pub fn Span.set_status(mut s: Span, code: StatusCode, message: str = "")
```

Sets the span status following OTel precedence (`Ok` locks status; `Unset` is ignored).

<div class="ref-item" id="otel-Span-set_str"><a class="ref-name" href="#otel-Span-set_str">otel.Span.set_str</a></div>

```blood sig
pub fn Span.set_str(mut s: Span, key: str, value: str)
```

Sets or updates a string attribute.

<div class="ref-item" id="otel-Span-update_name"><a class="ref-name" href="#otel-Span-update_name">otel.Span.update_name</a></div>

```blood sig
pub fn Span.update_name(mut s: Span, name: str)
```

Updates the span name when recording.

<div class="ref-item" id="otel-SpanData-duration_ns"><a class="ref-name" href="#otel-SpanData-duration_ns">otel.SpanData.duration_ns</a></div>

```blood sig
pub fn SpanData.duration_ns(s: SpanData) -> u64
```

Elapsed duration of `s` in nanoseconds (clamped to `0` if end < start).

<div class="ref-item" id="otel-SpanData-otlp_flags"><a class="ref-name" href="#otel-SpanData-otlp_flags">otel.SpanData.otlp_flags</a></div>

```blood sig
pub fn SpanData.otlp_flags(s: SpanData) -> u32
```

Encodes the OTLP v1.3+ `Span.flags` 32-bit word for `s`.

<div class="ref-item" id="otel-Tracer-new"><a class="ref-name" href="#otel-Tracer-new">otel.Tracer.new</a></div>

```blood sig
pub fn Tracer.new(move config: TracerConfig) -> Tracer needs { std.sys.Random } fails { std.os.Errno }
```

Constructs a `Tracer` seeded from `std.sys.Random`.

<div class="ref-item" id="otel-Tracer-seeded"><a class="ref-name" href="#otel-Tracer-seeded">otel.Tracer.seeded</a></div>

```blood sig
pub fn Tracer.seeded(move config: TracerConfig, seed: u64) -> Tracer
```

Constructs a `Tracer` with a deterministic PRNG seed (for reproducible tests and benchmarks).

<div class="ref-item" id="otel-Tracer-start_now"><a class="ref-name" href="#otel-Tracer-start_now">otel.Tracer.start_now</a></div>

```blood sig
pub fn Tracer.start_now(mut t: Tracer, name: str, kind: SpanKind, parent: SpanContext) -> Span needs { std.sys.Clock }
```

Starts a span using `std.sys.Clock.wall()` for its start timestamp.
Evaluates the sampler first so dropped spans skip the wall-clock read.

<div class="ref-item" id="otel-Tracer-start_root"><a class="ref-name" href="#otel-Tracer-start_root">otel.Tracer.start_root</a></div>

```blood sig
pub fn Tracer.start_root(mut t: Tracer, name: str, start_time_unix_nano: u64) -> Span
```

Starts a root span at `start_time_unix_nano` with `SpanKind.Internal`.

<div class="ref-item" id="otel-Tracer-start_span"><a class="ref-name" href="#otel-Tracer-start_span">otel.Tracer.start_span</a></div>

```blood sig
pub fn Tracer.start_span(mut t: Tracer, name: str, kind: SpanKind, parent: SpanContext, start_time_unix_nano: u64) -> Span
```

Starts a span at explicit `start_time_unix_nano` with optional `parent` context.
When the sampler decides `Drop`, returns a zero-allocation non-recording `Span` carrying
the propagated (unsampled) `SpanContext`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="otel-Eq_for_BatchConfig">std.Eq for otel.BatchConfig</code> <code id="otel-Eq_for_BatchStats">std.Eq for otel.BatchStats</code> <code id="otel-Eq_for_MemoryExporter">std.Eq for otel.MemoryExporter</code> <code id="otel-Eq_for_Span">std.Eq for otel.Span</code> <code id="otel-Eq_for_SpanData">std.Eq for otel.SpanData</code> <code id="otel-Eq_for_Tracer">std.Eq for otel.Tracer</code> <code id="otel-Eq_for_TracerConfig">std.Eq for otel.TracerConfig</code> <code id="otel-Show_for_BatchConfig">std.Show for otel.BatchConfig</code> <code id="otel-Show_for_BatchStats">std.Show for otel.BatchStats</code> <code id="otel-Show_for_MemoryExporter">std.Show for otel.MemoryExporter</code> <code id="otel-Show_for_Span">std.Show for otel.Span</code> <code id="otel-Show_for_SpanData">std.Show for otel.SpanData</code> <code id="otel-Show_for_Tracer">std.Show for otel.Tracer</code> <code id="otel-Show_for_TracerConfig">std.Show for otel.TracerConfig</code></p>

