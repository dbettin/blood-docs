# blood-agent

**A local agent API for terminal apps written in Blood.** AI tools list the app's terminals, open and close local shells, read them, type into them, run commands and wait for output, over HTTP on `127.0.0.1` with a bearer token and permission modes. It speaks the wire format of [ams-term](https://github.com/msalexms/ams-term)'s agent API, so the same clients work for those routes.

Requires Blood 0.0.19. Blood is pre-alpha, so expect this library to change with it.

## Install

In your `package.blood`:

```blood
deps: [
    Dep { name: "agent", source: .Git { url: "https://github.com/msalexms/blood-agent", tag: "v0.6.0" }, caps: [.Clock, .Net] }
]
```

Then run `blood pkg lock`.

## Use

The library owns the protocol; your app owns the terminals. Poll the server from your loop, do
what each request asks and reply. `.Exec` and `.Wait` take longer than one turn: keep a state
machine and reply when it yields.

```blood
priv struct Running { priv conn: u64, priv session: str, priv exec: agent.Exec, priv done: bool }

// Once per turn of the loop.
for request in server.poll(config, app.mode) {
    let conn = request.conn
    match request.action {
        .Health => server.reply(conn, agent.health_response(config, app.mode, app.count())),
        .ListSessions => server.reply(conn, agent.sessions_response(app.sessions().view_of())),
        .ReadScreen { id, tail } => server.reply(conn, app.screen(id, tail)),
        .ReadOutput { id, since, max_bytes, strip } => server.reply(conn, app.output(id, since, max_bytes, strip)),
        .SendInput { id, input } => server.reply(conn, app.type_into(id, input)),
        .OpenLocal { request: wanted } => server.reply(conn, app.open(wanted)),   // agent.session_response(..)
        .CloseSession { id } => server.reply(conn, app.close(id)),                // agent.closed_response(id)
        .Exec { id, command, timeout_ms, max_bytes } => {
            // Unknown `id`: reply agent.session_not_found(id) instead.
            let run = agent.Exec.new(app.shell(id), command, app.random_token(), timeout_ms, max_bytes, app.output_seq(id), now_ms)
            app.write(id, run.input())
            app.execs.push(Running { conn, session: id.clone(), exec: move run, done: false })
        },
        .Wait { id, spec } => {
            let watch = agent.Wait.new(spec, app.output_seq(id), now_ms)
            // `since_seq` may ask for older output: feed `watch` from your buffer,
            // starting at `watch.seq()`, then keep it like an exec.
        },
    }
}
// `fresh` is what the PTY of each session printed this turn, `seq` the offset just past it.
for i in 0..app.execs.len() {
    if !server.is_waiting(app.execs[i].conn) {
        app.execs[i].done = true                       // the client hung up
    } else if app.execs[i].exec.feed(fresh.view_of(), seq, now_ms) is .Some(result) {
        server.reply(app.execs[i].conn, agent.command_response(result))
        app.execs[i].done = true
    }
}
```

What each turn owes an `Exec` or `Wait`:

- Feed it every byte its terminal printed since the last turn, in order and only once, with the
  offset just past them; feed empty bytes when there are none, or it never times out.
  `now_ms` is any clock in milliseconds that does not go back.
- When `feed` returns a result, reply and drop it.
- When the terminal closes, reply with `exec.finish(false, now_ms)` or `wait.finish()`.
- When `server.is_waiting(conn)` turns false, drop it. The command keeps running in the shell.

The `token` of an exec must be new each time and made of letters and digits (12 random hex
digits). It goes into `__AMS_S_<token>__` / `__AMS_E_<token>__` markers, so a host that paints
an SSH stream can hide the wrapper line with `termstream.EchoFilter` and the same token.

Answer an unknown terminal with `agent.session_not_found(id)`, and failures with
`agent.open_failed(reason)`, `agent.exec_failed(reason)` or `agent.error_response(500, message)`.

Without the server helper, `agent.handle(bytes, config, mode)` is the whole API as a pure
function: it says to read more, send a reply, or perform an action. `agent.encode_response`
turns the reply into bytes.

`parse_runtime` and `call` are the client side: read `runtime.json` and send one request.

## Routes

| Route | Mode needed |
|---|---|
| `GET /health` | any, no token |
| `GET /api/v1/sessions` | Full Access, Read Only |
| `GET /api/v1/sessions/{id}/screen?tail=N` | Full Access, Read Only |
| `GET /api/v1/sessions/{id}/output?since=N&max_bytes=N&strip=true` | Full Access, Read Only |
| `POST /api/v1/sessions/{id}/wait` with `{"pattern", "idle_ms", "timeout_ms", "since_seq"}` | Full Access, Read Only |
| `POST /api/v1/sessions/{id}/input` with `{"text": "...", "keys": ["Enter"]}` | Full Access |
| `POST /api/v1/sessions/{id}/exec` with `{"command", "timeout_ms", "max_bytes"}` | Full Access |
| `POST /api/v1/sessions/ssh` with `{"saved_id", "title"}` | Full Access |
| `POST /api/v1/sessions/local` with `{"shell", "command", "args", "cwd", "cols", "rows", "title"}` | Full Access |
| `DELETE /api/v1/sessions/{id}` | Full Access |

`keys` are sent before `text`. `POST` bodies need `Content-Type: application/json`.
`timeout_ms` is kept within 200 to 120000 (30000 for exec and 15000 for wait when absent).
`pattern` is a plain substring: `is_regex: true` gets 400. `idle_ms` counts only without a
`pattern`.

## Security

- The server binds `127.0.0.1` only.
- A `Host` header that is not loopback, or any `Origin` header, gets 403 (400 with no `Host`), so web
  pages and DNS rebinding cannot reach the API.
- Tokens are compared in constant time. The app makes the token (from `std.sys.Random`) and
  stores it; `agent.runtime_json` builds the `runtime.json` clients read it from.
- Heads are limited to 16 KiB, bodies to 4 MiB, connections to 16; slow clients are dropped.
- `GET /health` tells any local process the version, terminal count and mode.

## Standards

| Document | What is covered |
| --- | --- |
| [RFC 9112](https://www.rfc-editor.org/rfc/rfc9112), [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110) | an HTTP/1.1 server with one request per connection and bodies framed by `Content-Length` or in chunks |
| [RFC 6750](https://www.rfc-editor.org/rfc/rfc6750) | the token in the `Authorization` header |
| ECMA-48 and [xterm's sequences](https://invisible-island.net/xterm/ctlseqs/ctlseqs.html) | what `strip_ansi` removes and the bytes of named keys |

Arrows are sent in their normal form, not the one of application mode.

## Limits

One request per connection (`Connection: close`). Trailers after a chunked body are dropped.
At most 16 connections at once, pending execs and waits included.
`poll` never blocks and there is nothing to wait on, so call it on each turn of your loop.
A request you never `reply` to holds its connection until the client leaves.

Exec reads the output from the raw stream, so it sees what the shell and ConPTY wrote: a line
wider than the terminal may come back broken at the width, with the character at the break
repeated (seen with PowerShell and Git bash). A timed out command is not interrupted. Two execs
in one terminal at the same time interleave. No regular expressions, no SSH session opening,
no WebSocket or MCP.

## Develop

```sh
blood test
```

## License

MIT, see [LICENSE](LICENSE).
