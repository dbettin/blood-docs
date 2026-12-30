---
title: gpu
description: Building blocks for GPU hosts, with a simulator for tests. 228 public items.
---

```sh
blood pkg add gpu
```

This page has the README from [pkg/gpu](https://github.com/anomalyco/blood/tree/v0.0.28/pkg/gpu) at v0.0.28, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-FFI core primitives designed for GPU hosts (such as `pkg/ui` and native or
WebGPU backends; used in-repo by `pkg/ui/render_plan` and `pkg/ui`). `caps: []`, zero
dependencies beyond `std`, zero `unsafe`, and every
post-construction hot path in the core modules (`layout`, `lease`, `ring`, `cache`, including
`CacheKey.hash_bytes` and `CacheKey.hash_pair`) carries `@budget(max_heap_allocs: 0)`. The
in-memory `Gpu.Sim` test layer allocates backing byte vectors and command records for simulation
and does not rasterize render-pass attachment ops (`ClearColor` / `LoadOp` / `StoreOp`) or
scan index-buffer contents / `base_vertex` values during `draw_indexed` (it validates index-buffer
offset/range and vertex-buffer slot 0 presence). Each `provide { Gpu.Sim }` automatically mints a unique `SIM_ISSUER_TAG`-tagged issuer ID via
`std.sync.next_unique_id()`; passing a `move`-consumed handle into another scope traps instead
of silently leaking it.

Backend drivers (Metal, D3D12, Vulkan/wgpu, browser WebGPU) stay outside this package and own the
hardware last mile.

## Modules

| File | Responsibility |
| --- | --- |
| `layout.blood` | Checked power-of-two alignment, `RowLayout` 2D texture pitch math, `copy_rows`, `next_cap_pow2`, and `DeviceBox` clipped device-pixel boxes. |
| `lease.blood` | Exact-fence, generational `LeaseTracker` (`ResourceId`, `Fence`) stamped with a caller-supplied tracker `epoch`, separating slot reuse from deferred release under out-of-order completion. |
| `ring.blood` | `FrameRing`: N-slot per-frame bump allocator tracking unique busy fences and idle-only growth, decoupled from GPU buffer pointers. |
| `cache.blood` | `CacheKey` (streaming domain-separated 128-bit BLAKE3), bounded `LruIndex` with optional byte budget, and 48-byte `CacheHeader` binary-cache envelope. |
| `handles.blood` | Linear handles (`Buffer`, `Texture`, `Shader`, `Pipeline`, `ComputePipeline`, `BindGroup`, `BindGroupBuilder`, `Encoder`, `ComputePass`, `RenderPass`, `CommandBuffer`), usage masks, descriptors, and `Error`. |
| `service.blood` | Capability-safe `service Gpu` contract with typestate encoder/pass transitions and explicit `Fence` submission. |
| `sim/sim.blood` (with `sim/{ops,state}.blood`) | Sealed multi-service `Gpu.Sim` layer (`provide { Gpu.Sim }` supplies both `Gpu` and `SimGpuTape`) with automatic `SIM_ISSUER_TAG`-tagged issuer IDs, fault injection, deferred fences, device loss, and canonical `SimOp` tracing. |

## Conventions

- All alignment arguments must be non-zero powers of two (`WEBGPU_ROW_ALIGN = 256`,
  `WEBGPU_COPY_ALIGN = 4`). Invalid alignments, overflows, and non-finite coordinates fail closed
  with `.None` / `false` rather than wrapping or trapping. `RowLayout` and `DeviceBox` keep their
  fields private so invariants hold on every value.
- Pass a fresh monotonic `epoch` whenever creating a new `LeaseTracker` so delayed callbacks from
  a prior incarnation sharing `device_gen` cannot retire or release new leases.
- `LeaseTracker` and `FrameRing` never assume GPU completions arrive in submission order; callers
  match exact `(epoch, device_gen, serial)` `Fence` values.
- `LruIndex.insert` never evicts implicitly: check `peek`/`touch` for a miss first (so a duplicate
  key never displaces an existing entry), then loop on `next_evict`, retire the underlying GPU
  resource (destroying it only after `LeaseTracker.reclaim` confirms no fence still holds it),
  call `remove`, and call `insert`.

## API

Generated with `blood map` and `blood show` from blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="gpu-BindGroup"><a class="ref-name" href="#gpu-BindGroup">gpu.BindGroup</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L282" target="_blank" rel="noopener" title="gpu.BindGroup on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub linear struct gpu.BindGroup
```

Owned resource bind group.

<div class="ref-item" id="gpu-BindGroupBuilder"><a class="ref-name" href="#gpu-BindGroupBuilder">gpu.BindGroupBuilder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L284" target="_blank" rel="noopener" title="gpu.BindGroupBuilder on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub linear struct gpu.BindGroupBuilder
```

In-progress bind group builder (must be consumed by `build_bind_group` or `discard_bind_group`).

<div class="ref-item" id="gpu-Buffer"><a class="ref-name" href="#gpu-Buffer">gpu.Buffer</a><a class="ref-of" href="#of-gpu-Buffer">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L260" target="_blank" rel="noopener" title="gpu.Buffer on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub linear struct gpu.Buffer
```

Owned GPU buffer handle. Carries its issuing provider ID plus immutable `size`, `usage`, and `memory`.

<div class="ref-members" id="of-gpu-Buffer">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gpu-Buffer-memory" data-of="gpu.Buffer"><a class="ref-name" href="#gpu-Buffer-memory">gpu.Buffer.memory</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L296" target="_blank" rel="noopener" title="gpu.Buffer.memory on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.Buffer.memory(b: Buffer) -> MemoryHint
```

<div class="ref-item" id="gpu-Buffer-size" data-of="gpu.Buffer"><a class="ref-name" href="#gpu-Buffer-size">gpu.Buffer.size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L294" target="_blank" rel="noopener" title="gpu.Buffer.size on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.Buffer.size(b: Buffer) -> u64
```

<div class="ref-item" id="gpu-Buffer-usage" data-of="gpu.Buffer"><a class="ref-name" href="#gpu-Buffer-usage">gpu.Buffer.usage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L295" target="_blank" rel="noopener" title="gpu.Buffer.usage on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.Buffer.usage(b: Buffer) -> BufferUsage
```

</div>

<div class="ref-item" id="gpu-BufferDesc"><a class="ref-name" href="#gpu-BufferDesc">gpu.BufferDesc</a><a class="ref-of" href="#of-gpu-BufferDesc">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L134" target="_blank" rel="noopener" title="gpu.BufferDesc on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub struct gpu.BufferDesc { size: u64, usage: BufferUsage, memory: MemoryHint }
```

<div class="ref-members" id="of-gpu-BufferDesc">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gpu-BufferDesc-validate" data-of="gpu.BufferDesc"><a class="ref-name" href="#gpu-BufferDesc-validate">gpu.BufferDesc.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L142" target="_blank" rel="noopener" title="gpu.BufferDesc.validate on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.BufferDesc.validate(d: BufferDesc) fails { Error }
```

Checks WebGPU-compatible buffer creation invariants (`size > 0`, known non-empty usage, and no
illegal combinations of `MAP_READ` / `MAP_WRITE` with other usages).

</div>

<div class="ref-item" id="gpu-BufferUsage"><a class="ref-name" href="#gpu-BufferUsage">gpu.BufferUsage</a><a class="ref-of" href="#of-gpu-BufferUsage">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L11" target="_blank" rel="noopener" title="gpu.BufferUsage on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub struct gpu.BufferUsage { bits: u32 }
```

Bitmask declaring how a `Buffer` may be used. `UNIFORM` and `STORAGE` stay distinct so backends
(such as Apple Silicon AGX) avoid routing divergent table gathers through constant-buffer paths.

<div class="ref-members" id="of-gpu-BufferUsage">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gpu-BufferUsage-empty" data-of="gpu.BufferUsage"><a class="ref-name" href="#gpu-BufferUsage-empty">gpu.BufferUsage.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L25" target="_blank" rel="noopener" title="gpu.BufferUsage.empty on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.BufferUsage.empty() -> BufferUsage
```

<div class="ref-item" id="gpu-BufferUsage-from_bits" data-of="gpu.BufferUsage"><a class="ref-name" href="#gpu-BufferUsage-from_bits">gpu.BufferUsage.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L26" target="_blank" rel="noopener" title="gpu.BufferUsage.from_bits on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.BufferUsage.from_bits(bits: u32) -> BufferUsage
```

<div class="ref-item" id="gpu-BufferUsage-has" data-of="gpu.BufferUsage"><a class="ref-name" href="#gpu-BufferUsage-has">gpu.BufferUsage.has</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L28" target="_blank" rel="noopener" title="gpu.BufferUsage.has on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.BufferUsage.has(u: BufferUsage, flag: u32) -> bool
```

<div class="ref-item" id="gpu-BufferUsage-is_empty" data-of="gpu.BufferUsage"><a class="ref-name" href="#gpu-BufferUsage-is_empty">gpu.BufferUsage.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L29" target="_blank" rel="noopener" title="gpu.BufferUsage.is_empty on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.BufferUsage.is_empty(u: BufferUsage) -> bool
```

<div class="ref-item" id="gpu-BufferUsage-with" data-of="gpu.BufferUsage"><a class="ref-name" href="#gpu-BufferUsage-with">gpu.BufferUsage.with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L27" target="_blank" rel="noopener" title="gpu.BufferUsage.with on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.BufferUsage.with(u: BufferUsage, flag: u32) -> BufferUsage
```

</div>

<div class="ref-item" id="gpu-CacheHeader"><a class="ref-name" href="#gpu-CacheHeader">gpu.CacheHeader</a><a class="ref-of" href="#of-gpu-CacheHeader">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L380" target="_blank" rel="noopener" title="gpu.CacheHeader on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub struct gpu.CacheHeader { magic: u64, version: u64, device_hash: u64, source_hash: u64, payload_bytes: u64, payload_hash: u64 }
```

Fixed 48-byte versioned envelope for on-disk binary GPU caches (pipelines, LUTs, noise tables).

<div class="ref-members" id="of-gpu-CacheHeader">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gpu-CacheHeader-decode_le" data-of="gpu.CacheHeader"><a class="ref-name" href="#gpu-CacheHeader-decode_le">gpu.CacheHeader.decode_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L419" target="_blank" rel="noopener" title="gpu.CacheHeader.decode_le on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.CacheHeader.decode_le(src: [u8]) -> Option<CacheHeader>
```

Decodes 48 little-endian bytes from `src[0..48]`, or `.None` if `src` is shorter.

<div class="ref-item" id="gpu-CacheHeader-encode_le" data-of="gpu.CacheHeader"><a class="ref-name" href="#gpu-CacheHeader-encode_le">gpu.CacheHeader.encode_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L407" target="_blank" rel="noopener" title="gpu.CacheHeader.encode_le on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.CacheHeader.encode_le(h: CacheHeader, mut dst: [u8]) -> bool
```

Encodes `h` as 48 little-endian bytes into `dst[0..48]`. Returns `false` if `dst` is too small.

<div class="ref-item" id="gpu-CacheHeader-for_payload" data-of="gpu.CacheHeader"><a class="ref-name" href="#gpu-CacheHeader-for_payload">gpu.CacheHeader.for_payload</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L395" target="_blank" rel="noopener" title="gpu.CacheHeader.for_payload on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.CacheHeader.for_payload(magic: u64, version: u64, device_hash: u64, source_hash: u64, payload: [u8]) -> CacheHeader
```

Builds a `CacheHeader` matching `payload`.

<div class="ref-item" id="gpu-CacheHeader-matches" data-of="gpu.CacheHeader"><a class="ref-name" href="#gpu-CacheHeader-matches">gpu.CacheHeader.matches</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L433" target="_blank" rel="noopener" title="gpu.CacheHeader.matches on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.CacheHeader.matches(h: CacheHeader, magic: u64, version: u64, device_hash: u64, source_hash: u64, payload: [u8]) -> bool
```

Returns `true` iff every metadata field matches and `payload` matches `payload_bytes` and
`payload_hash`.

<div class="ref-item" id="gpu-CacheHeader-payload_digest" data-of="gpu.CacheHeader"><a class="ref-name" href="#gpu-CacheHeader-payload_digest">gpu.CacheHeader.payload_digest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L391" target="_blank" rel="noopener" title="gpu.CacheHeader.payload_digest on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.CacheHeader.payload_digest(payload: [u8]) -> u64
```

Computes the 64-bit integrity checksum stored in `CacheHeader.payload_hash`.

</div>

<div class="ref-item" id="gpu-CacheKey"><a class="ref-name" href="#gpu-CacheKey">gpu.CacheKey</a><a class="ref-of" href="#of-gpu-CacheKey">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L11" target="_blank" rel="noopener" title="gpu.CacheKey on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub struct gpu.CacheKey { lo: u64, hi: u64 }
```

128-bit opaque cache key (16 bytes).

<div class="ref-members" id="of-gpu-CacheKey">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gpu-CacheKey-from_digest" data-of="gpu.CacheKey"><a class="ref-name" href="#gpu-CacheKey-from_digest">gpu.CacheKey.from_digest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L20" target="_blank" rel="noopener" title="gpu.CacheKey.from_digest on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.CacheKey.from_digest(digest: [u8; 32]) -> CacheKey
```

