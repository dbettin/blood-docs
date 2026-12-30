---
title: bloody_mcp.http
description: The MCP Streamable HTTP transport (2026-07-28) over Blood's `http` package. 94 public items.
---

<!-- untrusted -->

The MCP Streamable HTTP transport (2026-07-28) over Blood's `http` package.

<!-- /untrusted -->

```sh
blood pkg add github:dbettin/bloody-mcp --rev 680cad14304242cf0f7d1fac5a85b4777723e123 --path pkg/bloody_mcp/http --name bloody_mcp.http
```

## API

Generated with `blood map` and `blood show` from blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="bloody_mcp-http-Auth"><a class="ref-name" href="#bloody_mcp-http-Auth">bloody_mcp.http.Auth</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/auth.blood#L7" target="_blank" rel="noopener" title="bloody_mcp.http.Auth on GitHub">pkg/bloody_mcp/http/auth.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.http.Auth { resource: str, authorization_servers: std.Vec<str>, scopes_supported: std.Vec<str>, required_scopes: std.Vec<str>, scope_hierarchy: std.Vec<(str, std.Vec<str>)>, resource_name: std.Option<str> }
```

How the endpoint is protected. Set it as `Options.auth` and verify tokens in a `Tokens`
layer.

- `resource: str`: The endpoint's canonical URL, such as `https://api.example.com/mcp`. Tokens must have been issued for it.
- `authorization_servers: std.Vec<str>`: The authorization servers that issue tokens for it, by issuer URL. At least one.
- `scopes_supported: std.Vec<str>`: Scopes clients may request, published in the metadata.
- `required_scopes: std.Vec<str>`: Scopes every token must carry.
- `scope_hierarchy: std.Vec<(str, std.Vec<str>)>`: Scopes that include others, such as `("notes:admin", ["notes:read", "notes:write"])`. A token with the first counts as having the rest, and [`bloody_mcp.AuthInfo`](bloody_mcp.html#bloody_mcp-AuthInfo) lists them all.
- `resource_name: std.Option<str>`: A human-readable name for the resource.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client"><a class="ref-name" href="#bloody_mcp-http-Client">bloody_mcp.http.Client</a><a class="ref-of" href="#of-bloody_mcp-http-Client">22 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L14" target="_blank" rel="noopener" title="bloody_mcp.http.Client on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.http.Client
```

An MCP client for the Streamable HTTP endpoint at one URL.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-http-Client">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-http-Client-call_tool" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-call_tool">bloody_mcp.http.Client.call_tool</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L107" target="_blank" rel="noopener" title="bloody_mcp.http.Client.call_tool on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.call_tool(mut c: Client, name: str, arguments: str = "") -> bloody_mcp.Tool.Result needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

`tools/call`: calls tool `name` with `arguments`, a JSON object as text (`""` for none).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-call_tool_with" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-call_tool_with">bloody_mcp.http.Client.call_tool_with</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L114" target="_blank" rel="noopener" title="bloody_mcp.http.Client.call_tool_with on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.call_tool_with(mut c: Client, name: str, arguments: str, on_notification: jsonrpc.Notification -> ()) -> bloody_mcp.Tool.Result needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

`tools/call` asking for progress: `on_notification` sees each notification the server
streams while the tool runs, such as `notifications/progress` (read it with
[`bloody_mcp.Progress.from_notification`](bloody_mcp.html#bloody_mcp-Progress-from_notification)).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-discover" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-discover">bloody_mcp.http.Client.discover</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L89" target="_blank" rel="noopener" title="bloody_mcp.http.Client.discover on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.discover(mut c: Client) -> bloody_mcp.DiscoverResult needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

`server/discover`: the server's supported versions, capabilities and instructions.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-get_prompt" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-get_prompt">bloody_mcp.http.Client.get_prompt</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L180" target="_blank" rel="noopener" title="bloody_mcp.http.Client.get_prompt on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.get_prompt(mut c: Client, name: str, arguments: Map<str, str> = Map.new()) -> bloody_mcp.Prompt.Result needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

`prompts/get`: prompt `name` filled in with `arguments`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-list_prompts" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-list_prompts">bloody_mcp.http.Client.list_prompts</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L175" target="_blank" rel="noopener" title="bloody_mcp.http.Client.list_prompts on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.list_prompts(mut c: Client, cursor: Option<str> = .None) -> bloody_mcp.Prompt.Page needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

`prompts/list`: one page of prompts, starting at `cursor`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-list_resource_templates" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-list_resource_templates">bloody_mcp.http.Client.list_resource_templates</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L165" target="_blank" rel="noopener" title="bloody_mcp.http.Client.list_resource_templates on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.list_resource_templates(mut c: Client, cursor: Option<str> = .None) -> bloody_mcp.Resource.Template.Page needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

`resources/templates/list`: one page of resource templates, starting at `cursor`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-list_resources" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-list_resources">bloody_mcp.http.Client.list_resources</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L160" target="_blank" rel="noopener" title="bloody_mcp.http.Client.list_resources on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.list_resources(mut c: Client, cursor: Option<str> = .None) -> bloody_mcp.Resource.Page needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

`resources/list`: one page of resources, starting at `cursor`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-list_tools" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-list_tools">bloody_mcp.http.Client.list_tools</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L94" target="_blank" rel="noopener" title="bloody_mcp.http.Client.list_tools on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.list_tools(mut c: Client, cursor: Option<str> = .None) -> bloody_mcp.Tool.Page needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

`tools/list`: one page of tools, starting at `cursor`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-listen" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-listen">bloody_mcp.http.Client.listen</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L269" target="_blank" rel="noopener" title="bloody_mcp.http.Client.listen on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.listen(mut c: Client, filter: bloody_mcp.Subscription.Filter, on_notification: jsonrpc.Notification -> bool) needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

Opens a `subscriptions/listen` stream asking for the notifications in `filter`, and passes
each notification on it to `on_notification` until that returns `false` or the server ends
the subscription. The first is `notifications/subscriptions/acknowledged`, naming the kinds
the server agreed to send.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-new" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-new">bloody_mcp.http.Client.new</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L31" target="_blank" rel="noopener" title="bloody_mcp.http.Client.new on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.new(url: str, move info: bloody_mcp.Implementation) -> Client
```

A client for the endpoint at `url` that identifies itself as `info`. Cleartext `http://` and
private addresses are allowed only when `url` names a loopback host (`localhost`,
`127.0.0.1` or `[::1]`).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-read_resource" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-read_resource">bloody_mcp.http.Client.read_resource</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L170" target="_blank" rel="noopener" title="bloody_mcp.http.Client.read_resource on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.read_resource(mut c: Client, uri: str) -> bloody_mcp.Resource.Result needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

`resources/read`: the contents of the resource at `uri`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-request" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-request">bloody_mcp.http.Client.request</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L186" target="_blank" rel="noopener" title="bloody_mcp.http.Client.request on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.request<R: std.Json>(mut c: Client, method: str, params: str) -> R needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

Sends `method` with `params` (a JSON object as text) and decodes its result as `R`,
skipping any notifications streamed before it.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-request_with" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-request_with">bloody_mcp.http.Client.request_with</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L193" target="_blank" rel="noopener" title="bloody_mcp.http.Client.request_with on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.request_with<R: std.Json>(mut c: Client, method: str, params: str, progress: bool, on_notification: jsonrpc.Notification -> ()) -> R needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

Sends `method` with `params` and decodes its result as `R`, passing each notification
streamed before the result to `on_notification`. With `progress`, the request asks for
`notifications/progress`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-request_with_headers" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-request_with_headers">bloody_mcp.http.Client.request_with_headers</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L205" target="_blank" rel="noopener" title="bloody_mcp.http.Client.request_with_headers on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.request_with_headers<R: std.Json>(mut c: Client, method: str, params: str, headers: Vec<(str, str)>) -> R needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

Sends `method` with `params`, adding `headers` to each `POST`, and decodes its result as `R`.
For headers a revision or extension defines, such as `bloody_mcp.preview`'s version tag.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-server_info" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-server_info">bloody_mcp.http.Client.server_info</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L84" target="_blank" rel="noopener" title="bloody_mcp.http.Client.server_info on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.server_info(c: Client) -> Option<bloody_mcp.Implementation>
```

The server's identity from the `_meta` of its latest result, once it has answered.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-stream" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-stream">bloody_mcp.http.Client.stream</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L320" target="_blank" rel="noopener" title="bloody_mcp.http.Client.stream on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.stream(mut c: Client, method: str, params: str, first_wait: std.time.Duration, on_notification: jsonrpc.Notification -> Option<std.time.Duration>) -> StreamEnd needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler, std.tasks.Tasks } fails { jsonrpc.Error, http.ClientError }
```

Sends `method` as a long-lived request whose response streams notifications, such as
`events/stream`, and passes each to `on_notification`. That returns how long to wait for the
next one, or `.None` to stop; `first_wait` bounds the wait for the first. A JSON-RPC error response fails.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-with_capabilities" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-with_capabilities">bloody_mcp.http.Client.with_capabilities</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L58" target="_blank" rel="noopener" title="bloody_mcp.http.Client.with_capabilities on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.with_capabilities(move c: Client, capabilities: str) -> Client
```

The client, declaring `capabilities` (a JSON object, such as `{"elicitation":{}}`) on every
request. Answer the server's input requests in a [`bloody_mcp.ClientHandler`](bloody_mcp.html#bloody_mcp-ClientHandler) layer.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-with_config" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-with_config">bloody_mcp.http.Client.with_config</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L42" target="_blank" rel="noopener" title="bloody_mcp.http.Client.with_config on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.with_config(move c: Client, config: http.StreamConfig) -> Client
```

The client with explicit stream settings, such as `allow_http` for a server on the local
network.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-with_header" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-with_header">bloody_mcp.http.Client.with_header</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L64" target="_blank" rel="noopener" title="bloody_mcp.http.Client.with_header on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.with_header(move c: Client, name: str, value: str) -> Client
```

The client, sending header `name: value` on every request, such as
`with_header("Authorization", "Bearer $token")`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-with_oauth" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-with_oauth">bloody_mcp.http.Client.with_oauth</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L71" target="_blank" rel="noopener" title="bloody_mcp.http.Client.with_oauth on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.with_oauth(move c: Client, move oauth: OAuth) -> Client
```

The client, getting access tokens through `oauth` when the server requires authorization.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-with_protocol_version" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-with_protocol_version">bloody_mcp.http.Client.with_protocol_version</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L79" target="_blank" rel="noopener" title="bloody_mcp.http.Client.with_protocol_version on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.with_protocol_version(move c: Client, version: str) -> Client
```

The client, sending `version` as the protocol version of every request. See
[`bloody_mcp.Caller.with_protocol_version`](bloody_mcp.html#bloody_mcp-Caller-with_protocol_version).



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Client-with_timeout" data-of="bloody_mcp.http.Client"><a class="ref-name" href="#bloody_mcp-http-Client-with_timeout">bloody_mcp.http.Client.with_timeout</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L50" target="_blank" rel="noopener" title="bloody_mcp.http.Client.with_timeout on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Client.with_timeout(move c: Client, timeout: Option<std.time.Duration>) -> Client
```

The client, waiting at most `timeout` for a response to start and for each piece of
one that streams, so progress restarts the wait; `.None` waits forever. A request that times out
fails and its connection closes, which cancels it. Without this the waits are 120 and 60
seconds. `Client.listen` and `Client.stream` keep their own.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-http-Headers"><a class="ref-name" href="#bloody_mcp-http-Headers">bloody_mcp.http.Headers</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/http.blood#L368" target="_blank" rel="noopener" title="bloody_mcp.http.Headers on GitHub">pkg/bloody_mcp/http/http.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.http.Headers { host: std.Option<str>, origin: std.Option<str>, protocol_version: std.Option<str>, method: std.Option<str>, name: std.Option<str>, accept: std.Option<str>, params: std.Vec<(str, str)> }
```

The request headers the endpoint reads.

- `params: std.Vec<(str, str)>`: `Mcp-Param-*` headers by name, for the tool's `x-mcp-header` arguments.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-IdpExchange"><a class="ref-name" href="#bloody_mcp-http-IdpExchange">bloody_mcp.http.IdpExchange</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth_ext.blood#L17" target="_blank" rel="noopener" title="bloody_mcp.http.IdpExchange on GitHub">pkg/bloody_mcp/http/oauth_ext.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.http.IdpExchange { token_endpoint: str, client_id: str, client_secret: std.Option<str>, id_token: str }
```

What the client needs to trade the user's identity provider token for an identity
assertion grant (ID-JAG) at the identity provider.

- `token_endpoint: str`: The identity provider's token endpoint.
- `client_id: str`: The client's ID at the identity provider.
- `client_secret: std.Option<str>`: The client's secret at the identity provider, when it has one.
- `id_token: str`: The user's ID token from the identity provider.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-KeySet"><a class="ref-name" href="#bloody_mcp-http-KeySet">bloody_mcp.http.KeySet</a><a class="ref-of" href="#of-bloody_mcp-http-KeySet">3 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/verify.blood#L6" target="_blank" rel="noopener" title="bloody_mcp.http.KeySet on GitHub">pkg/bloody_mcp/http/verify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.http.KeySet
```

The public keys an authorization server signs tokens with.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-http-KeySet">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-http-KeySet-fetch" data-of="bloody_mcp.http.KeySet"><a class="ref-name" href="#bloody_mcp-http-KeySet-fetch">bloody_mcp.http.KeySet.fetch</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/verify.blood#L68" target="_blank" rel="noopener" title="bloody_mcp.http.KeySet.fetch on GitHub">pkg/bloody_mcp/http/verify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.KeySet.fetch(url: str, timeout: std.time.Duration = std.time.Duration { ns: 60_000_000_000 }) -> KeySet needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup } fails { jsonrpc.Error, http.ClientError }
```

The keys published at `url`, the authorization server's `jwks_uri`. Requires HTTPS except
for a loopback host. Fails when the whole fetch takes longer than `timeout`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-KeySet-len" data-of="bloody_mcp.http.KeySet"><a class="ref-name" href="#bloody_mcp-http-KeySet-len">bloody_mcp.http.KeySet.len</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/verify.blood#L76" target="_blank" rel="noopener" title="bloody_mcp.http.KeySet.len on GitHub">pkg/bloody_mcp/http/verify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.KeySet.len(s: KeySet) -> u64
```

How many keys the set holds.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-KeySet-parse" data-of="bloody_mcp.http.KeySet"><a class="ref-name" href="#bloody_mcp-http-KeySet-parse">bloody_mcp.http.KeySet.parse</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/verify.blood#L34" target="_blank" rel="noopener" title="bloody_mcp.http.KeySet.parse on GitHub">pkg/bloody_mcp/http/verify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.KeySet.parse(jwks: str) -> KeySet fails { jsonrpc.Error }
```

The keys in a JWK Set document. Keys that aren't for signatures, or aren't P-256, P-384 or
RSA keys of at least 2048 bits, are left out.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-http-OAuth"><a class="ref-name" href="#bloody_mcp-http-OAuth">bloody_mcp.http.OAuth</a><a class="ref-of" href="#of-bloody_mcp-http-OAuth">14 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth.blood#L8" target="_blank" rel="noopener" title="bloody_mcp.http.OAuth on GitHub">pkg/bloody_mcp/http/oauth.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.http.OAuth { scope: str, .. }
```

How an HTTP client gets access tokens. Give it to `Client.with_oauth`; the client runs
the flow when a server answers `401`, or `403` asking for more scopes, and retries.
The user signs in through `bloody_mcp.ClientHandler.authorize`.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-http-OAuth">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-http-OAuth-authorize" data-of="bloody_mcp.http.OAuth"><a class="ref-name" href="#bloody_mcp-http-OAuth-authorize">bloody_mcp.http.OAuth.authorize</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth.blood#L293" target="_blank" rel="noopener" title="bloody_mcp.http.OAuth.authorize on GitHub">pkg/bloody_mcp/http/oauth.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.OAuth.authorize(mut o: OAuth, server_url: str, status: u16, challenge: Option<str>) needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup, std.sys.Random, bloody_mcp.ClientHandler } fails { jsonrpc.Error, http.ClientError }
```

Gets a new access token after the server at `server_url` answered `status` with
`challenge`, its `WWW-Authenticate` header, and passes it to
`bloody_mcp.ClientHandler.save_tokens`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-OAuth-client_credentials" data-of="bloody_mcp.http.OAuth"><a class="ref-name" href="#bloody_mcp-http-OAuth-client_credentials">bloody_mcp.http.OAuth.client_credentials</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth_ext.blood#L30" target="_blank" rel="noopener" title="bloody_mcp.http.OAuth.client_credentials on GitHub">pkg/bloody_mcp/http/oauth_ext.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.OAuth.client_credentials(client_id: str, client_secret: str) -> OAuth
```

A client that authenticates as itself with the client credentials grant (SEP-1046), using
`client_id` and `client_secret` with HTTP Basic. Extension.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-OAuth-client_credentials_jwt" data-of="bloody_mcp.http.OAuth"><a class="ref-name" href="#bloody_mcp-http-OAuth-client_credentials_jwt">bloody_mcp.http.OAuth.client_credentials_jwt</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth_ext.blood#L41" target="_blank" rel="noopener" title="bloody_mcp.http.OAuth.client_credentials_jwt on GitHub">pkg/bloody_mcp/http/oauth_ext.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.OAuth.client_credentials_jwt(client_id: str, key: SigningKey) -> OAuth
```

A client that authenticates as itself with the client credentials grant, signing a client
assertion with `key` (`private_key_jwt`, RFC 7523). Extension.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-OAuth-client_metadata" data-of="bloody_mcp.http.OAuth"><a class="ref-name" href="#bloody_mcp-http-OAuth-client_metadata">bloody_mcp.http.OAuth.client_metadata</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth.blood#L105" target="_blank" rel="noopener" title="bloody_mcp.http.OAuth.client_metadata on GitHub">pkg/bloody_mcp/http/oauth.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.OAuth.client_metadata(o: OAuth) -> str fails { jsonrpc.Error }
```

The client ID metadata document to host, as `application/json`, at the URL given to
`OAuth.with_client_metadata_url`. It holds the public half of `OAuth.with_client_key`'s
key. Fails when the URL or the redirect URI isn't one the MCP specification allows.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-OAuth-enterprise" data-of="bloody_mcp.http.OAuth"><a class="ref-name" href="#bloody_mcp-http-OAuth-enterprise">bloody_mcp.http.OAuth.enterprise</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth_ext.blood#L66" target="_blank" rel="noopener" title="bloody_mcp.http.OAuth.enterprise on GitHub">pkg/bloody_mcp/http/oauth_ext.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.OAuth.enterprise(client_id: str, client_secret: str, idp: IdpExchange) -> OAuth
```

A client that gets tokens through the user's enterprise identity provider (SEP-990): it
trades the user's ID token for an ID-JAG at the provider, then the ID-JAG for an access
token at the MCP server's authorization server, authenticating there with `client_id` and
`client_secret`. Extension.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-OAuth-jwt_bearer" data-of="bloody_mcp.http.OAuth"><a class="ref-name" href="#bloody_mcp-http-OAuth-jwt_bearer">bloody_mcp.http.OAuth.jwt_bearer</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth_ext.blood#L53" target="_blank" rel="noopener" title="bloody_mcp.http.OAuth.jwt_bearer on GitHub">pkg/bloody_mcp/http/oauth_ext.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.OAuth.jwt_bearer(client_id: str, assertion: str) -> OAuth
```

A workload that trades `assertion`, a JWT from its platform, for a token with the JWT
bearer grant (RFC 7523, SEP-1933 workload identity federation). Extension.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-OAuth-new" data-of="bloody_mcp.http.OAuth"><a class="ref-name" href="#bloody_mcp-http-OAuth-new">bloody_mcp.http.OAuth.new</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth.blood#L71" target="_blank" rel="noopener" title="bloody_mcp.http.OAuth.new on GitHub">pkg/bloody_mcp/http/oauth.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.OAuth.new(redirect_uri: str, client_name: str) -> OAuth
```

A client that registers itself as `client_name` and receives the user at `redirect_uri`,
which must be HTTPS or on a loopback host.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-OAuth-with_any_issuer" data-of="bloody_mcp.http.OAuth"><a class="ref-name" href="#bloody_mcp-http-OAuth-with_any_issuer">bloody_mcp.http.OAuth.with_any_issuer</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth_ext.blood#L84" target="_blank" rel="noopener" title="bloody_mcp.http.OAuth.with_any_issuer on GitHub">pkg/bloody_mcp/http/oauth_ext.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.OAuth.with_any_issuer(move o: OAuth) -> OAuth
```

Lets the grants above send their credentials to whichever authorization server the MCP
server names. Any server the client connects to could then collect them, so use it only
with servers you trust, such as in tests.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-OAuth-with_client_key" data-of="bloody_mcp.http.OAuth"><a class="ref-name" href="#bloody_mcp-http-OAuth-with_client_key">bloody_mcp.http.OAuth.with_client_key</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth.blood#L85" target="_blank" rel="noopener" title="bloody_mcp.http.OAuth.with_client_key on GitHub">pkg/bloody_mcp/http/oauth.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.OAuth.with_client_key(move o: OAuth, key: SigningKey) -> OAuth
```

Authenticates to the token endpoint by signing with `key` (`private_key_jwt`) when the
client ID is a metadata document or comes from `OAuth.with_credentials` without a secret.
Keep the key: the authorization server knows the client by its public half.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-OAuth-with_client_metadata_url" data-of="bloody_mcp.http.OAuth"><a class="ref-name" href="#bloody_mcp-http-OAuth-with_client_metadata_url">bloody_mcp.http.OAuth.with_client_metadata_url</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth.blood#L78" target="_blank" rel="noopener" title="bloody_mcp.http.OAuth.with_client_metadata_url on GitHub">pkg/bloody_mcp/http/oauth.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.OAuth.with_client_metadata_url(move o: OAuth, url: str) -> OAuth
```

Uses `url`, a client ID metadata document, as the client ID wherever the authorization
server supports it, instead of registering. Host the text from `OAuth.client_metadata`
there. `url` must be HTTPS with a path.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-OAuth-with_credentials" data-of="bloody_mcp.http.OAuth"><a class="ref-name" href="#bloody_mcp-http-OAuth-with_credentials">bloody_mcp.http.OAuth.with_credentials</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth.blood#L142" target="_blank" rel="noopener" title="bloody_mcp.http.OAuth.with_credentials on GitHub">pkg/bloody_mcp/http/oauth.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.OAuth.with_credentials(move o: OAuth, issuer: str, client_id: str, client_secret: Option<str>) -> OAuth
```

Uses credentials registered ahead of time at the authorization server `issuer` instead of
registering. The client sends them only to that issuer and fails if the server names
another. With a secret, it authenticates to the token endpoint with HTTP Basic.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-OAuth-with_dpop" data-of="bloody_mcp.http.OAuth"><a class="ref-name" href="#bloody_mcp-http-OAuth-with_dpop">bloody_mcp.http.OAuth.with_dpop</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth_ext.blood#L90" target="_blank" rel="noopener" title="bloody_mcp.http.OAuth.with_dpop on GitHub">pkg/bloody_mcp/http/oauth_ext.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.OAuth.with_dpop(move o: OAuth, key: SigningKey) -> OAuth
```

Binds tokens to `key` with DPoP (RFC 9449, SEP-1932) wherever the authorization server
takes ES256 proofs, and signs a fresh proof for every request. Extension.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-OAuth-with_issuer" data-of="bloody_mcp.http.OAuth"><a class="ref-name" href="#bloody_mcp-http-OAuth-with_issuer">bloody_mcp.http.OAuth.with_issuer</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth_ext.blood#L77" target="_blank" rel="noopener" title="bloody_mcp.http.OAuth.with_issuer on GitHub">pkg/bloody_mcp/http/oauth_ext.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.OAuth.with_issuer(move o: OAuth, issuer: str) -> OAuth
```

Sends the client's credentials only to the authorization server `issuer`. The grants above
need it: without it they refuse to send credentials anywhere.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-OAuth-with_saved" data-of="bloody_mcp.http.OAuth"><a class="ref-name" href="#bloody_mcp-http-OAuth-with_saved">bloody_mcp.http.OAuth.with_saved</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth.blood#L154" target="_blank" rel="noopener" title="bloody_mcp.http.OAuth.with_saved on GitHub">pkg/bloody_mcp/http/oauth.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.OAuth.with_saved(move o: OAuth, saved: str) -> OAuth
```

Starts with the tokens an earlier run passed to `bloody_mcp.ClientHandler.save_tokens`.
They are used only for the same MCP server, authorization server and client; anything else,
or text that can't be read, is ignored and the user signs in.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-http-Options"><a class="ref-name" href="#bloody_mcp-http-Options">bloody_mcp.http.Options</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/http.blood#L18" target="_blank" rel="noopener" title="bloody_mcp.http.Options on GitHub">pkg/bloody_mcp/http/http.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.http.Options { path: str, address: str, allowed_origins: std.Vec<str>, allowed_hosts: std.Vec<str>, auth: std.Option<Auth>, threads: u64, workers: u64 }
```

Where the endpoint lives and which browser origins may call it.

- `path: str`: The path of the MCP endpoint.
- `address: str`: The IPv4 address to listen on. `0.0.0.0` listens on every interface; list the names clients reach the server by in `allowed_hosts`, or the Host check refuses them.
- `allowed_origins: std.Vec<str>`: Origins (such as `https://app.example.com`) allowed besides loopback ones. A request with an `Origin` header naming any other origin is refused with `403`, which blocks DNS rebinding attacks on a local server.
- `allowed_hosts: std.Vec<str>`: Host names (such as `mcp.example.com`) allowed in the `Host` header besides loopback ones. A request naming any other host is refused with `403`, which blocks DNS rebinding from pages that send no `Origin`. List the public name of a server behind a proxy here.
- `auth: std.Option<Auth>`: Requires a bearer token on every request, checked by `Tokens`, and serves the protected resource metadata.
- `threads: u64`: How many threads accept connections, such as `std.tasks.Tasks.width()` for one per CPU. The handler is called from all of them at once.
- `workers: u64`: How many requests each server thread runs at once on worker tasks, up to `MAX_WORKERS`. `0` runs every handler on the server thread: faster, but a slow handler holds up the other requests, progress arrives only with the answer, and hanging up doesn't cancel.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-ParamHeader"><a class="ref-name" href="#bloody_mcp-http-ParamHeader">bloody_mcp.http.ParamHeader</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/headers.blood#L7" target="_blank" rel="noopener" title="bloody_mcp.http.ParamHeader on GitHub">pkg/bloody_mcp/http/headers.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.http.ParamHeader { path: std.Vec<str>, header: str, kind: str }
```

One annotated argument: where it sits in the arguments and the header that carries it.

- `path: std.Vec<str>`: The chain of `properties` keys from the schema root.
- `header: str`: The full header name, `Mcp-Param-{Name}`.
- `kind: str`: The argument's schema type: `string`, `integer` or `boolean`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Pulled"><a class="ref-name" href="#bloody_mcp-http-Pulled">bloody_mcp.http.Pulled</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/hooks.blood#L7" target="_blank" rel="noopener" title="bloody_mcp.http.Pulled on GitHub">pkg/bloody_mcp/http/hooks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.http.Pulled { messages: std.Vec<str>, done: bool }
```

The messages a stream has ready, and whether it has ended after them.

- `messages: std.Vec<str>`: JSON-RPC messages, oldest first.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Reader"><a class="ref-name" href="#bloody_mcp-http-Reader">bloody_mcp.http.Reader</a><a class="ref-of" href="#of-bloody_mcp-http-Reader">4 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L511" target="_blank" rel="noopener" title="bloody_mcp.http.Reader on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.http.Reader
```

Splits a response body into JSON-RPC messages, chunk by chunk: one message for an
`application/json` body, one per event for a `text/event-stream` body.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-http-Reader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-http-Reader-feed" data-of="bloody_mcp.http.Reader"><a class="ref-name" href="#bloody_mcp-http-Reader-feed">bloody_mcp.http.Reader.feed</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L524" target="_blank" rel="noopener" title="bloody_mcp.http.Reader.feed on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Reader.feed(mut r: Reader, chunk: [u8]) -> Vec<str> fails { jsonrpc.Error }
```

The messages completed by `chunk`, the next piece of the body.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Reader-finish" data-of="bloody_mcp.http.Reader"><a class="ref-name" href="#bloody_mcp-http-Reader-finish">bloody_mcp.http.Reader.finish</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L555" target="_blank" rel="noopener" title="bloody_mcp.http.Reader.finish on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Reader.finish(mut r: Reader) -> Vec<str>
```

The messages left once the body has ended: the whole body, for a JSON response.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Reader-new" data-of="bloody_mcp.http.Reader"><a class="ref-name" href="#bloody_mcp-http-Reader-new">bloody_mcp.http.Reader.new</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L518" target="_blank" rel="noopener" title="bloody_mcp.http.Reader.new on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Reader.new(content_type: str) -> Reader
```

A reader for a body of content type `content_type`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Reader-next" data-of="bloody_mcp.http.Reader"><a class="ref-name" href="#bloody_mcp-http-Reader-next">bloody_mcp.http.Reader.next</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L547" target="_blank" rel="noopener" title="bloody_mcp.http.Reader.next on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Reader.next(mut r: Reader, chunk: Option<Vec<u8>>) -> Vec<str> fails { jsonrpc.Error }
```

The messages completed by `chunk`, or those left once the body has ended (`.None`).



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-http-Reply"><a class="ref-name" href="#bloody_mcp-http-Reply">bloody_mcp.http.Reply</a><a class="ref-of" href="#of-bloody_mcp-http-Reply">1 method</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/http.blood#L381" target="_blank" rel="noopener" title="bloody_mcp.http.Reply on GitHub">pkg/bloody_mcp/http/http.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.http.Reply { status: u16, body: str, content_type: str, headers: std.Vec<(str, str)> }
```

The HTTP status, content type and body (empty for none) of the endpoint's answer.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-http-Reply">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-http-Reply-response" data-of="bloody_mcp.http.Reply"><a class="ref-name" href="#bloody_mcp-http-Reply-response">bloody_mcp.http.Reply.response</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/http.blood#L389" target="_blank" rel="noopener" title="bloody_mcp.http.Reply.response on GitHub">pkg/bloody_mcp/http/http.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.Reply.response(r: Reply) -> http.Response
```

The reply as an `http.Response`.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-http-SigningKey"><a class="ref-name" href="#bloody_mcp-http-SigningKey">bloody_mcp.http.SigningKey</a><a class="ref-of" href="#of-bloody_mcp-http-SigningKey">4 methods</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/jwt.blood#L6" target="_blank" rel="noopener" title="bloody_mcp.http.SigningKey on GitHub">pkg/bloody_mcp/http/jwt.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.http.SigningKey
```

A P-256 private key that signs ES256 tokens.



<!-- /untrusted -->

<div class="ref-members" id="of-bloody_mcp-http-SigningKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="bloody_mcp-http-SigningKey-from_pem" data-of="bloody_mcp.http.SigningKey"><a class="ref-name" href="#bloody_mcp-http-SigningKey-from_pem">bloody_mcp.http.SigningKey.from_pem</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/jwt.blood#L11" target="_blank" rel="noopener" title="bloody_mcp.http.SigningKey.from_pem on GitHub">pkg/bloody_mcp/http/jwt.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.SigningKey.from_pem(pem: str) -> SigningKey fails { jsonrpc.Error }
```

The key in `pem`, a PKCS #8 `PRIVATE KEY` or SEC 1 `EC PRIVATE KEY` block for P-256.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-SigningKey-generate" data-of="bloody_mcp.http.SigningKey"><a class="ref-name" href="#bloody_mcp-http-SigningKey-generate">bloody_mcp.http.SigningKey.generate</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/jwt.blood#L37" target="_blank" rel="noopener" title="bloody_mcp.http.SigningKey.generate on GitHub">pkg/bloody_mcp/http/jwt.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.SigningKey.generate() -> SigningKey needs { std.sys.Random } fails { jsonrpc.Error }
```

A new random key.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-SigningKey-public_jwk" data-of="bloody_mcp.http.SigningKey"><a class="ref-name" href="#bloody_mcp-http-SigningKey-public_jwk">bloody_mcp.http.SigningKey.public_jwk</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/jwt.blood#L50" target="_blank" rel="noopener" title="bloody_mcp.http.SigningKey.public_jwk on GitHub">pkg/bloody_mcp/http/jwt.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.SigningKey.public_jwk(k: SigningKey) -> str
```

The public key as a JWK with members in the order RFC 7638 thumbprints use.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-SigningKey-sign_jwt" data-of="bloody_mcp.http.SigningKey"><a class="ref-name" href="#bloody_mcp-http-SigningKey-sign_jwt">bloody_mcp.http.SigningKey.sign_jwt</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/jwt.blood#L64" target="_blank" rel="noopener" title="bloody_mcp.http.SigningKey.sign_jwt on GitHub">pkg/bloody_mcp/http/jwt.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.SigningKey.sign_jwt(k: SigningKey, header: str, claims: str) -> str
```

`header` and `claims`, both JSON objects, signed with ES256 as a compact JWS.



<!-- /untrusted -->

</div>

<div class="ref-item" id="bloody_mcp-http-Tokens-Error"><a class="ref-name" href="#bloody_mcp-http-Tokens-Error">bloody_mcp.http.Tokens.Error</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/auth.blood#L26" target="_blank" rel="noopener" title="bloody_mcp.http.Tokens.Error on GitHub">pkg/bloody_mcp/http/auth.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.http.Tokens.Error { message: str }
```

Why a token was refused.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Trust"><a class="ref-name" href="#bloody_mcp-http-Trust">bloody_mcp.http.Trust</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/verify.blood#L22" target="_blank" rel="noopener" title="bloody_mcp.http.Trust on GitHub">pkg/bloody_mcp/http/verify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub struct bloody_mcp.http.Trust { issuer: str, audience: str, keys: KeySet, leeway: std.time.Duration }
```

Whose tokens `Tokens.Jwt` accepts.

- `issuer: str`: The authorization server's issuer URL, matched exactly against `iss`.
- `audience: str`: The value `aud` must hold, usually `Auth.resource`.
- `leeway: std.time.Duration`: Clock skew allowed on `exp`, `nbf` and `iat`, in whole seconds.



<!-- /untrusted -->


## Enums

<div class="ref-item" id="bloody_mcp-http-StreamEnd"><a class="ref-name" href="#bloody_mcp-http-StreamEnd">bloody_mcp.http.StreamEnd</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L308" target="_blank" rel="noopener" title="bloody_mcp.http.StreamEnd on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub enum bloody_mcp.http.StreamEnd { Finished, Stopped, Silent }
```

How a `Client.stream` ended.

- `Finished`: The server sent the final result or closed the response.
- `Stopped`: `on_notification` asked to stop.
- `Silent`: Nothing arrived within the wait `on_notification` last asked for.



<!-- /untrusted -->


## Services

<div class="ref-item" id="bloody_mcp-http-Fanout"><a class="ref-name" href="#bloody_mcp-http-Fanout">bloody_mcp.http.Fanout</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/fanout.blood#L102" target="_blank" rel="noopener" title="bloody_mcp.http.Fanout on GitHub">pkg/bloody_mcp/http/fanout.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub shareable service bloody_mcp.http.Fanout
```

Carries change notifications between server threads. `Fanout.None` serves one thread.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Hooks"><a class="ref-name" href="#bloody_mcp-http-Hooks">bloody_mcp.http.Hooks</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/hooks.blood#L16" target="_blank" rel="noopener" title="bloody_mcp.http.Hooks on GitHub">pkg/bloody_mcp/http/hooks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub service bloody_mcp.http.Hooks default Hooks.None
```

Extension hooks for `Endpoint`. A handler answers a request with a stream through
`bloody_mcp.Context.stream`; the endpoint then sends it as an SSE response, pulling its messages
every reactor turn until it ends or the client goes away.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-KeySource"><a class="ref-name" href="#bloody_mcp-http-KeySource">bloody_mcp.http.KeySource</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/verify.blood#L89" target="_blank" rel="noopener" title="bloody_mcp.http.KeySource on GitHub">pkg/bloody_mcp/http/verify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub shareable service bloody_mcp.http.KeySource
```

Where `Tokens.RotatingJwt` reads the authorization server's current keys, usually with
`KeySet.fetch` and a timeout of a few seconds: tokens that name an unknown key wait for it.
The server carries on with the keys it has when this fails, so log failures here.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Listeners"><a class="ref-name" href="#bloody_mcp-http-Listeners">bloody_mcp.http.Listeners</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/fanout.blood#L13" target="_blank" rel="noopener" title="bloody_mcp.http.Listeners on GitHub">pkg/bloody_mcp/http/fanout.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub service bloody_mcp.http.Listeners
```

The `subscriptions/listen` streams of one server thread. Provide `Listeners.Local` next to
`Endpoint` when you mount it yourself.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Tokens"><a class="ref-name" href="#bloody_mcp-http-Tokens">bloody_mcp.http.Tokens</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/auth.blood#L32" target="_blank" rel="noopener" title="bloody_mcp.http.Tokens on GitHub">pkg/bloody_mcp/http/auth.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub shareable service bloody_mcp.http.Tokens default Tokens.None
```

Checks access tokens, usually by introspecting them at the authorization server or by
verifying a signed JWT. The default refuses every token.



<!-- /untrusted -->


## Service bundles

<div class="ref-item" id="bloody_mcp-http-Plain"><a class="ref-name" href="#bloody_mcp-http-Plain">bloody_mcp.http.Plain</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood" target="_blank" rel="noopener" title="bloody_mcp.http.Plain on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub bundle bloody_mcp.http.Plain
```

Layers for talking to `http://` servers: no TLS, and host names resolved through DNS.



<!-- /untrusted -->


## Layers

<div class="ref-item" id="bloody_mcp-http-Endpoint"><a class="ref-name" href="#bloody_mcp-http-Endpoint">bloody_mcp.http.Endpoint</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/http.blood#L48" target="_blank" rel="noopener" title="bloody_mcp.http.Endpoint on GitHub">pkg/bloody_mcp/http/http.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.http.Endpoint(options: Options): http.Exchange needs { bloody_mcp.Handler, http.SseHub, Tokens, Listeners, Hooks, Runner, std.sys.Clock }
```

The `http.Exchange` that serves [`bloody_mcp.Handler`](bloody_mcp.html#bloody_mcp-Handler) at `options.path`. Provide `Lane` and
`Runner.Pool` with it, and fork `run_requests`, so handlers run on workers; listen streams go
through `http.SseHub`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Fanout-Memory"><a class="ref-name" href="#bloody_mcp-http-Fanout-Memory">bloody_mcp.http.Fanout.Memory</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/fanout.blood#L131" target="_blank" rel="noopener" title="bloody_mcp.http.Fanout.Memory on GitHub">pkg/bloody_mcp/http/fanout.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.http.Fanout.Memory: Fanout
```

Changes kept in memory, the latest 4096 of them, for every thread of one process.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Fanout-None"><a class="ref-name" href="#bloody_mcp-http-Fanout-None">bloody_mcp.http.Fanout.None</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/fanout.blood#L113" target="_blank" rel="noopener" title="bloody_mcp.http.Fanout.None on GitHub">pkg/bloody_mcp/http/fanout.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.http.Fanout.None: Fanout
```



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-HangUps"><a class="ref-name" href="#bloody_mcp-http-HangUps">bloody_mcp.http.HangUps</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/sockets.blood#L8" target="_blank" rel="noopener" title="bloody_mcp.http.HangUps on GitHub">pkg/bloody_mcp/http/sockets.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.http.HangUps: std.sys.Net needs { std.sys.Net }
```

`std.sys.Net` with a closed connection reported as a failed read. The `http` package keeps a
connection open after a plain end of input while a worker runs its request, so without this a
client that hangs up holds its worker until the handler returns. `serve` uses it; provide it
around your own `http` server when you run requests with `Lane`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Hooks-None"><a class="ref-name" href="#bloody_mcp-http-Hooks-None">bloody_mcp.http.Hooks.None</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/hooks.blood#L30" target="_blank" rel="noopener" title="bloody_mcp.http.Hooks.None on GitHub">pkg/bloody_mcp/http/hooks.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.http.Hooks.None: Hooks
```



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Lane"><a class="ref-name" href="#bloody_mcp-http-Lane">bloody_mcp.http.Lane</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/background.blood#L530" target="_blank" rel="noopener" title="bloody_mcp.http.Lane on GitHub">pkg/bloody_mcp/http/background.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.http.Lane(options: Options): http.WorkerLane needs { Hooks, Listeners, Runner }
```

The `http.WorkerLane` that hands the endpoint's requests to `Runner`: the server thread
reads a request's headers, a worker checks its token and headers and runs its handler, and the
server thread sends the answer when it's ready.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Listeners-Local"><a class="ref-name" href="#bloody_mcp-http-Listeners-Local">bloody_mcp.http.Listeners.Local</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/fanout.blood#L24" target="_blank" rel="noopener" title="bloody_mcp.http.Listeners.Local on GitHub">pkg/bloody_mcp/http/fanout.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.http.Listeners.Local: Listeners needs { http.SseHub, Fanout, std.sys.Clock }
```

Streams kept in memory, sharing changes with the other threads through `Fanout`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Runner-Pool"><a class="ref-name" href="#bloody_mcp-http-Runner-Pool">bloody_mcp.http.Runner.Pool</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/background.blood#L136" target="_blank" rel="noopener" title="bloody_mcp.http.Runner.Pool on GitHub">pkg/bloody_mcp/http/background.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.http.Runner.Pool: Runner
```



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Tokens-Jwt"><a class="ref-name" href="#bloody_mcp-http-Tokens-Jwt">bloody_mcp.http.Tokens.Jwt</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/verify.blood#L80" target="_blank" rel="noopener" title="bloody_mcp.http.Tokens.Jwt on GitHub">pkg/bloody_mcp/http/verify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.http.Tokens.Jwt(trust: Trust): Tokens needs { std.sys.Clock }
```

Accepts JWT access tokens that `trust.keys` signed, issued by `trust.issuer` for
`trust.audience`. The keys stay the same; `Tokens.RotatingJwt` follows their rotation.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Tokens-None"><a class="ref-name" href="#bloody_mcp-http-Tokens-None">bloody_mcp.http.Tokens.None</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/auth.blood#L38" target="_blank" rel="noopener" title="bloody_mcp.http.Tokens.None on GitHub">pkg/bloody_mcp/http/auth.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.http.Tokens.None: Tokens
```

Refuses every token.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-Tokens-RotatingJwt"><a class="ref-name" href="#bloody_mcp-http-Tokens-RotatingJwt">bloody_mcp.http.Tokens.RotatingJwt</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/verify.blood#L96" target="_blank" rel="noopener" title="bloody_mcp.http.Tokens.RotatingJwt on GitHub">pkg/bloody_mcp/http/verify.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub layer bloody_mcp.http.Tokens.RotatingJwt(trust: Trust): Tokens needs { KeySource, std.sys.Clock }
```

Like `Tokens.Jwt`, starting with `trust.keys` and reading them again from `KeySource`
every 10 minutes and when a token names a key that isn't there. Reads at most once every 30
seconds, however many bad tokens arrive, and keeps the keys it has when a read fails.



<!-- /untrusted -->


## Functions

<div class="ref-item" id="bloody_mcp-http-answer"><a class="ref-name" href="#bloody_mcp-http-answer">bloody_mcp.http.answer</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/http.blood#L398" target="_blank" rel="noopener" title="bloody_mcp.http.answer on GitHub">pkg/bloody_mcp/http/http.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.answer(body: [u8], headers: Headers, options: Options) -> Reply needs { bloody_mcp.Handler }
```

Answers one `POST` to the MCP endpoint whose body is `body`. When the tool reported
progress and the client accepts `text/event-stream`, the reply is an SSE stream of the
progress, then the result. The caller checks that the `Content-Type` is `application/json`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-audit_tools"><a class="ref-name" href="#bloody_mcp-http-audit_tools">bloody_mcp.http.audit_tools</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/headers.blood#L171" target="_blank" rel="noopener" title="bloody_mcp.http.audit_tools on GitHub">pkg/bloody_mcp/http/headers.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.audit_tools(tools: Vec<bloody_mcp.Tool>) -> Vec<str>
```

[`bloody_mcp.audit_tools`](bloody_mcp.html#bloody_mcp-audit_tools) plus the `x-mcp-header` rules: each annotation must be a valid header
name, used once per tool, on a string, integer or boolean property reached through
`properties` alone.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-authorization_redirect"><a class="ref-name" href="#bloody_mcp-http-authorization_redirect">bloody_mcp.http.authorization_redirect</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth.blood#L598" target="_blank" rel="noopener" title="bloody_mcp.http.authorization_redirect on GitHub">pkg/bloody_mcp/http/oauth.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.authorization_redirect(url: str) -> str needs { http.Tls, std.sys.Net, std.sys.Poll, std.sys.Clock, http.HostLookup } fails { jsonrpc.Error, http.ClientError }
```

Follows an authorization URL one step and returns where it redirects, for an authorization
server that approves without asking the user, such as a test server. Allows `http://` only
for loopback hosts.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-authorize"><a class="ref-name" href="#bloody_mcp-http-authorize">bloody_mcp.http.authorize</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/auth.blood#L115" target="_blank" rel="noopener" title="bloody_mcp.http.authorize on GitHub">pkg/bloody_mcp/http/auth.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.authorize(authorization: Option<str>, auth: Auth) -> Result<bloody_mcp.AuthInfo, Reply> needs { Tokens, std.sys.Clock }
```

Checks the `Authorization` header of a request. Returns the verified token, or the `400`,
`401` or `403` reply with a `WWW-Authenticate` challenge that points the client at the
metadata.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-encode_header_value"><a class="ref-name" href="#bloody_mcp-http-encode_header_value">bloody_mcp.http.encode_header_value</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/headers.blood#L195" target="_blank" rel="noopener" title="bloody_mcp.http.encode_header_value on GitHub">pkg/bloody_mcp/http/headers.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.encode_header_value(value: str) -> str
```

`value` as a header value: as-is when it is plain visible ASCII, otherwise base64 inside the
`=?base64?…?=` sentinel, as the spec requires for non-ASCII text, control characters,
leading or trailing whitespace, and values that look like the sentinel.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-metadata_url"><a class="ref-name" href="#bloody_mcp-http-metadata_url">bloody_mcp.http.metadata_url</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/auth.blood#L52" target="_blank" rel="noopener" title="bloody_mcp.http.metadata_url on GitHub">pkg/bloody_mcp/http/auth.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.metadata_url(auth: Auth) -> str
```

The full URL of the protected resource metadata, for `WWW-Authenticate`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-param_headers"><a class="ref-name" href="#bloody_mcp-http-param_headers">bloody_mcp.http.param_headers</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/headers.blood#L19" target="_blank" rel="noopener" title="bloody_mcp.http.param_headers on GitHub">pkg/bloody_mcp/http/headers.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.param_headers(input_schema: str) -> Result<Vec<ParamHeader>, str>
```

The annotated arguments of a tool's `input_schema`, or why its annotations are invalid: an
empty or non-token name, a name used twice, a type other than string, integer or boolean, or
an annotation not reached through `properties` alone.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-param_value"><a class="ref-name" href="#bloody_mcp-http-param_value">bloody_mcp.http.param_value</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/headers.blood#L89" target="_blank" rel="noopener" title="bloody_mcp.http.param_value on GitHub">pkg/bloody_mcp/http/headers.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.param_value(arguments: str, path: Vec<str>) -> Option<str>
```

The header text for the argument at `path` in `arguments` (a JSON object), or `.None` when
it is absent or `null`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-run_requests"><a class="ref-name" href="#bloody_mcp-http-run_requests">bloody_mcp.http.run_requests</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/background.blood#L456" target="_blank" rel="noopener" title="bloody_mcp.http.run_requests on GitHub">pkg/bloody_mcp/http/background.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.run_requests(options: Options) needs { bloody_mcp.Handler, Tokens, Hooks, Runner, std.sys.Clock, std.tasks.Tasks }
```

Checks and runs the endpoint's requests on `options.workers` tasks until it stops, which
`stop_requests` makes it do.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-serve"><a class="ref-name" href="#bloody_mcp-http-serve">bloody_mcp.http.serve</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/http.blood#L251" target="_blank" rel="noopener" title="bloody_mcp.http.serve on GitHub">pkg/bloody_mcp/http/http.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.serve(port: u16, options: Options = Options {}) needs { bloody_mcp.Handler, Hooks, std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random, std.tasks.Tasks } fails { std.sys.IoError }
```

Serves [`bloody_mcp.Handler`](bloody_mcp.html#bloody_mcp-Handler) over Streamable HTTP on `port` until the process stops. For
bearer-token authorization, use `serve_authorized`.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-serve_authorized"><a class="ref-name" href="#bloody_mcp-http-serve_authorized">bloody_mcp.http.serve_authorized</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/http.blood#L257" target="_blank" rel="noopener" title="bloody_mcp.http.serve_authorized on GitHub">pkg/bloody_mcp/http/http.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.serve_authorized(port: u16, options: Options) needs { bloody_mcp.Handler, Hooks, Tokens, std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random, std.tasks.Tasks } fails { std.sys.IoError }
```

Like `serve`, checking bearer tokens with `Tokens` as `options.auth` says. Fails `Invalid`
when it is unset or names no authorization server.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-stop_requests"><a class="ref-name" href="#bloody_mcp-http-stop_requests">bloody_mcp.http.stop_requests</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/background.blood#L471" target="_blank" rel="noopener" title="bloody_mcp.http.stop_requests on GitHub">pkg/bloody_mcp/http/background.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub fn bloody_mcp.http.stop_requests() needs { Runner }
```

Cancels the running requests and ends `run_requests`, for a server that mounts `Endpoint`
itself.



<!-- /untrusted -->


## Constants

<div class="ref-item" id="bloody_mcp-http-MAX_JSON_BODY"><a class="ref-name" href="#bloody_mcp-http-MAX_JSON_BODY">bloody_mcp.http.MAX_JSON_BODY</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood#L507" target="_blank" rel="noopener" title="bloody_mcp.http.MAX_JSON_BODY on GitHub">pkg/bloody_mcp/http/client.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.http.MAX_JSON_BODY: u64
```

The largest `application/json` response body the client reads, 16 MiB.



<!-- /untrusted -->

<div class="ref-item" id="bloody_mcp-http-MAX_WORKERS"><a class="ref-name" href="#bloody_mcp-http-MAX_WORKERS">bloody_mcp.http.MAX_WORKERS</a><a class="ref-src" href="https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/background.blood#L9" target="_blank" rel="noopener" title="bloody_mcp.http.MAX_WORKERS on GitHub">pkg/bloody_mcp/http/background.blood ↗</a></div>

<!-- untrusted -->

```blood sig
pub const bloody_mcp.http.MAX_WORKERS: u64
```

How many requests a server runs at once, on each of its threads. Later ones wait for a
worker.



<!-- /untrusted -->


## Trait implementations

<p class="ref-impls"><code id="bloody_mcp-http-Eq_for_Fetched">Eq for bloody_mcp.http.Fetched</code> <code id="bloody_mcp-http-Eq_for_Finished">Eq for bloody_mcp.http.Finished</code> <code id="bloody_mcp-http-Eq_for_IdpExchange">Eq for bloody_mcp.http.IdpExchange</code> <code id="bloody_mcp-http-Eq_for_ParamHeader">Eq for bloody_mcp.http.ParamHeader</code> <code id="bloody_mcp-http-Eq_for_Pulled">Eq for bloody_mcp.http.Pulled</code> <code id="bloody_mcp-http-Eq_for_Registration">Eq for bloody_mcp.http.Registration</code> <code id="bloody_mcp-http-Eq_for_Reply">Eq for bloody_mcp.http.Reply</code> <code id="bloody_mcp-http-Eq_for_StreamEnd">Eq for bloody_mcp.http.StreamEnd</code> <code id="bloody_mcp-http-Json_for_ClientMetadata">std.Json for bloody_mcp.http.ClientMetadata</code> <code id="bloody_mcp-http-Json_for_Registered">std.Json for bloody_mcp.http.Registered</code> <code id="bloody_mcp-http-Json_for_RegisterRequest">std.Json for bloody_mcp.http.RegisterRequest</code> <code id="bloody_mcp-http-Json_for_Registration">std.Json for bloody_mcp.http.Registration</code> <code id="bloody_mcp-http-Json_for_ResourceDoc">std.Json for bloody_mcp.http.ResourceDoc</code> <code id="bloody_mcp-http-Json_for_ResourceMetadata">std.Json for bloody_mcp.http.ResourceMetadata</code> <code id="bloody_mcp-http-Json_for_SavedTokens">std.Json for bloody_mcp.http.SavedTokens</code> <code id="bloody_mcp-http-Json_for_ServerDoc">std.Json for bloody_mcp.http.ServerDoc</code> <code id="bloody_mcp-http-Json_for_TokenReply">std.Json for bloody_mcp.http.TokenReply</code> <code id="bloody_mcp-http-Show_for_Fetched">Show for bloody_mcp.http.Fetched</code> <code id="bloody_mcp-http-Show_for_Finished">Show for bloody_mcp.http.Finished</code> <code id="bloody_mcp-http-Show_for_IdpExchange">Show for bloody_mcp.http.IdpExchange</code> <code id="bloody_mcp-http-Show_for_ParamHeader">Show for bloody_mcp.http.ParamHeader</code> <code id="bloody_mcp-http-Show_for_Pulled">Show for bloody_mcp.http.Pulled</code> <code id="bloody_mcp-http-Show_for_Registration">std.Show for bloody_mcp.http.Registration</code> <code id="bloody_mcp-http-Show_for_Reply">Show for bloody_mcp.http.Reply</code> <code id="bloody_mcp-http-Show_for_StreamEnd">Show for bloody_mcp.http.StreamEnd</code> <code id="bloody_mcp-http-Tokens-Eq_for_Error">Eq for bloody_mcp.http.Tokens.Error</code> <code id="bloody_mcp-http-Tokens-Show_for_Error">Show for bloody_mcp.http.Tokens.Error</code></p>


## Files

| File | Items |
|---|---|
| [pkg/bloody_mcp/http/auth.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/auth.blood) | 6 |
| [pkg/bloody_mcp/http/background.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/background.blood) | 5 |
| [pkg/bloody_mcp/http/client.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/client.blood) | 31 |
| [pkg/bloody_mcp/http/fanout.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/fanout.blood) | 5 |
| [pkg/bloody_mcp/http/headers.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/headers.blood) | 5 |
| [pkg/bloody_mcp/http/hooks.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/hooks.blood) | 3 |
| [pkg/bloody_mcp/http/http.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/http.blood) | 8 |
| [pkg/bloody_mcp/http/jwt.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/jwt.blood) | 5 |
| [pkg/bloody_mcp/http/oauth_ext.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth_ext.blood) | 8 |
| [pkg/bloody_mcp/http/oauth.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/oauth.blood) | 9 |
| [pkg/bloody_mcp/http/sockets.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/sockets.blood) | 1 |
| [pkg/bloody_mcp/http/verify.blood](https://github.com/dbettin/bloody-mcp/blob/680cad14304242cf0f7d1fac5a85b4777723e123/pkg/bloody_mcp/http/verify.blood) | 8 |
