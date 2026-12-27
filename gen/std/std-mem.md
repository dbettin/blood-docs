---
title: std/mem
description: Memory: size_of, take, replace, swap, Box and arenas.
---

`std/mem` has 74 public items in blood 0.0.25. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="std-mem-Zeroable"><a class="ref-name" href="#std-mem-Zeroable">std.mem.Zeroable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/zeroable.blood#L15" target="_blank" rel="noopener" title="std.mem.Zeroable on GitHub">std/mem/zeroable.blood ↗</a></div>

```blood sig
pub trait Zeroable
```

Sealed trait for plain scalar types whose all-zero bit pattern is a valid inhabitant with no
heap ownership, linear resource, borrowed view, or padding bytes.

Sealed via a `priv fn` operation and a private parameter token so only `std.mem` in `std` may
implement it (`u8`..`u64`, `i8`..`i64`, `f16`, `f32`, `f64`, and `bool`). Always pair with
`std.Storable` (and `std.Copy`) on generic helpers, because trait impl lookup strips outer
`view` wrappers and `std.Copy` permits `view T`.


## Structs

<div class="ref-item" id="std-Box"><a class="ref-name" href="#std-Box">std.Box</a><a class="ref-of" href="#of-std-Box">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/box.blood#L14" target="_blank" rel="noopener" title="std.Box on GitHub">std/mem/box.blood ↗</a></div>

```blood sig
pub struct std.Box<T>
```

`Box<T>`: the one value `T` moved onto the heap and owned by this handle.

<div class="ref-members" id="of-std-Box">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Box-get" data-of="std.Box"><a class="ref-name" href="#std-Box-get">std.Box.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/box.blood#L50" target="_blank" rel="noopener" title="std.Box.get on GitHub">std/mem/box.blood ↗</a></div>

```blood sig
pub fn std.Box.get<T: std.Clone>(b: std.Box<T>) -> T
```

An owned copy of the boxed value (`T: std.Clone`); the box keeps its own.

<div class="ref-item" id="std-Box-is_empty" data-of="std.Box"><a class="ref-name" href="#std-Box-is_empty">std.Box.is_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/box.blood#L30" target="_blank" rel="noopener" title="std.Box.is_empty on GitHub">std/mem/box.blood ↗</a></div>

```blood sig
pub fn std.Box.is_empty<T>(b: std.Box<T>) -> bool
```

Whether the box has been emptied: true after `take`, false while it holds a value.

<div class="ref-item" id="std-Box-new" data-of="std.Box"><a class="ref-name" href="#std-Box-new">std.Box.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/box.blood#L20" target="_blank" rel="noopener" title="std.Box.new on GitHub">std/mem/box.blood ↗</a></div>

```blood sig
pub fn std.Box.new<T>(move value: T) -> std.Box<T>
```

A box holding `value`, one heap allocation. `std.Box.new(7u64)` is a `Box<u64>`.

<div class="ref-item" id="std-Box-set" data-of="std.Box"><a class="ref-name" href="#std-Box-set">std.Box.set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/box.blood#L63" target="_blank" rel="noopener" title="std.Box.set on GitHub">std/mem/box.blood ↗</a></div>

```blood sig
pub fn std.Box.set<T>(mut b: std.Box<T>, move value: T)
```

Replaces the boxed value in its one slot, in place; a box emptied by `take` puts the new
value back into that same slot instead of trapping past its zero length.

<div class="ref-item" id="std-Box-take" data-of="std.Box"><a class="ref-name" href="#std-Box-take">std.Box.take</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/box.blood#L69" target="_blank" rel="noopener" title="std.Box.take on GitHub">std/mem/box.blood ↗</a></div>

```blood sig
pub fn std.Box.take<T>(mut b: std.Box<T>) -> T
```

Moves the value out of the box; the emptied box holds nothing and `is_empty` answers true.

<div class="ref-item" id="std-Box-view" data-of="std.Box"><a class="ref-name" href="#std-Box-view">std.Box.view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/box.blood#L56" target="_blank" rel="noopener" title="std.Box.view on GitHub">std/mem/box.blood ↗</a></div>

```blood sig
pub fn std.Box.view<T>(b: std.Box<T>) -> view T from { b }
```

A read of the boxed value where it lies, so no copy is made.

<div class="ref-item" id="std-Box-view_of" data-of="std.Box"><a class="ref-name" href="#std-Box-view_of">std.Box.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/box.blood#L36" target="_blank" rel="noopener" title="std.Box.view_of on GitHub">std/mem/box.blood ↗</a></div>

```blood sig
pub fn std.Box.view_of<T>(b: std.Box<T>) -> [T] from { b }
```

The boxed value as a zero- or one-element read-only slice (`[]` when emptied by `take`).

<div class="ref-item" id="std-Box-view_of_mut" data-of="std.Box"><a class="ref-name" href="#std-Box-view_of_mut">std.Box.view_of_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/box.blood#L43" target="_blank" rel="noopener" title="std.Box.view_of_mut on GitHub">std/mem/box.blood ↗</a></div>

```blood sig
pub fn std.Box.view_of_mut<T>(mut b: std.Box<T>) -> [T] from { b }
```

