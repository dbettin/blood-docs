---
title: config
description: Settings from `.env` (dotenv) and TOML, secrets kept out of errors. 66 public items.
---

```sh
blood pkg add config
```

This page has the README from [pkg/config](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/config) at v0.0.26, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood configuration core: `.env` and TOML parsing, provenance-tracked snapshots, deterministic layered merging, and secret-safe accumulated error reporting over `std.Redacted<T>` and [`pkg/toml`](pkg-toml). No FFI; the in-memory parsers and snapshot merging require no capabilities, while file and environment loaders on `Loader` / `load_*` declare `std.sys.Fs` and `std.sys.Env`.

## Snapshots

`Snapshot` offers borrowed zero-copy string lookup via `Snapshot.get_str(s, key) -> Option<view str>`, generic typed decoding via `Snapshot.get<T: Value>(s, key) -> Option<T>`, and required decoding via `Snapshot.require<T: Value>(s, key) -> T`. Absent keys return `None` from `get` and fail `Missing` from `require`; invalid present values fail with a redacted `InvalidValue` issue. A custom `Value` decoder that returns an empty `Error` is normalized to a redacted `InvalidValue` issue carrying the key and origin, matching `Snapshot.decode<C>`; non-empty custom errors propagate unchanged.

## Typed decode (`@derive(config.Config)`)

Annotate a struct with `@derive(config.Config)` and decode via `Snapshot.decode<C>(s)` or `Loader.decode<C>(move loader)`. `Snapshot.decode<C>(s)` evaluates every field in declaration order (checking required fields, optional fields, and present defaulted fields) and returns a single `config.Error` accumulating all missing and invalid field issues before constructing the struct, so field default initializers are not evaluated if decoding fails. `Loader.decode<C>(move loader)` accumulates prior source read/parse errors via `Loader.finish` (stopping before decode if any occurred), and otherwise accumulates all decode issues via the same pass; neither echoes invalid raw values, and if a custom `Value` decoder fails with an empty `config.Error`, the derived code appends a redacted `InvalidValue` issue carrying the active key and its origin.

- Fields support `@config.Config(key: "broker.port", env: "PORT")` (`env` is an alternate key already loaded into the `Snapshot`, not a direct `std.sys.Env` lookup — callers load it first, e.g. via `Loader.with_env_keys` / `load_env_keys`; checked before `key`, which defaults to the field name, and a present but invalid `env` value fails rather than falling back to `key`), standard field default initializers (e.g. `host: str = "127.0.0.1"`), and `Option<T>`.
- Built-in `Value` impls cover `str`, `bool`, `u16`, `u64`, `i64`, and `std.Redacted<str>`.

## Loader

Build a layered loader by chaining consuming `with_*` methods, for example `Loader.new().with_defaults(pairs).with_dotenv_str(text, ".env").with_toml_str(text, "app.toml").with_override_pairs(overrides)`. Available layers are `with_defaults`, `with_snapshot`, `with_dotenv_file(path, optional: bool = false)`, `with_dotenv_str`, `with_toml_file(path, optional: bool = false)`, `with_toml_str`, `with_env_keys`, `with_env_prefixed`, and `with_override_pairs`. File layers default `optional` to `false` (a missing file records a `Missing` issue) and accept a positional `true` argument (for example `with_dotenv_file(path, true)`) to skip absent files; the free functions `load_dotenv_file(path, optional: bool = false)` and `load_toml_file(path, optional: bool = false)` behave the same way. Later layers win on conflicting keys; a TOML array (including `[]`) replaces earlier indexed entries (`<key>.<index>` and `<key>.<index>.*`, where `<index>` is `0` or `[1-9][0-9]*`) instead of merging by index, while single-key layers overwrite only their exact keys. `Loader.finish(move loader)` returns the merged `Snapshot` or every accumulated issue, and `Loader.decode<C>(move loader)` finishes and decodes into `C`.

## Files

- `dotenv/lib.blood`, `toml_source.blood` - `.env` and TOML source loaders
- `loader.blood`, `snapshot.blood` — layered merge and immutable snapshots
- `origin.blood`, `error.blood` — provenance tracking and error reporting
- `derive_config.blood` — `@derive(config.Config)`, `ConfigAttrs`, `Config`, and `Value` decoders
- `internal/derive.blood` — runtime helpers used by derived code (`new_err`, `req`, `opt`, `opt_if_present`, `finish_err`, `unwrap_req`, `apply_opt`)

## Tests

