---
title: std/copy
description: The Copy, Clone and related marker traits.
---

`std/copy` has 7 public items in blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

| File | Items |
|---|---|
| [std/copy.blood](#std-copy-blood) | 7 |

## std/copy.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/std/copy.blood)

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-Unsafe"><a class="ref-name" href="#std-Unsafe">std.Unsafe</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/copy.blood#L39" target="_blank" rel="noopener" aria-label="std.Unsafe on GitHub">source ↗</a></div>

```blood sig
pub service std.Unsafe
```

The ambient capability unchecked work needs: pointer arithmetic, transmute, uninitialized
memory. A package that holds it `provide`s it; `main` is never granted it.

<p class="ref-kind">Traits</p>

<div class="ref-item" id="std-Clone"><a class="ref-name" href="#std-Clone">std.Clone</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/copy.blood#L19" target="_blank" rel="noopener" aria-label="std.Clone on GitHub">source ↗</a></div>

```blood sig
pub trait std.Clone
```

A value of `T: std.Clone` can be duplicated with `.clone()`:
free for a bitwise value, and for a heap owner (`str`, `buf`, `Vec`, `Map`, `Set`) an O(N)
allocation the caller sees. Every `std.Copy` type is a `std.Clone` (including `view` and `[T]`
whose element type contains no closure, copying the reference or slice header without requiring
`std.Clone` on the referent). A `linear` type, an `@interior_mut` type, a `mut` reference, a
closure, and an unbounded type parameter are not, judged by the type's parts (never by
`@derive` or an explicit `impl`).

<div class="ref-item" id="std-Copy"><a class="ref-name" href="#std-Copy">std.Copy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/copy.blood#L10" target="_blank" rel="noopener" aria-label="std.Copy on GitHub">source ↗</a></div>

```blood sig
pub trait std.Copy
```

<div class="ref-item" id="std-Discard"><a class="ref-name" href="#std-Discard">std.Discard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/copy.blood#L26" target="_blank" rel="noopener" aria-label="std.Discard on GitHub">source ↗</a></div>

```blood sig
pub trait std.Discard
```

A scope may drop a value of `T: std.Discard`: every type but a `linear` one and whatever holds
one. On `fn`, `trait` and `impl` headers, unmarked `<T>` carries the bound implicitly and
`<T: ?Discard>` relaxes it so the body must consume each `T`. On `struct`, `enum` and `type`
headers, unmarked `<T>` imposes no `Discard` bound unless written explicitly (`T: Discard`).
A type meets it by its parts, never by an impl; this trait has no methods.

<div class="ref-item" id="std-Portable"><a class="ref-name" href="#std-Portable">std.Portable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/copy.blood#L42" target="_blank" rel="noopener" aria-label="std.Portable on GitHub">source ↗</a></div>

```blood sig
pub trait std.Portable
```

Structurally derived thread-crossing bounds, checked by access at each call.

<div class="ref-item" id="std-Shareable"><a class="ref-name" href="#std-Shareable">std.Shareable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/copy.blood#L43" target="_blank" rel="noopener" aria-label="std.Shareable on GitHub">source ↗</a></div>

```blood sig
pub trait std.Shareable
```

<div class="ref-item" id="std-Storable"><a class="ref-name" href="#std-Storable">std.Storable</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/copy.blood#L35" target="_blank" rel="noopener" aria-label="std.Storable on GitHub">source ↗</a></div>

```blood sig
pub trait std.Storable
```

A value of `T: std.Storable` owns everything it reaches, so it may be stored where the frame
that built it cannot follow (a box, a process-wide cell): no `view`, slice, closure, bare `fn`
or unbounded type parameter meets it. A `linear` handle owns what it reaches, so it meets this
bound too; a scope drops such a value only when `Discard` says so, which is why a box verb
spells `<T: std.Storable + ?Discard>`. A `fn` is refused because its code pointer belongs to
the image that built it, and a reload may unload that image. A type meets it by its parts,
never by an impl; this trait has no methods.

