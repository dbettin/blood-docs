---
title: bloody_mcp
description: The Model Context Protocol (2026-07-28) for servers and clients: the types, request handling and client that every transport shares. 178 public items.
---

<!-- untrusted -->

The Model Context Protocol (2026-07-28) for servers and clients: the types, request handling and client that every transport shares.

<!-- /untrusted -->

```sh
blood pkg add github:dbettin/bloody-mcp --rev 13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f --path pkg/bloody_mcp --name bloody_mcp
```

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="bloody_mcp-Args"><a class="ref-name" href="#bloody_mcp-Args">bloody_mcp.Args</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/args.blood#L17" target="_blank" rel="noopener" title="bloody_mcp.Args on GitHub">pkg/bloody_mcp/args.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub trait bloody_mcp.Args
```

A type with a JSON Schema, derived with `@derive(std.Json, bloody_mcp.Args)` on a struct or a
fieldless enum.

A struct is an object with one property per field, named as the field is (so leave out
`@std.Json(rename..)`). Fields are required unless they are `Option` or have a default; a
field's doc comment is its `description` and a literal default its `default`. `str` is a
string, `bool` a boolean, signed integers integers, unsigned ones integers from 0, `f32` and
`f64` numbers, `Vec<T>` an array, `std.json.Value` any value, and a field whose type derives
`bloody_mcp.Args` that type's schema. A fieldless enum is a string, one of its variant names.
`ArgsAttrs` lists what `@bloody_mcp.Args(..)` may set on a field.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Transport"><a class="ref-name" href="#bloody_mcp-Transport">bloody_mcp.Transport</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L11" target="_blank" rel="noopener" title="bloody_mcp.Transport on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub trait bloody_mcp.Transport
```

A channel that carries one JSON-RPC message at a time in each direction.



<!-- /untrusted -->


## Structs

<div class="ref-item" id="bloody_mcp-Annotations"><a class="ref-name" href="#bloody_mcp-Annotations">bloody_mcp.Annotations</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L161" target="_blank" rel="noopener" title="bloody_mcp.Annotations on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.Annotations { audience: std.Vec<Role>, priority: std.Option<f64>, last_modified: std.Option<str> }
```

Hints about how a client should use a piece of content.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ArgsAttrs"><a class="ref-name" href="#bloody_mcp-ArgsAttrs">bloody_mcp.ArgsAttrs</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/args.blood#L51" target="_blank" rel="noopener" title="bloody_mcp.ArgsAttrs on GitHub">pkg/bloody_mcp/args.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ArgsAttrs { description: str, minimum: i64, maximum: i64, header: str }
```

What `@bloody_mcp.Args(..)` may set on a field.

- `description`: the property's `description`, in place of the field's doc comment.
- `minimum`, `maximum`: inclusive integer bounds on a number.
- `header`: the `x-mcp-header` name that mirrors the argument into an `Mcp-Param-{Name}`
  header over Streamable HTTP; for a string, integer or boolean field.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-AuthInfo"><a class="ref-name" href="#bloody_mcp-AuthInfo">bloody_mcp.AuthInfo</a><a class="ref-of" href="#of-bloody_mcp-AuthInfo">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L49" target="_blank" rel="noopener" title="bloody_mcp.AuthInfo on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.AuthInfo { token: str, client_id: str, subject: str, scopes: std.Vec<str>, expires_at: i64, resource: std.Option<str> }
```

A verified access token, for a request that came with one. Showing it leaves out the token.

- `subject: str`: Who the token was issued to, such as its `sub` claim.
- `expires_at: i64`: When the token expires, in seconds since 1970.
- `resource: std.Option<str>`: The resource the token was issued for, such as `https://api.example.com/mcp`.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-AuthInfo">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-AuthInfo-owner" data-of="bloody_mcp.AuthInfo"><a class="ref-name" href="#bloody_mcp-AuthInfo-owner">bloody_mcp.AuthInfo.owner</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L69" target="_blank" rel="noopener" title="bloody_mcp.AuthInfo.owner on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.AuthInfo.owner(a: AuthInfo) -> str
```

Who owns what a request creates, such as a task: the client and subject when the token
names a subject, and otherwise the token itself, so another token can't reach it.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-Caller"><a class="ref-name" href="#bloody_mcp-Caller">bloody_mcp.Caller</a><a class="ref-of" href="#of-bloody_mcp-Caller">6 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L21" target="_blank" rel="noopener" title="bloody_mcp.Caller on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.Caller
```

The transport-free half of a client: it numbers requests, adds the 2026-07-28 `_meta`, and
reads the messages that answer them. `Client` and `bloody_mcp.http.Client` drive one each.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-Caller">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-Caller-new" data-of="bloody_mcp.Caller"><a class="ref-name" href="#bloody_mcp-Caller-new">bloody_mcp.Caller.new</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L29" target="_blank" rel="noopener" title="bloody_mcp.Caller.new on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Caller.new(move info: Implementation) -> Caller
```

A caller that identifies itself as `info`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Caller-receive" data-of="bloody_mcp.Caller"><a class="ref-name" href="#bloody_mcp-Caller-receive">bloody_mcp.Caller.receive</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L80" target="_blank" rel="noopener" title="bloody_mcp.Caller.receive on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Caller.receive<R: std.Json>(mut c: Caller, out: Outgoing, message: str) -> Received<R> fails { jsonrpc.Error }
```

Reads one message from the server against the request `out`. Fails with the server's error
when the message is the error response to `out`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Caller-retry" data-of="bloody_mcp.Caller"><a class="ref-name" href="#bloody_mcp-Caller-retry">bloody_mcp.Caller.retry</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L208" target="_blank" rel="noopener" title="bloody_mcp.Caller.retry on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Caller.retry(c: Caller, params: str, needed: InputRequired) -> str needs { ClientHandler } fails { jsonrpc.Error }
```

`params` for retrying a request after the server asked for `needed`: the answers from
`ClientHandler` as `inputResponses`, and the server's state echoed back.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Caller-server_info" data-of="bloody_mcp.Caller"><a class="ref-name" href="#bloody_mcp-Caller-server_info">bloody_mcp.Caller.server_info</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L40" target="_blank" rel="noopener" title="bloody_mcp.Caller.server_info on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Caller.server_info(c: Caller) -> Option<Implementation>
```

The server's identity from the `_meta` of its latest result, once it has answered.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Caller-start" data-of="bloody_mcp.Caller"><a class="ref-name" href="#bloody_mcp-Caller-start">bloody_mcp.Caller.start</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L70" target="_blank" rel="noopener" title="bloody_mcp.Caller.start on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Caller.start(mut c: Caller, method: str, params: str, progress: bool = false) -> Outgoing fails { jsonrpc.Error }
```

Starts `method` with `params` (a JSON object as text). With `progress`, the request asks for
`notifications/progress`, using its id as the progress token.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Caller-with_capabilities" data-of="bloody_mcp.Caller"><a class="ref-name" href="#bloody_mcp-Caller-with_capabilities">bloody_mcp.Caller.with_capabilities</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L35" target="_blank" rel="noopener" title="bloody_mcp.Caller.with_capabilities on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Caller.with_capabilities(move c: Caller, capabilities: str) -> Caller
```

Declares `capabilities` (a JSON object, such as `{"elicitation":{}}`) on every request. A
server asks only for input the client declared it can give.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-CallToolParams"><a class="ref-name" href="#bloody_mcp-CallToolParams">bloody_mcp.CallToolParams</a><a class="ref-of" href="#of-bloody_mcp-CallToolParams">2 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L306" target="_blank" rel="noopener" title="bloody_mcp.CallToolParams on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.CallToolParams { name: str, arguments: str }
```

The parameters of `tools/call`.

- `arguments: str`: The arguments object; empty means none were sent.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-CallToolParams">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-CallToolParams-args" data-of="bloody_mcp.CallToolParams"><a class="ref-name" href="#bloody_mcp-CallToolParams-args">bloody_mcp.CallToolParams.args</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L315" target="_blank" rel="noopener" title="bloody_mcp.CallToolParams.args on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.CallToolParams.args<T: std.Json>(p: CallToolParams) -> T fails { jsonrpc.RpcError }
```

Decodes the call's arguments as `T`, failing with Invalid params (`-32602`) when they don't
match. A call without arguments decodes as `{}`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-CallToolParams-input" data-of="bloody_mcp.CallToolParams"><a class="ref-name" href="#bloody_mcp-CallToolParams-input">bloody_mcp.CallToolParams.input</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/args.blood#L87" target="_blank" rel="noopener" title="bloody_mcp.CallToolParams.input on GitHub">pkg/bloody_mcp/args.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.CallToolParams.input<T: std.Json + Args>(p: CallToolParams) -> T fails { jsonrpc.RpcError }
```

Decodes the call's arguments as `T` and checks them with `Args.check`. Unlike
`CallToolParams.args`, arguments that don't fit are answered as a tool error naming the
field, which the model can read and fix, rather than as Invalid params. A call without
arguments decodes as `{}`.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-CallToolResult"><a class="ref-name" href="#bloody_mcp-CallToolResult">bloody_mcp.CallToolResult</a><a class="ref-of" href="#of-bloody_mcp-CallToolResult">4 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L327" target="_blank" rel="noopener" title="bloody_mcp.CallToolResult on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.CallToolResult { meta: str, content: std.Vec<Content>, structured_content: str, is_error: std.Option<bool> }
```

The result of `tools/call`. A tool that fails reports it here with `is_error: .Some(true)`,
so the model sees the error, rather than as a protocol error.

- `meta: str`: `_meta` as a JSON object, written as-is; empty means absent.
- `structured_content: str`: Any JSON value matching the tool's `output_schema`; empty means absent.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-CallToolResult">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-CallToolResult-error" data-of="bloody_mcp.CallToolResult"><a class="ref-name" href="#bloody_mcp-CallToolResult-error">bloody_mcp.CallToolResult.error</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L345" target="_blank" rel="noopener" title="bloody_mcp.CallToolResult.error on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.CallToolResult.error(move text: str) -> CallToolResult
```

A failed result holding one text block that explains the failure to the model.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-CallToolResult-json" data-of="bloody_mcp.CallToolResult"><a class="ref-name" href="#bloody_mcp-CallToolResult-json">bloody_mcp.CallToolResult.json</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L351" target="_blank" rel="noopener" title="bloody_mcp.CallToolResult.json on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.CallToolResult.json<T: std.Json>(value: T) -> CallToolResult
```

A successful result whose structured content is `value`, also given as JSON text for
clients that read only `content`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-CallToolResult-text" data-of="bloody_mcp.CallToolResult"><a class="ref-name" href="#bloody_mcp-CallToolResult-text">bloody_mcp.CallToolResult.text</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L340" target="_blank" rel="noopener" title="bloody_mcp.CallToolResult.text on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.CallToolResult.text(move text: str) -> CallToolResult
```

A successful result holding one text block.



<!-- /untrusted -->

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, jsonrpc.RpcError }" data-dep="bloody_mcp" data-add="blood pkg add github:dbettin/bloody-mcp --rev 13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f --path pkg/bloody_mcp --name bloody_mcp">Example</p>

```blood show
let ok = bloody_mcp.CallToolResult.text("3 files changed")
let bad = bloody_mcp.CallToolResult.error("no such branch")
std.sys.Stdio.write_out("${ok.text_content()}\n")?
std.sys.Stdio.write_out("${std.json.encode(bad)}\n")?
```

<div class="ref-item" id="bloody_mcp-CallToolResult-text_content" data-of="bloody_mcp.CallToolResult"><a class="ref-name" href="#bloody_mcp-CallToolResult-text_content">bloody_mcp.CallToolResult.text_content</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L357" target="_blank" rel="noopener" title="bloody_mcp.CallToolResult.text_content on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.CallToolResult.text_content(r: CallToolResult) -> str
```

The result's text blocks, one per line.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-Client"><a class="ref-name" href="#bloody_mcp-Client">bloody_mcp.Client</a><a class="ref-of" href="#of-bloody_mcp-Client">14 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L261" target="_blank" rel="noopener" title="bloody_mcp.Client on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.Client<T: Transport>
```

An MCP client speaking over transport `T`.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-Client">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-Client-call_tool" data-of="bloody_mcp.Client"><a class="ref-name" href="#bloody_mcp-Client-call_tool">bloody_mcp.Client.call_tool</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L308" target="_blank" rel="noopener" title="bloody_mcp.Client.call_tool on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Client.call_tool<T: ?Discard + Transport>(mut c: Client<T>, name: str, arguments: str = "") -> CallToolResult needs { ClientHandler } fails { jsonrpc.Error, std.sys.IoError }
```

