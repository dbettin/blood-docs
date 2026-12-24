<img src="assets/blood-kernels.png" width="100%" alt="blood-kernels — Blood → PTX → CUDA">

Write a kernel in [Blood](https://github.com/anomalyco/blood), inspect its PTX, then launch it through the NVIDIA CUDA Driver API. The driver JIT-compiles the PTX. The examples need no CUDA C++, Python or model weights.

```blood
let axpy = ptx.map_f32(ptx.Map {
    name: "saxpy"
    inputs: 2
    scalars: 1
    body: "fma.rn.f32 %y, %a0, %x0, %x1;"
})?
```

That one instruction computes `y = a*x + y`. The generator writes the parameter list, 64-bit indexing, bounds check, loads and store. See [the generators](examples/kernels/main.blood) and [the launch code](examples/run/main.blood).

## NemoChonk 95B on one DGX Spark

We reimplemented selected CUDA kernels from [MiaAI-Lab’s NemoChonk engine](https://github.com/MiaAI-Lab/NemoChonk-Nano-Mistral-5-Nano-DGX-RTX-Spark) in Blood. At eight concurrent requests, aggregate throughput went from **220.76 to 253.23 tokens/s**. The hybrid won all eight pairs at that concurrency.

| Concurrent requests | Mia stock, tok/s | Mia + Blood, tok/s | Median paired change | Wins |
|---:|---:|---:|---:|---:|
| 1 | 64.06 | 64.99 | +0.4% | 4/8 |
| 2 | 101.52 | 107.64 | +5.9% | 8/8 |
| 4 | 158.31 | 168.72 | +7.2% | 7/8 |
| 8 | 220.76 | 253.23 | **+15.6%** | 8/8 |

These are end-to-end engine measurements for greedy prose on Mistral’s Nano 95B-A7B Preview with MTP 3. They include prompt processing and exclude HTTP and tokenization. Each throughput column is a median. The change is the median of the eight paired percentages. We ran stock first and the hybrid second. Outputs varied (22/64 identical at eight streams). One-stream decoding alone was 0.7% slower.

[Method, holdout and limitations](https://github.com/atbender/blood-mistral-5-nano-nemochonk/blob/main/BENCHMARKS.md) · [Raw measurements](https://github.com/atbender/blood-mistral-5-nano-nemochonk/tree/main/evidence/release)

The [NemoChonk recipe](https://github.com/atbender/blood-mistral-5-nano-nemochonk) contains the specialized PTX and engine integration. These results belong to that specific combination. The framework was extracted from the experiment.

## Try it

Use [Blood 0.0.19](https://github.com/anomalyco/blood/releases/tag/v0.0.19) and Clang 16 or later. On an Apple silicon Mac or Linux you can emit PTX without a GPU.

```sh
make check
make emit
cat build/demo.ptx
```

On Linux with NVIDIA GB10, the CUDA driver and linkable `libcuda.so`, run `make gpu`. It checks SAXPY, in-place squaring, row sums and a partial final block against exact CPU results. With CUDA Toolkit 13 on PATH, `make assemble` checks all three PTX targets. Only GB10 has been tested on hardware.

## Use the packages in your own project

From a Blood package directory, add the generator and, for GPU execution, the driver bindings. Both commands pin the same tested revision.

```sh
blood pkg add github:atbender/blood-kernels@992f536b8bbd1ca16cb0198c0d98ef45d21affc5 --path ptx
blood pkg add github:atbender/blood-kernels@992f536b8bbd1ca16cb0198c0d98ef45d21affc5 --path cuda --allow-ffi
```

- [ptx](ptx) generates elementwise f32 kernels and row reductions. Use the warp sum and vector load helpers when writing custom PTX. The caller supplies trusted code.
- [cuda](cuda) manages primary contexts and linear device buffers, loads modules and checks argument widths before launch. Use `cuda.bind(module, name, parameter_count)` once per entry. Supply the exact parameter count from its PTX declaration. Keep each module and buffer alive until the GPU has finished. The raw interface trusts your argument layout and pointers.

Run `make sanitize` with NVIDIA Compute Sanitizer to check device memory accesses. The driver package targets little-endian 64-bit Linux and needs `cuFuncGetParamInfo`. `make check` exercises host-side validation without running a kernel.

## Credits

[Anomaly](https://github.com/anomalyco/blood) created Blood. NVIDIA provides [PTX](https://docs.nvidia.com/cuda/parallel-thread-execution/) and the [CUDA Driver API](https://docs.nvidia.com/cuda/cuda-driver-api/). [MiaAI-Lab](https://github.com/MiaAI-Lab) created the original engine and CUDA kernels used by the separate recipe. [Mistral AI](https://huggingface.co/mistralai/NemoChonk-Nano-95B-A7B-Preview) created the model. Mia credits [Ash Hart’s TensorFold](https://github.com/ashhart/TensorFold) for the multi-stream draft-depth idea.

[MIT](LICENSE) · [Blood license](licenses/Blood-MIT.txt)