```sh
blood check pkg/config/
blood test pkg/config/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="config-Config"><a class="ref-name" href="#config-Config">config.Config</a><a class="ref-of" href="#of-config-Config">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/derive_config.blood#L89" target="_blank" rel="noopener" title="config.Config on GitHub">pkg/config/derive_config.blood ↗</a></div>

```blood sig
pub trait config.Config
```

Typed configuration decoder derived via `@derive(config.Config)`.

<div class="ref-members" id="of-config-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="config-Config-from_snapshot" data-of="config.Config"><a class="ref-name" href="#config-Config-from_snapshot">config.Config.from_snapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/derive_config.blood#L92" target="_blank" rel="noopener" title="config.Config.from_snapshot on GitHub">pkg/config/derive_config.blood ↗</a></div>

```blood sig
fn config.Config.from_snapshot(snapshot: Snapshot) -> Self from {} fails { Error }
```

Decodes `Self` from an immutable configuration snapshot, collecting every missing and
invalid field issue in struct declaration order into one `Error`.

</div>

<div class="ref-item" id="config-Value"><a class="ref-name" href="#config-Value">config.Value</a><a class="ref-of" href="#of-config-Value">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/derive_config.blood#L17" target="_blank" rel="noopener" title="config.Value on GitHub">pkg/config/derive_config.blood ↗</a></div>

```blood sig
pub trait config.Value
```

Typed decoder for one raw configuration value.

Implementations must use `loader_invalid_err` (or return the same redacted `Issue`) so
invalid raw values are never echoed in diagnostics.

<div class="ref-members" id="of-config-Value">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="config-Value-from_config" data-of="config.Value"><a class="ref-name" href="#config-Value-from_config">config.Value.from_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/derive_config.blood#L19" target="_blank" rel="noopener" title="config.Value.from_config on GitHub">pkg/config/derive_config.blood ↗</a></div>

```blood sig
fn config.Value.from_config(raw: str, key: str, origin: Origin) -> Self from {} fails { Error }
```

Decodes `raw`; `key` and `origin` describe where the value came from.

</div>


## Structs

<div class="ref-item" id="config-ConfigAttrs"><a class="ref-name" href="#config-ConfigAttrs">config.ConfigAttrs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/derive_config.blood#L6" target="_blank" rel="noopener" title="config.ConfigAttrs on GitHub">pkg/config/derive_config.blood ↗</a></div>

```blood sig
pub struct config.ConfigAttrs { key: str, env: str }
```

Attribute keys accepted inside `@config.Config(...)` on struct fields.

- `key: str`: Explicit dotted snapshot key (defaults to the field's own name).
- `env: str`: Optional alternate key checked first before `key` (for example `"PORT"`).

<div class="ref-item" id="config-dotenv-Entry"><a class="ref-name" href="#config-dotenv-Entry">config.dotenv.Entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/dotenv/lib.blood#L11" target="_blank" rel="noopener" title="config.dotenv.Entry on GitHub">pkg/config/dotenv/lib.blood ↗</a></div>

```blood sig
pub struct config.dotenv.Entry { key: str, value: str, line: u64, col: u64 }
```

One parsed `.env` assignment with the 1-based `line:col` where its key starts.

Intentionally omits `std.Show` so raw values are not printed implicitly.

<div class="ref-item" id="config-Error"><a class="ref-name" href="#config-Error">config.Error</a><a class="ref-of" href="#of-config-Error">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/error.blood#L57" target="_blank" rel="noopener" title="config.Error on GitHub">pkg/config/error.blood ↗</a></div>

```blood sig
pub struct config.Error { issues: std.Vec<Issue> }
```

Every issue collected during a parse or decode pass so callers see all failures at once.

<div class="ref-members" id="of-config-Error">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="config-Error-is_empty" data-of="config.Error"><a class="ref-name" href="#config-Error-is_empty">config.Error.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/error.blood#L77" target="_blank" rel="noopener" title="config.Error.is_empty on GitHub">pkg/config/error.blood ↗</a></div>

```blood sig
pub fn config.Error.is_empty(err: Error) -> bool
```

Whether `err` holds zero issues.

<div class="ref-item" id="config-Error-len" data-of="config.Error"><a class="ref-name" href="#config-Error-len">config.Error.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/error.blood#L72" target="_blank" rel="noopener" title="config.Error.len on GitHub">pkg/config/error.blood ↗</a></div>

```blood sig
pub fn config.Error.len(err: Error) -> u64
```

Number of accumulated issues in `err`.

<div class="ref-item" id="config-Error-new" data-of="config.Error"><a class="ref-name" href="#config-Error-new">config.Error.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/error.blood#L62" target="_blank" rel="noopener" title="config.Error.new on GitHub">pkg/config/error.blood ↗</a></div>

```blood sig
pub fn config.Error.new() -> Error
```

Creates an empty `Error`.

<div class="ref-item" id="config-Error-push" data-of="config.Error"><a class="ref-name" href="#config-Error-push">config.Error.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/error.blood#L67" target="_blank" rel="noopener" title="config.Error.push on GitHub">pkg/config/error.blood ↗</a></div>

```blood sig
pub fn config.Error.push(mut err: Error, move issue: Issue)
```

Appends one `Issue` to `err`.

</div>

<div class="ref-item" id="config-Issue"><a class="ref-name" href="#config-Issue">config.Issue</a><a class="ref-of" href="#of-config-Issue">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/error.blood#L19" target="_blank" rel="noopener" title="config.Issue on GitHub">pkg/config/error.blood ↗</a></div>

```blood sig
pub struct config.Issue { key: str, kind: IssueKind, message: str, origin: std.Option<Origin>, secret: bool }
```

One configuration problem paired with its optional provenance.

When `secret` is `true`, `Issue.invalid_value` never copies `raw` (or its length) into
`message`, writing `<REDACTED>` instead.

<div class="ref-members" id="of-config-Issue">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="config-Issue-invalid_value" data-of="config.Issue"><a class="ref-name" href="#config-Issue-invalid_value">config.Issue.invalid_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/error.blood#L29" target="_blank" rel="noopener" title="config.Issue.invalid_value on GitHub">pkg/config/error.blood ↗</a></div>

```blood sig
pub fn config.Issue.invalid_value(key: str, expected: str, raw: str, move origin: Option<Origin>, secret: bool) -> Issue
```

Builds an `InvalidValue` issue. When `secret` is `true`, `raw` is omitted entirely and
replaced with `<REDACTED>` so sensitive values never enter error text.

</div>

<div class="ref-item" id="config-Loader"><a class="ref-name" href="#config-Loader">config.Loader</a><a class="ref-of" href="#of-config-Loader">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L190" target="_blank" rel="noopener" title="config.Loader on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub struct config.Loader
```