The boxed value as a zero- or one-element mutable slice (`[]` when emptied by `take`),
allowing in-place mutation of the boxed item without cloning or moving it out.

</div>

<div class="ref-item" id="std-MmapTable"><a class="ref-name" href="#std-MmapTable">std.MmapTable</a><a class="ref-of" href="#of-std-MmapTable">19 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L243" target="_blank" rel="noopener" title="std.MmapTable on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub linear struct std.MmapTable { header: MmapTableHeader, .. }
```

Linear zero-copy reader over an immutable sorted binary table.
Uniquely owns its `std.ReadMap` (or `Bytes`) until `close(move v)` so zero-copy slice borrows
never outlive `munmap`; flat fields borrow in place without consuming `v`.

<div class="ref-members" id="of-std-MmapTable">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-MmapTable-close" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-close">std.MmapTable.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L498" target="_blank" rel="noopener" title="std.MmapTable.close on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.close(move v: std.MmapTable) fails { std.os.Errno }
```

Consumes `v` and unmaps its underlying `ReadMap` VMA; no-op for in-memory tables.

<div class="ref-item" id="std-MmapTable-contains" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-contains">std.MmapTable.contains</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L527" target="_blank" rel="noopener" title="std.MmapTable.contains on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.contains(v: std.MmapTable, key: [u8; 32]) -> bool
```

Whether `key` is present in `v`.

<div class="ref-item" id="std-MmapTable-header" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-header">std.MmapTable.header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L510" target="_blank" rel="noopener" title="std.MmapTable.header on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.header(v: std.MmapTable) -> std.MmapTableHeader
```

<div class="ref-item" id="std-MmapTable-key_at" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-key_at">std.MmapTable.key_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L593" target="_blank" rel="noopener" title="std.MmapTable.key_at on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.key_at(v: std.MmapTable, index: u64) -> Option<[u8; 32]>
```

Returns the sorted key at `index`, or `None` if out of bounds.

<div class="ref-item" id="std-MmapTable-len" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-len">std.MmapTable.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L505" target="_blank" rel="noopener" title="std.MmapTable.len on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.len(v: std.MmapTable) -> u64
```

<div class="ref-item" id="std-MmapTable-lookup" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-lookup">std.MmapTable.lookup</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L521" target="_blank" rel="noopener" title="std.MmapTable.lookup on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.lookup(v: std.MmapTable, key: [u8; 32]) -> Option<std.MmapTableValue>
```

Looks up `key` in `O(log(N/256))` with zero heap allocations and zero copies.

<div class="ref-item" id="std-MmapTable-lookup_hash" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-lookup_hash">std.MmapTable.lookup_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L583" target="_blank" rel="noopener" title="std.MmapTable.lookup_hash on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.lookup_hash(v: std.MmapTable, key: [u8; 32]) -> Option<[u8; 32]>
```

Zero-allocation shortcut for looking up a 32-byte hash value.

<div class="ref-item" id="std-MmapTable-lookup_u64" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-lookup_u64">std.MmapTable.lookup_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L577" target="_blank" rel="noopener" title="std.MmapTable.lookup_u64 on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.lookup_u64(v: std.MmapTable, key: [u8; 32]) -> Option<u64>
```

Zero-allocation shortcut for looking up an 8-byte little-endian `u64` value.

<div class="ref-item" id="std-MmapTable-mapped_len" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-mapped_len">std.MmapTable.mapped_len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L463" target="_blank" rel="noopener" title="std.MmapTable.mapped_len on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.mapped_len(v: std.MmapTable) -> Option<u64>
```

The mapped file's byte length when this table owns an OS mapping, else `None`.

<div class="ref-item" id="std-MmapTable-open_bytes" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-open_bytes">std.MmapTable.open_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L457" target="_blank" rel="noopener" title="std.MmapTable.open_bytes on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.open_bytes(move bytes: std.bytes.Bytes) -> std.MmapTable fails { std.MmapTableError }
```

Opens an `MmapTable` over an in-memory `Bytes` buffer in O(1), taking ownership of it.

<div class="ref-item" id="std-MmapTable-open_file" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-open_file">std.MmapTable.open_file</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L490" target="_blank" rel="noopener" title="std.MmapTable.open_file on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.open_file(path: str) -> std.MmapTable needs { std.os.Libc } fails { std.os.Errno, std.MmapTableError }
```

Maps `path` read-only via `std.os.mmap_ro` and validates its header in O(1).

<div class="ref-item" id="std-MmapTable-open_map" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-open_map">std.MmapTable.open_map</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L472" target="_blank" rel="noopener" title="std.MmapTable.open_map on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.open_map(move map: std.ReadMap) -> std.MmapTable fails { std.MmapTableError }
```

Takes ownership of a linear `std.ReadMap`, validates its header in O(1), and unmaps it on error.

<div class="ref-item" id="std-MmapTable-read_bytes" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-read_bytes">std.MmapTable.read_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L567" target="_blank" rel="noopener" title="std.MmapTable.read_bytes on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.read_bytes(v: std.MmapTable, val: std.MmapTableValue) -> Vec<u8>
```

Copies `val`'s bytes into a freshly sized `Vec<u8>`.

