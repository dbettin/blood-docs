---
title: std/mem
description: Memory: size_of, take, replace, swap, Box and arenas. 71 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/mem.blood](#std-mem-blood) | 11 |
| [std/mem/box.blood](#std-mem-box-blood) | 7 |
| [std/mem/buf_view_of.blood](#std-mem-buf-view-of-blood) | 4 |
| [std/mem/mmap_table.blood](#std-mem-mmap-table-blood) | 49 |

## std/mem.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-mem-Arena"><a class="ref-name" href="#std-mem-Arena">std.mem.Arena</a></div>

```blood sig
pub service std.mem.Arena
```

<p class="ref-kind">Traits</p>

<div class="ref-item" id="std-mem-Zeroable"><a class="ref-name" href="#std-mem-Zeroable">std.mem.Zeroable</a></div>

```blood sig
pub trait std.mem.Zeroable
```

Sealed trait for plain scalar types whose all-zero bit pattern is a valid inhabitant with no heap ownership, linear resource, borrowed view, or padding bytes.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-mem-align_of"><a class="ref-name" href="#std-mem-align_of">std.mem.align_of</a></div>

```blood sig
pub fn std.mem.align_of<T: ?Discard>() -> u64 = @intrinsic("align_of")
```

<div class="ref-item" id="std-mem-replace"><a class="ref-name" href="#std-mem-replace">std.mem.replace</a></div>

```blood sig
pub fn std.mem.replace<T: std.Storable + ?Discard>(mut place: T, move value: T) -> T
```

Put `value` in `place` and return its previous contents, even for a linear value.

<div class="ref-item" id="std-mem-same_type"><a class="ref-name" href="#std-mem-same_type">std.mem.same_type</a></div>

```blood sig
pub fn std.mem.same_type<A: ?Discard, B: ?Discard>() -> bool
```

Whether `A` and `B` name the same concrete type under 128-bit nominal identity (`blood.type_id.v1`).

<div class="ref-item" id="std-mem-size_of"><a class="ref-name" href="#std-mem-size_of">std.mem.size_of</a></div>

```blood sig
pub fn std.mem.size_of<T: ?Discard>() -> u64 = @intrinsic("size_of")
```

The storage size and required alignment of T in bytes, in runtime and const expressions.

<div class="ref-item" id="std-mem-swap"><a class="ref-name" href="#std-mem-swap">std.mem.swap</a></div>

```blood sig
pub fn std.mem.swap<T: std.Storable + ?Discard>(mut a: T, mut b: T)
```

Exchange two disjoint owned values without copying or dropping either one.

<div class="ref-item" id="std-mem-take"><a class="ref-name" href="#std-mem-take">std.mem.take</a></div>

```blood sig
pub fn std.mem.take<T: std.Default + std.Storable + ?Discard>(mut place: T) -> T
```

Move out an owned value and leave its default, such as an empty `Vec` or `None`.

<div class="ref-item" id="std-mem-trim_heap"><a class="ref-name" href="#std-mem-trim_heap">std.mem.trim_heap</a></div>

```blood sig
pub fn std.mem.trim_heap() -> bool
```

Best-effort return of free heap pages back to the OS (`malloc_trim(0)` on Linux glibc, `malloc_zone_pressure_relief` on macOS, `HeapCompact` on Windows; no-op returning `false` on musl, WASM, and the BIR VM).

<div class="ref-item" id="std-mem-volatile_zero"><a class="ref-name" href="#std-mem-volatile_zero">std.mem.volatile_zero</a></div>

```blood sig
pub fn std.mem.volatile_zero(mut bytes: [u8]) = @intrinsic("volatile_zero_bytes")
```

Overwrites every byte of `bytes` with zero using a volatile write (`llvm.memset(..., true)`) that the optimizer may not drop as a dead store.

<div class="ref-item" id="std-mem-volatile_zero_slice"><a class="ref-name" href="#std-mem-volatile_zero_slice">std.mem.volatile_zero_slice</a></div>

```blood sig
pub fn std.mem.volatile_zero_slice<T: std.mem.Zeroable + std.Copy + std.Storable>(mut values: [T]) = @intrinsic("volatile_zero_slice")
```

Overwrites every element of `values` in place with its all-zero bit pattern using a volatile write (`llvm.memset(..., true)`) that the optimizer may not drop as a dead store.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.mem.Zeroable for bool</code> <code>std.mem.Zeroable for f16</code> <code>std.mem.Zeroable for f32</code> <code>std.mem.Zeroable for f64</code> <code>std.mem.Zeroable for i16</code> <code>std.mem.Zeroable for i32</code> <code>std.mem.Zeroable for i64</code> <code>std.mem.Zeroable for i8</code> <code>std.mem.Zeroable for u16</code> <code>std.mem.Zeroable for u32</code> <code>std.mem.Zeroable for u64</code> <code>std.mem.Zeroable for u8</code></p>


## std/mem/box.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-Box"><a class="ref-name" href="#std-Box">std.Box</a></div>

```blood sig
pub struct std.Box<T>
```

`Box<T>`: the one value `T` moved onto the heap and owned by this handle.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-Box-get"><a class="ref-name" href="#std-Box-get">std.Box.get</a></div>

```blood sig
pub fn std.Box.get<T: std.Clone>(b: std.Box<T>) -> T
```

An owned copy of the boxed value (`T: std.Clone`); the box keeps its own.

<div class="ref-item" id="std-Box-is_empty"><a class="ref-name" href="#std-Box-is_empty">std.Box.is_empty</a></div>

```blood sig
pub fn std.Box.is_empty<T>(b: std.Box<T>) -> bool
```

Whether the box has been emptied: true after `take`, false while it holds a value.

<div class="ref-item" id="std-Box-new"><a class="ref-name" href="#std-Box-new">std.Box.new</a></div>

```blood sig
pub fn std.Box.new<T>(move value: T) -> std.Box<T>
```

A box holding `value`, one heap allocation.

<div class="ref-item" id="std-Box-set"><a class="ref-name" href="#std-Box-set">std.Box.set</a></div>

```blood sig
pub fn std.Box.set<T>(mut b: std.Box<T>, move value: T)
```

Replaces the boxed value in its one slot, in place; a box emptied by `take` puts the new value back into that same slot instead of trapping past its zero length.

<div class="ref-item" id="std-Box-take"><a class="ref-name" href="#std-Box-take">std.Box.take</a></div>

```blood sig
pub fn std.Box.take<T>(mut b: std.Box<T>) -> T
```

Moves the value out of the box; the emptied box holds nothing and `is_empty` answers true.

<div class="ref-item" id="std-Box-view"><a class="ref-name" href="#std-Box-view">std.Box.view</a></div>

```blood sig
pub fn std.Box.view<T>(b: std.Box<T>) -> view T from { b }
```

A read of the boxed value where it lies, so no copy is made.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>impl&lt;T: std.Eq> std.Eq for std.Box&lt;T></code> <code>impl&lt;T: std.Hash> std.Hash for std.Box&lt;T></code> <code>impl&lt;T: std.Ord> std.Ord for std.Box&lt;T></code> <code>impl&lt;T: std.Show> std.Show for std.Box&lt;T></code></p>


## std/mem/buf_view_of.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-buf-view_of"><a class="ref-name" href="#std-buf-view_of">std.buf.view_of</a></div>

```blood sig
pub fn std.buf.view_of<T: ?Discard>(b: buf<T>) -> [T]
```

<div class="ref-item" id="std-buf-view_of_mut"><a class="ref-name" href="#std-buf-view_of_mut">std.buf.view_of_mut</a></div>

```blood sig
pub fn std.buf.view_of_mut<T>(mut b: buf<T>) -> [T]
```

The whole buffer as a mutable region slice, copying first when shared: `b.view_of_mut()`.

<div class="ref-item" id="std-Vec-view_of"><a class="ref-name" href="#std-Vec-view_of">std.Vec.view_of</a></div>

```blood sig
pub fn std.Vec.view_of<T: ?Discard>(v: std.Vec<T>) -> [T]
```

The items as a read-only slice without copying them.

<div class="ref-item" id="std-Vec-view_of_mut"><a class="ref-name" href="#std-Vec-view_of_mut">std.Vec.view_of_mut</a></div>

```blood sig
pub fn std.Vec.view_of_mut<T>(mut v: std.Vec<T>) -> [T]
```

The items as a mutable slice without copying when unique.


## std/mem/mmap_table.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-MmapTable"><a class="ref-name" href="#std-MmapTable">std.MmapTable</a></div>

```blood sig
pub linear struct std.MmapTable
```

Linear zero-copy reader over an immutable sorted binary table.

<div class="ref-item" id="std-MmapTableBuilder"><a class="ref-name" href="#std-MmapTableBuilder">std.MmapTableBuilder</a></div>

```blood sig
pub struct std.MmapTableBuilder
```

Builder that sorts 32-byte keys and encodes a canonical immutable `MmapTable` image.

<div class="ref-item" id="std-MmapTableHeader"><a class="ref-name" href="#std-MmapTableHeader">std.MmapTableHeader</a></div>

```blood sig
pub struct std.MmapTableHeader
```

Validated section layout of an `MmapTable` image (O(1) to construct, zero heap memory).

<div class="ref-item" id="std-MmapTableValue"><a class="ref-name" href="#std-MmapTableValue">std.MmapTableValue</a></div>

```blood sig
pub struct std.MmapTableValue
```

Byte location of a matched entry's value inside the table image.

<div class="ref-item" id="std-ReadMap"><a class="ref-name" href="#std-ReadMap">std.ReadMap</a></div>

```blood sig
pub linear struct std.ReadMap
```

Linear read-only file mapping returned by `std.os.mmap_ro`, `std.os.mmap_ro_prefix`, `std.os.mmap_ro_fd`, and `std.sys.Fs.mmap_ro_os`: uniquely owns its VMA (or in-memory `Bytes` buffer on virtual `Fs` layers) until `close(move m)` so `view_of()` never dangles.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-MmapAdvice"><a class="ref-name" href="#std-MmapAdvice">std.MmapAdvice</a></div>

```blood sig
pub enum std.MmapAdvice
```

Access-pattern hint for [`std.ReadMap.advise`](std-mem.html#std-ReadMap-advise) (`madvise(2)` on Linux and macOS; no-op on Windows, WASM, empty mappings, and in-memory `ReadMap` values).

<div class="ref-item" id="std-MmapTableBacking"><a class="ref-name" href="#std-MmapTableBacking">std.MmapTableBacking</a></div>

```blood sig
pub enum std.MmapTableBacking
```

Non-linear value-read backing (`read_le` / `read_into`): OS `ReadView` or in-memory `Bytes`.

<div class="ref-item" id="std-MmapTableError"><a class="ref-name" href="#std-MmapTableError">std.MmapTableError</a></div>

```blood sig
pub enum std.MmapTableError
```

Why building, opening, or verifying an `MmapTable` failed.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-mmap_table-lookup_slice"><a class="ref-name" href="#std-mmap_table-lookup_slice">std.mmap_table.lookup_slice</a></div>

```blood sig
pub fn std.mmap_table.lookup_slice(bytes: [u8], hdr: std.MmapTableHeader, key: [u8; 32]) -> Option<std.MmapTableValue>
```

Zero-copy, zero-heap-allocation `O(log(N/256))` lookup directly over `bytes`.

<div class="ref-item" id="std-mmap_table-open_slice"><a class="ref-name" href="#std-mmap_table-open_slice">std.mmap_table.open_slice</a></div>

```blood sig
pub fn std.mmap_table.open_slice(bytes: [u8]) -> std.MmapTableHeader fails { std.MmapTableError }
```

Validates a byte slice's header, fanout tail, and offset sentinels in O(1).

<div class="ref-item" id="std-mmap_table-verify_slice"><a class="ref-name" href="#std-mmap_table-verify_slice">std.mmap_table.verify_slice</a></div>

```blood sig
pub fn std.mmap_table.verify_slice(bytes: [u8], hdr: std.MmapTableHeader) fails { std.MmapTableError }
```

Verifies the 32-byte BLAKE3 footer checksum over `bytes[0..footer_off]`.

<div class="ref-item" id="std-MmapTable-close"><a class="ref-name" href="#std-MmapTable-close">std.MmapTable.close</a></div>

```blood sig
pub fn std.MmapTable.close(move v: std.MmapTable) fails { std.os.Errno }
```

Consumes `v` and unmaps its underlying `ReadMap` VMA; no-op for in-memory tables.

<div class="ref-item" id="std-MmapTable-contains"><a class="ref-name" href="#std-MmapTable-contains">std.MmapTable.contains</a></div>

```blood sig
pub fn std.MmapTable.contains(v: std.MmapTable, key: [u8; 32]) -> bool
```

Whether `key` is present in `v`.

<div class="ref-item" id="std-MmapTable-header"><a class="ref-name" href="#std-MmapTable-header">std.MmapTable.header</a></div>

```blood sig
pub fn std.MmapTable.header(v: std.MmapTable) -> std.MmapTableHeader
```

<div class="ref-item" id="std-MmapTable-key_at"><a class="ref-name" href="#std-MmapTable-key_at">std.MmapTable.key_at</a></div>

```blood sig
pub fn std.MmapTable.key_at(v: std.MmapTable, index: u64) -> Option<[u8; 32]>
```

Returns the sorted key at `index`, or `None` if out of bounds.

<div class="ref-item" id="std-MmapTable-len"><a class="ref-name" href="#std-MmapTable-len">std.MmapTable.len</a></div>

```blood sig
pub fn std.MmapTable.len(v: std.MmapTable) -> u64
```

<div class="ref-item" id="std-MmapTable-lookup"><a class="ref-name" href="#std-MmapTable-lookup">std.MmapTable.lookup</a></div>

```blood sig
pub fn std.MmapTable.lookup(v: std.MmapTable, key: [u8; 32]) -> Option<std.MmapTableValue>
```

Looks up `key` in `O(log(N/256))` with zero heap allocations and zero copies.

<div class="ref-item" id="std-MmapTable-lookup_hash"><a class="ref-name" href="#std-MmapTable-lookup_hash">std.MmapTable.lookup_hash</a></div>

```blood sig
pub fn std.MmapTable.lookup_hash(v: std.MmapTable, key: [u8; 32]) -> Option<[u8; 32]>
```

Zero-allocation shortcut for looking up a 32-byte hash value.

<div class="ref-item" id="std-MmapTable-lookup_u64"><a class="ref-name" href="#std-MmapTable-lookup_u64">std.MmapTable.lookup_u64</a></div>

```blood sig
pub fn std.MmapTable.lookup_u64(v: std.MmapTable, key: [u8; 32]) -> Option<u64>
```

Zero-allocation shortcut for looking up an 8-byte little-endian `u64` value.

<div class="ref-item" id="std-MmapTable-mapped_len"><a class="ref-name" href="#std-MmapTable-mapped_len">std.MmapTable.mapped_len</a></div>

```blood sig
pub fn std.MmapTable.mapped_len(v: std.MmapTable) -> Option<u64>
```

The mapped file's byte length when this table owns an OS mapping, else `None`.

<div class="ref-item" id="std-MmapTable-open_bytes"><a class="ref-name" href="#std-MmapTable-open_bytes">std.MmapTable.open_bytes</a></div>

```blood sig
pub fn std.MmapTable.open_bytes(move bytes: std.bytes.Bytes) -> std.MmapTable fails { std.MmapTableError }
```

Opens an `MmapTable` over an in-memory `Bytes` buffer in O(1), taking ownership of it.

<div class="ref-item" id="std-MmapTable-open_file"><a class="ref-name" href="#std-MmapTable-open_file">std.MmapTable.open_file</a></div>

```blood sig
pub fn std.MmapTable.open_file(path: str) -> std.MmapTable needs { std.os.Libc } fails { std.os.Errno, std.MmapTableError }
```

Maps `path` read-only via `std.os.mmap_ro` and validates its header in O(1).

<div class="ref-item" id="std-MmapTable-open_map"><a class="ref-name" href="#std-MmapTable-open_map">std.MmapTable.open_map</a></div>

```blood sig
pub fn std.MmapTable.open_map(move map: std.ReadMap) -> std.MmapTable fails { std.MmapTableError }
```

Takes ownership of a linear `std.ReadMap`, validates its header in O(1), and unmaps it on error.

<div class="ref-item" id="std-MmapTable-read_bytes"><a class="ref-name" href="#std-MmapTable-read_bytes">std.MmapTable.read_bytes</a></div>

```blood sig
pub fn std.MmapTable.read_bytes(v: std.MmapTable, val: std.MmapTableValue) -> Vec<u8>
```

Copies `val`'s bytes into a freshly sized `Vec<u8>`.

<div class="ref-item" id="std-MmapTable-read_into"><a class="ref-name" href="#std-MmapTable-read_into">std.MmapTable.read_into</a></div>

```blood sig
pub fn std.MmapTable.read_into(v: std.MmapTable, val: std.MmapTableValue, mut dst: [u8]) -> bool
```

Copies `val`'s bytes into `dst` (must have `dst.len == val.len`); zero heap allocation.

<div class="ref-item" id="std-MmapTable-read_le"><a class="ref-name" href="#std-MmapTable-read_le">std.MmapTable.read_le</a></div>

```blood sig
pub fn std.MmapTable.read_le(v: std.MmapTable, val: std.MmapTableValue, rel: u64, width: u64) -> Option<u64>
```

Reads `width` little-endian bytes (`1..=8`) at relative offset `rel` inside `val`.

<div class="ref-item" id="std-MmapTable-read_u32_le"><a class="ref-name" href="#std-MmapTable-read_u32_le">std.MmapTable.read_u32_le</a></div>

```blood sig
pub fn std.MmapTable.read_u32_le(v: std.MmapTable, val: std.MmapTableValue, rel: u64) -> Option<u32>
```

Reads a little-endian `u32` at relative offset `rel` inside `val` with zero allocation.

<div class="ref-item" id="std-MmapTable-read_u64_le"><a class="ref-name" href="#std-MmapTable-read_u64_le">std.MmapTable.read_u64_le</a></div>

```blood sig
pub fn std.MmapTable.read_u64_le(v: std.MmapTable, val: std.MmapTableValue, rel: u64) -> Option<u64>
```

Reads a little-endian `u64` at relative offset `rel` inside `val` with zero allocation.

<div class="ref-item" id="std-MmapTable-value_at"><a class="ref-name" href="#std-MmapTable-value_at">std.MmapTable.value_at</a></div>

```blood sig
pub fn std.MmapTable.value_at(v: std.MmapTable, index: u64) -> Option<std.MmapTableValue>
```

Returns the value descriptor at sorted position `index`, or `None` if out of bounds.

<div class="ref-item" id="std-MmapTable-verify_checksum"><a class="ref-name" href="#std-MmapTable-verify_checksum">std.MmapTable.verify_checksum</a></div>

```blood sig
pub fn std.MmapTable.verify_checksum(v: std.MmapTable) fails { std.MmapTableError }
```

Verifies the table's full-body 32-byte BLAKE3 footer checksum.

<div class="ref-item" id="std-MmapTableBacking-from_map"><a class="ref-name" href="#std-MmapTableBacking-from_map">std.MmapTableBacking.from_map</a></div>

```blood sig
pub fn std.MmapTableBacking.from_map(move m: std.ReadMap) -> std.MmapTableBacking
```

Transfers ownership of a linear `std.ReadMap` into a non-linear `std.MmapTableBacking`.

<div class="ref-item" id="std-MmapTableBuilder-add"><a class="ref-name" href="#std-MmapTableBuilder-add">std.MmapTableBuilder.add</a></div>

```blood sig
pub fn std.MmapTableBuilder.add(mut b: std.MmapTableBuilder, key: [u8; 32], value: [u8])
```

Adds a 32-byte key and arbitrary value bytes (in any insertion order).

<div class="ref-item" id="std-MmapTableBuilder-add_hash"><a class="ref-name" href="#std-MmapTableBuilder-add_hash">std.MmapTableBuilder.add_hash</a></div>

```blood sig
pub fn std.MmapTableBuilder.add_hash(mut b: std.MmapTableBuilder, key: [u8; 32], value: [u8; 32])
```

Adds a 32-byte key mapped to a 32-byte hash value.

<div class="ref-item" id="std-MmapTableBuilder-add_u64"><a class="ref-name" href="#std-MmapTableBuilder-add_u64">std.MmapTableBuilder.add_u64</a></div>

```blood sig
pub fn std.MmapTableBuilder.add_u64(mut b: std.MmapTableBuilder, key: [u8; 32], value: u64)
```

Adds a 32-byte key mapped to an 8-byte little-endian `u64`.

<div class="ref-item" id="std-MmapTableBuilder-finish"><a class="ref-name" href="#std-MmapTableBuilder-finish">std.MmapTableBuilder.finish</a></div>

```blood sig
pub fn std.MmapTableBuilder.finish(b: std.MmapTableBuilder) -> std.bytes.Bytes fails { std.MmapTableError }
```

Emits the canonical immutable `MmapTable` bytes (header + fanout + sorted keys + offsets + values + 32-byte BLAKE3 footer).

<div class="ref-item" id="std-MmapTableBuilder-len"><a class="ref-name" href="#std-MmapTableBuilder-len">std.MmapTableBuilder.len</a></div>

```blood sig
pub fn std.MmapTableBuilder.len(b: std.MmapTableBuilder) -> u64
```

<div class="ref-item" id="std-MmapTableBuilder-new"><a class="ref-name" href="#std-MmapTableBuilder-new">std.MmapTableBuilder.new</a></div>

```blood sig
pub fn std.MmapTableBuilder.new() -> std.MmapTableBuilder
```

<div class="ref-item" id="std-ReadMap-advise"><a class="ref-name" href="#std-ReadMap-advise">std.ReadMap.advise</a></div>

```blood sig
pub fn std.ReadMap.advise(m: std.ReadMap, advice: std.MmapAdvice) fails { std.os.Errno }
```

Advises the kernel how `m`'s mapped pages will be accessed (`madvise(2)` on Linux and macOS).

<div class="ref-item" id="std-ReadMap-byte"><a class="ref-name" href="#std-ReadMap-byte">std.ReadMap.byte</a></div>

```blood sig
pub fn std.ReadMap.byte(m: std.ReadMap, at: u64) -> Option<u8>
```

<div class="ref-item" id="std-ReadMap-close"><a class="ref-name" href="#std-ReadMap-close">std.ReadMap.close</a></div>

```blood sig
pub fn std.ReadMap.close(move m: std.ReadMap) fails { std.os.Errno }
```

<div class="ref-item" id="std-ReadMap-empty"><a class="ref-name" href="#std-ReadMap-empty">std.ReadMap.empty</a></div>

```blood sig
pub fn std.ReadMap.empty() -> std.ReadMap
```

<div class="ref-item" id="std-ReadMap-from_bytes"><a class="ref-name" href="#std-ReadMap-from_bytes">std.ReadMap.from_bytes</a></div>

```blood sig
pub fn std.ReadMap.from_bytes(move mem: std.bytes.Bytes) -> std.ReadMap
```

Wraps an owned `Bytes` buffer as an in-memory `ReadMap` (used by virtual `std.sys.Fs` layers).

<div class="ref-item" id="std-ReadMap-from_vec"><a class="ref-name" href="#std-ReadMap-from_vec">std.ReadMap.from_vec</a></div>

```blood sig
pub fn std.ReadMap.from_vec(bytes: Vec<u8>) -> std.ReadMap
```

Copies `bytes` into an owned in-memory `ReadMap` (used by virtual `std.sys.Fs` layers).

<div class="ref-item" id="std-ReadMap-len"><a class="ref-name" href="#std-ReadMap-len">std.ReadMap.len</a></div>

```blood sig
pub fn std.ReadMap.len(m: std.ReadMap) -> u64
```

<div class="ref-item" id="std-ReadMap-read_into"><a class="ref-name" href="#std-ReadMap-read_into">std.ReadMap.read_into</a></div>

```blood sig
pub fn std.ReadMap.read_into(m: std.ReadMap, off: u64, mut buf: [u8]) -> bool
```

<div class="ref-item" id="std-ReadMap-read_le"><a class="ref-name" href="#std-ReadMap-read_le">std.ReadMap.read_le</a></div>

```blood sig
pub fn std.ReadMap.read_le(m: std.ReadMap, off: u64, width: u64) -> u64
```

<div class="ref-item" id="std-ReadMap-read_slice"><a class="ref-name" href="#std-ReadMap-read_slice">std.ReadMap.read_slice</a></div>

```blood sig
pub fn std.ReadMap.read_slice(m: std.ReadMap, off: u64, len: u64, mut buf: [u8]) -> u64
```

<div class="ref-item" id="std-ReadMap-view_of"><a class="ref-name" href="#std-ReadMap-view_of">std.ReadMap.view_of</a></div>

```blood sig
pub fn std.ReadMap.view_of(m: std.ReadMap) -> [u8]
```

<div class="ref-item" id="std-rt-read_map_into_view"><a class="ref-name" href="#std-rt-read_map_into_view">std.rt.read_map_into_view</a></div>

```blood sig
pub fn std.rt.read_map_into_view(move m: std.ReadMap) -> std.rt.ReadView
```

Internal bridge (`std.rt.*`, excluded from public `std.sig`) converting an OS-mapped linear `std.ReadMap` into a generation-checked `std.rt.ReadView` for `compiler/store` and `compiler/ingest`.

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for std.MmapAdvice</code> <code>std.Eq for std.MmapTableError</code> <code>std.Eq for std.MmapTableHeader</code> <code>std.Eq for std.MmapTableValue</code> <code>std.Show for std.MmapAdvice</code> <code>std.Show for std.MmapTableError</code> <code>std.Show for std.MmapTableHeader</code> <code>std.Show for std.MmapTableValue</code></p>

