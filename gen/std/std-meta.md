---
title: std/meta
description: Compile-time reflection used by @derive.
---

`std/meta` has 203 public items in blood 0.0.30. Parameters borrow unless the signature says `mut` or `move`. `blood show --docs NAME` prints the same text offline.

<div class="ref-start"></div>

## Traits

<div class="ref-item" id="std-Enum"><a class="ref-name" href="#std-Enum">std.Enum</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/name.blood#L140" target="_blank" rel="noopener" title="std.Enum on GitHub">std/meta/name.blood ↗</a></div>

```blood sig
pub trait std.Enum
```

Derive bundle expanding to `std.Name`, `std.FromName`, `std.Variants`, and
`std.arena.Ordinal` for non-empty, non-linear fieldless enums (empty enums are refused by
`std.arena.Ordinal`).

Override a variant's printed and parsed name with `@std.Name(text: "...")`.

<div class="ref-item" id="std-EnumTag"><a class="ref-name" href="#std-EnumTag">std.EnumTag</a><a class="ref-of" href="#of-std-EnumTag">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/name.blood#L130" target="_blank" rel="noopener" title="std.EnumTag on GitHub">std/meta/name.blood ↗</a></div>

```blood sig
pub trait std.EnumTag
```

Returns the zero-based declaration-order tag of any non-linear enum, including enums whose
variants carry payloads (use `std.arena.Ordinal` when a fieldless enum also needs `of`).

Note: Blood's derive expander currently attaches `T: std.EnumTag` to any type parameter named
in a payload field (matching `std.Name`), even though `tag` ignores payload values.

<div class="ref-members" id="of-std-EnumTag">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-EnumTag-tag" data-of="std.EnumTag"><a class="ref-name" href="#std-EnumTag-tag">std.EnumTag.tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/name.blood#L131" target="_blank" rel="noopener" title="std.EnumTag.tag on GitHub">std/meta/name.blood ↗</a></div>

```blood sig
fn std.EnumTag.tag(x: Self) -> u64
```

</div>

<div class="ref-item" id="std-FromName"><a class="ref-name" href="#std-FromName">std.FromName</a><a class="ref-of" href="#of-std-FromName">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/name.blood#L110" target="_blank" rel="noopener" title="std.FromName on GitHub">std/meta/name.blood ↗</a></div>

```blood sig
pub trait std.FromName
```

Parses a non-linear fieldless enum from its printed variant name (`snake_case` by default, or
the non-empty `@std.Name(text: "...")` variant override shared with `std.Name`).

Refuses structs, linear enums, enums with payload fields, empty or header-level `@std.Name`
attributes, and enums where two variants produce the same printed name.

<div class="ref-members" id="of-std-FromName">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-FromName-from_name" data-of="std.FromName"><a class="ref-name" href="#std-FromName-from_name">std.FromName.from_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/name.blood#L111" target="_blank" rel="noopener" title="std.FromName.from_name on GitHub">std/meta/name.blood ↗</a></div>

```blood sig
fn std.FromName.from_name(text: str) -> Option<Self> from {}
```

</div>

<div class="ref-item" id="std-Name"><a class="ref-name" href="#std-Name">std.Name</a><a class="ref-of" href="#of-std-Name">1 method</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/name.blood#L15" target="_blank" rel="noopener" title="std.Name on GitHub">std/meta/name.blood ↗</a></div>

```blood sig
pub trait std.Name
```

<div class="ref-members" id="of-std-Name">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Name-name" data-of="std.Name"><a class="ref-name" href="#std-Name-name">std.Name.name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/name.blood#L16" target="_blank" rel="noopener" title="std.Name.name on GitHub">std/meta/name.blood ↗</a></div>

```blood sig
fn std.Name.name(x: Self) -> str from {}
```

</div>

<div class="ref-item" id="std-Variants"><a class="ref-name" href="#std-Variants">std.Variants</a><a class="ref-of" href="#of-std-Variants">3 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/name.blood#L118" target="_blank" rel="noopener" title="std.Variants on GitHub">std/meta/name.blood ↗</a></div>

```blood sig
pub trait std.Variants
```

Enumerates every variant of a non-linear fieldless enum in declaration order.

Unlike `std.arena.Ordinal.of` (which traps on out-of-range indices), `at` returns `None`.

<div class="ref-members" id="of-std-Variants">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-Variants-at" data-of="std.Variants"><a class="ref-name" href="#std-Variants-at">std.Variants.at</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/name.blood#L120" target="_blank" rel="noopener" title="std.Variants.at on GitHub">std/meta/name.blood ↗</a></div>

```blood sig
fn std.Variants.at(index: u64) -> Option<Self>
```

<div class="ref-item" id="std-Variants-count" data-of="std.Variants"><a class="ref-name" href="#std-Variants-count">std.Variants.count</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/name.blood#L119" target="_blank" rel="noopener" title="std.Variants.count on GitHub">std/meta/name.blood ↗</a></div>

```blood sig
fn std.Variants.count() -> u64
```

<div class="ref-item" id="std-Variants-values" data-of="std.Variants"><a class="ref-name" href="#std-Variants-values">std.Variants.values</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/name.blood#L121" target="_blank" rel="noopener" title="std.Variants.values on GitHub">std/meta/name.blood ↗</a></div>

```blood sig
fn std.Variants.values() -> Vec<Self>
```

</div>


## Structs

<div class="ref-item" id="std-meta-Attr"><a class="ref-name" href="#std-meta-Attr">std.meta.Attr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L237" target="_blank" rel="noopener" title="std.meta.Attr on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.Attr { by: Def, args: std.Vec<AttrArg> }
```

An attribute written on a service, one of its operations or a mount: the definition that
declares it (`http.get`) and its arguments.

<div class="ref-item" id="std-meta-AttrArg"><a class="ref-name" href="#std-meta-AttrArg">std.meta.AttrArg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L195" target="_blank" rel="noopener" title="std.meta.AttrArg on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.AttrArg { key: str, value: AttrValue }
```

One argument of a field's or variant's attribute for the trait being derived, checked
against the trait's attrs struct before the deriver runs: `@grammar.Parse(sep: ",")` is
key `sep` with `Str { value: "," }`. A function (`parse: time.parse`) is a `Def` with the
trait function's signature, which a plan can `Call`.

<div class="ref-item" id="std-meta-Builder"><a class="ref-name" href="#std-meta-Builder">std.meta.Builder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L655" target="_blank" rel="noopener" title="std.meta.Builder on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.Builder { types: std.Vec<TyNode>, pats: std.Vec<PatNode>, exprs: std.Vec<ExprNode> }
```

<div class="ref-item" id="std-meta-CallArg"><a class="ref-name" href="#std-meta-CallArg">std.meta.CallArg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L154" target="_blank" rel="noopener" title="std.meta.CallArg on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub struct std.meta.CallArg { convention: Convention, value: Expr }
```

<div class="ref-item" id="std-meta-Closure"><a class="ref-name" href="#std-meta-Closure">std.meta.Closure</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L201" target="_blank" rel="noopener" title="std.meta.Closure on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub struct std.meta.Closure { params: std.Vec<ClosureParam>, ret: Ty, fails: std.Vec<Def>, body: Expr, spelling: ClosureSpelling }
```

<div class="ref-item" id="std-meta-ClosureParam"><a class="ref-name" href="#std-meta-ClosureParam">std.meta.ClosureParam</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L121" target="_blank" rel="noopener" title="std.meta.ClosureParam on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.ClosureParam { name: str, binder: Binder }
```

<div class="ref-item" id="std-meta-ClosureType"><a class="ref-name" href="#std-meta-ClosureType">std.meta.ClosureType</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L43" target="_blank" rel="noopener" title="std.meta.ClosureType on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub struct std.meta.ClosureType { params: std.Vec<Binder>, ret: Ty, forwards_fails: bool }
```

<div class="ref-item" id="std-meta-Def"><a class="ref-name" href="#std-meta-Def">std.meta.Def</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L12" target="_blank" rel="noopener" title="std.meta.Def on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.Def { id: u64 }
```

<div class="ref-item" id="std-meta-DefInfo"><a class="ref-name" href="#std-meta-DefInfo">std.meta.DefInfo</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L281" target="_blank" rel="noopener" title="std.meta.DefInfo on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.DefInfo { name: str, has_origin: bool, shape: DefShape, path: str, generic_path: str, type_args: std.Vec<Ty>, doc: str }
```

- `path: str`: Its full name (`api.Todo`), where `name` is the short one (`Todo`).
- `generic_path: str`: The generic that produced this instance, or the empty string for other definitions.
- `type_args: std.Vec<Ty>`: For a struct or enum derive target (`Schema.target`, `generic_path == ""`), the derive stub's written `self_type` parameters in order `[TyNode.Param { index: 0 }, ..., Param { index: n - 1 }]`, including phantom parameters unused by any field (empty when the stub binds none; for inline or full-arity derives this is every declared parameter, while a detached `@derive impl` omitting defaulted trailing parameters omits them here). For a materialized instance (`generic_path != ""`), the instance's type arguments. Empty for all other uninstantiated definitions in `Schema.defs` (applied arguments live on `TyNode.Named.args`).

<div class="ref-item" id="std-meta-Expr"><a class="ref-name" href="#std-meta-Expr">std.meta.Expr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L24" target="_blank" rel="noopener" title="std.meta.Expr on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.Expr { id: u64 }
```

Handle to an expression in `Builder.exprs`.

<div class="ref-item" id="std-meta-Field"><a class="ref-name" href="#std-meta-Field">std.meta.Field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L147" target="_blank" rel="noopener" title="std.meta.Field on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.Field { name: str, ty: Ty, born: str, attrs: std.Vec<AttrArg>, refined: std.Option<Refined>, default: Default, doc: str, private: bool, may_borrow: bool }
```

A struct's or variant's field. `born` is the name it was declared with, which a rename edit
keeps (`name` when it was never renamed). `attrs` are the arguments of its attribute for the
trait being derived (`std.meta.attr`). `refined` is set when its type is a refined type
(`type Status = u16 where ..`), so a deriver reads the base it must parse or print and the
rule it must hold.

- `default: Default`: The field's declared default as a note schema reads it (`std.meta.Default`): the value an absent key decodes to, or the refusal that names this field.
- `private: bool`: Whether this field is declared `priv`.
- `may_borrow: bool`: Whether this field's type statically holds a borrow or scope-bound handle (or could not be proven borrow-free) in the declaring definition's checked signature. Bare uninstantiated type parameters (`T`) report `false` unless wrapped in a borrow (such as `view T` or `[T]`). Defaults to `false` on hand-built schemas and is not recomputed by `std.meta.instantiated_shape`.

<div class="ref-item" id="std-meta-FieldInit"><a class="ref-name" href="#std-meta-FieldInit">std.meta.FieldInit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L466" target="_blank" rel="noopener" title="std.meta.FieldInit on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.FieldInit { name: str, value: Expr }
```

<div class="ref-item" id="std-meta-FnSig"><a class="ref-name" href="#std-meta-FnSig">std.meta.FnSig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L226" target="_blank" rel="noopener" title="std.meta.FnSig on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.FnSig { name: str, params: std.Vec<ParamSig>, return_type: Ty, fails: std.Vec<Def>, needs: std.Vec<Def>, export_name: std.Option<str> }
```

A function's signature: a trait's function (`needs` is empty) or a function being derived.

<div class="ref-item" id="std-meta-FnType"><a class="ref-name" href="#std-meta-FnType">std.meta.FnType</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L49" target="_blank" rel="noopener" title="std.meta.FnType on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub struct std.meta.FnType { from: FromClause, params: std.Vec<Binder>, ret: Ty }
```

