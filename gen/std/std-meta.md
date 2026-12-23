---
title: std/meta
description: Compile-time reflection used by @derive. 193 public items, generated from blood's own signatures and doc comments.
---

Generated with `blood map --sig --docs` from blood 0.0.19. Parameters borrow unless the signature says `mut` or `move`. Look one up offline with `blood show --docs NAME`.

| File | Items |
|---|---|
| [std/meta.blood](#std-meta-blood) | 66 |
| [std/meta/attrs.blood](#std-meta-attrs-blood) | 9 |
| [std/meta/builder.blood](#std-meta-builder-blood) | 62 |
| [std/meta/derive.blood](#std-meta-derive-blood) | 5 |
| [std/meta/derive/variants.blood](#std-meta-derive-variants-blood) | 1 |
| [std/meta/dispatch.blood](#std-meta-dispatch-blood) | 1 |
| [std/meta/json.blood](#std-meta-json-blood) | 1 |
| [std/meta/json/policy.blood](#std-meta-json-policy-blood) | 0 |
| [std/meta/name.blood](#std-meta-name-blood) | 10 |
| [std/meta/nodes.blood](#std-meta-nodes-blood) | 20 |
| [std/meta/read.blood](#std-meta-read-blood) | 9 |
| [std/meta/uses.blood](#std-meta-uses-blood) | 1 |
| [std/meta/walk.blood](#std-meta-walk-blood) | 8 |

## std/meta.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-meta-Attr"><a class="ref-name" href="#std-meta-Attr">std.meta.Attr</a></div>

```blood sig
pub struct std.meta.Attr
```

An attribute written on a service, one of its operations or a mount: the definition that declares it (`http.get`) and its arguments.

<div class="ref-item" id="std-meta-AttrArg"><a class="ref-name" href="#std-meta-AttrArg">std.meta.AttrArg</a></div>

```blood sig
pub struct std.meta.AttrArg
```

One argument of a field's or variant's attribute for the trait being derived, checked against the trait's attrs struct before the deriver runs: `@grammar.Parse(sep: ",")` is key `sep` with `Str { value: "," }`.

<div class="ref-item" id="std-meta-Builder"><a class="ref-name" href="#std-meta-Builder">std.meta.Builder</a></div>

```blood sig
pub struct std.meta.Builder
```

<div class="ref-item" id="std-meta-ClosureParam"><a class="ref-name" href="#std-meta-ClosureParam">std.meta.ClosureParam</a></div>

```blood sig
pub struct std.meta.ClosureParam
```

<div class="ref-item" id="std-meta-Def"><a class="ref-name" href="#std-meta-Def">std.meta.Def</a></div>

```blood sig
pub struct std.meta.Def
```

<div class="ref-item" id="std-meta-DefInfo"><a class="ref-name" href="#std-meta-DefInfo">std.meta.DefInfo</a></div>

```blood sig
pub struct std.meta.DefInfo
```

<div class="ref-item" id="std-meta-Expr"><a class="ref-name" href="#std-meta-Expr">std.meta.Expr</a></div>

```blood sig
pub struct std.meta.Expr
```

Handle to an expression in `Builder.exprs`.

<div class="ref-item" id="std-meta-Field"><a class="ref-name" href="#std-meta-Field">std.meta.Field</a></div>

```blood sig
pub struct std.meta.Field
```

A struct's or variant's field.

<div class="ref-item" id="std-meta-FieldInit"><a class="ref-name" href="#std-meta-FieldInit">std.meta.FieldInit</a></div>

```blood sig
pub struct std.meta.FieldInit
```

<div class="ref-item" id="std-meta-FnSig"><a class="ref-name" href="#std-meta-FnSig">std.meta.FnSig</a></div>

```blood sig
pub struct std.meta.FnSig
```

A function's signature: a trait's function (`needs` is empty) or a function being derived.

<div class="ref-item" id="std-meta-ForwardAttr"><a class="ref-name" href="#std-meta-ForwardAttr">std.meta.ForwardAttr</a></div>

```blood sig
pub struct std.meta.ForwardAttr
```

Rule for copying another trait's attributes from the target struct (and selected fields) onto an emitted companion struct: copy only keys in `keep`, and refuse any key in `refuse`.

<div class="ref-item" id="std-meta-FromClause"><a class="ref-name" href="#std-meta-FromClause">std.meta.FromClause</a></div>

```blood sig
pub struct std.meta.FromClause
```

<div class="ref-item" id="std-meta-FromRow"><a class="ref-name" href="#std-meta-FromRow">std.meta.FromRow</a></div>

```blood sig
pub struct std.meta.FromRow
```

<div class="ref-item" id="std-meta-ImplFn"><a class="ref-name" href="#std-meta-ImplFn">std.meta.ImplFn</a></div>

```blood sig
pub struct std.meta.ImplFn
```

<div class="ref-item" id="std-meta-Layout"><a class="ref-name" href="#std-meta-Layout">std.meta.Layout</a></div>

```blood sig
pub struct std.meta.Layout
```

A definition's written layout: its `@repr(..)`, its `@align(N)` (0 when none is written) and each struct field's `@align(N)` in declaration order (0 when none; empty for an enum).

<div class="ref-item" id="std-meta-LoopInit"><a class="ref-name" href="#std-meta-LoopInit">std.meta.LoopInit</a></div>

```blood sig
pub struct std.meta.LoopInit
```

<div class="ref-item" id="std-meta-Mount"><a class="ref-name" href="#std-meta-Mount">std.meta.Mount</a></div>

```blood sig
pub struct std.meta.Mount
```

A service a service mounts as a member (`tasks: Tasks`), with that member's attributes.

<div class="ref-item" id="std-meta-OpSig"><a class="ref-name" href="#std-meta-OpSig">std.meta.OpSig</a></div>

```blood sig
pub struct std.meta.OpSig
```

One operation of a service: its signature (`needs` is empty), its attributes, its written extern binding (`= "blood_ui_open"`) and its doc comment.

<div class="ref-item" id="std-meta-ParamSig"><a class="ref-name" href="#std-meta-ParamSig">std.meta.ParamSig</a></div>

```blood sig
pub struct std.meta.ParamSig
```

A parameter: its name, type and convention, and (on a function being derived) the arguments of its attribute for the trait (`@cli.Command(short: "w") width: u64`) and what its type is refined by, when it is a refined type.

<div class="ref-item" id="std-meta-Pat"><a class="ref-name" href="#std-meta-Pat">std.meta.Pat</a></div>

```blood sig
pub struct std.meta.Pat
```

Handle to a pattern in `Builder.pats`.

<div class="ref-item" id="std-meta-PatField"><a class="ref-name" href="#std-meta-PatField">std.meta.PatField</a></div>

```blood sig
pub struct std.meta.PatField
```

<div class="ref-item" id="std-meta-Refined"><a class="ref-name" href="#std-meta-Refined">std.meta.Refined</a></div>

```blood sig
pub struct std.meta.Refined
```

A field's refined type: the type it reads as, its name, its rule as source (`100 <= self && self <= 599`, empty when the rule has no source spelling), and `holds`, the derived pure predicate `fn(v: base) -> bool` that checks a value against the rule.

<div class="ref-item" id="std-meta-Refused"><a class="ref-name" href="#std-meta-Refused">std.meta.Refused</a></div>

```blood sig
pub struct std.meta.Refused
```

Error raised inside a deriver when a type, trait signature or field cannot derive.

<div class="ref-item" id="std-meta-Schema"><a class="ref-name" href="#std-meta-Schema">std.meta.Schema</a></div>

```blood sig
pub struct std.meta.Schema
```

<div class="ref-item" id="std-meta-Source"><a class="ref-name" href="#std-meta-Source">std.meta.Source</a></div>

```blood sig
pub struct std.meta.Source
```

<div class="ref-item" id="std-meta-StructField"><a class="ref-name" href="#std-meta-StructField">std.meta.StructField</a></div>

```blood sig
pub struct std.meta.StructField
```

One field of an emitted `std.meta.Item.Struct`.

<div class="ref-item" id="std-meta-Ty"><a class="ref-name" href="#std-meta-Ty">std.meta.Ty</a></div>

```blood sig
pub struct std.meta.Ty
```

Handle to a type in `Schema.types` or `Builder.types`.

<div class="ref-item" id="std-meta-Variant"><a class="ref-name" href="#std-meta-Variant">std.meta.Variant</a></div>

```blood sig
pub struct std.meta.Variant
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-meta-AttrValue"><a class="ref-name" href="#std-meta-AttrValue">std.meta.AttrValue</a></div>

```blood sig
pub enum std.meta.AttrValue
```

<div class="ref-item" id="std-meta-BinOp"><a class="ref-name" href="#std-meta-BinOp">std.meta.BinOp</a></div>

```blood sig
pub enum std.meta.BinOp
```

<div class="ref-item" id="std-meta-BufOp"><a class="ref-name" href="#std-meta-BufOp">std.meta.BufOp</a></div>

```blood sig
pub enum std.meta.BufOp
```

<div class="ref-item" id="std-meta-Convention"><a class="ref-name" href="#std-meta-Convention">std.meta.Convention</a></div>

```blood sig
pub enum std.meta.Convention
```

<div class="ref-item" id="std-meta-Default"><a class="ref-name" href="#std-meta-Default">std.meta.Default</a></div>

```blood sig
pub enum std.meta.Default
```

What a field's declared default means to a note schema: `Required` — none is declared, so a note that omits the field's key is refused at check time; `Computed` — one is declared but not as a literal (a Pack-derived `= []`), so a note schema over the struct is refused when derived, naming the field; `Literal` — an absent key decodes to this value.

<div class="ref-item" id="std-meta-DefShape"><a class="ref-name" href="#std-meta-DefShape">std.meta.DefShape</a></div>

```blood sig
pub enum std.meta.DefShape
```

What a definition is.

<div class="ref-item" id="std-meta-DerivePlan"><a class="ref-name" href="#std-meta-DerivePlan">std.meta.DerivePlan</a></div>

```blood sig
pub enum std.meta.DerivePlan
```

<div class="ref-item" id="std-meta-Escaping"><a class="ref-name" href="#std-meta-Escaping">std.meta.Escaping</a></div>

```blood sig
pub enum std.meta.Escaping
```

<div class="ref-item" id="std-meta-FromStep"><a class="ref-name" href="#std-meta-FromStep">std.meta.FromStep</a></div>

```blood sig
pub enum std.meta.FromStep
```

<div class="ref-item" id="std-meta-Item"><a class="ref-name" href="#std-meta-Item">std.meta.Item</a></div>

```blood sig
pub enum std.meta.Item
```

One definition a multi-item derive writes.

<div class="ref-item" id="std-meta-Literal"><a class="ref-name" href="#std-meta-Literal">std.meta.Literal</a></div>

```blood sig
pub enum std.meta.Literal
```

A literal preserves its kind (a bare integer is not a typed `u64`).

<div class="ref-item" id="std-meta-OverflowMode"><a class="ref-name" href="#std-meta-OverflowMode">std.meta.OverflowMode</a></div>

```blood sig
pub enum std.meta.OverflowMode
```

<div class="ref-item" id="std-meta-Repr"><a class="ref-name" href="#std-meta-Repr">std.meta.Repr</a></div>

```blood sig
pub enum std.meta.Repr
```

A struct's or enum's written `@repr(..)`: `C` keeps C's field order and padding (`nopad` refuses any padding byte), `Transparent` is its one field's layout, `Int` a fieldless enum stored as that integer and `CInt` a C tagged union with that tag.

<div class="ref-item" id="std-meta-Scalar"><a class="ref-name" href="#std-meta-Scalar">std.meta.Scalar</a></div>

```blood sig
pub enum std.meta.Scalar
```

<div class="ref-item" id="std-meta-Selection"><a class="ref-name" href="#std-meta-Selection">std.meta.Selection</a></div>

```blood sig
pub enum std.meta.Selection
```

<div class="ref-item" id="std-meta-Step"><a class="ref-name" href="#std-meta-Step">std.meta.Step</a></div>

```blood sig
pub enum std.meta.Step
```

<div class="ref-item" id="std-meta-TextForm"><a class="ref-name" href="#std-meta-TextForm">std.meta.TextForm</a></div>

```blood sig
pub enum std.meta.TextForm
```

<div class="ref-item" id="std-meta-UnOp"><a class="ref-name" href="#std-meta-UnOp">std.meta.UnOp</a></div>

```blood sig
pub enum std.meta.UnOp
```

<p class="ref-kind">Constants</p>

<div class="ref-item" id="std-meta-EMITTED_DEF_BIT"><a class="ref-name" href="#std-meta-EMITTED_DEF_BIT">std.meta.EMITTED_DEF_BIT</a></div>

```blood sig
pub const std.meta.EMITTED_DEF_BIT: u64
```

High-bit tag distinguishing a sibling item emitted within the current `DerivePlan.Items` from sealed/reached definitions in `Schema.defs` (avoids colliding with `QuoteDef` `reached` handles appended at `s.defs.len() + at` and `plan_ref` hash deduplication).

<div class="ref-item" id="std-meta-MAX_ATTR_TEXT_BYTES"><a class="ref-name" href="#std-meta-MAX_ATTR_TEXT_BYTES">std.meta.MAX_ATTR_TEXT_BYTES</a></div>

```blood sig
pub const std.meta.MAX_ATTR_TEXT_BYTES: u64
```

The largest attribute string literal an `@derive` may carry: 64 KiB.

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-meta-builder"><a class="ref-name" href="#std-meta-builder">std.meta.builder</a></div>

```blood sig
pub fn std.meta.builder(s: std.meta.Schema) -> std.meta.Builder
```

<div class="ref-item" id="std-meta-def_attrs"><a class="ref-name" href="#std-meta-def_attrs">std.meta.def_attrs</a></div>

```blood sig
pub fn std.meta.def_attrs(s: std.meta.Schema, def: std.meta.Def) -> std.Vec<std.meta.AttrArg>
```

`def`'s header attributes for the trait being derived; empty when absent or unreached.

<div class="ref-item" id="std-meta-define"><a class="ref-name" href="#std-meta-define">std.meta.define</a></div>

```blood sig
pub fn std.meta.define(b: std.meta.Builder, params: std.Vec<std.meta.ParamSig>, return_type: std.meta.Ty, body: std.meta.Expr) -> std.meta.DerivePlan
```

The plan for a function with `@derive(..)`: one new function taking `params`.

<div class="ref-item" id="std-meta-emit"><a class="ref-name" href="#std-meta-emit">std.meta.emit</a></div>

```blood sig
pub fn std.meta.emit(b: std.meta.Builder, fns: std.Vec<std.meta.ImplFn>) -> std.meta.DerivePlan
```

<div class="ref-item" id="std-meta-emit_one"><a class="ref-name" href="#std-meta-emit_one">std.meta.emit_one</a></div>

```blood sig
pub fn std.meta.emit_one(b: std.meta.Builder, name: str, overflow: std.meta.OverflowMode, body: std.meta.Expr) -> std.meta.DerivePlan
```

<div class="ref-item" id="std-meta-emitted_def"><a class="ref-name" href="#std-meta-emitted_def">std.meta.emitted_def</a></div>

```blood sig
pub fn std.meta.emitted_def(item: u64) -> std.meta.Def requires item < std.meta.EMITTED_DEF_BIT
```

Handle to the `item`-th previously emitted sibling in a `DerivePlan.Items` plan.

<div class="ref-item" id="std-meta-emitted_def_index"><a class="ref-name" href="#std-meta-emitted_def_index">std.meta.emitted_def_index</a></div>

```blood sig
pub fn std.meta.emitted_def_index(d: std.meta.Def) -> std.Option<u64>
```

Extracts the emitted-sibling index if `d` was created by [`std.meta.emitted_def`](std-meta.html#std-meta-emitted_def).

<div class="ref-item" id="std-meta-items"><a class="ref-name" href="#std-meta-items">std.meta.items</a></div>

```blood sig
pub fn std.meta.items(b: std.meta.Builder, items: std.Vec<std.meta.Item>) -> std.meta.DerivePlan
```

The multi-item plan built from `b`'s accumulated arenas and `items`.

<div class="ref-item" id="std-meta-layout"><a class="ref-name" href="#std-meta-layout">std.meta.layout</a></div>

```blood sig
pub fn std.meta.layout(s: std.meta.Schema, def: std.meta.Def) -> std.meta.Layout
```

`def`'s written layout; `Default` with no alignment for a definition the schema has none for.

<div class="ref-item" id="std-meta-push_expr"><a class="ref-name" href="#std-meta-push_expr">std.meta.push_expr</a></div>

```blood sig
pub fn std.meta.push_expr(mut b: std.meta.Builder, node: std.meta.ExprNode) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-push_pat"><a class="ref-name" href="#std-meta-push_pat">std.meta.push_pat</a></div>

```blood sig
pub fn std.meta.push_pat(mut b: std.meta.Builder, node: std.meta.PatNode) -> std.meta.Pat
```

<div class="ref-item" id="std-meta-push_ty"><a class="ref-name" href="#std-meta-push_ty">std.meta.push_ty</a></div>

```blood sig
pub fn std.meta.push_ty(mut b: std.meta.Builder, node: std.meta.TyNode) -> std.meta.Ty
```

<div class="ref-item" id="std-meta-quote_let"><a class="ref-name" href="#std-meta-quote_let">std.meta.quote_let</a></div>

```blood sig
pub fn std.meta.quote_let(mut b: std.meta.Builder, slot: std.meta.Expr, ty: std.meta.Ty, value: std.meta.Expr, body: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-quote_read"><a class="ref-name" href="#std-meta-quote_read">std.meta.quote_read</a></div>

```blood sig
pub fn std.meta.quote_read(mut b: std.meta.Builder, slot: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-quote_record"><a class="ref-name" href="#std-meta-quote_record">std.meta.quote_record</a></div>

```blood sig
pub fn std.meta.quote_record(mut b: std.meta.Builder, ty: std.meta.Def, fields: std.Vec<std.meta.FieldInit>) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-quote_site"><a class="ref-name" href="#std-meta-quote_site">std.meta.quote_site</a></div>

```blood sig
pub fn std.meta.quote_site(mut b: std.meta.Builder, expr: std.meta.Expr, site: str) -> std.meta.Expr
```

A transparent location marker: the decoder keeps its site, not a generated instruction.

<div class="ref-item" id="std-meta-u64_ty"><a class="ref-name" href="#std-meta-u64_ty">std.meta.u64_ty</a></div>

```blood sig
pub fn std.meta.u64_ty(mut b: std.meta.Builder) -> std.meta.Ty
```

<div class="ref-item" id="std-meta-unit"><a class="ref-name" href="#std-meta-unit">std.meta.unit</a></div>

```blood sig
pub fn std.meta.unit(mut b: std.meta.Builder) -> std.meta.Expr
```

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>bind.Pack for std.meta.BinOp</code> <code>bind.Pack for std.meta.OverflowMode</code> <code>bind.Pack for std.meta.Scalar</code> <code>bind.Pack for std.meta.UnOp</code> <code>std.Eq for std.meta.BinOp</code> <code>std.Eq for std.meta.Scalar</code> <code>std.Eq for std.meta.UnOp</code></p>


## std/meta/attrs.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-meta-attr"><a class="ref-name" href="#std-meta-attr">std.meta.attr</a></div>

```blood sig
pub fn std.meta.attr(attrs: Vec<std.meta.AttrArg>, key: str) -> Option<std.meta.AttrValue> fails { std.meta.Refused }
```

The one value set for `key` in `attrs`, or `None`.

<div class="ref-item" id="std-meta-attr_bool"><a class="ref-name" href="#std-meta-attr_bool">std.meta.attr_bool</a></div>

```blood sig
pub fn std.meta.attr_bool(attrs: Vec<std.meta.AttrArg>, key: str) -> bool fails { std.meta.Refused }
```

The boolean set for `key`, or `false` if absent; refuses a value that is not a boolean.

<div class="ref-item" id="std-meta-attr_fn"><a class="ref-name" href="#std-meta-attr_fn">std.meta.attr_fn</a></div>

```blood sig
pub fn std.meta.attr_fn(attrs: Vec<std.meta.AttrArg>, key: str) -> Option<std.meta.Def> fails { std.meta.Refused }
```

The function set for `key`, or `None` if absent; refuses a value that is not a function.

<div class="ref-item" id="std-meta-attr_int"><a class="ref-name" href="#std-meta-attr_int">std.meta.attr_int</a></div>

```blood sig
pub fn std.meta.attr_int(attrs: Vec<std.meta.AttrArg>, key: str, default: i64) -> i64 fails { std.meta.Refused }
```

The integer set for `key`, or `default` if absent; refuses a value that is not an integer.

<div class="ref-item" id="std-meta-attr_str"><a class="ref-name" href="#std-meta-attr_str">std.meta.attr_str</a></div>

```blood sig
pub fn std.meta.attr_str(attrs: Vec<std.meta.AttrArg>, key: str, default: str) -> str fails { std.meta.Refused }
```

The string set for `key`, or `default` if absent; refuses a value that is not a string.

<div class="ref-item" id="std-meta-attr_variant"><a class="ref-name" href="#std-meta-attr_variant">std.meta.attr_variant</a></div>

```blood sig
pub fn std.meta.attr_variant(attrs: Vec<std.meta.AttrArg>, key: str) -> Option<str> fails { std.meta.Refused }
```

The fieldless variant tag set for `key`, or `None` if absent; refuses a value that is not a variant.

<div class="ref-item" id="std-meta-call_or_override"><a class="ref-name" href="#std-meta-call_or_override">std.meta.call_or_override</a></div>

```blood sig
pub fn std.meta.call_or_override(mut b: std.meta.Builder, attrs: Vec<std.meta.AttrArg>, trait_def: std.meta.Def, member: str, self_ty: Option<std.meta.Ty>, args: Vec<std.meta.CallArg>) -> std.meta.Expr fails { std.meta.Refused }
```

`f(args)` when `key` names a function, else `trait_def.member(args)`: the call a trait function's attribute key overrides.

<div class="ref-item" id="std-meta-fn_call"><a class="ref-name" href="#std-meta-fn_call">std.meta.fn_call</a></div>

```blood sig
pub fn std.meta.fn_call(mut b: std.meta.Builder, f: std.meta.Def, args: Vec<std.meta.CallArg>) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-has_attr"><a class="ref-name" href="#std-meta-has_attr">std.meta.has_attr</a></div>

```blood sig
pub fn std.meta.has_attr(attrs: Vec<std.meta.AttrArg>, key: str) -> bool fails { std.meta.Refused }
```


## std/meta/builder.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-meta-Stack"><a class="ref-name" href="#std-meta-Stack">std.meta.Stack</a></div>

```blood sig
pub struct std.meta.Stack
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-meta-Operand"><a class="ref-name" href="#std-meta-Operand">std.meta.Operand</a></div>

```blood sig
pub enum std.meta.Operand
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-meta-arm"><a class="ref-name" href="#std-meta-arm">std.meta.arm</a></div>

```blood sig
pub fn std.meta.arm(mut b: std.meta.Builder, pat: std.meta.Pat, body: std.meta.Expr) -> std.meta.MatchArm
```

<div class="ref-item" id="std-meta-bin"><a class="ref-name" href="#std-meta-bin">std.meta.bin</a></div>

```blood sig
pub fn std.meta.bin(mut b: std.meta.Builder, op: std.meta.BinOp, lhs: std.meta.Expr, rhs: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-bind_pat"><a class="ref-name" href="#std-meta-bind_pat">std.meta.bind_pat</a></div>

```blood sig
pub fn std.meta.bind_pat(mut b: std.meta.Builder, name: str) -> std.meta.Pat
```

<div class="ref-item" id="std-meta-block_stmts"><a class="ref-name" href="#std-meta-block_stmts">std.meta.block_stmts</a></div>

```blood sig
pub fn std.meta.block_stmts(mut b: std.meta.Builder, stmts: std.Vec<std.meta.Expr>) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-block_tail"><a class="ref-name" href="#std-meta-block_tail">std.meta.block_tail</a></div>

```blood sig
pub fn std.meta.block_tail(mut b: std.meta.Builder, stmts: std.Vec<std.meta.Expr>, tail: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-bool_lit"><a class="ref-name" href="#std-meta-bool_lit">std.meta.bool_lit</a></div>

```blood sig
pub fn std.meta.bool_lit(mut b: std.meta.Builder, value: bool) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-check_target_non_linear"><a class="ref-name" href="#std-meta-check_target_non_linear">std.meta.check_target_non_linear</a></div>

```blood sig
pub fn std.meta.check_target_non_linear(s: std.meta.Schema) fails { std.meta.Refused }
```

<div class="ref-item" id="std-meta-copy_expr"><a class="ref-name" href="#std-meta-copy_expr">std.meta.copy_expr</a></div>

```blood sig
pub fn std.meta.copy_expr(mut b: std.meta.Builder, value: std.meta.Expr) -> std.meta.Expr
```

The language clone of `value`.

<div class="ref-item" id="std-meta-def_info"><a class="ref-name" href="#std-meta-def_info">std.meta.def_info</a></div>

```blood sig
pub fn std.meta.def_info(s: std.meta.Schema, d: std.meta.Def) -> std.meta.DefInfo
```

`def`'s info; a handle the schema never reached answers `Other` rather than trapping.

<div class="ref-item" id="std-meta-enum_unit"><a class="ref-name" href="#std-meta-enum_unit">std.meta.enum_unit</a></div>

```blood sig
pub fn std.meta.enum_unit(mut b: std.meta.Builder, ty: std.meta.Def, variant: str) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-eq_local_uint"><a class="ref-name" href="#std-meta-eq_local_uint">std.meta.eq_local_uint</a></div>

```blood sig
pub fn std.meta.eq_local_uint(mut b: std.meta.Builder, name: str, val: u64) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-field_expr"><a class="ref-name" href="#std-meta-field_expr">std.meta.field_expr</a></div>

```blood sig
pub fn std.meta.field_expr(mut b: std.meta.Builder, base: std.meta.Expr, field: str) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-field_self"><a class="ref-name" href="#std-meta-field_self">std.meta.field_self</a></div>

```blood sig
pub fn std.meta.field_self(f: std.meta.Field) -> std.Option<std.meta.Ty>
```

The `Self` a deriver states for one field: its base when the field is refined, none when plain (b3737).

<div class="ref-item" id="std-meta-has_impl"><a class="ref-name" href="#std-meta-has_impl">std.meta.has_impl</a></div>

```blood sig
pub fn std.meta.has_impl(s: std.meta.Schema, ty: std.meta.Ty) -> bool
```

<div class="ref-item" id="std-meta-holds"><a class="ref-name" href="#std-meta-holds">std.meta.holds</a></div>

```blood sig
pub fn std.meta.holds(mut b: std.meta.Builder, r: std.meta.Refined, value: std.meta.Expr) -> std.meta.Expr
```

`T__rule(value)`: whether `value` keeps the refined type's rule, through the predicate the loader derives from the rule itself, so a deriver never writes the rule again.

<div class="ref-item" id="std-meta-if_expr"><a class="ref-name" href="#std-meta-if_expr">std.meta.if_expr</a></div>

```blood sig
pub fn std.meta.if_expr(mut b: std.meta.Builder, cond: std.meta.Expr, then_branch: std.meta.Expr, else_branch: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-inout_arg"><a class="ref-name" href="#std-meta-inout_arg">std.meta.inout_arg</a></div>

```blood sig
pub fn std.meta.inout_arg(value: std.meta.Expr) -> std.meta.CallArg
```

A call argument the callee writes back through (`mut` at the call site).

<div class="ref-item" id="std-meta-instance_item"><a class="ref-name" href="#std-meta-instance_item">std.meta.instance_item</a></div>

```blood sig
pub fn std.meta.instance_item(s: std.meta.Schema, ty: std.meta.Ty, generic_path: str) -> std.Option<std.meta.Ty>
```

The sole argument of an instance of the named generic (for example `std.Vec`).

<div class="ref-item" id="std-meta-instantiated_shape"><a class="ref-name" href="#std-meta-instantiated_shape">std.meta.instantiated_shape</a></div>

```blood sig
pub fn std.meta.instantiated_shape(mut b: std.meta.Builder, s: std.meta.Schema, def: std.meta.Def, args: std.Vec<std.meta.Ty>) -> std.meta.DefShape
```

Substitute `args` for `TyNode.Param` in `def`'s reflected shape on demand without minting synthetic `Def`s.

<div class="ref-item" id="std-meta-is_inout"><a class="ref-name" href="#std-meta-is_inout">std.meta.is_inout</a></div>

```blood sig
pub fn std.meta.is_inout(c: std.meta.Convention) -> bool
```

<div class="ref-item" id="std-meta-is_read"><a class="ref-name" href="#std-meta-is_read">std.meta.is_read</a></div>

```blood sig
pub fn std.meta.is_read(c: std.meta.Convention) -> bool
```

<div class="ref-item" id="std-meta-is_self"><a class="ref-name" href="#std-meta-is_self">std.meta.is_self</a></div>

```blood sig
pub fn std.meta.is_self(s: std.meta.Schema, t: std.meta.Ty) -> bool
```

<div class="ref-item" id="std-meta-is_str"><a class="ref-name" href="#std-meta-is_str">std.meta.is_str</a></div>

```blood sig
pub fn std.meta.is_str(s: std.meta.Schema, t: std.meta.Ty) -> bool
```

<div class="ref-item" id="std-meta-is_u64"><a class="ref-name" href="#std-meta-is_u64">std.meta.is_u64</a></div>

```blood sig
pub fn std.meta.is_u64(s: std.meta.Schema, t: std.meta.Ty) -> bool
```

<div class="ref-item" id="std-meta-job_pop"><a class="ref-name" href="#std-meta-job_pop">std.meta.job_pop</a></div>

```blood sig
pub fn std.meta.job_pop(mut b: std.meta.Builder, pc: str, flag: str, body: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-job_push"><a class="ref-name" href="#std-meta-job_push">std.meta.job_push</a></div>

```blood sig
pub fn std.meta.job_push(mut b: std.meta.Builder, pc: std.meta.Expr, flag: bool) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-job_stack"><a class="ref-name" href="#std-meta-job_stack">std.meta.job_stack</a></div>

```blood sig
pub fn std.meta.job_stack(mut b: std.meta.Builder) -> std.meta.Stack
```

<div class="ref-item" id="std-meta-let_expr"><a class="ref-name" href="#std-meta-let_expr">std.meta.let_expr</a></div>

```blood sig
pub fn std.meta.let_expr(mut b: std.meta.Builder, name: str, ty: std.meta.Ty, value: std.meta.Expr, body: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-local"><a class="ref-name" href="#std-meta-local">std.meta.local</a></div>

```blood sig
pub fn std.meta.local(mut b: std.meta.Builder, name: str) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-local_ops"><a class="ref-name" href="#std-meta-local_ops">std.meta.local_ops</a></div>

```blood sig
pub fn std.meta.local_ops(side: str, fields: std.Vec<std.meta.Field>) -> std.Vec<std.meta.Operand>
```

<div class="ref-item" id="std-meta-match_expr"><a class="ref-name" href="#std-meta-match_expr">std.meta.match_expr</a></div>

```blood sig
pub fn std.meta.match_expr(mut b: std.meta.Builder, scrutinee: std.meta.Expr, arms: std.Vec<std.meta.MatchArm>) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-numbered"><a class="ref-name" href="#std-meta-numbered">std.meta.numbered</a></div>

```blood sig
pub fn std.meta.numbered(prefix: str, i: u64) -> str
```

<div class="ref-item" id="std-meta-param"><a class="ref-name" href="#std-meta-param">std.meta.param</a></div>

```blood sig
pub fn std.meta.param(mut b: std.meta.Builder, index: u32) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-read_arg"><a class="ref-name" href="#std-meta-read_arg">std.meta.read_arg</a></div>

```blood sig
pub fn std.meta.read_arg(value: std.meta.Expr) -> std.meta.CallArg
```

A call argument that reads `value`.

<div class="ref-item" id="std-meta-read_op"><a class="ref-name" href="#std-meta-read_op">std.meta.read_op</a></div>

```blood sig
pub fn std.meta.read_op(mut b: std.meta.Builder, op: std.meta.Operand) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-refine_guard"><a class="ref-name" href="#std-meta-refine_guard">std.meta.refine_guard</a></div>

```blood sig
pub fn std.meta.refine_guard(mut b: std.meta.Builder, raw: str, refined_def: std.meta.Def, r: std.meta.Refined, read: std.meta.Expr, fail: std.meta.Expr) -> std.meta.Expr
```

`let raw: base = <read>; if !T__rule(raw) { <fail> } else { T(raw)`: the read-check-construct guard every reader deriver builds over a refined field (b2516).

<div class="ref-item" id="std-meta-refined_value"><a class="ref-name" href="#std-meta-refined_value">std.meta.refined_value</a></div>

```blood sig
pub fn std.meta.refined_value(mut b: std.meta.Builder, ty: std.meta.Def, value: std.meta.Expr) -> std.meta.Expr
```

`T(value)`: the refined value a base value builds once its rule holds.

<div class="ref-item" id="std-meta-refined_what"><a class="ref-name" href="#std-meta-refined_what">std.meta.refined_what</a></div>

```blood sig
pub fn std.meta.refined_what(r: std.meta.Refined) -> str
```

What a refined value must be, for an error: `Status (100 <= self && self <= 599)`, or just the type's name when its rule has no source spelling.

<div class="ref-item" id="std-meta-Schema-fields"><a class="ref-name" href="#std-meta-Schema-fields">std.meta.Schema.fields</a></div>

```blood sig
pub fn std.meta.Schema.fields(s: std.meta.Schema) -> std.Vec<std.meta.Field>
```

The target's fields: empty when the target is an enum, a function or a trait, so a deriver asks for the field list instead of matching `def_info(s, s.target).shape`.

<div class="ref-item" id="std-meta-Schema-variants"><a class="ref-name" href="#std-meta-Schema-variants">std.meta.Schema.variants</a></div>

```blood sig
pub fn std.meta.Schema.variants(s: std.meta.Schema) -> std.Vec<std.meta.Variant>
```

The target's variants: empty when the target is a struct, a function, a trait or an enum with no variants, so ask the shape whether the target is an enum.

<div class="ref-item" id="std-meta-seq"><a class="ref-name" href="#std-meta-seq">std.meta.seq</a></div>

```blood sig
pub fn std.meta.seq(mut b: std.meta.Builder, steps: std.Vec<std.meta.Step>, tail: std.meta.Expr) -> std.meta.Expr
```

Sequences `steps` before `tail`, scoping each `Step.Let` over what follows it.

<div class="ref-item" id="std-meta-stack_append"><a class="ref-name" href="#std-meta-stack_append">std.meta.stack_append</a></div>

```blood sig
pub fn std.meta.stack_append(mut b: std.meta.Builder, s: std.meta.Stack, val: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-stack_empty"><a class="ref-name" href="#std-meta-stack_empty">std.meta.stack_empty</a></div>

```blood sig
pub fn std.meta.stack_empty(mut b: std.meta.Builder, s: std.meta.Stack) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-stack_local"><a class="ref-name" href="#std-meta-stack_local">std.meta.stack_local</a></div>

```blood sig
pub fn std.meta.stack_local(mut b: std.meta.Builder, s: std.meta.Stack, body: std.meta.Expr) -> std.meta.Expr
```

`let <s.name>: buf<elem> = std.buf.new(); body`: the stack, named so every fragment reaches it.

<div class="ref-item" id="std-meta-stack_pop"><a class="ref-name" href="#std-meta-stack_pop">std.meta.stack_pop</a></div>

```blood sig
pub fn std.meta.stack_pop(mut b: std.meta.Builder, s: std.meta.Stack) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-str_lit"><a class="ref-name" href="#std-meta-str_lit">std.meta.str_lit</a></div>

```blood sig
pub fn std.meta.str_lit(mut b: std.meta.Builder, value: str) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-str_pat"><a class="ref-name" href="#std-meta-str_pat">std.meta.str_pat</a></div>

```blood sig
pub fn std.meta.str_pat(mut b: std.meta.Builder, value: str) -> std.meta.Pat
```

<div class="ref-item" id="std-meta-struct_ops"><a class="ref-name" href="#std-meta-struct_ops">std.meta.struct_ops</a></div>

```blood sig
pub fn std.meta.struct_ops(param: u32, fields: std.Vec<std.meta.Field>) -> std.Vec<std.meta.Operand>
```

<div class="ref-item" id="std-meta-takes_part"><a class="ref-name" href="#std-meta-takes_part">std.meta.takes_part</a></div>

```blood sig
pub fn std.meta.takes_part(s: std.meta.Schema, f: std.meta.Field) -> bool fails { std.meta.Refused }
```

<div class="ref-item" id="std-meta-trait_call"><a class="ref-name" href="#std-meta-trait_call">std.meta.trait_call</a></div>

```blood sig
pub fn std.meta.trait_call(mut b: std.meta.Builder, trait_def: std.meta.Def, member: str, args: std.Vec<std.meta.CallArg>) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-trait_call_typed"><a class="ref-name" href="#std-meta-trait_call_typed">std.meta.trait_call_typed</a></div>

```blood sig
pub fn std.meta.trait_call_typed(mut b: std.meta.Builder, trait_def: std.meta.Def, member: str, type_args: std.Vec<std.meta.Ty>, args: std.Vec<std.meta.CallArg>) -> std.meta.Expr
```

The trait member call, `type_args` as written: a stated base is the one written type argument a trait op takes, so dispatch never selects through the refined type — the value is read as its base, never matched to it; empty is the trait's own `Self` (b3737).

<div class="ref-item" id="std-meta-trait_fns"><a class="ref-name" href="#std-meta-trait_fns">std.meta.trait_fns</a></div>

```blood sig
pub fn std.meta.trait_fns(s: std.meta.Schema) -> std.Vec<std.meta.FnSig> fails { std.meta.Refused }
```

<div class="ref-item" id="std-meta-tuple_bind"><a class="ref-name" href="#std-meta-tuple_bind">std.meta.tuple_bind</a></div>

```blood sig
pub fn std.meta.tuple_bind(mut b: std.meta.Builder, names: std.Vec<str>, scrut: std.meta.Expr, body: std.meta.Expr) -> std.meta.Expr
```

`match scrut { (names..) => body }`, each name bound unhygienically so the fragments in `body` built elsewhere read it.

<div class="ref-item" id="std-meta-ty_node"><a class="ref-name" href="#std-meta-ty_node">std.meta.ty_node</a></div>

```blood sig
pub fn std.meta.ty_node(s: std.meta.Schema, t: std.meta.Ty) -> std.meta.TyNode
```

`t`'s node; a handle the schema never reached answers `Other` rather than trapping.

<div class="ref-item" id="std-meta-type_args_of"><a class="ref-name" href="#std-meta-type_args_of">std.meta.type_args_of</a></div>

```blood sig
pub fn std.meta.type_args_of(self_ty: std.Option<std.meta.Ty>) -> std.Vec<std.meta.Ty>
```

<div class="ref-item" id="std-meta-u64_lit"><a class="ref-name" href="#std-meta-u64_lit">std.meta.u64_lit</a></div>

```blood sig
pub fn std.meta.u64_lit(mut b: std.meta.Builder, value: u64) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-uint_lit"><a class="ref-name" href="#std-meta-uint_lit">std.meta.uint_lit</a></div>

```blood sig
pub fn std.meta.uint_lit(mut b: std.meta.Builder, value: u64) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-value_stack"><a class="ref-name" href="#std-meta-value_stack">std.meta.value_stack</a></div>

```blood sig
pub fn std.meta.value_stack(mut b: std.meta.Builder, target: std.meta.Def) -> std.meta.Stack
```

<div class="ref-item" id="std-meta-variant_bind_pat"><a class="ref-name" href="#std-meta-variant_bind_pat">std.meta.variant_bind_pat</a></div>

```blood sig
pub fn std.meta.variant_bind_pat(mut b: std.meta.Builder, ty: std.meta.Def, variant: str, side: str, fields: std.Vec<std.meta.Field>) -> std.meta.Pat
```

<div class="ref-item" id="std-meta-wild_pat"><a class="ref-name" href="#std-meta-wild_pat">std.meta.wild_pat</a></div>

```blood sig
pub fn std.meta.wild_pat(mut b: std.meta.Builder) -> std.meta.Pat
```


## std/meta/derive.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-meta-derive_default"><a class="ref-name" href="#std-meta-derive_default">std.meta.derive_default</a></div>

```blood sig
pub fn std.meta.derive_default(s: std.meta.Schema) -> std.meta.DerivePlan
```

<div class="ref-item" id="std-meta-derive_eq"><a class="ref-name" href="#std-meta-derive_eq">std.meta.derive_eq</a></div>

```blood sig
pub fn std.meta.derive_eq(s: std.meta.Schema) -> std.meta.DerivePlan
```

<div class="ref-item" id="std-meta-derive_hash"><a class="ref-name" href="#std-meta-derive_hash">std.meta.derive_hash</a></div>

```blood sig
pub fn std.meta.derive_hash(s: std.meta.Schema) -> std.meta.DerivePlan
```

<div class="ref-item" id="std-meta-derive_ord"><a class="ref-name" href="#std-meta-derive_ord">std.meta.derive_ord</a></div>

```blood sig
pub fn std.meta.derive_ord(s: std.meta.Schema) -> std.meta.DerivePlan
```

`std.Ord`'s deriver: `cmp` compares the fields in order (an enum's variant position first) and `unordered` asks the fields (the variant's, for an enum), so a value holding a NaN is unordered as the NaN is.

<div class="ref-item" id="std-meta-derive_show"><a class="ref-name" href="#std-meta-derive_show">std.meta.derive_show</a></div>

```blood sig
pub fn std.meta.derive_show(s: std.meta.Schema) -> std.meta.DerivePlan
```


## std/meta/derive/variants.blood

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-meta-TagAnswer"><a class="ref-name" href="#std-meta-TagAnswer">std.meta.TagAnswer</a></div>

```blood sig
pub enum std.meta.TagAnswer
```

The two answers a flat tag-first comparison gives when the variants differ (b3578).


## std/meta/dispatch.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-meta-derive_dispatch"><a class="ref-name" href="#std-meta-derive_dispatch">std.meta.derive_dispatch</a></div>

```blood sig
pub fn std.meta.derive_dispatch(s: std.meta.Schema) -> std.meta.DerivePlan
```

`derive_dispatch`: the impl of `T` for the deriving enum or struct.


## std/meta/json.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-meta-derive_json"><a class="ref-name" href="#std-meta-derive_json">std.meta.derive_json</a></div>

```blood sig
pub fn std.meta.derive_json(s: std.meta.Schema) -> std.meta.DerivePlan
```


## std/meta/json/policy.blood

<p class="ref-kind">Trait implementations</p>

<p class="ref-impls"><code>std.Eq for JsonPairKey</code> <code>std.Hash for JsonPairKey</code></p>


## std/meta/name.blood

<p class="ref-kind">Traits</p>

<div class="ref-item" id="std-Enum"><a class="ref-name" href="#std-Enum">std.Enum</a></div>

```blood sig
pub trait std.Enum
```

Derive bundle expanding to `std.Name`, `std.FromName`, `std.Variants`, and `std.arena.Ordinal` for non-empty, non-linear fieldless enums (empty enums are refused by `std.arena.Ordinal`).

<div class="ref-item" id="std-EnumTag"><a class="ref-name" href="#std-EnumTag">std.EnumTag</a></div>

```blood sig
pub trait std.EnumTag
```

Returns the zero-based declaration-order tag of any non-linear enum, including enums whose variants carry payloads (use `std.arena.Ordinal` when a fieldless enum also needs `of`).

<div class="ref-item" id="std-FromName"><a class="ref-name" href="#std-FromName">std.FromName</a></div>

```blood sig
pub trait std.FromName
```

Parses a non-linear fieldless enum from its printed variant name (`snake_case` by default, or the `@std.Name(text: "...")` override shared with `std.Name`).

<div class="ref-item" id="std-Name"><a class="ref-name" href="#std-Name">std.Name</a></div>

```blood sig
pub trait std.Name
```

<div class="ref-item" id="std-Variants"><a class="ref-name" href="#std-Variants">std.Variants</a></div>

```blood sig
pub trait std.Variants
```

Enumerates every variant of a non-linear fieldless enum in declaration order.

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-NameAttrs"><a class="ref-name" href="#std-NameAttrs">std.NameAttrs</a></div>

```blood sig
pub struct std.NameAttrs
```

What `@std.Name(..)` may set on a variant: the printed name when it is not the variant's snake_case spelling (`Syntax` prints `syntax_error`).

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-meta-derive_enum_tag"><a class="ref-name" href="#std-meta-derive_enum_tag">std.meta.derive_enum_tag</a></div>

```blood sig
pub fn std.meta.derive_enum_tag(s: std.meta.Schema) -> std.meta.DerivePlan
```

Deriver for `@derive(std.EnumTag)`: emits `tag(x)` returning each variant's zero-based declaration-order index for any non-linear enum (including enums carrying payloads).

<div class="ref-item" id="std-meta-derive_from_name"><a class="ref-name" href="#std-meta-derive_from_name">std.meta.derive_from_name</a></div>

```blood sig
pub fn std.meta.derive_from_name(s: std.meta.Schema) -> std.meta.DerivePlan
```

Deriver for `@derive(std.FromName)`: emits `from_name(text)` matching each variant's `std.meta.name_text` spelling to `std.Option.Some(Variant)` and returning `std.Option.None` otherwise.

<div class="ref-item" id="std-meta-derive_name"><a class="ref-name" href="#std-meta-derive_name">std.meta.derive_name</a></div>

```blood sig
pub fn std.meta.derive_name(s: std.meta.Schema) -> std.meta.DerivePlan
```

<div class="ref-item" id="std-meta-derive_variants"><a class="ref-name" href="#std-meta-derive_variants">std.meta.derive_variants</a></div>

```blood sig
pub fn std.meta.derive_variants(s: std.meta.Schema) -> std.meta.DerivePlan
```

Deriver for `@derive(std.Variants)`: emits `count()`, `at(index)`, and `values()` for a non-linear fieldless enum in declaration order.


## std/meta/nodes.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-meta-CallArg"><a class="ref-name" href="#std-meta-CallArg">std.meta.CallArg</a></div>

```blood sig
pub struct std.meta.CallArg
```

<div class="ref-item" id="std-meta-Closure"><a class="ref-name" href="#std-meta-Closure">std.meta.Closure</a></div>

```blood sig
pub struct std.meta.Closure
```

<div class="ref-item" id="std-meta-ClosureType"><a class="ref-name" href="#std-meta-ClosureType">std.meta.ClosureType</a></div>

```blood sig
pub struct std.meta.ClosureType
```

<div class="ref-item" id="std-meta-FnType"><a class="ref-name" href="#std-meta-FnType">std.meta.FnType</a></div>

```blood sig
pub struct std.meta.FnType
```

<div class="ref-item" id="std-meta-ForExpr"><a class="ref-name" href="#std-meta-ForExpr">std.meta.ForExpr</a></div>

```blood sig
pub struct std.meta.ForExpr
```

<div class="ref-item" id="std-meta-ListClause"><a class="ref-name" href="#std-meta-ListClause">std.meta.ListClause</a></div>

```blood sig
pub struct std.meta.ListClause
```

<div class="ref-item" id="std-meta-MatchArm"><a class="ref-name" href="#std-meta-MatchArm">std.meta.MatchArm</a></div>

```blood sig
pub struct std.meta.MatchArm
```

<div class="ref-item" id="std-meta-Quote"><a class="ref-name" href="#std-meta-Quote">std.meta.Quote</a></div>

```blood sig
pub struct std.meta.Quote
```

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-meta-Binder"><a class="ref-name" href="#std-meta-Binder">std.meta.Binder</a></div>

```blood sig
pub enum std.meta.Binder
```

<div class="ref-item" id="std-meta-ClosureSpelling"><a class="ref-name" href="#std-meta-ClosureSpelling">std.meta.ClosureSpelling</a></div>

```blood sig
pub enum std.meta.ClosureSpelling
```

How a closure literal was written: a trailing block is expanded into its caller (b1654).

<div class="ref-item" id="std-meta-ExprNode"><a class="ref-name" href="#std-meta-ExprNode">std.meta.ExprNode</a></div>

```blood sig
pub enum std.meta.ExprNode
```

<div class="ref-item" id="std-meta-ForSource"><a class="ref-name" href="#std-meta-ForSource">std.meta.ForSource</a></div>

```blood sig
pub enum std.meta.ForSource
```

<div class="ref-item" id="std-meta-ListItem"><a class="ref-name" href="#std-meta-ListItem">std.meta.ListItem</a></div>

```blood sig
pub enum std.meta.ListItem
```

<div class="ref-item" id="std-meta-OnFail"><a class="ref-name" href="#std-meta-OnFail">std.meta.OnFail</a></div>

```blood sig
pub enum std.meta.OnFail
```

<div class="ref-item" id="std-meta-PatNode"><a class="ref-name" href="#std-meta-PatNode">std.meta.PatNode</a></div>

```blood sig
pub enum std.meta.PatNode
```

<div class="ref-item" id="std-meta-ProvideItem"><a class="ref-name" href="#std-meta-ProvideItem">std.meta.ProvideItem</a></div>

```blood sig
pub enum std.meta.ProvideItem
```

<div class="ref-item" id="std-meta-QuoteName"><a class="ref-name" href="#std-meta-QuoteName">std.meta.QuoteName</a></div>

```blood sig
pub enum std.meta.QuoteName
```

<div class="ref-item" id="std-meta-QuoteTree"><a class="ref-name" href="#std-meta-QuoteTree">std.meta.QuoteTree</a></div>

```blood sig
pub enum std.meta.QuoteTree
```

<div class="ref-item" id="std-meta-SliceRest"><a class="ref-name" href="#std-meta-SliceRest">std.meta.SliceRest</a></div>

```blood sig
pub enum std.meta.SliceRest
```

<div class="ref-item" id="std-meta-TyNode"><a class="ref-name" href="#std-meta-TyNode">std.meta.TyNode</a></div>

```blood sig
pub enum std.meta.TyNode
```


## std/meta/read.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-meta-ReadChild"><a class="ref-name" href="#std-meta-ReadChild">std.meta.ReadChild</a></div>

```blood sig
pub struct std.meta.ReadChild
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-meta-has_unit_variants"><a class="ref-name" href="#std-meta-has_unit_variants">std.meta.has_unit_variants</a></div>

```blood sig
pub fn std.meta.has_unit_variants(variants: Vec<std.meta.Variant>, names: Vec<str>) -> bool
```

Extra variants are allowed, but each required name must identify a unit variant.

<div class="ref-item" id="std-meta-is_positional"><a class="ref-name" href="#std-meta-is_positional">std.meta.is_positional</a></div>

```blood sig
pub fn std.meta.is_positional(fields: [std.meta.Field]) -> bool
```

A tuple variant's fields are numbered from zero.

<div class="ref-item" id="std-meta-positional_variant"><a class="ref-name" href="#std-meta-positional_variant">std.meta.positional_variant</a></div>

```blood sig
pub fn std.meta.positional_variant(mut b: std.meta.Builder, target: std.meta.Def, variant: str, inits: Vec<std.meta.FieldInit>) -> std.meta.Expr
```

Tuple variants take call arguments in declaration order, not named initializers.

<div class="ref-item" id="std-meta-read_build"><a class="ref-name" href="#std-meta-read_build">std.meta.read_build</a></div>

```blood sig
pub fn std.meta.read_build(s: std.meta.Schema, mut b: std.meta.Builder, kids: Vec<std.meta.ReadChild>, record: std.meta.Expr) -> std.meta.Expr fails { std.meta.Refused }
```

Finish popping children before pushing the new record onto the same stack.

<div class="ref-item" id="std-meta-read_jobs"><a class="ref-name" href="#std-meta-read_jobs">std.meta.read_jobs</a></div>

```blood sig
pub fn std.meta.read_jobs(mut b: std.meta.Builder) -> std.meta.Stack
```

Jobs carry an input offset, a return flag and the field label for diagnostics.

<div class="ref-item" id="std-meta-read_walk"><a class="ref-name" href="#std-meta-read_walk">std.meta.read_walk</a></div>

```blood sig
pub fn std.meta.read_walk(mut b: std.meta.Builder, step: std.meta.Expr, bad: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-schedule_read"><a class="ref-name" href="#std-meta-schedule_read">std.meta.schedule_read</a></div>

```blood sig
pub fn std.meta.schedule_read(mut b: std.meta.Builder, pc: std.meta.Expr, returning: bool, label: std.meta.Expr) -> std.meta.Expr
```

<div class="ref-item" id="std-meta-self_value_stack"><a class="ref-name" href="#std-meta-self_value_stack">std.meta.self_value_stack</a></div>

```blood sig
pub fn std.meta.self_value_stack(mut b: std.meta.Builder) -> std.meta.Stack
```

The value stack a recursive read builds its result on.


## std/meta/uses.blood

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-meta-declared_use"><a class="ref-name" href="#std-meta-declared_use">std.meta.declared_use</a></div>

```blood sig
pub fn std.meta.declared_use(s: std.meta.Schema, path: str) -> std.meta.Def fails { std.meta.Refused }
```


## std/meta/walk.blood

<p class="ref-kind">Structs</p>

<div class="ref-item" id="std-meta-Zipper"><a class="ref-name" href="#std-meta-Zipper">std.meta.Zipper</a></div>

```blood sig
pub struct std.meta.Zipper
```

The one comparison a derived `Eq` or `Ord` runs: which answer it wants, and the trait signature every generated call names.

<p class="ref-kind">Enums</p>

<div class="ref-item" id="std-meta-Zip"><a class="ref-name" href="#std-meta-Zip">std.meta.Zip</a></div>

```blood sig
pub enum std.meta.Zip
```

<p class="ref-kind">Functions</p>

<div class="ref-item" id="std-meta-is_target_ty"><a class="ref-name" href="#std-meta-is_target_ty">std.meta.is_target_ty</a></div>

```blood sig
pub fn std.meta.is_target_ty(s: std.meta.Schema, t: std.meta.Ty) -> bool
```

Whether `t` is the target itself: its definition applied to its own type parameters in order (`S<T>` inside `S<T>`), never another instance such as `S<u64>`, which is an ordinary field the derived trait's own impl answers.

<div class="ref-item" id="std-meta-named_ty"><a class="ref-name" href="#std-meta-named_ty">std.meta.named_ty</a></div>

```blood sig
pub fn std.meta.named_ty(mut b: std.meta.Builder, def: std.meta.Def) -> std.meta.Ty
```

<div class="ref-item" id="std-meta-recursive"><a class="ref-name" href="#std-meta-recursive">std.meta.recursive</a></div>

```blood sig
pub fn std.meta.recursive(s: std.meta.Schema) -> bool
```

<div class="ref-item" id="std-meta-target_field"><a class="ref-name" href="#std-meta-target_field">std.meta.target_field</a></div>

```blood sig
pub fn std.meta.target_field(s: std.meta.Schema, field: std.meta.Field) -> bool
```

<div class="ref-item" id="std-meta-walks"><a class="ref-name" href="#std-meta-walks">std.meta.walks</a></div>

```blood sig
pub fn std.meta.walks(s: std.meta.Schema) -> bool
```

Whether the target's derived Eq, Ord, Hash, Show, or Json encoding takes the flat walk: a direct recursive field, or a `Vec<Self>` field the walk steps through item by item (b2950).

<div class="ref-item" id="std-meta-zip_walk"><a class="ref-name" href="#std-meta-zip_walk">std.meta.zip_walk</a></div>

```blood sig
pub fn std.meta.zip_walk(mut b: std.meta.Builder, s: std.meta.Schema, z: std.meta.Zipper, variants: std.Vec<std.meta.Variant>) -> std.meta.Expr fails { std.meta.Refused }
```

The whole walk: `Root` borrows `param(0)`/`param(1)` directly, `Slice` borrows `Vec<Self>` elements zero-copy on `ls`/`rs` when the enum has a `Vec<Self>` field, and `Owned` pops direct `Self` children from `vals`.