<div class="ref-item" id="std-MmapTable-read_into" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-read_into">std.MmapTable.read_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L559" target="_blank" rel="noopener" title="std.MmapTable.read_into on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.read_into(v: std.MmapTable, val: std.MmapTableValue, mut dst: [u8]) -> bool
```

Copies `val`'s bytes into `dst` (must have `dst.len == val.len`); zero heap allocation.

<div class="ref-item" id="std-MmapTable-read_le" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-read_le">std.MmapTable.read_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L532" target="_blank" rel="noopener" title="std.MmapTable.read_le on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.read_le(v: std.MmapTable, val: std.MmapTableValue, rel: u64, width: u64) -> Option<u64>
```

Reads `width` little-endian bytes (`1..=8`) at relative offset `rel` inside `val`.

<div class="ref-item" id="std-MmapTable-read_u32_le" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-read_u32_le">std.MmapTable.read_u32_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L547" target="_blank" rel="noopener" title="std.MmapTable.read_u32_le on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.read_u32_le(v: std.MmapTable, val: std.MmapTableValue, rel: u64) -> Option<u32>
```

Reads a little-endian `u32` at relative offset `rel` inside `val` with zero allocation.

<div class="ref-item" id="std-MmapTable-read_u64_le" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-read_u64_le">std.MmapTable.read_u64_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L554" target="_blank" rel="noopener" title="std.MmapTable.read_u64_le on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.read_u64_le(v: std.MmapTable, val: std.MmapTableValue, rel: u64) -> Option<u64>
```

Reads a little-endian `u64` at relative offset `rel` inside `val` with zero allocation.

<div class="ref-item" id="std-MmapTable-value_at" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-value_at">std.MmapTable.value_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L602" target="_blank" rel="noopener" title="std.MmapTable.value_at on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.value_at(v: std.MmapTable, index: u64) -> Option<std.MmapTableValue>
```

Returns the value descriptor at sorted position `index`, or `None` if out of bounds.

<div class="ref-item" id="std-MmapTable-verify_checksum" data-of="std.MmapTable"><a class="ref-name" href="#std-MmapTable-verify_checksum">std.MmapTable.verify_checksum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L515" target="_blank" rel="noopener" title="std.MmapTable.verify_checksum on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTable.verify_checksum(v: std.MmapTable) fails { std.MmapTableError }
```

Verifies the table's full-body 32-byte BLAKE3 footer checksum.

</div>

<div class="ref-item" id="std-MmapTableBuilder"><a class="ref-name" href="#std-MmapTableBuilder">std.MmapTableBuilder</a><a class="ref-of" href="#of-std-MmapTableBuilder">6 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L251" target="_blank" rel="noopener" title="std.MmapTableBuilder on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub struct std.MmapTableBuilder { keys: Vec<[u8; 32]>, val_offs: Vec<u64>, val_lens: Vec<u64>, val_data: std.bytes.Bytes }
```

Builder that sorts 32-byte keys and encodes a canonical immutable `MmapTable` image.

<div class="ref-members" id="of-std-MmapTableBuilder">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-MmapTableBuilder-add" data-of="std.MmapTableBuilder"><a class="ref-name" href="#std-MmapTableBuilder-add">std.MmapTableBuilder.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L630" target="_blank" rel="noopener" title="std.MmapTableBuilder.add on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTableBuilder.add(mut b: std.MmapTableBuilder, key: [u8; 32], value: [u8])
```

Adds a 32-byte key and arbitrary value bytes (in any insertion order).

<div class="ref-item" id="std-MmapTableBuilder-add_hash" data-of="std.MmapTableBuilder"><a class="ref-name" href="#std-MmapTableBuilder-add_hash">std.MmapTableBuilder.add_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L648" target="_blank" rel="noopener" title="std.MmapTableBuilder.add_hash on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTableBuilder.add_hash(mut b: std.MmapTableBuilder, key: [u8; 32], value: [u8; 32])
```

Adds a 32-byte key mapped to a 32-byte hash value.

<div class="ref-item" id="std-MmapTableBuilder-add_u64" data-of="std.MmapTableBuilder"><a class="ref-name" href="#std-MmapTableBuilder-add_u64">std.MmapTableBuilder.add_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L639" target="_blank" rel="noopener" title="std.MmapTableBuilder.add_u64 on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTableBuilder.add_u64(mut b: std.MmapTableBuilder, key: [u8; 32], value: u64)
```

Adds a 32-byte key mapped to an 8-byte little-endian `u64`.

<div class="ref-item" id="std-MmapTableBuilder-finish" data-of="std.MmapTableBuilder"><a class="ref-name" href="#std-MmapTableBuilder-finish">std.MmapTableBuilder.finish</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L723" target="_blank" rel="noopener" title="std.MmapTableBuilder.finish on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTableBuilder.finish(b: std.MmapTableBuilder) -> std.bytes.Bytes fails { std.MmapTableError }
```

Emits the canonical immutable `MmapTable` bytes (header + fanout + sorted keys + offsets +
values + 32-byte BLAKE3 footer). Fails `DuplicateKey` if two entries share a key.

<div class="ref-item" id="std-MmapTableBuilder-len" data-of="std.MmapTableBuilder"><a class="ref-name" href="#std-MmapTableBuilder-len">std.MmapTableBuilder.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L625" target="_blank" rel="noopener" title="std.MmapTableBuilder.len on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTableBuilder.len(b: std.MmapTableBuilder) -> u64
```