<div class="ref-item" id="std-meta-ForExpr"><a class="ref-name" href="#std-meta-ForExpr">std.meta.ForExpr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L180" target="_blank" rel="noopener" title="std.meta.ForExpr on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub struct std.meta.ForExpr { ty: Ty, source: ForSource, else_body: std.Option<Expr>, binder: Pat, body: Expr }
```

<div class="ref-item" id="std-meta-ForwardAttr"><a class="ref-name" href="#std-meta-ForwardAttr">std.meta.ForwardAttr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L520" target="_blank" rel="noopener" title="std.meta.ForwardAttr on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.ForwardAttr { owner: Def, keep: std.Vec<str>, refuse: std.Vec<str> }
```

Rule for copying another trait's attributes from the target struct (and selected fields) onto
an emitted companion struct: copy only keys in `keep`, and refuse any key in `refuse`.

<div class="ref-item" id="std-meta-FromClause"><a class="ref-name" href="#std-meta-FromClause">std.meta.FromClause</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L130" target="_blank" rel="noopener" title="std.meta.FromClause on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.FromClause { rows: std.Vec<FromRow> }
```

<div class="ref-item" id="std-meta-FromRow"><a class="ref-name" href="#std-meta-FromRow">std.meta.FromRow</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L129" target="_blank" rel="noopener" title="std.meta.FromRow on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.FromRow { root: Escaping, origins: std.Vec<Source> }
```

<div class="ref-item" id="std-meta-ImplFn"><a class="ref-name" href="#std-meta-ImplFn">std.meta.ImplFn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L510" target="_blank" rel="noopener" title="std.meta.ImplFn on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.ImplFn { name: str, overflow: OverflowMode, body: Expr, always_inline: bool }
```

- `always_inline: bool`: Whether the generated function is declared `@inline(always)`.

<div class="ref-item" id="std-meta-Layout"><a class="ref-name" href="#std-meta-Layout">std.meta.Layout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L323" target="_blank" rel="noopener" title="std.meta.Layout on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.Layout { repr: Repr, align: u32, fields: std.Vec<u32> }
```

A definition's written layout: its `@repr(..)`, its `@align(N)` (0 when none is written)
and each struct field's `@align(N)` in declaration order (0 when none; empty for an enum).

<div class="ref-item" id="std-meta-ListClause"><a class="ref-name" href="#std-meta-ListClause">std.meta.ListClause</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L171" target="_blank" rel="noopener" title="std.meta.ListClause on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub struct std.meta.ListClause { ty: Ty, source: ForSource, binder: str, filter: std.Option<Expr>, body: ListItem }
```

<div class="ref-item" id="std-meta-LoopInit"><a class="ref-name" href="#std-meta-LoopInit">std.meta.LoopInit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L471" target="_blank" rel="noopener" title="std.meta.LoopInit on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.LoopInit { name: str, ty: Ty, value: Expr }
```

<div class="ref-item" id="std-meta-MatchArm"><a class="ref-name" href="#std-meta-MatchArm">std.meta.MatchArm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L146" target="_blank" rel="noopener" title="std.meta.MatchArm on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub struct std.meta.MatchArm { pat: Pat, has_guard: bool, guard: Expr, body: Expr }
```

<div class="ref-item" id="std-meta-Mount"><a class="ref-name" href="#std-meta-Mount">std.meta.Mount</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L261" target="_blank" rel="noopener" title="std.meta.Mount on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.Mount { name: str, service: Def, attrs: std.Vec<Attr> }
```

A service a service mounts as a member (`tasks: Tasks`), with that member's attributes.

<div class="ref-item" id="std-meta-OpSig"><a class="ref-name" href="#std-meta-OpSig">std.meta.OpSig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L244" target="_blank" rel="noopener" title="std.meta.OpSig on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.OpSig { sig: FnSig, suspends: bool, attrs: std.Vec<Attr>, doc: str, symbol: std.Option<str>, variadic_from: std.Option<u32>, ptr_params: std.Vec<u32> }
```

One operation of a service: its signature (`needs` is empty), its attributes, its written
extern binding (`= "blood_ui_open"`), its extern C variadic/`@ptr` markers and its doc comment.

- `suspends: bool`: Always `false`: the `suspends` modifier is retired. Reflection is positional and still reifies this slot, so it stays until the compiler and pinned seed drop it.
- `variadic_from: std.Option<u32>`: 0-based index in `sig.params` where an extern C variadic `...` tail begins; `.None` on non-variadic and non-extern ops.
- `ptr_params: std.Vec<u32>`: Sorted, deduplicated 0-based indices in `sig.params` marked `@ptr` (each crosses as one C pointer, no length); empty on non-extern ops.

<div class="ref-item" id="std-meta-ParamSig"><a class="ref-name" href="#std-meta-ParamSig">std.meta.ParamSig</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L217" target="_blank" rel="noopener" title="std.meta.ParamSig on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.ParamSig { name: str, ty: Ty, convention: Convention, attrs: std.Vec<AttrArg>, refined: std.Option<Refined> }
```

A parameter: its name, type and convention, and (on a function being derived) the arguments
of its attribute for the trait (`@cli.Command(short: "w") width: u64`) and what its type is
refined by, when it is a refined type.

<div class="ref-item" id="std-meta-Pat"><a class="ref-name" href="#std-meta-Pat">std.meta.Pat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L20" target="_blank" rel="noopener" title="std.meta.Pat on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.Pat { id: u64 }
```

Handle to a pattern in `Builder.pats`.

<div class="ref-item" id="std-meta-PatField"><a class="ref-name" href="#std-meta-PatField">std.meta.PatField</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L335" target="_blank" rel="noopener" title="std.meta.PatField on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.PatField { name: str, pat: Pat }
```

<div class="ref-item" id="std-meta-Quote"><a class="ref-name" href="#std-meta-Quote">std.meta.Quote</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L209" target="_blank" rel="noopener" title="std.meta.Quote on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub struct std.meta.Quote { builder: str, builders: std.Vec<Def>, tree: QuoteTree }
```

<div class="ref-item" id="std-meta-ReadChild"><a class="ref-name" href="#std-meta-ReadChild">std.meta.ReadChild</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/read.blood#L130" target="_blank" rel="noopener" title="std.meta.ReadChild on GitHub">std/meta/read.blood ↗</a></div>

```blood sig
pub struct std.meta.ReadChild { name: str, pos: str, label: str, absent: Expr }
```

- `pos: str`: Name of the saved `Option<u64>` offset. A missing child never enters the job stack.
- `absent: Expr`: The value a missing child is given: an expression of the child's type, which may fail instead, as `std.Json`'s missing-key error does.

<div class="ref-item" id="std-meta-Refined"><a class="ref-name" href="#std-meta-Refined">std.meta.Refined</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L172" target="_blank" rel="noopener" title="std.meta.Refined on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.Refined { base: Ty, name: str, rule: str, holds: Def }
```

A field's refined type: the type it reads as, its name, its rule as source (`100 <= self &&
self <= 599`, empty when the rule has no source spelling), and `holds`, the derived pure
predicate `fn(v: base) -> bool` that checks a value against the rule. Calling `holds` is how
a deriver checks a refined value without writing the rule again; `refined_what` is the text
to report when it fails.

<div class="ref-item" id="std-meta-Refused"><a class="ref-name" href="#std-meta-Refused">std.meta.Refused</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L667" target="_blank" rel="noopener" title="std.meta.Refused on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.Refused { field: str, reason: str }
```

Error raised inside a deriver when a type, trait signature or field cannot derive.

<div class="ref-item" id="std-meta-Schema"><a class="ref-name" href="#std-meta-Schema">std.meta.Schema</a><a class="ref-of" href="#of-std-meta-Schema">2 methods</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L301" target="_blank" rel="noopener" title="std.meta.Schema on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.Schema { target: Def, trait_def: Def, defs: std.Vec<DefInfo>, types: std.Vec<TyNode>, implemented: std.Vec<Ty>, uses: std.Vec<Def>, layouts: std.Vec<Layout>, def_attrs: std.Vec<std.Vec<AttrArg>> }
```

- `uses: std.Vec<Def>`: The definitions the trait's `@deriver(.., uses: [..])` lets derived code name, in order.
- `layouts: std.Vec<Layout>`: Each definition's written layout, parallel to `defs`: read it with `std.meta.layout`.
- `def_attrs: std.Vec<std.Vec<AttrArg>>`: Each definition's header attributes for the derived trait, parallel to `defs`: read with `std.meta.def_attrs`.

<div class="ref-members" id="of-std-meta-Schema">

<p class="ref-sub">Methods</p>

<div class="ref-item" id="std-meta-Schema-fields" data-of="std.meta.Schema"><a class="ref-name" href="#std-meta-Schema-fields">std.meta.Schema.fields</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L396" target="_blank" rel="noopener" title="std.meta.Schema.fields on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.Schema.fields(s: std.meta.Schema) -> std.Vec<std.meta.Field>
```

The target's fields: empty when the target is an enum, a function or a trait, so a deriver
asks for the field list instead of matching `def_info(s, s.target).shape`.

<div class="ref-item" id="std-meta-Schema-variants" data-of="std.meta.Schema"><a class="ref-name" href="#std-meta-Schema-variants">std.meta.Schema.variants</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L405" target="_blank" rel="noopener" title="std.meta.Schema.variants on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.Schema.variants(s: std.meta.Schema) -> std.Vec<std.meta.Variant>
```

The target's variants: empty when the target is a struct, a function, a trait or an enum with
no variants, so ask the shape whether the target is an enum.

</div>

<div class="ref-item" id="std-meta-Source"><a class="ref-name" href="#std-meta-Source">std.meta.Source</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L128" target="_blank" rel="noopener" title="std.meta.Source on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.Source { selection: Selection, param: u32, steps: std.Vec<FromStep> }
```

<div class="ref-item" id="std-meta-Stack"><a class="ref-name" href="#std-meta-Stack">std.meta.Stack</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L349" target="_blank" rel="noopener" title="std.meta.Stack on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub struct std.meta.Stack { name: str, elem: Ty }
```

<div class="ref-item" id="std-meta-StructField"><a class="ref-name" href="#std-meta-StructField">std.meta.StructField</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L527" target="_blank" rel="noopener" title="std.meta.StructField on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.StructField { name: str, ty: Ty, attrs: std.Vec<Attr>, private: bool, default: std.Option<Expr>, source_field: std.Option<str> }
```

One field of an emitted `std.meta.Item.Struct`.

- `source_field: std.Option<str>`: When set, copy matching attrs from this source field on the target struct.

<div class="ref-item" id="std-meta-Ty"><a class="ref-name" href="#std-meta-Ty">std.meta.Ty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L16" target="_blank" rel="noopener" title="std.meta.Ty on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.Ty { id: u64 }
```

Handle to a type in `Schema.types` or `Builder.types`.

<div class="ref-item" id="std-meta-Variant"><a class="ref-name" href="#std-meta-Variant">std.meta.Variant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L179" target="_blank" rel="noopener" title="std.meta.Variant on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub struct std.meta.Variant { name: str, fields: std.Vec<Field>, attrs: std.Vec<AttrArg>, doc: str, positional: bool, private: bool }
```

- `positional: bool`: Whether this variant is a tuple variant (non-empty fields numbered `"0"`, `"1"`, …). Unit variants and named-field variants (including single-field `Some { value }`) are `false`.
- `private: bool`: Whether this variant is declared `priv`.

<div class="ref-item" id="std-meta-Zipper"><a class="ref-name" href="#std-meta-Zipper">std.meta.Zipper</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/walk.blood#L17" target="_blank" rel="noopener" title="std.meta.Zipper on GitHub">std/meta/walk.blood ↗</a></div>

```blood sig
pub struct std.meta.Zipper { kind: Zip, sig: FnSig }
```

The one comparison a derived `Eq` or `Ord` runs: which answer it wants, and the trait
signature every generated call names.

<div class="ref-item" id="std-NameAttrs"><a class="ref-name" href="#std-NameAttrs">std.NameAttrs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/name.blood#L22" target="_blank" rel="noopener" title="std.NameAttrs on GitHub">std/meta/name.blood ↗</a></div>

```blood sig
pub struct std.NameAttrs { text: str }
```