<div class="ref-item" id="gpu-CacheKey-from_u64" data-of="gpu.CacheKey"><a class="ref-name" href="#gpu-CacheKey-from_u64">gpu.CacheKey.from_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L17" target="_blank" rel="noopener" title="gpu.CacheKey.from_u64 on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.CacheKey.from_u64(value: u64) -> CacheKey
```

<div class="ref-item" id="gpu-CacheKey-hash_bytes" data-of="gpu.CacheKey"><a class="ref-name" href="#gpu-CacheKey-hash_bytes">gpu.CacheKey.hash_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L34" target="_blank" rel="noopener" title="gpu.CacheKey.hash_bytes on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.CacheKey.hash_bytes(bytes: [u8]) -> CacheKey
```

Domain-separated 128-bit BLAKE3 key for a single byte payload (zero heap allocation).

<div class="ref-item" id="gpu-CacheKey-hash_pair" data-of="gpu.CacheKey"><a class="ref-name" href="#gpu-CacheKey-hash_pair">gpu.CacheKey.hash_pair</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L43" target="_blank" rel="noopener" title="gpu.CacheKey.hash_pair on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.CacheKey.hash_pair(first: [u8], second: [u8]) -> CacheKey
```

Domain-separated 128-bit BLAKE3 key for a pair of byte payloads (e.g. shader source + entry
point). Length-prefixed and streamed with zero heap allocation so `("ab", "c")` and `("a", "bc")`
never collide.

</div>

<div class="ref-item" id="gpu-ClearColor"><a class="ref-name" href="#gpu-ClearColor">gpu.ClearColor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L126" target="_blank" rel="noopener" title="gpu.ClearColor on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub struct gpu.ClearColor { r: f32, g: f32, b: f32, a: f32 }
```

<div class="ref-item" id="gpu-CommandBuffer"><a class="ref-name" href="#gpu-CommandBuffer">gpu.CommandBuffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L292" target="_blank" rel="noopener" title="gpu.CommandBuffer on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub linear struct gpu.CommandBuffer
```

Finished command buffer ready for `submit` (or `discard_commands`).

<div class="ref-item" id="gpu-ComputePass"><a class="ref-name" href="#gpu-ComputePass">gpu.ComputePass</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L288" target="_blank" rel="noopener" title="gpu.ComputePass on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub linear struct gpu.ComputePass
```

Active compute pass (must be returned to its `Encoder` via `end_compute`).

<div class="ref-item" id="gpu-ComputePipeline"><a class="ref-name" href="#gpu-ComputePipeline">gpu.ComputePipeline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L280" target="_blank" rel="noopener" title="gpu.ComputePipeline on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub linear struct gpu.ComputePipeline
```

Owned compute pipeline state.

<div class="ref-item" id="gpu-DeviceBox"><a class="ref-name" href="#gpu-DeviceBox">gpu.DeviceBox</a><a class="ref-of" href="#of-gpu-DeviceBox">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L150" target="_blank" rel="noopener" title="gpu.DeviceBox on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub struct gpu.DeviceBox
```

Validated non-empty half-open device-pixel rectangle `[x0, y0) .. [x1, y1)` (`x0 < x1`, `y0 < y1`).

<div class="ref-members" id="of-gpu-DeviceBox">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gpu-DeviceBox-from_pt_rect" data-of="gpu.DeviceBox"><a class="ref-name" href="#gpu-DeviceBox-from_pt_rect">gpu.DeviceBox.from_pt_rect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L186" target="_blank" rel="noopener" title="gpu.DeviceBox.from_pt_rect on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.DeviceBox.from_pt_rect(x0_pt: f32, y0_pt: f32, x1_pt: f32, y1_pt: f32, pad_px: f32, scale: f32, width: u32, height: u32) -> Option<DeviceBox>
```

Projects a logical-point rect `[x0_pt, y0_pt) .. [x1_pt, y1_pt)` into device pixels at `scale`
px/pt, expands outward by `pad_px` (`>= 0`) device pixels before rounding to integer pixel
bounds, and clips to `[0, width) × [0, height)`. Returns `.None` on non-finite inputs, invalid
scale/padding, or an empty clipped box.

<div class="ref-item" id="gpu-DeviceBox-height" data-of="gpu.DeviceBox"><a class="ref-name" href="#gpu-DeviceBox-height">gpu.DeviceBox.height</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L216" target="_blank" rel="noopener" title="gpu.DeviceBox.height on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.DeviceBox.height(b: DeviceBox) -> u32
```

<div class="ref-item" id="gpu-DeviceBox-intersect" data-of="gpu.DeviceBox"><a class="ref-name" href="#gpu-DeviceBox-intersect">gpu.DeviceBox.intersect</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L229" target="_blank" rel="noopener" title="gpu.DeviceBox.intersect on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.DeviceBox.intersect(a: DeviceBox, b: DeviceBox) -> Option<DeviceBox>
```

<div class="ref-item" id="gpu-DeviceBox-new" data-of="gpu.DeviceBox"><a class="ref-name" href="#gpu-DeviceBox-new">gpu.DeviceBox.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L159" target="_blank" rel="noopener" title="gpu.DeviceBox.new on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.DeviceBox.new(x0: u32, y0: u32, x1: u32, y1: u32) -> Option<DeviceBox>
```

Constructs a non-empty `DeviceBox`, or `.None` if `x0 >= x1` or `y0 >= y1`.

<div class="ref-item" id="gpu-DeviceBox-union" data-of="gpu.DeviceBox"><a class="ref-name" href="#gpu-DeviceBox-union">gpu.DeviceBox.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L219" target="_blank" rel="noopener" title="gpu.DeviceBox.union on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.DeviceBox.union(a: DeviceBox, b: DeviceBox) -> DeviceBox
```

<div class="ref-item" id="gpu-DeviceBox-width" data-of="gpu.DeviceBox"><a class="ref-name" href="#gpu-DeviceBox-width">gpu.DeviceBox.width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L213" target="_blank" rel="noopener" title="gpu.DeviceBox.width on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.DeviceBox.width(b: DeviceBox) -> u32
```

<div class="ref-item" id="gpu-DeviceBox-x0" data-of="gpu.DeviceBox"><a class="ref-name" href="#gpu-DeviceBox-x0">gpu.DeviceBox.x0</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L163" target="_blank" rel="noopener" title="gpu.DeviceBox.x0 on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.DeviceBox.x0(b: DeviceBox) -> u32
```

<div class="ref-item" id="gpu-DeviceBox-x1" data-of="gpu.DeviceBox"><a class="ref-name" href="#gpu-DeviceBox-x1">gpu.DeviceBox.x1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L165" target="_blank" rel="noopener" title="gpu.DeviceBox.x1 on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.DeviceBox.x1(b: DeviceBox) -> u32
```

<div class="ref-item" id="gpu-DeviceBox-y0" data-of="gpu.DeviceBox"><a class="ref-name" href="#gpu-DeviceBox-y0">gpu.DeviceBox.y0</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L164" target="_blank" rel="noopener" title="gpu.DeviceBox.y0 on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.DeviceBox.y0(b: DeviceBox) -> u32
```

<div class="ref-item" id="gpu-DeviceBox-y1" data-of="gpu.DeviceBox"><a class="ref-name" href="#gpu-DeviceBox-y1">gpu.DeviceBox.y1</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L166" target="_blank" rel="noopener" title="gpu.DeviceBox.y1 on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.DeviceBox.y1(b: DeviceBox) -> u32
```

</div>

<div class="ref-item" id="gpu-Encoder"><a class="ref-name" href="#gpu-Encoder">gpu.Encoder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L286" target="_blank" rel="noopener" title="gpu.Encoder on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub linear struct gpu.Encoder
```

Active command encoder (must be consumed by `finish`, `discard_encoder`, or a pass `begin_*`).

<div class="ref-item" id="gpu-Fence"><a class="ref-name" href="#gpu-Fence">gpu.Fence</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L30" target="_blank" rel="noopener" title="gpu.Fence on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub struct gpu.Fence
```

Exact submission token. Callbacks are matched by equality, never by a high-water mark.

<div class="ref-item" id="gpu-FrameRing"><a class="ref-name" href="#gpu-FrameRing">gpu.FrameRing</a><a class="ref-of" href="#of-gpu-FrameRing">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/ring.blood#L20" target="_blank" rel="noopener" title="gpu.FrameRing on GitHub">pkg/gpu/ring.blood ↗</a></div>

```blood sig
pub struct gpu.FrameRing
```

N-slot round-robin frame ring. Only `FrameRing.new` allocates.

<div class="ref-members" id="of-gpu-FrameRing">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gpu-FrameRing-active_fence" data-of="gpu.FrameRing"><a class="ref-name" href="#gpu-FrameRing-active_fence">gpu.FrameRing.active_fence</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/ring.blood#L61" target="_blank" rel="noopener" title="gpu.FrameRing.active_fence on GitHub">pkg/gpu/ring.blood ↗</a></div>

```blood sig
pub fn gpu.FrameRing.active_fence(r: FrameRing) -> Option<Fence>
```

The outstanding `Fence` guarding the active slot, if the GPU has not yet released it.

<div class="ref-item" id="gpu-FrameRing-active_slot" data-of="gpu.FrameRing"><a class="ref-name" href="#gpu-FrameRing-active_slot">gpu.FrameRing.active_slot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/ring.blood#L46" target="_blank" rel="noopener" title="gpu.FrameRing.active_slot on GitHub">pkg/gpu/ring.blood ↗</a></div>

```blood sig
pub fn gpu.FrameRing.active_slot(r: FrameRing) -> u32
```

<div class="ref-item" id="gpu-FrameRing-alloc" data-of="gpu.FrameRing"><a class="ref-name" href="#gpu-FrameRing-alloc">gpu.FrameRing.alloc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/ring.blood#L69" target="_blank" rel="noopener" title="gpu.FrameRing.alloc on GitHub">pkg/gpu/ring.blood ↗</a></div>

```blood sig
pub fn gpu.FrameRing.alloc(mut r: FrameRing, size: u64, align: u64) -> Option<RingSlice>
```

Sub-allocates `size` bytes aligned to `align` (a non-zero power of two) from the active slot.
Returns `.None` without advancing the cursor if the slot is busy, `align` is invalid, `offset +
size` overflows, or the slot lacks room.

<div class="ref-item" id="gpu-FrameRing-complete" data-of="gpu.FrameRing"><a class="ref-name" href="#gpu-FrameRing-complete">gpu.FrameRing.complete</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/ring.blood#L108" target="_blank" rel="noopener" title="gpu.FrameRing.complete on GitHub">pkg/gpu/ring.blood ↗</a></div>

```blood sig
pub fn gpu.FrameRing.complete(mut r: FrameRing, fence: Fence) -> bool
```

Releases the slot guarded by the exact `fence`. Returns `true` for a matching outstanding slot
(including out-of-order completions), and `false` if no slot holds `fence`.

<div class="ref-item" id="gpu-FrameRing-finish_frame" data-of="gpu.FrameRing"><a class="ref-name" href="#gpu-FrameRing-finish_frame">gpu.FrameRing.finish_frame</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/ring.blood#L95" target="_blank" rel="noopener" title="gpu.FrameRing.finish_frame on GitHub">pkg/gpu/ring.blood ↗</a></div>

```blood sig
pub fn gpu.FrameRing.finish_frame(mut r: FrameRing, fence: Fence) -> bool
```

Seals the active slot under a unique `fence`, rotates to the next slot, and resets the bump
cursor. Returns `false` without mutating state if the active slot is still busy or if another
slot is already guarded by `fence`.

<div class="ref-item" id="gpu-FrameRing-grow_active" data-of="gpu.FrameRing"><a class="ref-name" href="#gpu-FrameRing-grow_active">gpu.FrameRing.grow_active</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/ring.blood#L84" target="_blank" rel="noopener" title="gpu.FrameRing.grow_active on GitHub">pkg/gpu/ring.blood ↗</a></div>

```blood sig
pub fn gpu.FrameRing.grow_active(mut r: FrameRing, needed: u64, initial: u64, limit: u64) -> Option<u64>
```

Grows the active slot's recorded capacity to hold at least `needed` bytes via `next_cap_pow2`
(starting from `initial`, clamped to `limit`; rejects `needed > limit` or `current > limit`).
Only allowed while the slot is idle and empty (`cursor == 0`) so no previously returned
`RingSlice` offsets are invalidated.

<div class="ref-item" id="gpu-FrameRing-is_active_busy" data-of="gpu.FrameRing"><a class="ref-name" href="#gpu-FrameRing-is_active_busy">gpu.FrameRing.is_active_busy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/ring.blood#L64" target="_blank" rel="noopener" title="gpu.FrameRing.is_active_busy on GitHub">pkg/gpu/ring.blood ↗</a></div>

