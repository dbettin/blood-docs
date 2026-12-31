---
title: std/log
description: std.Log: structured logging as a service.
---

`std/log` has 63 public items in blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-log-OwnedField"><a class="ref-name" href="#std-log-OwnedField">std.log.OwnedField</a><a class="ref-of" href="#of-std-log-OwnedField">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L53" target="_blank" rel="noopener" title="std.log.OwnedField on GitHub">std/log.blood ↗</a></div>

```blood sig
pub struct std.log.OwnedField { key: str, value: Value }
```

Owned copy of a `Field`.

<div class="ref-members" id="of-std-log-OwnedField">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-log-OwnedField-bool" data-of="std.log.OwnedField"><a class="ref-name" href="#std-log-OwnedField-bool">std.log.OwnedField.bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L67" target="_blank" rel="noopener" title="std.log.OwnedField.bool on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.OwnedField.bool(key: str, value: bool) -> OwnedField
```

Builds an owned boolean field.

<div class="ref-item" id="std-log-OwnedField-float" data-of="std.log.OwnedField"><a class="ref-name" href="#std-log-OwnedField-float">std.log.OwnedField.float</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L65" target="_blank" rel="noopener" title="std.log.OwnedField.float on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.OwnedField.float(key: str, value: f64) -> OwnedField
```

Builds an owned floating-point field.

<div class="ref-item" id="std-log-OwnedField-from_field" data-of="std.log.OwnedField"><a class="ref-name" href="#std-log-OwnedField-from_field">std.log.OwnedField.from_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L70" target="_blank" rel="noopener" title="std.log.OwnedField.from_field on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.OwnedField.from_field(f: Field) -> OwnedField
```

Copies a borrowed `Field` into an `OwnedField`.

<div class="ref-item" id="std-log-OwnedField-int" data-of="std.log.OwnedField"><a class="ref-name" href="#std-log-OwnedField-int">std.log.OwnedField.int</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L61" target="_blank" rel="noopener" title="std.log.OwnedField.int on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.OwnedField.int(key: str, value: i64) -> OwnedField
```

Builds an owned signed-integer field.

<div class="ref-item" id="std-log-OwnedField-str" data-of="std.log.OwnedField"><a class="ref-name" href="#std-log-OwnedField-str">std.log.OwnedField.str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L59" target="_blank" rel="noopener" title="std.log.OwnedField.str on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.OwnedField.str(key: str, value: str) -> OwnedField
```

Builds an owned string field.

<div class="ref-item" id="std-log-OwnedField-uint" data-of="std.log.OwnedField"><a class="ref-name" href="#std-log-OwnedField-uint">std.log.OwnedField.uint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L63" target="_blank" rel="noopener" title="std.log.OwnedField.uint on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.OwnedField.uint(key: str, value: u64) -> OwnedField
```

Builds an owned unsigned-integer field.

</div>

<div class="ref-item" id="std-log-Record"><a class="ref-name" href="#std-log-Record">std.log.Record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L255" target="_blank" rel="noopener" title="std.log.Record on GitHub">std/log.blood ↗</a></div>

```blood sig
pub struct std.log.Record { kind: std.log.Record.Kind, level: Level, target: str, ts_ns: i64, ctx: std.Option<SpanContext>, parent_id: std.Option<SpanId>, msg: str, fields: std.Vec<OwnedField>, duration_ns: u64, status: SpanStatus }
```

Owned snapshot of a single log event or span lifecycle record.
`Float` field equality follows IEEE `f64` (`==`), so `NaN != NaN`.

<div class="ref-item" id="std-log-Span"><a class="ref-name" href="#std-log-Span">std.log.Span</a><a class="ref-of" href="#of-std-log-Span">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L272" target="_blank" rel="noopener" title="std.log.Span on GitHub">std/log.blood ↗</a></div>

```blood sig
pub linear struct std.log.Span
```

