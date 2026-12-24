# blood-quant

Reusable pure-CPU grouped low-bit quantization for Blood 0.0.19. The workspace
contains one dependency-free library package, `quant`.

This package has its own small, explicit codec layout. It does **not** parse
GGUF files, does **not** implement GGUF tensor types, and is **not** bit
compatible with EXL3 or any other checkpoint format. Metadata parsing and GPU
kernels remain the responsibility of their respective packages. The only
"format" here is the in-memory `Packed` layout documented below.

## Layout

```
workspace.blood          Workspace { members: ["quant"] }
quant/package.blood      Package manifest and test batch
quant/quant.blood        Codec implementation
quant/quant_tests.blood  Accuracy, layout, tail and error tests
Makefile                 check / lint / test / release-test / clean
```

`make test` and `make release-test` use `$(HOME)/.blood/bin/blood` by default
(override with `BLOOD=...`).

## Public API

```blood
namespace demo

pub fn roundtrip(values: [f32]) -> Vec<f32> fails { quant.Error } {
    let params = quant.Params.new(2, 3, 2, 4, .Affine)?
    let packed = quant.encode(params, values)?
    quant.dequantize(packed)
}
```

- `quant.Params.new(rows, cols, group_size, bits, scheme) -> Params fails { Error }`
  validates positive dimensions, `bits` in `2..=8` (4-bit and 8-bit are the
  primary modes), and all derived counts against `u64` overflow. `scheme` is
  `.Symmetric` or `.Affine`.
- `Params.elements()`, `.groups_per_row()`, `.groups()`, `.group_bytes()`, and
  `.data_bytes()` expose the validated geometry.
- `quant.encode(params: Params, values: [f32]) -> Packed fails { Error }`
  encodes a row-major `[rows, cols]` matrix. The input length must match
  `rows * cols` and every value must be finite. Derived scales, biases and
  packed bytes are deterministic. Groups with zero range or all zeros get a
  zero scale.
- `quant.dequantize(p: Packed) -> Vec<f32> fails { Error }` reconstructs the
  full matrix after validating the layout and finite scales/biases.
- `quant.row_dot(p: Packed, row: u64, x: [f32]) -> f32 fails { Error }`
  computes one row dot product directly from packed codes without
  materializing the row.
- `quant.matvec(p: Packed, x: [f32]) -> Vec<f32> fails { Error }` computes
  `y = W * x` directly from packed groups with `f64` accumulation and no dense
  weight allocation. `x` must have length `cols`, and inputs and outputs must
  be finite.
- `quant.Error { pub message: str }` carries a human-readable message.

`Packed` exposes `params`, `scales: Vec<f32>`, `biases: Vec<f32>`, and
`data: Vec<u8>`. Operations revalidate these fields, so a manually corrupted
record is rejected rather than indexed out of bounds.

## Grouping and binary layout

The matrix is row-major `[rows, cols]`. Each row is split into
`groups_per_row = ceil(cols / group_size)` contiguous groups; the final group
of a row may be shorter than `group_size` (an odd tail). Group ids are
`row * groups_per_row + group`.

For every group, the code storage has a fixed stride:

```
group_bytes = ceil(group_size * bits / 8)
data.len()   = rows * groups_per_row * group_bytes
scales.len() = biases.len() = rows * groups_per_row
```

A group's bytes start at `gid * group_bytes`. Within a group, codes are packed
in an LSB-first little-endian bitstream: element `i` starts at bit
`i * bits`, the low bits of code 0 occupy the low bits of the first byte, and
codes may straddle byte boundaries for widths that are not a factor of eight.
For 4 bits the first code is the low nibble and the second code is the high
nibble of each byte (`byte = code0 | (code1 << 4)`). For 8 bits each code is one
byte. Because the stride is fixed, unused tail slots and padding bits retain
zero; tests assert this for odd tails and all supported widths.

Each group also stores one `f32` scale and one `f32` bias. There is no file
container, endian conversion, magic header, or metadata schema; persist these
arrays only under a caller-defined convention.

### Symmetric

For `bits` (`b`), let `qmax = 2^b - 1`, `center = 2^(b-1)`, and
`sym_max = 2^(b-1) - 1` (so 4-bit uses codes 1..15 around center 8, and 8-bit
uses codes 1..255 around center 128). For each group:

```
scale = max_abs(group) / sym_max        (0 if max_abs == 0)
bias  = 0
code  = clamp(round(x / scale), -sym_max, sym_max) + center   (scale != 0)
code  = center                                                (scale == 0)
```

Stored codes are unsigned `0..qmax`; the maximum-magnitude code on the negative
side maps to `center - sym_max`. Dequantization is
`value = (code - center) * scale`, so zero is exact and `bias` is always 0.

### Affine

For each group:

```
min   = min(group)
max   = max(group)
scale = (max - min) / qmax             (0 if max == min)
bias  = min
code  = clamp(round((x - bias) / scale), 0, qmax)   (scale != 0)
code  = 0                                           (scale == 0)
```

Dequantization is `value = code * scale + bias`. A constant group uses
`scale = 0`, `code = 0`, and `bias = constant`. Rounding uses
`std.f32.round` followed by clamping. Inputs and derived values must be finite;
an affine group whose `max - min` overflows `f32` is rejected.

## Errors and validation

- Parameters: zero rows/cols/group_size, widths outside `2..=8`, and overflow
  of element, group, group-bit, or total-byte counts are rejected.
- Encoding: wrong input length, NaN, positive/negative infinity, and
  non-finite derived scales/biases are rejected.
- Packed records: mismatched scale/bias/data lengths, non-finite scales or
  biases, and non-zero symmetric biases are rejected before decoding or dot
  products.
- Dequantization and matvec: non-finite decoded values or results are rejected.
  Matvec additionally checks input length, finite `x`, and row bounds.

## Tests

`quant/quant_tests.blood` contains independent tests:

- exact byte-layout checks for 4-bit symmetric and 8-bit affine packing,
  including nibble order, fixed group stride, a shorter tail group, padding
  bits, scales, and biases;
- independent per-element decoding and matvec reference calculations (a local
  bit reader separate from the library) across both schemes, 4-bit and 8-bit,
  non-aligned rows/columns and odd tails, plus error-bound checks against the
  original values;
- round-trips for the additional widths 2, 3, 5, 6 and 7;
- zero/constant groups and all finite/shape/overflow/layout error paths.

Run `make all` to typecheck, lint, and run debug and release tests.
