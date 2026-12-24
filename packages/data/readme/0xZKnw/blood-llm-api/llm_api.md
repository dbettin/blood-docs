# llm_api

A pure-Blood, server-side compatibility layer for the OpenAI Chat Completions
wire format, targeting Blood 0.0.19.

`llm_api` turns untrusted request bytes into validated Blood values and turns
generation results into OpenAI-compatible JSON and Server-Sent Events (SSE). It
uses Blood's official `std.json` for parsing and escaping and performs no I/O,
no model inference, and no network calls. A small example server in this
workspace uses Blood's official `http` package over loopback only.

The package implements the text subset of `/v1/chat/completions` and
`/v1/models`. Your server owns authentication, transport, inference and
resource limits. It can use `llm_api.Error.json()` to serialize validation
errors. This project has no affiliation with OpenAI.

## Layout

```
workspace.blood                 Workspace: llm_api and example
package.lock                    Pins official http/schedule/tls/tls.io for v0.0.19
Makefile                        check, lint, test, release tests, example build
llm_api/package.blood           Package manifest (no third-party dependencies)
llm_api/llm_api.blood           Library implementation (namespace llm_api)
llm_api/llm_api_tests.blood     17 parser, escaping, schema, and streaming tests
example/package.blood           Example manifest (depends on llm_api and http)
example/example.blood           Loopback-only HTTP facade and echo model
example/example_tests.blood     2 example serialization tests
```

Requirements:

- Blood 0.0.19 at `~/.blood/bin/blood` (override with `make BLOOD=/path/to/blood`).
- Clang 16+ as required by Blood native builds.
- The official `http` package matching Blood 0.0.19 for the example. It is
  pinned in `package.lock` and resolved through Blood's package cache/fetch.
  The core `llm_api` package itself needs only `std`.

## Quick use

```blood
namespace my_server

let req = try llm_api.parse_request(body)
match req {
    .Err(e) => {
        // e.status, e.json(), e.message, e.code, e.param are ready for the wire.
        let status = e.status
        let payload = e.json()
    },
    .Ok(chat) => {
        let budget = chat.token_limit(512) // explicit token field or server default

        if chat.stream {
            let sse = ""
            sse.push(llm_api.chunk_sse(
                "chatcmpl-1", 1_700_000_000, chat.model, 0,
                .Some(llm_api.Role.Assistant), .None, .None,
            ))
            sse.push(llm_api.chunk_sse(
                "chatcmpl-1", 1_700_000_000, chat.model, 0,
                .None, .Some(generated_text), .None,
            ))
            sse.push(llm_api.chunk_sse(
                "chatcmpl-1", 1_700_000_000, chat.model, 0,
                .None, .None, .Some(llm_api.FinishReason.Stop),
            ))
            if chat.include_usage {
                sse.push(llm_api.usage_chunk_sse(
                    "chatcmpl-1", 1_700_000_000, chat.model,
                    llm_api.Usage.new(prompt_tokens, completion_tokens),
                ))
            }
            sse.push(llm_api.done_sse())
            // Send sse with Content-Type: text/event-stream.
        } else {
            let choices: Vec<llm_api.Choice> = []
            choices.push(llm_api.Choice.new(0, generated_text, llm_api.FinishReason.Stop))
            let completion = llm_api.Completion.new(
                "chatcmpl-1", 1_700_000_000, chat.model.clone(), choices,
                llm_api.Usage.new(prompt_tokens, completion_tokens),
            )
            let json = completion.json()
            // Send json with Content-Type: application/json.
        }
    },
}
```

`try llm_api.parse_request(body)` returns `Result<ChatRequest, Error>`. You can
also use `llm_api.parse_request(body)?` in a function whose `fails` row includes
`llm_api.Error`, `parse_request_with_limits(body, limits)`, `parse_request_text`,
or `parse_request_text_with_limits`.

## Request parsing

Entry points:

- `parse_request(body: [u8]) -> ChatRequest fails { Error }`
- `parse_request_with_limits(body: [u8], limits: Limits) -> ChatRequest fails { Error }`
- `parse_request_text(text: str) -> ChatRequest fails { Error }`
- `parse_request_text_with_limits(text: str, limits: Limits) -> ChatRequest fails { Error }`

Parsing is strict and bounded:

