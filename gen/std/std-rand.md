---
title: std/rand
description: Rng and the std.sys.Random service.
---

`std/rand` has 26 public items in blood 0.0.25. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Structs

<div class="ref-item" id="std-rand-Rng"><a class="ref-name" href="#std-rand-Rng">std.rand.Rng</a><a class="ref-of" href="#of-std-rand-Rng">12 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L10" target="_blank" rel="noopener" title="std.rand.Rng on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub struct std.rand.Rng { state: u64 }
```

A random stream's state; every draw takes it `mut` and moves it on.

<div class="ref-members" id="of-std-rand-Rng">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-rand-Rng-below" data-of="std.rand.Rng"><a class="ref-name" href="#std-rand-Rng-below">std.rand.Rng.below</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L57" target="_blank" rel="noopener" title="std.rand.Rng.below on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub fn std.rand.Rng.below(mut r: std.rand.Rng, n: u64) -> u64 requires n > 0
```

A number in `0..n`, each equally likely: draws below `2^64 mod n` are thrown away so the
remainder has no bias.

<div class="ref-item" id="std-rand-Rng-next" data-of="std.rand.Rng"><a class="ref-name" href="#std-rand-Rng-next">std.rand.Rng.next</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L42" target="_blank" rel="noopener" title="std.rand.Rng.next on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub fn std.rand.Rng.next(mut r: std.rand.Rng) -> u64
```

<div class="ref-item" id="std-rand-Rng-normal" data-of="std.rand.Rng"><a class="ref-name" href="#std-rand-Rng-normal">std.rand.Rng.normal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L156" target="_blank" rel="noopener" title="std.rand.Rng.normal on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub fn std.rand.Rng.normal(mut r: std.rand.Rng) -> f64
```

A standard normal variate (`N(0, 1)`) via the Marsaglia polar method over `Rng.unit`. Pairs
`(u, v)` in `[-1, 1 - 2^-52]` with `s = u^2 + v^2` are rejected unless `0 < s < 1` (avoiding
`ln(0)` and division by zero and keeping the accepted disk symmetric around zero), then returns
`u * sqrt(-2 * ln(s) / s)` and discards the paired variate so `Rng` stays one 64-bit word. Uses
pure-Blood `std.f64.ln` and IEEE-754 `sqrt`, so outputs are bit-identical across the VM and
native backends for the same seed. Not for secrets.

<div class="ref-item" id="std-rand-Rng-normal_f32" data-of="std.rand.Rng"><a class="ref-name" href="#std-rand-Rng-normal_f32">std.rand.Rng.normal_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L170" target="_blank" rel="noopener" title="std.rand.Rng.normal_f32 on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub fn std.rand.Rng.normal_f32(mut r: std.rand.Rng) -> f32
```

A standard normal `f32` variate (`N(0, 1)`), computed by rounding [`std.rand.Rng.normal`](std-rand.html#std-rand-Rng-normal) once
to `f32`. Not for secrets.

<div class="ref-item" id="std-rand-Rng-range_f32" data-of="std.rand.Rng"><a class="ref-name" href="#std-rand-Rng-range_f32">std.rand.Rng.range_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L92" target="_blank" rel="noopener" title="std.rand.Rng.range_f32 on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub fn std.rand.Rng.range_f32(mut r: std.rand.Rng, lo: f32, hi: f32) -> f32
```

A float in `[lo, hi)`, scaled in `f64` from `Rng.unit` so `hi - lo` does not overflow `f32`
and draws that round up to `hi` step down to the largest `f32` strictly below `hi`. Returns
`lo` without advancing `r` when `lo >= hi` or either bound is non-finite.

<div class="ref-item" id="std-rand-Rng-range_f64" data-of="std.rand.Rng"><a class="ref-name" href="#std-rand-Rng-range_f64">std.rand.Rng.range_f64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L124" target="_blank" rel="noopener" title="std.rand.Rng.range_f64 on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub fn std.rand.Rng.range_f64(mut r: std.rand.Rng, lo: f64, hi: f64) -> f64
```

A float in `[lo, hi)`, scaled from `Rng.unit` without overflowing `hi - lo` on wide finite
opposite-sign ranges and stepping draws that round up to `hi` down to the largest `f64`
strictly below `hi`. Returns `lo` without advancing `r` when `lo >= hi` or either bound is
non-finite, matching `Rng.range_f32`.

<div class="ref-item" id="std-rand-Rng-range_i32" data-of="std.rand.Rng"><a class="ref-name" href="#std-rand-Rng-range_i32">std.rand.Rng.range_i32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L101" target="_blank" rel="noopener" title="std.rand.Rng.range_i32 on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub fn std.rand.Rng.range_i32(mut r: std.rand.Rng, lo: i32, hi: i32) -> i32
```

An integer in `[lo, hi)`, each equally likely via `Rng.below`. Returns `lo` without advancing
`r` when `lo >= hi`.

