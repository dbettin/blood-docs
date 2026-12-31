---
title: blas
description: Early. Vector and matrix routines, in Blood or on Accelerate and OpenBLAS. 31 public items.
---

```sh
blood pkg add blas
```

This page has the README from [pkg/blas](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/blas) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

| Package | What it does |
|---|---|
| `blas` | Early. Vector and matrix routines, in Blood or on Accelerate and OpenBLAS. |
| `blas.cblas` | Early. Vector and matrix routines, in Blood or on Accelerate and OpenBLAS. |

Pure-Blood Basic Linear Algebra Subprograms (BLAS) Level 1, 2, and 3 service contract (`blas.Blas`),
shared overflow-safe validation and scaling helpers, and a pure-Blood reference provider (`blas.Ref`)
under `namespace blas`.

- **Not cryptography:** `pkg/blas` is dense floating-point linear algebra, distinct from `pkg/bls`
  (BLS12-381 signatures).
- **Pure and portable:** `caps: []`, zero `std.Unsafe`, zero FFI, and zero dependencies beyond
  `std`.
- **Native acceleration:** For LP64 CBLAS bindings (Apple Accelerate on macOS, OpenBLAS on Linux),
  use the separate [`pkg/blas/cblas`](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/blas/cblas) package (`blas.cblas.Live`).

## Operations

All matrices use **row-major** storage (element `(i, j)` of a `rows x cols` matrix with leading
dimension `ld` lives at `i * ld + j`). All 12 operations operate on real `f32` or `f64` slices and
are fallible via `fails { blas.Error }`:

| Level | Operations | Formula |
| --- | --- | --- |
| Level 1 | `sdot`, `ddot` | `sum_{i=0}^{n-1} x[i * incx] * y[i * incy]` |
| Level 1 | `saxpy`, `daxpy` | `y := alpha * x + y` |
| Level 1 | `sscal`, `dscal` | `x := alpha * x` |
| Level 1 | `snrm2`, `dnrm2` | `sqrt(sum_{i=0}^{n-1} x[i * incx]^2)` (overflow/underflow-scaled) |
| Level 2 | `sgemv`, `dgemv` | `y := alpha * op(A) * x + beta * y` (`A` is `m x n`) |
| Level 3 | `sgemm`, `dgemm` | `C := alpha * op(A) * op(B) + beta * C` (`C` is `m x n`, inner dim `k`) |

## Contract

