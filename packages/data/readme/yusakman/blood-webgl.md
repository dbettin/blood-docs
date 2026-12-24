# blood-webgl

WebGL2 bindings and a testable host contract for [Blood](https://github.com/anomalyco/blood):
an `extern service` for the WebGL2 calls a 3D scene needs, a checked constant
table, and an in-VM record host so the bindings can be tested without a browser.

## Install

```sh
blood pkg add github:yusakman/blood-webgl@v0.1.0
```

Your package declares the WebAssembly half, because a wasm-only
`--allow-undefined` link needs its own package (`blood guide ffi`):

```blood
Package {
    name: "web"
    entry: "web.main"
    deps: [Dep { name: "webgl", source: .Git { url: "https://github.com/yusakman/blood-webgl", tag: "v0.1.0" } }]
    ffi: Ffi { symbols: ["gl_*"], common: Link { ld_flags: ["--allow-undefined"] } }
}
```

Then call the service inside a `provide { webgl.WebGl }` block:

```blood
namespace game

fn draw_scene() needs { webgl.WebGl } {
    webgl.WebGl.viewport(w, h)
    webgl.WebGl.clear(0.0, 0.0, 0.0, 1.0)
    webgl.WebGl.draw_elements(count, webgl.GL_TRIANGLES, 0)
}
```

## What's covered

| Group | Calls |
| --- | --- |
| Context | `create_context` |
| Shaders | `make_shader`, `shader_source`, `compile_shader`, `make_program`, `attach_shader`, `link_program`, `use_program` |
| Buffers | `make_buffer`, `bind_buffer`, `buffer_data_f32`, `buffer_data_u16`, `buffer_data_u32` |
| Geometry | `make_vertex_array`, `bind_vertex_array`, `enable_attrib`, `attrib_pointer`, `attrib_pointer_int` |
| Frame | `viewport`, `clear`, `draw_elements`, `draw_arrays` |
| Uniforms | `uniform_matrix4fv`, `uniform3f`, `uniform1f` |
| State | `enable_depth`, `enable_cull`, `disable_cull`, `enable_blend`, `disable_blend` |

That is the **whole** surface of v0.1 — 30 calls and 17 constants
(`src/consts.blood`), on purpose — see "Why it stops here".

## Why it stops here

Blood is pre-alpha (`v0.0.19`): the ffi shape can change, and a package that
tries to mirror all ~250 WebGL2 calls and ~1200 constants would be mostly
surface that cannot be tested without a browser. This release does the two
things that are hard and that every later layer needs:

- **a controlled boundary** between Blood and the JavaScript host (§`src/host.blood`),
  with the reference host in `host.js` (`createHost(gl, memory, { onError })`),
- **a checked constant table** instead of guessed decimal numbers.

Functions are added when a real consumer calls for them, under the rule in
`plan/PLAN.md` §3.3. The gap list (`plan/PLAN.md` §3.2) names what is missing
and what will need it: UBOs for skinning, textures, framebuffers for a post
chain, introspection, context loss.

## Testing

```sh
blood check
blood lint
blood test
node tools/host-table-check.mjs
```

The point of the record host is that the binding layer is exercised without a
browser: an exact call sequence — every draw preceded by its `use_program`, no
zero handle minted, an unknown handle a no-op rather than a trap — is a test
failure, not a rendering artifact someone notices later. `host-table-check.mjs`
does the same for the JS half: `src/gl.blood` and `host.js` must match
one-to-one, and a stub context checks the handle, unbind, `memory.grow` view,
and single-log rules in `Node`.

`consts_tests.blood` checks the 17 enum values (especially the
easily-transposed pairs), `record_tests.blood` checks one exact call sequence
per group plus the handle edge cases and two `verify.property` invariants, and
`src/record.blood` is the in-VM host they install with `provide { Record =
Fake(log) }`. The record host is a second service rather than a layer: Blood
refuses to install a layer over an `extern service`.

## Conventions

- Handles are `u32` ids minted by the host; `0` means failed or none and is
  never bound. One counter per page: a consumer that creates GL objects from
  JS registers them with the host's `mint(kind, object)`, so ids never collide.
- Data crosses as `[f32]` / `[u32]` / `[u16]` slices `(ptr, len)`; strings are
  `std.ffi.CStr`.
- The host rebuilds its typed-array views from `memory.buffer` on every call,
  so a `memory.grow` cannot leave a stale view.

## Non-goals

No renderer, no scene graph, no glTF, no shader compiler, no math (`blood-math3d`
covers that), and no WebGPU (`bgpu` is that path). `blood-render3d` and
`blood-gltf` build on this.

## License

MIT — see [LICENSE](LICENSE).