```blood sig
pub fn gpu.FrameRing.is_active_busy(r: FrameRing) -> bool
```

<div class="ref-item" id="gpu-FrameRing-new" data-of="gpu.FrameRing"><a class="ref-name" href="#gpu-FrameRing-new">gpu.FrameRing.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/ring.blood#L30" target="_blank" rel="noopener" title="gpu.FrameRing.new on GitHub">pkg/gpu/ring.blood ↗</a></div>

```blood sig
pub fn gpu.FrameRing.new(slot_count: u32, initial_cap: u64) -> Option<FrameRing>
```

Creates a ring with `slot_count` (`1..=FRAME_RING_MAX_SLOTS`) idle slots, each initialized to
`initial_cap` bytes. Returns `.None` when `slot_count` is zero or exceeds `FRAME_RING_MAX_SLOTS`.

<div class="ref-item" id="gpu-FrameRing-remaining" data-of="gpu.FrameRing"><a class="ref-name" href="#gpu-FrameRing-remaining">gpu.FrameRing.remaining</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/ring.blood#L57" target="_blank" rel="noopener" title="gpu.FrameRing.remaining on GitHub">pkg/gpu/ring.blood ↗</a></div>

```blood sig
pub fn gpu.FrameRing.remaining(r: FrameRing) -> u64
```

<div class="ref-item" id="gpu-FrameRing-slot_cap" data-of="gpu.FrameRing"><a class="ref-name" href="#gpu-FrameRing-slot_cap">gpu.FrameRing.slot_cap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/ring.blood#L49" target="_blank" rel="noopener" title="gpu.FrameRing.slot_cap on GitHub">pkg/gpu/ring.blood ↗</a></div>

```blood sig
pub fn gpu.FrameRing.slot_cap(r: FrameRing, slot: u32) -> u64
```

<div class="ref-item" id="gpu-FrameRing-slot_count" data-of="gpu.FrameRing"><a class="ref-name" href="#gpu-FrameRing-slot_count">gpu.FrameRing.slot_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/ring.blood#L43" target="_blank" rel="noopener" title="gpu.FrameRing.slot_count on GitHub">pkg/gpu/ring.blood ↗</a></div>

```blood sig
pub fn gpu.FrameRing.slot_count(r: FrameRing) -> u32
```

<div class="ref-item" id="gpu-FrameRing-used" data-of="gpu.FrameRing"><a class="ref-name" href="#gpu-FrameRing-used">gpu.FrameRing.used</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/ring.blood#L54" target="_blank" rel="noopener" title="gpu.FrameRing.used on GitHub">pkg/gpu/ring.blood ↗</a></div>

```blood sig
pub fn gpu.FrameRing.used(r: FrameRing) -> u64
```

</div>

<div class="ref-item" id="gpu-LeaseTracker"><a class="ref-name" href="#gpu-LeaseTracker">gpu.LeaseTracker</a><a class="ref-of" href="#of-gpu-LeaseTracker">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L78" target="_blank" rel="noopener" title="gpu.LeaseTracker on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub struct gpu.LeaseTracker
```

Resident across resize and reload. Pre-allocates for `resources` (live + retiring), `flights`
(outstanding submissions), and `uses` (distinct `(submission, resource)` pairs). Pass a fresh
monotonic `epoch` per tracker incarnation so late callbacks from a prior tracker sharing
`device_gen` can never complete a new submission.

<div class="ref-members" id="of-gpu-LeaseTracker">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gpu-LeaseTracker-bind" data-of="gpu.LeaseTracker"><a class="ref-name" href="#gpu-LeaseTracker-bind">gpu.LeaseTracker.bind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L402" target="_blank" rel="noopener" title="gpu.LeaseTracker.bind on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub fn gpu.LeaseTracker.bind(mut t: LeaseTracker, slot: u32, device_gen: u64) -> Option<ResourceId>
```

Mints a fresh generation for `slot` on `device_gen`. Returns `.None` if `slot` already has a
live binding, `resource_cap` is full, or the generation counter is exhausted. Retire the
previous binding before reusing `slot`.

<div class="ref-item" id="gpu-LeaseTracker-complete" data-of="gpu.LeaseTracker"><a class="ref-name" href="#gpu-LeaseTracker-complete">gpu.LeaseTracker.complete</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L523" target="_blank" rel="noopener" title="gpu.LeaseTracker.complete on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub fn gpu.LeaseTracker.complete(mut t: LeaseTracker, fence: Fence) -> bool
```

Marks the exact `fence` complete, releasing all leases held by it. Returns `true` for a valid
outstanding fence (including out-of-order completions), and `false` without side effects for
unknown, stale, or duplicate fences.

<div class="ref-item" id="gpu-LeaseTracker-epoch" data-of="gpu.LeaseTracker"><a class="ref-name" href="#gpu-LeaseTracker-epoch">gpu.LeaseTracker.epoch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L157" target="_blank" rel="noopener" title="gpu.LeaseTracker.epoch on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub fn gpu.LeaseTracker.epoch(t: LeaseTracker) -> u64
```

<div class="ref-item" id="gpu-LeaseTracker-in_flight" data-of="gpu.LeaseTracker"><a class="ref-name" href="#gpu-LeaseTracker-in_flight">gpu.LeaseTracker.in_flight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L548" target="_blank" rel="noopener" title="gpu.LeaseTracker.in_flight on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub fn gpu.LeaseTracker.in_flight(t: LeaseTracker) -> u64
```

<div class="ref-item" id="gpu-LeaseTracker-is_live" data-of="gpu.LeaseTracker"><a class="ref-name" href="#gpu-LeaseTracker-is_live">gpu.LeaseTracker.is_live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L417" target="_blank" rel="noopener" title="gpu.LeaseTracker.is_live on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub fn gpu.LeaseTracker.is_live(t: LeaseTracker, id: ResourceId) -> bool
```

Whether `id` is currently bound and not retired in this tracker.

<div class="ref-item" id="gpu-LeaseTracker-live_count" data-of="gpu.LeaseTracker"><a class="ref-name" href="#gpu-LeaseTracker-live_count">gpu.LeaseTracker.live_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L550" target="_blank" rel="noopener" title="gpu.LeaseTracker.live_count on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub fn gpu.LeaseTracker.live_count(t: LeaseTracker) -> u64
```

<div class="ref-item" id="gpu-LeaseTracker-new" data-of="gpu.LeaseTracker"><a class="ref-name" href="#gpu-LeaseTracker-new">gpu.LeaseTracker.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L124" target="_blank" rel="noopener" title="gpu.LeaseTracker.new on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub fn gpu.LeaseTracker.new(epoch: u64, resources: u64, flights: u64, uses: u64) -> LeaseTracker
```

<div class="ref-item" id="gpu-LeaseTracker-reclaim" data-of="gpu.LeaseTracker"><a class="ref-name" href="#gpu-LeaseTracker-reclaim">gpu.LeaseTracker.reclaim</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L461" target="_blank" rel="noopener" title="gpu.LeaseTracker.reclaim on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub fn gpu.LeaseTracker.reclaim(mut t: LeaseTracker) -> Option<ResourceId>
```

Takes the oldest retired, unreferenced binding exactly once for physical device release, in
FIFO ready-queue order.

<div class="ref-item" id="gpu-LeaseTracker-retire" data-of="gpu.LeaseTracker"><a class="ref-name" href="#gpu-LeaseTracker-retire">gpu.LeaseTracker.retire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L426" target="_blank" rel="noopener" title="gpu.LeaseTracker.retire on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub fn gpu.LeaseTracker.retire(mut t: LeaseTracker, id: ResourceId) -> bool
```

Immediately denies future submissions naming `id`. In-flight submissions retain their leases
until their fences complete. Returns `false` if `id` is unknown or already retired.

<div class="ref-item" id="gpu-LeaseTracker-retire_device" data-of="gpu.LeaseTracker"><a class="ref-name" href="#gpu-LeaseTracker-retire_device">gpu.LeaseTracker.retire_device</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L442" target="_blank" rel="noopener" title="gpu.LeaseTracker.retire_device on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub fn gpu.LeaseTracker.retire_device(mut t: LeaseTracker, device_gen: u64) -> u64
```

Retires every live binding minted on `device_gen` (for example after device loss) and returns
how many were retired.

<div class="ref-item" id="gpu-LeaseTracker-retired_count" data-of="gpu.LeaseTracker"><a class="ref-name" href="#gpu-LeaseTracker-retired_count">gpu.LeaseTracker.retired_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L552" target="_blank" rel="noopener" title="gpu.LeaseTracker.retired_count on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub fn gpu.LeaseTracker.retired_count(t: LeaseTracker) -> u64
```

<div class="ref-item" id="gpu-LeaseTracker-submit" data-of="gpu.LeaseTracker"><a class="ref-name" href="#gpu-LeaseTracker-submit">gpu.LeaseTracker.submit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L474" target="_blank" rel="noopener" title="gpu.LeaseTracker.submit on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub fn gpu.LeaseTracker.submit(mut t: LeaseTracker, device_gen: u64, used: [ResourceId]) -> Fence fails { LeaseError }
```

Atomically validates every entry of `used` is live on `(t.epoch, device_gen)`, checks flight,
unique use, and serial capacities, and records all distinct leases under a fresh `Fence`. On
error, leaves `t` completely unchanged.

</div>

<div class="ref-item" id="gpu-LruIndex"><a class="ref-name" href="#gpu-LruIndex">gpu.LruIndex</a><a class="ref-of" href="#of-gpu-LruIndex">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L67" target="_blank" rel="noopener" title="gpu.LruIndex on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub struct gpu.LruIndex
```

Fixed-capacity LRU index with an optional `byte_budget` (`0` disables byte-budget eviction).

Eviction is explicit: check `peek`/`touch` for a miss first (so a duplicate key never evicts an
existing entry), then loop on `next_evict(bytes)`, free the caller's backend resource at the
returned slot, call `remove(slot)`, and call `insert(key, bytes)`. Lookup, recency updates,
eviction selection, fresh-slot insertion, and clearing are `O(1)` expected; reusing a removed
slot is `O(log n)` for the freed-slot min-heap (and removal pays the same `O(log n)` to record
the slot), so `insert` still returns the lowest free slot. Only `LruIndex.new` allocates.

<div class="ref-members" id="of-gpu-LruIndex">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gpu-LruIndex-byte_budget" data-of="gpu.LruIndex"><a class="ref-name" href="#gpu-LruIndex-byte_budget">gpu.LruIndex.byte_budget</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L283" target="_blank" rel="noopener" title="gpu.LruIndex.byte_budget on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.LruIndex.byte_budget(c: LruIndex) -> u64
```

<div class="ref-item" id="gpu-LruIndex-capacity" data-of="gpu.LruIndex"><a class="ref-name" href="#gpu-LruIndex-capacity">gpu.LruIndex.capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L281" target="_blank" rel="noopener" title="gpu.LruIndex.capacity on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.LruIndex.capacity(c: LruIndex) -> u32
```

<div class="ref-item" id="gpu-LruIndex-clear" data-of="gpu.LruIndex"><a class="ref-name" href="#gpu-LruIndex-clear">gpu.LruIndex.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L353" target="_blank" rel="noopener" title="gpu.LruIndex.clear on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.LruIndex.clear(mut c: LruIndex)
```

Removes every entry in expected `O(1)` by advancing the generation stamp; stale table and slot
entries become unreachable and are reused lazily by later inserts. If the stamp would wrap, all
generation tags are reset to `0` in place in `O(table_cap + entry_cap)` and the stamp restarts
at `1`.

<div class="ref-item" id="gpu-LruIndex-insert" data-of="gpu.LruIndex"><a class="ref-name" href="#gpu-LruIndex-insert">gpu.LruIndex.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L334" target="_blank" rel="noopener" title="gpu.LruIndex.insert on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.LruIndex.insert(mut c: LruIndex, key: CacheKey, bytes: u64) -> Option<u32>
```

Inserts a new unique `key` accounting for `bytes` into the lowest free slot. Returns `.None`
if `key` is already present, no slot is free, `used_bytes + bytes` overflows, or `byte_budget`
would be exceeded (check `peek`/`touch` first, then drain `next_evict` + `remove`). Fresh-slot
insertion is `O(1)` expected; reusing a removed slot pops the min-heap in `O(log n)`.

<div class="ref-item" id="gpu-LruIndex-len" data-of="gpu.LruIndex"><a class="ref-name" href="#gpu-LruIndex-len">gpu.LruIndex.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L280" target="_blank" rel="noopener" title="gpu.LruIndex.len on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.LruIndex.len(c: LruIndex) -> u32
```

<div class="ref-item" id="gpu-LruIndex-new" data-of="gpu.LruIndex"><a class="ref-name" href="#gpu-LruIndex-new">gpu.LruIndex.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L259" target="_blank" rel="noopener" title="gpu.LruIndex.new on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.LruIndex.new(entry_cap: u32, byte_budget: u64) -> LruIndex
```