Leak-proof, thread-bound active span handle; consume with `Span.end` or `Span.end_with`.
Because `service std.Log` dispatch is lexically scoped to the enclosing `provide` (matching
`std.sys.Fs` handles), a `Span` must be ended under the same `std.Log` provider chain that
opened it; ending it under a swapped provider will not reach the opening sink.

<div class="ref-members" id="of-std-log-Span">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-log-Span-context" data-of="std.log.Span"><a class="ref-name" href="#std-log-Span-context">std.log.Span.context</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L275" target="_blank" rel="noopener" title="std.log.Span.context on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.Span.context(s: Span) -> Option<SpanContext>
```

Active span context, or `.None` when filtered out by the active `std.Log` layer.

<div class="ref-item" id="std-log-Span-end" data-of="std.log.Span"><a class="ref-name" href="#std-log-Span-end">std.log.Span.end</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L284" target="_blank" rel="noopener" title="std.log.Span.end on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.Span.end(move s: Span) needs { std.Log }
```

Closes the span with its recorded status and no trailing fields.
Must be called under the same `std.Log` provider chain that opened `s`.

<div class="ref-item" id="std-log-Span-end_with" data-of="std.log.Span"><a class="ref-name" href="#std-log-Span-end_with">std.log.Span.end_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L293" target="_blank" rel="noopener" title="std.log.Span.end_with on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.Span.end_with(move s: Span, status: SpanStatus, fields: [Field]) needs { std.Log }
```

Closes the span with an explicit `status` and trailing `fields`.
Must be called under the same `std.Log` provider chain that opened `s`.

<div class="ref-item" id="std-log-Span-is_active" data-of="std.log.Span"><a class="ref-name" href="#std-log-Span-is_active">std.log.Span.is_active</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L277" target="_blank" rel="noopener" title="std.log.Span.is_active on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.Span.is_active(s: Span) -> bool
```

Whether this span is backed by an active sink span.

<div class="ref-item" id="std-log-Span-mark_error" data-of="std.log.Span"><a class="ref-name" href="#std-log-Span-mark_error">std.log.Span.mark_error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L281" target="_blank" rel="noopener" title="std.log.Span.mark_error on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.Span.mark_error(mut s: Span)
```

Marks the span outcome as `SpanStatus.Error` (pair with `errdefer`).

<div class="ref-item" id="std-log-Span-set_status" data-of="std.log.Span"><a class="ref-name" href="#std-log-Span-set_status">std.log.Span.set_status</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L279" target="_blank" rel="noopener" title="std.log.Span.set_status on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.Span.set_status(mut s: Span, status: SpanStatus)
```

Sets the status recorded when the span ends.

</div>

<div class="ref-item" id="std-log-SpanContext"><a class="ref-name" href="#std-log-SpanContext">std.log.SpanContext</a><a class="ref-of" href="#of-std-log-SpanContext">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L164" target="_blank" rel="noopener" title="std.log.SpanContext on GitHub">std/log.blood ↗</a></div>

```blood sig
pub struct std.log.SpanContext { trace_id: TraceId, span_id: SpanId, flags: u8, is_remote: bool }
```

W3C Trace Context span identity with non-zero IDs (`flags` bit 0 marks sampled traces).
Derived `Eq`, `Hash`, and `Show` include `is_remote`, so a parsed remote context does not compare equal
to a local context with identical IDs and flags.

<div class="ref-members" id="of-std-log-SpanContext">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-log-SpanContext-child" data-of="std.log.SpanContext"><a class="ref-name" href="#std-log-SpanContext-child">std.log.SpanContext.child</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L170" target="_blank" rel="noopener" title="std.log.SpanContext.child on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.SpanContext.child(c: SpanContext, span_id: SpanId) -> SpanContext
```

Derives a local child context preserving `c.trace_id` and the sampled bit (`c.flags & 1`),
clearing reserved flag bits per W3C Trace Context Level 1.

<div class="ref-item" id="std-log-SpanContext-is_sampled" data-of="std.log.SpanContext"><a class="ref-name" href="#std-log-SpanContext-is_sampled">std.log.SpanContext.is_sampled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L167" target="_blank" rel="noopener" title="std.log.SpanContext.is_sampled on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.SpanContext.is_sampled(c: SpanContext) -> bool
```

