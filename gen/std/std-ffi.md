---
title: std/ffi
description: C strings, raw pointers and sizes for calling C.
---

`std/ffi` has 67 public items in blood 0.0.28. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-ffi-CFn"><a class="ref-name" href="#std-ffi-CFn">std.ffi.CFn</a><a class="ref-of" href="#of-std-ffi-CFn">4 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/cfn.blood#L23" target="_blank" rel="noopener" title="std.ffi.CFn on GitHub">std/ffi/cfn.blood ↗</a></div>

```blood sig
pub struct std.ffi.CFn<F>
```

<div class="ref-members" id="of-std-ffi-CFn">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-ffi-CFn-from_raw" data-of="std.ffi.CFn"><a class="ref-name" href="#std-ffi-CFn-from_raw">std.ffi.CFn.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/cfn.blood#L39" target="_blank" rel="noopener" title="std.ffi.CFn.from_raw on GitHub">std/ffi/cfn.blood ↗</a></div>

```blood sig
pub fn std.ffi.CFn.from_raw<F>(addr: u64) -> CFn<F> needs { std.Unsafe }
```

The C function at `addr`, for a `dlsym` answer or a slot read out of a C vtable. Nothing
checks that `addr` is code, or code of signature `F`: calling a wrong one is C's undefined
behaviour, which is what `std.Unsafe` buys.

<div class="ref-item" id="std-ffi-CFn-is_null" data-of="std.ffi.CFn"><a class="ref-name" href="#std-ffi-CFn-is_null">std.ffi.CFn.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/cfn.blood#L29" target="_blank" rel="noopener" title="std.ffi.CFn.is_null on GitHub">std/ffi/cfn.blood ↗</a></div>

```blood sig
pub fn std.ffi.CFn.is_null<F>(c: CFn<F>) -> bool
```

Whether this is the `NULL` a C table stores in an empty slot.

<div class="ref-item" id="std-ffi-CFn-null" data-of="std.ffi.CFn"><a class="ref-name" href="#std-ffi-CFn-null">std.ffi.CFn.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/cfn.blood#L34" target="_blank" rel="noopener" title="std.ffi.CFn.null on GitHub">std/ffi/cfn.blood ↗</a></div>

```blood sig
pub fn std.ffi.CFn.null<F>() -> CFn<F>
```

The null pointer, for a nullable `@repr(C)` record field or a table built whole (Blood's
tagged `Option` cannot cross inside a C record; reserve `Option<CFn<F>>` for a standalone
nullable function pointer across the C ABI). Calling one traps in C, never in Blood.

<div class="ref-item" id="std-ffi-CFn-raw" data-of="std.ffi.CFn"><a class="ref-name" href="#std-ffi-CFn-raw">std.ffi.CFn.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/cfn.blood#L26" target="_blank" rel="noopener" title="std.ffi.CFn.raw on GitHub">std/ffi/cfn.blood ↗</a></div>

```blood sig
pub fn std.ffi.CFn.raw<F>(c: CFn<F>) -> u64
```

The address this holds: C compares it with `NULL`; Blood never mints another `CFn` from it.

</div>

<div class="ref-item" id="std-ffi-CLong"><a class="ref-name" href="#std-ffi-CLong">std.ffi.CLong</a><a class="ref-of" href="#of-std-ffi-CLong">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L16" target="_blank" rel="noopener" title="std.ffi.CLong on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub struct std.ffi.CLong
```

C long (signed).

<div class="ref-members" id="of-std-ffi-CLong">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-ffi-CLong-from_i64" data-of="std.ffi.CLong"><a class="ref-name" href="#std-ffi-CLong-from_i64">std.ffi.CLong.from_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L18" target="_blank" rel="noopener" title="std.ffi.CLong.from_i64 on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub fn std.ffi.CLong.from_i64(v: i64) -> CLong
```

