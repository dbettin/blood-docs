---
title: std/result
description: Result: a value or the error that replaced it.
---

`std/result` has 11 public items in blood 0.0.27. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Enums

<div class="ref-item" id="std-Result"><a class="ref-name" href="#std-Result">std.Result</a><a class="ref-of" href="#of-std-Result">10 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/result.blood#L8" target="_blank" rel="noopener" title="std.Result on GitHub">std/result.blood ↗</a></div>

```blood sig
pub enum std.Result<T, E> { Ok { value: T }, Err { error: E } }
```

An outcome kept as data (a job's result in a list). A function that just fails declares
`fails` instead of returning a `Result`.
`Ok` orders before `Err`. A NaN in either variant makes the result unordered.

<div class="ref-members" id="of-std-Result">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Result-and_then" data-of="std.Result"><a class="ref-name" href="#std-Result-and_then">std.Result.and_then</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/result.blood#L73" target="_blank" rel="noopener" title="std.Result.and_then on GitHub">std/result.blood ↗</a></div>

```blood sig
pub fn std.Result.and_then<T: ?Discard, X: ?Discard, U: ?Discard>(move r: Result<T, X>, f: |move T| -> Result<U, X> fails E) -> Result<U, X> fails E
```

The result `f` returns for the value when `r` is `Ok`, or the unchanged `Err`.

<div class="ref-item" id="std-Result-err" data-of="std.Result"><a class="ref-name" href="#std-Result-err">std.Result.err</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/result.blood#L46" target="_blank" rel="noopener" title="std.Result.err on GitHub">std/result.blood ↗</a></div>

```blood sig
pub fn std.Result.err<T, X: ?Discard>(move r: Result<T, X>) -> Option<X>
```

The error in `r`, or `None` when it is `Ok`.

<div class="ref-item" id="std-Result-error" data-of="std.Result"><a class="ref-name" href="#std-Result-error">std.Result.error</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/result.blood#L37" target="_blank" rel="noopener" title="std.Result.error on GitHub">std/result.blood ↗</a></div>

```blood sig
pub fn std.Result.error<T: ?Discard, E: std.Clone>(r: Result<T, E>) -> E fails { NotFound }
```

<div class="ref-item" id="std-Result-is_ok" data-of="std.Result"><a class="ref-name" href="#std-Result-is_ok">std.Result.is_ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/result.blood#L15" target="_blank" rel="noopener" title="std.Result.is_ok on GitHub">std/result.blood ↗</a></div>

```blood sig
pub fn std.Result.is_ok<T: ?Discard, E: ?Discard>(r: Result<T, E>) -> bool
```

Whether `r` is `Ok`.

<div class="ref-item" id="std-Result-map" data-of="std.Result"><a class="ref-name" href="#std-Result-map">std.Result.map</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/result.blood#L55" target="_blank" rel="noopener" title="std.Result.map on GitHub">std/result.blood ↗</a></div>

```blood sig
pub fn std.Result.map<T: ?Discard, X: ?Discard, U: ?Discard>(move r: Result<T, X>, f: |move T| -> U fails E) -> Result<U, X> fails E
```

`Ok` of `f` on the value, or the unchanged `Err`.

<div class="ref-item" id="std-Result-map_err" data-of="std.Result"><a class="ref-name" href="#std-Result-map_err">std.Result.map_err</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/result.blood#L64" target="_blank" rel="noopener" title="std.Result.map_err on GitHub">std/result.blood ↗</a></div>

```blood sig
pub fn std.Result.map_err<T: ?Discard, X: ?Discard, Y: ?Discard>(move r: Result<T, X>, f: |move X| -> Y fails E) -> Result<T, Y> fails E
```

`Err` of `f` on the error, or the unchanged `Ok`.

<div class="ref-item" id="std-Result-ok" data-of="std.Result"><a class="ref-name" href="#std-Result-ok">std.Result.ok</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/result.blood#L30" target="_blank" rel="noopener" title="std.Result.ok on GitHub">std/result.blood ↗</a></div>

```blood sig
pub fn std.Result.ok<T: ?Discard, E>(move r: Result<T, E>) -> Option<T>
```

The value in `r`, or `None` when it is `Err`: a kept failure read back as an absent value,
so `(try f(..)).ok()` is the `std.Option` a caller that only wants the value can take.

<div class="ref-item" id="std-Result-unwrap_or" data-of="std.Result"><a class="ref-name" href="#std-Result-unwrap_or">std.Result.unwrap_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/result.blood#L82" target="_blank" rel="noopener" title="std.Result.unwrap_or on GitHub">std/result.blood ↗</a></div>

```blood sig
pub fn std.Result.unwrap_or<T, X>(move r: Result<T, X>, move fallback: T) -> T
```

The value in `r`, or `fallback` when it is `Err`.

<div class="ref-item" id="std-Result-unwrap_or_else" data-of="std.Result"><a class="ref-name" href="#std-Result-unwrap_or_else">std.Result.unwrap_or_else</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/result.blood#L91" target="_blank" rel="noopener" title="std.Result.unwrap_or_else on GitHub">std/result.blood ↗</a></div>

```blood sig
pub fn std.Result.unwrap_or_else<T: ?Discard, X: ?Discard>(move r: Result<T, X>, f: |move X| -> T fails E) -> T fails E
```

The value in `r`, or `f` on its error when it is `Err` (`f` runs only on `Err`).

<div class="ref-item" id="std-Result-value" data-of="std.Result"><a class="ref-name" href="#std-Result-value">std.Result.value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.27/std/result.blood#L21" target="_blank" rel="noopener" title="std.Result.value on GitHub">std/result.blood ↗</a></div>

```blood sig
pub fn std.Result.value<T: std.Clone, E: ?Discard>(r: Result<T, E>) -> T fails { NotFound }
```

The value in `r`, or `NotFound` when it is `Err`:
`try { std.Result.value<u64, str>(r)? } catch { std.NotFound {} => 0 }`.

</div>


## Trait implementations

<p class="ref-impls"><code id="std-Eq_for_Result">impl&lt;T, E> Eq for std.Result&lt;T, E></code> <code id="std-Hash_for_Result">impl&lt;T, E> Hash for std.Result&lt;T, E></code> <code id="std-Ord_for_Result">impl&lt;T, E> Ord for std.Result&lt;T, E></code> <code id="std-Show_for_Result">impl&lt;T: std.Show + ?Discard, E: std.Show + ?Discard> std.Show for std.Result&lt;T, E></code></p>


## Files

| File | Items |
|---|---|
| [std/result.blood](https://github.com/anomalyco/blood/blob/v0.0.27/std/result.blood) | 11 |
