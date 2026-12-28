---
title: cache
description: Early. Bounded LRU/TinyLFU caches with TTL/TTI and single-flight loading. 109 public items.
---

```sh
blood pkg add cache
```

This page has the README from [pkg/cache](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/cache) at v0.0.26, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-`unsafe`, zero-FFI bounded generic caches (`Lru`, `Cache`, `ShardedLru`, `ShardedCache`, and `Loading`) with no ambient capabilities (`caps: []`).

## Types

- **`cache.Lru<K, V>`** — Exact `O(1)` bounded Least-Recently-Used cache over a dense flat entry arena (`buf<LruSlot<K, V>>`, 32 bytes/slot for `<u64, u64>`) and a direct-tagged open-addressed hash table (`table: buf<u64>`, `(mixed32 << 32) | (slot + 1)`) with Knuth Algorithm R backward-shift deletion. Zero per-entry heap allocations, zero `Option` wrapper overhead, zero `K: Clone` or `V: Default` bounds, zero tombstones, and zero re-hashing on steady-state eviction.
- **`cache.Cache<K, V>`** — Full-featured bounded cache configured by `cache.Config`:
  - **Eviction policies (`cache.Policy`)**:
    - `Policy.Lru`: Exact `O(1)` LRU (lowest per-op latency, fastest adaptation after abrupt working-set shifts).
    - `Policy.TinyLfu`: Window-TinyLFU (1% admission Window LRU + 20% Probation / 80% Protected segmented LRU + cache-line-blocked 4-bit Count-Min Sketch with periodic halving). Strongly scan-resistant and higher hit rate on skewed Zipfian workloads.
  - **Capacity bounds**: Entry-count cap (`max_entries`), weighted cap (`max_weight` via `put_weighted` / `put_weighted_at`, overflow-safe up to `std.u64.MAX`), or both simultaneously. Entries with `weight > max_weight` are rejected (`stats.rejected_oversized`) without evicting unrelated live entries.
  - **Expiration**: Uniform write-based TTL (`ttl_ns`, `O(1)` FIFO write-order queue), uniform idle-based TTI (`tti_ns`, `O(1)` global access-order drain even across `Policy.TinyLfu` segment demotions), and per-entry custom TTL overrides (`put_with_ttl` / `put_weighted_with_ttl`, lazily allocated indexed binary min-heap). All time-aware methods take an explicit monotonic `now_ns: u64`, stay deterministic with `caps: []`, and handle backwards clock jumps and `u64.MAX` without underflow or wrap.
  - **Pay-for-what-you-use storage**: Auxiliary columns (`weights`, `written_at`/`write_links`, `accessed_at`/`access_links`, custom-TTL min-heap, TinyLFU sketch) stay unallocated when unused.
- **`cache.ShardedLru<K, V>` & `cache.ShardedCache<K, V>`** — Concurrent sharded caches striped across power-of-two (`1..=MAX_SHARDS`) 128-byte cache-line-padded mutexes (`std.sync.CachePadded<std.sync.Mutex<...>>`) stored inline in one contiguous `Vec`. `Lru<K, V>` packs to 112 B so each `ShardedLru` shard fits in a single 128-byte cache line with no split lock/owner line. Shard routing uses full 64-bit avalanche (`(h ^ (h >> 32)) * MIX_MULT >> 56`) so shifted/composite keys distribute evenly. `Shareable + Portable` whenever `K: Portable` and `V: Portable` (borrow directly across `scope { fork { ... } }`, consume via `.close()`). Access any shard method via `std.sync.Mutex.with(c.shard_for(k), |mut s| ...)` (or `shard_for_str`). Eviction is exact LRU / W-TinyLFU *per shard* rather than strictly global across shards.
- **`cache.Loading<K, V, E>`** — Concurrent, reference-counted loading cache over `Cache` and a linear-safe `Vec` slot arena, configured by `cache.Loading.Config` (at least one of `max_entries` or `max_weight` non-zero, `max_entries <= MAX_ENTRIES`, `policy`, `ttl_ns`, `stale_ns`, `retry_ns`, `refresh_queue`) and inspected via `Loading.stats` (`cache.Loading.Stats`). Provides single-flight miss coalescing, opt-in stale-while-revalidate (`stale_ns`), and negative-cache failure backoff (`retry_ns`) with explicit caller-supplied timestamps (`now_ns` or `now: () -> u64`). `get` and `get_weighted` return `std.Result<std.sync.Shared<V>, E>` with `fails { std.tasks.Cancelled }` (no `V: Clone` bound; release every returned `Ok(Shared<V>)`). Optional background workers run `run_refresher` / `run_refresher_weighted` and exit on `close` or enclosing task-scope cancellation (stale hits refresh inline when no refresher is running, after `close`, or when `refresh_queue == 0`); `invalidate` removes a key and detaches any in-flight load. Structurally linear: clone handles with `Loading.share` and consume every handle with `Loading.release`.

## Files

- `types.blood` — `Config`, `Policy`, `Stats`, `Error`, `MAX_ENTRIES`, `MAX_SHARDS`, and direct-tagged hash table helpers
- `lru.blood` - `Lru<K, V>` exact `O(1)` bounded LRU cache (plus borrowed-key `get_str` / `put_str` helpers; `get_str` clones `V` on hits without allocating the key, and `put_str` allocates an owned key only on misses)
- `sketch.blood` — cache-line-blocked 4-bit Count-Min Sketch with periodic halving
- `cache.blood` — `Cache<K, V>` (LRU & W-TinyLFU, weighted eviction, TTL/TTI/per-entry expiration)
- `sharded.blood` — `ShardedLru<K, V>` and `ShardedCache<K, V>` concurrent 128-byte-padded sharded caches
- `loading.blood` — `Loading<K, V, E>`, `Loading.Config`, and `Loading.Stats` (single-flight loading cache with SWR and negative-cache backoff)
- `lru_tests.blood` — unit, edge-case, collision-stress, `O(N)` reference-model differential, and `Shared<Mutex<Lru>>` concurrency tests
- `cache_tests.blood` — unit, weighted, TTL/TTI/custom-TTL, backwards-clock/`u64.MAX`, W-TinyLFU quality, `O(N)` reference-model differential, and `Shared<Mutex<Cache>>` concurrency tests
- `sharded_tests.blood` — shard-bound validation and multi-threaded `ShardedLru` / `ShardedCache` concurrency tests
- `loading_tests.blood` — config validation, single-flight coalescing, cancellation, SWR/background refresher, negative-cache backoff, eviction, and concurrency tests
- `weight_overflow_tests.blood` - weight-accounting tests near `std.u64.MAX` under `Policy.Lru` and `Policy.TinyLfu`

## Choosing a Type & Policy

- Use **`Lru<K, V>`** for single-owner count-bounded LRU with minimal latency and deterministic eviction order.
- Use **`Cache<K, V>` with `Policy.Lru`** for weighted eviction, TTL/TTI, or per-entry custom TTL with predictable recency-based eviction.
- Use **`Cache<K, V>` with `Policy.TinyLfu`** when workloads are skewed (Zipfian) or exposed to one-hit sequential scans; accept slightly higher per-op latency and slower recovery right after an abrupt phase shift.
- Use **`ShardedLru<K, V>` / `ShardedCache<K, V>`** under multi-threaded access when per-shard eviction semantics are acceptable.
- Use **`Loading<K, V, E>`** for concurrent read-through caching with single-flight miss coalescing, stale-while-revalidate, or negative-cache backoff.

## Security & Limitations

- **Not HashDoS-resistant**: Like `std.Map`, `pkg/cache` uses unseeded `std.Hash` + multiplicative mixing (`mix_hash`). Do not expose untrusted internet-controlled keys without an outer seeded hash or rate/key-domain boundary.
- **Per-shard eviction**: `ShardedLru` and `ShardedCache` partition capacity evenly across shards; eviction decisions are per-shard rather than globally coordinated.
- **Lock contention**: Each shard has its own `std.sync.Mutex`. Operations on the same shard serialize, even when they access different keys.
- **Fixed W-TinyLFU window**: The admission window uses `cap / 100` (integer division, minimum 1) for capacities of at least 4. Smaller caches use the entire capacity as the window. The split does not adapt to the workload.
- **Linear values (`?Discard`)**: Eviction drops displaced values, so `V` must be discardable (not `linear`).

## Verification

```sh
blood check pkg/cache/
blood lint pkg/cache/
blood test pkg/cache/
BLOOD_RT_SCRUB=1 BLOOD_RT_NOCACHE=1 blood test --release pkg/cache/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="cache-Cache"><a class="ref-name" href="#cache-Cache">cache.Cache</a><a class="ref-of" href="#of-cache-Cache">30 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L47" target="_blank" rel="noopener" title="cache.Cache on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub struct cache.Cache<K, V>
```

