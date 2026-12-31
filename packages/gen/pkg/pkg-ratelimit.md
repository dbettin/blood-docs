---
title: ratelimit
description: Early. Token-bucket and GCRA rate limits. 129 public items.
---

```sh
blood pkg add ratelimit
```

This page has the README from [pkg/ratelimit](https://github.com/anomalyco/blood/tree/v0.0.29/pkg/ratelimit) at v0.0.29, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Pure-Blood, zero-`unsafe` token-bucket / GCRA rate limiting (`caps: []`; `test_caps: [.Scheduler]` for threaded tests). Supports exact rational replenishment rates, explicit monotonic timestamps, burst and weighted requests, pacing reservations with cancellation, keyed limiting with idle pruning and optional key caps, lock-free single-key concurrency, and cache-line-padded sharded concurrent keyed limiting.

## Types

| Type | Concurrency | Allocation | Highlights |
|---|---|---|---|
| `Limiter` | Value-owned (`Portable`) | Zero heap allocs | Exact 128-bit rational rates (`tokens / period_ns`, including `> 1 token/ns`), `allow`/`check`/`reserve`/`cancel`, live `set_rate`/`set_burst`, arbitrary `u64` timestamps |
| `AtomicLimiter` | Lock-free (`Portable + Shareable`) | Zero heap allocs | Single `CachePadded<Atomic<u64>>` GCRA TAT; lock-free `allow`, `allow_n`, `check`, `check_n`, `reserve`, `reserve_n` |
| `KeyedLimiter<K>` | Value-owned (`Portable`) | Zero allocs on hits | `std.Map<K, BucketState>` SwissTable, in-place updates, `retain_recent(now_ns)` idle pruning, optional `max_keys` with lazy eviction |
| `ShardedKeyedLimiter<K>` | Sharded lock-free hits (`Portable + Shareable`, structurally linear) | Zero allocs on hits | 32-stripe thread-indexed `Atomic<u32>` reader gate + flattened `Vec<Atomic<u64>>` fast table for `u64` and inline `str` (`<= 55` B, covering IPv4/IPv6/UUIDs/tenant IDs) hits, per-shard `CachePadded<Mutex<Shard<K>>>` fallback + Knuth Algorithm R deletion (zero tombstones) |

## Example

```blood show
let cfg: ratelimit.Config = ratelimit.Config.per_second(100, 10)
let lim: ratelimit.Limiter = ratelimit.Limiter.new(cfg)

if lim.allow(now_ns) {
    // admitted immediately
}

match lim.check_n(now_ns, 4) {
    .Allowed => {
        // consumed 4 tokens
    },
    .Denied { retry_after_ns } => {
        // Overflow-safe ceiling to HTTP Retry-After seconds (safe for 0 and std.u64.MAX).
        let retry_after_s = if retry_after_ns == 0 {
            0
        } else {
            (retry_after_ns - 1) / ratelimit.NS_PER_SEC + 1
        }
        // retry at max(now_ns, last_ns) + retry_after_ns (see Semantics below)
    },
    .ExceedsBurst => {
        // weight > burst or depleted zero-rate bucket
    },
}

match lim.reserve_n(now_ns, 2, 50 * ratelimit.NS_PER_MS) {
    .Reserved(res) => {
        // wait `res.wait_ns` (until `res.ready_at_ns`), or abort via `lim.cancel(now_ns, res)`
    },
    .Denied { retry_after_ns } => {
        // wait would exceed max_wait_ns
    },
    .ExceedsBurst => {},
}
```

## Semantics, Precision & Limitations

- **Explicit timestamps (`u64` nanoseconds):** No hidden ambient clock or OS syscalls. Backwards
  timestamps (`now_ns < last_ns`) never trap, underflow, or refund tokens. On a backwards `now_ns`,
  `retry_after_ns` is measured from `max(now_ns, last_ns)` in `Limiter`, `KeyedLimiter`, and
  `ShardedKeyedLimiter` overflow-map entries (where `last_ns` is the bucket's latest recorded
  timestamp; denials do not advance it, and migrating a key from the fast table, including on a
  denied reservation, initializes `last_ns` to `0`), from `max(now_ns, origin_ns)` in
  `AtomicLimiter`, and from `now_ns` on `ShardedKeyedLimiter` lock-free fast-table hits.
- **Overflow safety:** `Limiter` and `KeyedLimiter` use exact 128-bit rational nanosecond arithmetic (`RatTime`) with zero floats across the full `u64` range of `tokens`, `period_ns`, `burst`, `weight`, `now_ns`, and `max_wait_ns`.
- **`AtomicLimiter` precision & horizon:**
  - Exact for `Rate.unlimited()`, `Rate.zero()`, every `1 / tau_ns` rate, and reduced rational rates with numerator `<= 1024` whose `burst * period_ns` fits in `u64`.
  - Larger coprime numerators (`> 1024`) fall back to conservative ceiling nanoseconds per token (`ceil(den / num)`) so admitted throughput never exceeds the configured rate.
  - Lock-free single-word TAT covers `u64.MAX / scale` nanoseconds from `origin_ns` (~584 years at `scale == 1`); timestamps past that horizon fail closed with `Decision.ExceedsBurst` without trapping or over-admitting.
  - Lock-free `AtomicLimiter` does not expose `cancel` or live `set_rate`/`set_burst`; wrap `Limiter` in `std.sync.Shared<std.sync.Mutex<Limiter>>` when multi-threaded `cancel` or live reconfiguration is needed.
- **HashDoS note for keyed limiters:** `KeyedLimiter<K>` and `ShardedKeyedLimiter<K>` back their buckets with `std.Map` (unseeded `std.Hash`), matching `pkg/pool/KeyedPool`, to stay `caps: []` and support arbitrary `K: Eq + Hash`. When keying on untrusted internet strings, enforce a `max_keys` cap or pre-hash keys with `std.crypto.SipKey` at the boundary.
- **Sharded concurrency & fast-table sizing:** Direct methods are provided for `u64` (`allow_u64`, `check_u64_n`, `reserve_u64_n`, `cancel_u64`, `retain_recent_u64`, `remove_u64`, `available_tokens_u64`) and `str` (`*_str`). Existing-key hits for `u64` (`!= u64.MAX`) and inline `str` (`<= 55` bytes) run lock-free on the thread's local reader stripe; strings `> 55` bytes, `u64.MAX`, pacing reservations/cancels, extreme timestamps, and keys spilling past the fast table's 75% load ceiling route cleanly to the per-shard `Mutex<Shard<K>>` overflow map. Use `with_capacity(config, expected_keys)` when tracking more than ~3,000 `u64` keys (or ~1,500 `str` keys) so hot keys stay in the lock-free fast table. Any other concrete `K: Eq + Hash + Clone + Portable` uses `std.sync.Mutex.with(lim.shard_for(k), |mut sh| ...)`. Dispose `ShardedKeyedLimiter` with `.release()`.

## Files

- `types.blood` — `Rate`, `Config`, `KeyedConfig`, `Error`, `Decision`, `Reservation`, `ReserveDecision`
- `math.blood` — exact 128-bit rational nanosecond arithmetic, `RateParams`, `BucketState`
- `limiter.blood` — `Limiter`
- `atomic.blood` — lock-free `AtomicLimiter`
- `keyed.blood` — `KeyedLimiter<K>`
- `sharded.blood` — `Shard<K>` and `ShardedKeyedLimiter<K>`
- `limiter_tests.blood`, `atomic_tests.blood`, `keyed_tests.blood`, `model_tests.blood` — unit, overflow, zero-alloc `@budget`, threaded contention, and `pkg/verify` exhaustive model, differential property, and Wing–Gong linearizability tests

## Verification

```sh
blood check pkg/ratelimit/
blood lint pkg/ratelimit/
blood test pkg/ratelimit/
blood test --release pkg/ratelimit/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="ratelimit-AtomicLimiter"><a class="ref-name" href="#ratelimit-AtomicLimiter">ratelimit.AtomicLimiter</a><a class="ref-of" href="#of-ratelimit-AtomicLimiter">13 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/atomic.blood#L31" target="_blank" rel="noopener" title="ratelimit.AtomicLimiter on GitHub">pkg/ratelimit/atomic.blood ↗</a></div>

```blood sig
pub struct ratelimit.AtomicLimiter
```

Lock-free concurrent single-key rate limiter (`Portable + Shareable`, zero heap allocations).

Uses a cache-line-padded `Atomic<u64>` GCRA theoretical arrival time (TAT) relative to an
immutable origin timestamp so multiple threads can call `allow`, `allow_n`, `check`, `check_n`,
`reserve`, and `reserve_n` concurrently via shared borrow (`&` / `Shared<AtomicLimiter>`) with
zero mutex contention.

Precision and horizon:
- Exact for `Rate.unlimited`, `Rate.zero`, every `1 / tau_ns` rate (including `Rate.every`
  and standard `per_second` / `per_minute` / `per_hour` rates), and reduced rational rates with
  numerator `<= 1024` whose `burst * period_ns` fits in `u64`.
- Reduced rational rates with numerator `> 1024` use conservative ceiling nanoseconds per token
  (`ceil(den / num)`) so admitted throughput never exceeds the configured rate.
- Timestamps must stay within `u64.MAX / scale` nanoseconds of `origin_ns` (~584 years when
  `scale == 1`); requests past that horizon fail closed with `Decision.ExceedsBurst` without
  trapping or wrapping.

<div class="ref-members" id="of-ratelimit-AtomicLimiter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="ratelimit-AtomicLimiter-allow" data-of="ratelimit.AtomicLimiter"><a class="ref-name" href="#ratelimit-AtomicLimiter-allow">ratelimit.AtomicLimiter.allow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/atomic.blood#L179" target="_blank" rel="noopener" title="ratelimit.AtomicLimiter.allow on GitHub">pkg/ratelimit/atomic.blood ↗</a></div>

```blood sig
pub fn ratelimit.AtomicLimiter.allow(lim: AtomicLimiter, now_ns: u64) -> bool
```

Lock-free single-token check (`weight == 1`, `max_wait == 0`), returning `true` if admitted.

<div class="ref-item" id="ratelimit-AtomicLimiter-allow_n" data-of="ratelimit.AtomicLimiter"><a class="ref-name" href="#ratelimit-AtomicLimiter-allow_n">ratelimit.AtomicLimiter.allow_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/atomic.blood#L217" target="_blank" rel="noopener" title="ratelimit.AtomicLimiter.allow_n on GitHub">pkg/ratelimit/atomic.blood ↗</a></div>

```blood sig
pub fn ratelimit.AtomicLimiter.allow_n(lim: AtomicLimiter, now_ns: u64, weight: u64) -> bool
```

Lock-free weighted check, returning `true` if admitted.

<div class="ref-item" id="ratelimit-AtomicLimiter-available_tokens" data-of="ratelimit.AtomicLimiter"><a class="ref-name" href="#ratelimit-AtomicLimiter-available_tokens">ratelimit.AtomicLimiter.available_tokens</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/atomic.blood#L566" target="_blank" rel="noopener" title="ratelimit.AtomicLimiter.available_tokens on GitHub">pkg/ratelimit/atomic.blood ↗</a></div>

```blood sig
pub fn ratelimit.AtomicLimiter.available_tokens(lim: AtomicLimiter, now_ns: u64) -> u64
```

Returns an approximate point-in-time snapshot of whole tokens available at `now_ns`.

Accounts for `u64` burst-tick clamping before the lazy origin latches and remaining tick
headroom below `std.u64.MAX` afterward, returning `0` once past the single-word horizon.

<div class="ref-item" id="ratelimit-AtomicLimiter-burst" data-of="ratelimit.AtomicLimiter"><a class="ref-name" href="#ratelimit-AtomicLimiter-burst">ratelimit.AtomicLimiter.burst</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/atomic.blood#L143" target="_blank" rel="noopener" title="ratelimit.AtomicLimiter.burst on GitHub">pkg/ratelimit/atomic.blood ↗</a></div>

```blood sig
pub fn ratelimit.AtomicLimiter.burst(lim: AtomicLimiter) -> u64
```

Returns `lim`'s burst capacity.

<div class="ref-item" id="ratelimit-AtomicLimiter-check" data-of="ratelimit.AtomicLimiter"><a class="ref-name" href="#ratelimit-AtomicLimiter-check">ratelimit.AtomicLimiter.check</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/atomic.blood#L259" target="_blank" rel="noopener" title="ratelimit.AtomicLimiter.check on GitHub">pkg/ratelimit/atomic.blood ↗</a></div>

```blood sig
pub fn ratelimit.AtomicLimiter.check(lim: AtomicLimiter, now_ns: u64) -> Decision
```

Lock-free single-token check returning `Decision` with exact `retry_after_ns` on denial.

<div class="ref-item" id="ratelimit-AtomicLimiter-check_n" data-of="ratelimit.AtomicLimiter"><a class="ref-name" href="#ratelimit-AtomicLimiter-check_n">ratelimit.AtomicLimiter.check_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/atomic.blood#L265" target="_blank" rel="noopener" title="ratelimit.AtomicLimiter.check_n on GitHub">pkg/ratelimit/atomic.blood ↗</a></div>

```blood sig
pub fn ratelimit.AtomicLimiter.check_n(lim: AtomicLimiter, now_ns: u64, weight: u64) -> Decision
```

Lock-free weighted check returning `Decision` with exact `retry_after_ns` on denial.

<div class="ref-item" id="ratelimit-AtomicLimiter-config" data-of="ratelimit.AtomicLimiter"><a class="ref-name" href="#ratelimit-AtomicLimiter-config">ratelimit.AtomicLimiter.config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/atomic.blood#L131" target="_blank" rel="noopener" title="ratelimit.AtomicLimiter.config on GitHub">pkg/ratelimit/atomic.blood ↗</a></div>

```blood sig
pub fn ratelimit.AtomicLimiter.config(lim: AtomicLimiter) -> Config
```

Returns `lim`'s configuration.

<div class="ref-item" id="ratelimit-AtomicLimiter-new" data-of="ratelimit.AtomicLimiter"><a class="ref-name" href="#ratelimit-AtomicLimiter-new">ratelimit.AtomicLimiter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/atomic.blood#L85" target="_blank" rel="noopener" title="ratelimit.AtomicLimiter.new on GitHub">pkg/ratelimit/atomic.blood ↗</a></div>

```blood sig
pub fn ratelimit.AtomicLimiter.new(config: Config) -> AtomicLimiter
```

Creates a new lock-free `AtomicLimiter` that lazily latches its origin timestamp on first
use (so arbitrary starting timestamps including values near `std.u64.MAX` work seamlessly).

<div class="ref-item" id="ratelimit-AtomicLimiter-rate" data-of="ratelimit.AtomicLimiter"><a class="ref-name" href="#ratelimit-AtomicLimiter-rate">ratelimit.AtomicLimiter.rate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/atomic.blood#L137" target="_blank" rel="noopener" title="ratelimit.AtomicLimiter.rate on GitHub">pkg/ratelimit/atomic.blood ↗</a></div>

```blood sig
pub fn ratelimit.AtomicLimiter.rate(lim: AtomicLimiter) -> Rate
```

Returns `lim`'s replenishment rate.

<div class="ref-item" id="ratelimit-AtomicLimiter-reserve" data-of="ratelimit.AtomicLimiter"><a class="ref-name" href="#ratelimit-AtomicLimiter-reserve">ratelimit.AtomicLimiter.reserve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/atomic.blood#L385" target="_blank" rel="noopener" title="ratelimit.AtomicLimiter.reserve on GitHub">pkg/ratelimit/atomic.blood ↗</a></div>

```blood sig
pub fn ratelimit.AtomicLimiter.reserve(lim: AtomicLimiter, now_ns: u64, max_wait_ns: u64) -> ReserveDecision
```

Lock-free single-token pacing reservation with maximum acceptable wait `max_wait_ns`.

<div class="ref-item" id="ratelimit-AtomicLimiter-reserve_n" data-of="ratelimit.AtomicLimiter"><a class="ref-name" href="#ratelimit-AtomicLimiter-reserve_n">ratelimit.AtomicLimiter.reserve_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/atomic.blood#L391" target="_blank" rel="noopener" title="ratelimit.AtomicLimiter.reserve_n on GitHub">pkg/ratelimit/atomic.blood ↗</a></div>

```blood sig
pub fn ratelimit.AtomicLimiter.reserve_n(lim: AtomicLimiter, now_ns: u64, weight: u64, max_wait_ns: u64) -> ReserveDecision
```

Lock-free weighted pacing reservation with maximum acceptable wait `max_wait_ns`.

<div class="ref-item" id="ratelimit-AtomicLimiter-reset" data-of="ratelimit.AtomicLimiter"><a class="ref-name" href="#ratelimit-AtomicLimiter-reset">ratelimit.AtomicLimiter.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/atomic.blood#L603" target="_blank" rel="noopener" title="ratelimit.AtomicLimiter.reset on GitHub">pkg/ratelimit/atomic.blood ↗</a></div>

```blood sig
pub fn ratelimit.AtomicLimiter.reset(lim: AtomicLimiter)
```

Resets `lim`'s token state to full (retaining its configuration and origin timestamp).

<div class="ref-item" id="ratelimit-AtomicLimiter-with_origin" data-of="ratelimit.AtomicLimiter"><a class="ref-name" href="#ratelimit-AtomicLimiter-with_origin">ratelimit.AtomicLimiter.with_origin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/atomic.blood#L109" target="_blank" rel="noopener" title="ratelimit.AtomicLimiter.with_origin on GitHub">pkg/ratelimit/atomic.blood ↗</a></div>

```blood sig
pub fn ratelimit.AtomicLimiter.with_origin(config: Config, origin_ns: u64) -> AtomicLimiter
```

Creates a new lock-free `AtomicLimiter` with an explicit pre-latched `origin_ns` timestamp.

Timestamps passed to `allow`/`check`/`reserve` earlier than `origin_ns` are clamped to
`origin_ns` without underflow.

</div>

<div class="ref-item" id="ratelimit-Config"><a class="ref-name" href="#ratelimit-Config">ratelimit.Config</a><a class="ref-of" href="#of-ratelimit-Config">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L146" target="_blank" rel="noopener" title="ratelimit.Config on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub struct ratelimit.Config { rate: Rate, burst: u64 }
```

Configuration for single-key `Limiter` and `AtomicLimiter`.

- `rate: Rate`: Token replenishment rate.
- `burst: u64`: Maximum token capacity (burst size). A burst of `0` denies all non-zero requests when `rate` is finite.

<div class="ref-members" id="of-ratelimit-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="ratelimit-Config-every" data-of="ratelimit.Config"><a class="ref-name" href="#ratelimit-Config-every">ratelimit.Config.every</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L161" target="_blank" rel="noopener" title="ratelimit.Config.every on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Config.every(interval_ns: u64, burst: u64) -> Config fails { Error }
```

Constructs a `Config` with 1 token per `interval_ns` and `burst` capacity.

<div class="ref-item" id="ratelimit-Config-per_second" data-of="ratelimit.Config"><a class="ref-name" href="#ratelimit-Config-per_second">ratelimit.Config.per_second</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L156" target="_blank" rel="noopener" title="ratelimit.Config.per_second on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Config.per_second(tokens_per_sec: u64, burst: u64) -> Config
```

Constructs a `Config` with `tokens_per_sec` replenishment and `burst` capacity.

<div class="ref-item" id="ratelimit-Config-unlimited" data-of="ratelimit.Config"><a class="ref-name" href="#ratelimit-Config-unlimited">ratelimit.Config.unlimited</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L167" target="_blank" rel="noopener" title="ratelimit.Config.unlimited on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Config.unlimited() -> Config
```

Constructs an unlimited `Config` admitting all requests immediately.

</div>

<div class="ref-item" id="ratelimit-KeyedConfig"><a class="ref-name" href="#ratelimit-KeyedConfig">ratelimit.KeyedConfig</a><a class="ref-of" href="#of-ratelimit-KeyedConfig">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L173" target="_blank" rel="noopener" title="ratelimit.KeyedConfig on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub struct ratelimit.KeyedConfig { rate: Rate, burst: u64, max_keys: u64, shards: u64 }
```

Configuration for keyed rate limiters (`KeyedLimiter` and `ShardedKeyedLimiter`).

- `rate: Rate`: Per-key token replenishment rate.
- `burst: u64`: Per-key burst capacity.
- `max_keys: u64`: Optional cap on simultaneously tracked active keys (`0` = unlimited).
- `shards: u64`: Shard count for `ShardedKeyedLimiter` (`0` = `DEFAULT_SHARDS`; must be a power of two in `1..=MAX_SHARDS`). Ignored by single-threaded `KeyedLimiter`.

<div class="ref-members" id="of-ratelimit-KeyedConfig">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="ratelimit-KeyedConfig-per_second" data-of="ratelimit.KeyedConfig"><a class="ref-name" href="#ratelimit-KeyedConfig-per_second">ratelimit.KeyedConfig.per_second</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L188" target="_blank" rel="noopener" title="ratelimit.KeyedConfig.per_second on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedConfig.per_second(tokens_per_sec: u64, burst: u64) -> KeyedConfig
```

Constructs a `KeyedConfig` with `tokens_per_sec` per key, `burst` capacity, unlimited keys,
and default shards.

<div class="ref-item" id="ratelimit-KeyedConfig-validate" data-of="ratelimit.KeyedConfig"><a class="ref-name" href="#ratelimit-KeyedConfig-validate">ratelimit.KeyedConfig.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L194" target="_blank" rel="noopener" title="ratelimit.KeyedConfig.validate on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedConfig.validate(config: KeyedConfig) fails { Error }
```

Validates `config`, failing with `Error.InvalidConfig` if `shards` is non-zero and not a
power of two in `1..=MAX_SHARDS`.

</div>

<div class="ref-item" id="ratelimit-KeyedLimiter"><a class="ref-name" href="#ratelimit-KeyedLimiter">ratelimit.KeyedLimiter</a><a class="ref-of" href="#of-ratelimit-KeyedLimiter">16 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood#L12" target="_blank" rel="noopener" title="ratelimit.KeyedLimiter on GitHub">pkg/ratelimit/keyed.blood ↗</a></div>

```blood sig
pub struct ratelimit.KeyedLimiter<K>
```

Per-key rate limiter backed by `std.Map<K, BucketState>` with in-place updates on existing
keys (zero key clone and zero allocation on hits), optional `max_keys` cap, and `retain_recent`
idle-bucket pruning.

Note on HashDoS: `KeyedLimiter<K>` uses `std.Map` (unseeded `std.Hash`), matching
`pkg/pool/KeyedPool`, so it accepts any `K: Eq + Hash` with `caps: []` and zero startup
syscalls. See `pkg/ratelimit/README.md` before keying on untrusted internet strings without a
`max_keys` cap.

<div class="ref-members" id="of-ratelimit-KeyedLimiter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="ratelimit-KeyedLimiter-allow" data-of="ratelimit.KeyedLimiter"><a class="ref-name" href="#ratelimit-KeyedLimiter-allow">ratelimit.KeyedLimiter.allow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood#L107" target="_blank" rel="noopener" title="ratelimit.KeyedLimiter.allow on GitHub">pkg/ratelimit/keyed.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedLimiter.allow<K: Eq + Hash + Clone>(mut lim: KeyedLimiter<K>, key: K, now_ns: u64) -> bool fails { Error }
```

Attempts to consume `1` token for `key` at `now_ns`, returning `true` if admitted.

Fails with `Error.KeyLimitReached` only when `config.max_keys > 0` and inserting a new key
would exceed `max_keys` even after pruning idle buckets.

<div class="ref-item" id="ratelimit-KeyedLimiter-allow_n" data-of="ratelimit.KeyedLimiter"><a class="ref-name" href="#ratelimit-KeyedLimiter-allow_n">ratelimit.KeyedLimiter.allow_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood#L134" target="_blank" rel="noopener" title="ratelimit.KeyedLimiter.allow_n on GitHub">pkg/ratelimit/keyed.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedLimiter.allow_n<K: Eq + Hash + Clone>(mut lim: KeyedLimiter<K>, key: K, now_ns: u64, weight: u64) -> bool fails { Error }
```

Attempts to consume `weight` tokens for `key` at `now_ns`, returning `true` if admitted.

<div class="ref-item" id="ratelimit-KeyedLimiter-available_tokens" data-of="ratelimit.KeyedLimiter"><a class="ref-name" href="#ratelimit-KeyedLimiter-available_tokens">ratelimit.KeyedLimiter.available_tokens</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood#L258" target="_blank" rel="noopener" title="ratelimit.KeyedLimiter.available_tokens on GitHub">pkg/ratelimit/keyed.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedLimiter.available_tokens<K: Eq + Hash>(lim: KeyedLimiter<K>, key: K, now_ns: u64) -> u64
```

Returns whole tokens currently available for `key` at `now_ns` (`burst` when absent,
`std.u64.MAX` for `Rate.unlimited`).

<div class="ref-item" id="ratelimit-KeyedLimiter-cancel" data-of="ratelimit.KeyedLimiter"><a class="ref-name" href="#ratelimit-KeyedLimiter-cancel">ratelimit.KeyedLimiter.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood#L241" target="_blank" rel="noopener" title="ratelimit.KeyedLimiter.cancel on GitHub">pkg/ratelimit/keyed.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedLimiter.cancel<K: Eq + Hash>(mut lim: KeyedLimiter<K>, key: K, now_ns: u64, reservation: Reservation)
```

Cancels a previously granted `Reservation` for `key` at `now_ns`.

<div class="ref-item" id="ratelimit-KeyedLimiter-check" data-of="ratelimit.KeyedLimiter"><a class="ref-name" href="#ratelimit-KeyedLimiter-check">ratelimit.KeyedLimiter.check</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood#L145" target="_blank" rel="noopener" title="ratelimit.KeyedLimiter.check on GitHub">pkg/ratelimit/keyed.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedLimiter.check<K: Eq + Hash + Clone>(mut lim: KeyedLimiter<K>, key: K, now_ns: u64) -> Decision fails { Error }
```

Checks and consumes `1` token for `key` at `now_ns`, returning `Decision`.

<div class="ref-item" id="ratelimit-KeyedLimiter-check_n" data-of="ratelimit.KeyedLimiter"><a class="ref-name" href="#ratelimit-KeyedLimiter-check_n">ratelimit.KeyedLimiter.check_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood#L154" target="_blank" rel="noopener" title="ratelimit.KeyedLimiter.check_n on GitHub">pkg/ratelimit/keyed.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedLimiter.check_n<K: Eq + Hash + Clone>(mut lim: KeyedLimiter<K>, key: K, now_ns: u64, weight: u64) -> Decision fails { Error }
```

Checks and consumes `weight` tokens for `key` at `now_ns`, returning `Decision`.

<div class="ref-item" id="ratelimit-KeyedLimiter-clear" data-of="ratelimit.KeyedLimiter"><a class="ref-name" href="#ratelimit-KeyedLimiter-clear">ratelimit.KeyedLimiter.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood#L86" target="_blank" rel="noopener" title="ratelimit.KeyedLimiter.clear on GitHub">pkg/ratelimit/keyed.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedLimiter.clear<K>(mut lim: KeyedLimiter<K>)
```

Removes all tracked keys from `lim` while retaining allocated map capacity.

<div class="ref-item" id="ratelimit-KeyedLimiter-config" data-of="ratelimit.KeyedLimiter"><a class="ref-name" href="#ratelimit-KeyedLimiter-config">ratelimit.KeyedLimiter.config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood#L53" target="_blank" rel="noopener" title="ratelimit.KeyedLimiter.config on GitHub">pkg/ratelimit/keyed.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedLimiter.config<K>(lim: KeyedLimiter<K>) -> KeyedConfig
```

Returns `lim`'s configuration.

<div class="ref-item" id="ratelimit-KeyedLimiter-is_empty" data-of="ratelimit.KeyedLimiter"><a class="ref-name" href="#ratelimit-KeyedLimiter-is_empty">ratelimit.KeyedLimiter.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood#L65" target="_blank" rel="noopener" title="ratelimit.KeyedLimiter.is_empty on GitHub">pkg/ratelimit/keyed.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedLimiter.is_empty<K>(lim: KeyedLimiter<K>) -> bool
```

Returns `true` when `lim` holds zero tracked keys.

<div class="ref-item" id="ratelimit-KeyedLimiter-len" data-of="ratelimit.KeyedLimiter"><a class="ref-name" href="#ratelimit-KeyedLimiter-len">ratelimit.KeyedLimiter.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood#L59" target="_blank" rel="noopener" title="ratelimit.KeyedLimiter.len on GitHub">pkg/ratelimit/keyed.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedLimiter.len<K>(lim: KeyedLimiter<K>) -> u64
```

Returns the number of currently tracked keys in `lim`.

<div class="ref-item" id="ratelimit-KeyedLimiter-new" data-of="ratelimit.KeyedLimiter"><a class="ref-name" href="#ratelimit-KeyedLimiter-new">ratelimit.KeyedLimiter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood#L19" target="_blank" rel="noopener" title="ratelimit.KeyedLimiter.new on GitHub">pkg/ratelimit/keyed.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedLimiter.new<K: Eq + Hash>(config: KeyedConfig) -> KeyedLimiter<K> fails { Error }
```

Creates a new empty `KeyedLimiter` after validating `config`.

<div class="ref-item" id="ratelimit-KeyedLimiter-remove" data-of="ratelimit.KeyedLimiter"><a class="ref-name" href="#ratelimit-KeyedLimiter-remove">ratelimit.KeyedLimiter.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood#L81" target="_blank" rel="noopener" title="ratelimit.KeyedLimiter.remove on GitHub">pkg/ratelimit/keyed.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedLimiter.remove<K: Eq + Hash>(mut lim: KeyedLimiter<K>, key: K) -> bool
```

Removes `key`'s tracked bucket if present, returning `true` if it existed.

<div class="ref-item" id="ratelimit-KeyedLimiter-reserve" data-of="ratelimit.KeyedLimiter"><a class="ref-name" href="#ratelimit-KeyedLimiter-reserve">ratelimit.KeyedLimiter.reserve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood#L187" target="_blank" rel="noopener" title="ratelimit.KeyedLimiter.reserve on GitHub">pkg/ratelimit/keyed.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedLimiter.reserve<K: Eq + Hash + Clone>(mut lim: KeyedLimiter<K>, key: K, now_ns: u64, max_wait_ns: u64) -> ReserveDecision fails { Error }
```

Reserves `1` token for `key` at `now_ns` if ready within `max_wait_ns`.

<div class="ref-item" id="ratelimit-KeyedLimiter-reserve_n" data-of="ratelimit.KeyedLimiter"><a class="ref-name" href="#ratelimit-KeyedLimiter-reserve_n">ratelimit.KeyedLimiter.reserve_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood#L197" target="_blank" rel="noopener" title="ratelimit.KeyedLimiter.reserve_n on GitHub">pkg/ratelimit/keyed.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedLimiter.reserve_n<K: Eq + Hash + Clone>(mut lim: KeyedLimiter<K>, key: K, now_ns: u64, weight: u64, max_wait_ns: u64) -> ReserveDecision fails { Error }
```

Reserves `weight` tokens for `key` at `now_ns` if ready within `max_wait_ns`.

<div class="ref-item" id="ratelimit-KeyedLimiter-retain_recent" data-of="ratelimit.KeyedLimiter"><a class="ref-name" href="#ratelimit-KeyedLimiter-retain_recent">ratelimit.KeyedLimiter.retain_recent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood#L70" target="_blank" rel="noopener" title="ratelimit.KeyedLimiter.retain_recent on GitHub">pkg/ratelimit/keyed.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedLimiter.retain_recent<K: Eq + Hash>(mut lim: KeyedLimiter<K>, now_ns: u64) -> u64
```

Evicts every bucket that is full (idle) at `now_ns`, returning the number of keys removed.

<div class="ref-item" id="ratelimit-KeyedLimiter-with_capacity" data-of="ratelimit.KeyedLimiter"><a class="ref-name" href="#ratelimit-KeyedLimiter-with_capacity">ratelimit.KeyedLimiter.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood#L43" target="_blank" rel="noopener" title="ratelimit.KeyedLimiter.with_capacity on GitHub">pkg/ratelimit/keyed.blood ↗</a></div>

```blood sig
pub fn ratelimit.KeyedLimiter.with_capacity<K: Eq + Hash>(config: KeyedConfig, cap: u64) -> KeyedLimiter<K> fails { Error }
```

Creates a new `KeyedLimiter` pre-sized for `cap` keys after validating `config`.

</div>

<div class="ref-item" id="ratelimit-Limiter"><a class="ref-name" href="#ratelimit-Limiter">ratelimit.Limiter</a><a class="ref-of" href="#of-ratelimit-Limiter">16 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood#L14" target="_blank" rel="noopener" title="ratelimit.Limiter on GitHub">pkg/ratelimit/limiter.blood ↗</a></div>

```blood sig
pub struct ratelimit.Limiter
```

Value-owned single-key rate limiter (`Portable`, zero heap allocations, zero atomics).

Supports arbitrary rational rates (`tokens / period_ns`), explicit monotonic timestamps,
weighted requests (`allow_n`, `check_n`), pacing reservations with `max_wait_ns` (`reserve`,
`reserve_n`) and `cancel`, and live reconfiguration (`set_rate`, `set_burst`).

For lock-free cross-thread sharing of a single bucket, see `AtomicLimiter`. `Limiter` is also
`Portable`, so it can be wrapped directly in `std.sync.Shared<std.sync.Mutex<Limiter>>` when
multi-threaded `cancel` or live `set_rate`/`set_burst` is required.

<div class="ref-members" id="of-ratelimit-Limiter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="ratelimit-Limiter-allow" data-of="ratelimit.Limiter"><a class="ref-name" href="#ratelimit-Limiter-allow">ratelimit.Limiter.allow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood#L68" target="_blank" rel="noopener" title="ratelimit.Limiter.allow on GitHub">pkg/ratelimit/limiter.blood ↗</a></div>

```blood sig
pub fn ratelimit.Limiter.allow(mut lim: Limiter, now_ns: u64) -> bool
```

Attempts to consume `1` token at `now_ns`, returning `true` if admitted.

<div class="ref-item" id="ratelimit-Limiter-allow_n" data-of="ratelimit.Limiter"><a class="ref-name" href="#ratelimit-Limiter-allow_n">ratelimit.Limiter.allow_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood#L78" target="_blank" rel="noopener" title="ratelimit.Limiter.allow_n on GitHub">pkg/ratelimit/limiter.blood ↗</a></div>

```blood sig
pub fn ratelimit.Limiter.allow_n(mut lim: Limiter, now_ns: u64, weight: u64) -> bool
```

Attempts to consume `weight` tokens at `now_ns`, returning `true` if admitted.

<div class="ref-item" id="ratelimit-Limiter-available_tokens" data-of="ratelimit.Limiter"><a class="ref-name" href="#ratelimit-Limiter-available_tokens">ratelimit.Limiter.available_tokens</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood#L167" target="_blank" rel="noopener" title="ratelimit.Limiter.available_tokens on GitHub">pkg/ratelimit/limiter.blood ↗</a></div>

```blood sig
pub fn ratelimit.Limiter.available_tokens(lim: Limiter, now_ns: u64) -> u64
```

Returns the number of whole tokens currently available at `now_ns` (`std.u64.MAX` for
`Rate.unlimited`).

<div class="ref-item" id="ratelimit-Limiter-burst" data-of="ratelimit.Limiter"><a class="ref-name" href="#ratelimit-Limiter-burst">ratelimit.Limiter.burst</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood#L54" target="_blank" rel="noopener" title="ratelimit.Limiter.burst on GitHub">pkg/ratelimit/limiter.blood ↗</a></div>

```blood sig
pub fn ratelimit.Limiter.burst(lim: Limiter) -> u64
```

Returns the current burst capacity of `lim`.

<div class="ref-item" id="ratelimit-Limiter-cancel" data-of="ratelimit.Limiter"><a class="ref-name" href="#ratelimit-Limiter-cancel">ratelimit.Limiter.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood#L154" target="_blank" rel="noopener" title="ratelimit.Limiter.cancel on GitHub">pkg/ratelimit/limiter.blood ↗</a></div>

```blood sig
pub fn ratelimit.Limiter.cancel(mut lim: Limiter, now_ns: u64, reservation: Reservation)
```

Cancels a previously granted `Reservation` at `now_ns`. Cancellation after `ready_at_ns` is a
no-op, and zero-weight or unlimited-rate reservations restore nothing. For a zero-rate
reservation while the limiter remains zero-rate, restores up to `weight` consumed burst tokens.

For an eligible finite-positive reservation, subtracts
`max(0, res_cost - max(0, last_event - res_event))` from current debt, flooring the remaining
debt at zero (so later reservations stay paced, following Go `x/time/rate.CancelAt`'s refund
approach while flooring the event-time difference at zero). When cancelling the latest event,
`last_event` rolls back to the post-cancel live-debt event rather than `res_event - res_cost`.

Changing `rate` on a used limiter via `Limiter.set_rate` or `Limiter.set_config` invalidates
cancellation of earlier reservations (fail-closed no-op). Burst-only changes via
`Limiter.set_burst` keep the same generation; see `Limiter.set_config` for event-tail and
overflow handling. If the internal rate-change generation saturates at `std.u64.MAX`, `cancel`
fails closed until `Limiter.reset`.

`Limiter.reset` ends the lifetime of all previously issued reservations (including any whose
cancellation was invalidated by a rate change) and restores generation `0`; callers must discard
pre-reset reservations rather than passing them back to `cancel`.

<div class="ref-item" id="ratelimit-Limiter-check" data-of="ratelimit.Limiter"><a class="ref-name" href="#ratelimit-Limiter-check">ratelimit.Limiter.check</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood#L85" target="_blank" rel="noopener" title="ratelimit.Limiter.check on GitHub">pkg/ratelimit/limiter.blood ↗</a></div>

```blood sig
pub fn ratelimit.Limiter.check(mut lim: Limiter, now_ns: u64) -> Decision
```

Checks and consumes `1` token at `now_ns`, returning `Decision` with exact `retry_after_ns`
on denial.

<div class="ref-item" id="ratelimit-Limiter-check_n" data-of="ratelimit.Limiter"><a class="ref-name" href="#ratelimit-Limiter-check_n">ratelimit.Limiter.check_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood#L92" target="_blank" rel="noopener" title="ratelimit.Limiter.check_n on GitHub">pkg/ratelimit/limiter.blood ↗</a></div>

```blood sig
pub fn ratelimit.Limiter.check_n(mut lim: Limiter, now_ns: u64, weight: u64) -> Decision
```

Checks and consumes `weight` tokens at `now_ns`, returning `Decision` with exact
`retry_after_ns` on denial.

<div class="ref-item" id="ratelimit-Limiter-config" data-of="ratelimit.Limiter"><a class="ref-name" href="#ratelimit-Limiter-config">ratelimit.Limiter.config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood#L42" target="_blank" rel="noopener" title="ratelimit.Limiter.config on GitHub">pkg/ratelimit/limiter.blood ↗</a></div>

```blood sig
pub fn ratelimit.Limiter.config(lim: Limiter) -> Config
```

Returns the current configuration of `lim`.

<div class="ref-item" id="ratelimit-Limiter-new" data-of="ratelimit.Limiter"><a class="ref-name" href="#ratelimit-Limiter-new">ratelimit.Limiter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood#L33" target="_blank" rel="noopener" title="ratelimit.Limiter.new on GitHub">pkg/ratelimit/limiter.blood ↗</a></div>

```blood sig
pub fn ratelimit.Limiter.new(config: Config) -> Limiter
```

Creates a new full `Limiter` with the given `config`.

<div class="ref-item" id="ratelimit-Limiter-rate" data-of="ratelimit.Limiter"><a class="ref-name" href="#ratelimit-Limiter-rate">ratelimit.Limiter.rate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood#L48" target="_blank" rel="noopener" title="ratelimit.Limiter.rate on GitHub">pkg/ratelimit/limiter.blood ↗</a></div>

```blood sig
pub fn ratelimit.Limiter.rate(lim: Limiter) -> Rate
```

Returns the current replenishment rate of `lim`.

<div class="ref-item" id="ratelimit-Limiter-reserve" data-of="ratelimit.Limiter"><a class="ref-name" href="#ratelimit-Limiter-reserve">ratelimit.Limiter.reserve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood#L104" target="_blank" rel="noopener" title="ratelimit.Limiter.reserve on GitHub">pkg/ratelimit/limiter.blood ↗</a></div>

```blood sig
pub fn ratelimit.Limiter.reserve(mut lim: Limiter, now_ns: u64, max_wait_ns: u64) -> ReserveDecision
```

Reserves `1` token at `now_ns` if it will become ready within `max_wait_ns` nanoseconds.

See `Limiter.reserve_n` for exact `max_wait_ns` comparison before saturation.

<div class="ref-item" id="ratelimit-Limiter-reserve_n" data-of="ratelimit.Limiter"><a class="ref-name" href="#ratelimit-Limiter-reserve_n">ratelimit.Limiter.reserve_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood#L117" target="_blank" rel="noopener" title="ratelimit.Limiter.reserve_n on GitHub">pkg/ratelimit/limiter.blood ↗</a></div>

```blood sig
pub fn ratelimit.Limiter.reserve_n(mut lim: Limiter, now_ns: u64, weight: u64, max_wait_ns: u64) -> ReserveDecision
```

Reserves `weight` tokens at `now_ns` if they will become ready within `max_wait_ns` nanoseconds.

For positive `weight <= burst` under a finite-positive rate, returns `ReserveDecision.Denied`
without mutating `lim` if the exact ceiling wait exceeds `max_wait_ns` (including when
`max_wait_ns == std.u64.MAX`). `retry_after_ns` saturates at `std.u64.MAX`; debt-clamped
buckets deny such requests with `retry_after_ns: std.u64.MAX`. Zero-weight requests and
requests under `Rate.unlimited` succeed immediately; for finite rates, `weight > burst`
returns `ReserveDecision.ExceedsBurst`.

<div class="ref-item" id="ratelimit-Limiter-reset" data-of="ratelimit.Limiter"><a class="ref-name" href="#ratelimit-Limiter-reset">ratelimit.Limiter.reset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood#L177" target="_blank" rel="noopener" title="ratelimit.Limiter.reset on GitHub">pkg/ratelimit/limiter.blood ↗</a></div>

```blood sig
pub fn ratelimit.Limiter.reset(mut lim: Limiter)
```

Resets `lim` to a fresh full state equal to `Limiter.new(lim.config())`, clearing any clamped
debt state, usage flag, and rate-change generation.

Ends the lifetime of all previously issued reservations (including any invalidated by an earlier
rate change); callers must discard pre-reset reservations.

<div class="ref-item" id="ratelimit-Limiter-set_burst" data-of="ratelimit.Limiter"><a class="ref-name" href="#ratelimit-Limiter-set_burst">ratelimit.Limiter.set_burst</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood#L360" target="_blank" rel="noopener" title="ratelimit.Limiter.set_burst on GitHub">pkg/ratelimit/limiter.blood ↗</a></div>

```blood sig
pub fn ratelimit.Limiter.set_burst(mut lim: Limiter, now_ns: u64, burst: u64)
```

Updates `lim`'s burst capacity at `now_ns`, keeping its current rate; see `Limiter.set_config`
for cancellation-generation, event-tail, and overflow semantics.

<div class="ref-item" id="ratelimit-Limiter-set_config" data-of="ratelimit.Limiter"><a class="ref-name" href="#ratelimit-Limiter-set_config">ratelimit.Limiter.set_config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood#L215" target="_blank" rel="noopener" title="ratelimit.Limiter.set_config on GitHub">pkg/ratelimit/limiter.blood ↗</a></div>

```blood sig
pub fn ratelimit.Limiter.set_config(mut lim: Limiter, now_ns: u64, config: Config)
```

Updates `lim`'s replenishment rate and burst capacity as of `now_ns`, preserving current token
balance (clamped to `new_burst`) and any active reservation debt.

Changing `rate` on a used limiter invalidates `Limiter.cancel` for reservations granted
before the change (fail-closed no-op, until `Limiter.reset`). Burst-only changes preserve the
cancellation generation and do not shorten an outstanding event tail (advancing an older event
to the effective timestamp); debt overflow still clamps the bucket and disables cancellation.
Active reservation debt (and clamped overflow) is preserved in tokens across `Rate.zero`
without draining while the rate is zero, and is cleared on `Rate.unlimited`.

<div class="ref-item" id="ratelimit-Limiter-set_rate" data-of="ratelimit.Limiter"><a class="ref-name" href="#ratelimit-Limiter-set_rate">ratelimit.Limiter.set_rate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood#L353" target="_blank" rel="noopener" title="ratelimit.Limiter.set_rate on GitHub">pkg/ratelimit/limiter.blood ↗</a></div>

```blood sig
pub fn ratelimit.Limiter.set_rate(mut lim: Limiter, now_ns: u64, rate: Rate)
```

Updates `lim`'s replenishment rate at `now_ns`, keeping its current burst capacity; see
`Limiter.set_config` for cancellation-generation and overflow semantics.

</div>

<div class="ref-item" id="ratelimit-Rate"><a class="ref-name" href="#ratelimit-Rate">ratelimit.Rate</a><a class="ref-of" href="#of-ratelimit-Rate">13 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L36" target="_blank" rel="noopener" title="ratelimit.Rate on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub struct ratelimit.Rate
```

Exact token replenishment rate expressed as reduced rational `tokens / period_ns`, plus
canonical `zero` (burst-only) and `unlimited` (admit all) rates.

Fields are private so every `Rate` stays canonical (`gcd(num, den) == 1` for finite positive
rates, `(0, 1)` for `zero`, `(0, 0)` for `unlimited`).

<div class="ref-members" id="of-ratelimit-Rate">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="ratelimit-Rate-every" data-of="ratelimit.Rate"><a class="ref-name" href="#ratelimit-Rate-every">ratelimit.Rate.every</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L97" target="_blank" rel="noopener" title="ratelimit.Rate.every on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Rate.every(interval_ns: u64) -> Rate fails { Error }
```

Constructs an exact rate of 1 token every `interval_ns` nanoseconds.

Fails with `Error.InvalidConfig` if `interval_ns == 0`.

<div class="ref-item" id="ratelimit-Rate-interval_ns" data-of="ratelimit.Rate"><a class="ref-name" href="#ratelimit-Rate-interval_ns">ratelimit.Rate.interval_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L136" target="_blank" rel="noopener" title="ratelimit.Rate.interval_ns on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Rate.interval_ns(r: Rate) -> Option<u64>
```

Returns the exact nanosecond interval per token when `r` reduces to `1` token per `den` ns.

<div class="ref-item" id="ratelimit-Rate-is_finite_positive" data-of="ratelimit.Rate"><a class="ref-name" href="#ratelimit-Rate-is_finite_positive">ratelimit.Rate.is_finite_positive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L118" target="_blank" rel="noopener" title="ratelimit.Rate.is_finite_positive on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Rate.is_finite_positive(r: Rate) -> bool
```

Returns `true` if `r` is a finite positive rate (`num > 0 && den > 0`).

<div class="ref-item" id="ratelimit-Rate-is_unlimited" data-of="ratelimit.Rate"><a class="ref-name" href="#ratelimit-Rate-is_unlimited">ratelimit.Rate.is_unlimited</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L106" target="_blank" rel="noopener" title="ratelimit.Rate.is_unlimited on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Rate.is_unlimited(r: Rate) -> bool
```

Returns `true` if `r` is `Rate.unlimited`.

<div class="ref-item" id="ratelimit-Rate-is_zero" data-of="ratelimit.Rate"><a class="ref-name" href="#ratelimit-Rate-is_zero">ratelimit.Rate.is_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L112" target="_blank" rel="noopener" title="ratelimit.Rate.is_zero on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Rate.is_zero(r: Rate) -> bool
```

Returns `true` if `r` is `Rate.zero`.

<div class="ref-item" id="ratelimit-Rate-per_hour" data-of="ratelimit.Rate"><a class="ref-name" href="#ratelimit-Rate-per_hour">ratelimit.Rate.per_hour</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L86" target="_blank" rel="noopener" title="ratelimit.Rate.per_hour on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Rate.per_hour(tokens: u64) -> Rate
```

Constructs an exact rate of `tokens` per hour (`0` yields `Rate.zero`).

<div class="ref-item" id="ratelimit-Rate-per_minute" data-of="ratelimit.Rate"><a class="ref-name" href="#ratelimit-Rate-per_minute">ratelimit.Rate.per_minute</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L77" target="_blank" rel="noopener" title="ratelimit.Rate.per_minute on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Rate.per_minute(tokens: u64) -> Rate
```

Constructs an exact rate of `tokens` per minute (`0` yields `Rate.zero`).

<div class="ref-item" id="ratelimit-Rate-per_period" data-of="ratelimit.Rate"><a class="ref-name" href="#ratelimit-Rate-per_period">ratelimit.Rate.per_period</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L56" target="_blank" rel="noopener" title="ratelimit.Rate.per_period on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Rate.per_period(tokens: u64, period_ns: u64) -> Rate fails { Error }
```

Constructs an exact rate of `tokens` per `period_ns` nanoseconds.

Fails with `Error.InvalidConfig` if `period_ns == 0`. If `tokens == 0`, returns `Rate.zero`.

<div class="ref-item" id="ratelimit-Rate-per_second" data-of="ratelimit.Rate"><a class="ref-name" href="#ratelimit-Rate-per_second">ratelimit.Rate.per_second</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L68" target="_blank" rel="noopener" title="ratelimit.Rate.per_second on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Rate.per_second(tokens: u64) -> Rate
```

Constructs an exact rate of `tokens` per second (`0` yields `Rate.zero`).

<div class="ref-item" id="ratelimit-Rate-period_ns" data-of="ratelimit.Rate"><a class="ref-name" href="#ratelimit-Rate-period_ns">ratelimit.Rate.period_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L130" target="_blank" rel="noopener" title="ratelimit.Rate.period_ns on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Rate.period_ns(r: Rate) -> u64
```

Returns the reduced period denominator in nanoseconds (`0` for `unlimited`, `1` for `zero`).

<div class="ref-item" id="ratelimit-Rate-tokens" data-of="ratelimit.Rate"><a class="ref-name" href="#ratelimit-Rate-tokens">ratelimit.Rate.tokens</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L124" target="_blank" rel="noopener" title="ratelimit.Rate.tokens on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Rate.tokens(r: Rate) -> u64
```

Returns the reduced token numerator (`0` for `zero` and `unlimited`).

<div class="ref-item" id="ratelimit-Rate-unlimited" data-of="ratelimit.Rate"><a class="ref-name" href="#ratelimit-Rate-unlimited">ratelimit.Rate.unlimited</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L43" target="_blank" rel="noopener" title="ratelimit.Rate.unlimited on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Rate.unlimited() -> Rate
```

Constructs an unlimited rate: every request is admitted immediately with zero wait.

<div class="ref-item" id="ratelimit-Rate-zero" data-of="ratelimit.Rate"><a class="ref-name" href="#ratelimit-Rate-zero">ratelimit.Rate.zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L49" target="_blank" rel="noopener" title="ratelimit.Rate.zero on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Rate.zero() -> Rate
```

Constructs a zero replenishment rate: only the initial `burst` tokens are available.

</div>

<div class="ref-item" id="ratelimit-Reservation"><a class="ref-name" href="#ratelimit-Reservation">ratelimit.Reservation</a><a class="ref-of" href="#of-ratelimit-Reservation">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L258" target="_blank" rel="noopener" title="ratelimit.Reservation on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub struct ratelimit.Reservation { issued_at_ns: u64, wait_ns: u64, ready_at_ns: u64, weight: u64, .. }
```

A committed token reservation returned by `reserve` / `reserve_n`.

The caller should wait `wait_ns` nanoseconds (until `ready_at_ns`) before proceeding, or call
`cancel(now_ns, reservation)` if the operation is aborted before acting.

- `issued_at_ns: u64`: Timestamp at which the reservation was granted.
- `wait_ns: u64`: Nanoseconds to wait before acting (`0` when ready immediately).
- `ready_at_ns: u64`: Earliest timestamp at which the reserved tokens are ready (`saturating_add(issued_at_ns, wait_ns)`).
- `weight: u64`: Weight (tokens) reserved.

<div class="ref-members" id="of-ratelimit-Reservation">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="ratelimit-Reservation-is_ready" data-of="ratelimit.Reservation"><a class="ref-name" href="#ratelimit-Reservation-is_ready">ratelimit.Reservation.is_ready</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L283" target="_blank" rel="noopener" title="ratelimit.Reservation.is_ready on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Reservation.is_ready(r: Reservation) -> bool
```

Returns `true` when `r` requires no waiting (`r.wait_ns == 0`).

</div>

<div class="ref-item" id="ratelimit-Shard"><a class="ref-name" href="#ratelimit-Shard">ratelimit.Shard</a><a class="ref-of" href="#of-ratelimit-Shard">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L51" target="_blank" rel="noopener" title="ratelimit.Shard on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub struct ratelimit.Shard<K>
```

Heap-indirected shard handle (24 bytes) holding one `KeyedLimiter`.

<div class="ref-members" id="of-ratelimit-Shard">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="ratelimit-Shard-allow" data-of="ratelimit.Shard"><a class="ref-name" href="#ratelimit-Shard-allow">ratelimit.Shard.allow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L57" target="_blank" rel="noopener" title="ratelimit.Shard.allow on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.Shard.allow<K: Eq + Hash + Clone>(mut shard: Shard<K>, key: K, now_ns: u64) -> bool fails { Error }
```

Attempts to consume `1` token for `key` inside `shard`.

<div class="ref-item" id="ratelimit-Shard-allow_n" data-of="ratelimit.Shard"><a class="ref-name" href="#ratelimit-Shard-allow_n">ratelimit.Shard.allow_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L63" target="_blank" rel="noopener" title="ratelimit.Shard.allow_n on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.Shard.allow_n<K: Eq + Hash + Clone>(mut shard: Shard<K>, key: K, now_ns: u64, weight: u64) -> bool fails { Error }
```

Attempts to consume `weight` tokens for `key` inside `shard`.

<div class="ref-item" id="ratelimit-Shard-available_tokens" data-of="ratelimit.Shard"><a class="ref-name" href="#ratelimit-Shard-available_tokens">ratelimit.Shard.available_tokens</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L99" target="_blank" rel="noopener" title="ratelimit.Shard.available_tokens on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.Shard.available_tokens<K: Eq + Hash>(shard: Shard<K>, key: K, now_ns: u64) -> u64
```

Returns whole tokens currently available for `key` inside `shard`.

<div class="ref-item" id="ratelimit-Shard-cancel" data-of="ratelimit.Shard"><a class="ref-name" href="#ratelimit-Shard-cancel">ratelimit.Shard.cancel</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L93" target="_blank" rel="noopener" title="ratelimit.Shard.cancel on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.Shard.cancel<K: Eq + Hash>(mut shard: Shard<K>, key: K, now_ns: u64, reservation: Reservation)
```

Cancels a reservation for `key` inside `shard`.

<div class="ref-item" id="ratelimit-Shard-check" data-of="ratelimit.Shard"><a class="ref-name" href="#ratelimit-Shard-check">ratelimit.Shard.check</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L69" target="_blank" rel="noopener" title="ratelimit.Shard.check on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.Shard.check<K: Eq + Hash + Clone>(mut shard: Shard<K>, key: K, now_ns: u64) -> Decision fails { Error }
```

Checks and consumes `1` token for `key` inside `shard`.

<div class="ref-item" id="ratelimit-Shard-check_n" data-of="ratelimit.Shard"><a class="ref-name" href="#ratelimit-Shard-check_n">ratelimit.Shard.check_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L75" target="_blank" rel="noopener" title="ratelimit.Shard.check_n on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.Shard.check_n<K: Eq + Hash + Clone>(mut shard: Shard<K>, key: K, now_ns: u64, weight: u64) -> Decision fails { Error }
```

Checks and consumes `weight` tokens for `key` inside `shard`.

<div class="ref-item" id="ratelimit-Shard-clear" data-of="ratelimit.Shard"><a class="ref-name" href="#ratelimit-Shard-clear">ratelimit.Shard.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L117" target="_blank" rel="noopener" title="ratelimit.Shard.clear on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.Shard.clear<K>(mut shard: Shard<K>)
```

Clears all entries in `shard`.

<div class="ref-item" id="ratelimit-Shard-len" data-of="ratelimit.Shard"><a class="ref-name" href="#ratelimit-Shard-len">ratelimit.Shard.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L123" target="_blank" rel="noopener" title="ratelimit.Shard.len on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.Shard.len<K>(shard: Shard<K>) -> u64
```

Returns the number of tracked keys in `shard`.

<div class="ref-item" id="ratelimit-Shard-remove" data-of="ratelimit.Shard"><a class="ref-name" href="#ratelimit-Shard-remove">ratelimit.Shard.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L111" target="_blank" rel="noopener" title="ratelimit.Shard.remove on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.Shard.remove<K: Eq + Hash>(mut shard: Shard<K>, key: K) -> bool
```

Removes `key` from `shard`.

<div class="ref-item" id="ratelimit-Shard-reserve" data-of="ratelimit.Shard"><a class="ref-name" href="#ratelimit-Shard-reserve">ratelimit.Shard.reserve</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L81" target="_blank" rel="noopener" title="ratelimit.Shard.reserve on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.Shard.reserve<K: Eq + Hash + Clone>(mut shard: Shard<K>, key: K, now_ns: u64, max_wait_ns: u64) -> ReserveDecision fails { Error }
```

Reserves `1` token for `key` inside `shard`.

<div class="ref-item" id="ratelimit-Shard-reserve_n" data-of="ratelimit.Shard"><a class="ref-name" href="#ratelimit-Shard-reserve_n">ratelimit.Shard.reserve_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L87" target="_blank" rel="noopener" title="ratelimit.Shard.reserve_n on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.Shard.reserve_n<K: Eq + Hash + Clone>(mut shard: Shard<K>, key: K, now_ns: u64, weight: u64, max_wait_ns: u64) -> ReserveDecision fails { Error }
```

Reserves `weight` tokens for `key` inside `shard`.

<div class="ref-item" id="ratelimit-Shard-retain_recent" data-of="ratelimit.Shard"><a class="ref-name" href="#ratelimit-Shard-retain_recent">ratelimit.Shard.retain_recent</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L105" target="_blank" rel="noopener" title="ratelimit.Shard.retain_recent on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.Shard.retain_recent<K: Eq + Hash>(mut shard: Shard<K>, now_ns: u64) -> u64
```

Evicts idle buckets inside `shard`.

</div>

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter">ratelimit.ShardedKeyedLimiter</a><a class="ref-of" href="#of-ratelimit-ShardedKeyedLimiter">29 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L148" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub struct ratelimit.ShardedKeyedLimiter<K>
```

Concurrent per-key rate limiter sharded across power-of-two cache-line-padded shards
(structurally linear, `Portable + Shareable`).

- For `u64` and `str` keys, direct methods (`allow_u64`, `check_u64`, `check_u64_n`,
  `reserve_u64`, `reserve_u64_n`, `cancel_u64`, `retain_recent_u64`, `remove_u64`,
  `available_tokens_u64`, and the matching `*_str` family) use a 32-stripe thread-indexed
  reader-writer gate and flattened open-addressed `Vec<Atomic<u64>>` fast table on
  existing-key hits (`u64 != u64.MAX`, `str.len <= 55`), with exact per-shard
  `Mutex<Shard<K>>` fallback for misses, overflow, pacing/cancel, longer strings (`> 55` B),
  and extreme timestamps.
- For any other concrete `K: Eq + Hash + Clone + Portable`, borrow the key's shard mutex with
  `ShardedKeyedLimiter.shard_for` (or `ShardedKeyedLimiter.shard_at`) and run
  `std.sync.Mutex.with` directly.

Because `ShardedKeyedLimiter` owns `std.sync.Mutex` shards, it is structurally linear and must
be disposed with `ShardedKeyedLimiter.release` (or `Shared.release_with(..., |move s| s.release())`).

<div class="ref-members" id="of-ratelimit-ShardedKeyedLimiter">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-allow_str" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-allow_str">ratelimit.ShardedKeyedLimiter.allow_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1526" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.allow_str on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.allow_str(lim: ShardedKeyedLimiter<str>, key: str, now_ns: u64) -> bool fails { Error }
```

Lock-free-hit `allow` (weight `1`) for `str`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-allow_str_n" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-allow_str_n">ratelimit.ShardedKeyedLimiter.allow_str_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1586" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.allow_str_n on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.allow_str_n(lim: ShardedKeyedLimiter<str>, key: str, now_ns: u64, weight: u64) -> bool fails { Error }
```

Weighted `allow_n` for `str`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-allow_u64" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-allow_u64">ratelimit.ShardedKeyedLimiter.allow_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1057" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.allow_u64 on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.allow_u64(lim: ShardedKeyedLimiter<u64>, key: u64, now_ns: u64) -> bool fails { Error }
```

Lock-free-hit `allow` (weight `1`) for `u64`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-allow_u64_n" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-allow_u64_n">ratelimit.ShardedKeyedLimiter.allow_u64_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1115" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.allow_u64_n on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.allow_u64_n(lim: ShardedKeyedLimiter<u64>, key: u64, now_ns: u64, weight: u64) -> bool fails { Error }
```

Weighted `allow_n` for `u64`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-available_tokens_str" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-available_tokens_str">ratelimit.ShardedKeyedLimiter.available_tokens_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1854" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.available_tokens_str on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.available_tokens_str(lim: ShardedKeyedLimiter<str>, key: str, now_ns: u64) -> u64
```

Returns whole tokens currently available for `key` on a `str`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-available_tokens_u64" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-available_tokens_u64">ratelimit.ShardedKeyedLimiter.available_tokens_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1383" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.available_tokens_u64 on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.available_tokens_u64(lim: ShardedKeyedLimiter<u64>, key: u64, now_ns: u64) -> u64
```

Returns whole tokens currently available for `key` on a `u64`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-cancel_str" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-cancel_str">ratelimit.ShardedKeyedLimiter.cancel_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1815" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.cancel_str on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.cancel_str(lim: ShardedKeyedLimiter<str>, key: str, now_ns: u64, reservation: Reservation)
```

Cancels a previously granted `Reservation` for `key` on a `str`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-cancel_u64" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-cancel_u64">ratelimit.ShardedKeyedLimiter.cancel_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1344" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.cancel_u64 on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.cancel_u64(lim: ShardedKeyedLimiter<u64>, key: u64, now_ns: u64, reservation: Reservation)
```

Cancels a previously granted `Reservation` for `key` on a `u64`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-check_str" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-check_str">ratelimit.ShardedKeyedLimiter.check_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1597" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.check_str on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.check_str(lim: ShardedKeyedLimiter<str>, key: str, now_ns: u64) -> Decision fails { Error }
```

Single-token `check` for `str`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-check_str_n" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-check_str_n">ratelimit.ShardedKeyedLimiter.check_str_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1606" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.check_str_n on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.check_str_n(lim: ShardedKeyedLimiter<str>, key: str, now_ns: u64, weight: u64) -> Decision fails { Error }
```

Weighted `check_n` for `str`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-check_u64" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-check_u64">ratelimit.ShardedKeyedLimiter.check_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1126" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.check_u64 on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.check_u64(lim: ShardedKeyedLimiter<u64>, key: u64, now_ns: u64) -> Decision fails { Error }
```

Single-token `check` for `u64`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-check_u64_n" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-check_u64_n">ratelimit.ShardedKeyedLimiter.check_u64_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1135" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.check_u64_n on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.check_u64_n(lim: ShardedKeyedLimiter<u64>, key: u64, now_ns: u64, weight: u64) -> Decision fails { Error }
```

Weighted `check_n` for `u64`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-clear" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-clear">ratelimit.ShardedKeyedLimiter.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L577" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.clear on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.clear<K: std.Portable>(lim: ShardedKeyedLimiter<K>)
```

Clears all tracked buckets across every shard while retaining allocated capacities.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-config" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-config">ratelimit.ShardedKeyedLimiter.config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L530" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.config on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.config<K>(lim: ShardedKeyedLimiter<K>) -> KeyedConfig
```

Returns `lim`'s configuration.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-len" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-len">ratelimit.ShardedKeyedLimiter.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L560" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.len on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.len<K: std.Portable>(lim: ShardedKeyedLimiter<K>) -> u64
```

Returns the current number of tracked keys across all shards.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-new" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-new">ratelimit.ShardedKeyedLimiter.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L439" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.new on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.new<K: Eq + Hash + std.Portable>(config: KeyedConfig) -> ShardedKeyedLimiter<K> fails { Error }
```

Creates a new `ShardedKeyedLimiter` after validating `config`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-release" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-release">ratelimit.ShardedKeyedLimiter.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L519" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.release on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.release<K: std.Portable>(move lim: ShardedKeyedLimiter<K>)
```

Consumes `lim` and releases every shard mutex cleanly.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-remove_str" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-remove_str">ratelimit.ShardedKeyedLimiter.remove_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1829" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.remove_str on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.remove_str(lim: ShardedKeyedLimiter<str>, key: str) -> bool
```

Removes `key` from a `str`-keyed `ShardedKeyedLimiter`, returning `true` if present.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-remove_u64" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-remove_u64">ratelimit.ShardedKeyedLimiter.remove_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1358" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.remove_u64 on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.remove_u64(lim: ShardedKeyedLimiter<u64>, key: u64) -> bool
```

Removes `key` from a `u64`-keyed `ShardedKeyedLimiter`, returning `true` if present.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-reserve_str" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-reserve_str">ratelimit.ShardedKeyedLimiter.reserve_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1733" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.reserve_str on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.reserve_str(lim: ShardedKeyedLimiter<str>, key: str, now_ns: u64, max_wait_ns: u64) -> ReserveDecision fails { Error }
```

Pacing `reserve` (weight `1`) for `str`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-reserve_str_n" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-reserve_str_n">ratelimit.ShardedKeyedLimiter.reserve_str_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1743" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.reserve_str_n on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.reserve_str_n(lim: ShardedKeyedLimiter<str>, key: str, now_ns: u64, weight: u64, max_wait_ns: u64) -> ReserveDecision fails { Error }
```

Weighted pacing `reserve_n` for `str`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-reserve_u64" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-reserve_u64">ratelimit.ShardedKeyedLimiter.reserve_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1262" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.reserve_u64 on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.reserve_u64(lim: ShardedKeyedLimiter<u64>, key: u64, now_ns: u64, max_wait_ns: u64) -> ReserveDecision fails { Error }
```

Pacing `reserve` (weight `1`) for `u64`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-reserve_u64_n" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-reserve_u64_n">ratelimit.ShardedKeyedLimiter.reserve_u64_n</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1272" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.reserve_u64_n on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.reserve_u64_n(lim: ShardedKeyedLimiter<u64>, key: u64, now_ns: u64, weight: u64, max_wait_ns: u64) -> ReserveDecision fails { Error }
```

Weighted pacing `reserve_n` for `u64`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-retain_recent_str" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-retain_recent_str">ratelimit.ShardedKeyedLimiter.retain_recent_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1911" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.retain_recent_str on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.retain_recent_str(lim: ShardedKeyedLimiter<str>, now_ns: u64) -> u64
```

Evicts idle buckets across all shards for a `str`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-retain_recent_u64" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-retain_recent_u64">ratelimit.ShardedKeyedLimiter.retain_recent_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L1439" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.retain_recent_u64 on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.retain_recent_u64(lim: ShardedKeyedLimiter<u64>, now_ns: u64) -> u64
```

Evicts idle buckets across all shards for a `u64`-keyed `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-shard_at" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-shard_at">ratelimit.ShardedKeyedLimiter.shard_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L552" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.shard_at on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.shard_at<K: std.Portable>(lim: ShardedKeyedLimiter<K>, idx: u64) -> view std.sync.Mutex<Shard<K>> from { lim }
```

Borrows shard `idx` (`idx < lim.shard_count()`).

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-shard_count" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-shard_count">ratelimit.ShardedKeyedLimiter.shard_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L536" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.shard_count on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.shard_count<K>(lim: ShardedKeyedLimiter<K>) -> u64
```

Returns the number of shards in `lim`.

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-shard_for" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-shard_for">ratelimit.ShardedKeyedLimiter.shard_for</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L542" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.shard_for on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.shard_for<K: Hash + std.Portable>(lim: ShardedKeyedLimiter<K>, key: K) -> view std.sync.Mutex<Shard<K>> from { lim }
```

Borrows the shard mutex responsible for `key` (for custom key types other than `u64`/`str`).

<div class="ref-item" id="ratelimit-ShardedKeyedLimiter-with_capacity" data-of="ratelimit.ShardedKeyedLimiter"><a class="ref-name" href="#ratelimit-ShardedKeyedLimiter-with_capacity">ratelimit.ShardedKeyedLimiter.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood#L446" target="_blank" rel="noopener" title="ratelimit.ShardedKeyedLimiter.with_capacity on GitHub">pkg/ratelimit/sharded.blood ↗</a></div>

```blood sig
pub fn ratelimit.ShardedKeyedLimiter.with_capacity<K: Eq + Hash + std.Portable>(config: KeyedConfig, cap: u64) -> ShardedKeyedLimiter<K> fails { Error }
```

Creates a new `ShardedKeyedLimiter` pre-sized for `cap` total keys distributed across shards.

</div>


## Enums

<div class="ref-item" id="ratelimit-Decision"><a class="ref-name" href="#ratelimit-Decision">ratelimit.Decision</a><a class="ref-of" href="#of-ratelimit-Decision">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L210" target="_blank" rel="noopener" title="ratelimit.Decision on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub enum ratelimit.Decision { Allowed, Denied { retry_after_ns: u64 }, ExceedsBurst }
```

Outcome of an immediate non-waiting rate-limit check (`check` / `check_n`).

- `Allowed`: Request was admitted and its tokens were consumed.
- `Denied { retry_after_ns: u64 }`: Insufficient tokens right now; `retry_after_ns` is the computed wait until the request fits under the current configuration with no competing requests, saturating at `std.u64.MAX`. Retrying after that wait still requires the retry timestamp to fit in `u64` and, for `AtomicLimiter`, the next TAT to stay within the lock-free horizon.  Time base on a backwards `now_ns`: `Limiter` and `KeyedLimiter` (plus `ShardedKeyedLimiter` overflow-map entries) measure from `max(now_ns, last_ns)`, where `last_ns` is the bucket's latest recorded timestamp (denials do not advance it; migrating a key from the fast table, including on a denied reservation, initializes `last_ns` to `0` without keeping the prior admission timestamp). `AtomicLimiter` measures from `max(now_ns, origin_ns)`, and `ShardedKeyedLimiter` lock-free fast-table hits measure from `now_ns`.  To round up to HTTP `Retry-After` seconds without overflowing near `std.u64.MAX` (and safely for `0`): `if retry_after_ns == 0 { 0 } else { (retry_after_ns - 1) / ratelimit.NS_PER_SEC + 1 }`.
- `ExceedsBurst`: Request cannot be satisfied under the current configuration (for example `weight > burst` on a finite limiter, depleted bucket with `Rate.zero`, or lock-free horizon overflow).

<div class="ref-members" id="of-ratelimit-Decision">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="ratelimit-Decision-is_allowed" data-of="ratelimit.Decision"><a class="ref-name" href="#ratelimit-Decision-is_allowed">ratelimit.Decision.is_allowed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L237" target="_blank" rel="noopener" title="ratelimit.Decision.is_allowed on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Decision.is_allowed(d: Decision) -> bool
```

Returns `true` if `d` is `Decision.Allowed`.

<div class="ref-item" id="ratelimit-Decision-retry_after_ns" data-of="ratelimit.Decision"><a class="ref-name" href="#ratelimit-Decision-retry_after_ns">ratelimit.Decision.retry_after_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L246" target="_blank" rel="noopener" title="ratelimit.Decision.retry_after_ns on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.Decision.retry_after_ns(d: Decision) -> Option<u64>
```

Returns `Option.Some(retry_after_ns)` when `d` is `Decision.Denied`, else `Option.None`.

</div>

<div class="ref-item" id="ratelimit-Error"><a class="ref-name" href="#ratelimit-Error">ratelimit.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L22" target="_blank" rel="noopener" title="ratelimit.Error on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub enum ratelimit.Error { InvalidConfig, KeyLimitReached }
```

Failures returned when constructing or operating a rate limiter.

- `InvalidConfig`: A configuration invariant was violated (for example `period_ns == 0` or a non-power-of-two shard count).
- `KeyLimitReached`: A keyed limiter reached its configured `max_keys` cap even after pruning idle buckets.

<div class="ref-item" id="ratelimit-ReserveDecision"><a class="ref-name" href="#ratelimit-ReserveDecision">ratelimit.ReserveDecision</a><a class="ref-of" href="#of-ratelimit-ReserveDecision">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L289" target="_blank" rel="noopener" title="ratelimit.ReserveDecision on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub enum ratelimit.ReserveDecision { Reserved (Reservation), Denied { retry_after_ns: u64 }, ExceedsBurst }
```

Outcome of a pacing reservation request (`reserve` / `reserve_n`).

- `Reserved (Reservation)`: Reservation succeeded and tokens were committed.
- `Denied { retry_after_ns: u64 }`: The required wait exceeded `max_wait_ns`, or a debt-clamped bucket failed closed; no tokens were consumed. `retry_after_ns` saturates at `std.u64.MAX` for unrepresentable waits and clamped debt, and uses the same backwards-timestamp time base as `Decision.Denied`.
- `ExceedsBurst`: Request cannot be satisfied (for example `weight > burst` on a finite limiter, depleted `Rate.zero` bucket, or lock-free horizon overflow).

<div class="ref-members" id="of-ratelimit-ReserveDecision">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="ratelimit-ReserveDecision-is_reserved" data-of="ratelimit.ReserveDecision"><a class="ref-name" href="#ratelimit-ReserveDecision-is_reserved">ratelimit.ReserveDecision.is_reserved</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L303" target="_blank" rel="noopener" title="ratelimit.ReserveDecision.is_reserved on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.ReserveDecision.is_reserved(d: ReserveDecision) -> bool
```

Returns `true` when `d` is `ReserveDecision.Reserved`.

<div class="ref-item" id="ratelimit-ReserveDecision-reservation" data-of="ratelimit.ReserveDecision"><a class="ref-name" href="#ratelimit-ReserveDecision-reservation">ratelimit.ReserveDecision.reservation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L312" target="_blank" rel="noopener" title="ratelimit.ReserveDecision.reservation on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.ReserveDecision.reservation(d: ReserveDecision) -> Option<Reservation>
```

Extracts the `Reservation` when `d` is `ReserveDecision.Reserved`.

<div class="ref-item" id="ratelimit-ReserveDecision-retry_after_ns" data-of="ratelimit.ReserveDecision"><a class="ref-name" href="#ratelimit-ReserveDecision-retry_after_ns">ratelimit.ReserveDecision.retry_after_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L321" target="_blank" rel="noopener" title="ratelimit.ReserveDecision.retry_after_ns on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub fn ratelimit.ReserveDecision.retry_after_ns(d: ReserveDecision) -> Option<u64>
```

Returns `Option.Some(retry_after_ns)` when `d` is `ReserveDecision.Denied`, else `Option.None`.

</div>


## Constants

<div class="ref-item" id="ratelimit-DEFAULT_SHARDS"><a class="ref-name" href="#ratelimit-DEFAULT_SHARDS">ratelimit.DEFAULT_SHARDS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L16" target="_blank" rel="noopener" title="ratelimit.DEFAULT_SHARDS on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub const ratelimit.DEFAULT_SHARDS: u64
```

Default shard count for `ShardedKeyedLimiter` when `KeyedConfig.shards == 0`.

<div class="ref-item" id="ratelimit-MAX_SHARDS"><a class="ref-name" href="#ratelimit-MAX_SHARDS">ratelimit.MAX_SHARDS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L18" target="_blank" rel="noopener" title="ratelimit.MAX_SHARDS on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub const ratelimit.MAX_SHARDS: u64
```

Maximum shard count accepted by `ShardedKeyedLimiter`.

<div class="ref-item" id="ratelimit-NS_PER_HOUR"><a class="ref-name" href="#ratelimit-NS_PER_HOUR">ratelimit.NS_PER_HOUR</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L13" target="_blank" rel="noopener" title="ratelimit.NS_PER_HOUR on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub const ratelimit.NS_PER_HOUR: u64
```

Nanoseconds per hour (`3_600_000_000_000`).

<div class="ref-item" id="ratelimit-NS_PER_MIN"><a class="ref-name" href="#ratelimit-NS_PER_MIN">ratelimit.NS_PER_MIN</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L11" target="_blank" rel="noopener" title="ratelimit.NS_PER_MIN on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub const ratelimit.NS_PER_MIN: u64
```

Nanoseconds per minute (`60_000_000_000`).

<div class="ref-item" id="ratelimit-NS_PER_MS"><a class="ref-name" href="#ratelimit-NS_PER_MS">ratelimit.NS_PER_MS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L7" target="_blank" rel="noopener" title="ratelimit.NS_PER_MS on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub const ratelimit.NS_PER_MS: u64
```

Nanoseconds per millisecond (`1_000_000`).

<div class="ref-item" id="ratelimit-NS_PER_SEC"><a class="ref-name" href="#ratelimit-NS_PER_SEC">ratelimit.NS_PER_SEC</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L9" target="_blank" rel="noopener" title="ratelimit.NS_PER_SEC on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub const ratelimit.NS_PER_SEC: u64
```

Nanoseconds per second (`1_000_000_000`).

<div class="ref-item" id="ratelimit-NS_PER_US"><a class="ref-name" href="#ratelimit-NS_PER_US">ratelimit.NS_PER_US</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood#L5" target="_blank" rel="noopener" title="ratelimit.NS_PER_US on GitHub">pkg/ratelimit/types.blood ↗</a></div>

```blood sig
pub const ratelimit.NS_PER_US: u64
```

Nanoseconds per microsecond (`1_000`).


## Trait implementations

<p class="ref-impls"><code id="ratelimit-Eq_for_BucketState">Eq for ratelimit.BucketState</code> <code id="ratelimit-Eq_for_Config">Eq for ratelimit.Config</code> <code id="ratelimit-Eq_for_Decision">Eq for ratelimit.Decision</code> <code id="ratelimit-Eq_for_Error">Eq for ratelimit.Error</code> <code id="ratelimit-Eq_for_KeyedConfig">Eq for ratelimit.KeyedConfig</code> <code id="ratelimit-Eq_for_Limiter">Eq for ratelimit.Limiter</code> <code id="ratelimit-Eq_for_Rate">Eq for ratelimit.Rate</code> <code id="ratelimit-Eq_for_RateParams">Eq for ratelimit.RateParams</code> <code id="ratelimit-Eq_for_RatTime">Eq for ratelimit.RatTime</code> <code id="ratelimit-Eq_for_Reservation">Eq for ratelimit.Reservation</code> <code id="ratelimit-Eq_for_ReserveDecision">Eq for ratelimit.ReserveDecision</code> <code id="ratelimit-Eq_for_ZeroDeficit">Eq for ratelimit.ZeroDeficit</code> <code id="ratelimit-Show_for_BucketState">Show for ratelimit.BucketState</code> <code id="ratelimit-Show_for_Config">Show for ratelimit.Config</code> <code id="ratelimit-Show_for_Decision">Show for ratelimit.Decision</code> <code id="ratelimit-Show_for_Error">Show for ratelimit.Error</code> <code id="ratelimit-Show_for_KeyedConfig">Show for ratelimit.KeyedConfig</code> <code id="ratelimit-Show_for_Limiter">Show for ratelimit.Limiter</code> <code id="ratelimit-Show_for_Rate">Show for ratelimit.Rate</code> <code id="ratelimit-Show_for_RateParams">Show for ratelimit.RateParams</code> <code id="ratelimit-Show_for_RatTime">Show for ratelimit.RatTime</code> <code id="ratelimit-Show_for_Reservation">Show for ratelimit.Reservation</code> <code id="ratelimit-Show_for_ReserveDecision">Show for ratelimit.ReserveDecision</code> <code id="ratelimit-Show_for_ZeroDeficit">Show for ratelimit.ZeroDeficit</code></p>


## Files

| File | Items |
|---|---|
| [pkg/ratelimit/atomic.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/atomic.blood) | 14 |
| [pkg/ratelimit/keyed.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/keyed.blood) | 17 |
| [pkg/ratelimit/limiter.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/limiter.blood) | 17 |
| [pkg/ratelimit/math.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/math.blood) | 0 |
| [pkg/ratelimit/sharded.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/sharded.blood) | 43 |
| [pkg/ratelimit/types.blood](https://github.com/anomalyco/blood/blob/v0.0.29/pkg/ratelimit/types.blood) | 38 |
