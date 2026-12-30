---
title: std/cpu
description: AVX-512 and AES feature checks for the CPU a program runs on.
---

`std/cpu` has 7 public items in blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Functions

<div class="ref-item" id="std-cpu-has_aes"><a class="ref-name" href="#std-cpu-has_aes">std.cpu.has_aes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/cpu/lib.blood#L60" target="_blank" rel="noopener" title="std.cpu.has_aes on GitHub">std/cpu/lib.blood ↗</a></div>

```blood sig
pub fn std.cpu.has_aes() -> bool
```

Whether the running CPU supports x86-64 AES-NI (`aes`). Returns `false` on non-x86-64 targets
today, as well as the other unsupported targets and modes in the module header.

<div class="ref-item" id="std-cpu-has_avx512_bitalg"><a class="ref-name" href="#std-cpu-has_avx512_bitalg">std.cpu.has_avx512_bitalg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/cpu/lib.blood#L46" target="_blank" rel="noopener" title="std.cpu.has_avx512_bitalg on GitHub">std/cpu/lib.blood ↗</a></div>

```blood sig
pub fn std.cpu.has_avx512_bitalg() -> bool
```

Whether the running CPU and OS support AVX-512 BITALG (`avx512bitalg`) together with the
x86-64-v4 AVX-512 base.

<div class="ref-item" id="std-cpu-has_avx512_v4"><a class="ref-name" href="#std-cpu-has_avx512_v4">std.cpu.has_avx512_v4</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/cpu/lib.blood#L25" target="_blank" rel="noopener" title="std.cpu.has_avx512_v4 on GitHub">std/cpu/lib.blood ↗</a></div>

```blood sig
pub fn std.cpu.has_avx512_v4() -> bool
```

Whether the running CPU and OS support the x86-64-v4 AVX-512 base
(`avx512f`, `avx512bw`, `avx512dq`, `avx512cd`, `avx512vl`) with OS-enabled ZMM state.

<div class="ref-item" id="std-cpu-has_avx512_vbmi"><a class="ref-name" href="#std-cpu-has_avx512_vbmi">std.cpu.has_avx512_vbmi</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/cpu/lib.blood#L53" target="_blank" rel="noopener" title="std.cpu.has_avx512_vbmi on GitHub">std/cpu/lib.blood ↗</a></div>

```blood sig
pub fn std.cpu.has_avx512_vbmi() -> bool
```

Whether the running CPU and OS support AVX-512 VBMI (`avx512vbmi`) together with the
x86-64-v4 AVX-512 base.

<div class="ref-item" id="std-cpu-has_avx512_vbmi2"><a class="ref-name" href="#std-cpu-has_avx512_vbmi2">std.cpu.has_avx512_vbmi2</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/cpu/lib.blood#L39" target="_blank" rel="noopener" title="std.cpu.has_avx512_vbmi2 on GitHub">std/cpu/lib.blood ↗</a></div>

```blood sig
pub fn std.cpu.has_avx512_vbmi2() -> bool
```

Whether the running CPU and OS support AVX-512 VBMI2 (`avx512vbmi2`) together with the
x86-64-v4 AVX-512 base.

<div class="ref-item" id="std-cpu-has_avx512_vnni"><a class="ref-name" href="#std-cpu-has_avx512_vnni">std.cpu.has_avx512_vnni</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/cpu/lib.blood#L32" target="_blank" rel="noopener" title="std.cpu.has_avx512_vnni on GitHub">std/cpu/lib.blood ↗</a></div>

```blood sig
pub fn std.cpu.has_avx512_vnni() -> bool
```

Whether the running CPU and OS support AVX-512 VNNI (`avx512vnni`) together with the
x86-64-v4 AVX-512 base.

<div class="ref-item" id="std-cpu-has_vaes"><a class="ref-name" href="#std-cpu-has_vaes">std.cpu.has_vaes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/cpu/lib.blood#L68" target="_blank" rel="noopener" title="std.cpu.has_vaes on GitHub">std/cpu/lib.blood ↗</a></div>

```blood sig
pub fn std.cpu.has_vaes() -> bool
```

Whether the running CPU and OS support 256-bit VEX VAES (AVX2, AES-NI, and `vaes` with
OS-enabled YMM state; AVX-512 is not required). Callers needing 512-bit EVEX VAES should check
`has_avx512_v4() && has_vaes()`.


## Files

| File | Items |
|---|---|
| [std/cpu/lib.blood](https://github.com/anomalyco/blood/blob/v0.0.27/std/cpu/lib.blood) | 7 |
