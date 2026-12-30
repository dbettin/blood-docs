---
title: bloody_mcp.preview
description: Preview support for the planned `2027-03-30` protocol revision: unified typed tool results (SEP-3676) and version tags for primitives (SEP-3681). A server answers requests at `2027-03-30` with these drafts and keeps answering `2026-07-28` requests as `bloody_mcp` does. Both SEPs are drafts that may still change; add this package only to opt in. 63 public items.
---

<!-- untrusted -->

Preview support for the planned `2027-03-30` protocol revision: unified typed tool results (SEP-3676) and version tags for primitives (SEP-3681). A server answers requests at `2027-03-30` with these drafts and keeps answering `2026-07-28` requests as `bloody_mcp` does. Both SEPs are drafts that may still change; add this package only to opt in.

<!-- /untrusted -->

```sh
blood pkg add github:dbettin/bloody-mcp --rev 680cad14304242cf0f7d1fac5a85b4777723e123 --path pkg/bloody_mcp/preview --name bloody_mcp.preview
```

## API

Generated with `blood map` and `blood show` from blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="bloody_mcp-preview-Called"><a class="ref-name" href="#bloody_mcp-preview-Called">bloody_mcp.preview.Called</a><a class="ref-of" href="#of-bloody_mcp-preview-Called">2 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/client.blood#L15" target="_blank" rel="noopener" title="bloody_mcp.preview.Called on GitHub">pkg/bloody_mcp/preview/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.preview.Called { value: str, schema: str, is_error: bool, stale: bool }
```

A completed typed tool call.

- `value: str`: The tool's value, as JSON text, checked against its output schema and `schema`. For an execution error, the error message as a JSON string.
- `schema: str`: The `resultSchema` describing `value`.
- `stale: bool`: The server ran the call under an outdated definition: use the result once, and refresh `tools/list` before preparing the next call. Don't repeat this one.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-preview-Called">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-preview-Called-decode" data-of="bloody_mcp.preview.Called"><a class="ref-name" href="#bloody_mcp-preview-Called-decode">bloody_mcp.preview.Called.decode</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/client.blood#L34" target="_blank" rel="noopener" title="bloody_mcp.preview.Called.decode on GitHub">pkg/bloody_mcp/preview/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.Called.decode<T: std.Json>(c: Called) -> T fails { std.json.Bad }
```

Decodes the value as `T`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-Called-text" data-of="bloody_mcp.preview.Called"><a class="ref-name" href="#bloody_mcp-preview-Called-text">bloody_mcp.preview.Called.text</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/client.blood#L29" target="_blank" rel="noopener" title="bloody_mcp.preview.Called.text on GitHub">pkg/bloody_mcp/preview/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.Called.text(c: Called) -> Option<str>
```

The value as text when it is a JSON string, as a host shows it to the model: the decoded
text, not the quoted JSON.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-preview-Options"><a class="ref-name" href="#bloody_mcp-preview-Options">bloody_mcp.preview.Options</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L193" target="_blank" rel="noopener" title="bloody_mcp.preview.Options on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.preview.Options { tags: TagPolicy, require_tags: bool, auto_tags: bool }
```

How a `Revision` server treats version tags.

- `require_tags: bool`: Treat a call without a version tag, to a primitive that has one, as outdated. Reads of resources are never refused for leaving it out.
- `auto_tags: bool`: Give every listed tool without its own tag, and every prompt, resource and template, `definition_tag` of its definition.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-Registry"><a class="ref-name" href="#bloody_mcp-preview-Registry">bloody_mcp.preview.Registry</a><a class="ref-of" href="#of-bloody_mcp-preview-Registry">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/schema.blood#L38" target="_blank" rel="noopener" title="bloody_mcp.preview.Registry on GitHub">pkg/bloody_mcp/preview/schema.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.preview.Registry
```

Schema documents a validation can reference by absolute `$id`, besides the built-in
`urn:mcp:*` ones.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-preview-Registry">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-preview-Registry-from_schemas" data-of="bloody_mcp.preview.Registry"><a class="ref-name" href="#bloody_mcp-preview-Registry-from_schemas">bloody_mcp.preview.Registry.from_schemas</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/schema.blood#L45" target="_blank" rel="noopener" title="bloody_mcp.preview.Registry.from_schemas on GitHub">pkg/bloody_mcp/preview/schema.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.Registry.from_schemas(schemas: Vec<str>) -> Registry fails { SchemaError }
```

