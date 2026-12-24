# sampling

A standalone, pure Blood 0.0.19 sampling package: deterministic greedy decoding and CPU token sampling with temperature, top-k, top-p, min-p, CTRL-style repetition penalty, token exclusions, caller-supplied draws, and a reproducible seeded RNG.

No dependencies, effects, FFI, network access, or external models are used.

## Layout

```text
blood-sampling/
├── workspace.blood            workspace with one member: sampling/
├── sampling/
│   ├── package.blood          Package { name: "sampling", version: "0.1.0" }
│   ├── sampling.blood         package implementation (namespace sampling)
│   ├── sampling_tests.blood   numeric, edge-case, RNG, and seeded tests
│   └── example.blood          release-build smoke entry + usage example
├── Makefile
└── .gitignore
```

The workspace member is `sampling/`; all public definitions live in namespace `sampling`.

## API

```blood
pub struct Error { pub message: str }

pub fn greedy(logits: [f32]) -> u32 fails { Error }

@derive(Copy)
pub struct Options {
    pub temperature: f32 = 1.0
    pub top_k: u32 = 0
    pub top_p: f32 = 1.0
    pub min_p: f32 = 0.0
    pub repetition_penalty: f32 = 1.0
}
pub fn Options.default() -> Options

pub fn sample_with_draw(logits: [f32], options: Options, draw: f64) -> u32 fails { Error }
pub fn sample_with_seed(logits: [f32], options: Options, seed: u64) -> u32 fails { Error }
pub fn sample_with_rng(logits: [f32], options: Options, mut rng: Rng) -> u32 fails { Error }

pub fn sample_filtered(
    logits: [f32], options: Options, recent: [u32], excluded: [u32], draw: f64,
) -> u32 fails { Error }
pub fn sample_filtered_with_seed(
    logits: [f32], options: Options, recent: [u32], excluded: [u32], seed: u64,
) -> u32 fails { Error }
pub fn sample_filtered_with_rng(
    logits: [f32], options: Options, recent: [u32], excluded: [u32], mut rng: Rng,
) -> u32 fails { Error }

@derive(Copy)
pub struct Rng { /* opaque SplitMix64 state */ }
pub fn Rng.seeded(seed: u64) -> Rng
pub fn Rng.next_u64(mut r: Rng) -> u64
pub fn Rng.next_unit(mut r: Rng) -> f64
```

`greedy` is the required public entry: it takes `[f32]` and returns the winning `u32` token index, or fails with `Error { message }`.

## Reusing in another workspace

Blood 0.0.19 workspace members must be real directories inside the consuming
checkout. Copy or vendor `sampling/` into that workspace, list it as a member,
and declare the dependency (or point to the package directory with
`Dep { name: "sampling", source: .Path { path: "..." } }`):

```blood
// workspace.blood
Workspace {
    members: ["app", "sampling"]
}
```

```blood
// app/package.blood
Package {
    name: "app"
    deps: [Dep { name: "sampling" }]
}
```

`sampling/` itself has no dependencies, capabilities, FFI, or entry point.

## Example

```blood
namespace app

pub fn choose(logits: [f32; 4]) -> u32 fails { sampling.Error } {
    let best = sampling.greedy(logits)?
    if best == 0 { return best }

    let options = sampling.Options {
        temperature: 0.8
        top_k: 3
        top_p: 0.9
        min_p: 0.05
        repetition_penalty: 1.1
    }
    let recent: [u32; 2] = [1, 1]
    let excluded: [u32; 1] = [3]
    sampling.sample_filtered_with_seed(logits, options, recent, excluded, 1729)?
}
```

For a persistent stream, create one `let rng = sampling.Rng.seeded(seed)` and pass `mut rng` to `sample_with_rng` or `sample_filtered_with_rng` on each token. Each successful call consumes exactly one unit draw; validation happens before the RNG advances, so a failed call leaves `rng` unchanged.

`sampling/example.blood` is a complete runnable entry that uses every public entry and exits `0` when all calls return valid tokens.

