# blood-onnx

Pure-[Blood](https://github.com/anomalyco/blood) ONNX inference engine: protobuf `ModelProto` decoder (`pkg/proto`), static-slot graph compiler, and `pkg/blas`-backed tensor executor with cache-blocked AVX2/FMA `FastBlas` micro-kernels. Zero `unsafe`, zero FFI, `caps: []`.

## Supported Operators

- **Linear / Convolution:** `Conv` (1D), `MatMul` (2D & batched), `Gemm`
- **Normalization & Activations:** `LayerNormalization`, `Softmax`, `Relu`, `Sigmoid`, `Tanh`, `Erf`, `Sqrt`
- **Elementwise & Reduction:** `Add`, `Mul`, `Div`, `Pow`, `Equal`, `Cast`, `ReduceMean`, `ReduceSum`
- **Shape & Routing:** `Constant`, `ConstantOfShape`, `Shape`, `Reshape`, `Transpose`, `Slice`, `Concat`, `Split`, `Gather`, `Unsqueeze`, `Squeeze`, `Pad` (constant & reflect), top-level `If` branch lowering

## Installation

```sh
blood pkg add github:adonm/blood-onnx@v0.1.0
```

Or in `package.blood`:

```blood
deps: [
    Dep {
        name: "onnx"
        source: .Git { url: "https://github.com/adonm/blood-onnx.git", tag: "v0.1.0" }
        caps: []
    }
]
```

## Usage

```blood
let graph = onnx.compile_model_bytes(raw_onnx_bytes)?
let outs = graph.run_fast([
    ("input", onnx.Tensor.from_f32([1u64, 576u64], samples)),
])?
```

## Development

```sh
blood check --all-errors
blood lint
BLOOD_TEST_VM=1 blood test
blood test --engine native
```

## License

Apache-2.0 — see [LICENSE](LICENSE).
