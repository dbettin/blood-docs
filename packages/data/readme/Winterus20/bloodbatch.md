# bloodbatch

`bloodbatch` is a small, dependency-free library of deterministic batch-planning
helpers for Blood programs. It deduplicates input items while preserving both
first-seen order and the original index groups, computes effective worker
counts within a cap, splits work into half-open chunk ranges, reports batch
statistics and expands per-unique results back into original input order.

- **Package:** `bloodbatch` (`0.1.0`) — repository `github:Winterus20/bloodbatch`
- **Namespace:** `bloodbatch` (example namespace: `bloodbatch.examples`)
- **Entry:** `bloodbatch.batch`
- **Dependencies:** none — standard library only.
- **Capabilities / services:** none. Every function is pure computation with no
  `needs` clause, no capability grant and no I/O. The library knows nothing
  about fetching, caching, networking, HTTP or environment variables.

## Features and behavior

### Deduplication planning — `plan_dedupe`

`plan_dedupe(items)` walks the input from left to right and builds a
`DedupePlan`:

- `unique` contains each distinct item once, in first-seen order.
- `groups[i]` contains every original input index whose value equals
  `unique[i]`, in ascending input order. Groups can be non-contiguous (for
  example, an item that reappears after other items) and every input index
  appears in exactly one group.
- `duplicate_count` is the number of repeated occurrences, equal to
  `items.len() - unique.len()`.

Inputs are compared by exact string equality; no normalization, trimming or
case folding is applied. An empty input returns an empty plan with no groups
and `duplicate_count == 0`.

### Worker configuration — `BatchConfig` and `effective_workers`

`BatchConfig` holds execution defaults: `workers = 1` and `max_workers = 16`.
Both fields are public and can be overridden per construction; omitted fields
keep their defaults.

`effective_workers(requested, unique_items, max_workers)` returns the worker
count to use:

1. If `unique_items == 0`, the result is `0`.
2. A `requested` count of `0` is treated as `1`.
3. The count is capped at `max_workers`; a `max_workers` of `0` is treated as
   `1` so runnable work always receives at least one worker.
4. The result is finally clamped to `unique_items`.

### Chunking — `chunk_ranges`

`chunk_ranges(total, chunk_size)` splits `0..total` into consecutive
half-open `(start, end)` ranges of at most `chunk_size` items. The ranges cover
every index exactly once and the final range may be shorter. A `chunk_size` of
`0` is treated as `1` (one item per range), and `total == 0` returns an empty
vector.

### Statistics — `BatchStats` and `plan_stats`

`plan_stats(total, plan, processed, failed)` builds a `BatchStats` value with:

- `total`: the supplied original item count;
- `unique`: `plan.unique.len()`;
- `duplicates`: `plan.duplicate_count`;
- `processed`: the caller's processed counter;
- `failed`: the caller's failed counter.

The counters are recorded as supplied without clamping or cross-validation, so
callers can report progress independently of the plan's input count.

### Result expansion — `expand_indices` and `expand_results`

These helpers map per-unique data back to the original input positions using
the `groups` in a `DedupePlan`.

- `expand_indices(plan, total)` returns a vector of length `total`; slot `i`
  holds `Some(unique_index)` when original index `i` belongs to that unique
  entry, or `None` when the plan does not cover `i` (for example when `total`
  is larger than the planned input).
- `expand_results(plan, unique_results)` returns one slot per original input
  position encoded by the plan (its largest index plus one, which equals the
  planned input length). `unique_results[k]` is cloned into every slot of
  `groups[k]`; missing or `None` unique results leave the corresponding slots
  as `None`. The function is generic over any cloneable result type, including
  strings, numbers and structured values. An empty plan returns an empty
  vector.

## Limits

- All helpers operate on 64-bit unsigned indices and counts (`u64`); inputs
  larger than the addressable `u64` range are not representable.
- Deduplication compares whole `str` values exactly and keeps all input strings
  in memory along with their group index vectors.
- Functions accept plans produced by `plan_dedupe`; malformed hand-built plans
  with overlapping groups or duplicate indices are not validated, and later
  groups overwrite earlier ones during expansion.
- There is no concurrency, scheduling or I/O here: the library only computes
  plans, counts, ranges and data placement.

## Installation and use

### From another Blood project

Add the published library at a pinned tag:

```sh
blood pkg add github:Winterus20/bloodbatch@v0.1.0
```

The equivalent manifest entry is:

```blood
Package {
    name: "my-app"
    deps: [
        Dep {
            name: "bloodbatch"
            source: .Git { url: "https://github.com/Winterus20/bloodbatch.git", tag: "v0.1.0" }
        }
    ]
}
```

Pinned tags keep builds reproducible. `bloodbatch` depends only on the standard
library, so there are no transitive Git dependencies to resolve and no
capability grants are required. All items live in the `bloodbatch` namespace
and are called with their full name, for example
`bloodbatch.plan_dedupe(items)`; there is no import statement.