- **Validation (shared with `blas.cblas`):**
  - `Error.InvalidStride { inc }`: any stride `incx` or `incy` is `0` (including when `n == 0`).
  - `Error.InvalidLeadingDim { expected, actual }`: a matrix leading dimension is less than
    `max(1, cols)` where `cols` is the stored column count of that matrix (`n` for `gemv`'s `A`,
    `k`/`m` for `gemm`'s `A`, `n`/`k` for `gemm`'s `B`, and `n` for `gemm`'s `C`), including when
    `rows == 0` or `cols == 0`.
  - `Error.DimensionOverflow`: computing the required element span overflows `u64` (and in
    `blas.cblas.Live`, any dimension, stride, or leading dimension exceeding `i32.MAX`).
  - `Error.BufferTooSmall { expected, actual }`: a slice has fewer elements than required:
    - Vector: `0` when `n == 0`, else `(n - 1) * inc + 1`.
    - Matrix: `0` when `rows == 0 || cols == 0`, else `(rows - 1) * ld + cols`.
  - When `n == 0`, `m == 0`, or `k == 0`, buffers requiring `0` elements are not read or written.
  - Validation fails before mutating output slices.
- **`alpha` and `beta` semantics:**
  - In `gemv` and `gemm`, `beta == 0.0` writes literal `0.0` rather than `0.0 * c[i]`, so `NaN` or
    `±Inf` in uninitialized output entries is overwritten with `0.0`. `beta == 1.0` leaves existing
    output entries unscaled before accumulating.
  - In `gemv` and `gemm`, `alpha == 0.0` (or zero inner/contraction dimension) does not read
    `A`, `B`, or `x`, so `NaN` values in those inputs cannot poison `y` or `C`.
  - In `saxpy` and `daxpy`, `alpha == 0.0` returns without reading `x` or writing `y`.
  - In `sscal` and `dscal`, `x[i * incx] = alpha * x[i * incx]` (with `alpha == 1.0` returning
    early).
- **Euclidean norm (`snrm2`, `dnrm2`):** `blas.Ref` uses scaled sum-of-squares accumulation
  (`f64` scaled accumulation for `snrm2`, and Blue's three-bucket exact power-of-two scaling with
  Neumaier-compensated sum-of-squares accumulation and a Newton-refined square root for `dnrm2`) so very
  large magnitudes (such as `1e30` in `f32` or `1e200` in `f64`) do not spuriously overflow, `f32`
  vectors do not stall in `f32` `ssq` accumulation (they accumulate in `f64`, though extreme lengths
  hitting `f64` `ssq` precision can still round, and `snrm2` does not guarantee 0-ULP rounding near
  `f32.MAX`), small squared terms are not silently dropped when added after a larger element, and
  tiny/subnormal magnitudes (such as `1e-30` in `f32` or `1e-200` in `f64`) do not underflow to
  zero. Because each `dnrm2` bucket accumulates already-rounded `y * y` (renormalized via
  FastTwoSum, keeping the guard window valid for `n <= 2^52`), ordinary normal inputs can still
  differ by 1 ULP from the correctly-rounded norm (and subnormals can double-round). When the big
  bucket lands within a few ULPs of the overflow boundary (`DNRM2_OVF_WIN_LO..=DNRM2_OVF_WIN_HI`),
  a cold, order-independent 192-bit fixed-point re-sum (`std.u64.mul_wide` and `std.u64.add_carry`,
  stepping down in 128-bit windows if truncated tail bits could carry) compares against the exact
  squared round-to-nearest-even midpoints `(2^1024 - k * 2^970)^2` for `k = 1, 3, 5` (which can
  produce a 1-ULP non-monotonic step across `DNRM2_OVF_WIN_LO`).
  Returns `+0.0` for `n == 0` or all-zero inputs, quiet `NaN` if any element is `NaN`, and `+Inf`
  if any element is infinite and none is `NaN`.
- **Precision:** `blas.Ref` is a straightforward reference implementation accumulating in each
  operation's element type (`f32` or `f64`), except `snrm2` (which accumulates its scaled sum of
  squares in `f64`) and `dnrm2` (which accumulates three power-of-two-scaled Neumaier-compensated
  buckets with a cold exact 192-bit fixed-point overflow-boundary re-sum and zero heap allocation). Optimized
  providers such as `blas.cblas.Live` may reassociate floating-point sums and use fused
  multiply-add, so results agree within standard floating-point rounding tolerances rather than
  bit-for-bit.

## Example

```blood show
provide { blas.Ref } {
    let a: [f64; 4] = [1.0, 2.0, 3.0, 4.0]
    let b: [f64; 4] = [5.0, 6.0, 7.0, 8.0]
    let c: [f64; 4] = [0.0; 4]
    blas.Blas.dgemm(.NoTrans, .NoTrans, 2, 2, 2, 1.0, a, 2, b, 2, 0.0, mut c, 2)?
}
```

## blas.cblas

Thin native FFI bindings to LP64 CBLAS (`namespace blas.cblas`), providing `blas.cblas.Live` as a
native implementation of [`blas.Blas`](pkg-blas) (`pkg/blas`).

### Native dependency setup

`pkg/blas/cblas/package.blood` bundles zero C sources and requires no C headers at compile time:

- **macOS:** links the system `Accelerate` framework (`frameworks: ["Accelerate"]`).
- **Linux:** links `-lopenblas` (`libs: ["openblas"]`, e.g. `libopenblas-dev` on Debian/Ubuntu,
  or point `LIBRARY_PATH` at a local LP64 `libopenblas.{a,so}`).
- **Windows and other targets:** not auto-linked by `package.blood` (no `windows` `Link` entry).
  On Windows, pair `LIB` for directories outside the package (or package-relative `lib_dirs` when
  vendored inside the package) with an explicit `ffi: Ffi { windows: Link { libs: ["..."] } }`
  entry in the root manifest matching your LP64 CBLAS import or static library basename without
  `.lib` (e.g. `openblas` for `openblas.lib`, or `libopenblas` if prefixed; Windows does not
  prepend `lib`), keeping the DLL on `PATH` if shared. Pure WebAssembly without a linked CBLAS
  archive is not supported; use `blas.Ref` instead.

