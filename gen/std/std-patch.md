---
title: std/patch
description: FieldPatch: leave, clear or replace a field in a partial update.
---

`std/patch` has 9 public items in blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Enums

<div class="ref-item" id="std-FieldPatch"><a class="ref-name" href="#std-FieldPatch">std.FieldPatch</a><a class="ref-of" href="#of-std-FieldPatch">8 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/patch/field_patch.blood#L9" target="_blank" rel="noopener" title="std.FieldPatch on GitHub">std/patch/field_patch.blood ↗</a></div>

```blood sig
pub enum std.FieldPatch<T> { Unchanged, Clear, Set { value: T } }
```

A field in a partial update: leave unchanged, clear to empty/null, or replace with `value`.

<div class="ref-members" id="of-std-FieldPatch">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-FieldPatch-apply" data-of="std.FieldPatch"><a class="ref-name" href="#std-FieldPatch-apply">std.FieldPatch.apply</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/patch/field_patch.blood#L36" target="_blank" rel="noopener" title="std.FieldPatch.apply on GitHub">std/patch/field_patch.blood ↗</a></div>

```blood sig
pub fn std.FieldPatch.apply<T>(move p: FieldPatch<T>, mut target: Option<T>)
```

Applies `p` to a nullable `target` in place: `.Unchanged` leaves it untouched, `.Clear` clears
it to `.None`, and `.Set(v)` replaces it with `.Some(v)`.

<div class="ref-item" id="std-FieldPatch-from_option" data-of="std.FieldPatch"><a class="ref-name" href="#std-FieldPatch-from_option">std.FieldPatch.from_option</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/patch/field_patch.blood#L58" target="_blank" rel="noopener" title="std.FieldPatch.from_option on GitHub">std/patch/field_patch.blood ↗</a></div>

```blood sig
pub fn std.FieldPatch.from_option<T: ?Discard>(move o: Option<T>) -> FieldPatch<T>
```

Converts a present nullable value into a `FieldPatch`: `.None` -> `.Clear`, `.Some(v)` ->
`.Set(v)`.

<div class="ref-item" id="std-FieldPatch-into_option" data-of="std.FieldPatch"><a class="ref-name" href="#std-FieldPatch-into_option">std.FieldPatch.into_option</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/patch/field_patch.blood#L47" target="_blank" rel="noopener" title="std.FieldPatch.into_option on GitHub">std/patch/field_patch.blood ↗</a></div>

```blood sig
pub fn std.FieldPatch.into_option<T: ?Discard>(move p: FieldPatch<T>) -> Option<Option<T>>
```

Converts `p` into a nested `Option`: `.Unchanged` -> `.None`, `.Clear` -> `.Some(.None)`,
`.Set(v)` -> `.Some(.Some(v))`.

<div class="ref-item" id="std-FieldPatch-is_clear" data-of="std.FieldPatch"><a class="ref-name" href="#std-FieldPatch-is_clear">std.FieldPatch.is_clear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/patch/field_patch.blood#L23" target="_blank" rel="noopener" title="std.FieldPatch.is_clear on GitHub">std/patch/field_patch.blood ↗</a></div>

```blood sig
pub fn std.FieldPatch.is_clear<T: ?Discard>(p: FieldPatch<T>) -> bool
```

True iff `p` is `FieldPatch.Clear`.

<div class="ref-item" id="std-FieldPatch-is_set" data-of="std.FieldPatch"><a class="ref-name" href="#std-FieldPatch-is_set">std.FieldPatch.is_set</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/patch/field_patch.blood#L29" target="_blank" rel="noopener" title="std.FieldPatch.is_set on GitHub">std/patch/field_patch.blood ↗</a></div>

```blood sig
pub fn std.FieldPatch.is_set<T: ?Discard>(p: FieldPatch<T>) -> bool
```

True iff `p` is `FieldPatch.Set`.

<div class="ref-item" id="std-FieldPatch-is_unchanged" data-of="std.FieldPatch"><a class="ref-name" href="#std-FieldPatch-is_unchanged">std.FieldPatch.is_unchanged</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/patch/field_patch.blood#L17" target="_blank" rel="noopener" title="std.FieldPatch.is_unchanged on GitHub">std/patch/field_patch.blood ↗</a></div>

```blood sig
pub fn std.FieldPatch.is_unchanged<T: ?Discard>(p: FieldPatch<T>) -> bool
```

True iff `p` is `FieldPatch.Unchanged`.

<div class="ref-item" id="std-FieldPatch-map" data-of="std.FieldPatch"><a class="ref-name" href="#std-FieldPatch-map">std.FieldPatch.map</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/patch/field_patch.blood#L67" target="_blank" rel="noopener" title="std.FieldPatch.map on GitHub">std/patch/field_patch.blood ↗</a></div>

```blood sig
pub fn std.FieldPatch.map<T: ?Discard, U: ?Discard>(move p: FieldPatch<T>, f: |move T| -> U fails E) -> FieldPatch<U> fails E
```

Transforms the payload of `.Set(v)` with `f`, preserving `.Unchanged` and `.Clear`.

<div class="ref-item" id="std-FieldPatch-unwrap_or" data-of="std.FieldPatch"><a class="ref-name" href="#std-FieldPatch-unwrap_or">std.FieldPatch.unwrap_or</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/std/patch/field_patch.blood#L77" target="_blank" rel="noopener" title="std.FieldPatch.unwrap_or on GitHub">std/patch/field_patch.blood ↗</a></div>

```blood sig
pub fn std.FieldPatch.unwrap_or<T>(move p: FieldPatch<T>, move fallback: T) -> T
```

Returns the inner value when `p` is `.Set(v)`, or `fallback` when `.Unchanged` or `.Clear`.

</div>


## Trait implementations

<p class="ref-impls"><code id="std-Default_for_FieldPatch">impl&lt;T: ?Discard> Default for std.FieldPatch&lt;T></code> <code id="std-Eq_for_FieldPatch">impl&lt;T> Eq for std.FieldPatch&lt;T></code> <code id="std-Show_for_FieldPatch">impl&lt;T> Show for std.FieldPatch&lt;T></code></p>


## Files

| File | Items |
|---|---|
| [std/patch/field_patch.blood](https://github.com/anomalyco/blood/blob/v0.0.26/std/patch/field_patch.blood) | 9 |