<div class="ref-item" id="std-ffi-CLong-to_i64" data-of="std.ffi.CLong"><a class="ref-name" href="#std-ffi-CLong-to_i64">std.ffi.CLong.to_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L19" target="_blank" rel="noopener" title="std.ffi.CLong.to_i64 on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub fn std.ffi.CLong.to_i64(c: CLong) -> i64
```

</div>

<div class="ref-item" id="std-ffi-CNfds"><a class="ref-name" href="#std-ffi-CNfds">std.ffi.CNfds</a><a class="ref-of" href="#of-std-ffi-CNfds">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L52" target="_blank" rel="noopener" title="std.ffi.CNfds on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub struct std.ffi.CNfds
```

C nfds_t: unsigned descriptor count for `poll(2)` (8 bytes on Linux, 4 on Darwin/Windows).

<div class="ref-members" id="of-std-ffi-CNfds">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-ffi-CNfds-from_u64" data-of="std.ffi.CNfds"><a class="ref-name" href="#std-ffi-CNfds-from_u64">std.ffi.CNfds.from_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L54" target="_blank" rel="noopener" title="std.ffi.CNfds.from_u64 on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub fn std.ffi.CNfds.from_u64(v: u64) -> CNfds
```

<div class="ref-item" id="std-ffi-CNfds-to_u64" data-of="std.ffi.CNfds"><a class="ref-name" href="#std-ffi-CNfds-to_u64">std.ffi.CNfds.to_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L55" target="_blank" rel="noopener" title="std.ffi.CNfds.to_u64 on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub fn std.ffi.CNfds.to_u64(c: CNfds) -> u64
```

</div>

<div class="ref-item" id="std-ffi-COff"><a class="ref-name" href="#std-ffi-COff">std.ffi.COff</a><a class="ref-of" href="#of-std-ffi-COff">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L61" target="_blank" rel="noopener" title="std.ffi.COff on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub struct std.ffi.COff
```

C off_t: signed file offset.

<div class="ref-members" id="of-std-ffi-COff">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-ffi-COff-from_i64" data-of="std.ffi.COff"><a class="ref-name" href="#std-ffi-COff-from_i64">std.ffi.COff.from_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L63" target="_blank" rel="noopener" title="std.ffi.COff.from_i64 on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub fn std.ffi.COff.from_i64(v: i64) -> COff
```

<div class="ref-item" id="std-ffi-COff-to_i64" data-of="std.ffi.COff"><a class="ref-name" href="#std-ffi-COff-to_i64">std.ffi.COff.to_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L64" target="_blank" rel="noopener" title="std.ffi.COff.to_i64 on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub fn std.ffi.COff.to_i64(c: COff) -> i64
```

</div>

<div class="ref-item" id="std-ffi-CSize"><a class="ref-name" href="#std-ffi-CSize">std.ffi.CSize</a><a class="ref-of" href="#of-std-ffi-CSize">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L34" target="_blank" rel="noopener" title="std.ffi.CSize on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub struct std.ffi.CSize
```

C size_t: the unsigned pointer-width word.

<div class="ref-members" id="of-std-ffi-CSize">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-ffi-CSize-from_u64" data-of="std.ffi.CSize"><a class="ref-name" href="#std-ffi-CSize-from_u64">std.ffi.CSize.from_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L36" target="_blank" rel="noopener" title="std.ffi.CSize.from_u64 on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub fn std.ffi.CSize.from_u64(v: u64) -> CSize
```

<div class="ref-item" id="std-ffi-CSize-to_u64" data-of="std.ffi.CSize"><a class="ref-name" href="#std-ffi-CSize-to_u64">std.ffi.CSize.to_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L37" target="_blank" rel="noopener" title="std.ffi.CSize.to_u64 on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub fn std.ffi.CSize.to_u64(c: CSize) -> u64
```

</div>

<div class="ref-item" id="std-ffi-CSsize"><a class="ref-name" href="#std-ffi-CSsize">std.ffi.CSsize</a><a class="ref-of" href="#of-std-ffi-CSsize">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L43" target="_blank" rel="noopener" title="std.ffi.CSsize on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub struct std.ffi.CSsize
```

C ssize_t: the signed pointer-width word.

<div class="ref-members" id="of-std-ffi-CSsize">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-ffi-CSsize-from_i64" data-of="std.ffi.CSsize"><a class="ref-name" href="#std-ffi-CSsize-from_i64">std.ffi.CSsize.from_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L45" target="_blank" rel="noopener" title="std.ffi.CSsize.from_i64 on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub fn std.ffi.CSsize.from_i64(v: i64) -> CSsize
```

