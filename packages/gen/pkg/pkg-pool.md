---
title: pool
description: Bounded pools for connections and other resources. 47 public items.
---

```sh
blood pkg add pool
```

This page has the README from [pkg/pool](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/pool) at v0.0.26, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

Generic, bounded, linear-safe resource pools (`Pool` and `KeyedPool`) with LIFO idle reuse, idle TTL and max-lifetime expiration, linear checkout tickets, and empty-bucket pruning. Pure Blood with no FFI and no capabilities (`caps: []`).

## Files

- `pool.blood` — single-key `Pool`
- `keyed.blood` — multi-key `KeyedPool`
- `types.blood` — shared configuration and ticket types

## Tests

```sh
blood check pkg/pool/
blood test pkg/pool/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="pool-Config"><a class="ref-name" href="#pool-Config">pool.Config</a><a class="ref-of" href="#of-pool-Config">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/types.blood#L12" target="_blank" rel="noopener" title="pool.Config on GitHub">pkg/pool/types.blood ↗</a></div>

```blood sig
pub struct pool.Config { max_size: u64, min_idle: u64, idle_ttl_ns: u64, max_lifetime_ns: u64, max_keys: u64 }
```

Configuration governing capacity, expiration, and key bounds for `Pool` and `KeyedPool`.

For `Pool`, `max_size` is the maximum total live count (`idle + in_use`), `min_idle` is the
warm idle floor preserved against `idle_ttl_ns` eviction (never against `max_lifetime_ns`), and
`max_keys` is ignored. For `KeyedPool`, `max_size` is the global live cap across all keys,
`min_idle` is the per-key warm idle floor, and `max_keys` bounds the number of simultaneously
active keys (`0` disables the distinct-key cap).

- `max_size: u64`: Maximum number of live resources (`idle + in_use`). Must be at least `1`.
- `min_idle: u64`: Minimum number of idle resources kept when pruning by `idle_ttl_ns`. Must be `<= max_size` (and `<= max_per_key` for `KeyedPool`).
- `idle_ttl_ns: u64`: Maximum idle duration in nanoseconds before an idle entry expires (`0` disables).
- `max_lifetime_ns: u64`: Maximum total age in nanoseconds since creation before a resource expires (`0` disables).
- `max_keys: u64`: Maximum number of active distinct keys in a `KeyedPool` (`0` = unlimited).

<div class="ref-members" id="of-pool-Config">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pool-Config-validate" data-of="pool.Config"><a class="ref-name" href="#pool-Config-validate">pool.Config.validate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/types.blood#L28" target="_blank" rel="noopener" title="pool.Config.validate on GitHub">pkg/pool/types.blood ↗</a></div>

```blood sig
pub fn pool.Config.validate(config: Config) fails { Error }
```

Validates `config`, failing with `Error.InvalidConfig` if `max_size == 0` or
`min_idle > max_size`.

</div>

<div class="ref-item" id="pool-KeyedPool"><a class="ref-name" href="#pool-KeyedPool">pool.KeyedPool</a><a class="ref-of" href="#of-pool-KeyedPool">18 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L26" target="_blank" rel="noopener" title="pool.KeyedPool on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub struct pool.KeyedPool<K, T>
```

A per-key bounded resource pool sharing a global live capacity (`config.max_size`), a per-key
live capacity (`max_per_key`), and an optional cap on distinct active keys (`config.max_keys`).

Empty buckets (`idle == 0 && in_use == 0`) are pruned immediately on release, discard, eviction,
and close, and their slots are recycled through a free list so unbounded distinct-key churn does
not leak buckets or map entries. Each checkout returns a linear `KeyedTicket` stamped with the
pool's monotonic ID and the bucket's slot and generation, so returning a ticket after `close` or
pruning still decrements `in_use` accurately and never underflows.