<div class="ref-item" id="std-MmapTableBuilder-new" data-of="std.MmapTableBuilder"><a class="ref-name" href="#std-MmapTableBuilder-new">std.MmapTableBuilder.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L616" target="_blank" rel="noopener" title="std.MmapTableBuilder.new on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTableBuilder.new() -> std.MmapTableBuilder
```

</div>

<div class="ref-item" id="std-MmapTableHeader"><a class="ref-name" href="#std-MmapTableHeader">std.MmapTableHeader</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L199" target="_blank" rel="noopener" title="std.MmapTableHeader on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub struct std.MmapTableHeader { count: u64, keys_off: u64, offsets_off: u64, values_off: u64, values_len: u64, total_len: u64 }
```

Validated section layout of an `MmapTable` image (O(1) to construct, zero heap memory).

<div class="ref-item" id="std-MmapTableValue"><a class="ref-name" href="#std-MmapTableValue">std.MmapTableValue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L210" target="_blank" rel="noopener" title="std.MmapTableValue on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub struct std.MmapTableValue { index: u64, off: u64, len: u64 }
```

Byte location of a matched entry's value inside the table image.

<div class="ref-item" id="std-ReadMap"><a class="ref-name" href="#std-ReadMap">std.ReadMap</a><a class="ref-of" href="#of-std-ReadMap">11 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L29" target="_blank" rel="noopener" title="std.ReadMap on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub linear struct std.ReadMap
```

Linear read-only file mapping returned by `std.os.mmap_ro`, `std.os.mmap_ro_prefix`,
`std.os.mmap_ro_fd`, and `std.sys.Fs.mmap_ro_os`: uniquely owns its VMA (or in-memory
`Bytes` buffer on virtual `Fs` layers) until `close(move m)` so `view_of()` never dangles.

<div class="ref-members" id="of-std-ReadMap">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-ReadMap-advise" data-of="std.ReadMap"><a class="ref-name" href="#std-ReadMap-advise">std.ReadMap.advise</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L151" target="_blank" rel="noopener" title="std.ReadMap.advise on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.ReadMap.advise(m: std.ReadMap, advice: std.MmapAdvice) fails { std.os.Errno }
```

Advises the kernel how `m`'s mapped pages will be accessed (`madvise(2)` on Linux and macOS).
No-op on empty mappings, in-memory `ReadMap` values (`from_bytes` / `from_vec`), Windows,
and WASM.

<div class="ref-item" id="std-ReadMap-byte" data-of="std.ReadMap"><a class="ref-name" href="#std-ReadMap-byte">std.ReadMap.byte</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L68" target="_blank" rel="noopener" title="std.ReadMap.byte on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.ReadMap.byte(m: std.ReadMap, at: u64) -> Option<u8>
```

<div class="ref-item" id="std-ReadMap-close" data-of="std.ReadMap"><a class="ref-name" href="#std-ReadMap-close">std.ReadMap.close</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L159" target="_blank" rel="noopener" title="std.ReadMap.close on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.ReadMap.close(move m: std.ReadMap) fails { std.os.Errno }
```

<div class="ref-item" id="std-ReadMap-empty" data-of="std.ReadMap"><a class="ref-name" href="#std-ReadMap-empty">std.ReadMap.empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L37" target="_blank" rel="noopener" title="std.ReadMap.empty on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.ReadMap.empty() -> std.ReadMap
```

<div class="ref-item" id="std-ReadMap-from_bytes" data-of="std.ReadMap"><a class="ref-name" href="#std-ReadMap-from_bytes">std.ReadMap.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L43" target="_blank" rel="noopener" title="std.ReadMap.from_bytes on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.ReadMap.from_bytes(move mem: std.bytes.Bytes) -> std.ReadMap
```

Wraps an owned `Bytes` buffer as an in-memory `ReadMap` (used by virtual `std.sys.Fs` layers).

<div class="ref-item" id="std-ReadMap-from_vec" data-of="std.ReadMap"><a class="ref-name" href="#std-ReadMap-from_vec">std.ReadMap.from_vec</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L49" target="_blank" rel="noopener" title="std.ReadMap.from_vec on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.ReadMap.from_vec(bytes: Vec<u8>) -> std.ReadMap
```

Copies `bytes` into an owned in-memory `ReadMap` (used by virtual `std.sys.Fs` layers).

<div class="ref-item" id="std-ReadMap-len" data-of="std.ReadMap"><a class="ref-name" href="#std-ReadMap-len">std.ReadMap.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L56" target="_blank" rel="noopener" title="std.ReadMap.len on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.ReadMap.len(m: std.ReadMap) -> u64
```

<div class="ref-item" id="std-ReadMap-read_into" data-of="std.ReadMap"><a class="ref-name" href="#std-ReadMap-read_into">std.ReadMap.read_into</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L96" target="_blank" rel="noopener" title="std.ReadMap.read_into on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.ReadMap.read_into(m: std.ReadMap, off: u64, mut buf: [u8]) -> bool
```