Bounded generic cache supporting `Policy.Lru` and `Policy.TinyLfu`, entry-count and
weighted eviction, and TTL / TTI / per-entry custom TTL expiration.

<div class="ref-members" id="of-cache-Cache">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cache-Cache-clear" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-clear">cache.Cache.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L223" target="_blank" rel="noopener" title="cache.Cache.clear on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.clear<K, V>(mut c: Cache<K, V>)
```

Removes all entries from `c`, retaining allocated buffers for reuse.

<div class="ref-item" id="cache-Cache-config" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-config">cache.Cache.config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L188" target="_blank" rel="noopener" title="cache.Cache.config on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.config<K, V>(c: Cache<K, V>) -> Config
```

Returns the `Config` this cache was created with.

<div class="ref-item" id="cache-Cache-contains" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-contains">cache.Cache.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1473" target="_blank" rel="noopener" title="cache.Cache.contains on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.contains<K: Eq + Hash, V>(c: Cache<K, V>, k: K) -> bool
```

Convenience `Cache.contains_at` at `now_ns = 0`.

<div class="ref-item" id="cache-Cache-contains_at" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-contains_at">cache.Cache.contains_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1467" target="_blank" rel="noopener" title="cache.Cache.contains_at on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.contains_at<K: Eq + Hash, V>(c: Cache<K, V>, k: K, now_ns: u64) -> bool
```

Returns `true` if `k` is present and unexpired at `now_ns`, without mutating `c`.

<div class="ref-item" id="cache-Cache-get" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-get">cache.Cache.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1405" target="_blank" rel="noopener" title="cache.Cache.get on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.get<K: Eq + Hash, V: Clone>(mut c: Cache<K, V>, k: K) -> Option<V>
```

Convenience `Cache.get_at` at `now_ns = 0` for caches without TTL/TTI expiration.

<div class="ref-item" id="cache-Cache-get_at" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-get_at">cache.Cache.get_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1396" target="_blank" rel="noopener" title="cache.Cache.get_at on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.get_at<K: Eq + Hash, V: Clone>(mut c: Cache<K, V>, k: K, now_ns: u64) -> Option<V>
```

Looks up `k` at timestamp `now_ns`. If present and unexpired, updates recency/frequency
(and TTI timestamp) and returns a cloned/copied value; if expired, removes it lazily and
returns `None`.

<div class="ref-item" id="cache-Cache-get_or_insert_at" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-get_or_insert_at">cache.Cache.get_or_insert_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1660" target="_blank" rel="noopener" title="cache.Cache.get_or_insert_at on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.get_or_insert_at<K: Eq + Hash, V: Clone>(mut c: Cache<K, V>, move k: K, now_ns: u64, make: || -> V fails E) -> V fails E
```

Looks up `k` at `now_ns`; on miss, invokes `make()`, inserts the result at `now_ns`, and
returns a clone. If `make` fails, `c` is left unchanged aside from the recorded miss.

<div class="ref-item" id="cache-Cache-is_empty" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-is_empty">cache.Cache.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L176" target="_blank" rel="noopener" title="cache.Cache.is_empty on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.is_empty<K, V>(c: Cache<K, V>) -> bool
```

Returns `true` when `c` holds zero stored entries.

<div class="ref-item" id="cache-Cache-len" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-len">cache.Cache.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L170" target="_blank" rel="noopener" title="cache.Cache.len on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.len<K, V>(c: Cache<K, V>) -> u64
```

Number of currently stored entries (including any lazily expired entries not yet purged).

<div class="ref-item" id="cache-Cache-new" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-new">cache.Cache.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L116" target="_blank" rel="noopener" title="cache.Cache.new on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.new<K: Eq + Hash, V>(config: Config) -> Cache<K, V> fails { Error }
```

Creates a new bounded `Cache` with `config`.

Fails with `Error.InvalidConfig` if `config.validate()` fails.

<div class="ref-item" id="cache-Cache-next_expiry_ns" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-next_expiry_ns">cache.Cache.next_expiry_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L795" target="_blank" rel="noopener" title="cache.Cache.next_expiry_ns on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.next_expiry_ns<K, V>(c: Cache<K, V>) -> Option<u64>
```

Returns the earliest known expiration timestamp (in nanoseconds) across all currently
stored entries, or `None` if no entry has an expiration deadline.

<div class="ref-item" id="cache-Cache-peek" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-peek">cache.Cache.peek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1451" target="_blank" rel="noopener" title="cache.Cache.peek on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.peek<K: Eq + Hash, V: Clone>(c: Cache<K, V>, k: K) -> Option<V>
```

Convenience `Cache.peek_at` at `now_ns = 0`.

<div class="ref-item" id="cache-Cache-peek_at" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-peek_at">cache.Cache.peek_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1441" target="_blank" rel="noopener" title="cache.Cache.peek_at on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.peek_at<K: Eq + Hash, V: Clone>(c: Cache<K, V>, k: K, now_ns: u64) -> Option<V>
```

Looks up `k` at `now_ns` without modifying recency, frequency, TTI, or stats.
Returns `None` if absent or expired at `now_ns`.

<div class="ref-item" id="cache-Cache-peek_view_at" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-peek_view_at">cache.Cache.peek_view_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1457" target="_blank" rel="noopener" title="cache.Cache.peek_view_at on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.peek_view_at<K: Eq + Hash, V>(c: Cache<K, V>, k: K, now_ns: u64) -> Option<view V>
```

Borrows the value at `k` at `now_ns` without cloning or updating recency/TTI.

<div class="ref-item" id="cache-Cache-pop_victim" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-pop_victim">cache.Cache.pop_victim</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1600" target="_blank" rel="noopener" title="cache.Cache.pop_victim on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.pop_victim<K, V>(mut c: Cache<K, V>) -> Option<(K, V)>
```

Removes and returns the next capacity-eviction victim `(K, V)` (LRU tail for `Policy.Lru`,
or coldest Probation/Protected/Window tail for `Policy.TinyLfu`), or `None` if empty.

<div class="ref-item" id="cache-Cache-purge_expired" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-purge_expired">cache.Cache.purge_expired</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L775" target="_blank" rel="noopener" title="cache.Cache.purge_expired on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.purge_expired<K, V>(mut c: Cache<K, V>, now_ns: u64) -> u64
```

Eagerly removes all entries whose TTL, TTI, or per-entry custom deadline has elapsed at
`now_ns`, returning the number of expired entries removed.

<div class="ref-item" id="cache-Cache-put" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-put">cache.Cache.put</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1486" target="_blank" rel="noopener" title="cache.Cache.put on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.put<K: Eq + Hash, V>(mut c: Cache<K, V>, move k: K, move v: V) -> Option<V>
```

Convenience `Cache.put_at` at `now_ns = 0` with weight `1`.

<div class="ref-item" id="cache-Cache-put_at" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-put_at">cache.Cache.put_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1480" target="_blank" rel="noopener" title="cache.Cache.put_at on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.put_at<K: Eq + Hash, V>(mut c: Cache<K, V>, move k: K, move v: V, now_ns: u64) -> Option<V>
```

Inserts or updates `(k, v)` with weight `1` at `now_ns`, returning the prior live value if
`k` was already present and unexpired.

<div class="ref-item" id="cache-Cache-put_weighted" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-put_weighted">cache.Cache.put_weighted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1507" target="_blank" rel="noopener" title="cache.Cache.put_weighted on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.put_weighted<K: Eq + Hash, V>(mut c: Cache<K, V>, move k: K, move v: V, weight: u64) -> Option<V>
```

Convenience `Cache.put_weighted_at` at `now_ns = 0`.

<div class="ref-item" id="cache-Cache-put_weighted_at" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-put_weighted_at">cache.Cache.put_weighted_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1495" target="_blank" rel="noopener" title="cache.Cache.put_weighted_at on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.put_weighted_at<K: Eq + Hash, V>(mut c: Cache<K, V>, move k: K, move v: V, weight: u64, now_ns: u64) -> Option<V>
```

Inserts or updates `(k, v)` with explicit `weight` at `now_ns`.

If `c.config.max_weight > 0` and `weight > c.config.max_weight`, any prior entry for `k` is
removed and returned while the oversized new entry is rejected (`stats.rejected_oversized`).