Whether the W3C sampled flag (bit 0) is set.

<div class="ref-item" id="std-log-SpanContext-parse_traceparent" data-of="std.log.SpanContext"><a class="ref-name" href="#std-log-SpanContext-parse_traceparent">std.log.SpanContext.parse_traceparent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L203" target="_blank" rel="noopener" title="std.log.SpanContext.parse_traceparent on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.SpanContext.parse_traceparent(raw: [u8]) -> Option<SpanContext>
```

Parses a W3C Trace Context Level 1 `traceparent` header (accepting `[u8]`, `str`, or `view str`
via auto-borrow) into a remote `SpanContext`, trimming leading and trailing HTTP OWS (`' '` and
`'\t'`).

Rejects uppercase hex, version `0xff`, all-zero IDs, and trailing bytes on version `00`.
Version `00` preserves all 8 `flags` bits unchanged (including reserved bits). Future versions
(`01..=fe`) must end at byte 55 or continue with `'-'`. Because `SpanContext`
formats as version `00` and drops unknown trailing fields, future-version `flags` are masked
to the sampled bit (`raw_flags & 1`); callers forwarding a future-version header untouched
should keep the raw header bytes.

<div class="ref-item" id="std-log-SpanContext-to_traceparent" data-of="std.log.SpanContext"><a class="ref-name" href="#std-log-SpanContext-to_traceparent">std.log.SpanContext.to_traceparent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L189" target="_blank" rel="noopener" title="std.log.SpanContext.to_traceparent on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.SpanContext.to_traceparent(c: SpanContext) -> str
```

Formats `c` as a 55-byte version-`00` W3C `traceparent` header (`00-<trace>-<span>-<flags>`).

<div class="ref-item" id="std-log-SpanContext-to_traceparent_bytes" data-of="std.log.SpanContext"><a class="ref-name" href="#std-log-SpanContext-to_traceparent_bytes">std.log.SpanContext.to_traceparent_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L175" target="_blank" rel="noopener" title="std.log.SpanContext.to_traceparent_bytes on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.SpanContext.to_traceparent_bytes(c: SpanContext) -> [u8; 55]
```

Formats `c` as a canonical lowercase 55-byte version-`00` W3C `traceparent` header
(`00-<trace>-<span>-<flags>`) without allocating.

</div>

<div class="ref-item" id="std-log-SpanId"><a class="ref-name" href="#std-log-SpanId">std.log.SpanId</a><a class="ref-of" href="#of-std-log-SpanId">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L134" target="_blank" rel="noopener" title="std.log.SpanId on GitHub">std/log.blood ↗</a></div>

```blood sig
pub struct std.log.SpanId
```

Non-zero 8-byte W3C Trace Context span identifier (W3C Trace Context §3.2.2.4).

<div class="ref-members" id="of-std-log-SpanId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-log-SpanId-as_u64" data-of="std.log.SpanId"><a class="ref-name" href="#std-log-SpanId-as_u64">std.log.SpanId.as_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L151" target="_blank" rel="noopener" title="std.log.SpanId.as_u64 on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.SpanId.as_u64(id: SpanId) -> u64
```

Raw non-zero 64-bit value of `id`.

<div class="ref-item" id="std-log-SpanId-from_bytes" data-of="std.log.SpanId"><a class="ref-name" href="#std-log-SpanId-from_bytes">std.log.SpanId.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L141" target="_blank" rel="noopener" title="std.log.SpanId.from_bytes on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.SpanId.from_bytes(b: [u8; 8]) -> Option<SpanId>
```

Constructs a span identifier from 8 big-endian bytes, returning `.None` when all zero.

<div class="ref-item" id="std-log-SpanId-from_hex" data-of="std.log.SpanId"><a class="ref-name" href="#std-log-SpanId-from_hex">std.log.SpanId.from_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L155" target="_blank" rel="noopener" title="std.log.SpanId.from_hex on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.SpanId.from_hex(s: str) -> Option<SpanId>
```

