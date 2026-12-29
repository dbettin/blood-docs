# aiconnect.blood

> One unified, strongly typed AI SDK for **Blood** — connect Blood services, CLI tools, and agent workflows to OpenAI, Anthropic, Google Gemini, OpenRouter, Ollama, and OpenAI-compatible gateways with zero dependencies beyond `pkg/http`.
>
> Ship reliable LLM integrations without framework bloat or extra package grants: compile-time `@derive(std.JsonSchema)` output with automatic 1-shot diagnostic repair, real chunk-by-chunk cancelable streaming, multi-step tool loops with human-in-the-loop pause, semantic decision triage, and composable `service`/`layer` middleware (`Ai.Fallback`, `Ai.Log`, and 100% offline `Ai.Stub`).

`Version: v0.7.4` · `Blood: 0.0.26` · `Deps: http only (zero extra grants)` · `Tests: 100% offline` · `License: MIT`

---

## Table of Contents

- [At a Glance](#at-a-glance)
- [Install](#install)
- [Quick Start](#quick-start)
- [API & Effect Contract](#api--effect-contract)
- [Architecture](#architecture)
- [Providers & Environment Conventions](#providers--environment-conventions)
- [Usage Recipes](#usage-recipes)
  - [1. Model Configuration (Env vs Explicit)](#1-model-configuration-env-vs-explicit)
  - [2. Text, Multi-Turn, Media & Prompt Caching](#2-text-multi-turn-media--prompt-caching)
  - [3. Real Incremental Streaming & Cancellation](#3-real-incremental-streaming--cancellation)
  - [4. Structured Output with Compile-Time JSON Schema](#4-structured-output-with-compile-time-json-schema)
  - [5. Typed Tools, Auto Loop & Human-in-the-Loop Pause](#5-typed-tools-auto-loop--human-in-the-loop-pause)
  - [6. Composable Middleware (`Ai.Fallback`, `Ai.Log`)](#6-composable-middleware-aifallback-ailog)
  - [7. Semantic Decision Triage (`decide`)](#7-semantic-decision-triage-decide)
  - [8. Cost Observability, Pricing & Provider Profiles](#8-cost-observability-pricing--provider-profiles)
- [Error Handling & Pre-Flight Validation](#error-handling--pre-flight-validation)
- [Offline Testing](#offline-testing)
- [Migrating from v0.1 to v0.2](#migrating-from-v01-to-v02)
- [Development & Verification](#development--verification)
- [Inspiration](#inspiration)

---

## At a Glance

Everything needed to run multi-provider LLM features in production Blood applications, with a minimal surface area and no hidden runtime services.

| Included | Deliberately Excluded (Non-Goals) |
| --- | --- |
| 6 provider families (OpenAI, Anthropic, Google Gemini, OpenRouter, Ollama, Compat) | Global registries, `Init()`, or dynamic plugin loaders |
| Real streaming (`http.Client.open` + `http.SseParser` + `std.json.Framer`) | Dev UIs, HTTP flow servers, or reflection servers |
| Compile-time JSON Schema via `@derive(std.JsonSchema)` + 1-shot diagnostic repair | Vector DBs, retrievers, evaluators, or workflow engines *(use `dag.blood`)* |
| Auto tool loop (`run_tools`) with `ToolOutcome.Pause` interrupts & orphan repair | Image/video/voice synthesis or embedded MCP clients |
| Composable Blood `shareable service Ai` (`Live`, `CircuitBreaker`, `Fallback`, `FallbackChain`, `GooglePrefixCache`, `Log`, `Stub`) | Partial JSON object streaming or 10 separate lifecycle hook arrays |
| Multi-protocol semantic triage (`decide`) with bounded backoff & fallback | External runtime dependencies beyond Blood's `pkg/http` |
| Custom `ProviderProfile` / `AuthScheme`, passive wire cost extraction, opt-in `Pricing` (`Pricing.Static`, `Pricing.ModelsDev`), `Ai.Cost`, and `AiObserver`/`Ai.Observe` | Hardcoded price tables, billing databases, period aggregation, or subscription quota trackers |

---

## Install

Add `aiconnect` to your `package.blood`. **No additional `Grant` entries are needed** beyond what `pkg/http` already uses.

```blood
Dep {
    name: "aiconnect"
    source: .Git { url: "https://github.com/calionauta/aiconnect.blood.git", tag: "v0.7.4" }
}
```

---

## Quick Start

Set a provider key (e.g. `export OPENAI_API_KEY="sk-..."` or `GEMINI_API_KEY="..."`), then:

```blood
provide {
    http.Client.Live,
    aiconnect.Ai.Live,
} {
    let model = aiconnect.Model.from_env("openai/gpt-4o-mini")?
    let resp = aiconnect.generate_text(
        model,
        aiconnect.GenerateRequest.prompt("Explain Blood linear types in one sentence.")
            .with_system("Be concise."),
    )?
    // resp.text, resp.usage, resp.finish_reason, resp.response_messages
}
```

---

## API & Effect Contract

Quick reference for humans and coding agents:

| Entry point | Signature summary | `needs` | `fails` |
| --- | --- | --- | --- |
| `ProviderKind.parse(s)` | Strict parse (no silent fallback) | — | `{ AiError }` |
| `DecisionProtocol.parse(s)` | Strict parse (no silent fallback) | — | `{ AiError }` |
| `Model.from_env("provider/model")` | Env-backed, splits on **first** `'/'` | `{ std.sys.Env }` | `{ AiError }` |
| `Model.openai/anthropic/google/openrouter/ollama/compat(id)` | Env-backed shorthand | `{ std.sys.Env }` | `{ AiError }` |
| `Model.new(provider, id)...build()` | Explicit builder, no env access | — | `{ AiError }` |
| `generate_text(model, req)` | Non-streaming generation | `{ aiconnect.Ai }` | `{ AiError }` |
| `stream_text(model, req, on_event)` | Incremental cancelable stream → `GenerateResponse` | `{ aiconnect.Ai }` | `{ AiError }` |
| `generate_object<T: std.Json + std.JsonSchema>(model, req)` | Native schema + 1-shot diagnostic repair | `{ aiconnect.Ai }` | `{ AiError }` |
| `run_tools(model, req, max_steps, on_tool)` | Multi-step loop with `ToolOutcome.Pause` | `{ aiconnect.Ai }` | `{ AiError }` |
| `decide(primary, fallback, state_json, questions)` | 5-protocol semantic triage (combines primary + fallback error messages) | `{ http.Client, std.sys.Clock }` | `{ AiError }` |
| `decide_with_breaker(breaker, primary, fallback, state_json, questions)` | Circuit-breaker-guarded semantic triage (delegates to `decide_with_breakers`) | `{ http.Client, std.sys.Clock }` | `{ AiError }` |
| `decide_with_breakers(primary_breaker, move fallback_breaker, primary, fallback, state_json, questions)` | Dual-breaker-guarded semantic triage (pass `.None` or `.Some(CircuitBreaker.share(fb))`; fails fast with `ProviderUnavailable` when both are open) | `{ http.Client, std.sys.Clock }` | `{ AiError }` |
| `decide_with_shared_breakers(primary_breaker, move fallback_breaker, primary, fallback, state_json, questions)` | Same dual-breaker triage using `SharedCircuitBreaker` handles (pass `.None` or `.Some(SharedCircuitBreaker.share(fb))`; releases `fallback_breaker` on exit) | `{ http.Client, std.sys.Clock }` | `{ AiError }` |
| `google.cached_contents_endpoint / create_cached_content / delete_cached_content` | Explicit Gemini context caching CRUD (`delete_cached_content` needs `{ http.Client }` only; `encode_request` omits `systemInstruction` & `tools` when `cached_content` is set) | `{ http.Client, std.sys.Clock }` / `{ http.Client }` | `{ AiError }` |
| `Ai.GooglePrefixCache(cfg)` / `GooglePrefixCacheConfig.{default, disabled}` | Lazily creates, reuses, auto-refreshes, negatively caches failures, and evicts+retries inline on stale 404/400 for explicit Gemini `cachedContents` across unary & streaming calls | `{ Ai, http.Client, std.sys.Clock }` | `{ AiError }` |
| `CircuitBreaker.new / share / release / allow / record_success / record_failure / reset / is_open` | Thread-safe linear `Closed`/`Open`/`HalfOpen` breaker | — | — |
| `SharedCircuitBreaker.new / share / release / allow / record_success / record_failure / reset / is_open` | Shareable `Closed`/`Open`/`HalfOpen` breaker wrapping `Shared<Mutex<...>>` (implicitly linear in Blood 0.0.25; release via `defer`) | — | — |
| `Ai.FallbackChain(backups, cfg)` | Ordered multi-model failover with per-target breakers and pre-first-token stream failover | `{ Ai, std.sys.Clock }` | `{ AiError }` |
| `HttpTransport(config)` / `HttpTransportConfig.default / local_gateway / passthrough` | Blood 0.0.26-compat `http.Client` layer: zero-`fork` `http.HttpStream` for cleartext `http://`, inner `http.Client` delegation for `https://` or `passthrough()` | `{ http.Client, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup }` | `{ http.ClientError }` |
| `openai.encode_request_with_options(model, caps, req, opts)` | OpenAI encoder accepting `EncodeOptions { stream, omit_stream_options }` | — | — |
| `normalize_tool_messages(msgs)` | Orphan tool-call repair & turn merging | — | — |
| `ProviderProfile` / `AuthScheme` | Reusable gateway profile (`id`, `wire`, `base_url`, `api_key_envs`, `base_url_envs`, `requires_api_key`, `auth`, `default_headers`, `pricing_provider`, `effective_pricing_provider`, fluent `with_*` builders) & auth header scheme (`ProviderDefault`, `Bearer`, `XApiKey`, `XGoogApiKey`, `None`) | — | — |
| `Model.from_profile(profile, id)` / `Model.from_profile_with_key(profile, id, key)` | Build & validate a `Model` from a `ProviderProfile` (propagating `pricing_provider`; env-backed vs explicit key) | `{ std.sys.Env }` / — | `{ AiError }` |
| `Cost` / `CostBreakdown` / `CostSource` / `usd_to_nano_usd` / `Cost.merge` | Exact integer `nano_usd: u64` cost (`list_nano_usd`, `source`, `billing_source`, `usd`, `micro_usd`, `list_usd`, `reported`, `estimated`), per-component `CostBreakdown` (`uncached_input_nano_usd`, `cache_read_nano_usd`, `cache_write_nano_usd`, `output_nano_usd` incl. reasoning, `total_nano_usd`, `cache_savings_nano_usd`, `add`, `total_usd`, `cache_savings_usd`), and saturating multi-step merge | — | — |
| `PriceCatalog` (`empty`, `from_entries`, `from_models_dev_json`, `fetch_models_dev`, `provider_profile`, `lookup`, `estimate`, `estimate_breakdown`, `estimate_decision`) | Pricing & profile catalog with aliases, overrides, context tiers (`tiers` preferred over legacy `context_over_200k`), unanimous-canonical `Compat` lookup, and wire-specific token accounting (`fetch_models_dev` defaults to 32 MiB `max_response_bytes`) | `fetch_models_dev`: `{ http.Client }`; others: — | `from_models_dev_json` / `fetch_models_dev`: `{ AiError }` |
| `Pricing.Static(catalog)` / `Pricing.ModelsDev(cfg)` | `shareable service Pricing` layers (`Static` in-memory; `ModelsDev` lazy TTL + `If-None-Match`/`304` + configurable `max_response_bytes` + fail-open) | `Static`: —; `ModelsDev`: `{ http.Client, std.sys.Clock }` | — |
| `Ai.Cost` | Fills missing `Cost` via `Pricing.estimate` using resolved `wire` and `pricing_provider`, without overwriting reported costs (including `0`) | `{ Ai, Pricing }` | — |
| `AiObserver` / `Ai.Observe` | `shareable service AiObserver` (`on_call(record: CallRecord)`) & middleware emitting one record per completed/failed call (preserving profile `id`) | `{ Ai, AiObserver, std.sys.Clock }` | — |
| `StreamHandle.resolved_wire / resolved_provider / resolved_pricing_provider / resolved_model / request_id / service_tier / cost` | Accessors for resolved wire/target, pricing provider, wire metadata, and accumulated cost on a stream handle | — | — |
| `GenerateResponse` / `DecisionResult` / `Usage` cost fields | `GenerateResponse.{cost, request_id, service_tier, wire, pricing_provider}`, `DecisionResult.{usage, cost, request_id}`, `Usage.{cache_write_5m_tokens, cache_write_1h_tokens, reported_cost_nano_usd, reported_list_cost_nano_usd}` | — | — |

---

## Architecture

```mermaid
flowchart TB
    App["App / Caller"]
    SDK["Public SDK\nModel · ProviderProfile · GenerateRequest · generate_text · stream_text · generate_object · run_tools · decide"]
    Pre["Pre-Flight Validation\nvalidate_model · validate_request · effective_capabilities · normalize_tool_messages"]
    Svc["shareable service aiconnect.Ai\n(pull-based linear StreamHandle)"]
    Layers["Composable Layers\nAi.Live · Ai.Fallback · Ai.Cost · Ai.Observe · Ai.Log · Ai.Stub"]
    Obs["Opt-in Pricing & Observability\nPricing (Static · ModelsDev) · AiObserver (CallRecord)"]
    Codecs["Wire Codecs (std.json.Writer & Value)\nopenai · anthropic · google · ollama · decision"]
    Net["Transport & Retry\nhttp.Client.open · http.SseParser · std.json.Framer · std.sys.Clock.sleep"]

    App --> SDK --> Pre --> Svc --> Layers --> Codecs --> Net
    Layers -.-> Obs
```

---

## Providers & Environment Conventions

| Provider | Enum | Wire format | API key env var(s) | Base URL env var | Notes |
| --- | --- | --- | --- | --- | --- |
| OpenAI | `.OpenAI` | `/v1/chat/completions` (SSE) | `OPENAI_API_KEY` | `OPENAI_BASE_URL` | Auto-sets `max_completion_tokens` & disables `temperature` for `o1`/`o3`/`o4`/`gpt-5` (and suppresses `temperature` when `reasoning_effort` is active); sends `stream_options.include_usage`, `prompt_cache_key`, and opt-in `prompt_cache_retention`; decodes `prompt_cache_hit_tokens` (DeepSeek) and `cache_creation_input_tokens` |
| Anthropic | `.Anthropic` | `/v1/messages` (SSE) | `ANTHROPIC_API_KEY` | `ANTHROPIC_BASE_URL` | Preserves `thinking.signature` (emits `.ReasoningSignatureDelta`) for replay; `"none"`/`"off"` disables thinking; supports `prompt_caching` (`cache_control`, optional `prompt_cache_ttl: "1h"`, last `tools` entry, and dual-breakpoint multi-turn caching on the penultimate cacheable non-system message plus last user/tool message within the 4-breakpoint limit) & `prompt_caching_system_only`; schema via forced tool (automatically falls back to plain JSON system instruction when thinking is enabled) |
| Google Gemini | `.Google` | `generateContent` / `streamGenerateContent?alt=sse` | `GEMINI_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY` | `GEMINI_BASE_URL`, `GOOGLE_GENERATIVE_AI_BASE_URL` | Uses `thinkingBudget` on `gemini-2.5*` and `thinkingLevel` on `gemini-3*`; supports explicit caching (`cachedContent` omits `systemInstruction`/`tools`, `create_cached_content`, `delete_cached_content`, `Ai.GooglePrefixCache`, `cachedContentTokenCount`); maps `blockReason` → `GenerationBlocked`; strips unsupported keywords from `responseSchema`; separates `thought: true` parts; `ImageBase64` only |
| OpenRouter | `.OpenRouter` | OpenAI-compatible `/api/v1/chat/completions` | `OPENROUTER_API_KEY` | `OPENROUTER_BASE_URL` | `Model.from_env("openrouter/openai/gpt-4o-mini")` preserves nested `'/'` in model ID |
| Ollama | `.Ollama` | Native `/api/chat` (NDJSON) | *(none required)* | `OLLAMA_HOST` | Defaults to `http://127.0.0.1:11434`; supports `think` from `reasoning_effort`; native JSON Schema in `format`; `ImageBase64` only |
| Compat / Gateway | `.Compat` | Generic OpenAI-compatible | `COMPAT_API_KEY` *(optional)* | `COMPAT_BASE_URL` *(required)* | For vLLM, llama.cpp, LM Studio, `new-api`; detects reasoning models, forwards explicit `reasoning_effort` (including `"none"` on non-OpenAI-reasoning aliases while keeping `temperature`), decodes `reasoning`, forwards `prompt_cache_key` |

---

## Usage Recipes

### 1. Model Configuration (Env vs Explicit)

```blood
// Reads environment variables automatically and errors immediately if a key or URL is missing
let gem = aiconnect.Model.from_env("google/gemini-2.5-flash")?
let router = aiconnect.Model.from_env("openrouter/openai/gpt-4o-mini")?
let local = aiconnect.Model.ollama("qwen3:8b")?

// Explicit builder (no std.sys.Env required; ideal for injected configs and tests)
let explicit = aiconnect.Model.new(.Compat, "qwen2.5-coder")
    .with_base_url("http://127.0.0.1:8080/v1")
    .with_timeout_ms(30_000)
    .with_headers_timeout_ms(10_000)
    .with_idle_timeout_ms(15_000)
    .with_total_deadline_ms(45_000)
    .with_max_retries(2)
    .with_header("X-App", "my-service")
    .build()?
```

> `model_override` on a `GenerateRequest` automatically recomputes `ModelCapabilities` for that target model during validation and encoding (e.g., overriding `gpt-4o-mini` → `o3-mini`). Use `with_headers_timeout_ms`, `with_idle_timeout_ms`, and `with_total_deadline_ms` on `ModelBuilder` or `Model` to bound streaming TTFB, stalled chunks, and end-to-end duration separately.

### 2. Text, Multi-Turn, Media & Prompt Caching

```blood
let req = aiconnect.GenerateRequest.from_messages([
    aiconnect.Message.user_parts([
        .Text("Summarize this diagram."),
        .ImageBase64 { media_type: "image/png", data: base64_png },
    ]),
])
    .with_system("Long stable system prompt...")
    .with_prompt_caching(true)             // portable best-effort (Anthropic cache_control on system, tools, and messages)
    .with_prompt_caching_system_only(true) // cache only the system prefix on Anthropic
    .with_prompt_cache_ttl("1h")           // Anthropic extended cache TTL ("5m" default | "1h")
    .with_prompt_cache_key("sys-v1")       // forwarded on OpenAI / Compat gateways
    .with_prompt_cache_retention("24h")    // opt-in only: emitted on OpenAI-family only when non-empty
    .with_cached_content("cachedContents/abc") // Gemini explicit cachedContent reference
    .with_schema_fallback(true)            // retry once with json_mode on HTTP 400/422 schema rejection; Ai.Live memoizes rejected (provider, base_url, model) keys
    .with_header("X-Trace-Id", "req-123")  // per-request header merged with Model.default_headers

let resp = aiconnect.generate_text(anthropic_model, req)?
// resp.usage exposes input_tokens, output_tokens, total_tokens,
// reasoning_tokens, cache_read_tokens, and cache_write_tokens.
```

### 3. Real Incremental Streaming & Cancellation

`stream_text` reads chunks directly from `http.Client.open` (never buffering the whole response; `Ai.Live` uses pooled `LiveSlotEntry` state and `STREAM_READ_CHUNK_BYTES = 16_384`), populates `GenerateResponse.ttft_ms` from `StreamHandle.ttft_ms(handle)` via `Ai.Live` (`0` on `Ai.Stub`, preserved across `Ai.Fallback` / `Ai.CircuitBreaker` / `Ai.FallbackChain`), flushes trailing SSE frames on EOF, handles sparse tool-call block indices cleanly, and closes the `BodyHandle` on every exit path.

> **HTTP client layer note (empirical loopback probe, Blood 0.0.25):** Wire `http.Client.Live` or `http.Client.Reactor` for true incremental streaming — on a local Node SSE server emitting 3 chunks at `0 / 250 / 500ms` (`[DONE]` at `520ms`), `http.Client.Reactor` delivered `open` at `0–8ms` and chunks at `0–9 / 252–260 / 502–509 / 521–529ms` across `N = 16384, 512, 64` (both `chunked` and `Content-Length`). By contrast, `http.ClientFetch` buffered the full body inside `http.Client.open()` until EOF (`open` returned at `521–534ms` for every `N`). Keep `STREAM_READ_CHUNK_BYTES = 16_384` and avoid `http.ClientFetch` for live streaming.
>
> **Threaded-host compatibility layer (`aiconnect.HttpTransport`):** When running inside threaded Blood 0.0.26 hosts where `http.Client.Reactor` still triggers 1 `worker_violation` refusal (`http:http.bound_server_turn` at `server/server.blood:620:38`, `Ticker.on_tick`; down from 44 in Blood 0.0.25) and `http.Tls` (`tls_service.blood:95`) is not `shareable`, wrap `http.ClientFetch` with `aiconnect.HttpTransport(cfg)`:
> - `HttpTransportConfig.default()` — fail-closed (HTTPS public only; fails fast with `http.RequestError.Insecure` on `http://` before dialing).
> - `HttpTransportConfig.local_gateway()` — enables `allow_http: true, allow_private_ips: true, incremental_cleartext: true` for local/private SSE gateways (Ollama, llama.cpp, vLLM, `new-api`).
> - `HttpTransportConfig.passthrough()` — instant kill-switch (`incremental_cleartext: false`) that delegates `open`, `read_body`, `close_body`, and `execute_all` straight to the inner `http.Client` with zero slots allocated.
>
> *Sunset path:* `src/compat_stream_http.blood` is isolated from `Ai.Live`, `client.blood`, and `transport.blood`. Once upstream `anomalyco/blood` fixes both blockers, `HttpTransport` collapses into a pure pass-through to the inner `http.Client` (or `http.Client.Reactor`) with zero breaking caller changes.

```blood
let resp = aiconnect.stream_text(model, req, |ev| {
    match ev {
        .TextDelta(chunk) => {
            emit(chunk)
            true // return false to cancel immediately and close the HTTP stream
        }
        .ReasoningDelta(_) | .ReasoningSignatureDelta(_) | .ToolCallDelta { .. } | .UsageUpdate(_) | .Done(_) => true
        .Error(_) => false
    }
})?
```

### 4. Structured Output with Compile-Time JSON Schema

Derive `std.JsonSchema` alongside `std.Json` — **zero reflection**, checked at compile time:

```blood
@derive(std.Json, std.JsonSchema, Eq, Show)
@std.Json(deny_unknown_fields)
struct NarrativeCard {
    /// Short card title.
    title: str,
    /// Open reflective question.
    question: str,
}

let (card, resp) = aiconnect.generate_object<NarrativeCard>(
    model,
    aiconnect.GenerateRequest.prompt("Create one reflective card."),
)?
```

- Sends native schemas to **OpenAI** (`json_schema`, normalizes `additionalProperties: false`, inlines `$ref`, handles `nullable: true`, and sets `strict: true` when all fields are required and `additionalProperties: false`), **Anthropic** (forced tool unwrapping, including streamed tool calls), **Google Gemini** (`responseSchema`), and **Ollama** (`format`).
- Stops immediately with `AiError.GenerationBlocked` on `ContentFilter`, `Length`, or Gemini `blockReason` (zero wasted repair call).
- Strips `<think>...</think>` / `<thought>...</thought>` blocks (case-insensitive, including unclosed blocks) and markdown code fences before extracting JSON payloads, then runs a 1-shot diagnostic repair retry embedding the exact `std.json.Bad` error (or your custom `.with_repair_prompt(...)`). When `prompt_caching` is enabled, the repair request automatically disables `prompt_caching_system_only` so it reuses the Turn-1 prompt and assistant reply prefix.

### 5. Typed Tools, Auto Loop & Human-in-the-Loop Pause

```blood
@derive(std.Json, std.JsonSchema)
struct LookupArgs {
    query: str,
}

let req = aiconnect.GenerateRequest.prompt("Find notes about pacing.")
    .with_tool(aiconnect.ToolDef.of<LookupArgs>("lookup", "Search notes"))

let resp = aiconnect.run_tools(model, req, 4, |call| {
    match call.name {
        "lookup" => .Output(run_search(call.arguments_json))
        "delete_note" => .Pause { reason: "requires user approval" }
        _ => .Error("unknown tool: ${call.name}")
    }
})?
// When paused: resp.finish_reason == .Paused, resp.paused_reason, resp.tool_calls, resp.response_messages
```

### 6. Composable Middleware (`Ai.CircuitBreaker`, `Ai.Fallback`, `Ai.FallbackChain`, `Ai.Log`)

Stack layers left-to-right in a single flat `provide { ... }` block (just like `http.Client`):

```blood
let breaker = aiconnect.CircuitBreaker.new(aiconnect.CircuitBreakerConfig {
    failure_threshold: 2,
    open_duration_ms: 30_000,
})
provide {
    http.Client.Live,
    std.sys.Clock.Live,
    aiconnect.Ai.Live,                   // runtime quirk negotiation & memoization per (provider, base_url, model)
    aiconnect.Ai.CircuitBreaker(move breaker, .Some(backup_model)), // 0ms short-circuit when open (or ProviderUnavailable when .None)
    aiconnect.Ai.Fallback(backup_model), // unary + pre-first-token stream failover; adapts flags for backup
    aiconnect.Ai.FallbackChain([backup_a, backup_b], aiconnect.CircuitBreakerConfig { failure_threshold: 2, open_duration_ms: 30_000 }),
    aiconnect.Ai.Log,                    // emits aiconnect.generate & aiconnect.stream.done (resolved provider/model, tokens, timing, used_fallback, cost_nano_usd, cost_source, list_cost_nano_usd, request_id)
} {
    let resp = aiconnect.generate_text(primary_model, req)?
}
```

- **Runtime capability discovery (`Ai.Live`):** On deterministic HTTP `400`/`422` parameter rejections, `Ai.Live` learns and memoizes per-`(provider, base_url, model)` quirks (`no_cache_key`, `no_cache_retention`, `no_json_schema`, `no_json_mode`, `use_max_completion_tokens`, `no_temperature`, `no_reasoning_effort`, `no_stream_options`), retries up to 3 distinct adaptations, and applies learned quirks before sending Turn 2..N (0 retries). Gateway-wrapped HTTP `5xx` and inline `StreamProtocol` errors carrying explicit parameter/schema rejection phrasing adapt and retry **for that call only** without memoizing into `LiveState.quirks` (so a failover backend cannot poison the primary alias); generic `502`/`503` responses never trigger adaptation.
- **Pre-first-token stream failover:** `Ai.Fallback`, `Ai.CircuitBreaker`, and `Ai.FallbackChain` peek the first `StreamEvent` on `open_stream`, buffer it on `StreamHandle`, and transparently close the dead handle and fail over if the first event fails with a fallback-eligible error or yields `.Error(...)`.
- **Structured logging (`Ai.Log`):** Emits `cost_nano_usd`, `cost_source`, `list_cost_nano_usd`, and `request_id` when present, and logs the resolved fallback `provider`/`model` on `aiconnect.stream.open` and `aiconnect.stream.done`.

### 7. Semantic Decision Triage (`decide`)

Fast yes/no probability triage across 5 protocols (`GeminiDecisions`, `OpenAIJson`, `SystemOne`, `OpenAIDecisions`, `SimpleJev`), returning probabilities clamped to `[0.0, 1.0]`:

```blood
let qs = [
    aiconnect.DecisionQuestion { key: "direct_risk", text: "Is there direct risk?" },
    aiconnect.DecisionQuestion { key: "divert", text: "Suggest diversion?" },
]
let res = aiconnect.decide(primary_cfg, .Some(fallback_cfg), state_json, qs)?
let risk = res.prob("direct_risk")
```

For `OpenAIJson`, default prompts are in English; static `QUESTIONS:` are emitted before dynamic `STATE:` to keep KV/prefix caches warm, and `max_tokens` defaults to `256`. Override wording via `DecisionConfig.instructions_override` / `system_override`, and tune reliability/caching with `retry_base_ms`, `max_tokens`, `fallback_on_decode_error`, and `prompt_cache_key`. Malformed JSON in `SystemOne`/`SimpleJev` fails fast instead of returning silent default probabilities.

### 8. Cost Observability, Pricing & Provider Profiles

Define reusable endpoint/auth profiles with `ProviderProfile` and `AuthScheme` (`.ProviderDefault`, `.Bearer`, `.XApiKey`, `.XGoogApiKey`, `.None`) — either explicitly or derived via `PriceCatalog.provider_profile(catalog, provider_id)` — and construct models with `Model.from_profile(profile, id)` (reads `api_key_envs` / `base_url_envs` via `std.sys.Env`) or `Model.from_profile_with_key(profile, id, key)` (no env access):

```blood
let profile = aiconnect.ProviderProfile {
    id: "my-gateway",
    wire: .Compat,
    base_url: "https://gateway.example/v1",
    api_key_envs: ["GATEWAY_API_KEY"],
    auth: .Bearer,
    pricing_provider: "openai",
}
let model = aiconnect.Model.from_profile(profile, "gpt-4o-mini")?

provide {
    http.Client.Live,
    std.sys.Clock.Live,
    aiconnect.Pricing.ModelsDev(aiconnect.ModelsDevConfig {}), // or Pricing.Static(catalog)
    MyObserver,                                                // implements aiconnect.AiObserver
    aiconnect.Ai.Live,
    aiconnect.Ai.Cost,                                         // place before Ai.Observe so records include cost
    aiconnect.Ai.Observe,
} {
    let resp = aiconnect.generate_text(model, aiconnect.GenerateRequest.prompt("Hello"))?
    // resp.cost: Option<Cost>, resp.request_id, resp.service_tier
}
```

- **Exact monetary representation (`Cost`):** Stores integer `nano_usd: u64` (`NANO_USD_PER_USD = 1_000_000_000u64`; convert via `usd_to_nano_usd`, inspect via `.usd()`, `.micro_usd()`, `.list_usd()`), optional `list_nano_usd`, `source: CostSource` (`.Reported`, `.Estimated`, `.Partial`), and `billing_source`. `Cost.merge` uses saturating addition across multi-step calls, degrades to `.Partial` if any step lacks a cost, and marks conflicting non-empty `billing_source` values as `"mixed"`.
- **Passive wire extraction:** OpenAI/Compat, Anthropic, Google Gemini, and `decide` extract `usage.cost`, `list_cost` / `cost_details.upstream_inference_cost`, `billing_source` (setting `"byok"` when `is_byok: true`), Anthropic `cache_creation.{ephemeral_5m_input_tokens, ephemeral_1h_input_tokens}` (`cache_write_5m_tokens`, `cache_write_1h_tokens`), `x-litellm-response-cost*` headers, request IDs (`x-request-id`, `request-id`, `anthropic-request-id`, `x-oneapi-request-id`, or body `id` / `responseId`), and `service_tier`. For `request_id`, HTTP headers take precedence over body `id` / `responseId` (across unary, streaming, and `decide`). For `cost`, body values win over HTTP headers, and a reported `0` is preserved as `.Some(Cost.reported(0u64, ...))` (e.g., plan-covered or free-tier calls) instead of being replaced by an estimate.
- **Opt-in `Pricing` & `Ai.Cost`:** `Pricing.ModelsDev` lazily fetches `DEFAULT_MODELS_DEV_URL` (`https://models.dev/api.json?type=all`) with `ttl_ms` caching, `If-None-Match` / `304` revalidation, `max_response_bytes` (default `33_554_432`), `Accept: application/json`, `User-Agent: aiconnect.blood`, `retry_cooldown_ms`, and fail-open retention of the previous catalog (reapplying `aliases` and `overrides`). Use `Pricing.Static(catalog)` for offline or custom `PriceCatalog` tables. Call `Pricing.estimate_breakdown` (or `PriceCatalog.estimate_breakdown`) for per-component `CostBreakdown` including `cache_savings_nano_usd`. `Ai.Cost` fills missing `Cost` via `Pricing.estimate` (using resolved `wire` and `pricing_provider`) without overwriting any provider-reported cost.
- **Scoped `AiObserver` & `Ai.Observe`:** Implement `shareable service AiObserver` (`fn on_call(record: CallRecord)`) and wire it per session or call in `provide { ... }`. Always stack `Ai.Cost` **before** `Ai.Observe` (and `Ai.Log`) so emitted `CallRecord` values and logs receive enriched `cost`.
- **Stateless by design:** `aiconnect.blood` ships no hardcoded price tables, no billing database or period aggregation, and no subscription quota trackers — persist or aggregate `CallRecord` entries in your application's `AiObserver` layer.

---

## Error Handling & Pre-Flight Validation

| `AiError` variant | When raised | Retried? | Triggers `Ai.Fallback`? |
| --- | --- | --- | --- |
| `MissingConfig` | Unknown provider/protocol, missing API key, empty model, missing `Compat` `base_url` | No | No |
| `InvalidRequest` | Empty messages, invalid `temperature`/`max_tokens`, malformed tool/schema JSON, `tool_choice` without tools, Anthropic `temperature` + active `reasoning_effort` | No | No |
| `Unsupported` | Capability disabled for model/provider (`temperature`, `tools`, `structured_output`, `vision`, `image_url`, `streaming`) | No | No |
| `ContextOverflow` | Provider reports context limit exceeded (HTTP body or inline SSE error) | No | No |
| `GenerationBlocked` | `generate_object` terminated by `ContentFilter`, `Length`, or Gemini `blockReason` | No | No |
| `MaxStepsExceeded` | `run_tools` hit `max_steps` while still requesting tool calls | No | No |
| `Http` | Non-2xx response (`408`, `429`, `500`, `502`, `503`, `504`, `520`, `522`, `524`, `529`, or capacity 5xx are retryable with jitter; honors `retry-after-ms` & `retry-after`) | If retryable | If retryable / `429` / `5xx` |
| `Transport` | `connect`, `dns`, `timeout`, `transport` (retryable) or `tls`, `cancelled`, `body_read`, `utf8` | If retryable | Yes |
| `StreamProtocol` | Malformed SSE/NDJSON frame or inline stream error | No | Yes |
| `InvalidResponse` | Missing/empty choices/candidates or invalid JSON envelope | No | No *(unless `fallback_on_decode_error` in `decide`)* |
| `DecodeFailed` | `generate_object<T>` still failed `std.json.decode<T>` after 1-shot repair | No | No *(unless `fallback_on_decode_error` in `decide`)* |
| `ProviderUnavailable` | `CircuitBreaker` / `FallbackChain` is open and no target succeeded | No | Yes |
| `ReasoningBudgetExhausted` | Generation hit `FinishReason.Length` with empty text after emitting reasoning content or consuming reasoning tokens | No | Yes |

---

## Offline Testing

### High-level app tests (`Ai.Stub`)

No `http.Client`, no `std.sys.Clock`, no hand-crafted JSON or SSE frames:

```blood
provide {
    aiconnect.Ai.Stub([
        .Text("Calm listening."),
    ])
} {
    let model = aiconnect.Model.new(.OpenAI, "gpt-4o-mini").with_api_key("sk-test").build()?
    let resp = aiconnect.generate_text(model, aiconnect.GenerateRequest.prompt("Hi"))?
    assert resp.text == "Calm listening."
    assert aiconnect.AiStubCtrl.call_count() == 1
}
```

### Transport, streaming & retry tests

Use `http.Client.Stub` (with `set_chunk_size(...)` and `StubReply.BodyErr`), `std.sys.Clock.Test` (verifies real backoff sleep instantaneously), and `std.sys.Env.Fixed` (mocks env vars offline).

---

## Migrating from v0.1 to v0.2

- **`package.blood` grants**: **unchanged** — zero new dependencies.
- **`ClientConfig.*` → `Model.*`**: use `Model.from_env("provider/model")?`, `Model.openai(...)`, or `Model.new(provider, id).with_api_key(...).build()?`.
- **Strict parsing**: `ProviderKind.from_str` → `ProviderKind.parse`; `DecisionProtocol.from_str` → `DecisionProtocol.parse` (both fail `AiError.MissingConfig` on invalid inputs).
- **`provide` wiring**: add `aiconnect.Ai.Live` (or `aiconnect.Ai.Stub`) and `std.sys.Clock.Fixed`/`Clock.Test` in tests.
- **`stream_text`**: changed from returning `Vec<StreamEvent>` (buffered) to `stream_text(model, req, on_event) -> GenerateResponse` (real streaming + cancelation).
- **`generate_object<T>`**: add `std.JsonSchema` to `@derive(...)` on `T`; `repair_prompt` moved from positional arg to `GenerateRequest.with_repair_prompt(...)`.
- **`Message`**: `content: str` replaced by `parts: Vec<ContentPart>` (`Message.user/assistant/tool` stay ergonomic; read concatenated text with `Message.text(m)`).
- **`AiError`**: new variants (`InvalidRequest`, `Unsupported`, `ContextOverflow`, `GenerationBlocked`, `MaxStepsExceeded`, `StreamProtocol`); `Http` adds `provider`, `Transport` adds `kind`.
- **`decide`**: English default prompts for `OpenAIJson`; use `instructions_override` / `system_override` for custom wording.

---

## Development & Verification

```sh
blood check
blood test
bandage --fail-on warn
BLOOD_NO_VERDICT_CACHE=1 blood test
```

## Inspiration

`aiconnect.blood` takes ergonomic and architectural inspiration from [`zendev-sh/goai`](https://github.com/zendev-sh/goai) (compact multi-provider codecs, structured error taxonomy, and real streaming) and [`genkit-ai/genkit`](https://github.com/genkit-ai/genkit) (schema-driven structured output and tool-loop interrupts), adapted natively to Blood's `service`/`layer` and linear-type model.

## License

MIT