## Semantics

### Validation

All failures are recoverable `sampling.Error` values with a short message; none of these inputs trap:

- `logits` must be non-empty, have at most `2^32` entries (the `u32` token range), and contain only finite values. `NaN`, `+inf`, and `-inf` are rejected, including in tokens that would be excluded.
- `temperature` must be finite and `> 0` (`1.0` is neutral). Use `greedy` for zero-temperature decoding.
- `top_k == 0` disables top-k; any positive value is accepted and clamped to the candidate count.
- `top_p` must be finite and in `(0, 1]`; `1.0` disables top-p.
- `min_p` must be finite and in `[0, 1]`; `0.0` disables min-p.
- `repetition_penalty` must be finite and `> 0`; `1.0` is neutral, and values below `1.0` favor recent tokens.
- Every index in `recent` and `excluded` must be `< logits.len()`.
- `draw` is a caller-supplied uniform value in `[0, 1)`; `NaN`, infinities, negatives, and `1.0` are rejected.
- At least one token must remain after exclusions.

### Greedy

`greedy` scans the finite logits once, allocates nothing on the heap, and returns the first index holding the maximum. Exact ties (including `-0.0` versus `0.0`) go to the lowest token index.

### Sampling order and tie rules

1. **Exclusions and history.** Tokens in `excluded` are marked removed. Tokens in `recent` that are not excluded are marked for one penalty, even if listed multiple times. Exclusion wins over repetition history.
2. **Repetition penalty.** Applied once per marked token in `f64`:
   - positive logit: `x / penalty`
   - negative logit: `x * penalty`
   - zero: stays zero
3. **Deterministic ranking.** Allowed candidates are ordered by penalized score descending; exact score ties use the lower token index first. Sorting uses the total order, so unstable sort implementations still produce one deterministic ranking.
4. **Top-k.** Keep the first `min(top_k, candidate_count)` candidates; `0` keeps all.
5. **Stable weights.** With `max_score` the top candidate's penalized score and `T` the temperature, each top-k candidate gets weight `exp((score - max_score) / T)` in `f64`. The exponent is always `<= 0`, so the maximum weight is exactly `1.0` and the sum cannot overflow.
6. **Min-p and top-p.** Both filters are evaluated against that same top-k weight distribution and their survivors are intersected:
   - min-p keeps the leading prefix whose weights are `>= min_p * max_weight` (ties at the threshold are kept).
   - top-p finds the shortest ranked prefix whose cumulative weight is `>= top_p * total_weight`; it always keeps at least rank 1 and uses the deterministic rank order above at ties. `top_p == 1.0` skips the cumulative check.
7. **Inverse-CDF draw.** Trailing weights that underflowed to exact `0.0` are removed (the top candidate always remains at `1.0`). The weights are summed in rank order, `target = draw * total`, and the first rank whose cumulative weight is strictly greater than `target` wins. A rounding fallback uses the last remaining positive-weight candidate.

Temperature is applied before top-k/top-p/min-p cutoffs. Running min-p and top-p in either order therefore gives the same survivors, because min-p's threshold is relative to the maximum weight and top-p uses the top-k distribution.

### Numeric safety and allocation behavior

- Scores, penalties, temperature scaling, exponentials, sums, and cumulative probabilities use `f64`; inputs and thresholds remain `f32`.
- Max subtraction avoids `exp` overflow on shifted extreme logits. Huge gaps and tiny temperatures underflow losing weights to zero and are trimmed, never producing `NaN`.
- Penalty arithmetic in `f64` avoids overflow for products/quotients of extreme finite `f32` values.
- `greedy`: `O(n)` time, no heap allocation.
- Sampling: one `Vec<Candidate>` of at most the number of allowed tokens, reserved at exact allowed-count capacity; no copied logits array and no dense probability array. When `recent` or `excluded` is non-empty, one `Vec<u8>` flag array of `n` bytes marks exclusions/penalized tokens. Ranking is `O(n log n)`; filtering and drawing are `O(n)`.

