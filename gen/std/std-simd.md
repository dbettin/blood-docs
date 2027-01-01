---
title: std/simd
description: Fixed-width SIMD vectors such as u8x32 and f32x8.
---

`std/simd` has 658 public items in blood 0.0.30. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Functions

<div class="ref-item" id="std-simd-boolx16-all"><a class="ref-name" href="#std-simd-boolx16-all">std.simd.boolx16.all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L515" target="_blank" rel="noopener" title="std.simd.boolx16.all on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx16.all(m: simd<bool, 16>) -> bool
```

`true` if every lane is `true` (lowers to `i8x16.all_true` on `wasm32 +simd128`).

<div class="ref-item" id="std-simd-boolx16-any"><a class="ref-name" href="#std-simd-boolx16-any">std.simd.boolx16.any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L513" target="_blank" rel="noopener" title="std.simd.boolx16.any on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx16.any(m: simd<bool, 16>) -> bool
```

`true` if any lane is `true` (lowers to `v128.any_true` on `wasm32 +simd128`).

<div class="ref-item" id="std-simd-boolx16-bitmask"><a class="ref-name" href="#std-simd-boolx16-bitmask">std.simd.boolx16.bitmask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L504" target="_blank" rel="noopener" title="std.simd.boolx16.bitmask on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx16.bitmask(m: simd<bool, 16>) -> u32
```

Bit `i` (`0..16`) is 1 where lane `i` of `m` is `true`; bits `16..32` are 0.

<div class="ref-item" id="std-simd-boolx16-from_array"><a class="ref-name" href="#std-simd-boolx16-from_array">std.simd.boolx16.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L509" target="_blank" rel="noopener" title="std.simd.boolx16.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx16.from_array(a: [bool; 16]) -> simd<bool, 16>
```

<div class="ref-item" id="std-simd-boolx16-from_bitmask"><a class="ref-name" href="#std-simd-boolx16-from_bitmask">std.simd.boolx16.from_bitmask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L506" target="_blank" rel="noopener" title="std.simd.boolx16.from_bitmask on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx16.from_bitmask(mask: u32) -> simd<bool, 16>
```

Lane `i` (`0..16`) is `true` where bit `i` of `mask` is 1; bits `16..32` are ignored.

<div class="ref-item" id="std-simd-boolx16-lane"><a class="ref-name" href="#std-simd-boolx16-lane">std.simd.boolx16.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L511" target="_blank" rel="noopener" title="std.simd.boolx16.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx16.lane(m: simd<bool, 16>, i: u64) -> bool
```

<div class="ref-item" id="std-simd-boolx16-select_u8"><a class="ref-name" href="#std-simd-boolx16-select_u8">std.simd.boolx16.select_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L517" target="_blank" rel="noopener" title="std.simd.boolx16.select_u8 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx16.select_u8(m: simd<bool, 16>, t: u8, f: u8) -> simd<u8, 16>
```

`t` where a lane is true, `f` where it is false.

<div class="ref-item" id="std-simd-boolx16-splat"><a class="ref-name" href="#std-simd-boolx16-splat">std.simd.boolx16.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L508" target="_blank" rel="noopener" title="std.simd.boolx16.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx16.splat(x: bool) -> simd<bool, 16>
```

<div class="ref-item" id="std-simd-boolx16-to_array"><a class="ref-name" href="#std-simd-boolx16-to_array">std.simd.boolx16.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L510" target="_blank" rel="noopener" title="std.simd.boolx16.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx16.to_array(m: simd<bool, 16>) -> [bool; 16]
```

<div class="ref-item" id="std-simd-boolx2-all"><a class="ref-name" href="#std-simd-boolx2-all">std.simd.boolx2.all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L479" target="_blank" rel="noopener" title="std.simd.boolx2.all on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx2.all(m: simd<bool, 2>) -> bool
```

<div class="ref-item" id="std-simd-boolx2-any"><a class="ref-name" href="#std-simd-boolx2-any">std.simd.boolx2.any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L478" target="_blank" rel="noopener" title="std.simd.boolx2.any on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx2.any(m: simd<bool, 2>) -> bool
```

<div class="ref-item" id="std-simd-boolx2-bitmask"><a class="ref-name" href="#std-simd-boolx2-bitmask">std.simd.boolx2.bitmask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L470" target="_blank" rel="noopener" title="std.simd.boolx2.bitmask on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx2.bitmask(m: simd<bool, 2>) -> u32
```

Bit `i` (`0..2`) is 1 where lane `i` of `m` is `true`; bits `2..32` are 0.

<div class="ref-item" id="std-simd-boolx2-from_array"><a class="ref-name" href="#std-simd-boolx2-from_array">std.simd.boolx2.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L474" target="_blank" rel="noopener" title="std.simd.boolx2.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx2.from_array(a: [bool; 2]) -> simd<bool, 2>
```

<div class="ref-item" id="std-simd-boolx2-from_bitmask"><a class="ref-name" href="#std-simd-boolx2-from_bitmask">std.simd.boolx2.from_bitmask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L472" target="_blank" rel="noopener" title="std.simd.boolx2.from_bitmask on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx2.from_bitmask(mask: u32) -> simd<bool, 2>
```

Lane `i` (`0..2`) is `true` where bit `i` of `mask` is 1; bits `2..32` are ignored.

<div class="ref-item" id="std-simd-boolx2-lane"><a class="ref-name" href="#std-simd-boolx2-lane">std.simd.boolx2.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L477" target="_blank" rel="noopener" title="std.simd.boolx2.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx2.lane(m: simd<bool, 2>, i: u64) -> bool
```

Lane `i`. Traps `bounds_check` unless `i < 2`.

<div class="ref-item" id="std-simd-boolx2-splat"><a class="ref-name" href="#std-simd-boolx2-splat">std.simd.boolx2.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L473" target="_blank" rel="noopener" title="std.simd.boolx2.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx2.splat(x: bool) -> simd<bool, 2>
```

<div class="ref-item" id="std-simd-boolx2-to_array"><a class="ref-name" href="#std-simd-boolx2-to_array">std.simd.boolx2.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L475" target="_blank" rel="noopener" title="std.simd.boolx2.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx2.to_array(m: simd<bool, 2>) -> [bool; 2]
```

<div class="ref-item" id="std-simd-boolx32-all"><a class="ref-name" href="#std-simd-boolx32-all">std.simd.boolx32.all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L531" target="_blank" rel="noopener" title="std.simd.boolx32.all on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx32.all(m: simd<bool, 32>) -> bool
```

<div class="ref-item" id="std-simd-boolx32-any"><a class="ref-name" href="#std-simd-boolx32-any">std.simd.boolx32.any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L530" target="_blank" rel="noopener" title="std.simd.boolx32.any on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx32.any(m: simd<bool, 32>) -> bool
```

<div class="ref-item" id="std-simd-boolx32-bitmask"><a class="ref-name" href="#std-simd-boolx32-bitmask">std.simd.boolx32.bitmask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L522" target="_blank" rel="noopener" title="std.simd.boolx32.bitmask on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx32.bitmask(m: simd<bool, 32>) -> u32
```

Bit `i` (`0..32`) is 1 where lane `i` of `m` is `true`.

<div class="ref-item" id="std-simd-boolx32-from_array"><a class="ref-name" href="#std-simd-boolx32-from_array">std.simd.boolx32.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L527" target="_blank" rel="noopener" title="std.simd.boolx32.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx32.from_array(a: [bool; 32]) -> simd<bool, 32>
```

<div class="ref-item" id="std-simd-boolx32-from_bitmask"><a class="ref-name" href="#std-simd-boolx32-from_bitmask">std.simd.boolx32.from_bitmask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L524" target="_blank" rel="noopener" title="std.simd.boolx32.from_bitmask on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx32.from_bitmask(mask: u32) -> simd<bool, 32>
```

Lane `i` (`0..32`) is `true` where bit `i` of `mask` is 1.

<div class="ref-item" id="std-simd-boolx32-lane"><a class="ref-name" href="#std-simd-boolx32-lane">std.simd.boolx32.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L529" target="_blank" rel="noopener" title="std.simd.boolx32.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx32.lane(m: simd<bool, 32>, i: u64) -> bool
```

<div class="ref-item" id="std-simd-boolx32-select_u8"><a class="ref-name" href="#std-simd-boolx32-select_u8">std.simd.boolx32.select_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L532" target="_blank" rel="noopener" title="std.simd.boolx32.select_u8 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx32.select_u8(m: simd<bool, 32>, t: u8, f: u8) -> simd<u8, 32>
```

<div class="ref-item" id="std-simd-boolx32-splat"><a class="ref-name" href="#std-simd-boolx32-splat">std.simd.boolx32.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L526" target="_blank" rel="noopener" title="std.simd.boolx32.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx32.splat(x: bool) -> simd<bool, 32>
```

<div class="ref-item" id="std-simd-boolx32-to_array"><a class="ref-name" href="#std-simd-boolx32-to_array">std.simd.boolx32.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L528" target="_blank" rel="noopener" title="std.simd.boolx32.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx32.to_array(m: simd<bool, 32>) -> [bool; 32]
```

<div class="ref-item" id="std-simd-boolx4-all"><a class="ref-name" href="#std-simd-boolx4-all">std.simd.boolx4.all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L490" target="_blank" rel="noopener" title="std.simd.boolx4.all on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx4.all(m: simd<bool, 4>) -> bool
```

<div class="ref-item" id="std-simd-boolx4-any"><a class="ref-name" href="#std-simd-boolx4-any">std.simd.boolx4.any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L489" target="_blank" rel="noopener" title="std.simd.boolx4.any on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx4.any(m: simd<bool, 4>) -> bool
```

<div class="ref-item" id="std-simd-boolx4-bitmask"><a class="ref-name" href="#std-simd-boolx4-bitmask">std.simd.boolx4.bitmask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L482" target="_blank" rel="noopener" title="std.simd.boolx4.bitmask on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx4.bitmask(m: simd<bool, 4>) -> u32
```

Bit `i` (`0..4`) is 1 where lane `i` of `m` is `true`; bits `4..32` are 0.

<div class="ref-item" id="std-simd-boolx4-from_array"><a class="ref-name" href="#std-simd-boolx4-from_array">std.simd.boolx4.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L486" target="_blank" rel="noopener" title="std.simd.boolx4.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx4.from_array(a: [bool; 4]) -> simd<bool, 4>
```

<div class="ref-item" id="std-simd-boolx4-from_bitmask"><a class="ref-name" href="#std-simd-boolx4-from_bitmask">std.simd.boolx4.from_bitmask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L484" target="_blank" rel="noopener" title="std.simd.boolx4.from_bitmask on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx4.from_bitmask(mask: u32) -> simd<bool, 4>
```

Lane `i` (`0..4`) is `true` where bit `i` of `mask` is 1; bits `4..32` are ignored.

<div class="ref-item" id="std-simd-boolx4-lane"><a class="ref-name" href="#std-simd-boolx4-lane">std.simd.boolx4.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L488" target="_blank" rel="noopener" title="std.simd.boolx4.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx4.lane(m: simd<bool, 4>, i: u64) -> bool
```

<div class="ref-item" id="std-simd-boolx4-splat"><a class="ref-name" href="#std-simd-boolx4-splat">std.simd.boolx4.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L485" target="_blank" rel="noopener" title="std.simd.boolx4.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx4.splat(x: bool) -> simd<bool, 4>
```

<div class="ref-item" id="std-simd-boolx4-to_array"><a class="ref-name" href="#std-simd-boolx4-to_array">std.simd.boolx4.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L487" target="_blank" rel="noopener" title="std.simd.boolx4.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx4.to_array(m: simd<bool, 4>) -> [bool; 4]
```

<div class="ref-item" id="std-simd-boolx64-all"><a class="ref-name" href="#std-simd-boolx64-all">std.simd.boolx64.all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L546" target="_blank" rel="noopener" title="std.simd.boolx64.all on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx64.all(m: simd<bool, 64>) -> bool
```

<div class="ref-item" id="std-simd-boolx64-any"><a class="ref-name" href="#std-simd-boolx64-any">std.simd.boolx64.any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L545" target="_blank" rel="noopener" title="std.simd.boolx64.any on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx64.any(m: simd<bool, 64>) -> bool
```

<div class="ref-item" id="std-simd-boolx64-bitmask"><a class="ref-name" href="#std-simd-boolx64-bitmask">std.simd.boolx64.bitmask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L537" target="_blank" rel="noopener" title="std.simd.boolx64.bitmask on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx64.bitmask(m: simd<bool, 64>) -> u64
```

Bit `i` (`0..64`) is 1 where lane `i` of `m` is `true`.

<div class="ref-item" id="std-simd-boolx64-from_array"><a class="ref-name" href="#std-simd-boolx64-from_array">std.simd.boolx64.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L542" target="_blank" rel="noopener" title="std.simd.boolx64.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx64.from_array(a: [bool; 64]) -> simd<bool, 64>
```

<div class="ref-item" id="std-simd-boolx64-from_bitmask"><a class="ref-name" href="#std-simd-boolx64-from_bitmask">std.simd.boolx64.from_bitmask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L539" target="_blank" rel="noopener" title="std.simd.boolx64.from_bitmask on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx64.from_bitmask(mask: u64) -> simd<bool, 64>
```

Lane `i` (`0..64`) is `true` where bit `i` of `mask` is 1.

<div class="ref-item" id="std-simd-boolx64-lane"><a class="ref-name" href="#std-simd-boolx64-lane">std.simd.boolx64.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L544" target="_blank" rel="noopener" title="std.simd.boolx64.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx64.lane(m: simd<bool, 64>, i: u64) -> bool
```

<div class="ref-item" id="std-simd-boolx64-select_u8"><a class="ref-name" href="#std-simd-boolx64-select_u8">std.simd.boolx64.select_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L547" target="_blank" rel="noopener" title="std.simd.boolx64.select_u8 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx64.select_u8(m: simd<bool, 64>, t: u8, f: u8) -> simd<u8, 64>
```

<div class="ref-item" id="std-simd-boolx64-splat"><a class="ref-name" href="#std-simd-boolx64-splat">std.simd.boolx64.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L541" target="_blank" rel="noopener" title="std.simd.boolx64.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx64.splat(x: bool) -> simd<bool, 64>
```

<div class="ref-item" id="std-simd-boolx64-to_array"><a class="ref-name" href="#std-simd-boolx64-to_array">std.simd.boolx64.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L543" target="_blank" rel="noopener" title="std.simd.boolx64.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx64.to_array(m: simd<bool, 64>) -> [bool; 64]
```

<div class="ref-item" id="std-simd-boolx8-all"><a class="ref-name" href="#std-simd-boolx8-all">std.simd.boolx8.all</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L501" target="_blank" rel="noopener" title="std.simd.boolx8.all on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx8.all(m: simd<bool, 8>) -> bool
```

<div class="ref-item" id="std-simd-boolx8-any"><a class="ref-name" href="#std-simd-boolx8-any">std.simd.boolx8.any</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L500" target="_blank" rel="noopener" title="std.simd.boolx8.any on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx8.any(m: simd<bool, 8>) -> bool
```

<div class="ref-item" id="std-simd-boolx8-bitmask"><a class="ref-name" href="#std-simd-boolx8-bitmask">std.simd.boolx8.bitmask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L493" target="_blank" rel="noopener" title="std.simd.boolx8.bitmask on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx8.bitmask(m: simd<bool, 8>) -> u32
```

Bit `i` (`0..8`) is 1 where lane `i` of `m` is `true`; bits `8..32` are 0.

<div class="ref-item" id="std-simd-boolx8-from_array"><a class="ref-name" href="#std-simd-boolx8-from_array">std.simd.boolx8.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L497" target="_blank" rel="noopener" title="std.simd.boolx8.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx8.from_array(a: [bool; 8]) -> simd<bool, 8>
```

<div class="ref-item" id="std-simd-boolx8-from_bitmask"><a class="ref-name" href="#std-simd-boolx8-from_bitmask">std.simd.boolx8.from_bitmask</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L495" target="_blank" rel="noopener" title="std.simd.boolx8.from_bitmask on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx8.from_bitmask(mask: u32) -> simd<bool, 8>
```

Lane `i` (`0..8`) is `true` where bit `i` of `mask` is 1; bits `8..32` are ignored.

<div class="ref-item" id="std-simd-boolx8-lane"><a class="ref-name" href="#std-simd-boolx8-lane">std.simd.boolx8.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L499" target="_blank" rel="noopener" title="std.simd.boolx8.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx8.lane(m: simd<bool, 8>, i: u64) -> bool
```

<div class="ref-item" id="std-simd-boolx8-splat"><a class="ref-name" href="#std-simd-boolx8-splat">std.simd.boolx8.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L496" target="_blank" rel="noopener" title="std.simd.boolx8.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx8.splat(x: bool) -> simd<bool, 8>
```

<div class="ref-item" id="std-simd-boolx8-to_array"><a class="ref-name" href="#std-simd-boolx8-to_array">std.simd.boolx8.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L498" target="_blank" rel="noopener" title="std.simd.boolx8.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.boolx8.to_array(m: simd<bool, 8>) -> [bool; 8]
```

<div class="ref-item" id="std-simd-f16x2-abs"><a class="ref-name" href="#std-simd-f16x2-abs">std.simd.f16x2.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1777" target="_blank" rel="noopener" title="std.simd.f16x2.abs on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.abs(v: simd<f16, 2>) -> simd<f16, 2>
```

Every lane's magnitude, the sign bit cleared as `fabs` clears it (so `-0.0` becomes `+0.0`).

<div class="ref-item" id="std-simd-f16x2-add"><a class="ref-name" href="#std-simd-f16x2-add">std.simd.f16x2.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1767" target="_blank" rel="noopener" title="std.simd.f16x2.add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.add(a: simd<f16, 2>, b: simd<f16, 2>) -> simd<f16, 2>
```

Lane-wise `a + b`.

<div class="ref-item" id="std-simd-f16x2-clamp"><a class="ref-name" href="#std-simd-f16x2-clamp">std.simd.f16x2.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1813" target="_blank" rel="noopener" title="std.simd.f16x2.clamp on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.clamp(v: simd<f16, 2>, lo: f16, hi: f16) -> simd<f16, 2> requires lo <= hi
```

Every lane clamped into `lo..=hi` via `min(max(v, lo), hi)` (traps `requires_violation` when
`lo > hi` or either bound is NaN). On NaN lanes or signed-zero ties (`-0.0` vs `+0.0`), the
second operand (`b`) wins, so a NaN lane yields `lo` when `lo < hi` and `hi` when `lo == hi`.

<div class="ref-item" id="std-simd-f16x2-div"><a class="ref-name" href="#std-simd-f16x2-div">std.simd.f16x2.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1773" target="_blank" rel="noopener" title="std.simd.f16x2.div on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.div(a: simd<f16, 2>, b: simd<f16, 2>) -> simd<f16, 2>
```

Lane-wise `a / b`.

<div class="ref-item" id="std-simd-f16x2-fma"><a class="ref-name" href="#std-simd-f16x2-fma">std.simd.f16x2.fma</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1763" target="_blank" rel="noopener" title="std.simd.f16x2.fma on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.fma(a: simd<f16, 2>, b: simd<f16, 2>, c: simd<f16, 2>) -> simd<f16, 2>
```

Computes `a * b + c` with a single rounding on every backend (BIR VM, native asm, and LLVM).
On LLVM, targets where hardware FP16 FMA is statically guaranteed across supported LLVM versions
(`x86-64` `avx512fp16` + `avx512vl`, `aarch64` `fullfp16`) emit the native FMA intrinsic; all
other targets (including Wasm32) widen through `f64` and round once back to `f16`.

<div class="ref-item" id="std-simd-f16x2-from_array"><a class="ref-name" href="#std-simd-f16x2-from_array">std.simd.f16x2.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1737" target="_blank" rel="noopener" title="std.simd.f16x2.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.from_array(a: [f16; 2]) -> simd<f16, 2>
```

<div class="ref-item" id="std-simd-f16x2-lane"><a class="ref-name" href="#std-simd-f16x2-lane">std.simd.f16x2.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1744" target="_blank" rel="noopener" title="std.simd.f16x2.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.lane(v: simd<f16, 2>, i: u64) -> f16
```

Lane `i`. Traps `bounds_check` unless `i < 2`.

<div class="ref-item" id="std-simd-f16x2-load"><a class="ref-name" href="#std-simd-f16x2-load">std.simd.f16x2.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1747" target="_blank" rel="noopener" title="std.simd.f16x2.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.load(bytes: [u8], at: u64) -> simd<f16, 2>
```

Unaligned 4-byte load of 2 `f16` lanes from `bytes[at..at + 4]`.

<div class="ref-item" id="std-simd-f16x2-load_slice"><a class="ref-name" href="#std-simd-f16x2-load_slice">std.simd.f16x2.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1750" target="_blank" rel="noopener" title="std.simd.f16x2.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.load_slice(xs: [f16], at: u64) -> simd<f16, 2>
```

Element-aligned load of 2 `f16` lanes from `xs[at..at + 2]`.

<div class="ref-item" id="std-simd-f16x2-max"><a class="ref-name" href="#std-simd-f16x2-max">std.simd.f16x2.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1795" target="_blank" rel="noopener" title="std.simd.f16x2.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.max(a: simd<f16, 2>, b: simd<f16, 2>) -> simd<f16, 2>
```

The larger lane of each pair (`b` wins on NaN operands and `-0.0` vs `+0.0` ties).

<div class="ref-item" id="std-simd-f16x2-min"><a class="ref-name" href="#std-simd-f16x2-min">std.simd.f16x2.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1793" target="_blank" rel="noopener" title="std.simd.f16x2.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.min(a: simd<f16, 2>, b: simd<f16, 2>) -> simd<f16, 2>
```

The smaller lane of each pair (`b` wins on NaN operands and `-0.0` vs `+0.0` ties).

<div class="ref-item" id="std-simd-f16x2-mul"><a class="ref-name" href="#std-simd-f16x2-mul">std.simd.f16x2.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1771" target="_blank" rel="noopener" title="std.simd.f16x2.mul on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.mul(a: simd<f16, 2>, b: simd<f16, 2>) -> simd<f16, 2>
```

Lane-wise `a * b`.

<div class="ref-item" id="std-simd-f16x2-neg"><a class="ref-name" href="#std-simd-f16x2-neg">std.simd.f16x2.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1775" target="_blank" rel="noopener" title="std.simd.f16x2.neg on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.neg(v: simd<f16, 2>) -> simd<f16, 2>
```

Every lane negated.

<div class="ref-item" id="std-simd-f16x2-reduce_add"><a class="ref-name" href="#std-simd-f16x2-reduce_add">std.simd.f16x2.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1765" target="_blank" rel="noopener" title="std.simd.f16x2.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.reduce_add(v: simd<f16, 2>) -> f16
```

The sum of every lane, in lane order.

<div class="ref-item" id="std-simd-f16x2-reduce_max"><a class="ref-name" href="#std-simd-f16x2-reduce_max">std.simd.f16x2.reduce_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1806" target="_blank" rel="noopener" title="std.simd.f16x2.reduce_max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.reduce_max(v: simd<f16, 2>) -> f16
```

The largest lane, folding left from lane 0 (`if lane > acc { lane } else { acc }`): a NaN in
lane 0 is preserved, later NaNs are ignored, and the earlier lane wins ties (including `-0.0`
vs `+0.0`).

<div class="ref-item" id="std-simd-f16x2-reduce_min"><a class="ref-name" href="#std-simd-f16x2-reduce_min">std.simd.f16x2.reduce_min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1799" target="_blank" rel="noopener" title="std.simd.f16x2.reduce_min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.reduce_min(v: simd<f16, 2>) -> f16
```

The smallest lane, folding left from lane 0 (`if lane < acc { lane } else { acc }`): a NaN in
lane 0 is preserved, later NaNs are ignored, and the earlier lane wins ties (including `-0.0`
vs `+0.0`).

<div class="ref-item" id="std-simd-f16x2-select"><a class="ref-name" href="#std-simd-f16x2-select">std.simd.f16x2.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1758" target="_blank" rel="noopener" title="std.simd.f16x2.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.select(m: simd<bool, 2>, t: simd<f16, 2>, f: simd<f16, 2>) -> simd<f16, 2>
```

Per-lane select: `t` where `m` is true, `f` where false.

<div class="ref-item" id="std-simd-f16x2-splat"><a class="ref-name" href="#std-simd-f16x2-splat">std.simd.f16x2.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1741" target="_blank" rel="noopener" title="std.simd.f16x2.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.splat(x: f16) -> simd<f16, 2>
```

<div class="ref-item" id="std-simd-f16x2-sqrt"><a class="ref-name" href="#std-simd-f16x2-sqrt">std.simd.f16x2.sqrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1785" target="_blank" rel="noopener" title="std.simd.f16x2.sqrt on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.sqrt(v: simd<f16, 2>) -> simd<f16, 2>
```

Every lane's square root, correctly rounded via `f32` (24 >= 2 * 11 + 2, so no double-rounding).

<div class="ref-item" id="std-simd-f16x2-store"><a class="ref-name" href="#std-simd-f16x2-store">std.simd.f16x2.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1753" target="_blank" rel="noopener" title="std.simd.f16x2.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.store(v: simd<f16, 2>, mut dst: [u8], at: u64)
```

Unaligned 4-byte store of 2 `f16` lanes into `dst[at..at + 4]`.

<div class="ref-item" id="std-simd-f16x2-store_slice"><a class="ref-name" href="#std-simd-f16x2-store_slice">std.simd.f16x2.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1756" target="_blank" rel="noopener" title="std.simd.f16x2.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.store_slice(v: simd<f16, 2>, mut dst: [f16], at: u64)
```

Element-aligned store of 2 `f16` lanes into `dst[at..at + 2]`.

<div class="ref-item" id="std-simd-f16x2-sub"><a class="ref-name" href="#std-simd-f16x2-sub">std.simd.f16x2.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1769" target="_blank" rel="noopener" title="std.simd.f16x2.sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.sub(a: simd<f16, 2>, b: simd<f16, 2>) -> simd<f16, 2>
```

Lane-wise `a - b`.

<div class="ref-item" id="std-simd-f16x2-to_array"><a class="ref-name" href="#std-simd-f16x2-to_array">std.simd.f16x2.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1739" target="_blank" rel="noopener" title="std.simd.f16x2.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.to_array(v: simd<f16, 2>) -> [f16; 2]
```

<div class="ref-item" id="std-simd-f16x2-to_f32"><a class="ref-name" href="#std-simd-f16x2-to_f32">std.simd.f16x2.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1817" target="_blank" rel="noopener" title="std.simd.f16x2.to_f32 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x2.to_f32(v: simd<f16, 2>) -> simd<f32, 2>
```

Losslessly widen each `f16` lane to `f32` (matching [`std.f16.to_f32`](std-num.html#std-f16-to_f32)).

<div class="ref-item" id="std-simd-f16x4-abs"><a class="ref-name" href="#std-simd-f16x4-abs">std.simd.f16x4.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1591" target="_blank" rel="noopener" title="std.simd.f16x4.abs on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.abs(v: simd<f16, 4>) -> simd<f16, 4>
```

Every lane's magnitude, the sign bit cleared as `fabs` clears it (so `-0.0` becomes `+0.0`).

<div class="ref-item" id="std-simd-f16x4-add"><a class="ref-name" href="#std-simd-f16x4-add">std.simd.f16x4.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1581" target="_blank" rel="noopener" title="std.simd.f16x4.add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.add(a: simd<f16, 4>, b: simd<f16, 4>) -> simd<f16, 4>
```

Lane-wise `a + b`.

<div class="ref-item" id="std-simd-f16x4-clamp"><a class="ref-name" href="#std-simd-f16x4-clamp">std.simd.f16x4.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1632" target="_blank" rel="noopener" title="std.simd.f16x4.clamp on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.clamp(v: simd<f16, 4>, lo: f16, hi: f16) -> simd<f16, 4> requires lo <= hi
```

Every lane clamped into `lo..=hi` via `min(max(v, lo), hi)` (traps `requires_violation` when
`lo > hi` or either bound is NaN). On NaN lanes or signed-zero ties (`-0.0` vs `+0.0`), the
second operand (`b`) wins, so a NaN lane yields `lo` when `lo < hi` and `hi` when `lo == hi`.

<div class="ref-item" id="std-simd-f16x4-div"><a class="ref-name" href="#std-simd-f16x4-div">std.simd.f16x4.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1587" target="_blank" rel="noopener" title="std.simd.f16x4.div on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.div(a: simd<f16, 4>, b: simd<f16, 4>) -> simd<f16, 4>
```

Lane-wise `a / b`.

<div class="ref-item" id="std-simd-f16x4-fma"><a class="ref-name" href="#std-simd-f16x4-fma">std.simd.f16x4.fma</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1577" target="_blank" rel="noopener" title="std.simd.f16x4.fma on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.fma(a: simd<f16, 4>, b: simd<f16, 4>, c: simd<f16, 4>) -> simd<f16, 4>
```

Computes `a * b + c` with a single rounding on every backend (BIR VM, native asm, and LLVM).
On LLVM, targets where hardware FP16 FMA is statically guaranteed across supported LLVM versions
(`x86-64` `avx512fp16` + `avx512vl`, `aarch64` `fullfp16`) emit the native FMA intrinsic; all
other targets (including Wasm32) widen through `f64` and round once back to `f16`.

<div class="ref-item" id="std-simd-f16x4-from_array"><a class="ref-name" href="#std-simd-f16x4-from_array">std.simd.f16x4.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1551" target="_blank" rel="noopener" title="std.simd.f16x4.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.from_array(a: [f16; 4]) -> simd<f16, 4>
```

<div class="ref-item" id="std-simd-f16x4-lane"><a class="ref-name" href="#std-simd-f16x4-lane">std.simd.f16x4.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1558" target="_blank" rel="noopener" title="std.simd.f16x4.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.lane(v: simd<f16, 4>, i: u64) -> f16
```

Lane `i`. Traps `bounds_check` unless `i < 4`.

<div class="ref-item" id="std-simd-f16x4-load"><a class="ref-name" href="#std-simd-f16x4-load">std.simd.f16x4.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1561" target="_blank" rel="noopener" title="std.simd.f16x4.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.load(bytes: [u8], at: u64) -> simd<f16, 4>
```

Unaligned 8-byte load of 4 `f16` lanes from `bytes[at..at + 8]`.

<div class="ref-item" id="std-simd-f16x4-load_slice"><a class="ref-name" href="#std-simd-f16x4-load_slice">std.simd.f16x4.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1564" target="_blank" rel="noopener" title="std.simd.f16x4.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.load_slice(xs: [f16], at: u64) -> simd<f16, 4>
```

Element-aligned load of 4 `f16` lanes from `xs[at..at + 4]`.

<div class="ref-item" id="std-simd-f16x4-max"><a class="ref-name" href="#std-simd-f16x4-max">std.simd.f16x4.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1610" target="_blank" rel="noopener" title="std.simd.f16x4.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.max(a: simd<f16, 4>, b: simd<f16, 4>) -> simd<f16, 4>
```

The larger lane of each pair (`b` wins on NaN operands and `-0.0` vs `+0.0` ties).

<div class="ref-item" id="std-simd-f16x4-min"><a class="ref-name" href="#std-simd-f16x4-min">std.simd.f16x4.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1608" target="_blank" rel="noopener" title="std.simd.f16x4.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.min(a: simd<f16, 4>, b: simd<f16, 4>) -> simd<f16, 4>
```

