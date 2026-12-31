---
title: std/uuid
description: UUIDs.
---

`std/uuid` has 14 public items in blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-Uuid"><a class="ref-name" href="#std-Uuid">std.Uuid</a><a class="ref-of" href="#of-std-Uuid">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/uuid.blood#L12" target="_blank" rel="noopener" title="std.Uuid on GitHub">std/uuid.blood ↗</a></div>

```blood sig
pub struct std.Uuid { hi: u64, lo: u64 }
```

<div class="ref-members" id="of-std-Uuid">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Uuid-after" data-of="std.Uuid"><a class="ref-name" href="#std-Uuid-after">std.Uuid.after</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/uuid.blood#L69" target="_blank" rel="noopener" title="std.Uuid.after on GitHub">std/uuid.blood ↗</a></div>

```blood sig
pub fn std.Uuid.after(u: std.Uuid) -> std.Uuid
```

The next v7 id after `u` in the same millisecond: its 74 random bits plus one, carrying into
the milliseconds when they run out (RFC 9562 §6.2, method 2).

<div class="ref-item" id="std-Uuid-nil" data-of="std.Uuid"><a class="ref-name" href="#std-Uuid-nil">std.Uuid.nil</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/uuid.blood#L24" target="_blank" rel="noopener" title="std.Uuid.nil on GitHub">std/uuid.blood ↗</a></div>

```blood sig
pub fn std.Uuid.nil() -> std.Uuid
```

The all-zero id (RFC 9562 §5.9).

<div class="ref-item" id="std-Uuid-parse" data-of="std.Uuid"><a class="ref-name" href="#std-Uuid-parse">std.Uuid.parse</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/uuid.blood#L199" target="_blank" rel="noopener" title="std.Uuid.parse on GitHub">std/uuid.blood ↗</a></div>

```blood sig
pub fn std.Uuid.parse(s: str) -> std.Uuid fails { std.Malformed }
```

Reads the canonical 8-4-4-4-12 form, either case. Checks byte length first: text shorter than
36 bytes fails `Malformed` with `at: s.len()`, and longer text fails with `at: 36`. Otherwise
any invalid byte fails `Malformed` at the first byte that is wrong.

<div class="ref-item" id="std-Uuid-push_text" data-of="std.Uuid"><a class="ref-name" href="#std-Uuid-push_text">std.Uuid.push_text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/uuid.blood#L160" target="_blank" rel="noopener" title="std.Uuid.push_text on GitHub">std/uuid.blood ↗</a></div>

```blood sig
pub fn std.Uuid.push_text(u: std.Uuid, mut s: str)
```

Appends `u` in the canonical 8-4-4-4-12 form, lowercase.

<div class="ref-item" id="std-Uuid-text" data-of="std.Uuid"><a class="ref-name" href="#std-Uuid-text">std.Uuid.text</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/uuid.blood#L176" target="_blank" rel="noopener" title="std.Uuid.text on GitHub">std/uuid.blood ↗</a></div>

```blood sig
pub fn std.Uuid.text(u: std.Uuid) -> str
```

The canonical text, `017f22e2-79b0-7cc3-98c4-dc0c0c07398f`.

<div class="ref-item" id="std-Uuid-v4" data-of="std.Uuid"><a class="ref-name" href="#std-Uuid-v4">std.Uuid.v4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/uuid.blood#L58" target="_blank" rel="noopener" title="std.Uuid.v4 on GitHub">std/uuid.blood ↗</a></div>

```blood sig
pub fn std.Uuid.v4() -> std.Uuid needs { std.sys.Random } fails { std.os.Errno }
```

A new v4 id: 122 random bits with the version and variant set (RFC 9562 §5.4). Fails with
`std.os.Errno { code: std.os.EIO }` when `std.sys.Random.bytes` does not return 16 bytes.

<div class="ref-item" id="std-Uuid-v7" data-of="std.Uuid"><a class="ref-name" href="#std-Uuid-v7">std.Uuid.v7</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/uuid.blood#L46" target="_blank" rel="noopener" title="std.Uuid.v7 on GitHub">std/uuid.blood ↗</a></div>

```blood sig
pub fn std.Uuid.v7() -> std.Uuid needs { std.sys.Random, std.sys.Clock } fails { std.os.Errno }
```