### Deterministic RNG

`Rng` is SplitMix64 with caller-owned state:

- state update: `state += 0x9e3779b97f4a7c15` (wrapping);
- output mixing uses `0xbf58476d1ce4e5b9` and `0x94d049bb133111eb`;
- `next_u64` returns the mixed 64-bit word;
- `next_unit` returns `(next_u64() >> 11) / 2^53`, an exact 53-bit uniform value in `[0, 1)`.

Reference values for seed `0`: `0xe220a8397b1dcdaf`, `0x6e789e6aa1b965f4`, `0x06c45d188009454f`, `0xf88bb8a8724c81ec`, `0x1b39896a51a8749b`. Seed `42` starts with unit draws `0.7415648787718233` and `0.1599103928769201`.

`sample_with_seed(seed)` and `sample_filtered_with_seed(seed)` are exactly `sample_with_*` using the first `next_unit()` from `Rng.seeded(seed)`. Seeded sampling is reproducible for identical inputs on the same toolchain/platform.

## Build and test

Compiler: Blood 0.0.19. The Makefile uses `BLOOD` when set; otherwise it prefers
`blood` on `PATH` and falls back to `~/.blood/bin/blood`.

```sh
make check          # blood check
make lint           # blood lint (zero findings)
make test           # default dev tests (seeded test uses seeds 0..7) + release seed 1729
make test-release   # blood test --release (all 18 tests, 8 seeded cases)
make seed-test      # blood test --release --seed 1729 (reproducible property run)
make release        # blood build sampling.example.main --release -o build/sampling-example (alias: make build)
make all            # check, lint, test, test-release, release
make clean          # remove build/
```

`make release` performs a release (`-O3`) compile of the example entry that exercises every public entry. Run `./build/sampling-example`; exit status `0` means all calls returned valid tokens.

### Test evidence

`sampling/sampling_tests.blood` contains 18 tests:

- greedy maximum, lowest-index ties, zero-heap-allocation budget check, empty/`NaN`/both-infinities rejection;
- sampling heap budgets (at most one allocation without history/exclusions, at most two with them);
- validation of options, draws, ranges, exclusions, and error messages;
- exact inverse-CDF intervals on tied logits;
- top-k, top-p, and min-p tie/boundary behavior and combined-filter intersection;
- temperature sharpening/flattening and stable max-subtracted softmax at `f32` extremes and subnormal temperatures;
- repetition penalty for positive, negative, zero, duplicate-history, and extreme logits;
- exclusion precedence, duplicate exclusions, out-of-range indices, and all-excluded failure;
- SplitMix64 known-answer vectors, unit-draw range, seed equivalence, filtered seed/RNG wrapper equivalence, RNG non-consumption on failure, and exactly one draw consumed per success;
- a `test ... (seed: u64)` randomized invariant test (64 cases per seed) run with default seeds `0..7` and explicitly in release with seed `1729`.

## Limitations

- Only finite logits are accepted. `-inf` is not treated as an implicit mask; use the `excluded` parameter.
- Vocabulary indices are `u32`; the maximum vocabulary length is `2^32`, and out-of-range exclusion/history indices fail rather than being ignored.
- Sampling is single-threaded CPU code. There is no batched/streaming API, probability-distribution output, GPU path, top-A/typical/eta sampler, beam search, or model integration.
- Repetition history is caller-managed: the package applies the penalty only to the `recent` slice supplied for that call. It does not maintain context, sliding windows, or per-token penalties.
- Filter order is fixed as documented. `top_k`/`top_p`/`min_p` tie resolution is deterministic by token index, so equal-score tokens crossing a top-k/top-p boundary are not split fractionally.
- The RNG is a small non-cryptographic PRNG, not a source of entropy. Seed quality and the independence/uniformity of caller-provided `draw` values are the caller's responsibility.
- The integer RNG stream is portable, but sampling uses the platform's `exp` through `std.f64.exp`; a draw landing within a few ULPs of a probability boundary can differ across libm/platform versions.
