<img src="assets/banner.png" width="100%" alt="Blood MCP Server SDK">

# blood-mcp-sdk

Build a [Model Context Protocol server](https://modelcontextprotocol.io/specification/2026-07-28) in Blood. The `mcp` package uses only Blood's standard library. It includes a stateless JSON-RPC dispatcher and sequential and cooperative stdio transports. The optional `mcp_http` package adds [Streamable HTTP](#streamable-http) using Blood’s `http` package.

## Install in your Blood workspace

From the directory containing your application's `package.blood`, run:

```sh
blood pkg add github:jhsu/blood-mcp-sdk@v0.1.0 --path mcp --caps Stdio
```

- `--path mcp` selects the core package in the Git repository. Your application's existing `workspace.blood` membership stays the same.
- `--caps Stdio` grants the SDK access to standard input, output and error. Blood checks dependency permissions at compile time. The core package needs no network or filesystem access.

Commit the updated `package.blood` and `package.lock`. On a fresh checkout, run `blood pkg fetch` from the workspace root.

### Build a stdio server

For a new workspace, create `workspace.blood` with `Workspace { members: ["myserver"] }`. The following `myserver/package.blood` includes the dependency you would get from `blood pkg add`, so you can skip the command if you use this file:

```blood
Package {
    name: "myserver"
    entry: "myserver.main"
    deps: [
        Dep {
            name: "mcp"
            source: .Git {
                url: "https://github.com/jhsu/blood-mcp-sdk.git"
                tag: "v0.1.0"
                path: "mcp"
            }
            caps: [.Stdio]
        }
    ]
}
```

Save this as `myserver/main.blood`:

```blood
namespace myserver

pub fn main() -> u8 needs { std.sys.Stdio } {
    let server = mcp.Server.new("greeter", "1.0.0")
    server.tool("greet", "Greet a person", [
        mcp.Parameter { name: "name", description: "Person to greet" },
    ]) catch {
        problem => {
            std.sys.Stdio.eprintln("Registration failed: $problem")
            return 1
        },
    }
    server.serve { call =>
        let name = (call.arguments.get("name") ?? .Null).as_str() ?? ""
        .Text("Hello, $name!")
    } catch {
        std.sys.IoError { .. } => return 1,
    }
    0
}
```

From the workspace root, lock the dependencies and run the server:

```sh
blood pkg lock
blood build myserver.main -o ./greeter
./greeter
```

Paste this single line into stdin to call `greet`:

```json
{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}},"name":"greet","arguments":{"name":"Ada"}}}
```

Look for `Hello, Ada!` in `result.content[0].text`. Send EOF to exit. For other transports, see [Streamable HTTP](#streamable-http) and [Live requests](#live-requests).

## Run the repository's stdio example

Tested with Blood 0.0.22 and Clang. From the root of this SDK repository:

```sh
blood pkg fetch
blood test
blood build example.main -o ./demo
./demo
```

The server waits for newline-delimited JSON on stdin. Configure a modern MCP client to launch the absolute path to `demo`, or paste this single line into the running process:

```json
{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}},"name":"echo","arguments":{"text":"Hello, Blood!"}}}
```

The result contains `Hello, Blood!` in `content[0].text`. Send EOF to exit. Keep stdout exclusively for MCP messages.

**Compatibility:** This package implements the 2026-07-28 request format. Every request, including `server/discover`, needs both `_meta` fields above. Discovery is optional for clients. Clients that require `initialize` (2025-11-25 and earlier) are incompatible. Unsupported versions receive `-32022` with the requested and supported versions.

## Streamable HTTP

Run the same tools, resources, and prompts over [Streamable HTTP](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http):

```sh
blood pkg fetch
blood run example.web.main
```

The example listens at `http://127.0.0.1:8080/mcp`. Pass `-- --ephemeral` to choose a free port and read the URL from stderr. From another terminal:

```sh
curl -i http://127.0.0.1:8080/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: tools/call' \
  -H 'Mcp-Name: echo' \
  --data '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}},"name":"echo","arguments":{"text":"Hello over HTTP!"}}}'
```

Send both media types in `Accept`. On the buffered `App` and `ProtectedApp` routes, JSON wins ties. Set `Accept: text/event-stream, application/json;q=0.5` to receive the final JSON-RPC response as one server-sent event. The handler finishes before the response is written. Accepted notifications return `202` with an empty body.

`Mcp-Method` and `MCP-Protocol-Version` must match the body. Send `Mcp-Name` for `tools/call` and `prompts/get` (name) or `resources/read` (URI). The adapter decodes the `=?base64?...?=` form. Header mismatches return HTTP 400 with code `-32020`; unsupported methods return HTTP 404 with `-32601`.

### Integrate with Blood HTTP

To add HTTP to an external workspace, keep the `mcp` dependency above and add these two entries to `deps` in your application's `package.blood`:

```blood
Dep {
    name: "mcp_http"
    source: .Git {
        url: "https://github.com/jhsu/blood-mcp-sdk.git"
        tag: "v0.1.0"
        path: "streamable"
    }
    caps: [.Stdio, .Clock, .Fs, .Net, .Process, .Random, .Scheduler]
}
Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
```

Copy the `grants` array from [workspace.blood](workspace.blood) into your workspace's `Workspace` block, keeping your own `members`. These grants cover HTTP's transitive dependencies. Run `blood pkg lock` from the workspace root.

The [HTTP example](example/web.blood) implements `mcp_http.Handler.invoke` by calling the same application handler as stdio. Provide that layer alongside `mcp_http.App(move server, move options)` to run the endpoint with Blood's `http` package. For an existing router, register a POST route and call `mcp_http.respond(req, server, options)` with a trailing handler closure on that route.

`mcp_http.Options` defaults to `/mcp` and an empty `origins` allowlist. Requests without `Origin` are accepted; a supplied origin must match one configured string exactly. The `hosts` allowlist defaults to `localhost`, `127.0.0.1` and `[::1]` with optional ports. Set it to exact `host[:port]` values when deploying behind a gateway. Public OAuth metadata allows cross-origin GET and OPTIONS; Host validation still applies. The example allows its own loopback origin and uses Blood HTTP's 1 MiB default request limit.

The example above accepts unauthenticated requests. Use `ProtectedApp` for bearer authentication. Origin checks alone do not authenticate callers.

## HTTP authorization

`mcp_http.ProtectedApp` implements the **OAuth resource server** role described in [MCP authorization](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization). It follows the [TypeScript](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/serving/authorization.md) and [Python](https://github.com/modelcontextprotocol/python-sdk/blob/main/docs/run/authorization.md) SDKs: your identity provider issues tokens, your verifier authenticates them, and the SDK enforces the resource and scope policy.

### Try a protected endpoint

The [local example](example/protected.blood) accepts one opaque test token for an hour after startup. It refuses to start without `MCP_DEMO_TOKEN`. Stop the unprotected example first if it is using port 8080.

```sh
export MCP_DEMO_TOKEN="$(openssl rand -hex 32)"
blood build example.protected.main -o .blood/protected
.blood/protected &
server_pid=$!
```

Once the server prints its URL, try discovery and a protected call in the same shell:

```sh
curl -i -X POST http://127.0.0.1:8080/mcp
curl http://127.0.0.1:8080/.well-known/oauth-protected-resource/mcp
curl -i http://127.0.0.1:8080/mcp \
  -H "Authorization: Bearer $MCP_DEMO_TOKEN" \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -H 'MCP-Protocol-Version: 2026-07-28' \
  -H 'Mcp-Method: server/discover' \
  --data '{"jsonrpc":"2.0","id":1,"method":"server/discover","params":{"_meta":{"io.modelcontextprotocol/protocolVersion":"2026-07-28","io.modelcontextprotocol/clientCapabilities":{}}}}'
kill "$server_pid"
unset MCP_DEMO_TOKEN
```

The first POST returns a `401` challenge. The public metadata document identifies the resource, issuer, supported scopes, and bearer header method. The authenticated POST returns the server capabilities. `https://issuer.example` is a placeholder; this demo does not run a login flow.

### Connect an identity provider

1. Create a `Protection` with the registered server, `Options`, public origin, issuer URL, required scopes, and optional operation rules. Supply a trusted origin without a trailing slash. For `https://api.example.com` and path `/mcp`, the expected token audience is exactly `https://api.example.com/mcp`. Use HTTPS outside loopback.
2. Implement `mcp_http.TokenVerifier.verify(token)`. Authenticate the access token using a trusted store, signature verification with your provider's keys, or authenticated introspection. Check token type, validity, and provider-specific restrictions. Never trust decoded JWT claims alone. Return `.Invalid` for rejected credentials, `.Unavailable` on provider failure, or `.Verified(AuthInfo { ... })` for a verified access token.
3. Supply `client_id`, optional `subject`, `issuer`, `resource`, `expires_at` (Unix seconds), and effective `scopes`. Expand scope hierarchies in the verifier. The SDK checks the issuer, audience, expiry, and every required scope on each POST. The `AuthorizedHandler.invoke(call, caller)` layer receives verified claims without the bearer credential.
4. Provide the verifier, authorized handler, clock, and `mcp_http.ProtectedApp(move policy)` as in the example. Expose the MCP endpoint and its path-specific `/.well-known/oauth-protected-resource` document through your TLS gateway. Preserve `Authorization` and the MCP headers.

```blood
let policy = mcp_http.Protection.new(move server, move options,
    "https://api.example.com", "https://id.example.com", ["mcp"], [
        mcp_http.ScopeRule { kind: .Tool, key: "echo", scopes: ["echo"] },
    ])?
```

This policy requires `mcp` for all POSTs and both `mcp` and `echo` to invoke the tool. Rules use a registered tool or prompt name, or a resource URI. Use the registered template string for templated resources. Matching rules combine. Implement `AuthorizedHandler.scopes(call, caller)` to add required scopes from validated arguments and claims. They gate invocation; lists still show registered operations. Check object ownership and tenant permissions in the handler.

| HTTP status | Meaning |
| --- | --- |
| `400` | Duplicate authorization headers or an `access_token` query parameter. |
| `401` | Missing, malformed, expired, or rejected credentials. `WWW-Authenticate` points to the metadata URL. |
| `403` | Insufficient scope: the Bearer challenge lists required scopes. A rejected origin also returns `403`, without an OAuth challenge. |
| `503` | Verifier unavailable; the handler does not run. |

**Client registration:** The [2026-07-28 specification](https://modelcontextprotocol.io/specification/2026-07-28/basic/authorization/client-registration) recommends Client ID Metadata Documents and retains Dynamic Client Registration (RFC 7591) as a deprecated fallback. Registration, PKCE, token issuance, and refresh belong to the client and authorization server. The SDK does not host those endpoints. Stdio is unchanged.

## Comparison with the official TypeScript server SDK

This compares Blood `v0.1.0` with [`@modelcontextprotocol/server` 2.6.0](https://www.npmjs.com/package/@modelcontextprotocol/server/v/2.6.0), the latest stable [TypeScript server SDK](https://ts.sdk.modelcontextprotocol.io/v2/) as of December 24, 2026. Both target [MCP 2026-07-28](https://modelcontextprotocol.io/specification/2026-07-28).

| Feature | Blood `v0.1.0` | TypeScript `2.6.0` |
| --- | --- | --- |
| Protocol negotiation | Per-request metadata and `server/discover` | Same modern flow, plus legacy `initialize` sessions |
| Transports | Stdio and Streamable HTTP via Blood’s `http` package | Stdio and Streamable HTTP with optional Node.js, Express, Fastify and Hono adapters |
| Typed tools | Derive input and output schemas from Blood records with `mcp.Schema` and `std.Json` | Infer handler types from schemas supplied to `registerTool`, including Zod schemas |
| Validation | Built-in [JSON Schema subset](#typed-tools-and-callbacks) for nested inputs and outputs | Uses the supplied schema library for validation and JSON Schema generation |
| Tool registration | Named callbacks, annotations, icons, enable, disable, update and remove | Per-tool callbacks and mutable registrations with annotations and icons |
| Resources | Text and binary data; fixed URIs and whole-segment variables such as `docs://guide/{page}` | Text and binary data; fixed URIs and `ResourceTemplate` with listing and completion callbacks |
| Prompts and content | Multiple messages, text, images, audio, resource links and embedded resources | Same message roles and content types |
| Cancellation | [Live workers](#live-requests) stop between steps on stdio cancellation or HTTP disconnect | Handlers receive an `AbortSignal` and can pass it to cancellable operations |
| Progress, logs and subscriptions | Live workers emit progress, structured logs and filtered change notifications | Request-context helpers and `subscriptions/listen` streams |
| HTTP authorization | Bearer verification hook, protected resource metadata and static or dynamic scope checks | OAuth middleware, protected resource metadata and `scopeChallenge` callbacks |
| Cache hints | Fixed private scope and zero TTL | Configurable cache hints, including per-resource overrides |
| Argument completion | Unsupported | `completable` for prompt arguments and callbacks for template variables |
| Sampling, elicitation and roots | Unsupported | `inputRequired` lets handlers request client input across multiple round trips |

## Specification feature support

Coverage of the [MCP 2026-07-28 specification](https://modelcontextprotocol.io/specification/2026-07-28). **Partial** means the SDK implements the subset described in the last column.

| Feature | Support | Behavior and limits |
| --- | --- | --- |
| JSON-RPC 2.0 | Supported | String and integer IDs, results, and errors. Notifications receive no reply. |
| Versioning and discovery | Supported | Checks per-request metadata. `server/discover` returns supported versions, registered capabilities, and server identity. |
| Cache hints | Supported | Discovery, lists, and resource reads return `ttlMs: 0` and `cacheScope: "private"`. |
| Stdio | Supported | Newline-delimited UTF-8 JSON, sequential or live. |
| Streamable HTTP | Supported | Stateless POST with JSON or SSE including live streams, Host and Origin checks, and standard MCP header validation. |
| Tools | Supported | Typed or explicit schemas, callbacks, rich content, structured results, annotations, icons and mutable registration. |
| JSON Schema 2020-12 | Partial | [Nested validation and schema derivation](#typed-tools-and-callbacks) with a limited keyword set. |
| Resources | Partial | Fixed URIs and simple segment templates, text and binary responses. |
| Prompts | Supported | String arguments and multiple user/assistant messages with rich content. |
| Pagination | Unsupported | Lists return all entries in registration order. Supplying a cursor returns `-32602`. |
| Argument completion | Unsupported | No `completion/complete` handler. |
| Cancellation | Partial | [Live workers](#live-requests) handle stdio cancellation and HTTP disconnects between steps. |
| Progress and logging | Supported | Live workers send request-scoped progress and structured logs. |
| Subscriptions | Supported | Live transports acknowledge filters and emit list and resource changes. |
| Multi-round-trip requests | Unsupported | No `input_required` results for sampling, elicitation, or roots. |
| HTTP authorization | Supported | Opt-in [OAuth resource server](#http-authorization) with RFC 9728 metadata, Bearer challenges, caller claims, and endpoint and operation scopes. Supply a token verifier. |

## Register tools, resources and prompts

See [example/main.blood](example/main.blood) for a server with all three capabilities. Route multiple operations using `call.kind` and `call.key`. The key is a tool name, prompt name, or resource URI. `call.arguments` and the original `call.params` are `std.json.Value` objects.

| Registration | Methods | Handler result |
| --- | --- | --- |
| `server.tool(name, description, parameters)` | `tools/list`, `tools/call` | `.Text(text)`, `.Structured(value)` with a serialized text fallback, `.Blocks(items)`, or `.Error(message)` with `isError: true` |
| `server.resource(uri, name, mime)` | `resources/list`, `resources/read`, `resources/templates/list` | `.Text(text)` or `.Blob(bytes)` |
| `server.prompt(name, description, parameters)` | `prompts/list`, `prompts/get` | `.Text(text)` or `.Messages(items)` |

Register segments with `server.template("docs://guide/{page}", "Guide", "text/plain")?`. Fixed URIs take priority. The matched URI is `call.key`, the registration pattern is `call.registration`, and decoded variables are in `call.arguments`. Validate decoded values before using them as file paths. Query and reserved expansion operators are unsupported.

[Content blocks](mcp/content.blood) include text, image, audio, resource links and embedded resources. Pass raw bytes for media and blobs; the SDK handles base64 encoding.

Unknown operation names or URIs return `-32602`. For prompts and resources, `.Error(message)` returns `-32603`. Only return messages safe to expose to the client.

Parameters default to required strings. Use `required: false` for optional parameters. Tool parameter kinds are `.String`, `.Boolean`, `.Integer` (signed 64-bit integer literals), `.Number`, `.Object`, and `.Array`. The SDK generates a closed JSON Schema 2020-12 object and checks required fields, unexpected arguments, and top-level types. Validate nested values, business rules and authorization in the handler. Prompts accept string parameters only.

## Typed tools and callbacks

[example/typed.blood](example/typed.blood) shows a complete registration. Derive `std.Json` and `mcp.Schema` on your input and output records, then register a named function:

```blood
@derive(std.Json, mcp.Schema)
priv struct Input { names: Vec<str> }

@derive(std.Json, mcp.Schema, Copy)
priv struct Output { total: u64 }

priv fn count(call: mcp.Call) -> mcp.Outcome {
    call.typed<Input, Output> { input => Output { total: input.names.len() } }
}

priv fn register_count(mut server: mcp.Server) fails { mcp.RegistrationError } {
    let tool = mcp.Tool.typed<Input, Output>("count", "Count names", count)?
    tool.annotations = .Some(mcp.Annotations { readOnlyHint: true, openWorldHint: false })
    server.define(move tool)?
}
```

Use the same types in both adapters. `Tool.typed` derives the wire schemas; `Call.typed` decodes the arguments and encodes the result. Nested records, scalar fields, vectors, defaults and `Option` fields are supported. Use ordinary JSON field names. Recursive types and enums are outside the derive implementation. A schema mismatch in tool arguments produces `isError: true` before invocation. An invalid successful output produces `-32603`.

For explicit schemas, pass `mcp.Tool` to `server.define` with `input` and optional `output` JSON values. Input requires an object schema. The validator supports `type`, `properties`, `required`, boolean `additionalProperties`, `items`, `anyOf`, `enum`, `const`, numeric bounds and string/array length bounds. Integers use 64-bit literals. Unsupported keywords such as `$ref` and `pattern` fail registration. A simple tool can also take a fourth argument, `.Some(handler)`. Registered callbacks take precedence over the fallback handler.

Use `server.update_tool(move tool)`, `server.enable(.Tool, "count", false)` and `server.remove(.Tool, "count")` to change registrations. Set `tool.title`, `tool.icons` and `tool.annotations` before registration. `server.identity(title, website, icons, instructions)` controls discovery. `server.method("demo/about", handler)` registers a custom function from JSON params to JSON result fields; the SDK supplies `_meta` and `resultType`. Custom methods use endpoint-wide authorization only.

## Live requests

```sh
blood build example.live.main -o .blood/live
.blood/live          # stdio
.blood/live --http   # prints a loopback URL on stderr
```

[example/live.blood](example/live.blood) implements `mcp.Worker`. Use `server.serve_live()` with `std.tasks.PoolTasks` for stdio, or `mcp_http.LiveApp` with `http.serve_exchange_on` and a finite `tick_ms` for HTTP. Live HTTP uses SSE for invocations and subscriptions. The `work` tool emits progress before its final response; `refresh` disables `echo` and signals a resource update.

- Keep `step` short. Return `.None` to yield, preserve state in `ctx.state`, and return `.Some(outcome)` to finish. `cancelled` runs on stdio `notifications/cancelled` or HTTP stream closure. Cancellation takes effect between steps. A blocking function or synchronous tool callback runs to completion.
- Set `params._meta.progressToken` for `ctx.progress(amount, total, message)` and `params._meta["io.modelcontextprotocol/logLevel"]` for `ctx.log(level, data, logger)`. Each step queues up to 64 combined notifications.
- Send `subscriptions/listen` with `params.notifications` containing `toolsListChanged`, `promptsListChanged`, `resourcesListChanged` or `resourceSubscriptions` (up to 256 URIs). The acknowledgment precedes filtered changes. Inside `step`, use `catalog.enable`, `catalog.describe`, `catalog.remove` or `ctx.updated(uri)`. Changes are coalesced between polls.
- For protected SSE, use `mcp_http.ProtectedLiveApp` with the verifier, `AuthorizedHandler` and `Worker`. Try `.blood/protected --ephemeral --live` with `MCP_DEMO_TOKEN` set. The worker receives verified claims in `ctx.caller`. The SDK checks each subscribed URI before acknowledgment and ends streams on token expiry. It does not recheck revocation during a stream.

## Transport API

- `server.serve` runs the handler synchronously. For explicit control over application effects, use `mcp.Stdio.new()`, loop over `io.next(server)?` until `.None`, and send one `mcp.Stdio.respond(call, outcome)?` per call. The default input limit is 8 MiB per line; pass a different byte limit to `new` if needed.
- `server.route(json)` works without I/O. Ignore `.Silent`, send `.Reply(json)` directly, or handle `.Invoke(call)` and send `call.reply(outcome)`. Use `server.run(call, fallback)` to resolve registered callbacks. `route_value(request, true)` additionally supports `.Listen(sub)` for streaming adapters. Both reply strings are compact JSON without a trailing newline.

## Verify

```sh
blood check
blood lint mcp streamable example
blood test
blood build example.main -o ./demo
blood build example.web.main -o .blood/web
blood build example.protected.main -o .blood/protected
blood build example.live.main -o .blood/live
python3 tests/live.py .blood/live
python3 tests/streamable.py .blood/web .blood/protected
```

Optional integration check (macOS/Linux with `uv`): validate the example's actual stdio replies against the official revision's JSON Schema. Python is used only for integration tests.

```sh
curl -fsSL https://raw.githubusercontent.com/modelcontextprotocol/modelcontextprotocol/main/schema/2026-07-28/schema.json -o .blood/mcp-schema.json
uv run --with jsonschema tests/stdio.py ./demo .blood/mcp-schema.json
uv run --with jsonschema tests/live.py .blood/live .blood/mcp-schema.json
```