Accumulating, layered configuration builder.

Sources are merged in the order they are added: later sources win on conflicting keys and keep
their winning `Origin`. Errors from `.env` and TOML reads and parses are accumulated so
`Loader.finish` reports every failing source at once without echoing secret values.

Intentionally omits `std.Show` so raw values inside the staged `Snapshot` are never printed
implicitly.

<div class="ref-members" id="of-config-Loader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="config-Loader-decode" data-of="config.Loader"><a class="ref-name" href="#config-Loader-decode">config.Loader.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L344" target="_blank" rel="noopener" title="config.Loader.decode on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.Loader.decode<C: Config>(move loader: Loader) -> C from {} fails { Error }
```

Finishes `loader` and decodes the merged `Snapshot` into `C` via `Config`.

<div class="ref-item" id="config-Loader-finish" data-of="config.Loader"><a class="ref-name" href="#config-Loader-finish">config.Loader.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L330" target="_blank" rel="noopener" title="config.Loader.finish on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.Loader.finish(move loader: Loader) -> Snapshot fails { Error }
```

Consumes `loader` and returns the merged `Snapshot`, or fails with a single `Error`
containing every accumulated `Issue`.

<div class="ref-item" id="config-Loader-new" data-of="config.Loader"><a class="ref-name" href="#config-Loader-new">config.Loader.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L196" target="_blank" rel="noopener" title="config.Loader.new on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.Loader.new() -> Loader
```

Creates an empty `Loader` with no sources and no recorded errors.

<div class="ref-item" id="config-Loader-with_defaults" data-of="config.Loader"><a class="ref-name" href="#config-Loader-with_defaults">config.Loader.with_defaults</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L205" target="_blank" rel="noopener" title="config.Loader.with_defaults on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.Loader.with_defaults(move loader: Loader, move pairs: Vec<(str, str)>) -> Loader
```

Merges `pairs` as entries tagged with `Origin.Default` (`Origin.default_val`), returning
the updated loader.

<div class="ref-item" id="config-Loader-with_dotenv_file" data-of="config.Loader"><a class="ref-name" href="#config-Loader-with_dotenv_file">config.Loader.with_dotenv_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L242" target="_blank" rel="noopener" title="config.Loader.with_dotenv_file on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.Loader.with_dotenv_file(move loader: Loader, path: str, optional: bool = false) -> Loader needs { std.sys.Fs }
```

Loads a `.env` file like `load_dotenv_file` and merges it, or appends its issues on failure,
returning the updated loader. When `optional` is `true` and the file is absent, nothing is
merged.

<div class="ref-item" id="config-Loader-with_dotenv_str" data-of="config.Loader"><a class="ref-name" href="#config-Loader-with_dotenv_str">config.Loader.with_dotenv_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L260" target="_blank" rel="noopener" title="config.Loader.with_dotenv_str on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.Loader.with_dotenv_str(move loader: Loader, text: str, label: str) -> Loader
```

Parses inline `.env` `text` tagged with `label` like `parse_dotenv_config` and merges
it, or appends its issues on failure, returning the updated loader.

<div class="ref-item" id="config-Loader-with_env_keys" data-of="config.Loader"><a class="ref-name" href="#config-Loader-with_env_keys">config.Loader.with_env_keys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L296" target="_blank" rel="noopener" title="config.Loader.with_env_keys on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.Loader.with_env_keys(move loader: Loader, keys: [str]) -> Loader needs { std.sys.Env }
```

Loads the listed keys from `std.sys.Env` like `load_env_keys` and merges them, returning the
updated loader.

<div class="ref-item" id="config-Loader-with_env_prefixed" data-of="config.Loader"><a class="ref-name" href="#config-Loader-with_env_prefixed">config.Loader.with_env_prefixed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L306" target="_blank" rel="noopener" title="config.Loader.with_env_prefixed on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.Loader.with_env_prefixed(move loader: Loader, prefix: str, keys: [str]) -> Loader needs { std.sys.Env }
```

Loads the listed keys prefixed by `prefix` from `std.sys.Env` like `load_env_prefixed` and
merges them under their unprefixed names, returning the updated loader.

<div class="ref-item" id="config-Loader-with_override_pairs" data-of="config.Loader"><a class="ref-name" href="#config-Loader-with_override_pairs">config.Loader.with_override_pairs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L316" target="_blank" rel="noopener" title="config.Loader.with_override_pairs on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.Loader.with_override_pairs(move loader: Loader, move pairs: Vec<(str, str)>) -> Loader
```

Merges `pairs` tagged with `Origin.Inline` (`"override"`) as the next higher-precedence
layer, returning the updated loader.

<div class="ref-item" id="config-Loader-with_snapshot" data-of="config.Loader"><a class="ref-name" href="#config-Loader-with_snapshot">config.Loader.with_snapshot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L219" target="_blank" rel="noopener" title="config.Loader.with_snapshot on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.Loader.with_snapshot(move loader: Loader, move snap: Snapshot) -> Loader
```