Type-checking and linting do not invoke the linker and work without a native BLAS library
installed. Running `blood test` links and executes against the native CBLAS library:

```sh
# Type-check and lint without a native library:
blood check pkg/blas/cblas/
blood lint pkg/blas/cblas/

# Run parity tests (macOS uses system Accelerate automatically; Linux needs libopenblas):
blood test pkg/blas/cblas/cblas_tests.blood
```

If using a non-system OpenBLAS build on Linux, pass `LIBRARY_PATH=/path/to/lib` (and
`LD_LIBRARY_PATH=/path/to/lib` for a shared library).

### Using `pkg/blas/cblas` from another package

Downstream packages must opt into native FFI explicitly on their dependency edge:
`Dep { name: "blas.cblas", allow_ffi: true }`. On macOS and Linux, a non-external root package that
wires `provide { blas.cblas.Sys, blas.cblas.Live }` directly in its root `main` (matching
`pkg.entry`) or a root `test` body needs only that `allow_ffi: true` dependency edge and no
`ffi: Ffi {}` block. Avoid adding an unnecessary `ffi: Ffi {}` block in the direct-root case,
since it grants broader root FFI authority (such as the root's own FFI, `std.os.Libc`, and
eligibility for other root-only capabilities; see `docs/blood-defaults.md`) than the
`allow_ffi: true` dependency edge alone. On Windows, a root
`ffi: Ffi { windows: Link { libs: ["..."] } }` block is still needed to name the library
when linking through `package.blood` (no `symbols` list is needed when the root declares no foreign
symbols itself); because `ffi` presence is target-independent, adding it to a cross-platform
manifest grants that broader root FFI authority on all targets, not only Windows. That direct-dep
waiver does not cover plain helpers, nested closures or tasks, `test_deps`, transitive dependencies
(which may also need a root `Grant`), non-root or external packages, secondary `main`s, or
`@export`/`@c_fn` functions. Adding an `ffi` block still does not authorize a plain helper, `fn` /
non-`@inline` scoped closure, `par_map`/`par_for` worker, or `fiber_spawn` fiber to originate
`provide { blas.cblas.Sys }` (whereas `@inline` closures and `fork`/`all`/`race` or `Tasks.fork`
bodies directly inside a root entry inherit the root's `ffi` block). Declare `needs { blas.Blas }`
on helpers and provide both `blas.cblas.Sys` and `blas.cblas.Live` at the root outside the call,
scoped closure, or `fork`/`all`/`race` (`Tasks.fork`) task (`par_map`/`par_for` worker callbacks
cannot capture `blas.Blas` because `blas.Blas` is not `shareable`; use `needs { blas.cblas.Sys }`
only to forward `Sys`, since wiring `provide { blas.cblas.Live }` in a plain helper also requires
an authorized package `ffi` block, reached via `allow_ffi: true` or a root `Grant` for non-root
packages).

```blood show
Package {
    name: "my_app"
    deps: [
        Dep { name: "blas" },
        Dep { name: "blas.cblas", allow_ffi: true },
    ]
}
```

```blood show
provide { blas.cblas.Sys, blas.cblas.Live } {
    let a: [f64; 4] = [1.0, 2.0, 3.0, 4.0]
    let b: [f64; 4] = [5.0, 6.0, 7.0, 8.0]
    let c: [f64; 4] = [0.0; 4]
    blas.Blas.dgemm(.NoTrans, .NoTrans, 2, 2, 2, 1.0, a, 2, b, 2, 0.0, mut c, 2)?
}
```

### Trust boundaries and safety notes

- **Trusted native code (`allow_ffi: true`):** CBLAS runs as native C/Fortran code in the same
  process; Blood's capability system does not sandbox foreign libraries. `pkg/blas/cblas` declares
  `caps: []`, uses zero `std.Unsafe`, and restricts `ffi.symbols` to the exact 12 `cblas_*` entry
  points. All raw operations on `Sys` are `priv fn`.
- **LP64 ABI only (NOT ILP64):** `Sys` binds the standard 32-bit `int` CBLAS ABI (`cblas_*`
  without `$ILP64` / `64_` suffixes). Do **not** link an ILP64 (64-bit `int`) BLAS library under
  the un-suffixed symbol names. `Live` caps each individual argument (`n`, `m`, `k`, `inc*`,
  `ld*`), not computed element spans, at `2_147_483_647` (`i32.MAX`) before calling CBLAS (larger
  individual arguments fail closed with `blas.Error.DimensionOverflow`), so it requires a linked
  LP64 backend with 64-bit internal offset arithmetic.
- **Shared validation, zero-dimension, and `alpha` scaling safety:** `Live` checks `i32` bounds
  first, then reuses `blas.validate_*` from `pkg/blas` so stride, leading dimension, and
  buffer-length checks cannot drift from `blas.Ref`. Before crossing FFI:
  - When `n == 0` (Level 1), `m == 0 || n == 0` (Level 2/3), or `k == 0` (Level 3), `Live` handles
    any required `beta` scaling via `blas.scale_or_zero_*` and returns without calling CBLAS, so
    empty slice pointers are never passed across FFI.
  - When `alpha == 0.0`, `saxpy`/`daxpy` return early and `sgemv`/`dgemv`/`sgemm`/`dgemm` apply
    `beta` via `blas`'s shared `blas.scale_or_zero_*` helpers (matching `blas.Ref`, avoiding
    OpenBLAS `<= 0.3.34` `USE_SMALL_MATRIX_OPT` reading `A`/`B` and poisoning outputs with `NaN`,
    and avoiding Apple Accelerate writing `-0.0` for `alpha == 0.0, beta == -0.0`).
  - In `sscal`/`dscal`, `alpha == 1.0` returns early, and `alpha == 0.0` runs
    `x[i * incx] = alpha * x[i * incx]` directly in Blood so `0.0 * NaN` and `0.0 * ±Inf` remain
    `NaN` (matching `blas.Ref` and avoiding OpenBLAS `< 0.3.28` turning them into `0.0`).
  - In `snrm2`/`dnrm2`, `Live` delegates directly to CBLAS and falls back to `blas.Ref` only on the
    cold path where CBLAS returns a non-finite value (`NaN` or `±Inf`), so repeated `±Inf`
    without `NaN` returns `+Inf`, `NaN` dominates `±Inf`, and near-`MAX` norms avoid spurious
    overflow.