Creates an empty index with capacity `entry_cap` and optional `byte_budget` (`0` disables
byte-budget eviction). Eagerly allocates backing storage proportional to `entry_cap`.

<div class="ref-item" id="gpu-LruIndex-next_evict" data-of="gpu.LruIndex"><a class="ref-name" href="#gpu-LruIndex-next_evict">gpu.LruIndex.next_evict</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L303" target="_blank" rel="noopener" title="gpu.LruIndex.next_evict on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.LruIndex.next_evict(c: LruIndex, needed_bytes: u64) -> Option<u32>
```

Returns the least-recently-used occupied slot that must be evicted before inserting a new entry
of `needed_bytes`, or `.None` when room already exists (or when the cache is empty / `needed_bytes`
itself exceeds `byte_budget`).

<div class="ref-item" id="gpu-LruIndex-peek" data-of="gpu.LruIndex"><a class="ref-name" href="#gpu-LruIndex-peek">gpu.LruIndex.peek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L286" target="_blank" rel="noopener" title="gpu.LruIndex.peek on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.LruIndex.peek(c: LruIndex, key: CacheKey) -> Option<u32>
```

Expected `O(1)`. Looks up `key` without modifying recency order.

<div class="ref-item" id="gpu-LruIndex-remove" data-of="gpu.LruIndex"><a class="ref-name" href="#gpu-LruIndex-remove">gpu.LruIndex.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L316" target="_blank" rel="noopener" title="gpu.LruIndex.remove on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.LruIndex.remove(mut c: LruIndex, slot: u32) -> Option<CacheKey>
```

Clears `slot` and returns its former key, updating entry and byte counts. Expected `O(1)` for
table deletion plus `O(log n)` to record the slot in the freed min-heap.

<div class="ref-item" id="gpu-LruIndex-touch" data-of="gpu.LruIndex"><a class="ref-name" href="#gpu-LruIndex-touch">gpu.LruIndex.touch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L293" target="_blank" rel="noopener" title="gpu.LruIndex.touch on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.LruIndex.touch(mut c: LruIndex, key: CacheKey) -> Option<u32>
```

Expected `O(1)`. Looks up `key` and marks its slot most-recently used.

<div class="ref-item" id="gpu-LruIndex-used_bytes" data-of="gpu.LruIndex"><a class="ref-name" href="#gpu-LruIndex-used_bytes">gpu.LruIndex.used_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L282" target="_blank" rel="noopener" title="gpu.LruIndex.used_bytes on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub fn gpu.LruIndex.used_bytes(c: LruIndex) -> u64
```

</div>

<div class="ref-item" id="gpu-Pipeline"><a class="ref-name" href="#gpu-Pipeline">gpu.Pipeline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L278" target="_blank" rel="noopener" title="gpu.Pipeline on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub linear struct gpu.Pipeline
```

Owned graphics pipeline state.

<div class="ref-item" id="gpu-RenderPass"><a class="ref-name" href="#gpu-RenderPass">gpu.RenderPass</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L290" target="_blank" rel="noopener" title="gpu.RenderPass on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub linear struct gpu.RenderPass
```

Active render pass (must be returned to its `Encoder` via `end_render`).

<div class="ref-item" id="gpu-RenderPipelineDesc"><a class="ref-name" href="#gpu-RenderPipelineDesc">gpu.RenderPipelineDesc</a><a class="ref-of" href="#of-gpu-RenderPipelineDesc">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L221" target="_blank" rel="noopener" title="gpu.RenderPipelineDesc on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub struct gpu.RenderPipelineDesc { color_format: TextureFormat, depth_format: std.Option<TextureFormat>, vertex_stride: u32, cull: CullMode, depth_write: bool, depth_compare: CompareOp, alpha_blend: bool, samples: u32 }
```

<div class="ref-members" id="of-gpu-RenderPipelineDesc">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gpu-RenderPipelineDesc-validate" data-of="gpu.RenderPipelineDesc"><a class="ref-name" href="#gpu-RenderPipelineDesc-validate">gpu.RenderPipelineDesc.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L232" target="_blank" rel="noopener" title="gpu.RenderPipelineDesc.validate on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.RenderPipelineDesc.validate(d: RenderPipelineDesc) fails { Error }
```

</div>

<div class="ref-item" id="gpu-ResourceId"><a class="ref-name" href="#gpu-ResourceId">gpu.ResourceId</a><a class="ref-of" href="#of-gpu-ResourceId">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L13" target="_blank" rel="noopener" title="gpu.ResourceId on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub struct gpu.ResourceId
```

One generation-tagged binding of a logical `slot` on `device_gen` within tracker `epoch`.

<div class="ref-members" id="of-gpu-ResourceId">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gpu-ResourceId-device_gen" data-of="gpu.ResourceId"><a class="ref-name" href="#gpu-ResourceId-device_gen">gpu.ResourceId.device_gen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L26" target="_blank" rel="noopener" title="gpu.ResourceId.device_gen on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub fn gpu.ResourceId.device_gen(id: ResourceId) -> u64
```

Device generation on which `id` was bound.

<div class="ref-item" id="gpu-ResourceId-slot" data-of="gpu.ResourceId"><a class="ref-name" href="#gpu-ResourceId-slot">gpu.ResourceId.slot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L22" target="_blank" rel="noopener" title="gpu.ResourceId.slot on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub fn gpu.ResourceId.slot(id: ResourceId) -> u32
```

Logical slot index bound by `id`.

</div>

<div class="ref-item" id="gpu-RingSlice"><a class="ref-name" href="#gpu-RingSlice">gpu.RingSlice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/ring.blood#L13" target="_blank" rel="noopener" title="gpu.RingSlice on GitHub">pkg/gpu/ring.blood ↗</a></div>

```blood sig
pub struct gpu.RingSlice { slot: u32, offset: u64, size: u64 }
```

One aligned sub-allocation inside `FrameRing`'s active slot.

<div class="ref-item" id="gpu-RowLayout"><a class="ref-name" href="#gpu-RowLayout">gpu.RowLayout</a><a class="ref-of" href="#of-gpu-RowLayout">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L60" target="_blank" rel="noopener" title="gpu.RowLayout on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub struct gpu.RowLayout
```

Validated pitch-linear 2D texture-transfer geometry.

<div class="ref-members" id="of-gpu-RowLayout">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gpu-RowLayout-aligned_bpr" data-of="gpu.RowLayout"><a class="ref-name" href="#gpu-RowLayout-aligned_bpr">gpu.RowLayout.aligned_bpr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L93" target="_blank" rel="noopener" title="gpu.RowLayout.aligned_bpr on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.RowLayout.aligned_bpr(l: RowLayout) -> u64
```

<div class="ref-item" id="gpu-RowLayout-aligned_bpr_u32" data-of="gpu.RowLayout"><a class="ref-name" href="#gpu-RowLayout-aligned_bpr_u32">gpu.RowLayout.aligned_bpr_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L101" target="_blank" rel="noopener" title="gpu.RowLayout.aligned_bpr_u32 on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.RowLayout.aligned_bpr_u32(l: RowLayout) -> Option<u32>
```

Aligned row stride narrowed to `u32` for WebGPU/D3D12 copy descriptors.

<div class="ref-item" id="gpu-RowLayout-bytes_per_pixel" data-of="gpu.RowLayout"><a class="ref-name" href="#gpu-RowLayout-bytes_per_pixel">gpu.RowLayout.bytes_per_pixel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L86" target="_blank" rel="noopener" title="gpu.RowLayout.bytes_per_pixel on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.RowLayout.bytes_per_pixel(l: RowLayout) -> u32
```

<div class="ref-item" id="gpu-RowLayout-height" data-of="gpu.RowLayout"><a class="ref-name" href="#gpu-RowLayout-height">gpu.RowLayout.height</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L85" target="_blank" rel="noopener" title="gpu.RowLayout.height on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.RowLayout.height(l: RowLayout) -> u32
```

<div class="ref-item" id="gpu-RowLayout-is_tight" data-of="gpu.RowLayout"><a class="ref-name" href="#gpu-RowLayout-is_tight">gpu.RowLayout.is_tight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L113" target="_blank" rel="noopener" title="gpu.RowLayout.is_tight on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.RowLayout.is_tight(l: RowLayout) -> bool
```

<div class="ref-item" id="gpu-RowLayout-new" data-of="gpu.RowLayout"><a class="ref-name" href="#gpu-RowLayout-new">gpu.RowLayout.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L69" target="_blank" rel="noopener" title="gpu.RowLayout.new on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.RowLayout.new(width: u32, height: u32, bytes_per_pixel: u32, row_align: u32) -> Option<RowLayout>
```

Constructs a `RowLayout` after checking `bytes_per_pixel >= 1`, `row_align` is a non-zero
power of two, and all row/plane byte sizes fit in `u64` without overflow.

<div class="ref-item" id="gpu-RowLayout-row_align" data-of="gpu.RowLayout"><a class="ref-name" href="#gpu-RowLayout-row_align">gpu.RowLayout.row_align</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L87" target="_blank" rel="noopener" title="gpu.RowLayout.row_align on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.RowLayout.row_align(l: RowLayout) -> u32
```

<div class="ref-item" id="gpu-RowLayout-tight" data-of="gpu.RowLayout"><a class="ref-name" href="#gpu-RowLayout-tight">gpu.RowLayout.tight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L80" target="_blank" rel="noopener" title="gpu.RowLayout.tight on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.RowLayout.tight(width: u32, height: u32, bytes_per_pixel: u32) -> Option<RowLayout>
```

Tightly packed 2D texture layout (`row_align = 1`).

<div class="ref-item" id="gpu-RowLayout-tight_bpr" data-of="gpu.RowLayout"><a class="ref-name" href="#gpu-RowLayout-tight_bpr">gpu.RowLayout.tight_bpr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L90" target="_blank" rel="noopener" title="gpu.RowLayout.tight_bpr on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.RowLayout.tight_bpr(l: RowLayout) -> u64
```

<div class="ref-item" id="gpu-RowLayout-tight_bytes" data-of="gpu.RowLayout"><a class="ref-name" href="#gpu-RowLayout-tight_bytes">gpu.RowLayout.tight_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L107" target="_blank" rel="noopener" title="gpu.RowLayout.tight_bytes on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.RowLayout.tight_bytes(l: RowLayout) -> u64
```

<div class="ref-item" id="gpu-RowLayout-total_bytes" data-of="gpu.RowLayout"><a class="ref-name" href="#gpu-RowLayout-total_bytes">gpu.RowLayout.total_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L110" target="_blank" rel="noopener" title="gpu.RowLayout.total_bytes on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.RowLayout.total_bytes(l: RowLayout) -> u64
```

<div class="ref-item" id="gpu-RowLayout-width" data-of="gpu.RowLayout"><a class="ref-name" href="#gpu-RowLayout-width">gpu.RowLayout.width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L84" target="_blank" rel="noopener" title="gpu.RowLayout.width on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.RowLayout.width(l: RowLayout) -> u32
```

</div>

<div class="ref-item" id="gpu-Shader"><a class="ref-name" href="#gpu-Shader">gpu.Shader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L276" target="_blank" rel="noopener" title="gpu.Shader on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub linear struct gpu.Shader
```

Owned compiled shader module.

<div class="ref-item" id="gpu-Texture"><a class="ref-name" href="#gpu-Texture">gpu.Texture</a><a class="ref-of" href="#of-gpu-Texture">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L269" target="_blank" rel="noopener" title="gpu.Texture on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub linear struct gpu.Texture
```

Owned 2D GPU texture handle. Carries its issuing provider ID plus immutable `desc`.

<div class="ref-members" id="of-gpu-Texture">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gpu-Texture-desc" data-of="gpu.Texture"><a class="ref-name" href="#gpu-Texture-desc">gpu.Texture.desc</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L298" target="_blank" rel="noopener" title="gpu.Texture.desc on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.Texture.desc(t: Texture) -> TextureDesc
```

<div class="ref-item" id="gpu-Texture-format" data-of="gpu.Texture"><a class="ref-name" href="#gpu-Texture-format">gpu.Texture.format</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L301" target="_blank" rel="noopener" title="gpu.Texture.format on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.Texture.format(t: Texture) -> TextureFormat
```

<div class="ref-item" id="gpu-Texture-height" data-of="gpu.Texture"><a class="ref-name" href="#gpu-Texture-height">gpu.Texture.height</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L300" target="_blank" rel="noopener" title="gpu.Texture.height on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.Texture.height(t: Texture) -> u32
```

<div class="ref-item" id="gpu-Texture-usage" data-of="gpu.Texture"><a class="ref-name" href="#gpu-Texture-usage">gpu.Texture.usage</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L302" target="_blank" rel="noopener" title="gpu.Texture.usage on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.Texture.usage(t: Texture) -> TextureUsage
```

<div class="ref-item" id="gpu-Texture-width" data-of="gpu.Texture"><a class="ref-name" href="#gpu-Texture-width">gpu.Texture.width</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L299" target="_blank" rel="noopener" title="gpu.Texture.width on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.Texture.width(t: Texture) -> u32
```

</div>

