# tensorblood

**Early-stage native Blood deep learning framework (v0.1) with CPU-only VAE benchmarks, auditable pure vs. Accelerate backends, and low-RSS multi-tenant packing.**

> Native Blood tensors and autograd—built for auditable CPU-only VAE training and dense, low-RSS packing.

## Library layout (v0.1.0)

`tensorblood` is now a pure-default Blood library package with benchmarks as thin consumers:

- `package.blood` — root `tensorblood` manifest (`version: "0.1.0"`, pure default, zero FFI).
- `src/` — reusable kernels and API (`namespace tensorblood`):
  - `lib.blood` — public export index, `VERSION`, `ParityReport`, `check_backend_parity`.
  - `dtype.blood`, `tensor.blood` — `DType`, `Shape`, `Strides`, `Tensor`, `TensorView`, layout/fused helpers, `StreamRng`, deterministic fixtures.
  - `autograd.blood` — `GradGuard`, `no_grad` explicit gradient-mode guard.
  - `backend.blood` — `GemmBackend`, `Backend` trait, packed `f32x8` GEMM dispatch, and backend descriptors.
  - `blas.blood` — pure-Blood `blas` Level 1/2/3 service, validation/scaling helpers, `Ref` and `Simd` providers (zero FFI).
  - `nn.blood` — `Module` trait, `Layer`/`Net`, and VAE architecture builders.
  - `optim.blood` — `Optimizer`, `Sgd`, `Adam`, `TrainConfig`/`TrainReport`, and training loops.
  - `data.blood` — MNIST/CIFAR parsers, mmap `DataStream`, reusable `BatchRing`, `synthetic_images`.
  - `vae.blood` — VAE `Config`, `Model`, ELBO/backward/generation APIs.
  - `lowering/im2col.blood`, `lowering/attention.blood` — im2col/col2im conv lowering and MHA/softmax/workspace kernels.
- `backends/accelerate/` — opt-in FFI sibling package `tensorblood.accelerate` (`allow_ffi: true`): LP64 CBLAS provider (`Sys`, `Live`) and parity adapter (`check_parity`).
- `tests/` — consolidated suites: `vae_parity_tests.blood` (26 original VAE parity tests), `primitives_tests.blood` (7 primitive tests), `attention_tests.blood` (4 MHA parity tests), plus `api_tests.blood`, pure BLAS/SIMD tests, and the Accelerate parity suite.
- `examples/` — runnable pure examples: `vae_mnist.blood`, `mha_toy.blood`.
- `bench/vae/`, `bench/attn/` — benchmark drivers and frozen results (`results/benchmark-summary.{csv,json}`, `parity.json`), importing `tensorblood` (and `tensorblood.accelerate` when opted in) with no copied kernel files.

## Trust boundaries

- **`pure` Blood / portable path (default):** `tensorblood` core (`src/`) has zero FFI and no native BLAS dependency. `Backend.Pure` uses packed `std.simd.f32x8` GEMM and scalar reference kernels.
- **`CBLAS/Accelerate` opt-in path:** trusted native Apple Accelerate (macOS) or OpenBLAS (Linux) is isolated in `backends/accelerate` and opted into explicitly with `Dep { name: "tensorblood.accelerate", allow_ffi: true }` plus root wiring of `tensorblood.accelerate.Sys`/`Live`. It runs with host process privileges, is not sandboxed, and is not an audited boundary. The default pure path never loads or calls it.

## Benchmarks

- **[VAE benchmark and reproduction guide](bench/vae/BENCHMARK.md)** — Jackson-Kang MNIST VAE (`N=5` baseline), batch/thread/multi-tenant packing sweeps, CIFAR-10/CIFAR-100 Conv-VAE stress, and the native-primitives upgrade (strided views, mmap streaming `DataStream`, im2col/col2im GEMM lowering, no-grad, fused helpers).
- **[Multi-Head Self-Attention benchmark and reproduction guide](bench/attn/BENCHMARK.md)** — CPU-only Float32 causal MHA forward/backward/Adam on `B=32, H=4, DH=64, S∈{64,128,256}` plus `S=512, B=16` stress; pure vs. CBLAS vs. PyTorch eager/SDPA, parity guardrails, GEMM-only FLOPs accounting, and online-softmax comparison.

Compact machine-readable artifacts are preserved unchanged under `bench/vae/results/` and `bench/attn/results/` (`benchmark-summary.csv`, `benchmark-summary.json`, plus `parity.json` for MHA).

## Build and verify

Requires Blood `0.0.23` (tested on Apple M3, macOS arm64, CPU-only Float32). Run from this repository root:

```sh
# Core library, Accelerate adapter, and benchmark checks/lints
blood check tensorblood backends/accelerate bench/vae bench/attn
blood lint tensorblood backends/accelerate bench/vae bench/attn

# Consolidated tests at 1 and 4 workers
BLOOD_THREADS=1 blood test --engine native tests/vae_parity_tests.blood
BLOOD_THREADS=4 blood test --engine native tests/vae_parity_tests.blood
BLOOD_THREADS=1 blood test --engine native tests/primitives_tests.blood
BLOOD_THREADS=4 blood test --engine native tests/primitives_tests.blood
BLOOD_THREADS=1 blood test --engine native tests/attention_tests.blood
BLOOD_THREADS=4 blood test --engine native tests/attention_tests.blood
BLOOD_THREADS=1 blood test --engine native tests/api_tests.blood tests/blas_tests.blood tests/simd_tests.blood tests/accelerate_tests.blood
BLOOD_THREADS=4 blood test --engine native tests/api_tests.blood tests/blas_tests.blood tests/simd_tests.blood tests/accelerate_tests.blood

# Thin-LTO release builds
blood build --release --lto thin vae.main -o /tmp/vae-demo
blood build --release --lto thin attn.main -o /tmp/attn-blood
```

## Examples

```sh
blood run tensorblood.examples.vae_mnist.main
blood run tensorblood.examples.mha_toy.main
```

## Reproduce benchmark workloads

Dataset artifacts stay outside the repository under `/tmp`, as documented in the benchmark guides.

```sh
# MNIST tutorial VAE (dataset under /tmp/vae-data)
BLOOD_THREADS=4 VAE_BACKEND=pure VAE_CONFIG=tutorial VAE_MODE=train \
  DATA_DIR=/tmp/vae-data TRAIN_N=60000 BATCH=100 EPOCHS=30 LR=0.001 SEED=42 \
  EVAL_EVERY=5 EVAL_N=10000 /tmp/vae-demo

BLOOD_THREADS=4 VAE_BACKEND=cblas VAE_CONFIG=tutorial VAE_MODE=train \
  DATA_DIR=/tmp/vae-data TRAIN_N=60000 BATCH=100 EPOCHS=30 LR=0.001 SEED=42 \
  EVAL_EVERY=5 EVAL_N=10000 /tmp/vae-demo

# MHA benchmark
ATTN_BACKEND=pure ATTN_B=32 ATTN_H=4 ATTN_DH=64 ATTN_S=256 ATTN_STEPS=3 ATTN_WARMUP=1 \
  ATTN_EVAL_STEPS=2 ATTN_EVAL_WARMUP=1 BLOOD_THREADS=4 /tmp/attn-blood
```

## License

MIT; see [LICENSE](LICENSE).