The smaller lane of each pair (`b` wins on NaN operands and `-0.0` vs `+0.0` ties).

<div class="ref-item" id="std-simd-f16x4-mul"><a class="ref-name" href="#std-simd-f16x4-mul">std.simd.f16x4.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1585" target="_blank" rel="noopener" title="std.simd.f16x4.mul on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.mul(a: simd<f16, 4>, b: simd<f16, 4>) -> simd<f16, 4>
```

Lane-wise `a * b`.

<div class="ref-item" id="std-simd-f16x4-neg"><a class="ref-name" href="#std-simd-f16x4-neg">std.simd.f16x4.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1589" target="_blank" rel="noopener" title="std.simd.f16x4.neg on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.neg(v: simd<f16, 4>) -> simd<f16, 4>
```

Every lane negated.

<div class="ref-item" id="std-simd-f16x4-reduce_add"><a class="ref-name" href="#std-simd-f16x4-reduce_add">std.simd.f16x4.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1579" target="_blank" rel="noopener" title="std.simd.f16x4.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.reduce_add(v: simd<f16, 4>) -> f16
```

The sum of every lane, in lane order.

<div class="ref-item" id="std-simd-f16x4-reduce_max"><a class="ref-name" href="#std-simd-f16x4-reduce_max">std.simd.f16x4.reduce_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1623" target="_blank" rel="noopener" title="std.simd.f16x4.reduce_max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.reduce_max(v: simd<f16, 4>) -> f16
```

The largest lane, folding left from lane 0 (`if lane > acc { lane } else { acc }`): a NaN in
lane 0 is preserved, later NaNs are ignored, and the earlier lane wins ties (including `-0.0`
vs `+0.0`).

<div class="ref-item" id="std-simd-f16x4-reduce_min"><a class="ref-name" href="#std-simd-f16x4-reduce_min">std.simd.f16x4.reduce_min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1614" target="_blank" rel="noopener" title="std.simd.f16x4.reduce_min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.reduce_min(v: simd<f16, 4>) -> f16
```

The smallest lane, folding left from lane 0 (`if lane < acc { lane } else { acc }`): a NaN in
lane 0 is preserved, later NaNs are ignored, and the earlier lane wins ties (including `-0.0`
vs `+0.0`).

<div class="ref-item" id="std-simd-f16x4-select"><a class="ref-name" href="#std-simd-f16x4-select">std.simd.f16x4.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1572" target="_blank" rel="noopener" title="std.simd.f16x4.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.select(m: simd<bool, 4>, t: simd<f16, 4>, f: simd<f16, 4>) -> simd<f16, 4>
```

Per-lane select: `t` where `m` is true, `f` where false.

<div class="ref-item" id="std-simd-f16x4-splat"><a class="ref-name" href="#std-simd-f16x4-splat">std.simd.f16x4.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1555" target="_blank" rel="noopener" title="std.simd.f16x4.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.splat(x: f16) -> simd<f16, 4>
```

<div class="ref-item" id="std-simd-f16x4-sqrt"><a class="ref-name" href="#std-simd-f16x4-sqrt">std.simd.f16x4.sqrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1601" target="_blank" rel="noopener" title="std.simd.f16x4.sqrt on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.sqrt(v: simd<f16, 4>) -> simd<f16, 4>
```

Every lane's square root, correctly rounded via `f32` (24 >= 2 * 11 + 2, so no double-rounding).

<div class="ref-item" id="std-simd-f16x4-store"><a class="ref-name" href="#std-simd-f16x4-store">std.simd.f16x4.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1567" target="_blank" rel="noopener" title="std.simd.f16x4.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.store(v: simd<f16, 4>, mut dst: [u8], at: u64)
```

Unaligned 8-byte store of 4 `f16` lanes into `dst[at..at + 8]`.

<div class="ref-item" id="std-simd-f16x4-store_slice"><a class="ref-name" href="#std-simd-f16x4-store_slice">std.simd.f16x4.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1570" target="_blank" rel="noopener" title="std.simd.f16x4.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.store_slice(v: simd<f16, 4>, mut dst: [f16], at: u64)
```

Element-aligned store of 4 `f16` lanes into `dst[at..at + 4]`.

<div class="ref-item" id="std-simd-f16x4-sub"><a class="ref-name" href="#std-simd-f16x4-sub">std.simd.f16x4.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1583" target="_blank" rel="noopener" title="std.simd.f16x4.sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.sub(a: simd<f16, 4>, b: simd<f16, 4>) -> simd<f16, 4>
```

Lane-wise `a - b`.

<div class="ref-item" id="std-simd-f16x4-to_array"><a class="ref-name" href="#std-simd-f16x4-to_array">std.simd.f16x4.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1553" target="_blank" rel="noopener" title="std.simd.f16x4.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.to_array(v: simd<f16, 4>) -> [f16; 4]
```

<div class="ref-item" id="std-simd-f16x4-to_f32"><a class="ref-name" href="#std-simd-f16x4-to_f32">std.simd.f16x4.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1636" target="_blank" rel="noopener" title="std.simd.f16x4.to_f32 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x4.to_f32(v: simd<f16, 4>) -> simd<f32, 4>
```

Losslessly widen each `f16` lane to `f32` (matching [`std.f16.to_f32`](std-num.html#std-f16-to_f32)).

<div class="ref-item" id="std-simd-f16x8-abs"><a class="ref-name" href="#std-simd-f16x8-abs">std.simd.f16x8.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1680" target="_blank" rel="noopener" title="std.simd.f16x8.abs on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.abs(v: simd<f16, 8>) -> simd<f16, 8>
```

Every lane's magnitude, the sign bit cleared as `fabs` clears it (so `-0.0` becomes `+0.0`).

<div class="ref-item" id="std-simd-f16x8-add"><a class="ref-name" href="#std-simd-f16x8-add">std.simd.f16x8.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1670" target="_blank" rel="noopener" title="std.simd.f16x8.add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.add(a: simd<f16, 8>, b: simd<f16, 8>) -> simd<f16, 8>
```

Lane-wise `a + b`.

<div class="ref-item" id="std-simd-f16x8-clamp"><a class="ref-name" href="#std-simd-f16x8-clamp">std.simd.f16x8.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1725" target="_blank" rel="noopener" title="std.simd.f16x8.clamp on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.clamp(v: simd<f16, 8>, lo: f16, hi: f16) -> simd<f16, 8> requires lo <= hi
```

Every lane clamped into `lo..=hi` via `min(max(v, lo), hi)` (traps `requires_violation` when
`lo > hi` or either bound is NaN). On NaN lanes or signed-zero ties (`-0.0` vs `+0.0`), the
second operand (`b`) wins, so a NaN lane yields `lo` when `lo < hi` and `hi` when `lo == hi`.

<div class="ref-item" id="std-simd-f16x8-div"><a class="ref-name" href="#std-simd-f16x8-div">std.simd.f16x8.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1676" target="_blank" rel="noopener" title="std.simd.f16x8.div on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.div(a: simd<f16, 8>, b: simd<f16, 8>) -> simd<f16, 8>
```

Lane-wise `a / b`.

<div class="ref-item" id="std-simd-f16x8-fma"><a class="ref-name" href="#std-simd-f16x8-fma">std.simd.f16x8.fma</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1666" target="_blank" rel="noopener" title="std.simd.f16x8.fma on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.fma(a: simd<f16, 8>, b: simd<f16, 8>, c: simd<f16, 8>) -> simd<f16, 8>
```

Computes `a * b + c` with a single rounding on every backend (BIR VM, native asm, and LLVM).
On LLVM, targets where hardware FP16 FMA is statically guaranteed across supported LLVM versions
(`x86-64` `avx512fp16` + `avx512vl`, `aarch64` `fullfp16`) emit the native FMA intrinsic; all
other targets (including Wasm32) widen through `f64` and round once back to `f16`.

<div class="ref-item" id="std-simd-f16x8-from_array"><a class="ref-name" href="#std-simd-f16x8-from_array">std.simd.f16x8.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1643" target="_blank" rel="noopener" title="std.simd.f16x8.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.from_array(a: [f16; 8]) -> simd<f16, 8>
```

An eight-lane `f16` vector: one 128-bit NEON register, or the half-precision feed of an
AVX2/F16C `f32x8` loop.

<div class="ref-item" id="std-simd-f16x8-from_u8_bits"><a class="ref-name" href="#std-simd-f16x8-from_u8_bits">std.simd.f16x8.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1648" target="_blank" rel="noopener" title="std.simd.f16x8.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.from_u8_bits(v: simd<u8, 16>) -> simd<f16, 8>
```

Reinterprets raw little-endian bytes as `simd<f16, 8>` without canonicalizing NaN.

<div class="ref-item" id="std-simd-f16x8-lane"><a class="ref-name" href="#std-simd-f16x8-lane">std.simd.f16x8.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1651" target="_blank" rel="noopener" title="std.simd.f16x8.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.lane(v: simd<f16, 8>, i: u64) -> f16
```

Lane `i`. Traps `bounds_check` unless `i < 8`.

<div class="ref-item" id="std-simd-f16x8-load"><a class="ref-name" href="#std-simd-f16x8-load">std.simd.f16x8.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1653" target="_blank" rel="noopener" title="std.simd.f16x8.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.load(bytes: [u8], at: u64) -> simd<f16, 8>
```

Unaligned 16-byte load of 8 `f16` lanes from `bytes[at..at + 16]`.

<div class="ref-item" id="std-simd-f16x8-load_slice"><a class="ref-name" href="#std-simd-f16x8-load_slice">std.simd.f16x8.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1655" target="_blank" rel="noopener" title="std.simd.f16x8.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.load_slice(xs: [f16], at: u64) -> simd<f16, 8>
```

Element-aligned load of 8 `f16` lanes from `xs[at..at + 8]`.

<div class="ref-item" id="std-simd-f16x8-max"><a class="ref-name" href="#std-simd-f16x8-max">std.simd.f16x8.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1703" target="_blank" rel="noopener" title="std.simd.f16x8.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.max(a: simd<f16, 8>, b: simd<f16, 8>) -> simd<f16, 8>
```

The larger lane of each pair (`b` wins on NaN operands and `-0.0` vs `+0.0` ties).

<div class="ref-item" id="std-simd-f16x8-min"><a class="ref-name" href="#std-simd-f16x8-min">std.simd.f16x8.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1701" target="_blank" rel="noopener" title="std.simd.f16x8.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.min(a: simd<f16, 8>, b: simd<f16, 8>) -> simd<f16, 8>
```

The smaller lane of each pair (`b` wins on NaN operands and `-0.0` vs `+0.0` ties).

<div class="ref-item" id="std-simd-f16x8-mul"><a class="ref-name" href="#std-simd-f16x8-mul">std.simd.f16x8.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1674" target="_blank" rel="noopener" title="std.simd.f16x8.mul on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.mul(a: simd<f16, 8>, b: simd<f16, 8>) -> simd<f16, 8>
```

Lane-wise `a * b`.

<div class="ref-item" id="std-simd-f16x8-neg"><a class="ref-name" href="#std-simd-f16x8-neg">std.simd.f16x8.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1678" target="_blank" rel="noopener" title="std.simd.f16x8.neg on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.neg(v: simd<f16, 8>) -> simd<f16, 8>
```

Every lane negated.

<div class="ref-item" id="std-simd-f16x8-reduce_add"><a class="ref-name" href="#std-simd-f16x8-reduce_add">std.simd.f16x8.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1668" target="_blank" rel="noopener" title="std.simd.f16x8.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.reduce_add(v: simd<f16, 8>) -> f16
```

The sum of every lane, in lane order.

<div class="ref-item" id="std-simd-f16x8-reduce_max"><a class="ref-name" href="#std-simd-f16x8-reduce_max">std.simd.f16x8.reduce_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1716" target="_blank" rel="noopener" title="std.simd.f16x8.reduce_max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.reduce_max(v: simd<f16, 8>) -> f16
```

The largest lane, folding left from lane 0 (`if lane > acc { lane } else { acc }`): a NaN in
lane 0 is preserved, later NaNs are ignored, and the earlier lane wins ties (including `-0.0`
vs `+0.0`).

<div class="ref-item" id="std-simd-f16x8-reduce_min"><a class="ref-name" href="#std-simd-f16x8-reduce_min">std.simd.f16x8.reduce_min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1707" target="_blank" rel="noopener" title="std.simd.f16x8.reduce_min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.reduce_min(v: simd<f16, 8>) -> f16
```

The smallest lane, folding left from lane 0 (`if lane < acc { lane } else { acc }`): a NaN in
lane 0 is preserved, later NaNs are ignored, and the earlier lane wins ties (including `-0.0`
vs `+0.0`).

<div class="ref-item" id="std-simd-f16x8-select"><a class="ref-name" href="#std-simd-f16x8-select">std.simd.f16x8.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1661" target="_blank" rel="noopener" title="std.simd.f16x8.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.select(m: simd<bool, 8>, t: simd<f16, 8>, f: simd<f16, 8>) -> simd<f16, 8>
```

Per-lane select: `t` where `m` is true, `f` where false.

<div class="ref-item" id="std-simd-f16x8-splat"><a class="ref-name" href="#std-simd-f16x8-splat">std.simd.f16x8.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1649" target="_blank" rel="noopener" title="std.simd.f16x8.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.splat(x: f16) -> simd<f16, 8>
```

<div class="ref-item" id="std-simd-f16x8-sqrt"><a class="ref-name" href="#std-simd-f16x8-sqrt">std.simd.f16x8.sqrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1694" target="_blank" rel="noopener" title="std.simd.f16x8.sqrt on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.sqrt(v: simd<f16, 8>) -> simd<f16, 8>
```

Every lane's square root, correctly rounded via `f32` (24 >= 2 * 11 + 2, so no double-rounding).

<div class="ref-item" id="std-simd-f16x8-store"><a class="ref-name" href="#std-simd-f16x8-store">std.simd.f16x8.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1657" target="_blank" rel="noopener" title="std.simd.f16x8.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.store(v: simd<f16, 8>, mut dst: [u8], at: u64)
```

Unaligned 16-byte store of 8 `f16` lanes into `dst[at..at + 16]`.

<div class="ref-item" id="std-simd-f16x8-store_slice"><a class="ref-name" href="#std-simd-f16x8-store_slice">std.simd.f16x8.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1659" target="_blank" rel="noopener" title="std.simd.f16x8.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.store_slice(v: simd<f16, 8>, mut dst: [f16], at: u64)
```

Element-aligned store of 8 `f16` lanes into `dst[at..at + 8]`.

<div class="ref-item" id="std-simd-f16x8-sub"><a class="ref-name" href="#std-simd-f16x8-sub">std.simd.f16x8.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1672" target="_blank" rel="noopener" title="std.simd.f16x8.sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.sub(a: simd<f16, 8>, b: simd<f16, 8>) -> simd<f16, 8>
```

Lane-wise `a - b`.

<div class="ref-item" id="std-simd-f16x8-to_array"><a class="ref-name" href="#std-simd-f16x8-to_array">std.simd.f16x8.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1644" target="_blank" rel="noopener" title="std.simd.f16x8.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.to_array(v: simd<f16, 8>) -> [f16; 8]
```

<div class="ref-item" id="std-simd-f16x8-to_f32"><a class="ref-name" href="#std-simd-f16x8-to_f32">std.simd.f16x8.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1729" target="_blank" rel="noopener" title="std.simd.f16x8.to_f32 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.to_f32(v: simd<f16, 8>) -> simd<f32, 8>
```