<div class="ref-item" id="gpu-TextureDesc"><a class="ref-name" href="#gpu-TextureDesc">gpu.TextureDesc</a><a class="ref-of" href="#of-gpu-TextureDesc">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L156" target="_blank" rel="noopener" title="gpu.TextureDesc on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub struct gpu.TextureDesc { width: u32, height: u32, format: TextureFormat, usage: TextureUsage, memory: MemoryHint, mip_levels: u32, samples: u32 }
```

<div class="ref-members" id="of-gpu-TextureDesc">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gpu-TextureDesc-total_bytes" data-of="gpu.TextureDesc"><a class="ref-name" href="#gpu-TextureDesc-total_bytes">gpu.TextureDesc.total_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L175" target="_blank" rel="noopener" title="gpu.TextureDesc.total_bytes on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.TextureDesc.total_bytes(d: TextureDesc) -> Option<u64>
```

Checked total uncompressed byte size across all `mip_levels` and `samples` (returns `.None` on
overflow, invalid mip count, or zero dimensions).

<div class="ref-item" id="gpu-TextureDesc-validate" data-of="gpu.TextureDesc"><a class="ref-name" href="#gpu-TextureDesc-validate">gpu.TextureDesc.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L203" target="_blank" rel="noopener" title="gpu.TextureDesc.validate on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.TextureDesc.validate(d: TextureDesc) fails { Error }
```

Checks 2D texture creation invariants (non-zero dimensions, bounded `mip_levels`, valid usage
bits, sample count `1` or `4`, no storage usage on sRGB/depth/multisampled targets, and
non-overflowing total byte size across all mips and samples).

</div>

<div class="ref-item" id="gpu-TextureUsage"><a class="ref-name" href="#gpu-TextureUsage">gpu.TextureUsage</a><a class="ref-of" href="#of-gpu-TextureUsage">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L33" target="_blank" rel="noopener" title="gpu.TextureUsage on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub struct gpu.TextureUsage { bits: u32 }
```

Bitmask declaring how a `Texture` may be used.

<div class="ref-members" id="of-gpu-TextureUsage">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gpu-TextureUsage-empty" data-of="gpu.TextureUsage"><a class="ref-name" href="#gpu-TextureUsage-empty">gpu.TextureUsage.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L43" target="_blank" rel="noopener" title="gpu.TextureUsage.empty on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.TextureUsage.empty() -> TextureUsage
```

<div class="ref-item" id="gpu-TextureUsage-from_bits" data-of="gpu.TextureUsage"><a class="ref-name" href="#gpu-TextureUsage-from_bits">gpu.TextureUsage.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L44" target="_blank" rel="noopener" title="gpu.TextureUsage.from_bits on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.TextureUsage.from_bits(bits: u32) -> TextureUsage
```

<div class="ref-item" id="gpu-TextureUsage-has" data-of="gpu.TextureUsage"><a class="ref-name" href="#gpu-TextureUsage-has">gpu.TextureUsage.has</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L46" target="_blank" rel="noopener" title="gpu.TextureUsage.has on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.TextureUsage.has(u: TextureUsage, flag: u32) -> bool
```

<div class="ref-item" id="gpu-TextureUsage-is_empty" data-of="gpu.TextureUsage"><a class="ref-name" href="#gpu-TextureUsage-is_empty">gpu.TextureUsage.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L47" target="_blank" rel="noopener" title="gpu.TextureUsage.is_empty on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.TextureUsage.is_empty(u: TextureUsage) -> bool
```

<div class="ref-item" id="gpu-TextureUsage-with" data-of="gpu.TextureUsage"><a class="ref-name" href="#gpu-TextureUsage-with">gpu.TextureUsage.with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L45" target="_blank" rel="noopener" title="gpu.TextureUsage.with on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.TextureUsage.with(u: TextureUsage, flag: u32) -> TextureUsage
```

</div>


## Enums

<div class="ref-item" id="gpu-CompareOp"><a class="ref-name" href="#gpu-CompareOp">gpu.CompareOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L118" target="_blank" rel="noopener" title="gpu.CompareOp on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub enum gpu.CompareOp { Never, Less, Equal, LessEqual, Greater, NotEqual, GreaterEqual, Always }
```

<div class="ref-item" id="gpu-CullMode"><a class="ref-name" href="#gpu-CullMode">gpu.CullMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L117" target="_blank" rel="noopener" title="gpu.CullMode on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub enum gpu.CullMode { None, Front, Back }
```

<div class="ref-item" id="gpu-Error"><a class="ref-name" href="#gpu-Error">gpu.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L244" target="_blank" rel="noopener" title="gpu.Error on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub enum gpu.Error { NoDevice, DeviceLost, OutOfMemory, InvalidDesc, InvalidUsage, OutOfBounds, Unaligned, InvalidShader, InvalidPipeline, InvalidHandle, EncoderFailed, SubmitFailed }
```

<div class="ref-item" id="gpu-IndexFormat"><a class="ref-name" href="#gpu-IndexFormat">gpu.IndexFormat</a><a class="ref-of" href="#of-gpu-IndexFormat">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L116" target="_blank" rel="noopener" title="gpu.IndexFormat on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub enum gpu.IndexFormat { U16, U32 }
```

<div class="ref-members" id="of-gpu-IndexFormat">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gpu-IndexFormat-byte_size" data-of="gpu.IndexFormat"><a class="ref-name" href="#gpu-IndexFormat-byte_size">gpu.IndexFormat.byte_size</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L121" target="_blank" rel="noopener" title="gpu.IndexFormat.byte_size on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.IndexFormat.byte_size(f: IndexFormat) -> u64
```

</div>

<div class="ref-item" id="gpu-LeaseError"><a class="ref-name" href="#gpu-LeaseError">gpu.LeaseError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood#L48" target="_blank" rel="noopener" title="gpu.LeaseError on GitHub">pkg/gpu/lease.blood ↗</a></div>

```blood sig
pub enum gpu.LeaseError { StaleResource, Capacity }
```

Why `LeaseTracker.submit` refused a submission without altering any tracker state.

- `StaleResource`: A referenced resource is unbound, retired, or belongs to another `epoch` / `device_gen`.
- `Capacity`: The tracker's fixed flight capacity, `(submission, resource)` capacity, or serial counter is exhausted.

<div class="ref-item" id="gpu-LoadOp"><a class="ref-name" href="#gpu-LoadOp">gpu.LoadOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L114" target="_blank" rel="noopener" title="gpu.LoadOp on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub enum gpu.LoadOp { Load, Clear }
```

<div class="ref-item" id="gpu-MemoryHint"><a class="ref-name" href="#gpu-MemoryHint">gpu.MemoryHint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L98" target="_blank" rel="noopener" title="gpu.MemoryHint on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub enum gpu.MemoryHint { DevicePrivate, HostVisible, Readback }
```

Memory residency hint. Backends map this onto `MTLStorageMode`, D3D12 heap types, or staging.

<div class="ref-item" id="gpu-ShaderFormat"><a class="ref-name" href="#gpu-ShaderFormat">gpu.ShaderFormat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L106" target="_blank" rel="noopener" title="gpu.ShaderFormat on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub enum gpu.ShaderFormat { Wgsl, Msl, Spirv, Metallib, Dxil }
```

Source or binary representation passed to `Gpu.compile_shader`.

<div class="ref-item" id="gpu-SimFaultKind"><a class="ref-name" href="#gpu-SimFaultKind">gpu.SimFaultKind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/state.blood#L29" target="_blank" rel="noopener" title="gpu.SimFaultKind on GitHub">pkg/gpu/sim/state.blood ↗</a></div>

```blood sig
pub enum gpu.SimFaultKind { CreateBuffer, CreateTexture, CompileShader, CreatePipeline, BeginEncoder, BeginCompute, BeginRender, FinishEncoder, Submit }
```

Operations that `SimGpuTape.inject_fault` can make fail deterministically.

<div class="ref-item" id="gpu-SimOp"><a class="ref-name" href="#gpu-SimOp">gpu.SimOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/state.blood#L46" target="_blank" rel="noopener" title="gpu.SimOp on GitHub">pkg/gpu/sim/state.blood ↗</a></div>

```blood sig
pub enum gpu.SimOp { CreateBuffer { id: u64, size: u64 }, DestroyBuffer { id: u64 }, WriteBuffer { id: u64, offset: u64, len: u64 }, ReadBuffer { id: u64, offset: u64, len: u64 }, CreateTexture { id: u64, width: u32, height: u32, format: TextureFormat }, DestroyTexture { id: u64 }, CompileShader { id: u64, format: ShaderFormat, len: u64 }, DestroyShader { id: u64 }, CreateComputePipeline { id: u64 }, DestroyComputePipeline { id: u64 }, CreateRenderPipeline { id: u64 }, DestroyRenderPipeline { id: u64 }, CopyBuffer { src: u64, dst: u64, len: u64 }, CopyBufToTex { src: u64, dst: u64, width: u32, height: u32 }, CopyTexToBuf { src: u64, dst: u64, width: u32, height: u32 }, Dispatch { x: u32, y: u32, z: u32 }, Draw { vertices: u32, instances: u32 }, DrawIndexed { indices: u32, instances: u32 }, Submit { fence: Fence }, CompleteFence { fence: Fence }, DeviceLost { device_gen: u64 } }
```

Canonical trace record appended by `Gpu.Sim` for resource lifecycle ops, submitted commands,
fences, and device loss. Note: `ClearColor` / `LoadOp` / `StoreOp` are validated on
`begin_render`, not rasterized into texture bytes; bind-group builder and encoder-state setters
are validated in place and do not emit separate trace rows.

<div class="ref-item" id="gpu-StoreOp"><a class="ref-name" href="#gpu-StoreOp">gpu.StoreOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L115" target="_blank" rel="noopener" title="gpu.StoreOp on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub enum gpu.StoreOp { Store, Discard }
```

<div class="ref-item" id="gpu-TextureFormat"><a class="ref-name" href="#gpu-TextureFormat">gpu.TextureFormat</a><a class="ref-of" href="#of-gpu-TextureFormat">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L52" target="_blank" rel="noopener" title="gpu.TextureFormat on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub enum gpu.TextureFormat { R8Unorm, Rg8Uint, R16Float, Rgba8Unorm, Rgba8UnormSrgb, Bgra8Unorm, Bgra8UnormSrgb, Rgba16Float, Rgba32Float, Depth32Float }
```

Explicit texel encoding. `*Unorm` and `*UnormSrgb` are kept distinct so raw code values are
never silently conflated with hardware piecewise sRGB decode.

<div class="ref-members" id="of-gpu-TextureFormat">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="gpu-TextureFormat-bytes_per_pixel" data-of="gpu.TextureFormat"><a class="ref-name" href="#gpu-TextureFormat-bytes_per_pixel">gpu.TextureFormat.bytes_per_pixel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L66" target="_blank" rel="noopener" title="gpu.TextureFormat.bytes_per_pixel on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.TextureFormat.bytes_per_pixel(f: TextureFormat) -> u32
```

<div class="ref-item" id="gpu-TextureFormat-is_blendable" data-of="gpu.TextureFormat"><a class="ref-name" href="#gpu-TextureFormat-is_blendable">gpu.TextureFormat.is_blendable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L89" target="_blank" rel="noopener" title="gpu.TextureFormat.is_blendable on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.TextureFormat.is_blendable(f: TextureFormat) -> bool
```

Whether core WebGPU supports alpha blending on this format (excludes integer, `Rgba32Float`,
and depth formats).

<div class="ref-item" id="gpu-TextureFormat-is_depth" data-of="gpu.TextureFormat"><a class="ref-name" href="#gpu-TextureFormat-is_depth">gpu.TextureFormat.is_depth</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L82" target="_blank" rel="noopener" title="gpu.TextureFormat.is_depth on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.TextureFormat.is_depth(f: TextureFormat) -> bool
```

<div class="ref-item" id="gpu-TextureFormat-is_srgb" data-of="gpu.TextureFormat"><a class="ref-name" href="#gpu-TextureFormat-is_srgb">gpu.TextureFormat.is_srgb</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L77" target="_blank" rel="noopener" title="gpu.TextureFormat.is_srgb on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.TextureFormat.is_srgb(f: TextureFormat) -> bool
```

</div>


## Services

<div class="ref-item" id="gpu-Gpu"><a class="ref-name" href="#gpu-Gpu">gpu.Gpu</a><a class="ref-of" href="#of-gpu-Gpu">43 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L10" target="_blank" rel="noopener" title="gpu.Gpu on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
pub service gpu.Gpu
```

<div class="ref-members" id="of-gpu-Gpu">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="gpu-Gpu-begin_bind_group" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-begin_bind_group">gpu.Gpu.begin_bind_group</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L35" target="_blank" rel="noopener" title="gpu.Gpu.begin_bind_group on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.begin_bind_group() -> BindGroupBuilder fails { Error }
```

<div class="ref-item" id="gpu-Gpu-begin_compute" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-begin_compute">gpu.Gpu.begin_compute</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L50" target="_blank" rel="noopener" title="gpu.Gpu.begin_compute on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.begin_compute(move e: Encoder) -> ComputePass fails { Error }
```

