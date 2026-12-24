# speculative

A standalone, pure Blood 0.0.19 package with generic speculative-decoding primitives:

- bounded prefix/suffix **prompt lookup** drafting;
- **greedy verification** with an explicit token and cache rollback contract;
- stochastic **speculative accept/reject** with caller-supplied deterministic draws and a normalized residual distribution.

The package has no dependencies, effects, FFI, network access, tokenizer, or model-specific assumptions. Tokens are plain `u32` ids, target predictions are plain `u32` ids or finite `[f32]` logits, and probability weights are plain `[f64]` vectors.

## Layout

```text
blood-speculative/
├── workspace.blood                 Workspace { members: ["speculative"] }
├── speculative/
│   ├── package.blood               Package { name: "speculative", version: "0.1.0" }
│   ├── speculative.blood           library implementation (namespace speculative)
│   ├── speculative_tests.blood     19 tests, including 3 seeded property tests
│   └── example.blood               release-build smoke entry + usage example
├── Makefile
├── .gitignore
└── README.md
```

The workspace member is `speculative/`; all public definitions live in namespace `speculative`.

## Public API

```blood
namespace speculative

pub struct Error { pub message: str }

// ---- Bounded prompt lookup drafting ----

@derive(Copy)
pub struct LookupOptions {
    pub max_draft: u64 = 8       // max draft tokens returned; 0 disables drafting
    pub max_match: u64 = 8       // maximum suffix length tried
    pub min_match: u64 = 1       // minimum suffix length tried
    pub max_lookback: u64 = 1024 // maximum lookback distance from suffix start
}
pub fn LookupOptions.default() -> LookupOptions

pub fn prompt_lookup(ids: [u32], options: LookupOptions) -> Vec<u32> fails { Error }

// ---- Greedy verification and cache contract ----

@derive(Copy, Eq)
pub enum Correction {
    None,
    Fallback { token: u32 },
    Bonus { token: u32 },
}

@derive(Copy)
pub struct VerifyOptions {
    pub eos: Option<u32> = .None
    pub budget: u64 = 0xffff_ffff_ffff_ffff
}
pub fn VerifyOptions.default() -> VerifyOptions

pub struct GreedyResult {
    pub matched: u64
    pub accepted: u64
    pub rollback: u64
    pub emitted: Vec<u32>
    pub correction: Correction
    pub cache_len: u64
    pub eos: bool
    pub budget_exhausted: bool
    pub stopped: bool
}

pub fn greedy_token(logits: [f32]) -> u32 fails { Error }
pub fn verify_greedy(
    base_len: u64, draft: [u32], target: [u32], options: VerifyOptions,
) -> GreedyResult fails { Error }
pub fn verify_greedy_logits(
    base_len: u64, draft: [u32], target_logits: [f32], vocab_size: u64, options: VerifyOptions,
) -> GreedyResult fails { Error }

// ---- Stochastic speculative accept/reject ----

@derive(Copy)
pub struct SpecResult {
    pub token: u32
    pub accepted: bool
    pub residual_mass: f64
}

pub fn residual_distribution(target: [f64], draft: [f64]) -> Vec<f64> fails { Error }
pub fn speculate_step(
    target: [f64], draft: [f64], draft_token: u32, accept_draw: f64, residual_draw: f64,
) -> SpecResult fails { Error }
```

All failures are recoverable `speculative.Error` values with short stable messages; malformed inputs do not trap.

## 1. Bounded prompt lookup drafting

`prompt_lookup(ids, options)` drafts tokens for the current suffix of `ids` by copying a continuation that already exists in `ids`. Both the suffix and the searched prefix are bounded.

### Algorithm

Let `n = ids.len()`.

