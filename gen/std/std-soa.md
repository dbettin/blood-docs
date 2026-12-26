---
title: std/soa
description: Struct-of-arrays storage, with @derive(std.SoA).
---

`std/soa` has 2 public items in blood 0.0.24. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

| File | Items |
|---|---|
| [std/soa.blood](#std-soa-blood) | 2 |

## std/soa.blood

[View this file on GitHub](https://github.com/anomalyco/blood/blob/v0.0.24/std/soa.blood)

<p class="ref-kind">Traits</p>

<div class="ref-item" id="std-SoA"><a class="ref-name" href="#std-SoA">std.SoA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/soa.blood#L78" target="_blank" rel="noopener" aria-label="std.SoA on GitHub">source ↗</a></div>

```blood sig
pub trait std.SoA
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-derive_soa"><a class="ref-name" href="#std-derive_soa">std.derive_soa</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.24/std/soa.blood#L975" target="_blank" rel="noopener" aria-label="std.derive_soa on GitHub">source ↗</a></div>

```blood sig
pub fn std.derive_soa(s: std.meta.Schema) -> std.meta.DerivePlan
```

Deriver entry point for `@derive(std.SoA)`.