<div class="ref-members" id="of-pool-KeyedPool">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pool-KeyedPool-acquire" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-acquire">pool.KeyedPool.acquire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L252" target="_blank" rel="noopener" title="pool.KeyedPool.acquire on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.acquire<K: Eq + Hash + Clone, T: ?Discard>(mut p: KeyedPool<K, T>, key: K, now_ns: u64) -> KeyedAcquireOutcome<T> fails { Error }
```

Acquires a lease for `key` at timestamp `now_ns`.

Reuses the warmest non-expired idle resource in `key`'s bucket when available, or reserves a new
slot respecting `max_per_key`, `config.max_size` (global), and `config.max_keys` (checked
before `max_size` for a new key; `Error.KeyLimitReached` does not increment
`Stats.rejected_full`). When a cap is hit and expiration is configured, expired idle entries in
other buckets are lazily evicted first so stale buckets do not cause spurious rejections. Clones
`key` only when creating a new bucket (once for the slot and once for the index).

<div class="ref-item" id="pool-KeyedPool-close" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-close">pool.KeyedPool.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L466" target="_blank" rel="noopener" title="pool.KeyedPool.close on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.close<K, T: ?Discard>(mut p: KeyedPool<K, T>) -> Vec<T>
```

Marks `p` closed (idempotently), prunes all active key buckets, and returns every idle and
retired resource for the caller to close.

Subsequent acquires fail with `Error.Closed`. Outstanding tickets may still be returned
via `KeyedPool.release` (returning `Option.Some(value)`) or `KeyedPool.discard`; generation
stamps guarantee pruned buckets are never underflowed while global `in_use` drains to `0`.

<div class="ref-item" id="pool-KeyedPool-config" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-config">pool.KeyedPool.config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L202" target="_blank" rel="noopener" title="pool.KeyedPool.config on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.config<K, T: ?Discard>(p: KeyedPool<K, T>) -> Config
```

Returns a copy of `p`'s configuration.

<div class="ref-item" id="pool-KeyedPool-discard" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-discard">pool.KeyedPool.discard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L428" target="_blank" rel="noopener" title="pool.KeyedPool.discard on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.discard<K: Eq + Hash, T: ?Discard>(mut p: KeyedPool<K, T>, move ticket: KeyedTicket)
```

Releases the checked-out slot represented by `ticket` without returning a resource, incrementing
`invalidated` and pruning the bucket if it is now empty. Safe after `close` (decrements global
`in_use` without touching pruned slots). Traps if `ticket` was issued by a different pool.

<div class="ref-item" id="pool-KeyedPool-drain_retired" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-drain_retired">pool.KeyedPool.drain_retired</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L446" target="_blank" rel="noopener" title="pool.KeyedPool.drain_retired on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.drain_retired<K, T: ?Discard>(mut p: KeyedPool<K, T>) -> Vec<T>
```

Drains and returns any resources previously staged during lazy expiration in
`KeyedPool.acquire`.

<div class="ref-item" id="pool-KeyedPool-evict_expired" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-evict_expired">pool.KeyedPool.evict_expired</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L452" target="_blank" rel="noopener" title="pool.KeyedPool.evict_expired on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.evict_expired<K: Eq + Hash, T: ?Discard>(mut p: KeyedPool<K, T>, now_ns: u64) -> Vec<T>
```

Evicts expired idle resources across all keys as of `now_ns`, prunes every bucket that becomes
empty, and returns the evicted resources together with any lazily retired resources.

<div class="ref-item" id="pool-KeyedPool-id" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-id">pool.KeyedPool.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L197" target="_blank" rel="noopener" title="pool.KeyedPool.id on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.id<K, T: ?Discard>(p: KeyedPool<K, T>) -> u64
```

Returns the monotonic process-unique identifier of `p`.

<div class="ref-item" id="pool-KeyedPool-into_idle" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-into_idle">pool.KeyedPool.into_idle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L487" target="_blank" rel="noopener" title="pool.KeyedPool.into_idle on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.into_idle<K, T: ?Discard>(move p: KeyedPool<K, T>) -> Vec<T>
```

Consumes `p` and returns all remaining idle and retired resources so linear `KeyedPool<K, T>`
instances can be destroyed cleanly once every lease has been returned. Traps if `p.total_in_use > 0`.