<div class="ref-item" id="cache-Cache-put_weighted_with_ttl" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-put_weighted_with_ttl">cache.Cache.put_weighted_with_ttl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1534" target="_blank" rel="noopener" title="cache.Cache.put_weighted_with_ttl on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.put_weighted_with_ttl<K: Eq + Hash, V>(mut c: Cache<K, V>, move k: K, move v: V, weight: u64, ttl_ns: u64, now_ns: u64) -> Option<V>
```

Inserts or updates `(k, v)` with explicit `weight` and a per-entry TTL `ttl_ns` (see
`Cache.put_with_ttl` for `ttl_ns == 0` semantics).

<div class="ref-item" id="cache-Cache-put_with_ttl" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-put_with_ttl">cache.Cache.put_with_ttl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1521" target="_blank" rel="noopener" title="cache.Cache.put_with_ttl on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.put_with_ttl<K: Eq + Hash, V>(mut c: Cache<K, V>, move k: K, move v: V, ttl_ns: u64, now_ns: u64) -> Option<V>
```

Inserts or updates `(k, v)` with a per-entry TTL `ttl_ns` (overriding `config.ttl_ns` for
this entry; `config.tti_ns`, if set, still applies).
A `ttl_ns` of `0` does not store the entry and removes any existing key without counting
the unstored entry toward `evicted_expired`.

<div class="ref-item" id="cache-Cache-remove" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-remove">cache.Cache.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1564" target="_blank" rel="noopener" title="cache.Cache.remove on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.remove<K: Eq + Hash, V>(mut c: Cache<K, V>, k: K) -> Option<V>
```

Convenience `Cache.remove_at` at `now_ns = 0`.

<div class="ref-item" id="cache-Cache-remove_at" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-remove_at">cache.Cache.remove_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1547" target="_blank" rel="noopener" title="cache.Cache.remove_at on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.remove_at<K: Eq + Hash, V>(mut c: Cache<K, V>, k: K, now_ns: u64) -> Option<V>
```

Removes `k` from `c` at `now_ns`, returning its value if it was present and unexpired.

<div class="ref-item" id="cache-Cache-reset_stats" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-reset_stats">cache.Cache.reset_stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L210" target="_blank" rel="noopener" title="cache.Cache.reset_stats on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.reset_stats<K, V>(mut c: Cache<K, V>)
```

Resets cumulative statistics counters to zero without modifying stored entries.

<div class="ref-item" id="cache-Cache-resize" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-resize">cache.Cache.resize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1614" target="_blank" rel="noopener" title="cache.Cache.resize on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.resize<K, V>(mut c: Cache<K, V>, new_max_entries: u64, new_max_weight: u64, now_ns: u64) -> u64 fails { Error }
```

Updates `max_entries` and `max_weight` bounds on `c`, purging expired entries at `now_ns`
and evicting until the new bounds are satisfied. Returns the total entries removed.

Fails with `Error.InvalidConfig` if the resulting bounds are invalid.

<div class="ref-item" id="cache-Cache-stats" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-stats">cache.Cache.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L193" target="_blank" rel="noopener" title="cache.Cache.stats on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.stats<K, V>(c: Cache<K, V>) -> Stats
```

Returns point-in-time occupancy and lifetime counters for `c`.

<div class="ref-item" id="cache-Cache-weight" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-weight">cache.Cache.weight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L182" target="_blank" rel="noopener" title="cache.Cache.weight on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.weight<K, V>(c: Cache<K, V>) -> u64
```

Current sum of stored entry weights (equals `len` when `max_weight == 0`).