<div class="ref-item" id="gpu-Gpu-begin_encoder" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-begin_encoder">gpu.Gpu.begin_encoder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L42" target="_blank" rel="noopener" title="gpu.Gpu.begin_encoder on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.begin_encoder() -> Encoder fails { Error }
```

<div class="ref-item" id="gpu-Gpu-begin_render" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-begin_render">gpu.Gpu.begin_render</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L56" target="_blank" rel="noopener" title="gpu.Gpu.begin_render on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.begin_render(move e: Encoder, target: Texture, load: LoadOp, store: StoreOp, clear: ClearColor) -> RenderPass fails { Error }
```

<div class="ref-item" id="gpu-Gpu-bind_buffer" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-bind_buffer">gpu.Gpu.bind_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L36" target="_blank" rel="noopener" title="gpu.Gpu.bind_buffer on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.bind_buffer(mut bg: BindGroupBuilder, binding: u32, b: Buffer, offset: u64, size: u64) fails { Error }
```

<div class="ref-item" id="gpu-Gpu-bind_texture" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-bind_texture">gpu.Gpu.bind_texture</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L37" target="_blank" rel="noopener" title="gpu.Gpu.bind_texture on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.bind_texture(mut bg: BindGroupBuilder, binding: u32, t: Texture) fails { Error }
```

<div class="ref-item" id="gpu-Gpu-build_bind_group" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-build_bind_group">gpu.Gpu.build_bind_group</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L38" target="_blank" rel="noopener" title="gpu.Gpu.build_bind_group on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.build_bind_group(move bg: BindGroupBuilder) -> BindGroup fails { Error }
```

<div class="ref-item" id="gpu-Gpu-compile_shader" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-compile_shader">gpu.Gpu.compile_shader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L27" target="_blank" rel="noopener" title="gpu.Gpu.compile_shader on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.compile_shader(format: ShaderFormat, bytes: [u8]) -> Shader fails { Error }
```

<div class="ref-item" id="gpu-Gpu-copy_buf_to_tex" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-copy_buf_to_tex">gpu.Gpu.copy_buf_to_tex</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L44" target="_blank" rel="noopener" title="gpu.Gpu.copy_buf_to_tex on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.copy_buf_to_tex(mut e: Encoder, src: Buffer, src_off: u64, layout: RowLayout, dst: Texture) fails { Error }
```

<div class="ref-item" id="gpu-Gpu-copy_buffer" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-copy_buffer">gpu.Gpu.copy_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L43" target="_blank" rel="noopener" title="gpu.Gpu.copy_buffer on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.copy_buffer(mut e: Encoder, src: Buffer, src_off: u64, dst: Buffer, dst_off: u64, len: u64) fails { Error }
```

<div class="ref-item" id="gpu-Gpu-copy_tex_to_buf" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-copy_tex_to_buf">gpu.Gpu.copy_tex_to_buf</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L45" target="_blank" rel="noopener" title="gpu.Gpu.copy_tex_to_buf on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.copy_tex_to_buf(mut e: Encoder, src: Texture, dst: Buffer, dst_off: u64, layout: RowLayout) fails { Error }
```

<div class="ref-item" id="gpu-Gpu-create_buffer" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-create_buffer">gpu.Gpu.create_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L14" target="_blank" rel="noopener" title="gpu.Gpu.create_buffer on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.create_buffer(desc: BufferDesc) -> Buffer fails { Error }
```

<div class="ref-item" id="gpu-Gpu-create_compute_pipeline" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-create_compute_pipeline">gpu.Gpu.create_compute_pipeline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L30" target="_blank" rel="noopener" title="gpu.Gpu.create_compute_pipeline on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.create_compute_pipeline(shader: Shader, entry: str) -> ComputePipeline fails { Error }
```

<div class="ref-item" id="gpu-Gpu-create_render_pipeline" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-create_render_pipeline">gpu.Gpu.create_render_pipeline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L32" target="_blank" rel="noopener" title="gpu.Gpu.create_render_pipeline on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.create_render_pipeline(shader: Shader, vs_entry: str, fs_entry: str, desc: RenderPipelineDesc) -> Pipeline fails { Error }
```

<div class="ref-item" id="gpu-Gpu-create_texture" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-create_texture">gpu.Gpu.create_texture</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L24" target="_blank" rel="noopener" title="gpu.Gpu.create_texture on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.create_texture(desc: TextureDesc) -> Texture fails { Error }
```

<div class="ref-item" id="gpu-Gpu-destroy_bind_group" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-destroy_bind_group">gpu.Gpu.destroy_bind_group</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L40" target="_blank" rel="noopener" title="gpu.Gpu.destroy_bind_group on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.destroy_bind_group(move g: BindGroup)
```

<div class="ref-item" id="gpu-Gpu-destroy_buffer" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-destroy_buffer">gpu.Gpu.destroy_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L16" target="_blank" rel="noopener" title="gpu.Gpu.destroy_buffer on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.destroy_buffer(move b: Buffer)
```

Consumes and destroys `b`. Traps if `b` was issued by a different `Gpu` provider scope.

<div class="ref-item" id="gpu-Gpu-destroy_compute_pipeline" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-destroy_compute_pipeline">gpu.Gpu.destroy_compute_pipeline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L31" target="_blank" rel="noopener" title="gpu.Gpu.destroy_compute_pipeline on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.destroy_compute_pipeline(move p: ComputePipeline)
```

<div class="ref-item" id="gpu-Gpu-destroy_render_pipeline" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-destroy_render_pipeline">gpu.Gpu.destroy_render_pipeline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L33" target="_blank" rel="noopener" title="gpu.Gpu.destroy_render_pipeline on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.destroy_render_pipeline(move p: Pipeline)
```

<div class="ref-item" id="gpu-Gpu-destroy_shader" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-destroy_shader">gpu.Gpu.destroy_shader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L28" target="_blank" rel="noopener" title="gpu.Gpu.destroy_shader on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.destroy_shader(move s: Shader)
```

<div class="ref-item" id="gpu-Gpu-destroy_texture" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-destroy_texture">gpu.Gpu.destroy_texture</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L25" target="_blank" rel="noopener" title="gpu.Gpu.destroy_texture on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.destroy_texture(move t: Texture)
```

<div class="ref-item" id="gpu-Gpu-device_gen" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-device_gen">gpu.Gpu.device_gen</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L12" target="_blank" rel="noopener" title="gpu.Gpu.device_gen on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.device_gen() -> u64
```

Current monotonic device generation (increments on device loss / recovery).

<div class="ref-item" id="gpu-Gpu-discard_bind_group" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-discard_bind_group">gpu.Gpu.discard_bind_group</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L39" target="_blank" rel="noopener" title="gpu.Gpu.discard_bind_group on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.discard_bind_group(move bg: BindGroupBuilder)
```

<div class="ref-item" id="gpu-Gpu-discard_commands" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-discard_commands">gpu.Gpu.discard_commands</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L48" target="_blank" rel="noopener" title="gpu.Gpu.discard_commands on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.discard_commands(move cmd: CommandBuffer)
```

<div class="ref-item" id="gpu-Gpu-discard_encoder" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-discard_encoder">gpu.Gpu.discard_encoder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L47" target="_blank" rel="noopener" title="gpu.Gpu.discard_encoder on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.discard_encoder(move e: Encoder)
```

<div class="ref-item" id="gpu-Gpu-dispatch" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-dispatch">gpu.Gpu.dispatch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L53" target="_blank" rel="noopener" title="gpu.Gpu.dispatch on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.dispatch(mut p: ComputePass, x: u32, y: u32, z: u32) fails { Error }
```

<div class="ref-item" id="gpu-Gpu-draw" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-draw">gpu.Gpu.draw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L62" target="_blank" rel="noopener" title="gpu.Gpu.draw on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.draw(mut p: RenderPass, vertices: u32, instances: u32, first_vertex: u32, first_instance: u32) fails { Error }
```

<div class="ref-item" id="gpu-Gpu-draw_indexed" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-draw_indexed">gpu.Gpu.draw_indexed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L63" target="_blank" rel="noopener" title="gpu.Gpu.draw_indexed on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.draw_indexed(mut p: RenderPass, indices: u32, instances: u32, first_index: u32, base_vertex: i32, first_instance: u32) fails { Error }
```

<div class="ref-item" id="gpu-Gpu-end_compute" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-end_compute">gpu.Gpu.end_compute</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L54" target="_blank" rel="noopener" title="gpu.Gpu.end_compute on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.end_compute(move p: ComputePass) -> Encoder fails { Error }
```

<div class="ref-item" id="gpu-Gpu-end_render" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-end_render">gpu.Gpu.end_render</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L64" target="_blank" rel="noopener" title="gpu.Gpu.end_render on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.end_render(move p: RenderPass) -> Encoder fails { Error }
```

<div class="ref-item" id="gpu-Gpu-finish" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-finish">gpu.Gpu.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L46" target="_blank" rel="noopener" title="gpu.Gpu.finish on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.finish(move e: Encoder) -> CommandBuffer fails { Error }
```

<div class="ref-item" id="gpu-Gpu-poll_fence" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-poll_fence">gpu.Gpu.poll_fence</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L67" target="_blank" rel="noopener" title="gpu.Gpu.poll_fence on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.poll_fence(fence: Fence) -> bool
```

<div class="ref-item" id="gpu-Gpu-read_buffer" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-read_buffer">gpu.Gpu.read_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L22" target="_blank" rel="noopener" title="gpu.Gpu.read_buffer on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.read_buffer(b: Buffer, offset: u64, mut dst: [u8]) -> u64 fails { Error }
```

Reads `dst.len()` bytes starting at `offset` (both multiples of `WEBGPU_COPY_ALIGN`; `b`
must carry `BUF_MAP_READ` or `BUF_COPY_SRC`). Returns the number of bytes read.

<div class="ref-item" id="gpu-Gpu-set_compute_bind_group" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-set_compute_bind_group">gpu.Gpu.set_compute_bind_group</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L52" target="_blank" rel="noopener" title="gpu.Gpu.set_compute_bind_group on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.set_compute_bind_group(mut p: ComputePass, index: u32, group: BindGroup) fails { Error }
```

<div class="ref-item" id="gpu-Gpu-set_compute_pipeline" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-set_compute_pipeline">gpu.Gpu.set_compute_pipeline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L51" target="_blank" rel="noopener" title="gpu.Gpu.set_compute_pipeline on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.set_compute_pipeline(mut p: ComputePass, pipe: ComputePipeline) fails { Error }
```

<div class="ref-item" id="gpu-Gpu-set_index_buffer" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-set_index_buffer">gpu.Gpu.set_index_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L60" target="_blank" rel="noopener" title="gpu.Gpu.set_index_buffer on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.set_index_buffer(mut p: RenderPass, b: Buffer, format: IndexFormat, offset: u64, size: u64) fails { Error }
```

<div class="ref-item" id="gpu-Gpu-set_render_bind_group" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-set_render_bind_group">gpu.Gpu.set_render_bind_group</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L58" target="_blank" rel="noopener" title="gpu.Gpu.set_render_bind_group on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.set_render_bind_group(mut p: RenderPass, index: u32, group: BindGroup) fails { Error }
```

<div class="ref-item" id="gpu-Gpu-set_render_pipeline" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-set_render_pipeline">gpu.Gpu.set_render_pipeline</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L57" target="_blank" rel="noopener" title="gpu.Gpu.set_render_pipeline on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.set_render_pipeline(mut p: RenderPass, pipe: Pipeline) fails { Error }
```

<div class="ref-item" id="gpu-Gpu-set_scissor" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-set_scissor">gpu.Gpu.set_scissor</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L61" target="_blank" rel="noopener" title="gpu.Gpu.set_scissor on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.set_scissor(mut p: RenderPass, rect: DeviceBox) fails { Error }
```

<div class="ref-item" id="gpu-Gpu-set_vertex_buffer" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-set_vertex_buffer">gpu.Gpu.set_vertex_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L59" target="_blank" rel="noopener" title="gpu.Gpu.set_vertex_buffer on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.set_vertex_buffer(mut p: RenderPass, slot: u32, b: Buffer, offset: u64, size: u64) fails { Error }
```

<div class="ref-item" id="gpu-Gpu-submit" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-submit">gpu.Gpu.submit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L66" target="_blank" rel="noopener" title="gpu.Gpu.submit on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.submit(move cmd: CommandBuffer) -> Fence fails { Error }
```

<div class="ref-item" id="gpu-Gpu-wait_fence" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-wait_fence">gpu.Gpu.wait_fence</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L68" target="_blank" rel="noopener" title="gpu.Gpu.wait_fence on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.wait_fence(fence: Fence) fails { Error }
```

<div class="ref-item" id="gpu-Gpu-write_buffer" data-of="gpu.Gpu"><a class="ref-name" href="#gpu-Gpu-write_buffer">gpu.Gpu.write_buffer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood#L19" target="_blank" rel="noopener" title="gpu.Gpu.write_buffer on GitHub">pkg/gpu/service.blood ↗</a></div>