Parses 16 strictly lowercase hex digits into a non-zero `SpanId`, rejecting all zeros.

<div class="ref-item" id="std-log-SpanId-from_u64" data-of="std.log.SpanId"><a class="ref-name" href="#std-log-SpanId-from_u64">std.log.SpanId.from_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L137" target="_blank" rel="noopener" title="std.log.SpanId.from_u64 on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.SpanId.from_u64(raw: u64) -> Option<SpanId>
```

Constructs a span identifier from a 64-bit integer, returning `.None` for `0`.

<div class="ref-item" id="std-log-SpanId-to_bytes" data-of="std.log.SpanId"><a class="ref-name" href="#std-log-SpanId-to_bytes">std.log.SpanId.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L145" target="_blank" rel="noopener" title="std.log.SpanId.to_bytes on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.SpanId.to_bytes(id: SpanId) -> [u8; 8]
```

Encodes `id` as 8 big-endian bytes.

<div class="ref-item" id="std-log-SpanId-to_hex" data-of="std.log.SpanId"><a class="ref-name" href="#std-log-SpanId-to_hex">std.log.SpanId.to_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L153" target="_blank" rel="noopener" title="std.log.SpanId.to_hex on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.SpanId.to_hex(id: SpanId) -> str
```

Formats `id` as 16 lowercase hexadecimal ASCII digits.

</div>

<div class="ref-item" id="std-log-SpanOpen"><a class="ref-name" href="#std-log-SpanOpen">std.log.SpanOpen</a><a class="ref-of" href="#of-std-log-SpanOpen">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L230" target="_blank" rel="noopener" title="std.log.SpanOpen on GitHub">std/log.blood ↗</a></div>

```blood sig
pub linear struct std.log.SpanOpen { ctx: SpanContext, parent_id: std.Option<SpanId>, start_ns: u64 }
```

Low-level `service std.Log` SPI token returned by `begin_span` and consumed by `end_span`.
Application code should call `std.Log.span` or `std.Log.span_at` for the `Span` wrapper.
`linear` prevents accidental copies/replays and leaked tokens; foreign-package `std.Log`
layers construct and consume tokens via `SpanOpen.new` and `SpanOpen.into_parts`.

<div class="ref-members" id="of-std-log-SpanOpen">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-log-SpanOpen-into_parts" data-of="std.log.SpanOpen"><a class="ref-name" href="#std-log-SpanOpen-into_parts">std.log.SpanOpen.into_parts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L239" target="_blank" rel="noopener" title="std.log.SpanOpen.into_parts on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.SpanOpen.into_parts(move open: SpanOpen) -> (SpanContext, Option<SpanId>, u64)
```

Low-level SPI destructor consuming `open` into `(ctx, parent_id, start_ns)`.

<div class="ref-item" id="std-log-SpanOpen-new" data-of="std.log.SpanOpen"><a class="ref-name" href="#std-log-SpanOpen-new">std.log.SpanOpen.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L234" target="_blank" rel="noopener" title="std.log.SpanOpen.new on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.SpanOpen.new(ctx: SpanContext, parent_id: Option<SpanId>, start_ns: u64) -> SpanOpen
```

Low-level SPI constructor for `std.Log` layers minting a `SpanOpen`.

</div>

<div class="ref-item" id="std-log-TraceId"><a class="ref-name" href="#std-log-TraceId">std.log.TraceId</a><a class="ref-of" href="#of-std-log-TraceId">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L93" target="_blank" rel="noopener" title="std.log.TraceId on GitHub">std/log.blood ↗</a></div>

```blood sig
pub struct std.log.TraceId
```

Non-zero 16-byte W3C Trace Context trace identifier (big-endian word order).
Invariant: `hi != 0 || lo != 0` (W3C Trace Context §3.2.2.3).

<div class="ref-members" id="of-std-log-TraceId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-log-TraceId-from_bytes" data-of="std.log.TraceId"><a class="ref-name" href="#std-log-TraceId-from_bytes">std.log.TraceId.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L102" target="_blank" rel="noopener" title="std.log.TraceId.from_bytes on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.TraceId.from_bytes(b: [u8; 16]) -> Option<TraceId>
```