<div class="ref-item" id="std-ReadMap-read_le" data-of="std.ReadMap"><a class="ref-name" href="#std-ReadMap-read_le">std.ReadMap.read_le</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L112" target="_blank" rel="noopener" title="std.ReadMap.read_le on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.ReadMap.read_le(m: std.ReadMap, off: u64, width: u64) -> u64
```

<div class="ref-item" id="std-ReadMap-read_slice" data-of="std.ReadMap"><a class="ref-name" href="#std-ReadMap-read_slice">std.ReadMap.read_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L80" target="_blank" rel="noopener" title="std.ReadMap.read_slice on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.ReadMap.read_slice(m: std.ReadMap, off: u64, len: u64, mut buf: [u8]) -> u64
```

<div class="ref-item" id="std-ReadMap-view_of" data-of="std.ReadMap"><a class="ref-name" href="#std-ReadMap-view_of">std.ReadMap.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L62" target="_blank" rel="noopener" title="std.ReadMap.view_of on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.ReadMap.view_of(m: std.ReadMap) -> [u8]
```

</div>


## Enums

<div class="ref-item" id="std-MmapAdvice"><a class="ref-name" href="#std-MmapAdvice">std.MmapAdvice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L128" target="_blank" rel="noopener" title="std.MmapAdvice on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub enum std.MmapAdvice { Normal, Random, Sequential, WillNeed, DontNeed }
```

Access-pattern hint for [`std.ReadMap.advise`](std-mem.html#std-ReadMap-advise) (`madvise(2)` on Linux and macOS;
no-op on Windows, WASM, empty mappings, and in-memory `ReadMap` values).

<div class="ref-item" id="std-MmapTableBacking"><a class="ref-name" href="#std-MmapTableBacking">std.MmapTableBacking</a><a class="ref-of" href="#of-std-MmapTableBacking">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L217" target="_blank" rel="noopener" title="std.MmapTableBacking on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub enum std.MmapTableBacking { Mapped { rv: std.rt.ReadView }, Mem { bytes: std.bytes.Bytes } }
```

Non-linear value-read backing (`read_le` / `read_into`): OS `ReadView` or in-memory `Bytes`.

<div class="ref-members" id="of-std-MmapTableBacking">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-MmapTableBacking-from_map" data-of="std.MmapTableBacking"><a class="ref-name" href="#std-MmapTableBacking-from_map">std.MmapTableBacking.from_map</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L231" target="_blank" rel="noopener" title="std.MmapTableBacking.from_map on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.MmapTableBacking.from_map(move m: std.ReadMap) -> std.MmapTableBacking
```

Transfers ownership of a linear `std.ReadMap` into a non-linear `std.MmapTableBacking`.

</div>

<div class="ref-item" id="std-MmapTableError"><a class="ref-name" href="#std-MmapTableError">std.MmapTableError</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L184" target="_blank" rel="noopener" title="std.MmapTableError on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub enum std.MmapTableError { Truncated { have: u64, need: u64 }, BadMagic, UnsupportedVersion { version: u32 }, BadReserved { value: u64 }, TooManyEntries { count: u64 }, SizeMismatch { have: u64, expected: u64 }, BadFanout { bucket: u64 }, BadOffsets, ChecksumMismatch, DuplicateKey { index: u64 } }
```

Why building, opening, or verifying an `MmapTable` failed.


## Services

<div class="ref-item" id="std-mem-Arena"><a class="ref-name" href="#std-mem-Arena">std.mem.Arena</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem.blood#L14" target="_blank" rel="noopener" title="std.mem.Arena on GitHub">std/mem.blood ↗</a></div>

```blood sig
pub service std.mem.Arena
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError }">Example</p>

```blood show
// The slice lives in the arena and is freed when the block ends.
provide { std.mem.Arena } {
    let squares: [u64] = std.slice.new<u64>(5, 0)
    for i in 0..squares.len() {
        squares[i] = i * i
    }
    std.sys.Stdio.write_out("${squares[0]} ${squares[1]} ${squares[2]} ${squares[3]} ${squares[4]}\n")?
}
```


## Functions

<div class="ref-item" id="std-mem-align_of"><a class="ref-name" href="#std-mem-align_of">std.mem.align_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem.blood#L18" target="_blank" rel="noopener" title="std.mem.align_of on GitHub">std/mem.blood ↗</a></div>

```blood sig
pub fn std.mem.align_of<T: ?Discard>() -> u64 = @intrinsic("align_of")
```

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError }">Example</p>

```blood show
std.sys.Stdio.write_out("u8 ${std.mem.align_of<u8>()}, u16 ${std.mem.align_of<u16>()}\n")?
std.sys.Stdio.write_out("u32 ${std.mem.align_of<u32>()}, u64 ${std.mem.align_of<u64>()}\n")?
```

<div class="ref-item" id="std-mem-replace"><a class="ref-name" href="#std-mem-replace">std.mem.replace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem.blood#L63" target="_blank" rel="noopener" title="std.mem.replace on GitHub">std/mem.blood ↗</a></div>

```blood sig
pub fn std.mem.replace<T: std.Storable + ?Discard>(mut place: T, move value: T) -> T
```