1. Validate options: `max_match >= 1`, `min_match >= 1`, `min_match <= max_match`, and `max_lookback >= 1`. Validation runs even when `max_draft == 0`.
2. If `max_draft == 0`, `n < 2`, or `min(max_match, n / 2) < min_match`, return an empty `Vec`. The `n / 2` term guarantees a suffix can also fit entirely before itself.
3. Try suffix lengths `L` from `min(max_match, n / 2)` down to `min_match` (longest first). For each `L`:
   - `suffix_start = n - L`; the current suffix is `ids[suffix_start .. n]`.
   - Candidate occurrence starts `j` must satisfy `j + L <= suffix_start` (the occurrence is entirely inside the prefix before the current suffix) and `j >= max(0, suffix_start - max_lookback)`.
   - Search all starts in that closed range and keep the **largest** matching `j`, so the most recent occurrence wins.
   - If a match exists, return up to `max_draft` tokens from `ids[j + L ..]`: specifically `min(n - (j + L), max_draft)` tokens. Never look for a shorter suffix after finding a match at this length.
4. If no suffix length has a match, return an empty `Vec`.

Consequences:

- The returned draft is always an existing contiguous slice of `ids`, never extends past `ids.len()`, and has length at most `max_draft`.
- The current suffix itself can be part of the copied slice when an earlier occurrence is followed by repeated context. For example, in `[5,6,5,6,5,6]` with `max_match = 2`, suffix `[5,6]` matches at index 2 and drafts `[5,6]` as the next tokens.
- `max_match` bounds the longest suffix tried, `min_match` is the shortest suffix allowed, `max_lookback` bounds how far back an occurrence start may lie from `suffix_start`, and `max_draft` bounds the copied continuation.
- Time is `O(max_match * max_lookback * max_match)` in the worst case (bounded by the options and the input); allocation is at most one `Vec` of at most `min(max_draft, n)` elements. No match allocates nothing.

Example:

```blood
let prompt: [u32; 11] = [1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5]
let options = speculative.LookupOptions {
    max_draft: 4, max_match: 4, min_match: 2, max_lookback: 64,
}
let draft = speculative.prompt_lookup(prompt, options)?
// draft == [6, 1, 2, 3], copied from after the earlier [2,3,4,5] match
```

## 2. Greedy verification and the token/cache contract

`verify_greedy(base_len, draft, target, options)` verifies a draft against target greedy tokens.

### Inputs

- `base_len`: number of committed tokens already in the prefix/cache before this step.
- `draft`: `d` proposed tokens.
- `target`: exactly `d + 1` target greedy tokens. `target[i]` (for `i < d`) is the target model's greedy token after the prefix plus `draft[0..i]`; `target[d]` is the bonus token after the full draft.
- `options.eos`: optional token id that ends generation (`.None` disables EOS handling).
- `options.budget`: maximum number of new tokens this step may emit (`0` emits nothing; default `u64.MAX` is effectively unbounded).

`verify_greedy` fails if `target.len() != draft.len() + 1` or if `base_len > u64.MAX - (draft.len() + 1)` (so `cache_len` cannot overflow). `base_len == 0` is valid.

### Matching, fallback and bonus

1. `matched` is the length of the longest prefix of `draft` equal to `target[0..matched]`, from `0` to `d`. Comparison stops at the first mismatch. `matched` is a pure match count, independent of EOS and budget.
2. The candidate stream is:
   - if `matched < d`: `draft[0..matched]` followed by the **fallback** token `target[matched]` (length `matched + 1`);
   - if `matched == d`: all of `draft` followed by the **bonus** token `target[d]` (length `d + 1`).
3. Emission walks that candidate stream in order, limited to `options.budget` tokens, and stops **inclusively** at the first token equal to the configured EOS token. Tokens after EOS are never emitted; tokens beyond the budget are never emitted.
4. `accepted = min(emitted.len(), matched)` is the number of draft tokens actually committed. `emitted[0..accepted]` equals `draft[0..accepted]`.
5. `correction` describes the emitted token after the accepted draft prefix, if one was emitted:
   - `Correction.Fallback { token }` when `matched < d` and the fallback token was emitted;
   - `Correction.Bonus { token }` when `matched == d` and the bonus token was emitted;
   - `Correction.None` when EOS or budget stopped before any correction/bonus token was emitted.