Merges a pre-built `Snapshot` as the next higher-precedence layer, returning the updated
loader.

<div class="ref-item" id="config-Loader-with_toml_file" data-of="config.Loader"><a class="ref-name" href="#config-Loader-with_toml_file">config.Loader.with_toml_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L269" target="_blank" rel="noopener" title="config.Loader.with_toml_file on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.Loader.with_toml_file(move loader: Loader, path: str, optional: bool = false) -> Loader needs { std.sys.Fs }
```

Loads a TOML file like `load_toml_file` and merges its flattened keys (replacing earlier
indexed entries for any TOML array, including `[]`), or appends its issues on failure, returning
the updated loader. When `optional` is `true` and the file is absent, nothing is merged.

<div class="ref-item" id="config-Loader-with_toml_str" data-of="config.Loader"><a class="ref-name" href="#config-Loader-with_toml_str">config.Loader.with_toml_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L284" target="_blank" rel="noopener" title="config.Loader.with_toml_str on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.Loader.with_toml_str(move loader: Loader, text: str, source_name: str) -> Loader
```

Parses inline TOML `text` tagged with `source_name` like `parse_toml_config` and merges its
flattened keys (replacing earlier indexed entries for any TOML array, including `[]`), or
appends its issues on failure, returning the updated loader.

</div>

<div class="ref-item" id="config-Location"><a class="ref-name" href="#config-Location">config.Location</a><a class="ref-of" href="#of-config-Location">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/origin.blood#L6" target="_blank" rel="noopener" title="config.Location on GitHub">pkg/config/origin.blood ↗</a></div>

```blood sig
pub struct config.Location
```

Opaque, strictly positive (1-based) source line and column.

<div class="ref-members" id="of-config-Location">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="config-Location-col" data-of="config.Location"><a class="ref-name" href="#config-Location-col">config.Location.col</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/origin.blood#L26" target="_blank" rel="noopener" title="config.Location.col on GitHub">pkg/config/origin.blood ↗</a></div>

```blood sig
pub fn config.Location.col(loc: Location) -> u64
```

1-based column number.

<div class="ref-item" id="config-Location-line" data-of="config.Location"><a class="ref-name" href="#config-Location-line">config.Location.line</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/origin.blood#L22" target="_blank" rel="noopener" title="config.Location.line on GitHub">pkg/config/origin.blood ↗</a></div>

```blood sig
pub fn config.Location.line(loc: Location) -> u64
```

1-based line number.

<div class="ref-item" id="config-Location-new" data-of="config.Location"><a class="ref-name" href="#config-Location-new">config.Location.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/origin.blood#L13" target="_blank" rel="noopener" title="config.Location.new on GitHub">pkg/config/origin.blood ↗</a></div>

```blood sig
pub fn config.Location.new(line: u64, col: u64) -> Option<Location>
```

Returns `Some` when both `line` and `col` are `>= 1`, or `None` when either is zero.

</div>

<div class="ref-item" id="config-Snapshot"><a class="ref-name" href="#config-Snapshot">config.Snapshot</a><a class="ref-of" href="#of-config-Snapshot">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/snapshot.blood#L20" target="_blank" rel="noopener" title="config.Snapshot on GitHub">pkg/config/snapshot.blood ↗</a></div>

```blood sig
pub struct config.Snapshot
```

Insertion-ordered, immutable map from logical configuration key to raw value and `Origin`.

Equality compares both stored entries (in insertion order) and the canonical set of recorded
TOML array replacement prefixes (order-independently), so snapshots that merge differently
compare unequal.

<div class="ref-members" id="of-config-Snapshot">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="config-Snapshot-contains" data-of="config.Snapshot"><a class="ref-name" href="#config-Snapshot-contains">config.Snapshot.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/snapshot.blood#L45" target="_blank" rel="noopener" title="config.Snapshot.contains on GitHub">pkg/config/snapshot.blood ↗</a></div>

```blood sig
pub fn config.Snapshot.contains(s: Snapshot, key: str) -> bool
```

Whether `s` holds an entry for `key`.

<div class="ref-item" id="config-Snapshot-decode" data-of="config.Snapshot"><a class="ref-name" href="#config-Snapshot-decode">config.Snapshot.decode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L339" target="_blank" rel="noopener" title="config.Snapshot.decode on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.Snapshot.decode<C: Config>(s: Snapshot) -> C from {} fails { Error }
```

Decodes `s` into `C` via its `Config` implementation.

<div class="ref-item" id="config-Snapshot-from_pairs" data-of="config.Snapshot"><a class="ref-name" href="#config-Snapshot-from_pairs">config.Snapshot.from_pairs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/snapshot.blood#L69" target="_blank" rel="noopener" title="config.Snapshot.from_pairs on GitHub">pkg/config/snapshot.blood ↗</a></div>

```blood sig
pub fn config.Snapshot.from_pairs(move pairs: Vec<(str, str)>, label: str) -> Snapshot
```

Builds a `Snapshot` from `(key, value)` pairs tagged with `Origin.Inline` and `label`.
When a key appears more than once, the later entry wins while keeping its first position.

<div class="ref-item" id="config-Snapshot-get" data-of="config.Snapshot"><a class="ref-name" href="#config-Snapshot-get">config.Snapshot.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L353" target="_blank" rel="noopener" title="config.Snapshot.get on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.Snapshot.get<T: Value>(s: Snapshot, key: str) -> Option<T> from {} fails { Error }
```

