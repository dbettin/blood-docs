---
title: std/copy
description: The Copy, Clone and related marker traits. 7 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/copy.blood](#std-copy-blood) | 7 |

## std/copy.blood

<p class="ref-kind">Services</p>

<div class="ref-item" id="std-Unsafe"><a class="ref-name" href="#std-Unsafe">std.Unsafe</a></div>

```blood sig
pub service std.Unsafe
```

The ambient capability unchecked work needs: pointer arithmetic, transmute, uninitialized memory.

<p class="ref-kind">Traits</p>

<div class="ref-item" id="std-Clone"><a class="ref-name" href="#std-Clone">std.Clone</a></div>

```blood sig
pub trait std.Clone
```

A value of `T: std.Clone` can be duplicated with `.clone()`: free for a bitwise value, and for a heap owner (`str`, `buf`, `Vec`, `Map`, `Set`) an O(N) allocation the caller sees.

<div class="ref-item" id="std-Copy"><a class="ref-name" href="#std-Copy">std.Copy</a></div>

```blood sig
pub trait std.Copy
```

<div class="ref-item" id="std-Discard"><a class="ref-name" href="#std-Discard">std.Discard</a></div>

```blood sig
pub trait std.Discard
```

A scope may drop a value of `T: std.Discard`: every type but a `linear` one and whatever holds one.

<div class="ref-item" id="std-Portable"><a class="ref-name" href="#std-Portable">std.Portable</a></div>

```blood sig
pub trait std.Portable
```

Structurally derived thread-crossing bounds, checked by access at each call.

<div class="ref-item" id="std-Shareable"><a class="ref-name" href="#std-Shareable">std.Shareable</a></div>

```blood sig
pub trait std.Shareable
```

<div class="ref-item" id="std-Storable"><a class="ref-name" href="#std-Storable">std.Storable</a></div>

```blood sig
pub trait std.Storable
```

A value of `T: std.Storable` owns everything it reaches, so it may be stored where the frame that built it cannot follow (a box, a process-wide cell): no `view`, slice, closure, bare `fn` or unbounded type parameter meets it.