`tools/call`: calls tool `name` with `arguments`, a JSON object as text (`""` for none).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Client-discover" data-of="bloody_mcp.Client"><a class="ref-name" href="#bloody_mcp-Client-discover">bloody_mcp.Client.discover</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L298" target="_blank" rel="noopener" title="bloody_mcp.Client.discover on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Client.discover<T: ?Discard + Transport>(mut c: Client<T>) -> DiscoverResult needs { ClientHandler } fails { jsonrpc.Error, std.sys.IoError }
```

`server/discover`: the server's supported versions, capabilities and instructions.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Client-get_prompt" data-of="bloody_mcp.Client"><a class="ref-name" href="#bloody_mcp-Client-get_prompt">bloody_mcp.Client.get_prompt</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L334" target="_blank" rel="noopener" title="bloody_mcp.Client.get_prompt on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Client.get_prompt<T: ?Discard + Transport>(mut c: Client<T>, name: str, arguments: Map<str, str> = Map.new()) -> GetPromptResult needs { ClientHandler } fails { jsonrpc.Error, std.sys.IoError }
```

`prompts/get`: prompt `name` filled in with `arguments`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Client-into_transport" data-of="bloody_mcp.Client"><a class="ref-name" href="#bloody_mcp-Client-into_transport">bloody_mcp.Client.into_transport</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L287" target="_blank" rel="noopener" title="bloody_mcp.Client.into_transport on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Client.into_transport<T: ?Discard + Transport>(move c: Client<T>) -> T
```

Gives back the transport, ending the client.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Client-list_prompts" data-of="bloody_mcp.Client"><a class="ref-name" href="#bloody_mcp-Client-list_prompts">bloody_mcp.Client.list_prompts</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L329" target="_blank" rel="noopener" title="bloody_mcp.Client.list_prompts on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Client.list_prompts<T: ?Discard + Transport>(mut c: Client<T>, cursor: Option<str> = .None) -> ListPromptsResult needs { ClientHandler } fails { jsonrpc.Error, std.sys.IoError }
```

`prompts/list`: one page of prompts, starting at `cursor`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Client-list_resource_templates" data-of="bloody_mcp.Client"><a class="ref-name" href="#bloody_mcp-Client-list_resource_templates">bloody_mcp.Client.list_resource_templates</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L319" target="_blank" rel="noopener" title="bloody_mcp.Client.list_resource_templates on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Client.list_resource_templates<T: ?Discard + Transport>(mut c: Client<T>, cursor: Option<str> = .None) -> ListResourceTemplatesResult needs { ClientHandler } fails { jsonrpc.Error, std.sys.IoError }
```

`resources/templates/list`: one page of resource templates, starting at `cursor`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Client-list_resources" data-of="bloody_mcp.Client"><a class="ref-name" href="#bloody_mcp-Client-list_resources">bloody_mcp.Client.list_resources</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L314" target="_blank" rel="noopener" title="bloody_mcp.Client.list_resources on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Client.list_resources<T: ?Discard + Transport>(mut c: Client<T>, cursor: Option<str> = .None) -> ListResourcesResult needs { ClientHandler } fails { jsonrpc.Error, std.sys.IoError }
```

`resources/list`: one page of resources, starting at `cursor`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Client-list_tools" data-of="bloody_mcp.Client"><a class="ref-name" href="#bloody_mcp-Client-list_tools">bloody_mcp.Client.list_tools</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L303" target="_blank" rel="noopener" title="bloody_mcp.Client.list_tools on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Client.list_tools<T: ?Discard + Transport>(mut c: Client<T>, cursor: Option<str> = .None) -> ListToolsResult needs { ClientHandler } fails { jsonrpc.Error, std.sys.IoError }
```

`tools/list`: one page of tools, starting at `cursor`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Client-new" data-of="bloody_mcp.Client"><a class="ref-name" href="#bloody_mcp-Client-new">bloody_mcp.Client.new</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L268" target="_blank" rel="noopener" title="bloody_mcp.Client.new on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Client.new<T: ?Discard + Transport>(move transport: T, move info: Implementation) -> Client<T>
```

A client that identifies itself as `info` and speaks over `transport`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Client-read_resource" data-of="bloody_mcp.Client"><a class="ref-name" href="#bloody_mcp-Client-read_resource">bloody_mcp.Client.read_resource</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L324" target="_blank" rel="noopener" title="bloody_mcp.Client.read_resource on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Client.read_resource<T: ?Discard + Transport>(mut c: Client<T>, uri: str) -> ReadResourceResult needs { ClientHandler } fails { jsonrpc.Error, std.sys.IoError }
```

`resources/read`: the contents of the resource at `uri`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Client-request" data-of="bloody_mcp.Client"><a class="ref-name" href="#bloody_mcp-Client-request">bloody_mcp.Client.request</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L341" target="_blank" rel="noopener" title="bloody_mcp.Client.request on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Client.request<T: ?Discard + Transport, R: std.Json>(mut c: Client<T>, method: str, params: str) -> R needs { ClientHandler } fails { jsonrpc.Error, std.sys.IoError }
```

Sends `method` with `params` (a JSON object as text) plus the 2026-07-28 `_meta`, waits for
its response and decodes the result as `R`. Notifications that arrive first are skipped.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Client-server_info" data-of="bloody_mcp.Client"><a class="ref-name" href="#bloody_mcp-Client-server_info">bloody_mcp.Client.server_info</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L293" target="_blank" rel="noopener" title="bloody_mcp.Client.server_info on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Client.server_info<T: ?Discard + Transport>(c: Client<T>) -> Option<Implementation>
```

The server's identity from the `_meta` of its latest result, once it has answered.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Client-with_capabilities" data-of="bloody_mcp.Client"><a class="ref-name" href="#bloody_mcp-Client-with_capabilities">bloody_mcp.Client.with_capabilities</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L273" target="_blank" rel="noopener" title="bloody_mcp.Client.with_capabilities on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Client.with_capabilities<T: ?Discard + Transport>(move c: Client<T>, capabilities: str) -> Client<T>
```

The client, declaring `capabilities` (a JSON object) on every request.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Client-with_timeout" data-of="bloody_mcp.Client"><a class="ref-name" href="#bloody_mcp-Client-with_timeout">bloody_mcp.Client.with_timeout</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L281" target="_blank" rel="noopener" title="bloody_mcp.Client.with_timeout on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Client.with_timeout<T: ?Discard + Transport>(move c: Client<T>, timeout: Option<std.time.Duration>) -> Client<T>
```

The client, waiting at most `timeout` for each message from the server; `.None` waits
forever. Progress restarts the wait. A request that times out is cancelled and fails with a
`TimedOut` I/O error; the client can still send others.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-CompleteArgument"><a class="ref-name" href="#bloody_mcp-CompleteArgument">bloody_mcp.CompleteArgument</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L661" target="_blank" rel="noopener" title="bloody_mcp.CompleteArgument on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.CompleteArgument { name: str, value: str }
```

The argument being completed and what the user has typed so far.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-CompleteContext"><a class="ref-name" href="#bloody_mcp-CompleteContext">bloody_mcp.CompleteContext</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L668" target="_blank" rel="noopener" title="bloody_mcp.CompleteContext on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.CompleteContext { arguments: std.Map<str, str> }
```

Arguments the user already filled in, for context.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-CompleteParams"><a class="ref-name" href="#bloody_mcp-CompleteParams">bloody_mcp.CompleteParams</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L674" target="_blank" rel="noopener" title="bloody_mcp.CompleteParams on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.CompleteParams { reference: CompleteRef, argument: CompleteArgument, context: std.Option<CompleteContext> }
```

The parameters of `completion/complete`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-CompleteRef"><a class="ref-name" href="#bloody_mcp-CompleteRef">bloody_mcp.CompleteRef</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L650" target="_blank" rel="noopener" title="bloody_mcp.CompleteRef on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.CompleteRef { kind: str, name: std.Option<str>, uri: std.Option<str> }
```

What a completion is for: a prompt (`ref/prompt`, by `name`) or a resource template
(`ref/resource`, by `uri`).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-CompleteResult"><a class="ref-name" href="#bloody_mcp-CompleteResult">bloody_mcp.CompleteResult</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L695" target="_blank" rel="noopener" title="bloody_mcp.CompleteResult on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.CompleteResult { meta: str, completion: Completion }
```

The result of `completion/complete`.

- `meta: str`: `_meta` as a JSON object, written as-is; empty means absent.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Completion"><a class="ref-name" href="#bloody_mcp-Completion">bloody_mcp.Completion</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L685" target="_blank" rel="noopener" title="bloody_mcp.Completion on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.Completion { values: std.Vec<str>, total: std.Option<u64>, has_more: std.Option<bool> }
```

Suggested values, at most 100.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context"><a class="ref-name" href="#bloody_mcp-Context">bloody_mcp.Context</a><a class="ref-of" href="#of-bloody_mcp-Context">35 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L15" target="_blank" rel="noopener" title="bloody_mcp.Context on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub linear struct bloody_mcp.Context
```

What a tool call can send back while it runs. `handle_with` fills it in for each request.
A transport that attached an outbox with `Context.live` gets progress and log messages as
they happen; otherwise they wait in `Context.notifications` and go out ahead of the result.
Its changes go to every listen stream that asked for them. Whoever makes a `Context` closes
it with `Context.close`.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-Context">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-Context-allow_streams" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-allow_streams">bloody_mcp.Context.allow_streams</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L338" target="_blank" rel="noopener" title="bloody_mcp.Context.allow_streams on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.allow_streams(mut c: Context)
```

Says the transport reads streams from `Context.stream`; Streamable HTTP does, stdio doesn't.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-announce" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-announce">bloody_mcp.Context.announce</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L322" target="_blank" rel="noopener" title="bloody_mcp.Context.announce on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.announce(mut c: Context, change: Change)
```

Tells listening clients about `change`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-ask" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-ask">bloody_mcp.Context.ask</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L259" target="_blank" rel="noopener" title="bloody_mcp.Context.ask on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.ask(mut c: Context, key: str, request: InputRequest) -> bool
```

Asks the client to fulfill `request` under `key` before retrying. The request goes out
instead of whatever the handler returns; asking again under the same key replaces it. Returns
`false`, asking nothing, when the client didn't declare the capability the request needs, or
the elicitation mode.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-auth_info" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-auth_info">bloody_mcp.Context.auth_info</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L176" target="_blank" rel="noopener" title="bloody_mcp.Context.auth_info on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.auth_info(c: Context) -> Option<AuthInfo>
```

The request's verified access token, when the transport checked one.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-can_stream" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-can_stream">bloody_mcp.Context.can_stream</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L343" target="_blank" rel="noopener" title="bloody_mcp.Context.can_stream on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.can_stream(c: Context) -> bool
```

Whether the handler may answer with `Context.stream`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-cancelled" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-cancelled">bloody_mcp.Context.cancelled</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L133" target="_blank" rel="noopener" title="bloody_mcp.Context.cancelled on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.cancelled(c: Context) -> bool
```

Whether the client cancelled the request. A long tool checks it and stops early; the
transport sends no result for a cancelled request.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-changes" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-changes">bloody_mcp.Context.changes</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L358" target="_blank" rel="noopener" title="bloody_mcp.Context.changes on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.changes(c: Context) -> Vec<Change>
```

The changes the request made, oldest first.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-client_capabilities" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-client_capabilities">bloody_mcp.Context.client_capabilities</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L363" target="_blank" rel="noopener" title="bloody_mcp.Context.client_capabilities on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.client_capabilities(c: Context) -> str
```

The client capabilities the request declared, as a JSON object.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-client_has" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-client_has">bloody_mcp.Context.client_has</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L189" target="_blank" rel="noopener" title="bloody_mcp.Context.client_has on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.client_has(c: Context, capability: str) -> bool
```

Whether the client declared `capability` (such as `"sampling"`) in its request.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-close" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-close">bloody_mcp.Context.close</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L138" target="_blank" rel="noopener" title="bloody_mcp.Context.close on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.close(move c: Context)
```