<div class="ref-item" id="cache-Cache-with_capacity" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-with_capacity">cache.Cache.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1570" target="_blank" rel="noopener" title="cache.Cache.with_capacity on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.with_capacity<K: Eq + Hash, V>(config: Config, initial_entries: u64) -> Cache<K, V> fails { Error }
```

Creates a new bounded `Cache` and pre-allocates its arena and hash table for
`initial_entries` entries so initial population performs zero reallocations.

<div class="ref-item" id="cache-Cache-with_get_mut_at" data-of="cache.Cache"><a class="ref-name" href="#cache-Cache-with_get_mut_at">cache.Cache.with_get_mut_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood#L1411" target="_blank" rel="noopener" title="cache.Cache.with_get_mut_at on GitHub">pkg/cache/cache.blood ↗</a></div>

```blood sig
pub fn cache.Cache.with_get_mut_at<K: Eq + Hash, V, R>(mut c: Cache<K, V>, k: K, now_ns: u64, f: |mut V| -> R) -> Option<R>
```

Looks up `k` at `now_ns`, promotes/records access on hit, and runs `f` on the stored value
in place without cloning `V`.

</div>

<div class="ref-item" id="cache-Config"><a class="ref-name" href="#cache-Config">cache.Config</a><a class="ref-of" href="#of-cache-Config">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/types.blood#L38" target="_blank" rel="noopener" title="cache.Config on GitHub">pkg/cache/types.blood ↗</a></div>

```blood sig
pub struct cache.Config { max_entries: u64, max_weight: u64, ttl_ns: u64, tti_ns: u64, policy: Policy }
```

Configuration for `Cache` and `ShardedCache`.

At least one of `max_entries` or `max_weight` must be non-zero. Setting `ttl_ns` enables
uniform write-based expiration; setting `tti_ns` enables uniform idle-based expiration.
Per-entry TTL overrides (`put_with_ttl` / `put_weighted_with_ttl`) work regardless of
whether `ttl_ns` or `tti_ns` is set.

- `max_entries: u64`: Maximum number of live entries (`0` = no explicit count limit when `max_weight > 0`, still capped at `MAX_ENTRIES` per underlying `Cache`, i.e., per shard in `ShardedCache`).
- `max_weight: u64`: Maximum sum of live entry weights (`0` = disabled).
- `ttl_ns: u64`: Default time-to-live in nanoseconds after insert/overwrite (`0` = disabled).
- `tti_ns: u64`: Default time-to-idle in nanoseconds after read or write (`0` = disabled).
- `policy: Policy`: Eviction/admission policy (`Policy.Lru` by default).

<div class="ref-members" id="of-cache-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cache-Config-validate" data-of="cache.Config"><a class="ref-name" href="#cache-Config-validate">cache.Config.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/types.blood#L63" target="_blank" rel="noopener" title="cache.Config.validate on GitHub">pkg/cache/types.blood ↗</a></div>

```blood sig
pub fn cache.Config.validate(config: Config) fails { Error }
```

Validates `config`, failing with `Error.InvalidConfig` when neither `max_entries` nor
`max_weight` is positive or when `max_entries > MAX_ENTRIES`.

</div>

<div class="ref-item" id="cache-Loading"><a class="ref-name" href="#cache-Loading">cache.Loading</a><a class="ref-of" href="#of-cache-Loading">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/loading.blood#L238" target="_blank" rel="noopener" title="cache.Loading on GitHub">pkg/cache/loading.blood ↗</a></div>

```blood sig
pub struct cache.Loading<K, V, E>
```

Reference-counted, thread-safe loading cache.

Structurally linear: clone handles with `Loading.share` and consume every handle with
`Loading.release`. The last release frees all cached values, in-flight call states, and
any buffered refresh items.

`K.Eq` and `K.Hash` run while holding the internal raw `Semaphore` permit (`std.Clone` is
compiler-derived and cannot run user code). They must
be deterministic, consistent, non-reentrant, and non-trapping: a trap escaping `K.Eq` or
`K.Hash` across a recoverable `@export` boundary leaves the permit stranded and wedges
subsequent calls on this cache.

<div class="ref-members" id="of-cache-Loading">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cache-Loading-close" data-of="cache.Loading"><a class="ref-name" href="#cache-Loading-close">cache.Loading.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/loading.blood#L1562" target="_blank" rel="noopener" title="cache.Loading.close on GitHub">pkg/cache/loading.blood ↗</a></div>

```blood sig
pub fn cache.Loading.close<K: std.Portable, V: std.Portable + std.Shareable, E: std.Portable>(c: Loading<K, V, E>)
```

Signals all `Loading.run_refresher` workers to exit after any in-progress load finishes
and drains buffered refresh items. Idempotent. Subsequent stale hits prune any stale
queued marker and refresh inline while concurrent callers receive the stale value; any
remaining queued-flight metadata is swept once the last refresher exits (keeping `close`
free of `Eq + Hash` bounds).

Workers also exit when their enclosing task scope is cancelled (after any already-started
`load` completes, leaving the cache open); inside a `defer`, where scope cancellation is
suppressed, call `close` explicitly.

<div class="ref-item" id="cache-Loading-get" data-of="cache.Loading"><a class="ref-name" href="#cache-Loading-get">cache.Loading.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/loading.blood#L1648" target="_blank" rel="noopener" title="cache.Loading.get on GitHub">pkg/cache/loading.blood ↗</a></div>

```blood sig
pub fn cache.Loading.get<K: Eq + Hash + Clone + std.Portable, V: std.Portable + std.Shareable, E: Clone + std.Portable>(c: Loading<K, V, E>, key: K, now_ns: u64, load: K -> std.Result<V, E>) -> std.Result<std.sync.Shared<V>, E> fails { std.tasks.Cancelled }
```

Returns the cached `Shared<V>` for `key` at `now_ns`, or invokes `load(key)` with weight
`1` on a miss (coalescing concurrent callers on the same key).

The caller must release any returned `Ok(Shared<V>)`. Loader failures and cached negative
errors are returned as `Result.Err(E)`; pre-cancelled callers fail immediately with
`std.tasks.Cancelled` without mutating cache state, counters, or enqueueing refreshes, and
cancelled waiters fail with `std.tasks.Cancelled` without aborting the leader or caching
`Cancelled`.

<div class="ref-item" id="cache-Loading-get_weighted" data-of="cache.Loading"><a class="ref-name" href="#cache-Loading-get_weighted">cache.Loading.get_weighted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/loading.blood#L1677" target="_blank" rel="noopener" title="cache.Loading.get_weighted on GitHub">pkg/cache/loading.blood ↗</a></div>

```blood sig
pub fn cache.Loading.get_weighted<K: Eq + Hash + Clone + std.Portable, V: std.Portable + std.Shareable, E: Clone + std.Portable>(c: Loading<K, V, E>, key: K, now_ns: u64, load: K -> std.Result<(V, u64), E>) -> std.Result<std.sync.Shared<V>, E> fails { std.tasks.Cancelled }
```

Returns the cached `Shared<V>` for `key` at `now_ns`, or invokes `load(key)` returning
`(value, weight)` on a miss (coalescing concurrent callers on the same key).

In weight-only mode (`max_entries == 0`), a returned `weight` of `0` is charged as `1` so
retained entries remain strictly bounded by `max_weight`. If `max_weight > 0` and
`weight > max_weight`, or if `Policy.TinyLfu` rejects admission, the loaded `Shared<V>` is
still returned to the leader and waiters without being retained.

<div class="ref-item" id="cache-Loading-invalidate" data-of="cache.Loading"><a class="ref-name" href="#cache-Loading-invalidate">cache.Loading.invalidate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/loading.blood#L1603" target="_blank" rel="noopener" title="cache.Loading.invalidate on GitHub">pkg/cache/loading.blood ↗</a></div>

```blood sig
pub fn cache.Loading.invalidate<K: Eq + Hash + std.Portable, V: std.Portable + std.Shareable, E: std.Portable>(c: Loading<K, V, E>, key: K)
```

Removes `key` from the cache and detaches any in-flight load for `key` so a load started
before this call cannot write its result back. Displaced values and call states are
released outside the state lock.

<div class="ref-item" id="cache-Loading-new" data-of="cache.Loading"><a class="ref-name" href="#cache-Loading-new">cache.Loading.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/loading.blood#L1463" target="_blank" rel="noopener" title="cache.Loading.new on GitHub">pkg/cache/loading.blood ↗</a></div>

```blood sig
pub fn cache.Loading.new<K: Eq + Hash + std.Portable, V: std.Portable + std.Shareable, E: std.Portable>(config: Loading.Config) -> Loading<K, V, E> fails { Error }
```

Creates a new bounded `Loading` cache with `config`.

Fails with `Error.InvalidConfig` if `max_entries == 0 && max_weight == 0` or
`max_entries > MAX_ENTRIES`. When `stale_ns == 0` or `refresh_queue == 0`, no background
refresh channel is allocated and stale entries refresh inline.

<div class="ref-item" id="cache-Loading-release" data-of="cache.Loading"><a class="ref-name" href="#cache-Loading-release">cache.Loading.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/loading.blood#L1578" target="_blank" rel="noopener" title="cache.Loading.release on GitHub">pkg/cache/loading.blood ↗</a></div>

```blood sig
pub fn cache.Loading.release<K: std.Portable, V: std.Portable + std.Shareable, E: std.Portable>(move c: Loading<K, V, E>)
```

Releases one handle to `c`. The last handle disposes every cached `Shared<V>`, in-flight
call state, and buffered refresh item.

<div class="ref-item" id="cache-Loading-run_refresher" data-of="cache.Loading"><a class="ref-name" href="#cache-Loading-run_refresher">cache.Loading.run_refresher</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/loading.blood#L1707" target="_blank" rel="noopener" title="cache.Loading.run_refresher on GitHub">pkg/cache/loading.blood ↗</a></div>

```blood sig
pub fn cache.Loading.run_refresher<K: Eq + Hash + Clone + std.Portable, V: std.Portable + std.Shareable, E: Clone + std.Portable>(c: Loading<K, V, E>, now: () -> u64, load: K -> std.Result<V, E>)
```

Drains queued stale refreshes until `Loading.close` or cancellation of the enclosing
task scope (matching `std.sync.Channel.recv`), storing each refreshed value with weight
`1` at the timestamp returned by `now()`.

Returns immediately if `stale_ns == 0`, `refresh_queue == 0`, `c` is already closed, or
the enclosing scope is already cancelled; if cancellation arrives mid-refresh, the
already-started `load` finishes before the worker exits. When the last worker exits, remaining queued
refresh items and claims are drained so subsequent stale lookups refresh inline (leaving
`c` open if the exit was caused by scope cancellation rather than `close`). Inside a
`defer`, where scope cancellation is suppressed, call `Loading.close` explicitly.
Multiple workers may run concurrently over the same cache.

<div class="ref-item" id="cache-Loading-run_refresher_weighted" data-of="cache.Loading"><a class="ref-name" href="#cache-Loading-run_refresher_weighted">cache.Loading.run_refresher_weighted</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/loading.blood#L1751" target="_blank" rel="noopener" title="cache.Loading.run_refresher_weighted on GitHub">pkg/cache/loading.blood ↗</a></div>

```blood sig
pub fn cache.Loading.run_refresher_weighted<K: Eq + Hash + Clone + std.Portable, V: std.Portable + std.Shareable, E: Clone + std.Portable>(c: Loading<K, V, E>, now: () -> u64, load: K -> std.Result<(V, u64), E>)
```

Weighted variant of `Loading.run_refresher` where `load(key)` returns `(value, weight)`.

In weight-only mode (`max_entries == 0`), a returned `weight` of `0` is charged as `1` so
retained entries remain strictly bounded by `max_weight`. Exits on either `Loading.close`
or cancellation of the enclosing task scope once any already-started `load` finishes
(draining queued refresh
claims when the last worker exits so subsequent callers refresh inline; inside a `defer`,
where scope cancellation is suppressed, call `Loading.close` explicitly).

<div class="ref-item" id="cache-Loading-share" data-of="cache.Loading"><a class="ref-name" href="#cache-Loading-share">cache.Loading.share</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/loading.blood#L1531" target="_blank" rel="noopener" title="cache.Loading.share on GitHub">pkg/cache/loading.blood ↗</a></div>

```blood sig
pub fn cache.Loading.share<K: std.Portable, V: std.Portable + std.Shareable, E: std.Portable>(c: Loading<K, V, E>) -> Loading<K, V, E>
```

Returns another handle to the same `Loading` cache. Release every handle with
`Loading.release`.

<div class="ref-item" id="cache-Loading-stats" data-of="cache.Loading"><a class="ref-name" href="#cache-Loading-stats">cache.Loading.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/loading.blood#L1620" target="_blank" rel="noopener" title="cache.Loading.stats on GitHub">pkg/cache/loading.blood ↗</a></div>

```blood sig
pub fn cache.Loading.stats<K: std.Portable, V: std.Portable + std.Shareable, E: std.Portable>(c: Loading<K, V, E>) -> Loading.Stats
```

Returns a point-in-time snapshot of cumulative counters for `c`.

</div>

<div class="ref-item" id="cache-Loading-Config"><a class="ref-name" href="#cache-Loading-Config">cache.Loading.Config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/loading.blood#L59" target="_blank" rel="noopener" title="cache.Loading.Config on GitHub">pkg/cache/loading.blood ↗</a></div>

```blood sig
pub struct cache.Loading.Config { max_entries: u64, max_weight: u64, policy: cache.Policy, ttl_ns: u64, stale_ns: u64, retry_ns: u64, refresh_queue: u64 }
```

Configuration for `Loading`.

At least one of `max_entries` or `max_weight` must be non-zero, and `max_entries` must
not exceed `MAX_ENTRIES` (matching `Config.validate`).

- `max_entries: u64`: Maximum number of live cached entries (`0` = no explicit count limit when `max_weight > 0`, still capped at `MAX_ENTRIES`).
- `max_weight: u64`: Maximum sum of live entry weights (`0` = disabled). In weight-only mode (`max_entries == 0`), a returned weight of `0` is charged as `1` so retained entries remain strictly bounded by `max_weight`. Negative-cache failure entries carry weight `1` when weighted capacity is enabled.
- `policy: cache.Policy`: Eviction and admission policy (`Policy.Lru` by default).
- `ttl_ns: u64`: Freshness duration in nanoseconds measured from the commit timestamp (`now_ns` for foreground loads, `now()` after `load` for background refreshes). `0` marks stored values immediately stale even under backwards clocks (or uncached when `stale_ns == 0`).
- `stale_ns: u64`: Additional duration in nanoseconds past `ttl_ns` during which a stale value may still be served while refreshing (`0` = opt-out, hard TTL expiry).
- `retry_ns: u64`: Negative-cache duration for failed loads and retry backoff for failed stale refreshes in nanoseconds (`0` = disabled). If a failed stale refresh's backoff extends past the stale window, the stale value is still served until it expires and the failure is served as a cached negative error for the remainder of `retry_ns`. Due stale-to-negative transitions run eagerly before subsequent inserts (and lazily on read of that key): a retained failure is charged weight `1` without recording an extra cache hit (preserving LRU recency and TinyLFU frequency on eager flush; weight growth from `0` to `1` may still trigger ordinary segment rebalancing or capacity eviction) and the expired value is detached for release outside the state lock; if retry backoff has also elapsed, the entry is removed instead.
- `refresh_queue: u64`: Capacity of the bounded background refresh queue drained by `Loading.run_refresher` (`0` disables the background queue so stale entries refresh inline even when `stale_ns > 0`).

<div class="ref-item" id="cache-Loading-Stats"><a class="ref-name" href="#cache-Loading-Stats">cache.Loading.Stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/loading.blood#L101" target="_blank" rel="noopener" title="cache.Loading.Stats on GitHub">pkg/cache/loading.blood ↗</a></div>

```blood sig
pub struct cache.Loading.Stats { hits_fresh: u64, hits_stale: u64, hits_negative: u64, misses: u64, coalesced: u64, loads_ok: u64, loads_err: u64, refreshes_queued: u64, refreshes_dropped: u64 }
```

Cumulative operation counters for `Loading`.

Each non-cancelled `Loading.get` / `Loading.get_weighted` increments exactly one of
`hits_fresh`, `hits_stale`, `hits_negative`, `misses`, or `coalesced`. A pre-cancelled
lookup fails immediately without mutating cache state, counters, or refresh queues; a
waiter that joins a running flight and is cancelled while parked still counts toward
`coalesced`.

- `hits_fresh: u64`: Lookups answered directly from a fresh cached value.
- `hits_stale: u64`: Lookups that hit a stale cached value (including the caller that performs an inline refresh when no background refresher is running).
- `hits_negative: u64`: Lookups answered from a cached negative failure within `retry_ns`.
- `misses: u64`: Cache misses (or expired entries) that initiated a new leader load.
- `coalesced: u64`: Cache misses (or expired entries) that joined an already-running in-flight load.
- `loads_ok: u64`: Total loader invocations that returned `Result.Ok` (including background refreshes).
- `loads_err: u64`: Total loader invocations that returned `Result.Err` (including background refreshes).
- `refreshes_queued: u64`: Stale refreshes successfully enqueued onto the background refresh channel.
- `refreshes_dropped: u64`: Stale refreshes skipped because the background refresh queue was full.

<div class="ref-item" id="cache-Lru"><a class="ref-name" href="#cache-Lru">cache.Lru</a><a class="ref-of" href="#of-cache-Lru">26 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L31" target="_blank" rel="noopener" title="cache.Lru on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub struct cache.Lru<K, V>
```

