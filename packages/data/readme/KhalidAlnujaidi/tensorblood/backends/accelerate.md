# `backends/accelerate` — opt-in CBLAS/Accelerate adapter

Package `tensorblood.accelerate` is the only FFI boundary in tensorblood v0.1. It binds the 12
real `f32`/`f64` Level 1/2/3 LP64 CBLAS symbols to Apple `Accelerate` on macOS and `openblas` on
Linux, and implements the pure-Blood `blas.Blas` service as `Live` (`needs { Sys }`).

- **Trust boundary:** linking this package executes trusted native code with host process
  privileges; it is not sandboxed and not an audited boundary. The root `tensorblood` package and
  its `src/` tree have no FFI dependency and never load this package.
- **Opt-in wiring:** consumers add `Dep { name: "tensorblood.accelerate", allow_ffi: true }` and
  provide `{ tensorblood.accelerate.Sys, tensorblood.accelerate.Live }` at the root (main/test).
- **Parity helper:** `tensorblood.accelerate.check_parity` runs the shared
  `tensorblood.check_backend_parity` oracle (pure packed `f32x8` GEMM vs. this native provider).