Releases what the transport attached to `c`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-declares_extension" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-declares_extension">bloody_mcp.Context.declares_extension</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L368" target="_blank" rel="noopener" title="bloody_mcp.Context.declares_extension on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.declares_extension(c: Context, id: str) -> bool
```

Whether the request declared the extension `id` in its client capabilities.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-input" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-input">bloody_mcp.Context.input</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L239" target="_blank" rel="noopener" title="bloody_mcp.Context.input on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.input(c: Context, key: str) -> Option<str>
```

The client's answer to the input request `key`, as JSON text, when this is a retry that
carries one.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-input_as" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-input_as">bloody_mcp.Context.input_as</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L245" target="_blank" rel="noopener" title="bloody_mcp.Context.input_as on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.input_as<T: std.Json>(c: Context, key: str) -> Option<T>
```

The client's answer to `key` decoded as `T`, or `.None` when it's missing or doesn't decode.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-input_required" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-input_required">bloody_mcp.Context.input_required</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L279" target="_blank" rel="noopener" title="bloody_mcp.Context.input_required on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.input_required(c: Context) -> str
```

The `input_required` result for what the handler asked.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-keep_state" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-keep_state">bloody_mcp.Context.keep_state</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L269" target="_blank" rel="noopener" title="bloody_mcp.Context.keep_state on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.keep_state(mut c: Context, state: str)
```

Sends `state` back as `requestState` with the input requests, for the retry to echo. Sign it
with a `StateKey` when it matters what it says. State alone also asks the client to retry,
unless the tool answers with an error.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-live" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-live">bloody_mcp.Context.live</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L122" target="_blank" rel="noopener" title="bloody_mcp.Context.live on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.live(move c: Context, move outbox: std.sync.Sink<str>, move stop: std.tasks.CancelSource) -> Context
```

`c` sending its progress and log messages to `outbox` as they happen, and cancelled through
`stop`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-log" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-log">bloody_mcp.Context.log</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L227" target="_blank" rel="noopener" title="bloody_mcp.Context.log on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.log(mut c: Context, level: LogLevel, logger: Option<str>, data: str)
```

Sends `notifications/message` with `data` when the client asked for logs at `level` or a
less severe one and the server's capabilities declare `logging`. `data` is JSON text; anything
else is sent as a JSON string. Logging is deprecated in 2026-07-28; prefer stderr.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-lookup" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-lookup">bloody_mcp.Context.lookup</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/server.blood#L236" target="_blank" rel="noopener" title="bloody_mcp.Context.lookup on GitHub">pkg/bloody_mcp/server.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.lookup(payload: [u8], auth: Option<AuthInfo>) -> Context
```

A context for looking something up on behalf of the request `payload`, such as the tool list
a transport checks headers against: it has the request's capabilities and `auth`, and
reports no progress or logs.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-missing_scopes" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-missing_scopes">bloody_mcp.Context.missing_scopes</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L220" target="_blank" rel="noopener" title="bloody_mcp.Context.missing_scopes on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.missing_scopes(c: Context) -> Vec<str>
```

The scopes `Context.require_scopes` found missing.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-needs_input" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-needs_input">bloody_mcp.Context.needs_input</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L274" target="_blank" rel="noopener" title="bloody_mcp.Context.needs_input on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.needs_input(c: Context) -> bool
```

Whether the handler asked the client for input.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-new" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-new">bloody_mcp.Context.new</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L116" target="_blank" rel="noopener" title="bloody_mcp.Context.new on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.new() -> Context
```



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-notifications" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-notifications">bloody_mcp.Context.notifications</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L353" target="_blank" rel="noopener" title="bloody_mcp.Context.notifications on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.notifications(c: Context) -> Vec<str>
```

The notifications for the request itself, as JSON-RPC message text, oldest first.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-progress" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-progress">bloody_mcp.Context.progress</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L182" target="_blank" rel="noopener" title="bloody_mcp.Context.progress on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.progress(mut c: Context, progress: f64, total: Option<f64>, message: Option<str>)
```

Reports how far the request has got. Sends `notifications/progress` when the client asked
for progress, and does nothing otherwise. `progress` must grow with each call.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-prompts_changed" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-prompts_changed">bloody_mcp.Context.prompts_changed</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L307" target="_blank" rel="noopener" title="bloody_mcp.Context.prompts_changed on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.prompts_changed(mut c: Context)
```

Tells listening clients that the prompt list changed.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-reply_with" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-reply_with">bloody_mcp.Context.reply_with</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L378" target="_blank" rel="noopener" title="bloody_mcp.Context.reply_with on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.reply_with(mut c: Context, result: str)
```

Answers the request with `result`, a JSON object with its own `resultType`, instead of what the handler returns. For extensions whose results aren't core result types.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-request_id" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-request_id">bloody_mcp.Context.request_id</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L333" target="_blank" rel="noopener" title="bloody_mcp.Context.request_id on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.request_id(c: Context) -> str
```

The request's JSON-RPC ID as JSON text, such as `1` or `"abc"`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-require" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-require">bloody_mcp.Context.require</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L199" target="_blank" rel="noopener" title="bloody_mcp.Context.require on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.require(c: Context, capability: str) fails { jsonrpc.RpcError }
```

Fails with Missing required client capability (`-32021`) unless the client declared
`capability`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-require_scopes" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-require_scopes">bloody_mcp.Context.require_scopes</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L208" target="_blank" rel="noopener" title="bloody_mcp.Context.require_scopes on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.require_scopes(mut c: Context, scopes: Vec<str>) fails { jsonrpc.RpcError }
```

Fails unless the request's token carries every scope in `scopes`. Over Streamable HTTP the
endpoint then answers `403` with an `insufficient_scope` challenge naming the scopes, so the
client can get a token with more access and retry. Call it before reporting progress: once
progress has gone out on an SSE stream, the client gets this error in the stream instead.
A request without a token, such as one over stdio, passes.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-resource_updated" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-resource_updated">bloody_mcp.Context.resource_updated</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L317" target="_blank" rel="noopener" title="bloody_mcp.Context.resource_updated on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.resource_updated(mut c: Context, uri: str)
```

Tells clients listening for `uri` that the resource changed.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-resources_changed" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-resources_changed">bloody_mcp.Context.resources_changed</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L312" target="_blank" rel="noopener" title="bloody_mcp.Context.resources_changed on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.resources_changed(mut c: Context)
```

Tells listening clients that the resource list changed.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-state" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-state">bloody_mcp.Context.state</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L251" target="_blank" rel="noopener" title="bloody_mcp.Context.state on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.state(c: Context) -> Option<str>
```

The `requestState` the client echoed back on this retry.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-stream" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-stream">bloody_mcp.Context.stream</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L328" target="_blank" rel="noopener" title="bloody_mcp.Context.stream on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.stream(mut c: Context, id: u64)
```

Answers the request with stream `id`, which the transport reads from its stream hook until
the stream ends, instead of with the handler's result.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-streamed" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-streamed">bloody_mcp.Context.streamed</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L348" target="_blank" rel="noopener" title="bloody_mcp.Context.streamed on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.streamed(c: Context) -> Option<u64>
```

The stream the handler answered with, if it did.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-tools_changed" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-tools_changed">bloody_mcp.Context.tools_changed</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L302" target="_blank" rel="noopener" title="bloody_mcp.Context.tools_changed on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.tools_changed(mut c: Context)
```

Tells listening clients that the tool list changed.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Context-with_auth" data-of="bloody_mcp.Context"><a class="ref-name" href="#bloody_mcp-Context-with_auth">bloody_mcp.Context.with_auth</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L169" target="_blank" rel="noopener" title="bloody_mcp.Context.with_auth on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Context.with_auth(move c: Context, auth: AuthInfo) -> Context
```

A context for a request that came with the verified token `auth`.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-DiscoverResult"><a class="ref-name" href="#bloody_mcp-DiscoverResult">bloody_mcp.DiscoverResult</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L573" target="_blank" rel="noopener" title="bloody_mcp.DiscoverResult on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.DiscoverResult { meta: str, supported_versions: std.Vec<str>, capabilities: ServerCapabilities, instructions: std.Option<str>, ttl_ms: u64, cache_scope: str }
```

The result of `server/discover`.

- `meta: str`: `_meta` as a JSON object, written as-is; empty means absent.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-GetPromptParams"><a class="ref-name" href="#bloody_mcp-GetPromptParams">bloody_mcp.GetPromptParams</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L516" target="_blank" rel="noopener" title="bloody_mcp.GetPromptParams on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.GetPromptParams { name: str, arguments: std.Map<str, str> }
```

The parameters of `prompts/get`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-GetPromptResult"><a class="ref-name" href="#bloody_mcp-GetPromptResult">bloody_mcp.GetPromptResult</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L536" target="_blank" rel="noopener" title="bloody_mcp.GetPromptResult on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.GetPromptResult { meta: str, description: std.Option<str>, messages: std.Vec<PromptMessage> }
```

The result of `prompts/get`.

- `meta: str`: `_meta` as a JSON object, written as-is; empty means absent.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Icon"><a class="ref-name" href="#bloody_mcp-Icon">bloody_mcp.Icon</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L40" target="_blank" rel="noopener" title="bloody_mcp.Icon on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.Icon { src: str, mime_type: std.Option<str>, sizes: std.Vec<str>, theme: std.Option<str> }
```

An image a client can show for a server, tool, resource or prompt.

- `src: str`: An `https:` or `data:` URI.
- `sizes: std.Vec<str>`: Sizes it suits, such as `48x48`, or `any`.
- `theme: std.Option<str>`: The background it is drawn for, `light` or `dark`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Implementation"><a class="ref-name" href="#bloody_mcp-Implementation">bloody_mcp.Implementation</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L56" target="_blank" rel="noopener" title="bloody_mcp.Implementation on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.Implementation { name: str, version: str, title: std.Option<str>, description: std.Option<str>, website_url: std.Option<str>, icons: std.Vec<Icon> }
```

Identifies an MCP client or server (`Implementation` in the schema).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-InputRequest"><a class="ref-name" href="#bloody_mcp-InputRequest">bloody_mcp.InputRequest</a><a class="ref-of" href="#of-bloody_mcp-InputRequest">5 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/mrtr.blood#L7" target="_blank" rel="noopener" title="bloody_mcp.InputRequest on GitHub">pkg/bloody_mcp/mrtr.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.InputRequest { method: str, params: str }
```

A request for the client to fulfill before retrying: elicitation, sampling or roots.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-InputRequest">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-InputRequest-capability" data-of="bloody_mcp.InputRequest"><a class="ref-name" href="#bloody_mcp-InputRequest-capability">bloody_mcp.InputRequest.capability</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/mrtr.blood#L37" target="_blank" rel="noopener" title="bloody_mcp.InputRequest.capability on GitHub">pkg/bloody_mcp/mrtr.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.InputRequest.capability(r: InputRequest) -> str
```

The client capability `r` needs.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-InputRequest-elicit" data-of="bloody_mcp.InputRequest"><a class="ref-name" href="#bloody_mcp-InputRequest-elicit">bloody_mcp.InputRequest.elicit</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/mrtr.blood#L14" target="_blank" rel="noopener" title="bloody_mcp.InputRequest.elicit on GitHub">pkg/bloody_mcp/mrtr.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.InputRequest.elicit(message: str, requested_schema: str) -> InputRequest
```

Asks the user for input matching `requested_schema` (a JSON Schema object, as text).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-InputRequest-elicit_url" data-of="bloody_mcp.InputRequest"><a class="ref-name" href="#bloody_mcp-InputRequest-elicit_url">bloody_mcp.InputRequest.elicit_url</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/mrtr.blood#L21" target="_blank" rel="noopener" title="bloody_mcp.InputRequest.elicit_url on GitHub">pkg/bloody_mcp/mrtr.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.InputRequest.elicit_url(message: str, url: str) -> InputRequest
```

Asks the user to open `url`, for something the client shouldn't see, such as a payment or a
password. The client must declare `elicitation.url`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-InputRequest-list_roots" data-of="bloody_mcp.InputRequest"><a class="ref-name" href="#bloody_mcp-InputRequest-list_roots">bloody_mcp.InputRequest.list_roots</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/mrtr.blood#L32" target="_blank" rel="noopener" title="bloody_mcp.InputRequest.list_roots on GitHub">pkg/bloody_mcp/mrtr.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.InputRequest.list_roots() -> InputRequest
```

Asks for the client's roots.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-InputRequest-sample" data-of="bloody_mcp.InputRequest"><a class="ref-name" href="#bloody_mcp-InputRequest-sample">bloody_mcp.InputRequest.sample</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/mrtr.blood#L26" target="_blank" rel="noopener" title="bloody_mcp.InputRequest.sample on GitHub">pkg/bloody_mcp/mrtr.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.InputRequest.sample(prompt: str, max_tokens: u64) -> InputRequest
```

