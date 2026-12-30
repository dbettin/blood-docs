---
title: log
description: Where `std.Log` output goes: stderr, files or memory. 67 public items.
---

```sh
blood pkg add log
```

This page has the README from [pkg/log](https://github.com/anomalyco/blood/tree/v0.0.27/pkg/log) at v0.0.27, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Standard-library-only structured logging and tracing sinks and combinators for `std.Log` (`Ring`, `Stderr`, `File`, `Filter`, `Filter.By`, `With`), with no external dependencies or FFI. The package declares `caps: [.Clock, .Env, .Fs, .Stdio]`: every sink needs `.Clock`, `File` also needs `.Fs`, `Stderr` needs `.Stdio`, and `Filter.Spec.from_env` needs `.Env`.

The optional async-batched OTLP/HTTP exporter (Protobuf for logs and metrics; Protobuf or JSON for traces) lives in the separate [`pkg/otel/http`](https://github.com/anomalyco/blood/tree/v0.0.27/pkg/otel/http) package (`otel.http`), which needs `.Net` and more for its `http` dependency (alongside `otel`, `log`, and `schedule`), so this root package stays dependency-free and never needs `.Net`.

## Public types and layers

- `Ring` / `Ring.Buffer` — bounded in-memory sink and its embeddable buffer handle (`new`, `with_min_level`, `len`, `cap`, `dropped`, `clear`, `snapshot`, `drain`, `close`)
- `Stderr` / `Stderr.Config` / `Stderr.Format` / `Stderr.Control` — stderr sink, its configuration, line format, and `Stderr.dropped()` control surface
- `File` / `File.Config` / `File.Control` — append-mode JSONL file sink with rotation, `create_parent_dir`, `File.dropped()`, and `File.clear()`
- `Filter`, `Filter.Spec`, `Filter.Rule`, `Filter.By` — minimum-level and prefix filtering layers plus `Filter.Spec.with_rule` / `Filter.Spec.from_env`
- `With` — prepends static contextual fields to inner events and spans
- `Record.Kind`, `OwnedRecord`, `OwnedField`, `OwnedValue` — owned record model
- `SpanTracker`, `SpanTracker.Meta`, `SpanTracker.Active`, `SpanTracker.Preflight`, `SpanTracker.IdGenerator` - active-span tracking (1024-span cap) and process-unique ID generation for `std.Log` sinks

## Files

- `record.blood`, `format.blood` — structured log records and formatting
- `ring.blood`, `stderr.blood`, `file.blood` — in-memory ring, stderr, and JSONL file sinks
- `filter.blood`, `with.blood` — filtering and contextual field combinators
- `span.blood` - active-span tracking and process-unique span/trace ID generation

## Tests

```sh
blood check pkg/log/
blood test pkg/log/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="log-File-Config"><a class="ref-name" href="#log-File-Config">log.File.Config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/file.blood#L8" target="_blank" rel="noopener" title="log.File.Config on GitHub">pkg/log/file.blood ↗</a></div>

```blood sig
pub struct log.File.Config { path: str, min_level: std.log.Level, mode: u32, max_bytes: u64, keep: u8, create_parent_dir: bool }
```

Configuration for `log.File`.

See `log.File` for open flags, symlink handling, tail-byte probing, rotation gating, and
synchronization.

- `path: str`: Destination path opened in append mode.
- `min_level: std.log.Level`: Minimum severity recorded by this sink.
- `mode: u32`: POSIX permission bits used when creating the file (default `0o600` = `384`).
- `max_bytes: u64`: Rotate once written bytes reach `max_bytes` (`0` disables rotation). Rotation and truncation run only when `std.sys.Fs.stat_fd` reports a regular file (`std.sys.FileKind.File`); non-regular descriptors are never rotated or truncated, and an unverified descriptor after a failed `Fs.stat_fd` skips rotation until a later check succeeds.
- `keep: u8`: Number of rotated backup files (`<path>.1` .. `<path>.<keep>`) to retain. When `0`, the open regular descriptor is truncated in place via `std.sys.Fs.truncate` before a write that would reach `max_bytes` so the triggering record survives.
- `create_parent_dir: bool`: When `true`, create missing parent directories via `std.sys.Fs.create_dir_mode` with mode `0o700` (`448`) before opening `path` (masked by umask on POSIX; ignored on Windows, where `CreateDirectoryW` receives `Option.None` for security attributes, and by simulated or in-memory `std.sys.Fs` providers such as `SimFs` and `MemFs`).

<div class="ref-item" id="log-Filter-Rule"><a class="ref-name" href="#log-Filter-Rule">log.Filter.Rule</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/filter.blood#L6" target="_blank" rel="noopener" title="log.Filter.Rule on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub struct log.Filter.Rule { prefix: str, level: std.log.Level }
```

Target-prefix level override inside a `Filter.Spec`.

<div class="ref-item" id="log-Filter-Spec"><a class="ref-name" href="#log-Filter-Spec">log.Filter.Spec</a><a class="ref-of" href="#of-log-Filter-Spec">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/filter.blood#L13" target="_blank" rel="noopener" title="log.Filter.Spec on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub struct log.Filter.Spec { default_level: std.log.Level, rules: std.Vec<Rule> }
```

Level filter with a default threshold and optional longest-prefix target rules.

<div class="ref-members" id="of-log-Filter-Spec">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="log-Filter-Spec-from_env" data-of="log.Filter.Spec"><a class="ref-name" href="#log-Filter-Spec-from_env">log.Filter.Spec.from_env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/filter.blood#L32" target="_blank" rel="noopener" title="log.Filter.Spec.from_env on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub fn log.Filter.Spec.from_env(name: str = "BLOOD_LOG") -> Filter.Spec needs { std.sys.Env }
```

Builds a `Filter.Spec` from environment variable `name` (default `"BLOOD_LOG"`): a present
value parses via `Filter.Spec.parse`; an unset variable defaults to `Info`.

<div class="ref-item" id="log-Filter-Spec-level" data-of="log.Filter.Spec"><a class="ref-name" href="#log-Filter-Spec-level">log.Filter.Spec.level</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/filter.blood#L19" target="_blank" rel="noopener" title="log.Filter.Spec.level on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub fn log.Filter.Spec.level(min: std.log.Level) -> Filter.Spec
```

Constructs a `Filter.Spec` matching all targets at or above `min`.

<div class="ref-item" id="log-Filter-Spec-matches" data-of="log.Filter.Spec"><a class="ref-name" href="#log-Filter-Spec-matches">log.Filter.Spec.matches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/filter.blood#L56" target="_blank" rel="noopener" title="log.Filter.Spec.matches on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub fn log.Filter.Spec.matches(spec: Filter.Spec, level: std.log.Level, target: str) -> bool
```

Returns whether `level` for `target` passes `spec` using longest-prefix matching.

<div class="ref-item" id="log-Filter-Spec-parse" data-of="log.Filter.Spec"><a class="ref-name" href="#log-Filter-Spec-parse">log.Filter.Spec.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/filter.blood#L41" target="_blank" rel="noopener" title="log.Filter.Spec.parse on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub fn log.Filter.Spec.parse(raw: str) -> Filter.Spec
```

Parses a comma-separated directive such as `"info,http=warn,db.sql=debug"`.
Unrecognized directives are ignored; defaults to `Info` when no bare level is given.

<div class="ref-item" id="log-Filter-Spec-with_rule" data-of="log.Filter.Spec"><a class="ref-name" href="#log-Filter-Spec-with_rule">log.Filter.Spec.with_rule</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/filter.blood#L24" target="_blank" rel="noopener" title="log.Filter.Spec.with_rule on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub fn log.Filter.Spec.with_rule(move spec: Filter.Spec, prefix: str, level: std.log.Level) -> Filter.Spec
```

Returns `spec` with a target-prefix rule appended, for fluent chaining.

</div>

<div class="ref-item" id="log-OwnedField"><a class="ref-name" href="#log-OwnedField">log.OwnedField</a><a class="ref-of" href="#of-log-OwnedField">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/record.blood#L20" target="_blank" rel="noopener" title="log.OwnedField on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub struct log.OwnedField { key: str, value: OwnedValue }
```

Owned copy of a `std.log.Field`.

<div class="ref-members" id="of-log-OwnedField">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="log-OwnedField-bool" data-of="log.OwnedField"><a class="ref-name" href="#log-OwnedField-bool">log.OwnedField.bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/record.blood#L34" target="_blank" rel="noopener" title="log.OwnedField.bool on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub fn log.OwnedField.bool(key: str, value: bool) -> OwnedField
```

Builds an owned boolean field.

<div class="ref-item" id="log-OwnedField-float" data-of="log.OwnedField"><a class="ref-name" href="#log-OwnedField-float">log.OwnedField.float</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/record.blood#L32" target="_blank" rel="noopener" title="log.OwnedField.float on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub fn log.OwnedField.float(key: str, value: f64) -> OwnedField
```

Builds an owned floating-point field.

<div class="ref-item" id="log-OwnedField-from_field" data-of="log.OwnedField"><a class="ref-name" href="#log-OwnedField-from_field">log.OwnedField.from_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/record.blood#L37" target="_blank" rel="noopener" title="log.OwnedField.from_field on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub fn log.OwnedField.from_field(f: std.log.Field) -> OwnedField
```

Copies a borrowed `std.log.Field` into an `OwnedField`.

<div class="ref-item" id="log-OwnedField-int" data-of="log.OwnedField"><a class="ref-name" href="#log-OwnedField-int">log.OwnedField.int</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/record.blood#L28" target="_blank" rel="noopener" title="log.OwnedField.int on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub fn log.OwnedField.int(key: str, value: i64) -> OwnedField
```

Builds an owned signed-integer field.

<div class="ref-item" id="log-OwnedField-str" data-of="log.OwnedField"><a class="ref-name" href="#log-OwnedField-str">log.OwnedField.str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/record.blood#L26" target="_blank" rel="noopener" title="log.OwnedField.str on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub fn log.OwnedField.str(key: str, value: str) -> OwnedField
```

Builds an owned string field.

<div class="ref-item" id="log-OwnedField-uint" data-of="log.OwnedField"><a class="ref-name" href="#log-OwnedField-uint">log.OwnedField.uint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/record.blood#L30" target="_blank" rel="noopener" title="log.OwnedField.uint on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub fn log.OwnedField.uint(key: str, value: u64) -> OwnedField
```

Builds an owned unsigned-integer field.

</div>

<div class="ref-item" id="log-OwnedRecord"><a class="ref-name" href="#log-OwnedRecord">log.OwnedRecord</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/record.blood#L56" target="_blank" rel="noopener" title="log.OwnedRecord on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub struct log.OwnedRecord { kind: log.Record.Kind, level: std.log.Level, target: str, ts_ns: i64, ctx: std.Option<std.log.SpanContext>, parent_id: std.Option<std.log.SpanId>, msg: str, fields: std.Vec<OwnedField>, duration_ns: u64, status: std.log.SpanStatus }
```

Owned snapshot of a single event or span lifecycle record.

<div class="ref-item" id="log-Ring-Buffer"><a class="ref-name" href="#log-Ring-Buffer">log.Ring.Buffer</a><a class="ref-of" href="#of-log-Ring-Buffer">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/ring.blood#L18" target="_blank" rel="noopener" title="log.Ring.Buffer on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub struct log.Ring.Buffer
```

Caller-owned bounded ring buffer passed by read borrow into `log.Ring`.
Evicts the oldest record once full; tracks at most 1,024 concurrent active spans (additional
spans return `.None` without emitting `SpanBegin`); consume via `Ring.Buffer.close`.
This non-`linear` wrapper struct remains structurally linear via `Shared<Mutex<RingState>>`,
so it can be embedded in non-`linear` application structs and released with `close`.

<div class="ref-members" id="of-log-Ring-Buffer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="log-Ring-Buffer-cap" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-cap">log.Ring.Buffer.cap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/ring.blood#L49" target="_blank" rel="noopener" title="log.Ring.Buffer.cap on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn log.Ring.Buffer.cap(buf: Ring.Buffer) -> u64
```

Maximum number of records `buf` retains before evicting the oldest.

<div class="ref-item" id="log-Ring-Buffer-clear" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-clear">log.Ring.Buffer.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/ring.blood#L59" target="_blank" rel="noopener" title="log.Ring.Buffer.clear on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn log.Ring.Buffer.clear(buf: Ring.Buffer)
```

Removes all stored records from `buf` without resetting `dropped`.

<div class="ref-item" id="log-Ring-Buffer-close" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-close">log.Ring.Buffer.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/ring.blood#L85" target="_blank" rel="noopener" title="log.Ring.Buffer.close on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn log.Ring.Buffer.close(move buf: Ring.Buffer)
```

Releases a `Ring.Buffer`.

<div class="ref-item" id="log-Ring-Buffer-drain" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-drain">log.Ring.Buffer.drain</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/ring.blood#L76" target="_blank" rel="noopener" title="log.Ring.Buffer.drain on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn log.Ring.Buffer.drain(buf: Ring.Buffer) -> Vec<OwnedRecord>
```

Moves all currently buffered records out in FIFO order, leaving `buf` empty.

<div class="ref-item" id="log-Ring-Buffer-dropped" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-dropped">log.Ring.Buffer.dropped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/ring.blood#L54" target="_blank" rel="noopener" title="log.Ring.Buffer.dropped on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn log.Ring.Buffer.dropped(buf: Ring.Buffer) -> u64
```

Total number of records evicted or dropped due to reaching `cap`.

<div class="ref-item" id="log-Ring-Buffer-len" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-len">log.Ring.Buffer.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/ring.blood#L44" target="_blank" rel="noopener" title="log.Ring.Buffer.len on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn log.Ring.Buffer.len(buf: Ring.Buffer) -> u64
```

Number of records currently stored in `buf`.

<div class="ref-item" id="log-Ring-Buffer-new" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-new">log.Ring.Buffer.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/ring.blood#L23" target="_blank" rel="noopener" title="log.Ring.Buffer.new on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn log.Ring.Buffer.new(capacity: u64) -> Ring.Buffer
```

Creates a `Ring.Buffer` holding at most `capacity` records (accepting all levels from `Trace`).

<div class="ref-item" id="log-Ring-Buffer-snapshot" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-snapshot">log.Ring.Buffer.snapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/ring.blood#L64" target="_blank" rel="noopener" title="log.Ring.Buffer.snapshot on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn log.Ring.Buffer.snapshot(buf: Ring.Buffer) -> Vec<OwnedRecord>
```

Returns a cloned FIFO snapshot of all currently buffered records.

<div class="ref-item" id="log-Ring-Buffer-with_min_level" data-of="log.Ring.Buffer"><a class="ref-name" href="#log-Ring-Buffer-with_min_level">log.Ring.Buffer.with_min_level</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/ring.blood#L30" target="_blank" rel="noopener" title="log.Ring.Buffer.with_min_level on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub fn log.Ring.Buffer.with_min_level(capacity: u64, min_level: std.log.Level) -> Ring.Buffer
```

Creates a `Ring.Buffer` holding at most `capacity` records (clamped to `MAX_RING_CAPACITY`)
at or above `min_level`. Storage grows lazily on insert.

</div>

<div class="ref-item" id="log-SpanTracker"><a class="ref-name" href="#log-SpanTracker">log.SpanTracker</a><a class="ref-of" href="#of-log-SpanTracker">7 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood#L17" target="_blank" rel="noopener" title="log.SpanTracker on GitHub">pkg/log/span.blood ↗</a></div>

```blood sig
pub struct log.SpanTracker
```

Active span stack for one sink, keyed by `std.tasks.job_id()`, so a forked job never inherits
its caller's active span, whether it is stolen, helped during `join`, or run inline on the
parent's OS thread. If `std.tasks.job_id()` returns `0`, it falls back to
`std.perf.thread_id()`, where jobs sharing a thread share a stack. To parent a forked child's
span, pass an explicit `SpanContext` via `std.Log.span_at`.

<div class="ref-members" id="of-log-SpanTracker">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="log-SpanTracker-begin_emitted" data-of="log.SpanTracker"><a class="ref-name" href="#log-SpanTracker-begin_emitted">log.SpanTracker.begin_emitted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood#L251" target="_blank" rel="noopener" title="log.SpanTracker.begin_emitted on GitHub">pkg/log/span.blood ↗</a></div>

```blood sig
pub fn log.SpanTracker.begin_emitted(mut t: SpanTracker, meta: SpanTracker.Meta, level: std.log.Level, target: str, name: str, downstream_opened: bool, start_wall_ns: i64 = 0, move fields: Vec<OwnedField> = []) -> bool
```

Records an emitted active span if capacity permits, returning `false` when full.

<div class="ref-item" id="log-SpanTracker-current" data-of="log.SpanTracker"><a class="ref-name" href="#log-SpanTracker-current">log.SpanTracker.current</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood#L224" target="_blank" rel="noopener" title="log.SpanTracker.current on GitHub">pkg/log/span.blood ↗</a></div>

```blood sig
pub fn log.SpanTracker.current(t: SpanTracker) -> Option<std.log.SpanContext>
```

Returns the innermost active span opened by the running job.

<div class="ref-item" id="log-SpanTracker-enter_shadow" data-of="log.SpanTracker"><a class="ref-name" href="#log-SpanTracker-enter_shadow">log.SpanTracker.enter_shadow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood#L295" target="_blank" rel="noopener" title="log.SpanTracker.enter_shadow on GitHub">pkg/log/span.blood ↗</a></div>

```blood sig
pub fn log.SpanTracker.enter_shadow(mut t: SpanTracker, meta: SpanTracker.Meta, level: std.log.Level)
```

Records a downstream-only shadow span so nested events and spans still inherit its context.

<div class="ref-item" id="log-SpanTracker-is_full" data-of="log.SpanTracker"><a class="ref-name" href="#log-SpanTracker-is_full">log.SpanTracker.is_full</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood#L221" target="_blank" rel="noopener" title="log.SpanTracker.is_full on GitHub">pkg/log/span.blood ↗</a></div>

```blood sig
pub fn log.SpanTracker.is_full(t: SpanTracker) -> bool
```

Returns whether `t` has reached the cap of 1024 concurrent active spans.

<div class="ref-item" id="log-SpanTracker-leave_emitted" data-of="log.SpanTracker"><a class="ref-name" href="#log-SpanTracker-leave_emitted">log.SpanTracker.leave_emitted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood#L327" target="_blank" rel="noopener" title="log.SpanTracker.leave_emitted on GitHub">pkg/log/span.blood ↗</a></div>

```blood sig
pub fn log.SpanTracker.leave_emitted(mut t: SpanTracker, ctx: std.log.SpanContext) -> (Option<SpanTracker.Active>, bool)
```

Removes the newest matching active span and returns `(emitted_entry, forward_downstream)`.

The first element is `.None` for shadow entries and unmatched spans. The returned `bool`
reports whether to forward `end_span` downstream (`downstream_opened` for a matched entry);
when no active span matches `ctx`, this returns `(.None, true)`.

<div class="ref-item" id="log-SpanTracker-new" data-of="log.SpanTracker"><a class="ref-name" href="#log-SpanTracker-new">log.SpanTracker.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood#L218" target="_blank" rel="noopener" title="log.SpanTracker.new on GitHub">pkg/log/span.blood ↗</a></div>

```blood sig
pub fn log.SpanTracker.new() -> SpanTracker
```

Creates an empty `SpanTracker`.

<div class="ref-item" id="log-SpanTracker-preflight" data-of="log.SpanTracker"><a class="ref-name" href="#log-SpanTracker-preflight">log.SpanTracker.preflight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood#L244" target="_blank" rel="noopener" title="log.SpanTracker.preflight on GitHub">pkg/log/span.blood ↗</a></div>

```blood sig
pub fn log.SpanTracker.preflight(t: SpanTracker, enabled: bool, parent: Option<std.log.SpanContext>) -> SpanTracker.Preflight
```

Checks capacity and resolves the effective parent context for a new span.

</div>

<div class="ref-item" id="log-SpanTracker-Active"><a class="ref-name" href="#log-SpanTracker-Active">log.SpanTracker.Active</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood#L53" target="_blank" rel="noopener" title="log.SpanTracker.Active on GitHub">pkg/log/span.blood ↗</a></div>

```blood sig
pub struct log.SpanTracker.Active { ctx: std.log.SpanContext, parent_id: std.Option<std.log.SpanId>, parent_is_remote: bool, start_wall_ns: i64, start_ns: u64, level: std.log.Level, target: str, name: str, fields: std.Vec<log.OwnedField>, .. }
```

One active span entry held by `SpanTracker`.

<div class="ref-item" id="log-SpanTracker-IdGenerator"><a class="ref-name" href="#log-SpanTracker-IdGenerator">log.SpanTracker.IdGenerator</a><a class="ref-of" href="#of-log-SpanTracker-IdGenerator">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood#L78" target="_blank" rel="noopener" title="log.SpanTracker.IdGenerator on GitHub">pkg/log/span.blood ↗</a></div>

```blood sig
pub struct log.SpanTracker.IdGenerator
```

Process-unique span and trace ID generator (monotonic or process-seeded hashed).

<div class="ref-members" id="of-log-SpanTracker-IdGenerator">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="log-SpanTracker-IdGenerator-monotonic" data-of="log.SpanTracker.IdGenerator"><a class="ref-name" href="#log-SpanTracker-IdGenerator-monotonic">log.SpanTracker.IdGenerator.monotonic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood#L84" target="_blank" rel="noopener" title="log.SpanTracker.IdGenerator.monotonic on GitHub">pkg/log/span.blood ↗</a></div>

```blood sig
pub fn log.SpanTracker.IdGenerator.monotonic() -> SpanTracker.IdGenerator
```

Returns a monotonic ID generator for in-memory sinks (`[1, 2^63)`).

<div class="ref-item" id="log-SpanTracker-IdGenerator-resolve" data-of="log.SpanTracker.IdGenerator"><a class="ref-name" href="#log-SpanTracker-IdGenerator-resolve">log.SpanTracker.IdGenerator.resolve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood#L179" target="_blank" rel="noopener" title="log.SpanTracker.IdGenerator.resolve on GitHub">pkg/log/span.blood ↗</a></div>

```blood sig
pub fn log.SpanTracker.IdGenerator.resolve(ids: SpanTracker.IdGenerator, eff_parent: Option<std.log.SpanContext>, inner: Option<SpanTracker.Meta>, now_ns: u64) -> (SpanTracker.Meta, bool)
```

Reuses a downstream `SpanTracker.Meta` (inheriting `eff_parent` only within the same trace) or
mints a new one.

The returned `bool` is `downstream_opened`: `true` when `inner` was `.Some` (so `end_span`
should be forwarded downstream), and `false` when freshly minted locally.

<div class="ref-item" id="log-SpanTracker-IdGenerator-seeded" data-of="log.SpanTracker.IdGenerator"><a class="ref-name" href="#log-SpanTracker-IdGenerator-seeded">log.SpanTracker.IdGenerator.seeded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood#L94" target="_blank" rel="noopener" title="log.SpanTracker.IdGenerator.seeded on GitHub">pkg/log/span.blood ↗</a></div>

```blood sig
pub fn log.SpanTracker.IdGenerator.seeded(wall_ns: u64, mono_ns: u64) -> SpanTracker.IdGenerator
```

Returns a hashed ID generator latched to the shared process-wide seed.

</div>

<div class="ref-item" id="log-SpanTracker-Meta"><a class="ref-name" href="#log-SpanTracker-Meta">log.SpanTracker.Meta</a><a class="ref-of" href="#of-log-SpanTracker-Meta">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood#L27" target="_blank" rel="noopener" title="log.SpanTracker.Meta on GitHub">pkg/log/span.blood ↗</a></div>

```blood sig
pub struct log.SpanTracker.Meta { ctx: std.log.SpanContext, parent_id: std.Option<std.log.SpanId>, parent_is_remote: bool, start_ns: u64 }
```

Copy projection of `std.log.SpanOpen` used inside `Mutex.with` / `Shared.with_mutex` closures.
`parent_is_remote` records whether `parent_id` came from a remote `std.log.SpanContext` (always
`false` when `parent_id` is `.None`). `std.log.SpanOpen` does not carry this bit, so
`SpanTracker.IdGenerator.resolve` recovers it from `eff_parent` when the resolved
`(trace_id, parent_id)` matches.

<div class="ref-members" id="of-log-SpanTracker-Meta">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="log-SpanTracker-Meta-from_open" data-of="log.SpanTracker.Meta"><a class="ref-name" href="#log-SpanTracker-Meta-from_open">log.SpanTracker.Meta.from_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood#L36" target="_blank" rel="noopener" title="log.SpanTracker.Meta.from_open on GitHub">pkg/log/span.blood ↗</a></div>

```blood sig
pub fn log.SpanTracker.Meta.from_open(move open: std.log.SpanOpen) -> SpanTracker.Meta
```

Unpacks an owned `std.log.SpanOpen` into a copyable `SpanTracker.Meta` (`parent_is_remote`
starts `false` because `std.log.SpanOpen` omits it).

<div class="ref-item" id="log-SpanTracker-Meta-to_open" data-of="log.SpanTracker.Meta"><a class="ref-name" href="#log-SpanTracker-Meta-to_open">log.SpanTracker.Meta.to_open</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood#L42" target="_blank" rel="noopener" title="log.SpanTracker.Meta.to_open on GitHub">pkg/log/span.blood ↗</a></div>

```blood sig
pub fn log.SpanTracker.Meta.to_open(m: SpanTracker.Meta) -> std.log.SpanOpen
```

Packs a `SpanTracker.Meta` back into `std.log.SpanOpen` (dropping `parent_is_remote`).

</div>

<div class="ref-item" id="log-Stderr-Config"><a class="ref-name" href="#log-Stderr-Config">log.Stderr.Config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/stderr.blood#L19" target="_blank" rel="noopener" title="log.Stderr.Config on GitHub">pkg/log/stderr.blood ↗</a></div>

```blood sig
pub struct log.Stderr.Config { format: Format, min_level: std.log.Level }
```

Configuration for `log.Stderr`.


## Enums

<div class="ref-item" id="log-OwnedValue"><a class="ref-name" href="#log-OwnedValue">log.OwnedValue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/record.blood#L10" target="_blank" rel="noopener" title="log.OwnedValue on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub enum log.OwnedValue { Str (str), Int (i64), Uint (u64), Float (f64), Bool (bool) }
```

Owned value portion of a `std.log.Field`.

<div class="ref-item" id="log-Record-Kind"><a class="ref-name" href="#log-Record-Kind">log.Record.Kind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/record.blood#L6" target="_blank" rel="noopener" title="log.Record.Kind on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub enum log.Record.Kind { Event, SpanBegin, SpanEnd }
```

Kind of entry captured by a `pkg/log` sink.

<div class="ref-item" id="log-SpanTracker-Preflight"><a class="ref-name" href="#log-SpanTracker-Preflight">log.SpanTracker.Preflight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood#L70" target="_blank" rel="noopener" title="log.SpanTracker.Preflight on GitHub">pkg/log/span.blood ↗</a></div>

```blood sig
pub enum log.SpanTracker.Preflight { Full, Shadow (std.Option<std.log.SpanContext>), Ready (std.Option<std.log.SpanContext>) }
```

Outcome of checking active-span capacity and resolving the effective parent before `begin_span`.

<div class="ref-item" id="log-Stderr-Format"><a class="ref-name" href="#log-Stderr-Format">log.Stderr.Format</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/stderr.blood#L6" target="_blank" rel="noopener" title="log.Stderr.Format on GitHub">pkg/log/stderr.blood ↗</a></div>

```blood sig
pub enum log.Stderr.Format { Text, Pretty, Json, Auto }
```

Output encoding used by `log.Stderr`.

- `Text`: Plain human-readable key-value lines without ANSI escapes.
- `Pretty`: Human-readable lines with ANSI color tags on severity labels.
- `Json`: One RFC 8259 JSON object per line.
- `Auto`: Chooses `Pretty` when stderr (fd 2) is a terminal, otherwise `Text`.


## Services

<div class="ref-item" id="log-File-Control"><a class="ref-name" href="#log-File-Control">log.File.Control</a><a class="ref-of" href="#of-log-File-Control">2 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/file.blood#L913" target="_blank" rel="noopener" title="log.File.Control on GitHub">pkg/log/file.blood ↗</a></div>

```blood sig
pub shareable service log.File.Control
```

Cooperative control surface for an active `log.File` layer.

<div class="ref-members" id="of-log-File-Control">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="log-File-Control-clear" data-of="log.File.Control"><a class="ref-name" href="#log-File-Control-clear">log.File.Control.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/file.blood#L922" target="_blank" rel="noopener" title="log.File.Control.clear on GitHub">pkg/log/file.blood ↗</a></div>

```blood sig
fn log.File.Control.clear() fails { std.sys.IoError }
```

Removes the active file and `.1`..`.<keep>` backups without changing `dropped`.
Already-queued unflushed lines are discarded without changing `dropped`.
I/O ownership is guarded by `std.sync.Semaphore.with_permit`/`try_with_permit`, so a
recoverable `@export` trap inside a custom `std.sys.Fs` poisons the guard and wakes waiting
`clear` callers instead of hanging. The file reopens lazily on the next write; readers
tailing by inode must reopen by path.

<div class="ref-item" id="log-File-Control-dropped" data-of="log.File.Control"><a class="ref-name" href="#log-File-Control-dropped">log.File.Control.dropped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/file.blood#L915" target="_blank" rel="noopener" title="log.File.Control.dropped on GitHub">pkg/log/file.blood ↗</a></div>

```blood sig
fn log.File.Control.dropped() -> u64
```

Total number of records dropped by this sink.

</div>

<div class="ref-item" id="log-Stderr-Control"><a class="ref-name" href="#log-Stderr-Control">log.Stderr.Control</a><a class="ref-of" href="#of-log-Stderr-Control">1 operation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/stderr.blood#L25" target="_blank" rel="noopener" title="log.Stderr.Control on GitHub">pkg/log/stderr.blood ↗</a></div>

```blood sig
pub shareable service log.Stderr.Control
```

Cooperative control surface for an active `log.Stderr` layer.

<div class="ref-members" id="of-log-Stderr-Control">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="log-Stderr-Control-dropped" data-of="log.Stderr.Control"><a class="ref-name" href="#log-Stderr-Control-dropped">log.Stderr.Control.dropped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/stderr.blood#L27" target="_blank" rel="noopener" title="log.Stderr.Control.dropped on GitHub">pkg/log/stderr.blood ↗</a></div>

```blood sig
fn log.Stderr.Control.dropped() -> u64
```

Total number of formatted lines dropped because writing to stderr failed.

</div>


## Layers

<div class="ref-item" id="log-File"><a class="ref-name" href="#log-File">log.File</a><a class="ref-of" href="#of-log-File">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/file.blood#L968" target="_blank" rel="noopener" title="log.File on GitHub">pkg/log/file.blood ↗</a></div>

```blood sig
pub layer log.File(move config: File.Config): std.Log, File.Control needs { std.Log, std.sys.Fs, std.sys.Clock } fails { std.sys.IoError }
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
`std.sys.OpenHow.Append`, so opens follow symlinks. Opening calls `Fs.stat_fd` once and caches
whether the descriptor is a regular file (`std.sys.FileKind.File`) per open descriptor; when
`max_bytes > 0`, an open-time `Fs.stat_fd` error closes the descriptor and fails with that
error, and non-regular descriptors are never rotated or truncated (an unverified descriptor
after a failed `Fs.stat_fd` skips rotation until a later check succeeds). When `keep == 0`,
truncation calls `Fs.truncate` in place on the verified open regular descriptor, keeping it open
and preserving its cached regular-file kind; on `Fs.truncate` error the record is dropped and
the descriptor stays open so later writes can retry. If `path` is externally unlinked or
replaced while `keep == 0`, truncations and writes stay on the already-open descriptor until
`File.clear` or reopen. When `keep > 0` retains the active file after a failed backup shift or
rename, reopening calls `Fs.stat_fd` immediately (falling back to the prior byte count and an
unverified kind on error); freshly rotated `keep > 0` descriptors, and aligned reopens when
`max_bytes == 0`, are checked lazily via `Fs.stat_fd` at the next rotation threshold or tail
check rather than at open. When `max_bytes == 0`, an open-time `Fs.stat_fd` error still succeeds
and defers the tail probe to the first write. Probing the trailing byte (on the first write to
an existing non-empty regular file or after a deferred open-time `Fs.stat_fd` error, after a
write error, and at close after a record-write error while the descriptor is still open) opens
the path with `std.sys.OpenHow.ReadNonBlock` (`O_NONBLOCK`, no `O_NOFOLLOW`) and checks
`Fs.stat_fd` identity against the open descriptor before reading. When probed, write-only or
unreadable files, files without `Stat.file_id()`, non-regular targets, and probe failures
(including `max_bytes == 0` and close) conservatively receive a terminating `'\n'`; empty
regular files do not, and during a write-time tail check when `max_bytes > 0`, a failing
`Fs.stat_fd` on the open descriptor drops the record without writing `'\n'`. During a write-time
tail check when `keep == 0` on a non-empty regular file, if `written + 1 + n >= max_bytes`
(counting the needed terminating `'\n'`), `File` truncates the file instead of appending `'\n'`.
Custom `std.sys.Fs` providers determine their own behavior unless they forward to `SystemFs`,
and `File` stays strictly on `std.sys.Fs` without FFI. Writes, rotation, and `File.clear` are
synchronized per `File` layer instance within a process only: use one shared `File` layer per
path even within a single process, and coordinate with a single writer or an external lockfile
across processes. When `keep > 0`, rotation still closes, renames, and reopens by path, so
callers must avoid external path replacement during `keep > 0` rotation; `File.clear` likewise
removes `path` and its backups unconditionally.

<div class="ref-members" id="of-log-File">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="log-File-clear" data-of="log.File"><a class="ref-name" href="#log-File-clear">log.File.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/file.blood#L1044" target="_blank" rel="noopener" title="log.File.clear on GitHub">pkg/log/file.blood ↗</a></div>

```blood sig
pub fn log.File.clear() needs { File.Control } fails { std.sys.IoError }
```

Removes the active `log.File` file and `.1`..`.<keep>` backups without changing `dropped`.
Already-queued unflushed lines are discarded without changing `dropped`. I/O ownership is
guarded by `std.sync.Semaphore.with_permit`/`try_with_permit`, so a recoverable `@export` trap
inside a custom `std.sys.Fs` poisons the guard and wakes waiting `clear` callers instead of
hanging. The file reopens lazily on the next write; readers tailing by inode must reopen by
path.

<div class="ref-item" id="log-File-dropped" data-of="log.File"><a class="ref-name" href="#log-File-dropped">log.File.dropped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/file.blood#L1036" target="_blank" rel="noopener" title="log.File.dropped on GitHub">pkg/log/file.blood ↗</a></div>

```blood sig
pub fn log.File.dropped() -> u64 needs { File.Control }
```

Returns the number of records dropped by the active `log.File` layer.

</div>

<div class="ref-item" id="log-Filter"><a class="ref-name" href="#log-Filter">log.Filter</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/filter.blood#L116" target="_blank" rel="noopener" title="log.Filter on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub layer log.Filter(min: std.log.Level): std.Log needs { std.Log }
```

Wrapping layer that drops all events and spans below `min` (AND-gating `enabled`). Put it last
in `provide`: the last layer sees an event first, so it can drop one before any sink writes it.

<div class="ref-item" id="log-Filter-By"><a class="ref-name" href="#log-Filter-By">log.Filter.By</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/filter.blood#L131" target="_blank" rel="noopener" title="log.Filter.By on GitHub">pkg/log/filter.blood ↗</a></div>

```blood sig
pub layer log.Filter.By(move spec: Filter.Spec): std.Log needs { std.Log }
```

Wrapping layer that filters events and spans against a `Filter.Spec`.

<div class="ref-item" id="log-Ring"><a class="ref-name" href="#log-Ring">log.Ring</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/ring.blood#L161" target="_blank" rel="noopener" title="log.Ring on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub layer log.Ring(buf: Ring.Buffer): std.Log needs { std.Log, std.sys.Clock }
```

Self-wrapping in-memory ring-buffer `std.Log` sink (OR-gates `enabled`, mints monotonic
process-unique IDs without `Random` via `std.sync.next_unique_id`, tracks at most 1,024
concurrent active spans, and forwards `end_span` downstream only when opened downstream).

<div class="ref-item" id="log-Stderr"><a class="ref-name" href="#log-Stderr">log.Stderr</a><a class="ref-of" href="#of-log-Stderr">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/stderr.blood#L134" target="_blank" rel="noopener" title="log.Stderr on GitHub">pkg/log/stderr.blood ↗</a></div>

```blood sig
pub layer log.Stderr(config: Stderr.Config): std.Log, Stderr.Control needs { std.Log, std.sys.Stdio, std.sys.Clock }
```

Self-wrapping `std.Log` sink writing formatted lines to `std.sys.Stdio` stderr via
`std.sys.Stdio.write_err_bytes_no_sigpipe` (so a closed stderr pipe fails cleanly instead of
terminating the process with `SIGPIPE`).
Total and infallible at log time (write failures are counted in `Stderr.dropped` and dropped).
Tracks at most 1,024 concurrent active spans (additional spans return `.None` without
emitting `SpanBegin`).

<div class="ref-members" id="of-log-Stderr">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="log-Stderr-dropped" data-of="log.Stderr"><a class="ref-name" href="#log-Stderr-dropped">log.Stderr.dropped</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/stderr.blood#L31" target="_blank" rel="noopener" title="log.Stderr.dropped on GitHub">pkg/log/stderr.blood ↗</a></div>

```blood sig
pub fn log.Stderr.dropped() -> u64 needs { Stderr.Control }
```

Returns the number of lines dropped by the active `log.Stderr` layer.

</div>

<div class="ref-item" id="log-With"><a class="ref-name" href="#log-With">log.With</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/with.blood#L36" target="_blank" rel="noopener" title="log.With on GitHub">pkg/log/with.blood ↗</a></div>

```blood sig
pub layer log.With(move fields: Vec<OwnedField>): std.Log needs { std.Log }
```

Wrapping layer that prepends `fields` to every inner event and span beginning.


## Functions

<div class="ref-item" id="log-format_jsonl"><a class="ref-name" href="#log-format_jsonl">log.format_jsonl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/format.blood#L100" target="_blank" rel="noopener" title="log.format_jsonl on GitHub">pkg/log/format.blood ↗</a></div>

```blood sig
pub fn log.format_jsonl(r: OwnedRecord) -> str
```

Formats an `OwnedRecord` as a single JSONL line (including trailing newline).

<div class="ref-item" id="log-level_at_least"><a class="ref-name" href="#log-level_at_least">log.level_at_least</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/record.blood#L83" target="_blank" rel="noopener" title="log.level_at_least on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub fn log.level_at_least(level: std.log.Level, min: std.log.Level) -> bool
```

Returns whether `level` is at least `min`.

<div class="ref-item" id="log-own_fields"><a class="ref-name" href="#log-own_fields">log.own_fields</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/record.blood#L48" target="_blank" rel="noopener" title="log.own_fields on GitHub">pkg/log/record.blood ↗</a></div>

```blood sig
pub fn log.own_fields(fields: [std.log.Field]) -> Vec<OwnedField>
```

Copies a slice of borrowed fields into an owned `Vec<OwnedField>`.

<div class="ref-item" id="log-push_jsonl"><a class="ref-name" href="#log-push_jsonl">log.push_jsonl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/format.blood#L73" target="_blank" rel="noopener" title="log.push_jsonl on GitHub">pkg/log/format.blood ↗</a></div>

```blood sig
pub fn log.push_jsonl(mut out: std.bytes.Bytes, r: OwnedRecord)
```

Appends one RFC 8259 JSONL line (terminated by `\n`) for an owned record into `out`.
All strings are escaped via `std.json.push_str`; non-finite floats serialize as `null`.

<div class="ref-item" id="log-push_text"><a class="ref-name" href="#log-push_text">log.push_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/format.blood#L177" target="_blank" rel="noopener" title="log.push_text on GitHub">pkg/log/format.blood ↗</a></div>

```blood sig
pub fn log.push_text(mut out: std.bytes.Bytes, r: OwnedRecord, color: bool)
```

Appends one human-readable log line (terminated by `\n`) into `out`.
When `color` is true, wraps the level tag in an ANSI SGR color escape.


## Constants

<div class="ref-item" id="log-MAX_RING_CAPACITY"><a class="ref-name" href="#log-MAX_RING_CAPACITY">log.MAX_RING_CAPACITY</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/ring.blood#L26" target="_blank" rel="noopener" title="log.MAX_RING_CAPACITY on GitHub">pkg/log/ring.blood ↗</a></div>

```blood sig
pub const log.MAX_RING_CAPACITY: u64
```

Upper bound enforced on `Ring.Buffer` capacity.


## Trait implementations

<p class="ref-impls"><code id="log-Eq_for_FlushStatus">Eq for log.FlushStatus</code> <code id="log-Eq_for_LineBoundary">Eq for log.LineBoundary</code> <code id="log-Eq_for_OpenTarget">Eq for log.OpenTarget</code> <code id="log-Eq_for_TargetKind">Eq for log.TargetKind</code> <code id="log-Filter-Show_for_Rule">Show for log.Filter.Rule</code> <code id="log-Filter-Show_for_Spec">Show for log.Filter.Spec</code> <code id="log-Record-Eq_for_Kind">Eq for log.Record.Kind</code> <code id="log-Record-Show_for_Kind">Show for log.Record.Kind</code> <code id="log-Show_for_OwnedField">Show for log.OwnedField</code> <code id="log-Show_for_OwnedRecord">Show for log.OwnedRecord</code> <code id="log-Show_for_OwnedValue">Show for log.OwnedValue</code> <code id="log-Stderr-Eq_for_Format">Eq for log.Stderr.Format</code> <code id="log-Stderr-Show_for_Format">Show for log.Stderr.Format</code></p>


## Files

| File | Items |
|---|---|
| [pkg/log/file.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/file.blood) | 7 |
| [pkg/log/filter.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/filter.blood) | 9 |
| [pkg/log/format.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/format.blood) | 3 |
| [pkg/log/record.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/record.blood) | 12 |
| [pkg/log/ring.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/ring.blood) | 12 |
| [pkg/log/span.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/span.blood) | 17 |
| [pkg/log/stderr.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/stderr.blood) | 6 |
| [pkg/log/with.blood](https://github.com/anomalyco/blood/blob/v0.0.27/pkg/log/with.blood) | 1 |
