# blood-tensor

A small, safe CPU tensor library for Blood 0.0.19. It provides checked shapes,
strides and offsets, transposed and sliced layouts, FP32 matrix multiplication,
elementwise arithmetic with NumPy-style broadcasting, reshape, numerically
stable last-axis softmax, and optional FP16/BF16 conversion helpers.

The workspace contains one member, `tensor/`, whose manifest is only:

```blood
Package {
    name: "tensor"
}
```

## Requirements

Blood 0.0.19 is required. The Makefile uses `~/.blood/bin/blood` by default;
set `BLOOD=/path/to/blood` if the compiler is installed elsewhere.

There are no dependencies, capabilities, FFI or entry point, so the folder can
be copied or vendored into another workspace unchanged.

## Commands

```sh
make check      # blood check
make test       # blood test tensor --release
make test-dev   # blood test tensor
make lint       # blood lint
```

The release suite has 11 positive tests and 6 negative tests. It covers known
and generated matrix products (including the `m=1` strided/sliced/broadcast
path and `k=1` singleton-axis stride edges), views, broadcasting, rank-0 scalars, softmax stability, malformed
shapes/strides/offsets, addressable byte-size limits with zero-stride layouts,
and exhaustive 65,536-pattern FP16 and BF16 round trips.

## Reusing in another workspace

Blood requires workspace members to be real directories inside the checkout
(symlinks and outside paths are refused). Vendor or subtree the `tensor/`
folder into the consumer repository, then list it as a member and depend on it
by name:

```blood
// workspace.blood
Workspace {
    members: ["app", "tensor"]
}
```

```blood
// app/package.blood
Package {
    name: "app"
    deps: [Dep { name: "tensor" }]
}
```

```blood
namespace app

let a = tensor.from_f32([2, 2], [1.0f32, 2.0f32, 3.0f32, 4.0f32])?
let b = a.softmax()?
let c = a.matmul(a)?
```

## Public API

All items are in namespace `tensor`.

```blood
pub struct Error { pub message: str }
pub struct Tensor { ... }                       // opaque; owned FP32 storage

pub fn from_f32(shape: [u64], data: [f32]) -> Tensor fails { Error }
pub fn from_strided(shape: [u64], strides: [u64], offset: u64, data: [f32]) -> Tensor fails { Error }

pub fn Tensor.shape(t: Tensor) -> [u64]         // borrowed view of the shape
pub fn Tensor.rank(t: Tensor) -> u64
pub fn Tensor.numel(t: Tensor) -> u64
pub fn Tensor.is_contiguous(t: Tensor) -> bool
pub fn Tensor.values(t: Tensor) -> Vec<f32>     // logical row-major copy
pub fn Tensor.contiguous(t: Tensor) -> Tensor

pub fn Tensor.transpose(t: Tensor, dim0: u64, dim1: u64) -> Tensor fails { Error }
pub fn Tensor.t(t: Tensor) -> Tensor fails { Error }                  // 2-D only
pub fn Tensor.slice(t: Tensor, dim: u64, start: u64, end: u64) -> Tensor fails { Error }
pub fn Tensor.reshape(t: Tensor, shape: [u64]) -> Tensor fails { Error }

pub fn Tensor.matmul(t: Tensor, other: Tensor) -> Tensor fails { Error }

pub fn Tensor.add(t: Tensor, other: Tensor) -> Tensor fails { Error }
pub fn Tensor.sub(t: Tensor, other: Tensor) -> Tensor fails { Error }
pub fn Tensor.mul(t: Tensor, other: Tensor) -> Tensor fails { Error }
pub fn Tensor.div(t: Tensor, other: Tensor) -> Tensor fails { Error }
pub fn Tensor.add_scalar(t: Tensor, value: f32) -> Tensor
pub fn Tensor.sub_scalar(t: Tensor, value: f32) -> Tensor
pub fn Tensor.mul_scalar(t: Tensor, value: f32) -> Tensor
pub fn Tensor.div_scalar(t: Tensor, value: f32) -> Tensor
pub fn Tensor.neg(t: Tensor) -> Tensor

pub fn Tensor.softmax(t: Tensor) -> Tensor fails { Error }   // last axis

pub fn f32_to_f16(x: f32) -> u16
pub fn f16_to_f32(bits: u16) -> f32
pub fn f32_to_bf16(x: f32) -> u16
pub fn bf16_to_f32(bits: u16) -> f32
pub fn Tensor.to_f16(t: Tensor) -> Vec<u16>     // logical row-major bits
pub fn Tensor.to_bf16(t: Tensor) -> Vec<u16>
pub fn from_f16(shape: [u64], bits: [u16]) -> Tensor fails { Error }
pub fn from_bf16(shape: [u64], bits: [u16]) -> Tensor fails { Error }
```

