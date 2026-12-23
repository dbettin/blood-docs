---
title: std/log
description: std.Log: structured logging as a service. 49 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/log.blood](#std-log-blood) | 49 |

## std/log.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-Log"><a class="ref-name" href="#std-Log">std.Log</a></div>

```blood sig
pub shareable service std.Log default std.Log.Null
```

Single observability seam for structured events and spans (total and infallible).

<p class="ref-kind">Layers</p>

<div class="ref-item" id="std-Log-Null"><a class="ref-name" href="#std-Log-Null">std.Log.Null</a></div>

```blood sig
pub layer std.Log.Null: std.Log
```

Zero-cost no-op `std.Log` layer: disables every level and drops all events and spans.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-log-Span"><a class="ref-name" href="#std-log-Span">std.log.Span</a></div>

```blood sig
pub linear struct Span
```

Leak-proof, thread-bound active span handle; consume with `Span.end` or `Span.end_with`.

<div class="ref-item" id="std-log-SpanContext"><a class="ref-name" href="#std-log-SpanContext">std.log.SpanContext</a></div>

```blood sig
pub struct SpanContext
```

W3C Trace Context span identity (`flags` bit 0 marks sampled traces).

<div class="ref-item" id="std-log-SpanId"><a class="ref-name" href="#std-log-SpanId">std.log.SpanId</a></div>

```blood sig
pub struct SpanId
```

8-byte W3C Trace Context span identifier.

<div class="ref-item" id="std-log-SpanOpen"><a class="ref-name" href="#std-log-SpanOpen">std.log.SpanOpen</a></div>

```blood sig
pub linear struct SpanOpen
```

Low-level `service std.Log` SPI token returned by `begin_span` and consumed by `end_span`.

<div class="ref-item" id="std-log-TraceId"><a class="ref-name" href="#std-log-TraceId">std.log.TraceId</a></div>

```blood sig
pub struct TraceId
```

16-byte W3C Trace Context trace identifier (big-endian word order).

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-log-Field"><a class="ref-name" href="#std-log-Field">std.log.Field</a></div>

```blood sig
pub enum Field
```

Borrowed key-value attribute passed to `std.Log` operations without allocation.

<div class="ref-item" id="std-log-Level"><a class="ref-name" href="#std-log-Level">std.log.Level</a></div>

```blood sig
pub enum Level
```

Ordered severity levels matching OTLP `SeverityNumber` (1, 5, 9, 13, 17).

<div class="ref-item" id="std-log-SpanStatus"><a class="ref-name" href="#std-log-SpanStatus">std.log.SpanStatus</a></div>

```blood sig
pub enum SpanStatus
```

Outcome attached when a span closes.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-Log-debug"><a class="ref-name" href="#std-Log-debug">std.Log.debug</a></div>

```blood sig
pub fn std.Log.debug(msg: str, fields: [Field] = EMPTY_FIELDS) needs { std.Log }
```

Emits a `Debug` event.

<div class="ref-item" id="std-Log-error"><a class="ref-name" href="#std-Log-error">std.Log.error</a></div>

```blood sig
pub fn std.Log.error(msg: str, fields: [Field] = EMPTY_FIELDS) needs { std.Log }
```

Emits an `Error` event.

<div class="ref-item" id="std-log-Field-key"><a class="ref-name" href="#std-log-Field-key">std.log.Field.key</a></div>

```blood sig
pub fn Field.key(f: Field) -> view str
```

Returns the attribute key of `f`.

<div class="ref-item" id="std-Log-info"><a class="ref-name" href="#std-Log-info">std.Log.info</a></div>

```blood sig
pub fn std.Log.info(msg: str, fields: [Field] = EMPTY_FIELDS) needs { std.Log }
```

Emits an `Info` event.

<div class="ref-item" id="std-log-Level-as_str"><a class="ref-name" href="#std-log-Level-as_str">std.log.Level.as_str</a></div>

```blood sig
pub fn Level.as_str(level: Level) -> str
```

Lowercase ASCII name for `level`.

<div class="ref-item" id="std-log-Level-severity"><a class="ref-name" href="#std-log-Level-severity">std.log.Level.severity</a></div>

```blood sig
pub fn Level.severity(level: Level) -> u8
```

OTLP `SeverityNumber` base for `level` (1, 5, 9, 13, 17).

<div class="ref-item" id="std-Log-log"><a class="ref-name" href="#std-Log-log">std.Log.log</a></div>

```blood sig
pub fn std.Log.log(level: Level, target: str, msg: str, fields: [Field] = EMPTY_FIELDS, ctx: Option<SpanContext> = .None) needs { std.Log }
```

Emits an event at `level` for `target` with optional `fields` and explicit span `ctx`.

<div class="ref-item" id="std-log-parse_traceparent"><a class="ref-name" href="#std-log-parse_traceparent">std.log.parse_traceparent</a></div>

```blood sig
pub fn parse_traceparent(raw: str) -> Option<SpanContext>
```

Parses a 55-byte version-00 W3C `traceparent` header, rejecting uppercase hex and zero IDs.

<div class="ref-item" id="std-Log-span"><a class="ref-name" href="#std-Log-span">std.Log.span</a></div>

```blood sig
pub fn std.Log.span(name: str, fields: [Field] = EMPTY_FIELDS) -> Span needs { std.Log }
```

Opens a linear `Span` at `Info` level with no explicit target or parent.

<div class="ref-item" id="std-Log-span_at"><a class="ref-name" href="#std-Log-span_at">std.Log.span_at</a></div>

```blood sig
pub fn std.Log.span_at(level: Level, target: str, parent: Option<SpanContext>, name: str, fields: [Field] = EMPTY_FIELDS) -> Span needs { std.Log }
```

Opens a linear `Span` at `level` for `target` with an optional explicit `parent`.

<div class="ref-item" id="std-log-Span-context"><a class="ref-name" href="#std-log-Span-context">std.log.Span.context</a></div>

```blood sig
pub fn Span.context(s: Span) -> Option<SpanContext>
```

Active span context, or `.None` when filtered out by the active `std.Log` layer.

<div class="ref-item" id="std-log-Span-end"><a class="ref-name" href="#std-log-Span-end">std.log.Span.end</a></div>

```blood sig
pub fn Span.end(move s: Span) needs { std.Log }
```

Closes the span with its recorded status and no trailing fields.

<div class="ref-item" id="std-log-Span-end_with"><a class="ref-name" href="#std-log-Span-end_with">std.log.Span.end_with</a></div>

```blood sig
pub fn Span.end_with(move s: Span, status: SpanStatus, fields: [Field]) needs { std.Log }
```

Closes the span with an explicit `status` and trailing `fields`.

<div class="ref-item" id="std-log-Span-is_active"><a class="ref-name" href="#std-log-Span-is_active">std.log.Span.is_active</a></div>

```blood sig
pub fn Span.is_active(s: Span) -> bool
```

Whether this span is backed by an active sink span.

<div class="ref-item" id="std-log-Span-mark_error"><a class="ref-name" href="#std-log-Span-mark_error">std.log.Span.mark_error</a></div>

```blood sig
pub fn Span.mark_error(mut s: Span)
```

Marks the span outcome as `SpanStatus.Error` (pair with `errdefer`).

<div class="ref-item" id="std-log-Span-set_status"><a class="ref-name" href="#std-log-Span-set_status">std.log.Span.set_status</a></div>

```blood sig
pub fn Span.set_status(mut s: Span, status: SpanStatus)
```

Sets the status recorded when the span ends.

<div class="ref-item" id="std-log-SpanContext-is_sampled"><a class="ref-name" href="#std-log-SpanContext-is_sampled">std.log.SpanContext.is_sampled</a></div>

```blood sig
pub fn SpanContext.is_sampled(c: SpanContext) -> bool
```

Whether the W3C sampled flag (bit 0) is set.

<div class="ref-item" id="std-log-SpanContext-is_valid"><a class="ref-name" href="#std-log-SpanContext-is_valid">std.log.SpanContext.is_valid</a></div>

```blood sig
pub fn SpanContext.is_valid(c: SpanContext) -> bool
```

Whether both `trace_id` and `span_id` are non-zero.

<div class="ref-item" id="std-log-SpanContext-to_traceparent"><a class="ref-name" href="#std-log-SpanContext-to_traceparent">std.log.SpanContext.to_traceparent</a></div>

```blood sig
pub fn SpanContext.to_traceparent(c: SpanContext) -> Option<str>
```

Formats `c` as a 55-byte W3C `traceparent` header (`00-<trace>-<span>-<flags>`), or `.None` when invalid.

<div class="ref-item" id="std-log-SpanId-as_u64"><a class="ref-name" href="#std-log-SpanId-as_u64">std.log.SpanId.as_u64</a></div>

```blood sig
pub fn SpanId.as_u64(id: SpanId) -> u64
```

Raw 64-bit value of `id`.

<div class="ref-item" id="std-log-SpanId-from_hex"><a class="ref-name" href="#std-log-SpanId-from_hex">std.log.SpanId.from_hex</a></div>

```blood sig
pub fn SpanId.from_hex(s: str) -> Option<SpanId>
```

Parses 16 strictly lowercase hex digits into a `SpanId` (call `is_valid` for non-zero).

<div class="ref-item" id="std-log-SpanId-from_u64"><a class="ref-name" href="#std-log-SpanId-from_u64">std.log.SpanId.from_u64</a></div>

```blood sig
pub fn SpanId.from_u64(raw: u64) -> SpanId
```

Constructs a span identifier from a 64-bit integer.

<div class="ref-item" id="std-log-SpanId-is_valid"><a class="ref-name" href="#std-log-SpanId-is_valid">std.log.SpanId.is_valid</a></div>

```blood sig
pub fn SpanId.is_valid(id: SpanId) -> bool
```

Whether `id` is non-zero (valid per W3C Trace Context §3.2.2.4).

<div class="ref-item" id="std-log-SpanId-to_hex"><a class="ref-name" href="#std-log-SpanId-to_hex">std.log.SpanId.to_hex</a></div>

```blood sig
pub fn SpanId.to_hex(id: SpanId) -> str
```

Formats `id` as 16 lowercase hexadecimal ASCII digits.

<div class="ref-item" id="std-log-SpanId-zero"><a class="ref-name" href="#std-log-SpanId-zero">std.log.SpanId.zero</a></div>

```blood sig
pub fn SpanId.zero() -> SpanId
```

All-zero (invalid) span identifier.

<div class="ref-item" id="std-log-SpanOpen-into_parts"><a class="ref-name" href="#std-log-SpanOpen-into_parts">std.log.SpanOpen.into_parts</a></div>

```blood sig
pub fn SpanOpen.into_parts(move open: SpanOpen) -> (SpanContext, Option<SpanId>, u64)
```

Low-level SPI destructor consuming `open` into `(ctx, parent_id, start_ns)`.

<div class="ref-item" id="std-log-SpanOpen-new"><a class="ref-name" href="#std-log-SpanOpen-new">std.log.SpanOpen.new</a></div>

```blood sig
pub fn SpanOpen.new(ctx: SpanContext, parent_id: Option<SpanId>, start_ns: u64) -> SpanOpen
```

Low-level SPI constructor for `std.Log` layers minting a `SpanOpen`.

<div class="ref-item" id="std-Log-trace"><a class="ref-name" href="#std-Log-trace">std.Log.trace</a></div>

```blood sig
pub fn std.Log.trace(msg: str, fields: [Field] = EMPTY_FIELDS) needs { std.Log }
```

Emits a `Trace` event.

<div class="ref-item" id="std-log-TraceId-from_bytes"><a class="ref-name" href="#std-log-TraceId-from_bytes">std.log.TraceId.from_bytes</a></div>

```blood sig
pub fn TraceId.from_bytes(b: [u8; 16]) -> TraceId
```

Constructs a trace identifier from 16 big-endian bytes.

<div class="ref-item" id="std-log-TraceId-from_hex"><a class="ref-name" href="#std-log-TraceId-from_hex">std.log.TraceId.from_hex</a></div>

```blood sig
pub fn TraceId.from_hex(s: str) -> Option<TraceId>
```

Parses 32 strictly lowercase hex digits into a `TraceId` (call `is_valid` for non-zero).

<div class="ref-item" id="std-log-TraceId-from_u64s"><a class="ref-name" href="#std-log-TraceId-from_u64s">std.log.TraceId.from_u64s</a></div>

```blood sig
pub fn TraceId.from_u64s(hi: u64, lo: u64) -> TraceId
```

Constructs a trace identifier from big-endian high and low 64-bit words.

<div class="ref-item" id="std-log-TraceId-hi"><a class="ref-name" href="#std-log-TraceId-hi">std.log.TraceId.hi</a></div>

```blood sig
pub fn TraceId.hi(id: TraceId) -> u64
```

High 64 bits of `id` in big-endian order.

<div class="ref-item" id="std-log-TraceId-is_valid"><a class="ref-name" href="#std-log-TraceId-is_valid">std.log.TraceId.is_valid</a></div>

```blood sig
pub fn TraceId.is_valid(id: TraceId) -> bool
```

Whether `id` is non-zero (valid per W3C Trace Context §3.2.2.3).

<div class="ref-item" id="std-log-TraceId-lo"><a class="ref-name" href="#std-log-TraceId-lo">std.log.TraceId.lo</a></div>

```blood sig
pub fn TraceId.lo(id: TraceId) -> u64
```

Low 64 bits of `id` in big-endian order.

<div class="ref-item" id="std-log-TraceId-to_bytes"><a class="ref-name" href="#std-log-TraceId-to_bytes">std.log.TraceId.to_bytes</a></div>

```blood sig
pub fn TraceId.to_bytes(id: TraceId) -> [u8; 16]
```

Encodes `id` as 16 big-endian bytes.

<div class="ref-item" id="std-log-TraceId-to_hex"><a class="ref-name" href="#std-log-TraceId-to_hex">std.log.TraceId.to_hex</a></div>

```blood sig
pub fn TraceId.to_hex(id: TraceId) -> str
```

Formats `id` as 32 lowercase hexadecimal ASCII digits.

<div class="ref-item" id="std-log-TraceId-zero"><a class="ref-name" href="#std-log-TraceId-zero">std.log.TraceId.zero</a></div>

```blood sig
pub fn TraceId.zero() -> TraceId
```

All-zero (invalid) trace identifier.

<div class="ref-item" id="std-Log-warn"><a class="ref-name" href="#std-Log-warn">std.Log.warn</a></div>

```blood sig
pub fn std.Log.warn(msg: str, fields: [Field] = EMPTY_FIELDS) needs { std.Log }
```

Emits a `Warn` event.

<div class="ref-item" id="std-Log-with_span"><a class="ref-name" href="#std-Log-with_span">std.Log.with_span</a></div>

```blood sig
pub fn std.Log.with_span<R: ?Discard>(name: str, fields: [Field] = EMPTY_FIELDS, body: || -> R from { body } fails E) -> R needs { std.Log } fails E
```

Opens a scoped `Span` at `Info` level for the duration of `body`, marking it `SpanStatus.Error` if `body` fails.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>Eq for Level</code> <code>Eq for SpanContext</code> <code>Eq for SpanId</code> <code>Eq for SpanStatus</code> <code>Eq for TraceId</code> <code>Hash for Level</code> <code>Hash for SpanContext</code> <code>Hash for SpanId</code> <code>Hash for TraceId</code> <code>Ord for Level</code> <code>Ord for SpanId</code> <code>Ord for TraceId</code> <code>Show for Level</code> <code>Show for SpanContext</code> <code>Show for SpanId</code> <code>Show for SpanStatus</code> <code>Show for TraceId</code></p>