- Body larger than `limits.max_body_bytes` fails with HTTP 413 and
  `code: "request_too_large"` before JSON parsing. The bound is inclusive.
- The body must be one valid UTF-8 RFC 8259 JSON object with no trailing data.
  Lone UTF-16 surrogates are rejected (`std.json.Surrogates.Reject`) and nesting
  is capped at `limits.max_json_depth`.
- Duplicate keys are rejected at every supported object level, not silently
  overwritten.
- Unknown fields are rejected at the root, message, content-part, and
  `stream_options` levels. Unsupported OpenAI features (for example `tools`,
  `response_format`, `logprobs`, or multimodal parts) are explicit 400 errors,
  never silently ignored.
- JSON `null` is rejected for optional fields; omit optional fields instead.
- Only text messages are supported. Tool/function roles and content parts other
  than `{"type":"text","text":"..."}` fail validation.

### Supported fields

| Field | Type and validation | Default / result |
| --- | --- | --- |
| `model` | Required string, 1..`max_model_bytes` bytes, no ASCII whitespace or control bytes | `req.model` |
| `messages` | Required non-empty array, at most `max_messages` objects; each object has only `role` and `content` | `req.messages: Vec<Message>` |
| `messages[].role` | Required exact string: `system`, `developer`, `user`, or `assistant` | `Role` enum |
| `messages[].content` | Required non-empty string, or non-empty array of at most `max_content_parts` objects with only `type` (`"text"`) and non-empty `text` strings. Flattened in order; total at most `max_message_bytes` | `Message.content: str` |
| `temperature` | Number in `[0, 2]`, finite | `1.0` |
| `top_p` | Number in `(0, 1]`, finite | `1.0` |
| `n` | Integer in `[1, max_n]` | `1` |
| `stream` | Boolean | `false` |
| `stream_options` | Object with only optional boolean `include_usage`; allowed only when `stream` is `true` | `include_usage = false` |
| `max_tokens` | Integer in `[1, max_tokens_limit]` | `None`; exposed as `req.max_tokens: Option<u64>` |
| `max_completion_tokens` | Same as `max_tokens`; supplying both fails validation | `None`; same `req.max_tokens` field |
| `stop` | Non-empty string, or array (at most `max_stop_sequences`) of non-empty strings; each at most `max_stop_bytes`. `[]` is accepted as no stops | `Vec<str>`, empty when omitted |
| `presence_penalty`, `frequency_penalty` | Number in `[-2, 2]`, finite | `0.0` |
| `seed` | Signed 64-bit JSON integer | `Option<i64>`, `None` |
| `user` | Non-empty string, at most `max_user_bytes` bytes, no control characters | `Option<str>`, `None` |

`ChatRequest.token_limit(default)` returns `req.max_tokens` when present, else
`default`. It does not validate `default`; choose a server default within your
configured `max_tokens_limit`.

### Limits

`Limits` defaults can be constructed with `llm_api.Limits {}` or
`llm_api.Limits.default()` and overridden by field:

| Field | Default |
| --- | --- |
| `max_body_bytes` | `1_048_576` (1 MiB) |
| `max_messages` | `128` |
| `max_content_parts` | `32` |
| `max_message_bytes` | `65_536` |
| `max_model_bytes` | `256` |
| `max_stop_sequences` | `4` |
| `max_stop_bytes` | `256` |
| `max_tokens_limit` | `32_768` |
| `max_n` | `4` |
| `max_user_bytes` | `256` |
| `max_json_depth` | `16` |

### Parsed types

```blood
pub enum Role { System, Developer, User, Assistant }
Role.name() -> str
Role.parse(name: str) -> Option<Role>

pub struct Message { role: Role, content: str }
Message.new(role, content)

pub struct ChatRequest {
    model: str,
    messages: Vec<Message>,
    temperature: f64,
    top_p: f64,
    n: u64,
    stream: bool,
    include_usage: bool,
    max_tokens: Option<u64>,
    stop: Vec<str>,
    presence_penalty: f64,
    frequency_penalty: f64,
    seed: Option<i64>,
    user: Option<str>,
}
```

## Error schema

`Error` maps directly to the OpenAI error envelope produced by `err.json()`:

```json
{"error":{"message":"Unknown parameter: tools","type":"invalid_request_error","param":"tools","code":"unknown_parameter"}}
```