6. `emitted.len()` is either `accepted` (no correction emitted) or `accepted + 1` (one fallback/bonus emitted).
7. `rollback = d - accepted` is the number of draft tokens to discard.
8. `eos` is true iff an emitted token equals the configured EOS token; it is necessarily the last emitted token.
9. `budget_exhausted` is true iff `emitted.len() == options.budget`; `stopped` is `eos || budget_exhausted`.

Ordering details worth noting:

- A mismatch at `m` always emits the fallback `target[m]` unless EOS occurred earlier or budget is exhausted before `m + 1` tokens.
- EOS inside the accepted draft prefix truncates it inclusively. Tokens that matched after EOS are rolled back (`accepted` can be smaller than `matched`).
- EOS in a rejected draft suffix after a non-EOS fallback has no effect.
- If EOS is emitted and also fills the last unit of budget, both `eos` and `budget_exhausted` are true. If EOS occurs before the budget is filled, `budget_exhausted` is false.
- `budget == 0` emits nothing, sets `budget_exhausted = true` and `stopped = true`, leaves `eos = false`, sets `accepted = 0`, `emitted = []`, `correction = .None`, and `rollback = d` because none of the draft was committed.

### Cache application contract

The target cache is assumed to contain the prefix plus **all** `d` draft tokens at the start of verification (`base_len + d` entries), because target logits for all draft positions and the bonus position were computed by feeding the whole draft through the target once.

Apply a `GreedyResult` to that cache as follows:

```text
truncate the cache to base_len + result.accepted        // removes result.rollback entries
if result.emitted.len() > result.accepted:
    append result.emitted[result.accepted]              // the fallback or bonus token
```

After applying:

- the cache has exactly `result.cache_len = base_len + result.emitted.len()` tokens;
- its prefix is unchanged and its new suffix is exactly `result.emitted`;
- it has discarded `result.rollback = d - result.accepted` trailing draft tokens (including the mismatched draft token and everything after it, or tokens after EOS/budget);
- if all drafts matched and the bonus was emitted, `accepted = d`, `rollback = 0`, and the bonus is appended (cache grows by one beyond the drafted length);
- if a mismatch occurs at `m` and the fallback is emitted, `accepted = m`, `rollback = d - m`, `cache_len = base_len + m + 1`.

A stateless caller whose cache contains only committed tokens (no draft tokens) can simply append `result.emitted`. If the cache never ingested draft tokens, no truncation is needed.

Example: base `[7, 8]`, draft `[1, 2, 3, 4]`, target `[1, 9, 3, 4, 5]`:

- `matched = 1`, fallback `9`, `emitted = [1, 9]`, `accepted = 1`, `rollback = 3`, `cache_len = 4`.
- Cache before: `[7, 8, 1, 2, 3, 4]` (length 6, `base_len = 2`).
- Truncate to `2 + 1 = 3`: `[7, 8, 1]`, then append `9`: `[7, 8, 1, 9]` (length 4).

### Logits helpers

- `greedy_token(logits)` returns the first index holding the maximum finite `f32` logit (exact ties, including `-0.0` vs `0.0`, go to the lowest index). Empty logits, lengths above `2^32`, and `NaN`/`±inf` fail with `Error`; it allocates nothing on the heap.
- `verify_greedy_logits(base_len, draft, target_logits, vocab_size, options)` interprets `target_logits` as row-major `(draft.len() + 1) * vocab_size` values: row `i` holds the target logits after the prefix plus `draft[0..i]`; the final row produces the bonus token. Each row is reduced with `greedy_token`, then `verify_greedy` runs unchanged. It fails on `vocab_size == 0`, shape overflow/mismatch, non-finite logits, or any verification failure. It allocates one target-token vector in addition to the result's `emitted` vector.

## 3. Stochastic speculative accept/reject

### Weight normalization

`target` and `draft` are non-negative finite `f64` weight vectors of the same non-empty length (at most `2^32` entries). They may be probability distributions or arbitrary unnormalized weights: each vector is normalized to sum 1 first.