Constructs a trace identifier from 16 big-endian bytes, returning `.None` when all zero.

<div class="ref-item" id="std-log-TraceId-from_hex" data-of="std.log.TraceId"><a class="ref-name" href="#std-log-TraceId-from_hex">std.log.TraceId.from_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L127" target="_blank" rel="noopener" title="std.log.TraceId.from_hex on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.TraceId.from_hex(s: str) -> Option<TraceId>
```

Parses 32 strictly lowercase hex digits into a non-zero `TraceId`, rejecting all zeros.

<div class="ref-item" id="std-log-TraceId-from_u64s" data-of="std.log.TraceId"><a class="ref-name" href="#std-log-TraceId-from_u64s">std.log.TraceId.from_u64s</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L97" target="_blank" rel="noopener" title="std.log.TraceId.from_u64s on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.TraceId.from_u64s(hi: u64, lo: u64) -> Option<TraceId>
```

Constructs a trace identifier from big-endian high and low 64-bit words,
returning `.None` when both words are zero.

<div class="ref-item" id="std-log-TraceId-hi" data-of="std.log.TraceId"><a class="ref-name" href="#std-log-TraceId-hi">std.log.TraceId.hi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L116" target="_blank" rel="noopener" title="std.log.TraceId.hi on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.TraceId.hi(id: TraceId) -> u64
```

High 64 bits of `id` in big-endian order.

<div class="ref-item" id="std-log-TraceId-lo" data-of="std.log.TraceId"><a class="ref-name" href="#std-log-TraceId-lo">std.log.TraceId.lo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L118" target="_blank" rel="noopener" title="std.log.TraceId.lo on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.TraceId.lo(id: TraceId) -> u64
```

Low 64 bits of `id` in big-endian order.

<div class="ref-item" id="std-log-TraceId-to_bytes" data-of="std.log.TraceId"><a class="ref-name" href="#std-log-TraceId-to_bytes">std.log.TraceId.to_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L109" target="_blank" rel="noopener" title="std.log.TraceId.to_bytes on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.TraceId.to_bytes(id: TraceId) -> [u8; 16]
```

Encodes `id` as 16 big-endian bytes.

<div class="ref-item" id="std-log-TraceId-to_hex" data-of="std.log.TraceId"><a class="ref-name" href="#std-log-TraceId-to_hex">std.log.TraceId.to_hex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L120" target="_blank" rel="noopener" title="std.log.TraceId.to_hex on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.TraceId.to_hex(id: TraceId) -> str
```

Formats `id` as 32 lowercase hexadecimal ASCII digits.

</div>


## Enums

<div class="ref-item" id="std-log-Field"><a class="ref-name" href="#std-log-Field">std.log.Field</a><a class="ref-of" href="#of-std-log-Field">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L21" target="_blank" rel="noopener" title="std.log.Field on GitHub">std/log.blood ↗</a></div>

```blood sig
pub enum std.log.Field { Str (view str, view str), Int (view str, i64), Uint (view str, u64), Float (view str, f64), Bool (view str, bool) }
```

Borrowed key-value attribute passed to `std.Log` operations without allocation.