- **Thread safety:** `Sys` is `shareable` under the assumption that the linked CBLAS library is a
  thread-safe build (for OpenBLAS, compiled with `USE_THREAD=1` or `USE_LOCKING=1`, as backends may
  share internal thread pools or scratch state), and Blood's borrowing rules guarantee shared
  read-only inputs and disjoint mutable outputs.

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Enums

<div class="ref-item" id="blas-Error"><a class="ref-name" href="#blas-Error">blas.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L16" target="_blank" rel="noopener" title="blas.Error on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
pub enum blas.Error { InvalidStride { inc: u64 }, InvalidLeadingDim { expected: u64, actual: u64 }, BufferTooSmall { expected: u64, actual: u64 }, DimensionOverflow }
```

Validation failure returned before any output slice is mutated.

- `InvalidStride { inc: u64 }`: A vector stride (`incx` or `incy`) was zero.
- `InvalidLeadingDim { expected: u64, actual: u64 }`: A row-major matrix leading dimension was smaller than `max(1, cols)`.
- `BufferTooSmall { expected: u64, actual: u64 }`: An input or output slice held fewer elements than required by its shape and stride.
- `DimensionOverflow`: A required element span overflowed `u64`, or an individual argument exceeded a provider's index limit (such as `i32.MAX` in `blas.cblas.Live`, which bounds individual dimensions, strides, and leading dimensions rather than computed element spans).

<div class="ref-item" id="blas-Transpose"><a class="ref-name" href="#blas-Transpose">blas.Transpose</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L7" target="_blank" rel="noopener" title="blas.Transpose on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
pub enum blas.Transpose { NoTrans, Trans }
```

Matrix transpose selector for row-major Level 2 and Level 3 operations.

- `NoTrans`: Use the matrix as stored (`rows x cols`).
- `Trans`: Use the matrix transpose (`cols x rows` mathematically, stored as `rows x cols`).


## Services

