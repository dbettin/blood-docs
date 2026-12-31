---
title: std/soa
description: Struct-of-arrays storage, with @derive(std.SoA).
---

`std/soa` has 2 public items in blood 0.0.29. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="std-SoA"><a class="ref-name" href="#std-SoA">std.SoA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/soa.blood#L86" target="_blank" rel="noopener" title="std.SoA on GitHub">std/soa.blood ↗</a></div>

```blood sig
pub trait std.SoA
```


## Functions

<div class="ref-item" id="std-derive_soa"><a class="ref-name" href="#std-derive_soa">std.derive_soa</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.29/std/soa.blood#L1002" target="_blank" rel="noopener" title="std.derive_soa on GitHub">std/soa.blood ↗</a></div>

```blood sig
pub fn std.derive_soa(s: std.meta.Schema) -> std.meta.DerivePlan
```

Deriver entry point for `@derive(std.SoA)`.


## Files

| File | Items |
|---|---|
| [std/soa.blood](https://github.com/anomalyco/blood/blob/v0.0.29/std/soa.blood) | 2 |