Asks the client's model to answer `prompt` in at most `max_tokens` tokens.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-InputRequired"><a class="ref-name" href="#bloody_mcp-InputRequired">bloody_mcp.InputRequired</a><a class="ref-of" href="#of-bloody_mcp-InputRequired">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L149" target="_blank" rel="noopener" title="bloody_mcp.InputRequired on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.InputRequired { requests: std.Vec<(str, InputRequest)>, state: std.Option<str> }
```

What a server needs from the client before it can answer a request.

- `state: std.Option<str>`: Opaque state to echo back unchanged.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-InputRequired">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-InputRequired-parse" data-of="bloody_mcp.InputRequired"><a class="ref-name" href="#bloody_mcp-InputRequired-parse">bloody_mcp.InputRequired.parse</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L156" target="_blank" rel="noopener" title="bloody_mcp.InputRequired.parse on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.InputRequired.parse(raw: str) -> InputRequired fails { jsonrpc.Error }
```

Reads an `input_required` result.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ListChanged"><a class="ref-name" href="#bloody_mcp-ListChanged">bloody_mcp.ListChanged</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L72" target="_blank" rel="noopener" title="bloody_mcp.ListChanged on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ListChanged { list_changed: std.Option<bool> }
```

Whether the server tells subscribed clients when a list changes.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ListenParams"><a class="ref-name" href="#bloody_mcp-ListenParams">bloody_mcp.ListenParams</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L619" target="_blank" rel="noopener" title="bloody_mcp.ListenParams on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ListenParams { notifications: SubscriptionFilter }
```

The parameters of `subscriptions/listen`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ListParams"><a class="ref-name" href="#bloody_mcp-ListParams">bloody_mcp.ListParams</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L565" target="_blank" rel="noopener" title="bloody_mcp.ListParams on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ListParams { cursor: std.Option<str> }
```

The parameters of a paginated list request.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ListPromptsResult"><a class="ref-name" href="#bloody_mcp-ListPromptsResult">bloody_mcp.ListPromptsResult</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L548" target="_blank" rel="noopener" title="bloody_mcp.ListPromptsResult on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ListPromptsResult { meta: str, prompts: std.Vec<Prompt>, next_cursor: std.Option<str>, ttl_ms: u64, cache_scope: str }
```

The result of `prompts/list`.

- `meta: str`: `_meta` as a JSON object, written as-is; empty means absent.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ListResourcesResult"><a class="ref-name" href="#bloody_mcp-ListResourcesResult">bloody_mcp.ListResourcesResult</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L436" target="_blank" rel="noopener" title="bloody_mcp.ListResourcesResult on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ListResourcesResult { meta: str, resources: std.Vec<Resource>, next_cursor: std.Option<str>, ttl_ms: u64, cache_scope: str }
```

The result of `resources/list`.

- `meta: str`: `_meta` as a JSON object, written as-is; empty means absent.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ListResourceTemplatesResult"><a class="ref-name" href="#bloody_mcp-ListResourceTemplatesResult">bloody_mcp.ListResourceTemplatesResult</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L450" target="_blank" rel="noopener" title="bloody_mcp.ListResourceTemplatesResult on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ListResourceTemplatesResult { meta: str, resource_templates: std.Vec<ResourceTemplate>, next_cursor: std.Option<str>, ttl_ms: u64, cache_scope: str }
```

The result of `resources/templates/list`.

- `meta: str`: `_meta` as a JSON object, written as-is; empty means absent.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ListToolsResult"><a class="ref-name" href="#bloody_mcp-ListToolsResult">bloody_mcp.ListToolsResult</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L372" target="_blank" rel="noopener" title="bloody_mcp.ListToolsResult on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ListToolsResult { meta: str, tools: std.Vec<Tool>, next_cursor: std.Option<str>, ttl_ms: u64, cache_scope: str }
```

The result of `tools/list`.

- `meta: str`: `_meta` as a JSON object, written as-is; empty means absent.
- `ttl_ms: u64`: How long, in milliseconds, a client may cache this result.
- `cache_scope: str`: `"public"` or `"private"`: whether shared caches may keep this result.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Outgoing"><a class="ref-name" href="#bloody_mcp-Outgoing">bloody_mcp.Outgoing</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L46" target="_blank" rel="noopener" title="bloody_mcp.Outgoing on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.Outgoing { id: i64, method: str, message: str }
```

One request on its way to the server.

- `message: str`: The JSON-RPC message to send.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Progress"><a class="ref-name" href="#bloody_mcp-Progress">bloody_mcp.Progress</a><a class="ref-of" href="#of-bloody_mcp-Progress">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L626" target="_blank" rel="noopener" title="bloody_mcp.Progress on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.Progress { progress_token: str, progress: f64, total: std.Option<f64>, message: std.Option<str> }
```

The parameters of `notifications/progress`: how far a request has got.

- `progress_token: str`: The token the request asked with, as JSON text (a number or a string).



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-Progress">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-Progress-of" data-of="bloody_mcp.Progress"><a class="ref-name" href="#bloody_mcp-Progress-of">bloody_mcp.Progress.of</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L638" target="_blank" rel="noopener" title="bloody_mcp.Progress.of on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Progress.of(n: jsonrpc.Notification) -> Option<Progress>
```

The progress `n` reports, or `.None` when `n` isn't a well-formed `notifications/progress`.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-Prompt"><a class="ref-name" href="#bloody_mcp-Prompt">bloody_mcp.Prompt</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L499" target="_blank" rel="noopener" title="bloody_mcp.Prompt on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.Prompt { name: str, title: std.Option<str>, description: std.Option<str>, arguments: std.Vec<PromptArgument>, icons: std.Vec<Icon>, meta: str }
```

A prompt or prompt template the server offers.

- `meta: str`: `_meta` as a JSON object, written as-is; empty means absent.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-PromptArgument"><a class="ref-name" href="#bloody_mcp-PromptArgument">bloody_mcp.PromptArgument</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L486" target="_blank" rel="noopener" title="bloody_mcp.PromptArgument on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.PromptArgument { name: str, title: std.Option<str>, description: std.Option<str>, required: std.Option<bool> }
```

An argument a prompt template accepts.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-PromptMessage"><a class="ref-name" href="#bloody_mcp-PromptMessage">bloody_mcp.PromptMessage</a><a class="ref-of" href="#of-bloody_mcp-PromptMessage">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L524" target="_blank" rel="noopener" title="bloody_mcp.PromptMessage on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.PromptMessage { role: Role, content: Content }
```

One message of a prompt.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-PromptMessage">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-PromptMessage-user" data-of="bloody_mcp.PromptMessage"><a class="ref-name" href="#bloody_mcp-PromptMessage-user">bloody_mcp.PromptMessage.user</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L530" target="_blank" rel="noopener" title="bloody_mcp.PromptMessage.user on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.PromptMessage.user(move text: str) -> PromptMessage
```

A user message holding one text block.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ReadResourceParams"><a class="ref-name" href="#bloody_mcp-ReadResourceParams">bloody_mcp.ReadResourceParams</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L463" target="_blank" rel="noopener" title="bloody_mcp.ReadResourceParams on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ReadResourceParams { uri: str }
```

The parameters of `resources/read`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ReadResourceResult"><a class="ref-name" href="#bloody_mcp-ReadResourceResult">bloody_mcp.ReadResourceResult</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L470" target="_blank" rel="noopener" title="bloody_mcp.ReadResourceResult on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ReadResourceResult { meta: str, contents: std.Vec<ResourceContents>, ttl_ms: u64, cache_scope: str }
```

The result of `resources/read`.