<div class="ref-item" id="blas-Blas"><a class="ref-name" href="#blas-Blas">blas.Blas</a><a class="ref-of" href="#of-blas-Blas">12 operations</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L33" target="_blank" rel="noopener" title="blas.Blas on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
pub service blas.Blas
```

Row-major real BLAS Level 1, 2, and 3 operations over `f32` and `f64` slices.

Provide `blas.Ref` for the pure-Blood reference implementation, or `blas.cblas.Live` for
native LP64 CBLAS (Apple Accelerate / OpenBLAS).

<div class="ref-members" id="of-blas-Blas">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="blas-Blas-daxpy" data-of="blas.Blas"><a class="ref-name" href="#blas-Blas-daxpy">blas.Blas.daxpy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L44" target="_blank" rel="noopener" title="blas.Blas.daxpy on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
fn blas.Blas.daxpy(n: u64, alpha: f64, x: [f64], incx: u64, mut y: [f64], incy: u64) fails { Error }
```

Computes `y := alpha * x + y` in place. When `alpha == 0.0`, `x` is not read.

<div class="ref-item" id="blas-Blas-ddot" data-of="blas.Blas"><a class="ref-name" href="#blas-Blas-ddot">blas.Blas.ddot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L39" target="_blank" rel="noopener" title="blas.Blas.ddot on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
fn blas.Blas.ddot(n: u64, x: [f64], incx: u64, y: [f64], incy: u64) -> f64 fails { Error }
```

Returns `sum_{i=0}^{n-1} x[i * incx] * y[i * incy]` (`0.0` when `n == 0`).

<div class="ref-item" id="blas-Blas-dgemm" data-of="blas.Blas"><a class="ref-name" href="#blas-Blas-dgemm">blas.Blas.dgemm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L110" target="_blank" rel="noopener" title="blas.Blas.dgemm on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
fn blas.Blas.dgemm(trans_a: Transpose, trans_b: Transpose, m: u64, n: u64, k: u64, alpha: f64, a: [f64], lda: u64, b: [f64], ldb: u64, beta: f64, mut c: [f64], ldc: u64) fails { Error }
```

Computes `c := alpha * op(a) * op(b) + beta * c` for row-major `m x n` matrix `c` with
contraction dimension `k`.

<div class="ref-item" id="blas-Blas-dgemv" data-of="blas.Blas"><a class="ref-name" href="#blas-Blas-dgemv">blas.Blas.dgemv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L74" target="_blank" rel="noopener" title="blas.Blas.dgemv on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
fn blas.Blas.dgemv(trans: Transpose, m: u64, n: u64, alpha: f64, a: [f64], lda: u64, x: [f64], incx: u64, beta: f64, mut y: [f64], incy: u64) fails { Error }
```

Computes `y := alpha * op(a) * x + beta * y` for row-major `m x n` matrix `a`.

<div class="ref-item" id="blas-Blas-dnrm2" data-of="blas.Blas"><a class="ref-name" href="#blas-Blas-dnrm2">blas.Blas.dnrm2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L54" target="_blank" rel="noopener" title="blas.Blas.dnrm2 on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
fn blas.Blas.dnrm2(n: u64, x: [f64], incx: u64) -> f64 fails { Error }
```

Returns the Euclidean norm `||x||_2` using overflow- and underflow-safe scaling.

<div class="ref-item" id="blas-Blas-dscal" data-of="blas.Blas"><a class="ref-name" href="#blas-Blas-dscal">blas.Blas.dscal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L49" target="_blank" rel="noopener" title="blas.Blas.dscal on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
fn blas.Blas.dscal(n: u64, alpha: f64, mut x: [f64], incx: u64) fails { Error }
```

Computes `x := alpha * x` in place.

<div class="ref-item" id="blas-Blas-saxpy" data-of="blas.Blas"><a class="ref-name" href="#blas-Blas-saxpy">blas.Blas.saxpy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L42" target="_blank" rel="noopener" title="blas.Blas.saxpy on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
fn blas.Blas.saxpy(n: u64, alpha: f32, x: [f32], incx: u64, mut y: [f32], incy: u64) fails { Error }
```

Computes `y := alpha * x + y` in place. When `alpha == 0.0`, `x` is not read.

