# Plasma Cloudflare Workers / Wasm Adapter

This package compiles a pure Plasma handler stack (`plasma.Handler` + middleware + OpenAPI 3.1 + SSE) into a standalone `wasm32-unknown-unknown` `cdylib` with only three tiny host imports:

- `plasma_emit_response(ptr, len)` — emits the JSON metadata envelope (`status`, `headers`, `body`, `is_stream`)
- `plasma_emit_chunk(ptr, len)` — emits each chunk for streaming/SSE responses (`TransformStream`)
- `plasma_now_ms()` — returns epoch milliseconds for tracing and rate limiting

## Build

```sh
cd packages/workers/wasm
blood build --target wasm32-unknown-unknown --emit cdylib --opt z -o ../plasma.wasm
```

## Run end-to-end host tests

```sh
BLOOD_WASM_PATH=/path/to/plasma.wasm node --test packages/workers/tests/worker_host.test.mjs
```

## Tagged WebSocket broadcasts

Pass a synchronous `tags` function to `createPlasmaHibernatingDO` when your handler
uses `WsAction.Broadcast` with a tag. It receives the enriched request accepted
by `on_connect`. Derive membership from the data your handler verified.

```js
export const Chat = createPlasmaHibernatingDO(mod, {
  tags: request => request.extensions
    .filter(entry => entry.key === "chat.room")
    .map(entry => entry.value)
})
```

The adapter registers these tags before delivering initial actions. With no
function, connections have no tags. Cloudflare allows [up to 10 tags of 256
characters each](https://developers.cloudflare.com/durable-objects/api/state/#acceptwebsocket).