```blood
let plan = bloodbatch.plan_dedupe(items)
let workers = bloodbatch.effective_workers(4u64, plan.unique.len(), 16u64)
let chunks = bloodbatch.chunk_ranges(plan.unique.len(), 25u64)
```

A minimal consumer looks like:

```blood
Package {
    name: "consumer"
    version: "0.1.0"
    entry: "consumer.main"
    deps: [
        Dep {
            name: "bloodbatch"
            source: .Git { url: "https://github.com/Winterus20/bloodbatch.git", tag: "v0.1.0" }
        }
    ]
}
```

```blood
namespace consumer.main

pub fn main() -> u8 {
    let items = Vec.new<str>()
    items.push("a")
    items.push("b")
    items.push("a")
    let plan = bloodbatch.plan_dedupe(items)
    if plan.duplicate_count == 1u64 && plan.unique.len() == 2u64 { 0u8 } else { 1u8 }
}
```

### Local development

From the repository root:

```sh
blood pkg lock     # only when dependencies change
blood pkg fetch
blood check
blood test
```

## API reference

The package exposes the following public structs and functions.

```blood
pub struct DedupePlan {
    pub unique: Vec<str> = [],
    pub groups: Vec<Vec<u64>> = [],
    pub duplicate_count: u64 = 0u64,
}

pub struct BatchConfig {
    pub workers: u64 = 1u64,
    pub max_workers: u64 = 16u64,
}

pub struct BatchStats {
    pub total: u64 = 0u64,
    pub unique: u64 = 0u64,
    pub duplicates: u64 = 0u64,
    pub processed: u64 = 0u64,
    pub failed: u64 = 0u64,
}

pub fn plan_dedupe(items: Vec<str>) -> DedupePlan
pub fn effective_workers(requested: u64, unique_items: u64, max_workers: u64) -> u64
pub fn chunk_ranges(total: u64, chunk_size: u64) -> Vec<(u64, u64)>
pub fn plan_stats(total: u64, plan: DedupePlan, processed: u64, failed: u64) -> BatchStats
pub fn expand_indices(plan: DedupePlan, total: u64) -> Vec<Option<u64>>
pub fn expand_results<T: std.Clone>(plan: DedupePlan, unique_results: Vec<Option<T>>) -> Vec<Option<T>>
```

### `bloodbatch.DedupePlan`

| Field | Type | Description |
|---|---|---|
| `unique` | `Vec<str>` | Distinct input values in first-seen order. |
| `groups` | `Vec<Vec<u64>>` | For each unique entry, its original input indices in ascending order. |
| `duplicate_count` | `u64` | Number of repeated occurrences (`items.len() - unique.len()`). |

### `bloodbatch.BatchConfig`

| Field | Type | Default | Description |
|---|---|---|---|
| `workers` | `u64` | `1` | Requested worker count before clamping. |
| `max_workers` | `u64` | `16` | Upper cap for the effective worker count. |

`BatchConfig` is `Copy` and `Eq`; fields may be omitted when constructing a
value to keep their defaults.

### `bloodbatch.BatchStats`

| Field | Type | Default | Description |
|---|---|---|---|
| `total` | `u64` | `0` | Supplied original item count. |
| `unique` | `u64` | `0` | Number of unique plan entries. |
| `duplicates` | `u64` | `0` | Number of duplicate occurrences from the plan. |
| `processed` | `u64` | `0` | Supplied processed counter. |
| `failed` | `u64` | `0` | Supplied failed counter. |

`BatchStats` is `Copy` and `Eq`.

### `bloodbatch.plan_dedupe(items: Vec<str>) -> DedupePlan`

Deduplicates `items` in first-seen order and records each unique value's
original input indices in `groups`. Returns an empty plan for an empty input.

### `bloodbatch.effective_workers(requested: u64, unique_items: u64, max_workers: u64) -> u64`

Returns `0` when `unique_items == 0`. Otherwise treats `requested == 0` as `1`,
caps at `max_workers` (treating `0` as `1`), and clamps to `unique_items`.

### `bloodbatch.chunk_ranges(total: u64, chunk_size: u64) -> Vec<(u64, u64)>`

Returns consecutive half-open `(start, end)` ranges covering `0..total` with
each range at most `chunk_size` items long. Treats `chunk_size == 0` as `1` and
returns an empty vector when `total == 0`.

### `bloodbatch.plan_stats(total: u64, plan: DedupePlan, processed: u64, failed: u64) -> BatchStats`

Builds a `BatchStats` with `unique = plan.unique.len()`,
`duplicates = plan.duplicate_count`, and the supplied `total`, `processed` and
`failed` values recorded unchanged.

### `bloodbatch.expand_indices(plan: DedupePlan, total: u64) -> Vec<Option<u64>>`