Put `value` in `place` and return its previous contents, even for a linear value.
The value must own everything it contains. A field of a vector element works:
`std.mem.replace(mut tracks[i].notes, Vec.new())`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError }">Example</p>

```blood show
let status = "draft"
let old = std.mem.replace(mut status, "published")
std.sys.Stdio.write_out("$old -> $status\n")?
let log: Vec<u64> = [1, 2, 3]
let full = std.mem.replace(mut log, [9])
std.sys.Stdio.write_out("took $full, left $log\n")?
```

<div class="ref-item" id="std-mem-same_type"><a class="ref-name" href="#std-mem-same_type">std.mem.same_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem.blood#L28" target="_blank" rel="noopener" title="std.mem.same_type on GitHub">std/mem.blood ↗</a></div>

```blood sig
pub fn std.mem.same_type<A: ?Discard, B: ?Discard>() -> bool
```

Whether `A` and `B` name the same concrete type under 128-bit nominal identity
(`blood.type_id.v1`). Distinct nominal structs with identical layout return `false`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError }" data-top>Example</p>

```blood show
struct Meters { v: f64 }
struct Feet { v: f64 }
```

```blood show
std.sys.Stdio.write_out("u64, u64: ${std.mem.same_type<u64, u64>()}\n")?
std.sys.Stdio.write_out("u64, u32: ${std.mem.same_type<u64, u32>()}\n")?
// Same layout, different names.
std.sys.Stdio.write_out("Meters, Feet: ${std.mem.same_type<Meters, Feet>()}\n")?
```

<div class="ref-item" id="std-mem-size_of"><a class="ref-name" href="#std-mem-size_of">std.mem.size_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem.blood#L17" target="_blank" rel="noopener" title="std.mem.size_of on GitHub">std/mem.blood ↗</a></div>

```blood sig
pub fn std.mem.size_of<T: ?Discard>() -> u64 = @intrinsic("size_of")
```

The storage size and required alignment of T in bytes, in runtime and const expressions.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError }" data-top>Example</p>

```blood show
struct Pixel { r: u8, g: u8, b: u8, a: u8 }
struct Tagged { tag: u8, value: u32 }
```

```blood show
std.sys.Stdio.write_out("u8 ${std.mem.size_of<u8>()}, u32 ${std.mem.size_of<u32>()}, u64 ${std.mem.size_of<u64>()}\n")?
std.sys.Stdio.write_out("Pixel ${std.mem.size_of<Pixel>()}\n")?
// 3 bytes of padding after `tag` keep `value` 4-byte aligned.
std.sys.Stdio.write_out("Tagged ${std.mem.size_of<Tagged>()}\n")?
```

<div class="ref-item" id="std-mem-swap"><a class="ref-name" href="#std-mem-swap">std.mem.swap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem.blood#L70" target="_blank" rel="noopener" title="std.mem.swap on GitHub">std/mem.blood ↗</a></div>

```blood sig
pub fn std.mem.swap<T: std.Storable + ?Discard>(mut a: T, mut b: T)
```

Exchange two disjoint owned values without copying or dropping either one.
For two indices in one vector, use `v.swap(i, j)`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError }">Example</p>

```blood show
let front: Vec<u64> = [1, 2]
let back: Vec<u64> = [3, 4, 5]
std.mem.swap(mut front, mut back)
std.sys.Stdio.write_out("front $front, back $back\n")?
```

<div class="ref-item" id="std-mem-take"><a class="ref-name" href="#std-mem-take">std.mem.take</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem.blood#L79" target="_blank" rel="noopener" title="std.mem.take on GitHub">std/mem.blood ↗</a></div>

```blood sig
pub fn std.mem.take<T: std.Default + std.Storable + ?Discard>(mut place: T) -> T
```

Move out an owned value and leave its default, such as an empty `Vec` or `None`. If what follows
can fail, put the value back with `defer`.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError }">Example</p>

```blood show
let pending: Vec<u64> = [4, 5, 6]
// Takes the list out and leaves an empty one behind.
let batch = std.mem.take(mut pending)
std.sys.Stdio.write_out("batch $batch, pending $pending\n")?
let slot: Option<u64> = .Some(7)
let got = std.mem.take(mut slot)
std.sys.Stdio.write_out("got ${got ?? 0}, slot empty: ${slot is .None}\n")?
```

<div class="ref-item" id="std-mem-trim_heap"><a class="ref-name" href="#std-mem-trim_heap">std.mem.trim_heap</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem.blood#L87" target="_blank" rel="noopener" title="std.mem.trim_heap on GitHub">std/mem.blood ↗</a></div>

```blood sig
pub fn std.mem.trim_heap() -> bool
```

Best-effort return of free heap pages back to the OS (`malloc_trim(0)` on Linux glibc,
`malloc_zone_pressure_relief` on macOS, `HeapCompact` on Windows; no-op returning `false` on
musl, WASM, and the BIR VM). Returns `true` when the host allocator reported releasing or
compacting memory.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError }">Example</p>

```blood show
{
    let big: Vec<u64> = Vec.filled(100_000, 1)
    std.sys.Stdio.write_out("used ${big.len() * 8} bytes\n")?
}
// The result depends on the host allocator: false under WebAssembly.
let _released: bool = std.mem.trim_heap()
std.sys.Stdio.write_out("asked the allocator to return free pages\n")?
```