<div class="ref-members" id="of-std-log-Field">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-log-Field-key" data-of="std.log.Field"><a class="ref-name" href="#std-log-Field-key">std.log.Field.key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L30" target="_blank" rel="noopener" title="std.log.Field.key on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.Field.key(f: Field) -> view str
```

Returns the attribute key of `f`.

</div>

<div class="ref-item" id="std-log-Level"><a class="ref-name" href="#std-log-Level">std.log.Level</a><a class="ref-of" href="#of-std-log-Level">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L6" target="_blank" rel="noopener" title="std.log.Level on GitHub">std/log.blood ↗</a></div>

```blood sig
pub enum std.log.Level { Trace, Debug, Info, Warn, Error }
```

Ordered severity levels matching OTLP `SeverityNumber` (1, 5, 9, 13, 17).

<div class="ref-members" id="of-std-log-Level">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-log-Level-as_str" data-of="std.log.Level"><a class="ref-name" href="#std-log-Level-as_str">std.log.Level.as_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L9" target="_blank" rel="noopener" title="std.log.Level.as_str on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.Level.as_str(level: Level) -> str
```

Lowercase ASCII name for `level`.

<div class="ref-item" id="std-log-Level-severity" data-of="std.log.Level"><a class="ref-name" href="#std-log-Level-severity">std.log.Level.severity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L15" target="_blank" rel="noopener" title="std.log.Level.severity on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.Level.severity(level: Level) -> u8
```

OTLP `SeverityNumber` base for `level` (1, 5, 9, 13, 17).

</div>

<div class="ref-item" id="std-log-Record-Kind"><a class="ref-name" href="#std-log-Record-Kind">std.log.Record.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L250" target="_blank" rel="noopener" title="std.log.Record.Kind on GitHub">std/log.blood ↗</a></div>

```blood sig
pub enum std.log.Record.Kind { Event, SpanBegin, SpanEnd }
```

Kind of entry captured in a `Record`.

<div class="ref-item" id="std-log-SpanStatus"><a class="ref-name" href="#std-log-SpanStatus">std.log.SpanStatus</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L246" target="_blank" rel="noopener" title="std.log.SpanStatus on GitHub">std/log.blood ↗</a></div>

```blood sig
pub enum std.log.SpanStatus { Unset, Ok, Error }
```

Outcome attached when a span closes.

<div class="ref-item" id="std-log-Value"><a class="ref-name" href="#std-log-Value">std.log.Value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L43" target="_blank" rel="noopener" title="std.log.Value on GitHub">std/log.blood ↗</a></div>

```blood sig
pub enum std.log.Value { Str (str), Int (i64), Uint (u64), Float (f64), Bool (bool) }
```

Owned value portion of a `Field`.
`Float` equality follows IEEE `f64` (`==`), so `NaN != NaN`.


## Services

<div class="ref-item" id="std-Log"><a class="ref-name" href="#std-Log">std.Log</a><a class="ref-of" href="#of-std-Log">4 operations, 9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L304" target="_blank" rel="noopener" title="std.Log on GitHub">std/log.blood ↗</a></div>

```blood sig
pub shareable service std.Log default std.Log.Null
```

Single observability seam for structured events and spans (total and infallible).
`shareable` so concurrent tasks (`fork` / `par_map`) can log; open `Span` handles remain
`Pinned` and thread-bound. Defaults to `std.Log.Null`.

<div class="ref-members" id="of-std-Log">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-Log-begin_span" data-of="std.Log"><a class="ref-name" href="#std-Log-begin_span">std.Log.begin_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L311" target="_blank" rel="noopener" title="std.Log.begin_span on GitHub">std/log.blood ↗</a></div>

```blood sig
fn std.Log.begin_span(level: std.log.Level, target: str, parent: Option<std.log.SpanContext>, name: str, fields: [std.log.Field]) -> Option<std.log.SpanOpen>
```

Low-level SPI: starts a span, returning `.None` when disabled or at tracker capacity.
Prefer `std.Log.span` or `std.Log.span_at` for application code.

<div class="ref-item" id="std-Log-emit" data-of="std.Log"><a class="ref-name" href="#std-Log-emit">std.Log.emit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L308" target="_blank" rel="noopener" title="std.Log.emit on GitHub">std/log.blood ↗</a></div>

```blood sig
fn std.Log.emit(level: std.log.Level, target: str, ctx: Option<std.log.SpanContext>, msg: str, fields: [std.log.Field])
```

Emits a structured log event.

<div class="ref-item" id="std-Log-enabled" data-of="std.Log"><a class="ref-name" href="#std-Log-enabled">std.Log.enabled</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L306" target="_blank" rel="noopener" title="std.Log.enabled on GitHub">std/log.blood ↗</a></div>

```blood sig
fn std.Log.enabled(level: std.log.Level, target: str) -> bool
```

Whether an event or span at `level` for `target` should be recorded.

<div class="ref-item" id="std-Log-end_span" data-of="std.Log"><a class="ref-name" href="#std-Log-end_span">std.Log.end_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L313" target="_blank" rel="noopener" title="std.Log.end_span on GitHub">std/log.blood ↗</a></div>

```blood sig
fn std.Log.end_span(move open: std.log.SpanOpen, status: std.log.SpanStatus, fields: [std.log.Field])
```

Low-level SPI: consumes and closes a span token previously returned by `begin_span`.

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Log-debug" data-of="std.Log"><a class="ref-name" href="#std-Log-debug">std.Log.debug</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L343" target="_blank" rel="noopener" title="std.Log.debug on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.Log.debug(msg: str, fields: [Field] = EMPTY_FIELDS) needs { std.Log }
```