Returns a vector of length `total` mapping each original slot to its unique
index in `plan.unique`, or `None` for slots not covered by the plan.

### `bloodbatch.expand_results<T: std.Clone>(plan: DedupePlan, unique_results: Vec<Option<T>>) -> Vec<Option<T>>`

Expands per-unique results back into original input order. The output length
is the largest original index encoded by the plan plus one (the planned input
length; zero for an empty plan). Each `unique_results[k]` is cloned into every
slot of `groups[k]`; slots whose unique result is `None` or missing stay
`None`.

## Example

The compiled example lives at
[`examples/batch_example.blood`](examples/batch_example.blood) (namespace
`bloodbatch.examples`) and is exercised by `blood check` and `blood test`:

```blood
namespace bloodbatch.examples

/// Plan a list of URLs and return the unique items, their groups, duplicates and stats.
pub fn summarize(urls: Vec<str>, processed: u64, failed: u64) -> (bloodbatch.DedupePlan, bloodbatch.BatchStats) {
    let total = urls.len()
    let plan = bloodbatch.plan_dedupe(urls)
    let stats = bloodbatch.plan_stats(total, plan.clone(), processed, failed)
    (plan, stats)
}

/// Compute the effective worker count from a batch configuration.
pub fn workers_for(cfg: bloodbatch.BatchConfig, unique_items: u64) -> u64 {
    bloodbatch.effective_workers(cfg.workers, unique_items, cfg.max_workers)
}

/// Expand per-unique labels back to the original input order.
pub fn expand_labels(urls: Vec<str>, unique_labels: Vec<Option<str>>) -> Vec<Option<str>> {
    let plan = bloodbatch.plan_dedupe(urls)
    bloodbatch.expand_results(plan, unique_labels)
}

/// Split `total` items into half-open chunks.
pub fn chunks(total: u64, chunk_size: u64) -> Vec<(u64, u64)> {
    bloodbatch.chunk_ranges(total, chunk_size)
}

test "batch example: planning, workers, chunks, stats and expansion" {
    let urls = Vec.new<str>()
    urls.push("https://example.test/a")
    urls.push("https://example.test/b")
    urls.push("https://example.test/a")

    let pair = summarize(urls.clone(), 2u64, 0u64)
    let plan = pair.0
    let stats = pair.1
    assert plan.unique.len() == 2u64
    assert plan.unique[0u64] == "https://example.test/a"
    assert plan.unique[1u64] == "https://example.test/b"
    assert plan.groups[0u64][0u64] == 0u64
    assert plan.groups[0u64][1u64] == 2u64
    assert plan.groups[1u64][0u64] == 1u64
    assert plan.duplicate_count == 1u64
    assert stats == bloodbatch.BatchStats {
        total: 3u64,
        unique: 2u64,
        duplicates: 1u64,
        processed: 2u64,
        failed: 0u64,
    }

    let cfg = bloodbatch.BatchConfig { workers: 4u64, max_workers: 16u64 }
    assert workers_for(cfg, plan.unique.len()) == 2u64
    assert workers_for(bloodbatch.BatchConfig {}, 0u64) == 0u64
    assert workers_for(bloodbatch.BatchConfig {}, 5u64) == 1u64

    let ranges = chunks(5u64, 2u64)
    assert ranges.len() == 3u64
    assert ranges[0u64].0 == 0u64 && ranges[0u64].1 == 2u64
    assert ranges[1u64].0 == 2u64 && ranges[1u64].1 == 4u64
    assert ranges[2u64].0 == 4u64 && ranges[2u64].1 == 5u64
    assert chunks(0u64, 0u64).len() == 0u64

    let slots = bloodbatch.expand_indices(plan.clone(), 3u64)
    assert slots[0u64] is .Some(0u64)
    assert slots[1u64] is .Some(1u64)
    assert slots[2u64] is .Some(0u64)

    let labels = Vec.new<Option<str>>()
    labels.push(Option.Some("A"))
    labels.push(Option.Some("B"))
    let expanded = expand_labels(urls, labels)
    assert expanded.len() == 3u64
    if expanded[0u64] is .Some(v) && expanded[2u64] is .Some(w) {
        assert v == "A" && w == "A"
    } else {
        assert false
    }
    if expanded[1u64] is .Some(v) { assert v == "B" } else { assert false }
}
```

## Testing

The package tests live in [`batch_tests.blood`](batch_tests.blood) and
[`examples/batch_example.blood`](examples/batch_example.blood). They run
offline and deterministically. They cover empty and single inputs, duplicates
including non-adjacent duplicate groups, first-seen order preservation, group
indices, configuration defaults, effective worker clamping (`0`, below, above
cap, zero items, zero cap), chunk ranges including zero chunk size and zero
total, statistics fields, index expansion and result expansion (including
missing results and numeric generic results).

From the repository root:

```sh
blood pkg fetch
blood check
blood test
```

## License

MIT — see [LICENSE](LICENSE).
