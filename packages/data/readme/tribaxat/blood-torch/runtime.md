# BloodTorch training workers

The CPU and CUDA builds expose the same long-lived training session. The host owns the dataset, job queue, controls, energy accounting and evaluation split. Each child owns one predictor and its optimizer. All code in the training and inference path is Blood. The CUDA child also loads the NVIDIA driver and cuBLAS.

Run the following commands in PowerShell after `bootstrap.ps1`.

```powershell
pwsh -NoProfile -File runtime/build.ps1
pwsh -NoProfile -File runtime/build.ps1 -Gpu
```

The outputs are `runs/bloodtorch-cpu.exe` and `runs/bloodtorch-cuda.exe`. Select an alternate directory with `-OutputDirectory`. For CUDA set `BLOODTORCH_CUDA` or pass `-Cuda` with the CUDA toolkit root. Place the cuBLAS DLLs alongside the executable or on the child process PATH. The regular byte training CLI and the standalone GPU benchmark remain separate.

## Example

Run the child in a working directory where the output names are unused. Each line on stdin is one request, each line on stdout is one reply. The literal line `quit` or EOF closes the process. Only the controlling local program should be allowed to send commands or choose filesystem paths.

```powershell
$docs = @('The red kite is over the hill. Mia picks it up and walks home. ' * 16)
@(
  (ConvertTo-Json -Compress -InputObject @{ docs=$docs; seed=42; memory=$true; merges=8 })
  '{"op":"step","rate":0.002}'
  '{"op":"save","path":"training.btr","resume":true}'
  '{"op":"step","rate":0.001}'
  '{"op":"restore","path":"training.btr"}'
  '{"op":"save","path":"trained.bt"}'
  '{"op":"score","docs":["Tom took the blue kite."]}'
  '{"op":"generate","prompt":"Mia","length":40}'
  'quit'
) | .\runs\bloodtorch-cpu.exe
```

## Session protocol

For opt-in CUDA BF16 and FP16 training, see [precision, scaling and skipped updates](../docs/precision.md). FP32 remains the default.

Use the [memory planner](../docs/memory.md) for budget fields, the read-only `plan` request and recoverable context refusals.