A registry of the `$id`s that `schemas` (JSON Schema documents as text) declare at their root
or in their `$defs`. Fails when one is not valid JSON, or two bind one `$id` to different
schemas or shadow a built-in identifier.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-preview-SchemaError"><a class="ref-name" href="#bloody_mcp-preview-SchemaError">bloody_mcp.preview.SchemaError</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/schema.blood#L79" target="_blank" rel="noopener" title="bloody_mcp.preview.SchemaError on GitHub">pkg/bloody_mcp/preview/schema.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.preview.SchemaError { message: str }
```

Why a schema or a value doesn't check out.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-Tool"><a class="ref-name" href="#bloody_mcp-preview-Tool">bloody_mcp.preview.Tool</a><a class="ref-of" href="#of-bloody_mcp-preview-Tool">5 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L42" target="_blank" rel="noopener" title="bloody_mcp.preview.Tool on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.preview.Tool { name: str, title: std.Option<str>, description: std.Option<str>, input_schema: str, output_schema: str, annotations: std.Option<bloody_mcp.Tool.Annotations>, version_tag: std.Option<str>, meta: str }
```

A tool at `2027-03-30`: like `bloody_mcp.Tool`, with a required `outputSchema` and an optional
`versionTag`.

- `input_schema: str`: JSON Schema for the arguments; its root must have `"type": "object"`.
- `output_schema: str`: JSON Schema of every value the tool returns on success: `{}` for dynamic data, `{"type":"null"}` for a tool run only for its side effects.
- `version_tag: std.Option<str>`: Changes whenever the definition does. `Revision` fills in `definition_tag` when this is unset and `Options.auto_tags` is on.
- `meta: str`: A JSON object of tool metadata; empty means absent.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-preview-Tool">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-preview-Tool-legacy" data-of="bloody_mcp.preview.Tool"><a class="ref-name" href="#bloody_mcp-preview-Tool-legacy">bloody_mcp.preview.Tool.legacy</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L90" target="_blank" rel="noopener" title="bloody_mcp.preview.Tool.legacy on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.Tool.legacy(t: Tool) -> bloody_mcp.Tool
```

The tool as 2026-07-28 lists it: no version tag, and its output schema only when the root
is an object schema, as that revision requires.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-Tool-new" data-of="bloody_mcp.preview.Tool"><a class="ref-name" href="#bloody_mcp-preview-Tool-new">bloody_mcp.preview.Tool.new</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L68" target="_blank" rel="noopener" title="bloody_mcp.preview.Tool.new on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.Tool.new(name: str, description: str, input_schema: str, output_schema: str) -> Tool
```

A tool named `name` described by `description`, taking arguments matching `input_schema`
and returning values matching `output_schema`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-Tool-returning" data-of="bloody_mcp.preview.Tool"><a class="ref-name" href="#bloody_mcp-preview-Tool-returning">bloody_mcp.preview.Tool.returning</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L73" target="_blank" rel="noopener" title="bloody_mcp.preview.Tool.returning on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.Tool.returning<R: std.JsonSchema>(name: str, description: str, input_schema: str) -> Tool
```

A tool whose output schema is the JSON Schema of `R`, derived with `@derive(std.JsonSchema)`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-Tool-tagged" data-of="bloody_mcp.preview.Tool"><a class="ref-name" href="#bloody_mcp-preview-Tool-tagged">bloody_mcp.preview.Tool.tagged</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L83" target="_blank" rel="noopener" title="bloody_mcp.preview.Tool.tagged on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.Tool.tagged(move t: Tool) -> Tool
```

The tool with its version tag set to `definition_tag` of its definition.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-Tool-with_version_tag" data-of="bloody_mcp.preview.Tool"><a class="ref-name" href="#bloody_mcp-preview-Tool-with_version_tag">bloody_mcp.preview.Tool.with_version_tag</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L78" target="_blank" rel="noopener" title="bloody_mcp.preview.Tool.with_version_tag on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.Tool.with_version_tag(move t: Tool, tag: str) -> Tool
```

The tool with version tag `tag`.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-preview-Tool-Page"><a class="ref-name" href="#bloody_mcp-preview-Tool-Page">bloody_mcp.preview.Tool.Page</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L105" target="_blank" rel="noopener" title="bloody_mcp.preview.Tool.Page on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.preview.Tool.Page { tools: std.Vec<bloody_mcp.preview.Tool>, next_cursor: std.Option<str>, ttl_ms: u64, cache_scope: bloody_mcp.CacheScope }
```

The result of `tools/list` at `2027-03-30`.



<!-- /untrusted -->


## Enums