What `@std.Name(..)` requires on an enum variant: the non-empty printed name when it is not
the variant's snake_case spelling (`Syntax` prints `syntax_error`). Rejected on enum headers
and variant fields.


## Enums

<div class="ref-item" id="std-meta-AttrValue"><a class="ref-name" href="#std-meta-AttrValue">std.meta.AttrValue</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L200" target="_blank" rel="noopener" title="std.meta.AttrValue on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.AttrValue { Bool { value: bool }, Int { value: i64 }, Str { value: str }, Fn { def: Def }, Variant { name: str } }
```

<div class="ref-item" id="std-meta-Binder"><a class="ref-name" href="#std-meta-Binder">std.meta.Binder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L37" target="_blank" rel="noopener" title="std.meta.Binder on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub enum std.meta.Binder { View { ty: Ty }, Mut { ty: Ty }, Move { ty: Ty } }
```

<div class="ref-item" id="std-meta-BinOp"><a class="ref-name" href="#std-meta-BinOp">std.meta.BinOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L341" target="_blank" rel="noopener" title="std.meta.BinOp on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.BinOp { Add, Sub, Mul, Div, Rem, BitAnd, BitOr, BitXor, Shl, Shr, And, Or, Eq, Ne, Lt, Le, Gt, Ge }
```

<div class="ref-item" id="std-meta-BufOp"><a class="ref-name" href="#std-meta-BufOp">std.meta.BufOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L478" target="_blank" rel="noopener" title="std.meta.BufOp on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.BufOp { New, Len, Push, Pop, Get }
```

<div class="ref-item" id="std-meta-ClosureSpelling"><a class="ref-name" href="#std-meta-ClosureSpelling">std.meta.ClosureSpelling</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L196" target="_blank" rel="noopener" title="std.meta.ClosureSpelling on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub enum std.meta.ClosureSpelling { Pipe, Block }
```

How a closure literal was written: a trailing block is expanded into its caller.

<div class="ref-item" id="std-meta-Convention"><a class="ref-name" href="#std-meta-Convention">std.meta.Convention</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L101" target="_blank" rel="noopener" title="std.meta.Convention on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.Convention { Read, Inout, Move }
```

<div class="ref-item" id="std-meta-Default"><a class="ref-name" href="#std-meta-Default">std.meta.Default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L136" target="_blank" rel="noopener" title="std.meta.Default on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.Default { Required, Computed, Literal { value: Literal } }
```

What a field's declared default means to a note schema: `Required` — none is declared, so
a note that omits the field's key is refused at check time; `Computed` — one is declared
but not as a literal (a Pack-derived `= []`), so a note schema over the struct is refused
when derived, naming the field; `Literal` — an absent key decodes to this value.

<div class="ref-item" id="std-meta-DefShape"><a class="ref-name" href="#std-meta-DefShape">std.meta.DefShape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L269" target="_blank" rel="noopener" title="std.meta.DefShape on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.DefShape { Struct { linear: bool, fields: std.Vec<Field> }, Enum { linear: bool, variants: std.Vec<Variant> }, Trait { fns: std.Vec<FnSig> }, Fn { sig: FnSig, doc: str }, Other, Service { ops: std.Vec<OpSig>, mounts: std.Vec<Mount>, attrs: std.Vec<Attr>, doc: str }, Refined { refined: Refined } }
```

What a definition is. `Fn` is only ever the target, a function with `@derive(..)`: its
signature and its doc comment, lines joined by newlines (empty when it has none).

- `Service { ops: std.Vec<OpSig>, mounts: std.Vec<Mount>, attrs: std.Vec<Attr>, doc: str }`: A service: its operations in order, the services it mounts, its own attributes and doc.
- `Refined { refined: Refined }`: A refined type (`type Port = u16 where self > 0`): its base type, short name, rule text, and predicate.

<div class="ref-item" id="std-meta-DerivePlan"><a class="ref-name" href="#std-meta-DerivePlan">std.meta.DerivePlan</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L622" target="_blank" rel="noopener" title="std.meta.DerivePlan on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.DerivePlan { Emit { types: std.Vec<TyNode>, pats: std.Vec<PatNode>, exprs: std.Vec<ExprNode>, fns: std.Vec<ImplFn> }, Refuse { field: str, reason: str }, Define { types: std.Vec<TyNode>, pats: std.Vec<PatNode>, exprs: std.Vec<ExprNode>, params: std.Vec<ParamSig>, return_type: Ty, overflow: OverflowMode, body: Expr }, Items { types: std.Vec<TyNode>, pats: std.Vec<PatNode>, exprs: std.Vec<ExprNode>, items: std.Vec<Item> } }
```

- `Define { types: std.Vec<TyNode>, pats: std.Vec<PatNode>, exprs: std.Vec<ExprNode>, params: std.Vec<ParamSig>, return_type: Ty, overflow: OverflowMode, body: Expr }`: For a function `f` with `@derive(T)`: the function `T_for_f`. Its `needs` and `fails` are inferred from `body`; `Param` indexes `params`, whose `attrs` must be empty.
- `Items { types: std.Vec<TyNode>, pats: std.Vec<PatNode>, exprs: std.Vec<ExprNode>, items: std.Vec<Item> }`: A multi-item derive's output: named definitions and impls, each published under its own hash and binding (for example a companion struct, `Todos_client`, or `Todos_serve`). `Emit` writes one impl of the trait and cannot say a layer or a second definition.

<div class="ref-item" id="std-meta-Escaping"><a class="ref-name" href="#std-meta-Escaping">std.meta.Escaping</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L124" target="_blank" rel="noopener" title="std.meta.Escaping on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.Escaping { Result, Param { index: u32 } }
```

<div class="ref-item" id="std-meta-ExprNode"><a class="ref-name" href="#std-meta-ExprNode">std.meta.ExprNode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L55" target="_blank" rel="noopener" title="std.meta.ExprNode on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub enum std.meta.ExprNode { Lit { lit: Literal }, Local { name: str }, Def { target: Def, type_args: std.Vec<Ty> }, Unary { op: UnOp, operand: Expr }, Binary { op: BinOp, lhs: Expr, rhs: Expr }, Let { ty: Ty, value: Expr, name: str, body: Expr }, Assign { place: Expr, value: Expr }, Block { stmts: std.Vec<Expr>, has_tail: bool, tail: Expr }, If { cond: Expr, then_branch: Expr, else_branch: Expr }, Match { scrutinee: Expr, arms: std.Vec<MatchArm> }, TailLoop { inits: std.Vec<LoopInit>, body: Expr }, Recur { args: std.Vec<Expr> }, Break { value: Expr }, Region { body: Expr }, Call { callee: Def, type_args: std.Vec<Ty>, has_member: bool, member: str, args: std.Vec<CallArg> }, StructInit { ty: Def, type_args: std.Vec<Ty>, fields: std.Vec<FieldInit> }, EnumInit { ty: Def, type_args: std.Vec<Ty>, variant: str, fields: std.Vec<FieldInit> }, Field { field: str, base: Expr }, Index { base: Expr, index: Expr }, Tuple { items: std.Vec<Expr> }, Hole { name: str, expected_type: Ty }, ByteSlice { base: Expr, start: Expr, end: Expr }, For { each: ForExpr }, Fail { value: Expr }, Propagate { value: Expr }, Try { body: Expr, arms: std.Vec<MatchArm>, pass_on: bool }, StructUpdate { ty: Def, type_args: std.Vec<Ty>, fields: std.Vec<FieldInit>, base: Expr }, ProvideItems { items: std.Vec<ProvideItem>, body: Expr }, CallClosure { closure: str, args: std.Vec<CallArg> }, Closure { closure: Closure }, ArrayRepeat { len: u32, value: Expr }, List { items: std.Vec<ListItem>, clause: std.Option<ListClause> }, Is { base: Expr, pattern: Pat }, Destructure { ty: Ty, value: Expr, else_body: std.Option<Expr>, pattern: Pat, body: Expr }, Assert { service: Def, cond: Expr }, Scope { max_concurrency: std.Option<u64>, body: Expr }, All { arms: std.Vec<Expr> }, Race { arms: std.Vec<Expr>, ok_only: bool }, Fork { body: Expr }, Quote { quote: Quote }, FailValue { value: Expr, on_fail: OnFail }, Quoted { expr: Expr, site: str }, QuoteRead { slot: Expr }, QuoteLet { slot: Expr, ty: Ty, value: Expr, body: Expr }, Unit, Bool { value: bool }, Int { value: i64 }, Uint { value: u64 }, LitU64 { value: u64 }, LitI64 { value: i64 }, Str { value: str }, Param { index: u32 }, Buffer { op: BufOp, elem: Ty, args: std.Vec<Expr> }, Provide { services: std.Vec<Def>, body: Expr }, Return { value: Expr }, Defer { action: Expr, body: Expr }, Errdefer { action: Expr, body: Expr }, Move { value: Expr }, WithTimeout { duration_ty: Def, timeout_ty: Def, wait_fn: Def, duration: Expr, body: Expr } }
```

<div class="ref-item" id="std-meta-ForSource"><a class="ref-name" href="#std-meta-ForSource">std.meta.ForSource</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L189" target="_blank" rel="noopener" title="std.meta.ForSource on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub enum std.meta.ForSource { Range { start: Expr, end: Expr }, Seq { access: Convention, seq: Expr } }
```

<div class="ref-item" id="std-meta-FromStep"><a class="ref-name" href="#std-meta-FromStep">std.meta.FromStep</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L127" target="_blank" rel="noopener" title="std.meta.FromStep on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.FromStep { Field { name: str }, Position { index: u32 }, Element, Rest, Repeat { steps: std.Vec<std.meta.FromStep> } }
```

<div class="ref-item" id="std-meta-Item"><a class="ref-name" href="#std-meta-Item">std.meta.Item</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L540" target="_blank" rel="noopener" title="std.meta.Item on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.Item { Layer { name: str, params: std.Vec<ParamSig>, needs: std.Vec<Ty>, ops: std.Vec<ImplFn>, target: std.Option<Def> }, Fn { name: str, params: std.Vec<ParamSig>, return_type: Ty, needs: std.Vec<Ty>, overflow: OverflowMode, body: Expr }, Type { name: str, linear: bool, variants: std.Vec<Variant> }, Struct { name: str, linear: bool, inherit_copy: bool, fields: std.Vec<StructField>, attrs: std.Vec<Attr>, forward_attrs: std.Vec<ForwardAttr> }, Impl { trait_def: Def, self_type: Ty, fns: std.Vec<ImplFn> }, Const { name: str, ty: Ty, value: Expr } }
```

One definition a multi-item derive writes. `Ty` in an item's own fields indexes the plan's type
arena, like `Define`'s signature; a layer's op signatures come from the service itself, so
its ops carry bodies only.

- `Layer { name: str, params: std.Vec<ParamSig>, r#needs: std.Vec<Ty>, ops: std.Vec<ImplFn>, target: std.Option<Def> }`: `layer <name>(<params>): <target or the derive's service> needs { <needs> }`. When `target` is `None`, the emitted layer implements the deriving service (`schema.target`).
- `Fn { name: str, params: std.Vec<ParamSig>, return_type: Ty, r#needs: std.Vec<Ty>, overflow: OverflowMode, body: Expr }`: A free `fn <name>(<params>) -> <return_type> needs { <needs> }`; `fails` is inferred from the body, like `Define`'s.
- `Type { name: str, r#linear: bool, variants: std.Vec<Variant> }`: An `enum <name>` beside the deriving target, its variants written by the plan. A sibling a later item names through `TyNode.Emitted`, in this item order: the writer registers each Type's own binding before the items after it are written.
- `Struct { name: str, r#linear: bool, inherit_copy: bool, fields: std.Vec<StructField>, attrs: std.Vec<Attr>, forward_attrs: std.Vec<ForwardAttr> }`: A `struct <name>` beside the deriving target, its fields written by the plan.
- `Impl { trait_def: Def, self_type: Ty, fns: std.Vec<ImplFn> }`: An `impl <trait_def> for <self_type>` written alongside the deriving target.
- `Const { name: str, ty: Ty, value: Expr }`: A `const <name>: <ty> = <value>` in the deriving target's namespace, its initializer written by the plan. `ty` indexes the plan's type arena; the value is checked and baked like a written constant, so both `const` initializers and runtime code can use it. Appended last so the positional `Reflect` tags of `Layer`..`Impl` (0..=4) stay unchanged.