<div class="ref-item" id="blas-Blas-sdot" data-of="blas.Blas"><a class="ref-name" href="#blas-Blas-sdot">blas.Blas.sdot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L37" target="_blank" rel="noopener" title="blas.Blas.sdot on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
fn blas.Blas.sdot(n: u64, x: [f32], incx: u64, y: [f32], incy: u64) -> f32 fails { Error }
```

Returns `sum_{i=0}^{n-1} x[i * incx] * y[i * incy]` (`0.0` when `n == 0`).

<div class="ref-item" id="blas-Blas-sgemm" data-of="blas.Blas"><a class="ref-name" href="#blas-Blas-sgemm">blas.Blas.sgemm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L92" target="_blank" rel="noopener" title="blas.Blas.sgemm on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
fn blas.Blas.sgemm(trans_a: Transpose, trans_b: Transpose, m: u64, n: u64, k: u64, alpha: f32, a: [f32], lda: u64, b: [f32], ldb: u64, beta: f32, mut c: [f32], ldc: u64) fails { Error }
```

Computes `c := alpha * op(a) * op(b) + beta * c` for row-major `m x n` matrix `c` with
contraction dimension `k`.

<div class="ref-item" id="blas-Blas-sgemv" data-of="blas.Blas"><a class="ref-name" href="#blas-Blas-sgemv">blas.Blas.sgemv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L59" target="_blank" rel="noopener" title="blas.Blas.sgemv on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
fn blas.Blas.sgemv(trans: Transpose, m: u64, n: u64, alpha: f32, a: [f32], lda: u64, x: [f32], incx: u64, beta: f32, mut y: [f32], incy: u64) fails { Error }
```

Computes `y := alpha * op(a) * x + beta * y` for row-major `m x n` matrix `a`.

<div class="ref-item" id="blas-Blas-snrm2" data-of="blas.Blas"><a class="ref-name" href="#blas-Blas-snrm2">blas.Blas.snrm2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L52" target="_blank" rel="noopener" title="blas.Blas.snrm2 on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
fn blas.Blas.snrm2(n: u64, x: [f32], incx: u64) -> f32 fails { Error }
```

Returns the Euclidean norm `||x||_2` using overflow- and underflow-safe scaling.

<div class="ref-item" id="blas-Blas-sscal" data-of="blas.Blas"><a class="ref-name" href="#blas-Blas-sscal">blas.Blas.sscal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L47" target="_blank" rel="noopener" title="blas.Blas.sscal on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
fn blas.Blas.sscal(n: u64, alpha: f32, mut x: [f32], incx: u64) fails { Error }
```

Computes `x := alpha * x` in place.

</div>

<div class="ref-item" id="blas-cblas-Sys"><a class="ref-name" href="#blas-cblas-Sys">blas.cblas.Sys</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/cblas/sys.blood#L18" target="_blank" rel="noopener" title="blas.cblas.Sys on GitHub">pkg/blas/cblas/sys.blood ↗</a></div>

```blood sig
pub shareable extern service blas.cblas.Sys
```

Narrow `extern service` declaring the 12 exact LP64 CBLAS symbols allowed by `package.blood`.

Wire `provide { blas.cblas.Sys, blas.cblas.Live }` at an authorized root.


## Layers

<div class="ref-item" id="blas-cblas-Live"><a class="ref-name" href="#blas-cblas-Live">blas.cblas.Live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/cblas/cblas.blood#L31" target="_blank" rel="noopener" title="blas.cblas.Live on GitHub">pkg/blas/cblas/cblas.blood ↗</a></div>

```blood sig
pub layer blas.cblas.Live: blas.Blas needs { Sys }
```

Native LP64 CBLAS provider for `blas.Blas`.

Checks that each individual dimension, stride, and leading dimension fits in signed 32-bit `int`
(`<= 2_147_483_647`, else `blas.Error.DimensionOverflow`), not computed element spans such as
`(n - 1) * inc + 1` or `(rows - 1) * ld + cols`. It therefore requires a linked LP64 backend with
64-bit internal offset arithmetic and does not guard arbitrary Netlib-style LP64 backends whose
internal loops index in 32-bit `int`. It validates strides, leading dimensions, and buffer bounds
via `blas.validate_*`, and handles zero-dimension, `alpha == 0.0`,
and `sscal`/`dscal` `alpha == 1.0` cases in Blood so empty slice pointers never cross FFI and
special-value semantics match `blas.Ref` across CBLAS backends. `snrm2` and `dnrm2` delegate to
CBLAS and fall back to `blas.Ref` on non-finite results so repeated `±Inf` returns `+Inf`,
`NaN` dominates `±Inf`, and near-`MAX` norms avoid spurious overflow.

<div class="ref-item" id="blas-Ref"><a class="ref-name" href="#blas-Ref">blas.Ref</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/ref.blood#L624" target="_blank" rel="noopener" title="blas.Ref on GitHub">pkg/blas/ref.blood ↗</a></div>

```blood sig
pub layer blas.Ref: Blas
```

Stateless pure-Blood reference provider for `Blas` (row-major, zero FFI, zero allocation).


## Functions

<div class="ref-item" id="blas-gemv_lens"><a class="ref-name" href="#blas-gemv_lens">blas.gemv_lens</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L183" target="_blank" rel="noopener" title="blas.gemv_lens on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
pub fn blas.gemv_lens(trans: Transpose, m: u64, n: u64) -> (u64, u64)
```

