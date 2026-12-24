---
title: std/soa
description: Struct-of-arrays storage, with @derive(std.SoA). 2 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map` and `blood show` from blood 0.0.22. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/soa.blood](#std-soa-blood) | 2 |

## std/soa.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="std-SoA"><a class="ref-name" href="#std-SoA">std.SoA</a></div>

```blood sig
pub trait std.SoA
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-derive_soa"><a class="ref-name" href="#std-derive_soa">std.derive_soa</a></div>

```blood sig
pub fn std.derive_soa(s: std.meta.Schema) -> std.meta.DerivePlan
```

Deriver entry point for `@derive(std.SoA)`.