<div class="ref-item" id="bloody_mcp-preview-TagPolicy"><a class="ref-name" href="#bloody_mcp-preview-TagPolicy">bloody_mcp.preview.TagPolicy</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L181" target="_blank" rel="noopener" title="bloody_mcp.preview.TagPolicy on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.preview.TagPolicy { Ignore, Stale, Enforce }
```

What a server does with the version tag a request was prepared with (SEP-3681).

- `Ignore`: Never check version tags.
- `Stale`: Run a call prepared with an outdated definition, marking its result stale.
- `Enforce`: Refuse a call prepared with an outdated definition with `-32030`, unless `Tools.compatible` accepts it, which marks the result stale.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-TagVerdict"><a class="ref-name" href="#bloody_mcp-preview-TagVerdict">bloody_mcp.preview.TagVerdict</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L384" target="_blank" rel="noopener" title="bloody_mcp.preview.TagVerdict on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.preview.TagVerdict { Current, Stale, Reject }
```

What checking a request's version tag decided.

- `Current`: Run it as usual.
- `Stale`: Run it and mark the result stale.
- `Reject`: Refuse it with `-32030` before it runs.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-Tool-Result"><a class="ref-name" href="#bloody_mcp-preview-Tool-Result">bloody_mcp.preview.Tool.Result</a><a class="ref-of" href="#of-bloody_mcp-preview-Tool-Result">5 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L115" target="_blank" rel="noopener" title="bloody_mcp.preview.Tool.Result on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.preview.Tool.Result { Value { value: str, schema: str }, Error { message: str } }
```

What one tool call returns: one JSON value on success, or an error message the model sees.

- `Value { value: str, schema: str }`: `value` (JSON text) matches the tool's output schema and `schema`, which describes this value; an empty `schema` repeats the output schema.
- `Error { message: str }`: The tool failed, such as on arguments it rejects or a business rule.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-preview-Tool-Result">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-preview-Tool-Result-error" data-of="bloody_mcp.preview.Tool.Result"><a class="ref-name" href="#bloody_mcp-preview-Tool-Result-error">bloody_mcp.preview.Tool.Result.error</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L139" target="_blank" rel="noopener" title="bloody_mcp.preview.Tool.Result.error on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.Tool.Result.error(message: str) -> Tool.Result
```

A failed result explaining the failure to the model.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-Tool-Result-json" data-of="bloody_mcp.preview.Tool.Result"><a class="ref-name" href="#bloody_mcp-preview-Tool-Result-json">bloody_mcp.preview.Tool.Result.json</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L129" target="_blank" rel="noopener" title="bloody_mcp.preview.Tool.Result.json on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.Tool.Result.json<T: std.Json>(value: T) -> Tool.Result
```

A successful result holding `value` encoded as JSON.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-Tool-Result-text" data-of="bloody_mcp.preview.Tool.Result"><a class="ref-name" href="#bloody_mcp-preview-Tool-Result-text">bloody_mcp.preview.Tool.Result.text</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L134" target="_blank" rel="noopener" title="bloody_mcp.preview.Tool.Result.text on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.Tool.Result.text(text: str) -> Tool.Result
```

A successful result holding the string `text`, which a host shows the model as it is.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-Tool-Result-value" data-of="bloody_mcp.preview.Tool.Result"><a class="ref-name" href="#bloody_mcp-preview-Tool-Result-value">bloody_mcp.preview.Tool.Result.value</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L124" target="_blank" rel="noopener" title="bloody_mcp.preview.Tool.Result.value on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.Tool.Result.value(json: str) -> Tool.Result
```

A successful result holding `json`, one JSON value as text.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-Tool-Result-with_schema" data-of="bloody_mcp.preview.Tool.Result"><a class="ref-name" href="#bloody_mcp-preview-Tool-Result-with_schema">bloody_mcp.preview.Tool.Result.with_schema</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L145" target="_blank" rel="noopener" title="bloody_mcp.preview.Tool.Result.with_schema on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.Tool.Result.with_schema(move r: Tool.Result, schema: str) -> Tool.Result
```

The result, describing its value with `schema` (JSON text), such as the columns of a query
that returned no rows, or the one branch of a union that matched.



<!-- /untrusted -->

</div>


## Services

