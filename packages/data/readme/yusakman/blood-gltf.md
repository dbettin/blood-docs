# blood-gltf

A glTF 2.0 / GLB reader for [Blood](https://github.com/anomalyco/blood): parses the
JSON document and binary chunk, reads accessors with interleaving and normalized
integers, assembles meshes, materials, nodes, skins and animation clips, and
interleaves a vertex stream a renderer can upload directly.

Pure Blood, `caps: []`, no FFI, no renderer, no image decode.

## Install

```sh
blood pkg add github:yusakman/blood-gltf@v0.1.0
```

Then parse a fetched GLB:

```blood
namespace game

let model = gltf.parse(bytes)      // bytes: [u8]
let stream = gltf.interleave(model)
let scale = gltf.vertical(stream, 1.8)
```

`stream.vertices` is 16 floats per vertex in the order
`pos3 nor3 uv2 weight4 joint4`, and `stream.indices` is a `[u32]` triangle list
with vertex bases already applied across primitives.

## What's covered

| Piece | v0.1 |
| --- | --- |
| Container | GLB header and JSON + BIN chunks; `.gltf` text refused |
| Accessors | component types 5120/5121/5122/5123/5125/5126, `SCALAR`/`VEC2`/`VEC3`/`VEC4`/`MAT4`, `byteStride`, `normalized` |
| Primitives | `POSITION`, `NORMAL`, `TEXCOORD_0`, `COLOR_0`, `JOINTS_0`, `WEIGHTS_0`, `indices`; triangle, strip and fan modes |
| Scene | default scene, node tree with `matrix` or TRS as a column-major `[f32; 16]` |
| Materials | factors and texture indices; texture images as embedded byte ranges |
| Skins | joints and inverse bind matrices |
| Animations | translation / rotation / scale tracks, linear / step / cubic spline |

Not covered: `.gltf` with separate `.bin`, sparse accessors, Draco and meshopt
compression, `TEXCOORD_1`, `TANGENT`, shape keys, points and lines, and texture
decoding. See the gap table in `plan/PLAN.md`.

## Testing

```sh
blood check
blood lint
blood test
```

`accessor_tests.blood` covers every component type, normalized integers and
interleaved strides; `document_tests.blood` parses a handcrafted GLB and
compares the structs; `stream_tests.blood` pins the 16-float interleaved layout;
`bounds_tests.blood` covers the vertical scale and the degenerate flat case.
`blood-porto`'s `char.glb` is the real-asset parity test.

## Conventions

- Column-major transforms, the same layout as `blood-math3d`'s `Mat4.m`.
- Nodes keep every transform in `Node.transform`; no math dependency.
- Every reader returns `Fault` on bad input and never traps.
- `std.json.DocNode` never appears in the public API: bytes in, structs out.

## Non-goals

No renderer, no shaders, no math library (`blood-math3d`), no GL bindings
(`blood-webgl`), no image decoder, no exporter.

## License

MIT — see [LICENSE](LICENSE).