```blood sig
fn gpu.Gpu.write_buffer(mut b: Buffer, offset: u64, bytes: [u8]) fails { Error }
```

Writes `bytes` at `offset` (both `offset` and `bytes.len()` must be multiples of
`WEBGPU_COPY_ALIGN`, and `b` must carry `BUF_COPY_DST`).

</div>

<div class="ref-item" id="gpu-SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape">gpu.SimGpuTape</a><a class="ref-of" href="#of-gpu-SimGpuTape">18 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L15" target="_blank" rel="noopener" title="gpu.SimGpuTape on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
pub service gpu.SimGpuTape
```

Sealed test-control and inspection service provided alongside `Gpu` by `Gpu.Sim`.

<div class="ref-members" id="of-gpu-SimGpuTape">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="gpu-SimGpuTape-clear_ops" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-clear_ops">gpu.SimGpuTape.clear_ops</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L28" target="_blank" rel="noopener" title="gpu.SimGpuTape.clear_ops on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.clear_ops()
```

<div class="ref-item" id="gpu-SimGpuTape-complete_fence" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-complete_fence">gpu.SimGpuTape.complete_fence</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L22" target="_blank" rel="noopener" title="gpu.SimGpuTape.complete_fence on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.complete_fence(fence: Fence) -> bool
```

<div class="ref-item" id="gpu-SimGpuTape-in_flight_fences" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-in_flight_fences">gpu.SimGpuTape.in_flight_fences</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L36" target="_blank" rel="noopener" title="gpu.SimGpuTape.in_flight_fences on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.in_flight_fences() -> u64
```

<div class="ref-item" id="gpu-SimGpuTape-inject_fault" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-inject_fault">gpu.SimGpuTape.inject_fault</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L19" target="_blank" rel="noopener" title="gpu.SimGpuTape.inject_fault on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.inject_fault(kind: SimFaultKind, skip: u32, count: u32)
```

<div class="ref-item" id="gpu-SimGpuTape-issuer_id" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-issuer_id">gpu.SimGpuTape.issuer_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L18" target="_blank" rel="noopener" title="gpu.SimGpuTape.issuer_id on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.issuer_id() -> u64
```

Unique `SIM_ISSUER_TAG`-tagged issuer ID for this `provide { Gpu.Sim }` scope.

<div class="ref-item" id="gpu-SimGpuTape-live_bind_builders" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-live_bind_builders">gpu.SimGpuTape.live_bind_builders</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L33" target="_blank" rel="noopener" title="gpu.SimGpuTape.live_bind_builders on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.live_bind_builders() -> u64
```

<div class="ref-item" id="gpu-SimGpuTape-live_bind_groups" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-live_bind_groups">gpu.SimGpuTape.live_bind_groups</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L34" target="_blank" rel="noopener" title="gpu.SimGpuTape.live_bind_groups on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.live_bind_groups() -> u64
```

<div class="ref-item" id="gpu-SimGpuTape-live_buffers" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-live_buffers">gpu.SimGpuTape.live_buffers</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L29" target="_blank" rel="noopener" title="gpu.SimGpuTape.live_buffers on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.live_buffers() -> u64
```

<div class="ref-item" id="gpu-SimGpuTape-live_encoders" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-live_encoders">gpu.SimGpuTape.live_encoders</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L35" target="_blank" rel="noopener" title="gpu.SimGpuTape.live_encoders on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.live_encoders() -> u64
```

<div class="ref-item" id="gpu-SimGpuTape-live_pipelines" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-live_pipelines">gpu.SimGpuTape.live_pipelines</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L32" target="_blank" rel="noopener" title="gpu.SimGpuTape.live_pipelines on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.live_pipelines() -> u64
```

<div class="ref-item" id="gpu-SimGpuTape-live_shaders" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-live_shaders">gpu.SimGpuTape.live_shaders</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L31" target="_blank" rel="noopener" title="gpu.SimGpuTape.live_shaders on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.live_shaders() -> u64
```

<div class="ref-item" id="gpu-SimGpuTape-live_textures" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-live_textures">gpu.SimGpuTape.live_textures</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L30" target="_blank" rel="noopener" title="gpu.SimGpuTape.live_textures on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.live_textures() -> u64
```

<div class="ref-item" id="gpu-SimGpuTape-op_count" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-op_count">gpu.SimGpuTape.op_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L27" target="_blank" rel="noopener" title="gpu.SimGpuTape.op_count on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.op_count() -> u64
```

<div class="ref-item" id="gpu-SimGpuTape-ops" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-ops">gpu.SimGpuTape.ops</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L26" target="_blank" rel="noopener" title="gpu.SimGpuTape.ops on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.ops() -> std.Vec<SimOp>
```

<div class="ref-item" id="gpu-SimGpuTape-recover_device" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-recover_device">gpu.SimGpuTape.recover_device</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L25" target="_blank" rel="noopener" title="gpu.SimGpuTape.recover_device on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.recover_device() -> bool
```

Recovers from a lost device, bumping `device_gen`. Returns `false` if not currently lost.

<div class="ref-item" id="gpu-SimGpuTape-set_auto_complete" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-set_auto_complete">gpu.SimGpuTape.set_auto_complete</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L20" target="_blank" rel="noopener" title="gpu.SimGpuTape.set_auto_complete on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.set_auto_complete(on: bool)
```

<div class="ref-item" id="gpu-SimGpuTape-set_max_alloc_bytes" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-set_max_alloc_bytes">gpu.SimGpuTape.set_max_alloc_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L21" target="_blank" rel="noopener" title="gpu.SimGpuTape.set_max_alloc_bytes on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.set_max_alloc_bytes(bytes: u64)
```

<div class="ref-item" id="gpu-SimGpuTape-trigger_device_loss" data-of="gpu.SimGpuTape"><a class="ref-name" href="#gpu-SimGpuTape-trigger_device_loss">gpu.SimGpuTape.trigger_device_loss</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L23" target="_blank" rel="noopener" title="gpu.SimGpuTape.trigger_device_loss on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
fn gpu.SimGpuTape.trigger_device_loss()
```

</div>


## Layers

<div class="ref-item" id="gpu-Gpu-Sim"><a class="ref-name" href="#gpu-Gpu-Sim">gpu.Gpu.Sim</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood#L41" target="_blank" rel="noopener" title="gpu.Gpu.Sim on GitHub">pkg/gpu/sim/sim.blood ↗</a></div>

```blood sig
pub layer gpu.Gpu.Sim(): Gpu, SimGpuTape
```

Deterministic in-memory `Gpu` and `SimGpuTape` layer.
Each `provide { Gpu.Sim }` constructs isolated state with a unique `issuer_id`.


## Functions

<div class="ref-item" id="gpu-align_up_u32"><a class="ref-name" href="#gpu-align_up_u32">gpu.align_up_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L22" target="_blank" rel="noopener" title="gpu.align_up_u32 on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.align_up_u32(value: u32, align: u32) -> Option<u32>
```

Rounds `value` up to a multiple of `align` (a non-zero power of two), or `.None` on overflow
or an invalid alignment.

<div class="ref-item" id="gpu-align_up_u64"><a class="ref-name" href="#gpu-align_up_u64">gpu.align_up_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L32" target="_blank" rel="noopener" title="gpu.align_up_u64 on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.align_up_u64(value: u64, align: u64) -> Option<u64>
```

Rounds `value` up to a multiple of `align` (a non-zero power of two), or `.None` on overflow
or an invalid alignment.

<div class="ref-item" id="gpu-copy_rows"><a class="ref-name" href="#gpu-copy_rows">gpu.copy_rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L129" target="_blank" rel="noopener" title="gpu.copy_rows on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.copy_rows(mut dst: [u8], dst_bpr: u64, src: [u8], src_bpr: u64, row_bytes: u64, rows: u32) -> bool
```

Copies `rows` strided rows of `row_bytes` bytes each from `src` into `dst`.
Uses one bulk copy when both sides share a matching tight stride; returns `false` without
writing when strides are narrower than `row_bytes` or either slice is too small.

<div class="ref-item" id="gpu-is_pow2_u32"><a class="ref-name" href="#gpu-is_pow2_u32">gpu.is_pow2_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L14" target="_blank" rel="noopener" title="gpu.is_pow2_u32 on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.is_pow2_u32(n: u32) -> bool
```

<div class="ref-item" id="gpu-is_pow2_u64"><a class="ref-name" href="#gpu-is_pow2_u64">gpu.is_pow2_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L17" target="_blank" rel="noopener" title="gpu.is_pow2_u64 on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.is_pow2_u64(n: u64) -> bool
```

<div class="ref-item" id="gpu-max_mip_levels"><a class="ref-name" href="#gpu-max_mip_levels">gpu.max_mip_levels</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L168" target="_blank" rel="noopener" title="gpu.max_mip_levels on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub fn gpu.max_mip_levels(width: u32, height: u32) -> u32
```

Maximum valid mip count `1 + floor(log2(max(width, height)))` for non-zero dimensions.

<div class="ref-item" id="gpu-next_cap_pow2"><a class="ref-name" href="#gpu-next_cap_pow2">gpu.next_cap_pow2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L51" target="_blank" rel="noopener" title="gpu.next_cap_pow2 on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub fn gpu.next_cap_pow2(current: u64, needed: u64, initial: u64, limit: u64) -> Option<u64>
```

Next power-of-two capacity holding at least `needed` elements/bytes, starting from at least
`max(current, initial)` and clamped to `limit`. Returns `.None` when `current > limit` or
`needed > limit`, and `.Some(current)` when `current` already fits `needed`.


## Constants

<div class="ref-item" id="gpu-BUF_COPY_DST"><a class="ref-name" href="#gpu-BUF_COPY_DST">gpu.BUF_COPY_DST</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L18" target="_blank" rel="noopener" title="gpu.BUF_COPY_DST on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub const gpu.BUF_COPY_DST: u32
```

<div class="ref-item" id="gpu-BUF_COPY_SRC"><a class="ref-name" href="#gpu-BUF_COPY_SRC">gpu.BUF_COPY_SRC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L17" target="_blank" rel="noopener" title="gpu.BUF_COPY_SRC on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub const gpu.BUF_COPY_SRC: u32
```

<div class="ref-item" id="gpu-BUF_INDEX"><a class="ref-name" href="#gpu-BUF_INDEX">gpu.BUF_INDEX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L19" target="_blank" rel="noopener" title="gpu.BUF_INDEX on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub const gpu.BUF_INDEX: u32
```

<div class="ref-item" id="gpu-BUF_INDIRECT"><a class="ref-name" href="#gpu-BUF_INDIRECT">gpu.BUF_INDIRECT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L23" target="_blank" rel="noopener" title="gpu.BUF_INDIRECT on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub const gpu.BUF_INDIRECT: u32
```

<div class="ref-item" id="gpu-BUF_MAP_READ"><a class="ref-name" href="#gpu-BUF_MAP_READ">gpu.BUF_MAP_READ</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L15" target="_blank" rel="noopener" title="gpu.BUF_MAP_READ on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub const gpu.BUF_MAP_READ: u32
```

<div class="ref-item" id="gpu-BUF_MAP_WRITE"><a class="ref-name" href="#gpu-BUF_MAP_WRITE">gpu.BUF_MAP_WRITE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L16" target="_blank" rel="noopener" title="gpu.BUF_MAP_WRITE on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub const gpu.BUF_MAP_WRITE: u32
```

<div class="ref-item" id="gpu-BUF_STORAGE"><a class="ref-name" href="#gpu-BUF_STORAGE">gpu.BUF_STORAGE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L22" target="_blank" rel="noopener" title="gpu.BUF_STORAGE on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub const gpu.BUF_STORAGE: u32
```

<div class="ref-item" id="gpu-BUF_UNIFORM"><a class="ref-name" href="#gpu-BUF_UNIFORM">gpu.BUF_UNIFORM</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L21" target="_blank" rel="noopener" title="gpu.BUF_UNIFORM on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub const gpu.BUF_UNIFORM: u32
```