Losslessly widen each `f16` lane to `f32` (matching [`std.f16.to_f32`](std-num.html#std-f16-to_f32)).

<div class="ref-item" id="std-simd-f16x8-to_u8_bits"><a class="ref-name" href="#std-simd-f16x8-to_u8_bits">std.simd.f16x8.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1646" target="_blank" rel="noopener" title="std.simd.f16x8.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f16x8.to_u8_bits(v: simd<f16, 8>) -> simd<u8, 16>
```

Reinterprets `v` as raw little-endian bytes, preserving all bits including NaN payloads.

<div class="ref-item" id="std-simd-f32x2-abs"><a class="ref-name" href="#std-simd-f32x2-abs">std.simd.f32x2.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1348" target="_blank" rel="noopener" title="std.simd.f32x2.abs on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.abs(v: simd<f32, 2>) -> simd<f32, 2>
```

Every lane's magnitude, the sign bit cleared as `fabs` clears it (so `-0.0` becomes `+0.0`).

<div class="ref-item" id="std-simd-f32x2-add"><a class="ref-name" href="#std-simd-f32x2-add">std.simd.f32x2.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1338" target="_blank" rel="noopener" title="std.simd.f32x2.add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.add(a: simd<f32, 2>, b: simd<f32, 2>) -> simd<f32, 2>
```

Lane-wise `a + b`.

<div class="ref-item" id="std-simd-f32x2-clamp"><a class="ref-name" href="#std-simd-f32x2-clamp">std.simd.f32x2.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1378" target="_blank" rel="noopener" title="std.simd.f32x2.clamp on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.clamp(v: simd<f32, 2>, lo: f32, hi: f32) -> simd<f32, 2> requires lo <= hi
```

Every lane clamped into `lo..=hi` via `min(max(v, lo), hi)` (traps `requires_violation` when
`lo > hi` or either bound is NaN). On NaN lanes or signed-zero ties (`-0.0` vs `+0.0`), the
second operand (`b`) wins, so a NaN lane yields `lo` when `lo < hi` and `hi` when `lo == hi`
(e.g. `clamp(v, -0.0, +0.0)` yields `+0.0`, and `clamp(v, +0.0, -0.0)` yields `-0.0`).

<div class="ref-item" id="std-simd-f32x2-div"><a class="ref-name" href="#std-simd-f32x2-div">std.simd.f32x2.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1344" target="_blank" rel="noopener" title="std.simd.f32x2.div on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.div(a: simd<f32, 2>, b: simd<f32, 2>) -> simd<f32, 2>
```

Lane-wise `a / b`.

<div class="ref-item" id="std-simd-f32x2-fma"><a class="ref-name" href="#std-simd-f32x2-fma">std.simd.f32x2.fma</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1334" target="_blank" rel="noopener" title="std.simd.f32x2.fma on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.fma(a: simd<f32, 2>, b: simd<f32, 2>, c: simd<f32, 2>) -> simd<f32, 2>
```

<div class="ref-item" id="std-simd-f32x2-from_array"><a class="ref-name" href="#std-simd-f32x2-from_array">std.simd.f32x2.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1313" target="_blank" rel="noopener" title="std.simd.f32x2.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.from_array(a: [f32; 2]) -> simd<f32, 2>
```

<div class="ref-item" id="std-simd-f32x2-lane"><a class="ref-name" href="#std-simd-f32x2-lane">std.simd.f32x2.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1319" target="_blank" rel="noopener" title="std.simd.f32x2.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.lane(v: simd<f32, 2>, i: u64) -> f32
```

<div class="ref-item" id="std-simd-f32x2-load"><a class="ref-name" href="#std-simd-f32x2-load">std.simd.f32x2.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1322" target="_blank" rel="noopener" title="std.simd.f32x2.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.load(bytes: [u8], at: u64) -> simd<f32, 2>
```

Unaligned 8-byte load of 2 `f32` lanes from `bytes[at..at + 8]`.

<div class="ref-item" id="std-simd-f32x2-load_slice"><a class="ref-name" href="#std-simd-f32x2-load_slice">std.simd.f32x2.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1325" target="_blank" rel="noopener" title="std.simd.f32x2.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.load_slice(xs: [f32], at: u64) -> simd<f32, 2>
```

Element-aligned load of 2 `f32` lanes from `xs[at..at + 2]`.

<div class="ref-item" id="std-simd-f32x2-max"><a class="ref-name" href="#std-simd-f32x2-max">std.simd.f32x2.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1359" target="_blank" rel="noopener" title="std.simd.f32x2.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.max(a: simd<f32, 2>, b: simd<f32, 2>) -> simd<f32, 2>
```

<div class="ref-item" id="std-simd-f32x2-min"><a class="ref-name" href="#std-simd-f32x2-min">std.simd.f32x2.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1357" target="_blank" rel="noopener" title="std.simd.f32x2.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.min(a: simd<f32, 2>, b: simd<f32, 2>) -> simd<f32, 2>
```

<div class="ref-item" id="std-simd-f32x2-mul"><a class="ref-name" href="#std-simd-f32x2-mul">std.simd.f32x2.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1342" target="_blank" rel="noopener" title="std.simd.f32x2.mul on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.mul(a: simd<f32, 2>, b: simd<f32, 2>) -> simd<f32, 2>
```

Lane-wise `a * b`.

<div class="ref-item" id="std-simd-f32x2-neg"><a class="ref-name" href="#std-simd-f32x2-neg">std.simd.f32x2.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1346" target="_blank" rel="noopener" title="std.simd.f32x2.neg on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.neg(v: simd<f32, 2>) -> simd<f32, 2>
```

Every lane negated.

<div class="ref-item" id="std-simd-f32x2-reduce_add"><a class="ref-name" href="#std-simd-f32x2-reduce_add">std.simd.f32x2.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1336" target="_blank" rel="noopener" title="std.simd.f32x2.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.reduce_add(v: simd<f32, 2>) -> f32
```

<div class="ref-item" id="std-simd-f32x2-reduce_max"><a class="ref-name" href="#std-simd-f32x2-reduce_max">std.simd.f32x2.reduce_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1370" target="_blank" rel="noopener" title="std.simd.f32x2.reduce_max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.reduce_max(v: simd<f32, 2>) -> f32
```

The largest lane, folding left from lane 0 (`if lane > acc { lane } else { acc }`): a NaN in
lane 0 is preserved, later NaNs are ignored, and the earlier lane wins ties (including `-0.0`
vs `+0.0`).

<div class="ref-item" id="std-simd-f32x2-reduce_min"><a class="ref-name" href="#std-simd-f32x2-reduce_min">std.simd.f32x2.reduce_min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1363" target="_blank" rel="noopener" title="std.simd.f32x2.reduce_min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.reduce_min(v: simd<f32, 2>) -> f32
```

The smallest lane, folding left from lane 0 (`if lane < acc { lane } else { acc }`): a NaN in
lane 0 is preserved, later NaNs are ignored, and the earlier lane wins ties (including `-0.0`
vs `+0.0`).

<div class="ref-item" id="std-simd-f32x2-select"><a class="ref-name" href="#std-simd-f32x2-select">std.simd.f32x2.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1332" target="_blank" rel="noopener" title="std.simd.f32x2.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.select(m: simd<bool, 2>, t: simd<f32, 2>, f: simd<f32, 2>) -> simd<f32, 2>
```

<div class="ref-item" id="std-simd-f32x2-splat"><a class="ref-name" href="#std-simd-f32x2-splat">std.simd.f32x2.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1317" target="_blank" rel="noopener" title="std.simd.f32x2.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.splat(x: f32) -> simd<f32, 2>
```

<div class="ref-item" id="std-simd-f32x2-sqrt"><a class="ref-name" href="#std-simd-f32x2-sqrt">std.simd.f32x2.sqrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1353" target="_blank" rel="noopener" title="std.simd.f32x2.sqrt on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.sqrt(v: simd<f32, 2>) -> simd<f32, 2>
```

Every lane's square root, correctly rounded.

<div class="ref-item" id="std-simd-f32x2-store"><a class="ref-name" href="#std-simd-f32x2-store">std.simd.f32x2.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1327" target="_blank" rel="noopener" title="std.simd.f32x2.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.store(v: simd<f32, 2>, mut dst: [u8], at: u64)
```

<div class="ref-item" id="std-simd-f32x2-store_slice"><a class="ref-name" href="#std-simd-f32x2-store_slice">std.simd.f32x2.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1330" target="_blank" rel="noopener" title="std.simd.f32x2.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.store_slice(v: simd<f32, 2>, mut dst: [f32], at: u64)
```

Element-aligned store of 2 `f32` lanes into `dst[at..at + 2]`.

<div class="ref-item" id="std-simd-f32x2-sub"><a class="ref-name" href="#std-simd-f32x2-sub">std.simd.f32x2.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1340" target="_blank" rel="noopener" title="std.simd.f32x2.sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.sub(a: simd<f32, 2>, b: simd<f32, 2>) -> simd<f32, 2>
```

Lane-wise `a - b`.

<div class="ref-item" id="std-simd-f32x2-to_array"><a class="ref-name" href="#std-simd-f32x2-to_array">std.simd.f32x2.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1315" target="_blank" rel="noopener" title="std.simd.f32x2.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.to_array(v: simd<f32, 2>) -> [f32; 2]
```

<div class="ref-item" id="std-simd-f32x2-to_f16"><a class="ref-name" href="#std-simd-f32x2-to_f16">std.simd.f32x2.to_f16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1382" target="_blank" rel="noopener" title="std.simd.f32x2.to_f16 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x2.to_f16(v: simd<f32, 2>) -> simd<f16, 2>
```

Narrow each `f32` lane to `f16` with IEEE-754 round-to-nearest-even (matching [`std.f32.to_f16`](std-num.html#std-f32-to_f16)).

<div class="ref-item" id="std-simd-f32x4-abs"><a class="ref-name" href="#std-simd-f32x4-abs">std.simd.f32x4.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1149" target="_blank" rel="noopener" title="std.simd.f32x4.abs on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.abs(v: simd<f32, 4>) -> simd<f32, 4>
```

Every lane's magnitude, the sign bit cleared as `fabs` clears it (so `-0.0` becomes `+0.0`).

<div class="ref-item" id="std-simd-f32x4-add"><a class="ref-name" href="#std-simd-f32x4-add">std.simd.f32x4.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1139" target="_blank" rel="noopener" title="std.simd.f32x4.add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.add(a: simd<f32, 4>, b: simd<f32, 4>) -> simd<f32, 4>
```

Lane-wise `a + b`.

<div class="ref-item" id="std-simd-f32x4-clamp"><a class="ref-name" href="#std-simd-f32x4-clamp">std.simd.f32x4.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1184" target="_blank" rel="noopener" title="std.simd.f32x4.clamp on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.clamp(v: simd<f32, 4>, lo: f32, hi: f32) -> simd<f32, 4> requires lo <= hi
```

Every lane clamped into `lo..=hi` via `min(max(v, lo), hi)` (traps `requires_violation` when
`lo > hi` or either bound is NaN). On NaN lanes or signed-zero ties (`-0.0` vs `+0.0`), the
second operand (`b`) wins, so a NaN lane yields `lo` when `lo < hi` and `hi` when `lo == hi`
(e.g. `clamp(v, -0.0, +0.0)` yields `+0.0`, and `clamp(v, +0.0, -0.0)` yields `-0.0`).

<div class="ref-item" id="std-simd-f32x4-div"><a class="ref-name" href="#std-simd-f32x4-div">std.simd.f32x4.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1145" target="_blank" rel="noopener" title="std.simd.f32x4.div on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.div(a: simd<f32, 4>, b: simd<f32, 4>) -> simd<f32, 4>
```

Lane-wise `a / b`.

<div class="ref-item" id="std-simd-f32x4-fma"><a class="ref-name" href="#std-simd-f32x4-fma">std.simd.f32x4.fma</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1134" target="_blank" rel="noopener" title="std.simd.f32x4.fma on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.fma(a: simd<f32, 4>, b: simd<f32, 4>, c: simd<f32, 4>) -> simd<f32, 4>
```

`a * b + c`, fused into one rounding.

<div class="ref-item" id="std-simd-f32x4-from_array"><a class="ref-name" href="#std-simd-f32x4-from_array">std.simd.f32x4.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1104" target="_blank" rel="noopener" title="std.simd.f32x4.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.from_array(a: [f32; 4]) -> simd<f32, 4>
```

Metal's `float4`, `float2`, `half4` and `half2`, the vectors a GPU instance holds.

<div class="ref-item" id="std-simd-f32x4-from_bits"><a class="ref-name" href="#std-simd-f32x4-from_bits">std.simd.f32x4.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1114" target="_blank" rel="noopener" title="std.simd.f32x4.from_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.from_bits(v: simd<u32, 4>) -> simd<f32, 4>
```

Reinterprets each lane's raw IEEE-754 bits as `f32` without canonicalizing NaN.

<div class="ref-item" id="std-simd-f32x4-from_u8_bits"><a class="ref-name" href="#std-simd-f32x4-from_u8_bits">std.simd.f32x4.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1110" target="_blank" rel="noopener" title="std.simd.f32x4.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.from_u8_bits(v: simd<u8, 16>) -> simd<f32, 4>
```

Reinterprets raw little-endian bytes as `simd<f32, 4>` without canonicalizing NaN.

<div class="ref-item" id="std-simd-f32x4-lane"><a class="ref-name" href="#std-simd-f32x4-lane">std.simd.f32x4.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1118" target="_blank" rel="noopener" title="std.simd.f32x4.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.lane(v: simd<f32, 4>, i: u64) -> f32
```

<div class="ref-item" id="std-simd-f32x4-load"><a class="ref-name" href="#std-simd-f32x4-load">std.simd.f32x4.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1121" target="_blank" rel="noopener" title="std.simd.f32x4.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.load(bytes: [u8], at: u64) -> simd<f32, 4>
```

Unaligned 16-byte load of 4 `f32` lanes from `bytes[at..at + 16]`.

<div class="ref-item" id="std-simd-f32x4-load_slice"><a class="ref-name" href="#std-simd-f32x4-load_slice">std.simd.f32x4.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1124" target="_blank" rel="noopener" title="std.simd.f32x4.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.load_slice(xs: [f32], at: u64) -> simd<f32, 4>
```

Element-aligned load of 4 `f32` lanes from `xs[at..at + 4]`.

<div class="ref-item" id="std-simd-f32x4-max"><a class="ref-name" href="#std-simd-f32x4-max">std.simd.f32x4.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1161" target="_blank" rel="noopener" title="std.simd.f32x4.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.max(a: simd<f32, 4>, b: simd<f32, 4>) -> simd<f32, 4>
```

<div class="ref-item" id="std-simd-f32x4-min"><a class="ref-name" href="#std-simd-f32x4-min">std.simd.f32x4.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1159" target="_blank" rel="noopener" title="std.simd.f32x4.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.min(a: simd<f32, 4>, b: simd<f32, 4>) -> simd<f32, 4>
```

The smaller lane of each pair (a NaN operand is not ordered, so `b` wins).

<div class="ref-item" id="std-simd-f32x4-mul"><a class="ref-name" href="#std-simd-f32x4-mul">std.simd.f32x4.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1143" target="_blank" rel="noopener" title="std.simd.f32x4.mul on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.mul(a: simd<f32, 4>, b: simd<f32, 4>) -> simd<f32, 4>
```

Lane-wise `a * b`.

<div class="ref-item" id="std-simd-f32x4-neg"><a class="ref-name" href="#std-simd-f32x4-neg">std.simd.f32x4.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1147" target="_blank" rel="noopener" title="std.simd.f32x4.neg on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.neg(v: simd<f32, 4>) -> simd<f32, 4>
```

Every lane negated.

<div class="ref-item" id="std-simd-f32x4-reduce_add"><a class="ref-name" href="#std-simd-f32x4-reduce_add">std.simd.f32x4.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1137" target="_blank" rel="noopener" title="std.simd.f32x4.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.reduce_add(v: simd<f32, 4>) -> f32
```

The sum of every lane, in lane order.

<div class="ref-item" id="std-simd-f32x4-reduce_max"><a class="ref-name" href="#std-simd-f32x4-reduce_max">std.simd.f32x4.reduce_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1174" target="_blank" rel="noopener" title="std.simd.f32x4.reduce_max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.reduce_max(v: simd<f32, 4>) -> f32
```

The largest lane, folding left from lane 0 (`if lane > acc { lane } else { acc }`): a NaN in
lane 0 is preserved, later NaNs are ignored, and the earlier lane wins ties (including `-0.0`
vs `+0.0`).

<div class="ref-item" id="std-simd-f32x4-reduce_min"><a class="ref-name" href="#std-simd-f32x4-reduce_min">std.simd.f32x4.reduce_min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1165" target="_blank" rel="noopener" title="std.simd.f32x4.reduce_min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.reduce_min(v: simd<f32, 4>) -> f32
```

The smallest lane, folding left from lane 0 (`if lane < acc { lane } else { acc }`): a NaN in
lane 0 is preserved, later NaNs are ignored, and the earlier lane wins ties (including `-0.0`
vs `+0.0`).

<div class="ref-item" id="std-simd-f32x4-select"><a class="ref-name" href="#std-simd-f32x4-select">std.simd.f32x4.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1131" target="_blank" rel="noopener" title="std.simd.f32x4.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.select(m: simd<bool, 4>, t: simd<f32, 4>, f: simd<f32, 4>) -> simd<f32, 4>
```

<div class="ref-item" id="std-simd-f32x4-splat"><a class="ref-name" href="#std-simd-f32x4-splat">std.simd.f32x4.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1116" target="_blank" rel="noopener" title="std.simd.f32x4.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.splat(x: f32) -> simd<f32, 4>
```

<div class="ref-item" id="std-simd-f32x4-sqrt"><a class="ref-name" href="#std-simd-f32x4-sqrt">std.simd.f32x4.sqrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1154" target="_blank" rel="noopener" title="std.simd.f32x4.sqrt on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.sqrt(v: simd<f32, 4>) -> simd<f32, 4>
```

Every lane's square root, correctly rounded.

<div class="ref-item" id="std-simd-f32x4-store"><a class="ref-name" href="#std-simd-f32x4-store">std.simd.f32x4.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1126" target="_blank" rel="noopener" title="std.simd.f32x4.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.store(v: simd<f32, 4>, mut dst: [u8], at: u64)
```

<div class="ref-item" id="std-simd-f32x4-store_slice"><a class="ref-name" href="#std-simd-f32x4-store_slice">std.simd.f32x4.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1129" target="_blank" rel="noopener" title="std.simd.f32x4.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.store_slice(v: simd<f32, 4>, mut dst: [f32], at: u64)
```

Element-aligned store of 4 `f32` lanes into `dst[at..at + 4]`.

<div class="ref-item" id="std-simd-f32x4-sub"><a class="ref-name" href="#std-simd-f32x4-sub">std.simd.f32x4.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1141" target="_blank" rel="noopener" title="std.simd.f32x4.sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.sub(a: simd<f32, 4>, b: simd<f32, 4>) -> simd<f32, 4>
```

Lane-wise `a - b`.

<div class="ref-item" id="std-simd-f32x4-to_array"><a class="ref-name" href="#std-simd-f32x4-to_array">std.simd.f32x4.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1106" target="_blank" rel="noopener" title="std.simd.f32x4.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.to_array(v: simd<f32, 4>) -> [f32; 4]
```

<div class="ref-item" id="std-simd-f32x4-to_bits"><a class="ref-name" href="#std-simd-f32x4-to_bits">std.simd.f32x4.to_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1112" target="_blank" rel="noopener" title="std.simd.f32x4.to_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.to_bits(v: simd<f32, 4>) -> simd<u32, 4>
```

Raw IEEE-754 bits of each lane, preserving `-0.0`, subnormals, and NaN payloads.

<div class="ref-item" id="std-simd-f32x4-to_f16"><a class="ref-name" href="#std-simd-f32x4-to_f16">std.simd.f32x4.to_f16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1188" target="_blank" rel="noopener" title="std.simd.f32x4.to_f16 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.to_f16(v: simd<f32, 4>) -> simd<f16, 4>
```

Narrow each `f32` lane to `f16` with IEEE-754 round-to-nearest-even (matching [`std.f32.to_f16`](std-num.html#std-f32-to_f16)).

<div class="ref-item" id="std-simd-f32x4-to_i32"><a class="ref-name" href="#std-simd-f32x4-to_i32">std.simd.f32x4.to_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1194" target="_blank" rel="noopener" title="std.simd.f32x4.to_i32 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.to_i32(v: simd<f32, 4>) -> simd<i32, 4>
```

Convert each `f32` lane to `i32`, truncating toward zero, saturating to
`std.i32.MIN..=std.i32.MAX`, and mapping any NaN to `0` (matching [`std.f32.to_i32`](std-num.html#std-f32-to_i32)).

<div class="ref-item" id="std-simd-f32x4-to_u32"><a class="ref-name" href="#std-simd-f32x4-to_u32">std.simd.f32x4.to_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1200" target="_blank" rel="noopener" title="std.simd.f32x4.to_u32 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.to_u32(v: simd<f32, 4>) -> simd<u32, 4>
```

Convert each `f32` lane to `u32`, truncating toward zero, saturating to `0..=std.u32.MAX`,
and mapping any NaN to `0` (matching [`std.f32.to_u32`](std-num.html#std-f32-to_u32)).

<div class="ref-item" id="std-simd-f32x4-to_u8_bits"><a class="ref-name" href="#std-simd-f32x4-to_u8_bits">std.simd.f32x4.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1108" target="_blank" rel="noopener" title="std.simd.f32x4.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x4.to_u8_bits(v: simd<f32, 4>) -> simd<u8, 16>
```

Reinterprets `v` as raw little-endian bytes, preserving all bits including NaN payloads.

<div class="ref-item" id="std-simd-f32x8-abs"><a class="ref-name" href="#std-simd-f32x8-abs">std.simd.f32x8.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1245" target="_blank" rel="noopener" title="std.simd.f32x8.abs on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.abs(v: simd<f32, 8>) -> simd<f32, 8>
```

Every lane's magnitude, the sign bit cleared as `fabs` clears it (so `-0.0` becomes `+0.0`).

<div class="ref-item" id="std-simd-f32x8-add"><a class="ref-name" href="#std-simd-f32x8-add">std.simd.f32x8.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1235" target="_blank" rel="noopener" title="std.simd.f32x8.add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.add(a: simd<f32, 8>, b: simd<f32, 8>) -> simd<f32, 8>
```

Lane-wise `a + b`.

<div class="ref-item" id="std-simd-f32x8-clamp"><a class="ref-name" href="#std-simd-f32x8-clamp">std.simd.f32x8.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1283" target="_blank" rel="noopener" title="std.simd.f32x8.clamp on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.clamp(v: simd<f32, 8>, lo: f32, hi: f32) -> simd<f32, 8> requires lo <= hi
```

Every lane clamped into `lo..=hi`.

<div class="ref-item" id="std-simd-f32x8-div"><a class="ref-name" href="#std-simd-f32x8-div">std.simd.f32x8.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1241" target="_blank" rel="noopener" title="std.simd.f32x8.div on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.div(a: simd<f32, 8>, b: simd<f32, 8>) -> simd<f32, 8>
```

Lane-wise `a / b`.

<div class="ref-item" id="std-simd-f32x8-fma"><a class="ref-name" href="#std-simd-f32x8-fma">std.simd.f32x8.fma</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1231" target="_blank" rel="noopener" title="std.simd.f32x8.fma on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.fma(a: simd<f32, 8>, b: simd<f32, 8>, c: simd<f32, 8>) -> simd<f32, 8>
```

`a * b + c`, fused into one rounding.

<div class="ref-item" id="std-simd-f32x8-from_array"><a class="ref-name" href="#std-simd-f32x8-from_array">std.simd.f32x8.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1208" target="_blank" rel="noopener" title="std.simd.f32x8.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.from_array(a: [f32; 8]) -> simd<f32, 8>
```

An eight-lane `f32` vector: one AVX2 register, or two NEON ones. Every op is the same
portable lane arithmetic `f32x4` carries, so LLVM folds `fma` into `vfmadd` and `sqrt` into
`vsqrtps` without a hand-written intrinsic for either.

<div class="ref-item" id="std-simd-f32x8-from_bits"><a class="ref-name" href="#std-simd-f32x8-from_bits">std.simd.f32x8.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1217" target="_blank" rel="noopener" title="std.simd.f32x8.from_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.from_bits(v: simd<u32, 8>) -> simd<f32, 8>
```

Reinterprets each lane's raw IEEE-754 bits as `f32` without canonicalizing NaN.

<div class="ref-item" id="std-simd-f32x8-from_u8_bits"><a class="ref-name" href="#std-simd-f32x8-from_u8_bits">std.simd.f32x8.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1213" target="_blank" rel="noopener" title="std.simd.f32x8.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.from_u8_bits(v: simd<u8, 32>) -> simd<f32, 8>
```

Reinterprets raw little-endian bytes as `simd<f32, 8>` without canonicalizing NaN.

<div class="ref-item" id="std-simd-f32x8-lane"><a class="ref-name" href="#std-simd-f32x8-lane">std.simd.f32x8.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1220" target="_blank" rel="noopener" title="std.simd.f32x8.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.lane(v: simd<f32, 8>, i: u64) -> f32
```

Lane `i`. Traps `bounds_check` unless `i < 8`.

<div class="ref-item" id="std-simd-f32x8-load"><a class="ref-name" href="#std-simd-f32x8-load">std.simd.f32x8.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1222" target="_blank" rel="noopener" title="std.simd.f32x8.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.load(bytes: [u8], at: u64) -> simd<f32, 8>
```

Unaligned 32-byte load of 8 `f32` lanes from `bytes[at..at + 32]`.

<div class="ref-item" id="std-simd-f32x8-load_slice"><a class="ref-name" href="#std-simd-f32x8-load_slice">std.simd.f32x8.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1226" target="_blank" rel="noopener" title="std.simd.f32x8.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.load_slice(xs: [f32], at: u64) -> simd<f32, 8>
```

Element-aligned load of 8 `f32` lanes from `xs[at..at + 8]`.

<div class="ref-item" id="std-simd-f32x8-max"><a class="ref-name" href="#std-simd-f32x8-max">std.simd.f32x8.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1263" target="_blank" rel="noopener" title="std.simd.f32x8.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.max(a: simd<f32, 8>, b: simd<f32, 8>) -> simd<f32, 8>
```

The larger lane of each pair (a NaN operand is not ordered, so `b` wins).

<div class="ref-item" id="std-simd-f32x8-min"><a class="ref-name" href="#std-simd-f32x8-min">std.simd.f32x8.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1261" target="_blank" rel="noopener" title="std.simd.f32x8.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.min(a: simd<f32, 8>, b: simd<f32, 8>) -> simd<f32, 8>
```

The smaller lane of each pair (a NaN operand is not ordered, so `b` wins).

<div class="ref-item" id="std-simd-f32x8-mul"><a class="ref-name" href="#std-simd-f32x8-mul">std.simd.f32x8.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1239" target="_blank" rel="noopener" title="std.simd.f32x8.mul on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.mul(a: simd<f32, 8>, b: simd<f32, 8>) -> simd<f32, 8>
```

Lane-wise `a * b`.

<div class="ref-item" id="std-simd-f32x8-neg"><a class="ref-name" href="#std-simd-f32x8-neg">std.simd.f32x8.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1243" target="_blank" rel="noopener" title="std.simd.f32x8.neg on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.neg(v: simd<f32, 8>) -> simd<f32, 8>
```

Every lane negated.

<div class="ref-item" id="std-simd-f32x8-reduce_add"><a class="ref-name" href="#std-simd-f32x8-reduce_add">std.simd.f32x8.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1233" target="_blank" rel="noopener" title="std.simd.f32x8.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.reduce_add(v: simd<f32, 8>) -> f32
```

The sum of every lane, in lane order.

<div class="ref-item" id="std-simd-f32x8-reduce_max"><a class="ref-name" href="#std-simd-f32x8-reduce_max">std.simd.f32x8.reduce_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1276" target="_blank" rel="noopener" title="std.simd.f32x8.reduce_max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.reduce_max(v: simd<f32, 8>) -> f32
```

The largest lane, folding left from lane 0 (`if lane > acc { lane } else { acc }`): a NaN in
lane 0 is preserved, later NaNs are ignored, and the earlier lane wins ties (including `-0.0`
vs `+0.0`).

<div class="ref-item" id="std-simd-f32x8-reduce_min"><a class="ref-name" href="#std-simd-f32x8-reduce_min">std.simd.f32x8.reduce_min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1267" target="_blank" rel="noopener" title="std.simd.f32x8.reduce_min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.reduce_min(v: simd<f32, 8>) -> f32
```

The smallest lane, folding left from lane 0 (`if lane < acc { lane } else { acc }`): a NaN in
lane 0 is preserved, later NaNs are ignored, and the earlier lane wins ties (including `-0.0`
vs `+0.0`).

<div class="ref-item" id="std-simd-f32x8-select"><a class="ref-name" href="#std-simd-f32x8-select">std.simd.f32x8.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1229" target="_blank" rel="noopener" title="std.simd.f32x8.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.select(m: simd<bool, 8>, t: simd<f32, 8>, f: simd<f32, 8>) -> simd<f32, 8>
```

<div class="ref-item" id="std-simd-f32x8-splat"><a class="ref-name" href="#std-simd-f32x8-splat">std.simd.f32x8.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1218" target="_blank" rel="noopener" title="std.simd.f32x8.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.splat(x: f32) -> simd<f32, 8>
```

<div class="ref-item" id="std-simd-f32x8-sqrt"><a class="ref-name" href="#std-simd-f32x8-sqrt">std.simd.f32x8.sqrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1253" target="_blank" rel="noopener" title="std.simd.f32x8.sqrt on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.sqrt(v: simd<f32, 8>) -> simd<f32, 8>
```

Every lane's square root, correctly rounded.

<div class="ref-item" id="std-simd-f32x8-store"><a class="ref-name" href="#std-simd-f32x8-store">std.simd.f32x8.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1224" target="_blank" rel="noopener" title="std.simd.f32x8.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.store(v: simd<f32, 8>, mut dst: [u8], at: u64)
```

Unaligned 32-byte store of 8 `f32` lanes into `dst[at..at + 32]`.

<div class="ref-item" id="std-simd-f32x8-store_slice"><a class="ref-name" href="#std-simd-f32x8-store_slice">std.simd.f32x8.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1228" target="_blank" rel="noopener" title="std.simd.f32x8.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.store_slice(v: simd<f32, 8>, mut dst: [f32], at: u64)
```

Element-aligned store of 8 `f32` lanes into `dst[at..at + 8]`.

<div class="ref-item" id="std-simd-f32x8-sub"><a class="ref-name" href="#std-simd-f32x8-sub">std.simd.f32x8.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1237" target="_blank" rel="noopener" title="std.simd.f32x8.sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.sub(a: simd<f32, 8>, b: simd<f32, 8>) -> simd<f32, 8>
```

Lane-wise `a - b`.

<div class="ref-item" id="std-simd-f32x8-to_array"><a class="ref-name" href="#std-simd-f32x8-to_array">std.simd.f32x8.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1209" target="_blank" rel="noopener" title="std.simd.f32x8.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.to_array(v: simd<f32, 8>) -> [f32; 8]
```

<div class="ref-item" id="std-simd-f32x8-to_bits"><a class="ref-name" href="#std-simd-f32x8-to_bits">std.simd.f32x8.to_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1215" target="_blank" rel="noopener" title="std.simd.f32x8.to_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.to_bits(v: simd<f32, 8>) -> simd<u32, 8>
```

Raw IEEE-754 bits of each lane, preserving `-0.0`, subnormals, and NaN payloads.

<div class="ref-item" id="std-simd-f32x8-to_f16"><a class="ref-name" href="#std-simd-f32x8-to_f16">std.simd.f32x8.to_f16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1287" target="_blank" rel="noopener" title="std.simd.f32x8.to_f16 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.to_f16(v: simd<f32, 8>) -> simd<f16, 8>
```

Narrow each `f32` lane to `f16` with IEEE-754 round-to-nearest-even (matching [`std.f32.to_f16`](std-num.html#std-f32-to_f16)).

<div class="ref-item" id="std-simd-f32x8-to_i32"><a class="ref-name" href="#std-simd-f32x8-to_i32">std.simd.f32x8.to_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1296" target="_blank" rel="noopener" title="std.simd.f32x8.to_i32 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.to_i32(v: simd<f32, 8>) -> simd<i32, 8>
```

Convert each `f32` lane to `i32`, truncating toward zero, saturating to
`std.i32.MIN..=std.i32.MAX`, and mapping any NaN to `0` (matching [`std.f32.to_i32`](std-num.html#std-f32-to_i32)).

<div class="ref-item" id="std-simd-f32x8-to_u32"><a class="ref-name" href="#std-simd-f32x8-to_u32">std.simd.f32x8.to_u32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1305" target="_blank" rel="noopener" title="std.simd.f32x8.to_u32 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.to_u32(v: simd<f32, 8>) -> simd<u32, 8>
```

Convert each `f32` lane to `u32`, truncating toward zero, saturating to `0..=std.u32.MAX`,
and mapping any NaN to `0` (matching [`std.f32.to_u32`](std-num.html#std-f32-to_u32)).

<div class="ref-item" id="std-simd-f32x8-to_u8_bits"><a class="ref-name" href="#std-simd-f32x8-to_u8_bits">std.simd.f32x8.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1211" target="_blank" rel="noopener" title="std.simd.f32x8.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f32x8.to_u8_bits(v: simd<f32, 8>) -> simd<u8, 32>
```

Reinterprets `v` as raw little-endian bytes, preserving all bits including NaN payloads.

<div class="ref-item" id="std-simd-f64x2-abs"><a class="ref-name" href="#std-simd-f64x2-abs">std.simd.f64x2.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1517" target="_blank" rel="noopener" title="std.simd.f64x2.abs on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.abs(v: simd<f64, 2>) -> simd<f64, 2>
```

Every lane's magnitude, the sign bit cleared as `fabs` clears it (so `-0.0` becomes `+0.0`).

<div class="ref-item" id="std-simd-f64x2-add"><a class="ref-name" href="#std-simd-f64x2-add">std.simd.f64x2.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1507" target="_blank" rel="noopener" title="std.simd.f64x2.add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.add(a: simd<f64, 2>, b: simd<f64, 2>) -> simd<f64, 2>
```

Lane-wise `a + b`.

<div class="ref-item" id="std-simd-f64x2-clamp"><a class="ref-name" href="#std-simd-f64x2-clamp">std.simd.f64x2.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1547" target="_blank" rel="noopener" title="std.simd.f64x2.clamp on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.clamp(v: simd<f64, 2>, lo: f64, hi: f64) -> simd<f64, 2> requires lo <= hi
```

Every lane clamped into `lo..=hi` via `min(max(v, lo), hi)` (traps `requires_violation` when
`lo > hi` or either bound is NaN). On NaN lanes or signed-zero ties (`-0.0` vs `+0.0`), the
second operand (`b`) wins, so a NaN lane yields `lo` when `lo < hi` and `hi` when `lo == hi`
(e.g. `clamp(v, -0.0, +0.0)` yields `+0.0`, and `clamp(v, +0.0, -0.0)` yields `-0.0`).

<div class="ref-item" id="std-simd-f64x2-div"><a class="ref-name" href="#std-simd-f64x2-div">std.simd.f64x2.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1513" target="_blank" rel="noopener" title="std.simd.f64x2.div on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.div(a: simd<f64, 2>, b: simd<f64, 2>) -> simd<f64, 2>
```

Lane-wise `a / b`.

<div class="ref-item" id="std-simd-f64x2-fma"><a class="ref-name" href="#std-simd-f64x2-fma">std.simd.f64x2.fma</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1503" target="_blank" rel="noopener" title="std.simd.f64x2.fma on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.fma(a: simd<f64, 2>, b: simd<f64, 2>, c: simd<f64, 2>) -> simd<f64, 2>
```

<div class="ref-item" id="std-simd-f64x2-from_array"><a class="ref-name" href="#std-simd-f64x2-from_array">std.simd.f64x2.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1474" target="_blank" rel="noopener" title="std.simd.f64x2.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.from_array(a: [f64; 2]) -> simd<f64, 2>
```

<div class="ref-item" id="std-simd-f64x2-from_bits"><a class="ref-name" href="#std-simd-f64x2-from_bits">std.simd.f64x2.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1484" target="_blank" rel="noopener" title="std.simd.f64x2.from_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.from_bits(v: simd<u64, 2>) -> simd<f64, 2>
```

Reinterprets each lane's raw IEEE-754 bits as `f64` without canonicalizing NaN.

<div class="ref-item" id="std-simd-f64x2-from_u8_bits"><a class="ref-name" href="#std-simd-f64x2-from_u8_bits">std.simd.f64x2.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1480" target="_blank" rel="noopener" title="std.simd.f64x2.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.from_u8_bits(v: simd<u8, 16>) -> simd<f64, 2>
```

Reinterprets raw little-endian bytes as `simd<f64, 2>` without canonicalizing NaN.

<div class="ref-item" id="std-simd-f64x2-lane"><a class="ref-name" href="#std-simd-f64x2-lane">std.simd.f64x2.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1488" target="_blank" rel="noopener" title="std.simd.f64x2.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.lane(v: simd<f64, 2>, i: u64) -> f64
```

<div class="ref-item" id="std-simd-f64x2-load"><a class="ref-name" href="#std-simd-f64x2-load">std.simd.f64x2.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1491" target="_blank" rel="noopener" title="std.simd.f64x2.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.load(bytes: [u8], at: u64) -> simd<f64, 2>
```

Unaligned 16-byte load of 2 `f64` lanes from `bytes[at..at + 16]`.

<div class="ref-item" id="std-simd-f64x2-load_slice"><a class="ref-name" href="#std-simd-f64x2-load_slice">std.simd.f64x2.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1494" target="_blank" rel="noopener" title="std.simd.f64x2.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.load_slice(xs: [f64], at: u64) -> simd<f64, 2>
```

Element-aligned load of 2 `f64` lanes from `xs[at..at + 2]`.

<div class="ref-item" id="std-simd-f64x2-max"><a class="ref-name" href="#std-simd-f64x2-max">std.simd.f64x2.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1528" target="_blank" rel="noopener" title="std.simd.f64x2.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.max(a: simd<f64, 2>, b: simd<f64, 2>) -> simd<f64, 2>
```

<div class="ref-item" id="std-simd-f64x2-min"><a class="ref-name" href="#std-simd-f64x2-min">std.simd.f64x2.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1526" target="_blank" rel="noopener" title="std.simd.f64x2.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.min(a: simd<f64, 2>, b: simd<f64, 2>) -> simd<f64, 2>
```

<div class="ref-item" id="std-simd-f64x2-mul"><a class="ref-name" href="#std-simd-f64x2-mul">std.simd.f64x2.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1511" target="_blank" rel="noopener" title="std.simd.f64x2.mul on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.mul(a: simd<f64, 2>, b: simd<f64, 2>) -> simd<f64, 2>
```

Lane-wise `a * b`.

<div class="ref-item" id="std-simd-f64x2-neg"><a class="ref-name" href="#std-simd-f64x2-neg">std.simd.f64x2.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1515" target="_blank" rel="noopener" title="std.simd.f64x2.neg on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.neg(v: simd<f64, 2>) -> simd<f64, 2>
```

Every lane negated.

<div class="ref-item" id="std-simd-f64x2-reduce_add"><a class="ref-name" href="#std-simd-f64x2-reduce_add">std.simd.f64x2.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1505" target="_blank" rel="noopener" title="std.simd.f64x2.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.reduce_add(v: simd<f64, 2>) -> f64
```

<div class="ref-item" id="std-simd-f64x2-reduce_max"><a class="ref-name" href="#std-simd-f64x2-reduce_max">std.simd.f64x2.reduce_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1539" target="_blank" rel="noopener" title="std.simd.f64x2.reduce_max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.reduce_max(v: simd<f64, 2>) -> f64
```

The largest lane, folding left from lane 0 (`if lane > acc { lane } else { acc }`): a NaN in
lane 0 is preserved, later NaNs are ignored, and the earlier lane wins ties (including `-0.0`
vs `+0.0`).

<div class="ref-item" id="std-simd-f64x2-reduce_min"><a class="ref-name" href="#std-simd-f64x2-reduce_min">std.simd.f64x2.reduce_min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1532" target="_blank" rel="noopener" title="std.simd.f64x2.reduce_min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.reduce_min(v: simd<f64, 2>) -> f64
```

The smallest lane, folding left from lane 0 (`if lane < acc { lane } else { acc }`): a NaN in
lane 0 is preserved, later NaNs are ignored, and the earlier lane wins ties (including `-0.0`
vs `+0.0`).

<div class="ref-item" id="std-simd-f64x2-select"><a class="ref-name" href="#std-simd-f64x2-select">std.simd.f64x2.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1501" target="_blank" rel="noopener" title="std.simd.f64x2.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.select(m: simd<bool, 2>, t: simd<f64, 2>, f: simd<f64, 2>) -> simd<f64, 2>
```

<div class="ref-item" id="std-simd-f64x2-splat"><a class="ref-name" href="#std-simd-f64x2-splat">std.simd.f64x2.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1486" target="_blank" rel="noopener" title="std.simd.f64x2.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.splat(x: f64) -> simd<f64, 2>
```

<div class="ref-item" id="std-simd-f64x2-sqrt"><a class="ref-name" href="#std-simd-f64x2-sqrt">std.simd.f64x2.sqrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1522" target="_blank" rel="noopener" title="std.simd.f64x2.sqrt on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.sqrt(v: simd<f64, 2>) -> simd<f64, 2>
```

Every lane's square root, correctly rounded.

<div class="ref-item" id="std-simd-f64x2-store"><a class="ref-name" href="#std-simd-f64x2-store">std.simd.f64x2.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1496" target="_blank" rel="noopener" title="std.simd.f64x2.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.store(v: simd<f64, 2>, mut dst: [u8], at: u64)
```

<div class="ref-item" id="std-simd-f64x2-store_slice"><a class="ref-name" href="#std-simd-f64x2-store_slice">std.simd.f64x2.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1499" target="_blank" rel="noopener" title="std.simd.f64x2.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.store_slice(v: simd<f64, 2>, mut dst: [f64], at: u64)
```

Element-aligned store of 2 `f64` lanes into `dst[at..at + 2]`.

<div class="ref-item" id="std-simd-f64x2-sub"><a class="ref-name" href="#std-simd-f64x2-sub">std.simd.f64x2.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1509" target="_blank" rel="noopener" title="std.simd.f64x2.sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.sub(a: simd<f64, 2>, b: simd<f64, 2>) -> simd<f64, 2>
```

Lane-wise `a - b`.

<div class="ref-item" id="std-simd-f64x2-to_array"><a class="ref-name" href="#std-simd-f64x2-to_array">std.simd.f64x2.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1476" target="_blank" rel="noopener" title="std.simd.f64x2.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.to_array(v: simd<f64, 2>) -> [f64; 2]
```

<div class="ref-item" id="std-simd-f64x2-to_bits"><a class="ref-name" href="#std-simd-f64x2-to_bits">std.simd.f64x2.to_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1482" target="_blank" rel="noopener" title="std.simd.f64x2.to_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.to_bits(v: simd<f64, 2>) -> simd<u64, 2>
```

Raw IEEE-754 bits of each lane, preserving `-0.0`, subnormals, and NaN payloads.

<div class="ref-item" id="std-simd-f64x2-to_u8_bits"><a class="ref-name" href="#std-simd-f64x2-to_u8_bits">std.simd.f64x2.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1478" target="_blank" rel="noopener" title="std.simd.f64x2.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x2.to_u8_bits(v: simd<f64, 2>) -> simd<u8, 16>
```

Reinterprets `v` as raw little-endian bytes, preserving all bits including NaN payloads.

<div class="ref-item" id="std-simd-f64x4-abs"><a class="ref-name" href="#std-simd-f64x4-abs">std.simd.f64x4.abs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1437" target="_blank" rel="noopener" title="std.simd.f64x4.abs on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.abs(v: simd<f64, 4>) -> simd<f64, 4>
```

Every lane's magnitude, the sign bit cleared as `fabs` clears it (so `-0.0` becomes `+0.0`).

<div class="ref-item" id="std-simd-f64x4-add"><a class="ref-name" href="#std-simd-f64x4-add">std.simd.f64x4.add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1420" target="_blank" rel="noopener" title="std.simd.f64x4.add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.add(a: simd<f64, 4>, b: simd<f64, 4>) -> simd<f64, 4>
```

Lane-wise `a + b`.

<div class="ref-item" id="std-simd-f64x4-clamp"><a class="ref-name" href="#std-simd-f64x4-clamp">std.simd.f64x4.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1470" target="_blank" rel="noopener" title="std.simd.f64x4.clamp on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.clamp(v: simd<f64, 4>, lo: f64, hi: f64) -> simd<f64, 4> requires lo <= hi
```

Every lane clamped into `lo..=hi` via `min(max(v, lo), hi)` (traps `requires_violation` when
`lo > hi` or either bound is NaN). On NaN lanes or signed-zero ties (`-0.0` vs `+0.0`), the
second operand (`b`) wins, so a NaN lane yields `lo` when `lo < hi` and `hi` when `lo == hi`
(e.g. `clamp(v, -0.0, +0.0)` yields `+0.0`, and `clamp(v, +0.0, -0.0)` yields `-0.0`).

<div class="ref-item" id="std-simd-f64x4-div"><a class="ref-name" href="#std-simd-f64x4-div">std.simd.f64x4.div</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1426" target="_blank" rel="noopener" title="std.simd.f64x4.div on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.div(a: simd<f64, 4>, b: simd<f64, 4>) -> simd<f64, 4>
```

Lane-wise `a / b`.

<div class="ref-item" id="std-simd-f64x4-fma"><a class="ref-name" href="#std-simd-f64x4-fma">std.simd.f64x4.fma</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1416" target="_blank" rel="noopener" title="std.simd.f64x4.fma on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.fma(a: simd<f64, 4>, b: simd<f64, 4>, c: simd<f64, 4>) -> simd<f64, 4>
```

<div class="ref-item" id="std-simd-f64x4-from_array"><a class="ref-name" href="#std-simd-f64x4-from_array">std.simd.f64x4.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1387" target="_blank" rel="noopener" title="std.simd.f64x4.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.from_array(a: [f64; 4]) -> simd<f64, 4>
```

<div class="ref-item" id="std-simd-f64x4-from_bits"><a class="ref-name" href="#std-simd-f64x4-from_bits">std.simd.f64x4.from_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1397" target="_blank" rel="noopener" title="std.simd.f64x4.from_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.from_bits(v: simd<u64, 4>) -> simd<f64, 4>
```

Reinterprets each lane's raw IEEE-754 bits as `f64` without canonicalizing NaN.

<div class="ref-item" id="std-simd-f64x4-from_u8_bits"><a class="ref-name" href="#std-simd-f64x4-from_u8_bits">std.simd.f64x4.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1393" target="_blank" rel="noopener" title="std.simd.f64x4.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.from_u8_bits(v: simd<u8, 32>) -> simd<f64, 4>
```

Reinterprets raw little-endian bytes as `simd<f64, 4>` without canonicalizing NaN.

<div class="ref-item" id="std-simd-f64x4-lane"><a class="ref-name" href="#std-simd-f64x4-lane">std.simd.f64x4.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1401" target="_blank" rel="noopener" title="std.simd.f64x4.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.lane(v: simd<f64, 4>, i: u64) -> f64
```

<div class="ref-item" id="std-simd-f64x4-load"><a class="ref-name" href="#std-simd-f64x4-load">std.simd.f64x4.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1404" target="_blank" rel="noopener" title="std.simd.f64x4.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.load(bytes: [u8], at: u64) -> simd<f64, 4>
```

Unaligned 32-byte load of 4 `f64` lanes from `bytes[at..at + 32]`.

<div class="ref-item" id="std-simd-f64x4-load_slice"><a class="ref-name" href="#std-simd-f64x4-load_slice">std.simd.f64x4.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1407" target="_blank" rel="noopener" title="std.simd.f64x4.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.load_slice(xs: [f64], at: u64) -> simd<f64, 4>
```

Element-aligned load of 4 `f64` lanes from `xs[at..at + 4]`.

<div class="ref-item" id="std-simd-f64x4-max"><a class="ref-name" href="#std-simd-f64x4-max">std.simd.f64x4.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1446" target="_blank" rel="noopener" title="std.simd.f64x4.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.max(a: simd<f64, 4>, b: simd<f64, 4>) -> simd<f64, 4>
```

The larger lane of each pair (`select(a > b, a, b)`): a NaN operand or tie (including `-0.0` vs `+0.0`) is not strictly ordered, so `b` wins.

<div class="ref-item" id="std-simd-f64x4-min"><a class="ref-name" href="#std-simd-f64x4-min">std.simd.f64x4.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1443" target="_blank" rel="noopener" title="std.simd.f64x4.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.min(a: simd<f64, 4>, b: simd<f64, 4>) -> simd<f64, 4>
```

The smaller lane of each pair (`select(a < b, a, b)`): a NaN operand or tie (including `-0.0` vs `+0.0`) is not strictly ordered, so `b` wins.

<div class="ref-item" id="std-simd-f64x4-mul"><a class="ref-name" href="#std-simd-f64x4-mul">std.simd.f64x4.mul</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1424" target="_blank" rel="noopener" title="std.simd.f64x4.mul on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.mul(a: simd<f64, 4>, b: simd<f64, 4>) -> simd<f64, 4>
```

Lane-wise `a * b`.

<div class="ref-item" id="std-simd-f64x4-neg"><a class="ref-name" href="#std-simd-f64x4-neg">std.simd.f64x4.neg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1428" target="_blank" rel="noopener" title="std.simd.f64x4.neg on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.neg(v: simd<f64, 4>) -> simd<f64, 4>
```

Every lane negated.

<div class="ref-item" id="std-simd-f64x4-reduce_add"><a class="ref-name" href="#std-simd-f64x4-reduce_add">std.simd.f64x4.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1418" target="_blank" rel="noopener" title="std.simd.f64x4.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.reduce_add(v: simd<f64, 4>) -> f64
```

<div class="ref-item" id="std-simd-f64x4-reduce_max"><a class="ref-name" href="#std-simd-f64x4-reduce_max">std.simd.f64x4.reduce_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1460" target="_blank" rel="noopener" title="std.simd.f64x4.reduce_max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.reduce_max(v: simd<f64, 4>) -> f64
```

The largest lane, folding left from lane 0 (`if lane > acc { lane } else { acc }`): a NaN in
lane 0 is preserved, later NaNs are ignored, and the earlier lane wins ties (including `-0.0`
vs `+0.0`).

<div class="ref-item" id="std-simd-f64x4-reduce_min"><a class="ref-name" href="#std-simd-f64x4-reduce_min">std.simd.f64x4.reduce_min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1451" target="_blank" rel="noopener" title="std.simd.f64x4.reduce_min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.reduce_min(v: simd<f64, 4>) -> f64
```

The smallest lane, folding left from lane 0 (`if lane < acc { lane } else { acc }`): a NaN in
lane 0 is preserved, later NaNs are ignored, and the earlier lane wins ties (including `-0.0`
vs `+0.0`).

<div class="ref-item" id="std-simd-f64x4-select"><a class="ref-name" href="#std-simd-f64x4-select">std.simd.f64x4.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1414" target="_blank" rel="noopener" title="std.simd.f64x4.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.select(m: simd<bool, 4>, t: simd<f64, 4>, f: simd<f64, 4>) -> simd<f64, 4>
```

<div class="ref-item" id="std-simd-f64x4-splat"><a class="ref-name" href="#std-simd-f64x4-splat">std.simd.f64x4.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1399" target="_blank" rel="noopener" title="std.simd.f64x4.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.splat(x: f64) -> simd<f64, 4>
```

<div class="ref-item" id="std-simd-f64x4-sqrt"><a class="ref-name" href="#std-simd-f64x4-sqrt">std.simd.f64x4.sqrt</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1431" target="_blank" rel="noopener" title="std.simd.f64x4.sqrt on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.sqrt(v: simd<f64, 4>) -> simd<f64, 4>
```

Every lane's square root, correctly rounded.

<div class="ref-item" id="std-simd-f64x4-store"><a class="ref-name" href="#std-simd-f64x4-store">std.simd.f64x4.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1409" target="_blank" rel="noopener" title="std.simd.f64x4.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.store(v: simd<f64, 4>, mut dst: [u8], at: u64)
```

<div class="ref-item" id="std-simd-f64x4-store_slice"><a class="ref-name" href="#std-simd-f64x4-store_slice">std.simd.f64x4.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1412" target="_blank" rel="noopener" title="std.simd.f64x4.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.store_slice(v: simd<f64, 4>, mut dst: [f64], at: u64)
```

Element-aligned store of 4 `f64` lanes into `dst[at..at + 4]`.

<div class="ref-item" id="std-simd-f64x4-sub"><a class="ref-name" href="#std-simd-f64x4-sub">std.simd.f64x4.sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1422" target="_blank" rel="noopener" title="std.simd.f64x4.sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.sub(a: simd<f64, 4>, b: simd<f64, 4>) -> simd<f64, 4>
```

Lane-wise `a - b`.

<div class="ref-item" id="std-simd-f64x4-to_array"><a class="ref-name" href="#std-simd-f64x4-to_array">std.simd.f64x4.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1389" target="_blank" rel="noopener" title="std.simd.f64x4.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.to_array(v: simd<f64, 4>) -> [f64; 4]
```

<div class="ref-item" id="std-simd-f64x4-to_bits"><a class="ref-name" href="#std-simd-f64x4-to_bits">std.simd.f64x4.to_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1395" target="_blank" rel="noopener" title="std.simd.f64x4.to_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.to_bits(v: simd<f64, 4>) -> simd<u64, 4>
```

Raw IEEE-754 bits of each lane, preserving `-0.0`, subnormals, and NaN payloads.

<div class="ref-item" id="std-simd-f64x4-to_u8_bits"><a class="ref-name" href="#std-simd-f64x4-to_u8_bits">std.simd.f64x4.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1391" target="_blank" rel="noopener" title="std.simd.f64x4.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.f64x4.to_u8_bits(v: simd<f64, 4>) -> simd<u8, 32>
```

Reinterprets `v` as raw little-endian bytes, preserving all bits including NaN payloads.

<div class="ref-item" id="std-simd-i16x16-from_array"><a class="ref-name" href="#std-simd-i16x16-from_array">std.simd.i16x16.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L583" target="_blank" rel="noopener" title="std.simd.i16x16.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.from_array(a: [i16; 16]) -> simd<i16, 16>
```

<div class="ref-item" id="std-simd-i16x16-from_u8_bits"><a class="ref-name" href="#std-simd-i16x16-from_u8_bits">std.simd.i16x16.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L588" target="_blank" rel="noopener" title="std.simd.i16x16.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.from_u8_bits(v: simd<u8, 32>) -> simd<i16, 16>
```

Reinterprets raw little-endian bytes as `simd<i16, 16>`.

<div class="ref-item" id="std-simd-i16x16-lane"><a class="ref-name" href="#std-simd-i16x16-lane">std.simd.i16x16.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L590" target="_blank" rel="noopener" title="std.simd.i16x16.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.lane(v: simd<i16, 16>, i: u64) -> i16
```

Lane `i`. Traps `bounds_check` unless `i < 16`.

<div class="ref-item" id="std-simd-i16x16-load"><a class="ref-name" href="#std-simd-i16x16-load">std.simd.i16x16.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L592" target="_blank" rel="noopener" title="std.simd.i16x16.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.load(bytes: [u8], at: u64) -> simd<i16, 16>
```

Unaligned 32-byte little-endian load of 16 `i16` lanes from `bytes[at..at + 32]`.

<div class="ref-item" id="std-simd-i16x16-load_slice"><a class="ref-name" href="#std-simd-i16x16-load_slice">std.simd.i16x16.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L596" target="_blank" rel="noopener" title="std.simd.i16x16.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.load_slice(xs: [i16], at: u64) -> simd<i16, 16>
```

Element-aligned load of 16 `i16` lanes from `xs[at..at + 16]`.

<div class="ref-item" id="std-simd-i16x16-madd"><a class="ref-name" href="#std-simd-i16x16-madd">std.simd.i16x16.madd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L611" target="_blank" rel="noopener" title="std.simd.i16x16.madd on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.madd(a: simd<i16, 16>, b: simd<i16, 16>) -> simd<i32, 8>
```

Adjacent `i16` pairs multiplied in `i32` and added modulo 2^32: lane `k` is
`a[2 * k] * b[2 * k] + a[2 * k + 1] * b[2 * k + 1]`, lowering to one 256-bit `VPMADDWD`
on AVX2 and `SMULL`/`SMLAL` on ARM64 NEON.

<div class="ref-item" id="std-simd-i16x16-max"><a class="ref-name" href="#std-simd-i16x16-max">std.simd.i16x16.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L605" target="_blank" rel="noopener" title="std.simd.i16x16.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.max(a: simd<i16, 16>, b: simd<i16, 16>) -> simd<i16, 16>
```

<div class="ref-item" id="std-simd-i16x16-min"><a class="ref-name" href="#std-simd-i16x16-min">std.simd.i16x16.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L604" target="_blank" rel="noopener" title="std.simd.i16x16.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.min(a: simd<i16, 16>, b: simd<i16, 16>) -> simd<i16, 16>
```

<div class="ref-item" id="std-simd-i16x16-reduce_add"><a class="ref-name" href="#std-simd-i16x16-reduce_add">std.simd.i16x16.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L600" target="_blank" rel="noopener" title="std.simd.i16x16.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.reduce_add(v: simd<i16, 16>) -> i16
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-i16x16-sat_add"><a class="ref-name" href="#std-simd-i16x16-sat_add">std.simd.i16x16.sat_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L601" target="_blank" rel="noopener" title="std.simd.i16x16.sat_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.sat_add(a: simd<i16, 16>, b: simd<i16, 16>) -> simd<i16, 16>
```

<div class="ref-item" id="std-simd-i16x16-sat_sub"><a class="ref-name" href="#std-simd-i16x16-sat_sub">std.simd.i16x16.sat_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L602" target="_blank" rel="noopener" title="std.simd.i16x16.sat_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.sat_sub(a: simd<i16, 16>, b: simd<i16, 16>) -> simd<i16, 16>
```

<div class="ref-item" id="std-simd-i16x16-select"><a class="ref-name" href="#std-simd-i16x16-select">std.simd.i16x16.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L603" target="_blank" rel="noopener" title="std.simd.i16x16.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.select(m: simd<bool, 16>, t: simd<i16, 16>, f: simd<i16, 16>) -> simd<i16, 16>
```

<div class="ref-item" id="std-simd-i16x16-splat"><a class="ref-name" href="#std-simd-i16x16-splat">std.simd.i16x16.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L582" target="_blank" rel="noopener" title="std.simd.i16x16.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.splat(x: i16) -> simd<i16, 16>
```

<div class="ref-item" id="std-simd-i16x16-store"><a class="ref-name" href="#std-simd-i16x16-store">std.simd.i16x16.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L594" target="_blank" rel="noopener" title="std.simd.i16x16.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.store(v: simd<i16, 16>, mut dst: [u8], at: u64)
```

Unaligned 32-byte little-endian store of 16 `i16` lanes into `dst[at..at + 32]`.

<div class="ref-item" id="std-simd-i16x16-store_slice"><a class="ref-name" href="#std-simd-i16x16-store_slice">std.simd.i16x16.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L598" target="_blank" rel="noopener" title="std.simd.i16x16.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.store_slice(v: simd<i16, 16>, mut dst: [i16], at: u64)
```

Element-aligned store of 16 `i16` lanes into `dst[at..at + 16]`.

<div class="ref-item" id="std-simd-i16x16-to_array"><a class="ref-name" href="#std-simd-i16x16-to_array">std.simd.i16x16.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L584" target="_blank" rel="noopener" title="std.simd.i16x16.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.to_array(v: simd<i16, 16>) -> [i16; 16]
```

<div class="ref-item" id="std-simd-i16x16-to_u8_bits"><a class="ref-name" href="#std-simd-i16x16-to_u8_bits">std.simd.i16x16.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L586" target="_blank" rel="noopener" title="std.simd.i16x16.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.to_u8_bits(v: simd<i16, 16>) -> simd<u8, 32>
```

Reinterprets `v` as raw little-endian bytes.

<div class="ref-item" id="std-simd-i16x16-widen_i8"><a class="ref-name" href="#std-simd-i16x16-widen_i8">std.simd.i16x16.widen_i8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L615" target="_blank" rel="noopener" title="std.simd.i16x16.widen_i8 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.widen_i8(v: simd<i8, 16>) -> simd<i16, 16>
```

Sign-extend 16 `i8` lanes into 16 `i16` lanes (`VPMOVSXBW` on AVX2, `SSHLL` on NEON).

<div class="ref-item" id="std-simd-i16x16-widen_u8"><a class="ref-name" href="#std-simd-i16x16-widen_u8">std.simd.i16x16.widen_u8</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L613" target="_blank" rel="noopener" title="std.simd.i16x16.widen_u8 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.widen_u8(v: simd<u8, 16>) -> simd<i16, 16>
```

Zero-extend 16 `u8` lanes into 16 `i16` lanes (`VPMOVZXBW` on AVX2, `USHLL` on NEON).

<div class="ref-item" id="std-simd-i16x16-wrapping_add"><a class="ref-name" href="#std-simd-i16x16-wrapping_add">std.simd.i16x16.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L606" target="_blank" rel="noopener" title="std.simd.i16x16.wrapping_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.wrapping_add(a: simd<i16, 16>, b: simd<i16, 16>) -> simd<i16, 16>
```

<div class="ref-item" id="std-simd-i16x16-wrapping_sub"><a class="ref-name" href="#std-simd-i16x16-wrapping_sub">std.simd.i16x16.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L607" target="_blank" rel="noopener" title="std.simd.i16x16.wrapping_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x16.wrapping_sub(a: simd<i16, 16>, b: simd<i16, 16>) -> simd<i16, 16>
```

<div class="ref-item" id="std-simd-i16x8-from_array"><a class="ref-name" href="#std-simd-i16x8-from_array">std.simd.i16x8.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L552" target="_blank" rel="noopener" title="std.simd.i16x8.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.from_array(a: [i16; 8]) -> simd<i16, 8>
```

<div class="ref-item" id="std-simd-i16x8-from_u8_bits"><a class="ref-name" href="#std-simd-i16x8-from_u8_bits">std.simd.i16x8.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L557" target="_blank" rel="noopener" title="std.simd.i16x8.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.from_u8_bits(v: simd<u8, 16>) -> simd<i16, 8>
```

Reinterprets raw little-endian bytes as `simd<i16, 8>`.

<div class="ref-item" id="std-simd-i16x8-lane"><a class="ref-name" href="#std-simd-i16x8-lane">std.simd.i16x8.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L559" target="_blank" rel="noopener" title="std.simd.i16x8.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.lane(v: simd<i16, 8>, i: u64) -> i16
```

Lane `i`. Traps `bounds_check` unless `i < 8`.

<div class="ref-item" id="std-simd-i16x8-load"><a class="ref-name" href="#std-simd-i16x8-load">std.simd.i16x8.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L561" target="_blank" rel="noopener" title="std.simd.i16x8.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.load(bytes: [u8], at: u64) -> simd<i16, 8>
```

Unaligned 16-byte little-endian load of 8 `i16` lanes from `bytes[at..at + 16]`.

<div class="ref-item" id="std-simd-i16x8-load_slice"><a class="ref-name" href="#std-simd-i16x8-load_slice">std.simd.i16x8.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L565" target="_blank" rel="noopener" title="std.simd.i16x8.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.load_slice(xs: [i16], at: u64) -> simd<i16, 8>
```

Element-aligned load of 8 `i16` lanes from `xs[at..at + 8]`.

<div class="ref-item" id="std-simd-i16x8-madd"><a class="ref-name" href="#std-simd-i16x8-madd">std.simd.i16x8.madd</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L580" target="_blank" rel="noopener" title="std.simd.i16x8.madd on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.madd(a: simd<i16, 8>, b: simd<i16, 8>) -> simd<i32, 4>
```

Adjacent `i16` pairs multiplied in `i32` and added modulo 2^32: lane `k` is
`a[2 * k] * b[2 * k] + a[2 * k + 1] * b[2 * k + 1]`, matching x86 `VPMADDWD` (including
`(-32768) * (-32768) * 2 == -2147483648`) and lowering to NEON `SMULL`/`SMLAL` on ARM64.

<div class="ref-item" id="std-simd-i16x8-max"><a class="ref-name" href="#std-simd-i16x8-max">std.simd.i16x8.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L574" target="_blank" rel="noopener" title="std.simd.i16x8.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.max(a: simd<i16, 8>, b: simd<i16, 8>) -> simd<i16, 8>
```

<div class="ref-item" id="std-simd-i16x8-min"><a class="ref-name" href="#std-simd-i16x8-min">std.simd.i16x8.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L573" target="_blank" rel="noopener" title="std.simd.i16x8.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.min(a: simd<i16, 8>, b: simd<i16, 8>) -> simd<i16, 8>
```

<div class="ref-item" id="std-simd-i16x8-reduce_add"><a class="ref-name" href="#std-simd-i16x8-reduce_add">std.simd.i16x8.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L569" target="_blank" rel="noopener" title="std.simd.i16x8.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.reduce_add(v: simd<i16, 8>) -> i16
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-i16x8-sat_add"><a class="ref-name" href="#std-simd-i16x8-sat_add">std.simd.i16x8.sat_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L570" target="_blank" rel="noopener" title="std.simd.i16x8.sat_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.sat_add(a: simd<i16, 8>, b: simd<i16, 8>) -> simd<i16, 8>
```

<div class="ref-item" id="std-simd-i16x8-sat_sub"><a class="ref-name" href="#std-simd-i16x8-sat_sub">std.simd.i16x8.sat_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L571" target="_blank" rel="noopener" title="std.simd.i16x8.sat_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.sat_sub(a: simd<i16, 8>, b: simd<i16, 8>) -> simd<i16, 8>
```

<div class="ref-item" id="std-simd-i16x8-select"><a class="ref-name" href="#std-simd-i16x8-select">std.simd.i16x8.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L572" target="_blank" rel="noopener" title="std.simd.i16x8.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.select(m: simd<bool, 8>, t: simd<i16, 8>, f: simd<i16, 8>) -> simd<i16, 8>
```

<div class="ref-item" id="std-simd-i16x8-splat"><a class="ref-name" href="#std-simd-i16x8-splat">std.simd.i16x8.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L551" target="_blank" rel="noopener" title="std.simd.i16x8.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.splat(x: i16) -> simd<i16, 8>
```

<div class="ref-item" id="std-simd-i16x8-store"><a class="ref-name" href="#std-simd-i16x8-store">std.simd.i16x8.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L563" target="_blank" rel="noopener" title="std.simd.i16x8.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.store(v: simd<i16, 8>, mut dst: [u8], at: u64)
```

Unaligned 16-byte little-endian store of 8 `i16` lanes into `dst[at..at + 16]`.

<div class="ref-item" id="std-simd-i16x8-store_slice"><a class="ref-name" href="#std-simd-i16x8-store_slice">std.simd.i16x8.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L567" target="_blank" rel="noopener" title="std.simd.i16x8.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.store_slice(v: simd<i16, 8>, mut dst: [i16], at: u64)
```

Element-aligned store of 8 `i16` lanes into `dst[at..at + 8]`.

<div class="ref-item" id="std-simd-i16x8-to_array"><a class="ref-name" href="#std-simd-i16x8-to_array">std.simd.i16x8.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L553" target="_blank" rel="noopener" title="std.simd.i16x8.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.to_array(v: simd<i16, 8>) -> [i16; 8]
```

<div class="ref-item" id="std-simd-i16x8-to_u8_bits"><a class="ref-name" href="#std-simd-i16x8-to_u8_bits">std.simd.i16x8.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L555" target="_blank" rel="noopener" title="std.simd.i16x8.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.to_u8_bits(v: simd<i16, 8>) -> simd<u8, 16>
```

Reinterprets `v` as raw little-endian bytes.

<div class="ref-item" id="std-simd-i16x8-wrapping_add"><a class="ref-name" href="#std-simd-i16x8-wrapping_add">std.simd.i16x8.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L575" target="_blank" rel="noopener" title="std.simd.i16x8.wrapping_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.wrapping_add(a: simd<i16, 8>, b: simd<i16, 8>) -> simd<i16, 8>
```

<div class="ref-item" id="std-simd-i16x8-wrapping_sub"><a class="ref-name" href="#std-simd-i16x8-wrapping_sub">std.simd.i16x8.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L576" target="_blank" rel="noopener" title="std.simd.i16x8.wrapping_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i16x8.wrapping_sub(a: simd<i16, 8>, b: simd<i16, 8>) -> simd<i16, 8>
```

<div class="ref-item" id="std-simd-i32x16-clamp"><a class="ref-name" href="#std-simd-i32x16-clamp">std.simd.i32x16.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L811" target="_blank" rel="noopener" title="std.simd.i32x16.clamp on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x16.clamp(v: simd<i32, 16>, lo: i32, hi: i32) -> simd<i32, 16> requires lo <= hi
```

<div class="ref-item" id="std-simd-i32x16-from_array"><a class="ref-name" href="#std-simd-i32x16-from_array">std.simd.i32x16.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L789" target="_blank" rel="noopener" title="std.simd.i32x16.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x16.from_array(a: [i32; 16]) -> simd<i32, 16>
```

<div class="ref-item" id="std-simd-i32x16-from_u8_bits"><a class="ref-name" href="#std-simd-i32x16-from_u8_bits">std.simd.i32x16.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L794" target="_blank" rel="noopener" title="std.simd.i32x16.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x16.from_u8_bits(v: simd<u8, 64>) -> simd<i32, 16>
```

Reinterprets raw little-endian bytes as `simd<i32, 16>`.

<div class="ref-item" id="std-simd-i32x16-lane"><a class="ref-name" href="#std-simd-i32x16-lane">std.simd.i32x16.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L796" target="_blank" rel="noopener" title="std.simd.i32x16.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x16.lane(v: simd<i32, 16>, i: u64) -> i32
```

Lane `i`. Traps `bounds_check` unless `i < 16`.

<div class="ref-item" id="std-simd-i32x16-load"><a class="ref-name" href="#std-simd-i32x16-load">std.simd.i32x16.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L798" target="_blank" rel="noopener" title="std.simd.i32x16.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x16.load(bytes: [u8], at: u64) -> simd<i32, 16>
```

Unaligned 64-byte load of 16 `i32` lanes from `bytes[at..at + 64]`.

<div class="ref-item" id="std-simd-i32x16-load_slice"><a class="ref-name" href="#std-simd-i32x16-load_slice">std.simd.i32x16.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L802" target="_blank" rel="noopener" title="std.simd.i32x16.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x16.load_slice(xs: [i32], at: u64) -> simd<i32, 16>
```

Element-aligned load of 16 `i32` lanes from `xs[at..at + 16]`.

<div class="ref-item" id="std-simd-i32x16-max"><a class="ref-name" href="#std-simd-i32x16-max">std.simd.i32x16.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L810" target="_blank" rel="noopener" title="std.simd.i32x16.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x16.max(a: simd<i32, 16>, b: simd<i32, 16>) -> simd<i32, 16>
```

<div class="ref-item" id="std-simd-i32x16-min"><a class="ref-name" href="#std-simd-i32x16-min">std.simd.i32x16.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L809" target="_blank" rel="noopener" title="std.simd.i32x16.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x16.min(a: simd<i32, 16>, b: simd<i32, 16>) -> simd<i32, 16>
```

<div class="ref-item" id="std-simd-i32x16-reduce_add"><a class="ref-name" href="#std-simd-i32x16-reduce_add">std.simd.i32x16.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L806" target="_blank" rel="noopener" title="std.simd.i32x16.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x16.reduce_add(v: simd<i32, 16>) -> i32
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-i32x16-select"><a class="ref-name" href="#std-simd-i32x16-select">std.simd.i32x16.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L808" target="_blank" rel="noopener" title="std.simd.i32x16.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x16.select(m: simd<bool, 16>, t: simd<i32, 16>, f: simd<i32, 16>) -> simd<i32, 16>
```

Per-lane select: `t` where `m` is true, `f` where false.

<div class="ref-item" id="std-simd-i32x16-splat"><a class="ref-name" href="#std-simd-i32x16-splat">std.simd.i32x16.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L788" target="_blank" rel="noopener" title="std.simd.i32x16.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x16.splat(x: i32) -> simd<i32, 16>
```

<div class="ref-item" id="std-simd-i32x16-store"><a class="ref-name" href="#std-simd-i32x16-store">std.simd.i32x16.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L800" target="_blank" rel="noopener" title="std.simd.i32x16.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x16.store(v: simd<i32, 16>, mut dst: [u8], at: u64)
```

Unaligned 64-byte store of 16 `i32` lanes into `dst[at..at + 64]`.

<div class="ref-item" id="std-simd-i32x16-store_slice"><a class="ref-name" href="#std-simd-i32x16-store_slice">std.simd.i32x16.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L804" target="_blank" rel="noopener" title="std.simd.i32x16.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x16.store_slice(v: simd<i32, 16>, mut dst: [i32], at: u64)
```

Element-aligned store of 16 `i32` lanes into `dst[at..at + 16]`.

<div class="ref-item" id="std-simd-i32x16-to_array"><a class="ref-name" href="#std-simd-i32x16-to_array">std.simd.i32x16.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L790" target="_blank" rel="noopener" title="std.simd.i32x16.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x16.to_array(v: simd<i32, 16>) -> [i32; 16]
```

<div class="ref-item" id="std-simd-i32x16-to_u8_bits"><a class="ref-name" href="#std-simd-i32x16-to_u8_bits">std.simd.i32x16.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L792" target="_blank" rel="noopener" title="std.simd.i32x16.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x16.to_u8_bits(v: simd<i32, 16>) -> simd<u8, 64>
```

Reinterprets `v` as raw little-endian bytes.

<div class="ref-item" id="std-simd-i32x16-wrapping_add"><a class="ref-name" href="#std-simd-i32x16-wrapping_add">std.simd.i32x16.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L814" target="_blank" rel="noopener" title="std.simd.i32x16.wrapping_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x16.wrapping_add(a: simd<i32, 16>, b: simd<i32, 16>) -> simd<i32, 16>
```

<div class="ref-item" id="std-simd-i32x16-wrapping_sub"><a class="ref-name" href="#std-simd-i32x16-wrapping_sub">std.simd.i32x16.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L815" target="_blank" rel="noopener" title="std.simd.i32x16.wrapping_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x16.wrapping_sub(a: simd<i32, 16>, b: simd<i32, 16>) -> simd<i32, 16>
```

<div class="ref-item" id="std-simd-i32x4-clamp"><a class="ref-name" href="#std-simd-i32x4-clamp">std.simd.i32x4.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L732" target="_blank" rel="noopener" title="std.simd.i32x4.clamp on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.clamp(v: simd<i32, 4>, lo: i32, hi: i32) -> simd<i32, 4> requires lo <= hi
```

<div class="ref-item" id="std-simd-i32x4-from_array"><a class="ref-name" href="#std-simd-i32x4-from_array">std.simd.i32x4.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L714" target="_blank" rel="noopener" title="std.simd.i32x4.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.from_array(a: [i32; 4]) -> simd<i32, 4>
```

<div class="ref-item" id="std-simd-i32x4-from_u8_bits"><a class="ref-name" href="#std-simd-i32x4-from_u8_bits">std.simd.i32x4.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L719" target="_blank" rel="noopener" title="std.simd.i32x4.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.from_u8_bits(v: simd<u8, 16>) -> simd<i32, 4>
```

Reinterprets raw little-endian bytes as `simd<i32, 4>`.

<div class="ref-item" id="std-simd-i32x4-lane"><a class="ref-name" href="#std-simd-i32x4-lane">std.simd.i32x4.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L721" target="_blank" rel="noopener" title="std.simd.i32x4.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.lane(v: simd<i32, 4>, i: u64) -> i32
```

Lane `i`. Traps `bounds_check` unless `i < 4`.

<div class="ref-item" id="std-simd-i32x4-load"><a class="ref-name" href="#std-simd-i32x4-load">std.simd.i32x4.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L723" target="_blank" rel="noopener" title="std.simd.i32x4.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.load(bytes: [u8], at: u64) -> simd<i32, 4>
```

Unaligned 16-byte load of 4 `i32` lanes from `bytes[at..at + 16]`.

<div class="ref-item" id="std-simd-i32x4-load_slice"><a class="ref-name" href="#std-simd-i32x4-load_slice">std.simd.i32x4.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L709" target="_blank" rel="noopener" title="std.simd.i32x4.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.load_slice(xs: [i32], at: u64) -> simd<i32, 4>
```

Element-aligned load of 4 `i32` lanes from `xs[at..at + 4]`.

<div class="ref-item" id="std-simd-i32x4-max"><a class="ref-name" href="#std-simd-i32x4-max">std.simd.i32x4.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L731" target="_blank" rel="noopener" title="std.simd.i32x4.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.max(a: simd<i32, 4>, b: simd<i32, 4>) -> simd<i32, 4>
```

<div class="ref-item" id="std-simd-i32x4-min"><a class="ref-name" href="#std-simd-i32x4-min">std.simd.i32x4.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L730" target="_blank" rel="noopener" title="std.simd.i32x4.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.min(a: simd<i32, 4>, b: simd<i32, 4>) -> simd<i32, 4>
```

<div class="ref-item" id="std-simd-i32x4-reduce_add"><a class="ref-name" href="#std-simd-i32x4-reduce_add">std.simd.i32x4.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L727" target="_blank" rel="noopener" title="std.simd.i32x4.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.reduce_add(v: simd<i32, 4>) -> i32
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-i32x4-select"><a class="ref-name" href="#std-simd-i32x4-select">std.simd.i32x4.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L729" target="_blank" rel="noopener" title="std.simd.i32x4.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.select(m: simd<bool, 4>, t: simd<i32, 4>, f: simd<i32, 4>) -> simd<i32, 4>
```

Per-lane select: `t` where `m` is true, `f` where false.

<div class="ref-item" id="std-simd-i32x4-splat"><a class="ref-name" href="#std-simd-i32x4-splat">std.simd.i32x4.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L713" target="_blank" rel="noopener" title="std.simd.i32x4.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.splat(x: i32) -> simd<i32, 4>
```

<div class="ref-item" id="std-simd-i32x4-store"><a class="ref-name" href="#std-simd-i32x4-store">std.simd.i32x4.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L725" target="_blank" rel="noopener" title="std.simd.i32x4.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.store(v: simd<i32, 4>, mut dst: [u8], at: u64)
```

Unaligned 16-byte store of 4 `i32` lanes into `dst[at..at + 16]`.

<div class="ref-item" id="std-simd-i32x4-store_slice"><a class="ref-name" href="#std-simd-i32x4-store_slice">std.simd.i32x4.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L711" target="_blank" rel="noopener" title="std.simd.i32x4.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.store_slice(v: simd<i32, 4>, mut dst: [i32], at: u64)
```

Element-aligned store of 4 `i32` lanes into `dst[at..at + 4]`.

<div class="ref-item" id="std-simd-i32x4-to_array"><a class="ref-name" href="#std-simd-i32x4-to_array">std.simd.i32x4.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L715" target="_blank" rel="noopener" title="std.simd.i32x4.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.to_array(v: simd<i32, 4>) -> [i32; 4]
```

<div class="ref-item" id="std-simd-i32x4-to_f32"><a class="ref-name" href="#std-simd-i32x4-to_f32">std.simd.i32x4.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L738" target="_blank" rel="noopener" title="std.simd.i32x4.to_f32 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.to_f32(v: simd<i32, 4>) -> simd<f32, 4>
```

Convert each `i32` lane to `f32` with IEEE-754 round-to-nearest-even (matching [`std.i32.to_f32`](std-num.html#std-i32-to_f32)).

<div class="ref-item" id="std-simd-i32x4-to_u8_bits"><a class="ref-name" href="#std-simd-i32x4-to_u8_bits">std.simd.i32x4.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L717" target="_blank" rel="noopener" title="std.simd.i32x4.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.to_u8_bits(v: simd<i32, 4>) -> simd<u8, 16>
```

Reinterprets `v` as raw little-endian bytes.

<div class="ref-item" id="std-simd-i32x4-wrapping_add"><a class="ref-name" href="#std-simd-i32x4-wrapping_add">std.simd.i32x4.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L735" target="_blank" rel="noopener" title="std.simd.i32x4.wrapping_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.wrapping_add(a: simd<i32, 4>, b: simd<i32, 4>) -> simd<i32, 4>
```

<div class="ref-item" id="std-simd-i32x4-wrapping_sub"><a class="ref-name" href="#std-simd-i32x4-wrapping_sub">std.simd.i32x4.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L736" target="_blank" rel="noopener" title="std.simd.i32x4.wrapping_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x4.wrapping_sub(a: simd<i32, 4>, b: simd<i32, 4>) -> simd<i32, 4>
```

<div class="ref-item" id="std-simd-i32x8-clamp"><a class="ref-name" href="#std-simd-i32x8-clamp">std.simd.i32x8.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L766" target="_blank" rel="noopener" title="std.simd.i32x8.clamp on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.clamp(v: simd<i32, 8>, lo: i32, hi: i32) -> simd<i32, 8> requires lo <= hi
```

<div class="ref-item" id="std-simd-i32x8-from_array"><a class="ref-name" href="#std-simd-i32x8-from_array">std.simd.i32x8.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L744" target="_blank" rel="noopener" title="std.simd.i32x8.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.from_array(a: [i32; 8]) -> simd<i32, 8>
```

<div class="ref-item" id="std-simd-i32x8-from_u8_bits"><a class="ref-name" href="#std-simd-i32x8-from_u8_bits">std.simd.i32x8.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L749" target="_blank" rel="noopener" title="std.simd.i32x8.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.from_u8_bits(v: simd<u8, 32>) -> simd<i32, 8>
```

Reinterprets raw little-endian bytes as `simd<i32, 8>`.

<div class="ref-item" id="std-simd-i32x8-lane"><a class="ref-name" href="#std-simd-i32x8-lane">std.simd.i32x8.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L751" target="_blank" rel="noopener" title="std.simd.i32x8.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.lane(v: simd<i32, 8>, i: u64) -> i32
```

Lane `i`. Traps `bounds_check` unless `i < 8`.

<div class="ref-item" id="std-simd-i32x8-load"><a class="ref-name" href="#std-simd-i32x8-load">std.simd.i32x8.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L753" target="_blank" rel="noopener" title="std.simd.i32x8.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.load(bytes: [u8], at: u64) -> simd<i32, 8>
```

Unaligned 32-byte load of 8 `i32` lanes from `bytes[at..at + 32]`.

<div class="ref-item" id="std-simd-i32x8-load_slice"><a class="ref-name" href="#std-simd-i32x8-load_slice">std.simd.i32x8.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L757" target="_blank" rel="noopener" title="std.simd.i32x8.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.load_slice(xs: [i32], at: u64) -> simd<i32, 8>
```

Element-aligned load of 8 `i32` lanes from `xs[at..at + 8]`.

<div class="ref-item" id="std-simd-i32x8-max"><a class="ref-name" href="#std-simd-i32x8-max">std.simd.i32x8.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L765" target="_blank" rel="noopener" title="std.simd.i32x8.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.max(a: simd<i32, 8>, b: simd<i32, 8>) -> simd<i32, 8>
```

<div class="ref-item" id="std-simd-i32x8-min"><a class="ref-name" href="#std-simd-i32x8-min">std.simd.i32x8.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L764" target="_blank" rel="noopener" title="std.simd.i32x8.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.min(a: simd<i32, 8>, b: simd<i32, 8>) -> simd<i32, 8>
```

<div class="ref-item" id="std-simd-i32x8-reduce_add"><a class="ref-name" href="#std-simd-i32x8-reduce_add">std.simd.i32x8.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L761" target="_blank" rel="noopener" title="std.simd.i32x8.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.reduce_add(v: simd<i32, 8>) -> i32
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-i32x8-select"><a class="ref-name" href="#std-simd-i32x8-select">std.simd.i32x8.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L763" target="_blank" rel="noopener" title="std.simd.i32x8.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.select(m: simd<bool, 8>, t: simd<i32, 8>, f: simd<i32, 8>) -> simd<i32, 8>
```

Per-lane select: `t` where `m` is true, `f` where false.

<div class="ref-item" id="std-simd-i32x8-splat"><a class="ref-name" href="#std-simd-i32x8-splat">std.simd.i32x8.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L743" target="_blank" rel="noopener" title="std.simd.i32x8.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.splat(x: i32) -> simd<i32, 8>
```

<div class="ref-item" id="std-simd-i32x8-store"><a class="ref-name" href="#std-simd-i32x8-store">std.simd.i32x8.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L755" target="_blank" rel="noopener" title="std.simd.i32x8.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.store(v: simd<i32, 8>, mut dst: [u8], at: u64)
```

Unaligned 32-byte store of 8 `i32` lanes into `dst[at..at + 32]`.

<div class="ref-item" id="std-simd-i32x8-store_slice"><a class="ref-name" href="#std-simd-i32x8-store_slice">std.simd.i32x8.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L759" target="_blank" rel="noopener" title="std.simd.i32x8.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.store_slice(v: simd<i32, 8>, mut dst: [i32], at: u64)
```

Element-aligned store of 8 `i32` lanes into `dst[at..at + 8]`.

<div class="ref-item" id="std-simd-i32x8-to_array"><a class="ref-name" href="#std-simd-i32x8-to_array">std.simd.i32x8.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L745" target="_blank" rel="noopener" title="std.simd.i32x8.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.to_array(v: simd<i32, 8>) -> [i32; 8]
```

<div class="ref-item" id="std-simd-i32x8-to_f32"><a class="ref-name" href="#std-simd-i32x8-to_f32">std.simd.i32x8.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L780" target="_blank" rel="noopener" title="std.simd.i32x8.to_f32 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.to_f32(v: simd<i32, 8>) -> simd<f32, 8>
```

Convert each `i32` lane to `f32` with IEEE-754 round-to-nearest-even (matching [`std.i32.to_f32`](std-num.html#std-i32-to_f32)).

<div class="ref-item" id="std-simd-i32x8-to_u8_bits"><a class="ref-name" href="#std-simd-i32x8-to_u8_bits">std.simd.i32x8.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L747" target="_blank" rel="noopener" title="std.simd.i32x8.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.to_u8_bits(v: simd<i32, 8>) -> simd<u8, 32>
```

Reinterprets `v` as raw little-endian bytes.

<div class="ref-item" id="std-simd-i32x8-widen_i16"><a class="ref-name" href="#std-simd-i32x8-widen_i16">std.simd.i32x8.widen_i16</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L772" target="_blank" rel="noopener" title="std.simd.i32x8.widen_i16 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.widen_i16(v: simd<i16, 8>) -> simd<i32, 8>
```

Sign-extend 8 `i16` lanes into 8 `i32` lanes (`VPMOVSXWD` on AVX2, `SSHLL` on NEON).

<div class="ref-item" id="std-simd-i32x8-wrapping_add"><a class="ref-name" href="#std-simd-i32x8-wrapping_add">std.simd.i32x8.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L769" target="_blank" rel="noopener" title="std.simd.i32x8.wrapping_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.wrapping_add(a: simd<i32, 8>, b: simd<i32, 8>) -> simd<i32, 8>
```

<div class="ref-item" id="std-simd-i32x8-wrapping_sub"><a class="ref-name" href="#std-simd-i32x8-wrapping_sub">std.simd.i32x8.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L770" target="_blank" rel="noopener" title="std.simd.i32x8.wrapping_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i32x8.wrapping_sub(a: simd<i32, 8>, b: simd<i32, 8>) -> simd<i32, 8>
```

<div class="ref-item" id="std-simd-i8x16-clamp"><a class="ref-name" href="#std-simd-i8x16-clamp">std.simd.i8x16.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L61" target="_blank" rel="noopener" title="std.simd.i8x16.clamp on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.clamp(v: simd<i8, 16>, lo: i8, hi: i8) -> simd<i8, 16> requires lo <= hi
```

Every lane clamped into `lo..=hi` (traps `requires_violation` unless `lo <= hi`).

<div class="ref-item" id="std-simd-i8x16-from_array"><a class="ref-name" href="#std-simd-i8x16-from_array">std.simd.i8x16.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L27" target="_blank" rel="noopener" title="std.simd.i8x16.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.from_array(a: [i8; 16]) -> simd<i8, 16>
```

<div class="ref-item" id="std-simd-i8x16-from_u8_bits"><a class="ref-name" href="#std-simd-i8x16-from_u8_bits">std.simd.i8x16.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L32" target="_blank" rel="noopener" title="std.simd.i8x16.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.from_u8_bits(v: simd<u8, 16>) -> simd<i8, 16>
```

Reinterprets raw little-endian bytes as `simd<i8, 16>`.

<div class="ref-item" id="std-simd-i8x16-lane"><a class="ref-name" href="#std-simd-i8x16-lane">std.simd.i8x16.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L34" target="_blank" rel="noopener" title="std.simd.i8x16.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.lane(v: simd<i8, 16>, i: u64) -> i8
```

Lane `i`. Traps `bounds_check` unless `i < 16`.

<div class="ref-item" id="std-simd-i8x16-load"><a class="ref-name" href="#std-simd-i8x16-load">std.simd.i8x16.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L36" target="_blank" rel="noopener" title="std.simd.i8x16.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.load(bytes: [u8], at: u64) -> simd<i8, 16>
```

Unaligned 16-byte load of 16 `i8` lanes from `bytes[at..at + 16]`.

<div class="ref-item" id="std-simd-i8x16-load_slice"><a class="ref-name" href="#std-simd-i8x16-load_slice">std.simd.i8x16.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L40" target="_blank" rel="noopener" title="std.simd.i8x16.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.load_slice(xs: [i8], at: u64) -> simd<i8, 16>
```

Element-aligned load of 16 `i8` lanes from `xs[at..at + 16]`.

<div class="ref-item" id="std-simd-i8x16-max"><a class="ref-name" href="#std-simd-i8x16-max">std.simd.i8x16.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L59" target="_blank" rel="noopener" title="std.simd.i8x16.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.max(a: simd<i8, 16>, b: simd<i8, 16>) -> simd<i8, 16>
```

The larger lane of each pair.

<div class="ref-item" id="std-simd-i8x16-min"><a class="ref-name" href="#std-simd-i8x16-min">std.simd.i8x16.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L57" target="_blank" rel="noopener" title="std.simd.i8x16.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.min(a: simd<i8, 16>, b: simd<i8, 16>) -> simd<i8, 16>
```

The smaller lane of each pair.

<div class="ref-item" id="std-simd-i8x16-reduce_add"><a class="ref-name" href="#std-simd-i8x16-reduce_add">std.simd.i8x16.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L44" target="_blank" rel="noopener" title="std.simd.i8x16.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.reduce_add(v: simd<i8, 16>) -> i8
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-i8x16-sat_add"><a class="ref-name" href="#std-simd-i8x16-sat_add">std.simd.i8x16.sat_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L46" target="_blank" rel="noopener" title="std.simd.i8x16.sat_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.sat_add(a: simd<i8, 16>, b: simd<i8, 16>) -> simd<i8, 16>
```

Per-lane saturating signed addition, clamping to `std.i8.MIN..=std.i8.MAX`.

<div class="ref-item" id="std-simd-i8x16-sat_sub"><a class="ref-name" href="#std-simd-i8x16-sat_sub">std.simd.i8x16.sat_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L48" target="_blank" rel="noopener" title="std.simd.i8x16.sat_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.sat_sub(a: simd<i8, 16>, b: simd<i8, 16>) -> simd<i8, 16>
```

Per-lane saturating signed subtraction, clamping to `std.i8.MIN..=std.i8.MAX`.

<div class="ref-item" id="std-simd-i8x16-sdot"><a class="ref-name" href="#std-simd-i8x16-sdot">std.simd.i8x16.sdot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L55" target="_blank" rel="noopener" title="std.simd.i8x16.sdot on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.sdot(acc: simd<i32, 4>, a: simd<i8, 16>, b: simd<i8, 16>) -> simd<i32, 4>
```

Each of the four `i32` lanes accumulates `acc[k]` plus the four signed products of its
4-byte operand quarter, wrapping modulo 2^32 (uses ARM64 `SDOT` when
dotprod is enabled, else widening vector multiply-add). `-128 * -128 * 4 = 65536` fits
exactly in `i16`/`i32` before adding `acc`.

<div class="ref-item" id="std-simd-i8x16-select"><a class="ref-name" href="#std-simd-i8x16-select">std.simd.i8x16.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L49" target="_blank" rel="noopener" title="std.simd.i8x16.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.select(m: simd<bool, 16>, t: simd<i8, 16>, f: simd<i8, 16>) -> simd<i8, 16>
```

<div class="ref-item" id="std-simd-i8x16-splat"><a class="ref-name" href="#std-simd-i8x16-splat">std.simd.i8x16.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L26" target="_blank" rel="noopener" title="std.simd.i8x16.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.splat(x: i8) -> simd<i8, 16>
```

Signed bytes, the arithmetic side of `std.simd.u8x16`: the same portable vector, and the
operands of [`std.simd.i8x16.sdot`](std-simd.html#std-simd-i8x16-sdot) that a Q8_0 dequant or GEMV inner loop feeds.

<div class="ref-item" id="std-simd-i8x16-store"><a class="ref-name" href="#std-simd-i8x16-store">std.simd.i8x16.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L38" target="_blank" rel="noopener" title="std.simd.i8x16.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.store(v: simd<i8, 16>, mut dst: [u8], at: u64)
```

Unaligned 16-byte store of 16 `i8` lanes into `dst[at..at + 16]`.

<div class="ref-item" id="std-simd-i8x16-store_slice"><a class="ref-name" href="#std-simd-i8x16-store_slice">std.simd.i8x16.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L42" target="_blank" rel="noopener" title="std.simd.i8x16.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.store_slice(v: simd<i8, 16>, mut dst: [i8], at: u64)
```

Element-aligned store of 16 `i8` lanes into `dst[at..at + 16]`.

<div class="ref-item" id="std-simd-i8x16-to_array"><a class="ref-name" href="#std-simd-i8x16-to_array">std.simd.i8x16.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L28" target="_blank" rel="noopener" title="std.simd.i8x16.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.to_array(v: simd<i8, 16>) -> [i8; 16]
```

<div class="ref-item" id="std-simd-i8x16-to_u8_bits"><a class="ref-name" href="#std-simd-i8x16-to_u8_bits">std.simd.i8x16.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L30" target="_blank" rel="noopener" title="std.simd.i8x16.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.to_u8_bits(v: simd<i8, 16>) -> simd<u8, 16>
```

Reinterprets `v` as raw little-endian bytes.

<div class="ref-item" id="std-simd-i8x16-wrapping_add"><a class="ref-name" href="#std-simd-i8x16-wrapping_add">std.simd.i8x16.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L64" target="_blank" rel="noopener" title="std.simd.i8x16.wrapping_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.wrapping_add(a: simd<i8, 16>, b: simd<i8, 16>) -> simd<i8, 16>
```

<div class="ref-item" id="std-simd-i8x16-wrapping_sub"><a class="ref-name" href="#std-simd-i8x16-wrapping_sub">std.simd.i8x16.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L65" target="_blank" rel="noopener" title="std.simd.i8x16.wrapping_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x16.wrapping_sub(a: simd<i8, 16>, b: simd<i8, 16>) -> simd<i8, 16>
```

<div class="ref-item" id="std-simd-i8x32-clamp"><a class="ref-name" href="#std-simd-i8x32-clamp">std.simd.i8x32.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L141" target="_blank" rel="noopener" title="std.simd.i8x32.clamp on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.clamp(v: simd<i8, 32>, lo: i8, hi: i8) -> simd<i8, 32> requires lo <= hi
```

Every lane clamped into `lo..=hi` (traps `requires_violation` unless `lo <= hi`).

<div class="ref-item" id="std-simd-i8x32-from_array"><a class="ref-name" href="#std-simd-i8x32-from_array">std.simd.i8x32.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L72" target="_blank" rel="noopener" title="std.simd.i8x32.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.from_array(a: [i8; 32]) -> simd<i8, 32>
```

<div class="ref-item" id="std-simd-i8x32-from_u8_bits"><a class="ref-name" href="#std-simd-i8x32-from_u8_bits">std.simd.i8x32.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L77" target="_blank" rel="noopener" title="std.simd.i8x32.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.from_u8_bits(v: simd<u8, 32>) -> simd<i8, 32>
```

Reinterprets raw little-endian bytes as `simd<i8, 32>`.

<div class="ref-item" id="std-simd-i8x32-lane"><a class="ref-name" href="#std-simd-i8x32-lane">std.simd.i8x32.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L79" target="_blank" rel="noopener" title="std.simd.i8x32.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.lane(v: simd<i8, 32>, i: u64) -> i8
```

Lane `i`. Traps `bounds_check` unless `i < 32`.

<div class="ref-item" id="std-simd-i8x32-load"><a class="ref-name" href="#std-simd-i8x32-load">std.simd.i8x32.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L81" target="_blank" rel="noopener" title="std.simd.i8x32.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.load(bytes: [u8], at: u64) -> simd<i8, 32>
```

Unaligned 32-byte load of 32 `i8` lanes from `bytes[at..at + 32]`.

<div class="ref-item" id="std-simd-i8x32-load_slice"><a class="ref-name" href="#std-simd-i8x32-load_slice">std.simd.i8x32.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L85" target="_blank" rel="noopener" title="std.simd.i8x32.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.load_slice(xs: [i8], at: u64) -> simd<i8, 32>
```

Element-aligned load of 32 `i8` lanes from `xs[at..at + 32]`.

<div class="ref-item" id="std-simd-i8x32-max"><a class="ref-name" href="#std-simd-i8x32-max">std.simd.i8x32.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L121" target="_blank" rel="noopener" title="std.simd.i8x32.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.max(a: simd<i8, 32>, b: simd<i8, 32>) -> simd<i8, 32>
```

The larger lane of each pair.

<div class="ref-item" id="std-simd-i8x32-min"><a class="ref-name" href="#std-simd-i8x32-min">std.simd.i8x32.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L119" target="_blank" rel="noopener" title="std.simd.i8x32.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.min(a: simd<i8, 32>, b: simd<i8, 32>) -> simd<i8, 32>
```

The smaller lane of each pair.

<div class="ref-item" id="std-simd-i8x32-popcount"><a class="ref-name" href="#std-simd-i8x32-popcount">std.simd.i8x32.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L89" target="_blank" rel="noopener" title="std.simd.i8x32.popcount on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.popcount(v: simd<i8, 32>) -> simd<i8, 32>
```

Per-lane population count (`0..=8`).

<div class="ref-item" id="std-simd-i8x32-reduce_add"><a class="ref-name" href="#std-simd-i8x32-reduce_add">std.simd.i8x32.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L91" target="_blank" rel="noopener" title="std.simd.i8x32.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.reduce_add(v: simd<i8, 32>) -> i8
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-i8x32-reduce_max"><a class="ref-name" href="#std-simd-i8x32-reduce_max">std.simd.i8x32.reduce_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L132" target="_blank" rel="noopener" title="std.simd.i8x32.reduce_max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.reduce_max(v: simd<i8, 32>) -> i8
```

The largest lane.

<div class="ref-item" id="std-simd-i8x32-reduce_min"><a class="ref-name" href="#std-simd-i8x32-reduce_min">std.simd.i8x32.reduce_min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L123" target="_blank" rel="noopener" title="std.simd.i8x32.reduce_min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.reduce_min(v: simd<i8, 32>) -> i8
```

The smallest lane.

<div class="ref-item" id="std-simd-i8x32-sat_add"><a class="ref-name" href="#std-simd-i8x32-sat_add">std.simd.i8x32.sat_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L93" target="_blank" rel="noopener" title="std.simd.i8x32.sat_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.sat_add(a: simd<i8, 32>, b: simd<i8, 32>) -> simd<i8, 32>
```

Per-lane saturating signed addition, clamping to `std.i8.MIN..=std.i8.MAX`.

<div class="ref-item" id="std-simd-i8x32-sat_sub"><a class="ref-name" href="#std-simd-i8x32-sat_sub">std.simd.i8x32.sat_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L95" target="_blank" rel="noopener" title="std.simd.i8x32.sat_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.sat_sub(a: simd<i8, 32>, b: simd<i8, 32>) -> simd<i8, 32>
```

Per-lane saturating signed subtraction, clamping to `std.i8.MIN..=std.i8.MAX`.

<div class="ref-item" id="std-simd-i8x32-sdot"><a class="ref-name" href="#std-simd-i8x32-sdot">std.simd.i8x32.sdot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L100" target="_blank" rel="noopener" title="std.simd.i8x32.sdot on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.sdot(acc: simd<i32, 8>, a: simd<i8, 32>, b: simd<i8, 32>) -> simd<i32, 8>
```

Each of the eight `i32` lanes accumulates `acc[k]` plus the four signed products of its
4-byte operand group, wrapping modulo 2^32. Splits into two [`std.simd.i8x16.sdot`](std-simd.html#std-simd-i8x16-sdot) calls on
lanes `0..16` and `16..32`.

<div class="ref-item" id="std-simd-i8x32-select"><a class="ref-name" href="#std-simd-i8x32-select">std.simd.i8x32.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L96" target="_blank" rel="noopener" title="std.simd.i8x32.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.select(m: simd<bool, 32>, t: simd<i8, 32>, f: simd<i8, 32>) -> simd<i8, 32>
```

<div class="ref-item" id="std-simd-i8x32-splat"><a class="ref-name" href="#std-simd-i8x32-splat">std.simd.i8x32.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L71" target="_blank" rel="noopener" title="std.simd.i8x32.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.splat(x: i8) -> simd<i8, 32>
```

Thirty-two signed bytes, the signed counterpart of `std.simd.u8x32` (one AVX2 register or
two NEON registers). Mirrors `std.simd.i8x16` plus `popcount`, `reduce_min`, and
`reduce_max`; omits `std.simd.u8x32`'s `u8`-only intrinsics and helpers (`swizzle`,
`alignr`, `load_tail`, `in_range`, `to_ascii_lower`).

<div class="ref-item" id="std-simd-i8x32-store"><a class="ref-name" href="#std-simd-i8x32-store">std.simd.i8x32.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L83" target="_blank" rel="noopener" title="std.simd.i8x32.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.store(v: simd<i8, 32>, mut dst: [u8], at: u64)
```

Unaligned 32-byte store of 32 `i8` lanes into `dst[at..at + 32]`.

<div class="ref-item" id="std-simd-i8x32-store_slice"><a class="ref-name" href="#std-simd-i8x32-store_slice">std.simd.i8x32.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L87" target="_blank" rel="noopener" title="std.simd.i8x32.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.store_slice(v: simd<i8, 32>, mut dst: [i8], at: u64)
```

Element-aligned store of 32 `i8` lanes into `dst[at..at + 32]`.

<div class="ref-item" id="std-simd-i8x32-to_array"><a class="ref-name" href="#std-simd-i8x32-to_array">std.simd.i8x32.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L73" target="_blank" rel="noopener" title="std.simd.i8x32.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.to_array(v: simd<i8, 32>) -> [i8; 32]
```

<div class="ref-item" id="std-simd-i8x32-to_u8_bits"><a class="ref-name" href="#std-simd-i8x32-to_u8_bits">std.simd.i8x32.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L75" target="_blank" rel="noopener" title="std.simd.i8x32.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.to_u8_bits(v: simd<i8, 32>) -> simd<u8, 32>
```

Reinterprets `v` as raw little-endian bytes.

<div class="ref-item" id="std-simd-i8x32-wrapping_add"><a class="ref-name" href="#std-simd-i8x32-wrapping_add">std.simd.i8x32.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L144" target="_blank" rel="noopener" title="std.simd.i8x32.wrapping_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.wrapping_add(a: simd<i8, 32>, b: simd<i8, 32>) -> simd<i8, 32>
```

<div class="ref-item" id="std-simd-i8x32-wrapping_sub"><a class="ref-name" href="#std-simd-i8x32-wrapping_sub">std.simd.i8x32.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L145" target="_blank" rel="noopener" title="std.simd.i8x32.wrapping_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x32.wrapping_sub(a: simd<i8, 32>, b: simd<i8, 32>) -> simd<i8, 32>
```

<div class="ref-item" id="std-simd-i8x64-clamp"><a class="ref-name" href="#std-simd-i8x64-clamp">std.simd.i8x64.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L200" target="_blank" rel="noopener" title="std.simd.i8x64.clamp on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.clamp(v: simd<i8, 64>, lo: i8, hi: i8) -> simd<i8, 64> requires lo <= hi
```

Every lane clamped into `lo..=hi` (traps `requires_violation` unless `lo <= hi`).

<div class="ref-item" id="std-simd-i8x64-from_array"><a class="ref-name" href="#std-simd-i8x64-from_array">std.simd.i8x64.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L152" target="_blank" rel="noopener" title="std.simd.i8x64.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.from_array(a: [i8; 64]) -> simd<i8, 64>
```

<div class="ref-item" id="std-simd-i8x64-from_u8_bits"><a class="ref-name" href="#std-simd-i8x64-from_u8_bits">std.simd.i8x64.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L157" target="_blank" rel="noopener" title="std.simd.i8x64.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.from_u8_bits(v: simd<u8, 64>) -> simd<i8, 64>
```

Reinterprets raw little-endian bytes as `simd<i8, 64>`.

<div class="ref-item" id="std-simd-i8x64-lane"><a class="ref-name" href="#std-simd-i8x64-lane">std.simd.i8x64.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L159" target="_blank" rel="noopener" title="std.simd.i8x64.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.lane(v: simd<i8, 64>, i: u64) -> i8
```

Lane `i`. Traps `bounds_check` unless `i < 64`.

<div class="ref-item" id="std-simd-i8x64-load"><a class="ref-name" href="#std-simd-i8x64-load">std.simd.i8x64.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L161" target="_blank" rel="noopener" title="std.simd.i8x64.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.load(bytes: [u8], at: u64) -> simd<i8, 64>
```

Unaligned 64-byte load of 64 `i8` lanes from `bytes[at..at + 64]`.

<div class="ref-item" id="std-simd-i8x64-load_slice"><a class="ref-name" href="#std-simd-i8x64-load_slice">std.simd.i8x64.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L165" target="_blank" rel="noopener" title="std.simd.i8x64.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.load_slice(xs: [i8], at: u64) -> simd<i8, 64>
```

Element-aligned load of 64 `i8` lanes from `xs[at..at + 64]`.

<div class="ref-item" id="std-simd-i8x64-max"><a class="ref-name" href="#std-simd-i8x64-max">std.simd.i8x64.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L180" target="_blank" rel="noopener" title="std.simd.i8x64.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.max(a: simd<i8, 64>, b: simd<i8, 64>) -> simd<i8, 64>
```

The larger lane of each pair.

<div class="ref-item" id="std-simd-i8x64-min"><a class="ref-name" href="#std-simd-i8x64-min">std.simd.i8x64.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L178" target="_blank" rel="noopener" title="std.simd.i8x64.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.min(a: simd<i8, 64>, b: simd<i8, 64>) -> simd<i8, 64>
```

The smaller lane of each pair.

<div class="ref-item" id="std-simd-i8x64-popcount"><a class="ref-name" href="#std-simd-i8x64-popcount">std.simd.i8x64.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L169" target="_blank" rel="noopener" title="std.simd.i8x64.popcount on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.popcount(v: simd<i8, 64>) -> simd<i8, 64>
```

Per-lane population count (`0..=8`).

<div class="ref-item" id="std-simd-i8x64-reduce_add"><a class="ref-name" href="#std-simd-i8x64-reduce_add">std.simd.i8x64.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L171" target="_blank" rel="noopener" title="std.simd.i8x64.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.reduce_add(v: simd<i8, 64>) -> i8
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-i8x64-reduce_max"><a class="ref-name" href="#std-simd-i8x64-reduce_max">std.simd.i8x64.reduce_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L191" target="_blank" rel="noopener" title="std.simd.i8x64.reduce_max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.reduce_max(v: simd<i8, 64>) -> i8
```

The largest lane.

<div class="ref-item" id="std-simd-i8x64-reduce_min"><a class="ref-name" href="#std-simd-i8x64-reduce_min">std.simd.i8x64.reduce_min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L182" target="_blank" rel="noopener" title="std.simd.i8x64.reduce_min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.reduce_min(v: simd<i8, 64>) -> i8
```

The smallest lane.

<div class="ref-item" id="std-simd-i8x64-sat_add"><a class="ref-name" href="#std-simd-i8x64-sat_add">std.simd.i8x64.sat_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L173" target="_blank" rel="noopener" title="std.simd.i8x64.sat_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.sat_add(a: simd<i8, 64>, b: simd<i8, 64>) -> simd<i8, 64>
```

Per-lane saturating signed addition, clamping to `std.i8.MIN..=std.i8.MAX`.

<div class="ref-item" id="std-simd-i8x64-sat_sub"><a class="ref-name" href="#std-simd-i8x64-sat_sub">std.simd.i8x64.sat_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L175" target="_blank" rel="noopener" title="std.simd.i8x64.sat_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.sat_sub(a: simd<i8, 64>, b: simd<i8, 64>) -> simd<i8, 64>
```

Per-lane saturating signed subtraction, clamping to `std.i8.MIN..=std.i8.MAX`.

<div class="ref-item" id="std-simd-i8x64-select"><a class="ref-name" href="#std-simd-i8x64-select">std.simd.i8x64.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L176" target="_blank" rel="noopener" title="std.simd.i8x64.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.select(m: simd<bool, 64>, t: simd<i8, 64>, f: simd<i8, 64>) -> simd<i8, 64>
```

<div class="ref-item" id="std-simd-i8x64-splat"><a class="ref-name" href="#std-simd-i8x64-splat">std.simd.i8x64.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L151" target="_blank" rel="noopener" title="std.simd.i8x64.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.splat(x: i8) -> simd<i8, 64>
```

Sixty-four signed bytes, the signed counterpart of `std.simd.u8x64` (one AVX-512
register or four NEON registers). Mirrors `std.simd.i8x32` without `sdot`, and omits
`std.simd.u8x64`'s `u8`-only intrinsics and helpers (`swizzle`, `alignr`, `load_tail`,
`in_range`, `to_ascii_lower`, `usdot`) and unsigned-only `compress`.

<div class="ref-item" id="std-simd-i8x64-store"><a class="ref-name" href="#std-simd-i8x64-store">std.simd.i8x64.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L163" target="_blank" rel="noopener" title="std.simd.i8x64.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.store(v: simd<i8, 64>, mut dst: [u8], at: u64)
```

Unaligned 64-byte store of 64 `i8` lanes into `dst[at..at + 64]`.

<div class="ref-item" id="std-simd-i8x64-store_slice"><a class="ref-name" href="#std-simd-i8x64-store_slice">std.simd.i8x64.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L167" target="_blank" rel="noopener" title="std.simd.i8x64.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.store_slice(v: simd<i8, 64>, mut dst: [i8], at: u64)
```

Element-aligned store of 64 `i8` lanes into `dst[at..at + 64]`.

<div class="ref-item" id="std-simd-i8x64-to_array"><a class="ref-name" href="#std-simd-i8x64-to_array">std.simd.i8x64.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L153" target="_blank" rel="noopener" title="std.simd.i8x64.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.to_array(v: simd<i8, 64>) -> [i8; 64]
```

<div class="ref-item" id="std-simd-i8x64-to_u8_bits"><a class="ref-name" href="#std-simd-i8x64-to_u8_bits">std.simd.i8x64.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L155" target="_blank" rel="noopener" title="std.simd.i8x64.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.to_u8_bits(v: simd<i8, 64>) -> simd<u8, 64>
```

Reinterprets `v` as raw little-endian bytes.

<div class="ref-item" id="std-simd-i8x64-wrapping_add"><a class="ref-name" href="#std-simd-i8x64-wrapping_add">std.simd.i8x64.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L203" target="_blank" rel="noopener" title="std.simd.i8x64.wrapping_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.wrapping_add(a: simd<i8, 64>, b: simd<i8, 64>) -> simd<i8, 64>
```

<div class="ref-item" id="std-simd-i8x64-wrapping_sub"><a class="ref-name" href="#std-simd-i8x64-wrapping_sub">std.simd.i8x64.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L204" target="_blank" rel="noopener" title="std.simd.i8x64.wrapping_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.i8x64.wrapping_sub(a: simd<i8, 64>, b: simd<i8, 64>) -> simd<i8, 64>
```

<div class="ref-item" id="std-simd-u16x16-from_array"><a class="ref-name" href="#std-simd-u16x16-from_array">std.simd.u16x16.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L618" target="_blank" rel="noopener" title="std.simd.u16x16.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u16x16.from_array(a: [u16; 16]) -> simd<u16, 16>
```

<div class="ref-item" id="std-simd-u16x16-from_u8_bits"><a class="ref-name" href="#std-simd-u16x16-from_u8_bits">std.simd.u16x16.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L623" target="_blank" rel="noopener" title="std.simd.u16x16.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u16x16.from_u8_bits(v: simd<u8, 32>) -> simd<u16, 16>
```

Reinterprets raw little-endian bytes as `simd<u16, 16>`.

<div class="ref-item" id="std-simd-u16x16-lane"><a class="ref-name" href="#std-simd-u16x16-lane">std.simd.u16x16.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L625" target="_blank" rel="noopener" title="std.simd.u16x16.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u16x16.lane(v: simd<u16, 16>, i: u64) -> u16
```

Lane `i`. Traps `bounds_check` unless `i < 16`.

<div class="ref-item" id="std-simd-u16x16-load"><a class="ref-name" href="#std-simd-u16x16-load">std.simd.u16x16.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L627" target="_blank" rel="noopener" title="std.simd.u16x16.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u16x16.load(bytes: [u8], at: u64) -> simd<u16, 16>
```

Unaligned 32-byte little-endian load of 16 `u16` lanes from `bytes[at..at + 32]`.

<div class="ref-item" id="std-simd-u16x16-load_slice"><a class="ref-name" href="#std-simd-u16x16-load_slice">std.simd.u16x16.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L629" target="_blank" rel="noopener" title="std.simd.u16x16.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u16x16.load_slice(xs: [u16], at: u64) -> simd<u16, 16>
```

Element-aligned load of 16 `u16` lanes from `xs[at..at + 16]`.

<div class="ref-item" id="std-simd-u16x16-popcount"><a class="ref-name" href="#std-simd-u16x16-popcount">std.simd.u16x16.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L635" target="_blank" rel="noopener" title="std.simd.u16x16.popcount on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u16x16.popcount(v: simd<u16, 16>) -> simd<u16, 16>
```

Per-lane population count (each lane is `0..=16`).

<div class="ref-item" id="std-simd-u16x16-reduce_add"><a class="ref-name" href="#std-simd-u16x16-reduce_add">std.simd.u16x16.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L637" target="_blank" rel="noopener" title="std.simd.u16x16.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u16x16.reduce_add(v: simd<u16, 16>) -> u16
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-u16x16-sat_add"><a class="ref-name" href="#std-simd-u16x16-sat_add">std.simd.u16x16.sat_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L638" target="_blank" rel="noopener" title="std.simd.u16x16.sat_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u16x16.sat_add(a: simd<u16, 16>, b: simd<u16, 16>) -> simd<u16, 16>
```

<div class="ref-item" id="std-simd-u16x16-sat_sub"><a class="ref-name" href="#std-simd-u16x16-sat_sub">std.simd.u16x16.sat_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L639" target="_blank" rel="noopener" title="std.simd.u16x16.sat_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u16x16.sat_sub(a: simd<u16, 16>, b: simd<u16, 16>) -> simd<u16, 16>
```

<div class="ref-item" id="std-simd-u16x16-select"><a class="ref-name" href="#std-simd-u16x16-select">std.simd.u16x16.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L640" target="_blank" rel="noopener" title="std.simd.u16x16.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u16x16.select(m: simd<bool, 16>, t: simd<u16, 16>, f: simd<u16, 16>) -> simd<u16, 16>
```

<div class="ref-item" id="std-simd-u16x16-splat"><a class="ref-name" href="#std-simd-u16x16-splat">std.simd.u16x16.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L617" target="_blank" rel="noopener" title="std.simd.u16x16.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u16x16.splat(x: u16) -> simd<u16, 16>
```

<div class="ref-item" id="std-simd-u16x16-store"><a class="ref-name" href="#std-simd-u16x16-store">std.simd.u16x16.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L631" target="_blank" rel="noopener" title="std.simd.u16x16.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u16x16.store(v: simd<u16, 16>, mut dst: [u8], at: u64)
```

Unaligned 32-byte little-endian store of 16 `u16` lanes into `dst[at..at + 32]`.

<div class="ref-item" id="std-simd-u16x16-store_slice"><a class="ref-name" href="#std-simd-u16x16-store_slice">std.simd.u16x16.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L633" target="_blank" rel="noopener" title="std.simd.u16x16.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u16x16.store_slice(v: simd<u16, 16>, mut dst: [u16], at: u64)
```

Element-aligned store of 16 `u16` lanes into `dst[at..at + 16]`.

<div class="ref-item" id="std-simd-u16x16-to_array"><a class="ref-name" href="#std-simd-u16x16-to_array">std.simd.u16x16.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L619" target="_blank" rel="noopener" title="std.simd.u16x16.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u16x16.to_array(v: simd<u16, 16>) -> [u16; 16]
```

<div class="ref-item" id="std-simd-u16x16-to_u8_bits"><a class="ref-name" href="#std-simd-u16x16-to_u8_bits">std.simd.u16x16.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L621" target="_blank" rel="noopener" title="std.simd.u16x16.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u16x16.to_u8_bits(v: simd<u16, 16>) -> simd<u8, 32>
```

Reinterprets `v` as raw little-endian bytes.

<div class="ref-item" id="std-simd-u32x16-compress"><a class="ref-name" href="#std-simd-u32x16-compress">std.simd.u32x16.compress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L917" target="_blank" rel="noopener" title="std.simd.u32x16.compress on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.compress(v: simd<u32, 16>, mask: simd<bool, 16>) -> simd<u32, 16>
```

Packs lanes where `mask[i]` is `true` into the lowest output lanes preserving order,
zero-filling the trailing lanes. Uses x86-64 `vpcompressd` when `avx512f` and `evex512`
are enabled (without `+soft-float`), else a portable fallback.

<div class="ref-item" id="std-simd-u32x16-from_array"><a class="ref-name" href="#std-simd-u32x16-from_array">std.simd.u32x16.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L884" target="_blank" rel="noopener" title="std.simd.u32x16.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.from_array(a: [u32; 16]) -> simd<u32, 16>
```

<div class="ref-item" id="std-simd-u32x16-from_u8_bits"><a class="ref-name" href="#std-simd-u32x16-from_u8_bits">std.simd.u32x16.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L889" target="_blank" rel="noopener" title="std.simd.u32x16.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.from_u8_bits(v: simd<u8, 64>) -> simd<u32, 16>
```

Reinterprets raw little-endian bytes as `simd<u32, 16>`.

<div class="ref-item" id="std-simd-u32x16-lane"><a class="ref-name" href="#std-simd-u32x16-lane">std.simd.u32x16.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L891" target="_blank" rel="noopener" title="std.simd.u32x16.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.lane(v: simd<u32, 16>, i: u64) -> u32
```

Lane `i`. Traps `bounds_check` unless `i < 16`, as an array index does.

<div class="ref-item" id="std-simd-u32x16-load"><a class="ref-name" href="#std-simd-u32x16-load">std.simd.u32x16.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L893" target="_blank" rel="noopener" title="std.simd.u32x16.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.load(bytes: [u8], at: u64) -> simd<u32, 16>
```

Unaligned 64-byte load of 16 `u32` lanes from `bytes[at..at + 64]`.

<div class="ref-item" id="std-simd-u32x16-load_slice"><a class="ref-name" href="#std-simd-u32x16-load_slice">std.simd.u32x16.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L897" target="_blank" rel="noopener" title="std.simd.u32x16.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.load_slice(xs: [u32], at: u64) -> simd<u32, 16>
```

Element-aligned load of 16 `u32` lanes from `xs[at..at + 16]`.

<div class="ref-item" id="std-simd-u32x16-max"><a class="ref-name" href="#std-simd-u32x16-max">std.simd.u32x16.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L920" target="_blank" rel="noopener" title="std.simd.u32x16.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.max(a: simd<u32, 16>, b: simd<u32, 16>) -> simd<u32, 16>
```

<div class="ref-item" id="std-simd-u32x16-min"><a class="ref-name" href="#std-simd-u32x16-min">std.simd.u32x16.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L919" target="_blank" rel="noopener" title="std.simd.u32x16.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.min(a: simd<u32, 16>, b: simd<u32, 16>) -> simd<u32, 16>
```

<div class="ref-item" id="std-simd-u32x16-popcount"><a class="ref-name" href="#std-simd-u32x16-popcount">std.simd.u32x16.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L901" target="_blank" rel="noopener" title="std.simd.u32x16.popcount on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.popcount(v: simd<u32, 16>) -> simd<u32, 16>
```

Per-lane population count.

<div class="ref-item" id="std-simd-u32x16-reduce_add"><a class="ref-name" href="#std-simd-u32x16-reduce_add">std.simd.u32x16.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L903" target="_blank" rel="noopener" title="std.simd.u32x16.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.reduce_add(v: simd<u32, 16>) -> u32
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-u32x16-reduce_max"><a class="ref-name" href="#std-simd-u32x16-reduce_max">std.simd.u32x16.reduce_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L929" target="_blank" rel="noopener" title="std.simd.u32x16.reduce_max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.reduce_max(v: simd<u32, 16>) -> u32
```

The largest lane.

<div class="ref-item" id="std-simd-u32x16-reduce_min"><a class="ref-name" href="#std-simd-u32x16-reduce_min">std.simd.u32x16.reduce_min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L922" target="_blank" rel="noopener" title="std.simd.u32x16.reduce_min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.reduce_min(v: simd<u32, 16>) -> u32
```

The smallest lane.

<div class="ref-item" id="std-simd-u32x16-rotate_left"><a class="ref-name" href="#std-simd-u32x16-rotate_left">std.simd.u32x16.rotate_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L907" target="_blank" rel="noopener" title="std.simd.u32x16.rotate_left on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.rotate_left(v: simd<u32, 16>, n: u32) -> simd<u32, 16>
```

Every lane rotated left by `n` bits, mod 32.

<div class="ref-item" id="std-simd-u32x16-rotate_right"><a class="ref-name" href="#std-simd-u32x16-rotate_right">std.simd.u32x16.rotate_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L905" target="_blank" rel="noopener" title="std.simd.u32x16.rotate_right on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.rotate_right(v: simd<u32, 16>, n: u32) -> simd<u32, 16>
```

Every lane rotated right by `n` bits, mod 32.

<div class="ref-item" id="std-simd-u32x16-sat_add"><a class="ref-name" href="#std-simd-u32x16-sat_add">std.simd.u32x16.sat_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L911" target="_blank" rel="noopener" title="std.simd.u32x16.sat_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.sat_add(a: simd<u32, 16>, b: simd<u32, 16>) -> simd<u32, 16>
```

Per-lane saturating unsigned addition, clamping to `std.u32.MAX`.

<div class="ref-item" id="std-simd-u32x16-sat_sub"><a class="ref-name" href="#std-simd-u32x16-sat_sub">std.simd.u32x16.sat_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L913" target="_blank" rel="noopener" title="std.simd.u32x16.sat_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.sat_sub(a: simd<u32, 16>, b: simd<u32, 16>) -> simd<u32, 16>
```

Per-lane saturating unsigned subtraction, clamping to `0`.

<div class="ref-item" id="std-simd-u32x16-select"><a class="ref-name" href="#std-simd-u32x16-select">std.simd.u32x16.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L909" target="_blank" rel="noopener" title="std.simd.u32x16.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.select(m: simd<bool, 16>, t: simd<u32, 16>, f: simd<u32, 16>) -> simd<u32, 16>
```

Per-lane select: `t` where `m` is true, `f` where false.

<div class="ref-item" id="std-simd-u32x16-splat"><a class="ref-name" href="#std-simd-u32x16-splat">std.simd.u32x16.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L883" target="_blank" rel="noopener" title="std.simd.u32x16.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.splat(x: u32) -> simd<u32, 16>
```

<div class="ref-item" id="std-simd-u32x16-store"><a class="ref-name" href="#std-simd-u32x16-store">std.simd.u32x16.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L895" target="_blank" rel="noopener" title="std.simd.u32x16.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.store(v: simd<u32, 16>, mut dst: [u8], at: u64)
```

Unaligned 64-byte store of 16 `u32` lanes into `dst[at..at + 64]`.

<div class="ref-item" id="std-simd-u32x16-store_slice"><a class="ref-name" href="#std-simd-u32x16-store_slice">std.simd.u32x16.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L899" target="_blank" rel="noopener" title="std.simd.u32x16.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.store_slice(v: simd<u32, 16>, mut dst: [u32], at: u64)
```

Element-aligned store of 16 `u32` lanes into `dst[at..at + 16]`.

<div class="ref-item" id="std-simd-u32x16-to_array"><a class="ref-name" href="#std-simd-u32x16-to_array">std.simd.u32x16.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L885" target="_blank" rel="noopener" title="std.simd.u32x16.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.to_array(v: simd<u32, 16>) -> [u32; 16]
```

<div class="ref-item" id="std-simd-u32x16-to_u8_bits"><a class="ref-name" href="#std-simd-u32x16-to_u8_bits">std.simd.u32x16.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L887" target="_blank" rel="noopener" title="std.simd.u32x16.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.to_u8_bits(v: simd<u32, 16>) -> simd<u8, 64>
```

Reinterprets `v` as raw little-endian bytes.

<div class="ref-item" id="std-simd-u32x16-wrapping_add"><a class="ref-name" href="#std-simd-u32x16-wrapping_add">std.simd.u32x16.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L935" target="_blank" rel="noopener" title="std.simd.u32x16.wrapping_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.wrapping_add(a: simd<u32, 16>, b: simd<u32, 16>) -> simd<u32, 16>
```

<div class="ref-item" id="std-simd-u32x16-wrapping_sub"><a class="ref-name" href="#std-simd-u32x16-wrapping_sub">std.simd.u32x16.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L936" target="_blank" rel="noopener" title="std.simd.u32x16.wrapping_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x16.wrapping_sub(a: simd<u32, 16>, b: simd<u32, 16>) -> simd<u32, 16>
```

<div class="ref-item" id="std-simd-u32x4-clamp"><a class="ref-name" href="#std-simd-u32x4-clamp">std.simd.u32x4.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L697" target="_blank" rel="noopener" title="std.simd.u32x4.clamp on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.clamp(v: simd<u32, 4>, lo: u32, hi: u32) -> simd<u32, 4> requires lo <= hi
```

Every lane clamped into `lo..=hi` (traps `requires_violation` unless `lo <= hi`).

<div class="ref-item" id="std-simd-u32x4-compress"><a class="ref-name" href="#std-simd-u32x4-compress">std.simd.u32x4.compress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L676" target="_blank" rel="noopener" title="std.simd.u32x4.compress on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.compress(v: simd<u32, 4>, mask: simd<bool, 4>) -> simd<u32, 4>
```

Packs lanes where `mask[i]` is `true` into the lowest output lanes preserving order,
zero-filling the trailing lanes. Uses x86-64 `vpcompressd` when `avx512f` and `avx512vl`
are enabled (without `+soft-float`), else a portable fallback.

<div class="ref-item" id="std-simd-u32x4-from_array"><a class="ref-name" href="#std-simd-u32x4-from_array">std.simd.u32x4.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L643" target="_blank" rel="noopener" title="std.simd.u32x4.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.from_array(a: [u32; 4]) -> simd<u32, 4>
```

<div class="ref-item" id="std-simd-u32x4-from_u8_bits"><a class="ref-name" href="#std-simd-u32x4-from_u8_bits">std.simd.u32x4.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L648" target="_blank" rel="noopener" title="std.simd.u32x4.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.from_u8_bits(v: simd<u8, 16>) -> simd<u32, 4>
```

Reinterprets raw little-endian bytes as `simd<u32, 4>`.

<div class="ref-item" id="std-simd-u32x4-lane"><a class="ref-name" href="#std-simd-u32x4-lane">std.simd.u32x4.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L650" target="_blank" rel="noopener" title="std.simd.u32x4.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.lane(v: simd<u32, 4>, i: u64) -> u32
```

Lane `i`. Traps `bounds_check` unless `i < 4`, as an array index does.

<div class="ref-item" id="std-simd-u32x4-load"><a class="ref-name" href="#std-simd-u32x4-load">std.simd.u32x4.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L652" target="_blank" rel="noopener" title="std.simd.u32x4.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.load(bytes: [u8], at: u64) -> simd<u32, 4>
```

Unaligned 16-byte load of 4 `u32` lanes from `bytes[at..at + 16]`.

<div class="ref-item" id="std-simd-u32x4-load_slice"><a class="ref-name" href="#std-simd-u32x4-load_slice">std.simd.u32x4.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L654" target="_blank" rel="noopener" title="std.simd.u32x4.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.load_slice(xs: [u32], at: u64) -> simd<u32, 4>
```

Element-aligned load of 4 `u32` lanes from `xs[at..at + 4]`.

<div class="ref-item" id="std-simd-u32x4-max"><a class="ref-name" href="#std-simd-u32x4-max">std.simd.u32x4.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L681" target="_blank" rel="noopener" title="std.simd.u32x4.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.max(a: simd<u32, 4>, b: simd<u32, 4>) -> simd<u32, 4>
```

The larger lane of each pair.

<div class="ref-item" id="std-simd-u32x4-min"><a class="ref-name" href="#std-simd-u32x4-min">std.simd.u32x4.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L679" target="_blank" rel="noopener" title="std.simd.u32x4.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.min(a: simd<u32, 4>, b: simd<u32, 4>) -> simd<u32, 4>
```

The smaller lane of each pair.

<div class="ref-item" id="std-simd-u32x4-popcount"><a class="ref-name" href="#std-simd-u32x4-popcount">std.simd.u32x4.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L662" target="_blank" rel="noopener" title="std.simd.u32x4.popcount on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.popcount(v: simd<u32, 4>) -> simd<u32, 4>
```

Per-lane population count.

<div class="ref-item" id="std-simd-u32x4-reduce_add"><a class="ref-name" href="#std-simd-u32x4-reduce_add">std.simd.u32x4.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L664" target="_blank" rel="noopener" title="std.simd.u32x4.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.reduce_add(v: simd<u32, 4>) -> u32
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-u32x4-reduce_max"><a class="ref-name" href="#std-simd-u32x4-reduce_max">std.simd.u32x4.reduce_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L690" target="_blank" rel="noopener" title="std.simd.u32x4.reduce_max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.reduce_max(v: simd<u32, 4>) -> u32
```

The largest lane.

<div class="ref-item" id="std-simd-u32x4-reduce_min"><a class="ref-name" href="#std-simd-u32x4-reduce_min">std.simd.u32x4.reduce_min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L683" target="_blank" rel="noopener" title="std.simd.u32x4.reduce_min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.reduce_min(v: simd<u32, 4>) -> u32
```

The smallest lane.

<div class="ref-item" id="std-simd-u32x4-rotate_left"><a class="ref-name" href="#std-simd-u32x4-rotate_left">std.simd.u32x4.rotate_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L668" target="_blank" rel="noopener" title="std.simd.u32x4.rotate_left on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.rotate_left(v: simd<u32, 4>, n: u32) -> simd<u32, 4>
```

Every lane rotated left by `n` bits, mod 32.

<div class="ref-item" id="std-simd-u32x4-rotate_right"><a class="ref-name" href="#std-simd-u32x4-rotate_right">std.simd.u32x4.rotate_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L666" target="_blank" rel="noopener" title="std.simd.u32x4.rotate_right on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.rotate_right(v: simd<u32, 4>, n: u32) -> simd<u32, 4>
```

Every lane rotated right by `n` bits, mod 32.

<div class="ref-item" id="std-simd-u32x4-sat_add"><a class="ref-name" href="#std-simd-u32x4-sat_add">std.simd.u32x4.sat_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L670" target="_blank" rel="noopener" title="std.simd.u32x4.sat_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.sat_add(a: simd<u32, 4>, b: simd<u32, 4>) -> simd<u32, 4>
```

Per-lane saturating unsigned addition, clamping to `std.u32.MAX`.

<div class="ref-item" id="std-simd-u32x4-sat_sub"><a class="ref-name" href="#std-simd-u32x4-sat_sub">std.simd.u32x4.sat_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L672" target="_blank" rel="noopener" title="std.simd.u32x4.sat_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.sat_sub(a: simd<u32, 4>, b: simd<u32, 4>) -> simd<u32, 4>
```

Per-lane saturating unsigned subtraction, clamping to `0`.

<div class="ref-item" id="std-simd-u32x4-select"><a class="ref-name" href="#std-simd-u32x4-select">std.simd.u32x4.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L660" target="_blank" rel="noopener" title="std.simd.u32x4.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.select(m: simd<bool, 4>, t: simd<u32, 4>, f: simd<u32, 4>) -> simd<u32, 4>
```

Per-lane select: `t` where `m` is true, `f` where false.

<div class="ref-item" id="std-simd-u32x4-splat"><a class="ref-name" href="#std-simd-u32x4-splat">std.simd.u32x4.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L642" target="_blank" rel="noopener" title="std.simd.u32x4.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.splat(x: u32) -> simd<u32, 4>
```

<div class="ref-item" id="std-simd-u32x4-store"><a class="ref-name" href="#std-simd-u32x4-store">std.simd.u32x4.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L656" target="_blank" rel="noopener" title="std.simd.u32x4.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.store(v: simd<u32, 4>, mut dst: [u8], at: u64)
```

Unaligned 16-byte store of 4 `u32` lanes into `dst[at..at + 16]`.

<div class="ref-item" id="std-simd-u32x4-store_slice"><a class="ref-name" href="#std-simd-u32x4-store_slice">std.simd.u32x4.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L658" target="_blank" rel="noopener" title="std.simd.u32x4.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.store_slice(v: simd<u32, 4>, mut dst: [u32], at: u64)
```

Element-aligned store of 4 `u32` lanes into `dst[at..at + 4]`.

<div class="ref-item" id="std-simd-u32x4-to_array"><a class="ref-name" href="#std-simd-u32x4-to_array">std.simd.u32x4.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L644" target="_blank" rel="noopener" title="std.simd.u32x4.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.to_array(v: simd<u32, 4>) -> [u32; 4]
```

<div class="ref-item" id="std-simd-u32x4-to_f32"><a class="ref-name" href="#std-simd-u32x4-to_f32">std.simd.u32x4.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L703" target="_blank" rel="noopener" title="std.simd.u32x4.to_f32 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.to_f32(v: simd<u32, 4>) -> simd<f32, 4>
```

Convert each `u32` lane to `f32` with IEEE-754 round-to-nearest-even (matching [`std.u32.to_f32`](std-num.html#std-u32-to_f32)).

<div class="ref-item" id="std-simd-u32x4-to_u8_bits"><a class="ref-name" href="#std-simd-u32x4-to_u8_bits">std.simd.u32x4.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L646" target="_blank" rel="noopener" title="std.simd.u32x4.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.to_u8_bits(v: simd<u32, 4>) -> simd<u8, 16>
```

Reinterprets `v` as raw little-endian bytes.

<div class="ref-item" id="std-simd-u32x4-wrapping_add"><a class="ref-name" href="#std-simd-u32x4-wrapping_add">std.simd.u32x4.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L700" target="_blank" rel="noopener" title="std.simd.u32x4.wrapping_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.wrapping_add(a: simd<u32, 4>, b: simd<u32, 4>) -> simd<u32, 4>
```

<div class="ref-item" id="std-simd-u32x4-wrapping_sub"><a class="ref-name" href="#std-simd-u32x4-wrapping_sub">std.simd.u32x4.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L701" target="_blank" rel="noopener" title="std.simd.u32x4.wrapping_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x4.wrapping_sub(a: simd<u32, 4>, b: simd<u32, 4>) -> simd<u32, 4>
```

<div class="ref-item" id="std-simd-u32x8-clamp"><a class="ref-name" href="#std-simd-u32x8-clamp">std.simd.u32x8.clamp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L869" target="_blank" rel="noopener" title="std.simd.u32x8.clamp on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.clamp(v: simd<u32, 8>, lo: u32, hi: u32) -> simd<u32, 8> requires lo <= hi
```

<div class="ref-item" id="std-simd-u32x8-compress"><a class="ref-name" href="#std-simd-u32x8-compress">std.simd.u32x8.compress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L851" target="_blank" rel="noopener" title="std.simd.u32x8.compress on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.compress(v: simd<u32, 8>, mask: simd<bool, 8>) -> simd<u32, 8>
```

Packs lanes where `mask[i]` is `true` into the lowest output lanes preserving order,
zero-filling the trailing lanes. Uses x86-64 `vpcompressd` when `avx512f` and `avx512vl`
are enabled (without `+soft-float`), else a portable fallback.

<div class="ref-item" id="std-simd-u32x8-from_array"><a class="ref-name" href="#std-simd-u32x8-from_array">std.simd.u32x8.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L818" target="_blank" rel="noopener" title="std.simd.u32x8.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.from_array(a: [u32; 8]) -> simd<u32, 8>
```

<div class="ref-item" id="std-simd-u32x8-from_u8_bits"><a class="ref-name" href="#std-simd-u32x8-from_u8_bits">std.simd.u32x8.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L823" target="_blank" rel="noopener" title="std.simd.u32x8.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.from_u8_bits(v: simd<u8, 32>) -> simd<u32, 8>
```

Reinterprets raw little-endian bytes as `simd<u32, 8>`.

<div class="ref-item" id="std-simd-u32x8-lane"><a class="ref-name" href="#std-simd-u32x8-lane">std.simd.u32x8.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L825" target="_blank" rel="noopener" title="std.simd.u32x8.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.lane(v: simd<u32, 8>, i: u64) -> u32
```

Lane `i`. Traps `bounds_check` unless `i < 8`, as an array index does.

<div class="ref-item" id="std-simd-u32x8-load"><a class="ref-name" href="#std-simd-u32x8-load">std.simd.u32x8.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L827" target="_blank" rel="noopener" title="std.simd.u32x8.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.load(bytes: [u8], at: u64) -> simd<u32, 8>
```

Unaligned 32-byte load of 8 `u32` lanes from `bytes[at..at + 32]`.

<div class="ref-item" id="std-simd-u32x8-load_slice"><a class="ref-name" href="#std-simd-u32x8-load_slice">std.simd.u32x8.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L831" target="_blank" rel="noopener" title="std.simd.u32x8.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.load_slice(xs: [u32], at: u64) -> simd<u32, 8>
```

Element-aligned load of 8 `u32` lanes from `xs[at..at + 8]`.

<div class="ref-item" id="std-simd-u32x8-max"><a class="ref-name" href="#std-simd-u32x8-max">std.simd.u32x8.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L854" target="_blank" rel="noopener" title="std.simd.u32x8.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.max(a: simd<u32, 8>, b: simd<u32, 8>) -> simd<u32, 8>
```

<div class="ref-item" id="std-simd-u32x8-min"><a class="ref-name" href="#std-simd-u32x8-min">std.simd.u32x8.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L853" target="_blank" rel="noopener" title="std.simd.u32x8.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.min(a: simd<u32, 8>, b: simd<u32, 8>) -> simd<u32, 8>
```

<div class="ref-item" id="std-simd-u32x8-popcount"><a class="ref-name" href="#std-simd-u32x8-popcount">std.simd.u32x8.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L835" target="_blank" rel="noopener" title="std.simd.u32x8.popcount on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.popcount(v: simd<u32, 8>) -> simd<u32, 8>
```

Per-lane population count.

<div class="ref-item" id="std-simd-u32x8-reduce_add"><a class="ref-name" href="#std-simd-u32x8-reduce_add">std.simd.u32x8.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L837" target="_blank" rel="noopener" title="std.simd.u32x8.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.reduce_add(v: simd<u32, 8>) -> u32
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-u32x8-reduce_max"><a class="ref-name" href="#std-simd-u32x8-reduce_max">std.simd.u32x8.reduce_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L863" target="_blank" rel="noopener" title="std.simd.u32x8.reduce_max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.reduce_max(v: simd<u32, 8>) -> u32
```

The largest lane.

<div class="ref-item" id="std-simd-u32x8-reduce_min"><a class="ref-name" href="#std-simd-u32x8-reduce_min">std.simd.u32x8.reduce_min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L856" target="_blank" rel="noopener" title="std.simd.u32x8.reduce_min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.reduce_min(v: simd<u32, 8>) -> u32
```

The smallest lane.

<div class="ref-item" id="std-simd-u32x8-rotate_left"><a class="ref-name" href="#std-simd-u32x8-rotate_left">std.simd.u32x8.rotate_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L841" target="_blank" rel="noopener" title="std.simd.u32x8.rotate_left on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.rotate_left(v: simd<u32, 8>, n: u32) -> simd<u32, 8>
```

Every lane rotated left by `n` bits, mod 32.

<div class="ref-item" id="std-simd-u32x8-rotate_right"><a class="ref-name" href="#std-simd-u32x8-rotate_right">std.simd.u32x8.rotate_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L839" target="_blank" rel="noopener" title="std.simd.u32x8.rotate_right on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.rotate_right(v: simd<u32, 8>, n: u32) -> simd<u32, 8>
```

Every lane rotated right by `n` bits, mod 32.

<div class="ref-item" id="std-simd-u32x8-sat_add"><a class="ref-name" href="#std-simd-u32x8-sat_add">std.simd.u32x8.sat_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L845" target="_blank" rel="noopener" title="std.simd.u32x8.sat_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.sat_add(a: simd<u32, 8>, b: simd<u32, 8>) -> simd<u32, 8>
```

Per-lane saturating unsigned addition, clamping to `std.u32.MAX`.

<div class="ref-item" id="std-simd-u32x8-sat_sub"><a class="ref-name" href="#std-simd-u32x8-sat_sub">std.simd.u32x8.sat_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L847" target="_blank" rel="noopener" title="std.simd.u32x8.sat_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.sat_sub(a: simd<u32, 8>, b: simd<u32, 8>) -> simd<u32, 8>
```

Per-lane saturating unsigned subtraction, clamping to `0`.

<div class="ref-item" id="std-simd-u32x8-select"><a class="ref-name" href="#std-simd-u32x8-select">std.simd.u32x8.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L843" target="_blank" rel="noopener" title="std.simd.u32x8.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.select(m: simd<bool, 8>, t: simd<u32, 8>, f: simd<u32, 8>) -> simd<u32, 8>
```

Per-lane select: `t` where `m` is true, `f` where false.

<div class="ref-item" id="std-simd-u32x8-splat"><a class="ref-name" href="#std-simd-u32x8-splat">std.simd.u32x8.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L817" target="_blank" rel="noopener" title="std.simd.u32x8.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.splat(x: u32) -> simd<u32, 8>
```

<div class="ref-item" id="std-simd-u32x8-store"><a class="ref-name" href="#std-simd-u32x8-store">std.simd.u32x8.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L829" target="_blank" rel="noopener" title="std.simd.u32x8.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.store(v: simd<u32, 8>, mut dst: [u8], at: u64)
```

Unaligned 32-byte store of 8 `u32` lanes into `dst[at..at + 32]`.

<div class="ref-item" id="std-simd-u32x8-store_slice"><a class="ref-name" href="#std-simd-u32x8-store_slice">std.simd.u32x8.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L833" target="_blank" rel="noopener" title="std.simd.u32x8.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.store_slice(v: simd<u32, 8>, mut dst: [u32], at: u64)
```

Element-aligned store of 8 `u32` lanes into `dst[at..at + 8]`.

<div class="ref-item" id="std-simd-u32x8-to_array"><a class="ref-name" href="#std-simd-u32x8-to_array">std.simd.u32x8.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L819" target="_blank" rel="noopener" title="std.simd.u32x8.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.to_array(v: simd<u32, 8>) -> [u32; 8]
```

<div class="ref-item" id="std-simd-u32x8-to_f32"><a class="ref-name" href="#std-simd-u32x8-to_f32">std.simd.u32x8.to_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L875" target="_blank" rel="noopener" title="std.simd.u32x8.to_f32 on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.to_f32(v: simd<u32, 8>) -> simd<f32, 8>
```

Convert each `u32` lane to `f32` with IEEE-754 round-to-nearest-even (matching [`std.u32.to_f32`](std-num.html#std-u32-to_f32)).

<div class="ref-item" id="std-simd-u32x8-to_u8_bits"><a class="ref-name" href="#std-simd-u32x8-to_u8_bits">std.simd.u32x8.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L821" target="_blank" rel="noopener" title="std.simd.u32x8.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.to_u8_bits(v: simd<u32, 8>) -> simd<u8, 32>
```

Reinterprets `v` as raw little-endian bytes.

<div class="ref-item" id="std-simd-u32x8-wrapping_add"><a class="ref-name" href="#std-simd-u32x8-wrapping_add">std.simd.u32x8.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L872" target="_blank" rel="noopener" title="std.simd.u32x8.wrapping_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.wrapping_add(a: simd<u32, 8>, b: simd<u32, 8>) -> simd<u32, 8>
```

<div class="ref-item" id="std-simd-u32x8-wrapping_sub"><a class="ref-name" href="#std-simd-u32x8-wrapping_sub">std.simd.u32x8.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L873" target="_blank" rel="noopener" title="std.simd.u32x8.wrapping_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u32x8.wrapping_sub(a: simd<u32, 8>, b: simd<u32, 8>) -> simd<u32, 8>
```

<div class="ref-item" id="std-simd-u64x2-compress"><a class="ref-name" href="#std-simd-u64x2-compress">std.simd.u64x2.compress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L972" target="_blank" rel="noopener" title="std.simd.u64x2.compress on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.compress(v: simd<u64, 2>, mask: simd<bool, 2>) -> simd<u64, 2>
```

Packs lanes where `mask[i]` is `true` into the lowest output lanes preserving order,
zero-filling the trailing lanes. Uses x86-64 `vpcompressq` when `avx512f` and `avx512vl`
are enabled (without `+soft-float`), else a portable fallback.

<div class="ref-item" id="std-simd-u64x2-from_array"><a class="ref-name" href="#std-simd-u64x2-from_array">std.simd.u64x2.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L939" target="_blank" rel="noopener" title="std.simd.u64x2.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.from_array(a: [u64; 2]) -> simd<u64, 2>
```

<div class="ref-item" id="std-simd-u64x2-from_u8_bits"><a class="ref-name" href="#std-simd-u64x2-from_u8_bits">std.simd.u64x2.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L944" target="_blank" rel="noopener" title="std.simd.u64x2.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.from_u8_bits(v: simd<u8, 16>) -> simd<u64, 2>
```

Reinterprets raw little-endian bytes as `simd<u64, 2>`.

<div class="ref-item" id="std-simd-u64x2-lane"><a class="ref-name" href="#std-simd-u64x2-lane">std.simd.u64x2.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L946" target="_blank" rel="noopener" title="std.simd.u64x2.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.lane(v: simd<u64, 2>, i: u64) -> u64
```

Lane `i`. Traps `bounds_check` unless `i < 2`, as an array index does.

<div class="ref-item" id="std-simd-u64x2-load"><a class="ref-name" href="#std-simd-u64x2-load">std.simd.u64x2.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L948" target="_blank" rel="noopener" title="std.simd.u64x2.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.load(bytes: [u8], at: u64) -> simd<u64, 2>
```

Unaligned 16-byte load of 2 `u64` lanes from `bytes[at..at + 16]`.

<div class="ref-item" id="std-simd-u64x2-load_slice"><a class="ref-name" href="#std-simd-u64x2-load_slice">std.simd.u64x2.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L952" target="_blank" rel="noopener" title="std.simd.u64x2.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.load_slice(xs: [u64], at: u64) -> simd<u64, 2>
```

Element-aligned load of 2 `u64` lanes from `xs[at..at + 2]`.

<div class="ref-item" id="std-simd-u64x2-max"><a class="ref-name" href="#std-simd-u64x2-max">std.simd.u64x2.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L975" target="_blank" rel="noopener" title="std.simd.u64x2.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.max(a: simd<u64, 2>, b: simd<u64, 2>) -> simd<u64, 2>
```

<div class="ref-item" id="std-simd-u64x2-min"><a class="ref-name" href="#std-simd-u64x2-min">std.simd.u64x2.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L974" target="_blank" rel="noopener" title="std.simd.u64x2.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.min(a: simd<u64, 2>, b: simd<u64, 2>) -> simd<u64, 2>
```

<div class="ref-item" id="std-simd-u64x2-popcount"><a class="ref-name" href="#std-simd-u64x2-popcount">std.simd.u64x2.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L956" target="_blank" rel="noopener" title="std.simd.u64x2.popcount on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.popcount(v: simd<u64, 2>) -> simd<u64, 2>
```

Per-lane population count.

<div class="ref-item" id="std-simd-u64x2-reduce_add"><a class="ref-name" href="#std-simd-u64x2-reduce_add">std.simd.u64x2.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L958" target="_blank" rel="noopener" title="std.simd.u64x2.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.reduce_add(v: simd<u64, 2>) -> u64
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-u64x2-reduce_max"><a class="ref-name" href="#std-simd-u64x2-reduce_max">std.simd.u64x2.reduce_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L984" target="_blank" rel="noopener" title="std.simd.u64x2.reduce_max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.reduce_max(v: simd<u64, 2>) -> u64
```

The largest lane.

<div class="ref-item" id="std-simd-u64x2-reduce_min"><a class="ref-name" href="#std-simd-u64x2-reduce_min">std.simd.u64x2.reduce_min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L977" target="_blank" rel="noopener" title="std.simd.u64x2.reduce_min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.reduce_min(v: simd<u64, 2>) -> u64
```

The smallest lane.

<div class="ref-item" id="std-simd-u64x2-rotate_left"><a class="ref-name" href="#std-simd-u64x2-rotate_left">std.simd.u64x2.rotate_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L962" target="_blank" rel="noopener" title="std.simd.u64x2.rotate_left on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.rotate_left(v: simd<u64, 2>, n: u64) -> simd<u64, 2>
```

Every lane rotated left by `n` bits, mod 64.

<div class="ref-item" id="std-simd-u64x2-rotate_right"><a class="ref-name" href="#std-simd-u64x2-rotate_right">std.simd.u64x2.rotate_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L960" target="_blank" rel="noopener" title="std.simd.u64x2.rotate_right on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.rotate_right(v: simd<u64, 2>, n: u64) -> simd<u64, 2>
```

Every lane rotated right by `n` bits, mod 64.

<div class="ref-item" id="std-simd-u64x2-sat_add"><a class="ref-name" href="#std-simd-u64x2-sat_add">std.simd.u64x2.sat_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L966" target="_blank" rel="noopener" title="std.simd.u64x2.sat_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.sat_add(a: simd<u64, 2>, b: simd<u64, 2>) -> simd<u64, 2>
```

Per-lane saturating unsigned addition, clamping to `std.u64.MAX`.

<div class="ref-item" id="std-simd-u64x2-sat_sub"><a class="ref-name" href="#std-simd-u64x2-sat_sub">std.simd.u64x2.sat_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L968" target="_blank" rel="noopener" title="std.simd.u64x2.sat_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.sat_sub(a: simd<u64, 2>, b: simd<u64, 2>) -> simd<u64, 2>
```

Per-lane saturating unsigned subtraction, clamping to `0`.

<div class="ref-item" id="std-simd-u64x2-select"><a class="ref-name" href="#std-simd-u64x2-select">std.simd.u64x2.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L964" target="_blank" rel="noopener" title="std.simd.u64x2.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.select(m: simd<bool, 2>, t: simd<u64, 2>, f: simd<u64, 2>) -> simd<u64, 2>
```

Per-lane select: `t` where `m` is true, `f` where false.

<div class="ref-item" id="std-simd-u64x2-splat"><a class="ref-name" href="#std-simd-u64x2-splat">std.simd.u64x2.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L938" target="_blank" rel="noopener" title="std.simd.u64x2.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.splat(x: u64) -> simd<u64, 2>
```

<div class="ref-item" id="std-simd-u64x2-store"><a class="ref-name" href="#std-simd-u64x2-store">std.simd.u64x2.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L950" target="_blank" rel="noopener" title="std.simd.u64x2.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.store(v: simd<u64, 2>, mut dst: [u8], at: u64)
```

Unaligned 16-byte store of 2 `u64` lanes into `dst[at..at + 16]`.

<div class="ref-item" id="std-simd-u64x2-store_slice"><a class="ref-name" href="#std-simd-u64x2-store_slice">std.simd.u64x2.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L954" target="_blank" rel="noopener" title="std.simd.u64x2.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.store_slice(v: simd<u64, 2>, mut dst: [u64], at: u64)
```

Element-aligned store of 2 `u64` lanes into `dst[at..at + 2]`.

<div class="ref-item" id="std-simd-u64x2-to_array"><a class="ref-name" href="#std-simd-u64x2-to_array">std.simd.u64x2.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L940" target="_blank" rel="noopener" title="std.simd.u64x2.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.to_array(v: simd<u64, 2>) -> [u64; 2]
```

<div class="ref-item" id="std-simd-u64x2-to_u8_bits"><a class="ref-name" href="#std-simd-u64x2-to_u8_bits">std.simd.u64x2.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L942" target="_blank" rel="noopener" title="std.simd.u64x2.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.to_u8_bits(v: simd<u64, 2>) -> simd<u8, 16>
```

Reinterprets `v` as raw little-endian bytes.

<div class="ref-item" id="std-simd-u64x2-wrapping_add"><a class="ref-name" href="#std-simd-u64x2-wrapping_add">std.simd.u64x2.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L990" target="_blank" rel="noopener" title="std.simd.u64x2.wrapping_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.wrapping_add(a: simd<u64, 2>, b: simd<u64, 2>) -> simd<u64, 2>
```

<div class="ref-item" id="std-simd-u64x2-wrapping_sub"><a class="ref-name" href="#std-simd-u64x2-wrapping_sub">std.simd.u64x2.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L991" target="_blank" rel="noopener" title="std.simd.u64x2.wrapping_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x2.wrapping_sub(a: simd<u64, 2>, b: simd<u64, 2>) -> simd<u64, 2>
```

<div class="ref-item" id="std-simd-u64x4-compress"><a class="ref-name" href="#std-simd-u64x4-compress">std.simd.u64x4.compress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1027" target="_blank" rel="noopener" title="std.simd.u64x4.compress on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.compress(v: simd<u64, 4>, mask: simd<bool, 4>) -> simd<u64, 4>
```

Packs lanes where `mask[i]` is `true` into the lowest output lanes preserving order,
zero-filling the trailing lanes. Uses x86-64 `vpcompressq` when `avx512f` and `avx512vl`
are enabled (without `+soft-float`), else a portable fallback.

<div class="ref-item" id="std-simd-u64x4-from_array"><a class="ref-name" href="#std-simd-u64x4-from_array">std.simd.u64x4.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L994" target="_blank" rel="noopener" title="std.simd.u64x4.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.from_array(a: [u64; 4]) -> simd<u64, 4>
```

<div class="ref-item" id="std-simd-u64x4-from_u8_bits"><a class="ref-name" href="#std-simd-u64x4-from_u8_bits">std.simd.u64x4.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L999" target="_blank" rel="noopener" title="std.simd.u64x4.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.from_u8_bits(v: simd<u8, 32>) -> simd<u64, 4>
```

Reinterprets raw little-endian bytes as `simd<u64, 4>`.

<div class="ref-item" id="std-simd-u64x4-lane"><a class="ref-name" href="#std-simd-u64x4-lane">std.simd.u64x4.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1001" target="_blank" rel="noopener" title="std.simd.u64x4.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.lane(v: simd<u64, 4>, i: u64) -> u64
```

Lane `i`. Traps `bounds_check` unless `i < 4`, as an array index does.

<div class="ref-item" id="std-simd-u64x4-load"><a class="ref-name" href="#std-simd-u64x4-load">std.simd.u64x4.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1003" target="_blank" rel="noopener" title="std.simd.u64x4.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.load(bytes: [u8], at: u64) -> simd<u64, 4>
```

Unaligned 32-byte load of 4 `u64` lanes from `bytes[at..at + 32]`.

<div class="ref-item" id="std-simd-u64x4-load_slice"><a class="ref-name" href="#std-simd-u64x4-load_slice">std.simd.u64x4.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1007" target="_blank" rel="noopener" title="std.simd.u64x4.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.load_slice(xs: [u64], at: u64) -> simd<u64, 4>
```

Element-aligned load of 4 `u64` lanes from `xs[at..at + 4]`.

<div class="ref-item" id="std-simd-u64x4-max"><a class="ref-name" href="#std-simd-u64x4-max">std.simd.u64x4.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1030" target="_blank" rel="noopener" title="std.simd.u64x4.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.max(a: simd<u64, 4>, b: simd<u64, 4>) -> simd<u64, 4>
```

<div class="ref-item" id="std-simd-u64x4-min"><a class="ref-name" href="#std-simd-u64x4-min">std.simd.u64x4.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1029" target="_blank" rel="noopener" title="std.simd.u64x4.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.min(a: simd<u64, 4>, b: simd<u64, 4>) -> simd<u64, 4>
```

<div class="ref-item" id="std-simd-u64x4-popcount"><a class="ref-name" href="#std-simd-u64x4-popcount">std.simd.u64x4.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1011" target="_blank" rel="noopener" title="std.simd.u64x4.popcount on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.popcount(v: simd<u64, 4>) -> simd<u64, 4>
```

Per-lane population count.

<div class="ref-item" id="std-simd-u64x4-reduce_add"><a class="ref-name" href="#std-simd-u64x4-reduce_add">std.simd.u64x4.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1013" target="_blank" rel="noopener" title="std.simd.u64x4.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.reduce_add(v: simd<u64, 4>) -> u64
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-u64x4-reduce_max"><a class="ref-name" href="#std-simd-u64x4-reduce_max">std.simd.u64x4.reduce_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1039" target="_blank" rel="noopener" title="std.simd.u64x4.reduce_max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.reduce_max(v: simd<u64, 4>) -> u64
```

The largest lane.

<div class="ref-item" id="std-simd-u64x4-reduce_min"><a class="ref-name" href="#std-simd-u64x4-reduce_min">std.simd.u64x4.reduce_min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1032" target="_blank" rel="noopener" title="std.simd.u64x4.reduce_min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.reduce_min(v: simd<u64, 4>) -> u64
```

The smallest lane.

<div class="ref-item" id="std-simd-u64x4-rotate_left"><a class="ref-name" href="#std-simd-u64x4-rotate_left">std.simd.u64x4.rotate_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1017" target="_blank" rel="noopener" title="std.simd.u64x4.rotate_left on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.rotate_left(v: simd<u64, 4>, n: u64) -> simd<u64, 4>
```

Every lane rotated left by `n` bits, mod 64.

<div class="ref-item" id="std-simd-u64x4-rotate_right"><a class="ref-name" href="#std-simd-u64x4-rotate_right">std.simd.u64x4.rotate_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1015" target="_blank" rel="noopener" title="std.simd.u64x4.rotate_right on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.rotate_right(v: simd<u64, 4>, n: u64) -> simd<u64, 4>
```

Every lane rotated right by `n` bits, mod 64.

<div class="ref-item" id="std-simd-u64x4-sat_add"><a class="ref-name" href="#std-simd-u64x4-sat_add">std.simd.u64x4.sat_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1021" target="_blank" rel="noopener" title="std.simd.u64x4.sat_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.sat_add(a: simd<u64, 4>, b: simd<u64, 4>) -> simd<u64, 4>
```

Per-lane saturating unsigned addition, clamping to `std.u64.MAX`.

<div class="ref-item" id="std-simd-u64x4-sat_sub"><a class="ref-name" href="#std-simd-u64x4-sat_sub">std.simd.u64x4.sat_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1023" target="_blank" rel="noopener" title="std.simd.u64x4.sat_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.sat_sub(a: simd<u64, 4>, b: simd<u64, 4>) -> simd<u64, 4>
```

Per-lane saturating unsigned subtraction, clamping to `0`.

<div class="ref-item" id="std-simd-u64x4-select"><a class="ref-name" href="#std-simd-u64x4-select">std.simd.u64x4.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1019" target="_blank" rel="noopener" title="std.simd.u64x4.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.select(m: simd<bool, 4>, t: simd<u64, 4>, f: simd<u64, 4>) -> simd<u64, 4>
```

Per-lane select: `t` where `m` is true, `f` where false.

<div class="ref-item" id="std-simd-u64x4-splat"><a class="ref-name" href="#std-simd-u64x4-splat">std.simd.u64x4.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L993" target="_blank" rel="noopener" title="std.simd.u64x4.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.splat(x: u64) -> simd<u64, 4>
```

<div class="ref-item" id="std-simd-u64x4-store"><a class="ref-name" href="#std-simd-u64x4-store">std.simd.u64x4.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1005" target="_blank" rel="noopener" title="std.simd.u64x4.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.store(v: simd<u64, 4>, mut dst: [u8], at: u64)
```

Unaligned 32-byte store of 4 `u64` lanes into `dst[at..at + 32]`.

<div class="ref-item" id="std-simd-u64x4-store_slice"><a class="ref-name" href="#std-simd-u64x4-store_slice">std.simd.u64x4.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1009" target="_blank" rel="noopener" title="std.simd.u64x4.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.store_slice(v: simd<u64, 4>, mut dst: [u64], at: u64)
```

Element-aligned store of 4 `u64` lanes into `dst[at..at + 4]`.

<div class="ref-item" id="std-simd-u64x4-to_array"><a class="ref-name" href="#std-simd-u64x4-to_array">std.simd.u64x4.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L995" target="_blank" rel="noopener" title="std.simd.u64x4.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.to_array(v: simd<u64, 4>) -> [u64; 4]
```

<div class="ref-item" id="std-simd-u64x4-to_u8_bits"><a class="ref-name" href="#std-simd-u64x4-to_u8_bits">std.simd.u64x4.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L997" target="_blank" rel="noopener" title="std.simd.u64x4.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.to_u8_bits(v: simd<u64, 4>) -> simd<u8, 32>
```

Reinterprets `v` as raw little-endian bytes.

<div class="ref-item" id="std-simd-u64x4-wrapping_add"><a class="ref-name" href="#std-simd-u64x4-wrapping_add">std.simd.u64x4.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1045" target="_blank" rel="noopener" title="std.simd.u64x4.wrapping_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.wrapping_add(a: simd<u64, 4>, b: simd<u64, 4>) -> simd<u64, 4>
```

<div class="ref-item" id="std-simd-u64x4-wrapping_sub"><a class="ref-name" href="#std-simd-u64x4-wrapping_sub">std.simd.u64x4.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1046" target="_blank" rel="noopener" title="std.simd.u64x4.wrapping_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x4.wrapping_sub(a: simd<u64, 4>, b: simd<u64, 4>) -> simd<u64, 4>
```

<div class="ref-item" id="std-simd-u64x8-compress"><a class="ref-name" href="#std-simd-u64x8-compress">std.simd.u64x8.compress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1082" target="_blank" rel="noopener" title="std.simd.u64x8.compress on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.compress(v: simd<u64, 8>, mask: simd<bool, 8>) -> simd<u64, 8>
```

Packs lanes where `mask[i]` is `true` into the lowest output lanes preserving order,
zero-filling the trailing lanes. Uses x86-64 `vpcompressq` when `avx512f` and `evex512`
are enabled (without `+soft-float`), else a portable fallback.

<div class="ref-item" id="std-simd-u64x8-from_array"><a class="ref-name" href="#std-simd-u64x8-from_array">std.simd.u64x8.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1049" target="_blank" rel="noopener" title="std.simd.u64x8.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.from_array(a: [u64; 8]) -> simd<u64, 8>
```

<div class="ref-item" id="std-simd-u64x8-from_u8_bits"><a class="ref-name" href="#std-simd-u64x8-from_u8_bits">std.simd.u64x8.from_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1054" target="_blank" rel="noopener" title="std.simd.u64x8.from_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.from_u8_bits(v: simd<u8, 64>) -> simd<u64, 8>
```

Reinterprets raw little-endian bytes as `simd<u64, 8>`.

<div class="ref-item" id="std-simd-u64x8-lane"><a class="ref-name" href="#std-simd-u64x8-lane">std.simd.u64x8.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1056" target="_blank" rel="noopener" title="std.simd.u64x8.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.lane(v: simd<u64, 8>, i: u64) -> u64
```

Lane `i`. Traps `bounds_check` unless `i < 8`, as an array index does.

<div class="ref-item" id="std-simd-u64x8-load"><a class="ref-name" href="#std-simd-u64x8-load">std.simd.u64x8.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1058" target="_blank" rel="noopener" title="std.simd.u64x8.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.load(bytes: [u8], at: u64) -> simd<u64, 8>
```

Unaligned 64-byte load of 8 `u64` lanes from `bytes[at..at + 64]`.

<div class="ref-item" id="std-simd-u64x8-load_slice"><a class="ref-name" href="#std-simd-u64x8-load_slice">std.simd.u64x8.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1062" target="_blank" rel="noopener" title="std.simd.u64x8.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.load_slice(xs: [u64], at: u64) -> simd<u64, 8>
```

Element-aligned load of 8 `u64` lanes from `xs[at..at + 8]`.

<div class="ref-item" id="std-simd-u64x8-max"><a class="ref-name" href="#std-simd-u64x8-max">std.simd.u64x8.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1085" target="_blank" rel="noopener" title="std.simd.u64x8.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.max(a: simd<u64, 8>, b: simd<u64, 8>) -> simd<u64, 8>
```

<div class="ref-item" id="std-simd-u64x8-min"><a class="ref-name" href="#std-simd-u64x8-min">std.simd.u64x8.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1084" target="_blank" rel="noopener" title="std.simd.u64x8.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.min(a: simd<u64, 8>, b: simd<u64, 8>) -> simd<u64, 8>
```

<div class="ref-item" id="std-simd-u64x8-popcount"><a class="ref-name" href="#std-simd-u64x8-popcount">std.simd.u64x8.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1066" target="_blank" rel="noopener" title="std.simd.u64x8.popcount on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.popcount(v: simd<u64, 8>) -> simd<u64, 8>
```

Per-lane population count.

<div class="ref-item" id="std-simd-u64x8-reduce_add"><a class="ref-name" href="#std-simd-u64x8-reduce_add">std.simd.u64x8.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1068" target="_blank" rel="noopener" title="std.simd.u64x8.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.reduce_add(v: simd<u64, 8>) -> u64
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-u64x8-reduce_max"><a class="ref-name" href="#std-simd-u64x8-reduce_max">std.simd.u64x8.reduce_max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1094" target="_blank" rel="noopener" title="std.simd.u64x8.reduce_max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.reduce_max(v: simd<u64, 8>) -> u64
```

The largest lane.

<div class="ref-item" id="std-simd-u64x8-reduce_min"><a class="ref-name" href="#std-simd-u64x8-reduce_min">std.simd.u64x8.reduce_min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1087" target="_blank" rel="noopener" title="std.simd.u64x8.reduce_min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.reduce_min(v: simd<u64, 8>) -> u64
```

The smallest lane.

<div class="ref-item" id="std-simd-u64x8-rotate_left"><a class="ref-name" href="#std-simd-u64x8-rotate_left">std.simd.u64x8.rotate_left</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1072" target="_blank" rel="noopener" title="std.simd.u64x8.rotate_left on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.rotate_left(v: simd<u64, 8>, n: u64) -> simd<u64, 8>
```

Every lane rotated left by `n` bits, mod 64.

<div class="ref-item" id="std-simd-u64x8-rotate_right"><a class="ref-name" href="#std-simd-u64x8-rotate_right">std.simd.u64x8.rotate_right</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1070" target="_blank" rel="noopener" title="std.simd.u64x8.rotate_right on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.rotate_right(v: simd<u64, 8>, n: u64) -> simd<u64, 8>
```

Every lane rotated right by `n` bits, mod 64.

<div class="ref-item" id="std-simd-u64x8-sat_add"><a class="ref-name" href="#std-simd-u64x8-sat_add">std.simd.u64x8.sat_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1076" target="_blank" rel="noopener" title="std.simd.u64x8.sat_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.sat_add(a: simd<u64, 8>, b: simd<u64, 8>) -> simd<u64, 8>
```

Per-lane saturating unsigned addition, clamping to `std.u64.MAX`.

<div class="ref-item" id="std-simd-u64x8-sat_sub"><a class="ref-name" href="#std-simd-u64x8-sat_sub">std.simd.u64x8.sat_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1078" target="_blank" rel="noopener" title="std.simd.u64x8.sat_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.sat_sub(a: simd<u64, 8>, b: simd<u64, 8>) -> simd<u64, 8>
```

Per-lane saturating unsigned subtraction, clamping to `0`.

<div class="ref-item" id="std-simd-u64x8-select"><a class="ref-name" href="#std-simd-u64x8-select">std.simd.u64x8.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1074" target="_blank" rel="noopener" title="std.simd.u64x8.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.select(m: simd<bool, 8>, t: simd<u64, 8>, f: simd<u64, 8>) -> simd<u64, 8>
```

Per-lane select: `t` where `m` is true, `f` where false.

<div class="ref-item" id="std-simd-u64x8-splat"><a class="ref-name" href="#std-simd-u64x8-splat">std.simd.u64x8.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1048" target="_blank" rel="noopener" title="std.simd.u64x8.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.splat(x: u64) -> simd<u64, 8>
```

<div class="ref-item" id="std-simd-u64x8-store"><a class="ref-name" href="#std-simd-u64x8-store">std.simd.u64x8.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1060" target="_blank" rel="noopener" title="std.simd.u64x8.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.store(v: simd<u64, 8>, mut dst: [u8], at: u64)
```

Unaligned 64-byte store of 8 `u64` lanes into `dst[at..at + 64]`.

<div class="ref-item" id="std-simd-u64x8-store_slice"><a class="ref-name" href="#std-simd-u64x8-store_slice">std.simd.u64x8.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1064" target="_blank" rel="noopener" title="std.simd.u64x8.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.store_slice(v: simd<u64, 8>, mut dst: [u64], at: u64)
```

Element-aligned store of 8 `u64` lanes into `dst[at..at + 8]`.

<div class="ref-item" id="std-simd-u64x8-to_array"><a class="ref-name" href="#std-simd-u64x8-to_array">std.simd.u64x8.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1050" target="_blank" rel="noopener" title="std.simd.u64x8.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.to_array(v: simd<u64, 8>) -> [u64; 8]
```

<div class="ref-item" id="std-simd-u64x8-to_u8_bits"><a class="ref-name" href="#std-simd-u64x8-to_u8_bits">std.simd.u64x8.to_u8_bits</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1052" target="_blank" rel="noopener" title="std.simd.u64x8.to_u8_bits on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.to_u8_bits(v: simd<u64, 8>) -> simd<u8, 64>
```

Reinterprets `v` as raw little-endian bytes.

<div class="ref-item" id="std-simd-u64x8-wrapping_add"><a class="ref-name" href="#std-simd-u64x8-wrapping_add">std.simd.u64x8.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1100" target="_blank" rel="noopener" title="std.simd.u64x8.wrapping_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.wrapping_add(a: simd<u64, 8>, b: simd<u64, 8>) -> simd<u64, 8>
```

<div class="ref-item" id="std-simd-u64x8-wrapping_sub"><a class="ref-name" href="#std-simd-u64x8-wrapping_sub">std.simd.u64x8.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L1101" target="_blank" rel="noopener" title="std.simd.u64x8.wrapping_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u64x8.wrapping_sub(a: simd<u64, 8>, b: simd<u64, 8>) -> simd<u64, 8>
```

<div class="ref-item" id="std-simd-u8x16-alignr"><a class="ref-name" href="#std-simd-u8x16-alignr">std.simd.u8x16.alignr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L283" target="_blank" rel="noopener" title="std.simd.u8x16.alignr on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.alignr(prev: simd<u8, 16>, curr: simd<u8, 16>, k: u32) -> simd<u8, 16>
```

Lane `i` reads `prev[k + i]` while `k + i < 16`, then `curr[k + i - 16]`, as `palignr` does;
traps `bounds_check` unless `k <= 16`.

<div class="ref-item" id="std-simd-u8x16-compress"><a class="ref-name" href="#std-simd-u8x16-compress">std.simd.u8x16.compress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L307" target="_blank" rel="noopener" title="std.simd.u8x16.compress on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.compress(v: simd<u8, 16>, mask: simd<bool, 16>) -> simd<u8, 16>
```

Packs lanes where `mask[i]` is `true` into the lowest output lanes preserving order,
zero-filling the trailing lanes. Uses x86-64 `vpcompressb` when `avx512f`, `avx512bw`,
`avx512vbmi2`, and `avx512vl` are enabled, else a portable fallback.

<div class="ref-item" id="std-simd-u8x16-from_array"><a class="ref-name" href="#std-simd-u8x16-from_array">std.simd.u8x16.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L207" target="_blank" rel="noopener" title="std.simd.u8x16.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.from_array(a: [u8; 16]) -> simd<u8, 16>
```

<div class="ref-item" id="std-simd-u8x16-in_range"><a class="ref-name" href="#std-simd-u8x16-in_range">std.simd.u8x16.in_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L315" target="_blank" rel="noopener" title="std.simd.u8x16.in_range on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.in_range(v: simd<u8, 16>, lo: u8, hi: u8) -> simd<bool, 16> requires lo <= hi
```

A mask of the lanes in `lo..=hi` (`lo <= hi`), as `(v - lo) <= hi - lo`.

<div class="ref-item" id="std-simd-u8x16-lane"><a class="ref-name" href="#std-simd-u8x16-lane">std.simd.u8x16.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L210" target="_blank" rel="noopener" title="std.simd.u8x16.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.lane(v: simd<u8, 16>, i: u64) -> u8
```

Lane `i`. Traps `bounds_check` unless `i < 16`.

<div class="ref-item" id="std-simd-u8x16-load"><a class="ref-name" href="#std-simd-u8x16-load">std.simd.u8x16.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L212" target="_blank" rel="noopener" title="std.simd.u8x16.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.load(bytes: [u8], at: u64) -> simd<u8, 16>
```

Unaligned 16-byte load from `bytes[at..at + 16]`; traps `bounds_check` unless `at + 16 <= bytes.len`.

<div class="ref-item" id="std-simd-u8x16-load_slice"><a class="ref-name" href="#std-simd-u8x16-load_slice">std.simd.u8x16.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L278" target="_blank" rel="noopener" title="std.simd.u8x16.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.load_slice(bytes: [u8], at: u64) -> simd<u8, 16>
```

Unaligned 16-byte load from a `[u8]` slice; traps `bounds_check` unless `at + 16 <= bytes.len`.

<div class="ref-item" id="std-simd-u8x16-load_tail"><a class="ref-name" href="#std-simd-u8x16-load_tail">std.simd.u8x16.load_tail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L267" target="_blank" rel="noopener" title="std.simd.u8x16.load_tail on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.load_tail(bytes: [u8], at: u64, pad: u8) -> simd<u8, 16> requires at <= bytes.len
```

The 16 bytes at `at`, padding past `bytes.len` with `pad` (never reads past the slice).
Not admitted in `requires`, `ensures`, or refined-type predicates.

<div class="ref-item" id="std-simd-u8x16-max"><a class="ref-name" href="#std-simd-u8x16-max">std.simd.u8x16.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L311" target="_blank" rel="noopener" title="std.simd.u8x16.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.max(a: simd<u8, 16>, b: simd<u8, 16>) -> simd<u8, 16>
```

The larger lane of each pair.

<div class="ref-item" id="std-simd-u8x16-min"><a class="ref-name" href="#std-simd-u8x16-min">std.simd.u8x16.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L309" target="_blank" rel="noopener" title="std.simd.u8x16.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.min(a: simd<u8, 16>, b: simd<u8, 16>) -> simd<u8, 16>
```

The smaller lane of each pair.

<div class="ref-item" id="std-simd-u8x16-popcount"><a class="ref-name" href="#std-simd-u8x16-popcount">std.simd.u8x16.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L285" target="_blank" rel="noopener" title="std.simd.u8x16.popcount on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.popcount(v: simd<u8, 16>) -> simd<u8, 16>
```

Per-lane population count (`0..=8`).

<div class="ref-item" id="std-simd-u8x16-reduce_add"><a class="ref-name" href="#std-simd-u8x16-reduce_add">std.simd.u8x16.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L287" target="_blank" rel="noopener" title="std.simd.u8x16.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.reduce_add(v: simd<u8, 16>) -> u8
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-u8x16-sat_add"><a class="ref-name" href="#std-simd-u8x16-sat_add">std.simd.u8x16.sat_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L290" target="_blank" rel="noopener" title="std.simd.u8x16.sat_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.sat_add(a: simd<u8, 16>, b: simd<u8, 16>) -> simd<u8, 16>
```

<div class="ref-item" id="std-simd-u8x16-sat_sub"><a class="ref-name" href="#std-simd-u8x16-sat_sub">std.simd.u8x16.sat_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L291" target="_blank" rel="noopener" title="std.simd.u8x16.sat_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.sat_sub(a: simd<u8, 16>, b: simd<u8, 16>) -> simd<u8, 16>
```

<div class="ref-item" id="std-simd-u8x16-select"><a class="ref-name" href="#std-simd-u8x16-select">std.simd.u8x16.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L292" target="_blank" rel="noopener" title="std.simd.u8x16.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.select(m: simd<bool, 16>, t: simd<u8, 16>, f: simd<u8, 16>) -> simd<u8, 16>
```

<div class="ref-item" id="std-simd-u8x16-splat"><a class="ref-name" href="#std-simd-u8x16-splat">std.simd.u8x16.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L206" target="_blank" rel="noopener" title="std.simd.u8x16.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.splat(x: u8) -> simd<u8, 16>
```

<div class="ref-item" id="std-simd-u8x16-store"><a class="ref-name" href="#std-simd-u8x16-store">std.simd.u8x16.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L214" target="_blank" rel="noopener" title="std.simd.u8x16.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.store(v: simd<u8, 16>, mut dst: [u8], at: u64)
```

Unaligned 16-byte store into `dst[at..at + 16]`; traps `bounds_check` unless `at + 16 <= dst.len`.

<div class="ref-item" id="std-simd-u8x16-store_slice"><a class="ref-name" href="#std-simd-u8x16-store_slice">std.simd.u8x16.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L280" target="_blank" rel="noopener" title="std.simd.u8x16.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.store_slice(v: simd<u8, 16>, mut dst: [u8], at: u64)
```

Unaligned 16-byte store into `dst[at..at + 16]`; traps `bounds_check` unless `at + 16 <= dst.len`.

<div class="ref-item" id="std-simd-u8x16-swizzle"><a class="ref-name" href="#std-simd-u8x16-swizzle">std.simd.u8x16.swizzle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L289" target="_blank" rel="noopener" title="std.simd.u8x16.swizzle on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.swizzle(tbl: simd<u8, 16>, idx: simd<u8, 16>) -> simd<u8, 16>
```

Per-16-byte-block byte table lookup: lane `i` reads `tbl[idx[i]]`, or `0` when `idx[i] >= 16`.

<div class="ref-item" id="std-simd-u8x16-to_array"><a class="ref-name" href="#std-simd-u8x16-to_array">std.simd.u8x16.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L208" target="_blank" rel="noopener" title="std.simd.u8x16.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.to_array(v: simd<u8, 16>) -> [u8; 16]
```

<div class="ref-item" id="std-simd-u8x16-to_ascii_lower"><a class="ref-name" href="#std-simd-u8x16-to_ascii_lower">std.simd.u8x16.to_ascii_lower</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L319" target="_blank" rel="noopener" title="std.simd.u8x16.to_ascii_lower on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.to_ascii_lower(v: simd<u8, 16>) -> simd<u8, 16>
```

ASCII `A..=Z` lowered by 32, every other byte unchanged.

<div class="ref-item" id="std-simd-u8x16-udot"><a class="ref-name" href="#std-simd-u8x16-udot">std.simd.u8x16.udot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L298" target="_blank" rel="noopener" title="std.simd.u8x16.udot on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.udot(acc: simd<u32, 4>, a: simd<u8, 16>, b: simd<u8, 16>) -> simd<u32, 4>
```

Each of the four `u32` lanes accumulates `acc[k]` plus the four unsigned products of its
4-byte operand quarter, wrapping modulo 2^32 (uses ARM64 `UDOT` when
dotprod is enabled, else widening vector multiply-add). `255 * 255 * 4 = 260100` fits
exactly in `u16`/`u32` before adding `acc`.

<div class="ref-item" id="std-simd-u8x16-usdot"><a class="ref-name" href="#std-simd-u8x16-usdot">std.simd.u8x16.usdot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L303" target="_blank" rel="noopener" title="std.simd.u8x16.usdot on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.usdot(acc: simd<i32, 4>, a: simd<u8, 16>, b: simd<i8, 16>) -> simd<i32, 4>
```

Each of the four `i32` lanes accumulates `acc[k]` plus the four unsigned-by-signed products
`a[4 * k + j] * b[4 * k + j]` (`u8 * i8`, exact and never saturating; the sum wraps modulo
2^32 when added to `acc`). Uses x86-64 `vpdpbusd` when `avx512f`, `avx512vnni`, and `avx512vl`
are enabled, else exact widening multiply-add.

<div class="ref-item" id="std-simd-u8x16-wrapping_add"><a class="ref-name" href="#std-simd-u8x16-wrapping_add">std.simd.u8x16.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L312" target="_blank" rel="noopener" title="std.simd.u8x16.wrapping_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.wrapping_add(a: simd<u8, 16>, b: simd<u8, 16>) -> simd<u8, 16>
```

<div class="ref-item" id="std-simd-u8x16-wrapping_sub"><a class="ref-name" href="#std-simd-u8x16-wrapping_sub">std.simd.u8x16.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L313" target="_blank" rel="noopener" title="std.simd.u8x16.wrapping_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x16.wrapping_sub(a: simd<u8, 16>, b: simd<u8, 16>) -> simd<u8, 16>
```

<div class="ref-item" id="std-simd-u8x32-alignr"><a class="ref-name" href="#std-simd-u8x32-alignr">std.simd.u8x32.alignr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L361" target="_blank" rel="noopener" title="std.simd.u8x32.alignr on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.alignr(prev: simd<u8, 32>, curr: simd<u8, 32>, k: u32) -> simd<u8, 32>
```

Lane `i` reads `prev[k + i]` while `k + i < 32`, then `curr[k + i - 32]`;
traps `bounds_check` unless `k <= 32`.

<div class="ref-item" id="std-simd-u8x32-compress"><a class="ref-name" href="#std-simd-u8x32-compress">std.simd.u8x32.compress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L379" target="_blank" rel="noopener" title="std.simd.u8x32.compress on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.compress(v: simd<u8, 32>, mask: simd<bool, 32>) -> simd<u8, 32>
```

Packs lanes where `mask[i]` is `true` into the lowest output lanes preserving order,
zero-filling the trailing lanes. Uses x86-64 `vpcompressb` when `avx512f`, `avx512bw`,
`avx512vbmi2`, and `avx512vl` are enabled, else a portable fallback.

<div class="ref-item" id="std-simd-u8x32-from_array"><a class="ref-name" href="#std-simd-u8x32-from_array">std.simd.u8x32.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L324" target="_blank" rel="noopener" title="std.simd.u8x32.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.from_array(a: [u8; 32]) -> simd<u8, 32>
```

<div class="ref-item" id="std-simd-u8x32-in_range"><a class="ref-name" href="#std-simd-u8x32-in_range">std.simd.u8x32.in_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L384" target="_blank" rel="noopener" title="std.simd.u8x32.in_range on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.in_range(v: simd<u8, 32>, lo: u8, hi: u8) -> simd<bool, 32> requires lo <= hi
```

<div class="ref-item" id="std-simd-u8x32-lane"><a class="ref-name" href="#std-simd-u8x32-lane">std.simd.u8x32.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L327" target="_blank" rel="noopener" title="std.simd.u8x32.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.lane(v: simd<u8, 32>, i: u64) -> u8
```

Lane `i`. Traps `bounds_check` unless `i < 32`.

<div class="ref-item" id="std-simd-u8x32-load"><a class="ref-name" href="#std-simd-u8x32-load">std.simd.u8x32.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L329" target="_blank" rel="noopener" title="std.simd.u8x32.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.load(bytes: [u8], at: u64) -> simd<u8, 32>
```

Unaligned 32-byte load from `bytes[at..at + 32]`; traps `bounds_check` unless `at + 32 <= bytes.len`.

<div class="ref-item" id="std-simd-u8x32-load_slice"><a class="ref-name" href="#std-simd-u8x32-load_slice">std.simd.u8x32.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L356" target="_blank" rel="noopener" title="std.simd.u8x32.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.load_slice(bytes: [u8], at: u64) -> simd<u8, 32>
```

Unaligned 32-byte load from a `[u8]` slice; traps `bounds_check` unless `at + 32 <= bytes.len`.

<div class="ref-item" id="std-simd-u8x32-load_tail"><a class="ref-name" href="#std-simd-u8x32-load_tail">std.simd.u8x32.load_tail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L336" target="_blank" rel="noopener" title="std.simd.u8x32.load_tail on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.load_tail(bytes: [u8], at: u64, pad: u8) -> simd<u8, 32> requires at <= bytes.len
```

The 32 bytes at `at`, padding past `bytes.len` with `pad` (never reads past the slice).
Not admitted in `requires`, `ensures`, or refined-type predicates.

<div class="ref-item" id="std-simd-u8x32-max"><a class="ref-name" href="#std-simd-u8x32-max">std.simd.u8x32.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L381" target="_blank" rel="noopener" title="std.simd.u8x32.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.max(a: simd<u8, 32>, b: simd<u8, 32>) -> simd<u8, 32>
```

<div class="ref-item" id="std-simd-u8x32-min"><a class="ref-name" href="#std-simd-u8x32-min">std.simd.u8x32.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L380" target="_blank" rel="noopener" title="std.simd.u8x32.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.min(a: simd<u8, 32>, b: simd<u8, 32>) -> simd<u8, 32>
```

<div class="ref-item" id="std-simd-u8x32-popcount"><a class="ref-name" href="#std-simd-u8x32-popcount">std.simd.u8x32.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L363" target="_blank" rel="noopener" title="std.simd.u8x32.popcount on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.popcount(v: simd<u8, 32>) -> simd<u8, 32>
```

Per-lane population count (`0..=8`).

<div class="ref-item" id="std-simd-u8x32-reduce_add"><a class="ref-name" href="#std-simd-u8x32-reduce_add">std.simd.u8x32.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L365" target="_blank" rel="noopener" title="std.simd.u8x32.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.reduce_add(v: simd<u8, 32>) -> u8
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-u8x32-sat_add"><a class="ref-name" href="#std-simd-u8x32-sat_add">std.simd.u8x32.sat_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L368" target="_blank" rel="noopener" title="std.simd.u8x32.sat_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.sat_add(a: simd<u8, 32>, b: simd<u8, 32>) -> simd<u8, 32>
```

<div class="ref-item" id="std-simd-u8x32-sat_sub"><a class="ref-name" href="#std-simd-u8x32-sat_sub">std.simd.u8x32.sat_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L369" target="_blank" rel="noopener" title="std.simd.u8x32.sat_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.sat_sub(a: simd<u8, 32>, b: simd<u8, 32>) -> simd<u8, 32>
```

<div class="ref-item" id="std-simd-u8x32-select"><a class="ref-name" href="#std-simd-u8x32-select">std.simd.u8x32.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L370" target="_blank" rel="noopener" title="std.simd.u8x32.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.select(m: simd<bool, 32>, t: simd<u8, 32>, f: simd<u8, 32>) -> simd<u8, 32>
```

<div class="ref-item" id="std-simd-u8x32-splat"><a class="ref-name" href="#std-simd-u8x32-splat">std.simd.u8x32.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L323" target="_blank" rel="noopener" title="std.simd.u8x32.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.splat(x: u8) -> simd<u8, 32>
```

<div class="ref-item" id="std-simd-u8x32-store"><a class="ref-name" href="#std-simd-u8x32-store">std.simd.u8x32.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L331" target="_blank" rel="noopener" title="std.simd.u8x32.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.store(v: simd<u8, 32>, mut dst: [u8], at: u64)
```

Unaligned 32-byte store into `dst[at..at + 32]`; traps `bounds_check` unless `at + 32 <= dst.len`.

<div class="ref-item" id="std-simd-u8x32-store_slice"><a class="ref-name" href="#std-simd-u8x32-store_slice">std.simd.u8x32.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L358" target="_blank" rel="noopener" title="std.simd.u8x32.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.store_slice(v: simd<u8, 32>, mut dst: [u8], at: u64)
```

Unaligned 32-byte store into `dst[at..at + 32]`; traps `bounds_check` unless `at + 32 <= dst.len`.

<div class="ref-item" id="std-simd-u8x32-swizzle"><a class="ref-name" href="#std-simd-u8x32-swizzle">std.simd.u8x32.swizzle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L367" target="_blank" rel="noopener" title="std.simd.u8x32.swizzle on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.swizzle(tbl: simd<u8, 32>, idx: simd<u8, 32>) -> simd<u8, 32>
```

Per-16-byte-block byte table lookup: lane `i` reads `tbl[(i & ~15) + idx[i]]`, or `0` when `idx[i] >= 16`.

<div class="ref-item" id="std-simd-u8x32-to_array"><a class="ref-name" href="#std-simd-u8x32-to_array">std.simd.u8x32.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L325" target="_blank" rel="noopener" title="std.simd.u8x32.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.to_array(v: simd<u8, 32>) -> [u8; 32]
```

<div class="ref-item" id="std-simd-u8x32-to_ascii_lower"><a class="ref-name" href="#std-simd-u8x32-to_ascii_lower">std.simd.u8x32.to_ascii_lower</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L387" target="_blank" rel="noopener" title="std.simd.u8x32.to_ascii_lower on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.to_ascii_lower(v: simd<u8, 32>) -> simd<u8, 32>
```

<div class="ref-item" id="std-simd-u8x32-usdot"><a class="ref-name" href="#std-simd-u8x32-usdot">std.simd.u8x32.usdot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L375" target="_blank" rel="noopener" title="std.simd.u8x32.usdot on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.usdot(acc: simd<i32, 8>, a: simd<u8, 32>, b: simd<i8, 32>) -> simd<i32, 8>
```

Each of the eight `i32` lanes accumulates `acc[k]` plus the four unsigned-by-signed products
`a[4 * k + j] * b[4 * k + j]` (`u8 * i8`, exact and never saturating; the sum wraps modulo
2^32 when added to `acc`). Uses x86-64 `vpdpbusd` when `avx512f`, `avx512vnni`, and `avx512vl`
are enabled, else exact widening multiply-add.

<div class="ref-item" id="std-simd-u8x32-wrapping_add"><a class="ref-name" href="#std-simd-u8x32-wrapping_add">std.simd.u8x32.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L382" target="_blank" rel="noopener" title="std.simd.u8x32.wrapping_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.wrapping_add(a: simd<u8, 32>, b: simd<u8, 32>) -> simd<u8, 32>
```

<div class="ref-item" id="std-simd-u8x32-wrapping_sub"><a class="ref-name" href="#std-simd-u8x32-wrapping_sub">std.simd.u8x32.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L383" target="_blank" rel="noopener" title="std.simd.u8x32.wrapping_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x32.wrapping_sub(a: simd<u8, 32>, b: simd<u8, 32>) -> simd<u8, 32>
```

<div class="ref-item" id="std-simd-u8x64-alignr"><a class="ref-name" href="#std-simd-u8x64-alignr">std.simd.u8x64.alignr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L439" target="_blank" rel="noopener" title="std.simd.u8x64.alignr on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.alignr(prev: simd<u8, 64>, curr: simd<u8, 64>, k: u32) -> simd<u8, 64>
```

Lane `i` reads `prev[k + i]` while `k + i < 64`, then `curr[k + i - 64]`;
traps `bounds_check` unless `k <= 64`.

<div class="ref-item" id="std-simd-u8x64-compress"><a class="ref-name" href="#std-simd-u8x64-compress">std.simd.u8x64.compress</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L457" target="_blank" rel="noopener" title="std.simd.u8x64.compress on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.compress(v: simd<u8, 64>, mask: simd<bool, 64>) -> simd<u8, 64>
```

Packs lanes where `mask[i]` is `true` into the lowest output lanes preserving order,
zero-filling the trailing lanes. Uses x86-64 `vpcompressb` when `avx512f`, `avx512bw`, and
`avx512vbmi2` are enabled (without `-evex512`), else a portable fallback.

<div class="ref-item" id="std-simd-u8x64-from_array"><a class="ref-name" href="#std-simd-u8x64-from_array">std.simd.u8x64.from_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L392" target="_blank" rel="noopener" title="std.simd.u8x64.from_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.from_array(a: [u8; 64]) -> simd<u8, 64>
```

<div class="ref-item" id="std-simd-u8x64-in_range"><a class="ref-name" href="#std-simd-u8x64-in_range">std.simd.u8x64.in_range</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L462" target="_blank" rel="noopener" title="std.simd.u8x64.in_range on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.in_range(v: simd<u8, 64>, lo: u8, hi: u8) -> simd<bool, 64> requires lo <= hi
```

<div class="ref-item" id="std-simd-u8x64-lane"><a class="ref-name" href="#std-simd-u8x64-lane">std.simd.u8x64.lane</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L395" target="_blank" rel="noopener" title="std.simd.u8x64.lane on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.lane(v: simd<u8, 64>, i: u64) -> u8
```

Lane `i`. Traps `bounds_check` unless `i < 64`.

<div class="ref-item" id="std-simd-u8x64-load"><a class="ref-name" href="#std-simd-u8x64-load">std.simd.u8x64.load</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L397" target="_blank" rel="noopener" title="std.simd.u8x64.load on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.load(bytes: [u8], at: u64) -> simd<u8, 64>
```

Unaligned 64-byte load from `bytes[at..at + 64]`; traps `bounds_check` unless `at + 64 <= bytes.len`.

<div class="ref-item" id="std-simd-u8x64-load_slice"><a class="ref-name" href="#std-simd-u8x64-load_slice">std.simd.u8x64.load_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L434" target="_blank" rel="noopener" title="std.simd.u8x64.load_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.load_slice(bytes: [u8], at: u64) -> simd<u8, 64>
```

Unaligned 64-byte load from a `[u8]` slice; traps `bounds_check` unless `at + 64 <= bytes.len`.

<div class="ref-item" id="std-simd-u8x64-load_tail"><a class="ref-name" href="#std-simd-u8x64-load_tail">std.simd.u8x64.load_tail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L404" target="_blank" rel="noopener" title="std.simd.u8x64.load_tail on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.load_tail(bytes: [u8], at: u64, pad: u8) -> simd<u8, 64> requires at <= bytes.len
```

The 64 bytes at `at`, padding past `bytes.len` with `pad` (never reads past the slice).
Not admitted in `requires`, `ensures`, or refined-type predicates.

<div class="ref-item" id="std-simd-u8x64-max"><a class="ref-name" href="#std-simd-u8x64-max">std.simd.u8x64.max</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L459" target="_blank" rel="noopener" title="std.simd.u8x64.max on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.max(a: simd<u8, 64>, b: simd<u8, 64>) -> simd<u8, 64>
```

<div class="ref-item" id="std-simd-u8x64-min"><a class="ref-name" href="#std-simd-u8x64-min">std.simd.u8x64.min</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L458" target="_blank" rel="noopener" title="std.simd.u8x64.min on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.min(a: simd<u8, 64>, b: simd<u8, 64>) -> simd<u8, 64>
```

<div class="ref-item" id="std-simd-u8x64-popcount"><a class="ref-name" href="#std-simd-u8x64-popcount">std.simd.u8x64.popcount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L441" target="_blank" rel="noopener" title="std.simd.u8x64.popcount on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.popcount(v: simd<u8, 64>) -> simd<u8, 64>
```

Per-lane population count (`0..=8`).

<div class="ref-item" id="std-simd-u8x64-reduce_add"><a class="ref-name" href="#std-simd-u8x64-reduce_add">std.simd.u8x64.reduce_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L443" target="_blank" rel="noopener" title="std.simd.u8x64.reduce_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.reduce_add(v: simd<u8, 64>) -> u8
```

The wrapping sum of every lane.

<div class="ref-item" id="std-simd-u8x64-sat_add"><a class="ref-name" href="#std-simd-u8x64-sat_add">std.simd.u8x64.sat_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L446" target="_blank" rel="noopener" title="std.simd.u8x64.sat_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.sat_add(a: simd<u8, 64>, b: simd<u8, 64>) -> simd<u8, 64>
```

<div class="ref-item" id="std-simd-u8x64-sat_sub"><a class="ref-name" href="#std-simd-u8x64-sat_sub">std.simd.u8x64.sat_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L447" target="_blank" rel="noopener" title="std.simd.u8x64.sat_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.sat_sub(a: simd<u8, 64>, b: simd<u8, 64>) -> simd<u8, 64>
```

<div class="ref-item" id="std-simd-u8x64-select"><a class="ref-name" href="#std-simd-u8x64-select">std.simd.u8x64.select</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L448" target="_blank" rel="noopener" title="std.simd.u8x64.select on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.select(m: simd<bool, 64>, t: simd<u8, 64>, f: simd<u8, 64>) -> simd<u8, 64>
```

<div class="ref-item" id="std-simd-u8x64-splat"><a class="ref-name" href="#std-simd-u8x64-splat">std.simd.u8x64.splat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L391" target="_blank" rel="noopener" title="std.simd.u8x64.splat on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.splat(x: u8) -> simd<u8, 64>
```

<div class="ref-item" id="std-simd-u8x64-store"><a class="ref-name" href="#std-simd-u8x64-store">std.simd.u8x64.store</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L399" target="_blank" rel="noopener" title="std.simd.u8x64.store on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.store(v: simd<u8, 64>, mut dst: [u8], at: u64)
```

Unaligned 64-byte store into `dst[at..at + 64]`; traps `bounds_check` unless `at + 64 <= dst.len`.

<div class="ref-item" id="std-simd-u8x64-store_slice"><a class="ref-name" href="#std-simd-u8x64-store_slice">std.simd.u8x64.store_slice</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L436" target="_blank" rel="noopener" title="std.simd.u8x64.store_slice on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.store_slice(v: simd<u8, 64>, mut dst: [u8], at: u64)
```

Unaligned 64-byte store into `dst[at..at + 64]`; traps `bounds_check` unless `at + 64 <= dst.len`.

<div class="ref-item" id="std-simd-u8x64-swizzle"><a class="ref-name" href="#std-simd-u8x64-swizzle">std.simd.u8x64.swizzle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L445" target="_blank" rel="noopener" title="std.simd.u8x64.swizzle on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.swizzle(tbl: simd<u8, 64>, idx: simd<u8, 64>) -> simd<u8, 64>
```

Per-16-byte-block byte table lookup: lane `i` reads `tbl[(i & ~15) + idx[i]]`, or `0` when `idx[i] >= 16`.

<div class="ref-item" id="std-simd-u8x64-to_array"><a class="ref-name" href="#std-simd-u8x64-to_array">std.simd.u8x64.to_array</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L393" target="_blank" rel="noopener" title="std.simd.u8x64.to_array on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.to_array(v: simd<u8, 64>) -> [u8; 64]
```

<div class="ref-item" id="std-simd-u8x64-to_ascii_lower"><a class="ref-name" href="#std-simd-u8x64-to_ascii_lower">std.simd.u8x64.to_ascii_lower</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L465" target="_blank" rel="noopener" title="std.simd.u8x64.to_ascii_lower on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.to_ascii_lower(v: simd<u8, 64>) -> simd<u8, 64>
```

<div class="ref-item" id="std-simd-u8x64-usdot"><a class="ref-name" href="#std-simd-u8x64-usdot">std.simd.u8x64.usdot</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L453" target="_blank" rel="noopener" title="std.simd.u8x64.usdot on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.usdot(acc: simd<i32, 16>, a: simd<u8, 64>, b: simd<i8, 64>) -> simd<i32, 16>
```

Each of the sixteen `i32` lanes accumulates `acc[k]` plus the four unsigned-by-signed
products `a[4 * k + j] * b[4 * k + j]` (`u8 * i8`, exact and never saturating; the sum wraps
modulo 2^32 when added to `acc`). Uses x86-64 `vpdpbusd` when `avx512f` and `avx512vnni` are
enabled (without `-evex512`), else exact widening multiply-add.

<div class="ref-item" id="std-simd-u8x64-wrapping_add"><a class="ref-name" href="#std-simd-u8x64-wrapping_add">std.simd.u8x64.wrapping_add</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L460" target="_blank" rel="noopener" title="std.simd.u8x64.wrapping_add on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.wrapping_add(a: simd<u8, 64>, b: simd<u8, 64>) -> simd<u8, 64>
```

<div class="ref-item" id="std-simd-u8x64-wrapping_sub"><a class="ref-name" href="#std-simd-u8x64-wrapping_sub">std.simd.u8x64.wrapping_sub</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood#L461" target="_blank" rel="noopener" title="std.simd.u8x64.wrapping_sub on GitHub">std/simd.blood ↗</a></div>

```blood sig
pub fn std.simd.u8x64.wrapping_sub(a: simd<u8, 64>, b: simd<u8, 64>) -> simd<u8, 64>
```


## Files

| File | Items |
|---|---|
| [std/simd.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/simd.blood) | 658 |