Decodes `key` as `T` via `Value`, returning `None` when absent and failing with a redacted
`InvalidValue` `Error` when present but invalid. A custom `Value` decoder that fails with an
empty `Error` is normalized to a redacted `InvalidValue` issue carrying `key` and its origin;
non-empty custom errors propagate unchanged.

<div class="ref-item" id="config-Snapshot-get_str" data-of="config.Snapshot"><a class="ref-name" href="#config-Snapshot-get_str">config.Snapshot.get_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/snapshot.blood#L51" target="_blank" rel="noopener" title="config.Snapshot.get_str on GitHub">pkg/config/snapshot.blood ↗</a></div>

```blood sig
pub fn config.Snapshot.get_str(s: Snapshot, key: str) -> Option<view str>
```

Borrows the raw value string stored under `key`, or `None` when absent.

<div class="ref-item" id="config-Snapshot-is_empty" data-of="config.Snapshot"><a class="ref-name" href="#config-Snapshot-is_empty">config.Snapshot.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/snapshot.blood#L221" target="_blank" rel="noopener" title="config.Snapshot.is_empty on GitHub">pkg/config/snapshot.blood ↗</a></div>

```blood sig
pub fn config.Snapshot.is_empty(s: Snapshot) -> bool
```

Whether `s` holds zero entries. A zero-entry snapshot parsed from TOML with an empty array can
still clear earlier indexed entries when merged (and compares unequal to `Snapshot.new`).

<div class="ref-item" id="config-Snapshot-len" data-of="config.Snapshot"><a class="ref-name" href="#config-Snapshot-len">config.Snapshot.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/snapshot.blood#L214" target="_blank" rel="noopener" title="config.Snapshot.len on GitHub">pkg/config/snapshot.blood ↗</a></div>

```blood sig
pub fn config.Snapshot.len(s: Snapshot) -> u64
```

Number of distinct keys stored in `s`.

<div class="ref-item" id="config-Snapshot-merge" data-of="config.Snapshot"><a class="ref-name" href="#config-Snapshot-merge">config.Snapshot.merge</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/snapshot.blood#L204" target="_blank" rel="noopener" title="config.Snapshot.merge on GitHub">pkg/config/snapshot.blood ↗</a></div>

```blood sig
pub fn config.Snapshot.merge(move low: Snapshot, move high: Snapshot) -> Snapshot
```

Merges `low` and `high` by moving entries; `high` wins on conflicting keys and retains its
winning `Origin`.

Any TOML array recorded in `high` (including an empty array) replaces earlier canonically
indexed entries (`<key>.<index>` and `<key>.<index>.*`, where `<index>` is `0` or
`[1-9][0-9]*`) in `low` before inserting `high`'s entries (cloning only the pruned entry keys;
array prefixes are moved without cloning). Single-key layers such as `Snapshot.from_pairs`,
`.env`, and environment variables overwrite
only their exact keys.

<div class="ref-item" id="config-Snapshot-new" data-of="config.Snapshot"><a class="ref-name" href="#config-Snapshot-new">config.Snapshot.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/snapshot.blood#L29" target="_blank" rel="noopener" title="config.Snapshot.new on GitHub">pkg/config/snapshot.blood ↗</a></div>

```blood sig
pub fn config.Snapshot.new() -> Snapshot
```

Creates an empty `Snapshot` with no heap allocations.

<div class="ref-item" id="config-Snapshot-origin" data-of="config.Snapshot"><a class="ref-name" href="#config-Snapshot-origin">config.Snapshot.origin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/snapshot.blood#L60" target="_blank" rel="noopener" title="config.Snapshot.origin on GitHub">pkg/config/snapshot.blood ↗</a></div>

```blood sig
pub fn config.Snapshot.origin(s: Snapshot, key: str) -> Option<view Origin>
```

Borrows the winning `Origin` stored under `key`, or `None` when absent.

