# blood-exl3

Experimental EXL3 inner matrix operations for macOS on Apple Silicon. Requires
Blood 0.0.19 and a Metal-capable GPU. The Makefile fetches
[blood-metal](https://github.com/0xZKnw/blood-metal) at the revision pinned in
`package.lock`. A separate local checkout is unnecessary.

```sh
make test
make bench
```

Create `exl3.Kernels.new(device)?` once, then `exl3.Matrix.new(rows, cols, rate2, .Mul1)?`.
Rows are input channels, columns are outputs. Both must be positive multiples
of 16. `rate2` is **twice** the bits per weight: 2, 4, …, 16 for `.Default`,
`.Mcg` or `.Mul1`; 3, 5 and 7 also work for `.Mul1`.

- `kernels.pack(enc, matrix, symbols, packed)?` takes 256 u16 symbols per
  tile in stream order. Only the low bits are used. Fractional rates alternate
  the smaller and larger widths, starting with the smaller one.
- `kernels.decode(enc, matrix, packed, states, values)?` writes u16 states
  and FP16 codewords, both in stream order. `matrix.packed_bytes()` gives
  the packed allocation size.
- `kernels.qmv(enc, matrix, packed, x, y)?` computes `x W` directly from
  packed tiles with FP16 vectors and FP32 accumulation. No dense scratch.
  MCG at 4, 5, 6 and 7 bits per weight shares a specialized eight-state
  decoder with `qmv`; for large column counts (`cols >= 1024`) the coalesced
  full-tile `qmv` kernel reads one contiguous 16x16 trellis tile per warp
  while preserving the original per-column accumulation and reduction order.
  Other formats and narrow widths use the generic circular decoder. Floating
  point reduction order can differ from other implementations.
- `kernels.qmm(enc, matrix, packed, x, y, batch)?` computes `Y = X W` for
  row-major FP16 `X [batch, rows]` and `Y [batch, cols]`, decoding the same
  packed tiles on the fly without dense materialization. `batch` is any
  positive value. A threadgroup shares decoded weights across up to 16 rows,
  with dedicated 4- and 8-row kernels for smaller batches and guarded tails.
  MCG at 4, 5, 6 and 7 bits shares the specialized decoder with `qmv`.
  Wide-column MCG batches use coalesced 256-thread kernels (up to 16 rows
  per group, reusing decoded weights and matching the scalar accumulation
  order bit for bit); partial batches and narrow matrices keep the general
  path. `batch * rows` and `batch * cols` must fit 32-bit indexing.
- **Optional MPP/TensorOps path (Apple M5, macOS 26.3+)**:
  `Mpp.new(dev)` compiles 36 Metal 4 `mpp::tensor_ops::matmul2d`
  kernels (`half × half → float`) and returns `Option<Mpp>`. It returns
  `.None` on other GPUs or when MetalPerformancePrimitives is unavailable;
  `Kernels.new` itself never requires MPP and keeps working on every Metal
  device. `Mpp.qmm(enc, m, packed, x, y, batch)` and
  `Mpp.qmm_splits(enc, m, packed, x, y, batch, splits)` compute `Y = X W`
  for MCG K=4..7 (`rate2` 8/10/12/14), `batch` 1..=16, split-K `splits`
  1/2/4/8, `rows % (16 * splits) == 0` and `cols % 32 == 0`. Weights are
  decoded on the fly from the same packed trellis tiles into a threadgroup
  `16×32` half tile per warp, then multiplied by `matmul2d` over 16 padded
  input rows; `x` must therefore hold 16 readable rows, and only rows
  `< batch` are written to `y`. `Mpp.project_batch(kernels, enc, m, packed,
  suh, svh, x, y, tmp_in, tmp_out, batch, splits)` performs the same
  block-128 Hadamard projection as `Kernels.project_batch` but with the MPP
  inner product; `tmp_in` must hold 16 rows and rows/cols must be 128-aligned.
  The MPP path uses a different floating-point reduction order (TensorOps
  accumulation plus split-K partial sums) than `qmv`/`qmm`: it is slightly
  lossy and must not be used where bitwise parity with the baseline path is
  required. On LFM3 it is used only for prefill `batch >= 8`; batch 4
  verification stays on the baseline path. Typical decode is exact in
  synthetic parity tests, while real-model logits differ by ~0.5 % maximum
  relative error (top-1/top-5 normally unchanged).
  **Wide prefill batches (17..=128)** use `Mpp.qmm_wide(enc, m, packed, x, y,
  batch)`, `Mpp.qmm_wide_splits(..., splits)`, `Mpp.project_batch_wide(kernels,
  enc, m, packed, suh, svh, x, y, tmp_in, tmp_out, batch)` and
  `Mpp.project_batch_wide_splits(..., splits)`. Batches <= 16 delegate to the
  existing MPP path. For larger batches, R = 1/2/4 SIMD groups each own one
  32-row `matmul2d` block (BM=32, BN=32, BK=16) and all R×32 threads decode one
  shared 16×32 EXL3 weight tile per K step, so a decoded tile is reused across
  64 or 128 rows (the Rust `ROW_GROUP=4` pattern). Optional within-threadgroup
  split-K (splits 4/8 for batch 17..32, 4 for 33..64, 1/2 for 65..128) sums
  partial accumulators through threadgroup memory. `rows` must be a multiple
  of 128 and `cols` a multiple of 32 for `qmm_wide*` (128 for project);
  `x`/`tmp_in` must hold padded rows (32 for batch <=32, 64 for <=64, 128 for
  <=128), and only rows `< batch` are written. The default wide wrappers
  choose splits 8 for batch <=32 with cols <=512 (4 otherwise), 4 for batch
  33..64, and 2 for batch 65..128 with cols <=512 (1 otherwise). Batch
  prologue/epilogue Hadamard kernels now execute the same block-128 FWHT in
  one SIMD group per block using `simd_shuffle_xor` (no threadgroup memory or
  barriers) while preserving the exact FP32 butterfly and FP16 boundary order;
  `project_batch` therefore stays bitwise identical to separate `project`
  calls.
- `kernels.scale(enc, data, scales, vectors, width)?` scales a row-major FP16
  `data [vectors, width]` in place by FP32 `scales [width]`, computing in FP32
  and rounding to FP16. `vectors` and `width` are arbitrary positive values
  within 32-bit element indexing. It serves as pre-scale with `vectors = batch,
  width = rows` on inputs and post-scale with `vectors = batch, width = cols`
  on outputs.
- `kernels.hadamard(enc, data, vectors, n)?` applies the normalized
  Walsh-Hadamard transform in place to each contiguous FP16 row of a row-major
  `[vectors, n]` buffer, accumulating in FP32 and writing FP16. `n` must be a
  power of two from 1 to 8192, and `vectors * n` must fit 32-bit indexing. It
  uses natural/Sylvester order with no bit reversal:
  `out[j] = n^-1/2 * sum_k (-1)^popcount(j & k) in[k]`. The matrix is symmetric
  and self-inverse. Use `vectors = batch, n = rows` for input-channel rotation
  and `vectors = batch, n = cols` for output-channel rotation.
- `kernels.project(enc, matrix, packed, suh, svh, x, y, tmp_in, tmp_out)?`
  implements a single-vector EXL3 projection on one
  encoder. Shapes are 128-aligned (`rows % 128 == 0`, `cols % 128 == 0`).
  `x` and `y` are FP32 vectors (`rows` and `cols` elements); `suh` and `svh`
  are raw FP16 scale/sign vectors. `packed` contains little-endian I16 trellis
  words shaped `[rows/16, cols/16, 16*K]`, with `K = rate2 / 2` bits per weight.
  Each tile occupies `32*K` bytes. `tmp_in` and `tmp_out` are FP16 scratch vectors (`rows` and
  `cols` elements). The operation is: FP32 `x` -> FP16, multiply by FP16
  `suh`, apply normalized Hadamard blocks of **128** elements (F32 butterflies,
  FP16 rounding after the radix-16 part, after radix-8, and after multiplying
  by `1/sqrt(128)`) to produce `tmp_in`; compute `qmv(tmp_in, packed)` into
  FP16 `tmp_out`; apply the same block-128 Hadamard to `tmp_out`, multiply by
  FP16 `svh`, and widen the FP16 product to FP32 `y`. Block size is 128 for
  every dimension (for example 7680 is 60 blocks), not a full-row transform.
- `kernels.project_batch(enc, matrix, packed, suh, svh, x, y, tmp_in,
  tmp_out, batch)?` applies the same projection to a row-major FP32 batch
  `x [batch, rows]` -> `y [batch, cols]` with shared `packed`, `suh [rows]`
  and `svh [cols]`. `tmp_in` and `tmp_out` are FP16 scratch buffers sized
  `batch * rows` and `batch * cols` elements. Each row uses the same block-128
  forward transforms and shared-weight multiplication; `batch` is
  `1..=4294967295` with `batch * rows` and `batch * cols` within 32-bit element
  indexing. Batch 1 delegates to `project` (and therefore `qmv`); larger
  batches use batched block-128 kernels and `qmm`, and each row is bitwise
  identical to a separate `project` call. All buffers must be distinct and
  non-overlapping.

A typical EXL3-style projection composition on one compute encoder is:
pre-scale `X [batch, rows]` (`scale(..., batch, rows)`), rotate input channels
(`hadamard(..., batch, rows)` when `rows` is a supported power of two), run
`qmm` (or `qmv` for one vector), rotate output channels (`hadamard(..., batch,
cols)` when `cols` is a supported power of two), then post-scale `Y [batch,
cols]` (`scale(..., batch, cols)`). `scale` and `hadamard` are in-place and
all buffers must be distinct and non-overlapping. This order is a convention
of these primitives, not a claim of checkpoint parity: folding rotations into
packed weights, alternate Hadamard variants/permutations, scale dtypes and
placement, and exact rounding/reduction order in a particular loader must be
validated by the caller.

Use distinct, non-overlapping buffers. The caller ends the encoder, submits,
waits before CPU reads and closes all resources including `kernels`.
These are reusable matrix/transform primitives, not a model runtime:
checkpoint loading and model execution belong to the caller, and the caller is
responsible for matching its quantization convention to the order above.

Tests compare all 27 supported combinations to a CPU reference, including
batched `qmm` with an odd batch size, plus deterministic scale and Hadamard
cases against independent CPU references. Optional MPP tests check exact
synthetic parity for MCG K=4..7 across batches 8/16 and splits 1/2/4/8,
validation/rejection of invalid shapes, buffers and splits, and the baseline
`Kernels.new`/`project_batch` API without creating `Mpp`. The MPP tests are
conditional: they skip themselves when `Mpp.new(dev)` returns `.None`, so
`blood test exl3 --release` still passes on Metal devices without TensorOps.
MPP requires an Apple M5 family GPU and macOS 26.3 or newer. Batched projection is checked
bitwise against separate projections for batches 1, 2, 4, 7, 8, 9, 16 and 17,
and a coalesced wide `qmm` / K7 parity test checks batches 2, 3, 4, 8 and 16
bit for bit against the scalar-order kernel. Wide MPP tests check K4..K7
batches 32/64/128 against the baseline scalar path, partial batches 17/33/65
with sentinel rows beyond the batch left untouched, and validation of wide
shapes, padding buffers and split combinations. Invalid shape, buffer, batch and
indexing-overflow cases are rejected. The benchmark
compares against a scalar Metal K4 Mul1 control on synthetic data, with three
warmups and 15 interleaved samples per variant. It measures one operation; it
does not measure model throughput. See [format attribution](exl3/NOTICE.md).