<div class="ref-item" id="std-ffi-CSsize-to_i64" data-of="std.ffi.CSsize"><a class="ref-name" href="#std-ffi-CSsize-to_i64">std.ffi.CSsize.to_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L46" target="_blank" rel="noopener" title="std.ffi.CSsize.to_i64 on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub fn std.ffi.CSsize.to_i64(c: CSsize) -> i64
```

</div>

<div class="ref-item" id="std-ffi-Ctx"><a class="ref-name" href="#std-ffi-Ctx">std.ffi.Ctx</a><a class="ref-of" href="#of-std-ffi-Ctx">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ctx.blood#L5" target="_blank" rel="noopener" title="std.ffi.Ctx on GitHub">std/ffi/ctx.blood ↗</a></div>

```blood sig
pub struct std.ffi.Ctx
```

<div class="ref-members" id="of-std-ffi-Ctx">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-ffi-Ctx-as_ptr" data-of="std.ffi.Ctx"><a class="ref-name" href="#std-ffi-Ctx-as_ptr">std.ffi.Ctx.as_ptr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ctx.blood#L7" target="_blank" rel="noopener" title="std.ffi.Ctx.as_ptr on GitHub">std/ffi/ctx.blood ↗</a></div>

```blood sig
pub fn std.ffi.Ctx.as_ptr(c: Ctx) -> u64
```

<div class="ref-item" id="std-ffi-Ctx-null" data-of="std.ffi.Ctx"><a class="ref-name" href="#std-ffi-Ctx-null">std.ffi.Ctx.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ctx.blood#L6" target="_blank" rel="noopener" title="std.ffi.Ctx.null on GitHub">std/ffi/ctx.blood ↗</a></div>

```blood sig
pub fn std.ffi.Ctx.null() -> Ctx
```

</div>

<div class="ref-item" id="std-ffi-CULong"><a class="ref-name" href="#std-ffi-CULong">std.ffi.CULong</a><a class="ref-of" href="#of-std-ffi-CULong">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L25" target="_blank" rel="noopener" title="std.ffi.CULong on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub struct std.ffi.CULong
```

C unsigned long: the same word, read unsigned.

<div class="ref-members" id="of-std-ffi-CULong">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-ffi-CULong-from_u64" data-of="std.ffi.CULong"><a class="ref-name" href="#std-ffi-CULong-from_u64">std.ffi.CULong.from_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L27" target="_blank" rel="noopener" title="std.ffi.CULong.from_u64 on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub fn std.ffi.CULong.from_u64(v: u64) -> CULong
```

<div class="ref-item" id="std-ffi-CULong-to_u64" data-of="std.ffi.CULong"><a class="ref-name" href="#std-ffi-CULong-to_u64">std.ffi.CULong.to_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood#L28" target="_blank" rel="noopener" title="std.ffi.CULong.to_u64 on GitHub">std/ffi/types.blood ↗</a></div>

```blood sig
pub fn std.ffi.CULong.to_u64(c: CULong) -> u64
```

</div>

<div class="ref-item" id="std-ffi-MutPtr"><a class="ref-name" href="#std-ffi-MutPtr">std.ffi.MutPtr</a><a class="ref-of" href="#of-std-ffi-MutPtr">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L30" target="_blank" rel="noopener" title="std.ffi.MutPtr on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub struct std.ffi.MutPtr<T>
```

<div class="ref-members" id="of-std-ffi-MutPtr">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-ffi-MutPtr-add" data-of="std.ffi.MutPtr"><a class="ref-name" href="#std-ffi-MutPtr-add">std.ffi.MutPtr.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L73" target="_blank" rel="noopener" title="std.ffi.MutPtr.add on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.MutPtr.add<T>(p: MutPtr<T>, n: u64) -> MutPtr<T> needs { std.Unsafe }
```

<div class="ref-item" id="std-ffi-MutPtr-byte_add" data-of="std.ffi.MutPtr"><a class="ref-name" href="#std-ffi-MutPtr-byte_add">std.ffi.MutPtr.byte_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L79" target="_blank" rel="noopener" title="std.ffi.MutPtr.byte_add on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.MutPtr.byte_add<T>(p: MutPtr<T>, n: u64) -> MutPtr<T> needs { std.Unsafe }
```

