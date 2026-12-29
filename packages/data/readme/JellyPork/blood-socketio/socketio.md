# socketio

`socketio` is a [Socket.IO](https://socket.io) server and client for
[Blood](https://github.com/anomalyco/blood). Browsers and Node programs connect to it with the usual
`socket.io-client`, version 3 or 4.

The server has namespaces, rooms, broadcasts, acknowledgements in both directions and binary data,
over HTTP long polling and WebSocket.

> [!WARNING]
> This package is experimental. Blood is pre-alpha, and nobody has audited this code. Don't put it on
> the open internet. Only Blood 0.0.26 is [supported](COMPATIBILITY.md).

## Install

The package uses Blood's own `http`, and Blood wants your approval for what each package below yours
may do. Add this to your root `package.blood`, or put the `grants` in `workspace.blood` if you have one:

```blood
    caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler, .Stdio]
    grants: [
        Grant { via: ["socketio", "http"], caps: [.Clock, .Fs, .Net, .Process, .Random, .Scheduler] }
        Grant { via: ["socketio", "http", "schedule"], caps: [.Clock] }
        Grant { via: ["socketio", "http", "tls"], caps: [.Fs] }
        Grant { via: ["socketio", "http", "tls.io"], caps: [.Fs, .Net] }
    ]
```

Then:

```sh
blood pkg add github:JellyPork/blood-socketio@v0.1.2 --path socketio --caps Clock,Fs,Net,Process,Random,Scheduler
```

If your package already depends on `http` itself, leave out the first grant and start the other three
at `"http"`: `via: ["http", "schedule"]`.

## Server

You call `next`, it serves everybody until a client does something, and you handle that. What you
keep between events lives in ordinary local variables.

```blood
fn serve() needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random } fails { std.sys.IoError, std.os.Errno } {
    let server = socketio.Server.bind(std.sys.SocketAddr.localhost(3000), .{ cors_origins: ["https://example.com"] })?
    defer server.close()
    while true {
        let .Some(incoming) = server.next()? else { continue }
        match incoming {
            .Connect { socket, nsp, auth } => {
                if auth.get_view("token") is .None { server.io.refuse(socket, "a token is required"); continue }
                let _ = server.io.accept(socket)?
                let _ = server.io.join(socket, "lobby")
            }
            .Event { socket, name, args, ack } => {
                // Everybody in the room except the sender.
                let _ = server.io.broadcast(.{ room: .Some("lobby"), except: .Some(socket) }, name, args)
                if ack is .Some(id) { let _ = server.io.reply(socket, id, socketio.Args.text("sent")) }
            }
            _ => {}
        }
    }
}
```

In the browser:

```js
const socket = io("http://localhost:3000", { auth: { token: "abc" } });
socket.emit("message", "hello", (answer) => console.log(answer));
```

You must answer every `Connect` with `accept` or `refuse`, and nobody else will check the namespace:
an unknown one arrives like any other. `args.at<T>(i)` decodes an argument into a Blood type, and
`args.binary(i)` gives you a `Buffer` or `ArrayBuffer`.

With `http: true` in the options, requests for other paths arrive as `Http` events, so one program can
also serve its page. [`chat/`](chat/main.blood) does that in about 80 lines:

```sh
blood run socketio_chat.main
```

## Client

```blood
fn ask(url: str) -> str
    needs { std.sys.Net, std.sys.Poll, std.sys.Clock, std.sys.Random, std.sys.TlsRoots, http.HostLookup }
    fails { socketio.ClientError, std.json.Bad }
{
    let client = socketio.Client.connect(url)?
    defer client.close()
    let id = client.emit_ack("message", socketio.Args.text("hello"))?
    while true {
        match client.next(.Some(5_000))? {
            .Some(.Ack { id: got, args }) => if got == id { return args.at<str>(0)? }
            .Some(.Disconnect { .. }) | .None => break
            _ => {}
        }
    }
    ""
}
```

Provide `http.DnsLookup` for `http.HostLookup` in `main`. As with Blood's `http`, plain `http://` and
private addresses are refused unless you allow them in `ClientOptions.dial`.

The client answers heartbeats inside `next`, so call it at least every few seconds.

## Limits

- The server runs on one thread. A slow handler delays every client, so give long work to a task and
  poll with `next(.Some(ms))`.
- There is no TLS in the server. Put a reverse proxy in front of it.
- The client uses WebSocket only and doesn't reconnect.
- There is no WebSocket compression, connection state recovery, or adapter to join several servers.
- Events are JSON. The MessagePack parser isn't supported.
- `cors_origins` controls polling. Browsers let any page open a WebSocket, so check
  `server.io.header(socket, "origin")` before accepting if you use cookies.

## Testing

`blood test` needs no network beyond loopback. [`interop/run.sh`](interop/run.sh) needs Node and runs:

- the official [Engine.IO](https://github.com/socketio/engine.io-protocol) and
  [Socket.IO](https://github.com/socketio/socket.io-protocol) protocol suites, 24 and 32 tests;
- nine scenarios with `socket.io-client` 4.8.4, each over polling, WebSocket, and an upgrade from one
  to the other;
- this package's client against the `socket.io` 4.8.4 server;
- a fuzzer that sends broken HTTP, WebSocket and Socket.IO input, then checks that the server still
  answers.

All of them pass.

## Speed

On my laptop the server spends 5 µs of CPU on an acknowledged event, and Node's spends 12. For each
client that receives a broadcast it's 2.1 against 4.8. The [benchmark page](bench/README.md) says how
I measured that and what it leaves out.

## More

See the [changelog](CHANGELOG.md), and [how to contribute](CONTRIBUTING.md) or
[release](RELEASING.md). The code has an [MIT license](LICENSE). Neither Anomaly nor the Socket.IO
authors are involved in this project.