Returns `(len_x, len_y)` for `gemv` on a row-major `m x n` matrix under `trans`.

<div class="ref-item" id="blas-required_matrix_len"><a class="ref-name" href="#blas-required_matrix_len">blas.required_matrix_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L151" target="_blank" rel="noopener" title="blas.required_matrix_len on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
pub fn blas.required_matrix_len(rows: u64, cols: u64, ld: u64) -> u64 fails { Error }
```

Returns the minimum slice length for a row-major `rows x cols` matrix with leading dimension
`ld`. Requires `ld >= max(1, cols)` even when `rows == 0` or `cols == 0`.

<div class="ref-item" id="blas-required_vec_len"><a class="ref-name" href="#blas-required_vec_len">blas.required_vec_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L142" target="_blank" rel="noopener" title="blas.required_vec_len on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
pub fn blas.required_vec_len(n: u64, inc: u64) -> u64 fails { Error }
```

Returns the minimum slice length for an `n`-element vector with positive stride `inc`.
Rejects `inc == 0` even when `n == 0`, matching CBLAS Level 2 `xerbla` semantics (applied
uniformly to Level 1).

<div class="ref-item" id="blas-scale_or_zero_matrix_f32"><a class="ref-name" href="#blas-scale_or_zero_matrix_f32">blas.scale_or_zero_matrix_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L274" target="_blank" rel="noopener" title="blas.scale_or_zero_matrix_f32 on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
pub fn blas.scale_or_zero_matrix_f32(rows: u64, cols: u64, beta: f32, mut c: [f32], ldc: u64) fails { Error }
```

Applies `c := beta * c` to a row-major `rows x cols` matrix with BLAS `beta == 0.0` semantics
(writes literal `0.0` so `NaN`/`Inf` entries are cleared, and leaves padding columns `>= cols`
and untouched `beta == 1.0` entries unchanged).

<div class="ref-item" id="blas-scale_or_zero_matrix_f64"><a class="ref-name" href="#blas-scale_or_zero_matrix_f64">blas.scale_or_zero_matrix_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L303" target="_blank" rel="noopener" title="blas.scale_or_zero_matrix_f64 on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
pub fn blas.scale_or_zero_matrix_f64(rows: u64, cols: u64, beta: f64, mut c: [f64], ldc: u64) fails { Error }
```

Applies `c := beta * c` to a row-major `rows x cols` matrix with BLAS `beta == 0.0` semantics
(writes literal `0.0` so `NaN`/`Inf` entries are cleared, and leaves padding columns `>= cols`
and untouched `beta == 1.0` entries unchanged).

<div class="ref-item" id="blas-scale_or_zero_vec_f32"><a class="ref-name" href="#blas-scale_or_zero_vec_f32">blas.scale_or_zero_vec_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L241" target="_blank" rel="noopener" title="blas.scale_or_zero_vec_f32 on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
pub fn blas.scale_or_zero_vec_f32(n: u64, beta: f32, mut y: [f32], incy: u64) fails { Error }
```

Applies `y := beta * y` with BLAS `beta == 0.0` semantics (writes literal `0.0` so `NaN`/`Inf`
entries are cleared, and skips untouched when `beta == 1.0`).

<div class="ref-item" id="blas-scale_or_zero_vec_f64"><a class="ref-name" href="#blas-scale_or_zero_vec_f64">blas.scale_or_zero_vec_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L257" target="_blank" rel="noopener" title="blas.scale_or_zero_vec_f64 on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
pub fn blas.scale_or_zero_vec_f64(n: u64, beta: f64, mut y: [f64], incy: u64) fails { Error }
```

