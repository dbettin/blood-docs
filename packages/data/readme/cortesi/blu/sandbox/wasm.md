# blu in WebAssembly

From the workspace root, build the browser module and exercise the same loader used by the page.

```sh
sandbox/build.sh
node sandbox/wasm/smoke.mjs
```

The build uses Blood's `wasm32-unknown-unknown` target and its own runtime. It looks for
`wasm-ld` on the current PATH, then in an installed Rust toolchain. To select a linker
directly, set `BLOOD_WASM_LD` to its full path. Rust is optional. The [pinned compiler](../../workspace.blood) builds this
target without a compiler patch. `sandbox/build.sh --release` requests an optimized build.

Serve `sandbox/web` as static files with MIME type `application/wasm` for `blu.wasm`.
The loader also accepts a byte array or a compiled WebAssembly module. All requests run
locally. The module imports no host functions and has no WASI dependency.

```js
import { loadSandbox } from "./wasm.mjs";

const send = await loadSandbox();
try {
  const reply = send({ op: "run", files: [{ name: "main.luau", source: "return 6 * 7" }] });
  console.log(reply.result);
} finally {
  send.close();
}
```

Each loader call creates an independent instance. A single instance retains an animation
across synchronous requests. The JS wrapper holds an opaque 64-bit handle as a BigInt.
Blood owns the engine and the pending reply. JS allocates the input and output byte buffers
in WebAssembly memory and frees them after each call. `sandbox_request` evaluates once and
returns the size of the UTF-8 JSON response. `sandbox_read` consumes it only when the
destination is large enough. Zero means the call failed at the ABI boundary. Script errors
are ordinary JSON replies.
