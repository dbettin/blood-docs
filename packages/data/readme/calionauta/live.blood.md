# live.blood

Typed live state for Blood apps over SSE.

Your Blood server owns one `@derive(std.Json)` struct and publishes it as SSE
snapshots; a Blood client (a zero-import `ui.web` Wasm app, or anything else
that can feed bytes) decodes each event straight back into that same struct and
draws it with whatever UI it already uses. Local interactions leave the client
as **intents** (a JSON body POSTed back to the server).

This is a transport + codec, not a UI framework: no reactivity graph, no
attributes, no routing, no state container. The app's own `Model` stays the
single state.

- `deps: []`, `caps: []` — pure Blood, zero dependencies.
- `js/live.js` — zero-dependency ES module (SSE reader + reconnect, Wasm
  bridge, intent POST). No build step; works in browsers and Node 22.

## Install

```blood
Dep { name: "live", source: .Git { url: "https://github.com/calionauta/live.blood.git", tag: "v0.1.2" } }
```

```sh
blood pkg add github:calionauta/live.blood@v0.1.2 --name live
```

Copy `js/live.js` into the web host that instantiates the `ui.web` Wasm module
(it is a single standalone ES module, no build step).

## Wire rules

One event carries **one full snapshot** of the struct.

| Codec | SSE `event:` | SSE `data:` |
|---|---|---|
| `live.Codec.Native` | `live-patch` | bare JSON |
| `live.Codec.Datastar` | `datastar-patch-signals` | `signals <JSON>` |

`live.encode<T>(value, codec, id)` writes one SSE frame;
`live.decode<T>(name, data, codec)` decodes one received event into `T` and
fails fast with `live.Error`:

- `WrongEvent` (`WRONG_EVENT`) — the event name does not match the codec
- `MissingPayload` (`MISSING_SIGNALS`) — Datastar event with no `signals ` data line
- `UnsupportedDirective` (`UNSUPPORTED_DIRECTIVE`) — `onlyIfMissing` other than `false` (merge-only semantics are not applied client-side, so it is refused instead of silently ignored)
- `InvalidJson` (`INVALID_JSON`) — payload does not decode into `T` (including two separate JSON documents jammed into one event)

`live.Error.code(e)` returns the stable string form. The Datastar codec joins
multi-line JSON payloads with `\n` and ignores unknown data lines. There is no
merge-patch application: the server sends the whole struct; a Datastar HTML page
consuming the same endpoint still merges it correctly.

## Wasm contract (`ui.web`)

Wasm modules hosted by `pkg/ui/web` are zero-import — they cannot open a
socket. The host JavaScript owns the transport and calls two exports on the
app wrapper (see `examples/ui-web-counter/frame.blood`):

```blood
// name/data are the SSE event name and joined data payload (UTF-8 slices)
@export("live_feed")
pub fn live_feed(handle: u64, name: [u8], data: [u8]) -> u32   // 1 = applied, 0 = rejected

// drains the app's queued intent JSON into `out`.
// returns bytes written; 0 = no intent; 0xFFFFFFFF = buffer too small
@export("live_take_intent")
pub fn live_take_intent(handle: u64, mut out: [u8]) -> u32
```

Host side (`wasmBridge` reuses two scratch buffers — no allocation per event —
and grows the intent buffer when the app answers `0xFFFFFFFF`, up to a hard cap
of `MAX_INTENT_BYTES = 1 MiB`):

```js
import { connect, wasmBridge, drainIntent } from './js/live.js'

const bridge = wasmBridge(exports, handle)
const ctl = new AbortController()
connect({
  url: '/sse',
  signal: ctl.signal,
  onEvent: (ev) => { if (!bridge.feed(ev.event, ev.data)) console.warn('rejected patch', ev.event) },
})
// after each frame step that handled input:
await drainIntent(bridge, '/intent') // throws if the POST is non-2xx (err.status, err.intent)
```

`drainIntent` returns the intent JSON on 2xx, `''` when nothing was queued, and
throws on a non-2xx POST (the Wasm outbox was already drained, so `err.intent`
carries the JSON for a retry).

`connect()` fails fast (rejects) when the response is not `text/event-stream`
(misconfigured endpoint, 200 HTML login page) or when `onEvent` throws — a
callback bug must not become a reconnect loop. Transient HTTP failures and
closed streams retry with jittered exponential backoff.

**Reconnect policy:** the server sends the current full snapshot on every
(re)connect; no `Last-Event-ID` replay is attempted.

**Getting the frame to redraw (has to be done by the app wrapper).** A patch
arrives outside any UI event, so `ui.web` will not rebuild the view on its own.
After applying the snapshot, ask the scene for a rebuild:

```blood
s.surface.win.pending = s.surface.win.pending.join(
    ui.engine.FrameKind.Rebuild { cause: ui.engine.Cause.Msg })
```

## Layout

```
src/live.blood        Codec, Error (+ .code()), encode<T>, decode<T>
src/live_tests.blood  exact frame text, round-trips, failure codes
js/live.js            SSE parser/reconnect, wasmBridge, intent POST
examples/ui-web-counter/  spike: SerumUI + ui.web + live, headless Node test
```

## Use with Datastar HTML pages

A Blood server can feed an HTML Datastar page and a Blood client from the same
route: send `live.encode(snapshot, live.Codec.Datastar, id)` as the SSE body and
serve `datastar.js` (from `datastar.blood`'s embedded bundle). The frame is
byte-compatible with `datastar.blood`'s `SseWriter.patch_signals` — verified by a
cross-workspace test where `live.decode` consumes the event produced by
`datastar.patch_signals_sse_event` and the `live.encode` frame carries the same
event/data the SDK writer sends.

```blood
let frame = live.encode(snapshot, live.Codec.Datastar, seq)
// http: write `frame` as one text/event-stream chunk
```

Native (non-Wasm) Blood clients need no JS: read the SSE stream with
`pkg/http` and call `live.decode<T>(event_name, data, live.Codec.Native)` per
event; `live.encode<T>` is all the server side needs.

## Status (v0.1.0, 2026-12-29)

Verified headlessly in Node against a real Blood v0.0.25 Wasm build:

- `ui.web` + SerumUI (`number_ticker`, `button`) builds to a **zero-import**
  Wasm module (893,539 bytes unoptimized; includes `std`, `ui`, `ui.web`,
  `serumui`, `motion`).
- SSE snapshot → `live_feed` → SerumUI redraw works; key event → reducer →
  `live_take_intent` → POST intent → server broadcast → SSE → redraw works.
- Reconnect after a closed stream resumes; 2000 patches leave linear memory
  unchanged (`wasmBridge` reuses scratch buffers).
- The Datastar codec consumes a hand-written `datastar-patch-signals` frame and
the event emitted by `datastar.blood`'s `SseWriter`.
- 4 Blood tests, 7 JS tests (`node --test js/live.test.mjs`), 1 headless Wasm
test, plus a cross-workspace compatibility run against `datastar.blood` (32
tests).

Not verified yet: a real browser canvas render and a Blood `pkg/http` SSE
server (example uses a Node server).

## Relationship to `datastar.blood`

`datastar.blood` is the Datastar v1 SDK (SSE writer, attributes, lint, bundle).
`live.Codec.Datastar` speaks its `datastar-patch-signals` format, so one
endpoint can feed both HTML Datastar pages and Blood clients. `datastar.blood`
no longer ships its own `bloodstream` stream package; this repo replaces it.