<div class="ref-item" id="bloody_mcp-preview-Tools"><a class="ref-name" href="#bloody_mcp-preview-Tools">bloody_mcp.preview.Tools</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L153" target="_blank" rel="noopener" title="bloody_mcp.preview.Tools on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub shareable service bloody_mcp.preview.Tools
```

The tools of a `Revision` server, written once for both revisions.



<!-- /untrusted -->


## Layers

<div class="ref-item" id="bloody_mcp-preview-Revision"><a class="ref-name" href="#bloody_mcp-preview-Revision">bloody_mcp.preview.Revision</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L206" target="_blank" rel="noopener" title="bloody_mcp.preview.Revision on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.preview.Revision(options: Options): bloody_mcp.Handler needs { bloody_mcp.Handler, Tools }
```

Serves the `2027-03-30` revision next to `2026-07-28`, above the `bloody_mcp.Handler` below. Tools
come from `Tools` for both revisions; everything else comes from the handler below, with
version tags added at `2027-03-30`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-VersionTags"><a class="ref-name" href="#bloody_mcp-preview-VersionTags">bloody_mcp.preview.VersionTags</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/http.blood#L36" target="_blank" rel="noopener" title="bloody_mcp.preview.VersionTags on GitHub">pkg/bloody_mcp/preview/http.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.preview.VersionTags(path: str): http.Exchange needs { http.Exchange }
```

Checks `Mcp-Version-Tag` on `POST`s to the MCP endpoint at `path` (`/mcp` by default), and
answers version tag refusals with `409`, above the `http.Exchange` below.



<!-- /untrusted -->


## Functions

<div class="ref-item" id="bloody_mcp-preview-call_meta"><a class="ref-name" href="#bloody_mcp-preview-call_meta">bloody_mcp.preview.call_meta</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/client.blood#L96" target="_blank" rel="noopener" title="bloody_mcp.preview.call_meta on GitHub">pkg/bloody_mcp/preview/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.call_meta(tool: Tool) -> str
```

The `_meta` members a call prepared from `tool` sends: its version tag, if it has one.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-call_tool"><a class="ref-name" href="#bloody_mcp-preview-call_tool">bloody_mcp.preview.call_tool</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/client.blood#L130" target="_blank" rel="noopener" title="bloody_mcp.preview.call_tool on GitHub">pkg/bloody_mcp/preview/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.call_tool<T: ?Discard + bloody_mcp.Transport>(mut c: bloody_mcp.Client<T>, tool: Tool, arguments: str = "") -> Called needs { bloody_mcp.ClientHandler } fails { jsonrpc.Error, std.sys.IoError }
```

`tools/call` at `2027-03-30` over `c`: calls the pinned `tool` with `arguments` (a JSON
object as text, `""` for none), sending its version tag, and checks the result. Fails with
`-32030` (`is_version_tag_mismatch`) when the server refused the outdated definition.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-call_tool_http"><a class="ref-name" href="#bloody_mcp-preview-call_tool_http">bloody_mcp.preview.call_tool_http</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/client.blood#L144" target="_blank" rel="noopener" title="bloody_mcp.preview.call_tool_http on GitHub">pkg/bloody_mcp/preview/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.call_tool_http(mut c: bloody_mcp.http.Client, tool: Tool, arguments: str = "") -> Called needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

`tools/call` at `2027-03-30` over Streamable HTTP: like `call_tool`, also sending the tag
in `Mcp-Version-Tag` and the tool's `x-mcp-header` arguments in `Mcp-Param-*` headers.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-canonical_json"><a class="ref-name" href="#bloody_mcp-preview-canonical_json">bloody_mcp.preview.canonical_json</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/schema.blood#L436" target="_blank" rel="noopener" title="bloody_mcp.preview.canonical_json on GitHub">pkg/bloody_mcp/preview/schema.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.canonical_json(v: std.json.Value) -> str
```

`v` as canonical JSON (RFC 8785 style): object members sorted by key, no whitespace. Numbers
keep their written form. Version tags hash this so key order and spacing don't change them.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-check_result"><a class="ref-name" href="#bloody_mcp-preview-check_result">bloody_mcp.preview.check_result</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/client.blood#L71" target="_blank" rel="noopener" title="bloody_mcp.preview.check_result on GitHub">pkg/bloody_mcp/preview/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.check_result(tool: Tool, raw: str) -> Called fails { jsonrpc.Error }
```

Checks `raw`, the JSON text of a `tools/call` result at `2027-03-30`, against the pinned
`tool`: it must carry `result` and `resultSchema` and no `content` or `structuredContent`; an
error must be a string with the string schema; and a value must match both the tool's
output schema and its own result schema.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-check_tools"><a class="ref-name" href="#bloody_mcp-preview-check_tools">bloody_mcp.preview.check_tools</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/client.blood#L112" target="_blank" rel="noopener" title="bloody_mcp.preview.check_tools on GitHub">pkg/bloody_mcp/preview/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.check_tools(page: Tool.Page) fails { jsonrpc.Error }
```

