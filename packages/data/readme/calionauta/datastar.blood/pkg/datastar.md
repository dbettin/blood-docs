# datastar.blood

A minimal, zero-dependency, pure-Blood (`deps: []`, `caps: []`) **Datastar v1 SDK** conforming 1:1 to [`starfederation/datastar/sdk/ADR.md`](https://github.com/starfederation/datastar/blob/develop/sdk/ADR.md). Sans-I/O by design, with the MIT **Datastar v1.0.5** bundle (`35,673` bytes) and its BLAKE3 hash/ETag embedded as compile-time constants.

Write plain HTML in loops directly into a `std.text.Builder` — no DOM tree builder, no forced writer object, no double-buffering.

## Installation

```sh
blood pkg add github:calionauta/datastar.blood@v0.10.1 --name datastar --path pkg/datastar
blood pkg lock
```

Or in `package.blood`:

```blood
Dep {
    name: "datastar"
    source: .Git { url: "https://github.com/calionauta/datastar.blood.git", tag: "v0.10.1", path: "pkg/datastar" }
    caps: []
}
```

## Quickstart

```blood
@derive(std.Json)
struct CounterSignals {
    count: i64,
}

fn serve_js() -> http.Response {
    http.Response.text(200, datastar.DATASTAR_JS)
        .with_content_type("application/javascript; charset=utf-8")
        .with_header("Cache-Control", "public, max-age=3600")
        .with_header("ETag", datastar.DATASTAR_JS_ETAG)
}

fn handle_increment(method: str, query: str, body: str) -> http.Response {
    let sig = try { datastar.read_signals<CounterSignals>(method, query, body)? } catch {
        e => return http.Response.text(400, e.format())
    }
    let next = sig.count + 1
    let buf = std.text.Builder.new()
    datastar.write_patch_elements_outer(mut buf, "<div id=\"counter\">$next</div>")
    datastar.write_patch_signals_typed(mut buf, CounterSignals { count: next }, datastar.PatchSignalsOptions {})
    http.Response.text(200, buf.finish())
        .with_content_type(datastar.SSE_CONTENT_TYPE)
        .with_header("Cache-Control", datastar.CACHE_CONTROL_NO_CACHE)
        .with_header("Connection", datastar.CONNECTION_KEEP_ALIVE)
}
```

For single-event responses, skip the `Builder` entirely: `datastar.patch_elements_event("<div id=\"counter\">$next</div>", datastar.PatchElementsOptions {})`.

For strict CSP without `'unsafe-eval'`, add `datastar.csp_nonce_attr(nonce)` (or `try_csp_nonce_attr(nonce)`) to your `<html>` tag.

## Core API — Three Zero-Waste SSE Layers

Every layer shares the same single-pass `std.text.Builder` emitters and pure validators (`validate_patch_elements`, `validate_patch_signals`, `validate_execute_script`):

1. **Direct buffer writers (zero wrapper, ideal for loops):**
   `write_send`, `write_patch_elements`, `write_patch_elements_outer`, `write_patch_elements_inner`, `write_remove_elements`, `write_remove_element_by_id`, `write_patch_signals`, `write_patch_signals_if_missing`, `write_patch_signals_typed<T>`, `write_remove_signals`, `write_execute_script`, `write_retry_ms`, plus sugar writers (`write_redirect`, `write_redirect_local`, `write_try_redirect_local`, `write_replace_url`, `write_console_log`, `write_console_error`, `write_dispatch_custom_event`) and fail-fast `write_try_*` variants.
2. **Stateless event builders & `Vec<SseEvent>` push helpers:**
   - Wire strings (`-> str`): `*_event`, `try_*_event`, `patch_signals_typed_event<T>`, `remove_signals_event`.
   - Framework-agnostic `SseEvent { event, id, retry_ms, data }` (for `http.SseHub` / streaming brokers): `*_sse_event`, `try_*_sse_event`, `patch_signals_typed_sse_event<T>`, `remove_signals_sse_event`.
   - Direct vector append: `push_*_sse_event(mut events: Vec<SseEvent>, ...)` and `push_try_*_sse_event`.
3. **Lean text-only `SseWriter`:**
   `SseWriter.new()` holds only a `std.text.Builder` (no `events_buf`, no double-buffering) and exposes `.patch_elements`, `.patch_signals`, `.execute_script`, `.remove_elements`, `.remove_signals`, `.try_*`, sugar helpers, and `.finish()`.

### Signals, Validation & `@derive(datastar.Signals)`

- `read_signals_raw`, `read_signals_json`, `read_signals<T: std.Json>` (single-pass decode; `GET`/`DELETE`/`HEAD` query param `datastar` via linear zero-alloc key scan in `query_param`, `POST`/`PUT`/`PATCH` request body).
- `is_valid_json`, `is_json_object` (zero-alloc `std.json.Cursor` validators).
- `is_datastar_request_header` (case-insensitive check for `Datastar-Request: true`).
- `signals_from<T: std.Json>` / `signals_if_missing_from<T: std.Json>` emit `data-signals` / `data-signals__ifmissing` directly from a typed struct.
- `@derive(datastar.Signals)` generates a companion `TypeName.Signals` struct holding one `datastar.SignalName` field per struct field (`refs.count.as_str()`, `refs.count.ref_expr()`), turning mistyped signal names into compile errors.
- Validated primitives: `Selector`, `ElementId`, `SignalName`, `is_html_attr_name`.
- Plain HTML helpers: `esc_html`, `esc_attr_val`, `escape_js_single`, `is_local_path`, `get_sse`..`delete_sse`, `csp_nonce_attr`, `try_csp_nonce_attr`, `sse_headers`, `sse_headers_no_transform`, `script_headers`.
- Structured `DatastarError` (`kind`, `code`, `message`, `fix`, `.format()`), formatted as:
  `[ERROR] PATCH_ELEMENTS_NO_TARGET: ... | fix: ...`

### Security Hardening

- **Script breakout escaping:** `execute_script` escapes `</` → `<\/` in a single pass and HTML-escapes attribute values.
- **SSE line-injection sanitization:** `selector`, `view_transition_selector`, and `event_id` strip/flatten `\r`, `\n`, and `\0` directly into the output buffer.
- **Same-origin redirects:** `is_local_path`, `write_redirect_local` (falls back to `/`), and `write_try_redirect_local` (fails with `INVALID_REDIRECT`).
- **Root-only ID check:** `root_tag_id(html)` stops at the root opening tag so child IDs cannot false-positive in `validate_patch_elements`.
- **Compression-safe headers:** `CACHE_CONTROL_NO_CACHE_NO_TRANSFORM` and `sse_headers_no_transform()`.

## Benchmarks (`-O3`)

Measured on this Linux `x86_64` host (`blood 0.0.26`, `blood bench`, median ns/iter, lower is better):

| Benchmark | v0.9.1 | v0.10.0 | Change |
| --- | ---: | ---: | --- |
| `bench_patch_elements_event` (`SseWriter.new()`) | 405.7 | 231.4 | **1.75× faster** (`-43%`) |
| `bench_patch_elements_sse_event` | 367.3 | 155.7 | **2.36× faster** (`-58%`) |
| `bench_try_patch_signals` | 1484.9 | 1184.4 | **1.25× faster** (`-20%`) |
| `bench_read_signals_json` | 863.1 | 824.3 | `1.05×` (p95 `2044.7 → 878.9`) |
| `bench_datastar_js` (`pub const`) | 2.00 | 2.10 | `~2 ns` |
| `bench_datastar_js_etag` (`pub const`) | runtime hash | 1.95 | `~2 ns` |
| `bench_esc_html` (clean fast-path) | 53.17 | 54.25 | `~54 ns` |
| `bench_write_patch_elements` (direct `Builder`) | — | 201.0 | single event |
| `bench_write_patch_elements_loop100` | — | 10804 | **~108 ns / event** in a 100-item loop |
| `bench_execute_script` (single-pass + `</` escape) | — | 335.8 | multiline + CRLF |
| `bench_remove_signals` (nested dotpaths) | — | 433.4 | single-pass JSON |
| `bench_query_param` (linear byte scan) | — | 492.6 | zero-alloc key match |

## Official SDK Parity (`starfederation/datastar/sdk/ADR.md`)

| Official ADR / `datastar-go` | `datastar.blood` |
| --- | --- |
| `EventType` (`datastar-patch-elements`, `datastar-patch-signals`) | `EventType` |
| `ElementPatchMode` (`outer`..`remove`) | `ElementPatchMode` + `.from_str()` |
| `Namespace` (`html`, `svg`, `mathml`) | `Namespace` + `.from_str()` |
| `ServerSentEventGenerator.send` (ADR order, omit default `retry: 1000`) | `write_send`, `SseWriter.send` |
| `PatchElements` (`selector`, `mode`, `useViewTransition`, `viewTransitionSelector`, `ns`, multiline) | `write_patch_elements`, `patch_elements_event`, `patch_elements_sse_event`, `SseWriter.patch_elements` (+ `try_*`) |
| `RemoveElements` / `RemoveElementByID` | `write_remove_elements`, `write_remove_element_by_id`, `remove_elements_event`, `remove_elements_sse_event`, `SseWriter.remove_*` |
| `PatchSignals` (`onlyIfMissing`, RFC 7386 JSON Merge Patch, multiline) | `write_patch_signals`, `patch_signals_event`, `patch_signals_sse_event`, `*_typed<T>`, `SseWriter.patch_signals*` (+ `try_*`) |
| `RemoveSignals` (RFC 7386 `null`, nested dotpaths) | `write_remove_signals`, `remove_signals_event`, `remove_signals_sse_event`, `SseWriter.remove_signals` |
| `ExecuteScript` (`autoRemove`, custom `attributes`, multiline) | `write_execute_script`, `execute_script_event`, `execute_script_sse_event`, `SseWriter.execute_script` (+ `try_*`) |
| `ReadSignals` (`GET`/`DELETE`/`HEAD` query `datastar`, `POST`/`PUT`/`PATCH` body) | `read_signals_raw`, `read_signals_json`, `read_signals<T: std.Json>` |
| `Datastar-Request: true` detection | `is_datastar_request_header` |
| Sugar (`Redirect`, `ReplaceURL`, `ConsoleLog`, `ConsoleError`, `DispatchCustomEvent`) | `write_*` and `SseWriter.*` |
| Action helpers (`GetSSE`..`DeleteSSE`) + CSP nonce | `get_sse`..`delete_sse`, `csp_nonce_attr`, `try_csp_nonce_attr` |
| Embedded JS client bundle (`datastar.js` v1.0.5) | `DATASTAR_JS`, `datastar_js()`, `DATASTAR_JS_HASH`, `DATASTAR_JS_ETAG`, `script_headers()` |

## Optional Workspace Packages & Companion Repos

The core SDK (`pkg/datastar`) stays minimal (`~1,950` lines of non-test/non-bundle code). Optional tooling lives separately so production builds only compile what they use:

- **[`pkg/lint`](pkg/lint/README.md) (`datastar.lint`)** — test-time HTML/SSE/cross-reference linter (31 rules, suppression policy, JSON + agent help). Add to `test_deps` with `--path pkg/lint --test` for zero production compile cost.
- **[`pkg/sugar`](pkg/sugar/README.md) (`datastar.sugar`)** — optional ADR "Sugar Extensions" emitting standard `data-init`/`data-effect`/Web API patterns for the MIT bundle. For first-class reactive attributes with full semantics, consider supporting Star Federation with [Datastar Pro](https://data-star.dev/pro).
- **[`calionauta/web.blood`](https://github.com/calionauta/web.blood)** — zero-dep bridge package (`v0.3.0`) providing only `web.assets` (in-memory BLAKE3 `AssetManifest`, HTML/CSS asset rewriters, and standalone ETag matching). Use Blood's official `html` package (`source: .Blood`, `caps: []`) for escaping/URLs/templates, and `std.Redacted<T>` (or `std.crypto.Secret<T>`) for secrets.
- **[`calionauta/live.blood`](https://github.com/calionauta/live.blood)** — Blood-to-Blood typed full-snapshot live state over SSE for `ui.web` Wasm clients (`js/live.js`).

## Tests

```sh
blood check && blood test && blood lint && bandage --fail-on warn
```

Covers all **20 official Datastar SDK ADR golden conformance vectors**, direct `Builder` writers (including a 100-item plain HTML loop), `SseEvent` push helpers, text-only `SseWriter`, precomputed BLAKE3 constants, `@derive(datastar.Signals)`, `query_param` edge cases, `pkg/lint` rules, and `pkg/sugar` lint-clean output under `strict_pro: true`.

## License

MIT License — see [LICENSE](LICENSE). The embedded Datastar client bundle (`pkg/datastar/src/bundle.blood`, `datastar.js` v1.0.5) is MIT-licensed by Star Federation.