Applies `y := beta * y` with BLAS `beta == 0.0` semantics (writes literal `0.0` so `NaN`/`Inf`
entries are cleared, and skips untouched when `beta == 1.0`).

<div class="ref-item" id="blas-validate_binary_vec"><a class="ref-name" href="#blas-validate_binary_vec">blas.validate_binary_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L177" target="_blank" rel="noopener" title="blas.validate_binary_vec on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
pub fn blas.validate_binary_vec(n: u64, incx: u64, x_len: u64, incy: u64, y_len: u64) fails { Error }
```

Validates arguments for binary Level 1 operations (`sdot`, `ddot`, `saxpy`, `daxpy`).

<div class="ref-item" id="blas-validate_gemm"><a class="ref-name" href="#blas-validate_gemm">blas.validate_gemm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L209" target="_blank" rel="noopener" title="blas.validate_gemm on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
pub fn blas.validate_gemm(trans_a: Transpose, trans_b: Transpose, m: u64, n: u64, k: u64, lda: u64, a_len: u64, ldb: u64, b_len: u64, ldc: u64, c_len: u64) fails { Error }
```

Validates matrix arguments for `sgemm` and `dgemm`.

<div class="ref-item" id="blas-validate_gemv"><a class="ref-name" href="#blas-validate_gemv">blas.validate_gemv</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L191" target="_blank" rel="noopener" title="blas.validate_gemv on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
pub fn blas.validate_gemv(trans: Transpose, m: u64, n: u64, lda: u64, a_len: u64, incx: u64, x_len: u64, incy: u64, y_len: u64) fails { Error }
```

Validates matrix and vector arguments for `sgemv` and `dgemv`.

<div class="ref-item" id="blas-validate_matrix"><a class="ref-name" href="#blas-validate_matrix">blas.validate_matrix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L166" target="_blank" rel="noopener" title="blas.validate_matrix on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
pub fn blas.validate_matrix(rows: u64, cols: u64, ld: u64, actual: u64) fails { Error }
```

Validates leading dimension, span arithmetic, and slice length for one row-major matrix.

<div class="ref-item" id="blas-validate_unary_vec"><a class="ref-name" href="#blas-validate_unary_vec">blas.validate_unary_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L172" target="_blank" rel="noopener" title="blas.validate_unary_vec on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
pub fn blas.validate_unary_vec(n: u64, incx: u64, x_len: u64) fails { Error }
```

Validates arguments for unary Level 1 operations (`sscal`, `dscal`, `snrm2`, `dnrm2`).

<div class="ref-item" id="blas-validate_vec"><a class="ref-name" href="#blas-validate_vec">blas.validate_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood#L160" target="_blank" rel="noopener" title="blas.validate_vec on GitHub">pkg/blas/blas.blood ↗</a></div>

```blood sig
pub fn blas.validate_vec(n: u64, inc: u64, actual: u64) fails { Error }
```

Validates stride, span arithmetic, and slice length for one vector.


## Trait implementations

<p class="ref-impls"><code id="blas-Eq_for_Error">std.Eq for blas.Error</code> <code id="blas-Eq_for_Transpose">std.Eq for blas.Transpose</code> <code id="blas-Hash_for_Error">std.Hash for blas.Error</code> <code id="blas-Hash_for_Transpose">std.Hash for blas.Transpose</code> <code id="blas-Show_for_Error">std.Show for blas.Error</code> <code id="blas-Show_for_Transpose">std.Show for blas.Transpose</code></p>


## Files

| File | Items |
|---|---|
| [pkg/blas/blas.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/blas.blood) | 28 |
| [pkg/blas/cblas/cblas.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/cblas/cblas.blood) | 1 |
| [pkg/blas/cblas/sys.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/cblas/sys.blood) | 1 |
| [pkg/blas/ref.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/blas/ref.blood) | 1 |