In v0.4.0, `size` also accepts a [validated shape](../docs/configuration.md#model-shapes) such as `"1x32"`. The opening reply adds `config` with the resolved dimensions, positions, context, vocabulary, memory and parameter count. An omitted size still selects small. For a base file the stored model determines geometry. For custom shapes or more than 8,449 IDs, request `"versioned":true` on save. See [snapshot formats and recovery](../docs/snapshots.md) for file budgets, compatibility and exact CPU continuation.

The opening object requires an array of UTF-8 strings named `docs`. For inference, pass an empty array and `base` pointing at the chosen checkpoint. For a new run, select a supported `size`, `seed`, a [BPE merge limit](../benchmarks/vocabulary/README.md) from 0 through 32,511 in v0.4.0 (767 in v0.3.1) and an optional `memory` boolean. The default batch has 16 sequences of length 128. Contexts of 256 and 512 use 8 and 4 rows to preserve 2,048 predictions. The CPU backend defaults to eight independent groups. Its fixed-order gradient reduction precedes one global norm clip and one AdamW update.

| Command | Effect |
| --- | --- |
| `stream`, `encode` | Return delivered token IDs or encode new documents with the same token table |
| `step` | Draw a batch or consume explicit start offsets or packed windows. Return step, average loss, per-row losses and predicted byte count |
| `context` | Rebuild for a different context while retaining weights and moments |
| `score`, `read` | Measure bits per original UTF-8 byte through the last partial window, or return four answer losses for each question |
| `logits` | Return the last position's raw logits for `ids`, using inference weights without the external index or adapter readouts |
| `generate`, `xray`, `ablated` | Sample, inspect the next-token distribution or score with a selected head muted |
| `save`, `restore` | Write an unused file, or restore a resumable snapshot with matching shape and tokenization |
| `index` | Attach a validated external continuation table. The frozen table participates in scoring only |
| `adapt`, `load_adapter`, `save_adapter`, `clear_adapter` | Train or manage rank-four, story recall and translation readouts separately from the base |
| `teacher`, `fit` | Fit a copy using an optional frozen teacher for rehearsal. CUDA uses a second forward-only graph |
| `projection`, `quiz` | Train and fold a rank-four final attention update, or evaluate exact synthetic completions |

Check [worker.blood](worker.blood) for field names. A rejected context change or live restore returns an error without replacing the active job. Other invalid requests and failed writes can terminate the worker. A controller must reject incomplete replies and failed exits. The protocol contains private model data and is intended for a local pipe, never a public endpoint.

## Batch geometry

For effective batches larger than the worker capacity, see [gradient accumulation](../docs/accumulation.md). For bounded shuffling, tail masks and cursor recovery, use the [PowerShell streaming host](../docs/stream.md).

Set `rows` independently of `context` in the opening request, `plan`, or `context`. The opening reply reports both rows and targets. No more than 65,536 targets fit one supported batch. Check memory first. Changing the context without specifying rows selects `max(1, floor(2048 / context))` rows. Plain rotary models accept multiples of 32 from 128 through 4,096. A 4,096-position step uses one continuous sequence by default. With `memory` enabled choose 128, 256 or 512. See [attention](../docs/attention.md) for scratch sizes and checks. A query or request at the current context retains the active row count.

```json
{"docs":["A small model."],"size":"1x32","context":128,"rows":3}
{"op":"plan","context":256,"rows":3}
{"op":"context","context":256,"rows":3}
quit
```

Each step draws one offset per row or accepts exactly that many `offsets`. Alternatively send a flat `windows` array of rows × (context + 1) token IDs, one shifted target per position. Empty or malformed packets return an error before the optimizer moves. Replies retain the `rows` array of row losses and include `targets` and `context`. The arithmetic mean covers all targets. The causal mask and rotary positions restart at each row. Score includes the final partial window, weighted by actual tokens. Generation, reading and scoring use the active context. Teacher replay and the student use the same batch geometry. Request versioned resume files for non-default rows.

The automatic sampler advances only after a successful update. On CPU, a step with `profile=true` returns `requires_cuda` and leaves the next batch unchanged. Run `./verify/profile-replay.ps1` to compare the snapshots and next loss with a control session.

At the [last resumable step](../docs/snapshots.md#limits-and-recovery)
you can still save or score. A further `step` is fatal and `begin` returns
`invalid_update`. The [boundary check](../verify/worker-boundaries.ps1)
verifies the last update, reload and refusal.

The teacher must match the student's depth, width, memory setting,
vocabulary and ordered merges. Different architectures can have the
same parameter count. The [boundary check](../verify/worker-boundaries.ps1)
exercises such a pair. Replacing a teacher takes effect at the next rehearsal, even if the CUDA
worker has already built the teacher graph. The worker uploads the new
weights into that graph. Run [batches.ps1](../verify/batches.ps1) with
and without `-Gpu` to compare a replacement with a fresh graph and an
unchanged teacher.

With a moving average, `read`, `xray` and `ablated` use the averaged model. Ablation mutes the selected head on a private copy. A `projection` request fits and exports the folded update on the live training weights, even when an ordinary model save would export the average. Neither operation changes the next training step. Run `./verify/inspection.ps1` to check both paths.

In Blood use `TrainingState.advance_at` or `GpuTrainer.open_batch` for explicit rows and context. The original methods retain their defaults. Run `./verify/batches.ps1` and repeat with `-Gpu` to check reconfiguration, rejected packets, teacher updates and exact CPU replay. See the [variable-batch GPU checks](../benchmarks/batches/README.md).

## Inference on CUDA

Use [cached prefill and decode](../docs/decode.md) or add `"cuda":true` to eligible score and greedy generation requests. Check the returned backend for selection. The default host path transfers only weights for inference.

A refused live restore preserves the current prefix. An accepted restore
or teacher replacement invalidates it. Run [decode.ps1](../verify/decode.ps1)
to compare the next token and logits with an uninterrupted session.

## Files and recovery

- BT01 retains the original 257-token inference layout. BT02 adds a memory flag, merge count and ordered merge pairs before the weights. Neither format stores input documents.
- BTR1 adds the optimizer step, batch RNG position and both moment arrays. BTR2 also stores a moving average for evaluation. Supply the same dataset when resuming. External samplers and training policies must restore their own state.
- BTP1 is the frozen CPU interchange for converted GPT-2 weights with absolute positions. It uses the first 128 positions, transposed projection matrices and a byte-first vocabulary. The supported head width is divisible by eight. It cannot be used for full-backbone updates.
- BTA1 stores a vocabulary-restricted translation readout. Ordinary rank-four factors are stored separately in JSON. Both can contribute to scoring together. When both are loaded, `save_adapter` writes the translation readout and `clear_adapter` clears both. Keep each adapter and the external index separately from a base export.

Floating-point atomic reductions on CUDA can give slightly different trajectories. Exact CPU continuation requires the same worker count, batch selection and optimizer settings.

## In-process CUDA API

For a direct Blood dependency, run the following from the BloodTorch root with the same toolkit configuration.

```powershell
pwsh -NoProfile -File gpu/library.ps1 -Run
```

This builds a standalone [consumer example](../examples/one-step/cuda.blood.txt). The generated workspace under `runs/cuda-sdk` contains a `lib` package without either CLI, a consumer manifest granting the CUDA FFI and a cuBLAS import library. Use the generated folder as a workspace member. Apps should initialize CUDA explicitly and call `GpuTrainer.open`, `update`, `download`, `restore` and `close` on the same thread. On a normal cross-entropy step, pass `false` as the distillation flag. A distillation step requires a populated target buffer. Keep the model weights and optimizer together whenever training continues. The example verifies a real 2,048-target update, downloads the weights and moments, and checks the next update both before and after restoration.

## Worker benchmark

From the repository root, build both workers as shown above and run the following in PowerShell 7.4 or later. Omit `-Gpu` for CPU-only trials.

```powershell
./verify/workers.ps1 -Gpu | Export-Csv runs/workers.csv
```

| Device | Median time for 25 updates | Median targets/s | Held-out bits/byte |
| --- | ---: | ---: | ---: |
| Ryzen 7 5700X, one group | 3,165.903 ms | 16,172 | 3.110 |
| Ryzen 7 5700X, four groups | 1,324.797 ms | 38,647 | 3.110 |
| Ryzen 7 5700X, eight groups | 790.613 ms | 64,760 | 3.110 |
| RTX 3090 | 24.206 ms | 2,115,169 | 3.110 |

The [12 recorded trials](../benchmarks/rtx3090/workers-v0.3.0.csv) used the [Windows test machine](../docs/configuration.md#machine-and-software) with driver 621.14, Blood 0.0.25 and FP32. Each of three rounds rotated the execution order. The [script](../verify/workers.ps1) starts a fresh small byte model for each trial, uses seed 42, context 128, batch 16 and AdamW at 0.002. Five warmup updates precede one 25-update timing window. Each window contains 51,200 prediction targets and includes one JSON request and reply per update. Setup, evaluation and file I/O are outside the timer.

The input repeats one synthetic sentence 64 times. Evaluation scores a different sentence using the same vocabulary. The CSV records both UTF-8 input hashes, each timing window, final training loss and held-out score. This checks short-run throughput and consistency on a narrow example. There is no PyTorch baseline for this worker test. The [earlier standalone comparison](../GPU.md) uses a different timing protocol.
