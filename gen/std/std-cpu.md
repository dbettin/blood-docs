---
title: std/cpu
description: AVX-512 feature checks for the CPU a program runs on. 4 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map` and `blood show` from blood 0.0.22. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/cpu.blood](#std-cpu-blood) | 4 |

## std/cpu.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-cpu-has_avx512_bitalg"><a class="ref-name" href="#std-cpu-has_avx512_bitalg">std.cpu.has_avx512_bitalg</a></div>

```blood sig
pub fn has_avx512_bitalg() -> bool
```

Whether the running CPU and OS support AVX-512 BITALG (`avx512bitalg`) together with the
x86-64-v4 AVX-512 base.

<div class="ref-item" id="std-cpu-has_avx512_v4"><a class="ref-name" href="#std-cpu-has_avx512_v4">std.cpu.has_avx512_v4</a></div>

```blood sig
pub fn has_avx512_v4() -> bool
```

Whether the running CPU and OS support the x86-64-v4 AVX-512 base
(`avx512f`, `avx512bw`, `avx512dq`, `avx512cd`, `avx512vl`) with OS-enabled ZMM state.

<div class="ref-item" id="std-cpu-has_avx512_vbmi2"><a class="ref-name" href="#std-cpu-has_avx512_vbmi2">std.cpu.has_avx512_vbmi2</a></div>

```blood sig
pub fn has_avx512_vbmi2() -> bool
```

Whether the running CPU and OS support AVX-512 VBMI2 (`avx512vbmi2`) together with the
x86-64-v4 AVX-512 base.

<div class="ref-item" id="std-cpu-has_avx512_vnni"><a class="ref-name" href="#std-cpu-has_avx512_vnni">std.cpu.has_avx512_vnni</a></div>

```blood sig
pub fn has_avx512_vnni() -> bool
```

Whether the running CPU and OS support AVX-512 VNNI (`avx512vnni`) together with the
x86-64-v4 AVX-512 base.