- `meta: str`: `_meta` as a JSON object, written as-is; empty means absent.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-RequestHead"><a class="ref-name" href="#bloody_mcp-RequestHead">bloody_mcp.RequestHead</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/server.blood#L125" target="_blank" rel="noopener" title="bloody_mcp.RequestHead on GitHub">pkg/bloody_mcp/server.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.RequestHead { method: str, version: std.Option<str>, name: std.Option<str>, id: std.Option<jsonrpc.Id> }
```

The routing fields of one request: what Streamable HTTP mirrors into headers.

- `version: std.Option<str>`: `params._meta["io.modelcontextprotocol/protocolVersion"]`, when present.
- `name: std.Option<str>`: `params.name` for `tools/call`, `prompts/get` and the `events/*` requests that name an event type, `params.uri` for `resources/read`, `params.taskId` for `tasks/get`, `tasks/update` and `tasks/cancel`.
- `id: std.Option<jsonrpc.Id>`: The request's `id`; `.None` for a notification.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Resource"><a class="ref-name" href="#bloody_mcp-Resource">bloody_mcp.Resource</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L392" target="_blank" rel="noopener" title="bloody_mcp.Resource on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.Resource { uri: str, name: str, title: std.Option<str>, description: std.Option<str>, mime_type: std.Option<str>, size: std.Option<u64>, annotations: std.Option<Annotations>, meta: str, icons: std.Vec<Icon> }
```

A resource the server can read.

- `meta: str`: `_meta` as a JSON object, written as-is; empty means absent.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ResourceContents"><a class="ref-name" href="#bloody_mcp-ResourceContents">bloody_mcp.ResourceContents</a><a class="ref-of" href="#of-bloody_mcp-ResourceContents">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L173" target="_blank" rel="noopener" title="bloody_mcp.ResourceContents on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ResourceContents { uri: str, mime_type: std.Option<str>, text: std.Option<str>, blob: std.Option<str>, meta: str }
```

The contents of a resource: `text` for text, `blob` (base64) for binary data.

- `meta: str`: `_meta` as a JSON object, written as-is; empty means absent.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ResourceContents">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ResourceContents-text" data-of="bloody_mcp.ResourceContents"><a class="ref-name" href="#bloody_mcp-ResourceContents-text">bloody_mcp.ResourceContents.text</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L187" target="_blank" rel="noopener" title="bloody_mcp.ResourceContents.text on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ResourceContents.text(move uri: str, move text: str) -> ResourceContents
```

Text contents of the resource at `uri`.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ResourcesCapability"><a class="ref-name" href="#bloody_mcp-ResourcesCapability">bloody_mcp.ResourcesCapability</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L80" target="_blank" rel="noopener" title="bloody_mcp.ResourcesCapability on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ResourcesCapability { subscribe: std.Option<bool>, list_changed: std.Option<bool> }
```

The `resources` server capability.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ResourceTemplate"><a class="ref-name" href="#bloody_mcp-ResourceTemplate">bloody_mcp.ResourceTemplate</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L415" target="_blank" rel="noopener" title="bloody_mcp.ResourceTemplate on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ResourceTemplate { uri_template: str, name: str, title: std.Option<str>, description: std.Option<str>, mime_type: std.Option<str>, annotations: std.Option<Annotations>, icons: std.Vec<Icon>, meta: str }
```

A family of resources named by an RFC 6570 URI template.

- `meta: str`: `_meta` as a JSON object, written as-is; empty means absent.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ServerCapabilities"><a class="ref-name" href="#bloody_mcp-ServerCapabilities">bloody_mcp.ServerCapabilities</a><a class="ref-of" href="#of-bloody_mcp-ServerCapabilities">4 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L90" target="_blank" rel="noopener" title="bloody_mcp.ServerCapabilities on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ServerCapabilities { tools: std.Option<ListChanged>, resources: std.Option<ResourcesCapability>, prompts: std.Option<ListChanged>, completions: str, logging: str, extensions: str, experimental: str }
```

What a server offers. A present member (even `{}`) means the server supports that feature.

- `completions: str`: Any JSON object, written as-is; empty means absent.
- `logging: str`: `{}` when the server sends log messages (deprecated in 2026-07-28); empty means absent.
- `extensions: str`: Any JSON object of extension identifiers to settings; empty means absent.
- `experimental: str`: Any JSON object of non-standard capabilities; empty means absent.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-ServerCapabilities">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-ServerCapabilities-with_change_notifications" data-of="bloody_mcp.ServerCapabilities"><a class="ref-name" href="#bloody_mcp-ServerCapabilities-with_change_notifications">bloody_mcp.ServerCapabilities.with_change_notifications</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L128" target="_blank" rel="noopener" title="bloody_mcp.ServerCapabilities.with_change_notifications on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ServerCapabilities.with_change_notifications(move c: ServerCapabilities) -> ServerCapabilities
```

The capabilities, promising to tell listening clients when anything in them changes. Without
it, clients don't hear of `ctx.tools_changed()`, `Watch.announce` and the like. Call it last.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ServerCapabilities-with_prompts" data-of="bloody_mcp.ServerCapabilities"><a class="ref-name" href="#bloody_mcp-ServerCapabilities-with_prompts">bloody_mcp.ServerCapabilities.with_prompts</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L122" target="_blank" rel="noopener" title="bloody_mcp.ServerCapabilities.with_prompts on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ServerCapabilities.with_prompts(move c: ServerCapabilities) -> ServerCapabilities
```

Capabilities for a server that offers prompts.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ServerCapabilities-with_resources" data-of="bloody_mcp.ServerCapabilities"><a class="ref-name" href="#bloody_mcp-ServerCapabilities-with_resources">bloody_mcp.ServerCapabilities.with_resources</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L117" target="_blank" rel="noopener" title="bloody_mcp.ServerCapabilities.with_resources on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ServerCapabilities.with_resources(move c: ServerCapabilities) -> ServerCapabilities
```

Capabilities for a server that offers resources.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ServerCapabilities-with_tools" data-of="bloody_mcp.ServerCapabilities"><a class="ref-name" href="#bloody_mcp-ServerCapabilities-with_tools">bloody_mcp.ServerCapabilities.with_tools</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L112" target="_blank" rel="noopener" title="bloody_mcp.ServerCapabilities.with_tools on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.ServerCapabilities.with_tools(move c: ServerCapabilities) -> ServerCapabilities
```

Capabilities for a server that offers tools.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ServerInfo"><a class="ref-name" href="#bloody_mcp-ServerInfo">bloody_mcp.ServerInfo</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L139" target="_blank" rel="noopener" title="bloody_mcp.ServerInfo on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ServerInfo { implementation: Implementation, capabilities: ServerCapabilities, instructions: std.Option<str> }
```

What a server reports about itself in `server/discover`.

- `instructions: std.Option<str>`: Guidance for the model on how to use this server, such as text for a system prompt.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-StateKey"><a class="ref-name" href="#bloody_mcp-StateKey">bloody_mcp.StateKey</a><a class="ref-of" href="#of-bloody_mcp-StateKey">4 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/mrtr.blood#L60" target="_blank" rel="noopener" title="bloody_mcp.StateKey on GitHub">pkg/bloody_mcp/mrtr.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.StateKey
```

A secret that signs `requestState`, so a client can't forge, alter or reuse it. Keep one per
server process, or share it between instances behind a load balancer.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-StateKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-StateKey-new" data-of="bloody_mcp.StateKey"><a class="ref-name" href="#bloody_mcp-StateKey-new">bloody_mcp.StateKey.new</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/mrtr.blood#L65" target="_blank" rel="noopener" title="bloody_mcp.StateKey.new on GitHub">pkg/bloody_mcp/mrtr.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.StateKey.new(secret: [u8]) -> Option<StateKey>
```

A key from `secret`, or `.None` when it is shorter than 32 bytes.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-StateKey-open" data-of="bloody_mcp.StateKey"><a class="ref-name" href="#bloody_mcp-StateKey-open">bloody_mcp.StateKey.open</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/mrtr.blood#L90" target="_blank" rel="noopener" title="bloody_mcp.StateKey.open on GitHub">pkg/bloody_mcp/mrtr.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.StateKey.open(k: StateKey, state: str, binding: str) -> str needs { std.sys.Clock } fails { jsonrpc.RpcError }
```

The payload `state` carries, failing with Invalid params when its signature doesn't match
`binding` or it has expired.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-StateKey-random" data-of="bloody_mcp.StateKey"><a class="ref-name" href="#bloody_mcp-StateKey-random">bloody_mcp.StateKey.random</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/mrtr.blood#L71" target="_blank" rel="noopener" title="bloody_mcp.StateKey.random on GitHub">pkg/bloody_mcp/mrtr.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.StateKey.random() -> StateKey needs { std.sys.Random } fails { std.os.Errno }
```

A key of 32 random bytes.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-StateKey-seal" data-of="bloody_mcp.StateKey"><a class="ref-name" href="#bloody_mcp-StateKey-seal">bloody_mcp.StateKey.seal</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/mrtr.blood#L81" target="_blank" rel="noopener" title="bloody_mcp.StateKey.seal on GitHub">pkg/bloody_mcp/mrtr.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.StateKey.seal(k: StateKey, payload: str, binding: str) -> str needs { std.sys.Clock }
```

`payload` signed as an opaque `requestState`. `StateKey.open` accepts it for
`STATE_TTL`, and only with the same `binding`, such as the tool name and the user, so
state issued for one request can't be replayed on another.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-Subscription"><a class="ref-name" href="#bloody_mcp-Subscription">bloody_mcp.Subscription</a><a class="ref-of" href="#of-bloody_mcp-Subscription">4 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L427" target="_blank" rel="noopener" title="bloody_mcp.Subscription on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.Subscription { id: jsonrpc.Id, filter: SubscriptionFilter, expires_at: std.Option<i64> }
```

One open `subscriptions/listen` stream: the request that opened it, and the notifications
the server agreed to send on it.

- `expires_at: std.Option<i64>`: When the access token that opened the stream expires, in seconds since 1970. The transport ends the stream then.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-Subscription">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-Subscription-acknowledgement" data-of="bloody_mcp.Subscription"><a class="ref-name" href="#bloody_mcp-Subscription-acknowledgement">bloody_mcp.Subscription.acknowledgement</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L507" target="_blank" rel="noopener" title="bloody_mcp.Subscription.acknowledgement on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Subscription.acknowledgement(s: Subscription) -> str
```

`notifications/subscriptions/acknowledged`, the first message on the stream, naming the
notifications the server agreed to send.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Subscription-cancelled_by" data-of="bloody_mcp.Subscription"><a class="ref-name" href="#bloody_mcp-Subscription-cancelled_by">bloody_mcp.Subscription.cancelled_by</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L545" target="_blank" rel="noopener" title="bloody_mcp.Subscription.cancelled_by on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Subscription.cancelled_by(s: Subscription, payload: [u8]) -> bool
```

Whether `payload` is a `notifications/cancelled` for this stream's request.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Subscription-closing" data-of="bloody_mcp.Subscription"><a class="ref-name" href="#bloody_mcp-Subscription-closing">bloody_mcp.Subscription.closing</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L515" target="_blank" rel="noopener" title="bloody_mcp.Subscription.closing on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Subscription.closing(s: Subscription) -> str
```

The response to the `subscriptions/listen` request, which tells the client that the server
ended the stream on purpose.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Subscription-notification" data-of="bloody_mcp.Subscription"><a class="ref-name" href="#bloody_mcp-Subscription-notification">bloody_mcp.Subscription.notification</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L523" target="_blank" rel="noopener" title="bloody_mcp.Subscription.notification on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Subscription.notification(s: Subscription, change: Change) -> Option<str>
```

The notification for `change` on this stream, or `.None` when the client didn't ask for it.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-SubscriptionFilter"><a class="ref-name" href="#bloody_mcp-SubscriptionFilter">bloody_mcp.SubscriptionFilter</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L602" target="_blank" rel="noopener" title="bloody_mcp.SubscriptionFilter on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.SubscriptionFilter { tools_list_changed: std.Option<bool>, prompts_list_changed: std.Option<bool>, resources_list_changed: std.Option<bool>, resource_subscriptions: std.Vec<str>, events_list_changed: std.Option<bool> }
```

The notifications a client asks for on a `subscriptions/listen` stream. The server sends only
the kinds asked for here.

- `resource_subscriptions: std.Vec<str>`: URIs of resources to hear `notifications/resources/updated` for.
- `events_list_changed: std.Option<bool>`: `notifications/events/list_changed`, from the events extension.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Tool"><a class="ref-name" href="#bloody_mcp-Tool">bloody_mcp.Tool</a><a class="ref-of" href="#of-bloody_mcp-Tool">3 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L277" target="_blank" rel="noopener" title="bloody_mcp.Tool on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.Tool { name: str, title: std.Option<str>, description: std.Option<str>, input_schema: str, output_schema: str, annotations: std.Option<ToolAnnotations>, meta: str, icons: std.Vec<Icon> }
```

A tool the client can call.

- `input_schema: str`: JSON Schema (2020-12) for the arguments; its root must have `"type": "object"`.
- `output_schema: str`: JSON Schema for `structuredContent` in the result; empty means absent.
- `meta: str`: `_meta` as a JSON object, written as-is; empty means absent.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-Tool">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-Tool-new" data-of="bloody_mcp.Tool"><a class="ref-name" href="#bloody_mcp-Tool-new">bloody_mcp.Tool.new</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L299" target="_blank" rel="noopener" title="bloody_mcp.Tool.new on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Tool.new(name: str, description: str, input_schema: str) -> Tool
```

A tool named `name` described by `description`, taking arguments that match `input_schema`.



<!-- /untrusted -->

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, jsonrpc.RpcError }" data-dep="bloody_mcp" data-add="blood pkg add github:dbettin/bloody-mcp --rev 13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f --path pkg/bloody_mcp --name bloody_mcp">Example</p>

```blood show
let schema = r#"{"type":"object","properties":{"who":{"type":"string"}},"required":["who"]}"#
let tool = bloody_mcp.Tool.new("greet", "Says hello to someone", schema)
std.sys.Stdio.write_out("${tool.name}: ${tool.description ?? ""}\n")?
std.sys.Stdio.write_out("${std.json.encode(tool)}\n")?
```

<div class="ref-item" id="bloody_mcp-Tool-of" data-of="bloody_mcp.Tool"><a class="ref-name" href="#bloody_mcp-Tool-of">bloody_mcp.Tool.of</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/args.blood#L74" target="_blank" rel="noopener" title="bloody_mcp.Tool.of on GitHub">pkg/bloody_mcp/args.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Tool.of<A: Args>(name: str, description: str) -> Tool
```

A tool named `name` described by `description`, whose arguments are `A`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Tool-returning" data-of="bloody_mcp.Tool"><a class="ref-name" href="#bloody_mcp-Tool-returning">bloody_mcp.Tool.returning</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/args.blood#L79" target="_blank" rel="noopener" title="bloody_mcp.Tool.returning on GitHub">pkg/bloody_mcp/args.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Tool.returning<O: Args>(move t: Tool) -> Tool
```

`t` with `O` as the schema of its `structuredContent`; return it with `CallToolResult.json`.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-ToolAnnotations"><a class="ref-name" href="#bloody_mcp-ToolAnnotations">bloody_mcp.ToolAnnotations</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L261" target="_blank" rel="noopener" title="bloody_mcp.ToolAnnotations on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.ToolAnnotations { title: std.Option<str>, read_only_hint: std.Option<bool>, destructive_hint: std.Option<bool>, idempotent_hint: std.Option<bool>, open_world_hint: std.Option<bool> }
```

Hints about a tool's behavior. Clients must not trust them from untrusted servers.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-UnsupportedVersionData"><a class="ref-name" href="#bloody_mcp-UnsupportedVersionData">bloody_mcp.UnsupportedVersionData</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L587" target="_blank" rel="noopener" title="bloody_mcp.UnsupportedVersionData on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.UnsupportedVersionData { supported: std.Vec<str>, requested: std.Option<str> }
```

The `data` of an Unsupported protocol version error (`-32022`).

- `requested: std.Option<str>`: The version the request named; absent when it named none.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Watch"><a class="ref-name" href="#bloody_mcp-Watch">bloody_mcp.Watch</a><a class="ref-of" href="#of-bloody_mcp-Watch">3 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L86" target="_blank" rel="noopener" title="bloody_mcp.Watch on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub linear struct bloody_mcp.Watch
```

How `Handler.watch` tells listening clients about changes made outside a request.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-Watch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-Watch-announce" data-of="bloody_mcp.Watch"><a class="ref-name" href="#bloody_mcp-Watch-announce">bloody_mcp.Watch.announce</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L92" target="_blank" rel="noopener" title="bloody_mcp.Watch.announce on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Watch.announce(w: Watch, change: Change)
```

Sends `change` to every listen stream that asked for it.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Watch-sleep" data-of="bloody_mcp.Watch"><a class="ref-name" href="#bloody_mcp-Watch-sleep">bloody_mcp.Watch.sleep</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L102" target="_blank" rel="noopener" title="bloody_mcp.Watch.sleep on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Watch.sleep(w: Watch, d: std.time.Duration) -> bool needs { std.tasks.Tasks }
```

Waits for `d`, or less when the server starts shutting down. `false` once it has.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Watch-stopping" data-of="bloody_mcp.Watch"><a class="ref-name" href="#bloody_mcp-Watch-stopping">bloody_mcp.Watch.stopping</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L97" target="_blank" rel="noopener" title="bloody_mcp.Watch.stopping on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Watch.stopping(w: Watch) -> bool
```

Whether the server is shutting down.



<!-- /untrusted -->

</div>


## Enums

<div class="ref-item" id="bloody_mcp-Change"><a class="ref-name" href="#bloody_mcp-Change">bloody_mcp.Change</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L75" target="_blank" rel="noopener" title="bloody_mcp.Change on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.Change { ToolsListChanged, PromptsListChanged, ResourcesListChanged, ResourceUpdated (str), EventsListChanged }
```

A server-wide change that `subscriptions/listen` streams hear about.

- `ResourceUpdated (str)`: The resource at this URI changed.
- `EventsListChanged`: The events extension's list of event types changed.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Content"><a class="ref-name" href="#bloody_mcp-Content">bloody_mcp.Content</a><a class="ref-of" href="#of-bloody_mcp-Content">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L194" target="_blank" rel="noopener" title="bloody_mcp.Content on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.Content { Text { text: str, annotations: std.Option<Annotations>, meta: str }, Image { data: str, mime_type: str, annotations: std.Option<Annotations>, meta: str }, Image.data str, Audio { data: str, mime_type: str, annotations: std.Option<Annotations>, meta: str }, Audio.data str, ResourceLink { uri: str, name: str, title: std.Option<str>, description: std.Option<str>, mime_type: std.Option<str>, annotations: std.Option<Annotations>, meta: str, size: std.Option<u64>, icons: std.Vec<Icon> }, Resource { resource: ResourceContents, annotations: std.Option<Annotations>, meta: str } }
```

One block of content in a tool result or prompt message (`ContentBlock` in the schema).

- `Image.data str`: Base64-encoded image data.
- `Audio.data str`: Base64-encoded audio data.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-Content">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-Content-text" data-of="bloody_mcp.Content"><a class="ref-name" href="#bloody_mcp-Content-text">bloody_mcp.Content.text</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L250" target="_blank" rel="noopener" title="bloody_mcp.Content.text on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.Content.text(move text: str) -> Content
```

A text content block.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-Handled"><a class="ref-name" href="#bloody_mcp-Handled">bloody_mcp.Handled</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/server.blood#L111" target="_blank" rel="noopener" title="bloody_mcp.Handled on GitHub">pkg/bloody_mcp/server.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.Handled { Notification, Result, Rejected (i32), Error (i32) }
```

What `handle` did with one message.

- `Notification`: The message was a notification; nothing was written.
- `Result`: A result was written.
- `Rejected (i32)`: The request was refused before reaching the handler: malformed, at another version, or for a method the server doesn't offer. An error response with this code was written.
- `Error (i32)`: The handler failed; an error response with this code was written.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-LogLevel"><a class="ref-name" href="#bloody_mcp-LogLevel">bloody_mcp.LogLevel</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L397" target="_blank" rel="noopener" title="bloody_mcp.LogLevel on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.LogLevel { Debug, Info, Notice, Warning, Error, Critical, Alert, Emergency }
```

A log severity, least severe first (RFC 5424).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Received"><a class="ref-name" href="#bloody_mcp-Received">bloody_mcp.Received</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L54" target="_blank" rel="noopener" title="bloody_mcp.Received on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.Received<R> { Result (R), Notification (jsonrpc.Notification), InputRequired (InputRequired), Resend (jsonrpc.Error), Other }
```

What one incoming message meant for the request waiting on it.

- `Result (R)`: The request's result.
- `Notification (jsonrpc.Notification)`: A notification, such as `notifications/progress` for this request.
- `InputRequired (InputRequired)`: The server needs input before it can answer; retry with `Caller.retry`.
- `Resend (jsonrpc.Error)`: The server refused the protocol version with this error but lists this client's as supported; send the request again, once.
- `Other`: Anything else, such as a response to another request; skip it.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Role"><a class="ref-name" href="#bloody_mcp-Role">bloody_mcp.Role</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L153" target="_blank" rel="noopener" title="bloody_mcp.Role on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.Role { User, Assistant }
```

Who a prompt message comes from.



<!-- /untrusted -->


## Services

<div class="ref-item" id="bloody_mcp-ClientHandler"><a class="ref-name" href="#bloody_mcp-ClientHandler">bloody_mcp.ClientHandler</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L179" target="_blank" rel="noopener" title="bloody_mcp.ClientHandler on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub service bloody_mcp.ClientHandler default ClientHandler.Refuse
```

What a client needs from the app or its user: answers to a server's input requests
(elicitation, sampling and roots), and signing in when a server requires authorization.
Override `ClientHandler.answer` in a layer and declare the matching capabilities with
`Caller.with_capabilities`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-Handler"><a class="ref-name" href="#bloody_mcp-Handler">bloody_mcp.Handler</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/server.blood#L15" target="_blank" rel="noopener" title="bloody_mcp.Handler on GitHub">pkg/bloody_mcp/server.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub shareable service bloody_mcp.Handler
```

What an MCP server does, one operation per protocol method. Write a layer for it and
override the operations for the features your server offers; the rest keep their default
bodies, which report nothing (for lists) or fail (for reads and calls). A layer can declare
its own `needs`, such as `std.sys.Fs`, the way any Blood layer does.

A feature is only reachable when `info` lists it in `capabilities`.



<!-- /untrusted -->


## Layers

<div class="ref-item" id="bloody_mcp-ClientHandler-Refuse"><a class="ref-name" href="#bloody_mcp-ClientHandler-Refuse">bloody_mcp.ClientHandler.Refuse</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L200" target="_blank" rel="noopener" title="bloody_mcp.ClientHandler.Refuse on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.ClientHandler.Refuse: ClientHandler
```

Answers no input request.



<!-- /untrusted -->


## Functions

<div class="ref-item" id="bloody_mcp-audit_tools"><a class="ref-name" href="#bloody_mcp-audit_tools">bloody_mcp.audit_tools</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/audit.blood#L8" target="_blank" rel="noopener" title="bloody_mcp.audit_tools on GitHub">pkg/bloody_mcp/audit.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.audit_tools(tools: Vec<Tool>) -> Vec<str>
```

What is wrong with `tools`, one line per problem, empty when nothing is: names that are not
1 to 128 of `A-Z a-z 0-9 _ - .` or that repeat, an `input_schema` that is not a JSON object
with `"type": "object"`, and an `output_schema` or `meta` that is set but not a JSON object.
Run it in a test over the handler's tools. `bloody_mcp.http.audit_tools` also checks `x-mcp-header`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-closed_before_answer"><a class="ref-name" href="#bloody_mcp-closed_before_answer">bloody_mcp.closed_before_answer</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L253" target="_blank" rel="noopener" title="bloody_mcp.closed_before_answer on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.closed_before_answer(method: str) -> jsonrpc.Error
```

The error for a server that stopped before answering `method`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-handle"><a class="ref-name" href="#bloody_mcp-handle">bloody_mcp.handle</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/server.blood#L175" target="_blank" rel="noopener" title="bloody_mcp.handle on GitHub">pkg/bloody_mcp/server.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.handle(payload: [u8], mut out: std.bytes.Bytes) -> Handled needs { Handler }
```

Answers one JSON-RPC message, appending the response (without a trailing newline) to `out`.
Batches are refused: MCP sends one message at a time. Use `handle_with` to send what a tool
reports through its `Context`.



<!-- /untrusted -->

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, jsonrpc.RpcError }" data-dep="bloody_mcp" data-add="blood pkg add github:dbettin/bloody-mcp --rev 13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f --path pkg/bloody_mcp --name bloody_mcp" data-top>Example</p>

```blood show
priv layer Greeter: bloody_mcp.Handler {
    fn info() -> bloody_mcp.ServerInfo {
        bloody_mcp.ServerInfo {
            implementation: bloody_mcp.Implementation { name: "greeter", version: "1.0.0" },
            capabilities: bloody_mcp.ServerCapabilities {}.with_tools(),
        }
    }

    fn call_tool(params: bloody_mcp.CallToolParams, mut _ctx: bloody_mcp.Context) -> bloody_mcp.CallToolResult fails { jsonrpc.RpcError } {
        if params.name != "greet" { fail bloody_mcp.unknown_tool(params.name) }
        bloody_mcp.CallToolResult.text("Hello!")
    }
}
```

```blood show
let request = r#"{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"greet","_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}}}}"#
let out = std.bytes.Bytes.new()
provide { Greeter } {
    let handled = bloody_mcp.handle(request, mut out)
    std.sys.Stdio.write_out("${std.text.show(handled)}\n")?
}
std.sys.Stdio.write_out("${out.to_str()?}\n")?
```

<div class="ref-item" id="bloody_mcp-handle_with"><a class="ref-name" href="#bloody_mcp-handle_with">bloody_mcp.handle_with</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/server.blood#L184" target="_blank" rel="noopener" title="bloody_mcp.handle_with on GitHub">pkg/bloody_mcp/server.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.handle_with(payload: [u8], mut out: std.bytes.Bytes, mut ctx: Context) -> Handled needs { Handler }
```

Like `handle`, collecting in `ctx` the progress and changes the request reports, for the
transport to send.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-invalid_arguments"><a class="ref-name" href="#bloody_mcp-invalid_arguments">bloody_mcp.invalid_arguments</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/args.blood#L225" target="_blank" rel="noopener" title="bloody_mcp.invalid_arguments on GitHub">pkg/bloody_mcp/args.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.invalid_arguments(tool: str, message: str) -> jsonrpc.RpcError
```

The error a `tools/call` fails with when its arguments are wrong: `message` says what is
wrong with them. `handle` answers it as a tool error result, so the model sees the message.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-listen"><a class="ref-name" href="#bloody_mcp-listen">bloody_mcp.listen</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L440" target="_blank" rel="noopener" title="bloody_mcp.listen on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.listen(payload: [u8], mut ctx: Context) -> Subscription needs { Handler } fails { jsonrpc.RpcError }
```

Opens a subscription for the `subscriptions/listen` request `payload`, keeping only the
notifications the server's capabilities offer: list changes where `listChanged` is set (for
event types, in the events extension's settings), and resource updates where
`resources.subscribe` is. `Handler.listen` then narrows them for the caller in `ctx`. Fails
as `handle` would for a request it refuses.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-missing_client_capability"><a class="ref-name" href="#bloody_mcp-missing_client_capability">bloody_mcp.missing_client_capability</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L389" target="_blank" rel="noopener" title="bloody_mcp.missing_client_capability on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.missing_client_capability(capability: str) -> jsonrpc.RpcError
```

The error for a request that needs a client capability the client didn't declare.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-missing_extension"><a class="ref-name" href="#bloody_mcp-missing_extension">bloody_mcp.missing_extension</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L383" target="_blank" rel="noopener" title="bloody_mcp.missing_extension on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.missing_extension(id: str) -> jsonrpc.RpcError
```

The error for a request that needs the extension `id`, which the client didn't declare.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-peek_request"><a class="ref-name" href="#bloody_mcp-peek_request">bloody_mcp.peek_request</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/server.blood#L139" target="_blank" rel="noopener" title="bloody_mcp.peek_request on GitHub">pkg/bloody_mcp/server.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.peek_request(payload: [u8]) -> Option<RequestHead>
```

Reads the routing fields of one JSON-RPC message, or `.None` when it isn't a JSON object
with a string `method`.



<!-- /untrusted -->

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError, std.Malformed, jsonrpc.RpcError }" data-dep="bloody_mcp" data-add="blood pkg add github:dbettin/bloody-mcp --rev 13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f --path pkg/bloody_mcp --name bloody_mcp">Example</p>

```blood show
let body = r#"{"jsonrpc":"2.0","id":7,"method":"resources/read","params":{"uri":"memo://hello"}}"#
if bloody_mcp.peek_request(body) is .Some(head) {
    std.sys.Stdio.write_out("${head.method} ${head.name ?? "-"}\n")?
}
std.sys.Stdio.write_out("${std.text.show(bloody_mcp.peek_request("not json"))}\n")?
```

<div class="ref-item" id="bloody_mcp-resource_not_found"><a class="ref-name" href="#bloody_mcp-resource_not_found">bloody_mcp.resource_not_found</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/server.blood#L95" target="_blank" rel="noopener" title="bloody_mcp.resource_not_found on GitHub">pkg/bloody_mcp/server.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.resource_not_found(uri: str) -> jsonrpc.RpcError
```

The error for a `resources/read` of a URI the server can't read (Invalid params, as
2026-07-28 requires).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-unknown_prompt"><a class="ref-name" href="#bloody_mcp-unknown_prompt">bloody_mcp.unknown_prompt</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/server.blood#L105" target="_blank" rel="noopener" title="bloody_mcp.unknown_prompt on GitHub">pkg/bloody_mcp/server.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.unknown_prompt(name: str) -> jsonrpc.RpcError
```

The error for a `prompts/get` naming a prompt the server doesn't have (Invalid params).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-unknown_tool"><a class="ref-name" href="#bloody_mcp-unknown_tool">bloody_mcp.unknown_tool</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/server.blood#L89" target="_blank" rel="noopener" title="bloody_mcp.unknown_tool on GitHub">pkg/bloody_mcp/server.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.unknown_tool(name: str) -> jsonrpc.RpcError
```

The error for a `tools/call` naming a tool the server doesn't have (Invalid params).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-watch_changes"><a class="ref-name" href="#bloody_mcp-watch_changes">bloody_mcp.watch_changes</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L108" target="_blank" rel="noopener" title="bloody_mcp.watch_changes on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.watch_changes(move changes: std.sync.Sink<Change>, move stop: std.tasks.CancelSource) needs { Handler }
```

Runs `Handler.watch` with a `Watch` that sends changes to `changes` until `stop` is
cancelled. For transports.



<!-- /untrusted -->


## Constants

<div class="ref-item" id="bloody_mcp-DEFAULT_TIMEOUT"><a class="ref-name" href="#bloody_mcp-DEFAULT_TIMEOUT">bloody_mcp.DEFAULT_TIMEOUT</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L258" target="_blank" rel="noopener" title="bloody_mcp.DEFAULT_TIMEOUT on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.DEFAULT_TIMEOUT: std.time.Duration
```

How long a `Client` waits for each message unless told otherwise.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ERR_HEADER_MISMATCH"><a class="ref-name" href="#bloody_mcp-ERR_HEADER_MISMATCH">bloody_mcp.ERR_HEADER_MISMATCH</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L27" target="_blank" rel="noopener" title="bloody_mcp.ERR_HEADER_MISMATCH on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ERR_HEADER_MISMATCH: i32
```

The header mirrors of request fields on Streamable HTTP don't match the body.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ERR_MISSING_REQUIRED_CLIENT_CAPABILITY"><a class="ref-name" href="#bloody_mcp-ERR_MISSING_REQUIRED_CLIENT_CAPABILITY">bloody_mcp.ERR_MISSING_REQUIRED_CLIENT_CAPABILITY</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L29" target="_blank" rel="noopener" title="bloody_mcp.ERR_MISSING_REQUIRED_CLIENT_CAPABILITY on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ERR_MISSING_REQUIRED_CLIENT_CAPABILITY: i32
```

The server needs a client capability the request did not declare.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-ERR_UNSUPPORTED_PROTOCOL_VERSION"><a class="ref-name" href="#bloody_mcp-ERR_UNSUPPORTED_PROTOCOL_VERSION">bloody_mcp.ERR_UNSUPPORTED_PROTOCOL_VERSION</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L31" target="_blank" rel="noopener" title="bloody_mcp.ERR_UNSUPPORTED_PROTOCOL_VERSION on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.ERR_UNSUPPORTED_PROTOCOL_VERSION: i32
```

The server does not support the request's protocol version.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-LATEST_PROTOCOL_VERSION"><a class="ref-name" href="#bloody_mcp-LATEST_PROTOCOL_VERSION">bloody_mcp.LATEST_PROTOCOL_VERSION</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L15" target="_blank" rel="noopener" title="bloody_mcp.LATEST_PROTOCOL_VERSION on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.LATEST_PROTOCOL_VERSION: str
```

The protocol revision this SDK speaks: the stateless revision, with no `initialize`
handshake. Every request carries its version in `_meta`. Earlier revisions are not supported.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-MAX_ARGUMENTS"><a class="ref-name" href="#bloody_mcp-MAX_ARGUMENTS">bloody_mcp.MAX_ARGUMENTS</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/server.blood#L320" target="_blank" rel="noopener" title="bloody_mcp.MAX_ARGUMENTS on GitHub">pkg/bloody_mcp/server.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.MAX_ARGUMENTS: u64
```

The most string arguments `prompts/get` and `completion/complete` accept. Their arguments
decode into a `Map`, whose fixed hash a client could flood with colliding keys.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-MAX_INPUT_ROUNDS"><a class="ref-name" href="#bloody_mcp-MAX_INPUT_ROUNDS">bloody_mcp.MAX_INPUT_ROUNDS</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood#L250" target="_blank" rel="noopener" title="bloody_mcp.MAX_INPUT_ROUNDS on GitHub">pkg/bloody_mcp/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.MAX_INPUT_ROUNDS: u64
```

The most rounds of input a client gives one request before giving up.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-MAX_RESOURCE_SUBSCRIPTIONS"><a class="ref-name" href="#bloody_mcp-MAX_RESOURCE_SUBSCRIPTIONS">bloody_mcp.MAX_RESOURCE_SUBSCRIPTIONS</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L422" target="_blank" rel="noopener" title="bloody_mcp.MAX_RESOURCE_SUBSCRIPTIONS on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.MAX_RESOURCE_SUBSCRIPTIONS: u64
```

The most resource URIs one `subscriptions/listen` may name.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-META_CLIENT_CAPABILITIES"><a class="ref-name" href="#bloody_mcp-META_CLIENT_CAPABILITIES">bloody_mcp.META_CLIENT_CAPABILITIES</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L20" target="_blank" rel="noopener" title="bloody_mcp.META_CLIENT_CAPABILITIES on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.META_CLIENT_CAPABILITIES: str
```

`_meta` key carrying a request's client capabilities.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-META_CLIENT_INFO"><a class="ref-name" href="#bloody_mcp-META_CLIENT_INFO">bloody_mcp.META_CLIENT_INFO</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L22" target="_blank" rel="noopener" title="bloody_mcp.META_CLIENT_INFO on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.META_CLIENT_INFO: str
```

`_meta` key carrying the client's identity.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-META_LOG_LEVEL"><a class="ref-name" href="#bloody_mcp-META_LOG_LEVEL">bloody_mcp.META_LOG_LEVEL</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L8" target="_blank" rel="noopener" title="bloody_mcp.META_LOG_LEVEL on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.META_LOG_LEVEL: str
```

`_meta` key naming the least severe log level a request wants to hear.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-META_PROTOCOL_VERSION"><a class="ref-name" href="#bloody_mcp-META_PROTOCOL_VERSION">bloody_mcp.META_PROTOCOL_VERSION</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L18" target="_blank" rel="noopener" title="bloody_mcp.META_PROTOCOL_VERSION on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.META_PROTOCOL_VERSION: str
```

`_meta` key carrying a request's protocol version.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-META_SERVER_INFO"><a class="ref-name" href="#bloody_mcp-META_SERVER_INFO">bloody_mcp.META_SERVER_INFO</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood#L24" target="_blank" rel="noopener" title="bloody_mcp.META_SERVER_INFO on GitHub">pkg/bloody_mcp/types.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.META_SERVER_INFO: str
```

`_meta` key carrying the server's identity on results.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-META_SUBSCRIPTION_ID"><a class="ref-name" href="#bloody_mcp-META_SUBSCRIPTION_ID">bloody_mcp.META_SUBSCRIPTION_ID</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood#L6" target="_blank" rel="noopener" title="bloody_mcp.META_SUBSCRIPTION_ID on GitHub">pkg/bloody_mcp/notify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.META_SUBSCRIPTION_ID: str
```

`_meta` key naming the `subscriptions/listen` request a notification belongs to.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-STATE_TTL"><a class="ref-name" href="#bloody_mcp-STATE_TTL">bloody_mcp.STATE_TTL</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/mrtr.blood#L76" target="_blank" rel="noopener" title="bloody_mcp.STATE_TTL on GitHub">pkg/bloody_mcp/mrtr.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.STATE_TTL: std.time.Duration
```

How long a sealed `requestState` stays valid.



<!-- /untrusted -->


## Trait implementations

<p class="ref-impls"><code id="bloody_mcp-Args_for_Option">impl&lt;T: Args> Args for std.Option&lt;T></code> <code id="bloody_mcp-Args_for_Vec">impl&lt;T: Args> Args for std.Vec&lt;T></code> <code id="bloody_mcp-Eq_for_Annotations">Eq for bloody_mcp.Annotations</code> <code id="bloody_mcp-Eq_for_AuthInfo">Eq for bloody_mcp.AuthInfo</code> <code id="bloody_mcp-Eq_for_CallToolParams">Eq for bloody_mcp.CallToolParams</code> <code id="bloody_mcp-Eq_for_CallToolResult">Eq for bloody_mcp.CallToolResult</code> <code id="bloody_mcp-Eq_for_Change">Eq for bloody_mcp.Change</code> <code id="bloody_mcp-Eq_for_CompleteArgument">Eq for bloody_mcp.CompleteArgument</code> <code id="bloody_mcp-Eq_for_CompleteContext">Eq for bloody_mcp.CompleteContext</code> <code id="bloody_mcp-Eq_for_CompleteParams">Eq for bloody_mcp.CompleteParams</code> <code id="bloody_mcp-Eq_for_CompleteRef">Eq for bloody_mcp.CompleteRef</code> <code id="bloody_mcp-Eq_for_CompleteResult">Eq for bloody_mcp.CompleteResult</code> <code id="bloody_mcp-Eq_for_Completion">Eq for bloody_mcp.Completion</code> <code id="bloody_mcp-Eq_for_Content">Eq for bloody_mcp.Content</code> <code id="bloody_mcp-Eq_for_DiscoverResult">Eq for bloody_mcp.DiscoverResult</code> <code id="bloody_mcp-Eq_for_GetPromptParams">Eq for bloody_mcp.GetPromptParams</code> <code id="bloody_mcp-Eq_for_GetPromptResult">Eq for bloody_mcp.GetPromptResult</code> <code id="bloody_mcp-Eq_for_Handled">Eq for bloody_mcp.Handled</code> <code id="bloody_mcp-Eq_for_Icon">Eq for bloody_mcp.Icon</code> <code id="bloody_mcp-Eq_for_Implementation">Eq for bloody_mcp.Implementation</code> <code id="bloody_mcp-Eq_for_InputRequest">Eq for bloody_mcp.InputRequest</code> <code id="bloody_mcp-Eq_for_InputRequired">Eq for bloody_mcp.InputRequired</code> <code id="bloody_mcp-Eq_for_ListChanged">Eq for bloody_mcp.ListChanged</code> <code id="bloody_mcp-Eq_for_ListenParams">Eq for bloody_mcp.ListenParams</code> <code id="bloody_mcp-Eq_for_ListParams">Eq for bloody_mcp.ListParams</code> <code id="bloody_mcp-Eq_for_ListPromptsResult">Eq for bloody_mcp.ListPromptsResult</code> <code id="bloody_mcp-Eq_for_ListResourcesResult">Eq for bloody_mcp.ListResourcesResult</code> <code id="bloody_mcp-Eq_for_ListResourceTemplatesResult">Eq for bloody_mcp.ListResourceTemplatesResult</code> <code id="bloody_mcp-Eq_for_ListToolsResult">Eq for bloody_mcp.ListToolsResult</code> <code id="bloody_mcp-Eq_for_LogLevel">Eq for bloody_mcp.LogLevel</code> <code id="bloody_mcp-Eq_for_Outgoing">Eq for bloody_mcp.Outgoing</code> <code id="bloody_mcp-Eq_for_Progress">Eq for bloody_mcp.Progress</code> <code id="bloody_mcp-Eq_for_Prompt">Eq for bloody_mcp.Prompt</code> <code id="bloody_mcp-Eq_for_PromptArgument">Eq for bloody_mcp.PromptArgument</code> <code id="bloody_mcp-Eq_for_PromptMessage">Eq for bloody_mcp.PromptMessage</code> <code id="bloody_mcp-Eq_for_ReadResourceParams">Eq for bloody_mcp.ReadResourceParams</code> <code id="bloody_mcp-Eq_for_ReadResourceResult">Eq for bloody_mcp.ReadResourceResult</code> <code id="bloody_mcp-Eq_for_RequestHead">Eq for bloody_mcp.RequestHead</code> <code id="bloody_mcp-Eq_for_Resource">Eq for bloody_mcp.Resource</code> <code id="bloody_mcp-Eq_for_ResourceContents">Eq for bloody_mcp.ResourceContents</code> <code id="bloody_mcp-Eq_for_ResourcesCapability">Eq for bloody_mcp.ResourcesCapability</code> <code id="bloody_mcp-Eq_for_ResourceTemplate">Eq for bloody_mcp.ResourceTemplate</code> <code id="bloody_mcp-Eq_for_Role">Eq for bloody_mcp.Role</code> <code id="bloody_mcp-Eq_for_ServerCapabilities">Eq for bloody_mcp.ServerCapabilities</code> <code id="bloody_mcp-Eq_for_Subscription">Eq for bloody_mcp.Subscription</code> <code id="bloody_mcp-Eq_for_SubscriptionFilter">Eq for bloody_mcp.SubscriptionFilter</code> <code id="bloody_mcp-Eq_for_Tool">Eq for bloody_mcp.Tool</code> <code id="bloody_mcp-Eq_for_ToolAnnotations">Eq for bloody_mcp.ToolAnnotations</code> <code id="bloody_mcp-Eq_for_UnsupportedVersionData">Eq for bloody_mcp.UnsupportedVersionData</code> <code id="bloody_mcp-Json_for_Annotations">std.Json for bloody_mcp.Annotations</code> <code id="bloody_mcp-Json_for_CallToolParams">std.Json for bloody_mcp.CallToolParams</code> <code id="bloody_mcp-Json_for_CallToolResult">std.Json for bloody_mcp.CallToolResult</code> <code id="bloody_mcp-Json_for_CompleteArgument">std.Json for bloody_mcp.CompleteArgument</code> <code id="bloody_mcp-Json_for_CompleteContext">std.Json for bloody_mcp.CompleteContext</code> <code id="bloody_mcp-Json_for_CompleteParams">std.Json for bloody_mcp.CompleteParams</code> <code id="bloody_mcp-Json_for_CompleteRef">std.Json for bloody_mcp.CompleteRef</code> <code id="bloody_mcp-Json_for_CompleteResult">std.Json for bloody_mcp.CompleteResult</code> <code id="bloody_mcp-Json_for_Completion">std.Json for bloody_mcp.Completion</code> <code id="bloody_mcp-Json_for_Content">std.Json for bloody_mcp.Content</code> <code id="bloody_mcp-Json_for_DiscoverResult">std.Json for bloody_mcp.DiscoverResult</code> <code id="bloody_mcp-Json_for_GetPromptParams">std.Json for bloody_mcp.GetPromptParams</code> <code id="bloody_mcp-Json_for_GetPromptResult">std.Json for bloody_mcp.GetPromptResult</code> <code id="bloody_mcp-Json_for_Icon">std.Json for bloody_mcp.Icon</code> <code id="bloody_mcp-Json_for_Implementation">std.Json for bloody_mcp.Implementation</code> <code id="bloody_mcp-Json_for_InputRequest">std.Json for bloody_mcp.InputRequest</code> <code id="bloody_mcp-Json_for_InvalidArguments">std.Json for bloody_mcp.InvalidArguments</code> <code id="bloody_mcp-Json_for_ListChanged">std.Json for bloody_mcp.ListChanged</code> <code id="bloody_mcp-Json_for_ListenParams">std.Json for bloody_mcp.ListenParams</code> <code id="bloody_mcp-Json_for_ListParams">std.Json for bloody_mcp.ListParams</code> <code id="bloody_mcp-Json_for_ListPromptsResult">std.Json for bloody_mcp.ListPromptsResult</code> <code id="bloody_mcp-Json_for_ListResourcesResult">std.Json for bloody_mcp.ListResourcesResult</code> <code id="bloody_mcp-Json_for_ListResourceTemplatesResult">std.Json for bloody_mcp.ListResourceTemplatesResult</code> <code id="bloody_mcp-Json_for_ListToolsResult">std.Json for bloody_mcp.ListToolsResult</code> <code id="bloody_mcp-Json_for_LogLevel">std.Json for bloody_mcp.LogLevel</code> <code id="bloody_mcp-Json_for_Progress">std.Json for bloody_mcp.Progress</code> <code id="bloody_mcp-Json_for_Prompt">std.Json for bloody_mcp.Prompt</code> <code id="bloody_mcp-Json_for_PromptArgument">std.Json for bloody_mcp.PromptArgument</code> <code id="bloody_mcp-Json_for_PromptMessage">std.Json for bloody_mcp.PromptMessage</code> <code id="bloody_mcp-Json_for_ReadResourceParams">std.Json for bloody_mcp.ReadResourceParams</code> <code id="bloody_mcp-Json_for_ReadResourceResult">std.Json for bloody_mcp.ReadResourceResult</code> <code id="bloody_mcp-Json_for_Resource">std.Json for bloody_mcp.Resource</code> <code id="bloody_mcp-Json_for_ResourceContents">std.Json for bloody_mcp.ResourceContents</code> <code id="bloody_mcp-Json_for_ResourceNotFound">std.Json for bloody_mcp.ResourceNotFound</code> <code id="bloody_mcp-Json_for_ResourcesCapability">std.Json for bloody_mcp.ResourcesCapability</code> <code id="bloody_mcp-Json_for_ResourceTemplate">std.Json for bloody_mcp.ResourceTemplate</code> <code id="bloody_mcp-Json_for_Role">std.Json for bloody_mcp.Role</code> <code id="bloody_mcp-Json_for_ServerCapabilities">std.Json for bloody_mcp.ServerCapabilities</code> <code id="bloody_mcp-Json_for_SubscriptionFilter">std.Json for bloody_mcp.SubscriptionFilter</code> <code id="bloody_mcp-Json_for_Tool">std.Json for bloody_mcp.Tool</code> <code id="bloody_mcp-Json_for_ToolAnnotations">std.Json for bloody_mcp.ToolAnnotations</code> <code id="bloody_mcp-Json_for_UnsupportedVersionData">std.Json for bloody_mcp.UnsupportedVersionData</code> <code id="bloody_mcp-Show_for_Annotations">Show for bloody_mcp.Annotations</code> <code id="bloody_mcp-Show_for_AuthInfo">std.Show for bloody_mcp.AuthInfo</code> <code id="bloody_mcp-Show_for_CallToolParams">Show for bloody_mcp.CallToolParams</code> <code id="bloody_mcp-Show_for_CallToolResult">Show for bloody_mcp.CallToolResult</code> <code id="bloody_mcp-Show_for_Change">Show for bloody_mcp.Change</code> <code id="bloody_mcp-Show_for_CompleteArgument">Show for bloody_mcp.CompleteArgument</code> <code id="bloody_mcp-Show_for_CompleteContext">Show for bloody_mcp.CompleteContext</code> <code id="bloody_mcp-Show_for_CompleteParams">Show for bloody_mcp.CompleteParams</code> <code id="bloody_mcp-Show_for_CompleteRef">Show for bloody_mcp.CompleteRef</code> <code id="bloody_mcp-Show_for_CompleteResult">Show for bloody_mcp.CompleteResult</code> <code id="bloody_mcp-Show_for_Completion">Show for bloody_mcp.Completion</code> <code id="bloody_mcp-Show_for_Content">Show for bloody_mcp.Content</code> <code id="bloody_mcp-Show_for_DiscoverResult">Show for bloody_mcp.DiscoverResult</code> <code id="bloody_mcp-Show_for_GetPromptParams">Show for bloody_mcp.GetPromptParams</code> <code id="bloody_mcp-Show_for_GetPromptResult">Show for bloody_mcp.GetPromptResult</code> <code id="bloody_mcp-Show_for_Handled">Show for bloody_mcp.Handled</code> <code id="bloody_mcp-Show_for_Icon">Show for bloody_mcp.Icon</code> <code id="bloody_mcp-Show_for_Implementation">Show for bloody_mcp.Implementation</code> <code id="bloody_mcp-Show_for_InputRequest">Show for bloody_mcp.InputRequest</code> <code id="bloody_mcp-Show_for_InputRequired">Show for bloody_mcp.InputRequired</code> <code id="bloody_mcp-Show_for_ListChanged">Show for bloody_mcp.ListChanged</code> <code id="bloody_mcp-Show_for_ListenParams">Show for bloody_mcp.ListenParams</code> <code id="bloody_mcp-Show_for_ListParams">Show for bloody_mcp.ListParams</code> <code id="bloody_mcp-Show_for_ListPromptsResult">Show for bloody_mcp.ListPromptsResult</code> <code id="bloody_mcp-Show_for_ListResourcesResult">Show for bloody_mcp.ListResourcesResult</code> <code id="bloody_mcp-Show_for_ListResourceTemplatesResult">Show for bloody_mcp.ListResourceTemplatesResult</code> <code id="bloody_mcp-Show_for_ListToolsResult">Show for bloody_mcp.ListToolsResult</code> <code id="bloody_mcp-Show_for_LogLevel">Show for bloody_mcp.LogLevel</code> <code id="bloody_mcp-Show_for_Outgoing">Show for bloody_mcp.Outgoing</code> <code id="bloody_mcp-Show_for_Progress">Show for bloody_mcp.Progress</code> <code id="bloody_mcp-Show_for_Prompt">Show for bloody_mcp.Prompt</code> <code id="bloody_mcp-Show_for_PromptArgument">Show for bloody_mcp.PromptArgument</code> <code id="bloody_mcp-Show_for_PromptMessage">Show for bloody_mcp.PromptMessage</code> <code id="bloody_mcp-Show_for_ReadResourceParams">Show for bloody_mcp.ReadResourceParams</code> <code id="bloody_mcp-Show_for_ReadResourceResult">Show for bloody_mcp.ReadResourceResult</code> <code id="bloody_mcp-Show_for_RequestHead">Show for bloody_mcp.RequestHead</code> <code id="bloody_mcp-Show_for_Resource">Show for bloody_mcp.Resource</code> <code id="bloody_mcp-Show_for_ResourceContents">Show for bloody_mcp.ResourceContents</code> <code id="bloody_mcp-Show_for_ResourcesCapability">Show for bloody_mcp.ResourcesCapability</code> <code id="bloody_mcp-Show_for_ResourceTemplate">Show for bloody_mcp.ResourceTemplate</code> <code id="bloody_mcp-Show_for_Role">Show for bloody_mcp.Role</code> <code id="bloody_mcp-Show_for_ServerCapabilities">Show for bloody_mcp.ServerCapabilities</code> <code id="bloody_mcp-Show_for_Subscription">Show for bloody_mcp.Subscription</code> <code id="bloody_mcp-Show_for_SubscriptionFilter">Show for bloody_mcp.SubscriptionFilter</code> <code id="bloody_mcp-Show_for_Tool">Show for bloody_mcp.Tool</code> <code id="bloody_mcp-Show_for_ToolAnnotations">Show for bloody_mcp.ToolAnnotations</code> <code id="bloody_mcp-Show_for_UnsupportedVersionData">Show for bloody_mcp.UnsupportedVersionData</code></p>


## Files

| File | Items |
|---|---|
| [pkg/bloody_mcp/args.blood](https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/args.blood) | 6 |
| [pkg/bloody_mcp/audit.blood](https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/audit.blood) | 1 |
| [pkg/bloody_mcp/client.blood](https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/client.blood) | 32 |
| [pkg/bloody_mcp/mrtr.blood](https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/mrtr.blood) | 12 |
| [pkg/bloody_mcp/notify.blood](https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/notify.blood) | 55 |
| [pkg/bloody_mcp/server.blood](https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/server.blood) | 11 |
| [pkg/bloody_mcp/types.blood](https://github.com/dbettin/bloody-mcp/blob/13d7dd8b54e6ab5d3f05add9f3f143789c4cbb0f/pkg/bloody_mcp/types.blood) | 61 |