Emits a `Debug` event.

<div class="ref-item" id="std-Log-error" data-of="std.Log"><a class="ref-name" href="#std-Log-error">std.Log.error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L349" target="_blank" rel="noopener" title="std.Log.error on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.Log.error(msg: str, fields: [Field] = EMPTY_FIELDS) needs { std.Log }
```

Emits an `Error` event.

<div class="ref-item" id="std-Log-info" data-of="std.Log"><a class="ref-name" href="#std-Log-info">std.Log.info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L345" target="_blank" rel="noopener" title="std.Log.info on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.Log.info(msg: str, fields: [Field] = EMPTY_FIELDS) needs { std.Log }
```

Emits an `Info` event.

<div class="ref-item" id="std-Log-log" data-of="std.Log"><a class="ref-name" href="#std-Log-log">std.Log.log</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L337" target="_blank" rel="noopener" title="std.Log.log on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.Log.log(level: Level, target: str, msg: str, fields: [Field] = EMPTY_FIELDS, ctx: Option<SpanContext> = .None) needs { std.Log }
```

Emits an event at `level` for `target` with optional `fields` and explicit span `ctx`.

<div class="ref-item" id="std-Log-span" data-of="std.Log"><a class="ref-name" href="#std-Log-span">std.Log.span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L361" target="_blank" rel="noopener" title="std.Log.span on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.Log.span(name: str, fields: [Field] = EMPTY_FIELDS) -> Span needs { std.Log }
```

Opens a linear `Span` at `Info` level with no explicit target or parent.

<div class="ref-item" id="std-Log-span_at" data-of="std.Log"><a class="ref-name" href="#std-Log-span_at">std.Log.span_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L352" target="_blank" rel="noopener" title="std.Log.span_at on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.Log.span_at(level: Level, target: str, parent: Option<SpanContext>, name: str, fields: [Field] = EMPTY_FIELDS) -> Span needs { std.Log }
```

Opens a linear `Span` at `level` for `target` with an optional explicit `parent`. A forked task
doesn't inherit the active span: pass the parent's `Span.context()` as `parent`.

<div class="ref-item" id="std-Log-trace" data-of="std.Log"><a class="ref-name" href="#std-Log-trace">std.Log.trace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L341" target="_blank" rel="noopener" title="std.Log.trace on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.Log.trace(msg: str, fields: [Field] = EMPTY_FIELDS) needs { std.Log }
```

Emits a `Trace` event.