Bounded generic Least-Recently-Used cache holding at most `max_entries` live entries.

Most-recently-used entries sit at `head`; least-recently-used entries sit at `tail`.
`Lru<K, V>` is `std.Portable` whenever `K: std.Portable` and `V: std.Portable`.

<div class="ref-members" id="of-cache-Lru">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cache-Lru-capacity" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-capacity">cache.Lru.capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L98" target="_blank" rel="noopener" title="cache.Lru.capacity on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.capacity<K, V>(c: Lru<K, V>) -> u64
```

Configured maximum entry capacity of `c`.

<div class="ref-item" id="cache-Lru-clear" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-clear">cache.Lru.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L131" target="_blank" rel="noopener" title="cache.Lru.clear on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.clear<K, V>(mut c: Lru<K, V>)
```

Removes all entries from `c`, keeping allocated storage for reuse.

<div class="ref-item" id="cache-Lru-contains" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-contains">cache.Lru.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L377" target="_blank" rel="noopener" title="cache.Lru.contains on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.contains<K: Eq + Hash, V>(c: Lru<K, V>, k: K) -> bool
```

Returns `true` if `k` is present in `c`, without changing recency order or stats.

<div class="ref-item" id="cache-Lru-get" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-get">cache.Lru.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L328" target="_blank" rel="noopener" title="cache.Lru.get on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.get<K: Eq + Hash, V: Clone>(mut c: Lru<K, V>, k: K) -> Option<V>
```

Looks up `k`, promotes it to MRU on hit, and returns a cloned/copied value (or `None`).

<div class="ref-item" id="cache-Lru-get_or_insert_with" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-get_or_insert_with">cache.Lru.get_or_insert_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L498" target="_blank" rel="noopener" title="cache.Lru.get_or_insert_with on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.get_or_insert_with<K: Eq + Hash, V: Clone>(mut c: Lru<K, V>, move k: K, make: || -> V fails E) -> V fails E
```

Looks up `k`, promoting and returning it on hit; on miss, invokes `make()`, inserts the
resulting value at MRU (evicting if full), and returns a clone. If `make` fails, `c` is
left unchanged (only `misses` increments).

<div class="ref-item" id="cache-Lru-get_str" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-get_str">cache.Lru.get_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L447" target="_blank" rel="noopener" title="cache.Lru.get_str on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.get_str<V: Clone>(mut c: Lru<str, V>, key: view str) -> Option<V>
```

Looks up borrowed `key` without allocating it, promotes it to MRU on hit, and returns a
cloned/copied value (or `None`).

<div class="ref-item" id="cache-Lru-is_empty" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-is_empty">cache.Lru.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L92" target="_blank" rel="noopener" title="cache.Lru.is_empty on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.is_empty<K, V>(c: Lru<K, V>) -> bool
```

Returns `true` when `c` holds zero entries.

<div class="ref-item" id="cache-Lru-keys_mru" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-keys_mru">cache.Lru.keys_mru</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L533" target="_blank" rel="noopener" title="cache.Lru.keys_mru on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.keys_mru<K: Clone, V>(c: Lru<K, V>) -> Vec<K>
```

Returns all keys in recency order from most-recently-used to least-recently-used.

<div class="ref-item" id="cache-Lru-len" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-len">cache.Lru.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L86" target="_blank" rel="noopener" title="cache.Lru.len on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.len<K, V>(c: Lru<K, V>) -> u64
```

Number of live entries currently in `c`.

<div class="ref-item" id="cache-Lru-new" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-new">cache.Lru.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L51" target="_blank" rel="noopener" title="cache.Lru.new on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.new<K: Eq + Hash, V>(max_entries: u64) -> Lru<K, V> fails { Error }
```

Creates a new bounded `Lru` cache holding at most `max_entries` entries.

Fails with `Error.InvalidConfig` if `max_entries == 0` or `max_entries > MAX_ENTRIES`.
Backing storage is allocated lazily on the first insert (or up front with
`Lru.with_capacity`).

<div class="ref-item" id="cache-Lru-peek" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-peek">cache.Lru.peek</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L361" target="_blank" rel="noopener" title="cache.Lru.peek on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.peek<K: Eq + Hash, V: Clone>(c: Lru<K, V>, k: K) -> Option<V>
```

Looks up `k` without changing recency order or stats, returning a cloned/copied value.

<div class="ref-item" id="cache-Lru-peek_lru" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-peek_lru">cache.Lru.peek_lru</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L485" target="_blank" rel="noopener" title="cache.Lru.peek_lru on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.peek_lru<K: Clone, V: Clone>(c: Lru<K, V>) -> Option<(K, V)>
```

Returns a cloned copy of the least-recently-used `(K, V)` pair without removing or
promoting it, or `None` if empty.

<div class="ref-item" id="cache-Lru-peek_mru" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-peek_mru">cache.Lru.peek_mru</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L491" target="_blank" rel="noopener" title="cache.Lru.peek_mru on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.peek_mru<K: Clone, V: Clone>(c: Lru<K, V>) -> Option<(K, V)>
```

Returns a cloned copy of the most-recently-used `(K, V)` pair without modifying `c`,
or `None` if empty.

<div class="ref-item" id="cache-Lru-peek_view" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-peek_view">cache.Lru.peek_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L369" target="_blank" rel="noopener" title="cache.Lru.peek_view on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.peek_view<K: Eq + Hash, V>(c: Lru<K, V>, k: K) -> Option<view V>
```

Borrows the value at `k` without cloning or updating recency order.