<div class="ref-item" id="std-ffi-MutPtr-from_raw" data-of="std.ffi.MutPtr"><a class="ref-name" href="#std-ffi-MutPtr-from_raw">std.ffi.MutPtr.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L51" target="_blank" rel="noopener" title="std.ffi.MutPtr.from_raw on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.MutPtr.from_raw<T>(addr: u64) -> MutPtr<T> needs { std.Unsafe }
```

<div class="ref-item" id="std-ffi-MutPtr-is_null" data-of="std.ffi.MutPtr"><a class="ref-name" href="#std-ffi-MutPtr-is_null">std.ffi.MutPtr.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L38" target="_blank" rel="noopener" title="std.ffi.MutPtr.is_null on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.MutPtr.is_null<T>(p: MutPtr<T>) -> bool
```

<div class="ref-item" id="std-ffi-MutPtr-null" data-of="std.ffi.MutPtr"><a class="ref-name" href="#std-ffi-MutPtr-null">std.ffi.MutPtr.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L34" target="_blank" rel="noopener" title="std.ffi.MutPtr.null on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.MutPtr.null<T>() -> MutPtr<T>
```

<div class="ref-item" id="std-ffi-MutPtr-raw" data-of="std.ffi.MutPtr"><a class="ref-name" href="#std-ffi-MutPtr-raw">std.ffi.MutPtr.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L42" target="_blank" rel="noopener" title="std.ffi.MutPtr.raw on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.MutPtr.raw<T>(p: MutPtr<T>) -> u64
```

<div class="ref-item" id="std-ffi-MutPtr-read" data-of="std.ffi.MutPtr"><a class="ref-name" href="#std-ffi-MutPtr-read">std.ffi.MutPtr.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L59" target="_blank" rel="noopener" title="std.ffi.MutPtr.read on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.MutPtr.read<T: std.Copy>(p: MutPtr<T>) -> T needs { std.Unsafe }
```

<div class="ref-item" id="std-ffi-MutPtr-read_at" data-of="std.ffi.MutPtr"><a class="ref-name" href="#std-ffi-MutPtr-read_at">std.ffi.MutPtr.read_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L83" target="_blank" rel="noopener" title="std.ffi.MutPtr.read_at on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.MutPtr.read_at<T: std.Copy>(p: MutPtr<T>, i: u64) -> T needs { std.Unsafe }
```

<div class="ref-item" id="std-ffi-MutPtr-write" data-of="std.ffi.MutPtr"><a class="ref-name" href="#std-ffi-MutPtr-write">std.ffi.MutPtr.write</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L65" target="_blank" rel="noopener" title="std.ffi.MutPtr.write on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.MutPtr.write<T: std.Copy>(p: MutPtr<T>, move value: T) needs { std.Unsafe }
```

Stores `value` at this address, as C's `*p = value`.

<div class="ref-item" id="std-ffi-MutPtr-write_at" data-of="std.ffi.MutPtr"><a class="ref-name" href="#std-ffi-MutPtr-write_at">std.ffi.MutPtr.write_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L84" target="_blank" rel="noopener" title="std.ffi.MutPtr.write_at on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.MutPtr.write_at<T: std.Copy>(p: MutPtr<T>, i: u64, move value: T) needs { std.Unsafe }
```

</div>

<div class="ref-item" id="std-ffi-Ptr"><a class="ref-name" href="#std-ffi-Ptr">std.ffi.Ptr</a><a class="ref-of" href="#of-std-ffi-Ptr">9 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L26" target="_blank" rel="noopener" title="std.ffi.Ptr on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub struct std.ffi.Ptr<T>
```

<div class="ref-members" id="of-std-ffi-Ptr">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-ffi-Ptr-add" data-of="std.ffi.Ptr"><a class="ref-name" href="#std-ffi-Ptr-add">std.ffi.Ptr.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L72" target="_blank" rel="noopener" title="std.ffi.Ptr.add on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.Ptr.add<T>(p: Ptr<T>, n: u64) -> Ptr<T> needs { std.Unsafe }
```