Checks a `tools/list` page from a `2027-03-30` server: every tool needs an object
`outputSchema` and an object `inputSchema`, and a version tag, when it has one, of the
allowed form.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-definition_tag"><a class="ref-name" href="#bloody_mcp-preview-definition_tag">bloody_mcp.preview.definition_tag</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L329" target="_blank" rel="noopener" title="bloody_mcp.preview.definition_tag on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.definition_tag(json: str) -> str
```

A version tag for the definition `json` (JSON text): `sha256:` and the unpadded base64url
SHA-256 of its canonical form, so replicas agree on it whatever the member order.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-is_schema_object"><a class="ref-name" href="#bloody_mcp-preview-is_schema_object">bloody_mcp.preview.is_schema_object</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/schema.blood#L90" target="_blank" rel="noopener" title="bloody_mcp.preview.is_schema_object on GitHub">pkg/bloody_mcp/preview/schema.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.is_schema_object(schema: str) -> bool
```

Whether `schema` (JSON text) is a JSON object, as every root `outputSchema`,
`resultSchema` and `inputSchema` must be.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-is_version_tag"><a class="ref-name" href="#bloody_mcp-preview-is_version_tag">bloody_mcp.preview.is_version_tag</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L356" target="_blank" rel="noopener" title="bloody_mcp.preview.is_version_tag on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.is_version_tag(tag: str) -> bool
```

Whether `tag` has the form SEP-3681 allows: 1 to 256 of `A-Z a-z 0-9 . _ ~ : + / = -`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-is_version_tag_mismatch"><a class="ref-name" href="#bloody_mcp-preview-is_version_tag_mismatch">bloody_mcp.preview.is_version_tag_mismatch</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/client.blood#L40" target="_blank" rel="noopener" title="bloody_mcp.preview.is_version_tag_mismatch on GitHub">pkg/bloody_mcp/preview/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.is_version_tag_mismatch(e: jsonrpc.Error) -> bool
```

Whether `e` is a `-32030` refusal: the call didn't run because its definition changed.
Refresh `tools/list` and prepare the call again before retrying.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-json_equal"><a class="ref-name" href="#bloody_mcp-preview-json_equal">bloody_mcp.preview.json_equal</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/schema.blood#L407" target="_blank" rel="noopener" title="bloody_mcp.preview.json_equal on GitHub">pkg/bloody_mcp/preview/schema.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.json_equal(a: std.json.Value, b: std.json.Value) -> bool
```

Whether `a` and `b` are equal JSON values: numbers by value, objects regardless of member
order.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-list_tools"><a class="ref-name" href="#bloody_mcp-preview-list_tools">bloody_mcp.preview.list_tools</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/client.blood#L121" target="_blank" rel="noopener" title="bloody_mcp.preview.list_tools on GitHub">pkg/bloody_mcp/preview/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.list_tools<T: ?Discard + bloody_mcp.Transport>(mut c: bloody_mcp.Client<T>, cursor: Option<str> = .None) -> Tool.Page needs { bloody_mcp.ClientHandler } fails { jsonrpc.Error, std.sys.IoError }
```

`tools/list` at `2027-03-30` over `c`: one page of tools, starting at `cursor`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-list_tools_http"><a class="ref-name" href="#bloody_mcp-preview-list_tools_http">bloody_mcp.preview.list_tools_http</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/client.blood#L136" target="_blank" rel="noopener" title="bloody_mcp.preview.list_tools_http on GitHub">pkg/bloody_mcp/preview/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.list_tools_http(mut c: bloody_mcp.http.Client, cursor: Option<str> = .None) -> Tool.Page needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

`tools/list` at `2027-03-30` over Streamable HTTP.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-parse_schema"><a class="ref-name" href="#bloody_mcp-preview-parse_schema">bloody_mcp.preview.parse_schema</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/schema.blood#L84" target="_blank" rel="noopener" title="bloody_mcp.preview.parse_schema on GitHub">pkg/bloody_mcp/preview/schema.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.parse_schema(text: str) -> std.json.Value fails { SchemaError }
```

`text` parsed as a schema: a JSON object (or `true`/`false` when nested).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-pinned_tag"><a class="ref-name" href="#bloody_mcp-preview-pinned_tag">bloody_mcp.preview.pinned_tag</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L369" target="_blank" rel="noopener" title="bloody_mcp.preview.pinned_tag on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.pinned_tag(params: str) -> Option<str> fails { jsonrpc.RpcError }
```

