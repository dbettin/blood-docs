# BloodTorch

Train a GPT on your CPU or an NVIDIA GPU in [Blood](https://github.com/anomalyco/blood). Start with the command-line trainer, send batches to a persistent worker, or build your own model with tensors, automatic differentiation and optimizers. **Training runs without Python or PyTorch.**

[Quick start](#quick-start) · [Examples](#examples) · [Benchmarks](#benchmarks) · [Documentation](docs/README.md) · [Changelog](CHANGELOG.md)

## Quick start

On **Windows x64**, install Git, PowerShell 7 and Visual Studio 2022 Build Tools with the C++ desktop workload and a Windows SDK. The bootstrap verifies and unpacks Blood 0.0.25 and LLVM under `.tools`. It leaves your system PATH alone.

```powershell
git clone https://github.com/tribaxat/blood-torch.git
cd blood-torch
pwsh -NoProfile -File bootstrap.ps1
pwsh -NoProfile -File build.ps1
.\bloodtorch.exe train small 5 smoke.bt 42
.\bloodtorch.exe score smoke.bt
```

This trains a 116,544-parameter GPT on generated stories, saves the weights, then reloads them in a separate process. Expect `validation=4.1427197` or a value close to it. Use a fresh filename for each run.

<details>
<summary>Use an NVIDIA GPU</summary>

Install CUDA 13 with cuBLAS. The tested target is one RTX 3090 (sm_86). Check the [toolkit layout](GPU.md#gpu-setup) and run the CPU comparison before training.

```powershell
$env:BLOODTORCH_CUDA = $env:CUDA_PATH
pwsh -NoProfile -File gpu/build.ps1
pwsh -NoProfile -File gpu/run.ps1 check small
pwsh -NoProfile -File gpu/run.ps1 train small 1000 stories.bt 42
.\bloodtorch.exe score stories.bt
```

The CPU scorer reads either backend's checkpoint. CUDA reductions can round differently across runs. See [precision](docs/precision.md) and [memory planning](docs/memory.md).

</details>

## Examples

| I want to… | Start here |
| --- | --- |
| Train on my own text and resume later | [JSON-lines worker](runtime/README.md) · [Streaming](docs/stream.md) · [Snapshots](docs/snapshots.md) |
| Use BloodTorch in a Blood package | [Install with the Scheduler grant](docs/library.md#install-from-github) · [One update](examples/one-step/main.blood) |
| Build a model from layers | [Classifier](docs/classifier.md) · [GPT](docs/composable-gpt.md) · [Custom layer](docs/extending.md) |
| Choose a backend or model size | [Supported operations](docs/compatibility.md) · [CUDA tensors](docs/cuda-tensors.md) · [Model shapes](docs/configuration.md#model-shapes) |

The dedicated GPT trainer can split a CPU batch across eight task groups. It merges gradients in a fixed order. To reproduce the next CPU update exactly, keep the data, worker count and optimizer settings the same. The composed GPT uses a single CPU thread.

## Benchmarks

![Four-layer GPT on a Ryzen 7 5700X. BloodTorch dropped from 94.28 ms per step to 54.77 and 52.97 ms. Eager PyTorch took 40.47, 38.35 and 38.73 ms respectively.](docs/cpu-training.svg)

**Four-layer CPU training fell from 94.28 ms per step in v0.5.0 to 52.97–54.77 ms.** On the same workload eager PyTorch still took less time. BloodTorch was faster on short sequences and tied on the intermediate case under the [comparison rules](docs/pytorch-comparison.md).

These are local measurements from 28–29 December 2026 on a Ryzen 7 5700X and one RTX 3090. The [latest pair](benchmarks/pytorch-comparison-91-101/README.md) used Blood 0.0.25 and PyTorch 2.16.0+cu132 at clean commit `d5e579f`. Both runs passed 1,968 checks and agreed on all 152 verdicts.

### CPU training against eager PyTorch

Median milliseconds per complete update, lower is better. The two numbers in each current column follow [run 1](benchmarks/pytorch-comparison-91-101/run-1/report.md) and [run 2](benchmarks/pytorch-comparison-91-101/run-2/report.md). BloodTorch uses up to eight groups and PyTorch uses eight threads.

| Layers × width | Rows × tokens | BloodTorch v0.5.0 | BloodTorch now | PyTorch now | Result |
| --- | --- | ---: | ---: | ---: | --- |
| 2 × 64 | 16 × 32 | 8.49 | 5.11 / 4.62 | 8.09 / 7.89 | **Faster** |
| 2 × 64 | 16 × 128 | 32.10 | 19.01 / 19.26 | 18.61 / 18.69 | Equal |
| 2 × 64 | 4 × 512 | 68.34 | 40.47 / 40.90 | 24.63 / 24.75 | Slower |
| 4 × 128 | 8 × 128 | 94.28 | 54.77 / 52.97 | 38.35 / 38.73 | Slower |

The four-layer update beat **compiled** PyTorch in both runs (59.90 / 59.47 ms). The first run's ranges overlapped. Each step includes forward, loss, backward, clipping and AdamW. It excludes process startup, worker messages and evaluation.

<details>
<summary>What made the four-layer step faster?</summary>

The last task group to finish spent about 35 ms computing dense-layer gradients in a 74 ms update. The new code reuses a 4 × 16 matrix tile for input and weight gradients without changing the order of each sum. It keeps Blood in charge of parallel work.

| Controlled test | Before | After | Change |
| --- | ---: | ---: | ---: |
| Two builds of the same code | 76.77 ms | 74.53 ms | 2.91% variation |
| Original vs tiled gradients | 77.01 ms | 55.90 ms | 27.4% less time |
| Reversed launch order | 77.99 ms | 54.57 ms | 30.0% less time |

The next CPU loss and full resume snapshot matched byte for byte. A separate oneMKL experiment changed 31,136 weights after the first update. It failed the exact-state check before timing. [Profile, controls and replay](benchmarks/pytorch-comparison-91-101/cpu/README.md)

</details>

### How the results changed

The same 96 comparisons appear in all six reports. Each row compares BloodTorch with the PyTorch build measured alongside it. Equal requires overlapping sample ranges and a median ratio between 0.95 and 1.05 inclusive.

<details>
<summary>Compare wins, ties and losses across all six runs</summary>

![Of 96 shared comparisons, BloodTorch went from 2 faster, 3 equal and 91 slower than PyTorch in v0.5.0 to 11 faster, 3 equal and 82 slower in each v0.6.0 run.](docs/benchmark-history.svg)

</details>

| Measurement | Faster | Equal | Slower |
| --- | ---: | ---: | ---: |
| [v0.5.0](benchmarks/pytorch-comparison-v0.5.0/report.md) | 2 | 3 | 91 |
| [CPU operators, #85–86](benchmarks/pytorch-comparison-85-86/report.md) | 3 | 2 | 91 |
| [#87–90, first run](benchmarks/pytorch-comparison-87-90/run-1/report.md) | 9 | 0 | 87 |
| [#87–90, second run](benchmarks/pytorch-comparison-87-90/run-2/report.md) | 9 | 2 | 85 |
| [Current, first run](benchmarks/pytorch-comparison-91-101/run-1/report.md) | 11 | 3 | 82 |
| [Current, second run](benchmarks/pytorch-comparison-91-101/run-2/report.md) | 11 | 3 | 82 |

Since v0.5.0, six losses became wins, three losses became ties, and three ties became wins. The other 84 verdicts stayed the same. A faster BloodTorch implementation can still lose ground if PyTorch improves more.

<details>
<summary>Where the gap narrowed, stayed similar or widened</summary>

Across the [96 shared rows](benchmarks/pytorch-comparison-91-101/before-after.csv), the BloodTorch / PyTorch median time ratio fell by more than 5% on **82**, stayed within 5% on **7**, and rose by more than 5% on **2** in both current runs. The other **5** crossed categories between runs. This describes movement in the ratio, separately from the official verdicts.

| Operation | Setting | v0.5.0 | Current 1 / 2 |
| --- | --- | ---: | ---: |
| Large CUDA forward vs library | RTX 3090 | 4.19× | 0.90× / 0.89× |
| Large CUDA backward vs library | RTX 3090 | 6.22× | 1.70× / 1.60× |
| Large plain matrix product | One thread each | 7.12× | 3.06× / 3.06× |
| Four-layer dedicated GPT vs eager | Defaults | 2.33× | 1.43× / 1.37× |
| Small row-broadcast addition | Defaults | 17.60× | 29.68× / 30.60× |
| Small column-broadcast multiply | Defaults | 18.58× | 32.95× / 24.30× |

Both widening gaps had a round-spread warning in one current run. For example, the small row addition itself went from 238 µs to 206 / 209 µs while PyTorch went from 13.6 µs to 6.9 / 6.8 µs. At defaults the ordinary Blood tensor operator uses one thread and PyTorch can use eight.

</details>

The suite added **56 rows** in #87–90. In each current run all 24 parallel CPU variants were slower than PyTorch. Of 32 variants writing into a caller's output, one was faster, one equal and 30 slower. Only BloodTorch allocated that output before the timer. Across all 152 rows the count is **12 faster, 4 equal, 136 slower**.

### Every comparison

Each cell gives **BloodTorch time ÷ PyTorch time**. Below 1 favors BloodTorch. **F** means faster, **E** equal and **S** slower. A dagger (†) flags a round spread above 1.6× on either side. There were 18 flagged rows in the first current run and 14 in the second. Earlier protocols did not apply that test. The [first #87–90 run](benchmarks/pytorch-comparison-87-90/README.md) had GPU noise.

The columns follow the six reports above. A and B are separate runs. The [full CSV](benchmarks/pytorch-comparison-91-101/before-after.csv) includes the raw medians for both sides. Each median uses 15 sample windows over three rounds, with two warmups per round.

CPU matrices are 128 × 256 by 256 × 128 (small) or 512 × 1,024 by 1,024 × 512 (large). Addition, multiplication and sums use 256 × 1,024 or 4,096 × 2,048 inputs. The ordinary BloodTorch CPU operators and composed GPT stay single-threaded even when PyTorch uses its default threads.

<details>
<summary>CPU GPT · dedicated trainer · 16 rows</summary>

Model is layers × width, then rows × tokens. The next two columns identify the CPU setting and PyTorch execution mode.

| Model · batch | CPU | Torch | v0.5 | 85–86 | 87–90 A | 87–90 B | Now A | Now B |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2×64 · 16×128 | 1 | compiled | S 1.817 | S 1.809 | S 1.795 | S 1.800 | S 1.321 | S 1.315 |
| 2×64 · 16×128 | 1 | eager | S 3.810 | S 3.769 | S 3.766 | S 3.805 | S 2.774 | S 2.751 |
| 2×64 · 16×128 | Default | compiled | S 1.102 | S 1.076 | **F 0.802** | **F 0.845** | **F 0.650** | **F 0.654** |
| 2×64 · 16×128 | Default | eager | S 1.726 | S 1.679 | S 1.243 | S 1.315 | E 1.022 | E 1.030 |
| 2×64 · 16×32 | 1 | compiled | S 1.770 | S 1.803 | S 1.805 | S 1.801 | S 1.278 | S 1.281 |
| 2×64 · 16×32 | 1 | eager | S 3.063 | S 3.098 | S 3.121 | S 3.118 | S 2.210 | S 2.207 |
| 2×64 · 16×32 | Default | compiled | E 0.982 | E 0.970 | **F 0.717** | **F 0.750** | **F 0.592** | **F 0.538** |
| 2×64 · 16×32 | Default | eager | E 0.977 | E 0.995 | **F 0.782** | **F 0.823** | **F 0.632** | **F 0.586** |
| 2×64 · 4×512 | 1 | compiled | S 1.865 | S 1.885 | S 1.857 | S 1.867 | S 1.492 | S 1.493 |
| 2×64 · 4×512 | 1 | eager | S 3.216 | S 3.222 | S 3.200 | S 3.215 | S 2.577 | S 2.574 |
| 2×64 · 4×512 | Default | compiled | S 1.714 | S 1.784 | S 1.270 | S 1.289 | E 1.014 | E 1.037 |
| 2×64 · 4×512 | Default | eager | S 2.744 | S 2.854 | S 2.033 | S 2.073 | S 1.643 | S 1.653 |
| 4×128 · 8×128 | 1 | compiled | S 2.509 | S 2.467 | S 2.464 | S 2.479 | S 1.702 | S 1.690 |
| 4×128 · 8×128 | 1 | eager | S 4.824 | S 4.722 | S 4.756 | S 4.777 | S 3.279 | S 3.225 |
| 4×128 · 8×128 | Default | compiled | S 1.570 | S 1.572 | S 1.275 | S 1.261 | **F 0.914** | **F 0.891** |
| 4×128 · 8×128 | Default | eager | S 2.330 | S 2.371 | S 2.009 | S 2.012 | S 1.428 | S 1.368 |

</details>

<details>
<summary>CPU GPT · composed model · 16 rows</summary>

Model is layers × width, then rows × tokens. The next two columns identify the CPU setting and PyTorch execution mode.

| Model · batch | CPU | Torch | v0.5 | 85–86 | 87–90 A | 87–90 B | Now A | Now B |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2×64 · 16×128 | 1 | compiled | S 2.539 | S 2.420 | S 1.753 | S 1.736 | S 1.246 | S 1.246 |
| 2×64 · 16×128 | 1 | eager | S 5.323 | S 5.040 | S 3.679 | S 3.669 | S 2.617 | S 2.607 |
| 2×64 · 16×128 | Default | compiled | S 6.451 | S 6.293 | S 4.386 | S 4.340 | S 3.080 | S 3.077 |
| 2×64 · 16×128 | Default | eager | S 10.101 | S 9.814 | S 6.794 | S 6.754 | S 4.844 | S 4.849 |
| 2×64 · 16×32 | 1 | compiled | S 2.375 | S 2.231 | S 1.778 | S 1.778 | S 1.225 | S 1.228 |
| 2×64 · 16×32 | 1 | eager | S 4.111 | S 3.833 | S 3.073 | S 3.077 | S 2.119 | S 2.117 |
| 2×64 · 16×32 | Default | compiled | S 4.540 | S 4.228 | S 3.267 | S 3.217 | S 2.192 | S 2.241 |
| 2×64 · 16×32 | Default | eager | S 4.519 | S 4.337 | S 3.564 | S 3.528 | S 2.338 | S 2.442 |
| 2×64 · 4×512 | 1 | compiled | S 3.042 | S 2.871 | S 1.757 | S 1.764 | S 1.375 | S 1.383 |
| 2×64 · 4×512 | 1 | eager | S 5.246 | S 4.909 | S 3.028 | S 3.038 | S 2.375 | S 2.385 |
| 2×64 · 4×512 | Default | compiled | S 7.495 | S 7.027 | S 4.300 | S 4.273 | S 3.403 | S 3.459 |
| 2×64 · 4×512 | Default | eager | S 12.002 | S 11.240 | S 6.882 | S 6.874 | S 5.514 | S 5.516 |
| 4×128 · 8×128 | 1 | compiled | S 3.120 | S 2.832 | S 2.247 | S 2.273 | S 1.491 | S 1.485 |
| 4×128 · 8×128 | 1 | eager | S 5.998 | S 5.422 | S 4.336 | S 4.381 | S 2.873 | S 2.833 |
| 4×128 · 8×128 | Default | compiled | S 8.332 | S 7.604 | S 6.026 | S 5.982 | S 3.951 | S 3.982 |
| 4×128 · 8×128 | Default | eager | S 12.359 | S 11.468 | S 9.491 | S 9.544 | S 6.171 | S 6.113 |

</details>

<details>
<summary>CUDA · resident operations and linear model · 16 rows</summary>

Small is 64 × 128 × 128 and large is 512 × 1,024 × 512 (batch, inputs, outputs). Forward includes upload. Backward includes gradient readback.

| Operation | Size | Torch | v0.5 | 85–86 | 87–90 A | 87–90 B | Now A | Now B |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| add bias | large | library | S 1.446 | S 1.551 | S 2.447 | E 0.968 | S 1.079 | S 1.146 |
| backward | large | compiled | S 6.042 | S 6.144 | S 1.783 | S 1.574 | S 1.685 | S 1.765 |
| backward | large | library | S 6.215 | S 6.312 | S 1.689 | S 1.563 | S 1.700 | S 1.603 |
| forward | large | compiled | S 4.009 | S 3.786 | S 1.156 | S 1.347 | E 0.964 | E 0.963 |
| forward | large | library | S 4.193 | S 3.978 | S 1.076 | S 1.434 | **F 0.897** | **F 0.894** |
| matmul | large | library | S 1.359 | S 1.354 | S 1.118 | S 1.117 | S 1.127† | S 1.114 |
| mul | large | library | S 1.405 | S 1.633 | S 1.154 | E 1.047 | S 1.117 | S 1.120 |
| sum axis 0 | large | library | S 1.877 | S 2.027 | S 1.456 | S 1.685 | S 1.525 | S 1.740 |
| add bias | small | library | S 1.699 | S 1.701 | S 1.348 | S 1.429 | S 1.360 | S 1.374 |
| backward | small | compiled | S 1.362 | S 1.402 | **F 0.489** | **F 0.520** | **F 0.498** | **F 0.508†** |
| backward | small | library | S 1.272 | S 1.292 | **F 0.381** | **F 0.395** | **F 0.391** | **F 0.408†** |
| forward | small | compiled | **F 0.734** | **F 0.722** | **F 0.447** | **F 0.600** | **F 0.601** | **F 0.602** |
| forward | small | library | **F 0.802** | **F 0.786** | **F 0.438** | **F 0.633** | **F 0.599** | **F 0.651** |
| matmul | small | library | E 1.016 | S 1.079 | **F 0.769** | **F 0.782** | **F 0.698** | **F 0.811†** |
| mul | small | library | S 1.803 | S 1.930 | S 1.360 | S 1.353 | S 1.351† | S 1.282 |
| sum axis 0 | small | library | S 1.568 | S 1.672 | S 1.288 | S 1.314 | S 1.239 | S 1.314 |

</details>

<details>
<summary>CPU · matrix products · 16 rows</summary>

N means stored in the multiplication layout and T means a transposed view. The two letters describe the left and right operands.

| Layout | Size | CPU | v0.5 | 85–86 | 87–90 A | 87–90 B | Now A | Now B |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| NN | Large | 1 | S 7.123 | S 5.606 | S 5.554 | S 5.537 | S 3.064 | S 3.060 |
| NN | Large | Default | S 22.664 | S 17.463 | S 17.819 | S 27.328 | S 9.629 | S 9.834† |
| NN | Small | 1 | S 6.907 | S 5.236 | S 5.252 | S 5.446 | S 2.764 | S 2.789 |
| NN | Small | Default | S 16.228 | S 12.494 | S 13.864 | S 18.693 | S 9.092 | S 9.633 |
| NT | Large | 1 | S 7.683 | S 7.513 | S 7.708 | S 7.640 | S 3.689 | S 3.653 |
| NT | Large | Default | S 24.230 | S 22.615 | S 25.086 | S 33.670 | S 11.875† | S 17.722 |
| NT | Small | 1 | S 6.779 | S 6.797 | S 6.850 | S 6.512 | S 3.462 | S 3.524 |
| NT | Small | Default | S 16.144 | S 13.866 | S 15.333 | S 23.489 | S 7.718† | S 9.335 |
| TN | Large | 1 | S 6.830 | S 5.363 | S 5.429 | S 5.411 | S 2.927 | S 2.916 |
| TN | Large | Default | S 22.923 | S 17.809 | S 18.713 | S 18.588 | S 9.958 | S 10.372 |
| TN | Small | 1 | S 6.347 | S 4.938 | S 4.974 | S 5.113 | S 2.537 | S 2.550 |
| TN | Small | Default | S 14.289 | S 10.782 | S 12.412 | S 12.535 | S 5.208 | S 5.879 |
| TT | Large | 1 | S 98.412 | S 5.780 | S 5.797 | S 5.762 | S 3.250 | S 3.252 |
| TT | Large | Default | S 326.632 | S 18.592 | S 20.248 | S 26.860 | S 10.844 | S 10.820 |
| TT | Small | 1 | S 57.067 | S 5.601 | S 5.731 | S 5.734 | S 3.298 | S 3.289 |
| TT | Small | Default | S 117.154 | S 11.104 | S 13.089 | S 17.238 | S 7.882 | S 7.621 |

</details>

<details>
<summary>CPU · sums and elementwise operations, one thread · 16 rows</summary>

Rows and columns refer to the broadcast operand. Axis 0 sums down rows and axis 1 sums across columns.

| Operation | Size | v0.5 | 85–86 | 87–90 A | 87–90 B | Now A | Now B |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| add column | Large | S 3.769 | S 3.771 | S 3.668 | S 3.735 | S 3.666 | S 3.648 |
| add column | Small | S 10.537 | S 9.359 | S 9.374 | S 9.564 | S 9.550 | S 9.474 |
| add dense | Large | S 2.923 | S 2.865 | S 2.704 | S 2.794 | S 2.759 | S 2.721 |
| add dense | Small | S 8.481 | S 6.991 | S 7.120 | S 7.365 | S 7.383 | S 7.241 |
| add row | Large | S 3.597 | S 3.618 | S 3.606 | S 3.699 | S 3.734 | S 3.640 |
| add row | Small | S 10.194 | S 9.689 | S 8.994 | S 9.136 | S 9.082 | S 8.684 |
| mul column | Large | S 3.806 | S 3.707 | S 3.756 | S 3.865 | S 3.779 | S 3.664 |
| mul column | Small | S 9.949 | S 9.414 | S 9.267 | S 9.483 | S 9.567 | S 9.187 |
| mul dense | Large | S 2.895 | S 2.852 | S 2.815 | S 2.757 | S 2.818 | S 2.818 |
| mul dense | Small | S 8.136 | S 6.809 | S 7.481 | S 7.455 | S 7.570 | S 7.218 |
| mul row | Large | S 3.813 | S 3.661 | S 3.721 | S 3.753 | S 3.746 | S 3.695 |
| mul row | Small | S 10.985 | S 9.105 | S 9.636 | S 9.103 | S 9.413 | S 9.607 |
| sum axis 0 | Large | S 2.442 | **F 0.640** | **F 0.686** | **F 0.765** | **F 0.745** | **F 0.733** |
| sum axis 0 | Small | S 5.945 | S 1.366 | S 1.133 | S 1.110 | S 1.455 | S 1.180 |
| sum axis 1 | Large | S 4.969 | S 1.296 | S 1.320 | S 1.345 | S 1.338 | S 1.323 |
| sum axis 1 | Small | S 5.090 | S 1.321 | S 1.329 | S 1.319 | S 1.329 | S 1.323 |

</details>

<details>
<summary>CPU · sums and elementwise operations, defaults · 16 rows</summary>

Rows and columns refer to the broadcast operand. Axis 0 sums down rows and axis 1 sums across columns.

| Operation | Size | v0.5 | 85–86 | 87–90 A | 87–90 B | Now A | Now B |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| add column | Large | S 4.160 | S 4.177 | S 3.907 | S 3.864 | S 3.851 | S 3.910 |
| add column | Small | S 19.708 | S 22.430 | S 24.143 | S 17.560 | S 18.416 | S 18.037† |
| add dense | Large | S 2.731 | S 2.760 | S 2.529 | S 2.633 | S 2.566 | S 2.505 |
| add dense | Small | S 16.351 | S 12.065 | S 17.590 | S 16.992 | S 15.317 | S 17.416† |
| add row | Large | S 4.288 | S 4.112 | S 3.939 | S 3.802 | S 3.979 | S 4.083 |
| add row | Small | S 17.595 | S 16.102 | S 17.929 | S 19.475 | S 29.677† | S 30.598 |
| mul column | Large | S 4.188 | S 4.125 | S 3.978 | S 3.938 | S 4.097 | S 4.062 |
| mul column | Small | S 18.580 | S 17.501 | S 22.692 | S 19.345 | S 32.951 | S 24.302† |
| mul dense | Large | S 2.724 | S 2.981 | S 2.644 | S 2.611 | S 2.648 | S 2.616 |
| mul dense | Small | S 16.320 | S 13.527 | S 17.394 | S 16.705 | S 16.710† | S 14.992 |
| mul row | Large | S 4.382 | S 4.162 | S 4.104 | S 3.904 | S 4.151 | S 3.760 |
| mul row | Small | S 19.534 | S 18.066 | S 22.075 | S 23.121 | S 17.144† | S 23.288 |
| sum axis 0 | Large | S 12.574 | S 3.381 | S 5.791 | S 6.285 | S 5.054 | S 4.769 |
| sum axis 0 | Small | S 13.941 | S 2.480 | S 4.254 | S 3.866 | S 3.271† | S 3.562 |
| sum axis 1 | Large | S 24.400 | S 5.372 | S 9.239 | S 8.967 | S 8.566 | S 9.477 |
| sum axis 1 | Small | S 13.914 | S 3.617 | S 4.263 | S 4.456 | S 4.424 | S 4.585 |

</details>

<details>
<summary>CPU · eight-worker operators · 24 rows</summary>

BloodTorch requests eight workers. Work below a threshold can stay on one thread. PyTorch uses its defaults.

| Operation | Size | 87–90 A | 87–90 B | Now A | Now B |
| --- | --- | ---: | ---: | ---: | ---: |
| add column | Large | S 3.808 | S 3.786 | S 3.484 | S 3.520 |
| add column | Small | S 25.079 | S 18.340 | S 19.207 | S 18.809† |
| add dense | Large | S 2.595 | S 2.697 | S 2.387 | S 2.362 |
| add dense | Small | S 17.756 | S 17.093 | S 15.340 | S 17.473† |
| add row | Large | S 3.812 | S 3.657 | S 3.543 | S 3.606 |
| add row | Small | S 18.203 | S 19.763 | S 30.190† | S 30.621 |
| matmul nn | Large | S 4.871 | S 7.429 | S 2.175 | S 2.150† |
| matmul nn | Small | S 3.400 | S 4.662 | S 2.859 | S 3.768 |
| matmul nt | Large | S 5.320 | S 8.447 | S 3.188† | S 5.110 |
| matmul nt | Small | S 3.209 | S 5.206 | S 2.086† | S 2.877 |
| matmul tn | Large | S 5.635 | S 4.633 | S 2.414 | S 2.582 |
| matmul tn | Small | S 3.129 | S 3.159 | S 1.676 | S 1.916 |
| matmul tt | Large | S 15.464 | S 18.824 | S 3.289 | S 3.563 |
| matmul tt | Small | S 9.977 | S 12.817 | S 4.248 | S 4.277 |
| mul column | Large | S 3.886 | S 3.869 | S 3.682 | S 3.649 |
| mul column | Small | S 23.374 | S 20.136 | S 34.333 | S 25.368† |
| mul dense | Large | S 2.694 | S 2.673 | S 2.477 | S 2.471 |
| mul dense | Small | S 17.450 | S 17.023 | S 16.742† | S 15.238 |
| mul row | Large | S 3.966 | S 3.770 | S 3.685 | S 3.301 |
| mul row | Small | S 22.240 | S 23.345 | S 17.594† | S 23.794 |
| sum axis 0 | Large | S 1.327 | S 1.262 | S 1.057 | S 1.148 |
| sum axis 0 | Small | S 2.022 | S 1.731 | S 1.569† | S 1.770 |
| sum axis 1 | Large | S 2.166 | S 1.885 | S 1.850 | S 1.946 |
| sum axis 1 | Small | S 1.781 | S 1.818 | S 1.913 | S 2.042 |

</details>

<details>
<summary>CPU · caller-allocated outputs, one thread · 16 rows</summary>

BloodTorch reuses an existing output. PyTorch allocates inside each timed call.

| Operation | Size | 87–90 A | 87–90 B | Now A | Now B |
| --- | --- | ---: | ---: | ---: | ---: |
| add column | Large | S 1.189 | S 1.229 | S 1.190 | S 1.213 |
| add column | Small | S 1.403 | S 1.410 | S 1.428 | S 1.461 |
| add dense | Large | S 1.080 | S 1.101 | S 1.107 | S 1.093 |
| add dense | Small | S 1.435 | S 1.373 | S 1.378 | S 1.385 |
| add row | Large | S 1.233 | S 1.255 | S 1.272 | S 1.241 |
| add row | Small | S 1.579 | S 1.554 | S 1.500 | S 1.483 |
| mul column | Large | S 1.210 | S 1.284 | S 1.229 | S 1.231 |
| mul column | Small | S 1.464 | S 1.408 | S 1.422 | S 1.440 |
| mul dense | Large | S 1.131 | S 1.110 | S 1.135 | S 1.124 |
| mul dense | Small | S 1.400 | S 1.407 | S 1.454 | S 1.398 |
| mul row | Large | S 1.263 | S 1.281 | S 1.264 | S 1.261 |
| mul row | Small | S 1.658 | S 1.592 | S 1.628 | S 1.682 |
| sum axis 0 | Large | **F 0.766** | **F 0.691** | **F 0.738** | **F 0.787** |
| sum axis 0 | Small | S 1.255 | S 1.246 | S 1.120 | S 1.317 |
| sum axis 1 | Large | S 1.321 | S 1.345 | S 1.325 | S 1.310 |
| sum axis 1 | Small | S 1.322 | S 1.318 | S 1.323 | S 1.315 |

</details>

<details>
<summary>CPU · caller-allocated outputs, defaults · 16 rows</summary>

BloodTorch reuses an existing output. PyTorch allocates inside each timed call.

| Operation | Size | 87–90 A | 87–90 B | Now A | Now B |
| --- | --- | ---: | ---: | ---: | ---: |
| add column | Large | S 1.305 | S 1.274 | S 1.300 | S 1.298 |
| add column | Small | S 3.722 | S 2.643 | S 2.850 | S 2.769† |
| add dense | Large | E 1.023 | S 1.064 | E 1.031 | E 1.013 |
| add dense | Small | S 3.281 | S 3.234 | S 2.852 | S 3.269† |
| add row | Large | S 1.349 | S 1.324 | S 1.386 | S 1.388 |
| add row | Small | S 3.214 | S 3.468 | S 5.126† | S 5.162 |
| mul column | Large | S 1.325 | S 1.337 | S 1.392 | S 1.389 |
| mul column | Small | S 3.563 | S 2.964 | S 5.285 | S 3.715† |
| mul dense | Large | S 1.070 | S 1.057 | S 1.069 | S 1.066 |
| mul dense | Small | S 3.347 | S 3.183 | S 3.072† | S 2.897 |
| mul row | Large | S 1.412 | S 1.349 | S 1.448 | S 1.320 |
| mul row | Small | S 3.935 | S 4.096 | S 3.051† | S 4.007 |
| sum axis 0 | Large | S 6.022 | S 5.755 | S 5.082 | S 5.402 |
| sum axis 0 | Small | S 4.665 | S 4.343 | S 3.373† | S 4.005 |
| sum axis 1 | Large | S 12.020 | S 10.210 | S 9.489 | S 12.162 |
| sum axis 1 | Small | S 4.246 | S 4.453 | S 4.410 | S 4.592 |

</details>

### Earlier training benchmarks

The first releases measured complete CUDA training programs and workers. Their timing boundaries and datasets differ from the operator suite. A result without a PyTorch reference is shown separately.

<details>
<summary>v0.2.0 · Standalone GPT training against Python and LibTorch</summary>

The [first benchmark](GPU.md) ran identical FP32 weights and batches on an RTX 3090, with 2,048 training targets per update. Median milliseconds per update are shown below. Each graph implementation replays captured CUDA work.

![Historical v0.2.0 CUDA Graphs comparison on an RTX 3090. BloodTorch had the lowest median step time at all three sizes. On small it took 0.811 ms versus 1.097 ms for PyTorch and 1.078 ms for LibTorch.](docs/gpu-training.svg)

| GPT | BloodTorch | PyTorch eager | PyTorch graph | LibTorch eager | LibTorch graph |
| --- | ---: | ---: | ---: | ---: | ---: |
| Small | **0.811** | 8.608 | 1.097 | 8.089 | 1.078 |
| Medium | **2.529** | 16.655 | 2.983 | 17.524 | 3.031 |
| Large | **6.072** | 25.079 | 6.290 | 23.625 | 6.503 |

BloodTorch processed 35%, 18% and 4% more targets per second than Python with CUDA Graphs and fused AdamW. The medium model's held-out loss was worse after 525 updates.

| Held-out nats per token | BloodTorch | LibTorch eager | LibTorch graph |
| --- | ---: | ---: | ---: |
| Small | 0.3457 | 0.3499 | 0.3499 |
| Medium | 0.3940 | 0.3888 | 0.3737 |
| Large | 0.3428 | 0.3558 | 0.3558 |

The Python runs logged minibatch loss only. [Native windows](benchmarks/rtx3090/windows.csv) · [Python trials](benchmarks/rtx3090/python.csv) · [Validation medians](benchmarks/rtx3090/summary.csv) · [CPU parity](benchmarks/parity.log)

In separate generated-story runs, validation loss after 1,000 steps reached [0.2893 on CPU](benchmarks/stories-42.log) and [0.2903 on CUDA](benchmarks/gpu-stories-42.log). The [second CPU seed](benchmarks/stories-73.log) ran 100 steps and reached 1.4844. The training batches in the chart come from the CUDA run.

![Small GPT training loss over 1,000 CUDA updates](docs/training.svg)

</details>

<details>
<summary>v0.3.0 and v0.3.1 · Worker throughput and replay</summary>

The small byte worker processes one JSON request and reply per update. These are median targets per second over 25 updates after five warmups. No PyTorch run used this protocol.

| Device | [v0.3.0](benchmarks/rtx3090/workers-v0.3.0.csv) | [v0.3.1](benchmarks/v0.3.1/README.md) |
| --- | ---: | ---: |
| CPU, one group | 16,172 | 16,484 |
| CPU, four groups | 38,647 | 39,146 |
| CPU, eight groups | 64,760 | 65,207 |
| RTX 3090 | 2,115,169 | 2,175,714 |

All configurations reached about 3.110 held-out bits per byte. The [v0.3.1 reference](benchmarks/v0.3.1/README.md) also measured the standalone CUDA trainer at 0.788, 2.482 and 5.968 ms per update on small, medium and large. The record identifies the dirty checkout and unchanged training sources.

</details>

<details>
<summary>v0.4.0 study · Time to the same held-out score</summary>

How long did it take to reach four bits per byte? The [matched study](benchmarks/matched/README.md) used three seeds, identical starting weights and a validation check every four updates on an RTX 3090. Training throughput covers steps 9–32. Time to the target includes scoring and graph capture after the initial score.

| Model | Backend | Training targets/s | To target, ms | Final bits/byte |
| --- | --- | ---: | ---: | ---: |
| Small | BloodTorch worker | 1,844,650 | **43.5** | 2.6692 |
| Small | PyTorch graph | 1,575,698 | 212.0 | 2.6692 |
| Small | PyTorch eager | 272,954 | 243.9 | 2.6692 |
| 8 × 320 | BloodTorch worker | 98,247 | 1,182.2 | 3.4477 |
| 8 × 320 | PyTorch graph | 84,003 | **379.6** | 3.4367 |
| 8 × 320 | PyTorch eager | 20,895 | 664.7 | 3.4367 |

The larger worker trained faster but reached the target later. It copied weights to the CPU for evaluation while PyTorch scored on the GPU. All 18 trials reached the target, including a slow small-model graph run retained in the [trial data](benchmarks/matched/trials.csv).

</details>

<details>
<summary>Scaling, memory, precision and other BloodTorch measurements</summary>

These studies compare configurations within BloodTorch. Each report records its revision, hardware, limits and raw measurements.

| Study | Recorded result |
| --- | --- |
| [Model memory](benchmarks/memory/README.md) | Small CPU estimate 37.43 MB, measured working set 36.45 MB. Small CUDA graph arena 58.56 MB. |
| [Variable batches](benchmarks/batches/README.md) | The 1 × 32 model at one row of 128 had a maximum CPU/CUDA gradient difference of 2.38 × 10⁻⁷. |
| [Accumulation](benchmarks/accumulation/README.md) | The 16-row enabled path processed 63,462 targets/s on CPU and 1,682,174 on CUDA. |
| [Attention](benchmarks/attention/README.md) | At 4,096 positions tiling reduced sampled GPU growth from 204 to 84 MiB and cut throughput by 52%. |
| [Precision](benchmarks/precision/README.md) | FP32 reached 2.30M targets/s. BF16 and FP16 each reached 1.63M on the same model. |
| [Streaming](benchmarks/stream/README.md) | Resident → streamed rates were 77,840 → 70,901 on CPU and 273,334 → 193,745 on CUDA, at 5.91486 bits/byte. |
| [Vocabulary](benchmarks/vocabulary/README.md) | CPU and CUDA recorded 4.709327 bits/byte with 32,768 entries on a 32-target holdout. |
| [Cached decoding](benchmarks/decode/README.md) | Cold → warm time to first token was 11.00 → 1.27 ms. Decode speed rose from 2,570 to 2,909 tokens/s. |
| [9.95M pilot](benchmarks/pilot/README.md) | Two 32-update runs reached 77,201 and 78,215 targets/s, ending at 1.0874 and 1.0897 bits/byte. |
| [Size ladder](benchmarks/ladder/README.md) | The largest trial trained 123,253,600 parameters for 32 updates at 14,423 targets/s and ended at 3.5119 bits/byte. |
| [Checkpoint compatibility](benchmarks/v040-checkpoints/README.md) | The v0.4.0 recheck covered 30 comparisons. [Latest recheck](benchmarks/pytorch-comparison-91-101/verification.txt) |
| [CPU operators](benchmarks/operators/README.md) | The small product with a transposed right operand took 331 µs against 3,759 µs for a scalar Blood loop. |
| [CUDA tensors](benchmarks/cuda-tensors/README.md) | The original large backward took 3.75 ms on CUDA vs 30.46 ms on the CPU tape. The small backward was slower on CUDA. |
| [Composed GPT](benchmarks/composable-gpt/README.md) · [After fusion](benchmarks/composable-gpt-88/README.md) | Composed / dedicated update time went from 1.40–1.60× to 0.65–0.72× on those single-thread fixtures. |
| [Matrix layouts](benchmarks/matmul-91/README.md) | The large plain product went from 22.84 to 10.73 ms on one thread and 7.97 to 2.06 ms on eight workers. |
| [Output allocation](benchmarks/elementwise-92/README.md) | Large parallel addition fell from 8.366 to 7.559 ms. Small addition rose from 0.219 to 0.228 ms. |
| [Trainer rebuilds](benchmarks/specialized-95/README.md) | The apparent 20–26% default-thread gain in the earlier comparison did not repeat. |
| [CUDA reduction](benchmarks/cuda-loss-98/README.md) | The large resident scalar sum fell from 193.71 to 63.98 µs before later numerical safeguards. |
| [GPT allocations](benchmarks/gpt-allocations-99/README.md) | At context 128, a warm update requested 86.17 MB instead of 97.37 MB. |
| [Parallel thresholds](benchmarks/thresholds-100/README.md) | The measured dispatch cutoffs were 262,144 multiply-adds and 65,536 reduction inputs. Arithmetic had no consistent crossover. |

</details>

### Reproduce the results

The [protocol](docs/pytorch-comparison.md#version-3) specifies the inputs, tolerances, thread settings and load checks. Run the driver by itself on the recorded revision. After it finishes, run the reporter separately. [Raw data and commands](benchmarks/pytorch-comparison-91-101/README.md) · [Correctness checks](docs/test-coverage.md)

## Getting help

Blood is pre-alpha. Use the pinned compiler and check the [supported combinations](docs/compatibility.md) before starting a long run. For a bug report, include your command, hardware, expected result and actual output in a [GitHub issue](https://github.com/tribaxat/blood-torch/issues). See [Contributing](CONTRIBUTING.md) to run the checks locally.

[MIT license](LICENSE) · Maintained by [tribaxat](https://github.com/tribaxat)