To avoid overflow with extreme finite weights, each vector is divided by its own maximum before summing, then each entry is divided by that scaled sum:

```text
p_i = (target_i / max_target) / sum_j(target_j / max_target)
q_i = (draft_i  / max_draft ) / sum_j(draft_j  / max_draft )
```

The maximum entry is `1.0`, so the scaled sum is finite in `[1, n]` and cannot overflow, even when inputs are `f64.MAX` or subnormal. Ratios far below the largest weight may underflow to `0.0`, as usual in `f64`. All-zero vectors, negative entries, `NaN`, and infinities fail.

### Acceptance rule

`speculate_step(target, draft, draft_token, accept_draw, residual_draw)` requires `draft_token` to index a token with positive draft probability `q[x] > 0` (it must be a token the draft distribution could actually emit). Both draws must be finite and in `[0, 1)`; both are validated before any decision, even if the residual draw is unused on acceptance.

With `p[x]` and `q[x]` normalized:

- if `p[x] >= q[x]`, accept unconditionally (ratio `min(1, p[x]/q[x]) = 1`);
- otherwise accept iff `accept_draw * q[x] < p[x]`, a strict inequality equivalent to `accept_draw < p[x] / q[x]`;
- on acceptance, emit `draft_token` with `accepted = true`.

This realizes `P(accept x) = min(1, p[x] / q[x])` exactly at representable boundaries: for `p[x] = 0.25`, `q[x] = 0.5`, draws below `0.5` accept and draws `>= 0.5` reject.

### Residual distribution

For `p != q`, the rejection residual is the normalized positive part:

```text
r_i = max(0, p_i - q_i) / S,   S = sum_j max(0, p_j - q_j)
```

`residual_distribution(target, draft)` returns this `Vec<f64>` of length `n`:

- entries are `0.0` wherever `p_i <= q_i`;
- positive entries are divided by `S`, so the result sums to 1 (up to `f64` rounding);
- if `S == 0` (the normalized target and draft distributions coincide, including proportional weight vectors), the residual is undefined and the function fails with `Error` ("residual distribution is empty"). `speculate_step` never needs the residual in that case because every positive-probability draft token satisfies `p[x] >= q[x]` and is accepted;
- allocation is one `Vec<f64>` of length `n`.

### Rejection sampling and determinism

If the draft token is rejected, `speculate_step` samples a token from `r` using `residual_draw` by inverse CDF on the unnormalized positive weights:

```text
threshold = residual_draw * S
scan i = 0 .. n-1:
    if p_i > q_i:
        cumulative += p_i - q_i
        return the first i with threshold < cumulative
fallback: the last i with p_i > q_i
```

Comparing against `residual_draw * S` is mathematically identical to sampling from the normalized `r_i` (it avoids an extra division per entry). The final positive-residual token is a rounding fallback when `residual_draw * S` rounds up to `S`.

`speculate_step` is deterministic and has no hidden state: the same weights, token, and two draws always return the same `SpecResult`. It performs no heap allocation.

`SpecResult.residual_mass` is `S` after normalization; it is returned on both acceptance and rejection. `S` is also the rejection probability of the step under `q`.

### Why the output distribution is `p`

For each token `y`:

```text
P(output = y) = q_y * min(1, p_y / q_y) + P(reject) * r_y
              = min(p_y, q_y) + S * max(0, p_y - q_y) / S
              = min(p_y, q_y) + max(0, p_y - q_y)
              = p_y
```

because `P(reject) = sum_x q_x * max(0, 1 - p_x/q_x) = sum_x max(0, q_x - p_x) = S` when both normalized vectors sum to 1. The package performs this arithmetic in `f64`, so exactness is up to floating-point rounding of the normalizations and sums.

## Example

`speculative/example.blood` is a complete runnable entry that exercises every public entry and exits `0` when all checks pass:

```sh
make release
./build/speculative-example
```

A short usage sketch:

```blood
namespace app

pub fn step() -> u32 fails { speculative.Error } {
    let prompt: [u32; 11] = [1, 2, 3, 4, 5, 6, 1, 2, 3, 4, 5]
    let lookup = speculative.LookupOptions { max_draft: 4, max_match: 4, min_match: 2, max_lookback: 64 }
    let draft = speculative.prompt_lookup(prompt, lookup)?

    // Replace with target greedy tokens for prefix + draft[0..i] and the bonus row.
    let target: [u32; 5] = [6, 1, 2, 3, 4]
    let options = speculative.VerifyOptions { eos: .Some(9), budget: 16 }
    let verified = speculative.verify_greedy(prompt.len(), draft, target, options)?
    if verified.stopped { return verified.emitted[0] }

    let p: [f64; 4] = [0.0625, 0.4375, 0.3125, 0.1875]
    let q: [f64; 4] = [0.3125, 0.1875, 0.4375, 0.0625]
    let step = speculative.speculate_step(p, q, 0, 0.1, 0.8)?
    step.token
}
```

## Reusing in another workspace

Blood 0.0.19 workspace members must be real directories inside the consuming checkout. Copy or vendor `speculative/` into that workspace, list it as a member, and declare the dependency:

```blood
// workspace.blood
Workspace {
    members: ["app", "speculative"]
}
```

```blood
// app/package.blood
Package {
    name: "app"
    deps: [Dep { name: "speculative" }]
}
```

`speculative/` itself has no dependencies, capabilities, FFI, or entry point.

## Build and test

Compiler: Blood 0.0.19. The Makefile uses `BLOOD` when set and otherwise defaults to `~/.blood/bin/blood`.

```sh
make check          # blood check
make lint           # blood lint (zero findings)
make test           # default dev tests (seeded tests use seeds 0..7) + release seed 1729
make test-release   # blood test --release (all 19 tests, 8 seeded cases)
make seed-test      # blood test --release --seed 1729 (reproducible property run)
make release        # blood build speculative.example.main --release -o build/speculative-example
make all            # check, lint, test, test-release, release
make clean          # remove build/
```

## Test evidence

`speculative/speculative_tests.blood` contains 19 tests:

**Prompt lookup**

- longest suffix wins over a shorter suffix with a different continuation;
- most recent bounded occurrence wins over an older one;
- `max_draft` truncation (including `max_draft == 0`), `max_match` forcing a shorter suffix, `min_match` rejecting shorter matches, `max_lookback` boundary inclusion/exclusion, matches starting at index 0, continuation limited by available tokens, empty/single-token inputs, repeated-text drafts;
- invalid options fail with messages, including when `max_draft == 0`;
- heap allocation budgets: one allocation for a match, zero for no match;
- seeded property test (64 cases per seed) compares against an independent backward-scanning reference and checks the `max_draft` and alphabet bounds.

**Greedy verification and caches**

- full match produces accepted draft + bonus (including empty draft, duplicate token bonus, `u32` extremes);
- mismatch at position 0, middle, last, and one-token draft produce exact `matched`, `accepted`, `rollback`, `emitted`, `correction`, `cache_len`; later coincidental matches after a mismatch are ignored;
- EOS inside the draft prefix (rolls back later matched tokens), EOS at draft index 0, EOS as fallback, EOS as bonus, EOS only in a rejected suffix, EOS disabled, and EOS coinciding with the budget edge;
- budget 0, 1, exact draft length (suppresses bonus), exact bonus length (emits bonus and exhausts), slack after bonus, truncating before a fallback, exact fallback fit, slack after fallback, budget 0 suppressing an EOS fallback;
- malformed `target` lengths and `base_len + rows` overflow boundaries, including accepted exactly-at-`u64.MAX` cache length;
- allocation budgets: `verify_greedy` one allocation, `verify_greedy_logits` two, `greedy_token` zero;
- seeded adversarial property test (96 cases per seed) compares every result field against an independent reference implementation that explicitly builds the candidate stream, and checks the full cache contract;
- `greedy_token` maximum/tie/lowest-index/validation tests and `verify_greedy_logits` row-major reduction, mismatch fallback, empty draft, shape and non-finite failures.

**Cache contract**