The pointer `n` elements on, as C's `p + n`: the step is `size_of<T>()` bytes, so a C
array is walked in its own stride. Stepping a null pointer traps.

<div class="ref-item" id="std-ffi-Ptr-as_const" data-of="std.ffi.Ptr"><a class="ref-name" href="#std-ffi-Ptr-as_const">std.ffi.Ptr.as_const</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L46" target="_blank" rel="noopener" title="std.ffi.Ptr.as_const on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.Ptr.as_const<T>(p: MutPtr<T>) -> Ptr<T>
```

The read-only view of the same address, as one of `Ptr`'s own definitions: only the type a
`priv` word belongs to builds it, so this is a companion of the type it returns.

<div class="ref-item" id="std-ffi-Ptr-byte_add" data-of="std.ffi.Ptr"><a class="ref-name" href="#std-ffi-Ptr-byte_add">std.ffi.Ptr.byte_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L78" target="_blank" rel="noopener" title="std.ffi.Ptr.byte_add on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.Ptr.byte_add<T>(p: Ptr<T>, n: u64) -> Ptr<T> needs { std.Unsafe }
```

The pointer `n` bytes on, regardless of `size_of<T>()`, so byte offsets stay exact on
zero-sized types such as `[u8; 0]` (and opaque `()` once unit is zero-sized). Stepping a null
pointer or wrapping the address space traps.

<div class="ref-item" id="std-ffi-Ptr-from_raw" data-of="std.ffi.Ptr"><a class="ref-name" href="#std-ffi-Ptr-from_raw">std.ffi.Ptr.from_raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L50" target="_blank" rel="noopener" title="std.ffi.Ptr.from_raw on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.Ptr.from_raw<T>(addr: u64) -> Ptr<T> needs { std.Unsafe }
```

The pointer at `addr`, for an address C hands over as an integer (a `dlsym` answer, a
`wl_argument` word, a COM vtable slot). Nothing checks it points at a `T`.

<div class="ref-item" id="std-ffi-Ptr-is_null" data-of="std.ffi.Ptr"><a class="ref-name" href="#std-ffi-Ptr-is_null">std.ffi.Ptr.is_null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L37" target="_blank" rel="noopener" title="std.ffi.Ptr.is_null on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.Ptr.is_null<T>(p: Ptr<T>) -> bool
```

Whether this is the `NULL` C stores, which `Option<Ptr<T>>`'s `None` is too.

<div class="ref-item" id="std-ffi-Ptr-null" data-of="std.ffi.Ptr"><a class="ref-name" href="#std-ffi-Ptr-null">std.ffi.Ptr.null</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L33" target="_blank" rel="noopener" title="std.ffi.Ptr.null on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.Ptr.null<T>() -> Ptr<T>
```

The null pointer, for a table or an out-parameter filled whole.

<div class="ref-item" id="std-ffi-Ptr-raw" data-of="std.ffi.Ptr"><a class="ref-name" href="#std-ffi-Ptr-raw">std.ffi.Ptr.raw</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L41" target="_blank" rel="noopener" title="std.ffi.Ptr.raw on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.Ptr.raw<T>(p: Ptr<T>) -> u64
```

The address this holds: C compares it with `NULL`, and Blood never mints another from it.