<div class="ref-item" id="cache-Lru-pop_lru" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-pop_lru">cache.Lru.pop_lru</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L473" target="_blank" rel="noopener" title="cache.Lru.pop_lru on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.pop_lru<K, V>(mut c: Lru<K, V>) -> Option<(K, V)>
```

Removes and returns the least-recently-used `(K, V)` entry, or `None` if empty.

<div class="ref-item" id="cache-Lru-promote" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-promote">cache.Lru.promote</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L384" target="_blank" rel="noopener" title="cache.Lru.promote on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.promote<K: Eq + Hash, V>(mut c: Lru<K, V>, k: K) -> bool
```

Moves `k` to MRU if present and returns `true`; returns `false` if absent.

<div class="ref-item" id="cache-Lru-push" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-push">cache.Lru.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L414" target="_blank" rel="noopener" title="cache.Lru.push on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.push<K: Eq + Hash, V>(mut c: Lru<K, V>, move k: K, move v: V) -> Option<(K, V)>
```

Inserts `(k, v)` at MRU, returning `Some((evicted_k, evicted_v))` if an existing entry was
displaced (either an overwritten old `(k, v)` or the evicted LRU tail), or `None` if the
cache grew without displacement.

<div class="ref-item" id="cache-Lru-put" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-put">cache.Lru.put</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L400" target="_blank" rel="noopener" title="cache.Lru.put on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.put<K: Eq + Hash, V>(mut c: Lru<K, V>, move k: K, move v: V) -> Option<V>
```

Inserts `(k, v)` at MRU, overwriting any existing value for `k` and returning the previous
value. If `c` is already at `max_entries`, evicts the least-recently-used entry in place.

<div class="ref-item" id="cache-Lru-put_str" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-put_str">cache.Lru.put_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L433" target="_blank" rel="noopener" title="cache.Lru.put_str on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.put_str<V>(mut c: Lru<str, V>, key: view str, move v: V) -> Option<V>
```

Inserts or updates a `str`-keyed `Lru` using a borrowed `view str`, allocating an owned
key only on a miss (zero string allocation on overwrite hits).

<div class="ref-item" id="cache-Lru-remove" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-remove">cache.Lru.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L453" target="_blank" rel="noopener" title="cache.Lru.remove on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.remove<K: Eq + Hash, V>(mut c: Lru<K, V>, k: K) -> Option<V>
```

Removes `k` from `c`, returning its owned value if present.

<div class="ref-item" id="cache-Lru-remove_entry" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-remove_entry">cache.Lru.remove_entry</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L462" target="_blank" rel="noopener" title="cache.Lru.remove_entry on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.remove_entry<K: Eq + Hash, V>(mut c: Lru<K, V>, k: K) -> Option<(K, V)>
```

Removes `k` from `c`, returning both its owned key and value if present.

<div class="ref-item" id="cache-Lru-reset_stats" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-reset_stats">cache.Lru.reset_stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L121" target="_blank" rel="noopener" title="cache.Lru.reset_stats on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.reset_stats<K, V>(mut c: Lru<K, V>)
```

Resets cumulative hit/miss/eviction counters on `c` to zero without modifying entries.

<div class="ref-item" id="cache-Lru-resize" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-resize">cache.Lru.resize</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L518" target="_blank" rel="noopener" title="cache.Lru.resize on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.resize<K, V>(mut c: Lru<K, V>, new_max_entries: u64) -> u64 fails { Error }
```

Updates the maximum entry capacity of `c`, evicting least-recently-used entries until
`c.len() <= new_max_entries`. Returns the number of entries evicted.

Fails with `Error.InvalidConfig` if `new_max_entries == 0` or `new_max_entries > MAX_ENTRIES`.

<div class="ref-item" id="cache-Lru-stats" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-stats">cache.Lru.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L103" target="_blank" rel="noopener" title="cache.Lru.stats on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.stats<K, V>(c: Lru<K, V>) -> Stats
```

Returns point-in-time occupancy and lifetime statistics for `c`.

<div class="ref-item" id="cache-Lru-with_capacity" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-with_capacity">cache.Lru.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L75" target="_blank" rel="noopener" title="cache.Lru.with_capacity on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.with_capacity<K: Eq + Hash, V>(max_entries: u64) -> Lru<K, V> fails { Error }
```

Creates a new bounded `Lru` cache and pre-allocates its entry arena and hash table for
`max_entries` entries so filling the cache performs zero reallocations.

Fails with `Error.InvalidConfig` if `max_entries == 0` or `max_entries > MAX_ENTRIES`.

<div class="ref-item" id="cache-Lru-with_get_mut" data-of="cache.Lru"><a class="ref-name" href="#cache-Lru-with_get_mut">cache.Lru.with_get_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood#L346" target="_blank" rel="noopener" title="cache.Lru.with_get_mut on GitHub">pkg/cache/lru.blood ↗</a></div>

```blood sig
pub fn cache.Lru.with_get_mut<K: Eq + Hash, V, R>(mut c: Lru<K, V>, k: K, f: |mut V| -> R) -> Option<R>
```

Looks up `k`, promotes it to MRU on hit, and runs `f` on the stored value in place without
cloning `V`. Returns `Some(r)` on hit or `None` on miss.

</div>

<div class="ref-item" id="cache-ShardedCache"><a class="ref-name" href="#cache-ShardedCache">cache.ShardedCache</a><a class="ref-of" href="#of-cache-ShardedCache">16 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L235" target="_blank" rel="noopener" title="cache.ShardedCache on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub struct cache.ShardedCache<K, V>
```

Concurrent sharded bounded `Cache` striped across `shards` 128-byte cache-line-padded
mutexes. Supports `Policy.Lru`, `Policy.TinyLfu`, weighted eviction, and TTL/TTI/custom
expiration per shard. `linear` (consume via `ShardedCache.close`); `Shareable + Portable`
whenever `K: Portable` and `V: Portable`.

<div class="ref-members" id="of-cache-ShardedCache">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cache-ShardedCache-clear" data-of="cache.ShardedCache"><a class="ref-name" href="#cache-ShardedCache-clear">cache.ShardedCache.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L364" target="_blank" rel="noopener" title="cache.ShardedCache.clear on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedCache.clear<K: std.Portable, V: std.Portable>(c: ShardedCache<K, V>)
```

Clears all shards sequentially.

<div class="ref-item" id="cache-ShardedCache-close" data-of="cache.ShardedCache"><a class="ref-name" href="#cache-ShardedCache-close">cache.ShardedCache.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L283" target="_blank" rel="noopener" title="cache.ShardedCache.close on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedCache.close<K: std.Portable, V: std.Portable>(move c: ShardedCache<K, V>)
```

Consumes `c`, cleanly closing and freeing every shard mutex and its underlying `Cache`.

<div class="ref-item" id="cache-ShardedCache-config" data-of="cache.ShardedCache"><a class="ref-name" href="#cache-ShardedCache-config">cache.ShardedCache.config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L296" target="_blank" rel="noopener" title="cache.ShardedCache.config on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedCache.config<K, V>(c: ShardedCache<K, V>) -> Config
```

Global `Config` this sharded cache was created with.

<div class="ref-item" id="cache-ShardedCache-len" data-of="cache.ShardedCache"><a class="ref-name" href="#cache-ShardedCache-len">cache.ShardedCache.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L329" target="_blank" rel="noopener" title="cache.ShardedCache.len on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedCache.len<K: std.Portable, V: std.Portable>(c: ShardedCache<K, V>) -> u64
```

Approximate live entry count summed across all shards.

<div class="ref-item" id="cache-ShardedCache-new" data-of="cache.ShardedCache"><a class="ref-name" href="#cache-ShardedCache-new">cache.ShardedCache.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L243" target="_blank" rel="noopener" title="cache.ShardedCache.new on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedCache.new<K: Eq + Hash + std.Portable, V: std.Portable>(config: Config, shards: u64) -> ShardedCache<K, V> fails { Error }
```

Creates a `ShardedCache` splitting `config.max_entries` and `config.max_weight` across
`shards` (power of two in `1..=MAX_SHARDS`; each enabled bound must be `>= shards`).

<div class="ref-item" id="cache-ShardedCache-next_expiry_ns" data-of="cache.ShardedCache"><a class="ref-name" href="#cache-ShardedCache-next_expiry_ns">cache.ShardedCache.next_expiry_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L344" target="_blank" rel="noopener" title="cache.ShardedCache.next_expiry_ns on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedCache.next_expiry_ns<K: std.Portable, V: std.Portable>(c: ShardedCache<K, V>) -> Option<u64>
```

Returns the earliest known expiration timestamp across all shards, or `None`.