The version tag in `params._meta`: `.None` when there is none, failing with Invalid params
when it isn't a well-formed tag.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-prompt_tag"><a class="ref-name" href="#bloody_mcp-preview-prompt_tag">bloody_mcp.preview.prompt_tag</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L338" target="_blank" rel="noopener" title="bloody_mcp.preview.prompt_tag on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.prompt_tag(p: bloody_mcp.Prompt) -> str
```

The version tag of a prompt: its whole definition.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-resource_tag"><a class="ref-name" href="#bloody_mcp-preview-resource_tag">bloody_mcp.preview.resource_tag</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L344" target="_blank" rel="noopener" title="bloody_mcp.preview.resource_tag on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.resource_tag(r: bloody_mcp.Resource) -> str
```

The version tag of a resource: its definition without `size` and `annotations.lastModified`,
which change with its contents.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-supported_versions"><a class="ref-name" href="#bloody_mcp-preview-supported_versions">bloody_mcp.preview.supported_versions</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L30" target="_blank" rel="noopener" title="bloody_mcp.preview.supported_versions on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.supported_versions() -> Vec<str>
```

The protocol versions a `Revision` server accepts, newest first.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-tag_verdict"><a class="ref-name" href="#bloody_mcp-preview-tag_verdict">bloody_mcp.preview.tag_verdict</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L396" target="_blank" rel="noopener" title="bloody_mcp.preview.tag_verdict on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.tag_verdict(options: Options, method: str, params: str, mut ctx: bloody_mcp.Context) -> TagVerdict needs { bloody_mcp.Handler, Tools } fails { jsonrpc.RpcError }
```