<div class="ref-item" id="std-mem-volatile_zero"><a class="ref-name" href="#std-mem-volatile_zero">std.mem.volatile_zero</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem.blood#L34" target="_blank" rel="noopener" title="std.mem.volatile_zero on GitHub">std/mem.blood ↗</a></div>

```blood sig
pub fn std.mem.volatile_zero(mut bytes: [u8]) = @intrinsic("volatile_zero_bytes")
```

Overwrites every byte of `bytes` with zero using a volatile write (`llvm.memset(..., true)`)
that the optimizer may not drop as a dead store.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError }">Example</p>

```blood show
let key = [0x5au8; 8]
std.sys.Stdio.write_out("before ${std.enc.hex_str(key)}\n")?
// A wipe the optimizer can't remove, for secrets.
std.mem.volatile_zero(mut key)
std.sys.Stdio.write_out("after  ${std.enc.hex_str(key)}\n")?
```

<div class="ref-item" id="std-mem-volatile_zero_slice"><a class="ref-name" href="#std-mem-volatile_zero_slice">std.mem.volatile_zero_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem.blood#L49" target="_blank" rel="noopener" title="std.mem.volatile_zero_slice on GitHub">std/mem.blood ↗</a></div>

```blood sig
pub fn std.mem.volatile_zero_slice<T: std.mem.Zeroable + std.Copy + std.Storable>(mut values: [T]) = @intrinsic("volatile_zero_slice")
```

Overwrites every element of `values` in place with its all-zero bit pattern using a volatile
write (`llvm.memset(..., true)`) that the optimizer may not drop as a dead store.

