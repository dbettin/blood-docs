---
title: std/log
description: std.Log: structured logging as a service.
---

`std/log` has 53 public items in blood 0.0.22. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

| File | Items |
|---|---|
| [std/log.blood](#std-log-blood) | 53 |

## std/log.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood)

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-Log"><a class="ref-name" href="#std-Log">std.Log</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L187" target="_blank" rel="noopener" aria-label="std.Log on GitHub">source ↗</a></div>

```blood sig
pub shareable service std.Log default std.Log.Null
```

Single observability seam for structured events and spans (total and infallible).
`shareable` so concurrent tasks (`fork` / `par_map`) can log; open `Span` handles remain
`Pinned` and thread-bound. Defaults to `std.Log.Null`.

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-Log-Null"><a class="ref-name" href="#std-Log-Null">std.Log.Null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L200" target="_blank" rel="noopener" aria-label="std.Log.Null on GitHub">source ↗</a></div>

```blood sig
pub layer std.Log.Null: std.Log
```

Zero-cost no-op `std.Log` layer: disables every level and drops all events and spans.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-log-Span"><a class="ref-name" href="#std-log-Span">std.log.Span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L155" target="_blank" rel="noopener" aria-label="std.log.Span on GitHub">source ↗</a></div>

```blood sig
pub linear struct Span
```

Leak-proof, thread-bound active span handle; consume with `Span.end` or `Span.end_with`.
Because `service std.Log` dispatch is lexically scoped to the enclosing `provide` (matching
`std.sys.Fs` handles), a `Span` must be ended under the same `std.Log` provider chain that
opened it; ending it under a swapped provider will not reach the opening sink.

<div class="ref-item" id="std-log-SpanContext"><a class="ref-name" href="#std-log-SpanContext">std.log.SpanContext</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L100" target="_blank" rel="noopener" aria-label="std.log.SpanContext on GitHub">source ↗</a></div>

```blood sig
pub struct SpanContext { trace_id: TraceId, span_id: SpanId, flags: u8 }
```

W3C Trace Context span identity (`flags` bit 0 marks sampled traces).

<div class="ref-item" id="std-log-SpanId"><a class="ref-name" href="#std-log-SpanId">std.log.SpanId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L80" target="_blank" rel="noopener" aria-label="std.log.SpanId on GitHub">source ↗</a></div>

```blood sig
pub struct SpanId
```

8-byte W3C Trace Context span identifier.

<div class="ref-item" id="std-log-SpanOpen"><a class="ref-name" href="#std-log-SpanOpen">std.log.SpanOpen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L135" target="_blank" rel="noopener" aria-label="std.log.SpanOpen on GitHub">source ↗</a></div>

```blood sig
pub linear struct SpanOpen { ctx: SpanContext, parent_id: std.Option<SpanId>, start_ns: u64 }
```

Low-level `service std.Log` SPI token returned by `begin_span` and consumed by `end_span`.
Application code should call `std.Log.span` or `std.Log.span_at` for the `Span` wrapper.
`linear` prevents accidental copies/replays and leaked tokens; foreign-package `std.Log`
layers construct and consume tokens via `SpanOpen.new` and `SpanOpen.into_parts`.

<div class="ref-item" id="std-log-TraceId"><a class="ref-name" href="#std-log-TraceId">std.log.TraceId</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L44" target="_blank" rel="noopener" aria-label="std.log.TraceId on GitHub">source ↗</a></div>

```blood sig
pub struct TraceId
```

16-byte W3C Trace Context trace identifier (big-endian word order).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-log-Field"><a class="ref-name" href="#std-log-Field">std.log.Field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L20" target="_blank" rel="noopener" aria-label="std.log.Field on GitHub">source ↗</a></div>

```blood sig
pub enum Field { Str (view str, view str), Int (view str, i64), Uint (view str, u64), Float (view str, f64), Bool (view str, bool) }
```

Borrowed key-value attribute passed to `std.Log` operations without allocation.

<div class="ref-item" id="std-log-Level"><a class="ref-name" href="#std-log-Level">std.log.Level</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L6" target="_blank" rel="noopener" aria-label="std.log.Level on GitHub">source ↗</a></div>

```blood sig
pub enum Level { Trace, Debug, Info, Warn, Error }
```

Ordered severity levels matching OTLP `SeverityNumber` (1, 5, 9, 13, 17).

<div class="ref-item" id="std-log-SpanStatus"><a class="ref-name" href="#std-log-SpanStatus">std.log.SpanStatus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L149" target="_blank" rel="noopener" aria-label="std.log.SpanStatus on GitHub">source ↗</a></div>

```blood sig
pub enum SpanStatus { Unset, Ok, Error }
```

Outcome attached when a span closes.

<p class="ref-kind">Service operations</p>

<div class="ref-item" id="std-Log-begin_span"><a class="ref-name" href="#std-Log-begin_span">std.Log.begin_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L194" target="_blank" rel="noopener" aria-label="std.Log.begin_span on GitHub">source ↗</a></div>

```blood sig
fn std.Log.begin_span(level: std.log.Level, target: str, parent: Option<std.log.SpanContext>, name: str, fields: [std.log.Field]) -> Option<std.log.SpanOpen>
```

Low-level SPI: starts a span, returning `.None` when disabled or at tracker capacity.
Prefer `std.Log.span` or `std.Log.span_at` for application code.

<div class="ref-item" id="std-Log-emit"><a class="ref-name" href="#std-Log-emit">std.Log.emit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L191" target="_blank" rel="noopener" aria-label="std.Log.emit on GitHub">source ↗</a></div>

```blood sig
fn std.Log.emit(level: std.log.Level, target: str, ctx: Option<std.log.SpanContext>, msg: str, fields: [std.log.Field])
```

Emits a structured log event.

<div class="ref-item" id="std-Log-enabled"><a class="ref-name" href="#std-Log-enabled">std.Log.enabled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L189" target="_blank" rel="noopener" aria-label="std.Log.enabled on GitHub">source ↗</a></div>

```blood sig
fn std.Log.enabled(level: std.log.Level, target: str) -> bool
```

Whether an event or span at `level` for `target` should be recorded.

<div class="ref-item" id="std-Log-end_span"><a class="ref-name" href="#std-Log-end_span">std.Log.end_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L196" target="_blank" rel="noopener" aria-label="std.Log.end_span on GitHub">source ↗</a></div>

```blood sig
fn std.Log.end_span(move open: std.log.SpanOpen, status: std.log.SpanStatus, fields: [std.log.Field])
```

Low-level SPI: consumes and closes a span token previously returned by `begin_span`.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-Log-debug"><a class="ref-name" href="#std-Log-debug">std.Log.debug</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L216" target="_blank" rel="noopener" aria-label="std.Log.debug on GitHub">source ↗</a></div>

```blood sig
pub fn std.Log.debug(msg: str, fields: [Field] = EMPTY_FIELDS) needs { std.Log }
```

Emits a `Debug` event.

<div class="ref-item" id="std-Log-error"><a class="ref-name" href="#std-Log-error">std.Log.error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L222" target="_blank" rel="noopener" aria-label="std.Log.error on GitHub">source ↗</a></div>

```blood sig
pub fn std.Log.error(msg: str, fields: [Field] = EMPTY_FIELDS) needs { std.Log }
```

Emits an `Error` event.

<div class="ref-item" id="std-log-Field-key"><a class="ref-name" href="#std-log-Field-key">std.log.Field.key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L29" target="_blank" rel="noopener" aria-label="std.log.Field.key on GitHub">source ↗</a></div>

```blood sig
pub fn Field.key(f: Field) -> view str
```

Returns the attribute key of `f`.

<div class="ref-item" id="std-Log-info"><a class="ref-name" href="#std-Log-info">std.Log.info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L218" target="_blank" rel="noopener" aria-label="std.Log.info on GitHub">source ↗</a></div>

```blood sig
pub fn std.Log.info(msg: str, fields: [Field] = EMPTY_FIELDS) needs { std.Log }
```

Emits an `Info` event.

<div class="ref-item" id="std-log-Level-as_str"><a class="ref-name" href="#std-log-Level-as_str">std.log.Level.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L9" target="_blank" rel="noopener" aria-label="std.log.Level.as_str on GitHub">source ↗</a></div>

```blood sig
pub fn Level.as_str(level: Level) -> str
```

Lowercase ASCII name for `level`.

<div class="ref-item" id="std-log-Level-severity"><a class="ref-name" href="#std-log-Level-severity">std.log.Level.severity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L14" target="_blank" rel="noopener" aria-label="std.log.Level.severity on GitHub">source ↗</a></div>

```blood sig
pub fn Level.severity(level: Level) -> u8
```

OTLP `SeverityNumber` base for `level` (1, 5, 9, 13, 17).

<div class="ref-item" id="std-Log-log"><a class="ref-name" href="#std-Log-log">std.Log.log</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L210" target="_blank" rel="noopener" aria-label="std.Log.log on GitHub">source ↗</a></div>

```blood sig
pub fn std.Log.log(level: Level, target: str, msg: str, fields: [Field] = EMPTY_FIELDS, ctx: Option<SpanContext> = .None) needs { std.Log }
```

Emits an event at `level` for `target` with optional `fields` and explicit span `ctx`.

<div class="ref-item" id="std-log-parse_traceparent"><a class="ref-name" href="#std-log-parse_traceparent">std.log.parse_traceparent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L120" target="_blank" rel="noopener" aria-label="std.log.parse_traceparent on GitHub">source ↗</a></div>

```blood sig
pub fn parse_traceparent(raw: str) -> Option<SpanContext>
```

Parses a 55-byte version-00 W3C `traceparent` header, rejecting uppercase hex and zero IDs.

<div class="ref-item" id="std-Log-span"><a class="ref-name" href="#std-Log-span">std.Log.span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L231" target="_blank" rel="noopener" aria-label="std.Log.span on GitHub">source ↗</a></div>

```blood sig
pub fn std.Log.span(name: str, fields: [Field] = EMPTY_FIELDS) -> Span needs { std.Log }
```

Opens a linear `Span` at `Info` level with no explicit target or parent.

<div class="ref-item" id="std-Log-span_at"><a class="ref-name" href="#std-Log-span_at">std.Log.span_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L225" target="_blank" rel="noopener" aria-label="std.Log.span_at on GitHub">source ↗</a></div>

```blood sig
pub fn std.Log.span_at(level: Level, target: str, parent: Option<SpanContext>, name: str, fields: [Field] = EMPTY_FIELDS) -> Span needs { std.Log }
```

Opens a linear `Span` at `level` for `target` with an optional explicit `parent`. A forked task
doesn't inherit the active span: pass the parent's `Span.context()` as `parent`.

<div class="ref-item" id="std-log-Span-context"><a class="ref-name" href="#std-log-Span-context">std.log.Span.context</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L158" target="_blank" rel="noopener" aria-label="std.log.Span.context on GitHub">source ↗</a></div>

```blood sig
pub fn Span.context(s: Span) -> Option<SpanContext>
```

Active span context, or `.None` when filtered out by the active `std.Log` layer.

<div class="ref-item" id="std-log-Span-end"><a class="ref-name" href="#std-log-Span-end">std.log.Span.end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L167" target="_blank" rel="noopener" aria-label="std.log.Span.end on GitHub">source ↗</a></div>

```blood sig
pub fn Span.end(move s: Span) needs { std.Log }
```

Closes the span with its recorded status and no trailing fields.
Must be called under the same `std.Log` provider chain that opened `s`.

<div class="ref-item" id="std-log-Span-end_with"><a class="ref-name" href="#std-log-Span-end_with">std.log.Span.end_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L176" target="_blank" rel="noopener" aria-label="std.log.Span.end_with on GitHub">source ↗</a></div>

```blood sig
pub fn Span.end_with(move s: Span, status: SpanStatus, fields: [Field]) needs { std.Log }
```

Closes the span with an explicit `status` and trailing `fields`.
Must be called under the same `std.Log` provider chain that opened `s`.

<div class="ref-item" id="std-log-Span-is_active"><a class="ref-name" href="#std-log-Span-is_active">std.log.Span.is_active</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L160" target="_blank" rel="noopener" aria-label="std.log.Span.is_active on GitHub">source ↗</a></div>

```blood sig
pub fn Span.is_active(s: Span) -> bool
```

Whether this span is backed by an active sink span.

<div class="ref-item" id="std-log-Span-mark_error"><a class="ref-name" href="#std-log-Span-mark_error">std.log.Span.mark_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L164" target="_blank" rel="noopener" aria-label="std.log.Span.mark_error on GitHub">source ↗</a></div>

```blood sig
pub fn Span.mark_error(mut s: Span)
```

Marks the span outcome as `SpanStatus.Error` (pair with `errdefer`).

<div class="ref-item" id="std-log-Span-set_status"><a class="ref-name" href="#std-log-Span-set_status">std.log.Span.set_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L162" target="_blank" rel="noopener" aria-label="std.log.Span.set_status on GitHub">source ↗</a></div>

```blood sig
pub fn Span.set_status(mut s: Span, status: SpanStatus)
```

Sets the status recorded when the span ends.

<div class="ref-item" id="std-log-SpanContext-is_sampled"><a class="ref-name" href="#std-log-SpanContext-is_sampled">std.log.SpanContext.is_sampled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L105" target="_blank" rel="noopener" aria-label="std.log.SpanContext.is_sampled on GitHub">source ↗</a></div>

```blood sig
pub fn SpanContext.is_sampled(c: SpanContext) -> bool
```

Whether the W3C sampled flag (bit 0) is set.

<div class="ref-item" id="std-log-SpanContext-is_valid"><a class="ref-name" href="#std-log-SpanContext-is_valid">std.log.SpanContext.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L103" target="_blank" rel="noopener" aria-label="std.log.SpanContext.is_valid on GitHub">source ↗</a></div>

```blood sig
pub fn SpanContext.is_valid(c: SpanContext) -> bool
```

Whether both `trace_id` and `span_id` are non-zero.

<div class="ref-item" id="std-log-SpanContext-to_traceparent"><a class="ref-name" href="#std-log-SpanContext-to_traceparent">std.log.SpanContext.to_traceparent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L107" target="_blank" rel="noopener" aria-label="std.log.SpanContext.to_traceparent on GitHub">source ↗</a></div>

```blood sig
pub fn SpanContext.to_traceparent(c: SpanContext) -> Option<str>
```

Formats `c` as a 55-byte W3C `traceparent` header (`00-<trace>-<span>-<flags>`), or `.None` when invalid.

<div class="ref-item" id="std-log-SpanId-as_u64"><a class="ref-name" href="#std-log-SpanId-as_u64">std.log.SpanId.as_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L87" target="_blank" rel="noopener" aria-label="std.log.SpanId.as_u64 on GitHub">source ↗</a></div>

```blood sig
pub fn SpanId.as_u64(id: SpanId) -> u64
```

Raw 64-bit value of `id`.

<div class="ref-item" id="std-log-SpanId-from_hex"><a class="ref-name" href="#std-log-SpanId-from_hex">std.log.SpanId.from_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L93" target="_blank" rel="noopener" aria-label="std.log.SpanId.from_hex on GitHub">source ↗</a></div>

```blood sig
pub fn SpanId.from_hex(s: str) -> Option<SpanId>
```

Parses 16 strictly lowercase hex digits into a `SpanId` (call `is_valid` for non-zero).

<div class="ref-item" id="std-log-SpanId-from_u64"><a class="ref-name" href="#std-log-SpanId-from_u64">std.log.SpanId.from_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L85" target="_blank" rel="noopener" aria-label="std.log.SpanId.from_u64 on GitHub">source ↗</a></div>

```blood sig
pub fn SpanId.from_u64(raw: u64) -> SpanId
```

Constructs a span identifier from a 64-bit integer.

<div class="ref-item" id="std-log-SpanId-is_valid"><a class="ref-name" href="#std-log-SpanId-is_valid">std.log.SpanId.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L89" target="_blank" rel="noopener" aria-label="std.log.SpanId.is_valid on GitHub">source ↗</a></div>

```blood sig
pub fn SpanId.is_valid(id: SpanId) -> bool
```

Whether `id` is non-zero (valid per W3C Trace Context §3.2.2.4).

<div class="ref-item" id="std-log-SpanId-to_hex"><a class="ref-name" href="#std-log-SpanId-to_hex">std.log.SpanId.to_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L91" target="_blank" rel="noopener" aria-label="std.log.SpanId.to_hex on GitHub">source ↗</a></div>

```blood sig
pub fn SpanId.to_hex(id: SpanId) -> str
```

Formats `id` as 16 lowercase hexadecimal ASCII digits.

<div class="ref-item" id="std-log-SpanId-zero"><a class="ref-name" href="#std-log-SpanId-zero">std.log.SpanId.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L83" target="_blank" rel="noopener" aria-label="std.log.SpanId.zero on GitHub">source ↗</a></div>

```blood sig
pub fn SpanId.zero() -> SpanId
```

All-zero (invalid) span identifier.

<div class="ref-item" id="std-log-SpanOpen-into_parts"><a class="ref-name" href="#std-log-SpanOpen-into_parts">std.log.SpanOpen.into_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L142" target="_blank" rel="noopener" aria-label="std.log.SpanOpen.into_parts on GitHub">source ↗</a></div>

```blood sig
pub fn SpanOpen.into_parts(move open: SpanOpen) -> (SpanContext, Option<SpanId>, u64)
```

Low-level SPI destructor consuming `open` into `(ctx, parent_id, start_ns)`.

<div class="ref-item" id="std-log-SpanOpen-new"><a class="ref-name" href="#std-log-SpanOpen-new">std.log.SpanOpen.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L138" target="_blank" rel="noopener" aria-label="std.log.SpanOpen.new on GitHub">source ↗</a></div>

```blood sig
pub fn SpanOpen.new(ctx: SpanContext, parent_id: Option<SpanId>, start_ns: u64) -> SpanOpen
```

Low-level SPI constructor for `std.Log` layers minting a `SpanOpen`.

<div class="ref-item" id="std-Log-trace"><a class="ref-name" href="#std-Log-trace">std.Log.trace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L214" target="_blank" rel="noopener" aria-label="std.Log.trace on GitHub">source ↗</a></div>

```blood sig
pub fn std.Log.trace(msg: str, fields: [Field] = EMPTY_FIELDS) needs { std.Log }
```

Emits a `Trace` event.

<div class="ref-item" id="std-log-TraceId-from_bytes"><a class="ref-name" href="#std-log-TraceId-from_bytes">std.log.TraceId.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L51" target="_blank" rel="noopener" aria-label="std.log.TraceId.from_bytes on GitHub">source ↗</a></div>

```blood sig
pub fn TraceId.from_bytes(b: [u8; 16]) -> TraceId
```

Constructs a trace identifier from 16 big-endian bytes.

<div class="ref-item" id="std-log-TraceId-from_hex"><a class="ref-name" href="#std-log-TraceId-from_hex">std.log.TraceId.from_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L73" target="_blank" rel="noopener" aria-label="std.log.TraceId.from_hex on GitHub">source ↗</a></div>

```blood sig
pub fn TraceId.from_hex(s: str) -> Option<TraceId>
```

Parses 32 strictly lowercase hex digits into a `TraceId` (call `is_valid` for non-zero).

<div class="ref-item" id="std-log-TraceId-from_u64s"><a class="ref-name" href="#std-log-TraceId-from_u64s">std.log.TraceId.from_u64s</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L49" target="_blank" rel="noopener" aria-label="std.log.TraceId.from_u64s on GitHub">source ↗</a></div>

```blood sig
pub fn TraceId.from_u64s(hi: u64, lo: u64) -> TraceId
```

Constructs a trace identifier from big-endian high and low 64-bit words.

<div class="ref-item" id="std-log-TraceId-hi"><a class="ref-name" href="#std-log-TraceId-hi">std.log.TraceId.hi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L60" target="_blank" rel="noopener" aria-label="std.log.TraceId.hi on GitHub">source ↗</a></div>

```blood sig
pub fn TraceId.hi(id: TraceId) -> u64
```

High 64 bits of `id` in big-endian order.

<div class="ref-item" id="std-log-TraceId-is_valid"><a class="ref-name" href="#std-log-TraceId-is_valid">std.log.TraceId.is_valid</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L64" target="_blank" rel="noopener" aria-label="std.log.TraceId.is_valid on GitHub">source ↗</a></div>

```blood sig
pub fn TraceId.is_valid(id: TraceId) -> bool
```

Whether `id` is non-zero (valid per W3C Trace Context §3.2.2.3).

<div class="ref-item" id="std-log-TraceId-lo"><a class="ref-name" href="#std-log-TraceId-lo">std.log.TraceId.lo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L62" target="_blank" rel="noopener" aria-label="std.log.TraceId.lo on GitHub">source ↗</a></div>

```blood sig
pub fn TraceId.lo(id: TraceId) -> u64
```

Low 64 bits of `id` in big-endian order.

<div class="ref-item" id="std-log-TraceId-to_bytes"><a class="ref-name" href="#std-log-TraceId-to_bytes">std.log.TraceId.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L53" target="_blank" rel="noopener" aria-label="std.log.TraceId.to_bytes on GitHub">source ↗</a></div>

```blood sig
pub fn TraceId.to_bytes(id: TraceId) -> [u8; 16]
```

Encodes `id` as 16 big-endian bytes.

<div class="ref-item" id="std-log-TraceId-to_hex"><a class="ref-name" href="#std-log-TraceId-to_hex">std.log.TraceId.to_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L66" target="_blank" rel="noopener" aria-label="std.log.TraceId.to_hex on GitHub">source ↗</a></div>

```blood sig
pub fn TraceId.to_hex(id: TraceId) -> str
```

Formats `id` as 32 lowercase hexadecimal ASCII digits.

<div class="ref-item" id="std-log-TraceId-zero"><a class="ref-name" href="#std-log-TraceId-zero">std.log.TraceId.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L47" target="_blank" rel="noopener" aria-label="std.log.TraceId.zero on GitHub">source ↗</a></div>

```blood sig
pub fn TraceId.zero() -> TraceId
```

All-zero (invalid) trace identifier.

<div class="ref-item" id="std-Log-warn"><a class="ref-name" href="#std-Log-warn">std.Log.warn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L220" target="_blank" rel="noopener" aria-label="std.Log.warn on GitHub">source ↗</a></div>

```blood sig
pub fn std.Log.warn(msg: str, fields: [Field] = EMPTY_FIELDS) needs { std.Log }
```

Emits a `Warn` event.

<div class="ref-item" id="std-Log-with_span"><a class="ref-name" href="#std-Log-with_span">std.Log.with_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/log.blood#L234" target="_blank" rel="noopener" aria-label="std.Log.with_span on GitHub">source ↗</a></div>

```blood sig
pub fn std.Log.with_span<R: ?Discard>(name: str, fields: [Field] = EMPTY_FIELDS, body: || -> R from { body } fails E) -> R needs { std.Log } fails E
```

Opens a scoped `Span` at `Info` level for the duration of `body`, marking it
`SpanStatus.Error` if `body` fails.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="std-log-Eq_for_Level">Eq for std.log.Level</code> <code id="std-log-Eq_for_SpanContext">Eq for std.log.SpanContext</code> <code id="std-log-Eq_for_SpanId">Eq for std.log.SpanId</code> <code id="std-log-Eq_for_SpanStatus">Eq for std.log.SpanStatus</code> <code id="std-log-Eq_for_TraceId">Eq for std.log.TraceId</code> <code id="std-log-Hash_for_Level">Hash for std.log.Level</code> <code id="std-log-Hash_for_SpanContext">Hash for std.log.SpanContext</code> <code id="std-log-Hash_for_SpanId">Hash for std.log.SpanId</code> <code id="std-log-Hash_for_TraceId">Hash for std.log.TraceId</code> <code id="std-log-Ord_for_Level">Ord for std.log.Level</code> <code id="std-log-Ord_for_SpanId">Ord for std.log.SpanId</code> <code id="std-log-Ord_for_TraceId">Ord for std.log.TraceId</code> <code id="std-log-Show_for_Level">Show for std.log.Level</code> <code id="std-log-Show_for_SpanContext">Show for std.log.SpanContext</code> <code id="std-log-Show_for_SpanId">Show for std.log.SpanId</code> <code id="std-log-Show_for_SpanStatus">Show for std.log.SpanStatus</code> <code id="std-log-Show_for_TraceId">Show for std.log.TraceId</code></p>