<div class="ref-item" id="std-ffi-Ptr-read" data-of="std.ffi.Ptr"><a class="ref-name" href="#std-ffi-Ptr-read">std.ffi.Ptr.read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L55" target="_blank" rel="noopener" title="std.ffi.Ptr.read on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.Ptr.read<T: std.Copy>(p: Ptr<T>) -> T needs { std.Unsafe }
```

The `T` C stored at this address. Reading `NULL` traps before the load instead of faulting
inside it; any other bad address is C's undefined behaviour, which is what `std.Unsafe` buys.

<div class="ref-item" id="std-ffi-Ptr-read_at" data-of="std.ffi.Ptr"><a class="ref-name" href="#std-ffi-Ptr-read_at">std.ffi.Ptr.read_at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood#L82" target="_blank" rel="noopener" title="std.ffi.Ptr.read_at on GitHub">std/ffi/ptr.blood ↗</a></div>

```blood sig
pub fn std.ffi.Ptr.read_at<T: std.Copy>(p: Ptr<T>, i: u64) -> T needs { std.Unsafe }
```

Element `i` of the C array starting here, as C's `p[i]`.

</div>

<div class="ref-item" id="std-ffi-StringPool"><a class="ref-name" href="#std-ffi-StringPool">std.ffi.StringPool</a><a class="ref-of" href="#of-std-ffi-StringPool">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/sink.blood#L20" target="_blank" rel="noopener" title="std.ffi.StringPool on GitHub">std/ffi/sink.blood ↗</a></div>

```blood sig
pub struct std.ffi.StringPool
```

Growable UTF-8 string pool for C out-sinks (`blood_strpool_t *`).

<div class="ref-members" id="of-std-ffi-StringPool">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-ffi-StringPool-capacity" data-of="std.ffi.StringPool"><a class="ref-name" href="#std-ffi-StringPool-capacity">std.ffi.StringPool.capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/sink.blood#L25" target="_blank" rel="noopener" title="std.ffi.StringPool.capacity on GitHub">std/ffi/sink.blood ↗</a></div>

```blood sig
pub fn std.ffi.StringPool.capacity(p: StringPool) -> u64
```

<div class="ref-item" id="std-ffi-StringPool-check_tail" data-of="std.ffi.StringPool"><a class="ref-name" href="#std-ffi-StringPool-check_tail">std.ffi.StringPool.check_tail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/sink.blood#L38" target="_blank" rel="noopener" title="std.ffi.StringPool.check_tail on GitHub">std/ffi/sink.blood ↗</a></div>

```blood sig
pub fn std.ffi.StringPool.check_tail(p: StringPool, old_len: u64) fails { std.Malformed }
```

Validates both any prefix `0..old_len` (which a `mut StringPool` C loan may have mutated in
place without growing `len`) and any appended tail `old_len..len`, failing `Malformed { at }`
at the exact invalid byte offset.

<div class="ref-item" id="std-ffi-StringPool-clear" data-of="std.ffi.StringPool"><a class="ref-name" href="#std-ffi-StringPool-clear">std.ffi.StringPool.clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/sink.blood#L26" target="_blank" rel="noopener" title="std.ffi.StringPool.clear on GitHub">std/ffi/sink.blood ↗</a></div>

```blood sig
pub fn std.ffi.StringPool.clear(mut p: StringPool)
```

<div class="ref-item" id="std-ffi-StringPool-get" data-of="std.ffi.StringPool"><a class="ref-name" href="#std-ffi-StringPool-get">std.ffi.StringPool.get</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/sink.blood#L67" target="_blank" rel="noopener" title="std.ffi.StringPool.get on GitHub">std/ffi/sink.blood ↗</a></div>

```blood sig
pub fn std.ffi.StringPool.get(p: StringPool, span: TextSpan) -> str
```

Bounds-, boundary-, and SIMD-UTF-8-validated read of `span` from a pool.
Because a `mut StringPool` loaned across C FFI can be mutated in `0..old_len` without growing
`len` (where `c_validate_strpools` only inspects `old_len..new_len`), `get` always verifies
`span` with zero-alloc SIMD `std.bytes.is_valid_utf8` before constructing `str`.

<div class="ref-item" id="std-ffi-StringPool-len" data-of="std.ffi.StringPool"><a class="ref-name" href="#std-ffi-StringPool-len">std.ffi.StringPool.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/sink.blood#L24" target="_blank" rel="noopener" title="std.ffi.StringPool.len on GitHub">std/ffi/sink.blood ↗</a></div>

```blood sig
pub fn std.ffi.StringPool.len(p: StringPool) -> u64
```

<div class="ref-item" id="std-ffi-StringPool-new" data-of="std.ffi.StringPool"><a class="ref-name" href="#std-ffi-StringPool-new">std.ffi.StringPool.new</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/sink.blood#L22" target="_blank" rel="noopener" title="std.ffi.StringPool.new on GitHub">std/ffi/sink.blood ↗</a></div>

```blood sig
pub fn std.ffi.StringPool.new() -> StringPool
```

<div class="ref-item" id="std-ffi-StringPool-push" data-of="std.ffi.StringPool"><a class="ref-name" href="#std-ffi-StringPool-push">std.ffi.StringPool.push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/sink.blood#L29" target="_blank" rel="noopener" title="std.ffi.StringPool.push on GitHub">std/ffi/sink.blood ↗</a></div>

```blood sig
pub fn std.ffi.StringPool.push(mut p: StringPool, s: str) -> TextSpan
```

<div class="ref-item" id="std-ffi-StringPool-validate_tail" data-of="std.ffi.StringPool"><a class="ref-name" href="#std-ffi-StringPool-validate_tail">std.ffi.StringPool.validate_tail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/sink.blood#L53" target="_blank" rel="noopener" title="std.ffi.StringPool.validate_tail on GitHub">std/ffi/sink.blood ↗</a></div>

```blood sig
pub fn std.ffi.StringPool.validate_tail(p: StringPool, old_len: u64)
```

Validates the pool including `0..old_len` and `old_len..len`, trapping `utf8_boundary` on bad
UTF-8 or a mid-codepoint `old_len`.

<div class="ref-item" id="std-ffi-StringPool-view_of" data-of="std.ffi.StringPool"><a class="ref-name" href="#std-ffi-StringPool-view_of">std.ffi.StringPool.view_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/sink.blood#L27" target="_blank" rel="noopener" title="std.ffi.StringPool.view_of on GitHub">std/ffi/sink.blood ↗</a></div>

```blood sig
pub fn std.ffi.StringPool.view_of(p: StringPool) -> [u8]
```

<div class="ref-item" id="std-ffi-StringPool-with_capacity" data-of="std.ffi.StringPool"><a class="ref-name" href="#std-ffi-StringPool-with_capacity">std.ffi.StringPool.with_capacity</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/sink.blood#L23" target="_blank" rel="noopener" title="std.ffi.StringPool.with_capacity on GitHub">std/ffi/sink.blood ↗</a></div>

```blood sig
pub fn std.ffi.StringPool.with_capacity(cap: u64) -> StringPool
```

</div>

<div class="ref-item" id="std-ffi-TextSpan"><a class="ref-name" href="#std-ffi-TextSpan">std.ffi.TextSpan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/sink.blood#L7" target="_blank" rel="noopener" title="std.ffi.TextSpan on GitHub">std/ffi/sink.blood ↗</a></div>

```blood sig
pub struct std.ffi.TextSpan { off: u32, len: u32 }
```

Stable offset/length range inside a `StringPool` (`blood_span_t`).


## Enums

<div class="ref-item" id="std-ffi-CStr"><a class="ref-name" href="#std-ffi-CStr">std.ffi.CStr</a><a class="ref-of" href="#of-std-ffi-CStr">5 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/cstr.blood#L10" target="_blank" rel="noopener" title="std.ffi.CStr on GitHub">std/ffi/cstr.blood ↗</a></div>

```blood sig
pub enum std.ffi.CStr { Raw { addr: u64 } }
```

Non-null NUL-terminated `const char *`; crosses `extern service` and `@export` as `ptr`.

<div class="ref-members" id="of-std-ffi-CStr">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-ffi-CStr-as_ptr" data-of="std.ffi.CStr"><a class="ref-name" href="#std-ffi-CStr-as_ptr">std.ffi.CStr.as_ptr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/cstr.blood#L13" target="_blank" rel="noopener" title="std.ffi.CStr.as_ptr on GitHub">std/ffi/cstr.blood ↗</a></div>

```blood sig
pub fn std.ffi.CStr.as_ptr(c: CStr) -> u64
```

Raw `const char *` address; traps `use_after_free` if `c` is null or its `Arena` frame rewound.

<div class="ref-item" id="std-ffi-CStr-from_bytes" data-of="std.ffi.CStr"><a class="ref-name" href="#std-ffi-CStr-from_bytes">std.ffi.CStr.from_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/cstr.blood#L36" target="_blank" rel="noopener" title="std.ffi.CStr.from_bytes on GitHub">std/ffi/cstr.blood ↗</a></div>

```blood sig
pub fn std.ffi.CStr.from_bytes(bytes: [u8]) -> CStr needs { std.mem.Arena } fails { std.Malformed }
```

Copies `bytes` and a trailing NUL into the current arena. Rejects any interior NUL.

<div class="ref-item" id="std-ffi-CStr-from_str" data-of="std.ffi.CStr"><a class="ref-name" href="#std-ffi-CStr-from_str">std.ffi.CStr.from_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/cstr.blood#L28" target="_blank" rel="noopener" title="std.ffi.CStr.from_str on GitHub">std/ffi/cstr.blood ↗</a></div>

```blood sig
pub fn std.ffi.CStr.from_str(s: str) -> CStr needs { std.mem.Arena } fails { std.Malformed }
```

Copies `s` and a trailing NUL into the current arena. Rejects any interior NUL.

<div class="ref-item" id="std-ffi-CStr-len" data-of="std.ffi.CStr"><a class="ref-name" href="#std-ffi-CStr-len">std.ffi.CStr.len</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/cstr.blood#L18" target="_blank" rel="noopener" title="std.ffi.CStr.len on GitHub">std/ffi/cstr.blood ↗</a></div>

```blood sig
pub fn std.ffi.CStr.len(c: CStr) -> u64
```

Byte length excluding the trailing NUL; traps `use_after_free` if `c` is null or its `Arena` frame rewound.

<div class="ref-item" id="std-ffi-CStr-to_str" data-of="std.ffi.CStr"><a class="ref-name" href="#std-ffi-CStr-to_str">std.ffi.CStr.to_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/cstr.blood#L23" target="_blank" rel="noopener" title="std.ffi.CStr.to_str on GitHub">std/ffi/cstr.blood ↗</a></div>

```blood sig
pub fn std.ffi.CStr.to_str(c: CStr) -> str fails { std.Malformed }
```

Copies `c` into an owned UTF-8 `str`; traps `use_after_free` if `c` is null or its `Arena` frame rewound.

</div>


## Functions

<div class="ref-item" id="std-ffi-cstr_static"><a class="ref-name" href="#std-ffi-cstr_static">std.ffi.cstr_static</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/cstr.blood#L44" target="_blank" rel="noopener" title="std.ffi.cstr_static on GitHub">std/ffi/cstr.blood ↗</a></div>

```blood sig
pub fn std.ffi.cstr_static(s: str) -> CStr
```

Compiler entry for `c"..."` static `CStr` literals: wraps a static NUL-terminated `.rodata` string
literal with zero heap or `Arena` allocation. Direct calls with non-literal arguments are refused by `check`.


## Constants

<div class="ref-item" id="std-ffi-CSTR_STACK_MAX"><a class="ref-name" href="#std-ffi-CSTR_STACK_MAX">std.ffi.CSTR_STACK_MAX</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/cstr.blood#L6" target="_blank" rel="noopener" title="std.ffi.CSTR_STACK_MAX on GitHub">std/ffi/cstr.blood ↗</a></div>

```blood sig
pub const std.ffi.CSTR_STACK_MAX: u64
```


## Trait implementations

<p class="ref-impls"><code id="std-ffi-Eq_for_TextSpan">std.Eq for std.ffi.TextSpan</code> <code id="std-ffi-Show_for_TextSpan">std.Show for std.ffi.TextSpan</code></p>


## Files

| File | Items |
|---|---|
| [std/ffi/cfn.blood](https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/cfn.blood) | 5 |
| [std/ffi/cstr.blood](https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/cstr.blood) | 8 |
| [std/ffi/ctx.blood](https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ctx.blood) | 3 |
| [std/ffi/ptr.blood](https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/ptr.blood) | 21 |
| [std/ffi/sink.blood](https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/sink.blood) | 12 |
| [std/ffi/types.blood](https://github.com/anomalyco/blood/blob/v0.0.28/std/ffi/types.blood) | 18 |
