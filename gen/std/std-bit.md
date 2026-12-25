---
title: std/bit
description: BitFlags: fieldless enums as bit masks, plus bit sets.
---

`std/bit` has 180 public items in blood 0.0.22. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

| File | Items |
|---|---|
| [std/bit/bitflags.blood](#std-bit-bitflags-blood) | 103 |
| [std/bit/bitmatrix.blood](#std-bit-bitmatrix-blood) | 44 |
| [std/bit/bitset.blood](#std-bit-bitset-blood) | 33 |

## std/bit/bitflags.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood)

<p class="ref-kind">Traits</p>

<div class="ref-item" id="std-BitFlags"><a class="ref-name" href="#std-BitFlags">std.BitFlags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L18" target="_blank" rel="noopener" aria-label="std.BitFlags on GitHub">source ↗</a></div>

```blood sig
pub trait std.BitFlags
```

Maps each variant of a fieldless enum (up to 64 variants) to a distinct bit in a `u64` mask.

Derive with `@derive(std.BitFlags)`. A manual implementation must ensure `to_mask(flag)` is
a subset of `all_mask()` and non-zero for every distinct flag.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-Flags"><a class="ref-name" href="#std-Flags">std.Flags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L88" target="_blank" rel="noopener" aria-label="std.Flags on GitHub">source ↗</a></div>

```blood sig
pub struct std.Flags<E>
```

A type-tagged `u64` bitmask of flags from enum `E`.

The backing `raw` word is private so callers cannot forge unknown bits or mix flag sets from
distinct enums. Because `E` is phantom, `std.Flags<E>` is unconditionally `Copy`, `std.Eq`,
`std.Hash`, `std.Show`, and `std.Default`.

<div class="ref-item" id="std-Flags16"><a class="ref-name" href="#std-Flags16">std.Flags16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L416" target="_blank" rel="noopener" aria-label="std.Flags16 on GitHub">source ↗</a></div>

```blood sig
pub struct std.Flags16<E>
```

A compact 2-byte (`u16`) type-tagged bitmask of flags from enum `E`, for enums whose
`all_mask()` fits in `16` bits (`<= 0xffff`).

Because `E` is phantom, `std.Flags16<E>` is unconditionally `Copy`, `std.Eq`, `std.Hash`,
`std.Show`, and `std.Default`, and preserves the same semantics as `std.Flags<E>` via
`to_flags()`. If `E` defines bits at or above bit `16`, operations whose result would
set an out-of-width bit (`of`, `with`, `insert`, `toggle`, `all`, `complement`) trap via
`requires_violation` instead of silently truncating; `contains` and `is_all` return `false`
for unrepresentable bits; `without` and `remove` clear only bits within the lower `16`;
and `from_bits` accepts any `u16` whose set bits all belong to `all_mask()`.

<div class="ref-item" id="std-Flags32"><a class="ref-name" href="#std-Flags32">std.Flags32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L542" target="_blank" rel="noopener" aria-label="std.Flags32 on GitHub">source ↗</a></div>

```blood sig
pub struct std.Flags32<E>
```

A compact 4-byte (`u32`) type-tagged bitmask of flags from enum `E`, for enums whose
`all_mask()` fits in `32` bits (`<= 0xffff_ffff`).

Because `E` is phantom, `std.Flags32<E>` is unconditionally `Copy`, `std.Eq`, `std.Hash`,
`std.Show`, and `std.Default`, and preserves the same semantics as `std.Flags<E>` via
`to_flags()`. If `E` defines bits at or above bit `32`, operations whose result would
set an out-of-width bit (`of`, `with`, `insert`, `toggle`, `all`, `complement`) trap via
`requires_violation` instead of silently truncating; `contains` and `is_all` return `false`
for unrepresentable bits; `without` and `remove` clear only bits within the lower `32`;
and `from_bits` accepts any `u32` whose set bits all belong to `all_mask()`.

<div class="ref-item" id="std-Flags8"><a class="ref-name" href="#std-Flags8">std.Flags8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L290" target="_blank" rel="noopener" aria-label="std.Flags8 on GitHub">source ↗</a></div>

```blood sig
pub struct std.Flags8<E>
```

A compact 1-byte (`u8`) type-tagged bitmask of flags from enum `E`, for enums whose
`all_mask()` fits in `8` bits (`<= 0xff`).

Because `E` is phantom, `std.Flags8<E>` is unconditionally `Copy`, `std.Eq`, `std.Hash`,
`std.Show`, and `std.Default`, and preserves the same semantics as `std.Flags<E>` via
`to_flags()`. If `E` defines bits at or above bit `8`, operations whose result would
set an out-of-width bit (`of`, `with`, `insert`, `toggle`, `all`, `complement`) trap via
`requires_violation` instead of silently truncating; `contains` and `is_all` return `false`
for unrepresentable bits; `without` and `remove` clear only bits within the lower `8`;
and `from_bits` accepts any `u8` whose set bits all belong to `all_mask()`.

<p class="ref-kind">Trait methods</p>

<div class="ref-item" id="std-BitFlags-all_mask"><a class="ref-name" href="#std-BitFlags-all_mask">std.BitFlags.all_mask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L22" target="_blank" rel="noopener" aria-label="std.BitFlags.all_mask on GitHub">source ↗</a></div>

```blood sig
fn std.BitFlags.all_mask() -> u64
```

The bitwise OR of every valid flag's mask (`0` for a 0-variant enum, `std.u64.MAX` for 64).

<div class="ref-item" id="std-BitFlags-to_mask"><a class="ref-name" href="#std-BitFlags-to_mask">std.BitFlags.to_mask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L20" target="_blank" rel="noopener" aria-label="std.BitFlags.to_mask on GitHub">source ↗</a></div>

```blood sig
fn std.BitFlags.to_mask(flag: Self) -> u64
```

The `u64` bitmask representing `flag` (`1u64 << ordinal` when derived).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-Flags-all"><a class="ref-name" href="#std-Flags-all">std.Flags.all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L107" target="_blank" rel="noopener" aria-label="std.Flags.all on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.all<E: std.BitFlags>() -> std.Flags<E>
```

A flag set containing every valid flag of `E`.

<div class="ref-item" id="std-Flags-bits"><a class="ref-name" href="#std-Flags-bits">std.Flags.bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L114" target="_blank" rel="noopener" aria-label="std.Flags.bits on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.bits<E>(f: std.Flags<E>) -> u64
```

The underlying raw `u64` bitmask (guaranteed to have no bits outside `all_mask()`).

<div class="ref-item" id="std-Flags-clear"><a class="ref-name" href="#std-Flags-clear">std.Flags.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L217" target="_blank" rel="noopener" aria-label="std.Flags.clear on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.clear<E>(mut f: std.Flags<E>)
```

Clears all flags from `f`.

<div class="ref-item" id="std-Flags-complement"><a class="ref-name" href="#std-Flags-complement">std.Flags.complement</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L252" target="_blank" rel="noopener" aria-label="std.Flags.complement on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.complement<E: std.BitFlags>(f: std.Flags<E>) -> std.Flags<E>
```

Returns the bitwise complement of `f` masked to `std.BitFlags.all_mask<E>()`, keeping unused
high bits clear.

<div class="ref-item" id="std-Flags-contains"><a class="ref-name" href="#std-Flags-contains">std.Flags.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L157" target="_blank" rel="noopener" aria-label="std.Flags.contains on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.contains<E: std.BitFlags>(f: std.Flags<E>, flag: E) -> bool
```

Whether `f` contains `flag`.

<div class="ref-item" id="std-Flags-contains_all"><a class="ref-name" href="#std-Flags-contains_all">std.Flags.contains_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L165" target="_blank" rel="noopener" aria-label="std.Flags.contains_all on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.contains_all<E>(f: std.Flags<E>, other: std.Flags<E>) -> bool
```

Whether `f` contains every flag set in `other` (`other ⊆ f`).

<div class="ref-item" id="std-Flags-count"><a class="ref-name" href="#std-Flags-count">std.Flags.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L151" target="_blank" rel="noopener" aria-label="std.Flags.count on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.count<E>(f: std.Flags<E>) -> u64
```

The number of set bits in `f`.

<div class="ref-item" id="std-Flags-difference"><a class="ref-name" href="#std-Flags-difference">std.Flags.difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L238" target="_blank" rel="noopener" aria-label="std.Flags.difference on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.difference<E>(a: std.Flags<E>, b: std.Flags<E>) -> std.Flags<E>
```

Returns the difference `a \ b` (`a & ~b`).

<div class="ref-item" id="std-Flags-empty"><a class="ref-name" href="#std-Flags-empty">std.Flags.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L95" target="_blank" rel="noopener" aria-label="std.Flags.empty on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.empty<E>() -> std.Flags<E>
```

An empty flag set with no bits set.

<div class="ref-item" id="std-Flags-from_bits"><a class="ref-name" href="#std-Flags-from_bits">std.Flags.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L121" target="_blank" rel="noopener" aria-label="std.Flags.from_bits on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.from_bits<E: std.BitFlags>(bits: u64) -> std.Option<std.Flags<E>>
```

Constructs a flag set from `bits` if every set bit belongs to `std.BitFlags.all_mask<E>()`,
or `std.Option.None` if any unknown bit is set.

<div class="ref-item" id="std-Flags-from_bits_truncate"><a class="ref-name" href="#std-Flags-from_bits_truncate">std.Flags.from_bits_truncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L131" target="_blank" rel="noopener" aria-label="std.Flags.from_bits_truncate on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.from_bits_truncate<E: std.BitFlags>(bits: u64) -> std.Flags<E>
```

Constructs a flag set from `bits`, discarding any unknown bits outside `all_mask()`.

<div class="ref-item" id="std-Flags-insert"><a class="ref-name" href="#std-Flags-insert">std.Flags.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L190" target="_blank" rel="noopener" aria-label="std.Flags.insert on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.insert<E: std.BitFlags>(mut f: std.Flags<E>, flag: E) -> bool
```

Inserts `flag` into `f` in place, returning `true` if `f` changed (was not already set).

<div class="ref-item" id="std-Flags-intersection"><a class="ref-name" href="#std-Flags-intersection">std.Flags.intersection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L231" target="_blank" rel="noopener" aria-label="std.Flags.intersection on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.intersection<E>(a: std.Flags<E>, b: std.Flags<E>) -> std.Flags<E>
```

Returns the intersection of `a` and `b` (`a & b`).

<div class="ref-item" id="std-Flags-intersects"><a class="ref-name" href="#std-Flags-intersects">std.Flags.intersects</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L172" target="_blank" rel="noopener" aria-label="std.Flags.intersects on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.intersects<E>(f: std.Flags<E>, other: std.Flags<E>) -> bool
```

Whether `f` and `other` share at least one set flag.

<div class="ref-item" id="std-Flags-is_all"><a class="ref-name" href="#std-Flags-is_all">std.Flags.is_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L144" target="_blank" rel="noopener" aria-label="std.Flags.is_all on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.is_all<E: std.BitFlags>(f: std.Flags<E>) -> bool
```

Whether every valid flag of `E` is set in `f`.

<div class="ref-item" id="std-Flags-is_empty"><a class="ref-name" href="#std-Flags-is_empty">std.Flags.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L138" target="_blank" rel="noopener" aria-label="std.Flags.is_empty on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.is_empty<E>(f: std.Flags<E>) -> bool
```

Whether no flags are set in `f`.

<div class="ref-item" id="std-Flags-of"><a class="ref-name" href="#std-Flags-of">std.Flags.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L101" target="_blank" rel="noopener" aria-label="std.Flags.of on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.of<E: std.BitFlags>(flag: E) -> std.Flags<E>
```

A flag set containing only `flag` (masked to `std.BitFlags.all_mask<E>()`).

<div class="ref-item" id="std-Flags-remove"><a class="ref-name" href="#std-Flags-remove">std.Flags.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L199" target="_blank" rel="noopener" aria-label="std.Flags.remove on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.remove<E: std.BitFlags>(mut f: std.Flags<E>, flag: E) -> bool
```

Removes `flag` from `f` in place, returning `true` if `f` changed (was previously set).

<div class="ref-item" id="std-Flags-symmetric_difference"><a class="ref-name" href="#std-Flags-symmetric_difference">std.Flags.symmetric_difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L245" target="_blank" rel="noopener" aria-label="std.Flags.symmetric_difference on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.symmetric_difference<E>(a: std.Flags<E>, b: std.Flags<E>) -> std.Flags<E>
```

Returns the symmetric difference `a △ b` (`a ^ b`).

<div class="ref-item" id="std-Flags-toggle"><a class="ref-name" href="#std-Flags-toggle">std.Flags.toggle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L208" target="_blank" rel="noopener" aria-label="std.Flags.toggle on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.toggle<E: std.BitFlags>(mut f: std.Flags<E>, flag: E) -> bool
```

Toggles `flag` in `f` in place, returning `true` if `flag` is now completely set.

<div class="ref-item" id="std-Flags-union"><a class="ref-name" href="#std-Flags-union">std.Flags.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L224" target="_blank" rel="noopener" aria-label="std.Flags.union on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.union<E>(a: std.Flags<E>, b: std.Flags<E>) -> std.Flags<E>
```

Returns the union of `a` and `b` (`a | b`).

<div class="ref-item" id="std-Flags-with"><a class="ref-name" href="#std-Flags-with">std.Flags.with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L178" target="_blank" rel="noopener" aria-label="std.Flags.with on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.with<E: std.BitFlags>(f: std.Flags<E>, flag: E) -> std.Flags<E>
```

Returns a copy of `f` with `flag` set (masked to `std.BitFlags.all_mask<E>()`).

<div class="ref-item" id="std-Flags-without"><a class="ref-name" href="#std-Flags-without">std.Flags.without</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L184" target="_blank" rel="noopener" aria-label="std.Flags.without on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags.without<E: std.BitFlags>(f: std.Flags<E>, flag: E) -> std.Flags<E>
```

Returns a copy of `f` with `flag` cleared (masked to `std.BitFlags.all_mask<E>()`).

<div class="ref-item" id="std-Flags16-all"><a class="ref-name" href="#std-Flags16-all">std.Flags16.all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L429" target="_blank" rel="noopener" aria-label="std.Flags16.all on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.all<E: std.BitFlags>() -> std.Flags16<E>
```

A flag set containing every valid flag of `E`. Traps if `all_mask()` exceeds `16` bits.

<div class="ref-item" id="std-Flags16-bits"><a class="ref-name" href="#std-Flags16-bits">std.Flags16.bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L434" target="_blank" rel="noopener" aria-label="std.Flags16.bits on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.bits<E>(f: std.Flags16<E>) -> u16
```

The underlying raw `u16` bitmask (guaranteed to have no bits outside `all_mask()`).

<div class="ref-item" id="std-Flags16-clear"><a class="ref-name" href="#std-Flags16-clear">std.Flags16.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L504" target="_blank" rel="noopener" aria-label="std.Flags16.clear on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.clear<E>(mut f: std.Flags16<E>)
```

Clears all flags from `f`.

<div class="ref-item" id="std-Flags16-complement"><a class="ref-name" href="#std-Flags16-complement">std.Flags16.complement</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L519" target="_blank" rel="noopener" aria-label="std.Flags16.complement on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.complement<E: std.BitFlags>(f: std.Flags16<E>) -> std.Flags16<E>
```

Returns the bitwise complement of `f` masked to `all_mask()`. Traps if `all_mask()` exceeds `16` bits.

<div class="ref-item" id="std-Flags16-contains"><a class="ref-name" href="#std-Flags16-contains">std.Flags16.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L460" target="_blank" rel="noopener" aria-label="std.Flags16.contains on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.contains<E: std.BitFlags>(f: std.Flags16<E>, flag: E) -> bool
```

Whether `f` contains `flag` (always `false` when `flag` requires a bit at or above `16`).

<div class="ref-item" id="std-Flags16-contains_all"><a class="ref-name" href="#std-Flags16-contains_all">std.Flags16.contains_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L466" target="_blank" rel="noopener" aria-label="std.Flags16.contains_all on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.contains_all<E>(f: std.Flags16<E>, other: std.Flags16<E>) -> bool
```

Whether `f` contains every flag set in `other` (`other ⊆ f`).

<div class="ref-item" id="std-Flags16-count"><a class="ref-name" href="#std-Flags16-count">std.Flags16.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L457" target="_blank" rel="noopener" aria-label="std.Flags16.count on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.count<E>(f: std.Flags16<E>) -> u64
```

The number of set bits in `f`.

<div class="ref-item" id="std-Flags16-difference"><a class="ref-name" href="#std-Flags16-difference">std.Flags16.difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L513" target="_blank" rel="noopener" aria-label="std.Flags16.difference on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.difference<E>(a: std.Flags16<E>, b: std.Flags16<E>) -> std.Flags16<E>
```

Returns the difference `a \ b` (`a & ~b`).

<div class="ref-item" id="std-Flags16-empty"><a class="ref-name" href="#std-Flags16-empty">std.Flags16.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L421" target="_blank" rel="noopener" aria-label="std.Flags16.empty on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.empty<E>() -> std.Flags16<E>
```

An empty `16`-bit flag set with no bits set.

<div class="ref-item" id="std-Flags16-from_bits"><a class="ref-name" href="#std-Flags16-from_bits">std.Flags16.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L437" target="_blank" rel="noopener" aria-label="std.Flags16.from_bits on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.from_bits<E: std.BitFlags>(bits: u16) -> std.Option<std.Flags16<E>>
```

Constructs a flag set from `bits` if every set bit belongs to `all_mask()`, else `.None`.

<div class="ref-item" id="std-Flags16-from_bits_truncate"><a class="ref-name" href="#std-Flags16-from_bits_truncate">std.Flags16.from_bits_truncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L446" target="_blank" rel="noopener" aria-label="std.Flags16.from_bits_truncate on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.from_bits_truncate<E: std.BitFlags>(bits: u16) -> std.Flags16<E>
```

Constructs a flag set from `bits`, discarding any bits outside `all_mask()`.

<div class="ref-item" id="std-Flags16-insert"><a class="ref-name" href="#std-Flags16-insert">std.Flags16.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L482" target="_blank" rel="noopener" aria-label="std.Flags16.insert on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.insert<E: std.BitFlags>(mut f: std.Flags16<E>, flag: E) -> bool
```

Inserts `flag` into `f` in place, returning `true` if `f` changed. Traps if `flag` exceeds `16` bits.

<div class="ref-item" id="std-Flags16-intersection"><a class="ref-name" href="#std-Flags16-intersection">std.Flags16.intersection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L510" target="_blank" rel="noopener" aria-label="std.Flags16.intersection on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.intersection<E>(a: std.Flags16<E>, b: std.Flags16<E>) -> std.Flags16<E>
```

Returns the intersection of `a` and `b` (`a & b`).

<div class="ref-item" id="std-Flags16-intersects"><a class="ref-name" href="#std-Flags16-intersects">std.Flags16.intersects</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L469" target="_blank" rel="noopener" aria-label="std.Flags16.intersects on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.intersects<E>(f: std.Flags16<E>, other: std.Flags16<E>) -> bool
```

Whether `f` and `other` share at least one set flag.

<div class="ref-item" id="std-Flags16-is_all"><a class="ref-name" href="#std-Flags16-is_all">std.Flags16.is_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L454" target="_blank" rel="noopener" aria-label="std.Flags16.is_all on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.is_all<E: std.BitFlags>(f: std.Flags16<E>) -> bool
```

Whether every valid flag of `E` is set in `f` (always `false` if `all_mask()` exceeds `16` bits).

<div class="ref-item" id="std-Flags16-is_empty"><a class="ref-name" href="#std-Flags16-is_empty">std.Flags16.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L451" target="_blank" rel="noopener" aria-label="std.Flags16.is_empty on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.is_empty<E>(f: std.Flags16<E>) -> bool
```

Whether no flags are set in `f`.

<div class="ref-item" id="std-Flags16-of"><a class="ref-name" href="#std-Flags16-of">std.Flags16.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L424" target="_blank" rel="noopener" aria-label="std.Flags16.of on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.of<E: std.BitFlags>(flag: E) -> std.Flags16<E>
```

A flag set containing only `flag`. Traps if `flag` sets a valid bit at or above bit `16`.

<div class="ref-item" id="std-Flags16-remove"><a class="ref-name" href="#std-Flags16-remove">std.Flags16.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L490" target="_blank" rel="noopener" aria-label="std.Flags16.remove on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.remove<E: std.BitFlags>(mut f: std.Flags16<E>, flag: E) -> bool
```

Removes `flag` from `f` in place, returning `true` if `f` changed (was previously set).

<div class="ref-item" id="std-Flags16-symmetric_difference"><a class="ref-name" href="#std-Flags16-symmetric_difference">std.Flags16.symmetric_difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L516" target="_blank" rel="noopener" aria-label="std.Flags16.symmetric_difference on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.symmetric_difference<E>(a: std.Flags16<E>, b: std.Flags16<E>) -> std.Flags16<E>
```

Returns the symmetric difference `a △ b` (`a ^ b`).

<div class="ref-item" id="std-Flags16-to_flags"><a class="ref-name" href="#std-Flags16-to_flags">std.Flags16.to_flags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L524" target="_blank" rel="noopener" aria-label="std.Flags16.to_flags on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.to_flags<E>(f: std.Flags16<E>) -> std.Flags<E>
```

Widens `f` to a 64-bit `std.Flags<E>`.

<div class="ref-item" id="std-Flags16-toggle"><a class="ref-name" href="#std-Flags16-toggle">std.Flags16.toggle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L497" target="_blank" rel="noopener" aria-label="std.Flags16.toggle on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.toggle<E: std.BitFlags>(mut f: std.Flags16<E>, flag: E) -> bool
```

Toggles `flag` in `f` in place, returning `true` if `flag` is now completely set. Traps if `flag` exceeds `16` bits.

<div class="ref-item" id="std-Flags16-union"><a class="ref-name" href="#std-Flags16-union">std.Flags16.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L507" target="_blank" rel="noopener" aria-label="std.Flags16.union on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.union<E>(a: std.Flags16<E>, b: std.Flags16<E>) -> std.Flags16<E>
```

Returns the union of `a` and `b` (`a | b`).

<div class="ref-item" id="std-Flags16-with"><a class="ref-name" href="#std-Flags16-with">std.Flags16.with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L472" target="_blank" rel="noopener" aria-label="std.Flags16.with on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.with<E: std.BitFlags>(f: std.Flags16<E>, flag: E) -> std.Flags16<E>
```

Returns a copy of `f` with `flag` set. Traps if `flag` sets a valid bit at or above bit `16`.

<div class="ref-item" id="std-Flags16-without"><a class="ref-name" href="#std-Flags16-without">std.Flags16.without</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L477" target="_blank" rel="noopener" aria-label="std.Flags16.without on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags16.without<E: std.BitFlags>(f: std.Flags16<E>, flag: E) -> std.Flags16<E>
```

Returns a copy of `f` with `flag` cleared.

<div class="ref-item" id="std-Flags32-all"><a class="ref-name" href="#std-Flags32-all">std.Flags32.all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L555" target="_blank" rel="noopener" aria-label="std.Flags32.all on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.all<E: std.BitFlags>() -> std.Flags32<E>
```

A flag set containing every valid flag of `E`. Traps if `all_mask()` exceeds `32` bits.

<div class="ref-item" id="std-Flags32-bits"><a class="ref-name" href="#std-Flags32-bits">std.Flags32.bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L560" target="_blank" rel="noopener" aria-label="std.Flags32.bits on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.bits<E>(f: std.Flags32<E>) -> u32
```

The underlying raw `u32` bitmask (guaranteed to have no bits outside `all_mask()`).

<div class="ref-item" id="std-Flags32-clear"><a class="ref-name" href="#std-Flags32-clear">std.Flags32.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L630" target="_blank" rel="noopener" aria-label="std.Flags32.clear on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.clear<E>(mut f: std.Flags32<E>)
```

Clears all flags from `f`.

<div class="ref-item" id="std-Flags32-complement"><a class="ref-name" href="#std-Flags32-complement">std.Flags32.complement</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L645" target="_blank" rel="noopener" aria-label="std.Flags32.complement on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.complement<E: std.BitFlags>(f: std.Flags32<E>) -> std.Flags32<E>
```

Returns the bitwise complement of `f` masked to `all_mask()`. Traps if `all_mask()` exceeds `32` bits.

<div class="ref-item" id="std-Flags32-contains"><a class="ref-name" href="#std-Flags32-contains">std.Flags32.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L586" target="_blank" rel="noopener" aria-label="std.Flags32.contains on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.contains<E: std.BitFlags>(f: std.Flags32<E>, flag: E) -> bool
```

Whether `f` contains `flag` (always `false` when `flag` requires a bit at or above `32`).

<div class="ref-item" id="std-Flags32-contains_all"><a class="ref-name" href="#std-Flags32-contains_all">std.Flags32.contains_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L592" target="_blank" rel="noopener" aria-label="std.Flags32.contains_all on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.contains_all<E>(f: std.Flags32<E>, other: std.Flags32<E>) -> bool
```

Whether `f` contains every flag set in `other` (`other ⊆ f`).

<div class="ref-item" id="std-Flags32-count"><a class="ref-name" href="#std-Flags32-count">std.Flags32.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L583" target="_blank" rel="noopener" aria-label="std.Flags32.count on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.count<E>(f: std.Flags32<E>) -> u64
```

The number of set bits in `f`.

<div class="ref-item" id="std-Flags32-difference"><a class="ref-name" href="#std-Flags32-difference">std.Flags32.difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L639" target="_blank" rel="noopener" aria-label="std.Flags32.difference on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.difference<E>(a: std.Flags32<E>, b: std.Flags32<E>) -> std.Flags32<E>
```

Returns the difference `a \ b` (`a & ~b`).

<div class="ref-item" id="std-Flags32-empty"><a class="ref-name" href="#std-Flags32-empty">std.Flags32.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L547" target="_blank" rel="noopener" aria-label="std.Flags32.empty on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.empty<E>() -> std.Flags32<E>
```

An empty `32`-bit flag set with no bits set.

<div class="ref-item" id="std-Flags32-from_bits"><a class="ref-name" href="#std-Flags32-from_bits">std.Flags32.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L563" target="_blank" rel="noopener" aria-label="std.Flags32.from_bits on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.from_bits<E: std.BitFlags>(bits: u32) -> std.Option<std.Flags32<E>>
```

Constructs a flag set from `bits` if every set bit belongs to `all_mask()`, else `.None`.

<div class="ref-item" id="std-Flags32-from_bits_truncate"><a class="ref-name" href="#std-Flags32-from_bits_truncate">std.Flags32.from_bits_truncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L572" target="_blank" rel="noopener" aria-label="std.Flags32.from_bits_truncate on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.from_bits_truncate<E: std.BitFlags>(bits: u32) -> std.Flags32<E>
```

Constructs a flag set from `bits`, discarding any bits outside `all_mask()`.

<div class="ref-item" id="std-Flags32-insert"><a class="ref-name" href="#std-Flags32-insert">std.Flags32.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L608" target="_blank" rel="noopener" aria-label="std.Flags32.insert on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.insert<E: std.BitFlags>(mut f: std.Flags32<E>, flag: E) -> bool
```

Inserts `flag` into `f` in place, returning `true` if `f` changed. Traps if `flag` exceeds `32` bits.

<div class="ref-item" id="std-Flags32-intersection"><a class="ref-name" href="#std-Flags32-intersection">std.Flags32.intersection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L636" target="_blank" rel="noopener" aria-label="std.Flags32.intersection on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.intersection<E>(a: std.Flags32<E>, b: std.Flags32<E>) -> std.Flags32<E>
```

Returns the intersection of `a` and `b` (`a & b`).

<div class="ref-item" id="std-Flags32-intersects"><a class="ref-name" href="#std-Flags32-intersects">std.Flags32.intersects</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L595" target="_blank" rel="noopener" aria-label="std.Flags32.intersects on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.intersects<E>(f: std.Flags32<E>, other: std.Flags32<E>) -> bool
```

Whether `f` and `other` share at least one set flag.

<div class="ref-item" id="std-Flags32-is_all"><a class="ref-name" href="#std-Flags32-is_all">std.Flags32.is_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L580" target="_blank" rel="noopener" aria-label="std.Flags32.is_all on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.is_all<E: std.BitFlags>(f: std.Flags32<E>) -> bool
```

Whether every valid flag of `E` is set in `f` (always `false` if `all_mask()` exceeds `32` bits).

<div class="ref-item" id="std-Flags32-is_empty"><a class="ref-name" href="#std-Flags32-is_empty">std.Flags32.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L577" target="_blank" rel="noopener" aria-label="std.Flags32.is_empty on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.is_empty<E>(f: std.Flags32<E>) -> bool
```

Whether no flags are set in `f`.

<div class="ref-item" id="std-Flags32-of"><a class="ref-name" href="#std-Flags32-of">std.Flags32.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L550" target="_blank" rel="noopener" aria-label="std.Flags32.of on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.of<E: std.BitFlags>(flag: E) -> std.Flags32<E>
```

A flag set containing only `flag`. Traps if `flag` sets a valid bit at or above bit `32`.

<div class="ref-item" id="std-Flags32-remove"><a class="ref-name" href="#std-Flags32-remove">std.Flags32.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L616" target="_blank" rel="noopener" aria-label="std.Flags32.remove on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.remove<E: std.BitFlags>(mut f: std.Flags32<E>, flag: E) -> bool
```

Removes `flag` from `f` in place, returning `true` if `f` changed (was previously set).

<div class="ref-item" id="std-Flags32-symmetric_difference"><a class="ref-name" href="#std-Flags32-symmetric_difference">std.Flags32.symmetric_difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L642" target="_blank" rel="noopener" aria-label="std.Flags32.symmetric_difference on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.symmetric_difference<E>(a: std.Flags32<E>, b: std.Flags32<E>) -> std.Flags32<E>
```

Returns the symmetric difference `a △ b` (`a ^ b`).

<div class="ref-item" id="std-Flags32-to_flags"><a class="ref-name" href="#std-Flags32-to_flags">std.Flags32.to_flags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L650" target="_blank" rel="noopener" aria-label="std.Flags32.to_flags on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.to_flags<E>(f: std.Flags32<E>) -> std.Flags<E>
```

Widens `f` to a 64-bit `std.Flags<E>`.

<div class="ref-item" id="std-Flags32-toggle"><a class="ref-name" href="#std-Flags32-toggle">std.Flags32.toggle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L623" target="_blank" rel="noopener" aria-label="std.Flags32.toggle on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.toggle<E: std.BitFlags>(mut f: std.Flags32<E>, flag: E) -> bool
```

Toggles `flag` in `f` in place, returning `true` if `flag` is now completely set. Traps if `flag` exceeds `32` bits.

<div class="ref-item" id="std-Flags32-union"><a class="ref-name" href="#std-Flags32-union">std.Flags32.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L633" target="_blank" rel="noopener" aria-label="std.Flags32.union on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.union<E>(a: std.Flags32<E>, b: std.Flags32<E>) -> std.Flags32<E>
```

Returns the union of `a` and `b` (`a | b`).

<div class="ref-item" id="std-Flags32-with"><a class="ref-name" href="#std-Flags32-with">std.Flags32.with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L598" target="_blank" rel="noopener" aria-label="std.Flags32.with on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.with<E: std.BitFlags>(f: std.Flags32<E>, flag: E) -> std.Flags32<E>
```

Returns a copy of `f` with `flag` set. Traps if `flag` sets a valid bit at or above bit `32`.

<div class="ref-item" id="std-Flags32-without"><a class="ref-name" href="#std-Flags32-without">std.Flags32.without</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L603" target="_blank" rel="noopener" aria-label="std.Flags32.without on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags32.without<E: std.BitFlags>(f: std.Flags32<E>, flag: E) -> std.Flags32<E>
```

Returns a copy of `f` with `flag` cleared.

<div class="ref-item" id="std-Flags8-all"><a class="ref-name" href="#std-Flags8-all">std.Flags8.all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L303" target="_blank" rel="noopener" aria-label="std.Flags8.all on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.all<E: std.BitFlags>() -> std.Flags8<E>
```

A flag set containing every valid flag of `E`. Traps if `all_mask()` exceeds `8` bits.

<div class="ref-item" id="std-Flags8-bits"><a class="ref-name" href="#std-Flags8-bits">std.Flags8.bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L308" target="_blank" rel="noopener" aria-label="std.Flags8.bits on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.bits<E>(f: std.Flags8<E>) -> u8
```

The underlying raw `u8` bitmask (guaranteed to have no bits outside `all_mask()`).

<div class="ref-item" id="std-Flags8-clear"><a class="ref-name" href="#std-Flags8-clear">std.Flags8.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L378" target="_blank" rel="noopener" aria-label="std.Flags8.clear on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.clear<E>(mut f: std.Flags8<E>)
```

Clears all flags from `f`.

<div class="ref-item" id="std-Flags8-complement"><a class="ref-name" href="#std-Flags8-complement">std.Flags8.complement</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L393" target="_blank" rel="noopener" aria-label="std.Flags8.complement on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.complement<E: std.BitFlags>(f: std.Flags8<E>) -> std.Flags8<E>
```

Returns the bitwise complement of `f` masked to `all_mask()`. Traps if `all_mask()` exceeds `8` bits.

<div class="ref-item" id="std-Flags8-contains"><a class="ref-name" href="#std-Flags8-contains">std.Flags8.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L334" target="_blank" rel="noopener" aria-label="std.Flags8.contains on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.contains<E: std.BitFlags>(f: std.Flags8<E>, flag: E) -> bool
```

Whether `f` contains `flag` (always `false` when `flag` requires a bit at or above `8`).

<div class="ref-item" id="std-Flags8-contains_all"><a class="ref-name" href="#std-Flags8-contains_all">std.Flags8.contains_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L340" target="_blank" rel="noopener" aria-label="std.Flags8.contains_all on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.contains_all<E>(f: std.Flags8<E>, other: std.Flags8<E>) -> bool
```

Whether `f` contains every flag set in `other` (`other ⊆ f`).

<div class="ref-item" id="std-Flags8-count"><a class="ref-name" href="#std-Flags8-count">std.Flags8.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L331" target="_blank" rel="noopener" aria-label="std.Flags8.count on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.count<E>(f: std.Flags8<E>) -> u64
```

The number of set bits in `f`.

<div class="ref-item" id="std-Flags8-difference"><a class="ref-name" href="#std-Flags8-difference">std.Flags8.difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L387" target="_blank" rel="noopener" aria-label="std.Flags8.difference on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.difference<E>(a: std.Flags8<E>, b: std.Flags8<E>) -> std.Flags8<E>
```

Returns the difference `a \ b` (`a & ~b`).

<div class="ref-item" id="std-Flags8-empty"><a class="ref-name" href="#std-Flags8-empty">std.Flags8.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L295" target="_blank" rel="noopener" aria-label="std.Flags8.empty on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.empty<E>() -> std.Flags8<E>
```

An empty `8`-bit flag set with no bits set.

<div class="ref-item" id="std-Flags8-from_bits"><a class="ref-name" href="#std-Flags8-from_bits">std.Flags8.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L311" target="_blank" rel="noopener" aria-label="std.Flags8.from_bits on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.from_bits<E: std.BitFlags>(bits: u8) -> std.Option<std.Flags8<E>>
```

Constructs a flag set from `bits` if every set bit belongs to `all_mask()`, else `.None`.

<div class="ref-item" id="std-Flags8-from_bits_truncate"><a class="ref-name" href="#std-Flags8-from_bits_truncate">std.Flags8.from_bits_truncate</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L320" target="_blank" rel="noopener" aria-label="std.Flags8.from_bits_truncate on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.from_bits_truncate<E: std.BitFlags>(bits: u8) -> std.Flags8<E>
```

Constructs a flag set from `bits`, discarding any bits outside `all_mask()`.

<div class="ref-item" id="std-Flags8-insert"><a class="ref-name" href="#std-Flags8-insert">std.Flags8.insert</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L356" target="_blank" rel="noopener" aria-label="std.Flags8.insert on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.insert<E: std.BitFlags>(mut f: std.Flags8<E>, flag: E) -> bool
```

Inserts `flag` into `f` in place, returning `true` if `f` changed. Traps if `flag` exceeds `8` bits.

<div class="ref-item" id="std-Flags8-intersection"><a class="ref-name" href="#std-Flags8-intersection">std.Flags8.intersection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L384" target="_blank" rel="noopener" aria-label="std.Flags8.intersection on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.intersection<E>(a: std.Flags8<E>, b: std.Flags8<E>) -> std.Flags8<E>
```

Returns the intersection of `a` and `b` (`a & b`).

<div class="ref-item" id="std-Flags8-intersects"><a class="ref-name" href="#std-Flags8-intersects">std.Flags8.intersects</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L343" target="_blank" rel="noopener" aria-label="std.Flags8.intersects on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.intersects<E>(f: std.Flags8<E>, other: std.Flags8<E>) -> bool
```

Whether `f` and `other` share at least one set flag.

<div class="ref-item" id="std-Flags8-is_all"><a class="ref-name" href="#std-Flags8-is_all">std.Flags8.is_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L328" target="_blank" rel="noopener" aria-label="std.Flags8.is_all on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.is_all<E: std.BitFlags>(f: std.Flags8<E>) -> bool
```

Whether every valid flag of `E` is set in `f` (always `false` if `all_mask()` exceeds `8` bits).

<div class="ref-item" id="std-Flags8-is_empty"><a class="ref-name" href="#std-Flags8-is_empty">std.Flags8.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L325" target="_blank" rel="noopener" aria-label="std.Flags8.is_empty on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.is_empty<E>(f: std.Flags8<E>) -> bool
```

Whether no flags are set in `f`.

<div class="ref-item" id="std-Flags8-of"><a class="ref-name" href="#std-Flags8-of">std.Flags8.of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L298" target="_blank" rel="noopener" aria-label="std.Flags8.of on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.of<E: std.BitFlags>(flag: E) -> std.Flags8<E>
```

A flag set containing only `flag`. Traps if `flag` sets a valid bit at or above bit `8`.

<div class="ref-item" id="std-Flags8-remove"><a class="ref-name" href="#std-Flags8-remove">std.Flags8.remove</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L364" target="_blank" rel="noopener" aria-label="std.Flags8.remove on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.remove<E: std.BitFlags>(mut f: std.Flags8<E>, flag: E) -> bool
```

Removes `flag` from `f` in place, returning `true` if `f` changed (was previously set).

<div class="ref-item" id="std-Flags8-symmetric_difference"><a class="ref-name" href="#std-Flags8-symmetric_difference">std.Flags8.symmetric_difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L390" target="_blank" rel="noopener" aria-label="std.Flags8.symmetric_difference on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.symmetric_difference<E>(a: std.Flags8<E>, b: std.Flags8<E>) -> std.Flags8<E>
```

Returns the symmetric difference `a △ b` (`a ^ b`).

<div class="ref-item" id="std-Flags8-to_flags"><a class="ref-name" href="#std-Flags8-to_flags">std.Flags8.to_flags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L398" target="_blank" rel="noopener" aria-label="std.Flags8.to_flags on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.to_flags<E>(f: std.Flags8<E>) -> std.Flags<E>
```

Widens `f` to a 64-bit `std.Flags<E>`.

<div class="ref-item" id="std-Flags8-toggle"><a class="ref-name" href="#std-Flags8-toggle">std.Flags8.toggle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L371" target="_blank" rel="noopener" aria-label="std.Flags8.toggle on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.toggle<E: std.BitFlags>(mut f: std.Flags8<E>, flag: E) -> bool
```

Toggles `flag` in `f` in place, returning `true` if `flag` is now completely set. Traps if `flag` exceeds `8` bits.

<div class="ref-item" id="std-Flags8-union"><a class="ref-name" href="#std-Flags8-union">std.Flags8.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L381" target="_blank" rel="noopener" aria-label="std.Flags8.union on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.union<E>(a: std.Flags8<E>, b: std.Flags8<E>) -> std.Flags8<E>
```

Returns the union of `a` and `b` (`a | b`).

<div class="ref-item" id="std-Flags8-with"><a class="ref-name" href="#std-Flags8-with">std.Flags8.with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L346" target="_blank" rel="noopener" aria-label="std.Flags8.with on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.with<E: std.BitFlags>(f: std.Flags8<E>, flag: E) -> std.Flags8<E>
```

Returns a copy of `f` with `flag` set. Traps if `flag` sets a valid bit at or above bit `8`.

<div class="ref-item" id="std-Flags8-without"><a class="ref-name" href="#std-Flags8-without">std.Flags8.without</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L351" target="_blank" rel="noopener" aria-label="std.Flags8.without on GitHub">source ↗</a></div>

```blood sig
pub fn std.Flags8.without<E: std.BitFlags>(f: std.Flags8<E>, flag: E) -> std.Flags8<E>
```

Returns a copy of `f` with `flag` cleared.

<div class="ref-item" id="std-meta-derive_bitflags"><a class="ref-name" href="#std-meta-derive_bitflags">std.meta.derive_bitflags</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitflags.blood#L28" target="_blank" rel="noopener" aria-label="std.meta.derive_bitflags on GitHub">source ↗</a></div>

```blood sig
pub fn std.meta.derive_bitflags(s: std.meta.Schema) -> std.meta.DerivePlan
```

Deriver for `@derive(std.BitFlags)`: emits `to_mask` and `all_mask` for a non-linear
fieldless enum with `0..=64` variants (phantom type parameters receive no `BitFlags` bound).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="std-Default_for_Flags">impl&lt;E> std.Default for std.Flags&lt;E></code> <code id="std-Default_for_Flags16">impl&lt;E> std.Default for std.Flags16&lt;E></code> <code id="std-Default_for_Flags32">impl&lt;E> std.Default for std.Flags32&lt;E></code> <code id="std-Default_for_Flags8">impl&lt;E> std.Default for std.Flags8&lt;E></code> <code id="std-Eq_for_Flags">impl&lt;E> std.Eq for std.Flags&lt;E></code> <code id="std-Eq_for_Flags16">impl&lt;E> std.Eq for std.Flags16&lt;E></code> <code id="std-Eq_for_Flags32">impl&lt;E> std.Eq for std.Flags32&lt;E></code> <code id="std-Eq_for_Flags8">impl&lt;E> std.Eq for std.Flags8&lt;E></code> <code id="std-Hash_for_Flags">impl&lt;E> std.Hash for std.Flags&lt;E></code> <code id="std-Hash_for_Flags16">impl&lt;E> std.Hash for std.Flags16&lt;E></code> <code id="std-Hash_for_Flags32">impl&lt;E> std.Hash for std.Flags32&lt;E></code> <code id="std-Hash_for_Flags8">impl&lt;E> std.Hash for std.Flags8&lt;E></code> <code id="std-Show_for_Flags">impl&lt;E> std.Show for std.Flags&lt;E></code> <code id="std-Show_for_Flags16">impl&lt;E> std.Show for std.Flags16&lt;E></code> <code id="std-Show_for_Flags32">impl&lt;E> std.Show for std.Flags32&lt;E></code> <code id="std-Show_for_Flags8">impl&lt;E> std.Show for std.Flags8&lt;E></code></p>


## std/bit/bitmatrix.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-BitMatrix"><a class="ref-name" href="#std-BitMatrix">std.BitMatrix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L18" target="_blank" rel="noopener" aria-label="std.BitMatrix on GitHub">source ↗</a></div>

```blood sig
pub struct std.BitMatrix
```

A fixed-size `rows * cols` bit matrix stored row-major in a single flat `std.Vec<u64>`.

Invariants:
- `stride` is `0` when `cols == 0`, otherwise `((cols - 1) >> 6) + 1`.
- `words.len() == rows * stride <= std.BitMatrix.MAX_WORDS`.
- Padding bits at or above `cols` in each row's final word are always `0`.

<div class="ref-item" id="std-BitSet128"><a class="ref-name" href="#std-BitSet128">std.BitSet128</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L365" target="_blank" rel="noopener" aria-label="std.BitSet128 on GitHub">source ↗</a></div>

```blood sig
pub struct std.BitSet128
```

Inline zero-allocation bitset covering bit indices `0..128` across two `u64` words (`lo`
holds bits `0..64`, `hi` holds bits `64..128`).

<div class="ref-item" id="std-BitSet64"><a class="ref-name" href="#std-BitSet64">std.BitSet64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L251" target="_blank" rel="noopener" aria-label="std.BitSet64 on GitHub">source ↗</a></div>

```blood sig
pub struct std.BitSet64
```

Inline zero-allocation bitset covering bit indices `0..64` in a single `u64`.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-BitMatrix-MAX_WORDS"><a class="ref-name" href="#std-BitMatrix-MAX_WORDS">std.BitMatrix.MAX_WORDS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L27" target="_blank" rel="noopener" aria-label="std.BitMatrix.MAX_WORDS on GitHub">source ↗</a></div>

```blood sig
pub const std.BitMatrix.MAX_WORDS: u64
```

Maximum number of `u64` backing words a `std.BitMatrix` may allocate (`16_777_216` = `128 MiB`),
matching [`std.BitSet.MAX_WORDS`](std-bit.html#std-BitSet-MAX_WORDS).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-BitMatrix-clear"><a class="ref-name" href="#std-BitMatrix-clear">std.BitMatrix.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L126" target="_blank" rel="noopener" aria-label="std.BitMatrix.clear on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitMatrix.clear(mut m: std.BitMatrix, row: u64, col: u64) -> bool
```

Clears bit `(row, col)` in `m` (`O(1)`), matching [`std.BitSet.clear`](std-bit.html#std-BitSet-clear).

Returns `true` if the bit was previously set, or `false` if it was already clear or out of
bounds.

<div class="ref-item" id="std-BitMatrix-clear_all"><a class="ref-name" href="#std-BitMatrix-clear_all">std.BitMatrix.clear_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L142" target="_blank" rel="noopener" aria-label="std.BitMatrix.clear_all on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitMatrix.clear_all(mut m: std.BitMatrix)
```

Clears every bit in `m` while preserving its dimensions and backing storage.

<div class="ref-item" id="std-BitMatrix-cols"><a class="ref-name" href="#std-BitMatrix-cols">std.BitMatrix.cols</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L87" target="_blank" rel="noopener" aria-label="std.BitMatrix.cols on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitMatrix.cols(m: std.BitMatrix) -> u64
```

The number of columns in `m`.

<div class="ref-item" id="std-BitMatrix-get"><a class="ref-name" href="#std-BitMatrix-get">std.BitMatrix.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L100" target="_blank" rel="noopener" aria-label="std.BitMatrix.get on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitMatrix.get(m: std.BitMatrix, row: u64, col: u64) -> bool
```

Whether bit `(row, col)` is set in `m` (`O(1)`). Returns `false` if `row` or `col` is out of
bounds.

<div class="ref-item" id="std-BitMatrix-new"><a class="ref-name" href="#std-BitMatrix-new">std.BitMatrix.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L59" target="_blank" rel="noopener" aria-label="std.BitMatrix.new on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitMatrix.new(rows: u64, cols: u64) -> std.BitMatrix
```

Creates a zero-filled `rows` by `cols` bit matrix (`O(rows * stride)`).

Allocates nothing when `rows == 0` or `cols == 0`. If `rows * stride` would overflow `u64`
or exceed [`std.BitMatrix.MAX_WORDS`](std-bit.html#std-BitMatrix-MAX_WORDS), returns an empty `0 * 0` unallocated matrix without
trapping, matching [`std.BitSet.with_capacity`](std-bit.html#std-BitSet-with_capacity).

<div class="ref-item" id="std-BitMatrix-row_clear"><a class="ref-name" href="#std-BitMatrix-row_clear">std.BitMatrix.row_clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L149" target="_blank" rel="noopener" aria-label="std.BitMatrix.row_clear on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitMatrix.row_clear(mut m: std.BitMatrix, row: u64)
```

Clears every bit in `row` (`O(word_stride)`). No-op when `row` is out of bounds.

<div class="ref-item" id="std-BitMatrix-row_copy"><a class="ref-name" href="#std-BitMatrix-row_copy">std.BitMatrix.row_copy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L159" target="_blank" rel="noopener" aria-label="std.BitMatrix.row_copy on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitMatrix.row_copy(mut m: std.BitMatrix, dst: u64, src: u64)
```

Copies all bits of `src` into `dst` (`O(word_stride)`). No-op when `dst == src` or either
row index is out of bounds.

<div class="ref-item" id="std-BitMatrix-row_count_ones"><a class="ref-name" href="#std-BitMatrix-row_count_ones">std.BitMatrix.row_count_ones</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L209" target="_blank" rel="noopener" aria-label="std.BitMatrix.row_count_ones on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitMatrix.row_count_ones(m: std.BitMatrix, row: u64) -> u64
```

Counts the set bits in `row` (`O(word_stride)`). Returns `0` when `row` is out of bounds.

<div class="ref-item" id="std-BitMatrix-row_for_each_set"><a class="ref-name" href="#std-BitMatrix-row_for_each_set">std.BitMatrix.row_for_each_set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L225" target="_blank" rel="noopener" aria-label="std.BitMatrix.row_for_each_set on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitMatrix.row_for_each_set(m: std.BitMatrix, row: u64, f: |u64| -> () fails E) fails E
```

Calls `f` on every set column index in `row` in ascending order. No-op when `row` is out of
bounds.

<div class="ref-item" id="std-BitMatrix-row_is_empty"><a class="ref-name" href="#std-BitMatrix-row_is_empty">std.BitMatrix.row_is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L193" target="_blank" rel="noopener" aria-label="std.BitMatrix.row_is_empty on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitMatrix.row_is_empty(m: std.BitMatrix, row: u64) -> bool
```

Whether `row` contains zero set bits (`O(word_stride)`). Returns `true` when `row` is out of
bounds.

<div class="ref-item" id="std-BitMatrix-row_union_changed"><a class="ref-name" href="#std-BitMatrix-row_union_changed">std.BitMatrix.row_union_changed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L170" target="_blank" rel="noopener" aria-label="std.BitMatrix.row_union_changed on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitMatrix.row_union_changed(mut m: std.BitMatrix, dst: u64, src: u64) -> bool
```

Replaces `dst` with `dst | src` (`O(word_stride)`), returning `true` iff at least one bit in
`dst` flipped `0 -> 1`. Returns `false` without mutating when `dst == src` or either row is
out of bounds.

<div class="ref-item" id="std-BitMatrix-rows"><a class="ref-name" href="#std-BitMatrix-rows">std.BitMatrix.rows</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L81" target="_blank" rel="noopener" aria-label="std.BitMatrix.rows on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitMatrix.rows(m: std.BitMatrix) -> u64
```

The number of rows in `m`.

<div class="ref-item" id="std-BitMatrix-set"><a class="ref-name" href="#std-BitMatrix-set">std.BitMatrix.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L112" target="_blank" rel="noopener" aria-label="std.BitMatrix.set on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitMatrix.set(mut m: std.BitMatrix, row: u64, col: u64) -> bool
```

Sets bit `(row, col)` in `m` (`O(1)`), matching [`std.BitSet.set`](std-bit.html#std-BitSet-set).

Returns `true` when `(row, col)` is in bounds (whether or not the bit was already set), or
`false` without mutating when out of bounds.

<div class="ref-item" id="std-BitMatrix-word_stride"><a class="ref-name" href="#std-BitMatrix-word_stride">std.BitMatrix.word_stride</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L93" target="_blank" rel="noopener" aria-label="std.BitMatrix.word_stride on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitMatrix.word_stride(m: std.BitMatrix) -> u64
```

The number of `u64` words stored per row (`0` when `cols == 0`).

<div class="ref-item" id="std-BitSet128-bits"><a class="ref-name" href="#std-BitSet128-bits">std.BitSet128.bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L384" target="_blank" rel="noopener" aria-label="std.BitSet128.bits on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet128.bits(s: std.BitSet128) -> (u64, u64)
```

Returns the underlying `(lo, hi)` `u64` words of `s`.

<div class="ref-item" id="std-BitSet128-clear"><a class="ref-name" href="#std-BitSet128-clear">std.BitSet128.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L421" target="_blank" rel="noopener" aria-label="std.BitSet128.clear on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet128.clear(mut s: std.BitSet128, i: u64) -> bool
```

Clears bit `i` in `s`, matching [`std.BitSet.clear`](std-bit.html#std-BitSet-clear).

Returns `true` if bit `i` was previously set, or `false` if already clear or `i >= 128`.

<div class="ref-item" id="std-BitSet128-count_ones"><a class="ref-name" href="#std-BitSet128-count_ones">std.BitSet128.count_ones</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L439" target="_blank" rel="noopener" aria-label="std.BitSet128.count_ones on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet128.count_ones(s: std.BitSet128) -> u64
```

The number of set bits in `s`.

<div class="ref-item" id="std-BitSet128-difference"><a class="ref-name" href="#std-BitSet128-difference">std.BitSet128.difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L457" target="_blank" rel="noopener" aria-label="std.BitSet128.difference on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet128.difference(a: std.BitSet128, b: std.BitSet128) -> std.BitSet128
```

Returns the difference `a & ~b`.

<div class="ref-item" id="std-BitSet128-empty"><a class="ref-name" href="#std-BitSet128-empty">std.BitSet128.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L372" target="_blank" rel="noopener" aria-label="std.BitSet128.empty on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet128.empty() -> std.BitSet128
```

Returns an empty `std.BitSet128` with no bits set.

<div class="ref-item" id="std-BitSet128-for_each_set"><a class="ref-name" href="#std-BitSet128-for_each_set">std.BitSet128.for_each_set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L476" target="_blank" rel="noopener" aria-label="std.BitSet128.for_each_set on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet128.for_each_set(s: std.BitSet128, f: |u64| -> () fails E) fails E
```

Calls `f` on every set bit index in `s` in ascending order.

<div class="ref-item" id="std-BitSet128-from_bits"><a class="ref-name" href="#std-BitSet128-from_bits">std.BitSet128.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L378" target="_blank" rel="noopener" aria-label="std.BitSet128.from_bits on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet128.from_bits(lo: u64, hi: u64) -> std.BitSet128
```

Constructs a `std.BitSet128` from raw low (`0..64`) and high (`64..128`) `u64` words.

<div class="ref-item" id="std-BitSet128-get"><a class="ref-name" href="#std-BitSet128-get">std.BitSet128.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L390" target="_blank" rel="noopener" aria-label="std.BitSet128.get on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet128.get(s: std.BitSet128, i: u64) -> bool
```

Whether bit `i` is set in `s`. Returns `false` for `i >= 128`.

<div class="ref-item" id="std-BitSet128-intersection"><a class="ref-name" href="#std-BitSet128-intersection">std.BitSet128.intersection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L451" target="_blank" rel="noopener" aria-label="std.BitSet128.intersection on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet128.intersection(a: std.BitSet128, b: std.BitSet128) -> std.BitSet128
```

Returns the intersection `a & b`.

<div class="ref-item" id="std-BitSet128-is_empty"><a class="ref-name" href="#std-BitSet128-is_empty">std.BitSet128.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L433" target="_blank" rel="noopener" aria-label="std.BitSet128.is_empty on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet128.is_empty(s: std.BitSet128) -> bool
```

Whether `s` contains zero set bits.

<div class="ref-item" id="std-BitSet128-set"><a class="ref-name" href="#std-BitSet128-set">std.BitSet128.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L405" target="_blank" rel="noopener" aria-label="std.BitSet128.set on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet128.set(mut s: std.BitSet128, i: u64) -> bool
```

Sets bit `i` in `s`, matching [`std.BitSet.set`](std-bit.html#std-BitSet-set).

Returns `true` when `i < 128` (whether or not already set), or `false` without mutating when
`i >= 128`.

<div class="ref-item" id="std-BitSet128-union"><a class="ref-name" href="#std-BitSet128-union">std.BitSet128.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L445" target="_blank" rel="noopener" aria-label="std.BitSet128.union on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet128.union(a: std.BitSet128, b: std.BitSet128) -> std.BitSet128
```

Returns the union `a | b`.

<div class="ref-item" id="std-BitSet128-union_changed"><a class="ref-name" href="#std-BitSet128-union_changed">std.BitSet128.union_changed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L463" target="_blank" rel="noopener" aria-label="std.BitSet128.union_changed on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet128.union_changed(mut s: std.BitSet128, other: std.BitSet128) -> bool
```

Replaces `s` with `s | other`, returning `true` iff any bit flipped `0 -> 1`.

<div class="ref-item" id="std-BitSet64-bits"><a class="ref-name" href="#std-BitSet64-bits">std.BitSet64.bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L269" target="_blank" rel="noopener" aria-label="std.BitSet64.bits on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet64.bits(s: std.BitSet64) -> u64
```

Returns the underlying `u64` bitmask of `s`.

<div class="ref-item" id="std-BitSet64-clear"><a class="ref-name" href="#std-BitSet64-clear">std.BitSet64.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L296" target="_blank" rel="noopener" aria-label="std.BitSet64.clear on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet64.clear(mut s: std.BitSet64, i: u64) -> bool
```

Clears bit `i` in `s`, matching [`std.BitSet.clear`](std-bit.html#std-BitSet-clear).

Returns `true` if bit `i` was previously set, or `false` if already clear or `i >= 64`.

<div class="ref-item" id="std-BitSet64-count_ones"><a class="ref-name" href="#std-BitSet64-count_ones">std.BitSet64.count_ones</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L311" target="_blank" rel="noopener" aria-label="std.BitSet64.count_ones on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet64.count_ones(s: std.BitSet64) -> u64
```

The number of set bits in `s`.

<div class="ref-item" id="std-BitSet64-difference"><a class="ref-name" href="#std-BitSet64-difference">std.BitSet64.difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L329" target="_blank" rel="noopener" aria-label="std.BitSet64.difference on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet64.difference(a: std.BitSet64, b: std.BitSet64) -> std.BitSet64
```

Returns the difference `a & ~b`.

<div class="ref-item" id="std-BitSet64-empty"><a class="ref-name" href="#std-BitSet64-empty">std.BitSet64.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L257" target="_blank" rel="noopener" aria-label="std.BitSet64.empty on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet64.empty() -> std.BitSet64
```

Returns an empty `std.BitSet64` with no bits set.

<div class="ref-item" id="std-BitSet64-for_each_set"><a class="ref-name" href="#std-BitSet64-for_each_set">std.BitSet64.for_each_set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L346" target="_blank" rel="noopener" aria-label="std.BitSet64.for_each_set on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet64.for_each_set(s: std.BitSet64, f: |u64| -> () fails E) fails E
```

Calls `f` on every set bit index in `s` in ascending order.

<div class="ref-item" id="std-BitSet64-from_bits"><a class="ref-name" href="#std-BitSet64-from_bits">std.BitSet64.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L263" target="_blank" rel="noopener" aria-label="std.BitSet64.from_bits on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet64.from_bits(bits: u64) -> std.BitSet64
```

Constructs a `std.BitSet64` directly from a raw `u64` bitmask (bit `0` is LSB).

<div class="ref-item" id="std-BitSet64-get"><a class="ref-name" href="#std-BitSet64-get">std.BitSet64.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L275" target="_blank" rel="noopener" aria-label="std.BitSet64.get on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet64.get(s: std.BitSet64, i: u64) -> bool
```

Whether bit `i` is set in `s`. Returns `false` for `i >= 64`.

<div class="ref-item" id="std-BitSet64-intersection"><a class="ref-name" href="#std-BitSet64-intersection">std.BitSet64.intersection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L323" target="_blank" rel="noopener" aria-label="std.BitSet64.intersection on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet64.intersection(a: std.BitSet64, b: std.BitSet64) -> std.BitSet64
```

Returns the intersection `a & b`.

<div class="ref-item" id="std-BitSet64-is_empty"><a class="ref-name" href="#std-BitSet64-is_empty">std.BitSet64.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L305" target="_blank" rel="noopener" aria-label="std.BitSet64.is_empty on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet64.is_empty(s: std.BitSet64) -> bool
```

Whether `s` contains zero set bits.

<div class="ref-item" id="std-BitSet64-set"><a class="ref-name" href="#std-BitSet64-set">std.BitSet64.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L284" target="_blank" rel="noopener" aria-label="std.BitSet64.set on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet64.set(mut s: std.BitSet64, i: u64) -> bool
```

Sets bit `i` in `s`, matching [`std.BitSet.set`](std-bit.html#std-BitSet-set).

Returns `true` when `i < 64` (whether or not already set), or `false` without mutating when
`i >= 64`.

<div class="ref-item" id="std-BitSet64-union"><a class="ref-name" href="#std-BitSet64-union">std.BitSet64.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L317" target="_blank" rel="noopener" aria-label="std.BitSet64.union on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet64.union(a: std.BitSet64, b: std.BitSet64) -> std.BitSet64
```

Returns the union `a | b`.

<div class="ref-item" id="std-BitSet64-union_changed"><a class="ref-name" href="#std-BitSet64-union_changed">std.BitSet64.union_changed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitmatrix.blood#L335" target="_blank" rel="noopener" aria-label="std.BitSet64.union_changed on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet64.union_changed(mut s: std.BitSet64, other: std.BitSet64) -> bool
```

Replaces `s` with `s | other`, returning `true` iff any bit flipped `0 -> 1`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="std-Default_for_BitMatrix">std.Default for std.BitMatrix</code> <code id="std-Default_for_BitSet128">std.Default for std.BitSet128</code> <code id="std-Default_for_BitSet64">std.Default for std.BitSet64</code> <code id="std-Eq_for_BitMatrix">std.Eq for std.BitMatrix</code> <code id="std-Eq_for_BitSet128">std.Eq for std.BitSet128</code> <code id="std-Eq_for_BitSet64">std.Eq for std.BitSet64</code> <code id="std-Hash_for_BitMatrix">std.Hash for std.BitMatrix</code> <code id="std-Hash_for_BitSet128">std.Hash for std.BitSet128</code> <code id="std-Hash_for_BitSet64">std.Hash for std.BitSet64</code></p>


## std/bit/bitset.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood)

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-BitSet"><a class="ref-name" href="#std-BitSet">std.BitSet</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L20" target="_blank" rel="noopener" aria-label="std.BitSet on GitHub">source ↗</a></div>

```blood sig
pub struct std.BitSet
```

A dynamically growing set of non-negative `u64` bit indices, packed 64 bits per `u64` word.

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-BitSet-MAX_BITS"><a class="ref-name" href="#std-BitSet-MAX_BITS">std.BitSet.MAX_BITS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L28" target="_blank" rel="noopener" aria-label="std.BitSet.MAX_BITS on GitHub">source ↗</a></div>

```blood sig
pub const std.BitSet.MAX_BITS: u64
```

Exclusive upper bound on valid bit indices (`1_073_741_824` bits, `0..MAX_BITS`).

<div class="ref-item" id="std-BitSet-MAX_WORDS"><a class="ref-name" href="#std-BitSet-MAX_WORDS">std.BitSet.MAX_WORDS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L25" target="_blank" rel="noopener" aria-label="std.BitSet.MAX_WORDS on GitHub">source ↗</a></div>

```blood sig
pub const std.BitSet.MAX_WORDS: u64
```

Maximum number of `u64` words a `std.BitSet` may hold (`16_777_216` words = `128 MiB`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-BitSet-clear"><a class="ref-name" href="#std-BitSet-clear">std.BitSet.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L291" target="_blank" rel="noopener" aria-label="std.BitSet.clear on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.clear(mut s: std.BitSet, i: u64) -> bool
```

Clears bit `i` in `s`, trimming trailing zero words if the highest word becomes zero.
Returns `true` if bit `i` was previously set, or `false` if it was already clear or
out of range (including `std.u64.MAX`).

<div class="ref-item" id="std-BitSet-clear_all"><a class="ref-name" href="#std-BitSet-clear_all">std.BitSet.clear_all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L330" target="_blank" rel="noopener" aria-label="std.BitSet.clear_all on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.clear_all(mut s: std.BitSet)
```

Clears every bit in `s` while keeping its allocated backing capacity for reuse.

<div class="ref-item" id="std-BitSet-count_ones"><a class="ref-name" href="#std-BitSet-count_ones">std.BitSet.count_ones</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L251" target="_blank" rel="noopener" aria-label="std.BitSet.count_ones on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.count_ones(s: std.BitSet) -> u64
```

Counts the number of set bits in `s` in `O(words)` time using `std.u64.popcount`.

<div class="ref-item" id="std-BitSet-difference"><a class="ref-name" href="#std-BitSet-difference">std.BitSet.difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L754" target="_blank" rel="noopener" aria-label="std.BitSet.difference on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.difference(a: std.BitSet, b: std.BitSet) -> std.BitSet
```

Returns the difference `a \ b` as a new `std.BitSet` (`O(words)`).

<div class="ref-item" id="std-BitSet-difference_changed"><a class="ref-name" href="#std-BitSet-difference_changed">std.BitSet.difference_changed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L749" target="_blank" rel="noopener" aria-label="std.BitSet.difference_changed on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.difference_changed(mut s: std.BitSet, other: std.BitSet) -> bool
```

Replaces `s` with the difference `s \ other` in place (`O(words)`), returning `true` iff at
least one bit in `s` changed.

<div class="ref-item" id="std-BitSet-difference_with"><a class="ref-name" href="#std-BitSet-difference_with">std.BitSet.difference_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L743" target="_blank" rel="noopener" aria-label="std.BitSet.difference_with on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.difference_with(mut s: std.BitSet, other: std.BitSet)
```

Replaces `s` with the difference `s \ other` in place (`O(words)`).

<div class="ref-item" id="std-BitSet-first_set"><a class="ref-name" href="#std-BitSet-first_set">std.BitSet.first_set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L365" target="_blank" rel="noopener" aria-label="std.BitSet.first_set on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.first_set(s: std.BitSet) -> std.Option<u64>
```

The smallest set bit index in `s`, or `std.Option.None` when `s` is empty.

<div class="ref-item" id="std-BitSet-for_each_set"><a class="ref-name" href="#std-BitSet-for_each_set">std.BitSet.for_each_set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L415" target="_blank" rel="noopener" aria-label="std.BitSet.for_each_set on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.for_each_set(s: std.BitSet, f: |u64| -> () fails E) fails E
```

Calls `f` on every set bit index in `s` in ascending order.

<div class="ref-item" id="std-BitSet-get"><a class="ref-name" href="#std-BitSet-get">std.BitSet.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L265" target="_blank" rel="noopener" aria-label="std.BitSet.get on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.get(s: std.BitSet, i: u64) -> bool
```

Whether bit `i` is set in `s` (`O(1)`). Returns `false` for any out-of-range index,
including `std.u64.MAX`.

<div class="ref-item" id="std-BitSet-intersection"><a class="ref-name" href="#std-BitSet-intersection">std.BitSet.intersection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L703" target="_blank" rel="noopener" aria-label="std.BitSet.intersection on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.intersection(a: std.BitSet, b: std.BitSet) -> std.BitSet
```

Returns the intersection `a ∩ b` as a new `std.BitSet` (`O(words)`).

<div class="ref-item" id="std-BitSet-intersection_changed"><a class="ref-name" href="#std-BitSet-intersection_changed">std.BitSet.intersection_changed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L698" target="_blank" rel="noopener" aria-label="std.BitSet.intersection_changed on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.intersection_changed(mut s: std.BitSet, other: std.BitSet) -> bool
```

Replaces `s` with the intersection `s ∩ other` in place (`O(words)`), returning `true` iff at
least one bit in `s` changed.

<div class="ref-item" id="std-BitSet-intersection_with"><a class="ref-name" href="#std-BitSet-intersection_with">std.BitSet.intersection_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L692" target="_blank" rel="noopener" aria-label="std.BitSet.intersection_with on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.intersection_with(mut s: std.BitSet, other: std.BitSet)
```

Replaces `s` with the intersection `s ∩ other` in place (`O(words)`).

<div class="ref-item" id="std-BitSet-is_disjoint"><a class="ref-name" href="#std-BitSet-is_disjoint">std.BitSet.is_disjoint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L840" target="_blank" rel="noopener" aria-label="std.BitSet.is_disjoint on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.is_disjoint(a: std.BitSet, b: std.BitSet) -> bool
```

Whether `a` and `b` share no set bits (`a ∩ b = ∅`, `O(words)`).

<div class="ref-item" id="std-BitSet-is_empty"><a class="ref-name" href="#std-BitSet-is_empty">std.BitSet.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L245" target="_blank" rel="noopener" aria-label="std.BitSet.is_empty on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.is_empty(s: std.BitSet) -> bool
```

Whether `s` contains zero set bits (`O(1)` under the canonical trimmed-word invariant).

<div class="ref-item" id="std-BitSet-is_subset"><a class="ref-name" href="#std-BitSet-is_subset">std.BitSet.is_subset</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L817" target="_blank" rel="noopener" aria-label="std.BitSet.is_subset on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.is_subset(a: std.BitSet, b: std.BitSet) -> bool
```

Whether every bit set in `a` is also set in `b` (`a ⊆ b`, `O(words)`).

<div class="ref-item" id="std-BitSet-last_set"><a class="ref-name" href="#std-BitSet-last_set">std.BitSet.last_set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L404" target="_blank" rel="noopener" aria-label="std.BitSet.last_set on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.last_set(s: std.BitSet) -> std.Option<u64>
```

The largest set bit index in `s`, or `std.Option.None` when `s` is empty.

<div class="ref-item" id="std-BitSet-len"><a class="ref-name" href="#std-BitSet-len">std.BitSet.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L233" target="_blank" rel="noopener" aria-label="std.BitSet.len on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.len(s: std.BitSet) -> u64
```

The number of set bits in `s` (alias of [`std.BitSet.count_ones`](std-bit.html#std-BitSet-count_ones)).

<div class="ref-item" id="std-BitSet-new"><a class="ref-name" href="#std-BitSet-new">std.BitSet.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L215" target="_blank" rel="noopener" aria-label="std.BitSet.new on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.new() -> std.BitSet
```

Creates an empty bitset without allocating.

<div class="ref-item" id="std-BitSet-next_set"><a class="ref-name" href="#std-BitSet-next_set">std.BitSet.next_set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L380" target="_blank" rel="noopener" aria-label="std.BitSet.next_set on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.next_set(s: std.BitSet, from: u64) -> std.Option<u64>
```

The smallest set bit index `>= from` in `s`, or `std.Option.None` if none exists.
Safe for `from == std.u64.MAX` (returns `None`).

<div class="ref-item" id="std-BitSet-set"><a class="ref-name" href="#std-BitSet-set">std.BitSet.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L277" target="_blank" rel="noopener" aria-label="std.BitSet.set on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.set(mut s: std.BitSet, i: u64) -> bool
```

Sets bit `i` in `s`, growing `words` with zero words as needed (`O(1)` when already in range).
Returns `true` when `i < std.BitSet.MAX_BITS` (bit `i` is now set), or `false` without
mutating or allocating when `i >= std.BitSet.MAX_BITS` (including `std.u64.MAX`).

<div class="ref-item" id="std-BitSet-shrink_to_fit"><a class="ref-name" href="#std-BitSet-shrink_to_fit">std.BitSet.shrink_to_fit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L857" target="_blank" rel="noopener" aria-label="std.BitSet.shrink_to_fit on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.shrink_to_fit(mut s: std.BitSet)
```

Drops trailing zero words and reallocates the backing buffer tightly to the active words
(releasing all heap storage when `s` is empty).

<div class="ref-item" id="std-BitSet-symmetric_difference"><a class="ref-name" href="#std-BitSet-symmetric_difference">std.BitSet.symmetric_difference</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L778" target="_blank" rel="noopener" aria-label="std.BitSet.symmetric_difference on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.symmetric_difference(a: std.BitSet, b: std.BitSet) -> std.BitSet
```

Returns the symmetric difference `a △ b` as a new `std.BitSet` (`O(words)`).

<div class="ref-item" id="std-BitSet-symmetric_difference_with"><a class="ref-name" href="#std-BitSet-symmetric_difference_with">std.BitSet.symmetric_difference_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L757" target="_blank" rel="noopener" aria-label="std.BitSet.symmetric_difference_with on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.symmetric_difference_with(mut s: std.BitSet, other: std.BitSet)
```

Replaces `s` with the symmetric difference `s △ other` in place (`O(words)`).

<div class="ref-item" id="std-BitSet-to_vec"><a class="ref-name" href="#std-BitSet-to_vec">std.BitSet.to_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L428" target="_blank" rel="noopener" aria-label="std.BitSet.to_vec on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.to_vec(s: std.BitSet) -> std.Vec<u64>
```

Collects every set bit index in `s` in ascending order into a newly allocated `std.Vec<u64>`.

<div class="ref-item" id="std-BitSet-toggle"><a class="ref-name" href="#std-BitSet-toggle">std.BitSet.toggle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L313" target="_blank" rel="noopener" aria-label="std.BitSet.toggle on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.toggle(mut s: std.BitSet, i: u64) -> bool
```

Flips bit `i` in `s`, returning the bit's new state (`true` if now set, `false` if now clear).
Returns `false` without mutating or allocating when `i >= std.BitSet.MAX_BITS`.

<div class="ref-item" id="std-BitSet-union"><a class="ref-name" href="#std-BitSet-union">std.BitSet.union</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L650" target="_blank" rel="noopener" aria-label="std.BitSet.union on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.union(a: std.BitSet, b: std.BitSet) -> std.BitSet
```

Returns the union `a ∪ b` as a new `std.BitSet` (`O(words)`).

<div class="ref-item" id="std-BitSet-union_changed"><a class="ref-name" href="#std-BitSet-union_changed">std.BitSet.union_changed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L606" target="_blank" rel="noopener" aria-label="std.BitSet.union_changed on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.union_changed(mut s: std.BitSet, other: std.BitSet) -> bool
```

Replaces `s` with the union `s ∪ other` in place (`O(words)`), returning `true` iff at least
one bit in `s` changed.

<div class="ref-item" id="std-BitSet-union_with"><a class="ref-name" href="#std-BitSet-union_with">std.BitSet.union_with</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L600" target="_blank" rel="noopener" aria-label="std.BitSet.union_with on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.union_with(mut s: std.BitSet, other: std.BitSet)
```

Replaces `s` with the union `s ∪ other` in place (`O(words)`).

<div class="ref-item" id="std-BitSet-with_capacity"><a class="ref-name" href="#std-BitSet-with_capacity">std.BitSet.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L222" target="_blank" rel="noopener" aria-label="std.BitSet.with_capacity on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.with_capacity(bits: u64) -> std.BitSet
```

Creates an empty bitset with capacity pre-reserved for at least `bits` bits.
Returns an empty unallocated bitset when `bits == 0` or `bits > std.BitSet.MAX_BITS`.

<div class="ref-item" id="std-BitSet-word_len"><a class="ref-name" href="#std-BitSet-word_len">std.BitSet.word_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.22/std/bit/bitset.blood#L239" target="_blank" rel="noopener" aria-label="std.BitSet.word_len on GitHub">source ↗</a></div>

```blood sig
pub fn std.BitSet.word_len(s: std.BitSet) -> u64
```

The number of active `u64` words stored in `s` (always `0` when empty).

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code id="std-Default_for_BitSet">std.Default for std.BitSet</code> <code id="std-Eq_for_BitSet">std.Eq for std.BitSet</code> <code id="std-Hash_for_BitSet">std.Hash for std.BitSet</code> <code id="std-Show_for_BitSet">std.Show for std.BitSet</code></p>