<div class="ref-item" id="std-meta-ListItem"><a class="ref-name" href="#std-meta-ListItem">std.meta.ListItem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L166" target="_blank" rel="noopener" title="std.meta.ListItem on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub enum std.meta.ListItem { Value { expr: Expr }, Keyed { key: Expr, value: Expr } }
```

<div class="ref-item" id="std-meta-Literal"><a class="ref-name" href="#std-meta-Literal">std.meta.Literal</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L112" target="_blank" rel="noopener" title="std.meta.Literal on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.Literal { Unit, Bool { value: bool }, U8 { value: u8 }, U16 { value: u16 }, U32 { value: u32 }, U64 { value: u64 }, I8 { value: i8 }, I16 { value: i16 }, I32 { value: i32 }, I64 { value: i64 }, F32 { bits: u32 }, F64 { bits: u64 }, Float { bits: u64 }, Int { high: i64, low: u64 }, Char { code: u32 }, Str { value: str } }
```

A literal preserves its kind (a bare integer is not a typed `u64`). Floating
point payloads carry their bits, including the distinction between +0 and -0.

<div class="ref-item" id="std-meta-OnFail"><a class="ref-name" href="#std-meta-OnFail">std.meta.OnFail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L235" target="_blank" rel="noopener" title="std.meta.OnFail on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub enum std.meta.OnFail { Default { fallback: Expr }, Result { result: Ty } }
```

<div class="ref-item" id="std-meta-Operand"><a class="ref-name" href="#std-meta-Operand">std.meta.Operand</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L480" target="_blank" rel="noopener" title="std.meta.Operand on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub enum std.meta.Operand { Field { param: u32, field: str }, Local { name: str } }
```

<div class="ref-item" id="std-meta-OverflowMode"><a class="ref-name" href="#std-meta-OverflowMode">std.meta.OverflowMode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L481" target="_blank" rel="noopener" title="std.meta.OverflowMode on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.OverflowMode { Default, Trap, Wrap }
```

<div class="ref-item" id="std-meta-PatNode"><a class="ref-name" href="#std-meta-PatNode">std.meta.PatNode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L117" target="_blank" rel="noopener" title="std.meta.PatNode on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub enum std.meta.PatNode { Wildcard, Bind { name: str }, Lit { lit: Literal }, Variant { ty: Def, variant: str, fields: std.Vec<PatField> }, Tuple { items: std.Vec<Pat> }, Or { alts: std.Vec<Pat> }, Slice { prefix: std.Vec<Pat>, rest: std.Option<SliceRest>, suffix: std.Vec<Pat> }, Bool { value: bool }, U64 { value: u64 }, I64 { value: i64 }, Str { value: str }, Bare { name: str }, Struct { ty: Def, fields: std.Vec<PatField> }, Const { ty: Def, name: str }, Range { lo: Literal, hi: Literal, inclusive: bool } }
```

- `Const { ty: Def, name: str }`: A bare capitalized name that resolved to an item: check reads the item's signature, so a `const` tests the value it folded and a unit struct names that type. Written without braces, which is why it is not a `Struct`.
- `Range { lo: Literal, hi: Literal, inclusive: bool }`: `lo..=hi` / `lo..hi` over one unsigned scalar: `inclusive` is what the operator said, and check refuses a high end below the low one (an empty range matches nothing).

<div class="ref-item" id="std-meta-ProvideItem"><a class="ref-name" href="#std-meta-ProvideItem">std.meta.ProvideItem</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L160" target="_blank" rel="noopener" title="std.meta.ProvideItem on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub enum std.meta.ProvideItem { Wiring { item: CallArg }, Service { service: Def, layer: Expr } }
```

<div class="ref-item" id="std-meta-QuoteName"><a class="ref-name" href="#std-meta-QuoteName">std.meta.QuoteName</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L229" target="_blank" rel="noopener" title="std.meta.QuoteName on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub enum std.meta.QuoteName { Ident { name: str }, Splice { expr: Expr } }
```

<div class="ref-item" id="std-meta-QuoteTree"><a class="ref-name" href="#std-meta-QuoteTree">std.meta.QuoteTree</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L215" target="_blank" rel="noopener" title="std.meta.QuoteTree on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub enum std.meta.QuoteTree { Splice { expr: Expr }, Lit { literal: Literal }, Binary { op: BinOp, lhs: std.meta.QuoteTree, rhs: std.meta.QuoteTree }, Field { base: std.meta.QuoteTree, field: QuoteName }, Method { base: std.meta.QuoteTree, member: QuoteName, args: Expr }, Call { callee: Expr, args: Expr }, Record { ty: Expr, fields: Expr }, Block { stmts: Expr }, Match { scrutinee: std.meta.QuoteTree, arms: Expr }, Let { name: str, ty: Expr, value: std.meta.QuoteTree, body: std.meta.QuoteTree }, Local { name: str } }
```

<div class="ref-item" id="std-meta-Repr"><a class="ref-name" href="#std-meta-Repr">std.meta.Repr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L319" target="_blank" rel="noopener" title="std.meta.Repr on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.Repr { Default, C { nopad: bool }, Transparent, Int { int: Scalar }, CInt { int: Scalar } }
```

A struct's or enum's written `@repr(..)`: `C` keeps C's field order and padding (`nopad`
refuses any padding byte), `Transparent` is its one field's layout, `Int` a fieldless enum
stored as that integer and `CInt` a C tagged union with that tag.

<div class="ref-item" id="std-meta-Scalar"><a class="ref-name" href="#std-meta-Scalar">std.meta.Scalar</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L27" target="_blank" rel="noopener" title="std.meta.Scalar on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.Scalar { U8, U16, U32, U64, I8, I16, I32, I64, F32, F64, F16, Bool }
```

- `Bool`: A SIMD lane's `bool` (`simd<bool, N>`, the lane a compare writes). A bare scalar type spells `bool` as its own type node, so no fact row in the codec's scalar table carries it.

<div class="ref-item" id="std-meta-Selection"><a class="ref-name" href="#std-meta-Selection">std.meta.Selection</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L126" target="_blank" rel="noopener" title="std.meta.Selection on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.Selection { Value, Place, Slots }
```

<div class="ref-item" id="std-meta-SliceRest"><a class="ref-name" href="#std-meta-SliceRest">std.meta.SliceRest</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L140" target="_blank" rel="noopener" title="std.meta.SliceRest on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub enum std.meta.SliceRest { Skip, Bind { name: str } }
```

<div class="ref-item" id="std-meta-Step"><a class="ref-name" href="#std-meta-Step">std.meta.Step</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L661" target="_blank" rel="noopener" title="std.meta.Step on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.Step { Let { name: str, ty: Ty, value: Expr }, Do { expr: Expr } }
```

<div class="ref-item" id="std-meta-TagAnswer"><a class="ref-name" href="#std-meta-TagAnswer">std.meta.TagAnswer</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/derive/variants.blood#L6" target="_blank" rel="noopener" title="std.meta.TagAnswer on GitHub">std/meta/derive/variants.blood ↗</a></div>

```blood sig
pub enum std.meta.TagAnswer { Eq, Ord { ordering: Def } }
```

The two answers a flat tag-first comparison gives when the variants differ.

