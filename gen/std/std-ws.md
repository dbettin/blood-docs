---
title: std/ws
description: The compiler's diagnostic and trace types, the shape of `blood --json` diagnostics.
---

`std/ws` has 8 public items in blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="ws-Diagnostic"><a class="ref-name" href="#ws-Diagnostic">ws.Diagnostic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ws/api.blood#L32" target="_blank" rel="noopener" title="ws.Diagnostic on GitHub">std/ws/api.blood ↗</a></div>

```blood sig
pub struct ws.Diagnostic { code: str, stage: Stage, severity: Severity, symbol: std.Option<str>, message: str, span: std.Option<FileSpan>, notes: std.Vec<str>, fix: std.Option<str>, blocked_callers: u32 }
```

<div class="ref-item" id="ws-FileSpan"><a class="ref-name" href="#ws-FileSpan">ws.FileSpan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ws/api.blood#L22" target="_blank" rel="noopener" title="ws.FileSpan on GitHub">std/ws/api.blood ↗</a></div>

```blood sig
pub struct ws.FileSpan { file: std.Option<str>, byte_lo: std.Option<u32>, byte_hi: std.Option<u32>, line: std.Option<u32>, col: std.Option<u32>, snippet: std.Option<str> }
```

Optional source location: 1-based `line` and `col` and half-open `[byte_lo, byte_hi)` byte offsets in `file`.

<div class="ref-item" id="ws-LocalVal"><a class="ref-name" href="#ws-LocalVal">ws.LocalVal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ws/api.blood#L45" target="_blank" rel="noopener" title="ws.LocalVal on GitHub">std/ws/api.blood ↗</a></div>

```blood sig
pub struct ws.LocalVal { name: str, value: str }
```

<div class="ref-item" id="ws-TraceFrame"><a class="ref-name" href="#ws-TraceFrame">ws.TraceFrame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ws/api.blood#L49" target="_blank" rel="noopener" title="ws.TraceFrame on GitHub">std/ws/api.blood ↗</a></div>

```blood sig
pub struct ws.TraceFrame { symbol: str, span: std.Option<FileSpan>, locals: std.Vec<LocalVal> }
```

One live frame of a traced run, innermost first: where it stood and its named locals.

<div class="ref-item" id="ws-TraceStep"><a class="ref-name" href="#ws-TraceStep">ws.TraceStep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ws/api.blood#L56" target="_blank" rel="noopener" title="ws.TraceStep on GitHub">std/ws/api.blood ↗</a></div>

```blood sig
pub struct ws.TraceStep { step: u64, kind: TraceKind, symbol: str, span: std.Option<FileSpan> }
```


## Enums

<div class="ref-item" id="ws-Severity"><a class="ref-name" href="#ws-Severity">ws.Severity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ws/api.blood#L4" target="_blank" rel="noopener" title="ws.Severity on GitHub">std/ws/api.blood ↗</a></div>

```blood sig
pub enum ws.Severity { Error, Warning, Advice }
```

<div class="ref-item" id="ws-Stage"><a class="ref-name" href="#ws-Stage">ws.Stage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ws/api.blood#L8" target="_blank" rel="noopener" title="ws.Stage on GitHub">std/ws/api.blood ↗</a></div>

```blood sig
pub enum ws.Stage { Load, Sig, Check, Contract, Expand, Access, Lower, Solve, Lint }
```

Compiler or lint stage that produced a diagnostic.

<div class="ref-item" id="ws-TraceKind"><a class="ref-name" href="#ws-TraceKind">ws.TraceKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ws/api.blood#L53" target="_blank" rel="noopener" title="ws.TraceKind on GitHub">std/ws/api.blood ↗</a></div>

```blood sig
pub enum ws.TraceKind { Step, Branch { to_bb: u32 }, Call, Return }
```

The VM ring and the workspace wire format share the same branch destination.


## Trait implementations

<p class="ref-impls"><code id="ws-Eq_for_Diagnostic">std.Eq for ws.Diagnostic</code> <code id="ws-Eq_for_FileSpan">std.Eq for ws.FileSpan</code> <code id="ws-Eq_for_LocalVal">std.Eq for ws.LocalVal</code> <code id="ws-Eq_for_Severity">std.Eq for ws.Severity</code> <code id="ws-Eq_for_Stage">std.Eq for ws.Stage</code> <code id="ws-Eq_for_TraceFrame">std.Eq for ws.TraceFrame</code> <code id="ws-Eq_for_TraceKind">std.Eq for ws.TraceKind</code> <code id="ws-Eq_for_TraceStep">std.Eq for ws.TraceStep</code> <code id="ws-Json_for_Diagnostic">std.Json for ws.Diagnostic</code> <code id="ws-Json_for_FileSpan">std.Json for ws.FileSpan</code> <code id="ws-Json_for_LocalVal">std.Json for ws.LocalVal</code> <code id="ws-Json_for_Severity">std.Json for ws.Severity</code> <code id="ws-Json_for_Stage">std.Json for ws.Stage</code> <code id="ws-Json_for_TraceFrame">std.Json for ws.TraceFrame</code> <code id="ws-Json_for_TraceKind">std.Json for ws.TraceKind</code> <code id="ws-Json_for_TraceStep">std.Json for ws.TraceStep</code> <code id="ws-Name_for_Stage">std.Name for ws.Stage</code> <code id="ws-Show_for_Diagnostic">std.Show for ws.Diagnostic</code> <code id="ws-Show_for_FileSpan">std.Show for ws.FileSpan</code> <code id="ws-Show_for_LocalVal">std.Show for ws.LocalVal</code> <code id="ws-Show_for_Severity">std.Show for ws.Severity</code> <code id="ws-Show_for_Stage">std.Show for ws.Stage</code> <code id="ws-Show_for_TraceFrame">std.Show for ws.TraceFrame</code> <code id="ws-Show_for_TraceKind">std.Show for ws.TraceKind</code> <code id="ws-Show_for_TraceStep">std.Show for ws.TraceStep</code></p>


## Files

| File | Items |
|---|---|
| [std/ws/api.blood](https://github.com/anomalyco/blood/blob/v0.0.28/std/ws/api.blood) | 8 |