A new v7 id: the wall clock's Unix milliseconds, then 74 random bits. Two ids made in the
same millisecond are ordered by their random bits, not by which came first; a caller that needs
that order keeps a `std.uuid.Sequence`. Fails with `std.os.Errno { code: std.os.EIO }` when
`std.sys.Random.bytes` does not return 10 bytes.

<div class="ref-item" id="std-Uuid-v7_from" data-of="std.Uuid"><a class="ref-name" href="#std-Uuid-v7_from">std.Uuid.v7_from</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/uuid.blood#L37" target="_blank" rel="noopener" title="std.Uuid.v7_from on GitHub">std/uuid.blood ↗</a></div>

```blood sig
pub fn std.Uuid.v7_from(ms: u64, rand_a: u64, rand_b: u64) -> std.Uuid requires ms < 0x1000000000000 && rand_a < 0x1000 && rand_b <= std.uuid.LOW_BITS
```

A v7 id from its parts: `ms` Unix milliseconds (48 bits), `rand_a` (12 bits) and `rand_b`
(62 bits). RFC 9562 Appendix A.6 is the test.

<div class="ref-item" id="std-Uuid-version" data-of="std.Uuid"><a class="ref-name" href="#std-Uuid-version">std.Uuid.version</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/uuid.blood#L30" target="_blank" rel="noopener" title="std.Uuid.version on GitHub">std/uuid.blood ↗</a></div>

```blood sig
pub fn std.Uuid.version(u: std.Uuid) -> u8
```

The version field: 4 or 7 for the ids made here, whatever the text said for a parsed one.

</div>

<div class="ref-item" id="std-uuid-Sequence"><a class="ref-name" href="#std-uuid-Sequence">std.uuid.Sequence</a><a class="ref-of" href="#of-std-uuid-Sequence">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/uuid.blood#L87" target="_blank" rel="noopener" title="std.uuid.Sequence on GitHub">std/uuid.blood ↗</a></div>

```blood sig
pub struct std.uuid.Sequence { last: std.Uuid }
```

v7 ids that sort in the order they were made, even within one millisecond or when the wall
clock steps back: each id is the fresh one when it sorts after the last, else the last plus one.
The state is the caller's (one owner, passed `mut`), not the layer's.

<div class="ref-members" id="of-std-uuid-Sequence">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-uuid-Sequence-next" data-of="std.uuid.Sequence"><a class="ref-name" href="#std-uuid-Sequence-next">std.uuid.Sequence.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/uuid.blood#L92" target="_blank" rel="noopener" title="std.uuid.Sequence.next on GitHub">std/uuid.blood ↗</a></div>

```blood sig
pub fn std.uuid.Sequence.next(mut q: std.uuid.Sequence) -> std.Uuid needs { std.sys.Random, std.sys.Clock } fails { std.os.Errno }
```

The next id of `q`, always after every id `q` gave before.

</div>


## Constants

<div class="ref-item" id="std-uuid-LOW_BITS"><a class="ref-name" href="#std-uuid-LOW_BITS">std.uuid.LOW_BITS</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/uuid.blood#L20" target="_blank" rel="noopener" title="std.uuid.LOW_BITS on GitHub">std/uuid.blood ↗</a></div>

```blood sig
pub const std.uuid.LOW_BITS: u64
```

The low word's 62 bits below the variant.

<div class="ref-item" id="std-uuid-VARIANT"><a class="ref-name" href="#std-uuid-VARIANT">std.uuid.VARIANT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/uuid.blood#L18" target="_blank" rel="noopener" title="std.uuid.VARIANT on GitHub">std/uuid.blood ↗</a></div>

```blood sig
pub const std.uuid.VARIANT: u64
```

The variant bits RFC 9562 sets (`10` in the top two bits of the low word).


## Trait implementations

<p class="ref-impls"><code id="std-Eq_for_Uuid">std.Eq for std.Uuid</code> <code id="std-Hash_for_Uuid">std.Hash for std.Uuid</code> <code id="std-Ord_for_Uuid">std.Ord for std.Uuid</code> <code id="std-Show_for_Uuid">std.Show for std.Uuid</code></p>


## Files

| File | Items |
|---|---|
| [std/uuid.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/uuid.blood) | 14 |