<div class="ref-item" id="std-meta-TextForm"><a class="ref-name" href="#std-meta-TextForm">std.meta.TextForm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L108" target="_blank" rel="noopener" title="std.meta.TextForm on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.TextForm { String, Substring }
```

<div class="ref-item" id="std-meta-TyNode"><a class="ref-name" href="#std-meta-TyNode">std.meta.TyNode</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood#L4" target="_blank" rel="noopener" title="std.meta.TyNode on GitHub">std/meta/nodes.blood ↗</a></div>

```blood sig
pub enum std.meta.TyNode { Unit, Bool, Scalar { kind: Scalar }, Str, Named { def: Def, args: std.Vec<Ty> }, Slice { elem: Ty }, Array { len: u32, elem: Ty }, Tuple { items: std.Vec<Ty> }, Variant { target: Def, variant: str }, Closure { ty: ClosureType }, Param { index: u32 }, Buf { elem: Ty }, Any { target: Def }, Fn { ty: FnType }, Simd { lane: Scalar, width: u32 }, View { elem: Ty }, Mut { elem: Ty }, Text { form: TextForm }, SelfType, Other, Emitted { item: u64 }, ClosureFrom { ty: ClosureType, from: FromClause } }
```

- `Emitted { item: u64 }`: This plan's kth `Item.Type`, in the plan's item order — the only way a plan names a definition it writes itself: a deriver cannot forge hashes, and the sealed defs grow only after the deriver runs. The writer maps it to the sibling's own binding; an item written before that sibling registers maps it to the opaque `Other`, and using it there refuses at import, naming the type.
- `ClosureFrom { ty: ClosureType, r#from: FromClause }`: `|A, B| -> R from { a }`: a closure parameter's type with its written ceiling, the sibling parameters its result may hold. A closure type that writes none is `Closure`.

<div class="ref-item" id="std-meta-UnOp"><a class="ref-name" href="#std-meta-UnOp">std.meta.UnOp</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L427" target="_blank" rel="noopener" title="std.meta.UnOp on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub enum std.meta.UnOp { Neg, Not, BitNot }
```

<div class="ref-item" id="std-meta-Zip"><a class="ref-name" href="#std-meta-Zip">std.meta.Zip</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/walk.blood#L10" target="_blank" rel="noopener" title="std.meta.Zip on GitHub">std/meta/walk.blood ↗</a></div>

```blood sig
pub enum std.meta.Zip { Eq, Ord { ordering: Def } }
```


## Functions

<div class="ref-item" id="std-meta-arm"><a class="ref-name" href="#std-meta-arm">std.meta.arm</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L110" target="_blank" rel="noopener" title="std.meta.arm on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.arm(mut b: std.meta.Builder, pat: std.meta.Pat, body: std.meta.Expr) -> std.meta.MatchArm
```

<div class="ref-item" id="std-meta-attr"><a class="ref-name" href="#std-meta-attr">std.meta.attr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/attrs.blood#L28" target="_blank" rel="noopener" title="std.meta.attr on GitHub">std/meta/attrs.blood ↗</a></div>

```blood sig
pub fn std.meta.attr(attrs: Vec<std.meta.AttrArg>, key: str) -> Option<std.meta.AttrValue> fails { std.meta.Refused }
```

The one value set for `key` in `attrs`, or `None`.

<div class="ref-item" id="std-meta-attr_bool"><a class="ref-name" href="#std-meta-attr_bool">std.meta.attr_bool</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/attrs.blood#L42" target="_blank" rel="noopener" title="std.meta.attr_bool on GitHub">std/meta/attrs.blood ↗</a></div>

```blood sig
pub fn std.meta.attr_bool(attrs: Vec<std.meta.AttrArg>, key: str) -> bool fails { std.meta.Refused }
```

The boolean set for `key`, or `false` if absent; refuses a value that is not a boolean.

<div class="ref-item" id="std-meta-attr_fn"><a class="ref-name" href="#std-meta-attr_fn">std.meta.attr_fn</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/attrs.blood#L92" target="_blank" rel="noopener" title="std.meta.attr_fn on GitHub">std/meta/attrs.blood ↗</a></div>

```blood sig
pub fn std.meta.attr_fn(attrs: Vec<std.meta.AttrArg>, key: str) -> Option<std.meta.Def> fails { std.meta.Refused }
```

The function set for `key`, or `None` if absent; refuses a value that is not a function.

<div class="ref-item" id="std-meta-attr_int"><a class="ref-name" href="#std-meta-attr_int">std.meta.attr_int</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/attrs.blood#L52" target="_blank" rel="noopener" title="std.meta.attr_int on GitHub">std/meta/attrs.blood ↗</a></div>

```blood sig
pub fn std.meta.attr_int(attrs: Vec<std.meta.AttrArg>, key: str, default: i64) -> i64 fails { std.meta.Refused }
```

The integer set for `key`, or `default` if absent; refuses a value that is not an integer.

<div class="ref-item" id="std-meta-attr_str"><a class="ref-name" href="#std-meta-attr_str">std.meta.attr_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/attrs.blood#L62" target="_blank" rel="noopener" title="std.meta.attr_str on GitHub">std/meta/attrs.blood ↗</a></div>

```blood sig
pub fn std.meta.attr_str(attrs: Vec<std.meta.AttrArg>, key: str, default: str) -> str fails { std.meta.Refused }
```

The string set for `key`, or `default` if absent; refuses a value that is not a string.

<div class="ref-item" id="std-meta-attr_variant"><a class="ref-name" href="#std-meta-attr_variant">std.meta.attr_variant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/attrs.blood#L102" target="_blank" rel="noopener" title="std.meta.attr_variant on GitHub">std/meta/attrs.blood ↗</a></div>

```blood sig
pub fn std.meta.attr_variant(attrs: Vec<std.meta.AttrArg>, key: str) -> Option<str> fails { std.meta.Refused }
```

The fieldless variant tag set for `key`, or `None` if absent; refuses a value that is not a variant.

<div class="ref-item" id="std-meta-bin"><a class="ref-name" href="#std-meta-bin">std.meta.bin</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L42" target="_blank" rel="noopener" title="std.meta.bin on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.bin(mut b: std.meta.Builder, op: std.meta.BinOp, lhs: std.meta.Expr, rhs: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-bind_pat"><a class="ref-name" href="#std-meta-bind_pat">std.meta.bind_pat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L102" target="_blank" rel="noopener" title="std.meta.bind_pat on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.bind_pat(mut b: std.meta.Builder, name: str) -> std.meta.Pat
```

<div class="ref-item" id="std-meta-block_stmts"><a class="ref-name" href="#std-meta-block_stmts">std.meta.block_stmts</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L77" target="_blank" rel="noopener" title="std.meta.block_stmts on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.block_stmts(mut b: std.meta.Builder, stmts: std.Vec<std.meta.Expr>) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-block_tail"><a class="ref-name" href="#std-meta-block_tail">std.meta.block_tail</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L86" target="_blank" rel="noopener" title="std.meta.block_tail on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.block_tail(mut b: std.meta.Builder, stmts: std.Vec<std.meta.Expr>, tail: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-bool_lit"><a class="ref-name" href="#std-meta-bool_lit">std.meta.bool_lit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L4" target="_blank" rel="noopener" title="std.meta.bool_lit on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.bool_lit(mut b: std.meta.Builder, value: bool) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-builder"><a class="ref-name" href="#std-meta-builder">std.meta.builder</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L672" target="_blank" rel="noopener" title="std.meta.builder on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.builder(s: std.meta.Schema) -> std.meta.Builder
```

<div class="ref-item" id="std-meta-call_or_override"><a class="ref-name" href="#std-meta-call_or_override">std.meta.call_or_override</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/attrs.blood#L130" target="_blank" rel="noopener" title="std.meta.call_or_override on GitHub">std/meta/attrs.blood ↗</a></div>

```blood sig
pub fn std.meta.call_or_override(mut b: std.meta.Builder, attrs: Vec<std.meta.AttrArg>, trait_def: std.meta.Def, member: str, self_ty: Option<std.meta.Ty>, args: Vec<std.meta.CallArg>) -> std.meta.Expr fails { std.meta.Refused }
```

`f(args)` when `key` names a function, else `trait_def.member(args)`: the call a trait
function's attribute key overrides.

<div class="ref-item" id="std-meta-check_target_non_generic"><a class="ref-name" href="#std-meta-check_target_non_generic">std.meta.check_target_non_generic</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/read.blood#L43" target="_blank" rel="noopener" title="std.meta.check_target_non_generic on GitHub">std/meta/read.blood ↗</a></div>

```blood sig
pub fn std.meta.check_target_non_generic(s: std.meta.Schema, trait_name: str) fails { std.meta.Refused }
```

Refuses a generic `s.target` (non-empty `type_args` or `generic_path`, or any `Struct` field
or `Enum` variant field mentioning a type parameter or out-of-bounds `Ty.id`).

Non-empty `type_args` or `generic_path` refuses any target shape; other non-struct/enum
shapes (including generic functions and services with generic ops, which seal as
`DefShape.Other` with empty `type_args`) and an out-of-bounds `s.target` are left to the
caller.

<div class="ref-item" id="std-meta-check_target_non_linear"><a class="ref-name" href="#std-meta-check_target_non_linear">std.meta.check_target_non_linear</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L495" target="_blank" rel="noopener" title="std.meta.check_target_non_linear on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.check_target_non_linear(s: std.meta.Schema) fails { std.meta.Refused }
```

<div class="ref-item" id="std-meta-copy_expr"><a class="ref-name" href="#std-meta-copy_expr">std.meta.copy_expr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L157" target="_blank" rel="noopener" title="std.meta.copy_expr on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.copy_expr(mut b: std.meta.Builder, value: std.meta.Expr) -> std.meta.Expr
```

The language clone of `value`. Uses [`std.meta.BUILTIN_CLONE_DEF_ID`](std-meta.html#std-meta-BUILTIN_CLONE_DEF_ID) as its callee handle so
plan lowering lowers it to built-in duplication without colliding with real `clone` or `copy`
member calls (for example on a target service at `Def { id: 0 }`).

<div class="ref-item" id="std-meta-declared_use"><a class="ref-name" href="#std-meta-declared_use">std.meta.declared_use</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/uses.blood#L4" target="_blank" rel="noopener" title="std.meta.declared_use on GitHub">std/meta/uses.blood ↗</a></div>

```blood sig
pub fn std.meta.declared_use(s: std.meta.Schema, path: str) -> std.meta.Def fails { std.meta.Refused }
```

<div class="ref-item" id="std-meta-def_attrs"><a class="ref-name" href="#std-meta-def_attrs">std.meta.def_attrs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L331" target="_blank" rel="noopener" title="std.meta.def_attrs on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.def_attrs(s: std.meta.Schema, def: std.meta.Def) -> std.Vec<std.meta.AttrArg>
```

`def`'s header attributes for the trait being derived; empty when absent or unreached.

<div class="ref-item" id="std-meta-def_info"><a class="ref-name" href="#std-meta-def_info">std.meta.def_info</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L227" target="_blank" rel="noopener" title="std.meta.def_info on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.def_info(s: std.meta.Schema, d: std.meta.Def) -> std.meta.DefInfo
```

`def`'s info; a handle the schema never reached answers `Other` rather than trapping.

<div class="ref-item" id="std-meta-define"><a class="ref-name" href="#std-meta-define">std.meta.define</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L701" target="_blank" rel="noopener" title="std.meta.define on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.define(b: std.meta.Builder, params: std.Vec<std.meta.ParamSig>, return_type: std.meta.Ty, body: std.meta.Expr) -> std.meta.DerivePlan
```

The plan for a function with `@derive(..)`: one new function taking `params`.

<div class="ref-item" id="std-meta-derive_default"><a class="ref-name" href="#std-meta-derive_default">std.meta.derive_default</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/derive.blood#L1064" target="_blank" rel="noopener" title="std.meta.derive_default on GitHub">std/meta/derive.blood ↗</a></div>

```blood sig
pub fn std.meta.derive_default(s: std.meta.Schema) -> std.meta.DerivePlan
```

<div class="ref-item" id="std-meta-derive_dispatch"><a class="ref-name" href="#std-meta-derive_dispatch">std.meta.derive_dispatch</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/dispatch.blood#L23" target="_blank" rel="noopener" title="std.meta.derive_dispatch on GitHub">std/meta/dispatch.blood ↗</a></div>

```blood sig
pub fn std.meta.derive_dispatch(s: std.meta.Schema) -> std.meta.DerivePlan fails { std.meta.Refused }
```

`derive_dispatch`: the impl of `T` for the deriving enum or struct.

<div class="ref-item" id="std-meta-derive_enum_tag"><a class="ref-name" href="#std-meta-derive_enum_tag">std.meta.derive_enum_tag</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/name.blood#L275" target="_blank" rel="noopener" title="std.meta.derive_enum_tag on GitHub">std/meta/name.blood ↗</a></div>

```blood sig
pub fn std.meta.derive_enum_tag(s: std.meta.Schema) -> std.meta.DerivePlan
```

Deriver for `@derive(std.EnumTag)`: emits `tag(x)` returning each variant's zero-based
declaration-order index for any non-linear enum (including enums carrying payloads).

<div class="ref-item" id="std-meta-derive_eq"><a class="ref-name" href="#std-meta-derive_eq">std.meta.derive_eq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/derive.blood#L212" target="_blank" rel="noopener" title="std.meta.derive_eq on GitHub">std/meta/derive.blood ↗</a></div>

```blood sig
pub fn std.meta.derive_eq(s: std.meta.Schema) -> std.meta.DerivePlan
```

<div class="ref-item" id="std-meta-derive_from_name"><a class="ref-name" href="#std-meta-derive_from_name">std.meta.derive_from_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/name.blood#L202" target="_blank" rel="noopener" title="std.meta.derive_from_name on GitHub">std/meta/name.blood ↗</a></div>

```blood sig
pub fn std.meta.derive_from_name(s: std.meta.Schema) -> std.meta.DerivePlan
```

Deriver for `@derive(std.FromName)`: emits `from_name(text)` matching each variant's
`std.meta.name_text` spelling to `std.Option.Some(Variant)` and returning `std.Option.None`
otherwise.

<div class="ref-item" id="std-meta-derive_hash"><a class="ref-name" href="#std-meta-derive_hash">std.meta.derive_hash</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/derive.blood#L815" target="_blank" rel="noopener" title="std.meta.derive_hash on GitHub">std/meta/derive.blood ↗</a></div>

```blood sig
pub fn std.meta.derive_hash(s: std.meta.Schema) -> std.meta.DerivePlan
```

<div class="ref-item" id="std-meta-derive_json"><a class="ref-name" href="#std-meta-derive_json">std.meta.derive_json</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/json.blood#L920" target="_blank" rel="noopener" title="std.meta.derive_json on GitHub">std/meta/json.blood ↗</a></div>

```blood sig
pub fn std.meta.derive_json(s: std.meta.Schema) -> std.meta.DerivePlan
```

<div class="ref-item" id="std-meta-derive_json_schema"><a class="ref-name" href="#std-meta-derive_json_schema">std.meta.derive_json_schema</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/json/schema.blood#L459" target="_blank" rel="noopener" title="std.meta.derive_json_schema on GitHub">std/meta/json/schema.blood ↗</a></div>

```blood sig
pub fn std.meta.derive_json_schema(s: std.meta.Schema) -> std.meta.DerivePlan fails { std.meta.Refused }
```

Deriver for `@derive(std.JsonSchema)`.

<div class="ref-item" id="std-meta-derive_name"><a class="ref-name" href="#std-meta-derive_name">std.meta.derive_name</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/name.blood#L85" target="_blank" rel="noopener" title="std.meta.derive_name on GitHub">std/meta/name.blood ↗</a></div>

```blood sig
pub fn std.meta.derive_name(s: std.meta.Schema) -> std.meta.DerivePlan
```

<div class="ref-item" id="std-meta-derive_ord"><a class="ref-name" href="#std-meta-derive_ord">std.meta.derive_ord</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/derive.blood#L597" target="_blank" rel="noopener" title="std.meta.derive_ord on GitHub">std/meta/derive.blood ↗</a></div>

```blood sig
pub fn std.meta.derive_ord(s: std.meta.Schema) -> std.meta.DerivePlan
```

`std.Ord`'s deriver: `cmp` compares the fields in order (an enum's variant position first)
and `unordered` asks the fields (the variant's, for an enum), so a value holding a NaN is
unordered as the NaN is. A target the walk takes (a `Vec<Self>` field) walks its items on the
heap, as `cmp`, `Hash` and `Show` do.

<div class="ref-item" id="std-meta-derive_show"><a class="ref-name" href="#std-meta-derive_show">std.meta.derive_show</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/derive.blood#L1303" target="_blank" rel="noopener" title="std.meta.derive_show on GitHub">std/meta/derive.blood ↗</a></div>

```blood sig
pub fn std.meta.derive_show(s: std.meta.Schema) -> std.meta.DerivePlan
```

<div class="ref-item" id="std-meta-derive_variants"><a class="ref-name" href="#std-meta-derive_variants">std.meta.derive_variants</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/name.blood#L235" target="_blank" rel="noopener" title="std.meta.derive_variants on GitHub">std/meta/name.blood ↗</a></div>

```blood sig
pub fn std.meta.derive_variants(s: std.meta.Schema) -> std.meta.DerivePlan
```

Deriver for `@derive(std.Variants)`: emits `count()`, `at(index)`, and `values()` for a
non-linear fieldless enum in declaration order.

<div class="ref-item" id="std-meta-emit"><a class="ref-name" href="#std-meta-emit">std.meta.emit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L680" target="_blank" rel="noopener" title="std.meta.emit on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.emit(b: std.meta.Builder, fns: std.Vec<std.meta.ImplFn>) -> std.meta.DerivePlan
```

<div class="ref-item" id="std-meta-emit_one"><a class="ref-name" href="#std-meta-emit_one">std.meta.emit_one</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L689" target="_blank" rel="noopener" title="std.meta.emit_one on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.emit_one(b: std.meta.Builder, name: str, overflow: std.meta.OverflowMode, body: std.meta.Expr) -> std.meta.DerivePlan
```

<div class="ref-item" id="std-meta-emitted_def"><a class="ref-name" href="#std-meta-emitted_def">std.meta.emitted_def</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L606" target="_blank" rel="noopener" title="std.meta.emitted_def on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.emitted_def(item: u64) -> std.meta.Def requires item < std.meta.EMITTED_DEF_BIT - 1
```

Handle to the `item`-th previously emitted sibling in a `DerivePlan.Items` plan.

<div class="ref-item" id="std-meta-emitted_def_index"><a class="ref-name" href="#std-meta-emitted_def_index">std.meta.emitted_def_index</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L614" target="_blank" rel="noopener" title="std.meta.emitted_def_index on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.emitted_def_index(d: std.meta.Def) -> std.Option<u64>
```

Extracts the emitted-sibling index if `d` was created by [`std.meta.emitted_def`](std-meta.html#std-meta-emitted_def).
Returns `.None` for [`std.meta.BUILTIN_CLONE_DEF_ID`](std-meta.html#std-meta-BUILTIN_CLONE_DEF_ID).

<div class="ref-item" id="std-meta-enum_unit"><a class="ref-name" href="#std-meta-enum_unit">std.meta.enum_unit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L172" target="_blank" rel="noopener" title="std.meta.enum_unit on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.enum_unit(mut b: std.meta.Builder, ty: std.meta.Def, variant: str) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-eq_local_uint"><a class="ref-name" href="#std-meta-eq_local_uint">std.meta.eq_local_uint</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L51" target="_blank" rel="noopener" title="std.meta.eq_local_uint on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.eq_local_uint(mut b: std.meta.Builder, name: str, val: u64) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-field_expr"><a class="ref-name" href="#std-meta-field_expr">std.meta.field_expr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L38" target="_blank" rel="noopener" title="std.meta.field_expr on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.field_expr(mut b: std.meta.Builder, base: std.meta.Expr, field: str) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-field_self"><a class="ref-name" href="#std-meta-field_self">std.meta.field_self</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L588" target="_blank" rel="noopener" title="std.meta.field_self on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.field_self(f: std.meta.Field) -> std.Option<std.meta.Ty>
```

The `Self` a deriver states for one field: its base when the field is refined, none when
plain.

<div class="ref-item" id="std-meta-fn_call"><a class="ref-name" href="#std-meta-fn_call">std.meta.fn_call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/attrs.blood#L111" target="_blank" rel="noopener" title="std.meta.fn_call on GitHub">std/meta/attrs.blood ↗</a></div>

```blood sig
pub fn std.meta.fn_call(mut b: std.meta.Builder, f: std.meta.Def, args: Vec<std.meta.CallArg>) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-has_attr"><a class="ref-name" href="#std-meta-has_attr">std.meta.has_attr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/attrs.blood#L87" target="_blank" rel="noopener" title="std.meta.has_attr on GitHub">std/meta/attrs.blood ↗</a></div>

```blood sig
pub fn std.meta.has_attr(attrs: Vec<std.meta.AttrArg>, key: str) -> bool fails { std.meta.Refused }
```

<div class="ref-item" id="std-meta-has_impl"><a class="ref-name" href="#std-meta-has_impl">std.meta.has_impl</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L537" target="_blank" rel="noopener" title="std.meta.has_impl on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.has_impl(s: std.meta.Schema, ty: std.meta.Ty) -> bool
```

<div class="ref-item" id="std-meta-has_type_param"><a class="ref-name" href="#std-meta-has_type_param">std.meta.has_type_param</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/read.blood#L30" target="_blank" rel="noopener" title="std.meta.has_type_param on GitHub">std/meta/read.blood ↗</a></div>

```blood sig
pub fn std.meta.has_type_param(s: std.meta.Schema, ty: std.meta.Ty) -> bool
```

Whether `ty` mentions a generic type parameter anywhere inside `s.types`.

Walks `s.types` iteratively with a cycle-aware worklist (no depth cap, linear on shared DAGs,
zero allocation on leaf types). Returns `true` when `ty` or any reachable `Ty.id` is out of
bounds so callers fail closed on malformed schemas.

<div class="ref-item" id="std-meta-has_unit_variants"><a class="ref-name" href="#std-meta-has_unit_variants">std.meta.has_unit_variants</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/read.blood#L15" target="_blank" rel="noopener" title="std.meta.has_unit_variants on GitHub">std/meta/read.blood ↗</a></div>

```blood sig
pub fn std.meta.has_unit_variants(variants: Vec<std.meta.Variant>, names: Vec<str>) -> bool
```

Extra variants are allowed, but each required name must identify a unit variant.

<div class="ref-item" id="std-meta-holds"><a class="ref-name" href="#std-meta-holds">std.meta.holds</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L604" target="_blank" rel="noopener" title="std.meta.holds on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.holds(mut b: std.meta.Builder, r: std.meta.Refined, value: std.meta.Expr) -> std.meta.Expr
```

`T__rule(value)`: whether `value` keeps the refined type's rule, through the predicate the
loader derives from the rule itself, so a deriver never writes the rule again.

<div class="ref-item" id="std-meta-if_expr"><a class="ref-name" href="#std-meta-if_expr">std.meta.if_expr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L68" target="_blank" rel="noopener" title="std.meta.if_expr on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.if_expr(mut b: std.meta.Builder, cond: std.meta.Expr, then_branch: std.meta.Expr, else_branch: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-inout_arg"><a class="ref-name" href="#std-meta-inout_arg">std.meta.inout_arg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L30" target="_blank" rel="noopener" title="std.meta.inout_arg on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.inout_arg(value: std.meta.Expr) -> std.meta.CallArg
```

A call argument the callee writes back through (`mut` at the call site).

<div class="ref-item" id="std-meta-instance_item"><a class="ref-name" href="#std-meta-instance_item">std.meta.instance_item</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L439" target="_blank" rel="noopener" title="std.meta.instance_item on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.instance_item(s: std.meta.Schema, ty: std.meta.Ty, generic_path: str) -> std.Option<std.meta.Ty>
```

The sole argument of an instance of the named generic (for example `std.Vec`).

<div class="ref-item" id="std-meta-instantiated_shape"><a class="ref-name" href="#std-meta-instantiated_shape">std.meta.instantiated_shape</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L332" target="_blank" rel="noopener" title="std.meta.instantiated_shape on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.instantiated_shape(mut b: std.meta.Builder, s: std.meta.Schema, def: std.meta.Def, args: std.Vec<std.meta.Ty>) -> std.meta.DefShape
```

Substitute `args` for `TyNode.Param` in `def`'s reflected shape on demand without minting synthetic `Def`s.

<div class="ref-item" id="std-meta-is_inout"><a class="ref-name" href="#std-meta-is_inout">std.meta.is_inout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L476" target="_blank" rel="noopener" title="std.meta.is_inout on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.is_inout(c: std.meta.Convention) -> bool
```

<div class="ref-item" id="std-meta-is_instance"><a class="ref-name" href="#std-meta-is_instance">std.meta.is_instance</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L434" target="_blank" rel="noopener" title="std.meta.is_instance on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.is_instance(s: std.meta.Schema, ty: std.meta.Ty, generic_path: str, arity: u64) -> bool
```

Whether `ty` is an instance of the named generic with `arity` type arguments (matching both
instantiated and uninstantiated definitions). Returns `false` when `generic_path` is empty.

<div class="ref-item" id="std-meta-is_positional"><a class="ref-name" href="#std-meta-is_positional">std.meta.is_positional</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/read.blood#L4" target="_blank" rel="noopener" title="std.meta.is_positional on GitHub">std/meta/read.blood ↗</a></div>

```blood sig
pub fn std.meta.is_positional(fields: [std.meta.Field]) -> bool
```

A tuple variant's fields are numbered from zero. A unit variant has no fields.

<div class="ref-item" id="std-meta-is_read"><a class="ref-name" href="#std-meta-is_read">std.meta.is_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L472" target="_blank" rel="noopener" title="std.meta.is_read on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.is_read(c: std.meta.Convention) -> bool
```

<div class="ref-item" id="std-meta-is_self"><a class="ref-name" href="#std-meta-is_self">std.meta.is_self</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L451" target="_blank" rel="noopener" title="std.meta.is_self on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.is_self(s: std.meta.Schema, t: std.meta.Ty) -> bool
```

<div class="ref-item" id="std-meta-is_str"><a class="ref-name" href="#std-meta-is_str">std.meta.is_str</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L455" target="_blank" rel="noopener" title="std.meta.is_str on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.is_str(s: std.meta.Schema, t: std.meta.Ty) -> bool
```

<div class="ref-item" id="std-meta-is_target_ty"><a class="ref-name" href="#std-meta-is_target_ty">std.meta.is_target_ty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/walk.blood#L29" target="_blank" rel="noopener" title="std.meta.is_target_ty on GitHub">std/meta/walk.blood ↗</a></div>

```blood sig
pub fn std.meta.is_target_ty(s: std.meta.Schema, t: std.meta.Ty) -> bool
```

Whether `t` is the target itself: its definition applied to its own type parameters in
order (`S<T>` inside `S<T>`), never another instance such as `S<u64>`, which is an
ordinary field the derived trait's own impl answers.

<div class="ref-item" id="std-meta-is_u64"><a class="ref-name" href="#std-meta-is_u64">std.meta.is_u64</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L459" target="_blank" rel="noopener" title="std.meta.is_u64 on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.is_u64(s: std.meta.Schema, t: std.meta.Ty) -> bool
```

<div class="ref-item" id="std-meta-items"><a class="ref-name" href="#std-meta-items">std.meta.items</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L719" target="_blank" rel="noopener" title="std.meta.items on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.items(b: std.meta.Builder, items: std.Vec<std.meta.Item>) -> std.meta.DerivePlan
```

The multi-item plan built from `b`'s accumulated arenas and `items`.

<div class="ref-item" id="std-meta-job_pop"><a class="ref-name" href="#std-meta-job_pop">std.meta.job_pop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L362" target="_blank" rel="noopener" title="std.meta.job_pop on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.job_pop(mut b: std.meta.Builder, pc: str, flag: str, body: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-job_push"><a class="ref-name" href="#std-meta-job_push">std.meta.job_push</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L357" target="_blank" rel="noopener" title="std.meta.job_push on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.job_push(mut b: std.meta.Builder, pc: std.meta.Expr, flag: bool) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-job_stack"><a class="ref-name" href="#std-meta-job_stack">std.meta.job_stack</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L351" target="_blank" rel="noopener" title="std.meta.job_stack on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.job_stack(mut b: std.meta.Builder) -> std.meta.Stack
```

<div class="ref-item" id="std-meta-layout"><a class="ref-name" href="#std-meta-layout">std.meta.layout</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L326" target="_blank" rel="noopener" title="std.meta.layout on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.layout(s: std.meta.Schema, def: std.meta.Def) -> std.meta.Layout
```

`def`'s written layout; `Default` with no alignment for a definition the schema has none for.

<div class="ref-item" id="std-meta-let_expr"><a class="ref-name" href="#std-meta-let_expr">std.meta.let_expr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L58" target="_blank" rel="noopener" title="std.meta.let_expr on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.let_expr(mut b: std.meta.Builder, name: str, ty: std.meta.Ty, value: std.meta.Expr, body: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-local"><a class="ref-name" href="#std-meta-local">std.meta.local</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L34" target="_blank" rel="noopener" title="std.meta.local on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.local(mut b: std.meta.Builder, name: str) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-local_ops"><a class="ref-name" href="#std-meta-local_ops">std.meta.local_ops</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L748" target="_blank" rel="noopener" title="std.meta.local_ops on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.local_ops(side: str, fields: std.Vec<std.meta.Field>) -> std.Vec<std.meta.Operand>
```

<div class="ref-item" id="std-meta-match_expr"><a class="ref-name" href="#std-meta-match_expr">std.meta.match_expr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L115" target="_blank" rel="noopener" title="std.meta.match_expr on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.match_expr(mut b: std.meta.Builder, scrutinee: std.meta.Expr, arms: std.Vec<std.meta.MatchArm>) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-named_ty"><a class="ref-name" href="#std-meta-named_ty">std.meta.named_ty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/walk.blood#L45" target="_blank" rel="noopener" title="std.meta.named_ty on GitHub">std/meta/walk.blood ↗</a></div>

```blood sig
pub fn std.meta.named_ty(mut b: std.meta.Builder, def: std.meta.Def) -> std.meta.Ty
```

<div class="ref-item" id="std-meta-numbered"><a class="ref-name" href="#std-meta-numbered">std.meta.numbered</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L220" target="_blank" rel="noopener" title="std.meta.numbered on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.numbered(prefix: str, i: u64) -> str
```

<div class="ref-item" id="std-meta-param"><a class="ref-name" href="#std-meta-param">std.meta.param</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L20" target="_blank" rel="noopener" title="std.meta.param on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.param(mut b: std.meta.Builder, index: u32) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-positional_variant"><a class="ref-name" href="#std-meta-positional_variant">std.meta.positional_variant</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/read.blood#L9" target="_blank" rel="noopener" title="std.meta.positional_variant on GitHub">std/meta/read.blood ↗</a></div>

```blood sig
pub fn std.meta.positional_variant(mut b: std.meta.Builder, target: std.meta.Def, variant: str, inits: Vec<std.meta.FieldInit>) -> std.meta.Expr
```

Tuple variants take call arguments in declaration order, not named initializers.

<div class="ref-item" id="std-meta-push_expr"><a class="ref-name" href="#std-meta-push_expr">std.meta.push_expr</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L744" target="_blank" rel="noopener" title="std.meta.push_expr on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.push_expr(mut b: std.meta.Builder, node: std.meta.ExprNode) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-push_pat"><a class="ref-name" href="#std-meta-push_pat">std.meta.push_pat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L738" target="_blank" rel="noopener" title="std.meta.push_pat on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.push_pat(mut b: std.meta.Builder, node: std.meta.PatNode) -> std.meta.Pat
```

<div class="ref-item" id="std-meta-push_ty"><a class="ref-name" href="#std-meta-push_ty">std.meta.push_ty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L728" target="_blank" rel="noopener" title="std.meta.push_ty on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.push_ty(mut b: std.meta.Builder, node: std.meta.TyNode) -> std.meta.Ty
```

<div class="ref-item" id="std-meta-quote_let"><a class="ref-name" href="#std-meta-quote_let">std.meta.quote_let</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L763" target="_blank" rel="noopener" title="std.meta.quote_let on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.quote_let(mut b: std.meta.Builder, slot: std.meta.Expr, ty: std.meta.Ty, value: std.meta.Expr, body: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-quote_read"><a class="ref-name" href="#std-meta-quote_read">std.meta.quote_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L759" target="_blank" rel="noopener" title="std.meta.quote_read on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.quote_read(mut b: std.meta.Builder, slot: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-quote_record"><a class="ref-name" href="#std-meta-quote_record">std.meta.quote_record</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L767" target="_blank" rel="noopener" title="std.meta.quote_record on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.quote_record(mut b: std.meta.Builder, ty: std.meta.Def, fields: std.Vec<std.meta.FieldInit>) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-quote_site"><a class="ref-name" href="#std-meta-quote_site">std.meta.quote_site</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L755" target="_blank" rel="noopener" title="std.meta.quote_site on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.quote_site(mut b: std.meta.Builder, expr: std.meta.Expr, site: str) -> std.meta.Expr
```

A transparent location marker: the decoder keeps its site, not a generated instruction.

<div class="ref-item" id="std-meta-read_arg"><a class="ref-name" href="#std-meta-read_arg">std.meta.read_arg</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L25" target="_blank" rel="noopener" title="std.meta.read_arg on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.read_arg(value: std.meta.Expr) -> std.meta.CallArg
```

A call argument that reads `value`.

<div class="ref-item" id="std-meta-read_build"><a class="ref-name" href="#std-meta-read_build">std.meta.read_build</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/read.blood#L144" target="_blank" rel="noopener" title="std.meta.read_build on GitHub">std/meta/read.blood ↗</a></div>

```blood sig
pub fn std.meta.read_build(s: std.meta.Schema, mut b: std.meta.Builder, kids: Vec<std.meta.ReadChild>, record: std.meta.Expr) -> std.meta.Expr fails { std.meta.Refused }
```

Finish popping children before pushing the new record onto the same stack. The read jobs pushed
the present children in declaration order, so they are popped in reverse into one `Option` local
each; the binds then run in declaration order, so a record missing several children reports the
first one it declares, as the non-recursive builder does.

<div class="ref-item" id="std-meta-read_jobs"><a class="ref-name" href="#std-meta-read_jobs">std.meta.read_jobs</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/read.blood#L74" target="_blank" rel="noopener" title="std.meta.read_jobs on GitHub">std/meta/read.blood ↗</a></div>

```blood sig
pub fn std.meta.read_jobs(mut b: std.meta.Builder) -> std.meta.Stack
```

Jobs carry an input offset, a return flag and the field label for diagnostics.
A returning job builds a parent from children popped in reverse declaration order.

<div class="ref-item" id="std-meta-read_op"><a class="ref-name" href="#std-meta-read_op">std.meta.read_op</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L485" target="_blank" rel="noopener" title="std.meta.read_op on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.read_op(mut b: std.meta.Builder, op: std.meta.Operand) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-read_walk"><a class="ref-name" href="#std-meta-read_walk">std.meta.read_walk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/read.blood#L100" target="_blank" rel="noopener" title="std.meta.read_walk on GitHub">std/meta/read.blood ↗</a></div>

```blood sig
pub fn std.meta.read_walk(mut b: std.meta.Builder, step: std.meta.Expr, bad: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-recursive"><a class="ref-name" href="#std-meta-recursive">std.meta.recursive</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/walk.blood#L49" target="_blank" rel="noopener" title="std.meta.recursive on GitHub">std/meta/walk.blood ↗</a></div>

```blood sig
pub fn std.meta.recursive(s: std.meta.Schema) -> bool
```

<div class="ref-item" id="std-meta-refine_guard"><a class="ref-name" href="#std-meta-refine_guard">std.meta.refine_guard</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L626" target="_blank" rel="noopener" title="std.meta.refine_guard on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.refine_guard(mut b: std.meta.Builder, raw: str, refined_def: std.meta.Def, r: std.meta.Refined, read: std.meta.Expr, fail: std.meta.Expr) -> std.meta.Expr
```

`let raw: base = <read>; if !T__rule(raw) { <fail> } else { T(raw)`: the read-check-construct
guard every reader deriver builds over a refined field. The read is each trait's
own (the base's reader) and the fail each error's own — `std.json.Bad` naming the rule,
`std.Malformed` at the value's bytes — while the rule's predicate and the refined value's
construction are the same everywhere, so they are written once here.

<div class="ref-item" id="std-meta-refined_value"><a class="ref-name" href="#std-meta-refined_value">std.meta.refined_value</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L613" target="_blank" rel="noopener" title="std.meta.refined_value on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.refined_value(mut b: std.meta.Builder, ty: std.meta.Def, value: std.meta.Expr) -> std.meta.Expr
```

`T(value)`: the refined value a base value builds once its rule holds.

<div class="ref-item" id="std-meta-refined_what"><a class="ref-name" href="#std-meta-refined_what">std.meta.refined_what</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L582" target="_blank" rel="noopener" title="std.meta.refined_what on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.refined_what(r: std.meta.Refined) -> str
```

What a refined value must be, for an error: `Status (100 <= self && self <= 599)`, or just
the type's name when its rule has no source spelling. A deriver reads it into its own error,
so `expected Status (..), found 700` and `invalid value '700' ..: expected Status (..)` name
the same rule in the same words.

<div class="ref-item" id="std-meta-schedule_read"><a class="ref-name" href="#std-meta-schedule_read">std.meta.schedule_read</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/read.blood#L82" target="_blank" rel="noopener" title="std.meta.schedule_read on GitHub">std/meta/read.blood ↗</a></div>

```blood sig
pub fn std.meta.schedule_read(mut b: std.meta.Builder, pc: std.meta.Expr, returning: bool, label: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-self_value_stack"><a class="ref-name" href="#std-meta-self_value_stack">std.meta.self_value_stack</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/read.blood#L96" target="_blank" rel="noopener" title="std.meta.self_value_stack on GitHub">std/meta/read.blood ↗</a></div>

```blood sig
pub fn std.meta.self_value_stack(mut b: std.meta.Builder) -> std.meta.Stack
```

The value stack a recursive read builds its result on. Its element is `Self`, so a generic
recursive target is typed with the impl's own type arguments: the target's bare name carries
none, and `List` without its parameter does not typecheck inside `impl Json for List<T>`.

<div class="ref-item" id="std-meta-seq"><a class="ref-name" href="#std-meta-seq">std.meta.seq</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L190" target="_blank" rel="noopener" title="std.meta.seq on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.seq(mut b: std.meta.Builder, steps: std.Vec<std.meta.Step>, tail: std.meta.Expr) -> std.meta.Expr
```

Sequences `steps` before `tail`, scoping each `Step.Let` over what follows it.

<div class="ref-item" id="std-meta-stack_append"><a class="ref-name" href="#std-meta-stack_append">std.meta.stack_append</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L373" target="_blank" rel="noopener" title="std.meta.stack_append on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.stack_append(mut b: std.meta.Builder, s: std.meta.Stack, val: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-stack_empty"><a class="ref-name" href="#std-meta-stack_empty">std.meta.stack_empty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L381" target="_blank" rel="noopener" title="std.meta.stack_empty on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.stack_empty(mut b: std.meta.Builder, s: std.meta.Stack) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-stack_local"><a class="ref-name" href="#std-meta-stack_local">std.meta.stack_local</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L368" target="_blank" rel="noopener" title="std.meta.stack_local on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.stack_local(mut b: std.meta.Builder, s: std.meta.Stack, body: std.meta.Expr) -> std.meta.Expr
```

`let <s.name>: buf<elem> = std.buf.new(); body`: the stack, named so every fragment reaches it.

<div class="ref-item" id="std-meta-stack_pop"><a class="ref-name" href="#std-meta-stack_pop">std.meta.stack_pop</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L377" target="_blank" rel="noopener" title="std.meta.stack_pop on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.stack_pop(mut b: std.meta.Builder, s: std.meta.Stack) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-str_lit"><a class="ref-name" href="#std-meta-str_lit">std.meta.str_lit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L16" target="_blank" rel="noopener" title="std.meta.str_lit on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.str_lit(mut b: std.meta.Builder, value: str) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-str_pat"><a class="ref-name" href="#std-meta-str_pat">std.meta.str_pat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L106" target="_blank" rel="noopener" title="std.meta.str_pat on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.str_pat(mut b: std.meta.Builder, value: str) -> std.meta.Pat
```

<div class="ref-item" id="std-meta-struct_ops"><a class="ref-name" href="#std-meta-struct_ops">std.meta.struct_ops</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L738" target="_blank" rel="noopener" title="std.meta.struct_ops on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.struct_ops(param: u32, fields: std.Vec<std.meta.Field>) -> std.Vec<std.meta.Operand>
```

<div class="ref-item" id="std-meta-takes_part"><a class="ref-name" href="#std-meta-takes_part">std.meta.takes_part</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L699" target="_blank" rel="noopener" title="std.meta.takes_part on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.takes_part(s: std.meta.Schema, f: std.meta.Field) -> bool fails { std.meta.Refused }
```

<div class="ref-item" id="std-meta-target_field"><a class="ref-name" href="#std-meta-target_field">std.meta.target_field</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/walk.blood#L22" target="_blank" rel="noopener" title="std.meta.target_field on GitHub">std/meta/walk.blood ↗</a></div>

```blood sig
pub fn std.meta.target_field(s: std.meta.Schema, field: std.meta.Field) -> bool
```

<div class="ref-item" id="std-meta-trait_call"><a class="ref-name" href="#std-meta-trait_call">std.meta.trait_call</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L123" target="_blank" rel="noopener" title="std.meta.trait_call on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.trait_call(mut b: std.meta.Builder, trait_def: std.meta.Def, member: str, args: std.Vec<std.meta.CallArg>) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-trait_call_typed"><a class="ref-name" href="#std-meta-trait_call_typed">std.meta.trait_call_typed</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L135" target="_blank" rel="noopener" title="std.meta.trait_call_typed on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.trait_call_typed(mut b: std.meta.Builder, trait_def: std.meta.Def, member: str, type_args: std.Vec<std.meta.Ty>, args: std.Vec<std.meta.CallArg>) -> std.meta.Expr
```

The trait member call, `type_args` as written: a stated base is the one written type
argument a trait op takes, so dispatch never selects through the refined type — the value
is read as its base, never matched to it; empty is the trait's own `Self`.

<div class="ref-item" id="std-meta-trait_fns"><a class="ref-name" href="#std-meta-trait_fns">std.meta.trait_fns</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L512" target="_blank" rel="noopener" title="std.meta.trait_fns on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.trait_fns(s: std.meta.Schema) -> std.Vec<std.meta.FnSig> fails { std.meta.Refused }
```

<div class="ref-item" id="std-meta-tuple_bind"><a class="ref-name" href="#std-meta-tuple_bind">std.meta.tuple_bind</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L387" target="_blank" rel="noopener" title="std.meta.tuple_bind on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.tuple_bind(mut b: std.meta.Builder, names: std.Vec<str>, scrut: std.meta.Expr, body: std.meta.Expr) -> std.meta.Expr
```

`match scrut { (names..) => body }`, each name bound unhygienically so the fragments in
`body` built elsewhere read it.

<div class="ref-item" id="std-meta-ty_node"><a class="ref-name" href="#std-meta-ty_node">std.meta.ty_node</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L447" target="_blank" rel="noopener" title="std.meta.ty_node on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.ty_node(s: std.meta.Schema, t: std.meta.Ty) -> std.meta.TyNode
```

`t`'s node; a handle the schema never reached answers `Other` rather than trapping.

<div class="ref-item" id="std-meta-type_args_of"><a class="ref-name" href="#std-meta-type_args_of">std.meta.type_args_of</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L595" target="_blank" rel="noopener" title="std.meta.type_args_of on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.type_args_of(self_ty: std.Option<std.meta.Ty>) -> std.Vec<std.meta.Ty>
```

<div class="ref-item" id="std-meta-u64_lit"><a class="ref-name" href="#std-meta-u64_lit">std.meta.u64_lit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L12" target="_blank" rel="noopener" title="std.meta.u64_lit on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.u64_lit(mut b: std.meta.Builder, value: u64) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-u64_ty"><a class="ref-name" href="#std-meta-u64_ty">std.meta.u64_ty</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L734" target="_blank" rel="noopener" title="std.meta.u64_ty on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.u64_ty(mut b: std.meta.Builder) -> std.meta.Ty
```

<div class="ref-item" id="std-meta-uint_lit"><a class="ref-name" href="#std-meta-uint_lit">std.meta.uint_lit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L8" target="_blank" rel="noopener" title="std.meta.uint_lit on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.uint_lit(mut b: std.meta.Builder, value: u64) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-unit"><a class="ref-name" href="#std-meta-unit">std.meta.unit</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L750" target="_blank" rel="noopener" title="std.meta.unit on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub fn std.meta.unit(mut b: std.meta.Builder) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-variant_bind_pat"><a class="ref-name" href="#std-meta-variant_bind_pat">std.meta.variant_bind_pat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L728" target="_blank" rel="noopener" title="std.meta.variant_bind_pat on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.variant_bind_pat(mut b: std.meta.Builder, ty: std.meta.Def, variant: str, side: str, fields: std.Vec<std.meta.Field>) -> std.meta.Pat
```

<div class="ref-item" id="std-meta-walks"><a class="ref-name" href="#std-meta-walks">std.meta.walks</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/walk.blood#L105" target="_blank" rel="noopener" title="std.meta.walks on GitHub">std/meta/walk.blood ↗</a></div>

```blood sig
pub fn std.meta.walks(s: std.meta.Schema) -> bool
```

Whether the target is structurally eligible for the flat walk: a non-generic enum matching
`std.meta.recursive`, or a non-generic enum or struct holding a `Vec<Self>` field. Individual
derivations may still emit direct code (for example on refined fields, `@show` overrides,
non-standard traits on structs, or struct `Json` encoding), and eligible structs take a direct
runtime branch when every `Vec<Self>` field is empty (or empty on at least one side for
`Eq`/`Ord`).

<div class="ref-item" id="std-meta-wild_pat"><a class="ref-name" href="#std-meta-wild_pat">std.meta.wild_pat</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood#L98" target="_blank" rel="noopener" title="std.meta.wild_pat on GitHub">std/meta/builder.blood ↗</a></div>

```blood sig
pub fn std.meta.wild_pat(mut b: std.meta.Builder) -> std.meta.Pat
```

<div class="ref-item" id="std-meta-zip_walk"><a class="ref-name" href="#std-meta-zip_walk">std.meta.zip_walk</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/walk.blood#L428" target="_blank" rel="noopener" title="std.meta.zip_walk on GitHub">std/meta/walk.blood ↗</a></div>

```blood sig
pub fn std.meta.zip_walk(mut b: std.meta.Builder, s: std.meta.Schema, z: std.meta.Zipper, variants: std.Vec<std.meta.Variant>) -> std.meta.Expr fails { std.meta.Refused }
```

The whole walk: `left_v` and `right_v` borrow `param(0)`/`param(1)` and descend through both
direct `Self` fields and `Vec<Self>` elements via one zero-copy `buf<(view Self, view Self)>`.


## Constants

<div class="ref-item" id="std-meta-BUILTIN_CLONE_DEF_ID"><a class="ref-name" href="#std-meta-BUILTIN_CLONE_DEF_ID">std.meta.BUILTIN_CLONE_DEF_ID</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L603" target="_blank" rel="noopener" title="std.meta.BUILTIN_CLONE_DEF_ID on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub const std.meta.BUILTIN_CLONE_DEF_ID: u64
```

Reserved `Def.id` sentinel marking built-in duplication in `ExprNode.Call` produced by
[`std.meta.copy_expr`](std-meta.html#std-meta-copy_expr), so member calls named `clone` or `copy` on a real definition (such as
a target service at `Def { id: 0 }`) are not rewritten to built-in duplication.

<div class="ref-item" id="std-meta-EMITTED_DEF_BIT"><a class="ref-name" href="#std-meta-EMITTED_DEF_BIT">std.meta.EMITTED_DEF_BIT</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L598" target="_blank" rel="noopener" title="std.meta.EMITTED_DEF_BIT on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub const std.meta.EMITTED_DEF_BIT: u64
```

High-bit tag distinguishing a sibling item emitted within the current `DerivePlan.Items`
from sealed/reached definitions in `Schema.defs` (avoids colliding with `QuoteDef` `reached`
handles appended at `s.defs.len() + at` and `plan_ref` hash deduplication). Emitted-sibling
handles occupy `[EMITTED_DEF_BIT, BUILTIN_CLONE_DEF_ID)`; `std.u64.MAX` is reserved.

<div class="ref-item" id="std-meta-MAX_ATTR_TEXT_BYTES"><a class="ref-name" href="#std-meta-MAX_ATTR_TEXT_BYTES">std.meta.MAX_ATTR_TEXT_BYTES</a><a class="ref-src" href="https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood#L212" target="_blank" rel="noopener" title="std.meta.MAX_ATTR_TEXT_BYTES on GitHub">std/meta.blood ↗</a></div>

```blood sig
pub const std.meta.MAX_ATTR_TEXT_BYTES: u64
```

The largest attribute string literal an `@derive` may carry: 64 KiB. An attribute names a
setting, never a payload; a larger one is refused at resolve time with `derive_attr` (and at
decode time) instead of riding into the derive pool, where a 10 MB literal reached
`internal_error: concrete member malformed` after hundreds of MB of work.


## Trait implementations

<p class="ref-impls"><code id="std-bind_Pack_for_meta_BinOp">bind.Pack for std.meta.BinOp</code> <code id="std-bind_Pack_for_meta_OverflowMode">bind.Pack for std.meta.OverflowMode</code> <code id="std-bind_Pack_for_meta_Scalar">bind.Pack for std.meta.Scalar</code> <code id="std-bind_Pack_for_meta_UnOp">bind.Pack for std.meta.UnOp</code> <code id="std-Eq_for_JsonPairKey">std.Eq for std.JsonPairKey</code> <code id="std-Eq_for_meta_BinOp">std.Eq for std.meta.BinOp</code> <code id="std-Eq_for_meta_Scalar">std.Eq for std.meta.Scalar</code> <code id="std-Eq_for_meta_UnOp">std.Eq for std.meta.UnOp</code> <code id="std-Hash_for_JsonPairKey">std.Hash for std.JsonPairKey</code></p>


## Files

| File | Items |
|---|---|
| [std/meta.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/meta.blood) | 67 |
| [std/meta/attrs.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/attrs.blood) | 9 |
| [std/meta/builder.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/builder.blood) | 62 |
| [std/meta/derive.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/derive.blood) | 5 |
| [std/meta/derive/variants.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/derive/variants.blood) | 1 |
| [std/meta/dispatch.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/dispatch.blood) | 1 |
| [std/meta/json.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/json.blood) | 1 |
| [std/meta/json/policy.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/json/policy.blood) | 0 |
| [std/meta/json/schema.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/json/schema.blood) | 1 |
| [std/meta/name.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/name.blood) | 16 |
| [std/meta/nodes.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/nodes.blood) | 20 |
| [std/meta/read.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/read.blood) | 11 |
| [std/meta/uses.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/uses.blood) | 1 |
| [std/meta/walk.blood](https://github.com/anomalyco/blood/blob/v0.0.30/std/meta/walk.blood) | 8 |
