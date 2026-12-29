# blood-instructor

[![CI](https://github.com/Zul-Qarnain/blood-instructor/actions/workflows/ci.yml/badge.svg)](https://github.com/Zul-Qarnain/blood-instructor/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Blood 0.0.26](https://img.shields.io/badge/Blood-0.0.26-red.svg)](https://github.com/anomalyco/blood)
[![Tests](https://img.shields.io/badge/tests-80%20offline-brightgreen.svg)](#develop)
[![blood.supply](https://img.shields.io/badge/blood.supply-zul--qarnain%2Finstructor-red.svg)](https://blood.supply/registry/#/zul-qarnain/instructor)
[![Docs](https://img.shields.io/badge/docs-zul--qarnain.github.io-blue.svg)](https://zul-qarnain.github.io/blood-instructor/)

📖 **Documentation:** https://zul-qarnain.github.io/blood-instructor/ — guide, API reference, examples, changelog and FAQ.

**Structured extraction for LLM agents in [Blood](https://github.com/anomalyco/blood).**
Define a schema, call OpenAI-compatible, Anthropic or Gemini models,
validate the JSON, and re-ask with exact validation errors until it fits.
Define the shape once, the model fills it in, and if the reply doesn't
fit, blood-instructor automatically asks again — telling the model
exactly what was wrong — until it fits or retries run out. Your code
only ever receives data that matches your shape.

![How blood-instructor works: messy message, schema, validated JSON, retry loop](assets/how-it-works.svg)

**The problem:** an LLM replies with messy text, but your app needs
exact fields — a name, a phone number, a quantity — in an exact shape.

Messy chat message in (all example data in this repo is fake):

```text
Hi, I'd like 2 printed kurtis please. Alex Carter, number 01000000000
```

Clean, checked data out:

```json
{ "customer": "Alex Carter", "phone": "01000000000",
  "product": "printed kurti", "quantity": 2, "payment": "cash" }
```

Inspired by Python's [Instructor](https://github.com/567-labs/instructor)
library; this is an original implementation for Blood, no code copied.

> **Pre-alpha warning:** Blood itself is early pre-alpha with no backward
> compatibility before 1.0, and its TLS/crypto are unaudited. Do not use
> this package (or Blood's TLS) for production secrets or payments yet.
> This package is pinned to Blood **0.0.26**.

## Features

- **Schema builder** — strings, integers, numbers, booleans, enums,
  arrays, nested objects, optional/nullable fields, **unions**
  (`Schema.union([...])`, any one branch) and **maps**
  (`Schema.map(value_schema)`, arbitrary string keys)
- **Validation with paths** — every problem collected at once
  (`$.items[2].qty`), fed back to the model for one-shot repair
- **Retry loop** — `max_retries` re-asks with the exact errors;
  exhaustion fails with a typed `Error.Validation` carrying all issues
- **Defaults** — `.default_str("cash")`, `.default_int(1)`,
  `.default_bool(false)` fill fields the model omits
- **Presets** — `Schema.email()`, `Schema.url()`, `Schema.date()`
  (real calendar: leap years, month lengths), `Schema.uuid()`,
  `Schema.slug()`, `Schema.semver()`, plus `.pattern`, `.range`,
  `.length` (characters, not bytes), `.check_str(fn)` for custom
  string rules and `.check_value(fn)` for cross-field rules with a
  caller `Context` ("end must be after start")
- **Fail-fast schema checking** — `schema_errors(schema)` catches
  inverted ranges, duplicate fields/enum values, wrong-kind
  constraints, bad regexes and defaults that don't fit their own
  schema; `extract` raises `Error.Schema` before any model call, so
  a broken schema never burns tokens. Defaults are validated and
  the filled value is re-validated: `extract` never returns data
  that violates your schema
- **Four enforcement modes** — `.JsonSchema` (strict
  `response_format`, optional fields required-but-nullable as strict
  mode demands), `.Tools` (forced tool/function call), `.JsonObject`
  (schema in the prompt), `.MdJson` (markdown fence, no
  `response_format`) for endpoints with different support
- **Usage, budget, hooks** — `Outcome.usage` sums tokens across
  retries; `Config.token_budget` fails with `Error.Budget`;
  `finish_reason: "length"` fails with `Error.Incomplete` instead of
  retrying truncated JSON; `Config.on_event` hooks report
  attempt/validation/retry/success; transport failures (429/5xx,
  network) retry with exponential backoff via `Config.retry`
- **Providers** — OpenAI-compatible endpoints (OpenAI, Groq,
  OpenRouter, Together, DeepSeek, Mistral, xAI, Fireworks,
  Cerebras, SambaNova, DeepInfra, Perplexity), plus native
  **Anthropic** (Messages API, forced strict tool) and **Gemini**
  (`generateContent`, `responseJsonSchema`) wire protocols behind
  the same `extract` call — same retry loop, validation, usage and
  budgets. Presets: `Config.openai/groq/.../anthropic/gemini(model, key)`
- **List and batch extraction** — `extract_list` /
  `extract_list_typed<T>` pull a list of schema-fitting items;
  `extract_many` runs one schema over many prompts and returns a
  per-item `Result` for each
- **Cache** — `Model.Cached(capacity)` LRU decorator layer:
  identical requests are answered from memory, with
  `CacheCtrl.stats()` hit/miss counters
- **Multimodal** — attach images (URLs or `data:` URIs) via
  `Message.images` or `extract_image`; encoded per provider
- **Forgiving reply parsing** — code fences and prose around the JSON
  are stripped; content-parts response shapes are understood
- **Typed results** — decode straight into your `@derive(std.Json)`
  struct with `extract_typed<T>`
- **Swappable transports** — transports are Blood services:
  `Model.OpenAi` for real endpoints, `Model.Fake` for offline tests,
  or your own layer (see the custom-transport example)
- **No network in tests** — 80 tests, fake model and HTTP stub only, no API key

## Install

Listed on the [blood.supply registry](https://blood.supply/registry/#/zul-qarnain/instructor)
as `zul-qarnain/instructor` v0.4.1. The registry's pinned install
command:

```sh
blood pkg add github:Zul-Qarnain/blood-instructor@d657a56c25de909b5783501c4fc61a45506a853d --name instructor
```

Or install by tag directly from Git:

```sh
blood pkg add github:Zul-Qarnain/blood-instructor@v0.4.1 --name instructor
```

`blood pkg add` prints the capability lines this package needs (it
depends on the official `http` and `regex` packages); paste them into
your `package.blood`, then run `blood pkg lock`.

## Quickstart

```blood
namespace app

@derive(std.Json, std.Show)
struct Order {
    customer: str,
    phone: str,
    product: str,
    quantity: u64,
    payment: str,
}

pub fn main() fails { instructor.Error, std.sys.IoError } {
    let schema = instructor.Schema.object([
        instructor.Field.req("customer", instructor.Schema.string().length(1, 80)),
        instructor.Field.req("phone", instructor.Schema.string().pattern("^01[0-9]{9}$")),
        instructor.Field.req("product", instructor.Schema.string()),
        instructor.Field.req("quantity", instructor.Schema.integer().range(1.0, 100.0)),
        instructor.Field.req("payment",
            instructor.Schema.enumeration(["cash", "card"]).default_str("cash")),
    ])
    let config = instructor.Config {
        model: "gpt-4o-mini",
        api_key: "sk-...", // read from your secret store, never commit a key
        max_retries: 3,
        temperature: .Some(0.0),
    }
    provide { http.Client.Host, instructor.Model.Http(config.clone()) } {
        let order = instructor.extract_typed<Order>(
            schema,
            "order",
            "Hi, I'd like 2 printed kurtis please. Alex Carter, number 01000000000",
            config,
        )?
        std.sys.Stdio.write_out("$order\n")?
    }
}
```

If the model replies `{"phone": "1000000000", "quantity": 0, ...}`, the
validator collects every problem and the next request tells the model
exactly what to fix:

```text
- $.phone: string "1000000000" does not match pattern ^01[0-9]{9}$
- $.quantity: expected a number >= 1, got 0
```

After `max_retries` retries it fails with `instructor.Error.Validation`,
carrying all issues, the attempt count, and the last raw reply.

## API

Schemas (`instructor.Schema`):

- Constructors: `string()`, `integer()`, `number()`, `boolean()`,
  `enumeration(["a", "b"])`, `array(item_schema)`,
  `object([Field.req(name, schema), Field.opt(name, schema)])`,
  `optional(schema)` (also allows JSON `null`),
  `union([branch, ...])` (any one branch fits; defaults come from
  the first fitting branch), `map(value_schema)` (object with
  arbitrary string keys; `.length` bounds the entry count). Note:
  map emits `additionalProperties: <schema>`, which OpenAI strict
  mode and Anthropic strict tools reject — use `.Tools` /
  `.JsonObject` / `.MdJson` mode for map schemas there; local
  validation enforces the map either way,
  presets `email()`, `url()`, `date()`, `uuid()`, `slug()`, `semver()`
- Refinements: `.describe(text)`, `.range(min, max)` (numbers),
  `.pattern(regex)` (strings), `.length(min, max)` (string characters /
  array items), `.check_str(fn)` — a plain function returning
  `.Some(message)` to reject; `.check_value(fn)` — whole-value /
  cross-field rule receiving `(value, Context)`. Refinements after
  `optional(...)` apply to the inner schema
- Defaults: `.default_str(v)`, `.default_int(v)`, `.default_bool(v)`,
  `.default_json(json_text)` — filled in when the field is missing
- `schema.to_json_schema()` — the JSON Schema text sent to the model

Extraction:

- `extract(schema, name, prompt, config) -> Outcome` — validated
  `std.json.Value`, JSON text (defaults filled), attempt count,
  cumulative `usage`, `finish_reason`
- `extract_list(item_schema, name, prompt, config)` /
  `extract_list_typed<T>(...)` — a list of fitting items
- `extract_many(schema, name, prompts, config)` —
  `Vec<Result<Outcome, Error>>`, sequential, one result per prompt
  in input order; a failure does not stop the rest
- `extract_image(schema, name, prompt, image, config)` — one image
  (URL or `data:` URI) attached to the prompt; for several images
  set `Message.images` and use `extract_messages`
- `schema_errors(schema)` — schema mistakes, checked before any
  model call
- `extract_messages(schema, name, messages, config)` — full message list
- `extract_typed<T: std.Json>(schema, name, prompt, config) -> T` —
  decode into your own `@derive(std.Json)` struct
- `validate(schema, value) -> Vec<Issue>` and `validate_text(schema, text)`
  — the validator on its own, no model involved
- `apply_defaults(schema, value)` — fill schema defaults into a value
- `build_request_body(req)` / `parse_reply_content(body)` /
  `parse_completion(body)` — OpenAI-compatible building blocks for
  custom `Model` layers; `build_anthropic_body` /
  `parse_anthropic_completion`, `build_gemini_body` /
  `parse_gemini_completion` and `gemini_schema_json` for the other
  providers

Config (`instructor.Config`): `provider` (`.OpenAiCompat` default,
`.Anthropic`, `.Gemini`), `base_url`, `api_key` (empty = no auth
header; sent as Bearer / `x-api-key` / `x-goog-api-key` per
provider), `headers` (extra `Header { name, value }` pairs sent
after provider auth, same name replaces), `model`, `max_retries`
(default 3), `mode`, `temperature` / `max_tokens` (`.None` =
endpoint default; Anthropic requires `max_tokens`, so it defaults
to 4096 there), `system_prompt` (extra instructions appended to
the built-in system message), `token_budget`, `retry`, `on_event`,
`context`. Any OpenAI-compatible **HTTPS** endpoint works as
`base_url` — Blood's `pkg/http` client rejects plain `http://`, so
a local server like Ollama needs an HTTPS proxy in front of it.
Pass the same config to the transport layer and to `extract`
(`config.clone()` for the layer, which takes ownership).

Providers and modes:

| Provider | Presets | `.JsonSchema` / `.Tools` | `.JsonObject` | `.MdJson` |
|---|---|---|---|---|
| OpenAI-compatible | `openai`, `groq`, `openrouter`, `together`, `deepseek`, `mistral`, `xai`, `fireworks`, `cerebras`, `sambanova`, `deepinfra`, `perplexity` | strict `response_format` / forced function call | `json_object`, schema in prompt | fence, no `response_format` |
| Anthropic | `anthropic` | forced strict tool (`strict` dropped if the schema contains a map; non-object roots wrapped in `{"value": ...}`) | JSON text, schema in system prompt | fenced JSON text |
| Gemini | `gemini` | `responseJsonSchema` (converted to Gemini's keyword subset) | same | fence, no schema config |

Anthropic notes: `anthropic-version` is pinned to `2023-06-01`;
some newest models reject a forced `tool_choice` with HTTP 400 —
use `.JsonObject` mode there (the error body is preserved in
`Error.Http`). Gemini notes: unsupported schema keywords
(`pattern`, `minLength`, `default`, ...) are stripped from
`responseJsonSchema` by `gemini_schema_json`; local validation
still enforces them and retries with the exact errors. Truncation
(Anthropic `max_tokens`, Gemini `MAX_TOKENS`, OpenAI `length`) is
`Error.Incomplete`; refusals and safety blocks are
`Error.BadResponse`. No live endpoint has been tested with a real
key yet — request/response shapes follow the official docs and
are covered by offline tests; live test reports are open issues.

Transports are Blood services, so they swap cleanly:

- `instructor.Model.Http(config)` — real HTTP via `pkg/http`,
  dispatching on `config.provider`; provide `http.Client.Host` in
  `main`. `instructor.Model.OpenAi(config)` is the legacy name and
  behaves identically
- `instructor.Model.Cached(capacity)` — LRU cache decorator;
  provide it to the right of the real transport
  (`provide { http.Client.Host, Model.Http(config.clone()), Model.Cached(128) }`).
  `instructor.CacheCtrl.stats()` reports hits/misses/size;
  `clear()` empties it. Only successful replies are cached
- `instructor.Model.Fake(["{...}", "{...}"])` — scripted replies for
  tests and examples, no network, no API key;
  `Model.FakeFull([Completion { ... }])` scripts usage/finish
  reasons too. `instructor.FakeCtrl` reports `calls()`, `prompts()`
  and `requests()` it saw. Custom layers return
  `instructor.Completion` (`Completion.text_only(text)` shortcut)
- Your own layer — see `examples/custom_transport.blood`

Errors are one typed enum, `instructor.Error`: `Transport`, `Http`
(status + body), `BadResponse`, `Validation` (issues + attempts +
last raw text), `Schema` (broken schema, raised before any model
call), `Budget` (token budget exceeded), `Incomplete` (reply cut
off at `max_tokens`).

## Examples

All examples run offline against the fake model:

```sh
blood run instructor.examples.order.main            # shop order from a messy chat message, retry + defaults
blood run instructor.examples.ticket.main           # support-ticket classification into a struct
blood run instructor.examples.robot.main            # robot command parsing with bounds
blood run instructor.examples.custom_transport.main # write your own Model layer
blood run instructor.examples.anthropic.main        # Anthropic preset config (offline fake)
blood run instructor.examples.gemini.main           # Gemini preset + union/map schemas (offline fake)
```

## Develop

```sh
blood test    # 80 tests, fake model + HTTP stub only, no network
blood check
blood lint
```

## Contributing

⭐ **Star first:** please star this repository before contributing — a `star-gate` check blocks merging PRs from authors who have not starred. See [CONTRIBUTING.md](CONTRIBUTING.md).

Issues and PRs welcome — start with the
[good first issues](https://github.com/Zul-Qarnain/blood-instructor/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)
or the [full issue list](https://github.com/Zul-Qarnain/blood-instructor/issues).
Please keep example/test data obviously fake (phone numbers like
`01000000000`), run `blood check && blood lint && blood test` before
pushing, and note Blood is pre-alpha: pin versions, expect breakage.

## License

MIT © Mohammad Shihab Hossain