<div class="ref-item" id="gpu-BUF_VERTEX"><a class="ref-name" href="#gpu-BUF_VERTEX">gpu.BUF_VERTEX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L20" target="_blank" rel="noopener" title="gpu.BUF_VERTEX on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub const gpu.BUF_VERTEX: u32
```

<div class="ref-item" id="gpu-CACHE_HEADER_BYTES"><a class="ref-name" href="#gpu-CACHE_HEADER_BYTES">gpu.CACHE_HEADER_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood#L375" target="_blank" rel="noopener" title="gpu.CACHE_HEADER_BYTES on GitHub">pkg/gpu/cache.blood ↗</a></div>

```blood sig
pub const gpu.CACHE_HEADER_BYTES: u64
```

Byte size of an encoded `CacheHeader`.

<div class="ref-item" id="gpu-FRAME_RING_MAX_SLOTS"><a class="ref-name" href="#gpu-FRAME_RING_MAX_SLOTS">gpu.FRAME_RING_MAX_SLOTS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/ring.blood#L9" target="_blank" rel="noopener" title="gpu.FRAME_RING_MAX_SLOTS on GitHub">pkg/gpu/ring.blood ↗</a></div>

```blood sig
pub const gpu.FRAME_RING_MAX_SLOTS: u32
```

Maximum number of slots accepted by `FrameRing.new`.

<div class="ref-item" id="gpu-SIM_DEFAULT_MAX_ALLOC"><a class="ref-name" href="#gpu-SIM_DEFAULT_MAX_ALLOC">gpu.SIM_DEFAULT_MAX_ALLOC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/state.blood#L12" target="_blank" rel="noopener" title="gpu.SIM_DEFAULT_MAX_ALLOC on GitHub">pkg/gpu/sim/state.blood ↗</a></div>

```blood sig
pub const gpu.SIM_DEFAULT_MAX_ALLOC: u64
```

Default per-allocation cap in `Gpu.Sim` (64 MiB) so huge test requests return `OutOfMemory`.

<div class="ref-item" id="gpu-SIM_HANDLE_TAG"><a class="ref-name" href="#gpu-SIM_HANDLE_TAG">gpu.SIM_HANDLE_TAG</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/state.blood#L9" target="_blank" rel="noopener" title="gpu.SIM_HANDLE_TAG on GitHub">pkg/gpu/sim/state.blood ↗</a></div>

```blood sig
pub const gpu.SIM_HANDLE_TAG: u64
```

<div class="ref-item" id="gpu-SIM_ISSUER_TAG"><a class="ref-name" href="#gpu-SIM_ISSUER_TAG">gpu.SIM_ISSUER_TAG</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/state.blood#L8" target="_blank" rel="noopener" title="gpu.SIM_ISSUER_TAG on GitHub">pkg/gpu/sim/state.blood ↗</a></div>

```blood sig
pub const gpu.SIM_ISSUER_TAG: u64
```

Reserved top bit distinguishing `Gpu.Sim` issuers and handles from future native backend IDs
(native backends reserve bit 63 = 0).

<div class="ref-item" id="gpu-TEX_COPY_DST"><a class="ref-name" href="#gpu-TEX_COPY_DST">gpu.TEX_COPY_DST</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L38" target="_blank" rel="noopener" title="gpu.TEX_COPY_DST on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub const gpu.TEX_COPY_DST: u32
```

<div class="ref-item" id="gpu-TEX_COPY_SRC"><a class="ref-name" href="#gpu-TEX_COPY_SRC">gpu.TEX_COPY_SRC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L37" target="_blank" rel="noopener" title="gpu.TEX_COPY_SRC on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub const gpu.TEX_COPY_SRC: u32
```

<div class="ref-item" id="gpu-TEX_RENDER_ATTACHMENT"><a class="ref-name" href="#gpu-TEX_RENDER_ATTACHMENT">gpu.TEX_RENDER_ATTACHMENT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L41" target="_blank" rel="noopener" title="gpu.TEX_RENDER_ATTACHMENT on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub const gpu.TEX_RENDER_ATTACHMENT: u32
```

<div class="ref-item" id="gpu-TEX_SAMPLED"><a class="ref-name" href="#gpu-TEX_SAMPLED">gpu.TEX_SAMPLED</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L39" target="_blank" rel="noopener" title="gpu.TEX_SAMPLED on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub const gpu.TEX_SAMPLED: u32
```

<div class="ref-item" id="gpu-TEX_STORAGE"><a class="ref-name" href="#gpu-TEX_STORAGE">gpu.TEX_STORAGE</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood#L40" target="_blank" rel="noopener" title="gpu.TEX_STORAGE on GitHub">pkg/gpu/handles.blood ↗</a></div>

```blood sig
pub const gpu.TEX_STORAGE: u32
```

<div class="ref-item" id="gpu-WEBGPU_COPY_ALIGN"><a class="ref-name" href="#gpu-WEBGPU_COPY_ALIGN">gpu.WEBGPU_COPY_ALIGN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L9" target="_blank" rel="noopener" title="gpu.WEBGPU_COPY_ALIGN on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub const gpu.WEBGPU_COPY_ALIGN: u64
```

Required byte alignment for WebGPU buffer copy offsets and lengths.

<div class="ref-item" id="gpu-WEBGPU_ROW_ALIGN"><a class="ref-name" href="#gpu-WEBGPU_ROW_ALIGN">gpu.WEBGPU_ROW_ALIGN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood#L6" target="_blank" rel="noopener" title="gpu.WEBGPU_ROW_ALIGN on GitHub">pkg/gpu/layout.blood ↗</a></div>

```blood sig
pub const gpu.WEBGPU_ROW_ALIGN: u32
```

Required byte alignment for `bytesPerRow` in WebGPU and D3D12 texture-buffer copies.

<div class="ref-item" id="gpu-WEBGPU_STORAGE_OFFSET_ALIGN"><a class="ref-name" href="#gpu-WEBGPU_STORAGE_OFFSET_ALIGN">gpu.WEBGPU_STORAGE_OFFSET_ALIGN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/state.blood#L17" target="_blank" rel="noopener" title="gpu.WEBGPU_STORAGE_OFFSET_ALIGN on GitHub">pkg/gpu/sim/state.blood ↗</a></div>

```blood sig
pub const gpu.WEBGPU_STORAGE_OFFSET_ALIGN: u64
```

Minimum byte alignment for `BUF_STORAGE` bindings (WebGPU default).

<div class="ref-item" id="gpu-WEBGPU_UNIFORM_OFFSET_ALIGN"><a class="ref-name" href="#gpu-WEBGPU_UNIFORM_OFFSET_ALIGN">gpu.WEBGPU_UNIFORM_OFFSET_ALIGN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/state.blood#L15" target="_blank" rel="noopener" title="gpu.WEBGPU_UNIFORM_OFFSET_ALIGN on GitHub">pkg/gpu/sim/state.blood ↗</a></div>

```blood sig
pub const gpu.WEBGPU_UNIFORM_OFFSET_ALIGN: u64
```

Minimum byte alignment for `BUF_UNIFORM` bindings (WebGPU default).


## Trait implementations

<p class="ref-impls"><code id="gpu-Eq_for_Binding">Eq for gpu.Binding</code> <code id="gpu-Eq_for_BufferDesc">Eq for gpu.BufferDesc</code> <code id="gpu-Eq_for_BufferUsage">Eq for gpu.BufferUsage</code> <code id="gpu-Eq_for_CacheHeader">Eq for gpu.CacheHeader</code> <code id="gpu-Eq_for_CacheKey">Eq for gpu.CacheKey</code> <code id="gpu-Eq_for_ClearColor">Eq for gpu.ClearColor</code> <code id="gpu-Eq_for_CompareOp">Eq for gpu.CompareOp</code> <code id="gpu-Eq_for_CullMode">Eq for gpu.CullMode</code> <code id="gpu-Eq_for_DeviceBox">Eq for gpu.DeviceBox</code> <code id="gpu-Eq_for_Error">Eq for gpu.Error</code> <code id="gpu-Eq_for_Fence">Eq for gpu.Fence</code> <code id="gpu-Eq_for_Flight">Eq for gpu.Flight</code> <code id="gpu-Eq_for_IndexFormat">Eq for gpu.IndexFormat</code> <code id="gpu-Eq_for_LeaseError">Eq for gpu.LeaseError</code> <code id="gpu-Eq_for_LoadOp">Eq for gpu.LoadOp</code> <code id="gpu-Eq_for_LruSlot">Eq for gpu.LruSlot</code> <code id="gpu-Eq_for_MemoryHint">Eq for gpu.MemoryHint</code> <code id="gpu-Eq_for_RenderPipelineDesc">Eq for gpu.RenderPipelineDesc</code> <code id="gpu-Eq_for_ResourceId">Eq for gpu.ResourceId</code> <code id="gpu-Eq_for_RingSlice">Eq for gpu.RingSlice</code> <code id="gpu-Eq_for_RowLayout">Eq for gpu.RowLayout</code> <code id="gpu-Eq_for_ShaderFormat">Eq for gpu.ShaderFormat</code> <code id="gpu-Eq_for_SimBindEntry">Eq for gpu.SimBindEntry</code> <code id="gpu-Eq_for_SimCmd">Eq for gpu.SimCmd</code> <code id="gpu-Eq_for_SimCopyDir">Eq for gpu.SimCopyDir</code> <code id="gpu-Eq_for_SimFault">Eq for gpu.SimFault</code> <code id="gpu-Eq_for_SimFaultKind">Eq for gpu.SimFaultKind</code> <code id="gpu-Eq_for_SimFence">Eq for gpu.SimFence</code> <code id="gpu-Eq_for_SimFenceStatus">Eq for gpu.SimFenceStatus</code> <code id="gpu-Eq_for_SimObj">Eq for gpu.SimObj</code> <code id="gpu-Eq_for_SimOp">Eq for gpu.SimOp</code> <code id="gpu-Eq_for_SimRenderPipe">Eq for gpu.SimRenderPipe</code> <code id="gpu-Eq_for_SimVbSlot">Eq for gpu.SimVbSlot</code> <code id="gpu-Eq_for_StoreOp">Eq for gpu.StoreOp</code> <code id="gpu-Eq_for_TextureDesc">Eq for gpu.TextureDesc</code> <code id="gpu-Eq_for_TextureFormat">Eq for gpu.TextureFormat</code> <code id="gpu-Eq_for_TextureUsage">Eq for gpu.TextureUsage</code> <code id="gpu-Eq_for_Use">Eq for gpu.Use</code> <code id="gpu-Show_for_BufferDesc">Show for gpu.BufferDesc</code> <code id="gpu-Show_for_BufferUsage">Show for gpu.BufferUsage</code> <code id="gpu-Show_for_CacheHeader">Show for gpu.CacheHeader</code> <code id="gpu-Show_for_CacheKey">Show for gpu.CacheKey</code> <code id="gpu-Show_for_ClearColor">Show for gpu.ClearColor</code> <code id="gpu-Show_for_CompareOp">Show for gpu.CompareOp</code> <code id="gpu-Show_for_CullMode">Show for gpu.CullMode</code> <code id="gpu-Show_for_DeviceBox">Show for gpu.DeviceBox</code> <code id="gpu-Show_for_Error">Show for gpu.Error</code> <code id="gpu-Show_for_Fence">Show for gpu.Fence</code> <code id="gpu-Show_for_IndexFormat">Show for gpu.IndexFormat</code> <code id="gpu-Show_for_LeaseError">Show for gpu.LeaseError</code> <code id="gpu-Show_for_LoadOp">Show for gpu.LoadOp</code> <code id="gpu-Show_for_MemoryHint">Show for gpu.MemoryHint</code> <code id="gpu-Show_for_RenderPipelineDesc">Show for gpu.RenderPipelineDesc</code> <code id="gpu-Show_for_ResourceId">Show for gpu.ResourceId</code> <code id="gpu-Show_for_RingSlice">Show for gpu.RingSlice</code> <code id="gpu-Show_for_RowLayout">Show for gpu.RowLayout</code> <code id="gpu-Show_for_ShaderFormat">Show for gpu.ShaderFormat</code> <code id="gpu-Show_for_SimFaultKind">Show for gpu.SimFaultKind</code> <code id="gpu-Show_for_SimOp">Show for gpu.SimOp</code> <code id="gpu-Show_for_StoreOp">Show for gpu.StoreOp</code> <code id="gpu-Show_for_TextureDesc">Show for gpu.TextureDesc</code> <code id="gpu-Show_for_TextureFormat">Show for gpu.TextureFormat</code> <code id="gpu-Show_for_TextureUsage">Show for gpu.TextureUsage</code> <code id="gpu-SimIndexed_for_SimBindSet">SimIndexed for gpu.SimBindSet</code> <code id="gpu-SimIndexed_for_SimBuf">SimIndexed for gpu.SimBuf</code> <code id="gpu-SimIndexed_for_SimEncoder">SimIndexed for gpu.SimEncoder</code> <code id="gpu-SimIndexed_for_SimObj">SimIndexed for gpu.SimObj</code> <code id="gpu-SimIndexed_for_SimRenderPipe">SimIndexed for gpu.SimRenderPipe</code> <code id="gpu-SimIndexed_for_SimTex">SimIndexed for gpu.SimTex</code></p>


## Files

| File | Items |
|---|---|
| [pkg/gpu/cache.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/cache.blood) | 24 |
| [pkg/gpu/handles.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/handles.blood) | 68 |
| [pkg/gpu/layout.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/layout.blood) | 32 |
| [pkg/gpu/lease.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/lease.blood) | 18 |
| [pkg/gpu/ring.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/ring.blood) | 15 |
| [pkg/gpu/service.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/service.blood) | 44 |
| [pkg/gpu/sim/ops.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/ops.blood) | 0 |
| [pkg/gpu/sim/sim.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/sim.blood) | 20 |
| [pkg/gpu/sim/state.blood](https://github.com/anomalyco/blood/blob/v0.0.28/pkg/gpu/sim/state.blood) | 7 |