<div class="ref-item" id="std-Log-warn" data-of="std.Log"><a class="ref-name" href="#std-Log-warn">std.Log.warn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L347" target="_blank" rel="noopener" title="std.Log.warn on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.Log.warn(msg: str, fields: [Field] = EMPTY_FIELDS) needs { std.Log }
```

Emits a `Warn` event.

<div class="ref-item" id="std-Log-with_span" data-of="std.Log"><a class="ref-name" href="#std-Log-with_span">std.Log.with_span</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L364" target="_blank" rel="noopener" title="std.Log.with_span on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.Log.with_span<R: ?Discard>(name: str, fields: [Field] = EMPTY_FIELDS, body: || -> R from { body } fails E) -> R needs { std.Log } fails E
```

Opens a scoped `Span` at `Info` level for the duration of `body`, marking it
`SpanStatus.Error` if `body` fails.

</div>


## Layers

<div class="ref-item" id="std-Log-Null"><a class="ref-name" href="#std-Log-Null">std.Log.Null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L317" target="_blank" rel="noopener" title="std.Log.Null on GitHub">std/log.blood ↗</a></div>

```blood sig
pub layer std.Log.Null: std.Log
```

Zero-cost no-op `std.Log` layer: disables every level and drops all events and spans.


## Functions

<div class="ref-item" id="std-log-own_fields"><a class="ref-name" href="#std-log-own_fields">std.log.own_fields</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood#L81" target="_blank" rel="noopener" title="std.log.own_fields on GitHub">std/log.blood ↗</a></div>

```blood sig
pub fn std.log.own_fields(fields: [Field]) -> Vec<OwnedField>
```

Copies a slice of borrowed fields into an owned `Vec<OwnedField>`.


## Trait implementations

<p class="ref-impls"><code id="std-log-Eq_for_Level">Eq for std.log.Level</code> <code id="std-log-Eq_for_OwnedField">Eq for std.log.OwnedField</code> <code id="std-log-Eq_for_Record">Eq for std.log.Record</code> <code id="std-log-Eq_for_SpanContext">Eq for std.log.SpanContext</code> <code id="std-log-Eq_for_SpanId">Eq for std.log.SpanId</code> <code id="std-log-Eq_for_SpanStatus">Eq for std.log.SpanStatus</code> <code id="std-log-Eq_for_TraceId">Eq for std.log.TraceId</code> <code id="std-log-Eq_for_Value">Eq for std.log.Value</code> <code id="std-log-Hash_for_Level">Hash for std.log.Level</code> <code id="std-log-Hash_for_SpanContext">Hash for std.log.SpanContext</code> <code id="std-log-Hash_for_SpanId">Hash for std.log.SpanId</code> <code id="std-log-Hash_for_SpanStatus">Hash for std.log.SpanStatus</code> <code id="std-log-Hash_for_TraceId">Hash for std.log.TraceId</code> <code id="std-log-Ord_for_Level">Ord for std.log.Level</code> <code id="std-log-Ord_for_SpanId">Ord for std.log.SpanId</code> <code id="std-log-Ord_for_SpanStatus">Ord for std.log.SpanStatus</code> <code id="std-log-Ord_for_TraceId">Ord for std.log.TraceId</code> <code id="std-log-Record-Eq_for_Kind">Eq for std.log.Record.Kind</code> <code id="std-log-Record-Show_for_Kind">Show for std.log.Record.Kind</code> <code id="std-log-Show_for_Level">Show for std.log.Level</code> <code id="std-log-Show_for_OwnedField">Show for std.log.OwnedField</code> <code id="std-log-Show_for_Record">Show for std.log.Record</code> <code id="std-log-Show_for_SpanContext">Show for std.log.SpanContext</code> <code id="std-log-Show_for_SpanId">Show for std.log.SpanId</code> <code id="std-log-Show_for_SpanStatus">Show for std.log.SpanStatus</code> <code id="std-log-Show_for_TraceId">Show for std.log.TraceId</code> <code id="std-log-Show_for_Value">Show for std.log.Value</code></p>


## Files

| File | Items |
|---|---|
| [std/log.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/log.blood) | 63 |