<div class="ref-item" id="pool-KeyedPool-is_closed" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-is_closed">pool.KeyedPool.is_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L212" target="_blank" rel="noopener" title="pool.KeyedPool.is_closed on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.is_closed<K, T: ?Discard>(p: KeyedPool<K, T>) -> bool
```

Returns `true` after `KeyedPool.close` has been called on `p`.

<div class="ref-item" id="pool-KeyedPool-key_count" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-key_count">pool.KeyedPool.key_count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L217" target="_blank" rel="noopener" title="pool.KeyedPool.key_count on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.key_count<K, T: ?Discard>(p: KeyedPool<K, T>) -> u64
```

Returns the number of currently active (non-empty) key buckets in `p`.

<div class="ref-item" id="pool-KeyedPool-key_idle" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-key_idle">pool.KeyedPool.key_idle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L222" target="_blank" rel="noopener" title="pool.KeyedPool.key_idle on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.key_idle<K: Eq + Hash, T: ?Discard>(p: KeyedPool<K, T>, key: K) -> u64
```

Returns the number of idle resources currently pooled for `key` (`0` if absent).

<div class="ref-item" id="pool-KeyedPool-key_in_use" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-key_in_use">pool.KeyedPool.key_in_use</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L231" target="_blank" rel="noopener" title="pool.KeyedPool.key_in_use on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.key_in_use<K: Eq + Hash, T: ?Discard>(p: KeyedPool<K, T>, key: K) -> u64
```

Returns the number of checked-out resources currently in use for `key` (`0` if absent).

<div class="ref-item" id="pool-KeyedPool-max_per_key" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-max_per_key">pool.KeyedPool.max_per_key</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L207" target="_blank" rel="noopener" title="pool.KeyedPool.max_per_key on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.max_per_key<K, T: ?Discard>(p: KeyedPool<K, T>) -> u64
```

Returns the configured maximum number of live resources per key.

<div class="ref-item" id="pool-KeyedPool-new" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-new">pool.KeyedPool.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L166" target="_blank" rel="noopener" title="pool.KeyedPool.new on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.new<K: Eq + Hash, T: ?Discard>(config: Config, max_per_key: u64) -> KeyedPool<K, T> fails { Error }
```

Creates a new empty `KeyedPool` with global/expiry/key-limit `config` and per-key cap
`max_per_key`.

Fails with `Error.InvalidConfig` if `config` is invalid, `max_per_key == 0`,
`max_per_key > config.max_size`, or `config.min_idle > max_per_key`.

<div class="ref-item" id="pool-KeyedPool-release" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-release">pool.KeyedPool.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L354" target="_blank" rel="noopener" title="pool.KeyedPool.release on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.release<K: Eq + Hash, T: ?Discard>(mut p: KeyedPool<K, T>, move ticket: KeyedTicket, move value: T, now_ns: u64) -> Option<T>
```

Returns `value` to `p` and consumes `ticket`.

Returns `Option.None` when `value` is kept in its key's idle stack, or `Option.Some(value)` when
`p` is closed, the bucket was pruned, `value` reached `max_lifetime_ns`, or a cap is already
full. Closed pools and pruned buckets are checked before `max_lifetime_ns`, so returning a
lifetime-expired value there does not increment `evicted_lifetime`. Prunes the bucket if
rejecting `value` leaves it empty. Traps if `ticket` was issued by a different pool.

<div class="ref-item" id="pool-KeyedPool-release_if_healthy" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-release_if_healthy">pool.KeyedPool.release_if_healthy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L411" target="_blank" rel="noopener" title="pool.KeyedPool.release_if_healthy on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.release_if_healthy<K: Eq + Hash, T: ?Discard>(mut p: KeyedPool<K, T>, move ticket: KeyedTicket, move value: T, healthy: bool, now_ns: u64) -> Option<T>
```

Returns `value` to `p` only when `healthy` is `true`; otherwise discards `ticket` (counting
`invalidated` and pruning an empty bucket) and returns `Option.Some(value)` for the caller to
close. Traps if `ticket` was issued by a different pool.