```blood
pub struct Error {
    message: str,
    status: u16 = 400,
    kind: str = "invalid_request_error", // serialized as "type"
    code: str = "invalid_request",
    param: Option<str> = .None,
}
Error.json() -> str
```

Parser codes (all status 400 unless noted):

| `code` | Meaning |
| --- | --- |
| `invalid_json` | Empty/whitespace body, malformed JSON, invalid UTF-8, rejected lone surrogate, trailing data, or excessive nesting |
| `invalid_request` | Root JSON value is not an object |
| `missing_required_parameter` | Required `model`, `messages`, `role`, `content`, or content-part `type`/`text` is absent |
| `unknown_parameter` | Unsupported field at any supported object level |
| `duplicate_parameter` | Repeated key at any supported object level |
| `invalid_type` | Wrong JSON type, non-integer for integer fields, or signed 64-bit seed overflow |
| `invalid_value` | Correct JSON type but disallowed value or bound exceeded (including combining both token fields) |
| `request_too_large` | Body exceeds `limits.max_body_bytes` (status 413) |

`param` is a field path such as `messages[0].content[1].text` or `stop[1]`.
Unknown keys longer than 64 bytes are reported as `<key>` rather than echoed.
All messages and param values are JSON-escaped with `std.json` when serialized.

Helper constructors for server plumbing:

- `Error.model_not_found(model)` — 404, `code: "model_not_found"`, param `model`
- `Error.not_found()` — 404, `code: "not_found"`
- `Error.method_not_allowed()` — 405, `code: "method_not_allowed"`
- `Error.unsupported_media_type()` — 415, `code: "unsupported_media_type"`
- `Error.internal(message)` — 500, `type: "server_error"`, `code: "internal_error"`

## Responses

### Non-streaming completion

```blood
let choices: Vec<llm_api.Choice> = []
choices.push(llm_api.Choice.new(0, "Hello!\"", llm_api.FinishReason.Stop))
let completion = llm_api.Completion.new(
    "chatcmpl-1", 1_700_000_000, "local/llama".clone(), choices,
    llm_api.Usage.new(7, 3),
)
let json = completion.json()
```

Produces a `chat.completion` object whose message role is always `assistant`,
with `id`, `object`, `created`, `model`, `choices[].index`,
`choices[].message.{role,content}`, `choices[].finish_reason`, and
`usage.{prompt_tokens,completion_tokens,total_tokens}`. `FinishReason` variants
are `Stop`, `Length`, and `ContentFilter` (wire names `stop`, `length`,
`content_filter`). `Usage.new(prompt, completion)` computes a saturating
`total_tokens`.

### Streaming chunks and SSE

Every chunk is a `chat.completion.chunk`:

- `chunk_json(...) -> str`
  - arguments: `(id, created, model, index, role: Option<Role>, content: Option<str>, finish_reason: Option<FinishReason>)`
  - `delta` includes `role` and/or `content` only when supplied; a finish-only
    chunk has `"delta":{}` and `"finish_reason":"stop"`; absent finish reason is
    JSON `null`.
- `chunk_sse(...) -> str` — the same chunk wrapped as `data: <json>\n\n`.
- `usage_chunk_json(id, created, model, usage)` / `usage_chunk_sse(...)` — a
  final chunk with `"choices":[]` and `"usage":{...}` for clients sending
  `stream_options: {"include_usage": true}`.
- `done_sse() -> str` — exactly `data: [DONE]\n\n`.

Typical simulated stream for one choice:

```text
data: {"id":"chatcmpl-1","object":"chat.completion.chunk","created":1700000000,"model":"local/llama","choices":[{"index":0,"delta":{"role":"assistant"},"finish_reason":null}]}

data: {"id":"chatcmpl-1","object":"chat.completion.chunk","created":1700000000,"model":"local/llama","choices":[{"index":0,"delta":{"content":"Hello"},"finish_reason":null}]}

data: {"id":"chatcmpl-1","object":"chat.completion.chunk","created":1700000000,"model":"local/llama","choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}

data: [DONE]

```