Checks the version tag of a `tools/call`, `prompts/get` or `resources/read` against the
definition the server would use now, before any lookup or argument error. Other methods,
which carry no tag, pass.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-template_matches"><a class="ref-name" href="#bloody_mcp-preview-template_matches">bloody_mcp.preview.template_matches</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L489" target="_blank" rel="noopener" title="bloody_mcp.preview.template_matches on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.template_matches(template: str, uri: str) -> bool
```

Whether `uri` is one of the URIs the RFC 6570 `template` expands to. A `{name}` expression
matches one or more characters other than `/`; `{+name}` and `{#name}` match any.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-template_tag"><a class="ref-name" href="#bloody_mcp-preview-template_tag">bloody_mcp.preview.template_tag</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L350" target="_blank" rel="noopener" title="bloody_mcp.preview.template_tag on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.template_tag(t: bloody_mcp.Resource.Template) -> str
```

The version tag of a resource template: its definition without `annotations.lastModified`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-validate"><a class="ref-name" href="#bloody_mcp-preview-validate">bloody_mcp.preview.validate</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/schema.blood#L96" target="_blank" rel="noopener" title="bloody_mcp.preview.validate on GitHub">pkg/bloody_mcp/preview/schema.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.validate(value: str, schema: str, registry: Registry) fails { SchemaError }
```

Checks `value` (JSON text) against `schema` (JSON text), resolving absolute references
through `registry`. Fails with the first rule the value breaks, naming where.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-version_tag_header_mismatch"><a class="ref-name" href="#bloody_mcp-preview-version_tag_header_mismatch">bloody_mcp.preview.version_tag_header_mismatch</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/http.blood#L14" target="_blank" rel="noopener" title="bloody_mcp.preview.version_tag_header_mismatch on GitHub">pkg/bloody_mcp/preview/http.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.version_tag_header_mismatch(body: [u8], header: Option<str>) -> Option<str>
```

Why the `Mcp-Version-Tag` header `header` doesn't match the request body `body`, or `.None`
when it does or the request isn't at `2027-03-30`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-version_tag_mismatch"><a class="ref-name" href="#bloody_mcp-preview-version_tag_mismatch">bloody_mcp.preview.version_tag_mismatch</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L378" target="_blank" rel="noopener" title="bloody_mcp.preview.version_tag_mismatch on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.preview.version_tag_mismatch() -> jsonrpc.RpcError
```

The error for a call the server can't run under the definition it was prepared with.



<!-- /untrusted -->


## Constants

<div class="ref-item" id="bloody_mcp-preview-AUDIO_SCHEMA"><a class="ref-name" href="#bloody_mcp-preview-AUDIO_SCHEMA">bloody_mcp.preview.AUDIO_SCHEMA</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/schema.blood#L24" target="_blank" rel="noopener" title="bloody_mcp.preview.AUDIO_SCHEMA on GitHub">pkg/bloody_mcp/preview/schema.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.preview.AUDIO_SCHEMA: str
```

The JSON Schema of an MCP audio content block (`urn:mcp:audio`).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-CONTENT_BLOCK_SCHEMA"><a class="ref-name" href="#bloody_mcp-preview-CONTENT_BLOCK_SCHEMA">bloody_mcp.preview.CONTENT_BLOCK_SCHEMA</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/schema.blood#L31" target="_blank" rel="noopener" title="bloody_mcp.preview.CONTENT_BLOCK_SCHEMA on GitHub">pkg/bloody_mcp/preview/schema.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.preview.CONTENT_BLOCK_SCHEMA: str
```

The JSON Schema of one block of mixed content (`urn:mcp:content-block`): a plain string, a
legacy text block, or one of the four media blocks.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-CONTENT_LIST_SCHEMA"><a class="ref-name" href="#bloody_mcp-preview-CONTENT_LIST_SCHEMA">bloody_mcp.preview.CONTENT_LIST_SCHEMA</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/schema.blood#L34" target="_blank" rel="noopener" title="bloody_mcp.preview.CONTENT_LIST_SCHEMA on GitHub">pkg/bloody_mcp/preview/schema.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.preview.CONTENT_LIST_SCHEMA: str
```

The schema of a list of mixed content blocks, for a tool whose result mixes text and media.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-EMBEDDED_RESOURCE_SCHEMA"><a class="ref-name" href="#bloody_mcp-preview-EMBEDDED_RESOURCE_SCHEMA">bloody_mcp.preview.EMBEDDED_RESOURCE_SCHEMA</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/schema.blood#L28" target="_blank" rel="noopener" title="bloody_mcp.preview.EMBEDDED_RESOURCE_SCHEMA on GitHub">pkg/bloody_mcp/preview/schema.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.preview.EMBEDDED_RESOURCE_SCHEMA: str
```

The JSON Schema of an MCP embedded resource (`urn:mcp:embedded-resource`).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-ERR_VERSION_TAG_MISMATCH"><a class="ref-name" href="#bloody_mcp-preview-ERR_VERSION_TAG_MISMATCH">bloody_mcp.preview.ERR_VERSION_TAG_MISMATCH</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L25" target="_blank" rel="noopener" title="bloody_mcp.preview.ERR_VERSION_TAG_MISMATCH on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.preview.ERR_VERSION_TAG_MISMATCH: i32
```

The server can't honor the version tag the request was prepared with (provisional code).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-IMAGE_SCHEMA"><a class="ref-name" href="#bloody_mcp-preview-IMAGE_SCHEMA">bloody_mcp.preview.IMAGE_SCHEMA</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/schema.blood#L22" target="_blank" rel="noopener" title="bloody_mcp.preview.IMAGE_SCHEMA on GitHub">pkg/bloody_mcp/preview/schema.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.preview.IMAGE_SCHEMA: str
```

The JSON Schema of an MCP image content block (`urn:mcp:image`).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-MAX_SCHEMA_DEPTH"><a class="ref-name" href="#bloody_mcp-preview-MAX_SCHEMA_DEPTH">bloody_mcp.preview.MAX_SCHEMA_DEPTH</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/schema.blood#L17" target="_blank" rel="noopener" title="bloody_mcp.preview.MAX_SCHEMA_DEPTH on GitHub">pkg/bloody_mcp/preview/schema.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.preview.MAX_SCHEMA_DEPTH: u64
```

The deepest a value or schema may nest.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-MAX_SCHEMA_STEPS"><a class="ref-name" href="#bloody_mcp-preview-MAX_SCHEMA_STEPS">bloody_mcp.preview.MAX_SCHEMA_STEPS</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/schema.blood#L19" target="_blank" rel="noopener" title="bloody_mcp.preview.MAX_SCHEMA_STEPS on GitHub">pkg/bloody_mcp/preview/schema.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.preview.MAX_SCHEMA_STEPS: u64
```

The most schema checks one validation may take.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-META_STALE"><a class="ref-name" href="#bloody_mcp-preview-META_STALE">bloody_mcp.preview.META_STALE</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L23" target="_blank" rel="noopener" title="bloody_mcp.preview.META_STALE on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.preview.META_STALE: str
```

Result `_meta` key marking a result produced under an outdated definition (SEP-3681).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-META_VERSION_TAG"><a class="ref-name" href="#bloody_mcp-preview-META_VERSION_TAG">bloody_mcp.preview.META_VERSION_TAG</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L21" target="_blank" rel="noopener" title="bloody_mcp.preview.META_VERSION_TAG on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.preview.META_VERSION_TAG: str
```

`_meta` key carrying the version tag a request was prepared with (SEP-3681).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-PROTOCOL_VERSION"><a class="ref-name" href="#bloody_mcp-preview-PROTOCOL_VERSION">bloody_mcp.preview.PROTOCOL_VERSION</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L19" target="_blank" rel="noopener" title="bloody_mcp.preview.PROTOCOL_VERSION on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.preview.PROTOCOL_VERSION: str
```

The revision these drafts target.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-RESOURCE_LINK_SCHEMA"><a class="ref-name" href="#bloody_mcp-preview-RESOURCE_LINK_SCHEMA">bloody_mcp.preview.RESOURCE_LINK_SCHEMA</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/schema.blood#L26" target="_blank" rel="noopener" title="bloody_mcp.preview.RESOURCE_LINK_SCHEMA on GitHub">pkg/bloody_mcp/preview/schema.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.preview.RESOURCE_LINK_SCHEMA: str
```

The JSON Schema of an MCP resource link (`urn:mcp:resource-link`).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-STRING_SCHEMA"><a class="ref-name" href="#bloody_mcp-preview-STRING_SCHEMA">bloody_mcp.preview.STRING_SCHEMA</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood#L27" target="_blank" rel="noopener" title="bloody_mcp.preview.STRING_SCHEMA on GitHub">pkg/bloody_mcp/preview/revision.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.preview.STRING_SCHEMA: str
```

The `resultSchema` of every execution error.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-preview-VERSION_TAG_HEADER"><a class="ref-name" href="#bloody_mcp-preview-VERSION_TAG_HEADER">bloody_mcp.preview.VERSION_TAG_HEADER</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/http.blood#L10" target="_blank" rel="noopener" title="bloody_mcp.preview.VERSION_TAG_HEADER on GitHub">pkg/bloody_mcp/preview/http.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.preview.VERSION_TAG_HEADER: str
```

The header that mirrors a request's version tag.



<!-- /untrusted -->


## Trait implementations

<p class="ref-impls"><code id="bloody_mcp-preview-Eq_for_Called">Eq for bloody_mcp.preview.Called</code> <code id="bloody_mcp-preview-Eq_for_SchemaError">Eq for bloody_mcp.preview.SchemaError</code> <code id="bloody_mcp-preview-Eq_for_TagPolicy">Eq for bloody_mcp.preview.TagPolicy</code> <code id="bloody_mcp-preview-Eq_for_TagVerdict">Eq for bloody_mcp.preview.TagVerdict</code> <code id="bloody_mcp-preview-Eq_for_Tool">Eq for bloody_mcp.preview.Tool</code> <code id="bloody_mcp-preview-Json_for_Tool">std.Json for bloody_mcp.preview.Tool</code> <code id="bloody_mcp-preview-Json_for_Wire">std.Json for bloody_mcp.preview.Wire</code> <code id="bloody_mcp-preview-Show_for_Called">Show for bloody_mcp.preview.Called</code> <code id="bloody_mcp-preview-Show_for_SchemaError">Show for bloody_mcp.preview.SchemaError</code> <code id="bloody_mcp-preview-Show_for_TagPolicy">Show for bloody_mcp.preview.TagPolicy</code> <code id="bloody_mcp-preview-Show_for_TagVerdict">Show for bloody_mcp.preview.TagVerdict</code> <code id="bloody_mcp-preview-Show_for_Tool">Show for bloody_mcp.preview.Tool</code> <code id="bloody_mcp-preview-Tool-Eq_for_Page">Eq for bloody_mcp.preview.Tool.Page</code> <code id="bloody_mcp-preview-Tool-Eq_for_Result">Eq for bloody_mcp.preview.Tool.Result</code> <code id="bloody_mcp-preview-Tool-Json_for_Page">std.Json for bloody_mcp.preview.Tool.Page</code> <code id="bloody_mcp-preview-Tool-Show_for_Page">Show for bloody_mcp.preview.Tool.Page</code> <code id="bloody_mcp-preview-Tool-Show_for_Result">Show for bloody_mcp.preview.Tool.Result</code></p>


## Files

| File | Items |
|---|---|
| [pkg/bloody_mcp/preview/client.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/client.blood) | 11 |
| [pkg/bloody_mcp/preview/http.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/http.blood) | 3 |
| [pkg/bloody_mcp/preview/revision.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/revision.blood) | 33 |
| [pkg/bloody_mcp/preview/schema.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/preview/schema.blood) | 16 |
