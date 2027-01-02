---
title: gRPC and Protobuf
description: bproto turns a .proto file into Blood message types and a typed gRPC client and server. The grpc package runs them over HTTP/2.
---

gRPC in Blood uses these pieces:

- `bproto` reads your `.proto` files and writes Blood code. You get message structs with `encode` and `decode`. For each service you also get a typed client, a server trait and a dispatcher.
- The generated messages call the [`proto`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/proto) package.
- The [`grpc`](https://github.com/anomalyco/blood/tree/v{{VERSION}}/pkg/grpc) package runs the calls over HTTP/2, in pure Blood.

All three ship with the compiler as source in the Blood repository.

`grpc` is early. Its TLS support uses Blood's own TLS 1.3, which is pre-alpha and unaudited, so don't use it in production.

## Adding grpc to a package

`proto` needs no capabilities. `grpc` needs six, and its own dependencies need grants:

```sh
blood pkg add proto
blood pkg add grpc --caps Clock,Fs,Net,Process,Random,Scheduler
blood pkg add tls --caps Fs
```

The second command changes nothing at first. It prints the `Grant` lines that `grpc`'s dependencies need. Paste them into `grants`, then run `blood pkg lock`.

Since 0.0.27 every program that opens a channel or serves calls provides a `tls.Tls` layer, so it lists `tls` directly. A server also accepts sockets with the `http` package, so it lists `http` directly too. With all four, `package.blood` looks like this (in a workspace, `grants` go in `workspace.blood`):

```blood show title="package.blood"
Package {
    name: "greetapp"
    deps: [
        Dep { name: "proto", source: .Blood }
        Dep { name: "grpc", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
        Dep { name: "http", source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
        Dep { name: "tls", source: .Blood, caps: [.Fs] }
    ]
    grants: [
        Grant { via: ["http", "schedule"], source: .Blood, caps: [.Clock] }
        Grant { via: ["http", "tls.io"], source: .Blood, caps: [.Fs, .Net] }
    ]
}
```

Without `http` as a direct dependency, the grants go through `grpc` instead, such as `Grant { via: ["grpc", "http"], source: .Blood, caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }`. `blood pkg add` prints the exact lines for your package. With `tls` listed directly, drop any `Grant { via: ["grpc", "tls"], ... }` line, or `blood pkg lock` fails.

## Generating code with bproto

`bproto` has no release archive. Build it from a checkout of the Blood repository at the tag for your compiler, from the repository root:

```sh
blood build bproto.main -o target/bproto
```

Take this schema, saved as `schema/greet/v1/greet.proto`:

```text
syntax = "proto3";

package greet.v1;

message HelloRequest {
  string name = 1;
}

message HelloReply {
  string message = 1;
}

service Greeter {
  rpc SayHello(HelloRequest) returns (HelloReply);
  rpc Countdown(HelloRequest) returns (stream HelloReply);
  rpc Collect(stream HelloRequest) returns (HelloReply);
  rpc Chat(stream HelloRequest) returns (stream HelloReply);
}
```

`generate --grpc` writes a `.pb.blood` file and, for files that declare a service, a `.grpc.blood` sidecar next to it. File operands are relative to `--proto-path`, and imports load from there too:

```text
$ bproto generate --grpc --proto-path schema --out src/generated greet/v1/greet.proto
$ find src/generated -type f
src/generated/bproto.manifest
src/generated/greet/v1/greet.pb.blood
src/generated/greet/v1/greet.grpc.blood
```

The generated code lives in the namespace from the `package` line, here `greet.v1`:

- `greet.pb.blood` holds `HelloRequest` and `HelloReply`, each with `encode`, `decode` and the method paths such as `greet.v1.GREETER_SAY_HELLO.path`.
- `greet.grpc.blood` holds `GreeterClient`, the `GreeterServer` trait and `GreeterDispatcher`.

Without `--grpc` you get messages only. Since 0.0.27 the client methods need `tls.Tls`, so regenerate sidecars made by an older `bproto`.

Run `bproto check` with the same arguments in CI:

| Exit code | Meaning |
|---|---|
| `0` | The files on disk match the schemas. |
| `1` | Some files are missing, outdated or stale. |
| `2` | A usage error, a schema error or an unsafe path. |

One `generate` command owns an output folder, so list every schema for that folder in the same command. `bproto` also reads a binary `FileDescriptorSet` with `--descriptor-set FILE`.

The generated `encode` and `decode` call `proto.Writer` and `proto.Reader`. You can use them directly. This is the Protobuf encoding guide's example, field 1 set to `150`:

```blood
test "field 1 = 150 encodes as 08 96 01" {
    let w = proto.Writer.new()
    w.uint64(1, 150)
    let wire = w.finish()
    assert wire == [0x08u8, 0x96, 0x01]

    let data = wire.view_of()
    let r = proto.Reader.new(data, proto.Options.standard())?
    match r.next(data)? {
        .Some(f) => {
            assert f.number() == 1
            assert r.uint64(data, f)? == 150
        },
        .None => assert false,
    }
}
```

Proto3 writers leave out fields that hold their default value. Decoding keeps fields it doesn't know in each message's `unknown`, so they survive a decode and encode.

`proto.Options.standard()` caps a message at 4 MiB and nesting at 100 levels. Every decode failure is a `proto.Error` with the byte offset.

## Writing a server

Implement the generated `GreeterServer` trait. Each method gets a `grpc.ServerContext` and fails with a `grpc.Status` to send an error.

A unary method returns `.Some(reply)`. Each method also has a `_close` hook that runs once when the call ends, however it ends:

```blood show
pub struct Greeter {}

impl greet.v1.GreeterServer for Greeter {
    fn rpc_say_hello(mut h: Greeter, mut ctx: grpc.ServerContext, req: greet.v1.HelloRequest)
        -> Option<greet.v1.HelloReply> fails { grpc.Status } {
        if req.name == "" {
            fail grpc.Status.invalid_argument("name is required")
        }
        .Some(greet.v1.HelloReply { message: "Hello, ${req.name}!" })
    }

    fn rpc_say_hello_close(mut h: Greeter, ctx: grpc.ServerContext, end: grpc.ServerEnd) {}

    // rpc_countdown, rpc_collect_* and rpc_chat_* are under "Streaming" below
}
```

`grpc` has no accept loop of its own: your program accepts each connection, wraps it in an HTTP/2 socket and hands it to a `grpc.ServerConnection` with the generated dispatcher. `poll` serves every call on the connection until the deadline you give it. A cleartext server provides `tls.Disabled`, which satisfies `tls.Tls` and refuses every TLS handshake:

```blood show
pub fn main() fails { std.sys.IoError, http.FetchError } {
    provide { std.sys.Host, tls.Disabled } {
        let listener = std.sys.Net.listen(std.sys.SocketAddr.localhost(50051), std.sys.ListenOptions { backlog: 64 })?
        defer { std.sys.Net.close(move listener) ?? () }
        loop {
            let peer = std.sys.Net.accept(listener)?
            let socket = http.H2Socket.accept(move peer, http.H2Config.streaming())?
            let conn = grpc.ServerConnection.new(move socket, greet.v1.GreeterDispatcher.new(Greeter {}))
            while !conn.is_closed() {
                conn.poll(std.sys.Clock.now() + 20_000_000)
            }
            conn.close()
        }
    }
}
```

This serves one connection at a time, in cleartext HTTP/2 (h2c). Your methods run on the connection's loop, one at a time, and must not block.

To serve many connections on worker threads, call `grpc.serve_reactor(addr, port, workers, |_worker| greet.v1.GreeterDispatcher.new(Greeter {}))` instead. It needs `std.tasks.Tasks`. Since 0.0.26 the handler type must be `std.Storable`.

To serve over TLS:

1. Provide `tls.Unaudited` instead.
2. Open a `tls.Server` with `tls.Tls.open_server(config)`, from a `tls.ServerConfig` whose `alpn` list includes `"h2"`.
3. Accept each connection with `http.accept_tls(fd, server, http.H2Config.streaming(), deadline)`.

A method can do more through `ctx`:

| Call | What it does |
|---|---|
| `ctx.metadata()` | Reads the request headers. |
| `ctx.send_initial_metadata(meta)` | Sends headers once. |
| `ctx.set_trailing_metadata(meta)` | Sets trailers. |
| `ctx.deadline_ns()` | Returns the client's deadline. |

Returning `.None` leaves the call open without a reply until it times out, the client cancels or the connection closes.

### Testing a server without a socket

The dispatcher is a `grpc.ServerHandler`, so a test can feed it a call directly and read back what it would send:

```blood show
test "SayHello without a socket" {
    let d = greet.v1.GreeterDispatcher.new(Greeter {})
    let call = grpc.ServerCall.new(1, greet.v1.GREETER_SAY_HELLO.path.clone(), grpc.Metadata.new(),
        .Identity, .None, grpc.EnvelopeLimits.default(), .Open)
    grpc.ServerHandler.start(mut d, mut call)?
    grpc.ServerHandler.message(mut d, mut call, greet.v1.HelloRequest.encode(greet.v1.HelloRequest { name: "Ada" }))?
    grpc.ServerHandler.half_close(mut d, mut call)?
    let replies: Vec<str> = []
    let codes: Vec<grpc.Code> = []
    for action in call.take_actions() {
        match action {
            .Message { payload } => {
                let reply = greet.v1.HelloReply.decode(payload.view_of(), proto.Options.standard())?
                replies.push(reply.message.clone())
            },
            .Trailers { status, .. } => codes.push(status.code),
            _ => (),
        }
    }
    assert replies == ["Hello, Ada!"]
    assert codes == [.Ok]
}
```

## Calling a server

A `grpc.Channel` is one HTTP/2 connection. Open it once, wrap it in the generated client and reuse it for every call.

`cleartext` is the only way to get an unencrypted channel. Addresses such as `127.0.0.1` and `10.0.0.5` are refused until you add `.with_private_ips()`. A cleartext client provides `tls.Disabled`:

```blood show
pub fn main() fails { grpc.Status, std.sys.IoError } {
    provide { std.sys.Host, http.DnsLookup, tls.Disabled } {
        let cfg = grpc.ChannelConfig.cleartext("127.0.0.1", 50051)?
            .with_private_ips()
            .with_default_timeout_ms(5_000)
        let client = greet.v1.GreeterClient.new(grpc.Channel.open(move cfg)?)
        defer greet.v1.GreeterClient.close(move client)
        let reply = client.say_hello(greet.v1.HelloRequest { name: "Ada" })?
        std.sys.Stdio.write_out("${reply.message}\n")?
        let opts = grpc.CallOptions.default().with_timeout_ms(200)
        let fast = client.say_hello_with(greet.v1.HelloRequest { name: "Lin" }, move opts)?
        std.sys.Stdio.write_out("${fast.message}\n")?
    }
}
```

For TLS, use `grpc.ChannelConfig.tls(host, port, roots)` and provide `tls.Unaudited` in place of `tls.Disabled`.

> [!WARNING]
> Provide `tls.Unaudited` once in `main` and pass `needs { tls.Tls }` down to helpers. A `tls.Unaudited` provided inside a helper compiles, but its connections fail at run time.

The channel checks the server strictly:

- It trusts only the `tls.TrustStore` you pass, never the system store.
- It checks the server's name against `host`.
- It needs TLS 1.3 with ALPN `h2`.

There is no option to skip verification.

### Deadlines

Every call has a deadline unless you remove it. The channel's default is 30 seconds (`with_default_timeout_ms` changes it, `without_default_timeout` removes it).

For one call, use the `_with` form of the method and pass `grpc.CallOptions` with `with_timeout_ms`, `with_deadline_unix_ms` or their `_ns` versions. When the deadline passes, that call fails with `DeadlineExceeded`, and the channel keeps working for other calls.

The deadline goes to the server as a `grpc-timeout` header of at most 8 digits and a unit. When a timeout doesn't fit, it's rounded up, so the server never sees a shorter deadline than you set:

```blood
test "grpc-timeout on the wire" {
    let opts = grpc.CallOptions.default().with_timeout_ms(1_500)
    assert opts.timeout_wire(0) == .Some("1500m")
    assert grpc.CallOptions.default().timeout_wire(0) == .None
    assert grpc.format_timeout_wire(100_000_000_001) == "100001m"
}
```

`CallOptions` also takes `with_metadata(meta)` for request headers and `with_compression(...)` with `.Gzip`, `.Deflate` or `.Zstd`.

Metadata keys are lowercase `[0-9a-z_.-]`. Binary values go under keys ending in `-bin`, added with `append_bytes`. The rest fail with `InvalidArgument`:

```blood
test "metadata keys are checked" {
    let meta = grpc.Metadata.new()
    meta.append("x-request-id", "r-17")?
    meta.append_bytes("trace-bin", [1u8, 2, 3])?
    let bad: Option<grpc.Code> = try { meta.append("X-Request-Id", "r-18")?
        .None } catch { err => .Some(err.code) }
    assert bad == .Some(.InvalidArgument)
    assert meta.get("x-request-id") == .Some("r-17")
}
```

## Streaming

The schema above has all four kinds of call. The server methods below go inside the `impl greet.v1.GreeterServer for Greeter` block.

A stream of replies goes through a `grpc.ServerSink`, and the method calls `ctx.finish(...)` when the stream is done. A method that returns without finishing leaves the call open.

```blood show
fn rpc_countdown(mut h: Greeter, mut ctx: grpc.ServerContext, req: greet.v1.HelloRequest,
    mut out: grpc.ServerSink<greet.v1.HelloReply>) fails { grpc.Status } {
    for n in [3u64, 2, 1] {
        out.send(ctx, greet.v1.HelloReply { message: "${n}" })?
    }
    out.send(ctx, greet.v1.HelloReply { message: "Hello, ${req.name}!" })?
    ctx.finish(grpc.Status.ok())
}
```

A call with a stream of requests gets three methods. `_open` runs when the call starts, `_message` runs for each request, and `_end` runs when the client finishes sending. Keep state for each call in your server struct, keyed by `ctx.id()`, and remove it in `_close`, which runs on every ending, including errors and cancellations:

```blood show
pub struct Greeter {
    names: Map<u32, Vec<str>> = Map.new(),
}

fn rpc_collect_open(mut h: Greeter, mut ctx: grpc.ServerContext) fails { grpc.Status } {
    h.names.insert(ctx.id(), [])
}

fn rpc_collect_message(mut h: Greeter, mut ctx: grpc.ServerContext, msg: greet.v1.HelloRequest)
    fails { grpc.Status } {
    let names: Vec<str> = h.names.remove(ctx.id()) ?? []
    names.push(msg.name.clone())
    h.names.insert(ctx.id(), move names)
}

fn rpc_collect_end(mut h: Greeter, mut ctx: grpc.ServerContext)
    -> Option<greet.v1.HelloReply> fails { grpc.Status } {
    let names: Vec<str> = h.names.remove(ctx.id()) ?? []
    .Some(greet.v1.HelloReply { message: "Hello, ${std.text.join(names, ", ")}!" })
}

fn rpc_collect_close(mut h: Greeter, ctx: grpc.ServerContext, end: grpc.ServerEnd) {
    let _ = h.names.remove(ctx.id())
}
```

A bidirectional method looks the same, except that `_message` and `_end` also get a `ServerSink` for replies. A sink holds 64 messages per method call by default. One more fails with `ResourceExhausted`.

On the client, a call returns a handle. The handle's methods take the client as `mut client`, because one channel carries all calls. Call `close` when you're done, or the stream stays open on the channel:

```blood show
let stream = client.countdown(greet.v1.HelloRequest { name: "Bo" })?
defer stream.close(mut client)
while stream.recv(mut client)? is .Some(msg) {
    std.sys.Stdio.write_out("${msg.message}\n")?
}

let up = client.collect()?
for name in ["Ada", "Bo", "Cy"] {
    up.send(mut client, greet.v1.HelloRequest { name: name.clone() })?
}
up.finish(mut client)?
let summary = up.recv(mut client)?   // "Hello, Ada, Bo, Cy!"
up.close(mut client)

let chat = client.chat()?
chat.send(mut client, greet.v1.HelloRequest { name: "Dee" })?
chat.finish(mut client)?
while chat.recv(mut client)? is .Some(msg) {
    std.sys.Stdio.write_out("${msg.message}\n")?
}
chat.close(mut client)
```

`recv` returns `.None` once the stream ends cleanly. A stream handle's `.receiver()` turns it into a `grpc.Receiver` with `for_each`, `for_each_if`, `fold`, `find` and `take(n)`. These take the channel, close the call on every way out, and fail with `grpc.ReceiverMismatch` if you pass a different channel:

```blood show
pub fn total_len(mut client: greet.v1.GreeterClient) -> u64
    needs { std.sys.Net, std.sys.Poll, std.sys.Clock, tls.Tls } fails { grpc.Status, grpc.ReceiverMismatch } {
    let rx = client.countdown(greet.v1.HelloRequest { name: "Bo" })?.receiver()
    rx.fold(mut client.channel, 0u64, |move acc, move msg| acc + msg.message.len())?
}
```

Since 0.0.26, `fold` moves the accumulator and each message into the callback, and both types must be `std.Storable`.

## Errors and status codes

Every failure is a `grpc.Status`: one of the 17 gRPC codes in `grpc.Code` and a message. A server method fails with one, built by `grpc.Status.not_found(msg)`, `invalid_argument`, `permission_denied` and the like, and the client's call fails with the same code and message. Catch it like any other [error](errors):

```blood
test "status codes" {
    let missing = grpc.Status.not_found("no user 7")
    assert missing.code == .NotFound
    assert missing.message == "no user 7"
    let r: Option<grpc.Code> = try { let _ = missing.ensure_ok()?
        .None } catch { err => .Some(err.code) }
    assert r == .Some(.NotFound)
    assert grpc.Code.from_http_status(503) == .Unavailable
}
```

Some codes come from the library rather than your code:

| Code | When |
|---|---|
| `InvalidArgument` | The server couldn't decode a request, or a unary call got zero or two requests. Also a bad host, metadata key or channel address on the client |
| `Internal` | A unary reply had zero or several messages or didn't decode |
| `Unimplemented` | The method path isn't in the dispatcher, or the peer sent a compression other than identity, gzip, deflate or zstd |
| `DeadlineExceeded` | The call's deadline passed |
| `Cancelled` | You cancelled the call with `cancel` |
| `ResourceExhausted` | A message passed the 4 MiB limit, or a queue or sink is full |
| `FailedPrecondition` | You used a stream with a channel it doesn't belong to, or after closing it |

A response that isn't gRPC maps its HTTP status: 400 is `Internal`, 401 `Unauthenticated`, 403 `PermissionDenied`, 404 `Unimplemented`, 429, 502, 503 and 504 `Unavailable`, and anything else `Unknown`. A missing status is never `Ok`.

A call's failure doesn't break the channel. A connection failure does, and stays: `Channel.failure()` returns it, and you open a new channel to reconnect.

## Limits

- TLS runs on Blood's own TLS 1.3, which is pre-alpha and unaudited.
- HTTP/2 only. There's no HTTP/1.1, gRPC-Web, h2c upgrade or fallback from TLS to cleartext.
- Compression is `identity`, `gzip`, `deflate` or `zstd` (deflate and zstd since 0.0.27). `ServerConnection` replies with the first of gzip, deflate and zstd that the client accepts, and sends a message uncompressed when compressing doesn't shrink it. `serve_reactor` replies uncompressed unless a method calls `call.enable_response_encoding(.Gzip)` before sending headers.
- No reconnect, retries, load balancing, connection pool, health checks, reflection or interceptors.
- Status details are kept as raw `google.rpc.Status` bytes (`Status.details_wire()`). `grpc` doesn't decode them into types.
- Server methods run one at a time on the connection's loop and can't wait or block.
- Messages are capped at 4 MiB each way. A channel queues up to 64 messages and 8 MiB per call. `with_envelope_limits` and `with_queue_limits` change these.
- `bproto` reads proto3 schemas only. Any other `syntax` line fails with "only proto3 schemas are supported". It has no release archive, so you build it from the Blood repository.

`grpc.ContentType` was removed in 0.0.26. Use `http.h2.GrpcContentType` if you read the header yourself.