Every fallible structural operation reports a `tensor.Error` with a
human-readable `message`. Tensor elements are always finite or IEEE values;
structural validation never depends on element contents.

### Semantics

- **Shapes and storage.** Dimensions must be positive. A shape's element count
  is checked against `u64` overflow and against the addressable `Vec<f32>`
  byte limit (`isize::MAX / 4` = 2,305,843,009,213,693,951 elements), and
  constructors check it against the data length. Shape `[]` is a rank-0 scalar
  holding one element. Strides and offsets are in elements. `from_strided`
  validates rank equality, offset and stride bounds, and overflow for every
  reachable index; zero strides repeat an element.
- **Views.** `transpose`, `slice`, and `t` return tensors with changed dims,
  strides and offset; `values()` always materializes logical row-major order.
  Expressions are also correct when a view is non-contiguous (including
  chained slices, transposed slices, and broadcast combinations). Views copy
  storage when created so ownership stays unique; they are layout-equivalent
  to views, not aliases of the receiver.
- **Slicing.** `slice(dim, start, end)` selects `[start, end)` along one axis
  and rejects empty ranges. Negative strides, steps and reversing are not
  supported.
- **Reshape.** Requires the same element count and a valid new shape. Inputs
  are read in logical order, so reshaping a transposed or sliced tensor uses
  its logical values and always returns a contiguous tensor.
- **Matmul.** Strictly 2-D: `[m, k] * [k, n] -> [m, n]`, with FP32
  accumulation and output byte size checked against the addressable limit
  before materializing. Non-contiguous operands are read in logical order. For
  `m=1`, the kernel streams both operands directly through their original
  storage and strides without `.values()` copies or transposing B; `m>1`
  materializes operands and transposes B. There is no batched, vector, or
  transposed-flag variant.
- **Broadcasting.** `add/sub/mul/div` align shapes from the trailing dimension
  and allow dimensions equal to 1 (or missing leading dimensions) to expand.
  The output is contiguous; incompatible shapes fail with `Error`. Scalar
  variants and `neg` accept any layout and return a contiguous tensor.
- **Softmax.** Subtracts the maximum of each last-axis row before
  exponentiating, sums, then divides. Any rank >= 1 is accepted; a rank-0
  scalar fails. Sums are one (within rounding) for finite inputs. NaN and
  +inf in a row produce NaN in that row; all `-inf` produces NaN.
- **FP16/BF16.** Conversion only; all tensor storage and arithmetic remain
  FP32. FP32-to-16-bit helpers round to nearest, ties to even; overflow
  becomes signed infinity and NaN becomes quiet NaN with its sign preserved.
  `f16_to_f32` widens subnormals exactly and quiets NaN while keeping payload
  bits; `bf16_to_f32` is an exact bit extension. `to_f16` and `to_bf16` return
  `u16` bits in logical row-major order; `from_f16` and `from_bf16` validate
  shape and bit count and return FP32 tensors.

## Limitations and differences from larger frameworks

- CPU-only. No GPU backend, autograd, mutation/in-place operators, or shared
  memory views. `transpose`/`slice` copy storage (O(storage size)) and
  `values()`/`reshape` materialize; there is no zero-copy aliasing.
- FP32 is the only compute dtype; FP16/BF16 are conversion helpers only.
  No FP64, integer, or boolean tensors.
- Matmul is 2-D only and uses a scalar FP32 kernel (`m=1` streams strided
  storage directly; `m>1` materializes and transposes B for contiguous dot
  products). No blocking, threading, BLAS, or fused ops.
- Every dimension must be positive; empty tensors (`[2, 0]`) and strides with
  negative values are not representable. Slicing never produces empty axes.
- Broadcasting uses standard trailing-dimension alignment only; there are no
  in-place broadcasts or arbitrary dim permutations beyond `transpose(dim0,
  dim1)`.
- Only `add`, `sub`, `mul`, `div`, scalar arithmetic, `neg`, `reshape`,
  `transpose`, `slice`, `matmul` and `softmax` are provided. There is no sum,
  exp, log, pow, comparison, mask, log-softmax, temperature, or reduction.
- Division by zero follows IEEE 754 (`inf`/`NaN`) rather than returning an
  `Error`. Softmax and other float math likewise propagate NaN/infinity.
- Element counts are checked for `u64` overflow and for the addressable
  `Vec<f32>` byte limit (`isize::MAX / 4` elements) before allocation or
  materialization; matmul checks its output against that limit before reading
  operands. Within that limit, allocation size is still limited by available
  memory. A broadcast layout with zero strides and a large logical shape is
  cheap to construct; materializing it can still exhaust memory.
- `shape()` borrows `Tensor` and returns `[u64]`; it cannot outlive its lender.
  `values()` owns a fresh `Vec<f32>`.
- `Error.message` values are stable descriptive English strings intended for
  diagnostics, not a structured error code. Callers needing machine matching
  should treat them as descriptive text.
