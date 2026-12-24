# blood-hook

A local webhook inspector with live updates and one-click replay, in one native binary, written in [Blood](https://github.com/anomalyco/blood).

![blood-hook showing a captured payment.succeeded webhook with its formatted JSON body and headers, after a replay answered 200 OK in 0.3 ms](docs/screenshot.png)

```sh
./blood-hook
# blood-hook is listening on http://127.0.0.1:8080
sh examples/send_samples.sh   # in another terminal
```

Point a webhook at `http://127.0.0.1:8080/hook/anything` and open the page:

- **Capture:** `GET`, `POST`, `PUT`, `PATCH` and `DELETE` on `/hook` or `/hook/*` are saved to SQLite and answered with `200 {"ok":true,"id":N}`.
- **Live feed:** new requests appear at the top as they arrive, newest first, with method badges, size and age.
- **Filter:** type to narrow the feed by path, method, event name or body.
- **Inspector:** the body as formatted JSON plus a table of every header as it arrived.
- **Replay:** send a captured request again to a local target and see the answer, such as `200 OK · 0.3 ms`.
- **Persistence:** requests are kept in `hooks.db` across restarts.

There is no Node, no npm, no CDN and no web fonts. The HTML, CSS and JS are compiled into the binary, so it works fully offline.

## Quickstart

You need Blood v0.0.20 and Clang 16 or newer. Blood uses Clang to build native binaries; set `BLOOD_CC=/path/to/clang` if it is not on `PATH`.

```sh
git clone <this repo> && cd blood-hook
blood build -o blood-hook
./blood-hook --port 8080 --db hooks.db
sh examples/send_samples.sh
```

Flags:

| Flag | Default | What |
|---|---|---|
| `--port` | `8080` | port on `127.0.0.1` |
| `--db` | `hooks.db` | SQLite file for captured requests |
| `--replay-to` | `http://127.0.0.1:<port>/echo` | where Replay sends requests |

The server binds to `127.0.0.1` only. A bad flag, an unusable database or a refused replay target gives a one-line error and exit code 1. The five sample webhooks in `examples/` are fictional.

## How it works

| Part | Uses |
|---|---|
| HTTP server, routes, Server-Sent Events and the replay client | Blood's first-party `http` package |
| Storage | `bsqlite` (SQLite) |
| Event names and JSON responses | `std.json` |

API:

- `GET /api/requests?q=stripe` lists up to 500 requests, newest first: `{"count":N,"requests":[...]}`.
- `GET /api/requests/{id}` returns one request with its headers and body.
- `POST /api/requests/{id}/replay` sends it again and returns `{"status","reason","ms","target"}`.
- `GET /api/events` is the SSE stream of new requests.
- `/echo` answers with the method, path and body size, without storing anything. It is the default replay target.

Errors are JSON `{"code","message"}`: `404` for an unknown id, `405` for a method that is not captured, `413` for a body over 256 KiB (not stored), `424` when the replay target does not answer.

Replay guard: the target must be plain `http://` to `127.0.0.1`, `localhost` or `[::1]`. It is checked at startup and again on every replay, and the client's host lookup only resolves those names. Replay sends the saved method, headers and body, minus connection headers such as `Host` and `Content-Length`.

Source layout:

| File | Lines | What |
|---|---:|---|
| `src/main.blood` | 115 | flags, startup errors, signals, server and replay worker |
| `src/inspector.blood` | 236 | routes, capture, list, detail, SSE, size limit |
| `src/replay.blood` | 97 | replay target guard, header filtering, sending |
| `src/store.blood` | 151 | SQLite schema, insert, filtered list |
| `src/ui.blood` | 339 | embedded web UI: 80 lines of CSS, 204 of JS, 55 of HTML and Blood |
| `src/inspector_tests.blood` | 223 | 11 tests |
| `src/store_tests.blood` | 55 | 2 tests |

## Tests

```sh
blood check && blood test && blood lint src
```

The tests cover capture and listing, the filter, JSON errors, the body limit, the echo, escaping captured bodies in the page, replay, the replay target guard, loopback-only lookup, header filtering, flags, and data surviving a restart.

## Numbers

Measured in one session on one Linux x86-64 machine. Treat these as rough figures, not benchmarks.

| Measure | Value |
|---|---|
| Binary size | 7,772,496 bytes (about 7.8 MB) from a clean checkout, dynamically linked against libc |
| Memory while serving | about 11.7 MB (`VmRSS`) |
| Startup | about 2.5 ms until the port accepts connections with an existing database; about 15 ms when it creates a new one on disk |
| Capture | about 38 ms per request with the database on an ext4 disk, about 0.4 ms on tmpfs. Each capture is a durable SQLite commit, and the disk time is mostly `fsync` |
| Live update | about 45 ms from a POST to the browser event on disk, about 0.9 ms on tmpfs |
| Replay | about 0.4 ms per replay request to the built-in `/echo`; the server reports about 0.16 ms |

## Status

Blood is pre-alpha (v0.0.20), and so is this app. It is meant for inspecting webhooks on your own machine, not for production use. Known limits: bodies are stored as text, the http client is IPv4-only so a `[::1]` replay target is accepted but untested, `HEAD` and `OPTIONS` are not captured (`405`), and the feed shows at most 500 requests.

## How it was built

Claude Code (Opus 5.6) wrote the Blood code and the web UI, using the agent skill that ships with Blood (`share/skill` in the release archive). It took two prompts: the first built the app, and the second fixed the spacing of the Live indicator and a wrapping header line after a browser check. The sample webhooks were written separately. The result was reviewed and tested before release.

## License

MIT. See [LICENSE](LICENSE).