<div class="ref-item" id="pool-KeyedPool-retired_len" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-retired_len">pool.KeyedPool.retired_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L240" target="_blank" rel="noopener" title="pool.KeyedPool.retired_len on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.retired_len<K, T: ?Discard>(p: KeyedPool<K, T>) -> u64
```

Returns the number of lazily expired resources waiting to be drained.

<div class="ref-item" id="pool-KeyedPool-stats" data-of="pool.KeyedPool"><a class="ref-name" href="#pool-KeyedPool-stats">pool.KeyedPool.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood#L499" target="_blank" rel="noopener" title="pool.KeyedPool.stats on GitHub">pkg/pool/keyed.blood ↗</a></div>

```blood sig
pub fn pool.KeyedPool.stats<K, T: ?Discard>(p: KeyedPool<K, T>) -> Stats
```

Returns a snapshot of `p`'s global occupancy and cumulative counters.

</div>

<div class="ref-item" id="pool-KeyedTicket"><a class="ref-name" href="#pool-KeyedTicket">pool.KeyedTicket</a><a class="ref-of" href="#of-pool-KeyedTicket">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/types.blood#L108" target="_blank" rel="noopener" title="pool.KeyedTicket on GitHub">pkg/pool/types.blood ↗</a></div>

```blood sig
pub linear struct pool.KeyedTicket
```

Linear checkout token representing one checked-out slot for a key in a specific `KeyedPool`.

Carries the owning pool's identifier and the bucket's slot index and generation so returning a
ticket after `close` or bucket pruning still decrements `in_use` accurately without underflow.
Passing a ticket to a different pool traps.

<div class="ref-members" id="of-pool-KeyedTicket">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pool-KeyedTicket-created_at_ns" data-of="pool.KeyedTicket"><a class="ref-name" href="#pool-KeyedTicket-created_at_ns">pool.KeyedTicket.created_at_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/types.blood#L121" target="_blank" rel="noopener" title="pool.KeyedTicket.created_at_ns on GitHub">pkg/pool/types.blood ↗</a></div>

```blood sig
pub fn pool.KeyedTicket.created_at_ns(ticket: KeyedTicket) -> u64
```

Returns the creation timestamp (in nanoseconds) tracked for the leased resource.

<div class="ref-item" id="pool-KeyedTicket-pool_id" data-of="pool.KeyedTicket"><a class="ref-name" href="#pool-KeyedTicket-pool_id">pool.KeyedTicket.pool_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/types.blood#L116" target="_blank" rel="noopener" title="pool.KeyedTicket.pool_id on GitHub">pkg/pool/types.blood ↗</a></div>

```blood sig
pub fn pool.KeyedTicket.pool_id(ticket: KeyedTicket) -> u64
```

Returns the monotonic identifier of the `KeyedPool` that issued `ticket`.

</div>

<div class="ref-item" id="pool-LeaseTicket"><a class="ref-name" href="#pool-LeaseTicket">pool.LeaseTicket</a><a class="ref-of" href="#of-pool-LeaseTicket">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/types.blood#L75" target="_blank" rel="noopener" title="pool.LeaseTicket on GitHub">pkg/pool/types.blood ↗</a></div>

```blood sig
pub linear struct pool.LeaseTicket
```

Linear checkout token representing one checked-out slot in a specific `Pool`.

Because `LeaseTicket` is `linear`, every acquired ticket must be consumed via `Pool.release`,
`Pool.release_if_healthy`, or `Pool.discard`, preventing leaked `in_use` slots. Passing a
ticket to a different pool traps.

<div class="ref-members" id="of-pool-LeaseTicket">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pool-LeaseTicket-created_at_ns" data-of="pool.LeaseTicket"><a class="ref-name" href="#pool-LeaseTicket-created_at_ns">pool.LeaseTicket.created_at_ns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/types.blood#L86" target="_blank" rel="noopener" title="pool.LeaseTicket.created_at_ns on GitHub">pkg/pool/types.blood ↗</a></div>

```blood sig
pub fn pool.LeaseTicket.created_at_ns(ticket: LeaseTicket) -> u64
```

Returns the creation timestamp (in nanoseconds) tracked for the leased resource.

<div class="ref-item" id="pool-LeaseTicket-pool_id" data-of="pool.LeaseTicket"><a class="ref-name" href="#pool-LeaseTicket-pool_id">pool.LeaseTicket.pool_id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/types.blood#L81" target="_blank" rel="noopener" title="pool.LeaseTicket.pool_id on GitHub">pkg/pool/types.blood ↗</a></div>

```blood sig
pub fn pool.LeaseTicket.pool_id(ticket: LeaseTicket) -> u64
```

Returns the monotonic identifier of the `Pool` that issued `ticket`.

</div>

<div class="ref-item" id="pool-Pool"><a class="ref-name" href="#pool-Pool">pool.Pool</a><a class="ref-of" href="#of-pool-Pool">15 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/pool.blood#L15" target="_blank" rel="noopener" title="pool.Pool on GitHub">pkg/pool/pool.blood ↗</a></div>

```blood sig
pub struct pool.Pool<T>
```

A bounded resource pool supporting discardable and linear (`?Discard`) resources.

`Pool` leaves itself non-`linear` so `Pool<T>` is automatically discardable when `T` is
discardable, automatically linear when `T` is linear, and structurally `Portable` when `T` is
`Portable` (working directly inside `std.sync.Shared<std.sync.Mutex<Pool<T>>>`). When `T` is
linear, consume the drained pool with `Pool.into_idle` after all outstanding tickets return.

Idle resources are reused in LIFO (most-recently-returned, warmest) order. Expired entries
encountered lazily during `Pool.acquire` are staged in an internal retired queue (not counted
toward `idle` or `in_use`) so `acquire` never drops a `?Discard` resource; call
`Pool.evict_expired`, `Pool.drain_retired`, or `Pool.close` to retrieve and close them.

<div class="ref-members" id="of-pool-Pool">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="pool-Pool-acquire" data-of="pool.Pool"><a class="ref-name" href="#pool-Pool-acquire">pool.Pool.acquire</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/pool.blood#L90" target="_blank" rel="noopener" title="pool.Pool.acquire on GitHub">pkg/pool/pool.blood ↗</a></div>

```blood sig
pub fn pool.Pool.acquire<T: ?Discard>(mut p: Pool<T>, now_ns: u64) -> AcquireOutcome<T> fails { Error }
```

Acquires a lease from `p` at timestamp `now_ns`.

Reuses the warmest non-expired idle resource when available (`AcquireOutcome.Reused`), or
reserves a slot for a new resource when `idle + in_use < max_size` (`AcquireOutcome.Create`).
Fails with `Error.Closed` if closed or `Error.Full` if at capacity.

<div class="ref-item" id="pool-Pool-close" data-of="pool.Pool"><a class="ref-name" href="#pool-Pool-close">pool.Pool.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/pool.blood#L214" target="_blank" rel="noopener" title="pool.Pool.close on GitHub">pkg/pool/pool.blood ↗</a></div>

```blood sig
pub fn pool.Pool.close<T: ?Discard>(mut p: Pool<T>) -> Vec<T>
```

Marks `p` closed (idempotently) and returns all currently idle and retired resources for the
caller to close.

Subsequent acquires fail with `Error.Closed`. Outstanding tickets may still be returned
via `Pool.release` (which returns `Option.Some(value)`) or `Pool.discard`, draining
`in_use` to `0`.

<div class="ref-item" id="pool-Pool-config" data-of="pool.Pool"><a class="ref-name" href="#pool-Pool-config">pool.Pool.config</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/pool.blood#L58" target="_blank" rel="noopener" title="pool.Pool.config on GitHub">pkg/pool/pool.blood ↗</a></div>

```blood sig
pub fn pool.Pool.config<T: ?Discard>(p: Pool<T>) -> Config
```

Returns a copy of `p`'s configuration.

<div class="ref-item" id="pool-Pool-discard" data-of="pool.Pool"><a class="ref-name" href="#pool-Pool-discard">pool.Pool.discard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/pool.blood#L177" target="_blank" rel="noopener" title="pool.Pool.discard on GitHub">pkg/pool/pool.blood ↗</a></div>

```blood sig
pub fn pool.Pool.discard<T: ?Discard>(mut p: Pool<T>, move ticket: LeaseTicket)
```

Releases the checked-out slot represented by `ticket` without returning a resource, incrementing
`invalidated`. Use when constructing a resource after `AcquireOutcome.Create` fails or after
closing an unhealthy resource. Traps if `ticket` was issued by a different pool.

<div class="ref-item" id="pool-Pool-drain_retired" data-of="pool.Pool"><a class="ref-name" href="#pool-Pool-drain_retired">pool.Pool.drain_retired</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/pool.blood#L186" target="_blank" rel="noopener" title="pool.Pool.drain_retired on GitHub">pkg/pool/pool.blood ↗</a></div>

```blood sig
pub fn pool.Pool.drain_retired<T: ?Discard>(mut p: Pool<T>) -> Vec<T>
```

Drains and returns any resources previously staged during lazy expiration in `Pool.acquire`.

<div class="ref-item" id="pool-Pool-evict_expired" data-of="pool.Pool"><a class="ref-name" href="#pool-Pool-evict_expired">pool.Pool.evict_expired</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/pool.blood#L193" target="_blank" rel="noopener" title="pool.Pool.evict_expired on GitHub">pkg/pool/pool.blood ↗</a></div>

```blood sig
pub fn pool.Pool.evict_expired<T: ?Discard>(mut p: Pool<T>, now_ns: u64) -> Vec<T>
```

Evicts all expired idle resources as of `now_ns` (respecting `min_idle` for `idle_ttl_ns`, never
for `max_lifetime_ns`) and returns them together with any lazily retired resources for the
caller to close.

<div class="ref-item" id="pool-Pool-id" data-of="pool.Pool"><a class="ref-name" href="#pool-Pool-id">pool.Pool.id</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/pool.blood#L53" target="_blank" rel="noopener" title="pool.Pool.id on GitHub">pkg/pool/pool.blood ↗</a></div>

```blood sig
pub fn pool.Pool.id<T: ?Discard>(p: Pool<T>) -> u64
```

Returns the monotonic process-unique identifier of `p`.

<div class="ref-item" id="pool-Pool-idle_deficit" data-of="pool.Pool"><a class="ref-name" href="#pool-Pool-idle_deficit">pool.Pool.idle_deficit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/pool.blood#L75" target="_blank" rel="noopener" title="pool.Pool.idle_deficit on GitHub">pkg/pool/pool.blood ↗</a></div>

```blood sig
pub fn pool.Pool.idle_deficit<T: ?Discard>(p: Pool<T>) -> u64
```

Returns how many additional idle resources can currently be pre-warmed to reach `min_idle`
without exceeding `max_size` (`0` when closed).

<div class="ref-item" id="pool-Pool-into_idle" data-of="pool.Pool"><a class="ref-name" href="#pool-Pool-into_idle">pool.Pool.into_idle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/pool.blood#L223" target="_blank" rel="noopener" title="pool.Pool.into_idle on GitHub">pkg/pool/pool.blood ↗</a></div>

```blood sig
pub fn pool.Pool.into_idle<T: ?Discard>(move p: Pool<T>) -> Vec<T>
```

Consumes `p` and returns all remaining idle and retired resources so linear `Pool<T>` instances
can be destroyed cleanly once every lease has been returned. Traps if `in_use > 0`.

<div class="ref-item" id="pool-Pool-is_closed" data-of="pool.Pool"><a class="ref-name" href="#pool-Pool-is_closed">pool.Pool.is_closed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/pool.blood#L63" target="_blank" rel="noopener" title="pool.Pool.is_closed on GitHub">pkg/pool/pool.blood ↗</a></div>

```blood sig
pub fn pool.Pool.is_closed<T: ?Discard>(p: Pool<T>) -> bool
```

Returns `true` after `Pool.close` has been called on `p`.

<div class="ref-item" id="pool-Pool-new" data-of="pool.Pool"><a class="ref-name" href="#pool-Pool-new">pool.Pool.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/pool.blood#L34" target="_blank" rel="noopener" title="pool.Pool.new on GitHub">pkg/pool/pool.blood ↗</a></div>

```blood sig
pub fn pool.Pool.new<T: ?Discard>(config: Config) -> Pool<T> fails { Error }
```

Creates a new empty `Pool` after validating `config`.

Fails with `Error.InvalidConfig` if `config.max_size == 0` or
`config.min_idle > config.max_size`.

<div class="ref-item" id="pool-Pool-release" data-of="pool.Pool"><a class="ref-name" href="#pool-Pool-release">pool.Pool.release</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/pool.blood#L132" target="_blank" rel="noopener" title="pool.Pool.release on GitHub">pkg/pool/pool.blood ↗</a></div>

```blood sig
pub fn pool.Pool.release<T: ?Discard>(mut p: Pool<T>, move ticket: LeaseTicket, move value: T, now_ns: u64) -> Option<T>
```

Returns `value` to `p` and consumes `ticket`.

Returns `Option.None` when `value` is kept in the idle stack, or `Option.Some(value)` when `p`
is closed or `value` has reached `max_lifetime_ns` — letting the caller close a linear resource
cleanly without leaks. A closed pool is checked before `max_lifetime_ns`, so a lifetime-expired
value returned after `close` does not increment `evicted_lifetime`. Traps if `ticket` was issued
by a different pool.

<div class="ref-item" id="pool-Pool-release_if_healthy" data-of="pool.Pool"><a class="ref-name" href="#pool-Pool-release_if_healthy">pool.Pool.release_if_healthy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/pool.blood#L160" target="_blank" rel="noopener" title="pool.Pool.release_if_healthy on GitHub">pkg/pool/pool.blood ↗</a></div>

```blood sig
pub fn pool.Pool.release_if_healthy<T: ?Discard>(mut p: Pool<T>, move ticket: LeaseTicket, move value: T, healthy: bool, now_ns: u64) -> Option<T>
```

Returns `value` to `p` only when `healthy` is `true`; otherwise discards `ticket` (counting
`invalidated`) and returns `Option.Some(value)` for the caller to close. Traps if `ticket` was
issued by a different pool.

<div class="ref-item" id="pool-Pool-retired_len" data-of="pool.Pool"><a class="ref-name" href="#pool-Pool-retired_len">pool.Pool.retired_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/pool.blood#L69" target="_blank" rel="noopener" title="pool.Pool.retired_len on GitHub">pkg/pool/pool.blood ↗</a></div>

```blood sig
pub fn pool.Pool.retired_len<T: ?Discard>(p: Pool<T>) -> u64
```

Returns the number of lazily expired resources waiting to be drained via `Pool.evict_expired`,
`Pool.drain_retired`, or `Pool.close`.

<div class="ref-item" id="pool-Pool-stats" data-of="pool.Pool"><a class="ref-name" href="#pool-Pool-stats">pool.Pool.stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/pool.blood#L232" target="_blank" rel="noopener" title="pool.Pool.stats on GitHub">pkg/pool/pool.blood ↗</a></div>

```blood sig
pub fn pool.Pool.stats<T: ?Discard>(p: Pool<T>) -> Stats
```

Returns a snapshot of `p`'s occupancy and cumulative counters.

</div>

<div class="ref-item" id="pool-Stats"><a class="ref-name" href="#pool-Stats">pool.Stats</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/types.blood#L36" target="_blank" rel="noopener" title="pool.Stats on GitHub">pkg/pool/types.blood ↗</a></div>

```blood sig
pub struct pool.Stats { idle: u64, in_use: u64, max_size: u64, hits: u64, misses: u64, evicted_idle: u64, evicted_lifetime: u64, invalidated: u64, rejected_full: u64 }
```

Point-in-time occupancy and lifetime counters for a `Pool` or `KeyedPool`.

- `idle: u64`: Number of currently pooled idle resources (excluding retired entries awaiting drain).
- `in_use: u64`: Number of resources currently checked out under live tickets.
- `max_size: u64`: Configured maximum live capacity (`idle + in_use <= max_size`).
- `hits: u64`: Total acquires satisfied by reusing an idle resource.
- `misses: u64`: Total acquires that reserved a fresh slot for the caller to create a resource.
- `evicted_idle: u64`: Total idle resources evicted because their idle time reached `idle_ttl_ns`.
- `evicted_lifetime: u64`: Total resources evicted or rejected on release because their age reached `max_lifetime_ns`.
- `invalidated: u64`: Total slots retired via `discard` or unhealthy release.
- `rejected_full: u64`: Total acquires rejected with `Error.Full`.


## Enums

<div class="ref-item" id="pool-AcquireOutcome"><a class="ref-name" href="#pool-AcquireOutcome">pool.AcquireOutcome</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/types.blood#L144" target="_blank" rel="noopener" title="pool.AcquireOutcome on GitHub">pkg/pool/types.blood ↗</a></div>

```blood sig
pub enum pool.AcquireOutcome<T> { Reused { value: T, ticket: LeaseTicket }, Create { ticket: LeaseTicket } }
```

Result of calling `Pool.acquire`.

Returning a ticket instead of invoking a factory closure lets callers construct and tear down
resources with arbitrary `needs` (such as `std.sys.Net` or `std.sys.Fs`) outside the pool and
outside any surrounding `Mutex` critical section.

- `Reused { value: T, ticket: LeaseTicket }`: An idle resource was popped from the pool in LIFO order and leased under `ticket`.
- `Create { ticket: LeaseTicket }`: A slot was reserved under `ticket`; the caller must create the resource or call `Pool.discard` if creation fails.

<div class="ref-item" id="pool-Error"><a class="ref-name" href="#pool-Error">pool.Error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/types.blood#L59" target="_blank" rel="noopener" title="pool.Error on GitHub">pkg/pool/types.blood ↗</a></div>

```blood sig
pub enum pool.Error { Full, Closed, InvalidConfig, KeyLimitReached }
```

Failures returned while constructing or acquiring from a `Pool` or `KeyedPool`.

- `Full`: The pool (or target key in a `KeyedPool`) has reached its live capacity.
- `Closed`: The pool has been closed and no longer accepts acquires.
- `InvalidConfig`: The supplied `Config` or `max_per_key` violates invariants.
- `KeyLimitReached`: A `KeyedPool` already holds `max_keys` distinct active keys.

<div class="ref-item" id="pool-KeyedAcquireOutcome"><a class="ref-name" href="#pool-KeyedAcquireOutcome">pool.KeyedAcquireOutcome</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/types.blood#L153" target="_blank" rel="noopener" title="pool.KeyedAcquireOutcome on GitHub">pkg/pool/types.blood ↗</a></div>

```blood sig
pub enum pool.KeyedAcquireOutcome<T> { Reused { value: T, ticket: KeyedTicket }, Create { ticket: KeyedTicket } }
```

Result of calling `KeyedPool.acquire`.

- `Reused { value: T, ticket: KeyedTicket }`: An idle resource for the requested key was popped in LIFO order and leased under `ticket`.
- `Create { ticket: KeyedTicket }`: A slot was reserved under `ticket`; the caller must create the resource or call `KeyedPool.discard` if creation fails.


## Trait implementations

<p class="ref-impls"><code id="pool-Eq_for_Config">Eq for pool.Config</code> <code id="pool-Eq_for_Error">Eq for pool.Error</code> <code id="pool-Eq_for_Stats">Eq for pool.Stats</code> <code id="pool-Show_for_Config">Show for pool.Config</code> <code id="pool-Show_for_Error">Show for pool.Error</code> <code id="pool-Show_for_Stats">Show for pool.Stats</code></p>


## Files

| File | Items |
|---|---|
| [pkg/pool/keyed.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/keyed.blood) | 19 |
| [pkg/pool/pool.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/pool.blood) | 16 |
| [pkg/pool/types.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/pool/types.blood) | 12 |