<div class="ref-item" id="config-Snapshot-require" data-of="config.Snapshot"><a class="ref-name" href="#config-Snapshot-require">config.Snapshot.require</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L371" target="_blank" rel="noopener" title="config.Snapshot.require on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.Snapshot.require<T: Value>(s: Snapshot, key: str) -> T from {} fails { Error }
```

Decodes `key` as a required `T` via `Value`, failing `Missing` when absent or `InvalidValue`
when present but invalid.

</div>


## Enums

<div class="ref-item" id="config-IssueKind"><a class="ref-name" href="#config-IssueKind">config.IssueKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/error.blood#L6" target="_blank" rel="noopener" title="config.IssueKind on GitHub">pkg/config/error.blood ↗</a></div>

```blood sig
pub enum config.IssueKind { Missing, InvalidValue, InvalidSyntax, UnknownKey, DuplicateKey }
```

Category of a single configuration parsing or validation issue.

<div class="ref-item" id="config-Origin"><a class="ref-name" href="#config-Origin">config.Origin</a><a class="ref-of" href="#of-config-Origin">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/origin.blood#L32" target="_blank" rel="noopener" title="config.Origin on GitHub">pkg/config/origin.blood ↗</a></div>

```blood sig
pub enum config.Origin { Default { key: str }, File { label: str, key: str, location: std.Option<Location> }, DotEnv { label: str, key: str, location: std.Option<Location> }, Env { name: str }, Cli { name: str }, Inline { label: str, key: str } }
```

Tagged provenance for one configuration entry or diagnostic. Each variant carries only the
metadata that actually applies to its source; `Location` is optional and never fabricated as
`0:0`.

<div class="ref-members" id="of-config-Origin">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="config-Origin-cli" data-of="config.Origin"><a class="ref-name" href="#config-Origin-cli">config.Origin.cli</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/origin.blood#L62" target="_blank" rel="noopener" title="config.Origin.cli on GitHub">pkg/config/origin.blood ↗</a></div>

```blood sig
pub fn config.Origin.cli(name: str) -> Origin
```

Provenance for command-line flag or argument `name`.

<div class="ref-item" id="config-Origin-default_val" data-of="config.Origin"><a class="ref-name" href="#config-Origin-default_val">config.Origin.default_val</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/origin.blood#L42" target="_blank" rel="noopener" title="config.Origin.default_val on GitHub">pkg/config/origin.blood ↗</a></div>

```blood sig
pub fn config.Origin.default_val(key: str) -> Origin
```

Provenance for a built-in default value of `key`.

<div class="ref-item" id="config-Origin-dotenv" data-of="config.Origin"><a class="ref-name" href="#config-Origin-dotenv">config.Origin.dotenv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/origin.blood#L52" target="_blank" rel="noopener" title="config.Origin.dotenv on GitHub">pkg/config/origin.blood ↗</a></div>

```blood sig
pub fn config.Origin.dotenv(label: str, key: str, location: Option<Location>) -> Origin
```

Provenance for `key` (or a keyless syntax/I/O diagnostic) from `.env` input `label`.

<div class="ref-item" id="config-Origin-env" data-of="config.Origin"><a class="ref-name" href="#config-Origin-env">config.Origin.env</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/origin.blood#L57" target="_blank" rel="noopener" title="config.Origin.env on GitHub">pkg/config/origin.blood ↗</a></div>

```blood sig
pub fn config.Origin.env(name: str) -> Origin
```

Provenance for process environment variable `name` (physical variable name).

<div class="ref-item" id="config-Origin-file" data-of="config.Origin"><a class="ref-name" href="#config-Origin-file">config.Origin.file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/origin.blood#L47" target="_blank" rel="noopener" title="config.Origin.file on GitHub">pkg/config/origin.blood ↗</a></div>

```blood sig
pub fn config.Origin.file(label: str, key: str, location: Option<Location>) -> Origin
```

Provenance for `key` (or a keyless file-level diagnostic) read from structured file `label`.

<div class="ref-item" id="config-Origin-inline" data-of="config.Origin"><a class="ref-name" href="#config-Origin-inline">config.Origin.inline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/origin.blood#L67" target="_blank" rel="noopener" title="config.Origin.inline on GitHub">pkg/config/origin.blood ↗</a></div>

```blood sig
pub fn config.Origin.inline(label: str, key: str) -> Origin
```

Provenance for an inline `(key, value)` entry tagged with source `label`.

</div>


## Functions

<div class="ref-item" id="config-derive_config"><a class="ref-name" href="#config-derive_config">config.derive_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/derive_config.blood#L417" target="_blank" rel="noopener" title="config.derive_config on GitHub">pkg/config/derive_config.blood ↗</a></div>

```blood sig
pub fn config.derive_config(s: std.meta.Schema) -> std.meta.DerivePlan fails { std.meta.Refused }
```

Compile-time deriver for `@derive(config.Config)`.

<div class="ref-item" id="config-dotenv-parse"><a class="ref-name" href="#config-dotenv-parse">config.dotenv.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/dotenv/lib.blood#L743" target="_blank" rel="noopener" title="config.dotenv.parse on GitHub">pkg/config/dotenv/lib.blood ↗</a></div>

```blood sig
pub fn config.dotenv.parse(text: str, label: str) -> Vec<Entry> fails { config.Error }
```

Parses `.env` text tagged with `label`, preserving duplicate keys in source order.

Accumulates all syntax issues before failing with [`config.Error`](pkg-config.html#config-Error); no raw value text,
invalid key text, or line content is echoed into any reported error.

<div class="ref-item" id="config-internal-apply_opt"><a class="ref-name" href="#config-internal-apply_opt">config.internal.apply_opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/internal/derive.blood#L126" target="_blank" rel="noopener" title="config.internal.apply_opt on GitHub">pkg/config/internal/derive.blood ↗</a></div>

```blood sig
pub fn config.internal.apply_opt<T>(mut slot: T, move v: Option<T>)
```

Replaces `slot` with `v` when `v` is `Some`, leaving the field's native default otherwise.

Runtime helper emitted by `@derive(config.Config)`.

<div class="ref-item" id="config-internal-finish_err"><a class="ref-name" href="#config-internal-finish_err">config.internal.finish_err</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/internal/derive.blood#L107" target="_blank" rel="noopener" title="config.internal.finish_err on GitHub">pkg/config/internal/derive.blood ↗</a></div>

```blood sig
pub fn config.internal.finish_err(move err: config.Error) fails { config.Error }
```

Fails with every accumulated issue in `err` when non-empty.

Runtime helper emitted by `@derive(config.Config)`.

<div class="ref-item" id="config-internal-new_err"><a class="ref-name" href="#config-internal-new_err">config.internal.new_err</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/internal/derive.blood#L29" target="_blank" rel="noopener" title="config.internal.new_err on GitHub">pkg/config/internal/derive.blood ↗</a></div>

```blood sig
pub fn config.internal.new_err() -> config.Error
```

Creates an empty accumulated configuration error.

Runtime helper emitted by `@derive(config.Config)`.

<div class="ref-item" id="config-internal-opt"><a class="ref-name" href="#config-internal-opt">config.internal.opt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/internal/derive.blood#L73" target="_blank" rel="noopener" title="config.internal.opt on GitHub">pkg/config/internal/derive.blood ↗</a></div>

```blood sig
pub fn config.internal.opt<T: config.Value>(s: config.Snapshot, key: str, env: str, mut err: config.Error) -> Option<T>
```

Decodes optional `key` (or first-present non-empty `env`) as `Option<T>`, recording nothing
when absent and appending every decode issue when present but malformed.

Runtime helper emitted by `@derive(config.Config)`.

<div class="ref-item" id="config-internal-opt_if_present"><a class="ref-name" href="#config-internal-opt_if_present">config.internal.opt_if_present</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/internal/derive.blood#L89" target="_blank" rel="noopener" title="config.internal.opt_if_present on GitHub">pkg/config/internal/derive.blood ↗</a></div>

```blood sig
pub fn config.internal.opt_if_present<T: config.Value>(s: config.Snapshot, key: str, env: str, mut err: config.Error) -> Option<Option<T>>
```

Decodes optional `key` when present or overridden by non-empty `env`, returning `None` when
absent and otherwise `Some` of the decoded result.

Runtime helper emitted by `@derive(config.Config)`.

<div class="ref-item" id="config-internal-req"><a class="ref-name" href="#config-internal-req">config.internal.req</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/internal/derive.blood#L54" target="_blank" rel="noopener" title="config.internal.req on GitHub">pkg/config/internal/derive.blood ↗</a></div>

```blood sig
pub fn config.internal.req<T: config.Value>(s: config.Snapshot, key: str, env: str, mut err: config.Error) -> Option<T>
```

Decodes required `key` (or first-present non-empty `env`) as `Option<T>`, recording `Missing`
when absent or appending every decode issue when present but malformed.

Runtime helper emitted by `@derive(config.Config)`.

<div class="ref-item" id="config-internal-unwrap_req"><a class="ref-name" href="#config-internal-unwrap_req">config.internal.unwrap_req</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/internal/derive.blood#L116" target="_blank" rel="noopener" title="config.internal.unwrap_req on GitHub">pkg/config/internal/derive.blood ↗</a></div>

```blood sig
pub fn config.internal.unwrap_req<T>(move v: Option<T>, key: str) -> T fails { config.Error }
```

Unwraps a successfully decoded required value, failing `Missing` if the slot is absent.

Runtime helper emitted by `@derive(config.Config)`.

<div class="ref-item" id="config-load_dotenv_file"><a class="ref-name" href="#config-load_dotenv_file">config.load_dotenv_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L175" target="_blank" rel="noopener" title="config.load_dotenv_file on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.load_dotenv_file(path: str, optional: bool = false) -> Snapshot needs { std.sys.Fs } fails { Error }
```