<div class="ref-item" id="cache-ShardedCache-purge_expired" data-of="cache.ShardedCache"><a class="ref-name" href="#cache-ShardedCache-purge_expired">cache.ShardedCache.purge_expired</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L356" target="_blank" rel="noopener" title="cache.ShardedCache.purge_expired on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedCache.purge_expired<K: std.Portable, V: std.Portable>(c: ShardedCache<K, V>, now_ns: u64) -> u64
```

Eagerly purges expired entries across all shards at `now_ns`, returning total removed.

<div class="ref-item" id="cache-ShardedCache-reset_stats" data-of="cache.ShardedCache"><a class="ref-name" href="#cache-ShardedCache-reset_stats">cache.ShardedCache.reset_stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L339" target="_blank" rel="noopener" title="cache.ShardedCache.reset_stats on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedCache.reset_stats<K: std.Portable, V: std.Portable>(c: ShardedCache<K, V>)
```

Resets cumulative statistics on every shard sequentially.

<div class="ref-item" id="cache-ShardedCache-shard_at" data-of="cache.ShardedCache"><a class="ref-name" href="#cache-ShardedCache-shard_at">cache.ShardedCache.shard_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L309" target="_blank" rel="noopener" title="cache.ShardedCache.shard_at on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedCache.shard_at<K, V>(c: ShardedCache<K, V>, index: u64) -> view std.sync.Mutex<Cache<K, V>> from { c }
```

Borrows the `std.sync.Mutex<Cache<K, V>>` for shard `index`. Traps if `index >= shard_count`.

<div class="ref-item" id="cache-ShardedCache-shard_count" data-of="cache.ShardedCache"><a class="ref-name" href="#cache-ShardedCache-shard_count">cache.ShardedCache.shard_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L290" target="_blank" rel="noopener" title="cache.ShardedCache.shard_count on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedCache.shard_count<K, V>(c: ShardedCache<K, V>) -> u64
```

Number of shards in `c`.

<div class="ref-item" id="cache-ShardedCache-shard_for" data-of="cache.ShardedCache"><a class="ref-name" href="#cache-ShardedCache-shard_for">cache.ShardedCache.shard_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L317" target="_blank" rel="noopener" title="cache.ShardedCache.shard_for on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedCache.shard_for<K: Hash, V>(c: ShardedCache<K, V>, k: K) -> view std.sync.Mutex<Cache<K, V>> from { c }
```

Borrows the `std.sync.Mutex<Cache<K, V>>` owning `k`.

<div class="ref-item" id="cache-ShardedCache-shard_for_str" data-of="cache.ShardedCache"><a class="ref-name" href="#cache-ShardedCache-shard_for_str">cache.ShardedCache.shard_for_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L324" target="_blank" rel="noopener" title="cache.ShardedCache.shard_for_str on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedCache.shard_for_str<V>(c: ShardedCache<str, V>, key: view str) -> view std.sync.Mutex<Cache<str, V>> from { c }
```

Borrows the `std.sync.Mutex<Cache<str, V>>` owning borrowed `view str` key `key`.

<div class="ref-item" id="cache-ShardedCache-shard_index" data-of="cache.ShardedCache"><a class="ref-name" href="#cache-ShardedCache-shard_index">cache.ShardedCache.shard_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L303" target="_blank" rel="noopener" title="cache.ShardedCache.shard_index on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedCache.shard_index<K: Hash, V>(c: ShardedCache<K, V>, k: K) -> u64
```

Returns the shard index (`0..c.shard_count()`) that owns `k`.

<div class="ref-item" id="cache-ShardedCache-stats" data-of="cache.ShardedCache"><a class="ref-name" href="#cache-ShardedCache-stats">cache.ShardedCache.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L369" target="_blank" rel="noopener" title="cache.ShardedCache.stats on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedCache.stats<K: std.Portable, V: std.Portable>(c: ShardedCache<K, V>) -> Stats
```

Aggregated statistics summed across all shards (non-atomic snapshot across shards).

<div class="ref-item" id="cache-ShardedCache-weight" data-of="cache.ShardedCache"><a class="ref-name" href="#cache-ShardedCache-weight">cache.ShardedCache.weight</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L334" target="_blank" rel="noopener" title="cache.ShardedCache.weight on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedCache.weight<K: std.Portable, V: std.Portable>(c: ShardedCache<K, V>) -> u64
```

Approximate live weight summed across all shards.

<div class="ref-item" id="cache-ShardedCache-with_capacity" data-of="cache.ShardedCache"><a class="ref-name" href="#cache-ShardedCache-with_capacity">cache.ShardedCache.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L252" target="_blank" rel="noopener" title="cache.ShardedCache.with_capacity on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedCache.with_capacity<K: Eq + Hash + std.Portable, V: std.Portable>(config: Config, initial_entries: u64, shards: u64) -> ShardedCache<K, V> fails { Error }
```

Creates a `ShardedCache` and pre-allocates each shard's entry arena and hash table
for its share of `initial_entries` entries.

</div>

<div class="ref-item" id="cache-ShardedLru"><a class="ref-name" href="#cache-ShardedLru">cache.ShardedLru</a><a class="ref-of" href="#of-cache-ShardedLru">13 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L104" target="_blank" rel="noopener" title="cache.ShardedLru on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub struct cache.ShardedLru<K, V>
```

Concurrent sharded bounded LRU cache striped across `shards` 128-byte cache-line-padded
mutexes. `linear` (consume via `ShardedLru.close`); `Shareable + Portable` whenever
`K: Portable` and `V: Portable`.

<div class="ref-members" id="of-cache-ShardedLru">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="cache-ShardedLru-capacity" data-of="cache.ShardedLru"><a class="ref-name" href="#cache-ShardedLru-capacity">cache.ShardedLru.capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L170" target="_blank" rel="noopener" title="cache.ShardedLru.capacity on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedLru.capacity<K, V>(c: ShardedLru<K, V>) -> u64
```

Total configured entry capacity across all shards.

<div class="ref-item" id="cache-ShardedLru-clear" data-of="cache.ShardedLru"><a class="ref-name" href="#cache-ShardedLru-clear">cache.ShardedLru.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L208" target="_blank" rel="noopener" title="cache.ShardedLru.clear on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedLru.clear<K: std.Portable, V: std.Portable>(c: ShardedLru<K, V>)
```

Clears every shard sequentially.

<div class="ref-item" id="cache-ShardedLru-close" data-of="cache.ShardedLru"><a class="ref-name" href="#cache-ShardedLru-close">cache.ShardedLru.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L157" target="_blank" rel="noopener" title="cache.ShardedLru.close on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedLru.close<K: std.Portable, V: std.Portable>(move c: ShardedLru<K, V>)
```

Consumes `c`, cleanly closing and freeing every shard mutex and its underlying `Lru`.

<div class="ref-item" id="cache-ShardedLru-len" data-of="cache.ShardedLru"><a class="ref-name" href="#cache-ShardedLru-len">cache.ShardedLru.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L218" target="_blank" rel="noopener" title="cache.ShardedLru.len on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedLru.len<K: std.Portable, V: std.Portable>(c: ShardedLru<K, V>) -> u64
```

Approximate live entry count summed across all shards.

<div class="ref-item" id="cache-ShardedLru-new" data-of="cache.ShardedLru"><a class="ref-name" href="#cache-ShardedLru-new">cache.ShardedLru.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L141" target="_blank" rel="noopener" title="cache.ShardedLru.new on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedLru.new<K: Eq + Hash + std.Portable, V: std.Portable>(max_entries: u64, shards: u64) -> ShardedLru<K, V> fails { Error }
```

Creates a `ShardedLru` partitioning `max_entries` across `shards` (power of two in
`1..=MAX_SHARDS`, with `max_entries >= shards` and `max_entries <= MAX_ENTRIES`).

<div class="ref-item" id="cache-ShardedLru-reset_stats" data-of="cache.ShardedLru"><a class="ref-name" href="#cache-ShardedLru-reset_stats">cache.ShardedLru.reset_stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L213" target="_blank" rel="noopener" title="cache.ShardedLru.reset_stats on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedLru.reset_stats<K: std.Portable, V: std.Portable>(c: ShardedLru<K, V>)
```

Resets cumulative statistics on every shard sequentially.

<div class="ref-item" id="cache-ShardedLru-shard_at" data-of="cache.ShardedLru"><a class="ref-name" href="#cache-ShardedLru-shard_at">cache.ShardedLru.shard_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L183" target="_blank" rel="noopener" title="cache.ShardedLru.shard_at on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedLru.shard_at<K, V>(c: ShardedLru<K, V>, index: u64) -> view std.sync.Mutex<Lru<K, V>> from { c }
```

Borrows the `std.sync.Mutex<Lru<K, V>>` for shard `index`. Traps if `index >= shard_count`.