<div class="ref-item" id="std-rand-Rng-range_i64" data-of="std.rand.Rng"><a class="ref-name" href="#std-rand-Rng-range_i64">std.rand.Rng.range_i64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L144" target="_blank" rel="noopener" title="std.rand.Rng.range_i64 on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub fn std.rand.Rng.range_i64(mut r: std.rand.Rng, lo: i64, hi: i64) -> i64
```

A signed integer in `[lo, hi)`, each equally likely via `Rng.below` without overflowing across
the full `i64` span. Returns `lo` without advancing `r` when `lo >= hi`, matching
`Rng.range_i32`.

<div class="ref-item" id="std-rand-Rng-range_u64" data-of="std.rand.Rng"><a class="ref-name" href="#std-rand-Rng-range_u64">std.rand.Rng.range_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L135" target="_blank" rel="noopener" title="std.rand.Rng.range_u64 on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub fn std.rand.Rng.range_u64(mut r: std.rand.Rng, lo: u64, hi: u64) -> u64
```

An unsigned integer in `[lo, hi)`, each equally likely via `Rng.below`. Returns `lo` without
advancing `r` when `lo >= hi`, matching `Rng.range_i32`.

<div class="ref-item" id="std-rand-Rng-shuffle" data-of="std.rand.Rng"><a class="ref-name" href="#std-rand-Rng-shuffle">std.rand.Rng.shuffle</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L179" target="_blank" rel="noopener" title="std.rand.Rng.shuffle on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub fn std.rand.Rng.shuffle<T: ?Discard>(mut r: std.rand.Rng, mut xs: [T])
```

Shuffles `xs` in place uniformly via a Fisher-Yates (Durstenfeld) pass using `Rng.below`. Swaps
elements bitwise through `std.slice.swap` with zero copies or heap allocations, so non-`Copy`
and `linear` elements stay untouched. Fixed arrays and `Vec<T>` auto-borrow via `mut arr` or
`mut v` (pass `mut v.slice_mut(from, to)` to shuffle a subrange). Does not advance `r`
when `xs.len() < 2`. Not for secrets.

<div class="ref-item" id="std-rand-Rng-unit" data-of="std.rand.Rng"><a class="ref-name" href="#std-rand-Rng-unit">std.rand.Rng.unit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L66" target="_blank" rel="noopener" title="std.rand.Rng.unit on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub fn std.rand.Rng.unit(mut r: std.rand.Rng) -> f64
```

A float in `[0, 1)`, a multiple of `2^-53`.

<div class="ref-item" id="std-rand-Rng-unit_f32" data-of="std.rand.Rng"><a class="ref-name" href="#std-rand-Rng-unit_f32">std.rand.Rng.unit_f32</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L72" target="_blank" rel="noopener" title="std.rand.Rng.unit_f32 on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub fn std.rand.Rng.unit_f32(mut r: std.rand.Rng) -> f32
```

A float in `[0, 1)`, a multiple of `2^-24`.

</div>


## Refined types

<div class="ref-item" id="std-rand-Bound"><a class="ref-name" href="#std-rand-Bound">std.rand.Bound</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L291" target="_blank" rel="noopener" title="std.rand.Bound on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub type std.rand.Bound = u64 where self >= 1
```

An upper bound for `std.rand.below`: at least 1, so `0..n` holds a number.


## Services

<div class="ref-item" id="std-os-RandomSys"><a class="ref-name" href="#std-os-RandomSys">std.os.RandomSys</a><a class="ref-of" href="#of-std-os-RandomSys">1 operation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L203" target="_blank" rel="noopener" title="std.os.RandomSys on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub shareable extern service std.os.RandomSys
```

The C call `std.sys.Random.Live` makes: `getentropy` (macOS 10.12+, glibc 2.25+), at most
256 bytes a call; `-1` and `errno` on failure.

<div class="ref-members" id="of-std-os-RandomSys">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-os-RandomSys-getentropy" data-of="std.os.RandomSys"><a class="ref-name" href="#std-os-RandomSys-getentropy">std.os.RandomSys.getentropy</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L204" target="_blank" rel="noopener" title="std.os.RandomSys.getentropy on GitHub">std/rand.blood ↗</a></div>

```blood sig
fn std.os.RandomSys.getentropy(mut buf: [u8]) -> i32 fails { Errno } = "getentropy"
```

</div>

<div class="ref-item" id="std-sys-Random"><a class="ref-name" href="#std-sys-Random">std.sys.Random</a><a class="ref-of" href="#of-std-sys-Random">1 operation</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L194" target="_blank" rel="noopener" title="std.sys.Random on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub shareable service std.sys.Random default std.sys.Random.Live
```

Where random bytes come from. `std.sys.Random.Live` asks the operating system
(`getentropy`); a test provides a layer of fixed bytes (`std.sys.Random.Fixed`, or its own)
so its ids and draws are the same on every run. Everything else (a word, a number in a range,
a UUID) is a function of these bytes written once, so every layer gets an unbiased `below`.

<div class="ref-members" id="of-std-sys-Random">

<p class="ref-sub">Operations</p>