Reads and parses a `.env` file at `path` via `std.sys.Fs.read_text` and
`parse_dotenv_config`, tagging every entry and diagnostic with `path`.

When `optional` is `true` and the file is absent (`IoKind.NotFound`), returns an empty
`Snapshot`. All other I/O failures (such as permission denied or a directory) and invalid
UTF-8 still fail with a `Error` that never echoes file contents.

<div class="ref-item" id="config-load_env_keys"><a class="ref-name" href="#config-load_env_keys">config.load_env_keys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L152" target="_blank" rel="noopener" title="config.load_env_keys on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.load_env_keys(keys: [str]) -> Snapshot needs { std.sys.Env }
```

Reads each environment variable named in `keys` from `std.sys.Env` via `load_env_prefixed`
with an empty prefix.

<div class="ref-item" id="config-load_env_prefixed"><a class="ref-name" href="#config-load_env_prefixed">config.load_env_prefixed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L144" target="_blank" rel="noopener" title="config.load_env_prefixed on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.load_env_prefixed(prefix: str, keys: [str]) -> Snapshot needs { std.sys.Env }
```

Reads each logical key in `keys` from `std.sys.Env` by looking up `prefix + key`, storing
present values under `key` (exact case, matching `config.dotenv` and `Snapshot`) with
provenance recording the full environment variable name.

`std.sys.Env` exposes single-key `var(name)` without full-environment enumeration, so callers
declare the exact keys to read instead of scanning unrelated environment variables. Unset
variables are omitted; variables set to `""` are preserved as empty strings.

