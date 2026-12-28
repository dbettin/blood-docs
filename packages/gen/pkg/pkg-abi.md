---
title: abi
description: C, Metal, WGSL and HLSL headers from Blood structs. 25 public items.
---

```sh
blood pkg add abi
```

This page has the README from [pkg/abi](https://github.com/anomalyco/blood/tree/v0.0.26/pkg/abi) at v0.0.26, then [every public item](#api). The README's code samples are upstream's and weren't compiled for this site.

`@derive(abi.C, abi.Metal, abi.Wgsl, abi.Hlsl)` layout calculation and prototype/header generation for C11, Metal, WGSL, and HLSL. Pure Blood (`caps: []`, no C sources).

## Files

- `bridge_derive.blood`, `crossing.blood` — derive expansion and ABI crossing checks
- `c_header.blood`, `c_layout.blood`, `c_names.blood`, `c_proto.blood` — C11 layout, naming, prototypes, and header emission
- `shader_decl.blood`, `type_spell.blood` — shader buffer/struct declarations and type spelling

## Tests

```sh
blood check pkg/abi/
blood test pkg/abi/
```

## API

Generated with `blood map` and `blood show` from blood 0.0.26. Parameters borrow unless the signature says `mut` or `move`.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="abi-C"><a class="ref-name" href="#abi-C">abi.C</a><a class="ref-of" href="#of-abi-C">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood#L10" target="_blank" rel="noopener" title="abi.C on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
pub trait abi.C
```

The C11 declaration of `Self` with its layout asserts: `abi.C.c_decl(Option<T>.None)`.
Reserves the `_blood_abi_` prefix on declared identifiers for generated prelude binders.

<div class="ref-members" id="of-abi-C">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="abi-C-c_decl" data-of="abi.C"><a class="ref-name" href="#abi-C-c_decl">abi.C.c_decl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood" target="_blank" rel="noopener" title="abi.C.c_decl on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
fn abi.C.c_decl(probe: std.Option<Self>) -> str
```

</div>

<div class="ref-item" id="abi-Hlsl"><a class="ref-name" href="#abi-Hlsl">abi.Hlsl</a><a class="ref-of" href="#of-abi-Hlsl">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood#L19" target="_blank" rel="noopener" title="abi.Hlsl on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
pub trait abi.Hlsl
```

The HLSL declaration of `Self` verified against Blood's layout (SM 6.x `StructuredBuffer` / scalar-packed rules).

<div class="ref-members" id="of-abi-Hlsl">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="abi-Hlsl-hlsl_decl" data-of="abi.Hlsl"><a class="ref-name" href="#abi-Hlsl-hlsl_decl">abi.Hlsl.hlsl_decl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood" target="_blank" rel="noopener" title="abi.Hlsl.hlsl_decl on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
fn abi.Hlsl.hlsl_decl(probe: std.Option<Self>) -> str
```

</div>

<div class="ref-item" id="abi-Metal"><a class="ref-name" href="#abi-Metal">abi.Metal</a><a class="ref-of" href="#of-abi-Metal">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood#L13" target="_blank" rel="noopener" title="abi.Metal on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
pub trait abi.Metal
```

The Metal Shading Language declaration of `Self` with its layout asserts.

<div class="ref-members" id="of-abi-Metal">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="abi-Metal-metal_decl" data-of="abi.Metal"><a class="ref-name" href="#abi-Metal-metal_decl">abi.Metal.metal_decl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood" target="_blank" rel="noopener" title="abi.Metal.metal_decl on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
fn abi.Metal.metal_decl(probe: std.Option<Self>) -> str
```

</div>

<div class="ref-item" id="abi-Swift"><a class="ref-name" href="#abi-Swift">abi.Swift</a><a class="ref-of" href="#of-abi-Swift">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood#L262" target="_blank" rel="noopener" title="abi.Swift on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
pub trait abi.Swift
```

The Swift binding declaration of `Self`, or of a function being derived: the one typed fact
`blood_swift derive` reads to write the C wire shim and the Swift surface. A plain struct is
`record Name flat` with one line per field, a fieldless enum is `enum Name u32 wire`, and a
function is `fn name(params) -> ret as symbol` plus its `via` Blood path. Records cross as
their flattened fields, so no `@repr` and no hand-written shim are required.

<div class="ref-members" id="of-abi-Swift">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="abi-Swift-swift_decl" data-of="abi.Swift"><a class="ref-name" href="#abi-Swift-swift_decl">abi.Swift.swift_decl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood" target="_blank" rel="noopener" title="abi.Swift.swift_decl on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
fn abi.Swift.swift_decl(probe: std.Option<Self>) -> str
```

</div>

<div class="ref-item" id="abi-Wgsl"><a class="ref-name" href="#abi-Wgsl">abi.Wgsl</a><a class="ref-of" href="#of-abi-Wgsl">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood#L16" target="_blank" rel="noopener" title="abi.Wgsl on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
pub trait abi.Wgsl
```

The WGSL declaration of `Self` verified against Blood's layout (storage-buffer rules).

<div class="ref-members" id="of-abi-Wgsl">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="abi-Wgsl-wgsl_decl" data-of="abi.Wgsl"><a class="ref-name" href="#abi-Wgsl-wgsl_decl">abi.Wgsl.wgsl_decl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood" target="_blank" rel="noopener" title="abi.Wgsl.wgsl_decl on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
fn abi.Wgsl.wgsl_decl(probe: std.Option<Self>) -> str
```

</div>


## Functions

<div class="ref-item" id="abi-c_header"><a class="ref-name" href="#abi-c_header">abi.c_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/c_header.blood#L85" target="_blank" rel="noopener" title="abi.c_header on GitHub">pkg/abi/c_header.blood ↗</a></div>

```blood sig
pub fn abi.c_header(guard: str, decls: Vec<str>) -> str
```

A C header: the include guard, the C11 headers the declarations use, then `decls` in order, each type
before any type that holds it. Each top-level `#ifndef TOKEN` prelude block (vector, `blood_f16`,
`blood_cfn_t`, `blood_iovec_t`, or out-sink typedefs) is emitted only once even with nested `#if`/`#elif`.

<div class="ref-item" id="abi-derive_c"><a class="ref-name" href="#abi-derive_c">abi.derive_c</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood#L246" target="_blank" rel="noopener" title="abi.derive_c on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
pub fn abi.derive_c(s: std.meta.Schema) -> std.meta.DerivePlan
```

<div class="ref-item" id="abi-derive_hlsl"><a class="ref-name" href="#abi-derive_hlsl">abi.derive_hlsl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood#L255" target="_blank" rel="noopener" title="abi.derive_hlsl on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
pub fn abi.derive_hlsl(s: std.meta.Schema) -> std.meta.DerivePlan
```

<div class="ref-item" id="abi-derive_metal"><a class="ref-name" href="#abi-derive_metal">abi.derive_metal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood#L249" target="_blank" rel="noopener" title="abi.derive_metal on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
pub fn abi.derive_metal(s: std.meta.Schema) -> std.meta.DerivePlan
```

<div class="ref-item" id="abi-derive_swift"><a class="ref-name" href="#abi-derive_swift">abi.derive_swift</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood#L628" target="_blank" rel="noopener" title="abi.derive_swift on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
pub fn abi.derive_swift(s: std.meta.Schema) -> std.meta.DerivePlan
```

<div class="ref-item" id="abi-derive_wgsl"><a class="ref-name" href="#abi-derive_wgsl">abi.derive_wgsl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood#L252" target="_blank" rel="noopener" title="abi.derive_wgsl on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
pub fn abi.derive_wgsl(s: std.meta.Schema) -> std.meta.DerivePlan
```

<div class="ref-item" id="abi-hlsl_header"><a class="ref-name" href="#abi-hlsl_header">abi.hlsl_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/c_header.blood#L206" target="_blank" rel="noopener" title="abi.hlsl_header on GitHub">pkg/abi/c_header.blood ↗</a></div>

```blood sig
pub fn abi.hlsl_header(decls: Vec<str>) -> str
```

An HLSL source prelude for SM 6.x `StructuredBuffer` / scalar-packed layouts (not `cbuffer`
16-byte packing; pass `-fvk-use-scalar-layout` for SPIR-V), then `decls` in order.

<div class="ref-item" id="abi-internal-is_swift_keyword"><a class="ref-name" href="#abi-internal-is_swift_keyword">abi.internal.is_swift_keyword</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood" target="_blank" rel="noopener" title="abi.internal.is_swift_keyword on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
pub fn abi.internal.is_swift_keyword(name: str) -> bool
```

Whether `name` is a Swift keyword that a generated type cannot use and that
`abi.internal.swift_name` escapes with a trailing `_`.
Not public API and carries no stability promise; shared with `tools/blood-swift`.

<div class="ref-item" id="abi-internal-is_swift_reserved_case"><a class="ref-name" href="#abi-internal-is_swift_reserved_case">abi.internal.is_swift_reserved_case</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood" target="_blank" rel="noopener" title="abi.internal.is_swift_reserved_case on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
pub fn abi.internal.is_swift_reserved_case(name: str) -> bool
```

Whether `name` is a member every generated Swift raw-value enum already has.
Not public API and carries no stability promise; shared with `tools/blood-swift`.

<div class="ref-item" id="abi-internal-is_swift_reserved_type"><a class="ref-name" href="#abi-internal-is_swift_reserved_type">abi.internal.is_swift_reserved_type</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood" target="_blank" rel="noopener" title="abi.internal.is_swift_reserved_type on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
pub fn abi.internal.is_swift_reserved_type(name: str) -> bool
```

Whether `name` is a Swift runtime or wrapper type referenced unqualified by the generated
wrapper. Not public API and carries no stability promise; shared with `tools/blood-swift`.

<div class="ref-item" id="abi-internal-is_swift_reserved_value"><a class="ref-name" href="#abi-internal-is_swift_reserved_value">abi.internal.is_swift_reserved_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood" target="_blank" rel="noopener" title="abi.internal.is_swift_reserved_value on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
pub fn abi.internal.is_swift_reserved_value(name: str) -> bool
```

Whether `name` is one of the file-scope names reserved by Blood's generated Swift wrapper
(not Swift stdlib builtins).
Not public API and carries no stability promise; shared with `tools/blood-swift`.

<div class="ref-item" id="abi-internal-swift_name"><a class="ref-name" href="#abi-internal-swift_name">abi.internal.swift_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood" target="_blank" rel="noopener" title="abi.internal.swift_name on GitHub">pkg/abi/bridge_derive.blood ↗</a></div>

```blood sig
pub fn abi.internal.swift_name(name: str) -> str
```

Converts `snake_case` to `camelCase`: strips all `_` (including leading, repeated, and
trailing), uppercases each ASCII `a..=z` after `_`, keeps the first byte's case when it is
not `_` (`_x` -> `X`), and appends `_` on Swift keywords (`default` -> `default_`).
Not public API and carries no stability promise; shared with `tools/blood-swift`.

<div class="ref-item" id="abi-metal_header"><a class="ref-name" href="#abi-metal_header">abi.metal_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/c_header.blood#L129" target="_blank" rel="noopener" title="abi.metal_header on GitHub">pkg/abi/c_header.blood ↗</a></div>

```blood sig
pub fn abi.metal_header(decls: Vec<str>) -> str
```

A Metal source prelude, then `decls` in order.

<div class="ref-item" id="abi-wgsl_header"><a class="ref-name" href="#abi-wgsl_header">abi.wgsl_header</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/c_header.blood#L195" target="_blank" rel="noopener" title="abi.wgsl_header on GitHub">pkg/abi/c_header.blood ↗</a></div>

```blood sig
pub fn abi.wgsl_header(decls: Vec<str>) -> str
```

A WGSL source prelude (adding `enable f16;` once when any declaration uses `f16`), then `decls`
in order. Layouts follow WGSL `storage` rules; `uniform` buffers also require 16-byte array
strides and 16-byte alignment on nested struct members.


## Constants

<div class="ref-item" id="abi-C_POINTER_BYTES"><a class="ref-name" href="#abi-C_POINTER_BYTES">abi.C_POINTER_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/type_spell.blood#L12" target="_blank" rel="noopener" title="abi.C_POINTER_BYTES on GitHub">pkg/abi/type_spell.blood ↗</a></div>

```blood sig
pub const abi.C_POINTER_BYTES: u64
```

The C ABI pointer width every native Blood target the C bridge is emitted for uses. The one
place a 32-bit C target would change: every `Ptr`/`MutPtr`/`CFn`/`CStr` spelling and its layout
asserts read it instead of an inline `8`.


## Files

| File | Items |
|---|---|
| [pkg/abi/bridge_derive.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/bridge_derive.blood) | 20 |
| [pkg/abi/c_header.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/c_header.blood) | 4 |
| [pkg/abi/type_spell.blood](https://github.com/anomalyco/blood/blob/v0.0.26/pkg/abi/type_spell.blood) | 1 |