- A reusable test helper simulates a target cache holding `prefix + draft`, applies only the public contract (`truncate(base_len + accepted)`, append optional `emitted[accepted]`), and checks: `rollback == draft.len() - accepted`, `cache_len == base + emitted.len()`, unchanged prefix, committed suffix equal to `emitted`, no EOS before the last emitted token, `budget_exhausted`, `stopped`, and correction/token agreement. It is invoked for every explicit verification case and every seeded case.
- End-to-end realistic-sequence loop test: a deterministic token script (bonus at step 1, a surprise inside the step-2 draft forcing a fallback and rollback, single-token bonuses, then an EOS appearing as a fallback) is decoded by greedy baseline and by speculative prompt-lookup + verification + cache rollback with budgets 12, 7, 1, 0, and with drafting disabled. Outputs match the baseline token-for-token; bonus, fallback, EOS and rollback counts are asserted, and each speculative step re-checks the cache contract.

**Stochastic speculative accept/reject**

- exact deterministic acceptance boundaries on `p = (1,7,5,3)/16`, `q = (5,3,7,1)/16` (ratio 1/5, 5/7, unconditional acceptance) and on `p=[0.25,0.75]`, `q=[0.5,0.5]` (ratio exactly 0.5, strict `<` boundary);
- two-token residual support with inverse-CDF intervals `[0, 2/3)` and `[2/3, 1)` and repeat-call determinism;
- residual normalization (`sum == 1`, zero outside positive support, `2/3` and `1/3` entries), unnormalized weights, independent rescaling, `f64.MAX`/`MIN_POSITIVE`/mixed-magnitude extremes, and empty-residual failure for equal or proportional distributions;
- invalid weight vectors, empty/length-mismatched inputs, negative/NaN/infinite weights, all-zero vectors, out-of-range draft token, zero draft probability, and invalid `accept_draw`/`residual_draw` (validated even on an accepted branch) all fail with messages;
- unnormalized-weight invariance, equal-distribution unconditional acceptance, extreme finite weights, zero-probability target token forced rejection, and allocation budgets (zero for `speculate_step`, one for `residual_distribution`);
- deterministic draw-grid test: 64×64 draw grid for every fixed draft token, weighted by `q`, reproduces `p` within 0.02;
- seeded property test (64 cases per seed): independent exact integer cross-multiplication decides residual support and `p[x] >= q[x]`, checks acceptance, emitted token, residual mass, normalized `residual_distribution`, independent inverse-CDF choice on rejection, and repeat determinism.

## Limitations

- **Single-token stochastic step.** `speculate_step` performs one standard speculative accept/reject decision for one draft token. It does not include an RNG or loop; callers supply independent uniform draws. Multi-token greedy verification is handled token-level by `verify_greedy`.
- **Greedy verification consumes target greedy tokens.** Computing `target` (or flattened logits) from a real model is the caller's responsibility; no model, temperature, or sampling assumptions are built in. `greedy_token` uses exact `f32` comparisons and lowest-index ties.
- **Weights, not logits, for stochastic sampling.** `speculate_step` and `residual_distribution` take non-negative finite `f64` weights; softmax/logit processing is intentionally outside this package. Residual exactness is guaranteed mathematically and up to `f64` rounding in practice.
- **Normalized-support rounding.** Normalization scaling can make nearly equal probabilities differ by a few ULPs; `residual_distribution` can therefore contain tiny positive entries where exact arithmetic would have zero. A degenerate rejection with zero positive residual mass fails with an explicit `Error` instead of trapping.
- **Prompt lookup is a copying heuristic.** It only proposes existing continuations from `ids`, is bounded by its options, and has no correctness guarantee on its own; target verification is what guarantees accepted tokens.
- **Cache layout is a contract, not an implementation.** The package returns lengths, counts, and `emitted`; the caller performs the documented truncate/append on its own KV or token cache.
- **No tokenizer or EOS heuristics.** EOS is whatever token id the caller supplies in `VerifyOptions.eos`; token `0` is ordinary data unless named.