<div class="ref-item" id="config-load_toml_file"><a class="ref-name" href="#config-load_toml_file">config.load_toml_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/toml_source.blood#L231" target="_blank" rel="noopener" title="config.load_toml_file on GitHub">pkg/config/toml_source.blood ↗</a></div>

```blood sig
pub fn config.load_toml_file(path: str, optional: bool = false) -> Snapshot needs { std.sys.Fs } fails { Error }
```

Reads and parses a TOML file at `path` via `std.sys.Fs.read_text` and `parse_toml_config`,
tagging every entry and diagnostic with `path` and `Origin.File`.

When `optional` is `true` and the file is absent (`IoKind.NotFound`), returns an empty
`Snapshot`. All other I/O failures (such as a directory or permission denied), invalid
UTF-8, duplicate flattened keys, and TOML syntax errors still fail with an opaque `Error`
naming `path`.

<div class="ref-item" id="config-parse_bool"><a class="ref-name" href="#config-parse_bool">config.parse_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L383" target="_blank" rel="noopener" title="config.parse_bool on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.parse_bool(raw: str) -> Option<bool>
```

Parses a boolean string ASCII case-insensitively with no whitespace trimming.

Accepts `"true"`, `"1"`, and `"yes"` as `true`, and `"false"`, `"0"`, and `"no"` as `false`.
Returns `None` for every other input (including `""`, `"on"`, and `"off"`).

<div class="ref-item" id="config-parse_dotenv_config"><a class="ref-name" href="#config-parse_dotenv_config">config.parse_dotenv_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood#L158" target="_blank" rel="noopener" title="config.parse_dotenv_config on GitHub">pkg/config/loader.blood ↗</a></div>

```blood sig
pub fn config.parse_dotenv_config(text: str, label: str) -> Snapshot fails { Error }
```

Parses `.env` text tagged with `label` into an immutable `Snapshot`. Later entries win
when a key is repeated, retaining the winning entry's provenance.

<div class="ref-item" id="config-parse_toml_config"><a class="ref-name" href="#config-parse_toml_config">config.parse_toml_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/toml_source.blood#L218" target="_blank" rel="noopener" title="config.parse_toml_config on GitHub">pkg/config/toml_source.blood ↗</a></div>

```blood sig
pub fn config.parse_toml_config(text: str, source_name: str) -> Snapshot fails { Error }
```

Parses TOML `text` tagged with `source_name` and flattens it into an ordered `Snapshot`
using deterministic depth-first pre-order traversal over `toml.Value`'s insertion-ordered
tables. Rejects duplicate flattened keys within the same document with a redacted
`IssueKind.DuplicateKey` rather than letting traversal order decide the winner. Every
flattened value carries `Origin.File` provenance with no line/column location, since
`toml.Value` does not retain per-entry spans.

Parse failures report the 1-based `line:col` from `pkg/toml` with the fixed opaque message
`"invalid TOML syntax"` so raw TOML keys or values are never echoed into errors.


## Trait implementations

<p class="ref-impls"><code id="config-dotenv-Eq_for_DotEnvCursor">std.Eq for config.dotenv.DotEnvCursor</code> <code id="config-dotenv-Eq_for_Entry">std.Eq for config.dotenv.Entry</code> <code id="config-Eq_for_ArrayRecord">std.Eq for config.ArrayRecord</code> <code id="config-Eq_for_Error">std.Eq for config.Error</code> <code id="config-Eq_for_FileFormat">std.Eq for config.FileFormat</code> <code id="config-Eq_for_Issue">std.Eq for config.Issue</code> <code id="config-Eq_for_IssueKind">std.Eq for config.IssueKind</code> <code id="config-Eq_for_Location">std.Eq for config.Location</code> <code id="config-Eq_for_Origin">std.Eq for config.Origin</code> <code id="config-Eq_for_Snapshot">std.Eq for config.Snapshot</code> <code id="config-Eq_for_Stamped">std.Eq for config.Stamped</code> <code id="config-Show_for_Error">std.Show for config.Error</code> <code id="config-Show_for_Issue">std.Show for config.Issue</code> <code id="config-Show_for_IssueKind">std.Show for config.IssueKind</code> <code id="config-Show_for_Origin">std.Show for config.Origin</code> <code id="config-Value_for_bool">Value for bool</code> <code id="config-Value_for_i64">Value for i64</code> <code id="config-Value_for_Redacted_str">Value for std.Redacted&lt;str></code> <code id="config-Value_for_str">Value for str</code> <code id="config-Value_for_u16">Value for u16</code> <code id="config-Value_for_u64">Value for u64</code></p>


## Files

| File | Items |
|---|---|
| [pkg/config/derive_config.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/derive_config.blood) | 6 |
| [pkg/config/dotenv/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/dotenv/lib.blood) | 2 |
| [pkg/config/error.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/error.blood) | 8 |
| [pkg/config/internal/derive.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/internal/derive.blood) | 7 |
| [pkg/config/loader.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/loader.blood) | 21 |
| [pkg/config/origin.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/origin.blood) | 11 |
| [pkg/config/snapshot.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/snapshot.blood) | 9 |
| [pkg/config/toml_source.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/config/toml_source.blood) | 2 |