<div class="ref-item" id="cache-ShardedLru-shard_count" data-of="cache.ShardedLru"><a class="ref-name" href="#cache-ShardedLru-shard_count">cache.ShardedLru.shard_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L164" target="_blank" rel="noopener" title="cache.ShardedLru.shard_count on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedLru.shard_count<K, V>(c: ShardedLru<K, V>) -> u64
```

Number of shards in `c`.

<div class="ref-item" id="cache-ShardedLru-shard_for" data-of="cache.ShardedLru"><a class="ref-name" href="#cache-ShardedLru-shard_for">cache.ShardedLru.shard_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L196" target="_blank" rel="noopener" title="cache.ShardedLru.shard_for on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedLru.shard_for<K: Hash, V>(c: ShardedLru<K, V>, k: K) -> view std.sync.Mutex<Lru<K, V>> from { c }
```

Borrows the `std.sync.Mutex<Lru<K, V>>` owning `k`, routed by `shard_index_from_hash`.

Typical usage:
```blood
let v = std.sync.Mutex.with(c.shard_for(k), |mut s: cache.Lru<u64, u64>| { s.get(k) })
```

<div class="ref-item" id="cache-ShardedLru-shard_for_str" data-of="cache.ShardedLru"><a class="ref-name" href="#cache-ShardedLru-shard_for_str">cache.ShardedLru.shard_for_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L203" target="_blank" rel="noopener" title="cache.ShardedLru.shard_for_str on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedLru.shard_for_str<V>(c: ShardedLru<str, V>, key: view str) -> view std.sync.Mutex<Lru<str, V>> from { c }
```

Borrows the `std.sync.Mutex<Lru<str, V>>` owning borrowed `view str` key `key`.

<div class="ref-item" id="cache-ShardedLru-shard_index" data-of="cache.ShardedLru"><a class="ref-name" href="#cache-ShardedLru-shard_index">cache.ShardedLru.shard_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L177" target="_blank" rel="noopener" title="cache.ShardedLru.shard_index on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedLru.shard_index<K: Hash, V>(c: ShardedLru<K, V>, k: K) -> u64
```

Returns the shard index (`0..c.shard_count()`) that owns `k`.

<div class="ref-item" id="cache-ShardedLru-stats" data-of="cache.ShardedLru"><a class="ref-name" href="#cache-ShardedLru-stats">cache.ShardedLru.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L223" target="_blank" rel="noopener" title="cache.ShardedLru.stats on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedLru.stats<K: std.Portable, V: std.Portable>(c: ShardedLru<K, V>) -> Stats
```

Aggregated statistics summed across all shards (non-atomic snapshot across shards).

<div class="ref-item" id="cache-ShardedLru-with_capacity" data-of="cache.ShardedLru"><a class="ref-name" href="#cache-ShardedLru-with_capacity">cache.ShardedLru.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood#L149" target="_blank" rel="noopener" title="cache.ShardedLru.with_capacity on GitHub">pkg/cache/sharded.blood ↗</a></div>

```blood sig
pub fn cache.ShardedLru.with_capacity<K: Eq + Hash + std.Portable, V: std.Portable>(max_entries: u64, shards: u64) -> ShardedLru<K, V> fails { Error }
```

Creates a `ShardedLru` and pre-allocates every shard's entry arena and hash table up front.

</div>

<div class="ref-item" id="cache-Stats"><a class="ref-name" href="#cache-Stats">cache.Stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/types.blood#L72" target="_blank" rel="noopener" title="cache.Stats on GitHub">pkg/cache/types.blood ↗</a></div>

```blood sig
pub struct cache.Stats { entries: u64, weight: u64, hits: u64, misses: u64, inserts: u64, updates: u64, evicted_capacity: u64, evicted_expired: u64, rejected_oversized: u64, rejected_admission: u64, removed: u64 }
```

Point-in-time occupancy and lifetime counters for `Lru`, `Cache`, `ShardedLru`, and
`ShardedCache`.

- `entries: u64`: Number of currently cached entries.
- `weight: u64`: Current sum of live entry weights (equals `entries` for unweighted `Lru`).
- `hits: u64`: Total lookups that returned a live entry.
- `misses: u64`: Total lookups that missed (including lazy hits on expired entries).
- `inserts: u64`: Total new-key insertions admitted into the cache.
- `updates: u64`: Total in-place overwrites of existing live keys.
- `evicted_capacity: u64`: Total entries evicted to satisfy `max_entries` or `max_weight`.
- `evicted_expired: u64`: Total entries evicted because their TTL, TTI, or custom deadline elapsed.
- `rejected_oversized: u64`: Total inserts rejected because `weight > max_weight`.
- `rejected_admission: u64`: Total candidates rejected by the `Policy.TinyLfu` admission filter.
- `removed: u64`: Total entries explicitly removed via `remove` / `remove_entry` / `pop_lru`.


## Enums

<div class="ref-item" id="cache-Error"><a class="ref-name" href="#cache-Error">cache.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/types.blood#L54" target="_blank" rel="noopener" title="cache.Error on GitHub">pkg/cache/types.blood ↗</a></div>

```blood sig
pub enum cache.Error { InvalidConfig }
```

Errors returned when constructing or resizing a cache with invalid bounds.

- `InvalidConfig`: Configuration violates bounds (e.g. both `max_entries == 0` and `max_weight == 0`, `max_entries > MAX_ENTRIES`, `max_entries == 0` on `Lru`, or non-power-of-two / out-of-range shard count on `ShardedLru` / `ShardedCache`).

<div class="ref-item" id="cache-Policy"><a class="ref-name" href="#cache-Policy">cache.Policy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/types.blood#L20" target="_blank" rel="noopener" title="cache.Policy on GitHub">pkg/cache/types.blood ↗</a></div>

```blood sig
pub enum cache.Policy { Lru, TinyLfu }
```

Eviction and admission policy for `Cache` and `ShardedCache`.

- `Lru`: Exact O(1) Least-Recently-Used eviction. Lowest per-operation latency and fastest recovery after abrupt working-set shifts, but vulnerable to one-hit sequential scans.
- `TinyLfu`: Window-TinyLFU: a 1% admission Window LRU fronting an 80%/20% Protected/Probation segmented LRU gated by a 4-bit Count-Min Sketch with periodic halving. Strongly scan-resistant and higher hit rate on skewed Zipfian workloads, at modest sketch overhead and slower adaptation after abrupt working-set shifts.


## Constants

<div class="ref-item" id="cache-MAX_ENTRIES"><a class="ref-name" href="#cache-MAX_ENTRIES">cache.MAX_ENTRIES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/types.blood#L7" target="_blank" rel="noopener" title="cache.MAX_ENTRIES on GitHub">pkg/cache/types.blood ↗</a></div>

```blood sig
pub const cache.MAX_ENTRIES: u64
```

Maximum supported entry count (`2^31 - 1`), ensuring every slot index fits in `u32`
without colliding with the `NO_SLOT` sentinel (`0xffff_ffff`) and `slot + 1` fits in `u32`.

<div class="ref-item" id="cache-MAX_SHARDS"><a class="ref-name" href="#cache-MAX_SHARDS">cache.MAX_SHARDS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/types.blood#L10" target="_blank" rel="noopener" title="cache.MAX_SHARDS on GitHub">pkg/cache/types.blood ↗</a></div>

```blood sig
pub const cache.MAX_SHARDS: u64
```

Maximum shard count supported by `ShardedLru` and `ShardedCache` (power of two).


## Trait implementations

<p class="ref-impls"><code id="cache-Eq_for_Config">Eq for cache.Config</code> <code id="cache-Eq_for_Error">Eq for cache.Error</code> <code id="cache-Eq_for_Policy">Eq for cache.Policy</code> <code id="cache-Eq_for_Stats">Eq for cache.Stats</code> <code id="cache-Loading-Eq_for_Config">Eq for cache.Loading.Config</code> <code id="cache-Loading-Eq_for_Stats">Eq for cache.Loading.Stats</code> <code id="cache-Loading-Show_for_Config">Show for cache.Loading.Config</code> <code id="cache-Loading-Show_for_Stats">Show for cache.Loading.Stats</code> <code id="cache-Show_for_Config">Show for cache.Config</code> <code id="cache-Show_for_Error">Show for cache.Error</code> <code id="cache-Show_for_Policy">Show for cache.Policy</code> <code id="cache-Show_for_Stats">Show for cache.Stats</code></p>


## Files

| File | Items |
|---|---|
| [pkg/cache/cache.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/cache.blood) | 31 |
| [pkg/cache/loading.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/loading.blood) | 13 |
| [pkg/cache/lru.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/lru.blood) | 27 |
| [pkg/cache/sharded.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/sharded.blood) | 31 |
| [pkg/cache/types.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/cache/types.blood) | 7 |