<div class="ref-item" id="std-sys-Random-bytes" data-of="std.sys.Random"><a class="ref-name" href="#std-sys-Random-bytes">std.sys.Random.bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L197" target="_blank" rel="noopener" title="std.sys.Random.bytes on GitHub">std/rand.blood ↗</a></div>

```blood sig
fn std.sys.Random.bytes(n: u64) -> std.Vec<u8> fails { std.os.Errno }
```

`n` bytes, each of the 256 values equally likely and independent of every earlier call.
The system layer fails with the operating system's error when it cannot answer.

</div>


## Layers

<div class="ref-item" id="std-sys-Random-Fixed"><a class="ref-name" href="#std-sys-Random-Fixed">std.sys.Random.Fixed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L248" target="_blank" rel="noopener" title="std.sys.Random.Fixed on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub layer std.sys.Random.Fixed: std.sys.Random
```

A deterministic `Random` for tests: `bytes(n)` is always the first `n` bytes of one fixed
stream (SplitMix64 from seed 0, eight bytes a word, high byte first), so the same test gets the
same draws on every run. It holds no state, so two calls give the same bytes: a test that needs
a stream that moves on between calls waits on layer state.

<div class="ref-item" id="std-sys-Random-Live"><a class="ref-name" href="#std-sys-Random-Live">std.sys.Random.Live</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L212" target="_blank" rel="noopener" title="std.sys.Random.Live on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub layer std.sys.Random.Live: std.sys.Random
```

The operating system's cryptographic random source: `BCryptGenRandom` on Windows, and
`getentropy` in steps of at most 256 bytes on POSIX.


## Functions

<div class="ref-item" id="std-rand-below"><a class="ref-name" href="#std-rand-below">std.rand.below</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L305" target="_blank" rel="noopener" title="std.rand.below on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub fn std.rand.below(n: std.rand.Bound) -> u64 needs { std.sys.Random } fails { std.os.Errno }
```

A number in `0..n`, each equally likely: the top `2^64 mod n` words (above
`std.u64.MAX - (2^64 mod n)`) are thrown away so the remainder has no bias and all-zero draws
succeed on the first try. Try `k` reads word `k` of one `8k`-byte request, so a layer that
answers every call from the start of one stream (a test layer) still moves on instead of
looping. Fails with `std.os.Errno { code: std.os.EIO }` after 128 consecutive rejected words
or when `std.sys.Random.bytes` does not return `8 * k` bytes.

<div class="ref-item" id="std-rand-seeded"><a class="ref-name" href="#std-rand-seeded">std.rand.seeded</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L16" target="_blank" rel="noopener" title="std.rand.seeded on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub fn std.rand.seeded(seed: u64) -> std.rand.Rng
```

A stream that starts from `seed`; nearby seeds give unrelated streams.

<div class="ref-item" id="std-rand-splitmix_mix"><a class="ref-name" href="#std-rand-splitmix_mix">std.rand.splitmix_mix</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L36" target="_blank" rel="noopener" title="std.rand.splitmix_mix on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub fn std.rand.splitmix_mix(z: u64) -> u64
```

SplitMix64 finalizer (Stafford Mix13): turns a 64-bit state word into a well-mixed output.

<div class="ref-item" id="std-rand-splitmix_word"><a class="ref-name" href="#std-rand-splitmix_word">std.rand.splitmix_word</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L286" target="_blank" rel="noopener" title="std.rand.splitmix_word on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub fn std.rand.splitmix_word(seed: u64, k: u64) -> u64
```

Word `k` of the SplitMix64 stream from `seed`, the `k + 1`th `std.rand.Rng.next`, computed
directly through `std.rand.splitmix_mix`: SplitMix's state after `k + 1` steps is
`seed + (k + 1) * SPLITMIX_GAMMA`.

<div class="ref-item" id="std-rand-stream_bytes"><a class="ref-name" href="#std-rand-stream_bytes">std.rand.stream_bytes</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L255" target="_blank" rel="noopener" title="std.rand.stream_bytes on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub fn std.rand.stream_bytes(seed: u64, n: u64) -> Vec<u8>
```

The first `n` bytes of the SplitMix64 stream from `seed`, eight bytes a word, high byte first.


## Constants

<div class="ref-item" id="std-rand-SPLITMIX_GAMMA"><a class="ref-name" href="#std-rand-SPLITMIX_GAMMA">std.rand.SPLITMIX_GAMMA</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood#L22" target="_blank" rel="noopener" title="std.rand.SPLITMIX_GAMMA on GitHub">std/rand.blood ↗</a></div>

```blood sig
pub const std.rand.SPLITMIX_GAMMA: u64
```

SplitMix64 Weyl increment (`2^64 / phi`, rounded odd): stated once here and shared with
`std.rand.splitmix_word`.


## Trait implementations

<p class="ref-impls"><code id="std-rand-Eq_for_Rng">std.Eq for std.rand.Rng</code> <code id="std-rand-Show_for_Rng">std.Show for std.rand.Rng</code></p>


## Files

| File | Items |
|---|---|
| [std/rand.blood](https://github.com/anomalyco/blood/blob/v0.0.25/std/rand.blood) | 26 |