Accepts mutable slices, fixed-size arrays (`mut arr`), subslices (`mut s[lo..hi]`), and
`mut Vec<T>` via slice coercion. Coercing a `Vec<T>` wipes `0..v.len()` only, not spare
capacity past `len`; use `Vec.zeroize` or `std.bytes.Bytes.zeroize` when clearing full backing
capacity of byte buffers. Only types implementing the sealed [`std.mem.Zeroable`](std-mem.html#std-mem-Zeroable) trait are
accepted, so owning types (`Vec`, `str`), `linear` types, refined types, borrows, padded
structs, and enums are rejected at compile time.

Lowered deterministically via `@intrinsic("volatile_zero_slice")` with zero heap allocations
and no host effects: a volatile byte clear natively and an in-place zero-value element clear
under the BIR VM and `const` evaluation.

<p class="bd-example" data-main="pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError }">Example</p>

```blood show
let words: [u32; 4] = [11, 22, 33, 44]
// Zero only the middle two.
std.mem.volatile_zero_slice(mut words[1..3])
std.sys.Stdio.write_out("${words[0]} ${words[1]} ${words[2]} ${words[3]}\n")?
```

<div class="ref-item" id="std-mmap_table-lookup_slice"><a class="ref-name" href="#std-mmap_table-lookup_slice">std.mmap_table.lookup_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L421" target="_blank" rel="noopener" title="std.mmap_table.lookup_slice on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.mmap_table.lookup_slice(bytes: [u8], hdr: std.MmapTableHeader, key: [u8; 32]) -> Option<std.MmapTableValue>
```

Zero-copy, zero-heap-allocation `O(log(N/256))` lookup directly over `bytes`.

<div class="ref-item" id="std-mmap_table-open_slice"><a class="ref-name" href="#std-mmap_table-open_slice">std.mmap_table.open_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L381" target="_blank" rel="noopener" title="std.mmap_table.open_slice on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.mmap_table.open_slice(bytes: [u8]) -> std.MmapTableHeader fails { std.MmapTableError }
```

Validates a byte slice's header, fanout tail, and offset sentinels in O(1).

<div class="ref-item" id="std-mmap_table-verify_slice"><a class="ref-name" href="#std-mmap_table-verify_slice">std.mmap_table.verify_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L407" target="_blank" rel="noopener" title="std.mmap_table.verify_slice on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.mmap_table.verify_slice(bytes: [u8], hdr: std.MmapTableHeader) fails { std.MmapTableError }
```

Verifies the 32-byte BLAKE3 footer checksum over `bytes[0..footer_off]`.

<div class="ref-item" id="std-rt-mem_replace"><a class="ref-name" href="#std-rt-mem_replace">std.rt.mem_replace</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem.blood#L53" target="_blank" rel="noopener" title="std.rt.mem_replace on GitHub">std/mem.blood ↗</a></div>

```blood sig
pub fn std.rt.mem_replace<T: std.Storable + ?Discard>(mut place: T, move value: T) -> T
```

Uncounted in-place replacement shared by [`std.mem.replace`](std-mem.html#std-mem-replace) and `std.rt` callers.

<div class="ref-item" id="std-rt-read_map_into_view"><a class="ref-name" href="#std-rt-read_map_into_view">std.rt.read_map_into_view</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood#L776" target="_blank" rel="noopener" title="std.rt.read_map_into_view on GitHub">std/mem/mmap_table.blood ↗</a></div>

```blood sig
pub fn std.rt.read_map_into_view(move m: std.ReadMap) -> std.rt.ReadView
```

Internal bridge (`std.rt.*`, excluded from public `std.sig`) converting an OS-mapped linear
`std.ReadMap` into a generation-checked `std.rt.ReadView` for `compiler/store` and
`compiler/ingest`. Traps with `requires_violation` on an in-memory `ReadMap` (use
[`std.MmapTableBacking.from_map`](std-mem.html#std-MmapTableBacking-from_map) to keep `.Mem` bytes, or `std.rt.ReadView.empty` for an
empty view).


## Methods

<p class="ref-owner" id="of-std-buf">std.buf</p>

<div class="ref-item" id="std-buf-view_of"><a class="ref-name" href="#std-buf-view_of">std.buf.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/buf_view_of.blood#L5" target="_blank" rel="noopener" title="std.buf.view_of on GitHub">std/mem/buf_view_of.blood ↗</a></div>

```blood sig
pub fn std.buf.view_of<T: ?Discard>(b: buf<T>) -> [T]
```

<div class="ref-item" id="std-buf-view_of_mut"><a class="ref-name" href="#std-buf-view_of_mut">std.buf.view_of_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/buf_view_of.blood#L17" target="_blank" rel="noopener" title="std.buf.view_of_mut on GitHub">std/mem/buf_view_of.blood ↗</a></div>

```blood sig
pub fn std.buf.view_of_mut<T>(mut b: buf<T>) -> [T]
```

The whole buffer as a mutable region slice, copying first when shared: `b.view_of_mut()`.

<p class="ref-owner" id="of-std-Vec">std.Vec</p>

<div class="ref-item" id="std-Vec-view_of"><a class="ref-name" href="#std-Vec-view_of">std.Vec.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/buf_view_of.blood#L11" target="_blank" rel="noopener" title="std.Vec.view_of on GitHub">std/mem/buf_view_of.blood ↗</a></div>

```blood sig
pub fn std.Vec.view_of<T: ?Discard>(v: std.Vec<T>) -> [T]
```

The items as a read-only slice without copying them.

<div class="ref-item" id="std-Vec-view_of_mut"><a class="ref-name" href="#std-Vec-view_of_mut">std.Vec.view_of_mut</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/buf_view_of.blood#L24" target="_blank" rel="noopener" title="std.Vec.view_of_mut on GitHub">std/mem/buf_view_of.blood ↗</a></div>

```blood sig
pub fn std.Vec.view_of_mut<T>(mut v: std.Vec<T>) -> [T]
```

The items as a mutable slice without copying when unique.


## Trait implementations

<p class="ref-impls"><code id="std-Eq_for_Box">impl&lt;T: std.Eq> std.Eq for std.Box&lt;T></code> <code id="std-Eq_for_MmapAdvice">std.Eq for std.MmapAdvice</code> <code id="std-Eq_for_MmapTableError">std.Eq for std.MmapTableError</code> <code id="std-Eq_for_MmapTableHeader">std.Eq for std.MmapTableHeader</code> <code id="std-Eq_for_MmapTableValue">std.Eq for std.MmapTableValue</code> <code id="std-Hash_for_Box">impl&lt;T: std.Hash> std.Hash for std.Box&lt;T></code> <code id="std-mem-Zeroable_for_bool">Zeroable for bool</code> <code id="std-mem-Zeroable_for_f16">Zeroable for f16</code> <code id="std-mem-Zeroable_for_f32">Zeroable for f32</code> <code id="std-mem-Zeroable_for_f64">Zeroable for f64</code> <code id="std-mem-Zeroable_for_i16">Zeroable for i16</code> <code id="std-mem-Zeroable_for_i32">Zeroable for i32</code> <code id="std-mem-Zeroable_for_i64">Zeroable for i64</code> <code id="std-mem-Zeroable_for_i8">Zeroable for i8</code> <code id="std-mem-Zeroable_for_u16">Zeroable for u16</code> <code id="std-mem-Zeroable_for_u32">Zeroable for u32</code> <code id="std-mem-Zeroable_for_u64">Zeroable for u64</code> <code id="std-mem-Zeroable_for_u8">Zeroable for u8</code> <code id="std-Ord_for_Box">impl&lt;T: std.Ord> std.Ord for std.Box&lt;T></code> <code id="std-Show_for_Box">impl&lt;T: std.Show> std.Show for std.Box&lt;T></code> <code id="std-Show_for_MmapAdvice">std.Show for std.MmapAdvice</code> <code id="std-Show_for_MmapTableError">std.Show for std.MmapTableError</code> <code id="std-Show_for_MmapTableHeader">std.Show for std.MmapTableHeader</code> <code id="std-Show_for_MmapTableValue">std.Show for std.MmapTableValue</code></p>


## Files

| File | Items |
|---|---|
| [std/mem.blood](https://github.com/anomalyco/blood/blob/v0.0.25/std/mem.blood) | 11 |
| [std/mem/box.blood](https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/box.blood) | 9 |
| [std/mem/buf_view_of.blood](https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/buf_view_of.blood) | 4 |
| [std/mem/mmap_table.blood](https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/mmap_table.blood) | 49 |
| [std/mem/zeroable.blood](https://github.com/anomalyco/blood/blob/v0.0.25/std/mem/zeroable.blood) | 1 |