SSE frame boundaries never depend on raw newlines inside generated text:
`content` is JSON-escaped by `std.json`, so `\n`, `\r`, `"`, `\`, control bytes,
and non-ASCII text stay inside one `data:` line.

### Models listing

```blood
let models: Vec<llm_api.Model> = []
models.push(llm_api.Model.new("local/echo", 1_700_000_000, "my-server"))
let json = llm_api.models_json(models)
```

Produces `{"object":"list","data":[{"id":...,"object":"model","created":...,"owned_by":...}]}`
in input order. `Model.json()` serializes a single model object.
`models_json([])` produces an empty list.

## Loopback example server

`example/example.blood` is a working server built with the official `http`
package. It binds `http.listen(8787)` (which listens on `127.0.0.1` only) and
serves through `http.serve_handler`; no TCP framing, HTTP parser, or response
writer is reimplemented here.

- `GET /v1/models` — models listing (`local/echo`)
- `POST /v1/chat/completions` — validates the request with `llm_api`, then
  returns a deterministic toy echo completion or an SSE stream with `[DONE]`.
  `n` choices are supported; `stream_options.include_usage` adds the usage chunk.
  Token counts are illustrative (the example has no tokenizer or model).
- Other paths return a 404 JSON error; wrong methods return 405 JSON errors.

Build and run:

```sh
make example-build
./build/llm-api-example
# llm_api example listening on http://127.0.0.1:8787
```

In another terminal:

```sh
curl -s http://127.0.0.1:8787/v1/models

curl -s http://127.0.0.1:8787/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -d '{"model":"local/echo","messages":[{"role":"user","content":"hello"}],"max_tokens":32}'

curl -sN http://127.0.0.1:8787/v1/chat/completions \
  -H 'Content-Type: application/json' \
  -d '{"model":"local/echo","messages":[{"role":"user","content":"stream me"}],"stream":true,"stream_options":{"include_usage":true}}'

curl -s http://127.0.0.1:8787/v1/chat/completions \
  -d '{"model":"local/echo","messages":[{"role":"user","content":"x"}],"tools":[]}'
```

The example's simulated SSE body is sent as one `text/event-stream` HTTP
response (it is a complete sequence of SSE frames, not a long-lived growing
response). The example performs no outbound requests and is not an inference
server.

## Tests and checks

```sh
make test          # ~/.blood/bin/blood test (19 tests)
make test-release  # ~/.blood/bin/blood test --release (19 tests)
make check         # blood check
make lint          # blood lint llm_api example
make all           # check + lint + dev/release tests + example binary
make clean
```

The suite is data-only and makes no network calls. It covers:

- defaults, full request parsing, text-part flattening, unicode and JSON escape
  round-trips, boundary values, and both token field spellings;
- custom and default limits: inclusive body bound and 413 precedence, message
  count, content parts, message byte cap, model/stop/user/n limits, and JSON
  depth;
- malformed JSON, trailing data, comments/trailing commas rejected by JSON
  parsing, invalid UTF-8 bytes, lone UTF-16 surrogates, and non-object roots;
- duplicate and unknown parameters at root, message, content-part, and
  `stream_options` levels, including long/escaped keys;
- missing fields, wrong types, out-of-range numbers, invalid roles, unsupported
  content parts, mutually exclusive token fields, `stream_options` rules, and
  `stop`/`seed`/`user` validation;
- completion serialization schema, escaping, multiple choices, finish reasons,
  usage totals, and models listing order/escaping/empty list;
- chunk serialization with role/content/finish/usage, null finish reasons, and
  a simulated multi-token SSE stream whose frames are parsed individually,
  concatenated content compared to the escaped source, usage chunk verified,
  and `[DONE]` checked as the last single terminator;
- the error envelope schema, `type`/`code`/`param`/`message` escaping, null
  `param`, and all status helpers.

## Limitations and notes

- Supported generation options are the fields listed above. Tool calling,
  multimodal parts, `logprobs`, `response_format`, `reasoning_effort`, and other
  OpenAI fields are rejected with `unknown_parameter`; extend the parser and
  docs together if you need them.
- `messages` content is flattened to text. The original part boundaries are not
  retained.
- `Error` fields are public and have defaults, so server code can construct
  custom errors; the helper constructors keep status/code/type consistent.
- The example HTTP body limit (`http.Config.max_body`) defaults to 1 MiB, which
  matches the default `llm_api.Limits.max_body_bytes`. If you raise one, raise
  the other too.
- Only the example depends on official `http` (whose own README warns that its
  TLS/crypto pieces are pre-alpha and unaudited). The example uses plain
  loopback HTTP and does not enable TLS or outbound client calls.
